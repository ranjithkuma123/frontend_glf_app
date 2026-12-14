import { parseXlsxToMatrix } from './ooxml.parser.ts';
import type { Database } from '../../database/connection.ts';
import { ForbiddenError, NotFoundError, ValidationError } from '../../middleware/errorHandler.ts';
import { s3StorageService, type S3StorageService } from '../../services/s3.service.ts';

const E164_REGEX = /^\+[1-9]\d{6,14}$/;

export interface ImportColumnMapping {
  phone: string;
  fullName?: string;
  email?: string;
  consentStatus?: string;
  consentSource?: string;
  consentDate?: string;
  customFieldColumns?: string[];
}

export interface ImportPreviewResult {
  headers: string[];
  sampleRows: Array<Record<string, string>>;
  totalRowsDetected: number;
  suggestedMapping: ImportColumnMapping;
}

export interface ExecuteImportInput {
  filename: string;
  mimeType: string;
  fileBuffer: Buffer;
  objectKey?: string;
  contactGroupId?: string;
  defaultCountryCode?: string;
  mapping: ImportColumnMapping;
  /**
   * Explicit compliance attestation: even when set to true, a row is ONLY granted `opted_in`
   * if the uploaded file contains an explicit opt-in consent value AND a valid consent_source
   * and consent_date. Otherwise consent strictly defaults to `pending`.
   */
  allowVerifiedConsentColumn?: boolean;
}

export interface ImportReport {
  importId: string;
  status: 'completed' | 'failed';
  scanStatus: string;
  totalRows: number;
  importedRows: number;
  duplicateRows: number;
  failedRows: number;
  consentPendingRows: number;
  consentOptedInRows: number;
  failedRowsCsv: string;
}

/**
 * Neutralizes CSV/Excel formula injection (DDE/Excel formula payloads starting with =, +, -, @)
 * on free-text fields before storing or exporting.
 */
export function sanitizeSpreadsheetText(value: unknown): string {
  const str = String(value ?? '').trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

/**
 * Normalizes raw spreadsheet phone values into strict E.164 format (+[country][subscriber]).
 */
export function normalizeToE164(raw: unknown, defaultCountryCode = '+1'): string | null {
  const str = String(raw ?? '').trim();
  if (!str) return null;

  const cleaned = str.replace(/[\s().-]/g, '');
  let candidate = cleaned;

  if (candidate.startsWith('00')) {
    candidate = `+${candidate.slice(2)}`;
  } else if (!candidate.startsWith('+')) {
    const digitsOnly = candidate.replace(/\D/g, '');
    const prefix = defaultCountryCode.startsWith('+')
      ? defaultCountryCode
      : `+${defaultCountryCode}`;
    if (prefix === '+1' && digitsOnly.length === 11 && digitsOnly.startsWith('1')) {
      candidate = `+${digitsOnly}`;
    } else {
      candidate = `${prefix}${digitsOnly}`;
    }
  } else {
    candidate = `+${candidate.slice(1).replace(/\D/g, '')}`;
  }

  return E164_REGEX.test(candidate) ? candidate : null;
}

function escapeCsvCell(value: string): string {
  const safe = sanitizeSpreadsheetText(value);
  if (safe.includes(',') || safe.includes('"') || safe.includes('\n')) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * RFC-4180 compliant linear-time CSV parser (immune to ReDoS and prototype pollution).
 */
function parseCsvMatrix(csvText: string): string[][] {
  const matrix: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  const normalized = csvText.replace(/^\uFEFF/, '');
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];
    if (inQuotes) {
      if (ch === '"') {
        if (normalized[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\n') {
      row.push(field.trim());
      matrix.push(row);
      row = [];
      field = '';
    } else if (ch !== '\r') {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    matrix.push(row);
  }
  return matrix;
}

export class ContactImportService {
  constructor(
    private readonly db: Database,
    private readonly storage: S3StorageService = s3StorageService,
  ) {}

  async parseSpreadsheetRows(
    filename: string,
    fileBuffer: Buffer,
  ): Promise<{
    headers: string[];
    rows: Array<Record<string, string>>;
  }> {
    const ext = filename.slice(filename.lastIndexOf('.')).toLowerCase();
    let matrix: string[][] = [];

    if (ext === '.xlsx') {
      matrix = parseXlsxToMatrix(fileBuffer);
    } else {
      // CSV and text-encoded XLS uploads parsed linearly
      matrix = parseCsvMatrix(fileBuffer.toString('utf8'));
    }

    if (matrix.length < 2) {
      throw new ValidationError('Uploaded file must include a header row and at least one data row');
    }

    const headers = (matrix[0] ?? [])
      .map((h) => String(h ?? '').trim())
      .filter((h) => h.length > 0 && h !== '__proto__' && h !== 'constructor' && h !== 'prototype');
    if (headers.length === 0) {
      throw new ValidationError('No valid column headers detected in uploaded file');
    }

    const rows: Array<Record<string, string>> = [];
    for (let i = 1; i < matrix.length; i++) {
      const rawRow = matrix[i] ?? [];
      const record: Record<string, string> = Object.create(null) as Record<string, string>;
      let hasAnyValue = false;
      headers.forEach((header, idx) => {
        const val = String(rawRow[idx] ?? '').trim();
        if (val.length > 0) hasAnyValue = true;
        record[header] = val;
      });
      if (hasAnyValue) {
        rows.push({ ...record });
      }
    }

    return { headers, rows };
  }

  async previewImport(
    filename: string,
    mimeType: string,
    fileBuffer: Buffer,
  ): Promise<ImportPreviewResult> {
    this.storage.validateUploadMetadata(filename, mimeType, fileBuffer.length);
    const scan = this.storage.scanFileBuffer(fileBuffer, filename);
    if (!scan.clean) {
      throw new ForbiddenError(`Security scan blocked file upload: ${scan.threatName}`);
    }

    const { headers, rows } = await this.parseSpreadsheetRows(filename, fileBuffer);
    const findHeader = (patterns: RegExp[]) =>
      headers.find((h) => patterns.some((p) => p.test(h.toLowerCase())));

    const phoneCol = findHeader([/phone/, /mobile/, /whatsapp/, /tel/, /msisdn/]) ?? headers[0];
    const nameCol = findHeader([/^name$/, /full.?name/, /customer/, /contact/]);
    const emailCol = findHeader([/email/, /e-mail/]);
    const consentStatusCol = findHeader([/consent.?status/, /opt.?in/]);
    const consentSourceCol = findHeader([/consent.?source/, /opt.?in.?source/]);
    const consentDateCol = findHeader([/consent.?date/, /opt.?in.?date/]);

    const mappedSet = new Set(
      [phoneCol, nameCol, emailCol, consentStatusCol, consentSourceCol, consentDateCol].filter(
        Boolean,
      ),
    );
    const customFieldColumns = headers.filter((h) => !mappedSet.has(h));

    return {
      headers,
      sampleRows: rows.slice(0, 5),
      totalRowsDetected: rows.length,
      suggestedMapping: {
        phone: phoneCol,
        fullName: nameCol,
        email: emailCol,
        consentStatus: consentStatusCol,
        consentSource: consentSourceCol,
        consentDate: consentDateCol,
        customFieldColumns,
      },
    };
  }

  async executeImport(
    tenantId: string,
    actorUserId: string | null,
    input: ExecuteImportInput,
  ): Promise<ImportReport> {
    this.storage.validateUploadMetadata(input.filename, input.mimeType, input.fileBuffer.length);

    const objectKey =
      input.objectKey ??
      this.storage.createPresignedImportUpload(
        tenantId,
        input.filename,
        input.mimeType,
        input.fileBuffer.length,
      ).objectKey;

    this.storage.putPrivateObject(
      tenantId,
      objectKey,
      input.filename,
      input.mimeType,
      input.fileBuffer,
    );

    const scan = this.storage.scanFileBuffer(input.fileBuffer, input.filename);
    if (!scan.clean) {
      await this.db.withTenantTransaction(tenantId, async (tx) => {
        await tx.query(
          `INSERT INTO contact_imports (
             tenant_id, uploaded_by, s3_object_key, original_filename, mime_type,
             file_size_bytes, scan_status, status, error_summary, completed_at
           ) VALUES ($1, $2, $3, $4, $5, $6, 'infected', 'failed', $7, NOW())`,
          [
            tenantId,
            actorUserId,
            objectKey,
            input.filename,
            input.mimeType,
            input.fileBuffer.length,
            `Blocked by security scanner: ${scan.threatName}`,
          ],
        );
      });
      throw new ForbiddenError(`File rejected by security scanner: ${scan.threatName}`);
    }

    const { rows } = await this.parseSpreadsheetRows(input.filename, input.fileBuffer);
    if (!input.mapping.phone) {
      throw new ValidationError('Phone column mapping is required');
    }

    if (input.contactGroupId) {
      const groupCheck = await this.db.withTenantTransaction(tenantId, async (tx) => {
        const res = await tx.query<{ id: string }>(
          'SELECT id FROM contact_groups WHERE id = $1',
          [input.contactGroupId],
        );
        return res.rows[0];
      });
      if (!groupCheck) {
        throw new NotFoundError('Target contact group not found for this tenant');
      }
    }

    const existingPhones = await this.db.withTenantTransaction(tenantId, async (tx) => {
      const res = await tx.query<{ phone_e164: string }>('SELECT phone_e164 FROM contacts');
      return new Set(res.rows.map((r) => r.phone_e164));
    });

    const seenInFile = new Set<string>();
    const failedRows: Array<{ rowNumber: number; rawPhone: string; reason: string }> = [];
    const validContacts: Array<{
      phoneE164: string;
      fullName: string;
      email: string | null;
      customFields: Record<string, string>;
      consentStatus: 'pending' | 'opted_in';
      consentSource: string | null;
      consentDate: string | null;
    }> = [];

    let duplicateRows = 0;
    let consentPendingRows = 0;
    let consentOptedInRows = 0;

    rows.forEach((row, index) => {
      const rowNumber = index + 2;
      const rawPhone = row[input.mapping.phone] ?? '';
      const normalizedPhone = normalizeToE164(rawPhone, input.defaultCountryCode ?? '+1');

      if (!normalizedPhone) {
        failedRows.push({
          rowNumber,
          rawPhone,
          reason: 'Invalid phone number: could not normalize to E.164',
        });
        return;
      }

      if (seenInFile.has(normalizedPhone) || existingPhones.has(normalizedPhone)) {
        duplicateRows++;
        return;
      }
      seenInFile.add(normalizedPhone);

      const fullName = input.mapping.fullName
        ? sanitizeSpreadsheetText(row[input.mapping.fullName] ?? '')
        : '';
      const rawEmail = input.mapping.email ? (row[input.mapping.email] ?? '').trim() : '';
      const email = rawEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) ? rawEmail : null;

      const customFields: Record<string, string> = {};
      for (const col of input.mapping.customFieldColumns ?? []) {
        if (
          col !== '__proto__' &&
          col !== 'constructor' &&
          col !== 'prototype' &&
          row[col] !== undefined &&
          row[col] !== ''
        ) {
          customFields[col] = sanitizeSpreadsheetText(row[col]);
        }
      }

      let consentStatus: 'pending' | 'opted_in' = 'pending';
      let consentSource: string | null = null;
      let consentDate: string | null = null;

      if (
        input.allowVerifiedConsentColumn &&
        input.mapping.consentStatus &&
        input.mapping.consentSource &&
        input.mapping.consentDate
      ) {
        const rawStatus = (row[input.mapping.consentStatus] ?? '').trim().toLowerCase();
        const rawSource = sanitizeSpreadsheetText(row[input.mapping.consentSource] ?? '');
        const rawDate = (row[input.mapping.consentDate] ?? '').trim();
        const parsedDate = rawDate ? new Date(rawDate) : null;

        if (
          ['opted_in', 'yes', 'true', 'confirmed'].includes(rawStatus) &&
          rawSource.length >= 3 &&
          parsedDate &&
          !Number.isNaN(parsedDate.getTime())
        ) {
          consentStatus = 'opted_in';
          consentSource = rawSource;
          consentDate = parsedDate.toISOString();
          consentOptedInRows++;
        } else {
          consentPendingRows++;
        }
      } else {
        consentPendingRows++;
      }

      validContacts.push({
        phoneE164: normalizedPhone,
        fullName,
        email,
        customFields,
        consentStatus,
        consentSource,
        consentDate,
      });
    });

    const failedCsvLines = [
      'row_number,raw_phone,error_reason',
      ...failedRows.map(
        (f) => `${f.rowNumber},${escapeCsvCell(f.rawPhone)},${escapeCsvCell(f.reason)}`,
      ),
    ];
    const failedRowsCsv = failedCsvLines.join('\n');

    const importId = await this.db.withTenantTransaction(tenantId, async (tx) => {
      const BATCH_SIZE = 200;
      const insertedContactIds: string[] = [];

      for (let i = 0; i < validContacts.length; i += BATCH_SIZE) {
        const slice = validContacts.slice(i, i + BATCH_SIZE);
        for (const c of slice) {
          const inserted = await tx.query<{ id: string }>(
            `INSERT INTO contacts (
               tenant_id, phone_e164, full_name, email, custom_fields,
               consent_status, consent_source, consent_date
             ) VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8)
             ON CONFLICT (tenant_id, phone_e164) DO NOTHING
             RETURNING id`,
            [
              tenantId,
              c.phoneE164,
              c.fullName,
              c.email,
              JSON.stringify(c.customFields),
              c.consentStatus,
              c.consentSource,
              c.consentDate,
            ],
          );
          if (inserted.rows[0]) {
            insertedContactIds.push(inserted.rows[0].id);
          }
        }
      }

      if (input.contactGroupId && insertedContactIds.length > 0) {
        for (const contactId of insertedContactIds) {
          await tx.query(
            `INSERT INTO contact_group_members (tenant_id, contact_group_id, contact_id)
             VALUES ($1, $2, $3)
             ON CONFLICT (tenant_id, contact_group_id, contact_id) DO NOTHING`,
            [tenantId, input.contactGroupId, contactId],
          );
        }
      }

      const reportRes = await tx.query<{ id: string }>(
        `INSERT INTO contact_imports (
           tenant_id, uploaded_by, s3_object_key, original_filename, mime_type,
           file_size_bytes, scan_status, status, column_mapping, total_rows,
           imported_rows, duplicate_rows, failed_rows, failed_rows_csv, completed_at
         ) VALUES ($1, $2, $3, $4, $5, $6, 'clean', 'completed', $7::jsonb, $8, $9, $10, $11, $12, NOW())
         RETURNING id`,
        [
          tenantId,
          actorUserId,
          objectKey,
          input.filename,
          input.mimeType,
          input.fileBuffer.length,
          JSON.stringify(input.mapping),
          rows.length,
          insertedContactIds.length,
          duplicateRows,
          failedRows.length,
          failedRowsCsv,
        ],
      );

      return reportRes.rows[0].id;
    });

    return {
      importId,
      status: 'completed',
      scanStatus: 'clean',
      totalRows: rows.length,
      importedRows: validContacts.length,
      duplicateRows,
      failedRows: failedRows.length,
      consentPendingRows,
      consentOptedInRows,
      failedRowsCsv,
    };
  }

  async listImports(tenantId: string): Promise<Array<Record<string, unknown>>> {
    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const res = await tx.query<Record<string, unknown>>(
        `SELECT id, original_filename, mime_type, file_size_bytes, scan_status, status,
                total_rows, imported_rows, duplicate_rows, failed_rows,
                created_at::text AS created_at, completed_at::text AS completed_at
         FROM contact_imports
         ORDER BY created_at DESC`,
      );
      return res.rows;
    });
  }

  async getFailedRowsCsv(tenantId: string, importId: string): Promise<string> {
    return this.db.withTenantTransaction(tenantId, async (tx) => {
      const res = await tx.query<{ failed_rows_csv: string | null }>(
        'SELECT failed_rows_csv FROM contact_imports WHERE id = $1',
        [importId],
      );
      if (!res.rows[0]) {
        throw new NotFoundError('Import job not found');
      }
      return res.rows[0].failed_rows_csv ?? 'row_number,raw_phone,error_reason\n';
    });
  }
}
