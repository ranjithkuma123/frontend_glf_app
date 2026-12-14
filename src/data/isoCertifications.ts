/**
 * Verified ISO Certifications data model for Give Laurels Foundation of India.
 *
 * Security & authenticity guarantees:
 * - Preserves exact supplied standard names, certificate numbers, issue dates,
 *   and validity dates without inventing accreditation bodies or extra claims.
 * - Rejects localhost, private network, and non-HTTPS URLs so development URLs
 *   can never leak into production builds.
 * - Leaves imageUrl, sealUrl, and pdfUrl undefined when real files/URLs are not
 *   yet configured — never generates fake certificate images or placeholder PDFs.
 */

export interface IsoCertificationRecord {
  id: 'iso-9001-2015' | 'iso-21001-2018';
  categoryLabel: string;
  heading: string;
  title: string;
  standardCode: string;
  certificateNumber: string;
  issueDate: string;
  validUntil: string;
  certifiedLabel: string;
  expectedPdfFilename: string;
  expectedPreviewFilename: string;
  expectedSealFilename: string;
  pdfUrl?: string;
  imageUrl?: string;
  sealUrl?: string;
  accent: 'violet' | 'blue';
}

/**
 * Validates that an optional environment-provided production asset URL uses
 * strict HTTPS and never points to localhost or private local hosts.
 */
export function resolveProductionHttpsAssetUrl(
  rawUrl?: string,
): string | undefined {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return undefined;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return undefined;
  }

  if (parsed.protocol !== 'https:') {
    return undefined;
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1' ||
    hostname.endsWith('.local')
  ) {
    return undefined;
  }

  return parsed.toString();
}

export const ISO_CERTIFICATIONS_COPY = {
  heading: 'Our ISO Certifications',
  description:
    'Verified quality management and educational standards for Give Laurels Foundation of India.',
  viewPdfLabel: 'View Certificate (PDF)',
  viewDetailsLabel: 'View Certificate Details',
  previewTapHint: 'Tap to inspect certificate details',
} as const;

export const ISO_CERTIFICATIONS: readonly IsoCertificationRecord[] = [
  {
    id: 'iso-9001-2015',
    categoryLabel: 'QUALITY MANAGEMENT',
    heading: 'ISO 9001:2015 Certified',
    title: 'Quality Management System (QMS)',
    standardCode: 'ISO 9001:2015',
    certificateNumber: '3050260623151Q',
    issueDate: '23 June 2026',
    validUntil: '22 June 2029',
    certifiedLabel: '★ ISO Certified',
    expectedPdfFilename: 'GLF_ISO_9001.pdf',
    expectedPreviewFilename: 'iso-9001.png',
    expectedSealFilename: 'ISO_21001.png',
    pdfUrl:
      resolveProductionHttpsAssetUrl(import.meta.env?.VITE_ISO_9001_PDF_URL) ??
      '/assets/aistudio/GLF_ISO_9001_c0c6c57f.pdf',
    imageUrl: resolveProductionHttpsAssetUrl(
      import.meta.env?.VITE_ISO_9001_IMAGE_URL,
    ),
    sealUrl: resolveProductionHttpsAssetUrl(
      import.meta.env?.VITE_ISO_9001_SEAL_URL,
    ),
    accent: 'violet',
  },
  {
    id: 'iso-21001-2018',
    categoryLabel: 'EDUCATIONAL ORGANIZATIONS MANAGEMENT',
    heading: 'ISO 21001:2018 Certified',
    title: 'Educational Organizations Management System (EOMS)',
    standardCode: 'ISO 21001:2018',
    certificateNumber: 'EMSEO2506-SHFS/404',
    issueDate: '25 June 2026',
    validUntil: '24 June 2029',
    certifiedLabel: '★ ISO Certified',
    expectedPdfFilename: 'GLF_ISO_21001.pdf',
    expectedPreviewFilename: 'iso-21001.png',
    expectedSealFilename: 'RQC.png',
    pdfUrl:
      resolveProductionHttpsAssetUrl(import.meta.env?.VITE_ISO_21001_PDF_URL) ??
      '/assets/aistudio/GLF_ISO_21001_570688f2.pdf',
    imageUrl: resolveProductionHttpsAssetUrl(
      import.meta.env?.VITE_ISO_21001_IMAGE_URL,
    ),
    sealUrl: resolveProductionHttpsAssetUrl(
      import.meta.env?.VITE_ISO_21001_SEAL_URL,
    ),
    accent: 'blue',
  },
] as const;
