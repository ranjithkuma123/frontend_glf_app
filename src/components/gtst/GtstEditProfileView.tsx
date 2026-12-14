import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  Save,
} from 'lucide-react';
import { GTST_AUTH_CONFIG } from '../../data/gtstAuth.ts';
import {
  maskAadhaarStrict,
  updateGtstStudentProfile,
  validateGtstProfileUpdate,
  type GtstEditableProfileField,
  type GtstProfileUpdateInput,
  type GtstProfileUpdateValidationErrors,
  type GtstStudentProfile,
} from '../../services/gtstDashboardService.ts';
import { sanitizeIndianMobileDigits } from '../../services/gtstAuthService.ts';

export interface GtstEditProfileViewProps {
  profile: GtstStudentProfile | null;
  accessToken?: string;
  onProfileUpdated: (updated: GtstStudentProfile | null) => void;
  onUnauthorized: () => void;
  onCancel: () => void;
}

/**
 * 100% In-App GTST+ Edit Profile Screen.
 *
 * - Loads current authenticated student values.
 * - Keeps protected identity fields (Registration ID, Aadhaar Number) strictly read-only.
 * - Restricts edits to backend-permitted mutable fields.
 * - Validates inputs and submits via HTTPS PATCH to the existing profile update API.
 */
export const GtstEditProfileView: React.FC<GtstEditProfileViewProps> = ({
  profile,
  accessToken,
  onProfileUpdated,
  onUnauthorized,
  onCancel,
}) => {
  const [form, setForm] = useState<GtstProfileUpdateInput>({
    fullName: profile?.fullName ?? '',
    email: profile?.email ?? '',
    mobile: profile?.mobile ? sanitizeIndianMobileDigits(profile.mobile) : '',
    gender: profile?.gender ?? '',
    studentClass: profile?.studentClass ?? '',
    school: profile?.school ?? '',
    schoolType: profile?.schoolType ?? '',
    medium: profile?.medium ?? '',
    parentName: profile?.parentName ?? '',
  });
  const [errors, setErrors] = useState<GtstProfileUpdateValidationErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error' | 'pending';
    message: string;
  } | null>(null);

  const allowedFields = profile?.editableFields;
  const isFieldEditable = (field: GtstEditableProfileField): boolean =>
    !allowedFields || allowedFields.includes(field);

  const isBackendSupported = Boolean(GTST_AUTH_CONFIG.profileUpdateApiUrl);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;

    const validation = validateGtstProfileUpdate(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      setFeedback(null);
      return;
    }

    setErrors({});
    setFeedback(null);
    setIsSaving(true);

    try {
      const result = await updateGtstStudentProfile(form, {
        accessToken,
        allowedFields,
      });

      if (result.status === 'unauthorized') {
        onUnauthorized();
        return;
      }

      if (result.status === 'pending_backend') {
        setFeedback({ kind: 'pending', message: result.message });
        return;
      }

      if (result.status === 'error') {
        setFeedback({ kind: 'error', message: result.message });
        return;
      }

      setFeedback({
        kind: 'success',
        message: 'Profile updated successfully. Refreshing your dashboard...',
      });
      onProfileUpdated(result.status === 'loaded' ? result.data : null);
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    'w-full min-h-[46px] rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] px-3.5 py-2.5 text-[14px] text-[#172B27] placeholder:text-[#667873] focus:bg-white focus:border-[#00695C] focus:outline-none focus:ring-2 focus:ring-[#00695C]/25 disabled:opacity-60';

  if (!profile) {
    return (
      <div className="rounded-[24px] bg-white border border-[#DDEBE5] p-5 text-center space-y-3">
        <p className="font-display text-[15px] font-bold text-[#172B27]">
          Student profile unavailable
        </p>
        <p className="text-[12.5px] text-[#667873]">
          Please wait for your student profile to load from the backend before editing.
        </p>
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#E8F9F1] text-[#004D40] font-display text-[13px] font-bold"
        >
          Back to Profile
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4 pb-4">
      <section
        aria-label="Edit Student Profile"
        className="rounded-[24px] bg-white border border-[#DDEBE5] p-5 shadow-[0_14px_34px_-18px_rgba(0,105,92,0.2)] space-y-4"
      >
        <div>
          <h1 className="font-display text-[19px] font-extrabold text-[#172B27]">
            Edit Profile
          </h1>
          <p className="text-[12.5px] text-[#667873] mt-0.5">
            Protected identity fields (Registration ID & Aadhaar Number) cannot be edited.
          </p>
        </div>

        {/* Locked Read-Only Identity Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-2xl bg-[#FFFDF6] border border-[#DDEBE5] p-3.5">
          <div>
            <p className="text-[11px] font-semibold uppercase text-[#667873] flex items-center gap-1">
              <Lock className="h-3 w-3 text-[#00695C]" aria-hidden="true" />
              <span>Registration ID</span>
            </p>
            <p className="text-[13.5px] font-bold text-[#172B27] mt-0.5 tabular-nums">
              {profile.registrationId}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase text-[#667873] flex items-center gap-1">
              <Lock className="h-3 w-3 text-[#00695C]" aria-hidden="true" />
              <span>Aadhaar Number</span>
            </p>
            <p className="text-[13.5px] font-bold text-[#172B27] mt-0.5 tabular-nums">
              {maskAadhaarStrict(profile.aadhaarMasked)}
            </p>
          </div>
        </div>

        {!isBackendSupported && (
          <div
            role="status"
            className="rounded-2xl bg-[#FFF0F0]/65 border border-[#FAD0D0] p-3.5 text-[12px] text-[#172B27] leading-relaxed"
          >
            Profile editing is pending backend integration (VITE_GTST_PROFILE_UPDATE_API_URL is not configured yet). Changes cannot be saved until connected.
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-3.5">
          <div>
            <label htmlFor="gtst-edit-name" className="block font-display text-[12.5px] font-bold text-[#172B27] mb-1">
              Full Name
            </label>
            <input
              id="gtst-edit-name"
              type="text"
              value={form.fullName ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
              disabled={!isFieldEditable('fullName') || isSaving}
              className={inputClass}
            />
            {errors.fullName && (
              <p role="alert" className="mt-1 text-[12px] text-[#B32D2D] font-medium">
                {errors.fullName}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="gtst-edit-email" className="block font-display text-[12.5px] font-bold text-[#172B27] mb-1">
                Email
              </label>
              <input
                id="gtst-edit-email"
                type="email"
                value={form.email ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                disabled={!isFieldEditable('email') || isSaving}
                className={inputClass}
              />
              {errors.email && (
                <p role="alert" className="mt-1 text-[12px] text-[#B32D2D] font-medium">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="gtst-edit-mobile" className="block font-display text-[12.5px] font-bold text-[#172B27] mb-1">
                Mobile
              </label>
              <input
                id="gtst-edit-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.mobile ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    mobile: sanitizeIndianMobileDigits(e.target.value),
                  }))
                }
                disabled={!isFieldEditable('mobile') || isSaving}
                className={inputClass}
              />
              {errors.mobile && (
                <p role="alert" className="mt-1 text-[12px] text-[#B32D2D] font-medium">
                  {errors.mobile}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="gtst-edit-gender" className="block font-display text-[12.5px] font-bold text-[#172B27] mb-1">
                Gender
              </label>
              <input
                id="gtst-edit-gender"
                type="text"
                value={form.gender ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, gender: e.target.value }))}
                disabled={!isFieldEditable('gender') || isSaving}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="gtst-edit-class" className="block font-display text-[12.5px] font-bold text-[#172B27] mb-1">
                Class
              </label>
              <input
                id="gtst-edit-class"
                type="text"
                value={form.studentClass ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, studentClass: e.target.value }))}
                disabled={!isFieldEditable('studentClass') || isSaving}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="gtst-edit-school" className="block font-display text-[12.5px] font-bold text-[#172B27] mb-1">
              School
            </label>
            <input
              id="gtst-edit-school"
              type="text"
              value={form.school ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, school: e.target.value }))}
              disabled={!isFieldEditable('school') || isSaving}
              className={inputClass}
            />
            {errors.school && (
              <p role="alert" className="mt-1 text-[12px] text-[#B32D2D] font-medium">
                {errors.school}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="gtst-edit-school-type" className="block font-display text-[12.5px] font-bold text-[#172B27] mb-1">
                School Type
              </label>
              <input
                id="gtst-edit-school-type"
                type="text"
                value={form.schoolType ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, schoolType: e.target.value }))}
                disabled={!isFieldEditable('schoolType') || isSaving}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="gtst-edit-medium" className="block font-display text-[12.5px] font-bold text-[#172B27] mb-1">
                Medium
              </label>
              <input
                id="gtst-edit-medium"
                type="text"
                value={form.medium ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, medium: e.target.value }))}
                disabled={!isFieldEditable('medium') || isSaving}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="gtst-edit-parent" className="block font-display text-[12.5px] font-bold text-[#172B27] mb-1">
              Father / Parent Name
            </label>
            <input
              id="gtst-edit-parent"
              type="text"
              value={form.parentName ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, parentName: e.target.value }))}
              disabled={!isFieldEditable('parentName') || isSaving}
              className={inputClass}
            />
            {errors.parentName && (
              <p role="alert" className="mt-1 text-[12px] text-[#B32D2D] font-medium">
                {errors.parentName}
              </p>
            )}
          </div>

          {feedback && (
            <div
              role={feedback.kind === 'success' ? 'status' : 'alert'}
              className={`rounded-2xl border p-3.5 flex items-start gap-2.5 ${
                feedback.kind === 'success'
                  ? 'bg-[#E8F9F1] border-[#B7DFD1]'
                  : 'bg-[#FFF0F0]/65 border-[#FAD0D0]'
              }`}
            >
              {feedback.kind === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-[#004D40] shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 text-[#B32D2D] shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <p className="text-[12.5px] text-[#172B27] leading-relaxed">
                {feedback.message}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] font-display text-[13.5px] font-bold text-[#172B27]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || !isBackendSupported}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-2xl bg-gradient-to-br from-[#00695C] to-[#004D40] text-white font-display text-[13.5px] font-bold disabled:opacity-55"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
