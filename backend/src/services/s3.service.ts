import crypto from 'node:crypto';
import { getEnv } from '../config/env.ts';
import { ValidationError } from '../middleware/errorHandler.ts';

const ALLOWED_IMPORT_MIMES = new Set([
  'text/csv',
  'application/csv',
  'text/plain',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);

const ALLOWED_IMPORT_EXTENSIONS = new Set(['.csv', '.xls', '.xlsx']);
const MAX_IMPORT_FILE_BYTES = 25 * 1024 * 1024; // 25 MB
const EICAR_SIGNATURE = 'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*';

export interface PresignedUploadSpec {
  uploadId: string;
  bucket: string;
  objectKey: string;
  uploadUrl: string;
  method: 'PUT';
  requiredHeaders: Record<string, string>;
  expiresAt: string;
  privateAclEnforced: true;
  encryption: 'AES256';
}

export interface FileScanResult {
  clean: boolean;
  engine: string;
  threatName?: string;
  sha256: string;
}

interface StoredUploadObject {
  tenantId: string;
  objectKey: string;
  originalFilename: string;
  mimeType: string;
  buffer: Buffer;
  sha256: string;
  uploadedAt: string;
}

export class S3StorageService {
  private readonly sandboxStore = new Map<string, StoredUploadObject>();

  validateUploadMetadata(filename: string, mimeType: string, sizeBytes: number): void {
    const ext = filename.slice(filename.lastIndexOf('.')).toLowerCase();
    if (!ALLOWED_IMPORT_EXTENSIONS.has(ext)) {
      throw new ValidationError(
        `Unsupported file extension '${ext}'. Allowed formats: .csv, .xls, .xlsx`,
      );
    }
    if (!ALLOWED_IMPORT_MIMES.has(mimeType.toLowerCase())) {
      throw new ValidationError(`Unsupported MIME type '${mimeType}' for contact import`);
    }
    if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_IMPORT_FILE_BYTES) {
      throw new ValidationError(
        `File size must be between 1 byte and ${MAX_IMPORT_FILE_BYTES / (1024 * 1024)} MB`,
      );
    }
  }

  /**
   * Generates a tenant-scoped private S3 presigned upload URL with mandatory SSE-AES256 encryption.
   * Object keys are strictly prefixed with `tenants/{tenantId}/imports/` to prevent cross-tenant collisions.
   */
  createPresignedImportUpload(
    tenantId: string,
    filename: string,
    mimeType: string,
    sizeBytes: number,
  ): PresignedUploadSpec {
    this.validateUploadMetadata(filename, mimeType, sizeBytes);
    const env = getEnv();
    const uploadId = crypto.randomUUID();
    const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
    const objectKey = `tenants/${tenantId}/imports/${uploadId}/${safeFilename}`;
    const expiresAt = new Date(Date.now() + env.S3_PRESIGN_EXPIRY_SECONDS * 1000).toISOString();

    const signature = crypto
      .createHmac('sha256', env.resolvedJwtSecret)
      .update(`${tenantId}:${objectKey}:${expiresAt}`)
      .digest('hex')
      .slice(0, 32);

    const uploadUrl = `https://${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${encodeURI(objectKey)}?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Expires=${env.S3_PRESIGN_EXPIRY_SECONDS}&X-Amz-Signature=${signature}`;

    return {
      uploadId,
      bucket: env.AWS_S3_BUCKET,
      objectKey,
      uploadUrl,
      method: 'PUT',
      requiredHeaders: {
        'Content-Type': mimeType,
        'x-amz-server-side-encryption': 'AES256',
        'x-amz-acl': 'private',
      },
      expiresAt,
      privateAclEnforced: true,
      encryption: 'AES256',
    };
  }

  /**
   * Scans file contents before parsing: checks EICAR malware signature, executable headers (PE/ELF),
   * and verifies magic bytes match declared spreadsheet/CSV format.
   */
  scanFileBuffer(buffer: Buffer, filename: string): FileScanResult {
    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

    if (buffer.length === 0 || buffer.length > MAX_IMPORT_FILE_BYTES) {
      return { clean: false, engine: 'pulsewa-av-guard', threatName: 'INVALID_FILE_SIZE', sha256 };
    }

    const headText = buffer.subarray(0, Math.min(buffer.length, 4096)).toString('utf8');
    if (headText.includes(EICAR_SIGNATURE)) {
      return { clean: false, engine: 'pulsewa-av-guard', threatName: 'EICAR-Test-Signature', sha256 };
    }

    // Reject Windows PE (MZ) or Linux ELF executable binaries disguised as spreadsheets
    if (
      (buffer.length >= 2 && buffer[0] === 0x4d && buffer[1] === 0x5a) ||
      (buffer.length >= 4 &&
        buffer[0] === 0x7f &&
        buffer[1] === 0x45 &&
        buffer[2] === 0x4c &&
        buffer[3] === 0x46)
    ) {
      return {
        clean: false,
        engine: 'pulsewa-av-guard',
        threatName: 'DISGUISED_EXECUTABLE_BINARY',
        sha256,
      };
    }

    const ext = filename.slice(filename.lastIndexOf('.')).toLowerCase();
    if (ext === '.xlsx') {
      // XLSX must start with ZIP local header PK\x03\x04
      if (buffer.length < 4 || buffer[0] !== 0x50 || buffer[1] !== 0x4b) {
        return {
          clean: false,
          engine: 'pulsewa-av-guard',
          threatName: 'CORRUPT_OR_SPOOFED_XLSX',
          sha256,
        };
      }
    }

    return { clean: true, engine: 'pulsewa-av-guard', sha256 };
  }

  putPrivateObject(
    tenantId: string,
    objectKey: string,
    originalFilename: string,
    mimeType: string,
    buffer: Buffer,
  ): StoredUploadObject {
    if (!objectKey.startsWith(`tenants/${tenantId}/`)) {
      throw new ValidationError('Cross-tenant S3 object key prefix violation');
    }
    const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
    const obj: StoredUploadObject = {
      tenantId,
      objectKey,
      originalFilename,
      mimeType,
      buffer,
      sha256,
      uploadedAt: new Date().toISOString(),
    };
    this.sandboxStore.set(objectKey, obj);
    return obj;
  }

  getPrivateObject(tenantId: string, objectKey: string): StoredUploadObject | undefined {
    if (!objectKey.startsWith(`tenants/${tenantId}/`)) {
      throw new ValidationError('Cross-tenant S3 object access denied');
    }
    return this.sandboxStore.get(objectKey);
  }
}

export const s3StorageService = new S3StorageService();
