import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Calendar,
  IndianRupee,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  CSR_SPONSORSHIP_STATUS_OPTIONS,
  checkCsrAdminAccess,
  fetchAdminCsrSponsorships,
  formatInrAmount,
  updateAdminCsrSponsorshipStatus,
  type CsrSponsorshipAdminRecord,
  type CsrSponsorshipStatus,
} from '../../services/csrSponsorshipService.ts';

const STATUS_BADGE_STYLES: Record<CsrSponsorshipStatus, string> = {
  New: 'bg-[#E8F9F1] text-[#00695C] border-[#B2DFDB]',
  'Under Review': 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
  Contacted: 'bg-[#E8F9F1] text-[#004D40] border-[#80CBC4]',
  Approved: 'bg-[#D1FAE5] text-[#065F46] border-[#6EE7B7]',
  Rejected: 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
};

function formatDateIndia(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

/**
 * Administrator-only CSR Sponsorship Inquiries Manager.
 * Verifies admin authorization strictly via the backend (`GET /api/admin/csr/access`)
 * before rendering anything. Never exposes submissions to non-admin or signed-out users.
 */
export const CsrAdminSubmissionsPanel: React.FC<{
  isAuthenticated: boolean;
}> = ({ isAuthenticated }) => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [submissions, setSubmissions] = useState<CsrSponsorshipAdminRecord[]>(
    [],
  );
  const [statusFilter, setStatusFilter] = useState<CsrSponsorshipStatus | 'All'>(
    'All',
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadSubmissions = useCallback(
    async (filter: CsrSponsorshipStatus | 'All') => {
      setLoading(true);
      setError(null);
      const res = await fetchAdminCsrSponsorships(
        filter === 'All' ? undefined : filter,
      );
      if (res.ok) {
        setSubmissions(res.submissions);
      } else {
        setError(res.error);
      }
      setLoading(false);
    },
    [],
  );

  useEffect(() => {
    let active = true;

    if (!isAuthenticated) {
      setIsAdmin(false);
      setCheckingAccess(false);
      setSubmissions([]);
      return;
    }

    setCheckingAccess(true);
    void checkCsrAdminAccess().then((allowed) => {
      if (!active) return;
      setIsAdmin(allowed);
      setCheckingAccess(false);
      if (allowed) {
        void loadSubmissions(statusFilter);
      }
    });

    return () => {
      active = false;
    };
  }, [isAuthenticated, loadSubmissions, statusFilter]);

  const handleStatusChange = async (
    id: string,
    nextStatus: CsrSponsorshipStatus,
  ) => {
    setUpdatingId(id);
    setError(null);
    const res = await updateAdminCsrSponsorshipStatus(id, nextStatus);
    if (res.ok) {
      setSubmissions((prev) =>
        prev.map((item) => (item.id === id ? res.submission : item)),
      );
    } else {
      setError(res.error);
    }
    setUpdatingId(null);
  };

  if (!isAuthenticated || checkingAccess || !isAdmin) {
    return null;
  }

  return (
    <section
      aria-label="Admin CSR sponsorship inquiries"
      className="rounded-[24px] bg-white border border-[#DDEBE5] p-4 sm:p-5 shadow-[0_14px_30px_-16px_rgba(0,77,64,0.18)] space-y-4"
    >
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="h-10 w-10 rounded-2xl bg-gradient-to-br from-[#004D40] to-[#00695C] text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-[16.5px] font-extrabold text-[#172B27] leading-snug">
              Admin: CSR Sponsorship Inquiries
            </h3>
            <p className="text-[12px] text-[#667873] mt-0.5">
              Private administrator view · Manage sponsorship registrations and
              review status.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadSubmissions(statusFilter)}
          disabled={loading}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-full bg-[#E8F9F1] border border-[#B2DFDB] text-[#004D40] font-display text-[12px] font-bold hover:bg-[#D9F0EC] disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Refresh</span>
        </button>
      </div>

      {/* Status Filter Pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {(['All', ...CSR_SPONSORSHIP_STATUS_OPTIONS] as const).map((status) => {
          const active = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`min-h-[36px] px-3 py-1 rounded-full font-display text-[11.5px] font-bold border transition-colors ${
                active
                  ? 'bg-[#00695C] text-white border-[#00695C]'
                  : 'bg-[#FFFDF6] text-[#172B27] border-[#DDEBE5] hover:border-[#00695C]/50'
              }`}
            >
              {status}
            </button>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-[12px] text-[#991B1B]"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading && submissions.length === 0 ? (
        <div className="py-8 flex items-center justify-center gap-2 text-[12.5px] text-[#667873]">
          <Loader2 className="h-4 w-4 animate-spin text-[#00695C]" aria-hidden="true" />
          <span>Loading CSR sponsorship submissions...</span>
        </div>
      ) : submissions.length === 0 ? (
        <div className="rounded-[16px] bg-[#F5FBF8] border border-[#DDEBE5] p-5 text-center text-[12.5px] text-[#667873]">
          No CSR sponsorship registrations found
          {statusFilter !== 'All' ? ` with status "${statusFilter}"` : ''}.
        </div>
      ) : (
        <div className="space-y-3">
          {submissions.map((item) => (
            <article
              key={item.id}
              className="rounded-[18px] bg-[#F5FBF8] border border-[#DDEBE5] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-display text-[11px] font-extrabold text-[#00695C] bg-[#E8F9F1] border border-[#B2DFDB] px-2 py-0.5 rounded-full">
                      {item.referenceCode}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${STATUS_BADGE_STYLES[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <h4 className="font-display text-[15px] font-extrabold text-[#172B27] mt-1.5 flex items-center gap-1.5">
                    <Building2
                      className="h-4 w-4 text-[#00695C] shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item.organizationName}</span>
                  </h4>
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor={`status-${item.id}`}
                    className="sr-only"
                  >
                    Update status for {item.organizationName}
                  </label>
                  <select
                    id={`status-${item.id}`}
                    value={item.status}
                    disabled={updatingId === item.id}
                    onChange={(e) =>
                      void handleStatusChange(
                        item.id,
                        e.target.value as CsrSponsorshipStatus,
                      )
                    }
                    className="min-h-[40px] px-3 py-1.5 rounded-[10px] bg-white border border-[#DDEBE5] text-[12.5px] font-bold text-[#172B27] focus:outline-none focus:border-[#00695C]"
                  >
                    {CSR_SPONSORSHIP_STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px] text-[#3B524C]">
                <p className="flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-[#00695C] shrink-0" aria-hidden="true" />
                  <span>
                    <strong>{item.contactPerson}</strong> · {item.designation}
                  </span>
                </p>
                <p className="flex items-center gap-1.5">
                  <IndianRupee className="h-3.5 w-3.5 text-[#E59800] shrink-0" aria-hidden="true" />
                  <span>
                    <strong>{formatInrAmount(item.contributionAmountInr)}</strong>{' '}
                    · {item.sponsorshipCategory}
                  </span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#00695C] shrink-0" aria-hidden="true" />
                  <span>{item.mobileNumber}</span>
                </p>
                <p className="flex items-center gap-1.5 break-all">
                  <Mail className="h-3.5 w-3.5 text-[#00695C] shrink-0" aria-hidden="true" />
                  <span>{item.emailAddress}</span>
                </p>
                <p className="sm:col-span-2 flex items-start gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#00695C] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item.organizationAddress}</span>
                </p>
                <p className="sm:col-span-2 flex items-center gap-1.5 text-[11.5px] text-[#667873]">
                  <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Submitted: {formatDateIndia(item.createdAt)}</span>
                </p>
              </div>

              <div className="rounded-[12px] bg-white border border-[#DDEBE5] p-3 text-[12px] text-[#172B27] leading-relaxed">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#667873] mb-1">
                  Sponsorship Proposal
                </p>
                <p className="whitespace-pre-line">{item.sponsorshipProposal}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
