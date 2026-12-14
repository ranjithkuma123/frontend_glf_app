import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Brain,
  Calculator,
  Download,
  Eye,
  FlaskConical,
  Info,
  type LucideIcon,
} from 'lucide-react';
import {
  GTST_CLASS_SYLLABI,
  GTST_SYLLABUS_SUBJECTS,
  type GtstClassLevel,
} from '../../data/gtst.ts';
import type { InAppBrowserRequest } from '../../services/inAppBrowserPolicy.ts';
import type { PastelAccent } from '../../theme/tokens.ts';

export interface GtstSyllabusSectionProps {
  onOpenInAppBrowser: (request: InAppBrowserRequest) => void;
}

const SUBJECT_ICONS: Record<string, LucideIcon> = {
  english: BookOpen,
  science: FlaskConical,
  mathematics: Calculator,
  reasoning: Brain,
};

const SUBJECT_TONES: Record<PastelAccent, { bg: string; text: string }> = {
  violet: { bg: 'bg-[#E8F9F1]', text: 'text-[#00695C]' },
  blue: { bg: 'bg-[#E6F5F3]', text: 'text-[#2D60C8]' },
  pink: { bg: 'bg-[#FFF0F0]', text: 'text-[#C93B3B]' },
  peach: { bg: 'bg-[#FFF0E3]', text: 'text-[#C96E1E]' },
  mint: { bg: 'bg-[#E3F7EF]', text: 'text-[#1E8A60]' },
};

/**
 * Interactive GTST+ Curriculum & Class 6–9 Syllabus section.
 * - Opens View Syllabus inside the embedded in-app browser when a verified HTTPS
 *   syllabus PDF URL is configured.
 * - Initiates a safe direct PDF download on Download Syllabus when available.
 * - Never fabricates fake PDF links or placeholder downloads when files are absent.
 */
export const GtstSyllabusSection: React.FC<GtstSyllabusSectionProps> = ({
  onOpenInAppBrowser,
}) => {
  const [selectedClass, setSelectedClass] = useState<GtstClassLevel>(6);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const activeSyllabus = useMemo(
    () =>
      GTST_CLASS_SYLLABI.find((item) => item.classNumber === selectedClass) ??
      GTST_CLASS_SYLLABI[0],
    [selectedClass],
  );

  const handleClassChange = (classNumber: GtstClassLevel) => {
    setSelectedClass(classNumber);
    setStatusMessage(null);
  };

  const handleViewSyllabus = () => {
    if (activeSyllabus.pdfUrl) {
      setStatusMessage(null);
      onOpenInAppBrowser({
        url: activeSyllabus.pdfUrl,
        title: `${activeSyllabus.label} Syllabus — GTST+`,
        programId: 'gtst-plus',
      });
      return;
    }

    setStatusMessage(
      `The official ${activeSyllabus.label} GTST+ syllabus PDF has not been published to the app yet. It will open directly inside the app as soon as the official file URL is configured.`,
    );
  };

  const handleDownloadSyllabus = () => {
    if (activeSyllabus.pdfUrl) {
      setStatusMessage(null);
      const anchor = document.createElement('a');
      anchor.href = activeSyllabus.pdfUrl;
      anchor.download = `GTST-Plus-Class-${activeSyllabus.classNumber}-Syllabus.pdf`;
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      return;
    }

    setStatusMessage(
      `The official ${activeSyllabus.label} GTST+ syllabus PDF is currently unavailable for download. Once the official syllabus document is uploaded, tapping Download Syllabus will save the PDF securely.`,
    );
  };

  return (
    <section aria-label="GTST+ curriculum and syllabus" className="space-y-3.5">
      <div>
        <p className="font-display text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#00695C]">
          Curriculum
        </p>
        <h2 className="font-display text-[19px] font-bold text-[#172B27] mt-0.5 leading-snug">
          GTST+ Syllabus
        </h2>
        <p className="text-[13px] text-[#667873] mt-0.5">
          Select your class to view or download the syllabus.
        </p>
      </div>

      <div className="rounded-[26px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_12px_30px_-16px_rgba(0,105,92,0.16)] space-y-4">
        {/* Subjects Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {GTST_SYLLABUS_SUBJECTS.map((subject) => {
            const Icon = SUBJECT_ICONS[subject.id] ?? BookOpen;
            const tone = SUBJECT_TONES[subject.accent];
            return (
              <div
                key={subject.id}
                className="flex items-center gap-2.5 rounded-[16px] bg-[#F5FBF8] border border-[#DDEBE5] px-3 py-2.5"
              >
                <span
                  className={`h-8 w-8 rounded-xl shrink-0 flex items-center justify-center ${tone.bg} ${tone.text}`}
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" strokeWidth={2.1} />
                </span>
                <span className="font-display text-[13px] font-bold text-[#172B27]">
                  {subject.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Functional Class 6–9 Selector */}
        <div
          role="tablist"
          aria-label="Select class for GTST+ syllabus"
          className="grid grid-cols-4 gap-2"
        >
          {GTST_CLASS_SYLLABI.map((item) => {
            const isSelected = item.classNumber === selectedClass;
            return (
              <button
                key={item.classNumber}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleClassChange(item.classNumber)}
                className={`min-h-[42px] px-2 py-2 rounded-2xl font-display text-[12.5px] font-bold transition-all duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#00695C] ${
                  isSelected
                    ? 'bg-[#00695C] text-white shadow-[0_8px_18px_-8px_rgba(0,105,92,0.58)]'
                    : 'bg-[#F5FBF8] text-[#667873] border border-[#DDEBE5] hover:border-[#B7DFD1] hover:text-[#172B27]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Selected Class Syllabus Details Card */}
        <div
          role="tabpanel"
          aria-label={activeSyllabus.title}
          className="rounded-[20px] bg-[#F5FBF8] border border-[#B7DFD1] p-4 space-y-3"
        >
          <div>
            <h3 className="font-display text-[15px] font-bold text-[#172B27] leading-snug">
              {activeSyllabus.title}
            </h3>
            <p className="text-[12.5px] leading-relaxed text-[#667873] mt-1">
              {activeSyllabus.description}
            </p>
            <p className="text-[12px] leading-relaxed text-[#667873] mt-1">
              Tap &ldquo;View Syllabus&rdquo; to read inside the app, or tap
              &ldquo;Download Syllabus&rdquo; to save the PDF.
            </p>
          </div>

          {/* View & Download Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleViewSyllabus}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-2xl font-display text-[13.5px] font-semibold text-white bg-gradient-to-br from-[#00695C] to-[#004D40] shadow-[0_10px_20px_-8px_rgba(0,105,92,0.48)] transition-all hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
            >
              <Eye className="h-4 w-4 shrink-0" strokeWidth={2.1} aria-hidden="true" />
              <span>View Syllabus</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadSyllabus}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-2xl bg-white border-[1.5px] border-[#00695C] font-display text-[13.5px] font-semibold text-[#00695C] transition-colors hover:bg-[#E8F9F1]/40 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C]"
            >
              <Download className="h-4 w-4 shrink-0" strokeWidth={2.1} aria-hidden="true" />
              <span>Download Syllabus</span>
            </button>
          </div>

          {statusMessage && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-[16px] bg-white border border-[#B7DFD1] p-3 flex items-start gap-2.5"
            >
              <Info
                className="h-4 w-4 text-[#00695C] shrink-0 mt-0.5"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <p className="text-[12px] leading-relaxed text-[#172B27]">
                {statusMessage}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
