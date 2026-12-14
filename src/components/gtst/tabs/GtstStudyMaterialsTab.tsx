import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Brain,
  Download,
  Eye,
  FileText,
  FlaskConical,
  Layers,
  Sigma,
  Sparkles,
  Undo2,
} from 'lucide-react';
import {
  filterStudyMaterialsForStudentClass,
  getOfficialSyllabusPdfUrlForClass,
  normalizeGtstClassNumber,
  type GtstResourceOutcome,
  type GtstStudentProfile,
  type GtstStudyMaterialItem,
} from '../../../services/gtstDashboardService.ts';
import type { InAppBrowserRequest } from '../../../services/inAppBrowserPolicy.ts';
import {
  GtstMiniBooksBadgeIcon,
  GtstPdfFileIcon,
  GtstSubjectCartoonIllustration,
  GtstSyllabusClipboardIllustration,
  resolveStudySubjectKind,
} from './GtstStudyMaterialsArtwork.tsx';
import { TabStatusState } from './TabStatusState.tsx';

export interface GtstStudyMaterialsTabProps {
  loading: boolean;
  profile: GtstStudentProfile | null;
  outcome: GtstResourceOutcome<GtstStudyMaterialItem[]>;
  isAuthenticated?: boolean;
  onOpenInAppResource: (request: InAppBrowserRequest) => void;
  onBackToDashboard?: () => void;
  onRefresh: () => void;
}

function renderFilterIcon(subject: string, isActive: boolean): React.ReactNode {
  const lower = subject.toLowerCase();
  const iconClass = `h-3.5 w-3.5 shrink-0 ${isActive ? 'text-white' : 'text-[#00695C]'}`;
  if (lower === 'all') return null;
  if (lower.includes('reason') || lower.includes('logic')) {
    return <Brain className={iconClass} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (lower.includes('syllabus') || lower.includes('curriculum')) {
    return <BookOpen className={iconClass} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (lower.includes('math')) {
    return <Sigma className={iconClass} strokeWidth={2.4} aria-hidden="true" />;
  }
  if (lower.includes('science')) {
    return <FlaskConical className={iconClass} strokeWidth={2.2} aria-hidden="true" />;
  }
  return <Sparkles className={iconClass} strokeWidth={2.2} aria-hidden="true" />;
}

/**
 * GTST+ Student Dashboard — Study Materials Tab (Section 5).
 *
 * Strictly scopes study resources to the authenticated student's registered class,
 * provides Official Syllabus in-app PDF viewer access (including the verified
 * Class 6 syllabus PDF URL), supports instant client-side subject filtering
 * without reloading the dashboard, and never fabricates file sizes or dates.
 */
export const GtstStudyMaterialsTab: React.FC<GtstStudyMaterialsTabProps> = ({
  loading,
  profile,
  outcome,
  isAuthenticated = true,
  onOpenInAppResource,
  onBackToDashboard,
  onRefresh,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [resourceError, setResourceError] = useState<string | null>(null);

  const classNumber = normalizeGtstClassNumber(profile?.studentClass);
  const classLabel = classNumber ? `Class ${classNumber}` : profile?.studentClass || 'Your Class';
  const officialSyllabusPdfUrl = getOfficialSyllabusPdfUrlForClass(classNumber);

  const scopedMaterials = useMemo(() => {
    if (outcome.status !== 'loaded') return [];
    return filterStudyMaterialsForStudentClass(outcome.data, profile?.studentClass);
  }, [outcome, profile?.studentClass]);

  const subjectFilters = useMemo(() => {
    const base = new Set<string>(['All', 'Reasoning', 'Syllabus']);
    for (const item of scopedMaterials) {
      const label = (item.subject || item.category)?.trim();
      if (label) base.add(label);
    }
    return Array.from(base);
  }, [scopedMaterials]);

  const filteredMaterials = useMemo(() => {
    if (selectedSubject === 'All') return scopedMaterials;
    const target = selectedSubject.toLowerCase();
    return scopedMaterials.filter((item) => {
      const subject = (item.subject || item.category || '').toLowerCase();
      return subject === target || item.title.toLowerCase().includes(target);
    });
  }, [scopedMaterials, selectedSubject]);

  const openMaterialInApp = (
    url: string | undefined,
    title: string,
    fileName?: string,
  ) => {
    if (!url) {
      setResourceError(
        `"${title}" does not have an active verified HTTPS file link right now. Please tap Refresh or try again later.`,
      );
      return;
    }
    setResourceError(null);
    onOpenInAppResource({
      url,
      title,
      programId: 'gtst-resource',
      allowInAppDownload: true,
      downloadFileName: fileName,
    });
  };

  return (
    <div className="space-y-4">
      {/* 1. Dynamic Class Information Card */}
      <section
        aria-label="Class Study Materials Summary"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.2)] space-y-3"
      >
        <div className="flex items-start gap-2.5 sm:gap-3">
          <span
            aria-hidden="true"
            className="h-9 w-9 sm:h-11 sm:w-11 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0 shadow-[0_6px_14px_-8px_rgba(0,105,92,0.32)]"
          >
            <BookOpen className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={2.2} />
          </span>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-[14.5px] min-[400px]:text-[16px] sm:text-[18px] font-extrabold text-[#172B27] leading-tight tracking-[-0.015em]">
                {classLabel} Study Materials
              </h2>
              <span className="px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-[#E8F9F1] border border-[#A7D9C9] font-display text-[10px] min-[400px]:text-[11px] font-bold text-[#004D40] whitespace-nowrap shrink-0">
                {classLabel} Only
              </span>
            </div>

            <p className="text-[12px] sm:text-[12.5px] text-[#307D73] leading-relaxed font-medium">
              Official curriculum and study resources specifically curated for your class.
            </p>
          </div>
        </div>

        {outcome.status === 'loaded' && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E8F9F1] border border-[#C5E6D9]">
            <GtstMiniBooksBadgeIcon className="h-4.5 w-4.5" />
            <span className="text-[12px] font-extrabold text-[#004D40] tabular-nums">
              {scopedMaterials.length}{' '}
              {scopedMaterials.length === 1 ? 'Material' : 'Materials'} for {classLabel}
            </span>
          </div>
        )}
      </section>

      {/* 2. Official Syllabus Card */}
      <section
        aria-label="Official Syllabus"
        className="gtst-card-enter relative overflow-hidden rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.2)] space-y-3.5"
      >
        <div className="flex items-start gap-2.5 sm:gap-3">
          <span
            aria-hidden="true"
            className="h-9 w-9 sm:h-11 sm:w-11 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0 shadow-[0_6px_14px_-8px_rgba(0,105,92,0.32)]"
          >
            <FileText className="h-4.5 w-4.5 sm:h-5 sm:w-5" strokeWidth={2.2} />
          </span>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-[14px] min-[400px]:text-[15.5px] sm:text-[17.5px] font-extrabold text-[#172B27] leading-tight tracking-[-0.015em]">
                {classLabel} Official Syllabus
              </h3>
              <span className="px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-[#E8F9F1] border border-[#A7D9C9] font-display text-[10px] min-[400px]:text-[11px] font-bold text-[#004D40] whitespace-nowrap shrink-0">
                Official Curriculum
              </span>
            </div>

            <div className="flex items-center justify-between gap-2.5 pt-0.5">
              <p className="text-[12px] sm:text-[12.5px] text-[#307D73] leading-relaxed font-medium min-w-0 flex-1">
                Download the comprehensive exam syllabus and question distribution for {classLabel}.
              </p>
              <GtstSyllabusClipboardIllustration className="w-[70px] h-[62px] sm:w-[82px] sm:h-[70px] -my-1" />
            </div>
          </div>
        </div>

        {officialSyllabusPdfUrl ? (
          <button
            type="button"
            onClick={() =>
              openMaterialInApp(
                officialSyllabusPdfUrl,
                `${classLabel} Official Syllabus PDF`,
                `GTST-${classLabel.replace(/\s+/g, '-')}-Syllabus.pdf`,
              )
            }
            className="relative overflow-hidden w-full min-h-[48px] px-4 py-2.5 rounded-[18px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00796B] text-white font-display text-[13.5px] sm:text-[14px] font-extrabold inline-flex items-center justify-center gap-2 shadow-[0_14px_26px_-10px_rgba(0,105,92,0.65)] transition-all duration-150 hover:brightness-105 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
            />
            <Download className="h-4.5 w-4.5 shrink-0" strokeWidth={2.3} aria-hidden="true" />
            <span>Download {classLabel} Syllabus PDF</span>
          </button>
        ) : (
          <p className="rounded-[16px] bg-[#F5FBF8] border border-[#DDEBE5] p-3 text-[12px] text-[#667873]">
            Official syllabus PDF link for {classLabel} is not yet configured for this build.
          </p>
        )}
      </section>

      {resourceError && (
        <div
          role="alert"
          className="rounded-[20px] bg-[#FFF0F0]/75 border border-[#FAD0D0] p-3.5 flex items-start gap-2.5 text-[12.5px] text-[#172B27]"
        >
          <AlertCircle className="h-4 w-4 text-[#B32D2D] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{resourceError}</span>
        </div>
      )}

      {/* 3. Study Materials & Notes + Subject Filter Bar + Material Cards */}
      <section
        aria-label="Study Materials and Notes"
        className="gtst-card-enter rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(0,105,92,0.2)] space-y-3.5"
      >
        <div className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="h-9 w-9 rounded-2xl bg-[#E8F9F1] border border-[#B7DFD1] text-[#00695C] flex items-center justify-center shrink-0 mt-0.5"
          >
            <Layers className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-[16px] sm:text-[17px] font-extrabold text-[#172B27] leading-tight">
              {classLabel} Study Materials &amp; Notes
            </h3>
            <p className="text-[12px] text-[#667873] mt-0.5 leading-snug">
              Subject notes, practice question sets, and study guides for your class.
            </p>
          </div>
        </div>

        {/* Interactive Subject Filter Chips */}
        <div
          role="tablist"
          aria-label="Filter by Subject"
          className="flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          {subjectFilters.map((subject) => {
            const isActive = selectedSubject === subject;
            return (
              <button
                key={subject}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedSubject(subject)}
                className={`min-h-[36px] sm:min-h-[38px] px-3 sm:px-3.5 py-1.5 rounded-full font-display text-[11.5px] sm:text-[12px] font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-all duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${
                  isActive
                    ? 'bg-gradient-to-r from-[#004D40] to-[#00796B] text-white shadow-[0_8px_18px_-8px_rgba(0,105,92,0.7)]'
                    : 'bg-[#F5FBF8] border border-[#D6ECE3] text-[#172B27] hover:bg-[#E8F9F1] hover:border-[#9ED3C2]'
                }`}
              >
                {renderFilterIcon(subject, isActive)}
                <span>{subject}</span>
              </button>
            );
          })}
        </div>

        <TabStatusState loading={loading} outcome={outcome} onRefresh={onRefresh}>
          {() =>
            filteredMaterials.length === 0 ? (
              <div className="rounded-[18px] bg-[#F5FBF8] border border-[#DDEBE5] p-4 text-[12.5px] text-[#667873]">
                No study materials match the selected subject filter for {classLabel}.
              </div>
            ) : (
              <ul className="space-y-3">
                {filteredMaterials.map((item) => {
                  const categoryLabel = [item.subject || item.category, classLabel]
                    .filter(Boolean)
                    .join(' – ');
                  const metadataParts = [
                    item.fileSizeDisplay,
                    item.publishedDateDisplay,
                    item.medium,
                  ].filter(Boolean);
                  const targetUrl = item.resourceUrl ?? item.downloadUrl;
                  const subjectKind = resolveStudySubjectKind(
                    item.subject,
                    item.category,
                    item.title,
                  );

                  return (
                    <li
                      key={item.id}
                      className="rounded-[20px] bg-gradient-to-br from-[#FFFFFF] via-[#F2FBF7] to-[#F2FBF7] border border-[#DDEBE5] p-3.5 sm:p-4 space-y-3 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.22)] transition-all duration-150 hover:border-[#E8F9F1]"
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        {/* Left PDF File Badge */}
                        <GtstPdfFileIcon className="h-11 w-10 sm:h-12 sm:w-10" />

                        {/* Center Material Info */}
                        <div className="min-w-0 flex-1 space-y-1">
                          {categoryLabel && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#E8F9F1] text-[10.5px] sm:text-[11px] font-extrabold text-[#004D40] leading-tight">
                              {categoryLabel}
                            </span>
                          )}
                          <p className="font-display text-[13.5px] sm:text-[14.5px] font-extrabold text-[#172B27] leading-snug break-words">
                            {item.title}
                          </p>
                          {metadataParts.length > 0 && (
                            <p className="text-[11.5px] text-[#667873] tabular-nums flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                              {metadataParts.map((part, idx) => (
                                <React.Fragment key={`${item.id}-meta-${idx}`}>
                                  {idx > 0 && (
                                    <span aria-hidden="true" className="text-[#B7DFD1]">
                                      |
                                    </span>
                                  )}
                                  <span>{part}</span>
                                </React.Fragment>
                              ))}
                            </p>
                          )}
                        </div>

                        {/* Right Subject-Specific 2D Cartoon Illustration */}
                        <GtstSubjectCartoonIllustration
                          kind={subjectKind}
                          className="w-[66px] h-[54px] sm:w-[80px] sm:h-[64px]"
                        />
                      </div>

                      {/* Two-Column View & Download Buttons */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            openMaterialInApp(
                              targetUrl,
                              item.title,
                              `${item.title.replace(/[^a-z0-9]+/gi, '-')}.pdf`,
                            )
                          }
                          className="min-h-[44px] px-3 py-2 rounded-[14px] bg-gradient-to-r from-[#004D40] via-[#00695C] to-[#00796B] text-white font-display text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_8px_18px_-8px_rgba(0,105,92,0.62)] transition-all duration-150 hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                        >
                          <Eye className="h-3.5 w-3.5 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            openMaterialInApp(
                              item.downloadUrl ?? targetUrl,
                              item.title,
                              `${item.title.replace(/[^a-z0-9]+/gi, '-')}.pdf`,
                            )
                          }
                          className="min-h-[44px] px-3 py-2 rounded-[14px] bg-[#E8F9F1] border border-[#B7DFD1] text-[#004D40] font-display text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-all duration-150 hover:bg-[#CBE8DC] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
                        >
                          <Download className="h-3.5 w-3.5 shrink-0" strokeWidth={2.3} aria-hidden="true" />
                          <span>Download</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )
          }
        </TabStatusState>

        {/* Return to Dashboard Button */}
        {isAuthenticated && onBackToDashboard && (
          <button
            type="button"
            onClick={onBackToDashboard}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-[16px] bg-[#E8F9F1] border border-[#B7DFD1] text-[#004D40] font-display text-[13.5px] font-bold inline-flex items-center justify-center gap-2 transition-all duration-150 hover:bg-[#F2FBF7] hover:border-[#B7DFD1] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
          >
            <Undo2 className="h-4 w-4 shrink-0 text-[#00695C]" strokeWidth={2.3} aria-hidden="true" />
            <span>Return to Dashboard</span>
          </button>
        )}
      </section>
    </div>
  );
};
