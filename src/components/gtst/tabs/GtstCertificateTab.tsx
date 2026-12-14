import React from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileBadge2,
  Laptop,
  Printer,
  ShieldCheck,
  Undo2,
} from 'lucide-react';
import {
  formatLocalDateTime,
  verifyRecordOwnership,
  type GtstCertificateRecord,
  type GtstResourceOutcome,
  type GtstStudentProfile,
} from '../../../services/gtstDashboardService.ts';
import type { InAppBrowserRequest } from '../../../services/inAppBrowserPolicy.ts';
import type { GtstDashboardScreen } from '../../../types/foundation.ts';
import { GtstCertificateVerifiedCardIllustration } from './GtstCertificateArtwork.tsx';
import { TabStatusState } from './TabStatusState.tsx';

export interface GtstCertificateTabProps {
  loading: boolean;
  profile: GtstStudentProfile | null;
  outcome: GtstResourceOutcome<GtstCertificateRecord[]>;
  isAuthenticated?: boolean;
  onNavigateSection: (section: GtstDashboardScreen) => void;
  onOpenInAppResource: (request: InAppBrowserRequest) => void;
  onBackToDashboard?: () => void;
  onRefresh: () => void;
}

/**
 * GTST+ Student Dashboard — Certificate Verification & Issuance Tab (Section 9).
 *
 * Displays exact official issuance messaging when certificates are pending,
 * navigates to the internal Online Exam tab, and shows verifiable digital
 * certificates with unique credential IDs ONLY after backend issuance.
 */
export const GtstCertificateTab: React.FC<GtstCertificateTabProps> = ({
  loading,
  profile,
  outcome,
  isAuthenticated = true,
  onNavigateSection,
  onOpenInAppResource,
  onBackToDashboard,
  onRefresh,
}) => {
  const showPendingBanner =
    outcome.status === 'empty' || outcome.status === 'pending_backend';

  return (
    <div className="space-y-4">
      {/* Card 1: Certificate Introduction Card */}
      <section
        aria-label="Certificate Introduction"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] flex items-center gap-3"
      >
        <span className="h-11 w-11 rounded-[15px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
          <Award className="h-5.5 w-5.5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[15.5px] sm:text-[16.5px] font-extrabold text-[#172B27] leading-tight">
            Certificate
          </h2>
          <p className="text-[12px] text-[#667873] mt-0.5 leading-snug">
            Digital certificate verification and issuance.
          </p>
        </div>
      </section>

      {/* Card 2: Certificate Verification & Issuance Info Card */}
      <section
        aria-label="Certificate Verification and Issuance"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] flex items-center justify-between gap-3"
      >
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <span className="h-10 w-10 rounded-[14px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="font-display text-[14.5px] sm:text-[15.5px] font-extrabold text-[#172B27] leading-snug">
              Certificate Verification & Issuance
            </h3>
            <p className="text-[12px] text-[#49635D] leading-relaxed">
              Official verifiable digital certificates with unique credential IDs will be generated and made available for instant download once exam results are published.
            </p>
          </div>
        </div>

        <GtstCertificateVerifiedCardIllustration className="w-[68px] h-[58px] sm:w-[78px] sm:h-[66px] shrink-0" />
      </section>

      {/* Card 3: Issued Certificate Details OR Pending State */}
      {showPendingBanner ? (
        <section
          aria-label="Certificate Issuance Pending"
          className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] space-y-3.5"
        >
          <div className="flex items-start gap-3">
            <span className="h-10 w-10 rounded-[14px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="space-y-1 min-w-0">
              <p className="font-display text-[14.5px] font-extrabold text-[#172B27]">
                Certificate Issuance Pending
              </p>
              <p className="text-[12.5px] text-[#667873] leading-relaxed">
                {outcome.message}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateSection('dashboard-online-exam')}
            className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-gradient-to-r from-[#00695C] via-[#00695C] to-[#004D40] text-white font-display text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 shadow-[0_12px_26px_-10px_rgba(0,105,92,0.7)] active:scale-[0.98] transition-transform"
          >
            <Laptop className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Go to Online Exam Tab</span>
          </button>
        </section>
      ) : (
        <TabStatusState loading={loading} outcome={outcome} onRefresh={onRefresh}>
          {(certs) => {
            const ownedCerts = certs.filter((cert) =>
              verifyRecordOwnership(
                cert.studentRegistrationId,
                profile?.registrationId,
              ),
            );

            if (ownedCerts.length === 0) {
              return (
                <section className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.22)] space-y-3">
                  <p className="text-[13px] text-[#667873] leading-relaxed">
                    No verified certificates are issued for your account yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('dashboard-online-exam')}
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#00695C] via-[#00695C] to-[#004D40] text-white font-display text-[13px] font-bold shadow-[0_10px_22px_-10px_rgba(0,105,92,0.65)] active:scale-[0.98] transition-transform"
                  >
                    Go to Online Exam Tab
                  </button>
                </section>
              );
            }

            return (
              <ul className="space-y-4">
                {ownedCerts.map((cert) => {
                  const credentialId = cert.credentialId || cert.certificateNumber;
                  const targetViewUrl = cert.viewUrl ?? cert.downloadUrl;
                  const targetDownloadUrl = cert.downloadUrl ?? cert.viewUrl;

                  const openInAppView = () => {
                    if (!targetViewUrl) return;
                    onOpenInAppResource({
                      url: targetViewUrl,
                      title: cert.title,
                      programId: 'gtst-resource',
                      allowInAppDownload: true,
                      downloadFileName: `GTST-Certificate-${credentialId || cert.id}.pdf`,
                    });
                  };

                  return (
                    <li
                      key={cert.id}
                      className="gtst-card-enter rounded-[24px] bg-white border border-[#B7DFD1] p-4 sm:p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.24)] space-y-4"
                    >
                      {/* Certificate Title, Credential ID, Issued Date & Verified Badge */}
                      <div className="flex items-start gap-3">
                        <span className="h-11 w-11 rounded-[15px] bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5">
                          <FileBadge2 className="h-5.5 w-5.5" aria-hidden="true" />
                        </span>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <h3 className="font-display text-[15px] sm:text-[16px] font-extrabold text-[#172B27] leading-snug">
                              {cert.title}
                            </h3>

                            {cert.verificationStatus === 'verified' && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#E8FAEE] border border-[#BDECCF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#15803D] shrink-0">
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#00695C]" aria-hidden="true" />
                                <span>Verified</span>
                              </span>
                            )}
                          </div>

                          {credentialId && (
                            <p className="text-[12px] font-extrabold text-[#004D40] tabular-nums break-words">
                              Credential ID: {credentialId}
                            </p>
                          )}
                          {cert.issuedAt && (
                            <p className="text-[11.5px] text-[#667873] tabular-nums">
                              Issued: {formatLocalDateTime(cert.issuedAt)}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Framed Certificate Preview + View / Download / Print Actions */}
                      <div className="grid grid-cols-1 min-[360px]:grid-cols-[1.08fr_1fr] gap-3 items-stretch">
                        {/* Framed Landscape Certificate Preview */}
                        <button
                          type="button"
                          onClick={openInAppView}
                          disabled={!targetViewUrl}
                          aria-label={`Preview ${cert.title}`}
                          className="group relative overflow-hidden rounded-[16px] border-2 border-[#00695C]/30 bg-gradient-to-br from-[#FFFFFF] via-[#F2FBF7] to-[#E8F9F1] p-3 text-center shadow-[0_10px_24px_-14px_rgba(0,105,92,0.38)] flex flex-col items-center justify-center aspect-[1.45/1] focus-visible:outline-2 focus-visible:outline-[#00695C] active:scale-[0.99] transition-transform disabled:cursor-default"
                        >
                          {/* Subtle ornamental violet-gold corners */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-1.5 rounded-[11px] border border-[#D4AF37]/55"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 left-0 h-5 w-5 rounded-br-xl bg-[#004D40]/90"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 rounded-tr-xl bg-[#004D40]/90"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 right-0 h-5 w-5 rounded-bl-xl bg-[#004D40]/90"
                          />

                          <span className="relative z-10 inline-flex items-center justify-center rounded-full bg-[#E8F9F1] px-2.5 py-0.5 text-[10px] font-black tracking-tight text-[#004D40]">
                            GTST<span className="text-[#FF6B6B]">+</span>
                          </span>
                          <p className="relative z-10 mt-1.5 font-display text-[11px] sm:text-[11.5px] font-extrabold text-[#172B27] leading-tight line-clamp-2">
                            {cert.title}
                          </p>
                          <p className="relative z-10 mt-0.5 text-[8.5px] font-semibold text-[#5A726C]">
                            GTST+ · Scholarship Exam 2026
                          </p>
                          {profile?.fullName && (
                            <p className="relative z-10 mt-1.5 px-2 font-display text-[10.5px] font-extrabold text-[#004D40] truncate max-w-full border-b border-[#B7DFD1] pb-0.5">
                              {profile.fullName}
                            </p>
                          )}
                          {credentialId && (
                            <p className="relative z-10 mt-1 text-[8px] font-bold text-[#667873] tabular-nums truncate max-w-full">
                              {credentialId}
                            </p>
                          )}

                          {/* Gold seal emblem */}
                          <span
                            aria-hidden="true"
                            className="absolute bottom-2 right-2 h-6 w-6 rounded-full bg-gradient-to-br from-[#FDE047] to-[#D97706] border border-[#FEF08A] shadow-xs flex items-center justify-center"
                          >
                            <Award className="h-3.5 w-3.5 text-white" />
                          </span>
                        </button>

                        {/* Stacked View / Download / Print Actions */}
                        <div className="flex flex-col justify-center gap-2">
                          {targetViewUrl && (
                            <button
                              type="button"
                              onClick={openInAppView}
                              className="w-full min-h-[42px] px-3 py-2 rounded-2xl bg-gradient-to-r from-[#00695C] via-[#00695C] to-[#004D40] text-white font-display text-[12.5px] font-extrabold inline-flex items-center justify-center gap-1.5 shadow-[0_10px_22px_-10px_rgba(0,105,92,0.68)] active:scale-[0.98] transition-transform"
                            >
                              <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>View</span>
                            </button>
                          )}

                          {targetDownloadUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenInAppResource({
                                  url: targetDownloadUrl,
                                  title: `Download ${cert.title}`,
                                  programId: 'gtst-resource',
                                  allowInAppDownload: true,
                                  downloadFileName: `GTST-Certificate-${credentialId || cert.id}.pdf`,
                                })
                              }
                              className="w-full min-h-[42px] px-3 py-2 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#004D40] font-display text-[12.5px] font-extrabold inline-flex items-center justify-center gap-1.5 hover:bg-[#C5E6D9] active:scale-[0.98] transition-transform"
                            >
                              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>Download</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              if (
                                typeof window !== 'undefined' &&
                                typeof window.print === 'function'
                              ) {
                                window.print();
                              }
                            }}
                            className="w-full min-h-[42px] px-3 py-2 rounded-2xl bg-white border border-[#B7DFD1] text-[#172B27] font-display text-[12.5px] font-extrabold inline-flex items-center justify-center gap-1.5 hover:bg-[#F5FBF8] active:scale-[0.98] transition-transform"
                          >
                            <Printer className="h-4 w-4 shrink-0 text-[#004D40]" aria-hidden="true" />
                            <span>Print</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            );
          }}
        </TabStatusState>
      )}

      {/* Return to Dashboard */}
      {isAuthenticated && onBackToDashboard && (
        <div className="rounded-[24px] bg-white border border-[#DDEBE5] p-3 shadow-[0_12px_28px_-18px_rgba(0,105,92,0.2)]">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#004D40] font-display text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 hover:bg-[#C5E6D9] active:scale-[0.98] transition-transform"
          >
            <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      )}
    </div>
  );
};
