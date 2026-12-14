import React, { useEffect } from 'react';
import { AlertCircle, Loader2, LogOut, X } from 'lucide-react';

export interface LogoutConfirmDialogProps {
  open: boolean;
  isLoggingOut: boolean;
  errorMessage?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Viewport-safe mobile confirmation dialog shown before signing out.
 * Fits cleanly across 360px–430px viewports with accessible controls.
 */
export const LogoutConfirmDialog: React.FC<LogoutConfirmDialogProps> = ({
  open,
  isLoggingOut,
  errorMessage,
  onCancel,
  onConfirm,
}) => {
  useEffect(() => {
    if (!open || isLoggingOut) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLoggingOut, onCancel, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172B27]/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-dialog-title"
      aria-describedby="logout-dialog-desc"
      onClick={() => {
        if (!isLoggingOut) onCancel();
      }}
    >
      <div
        className="w-full max-w-[380px] rounded-[26px] bg-white border border-[#DDEBE5] p-5 shadow-[0_24px_60px_-16px_rgba(0,77,64,0.34)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <span className="h-11 w-11 rounded-2xl bg-[#FFF0F0] text-[#D94343] flex items-center justify-center shrink-0">
            <LogOut className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
          </span>

          <button
            type="button"
            disabled={isLoggingOut}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="min-h-[40px] min-w-[40px] rounded-full bg-[#F5FBF8] border border-[#DDEBE5] flex items-center justify-center text-[#667873] hover:text-[#172B27] active:scale-95 disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <h2
          id="logout-dialog-title"
          className="font-display text-[17.5px] font-bold text-[#172B27] mt-3.5"
        >
          Sign out of your account?
        </h2>
        <p
          id="logout-dialog-desc"
          className="text-[13px] leading-relaxed text-[#667873] mt-1.5"
        >
          Your active authentication session on this device will be ended. You
          can sign back in anytime to manage your profile.
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-[14px] bg-[#FFF0F0] border border-[#FAD0D0] px-3 py-2.5 text-[12px] text-[#9E2A5E]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={isLoggingOut}
            onClick={onCancel}
            className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#F5FBF8] border border-[#DDEBE5] text-[#172B27] font-display text-[13.5px] font-semibold transition-colors hover:border-[#B7DFD1] active:scale-[0.98] disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isLoggingOut}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#D94343] text-white font-display text-[13.5px] font-semibold shadow-[0_10px_20px_-8px_rgba(255,107,107,0.5)] transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
          >
            {isLoggingOut ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Signing Out...</span>
              </>
            ) : (
              <span>Logout</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
