import React from 'react';
import { Award, Heart, Medal, Tablet, Trophy } from 'lucide-react';
import {
  GTST_CONTENT,
  GTST_SCHOLARSHIP_TIERS,
  type GtstScholarshipTier,
} from '../../data/gtst.ts';

function getTierStyles(tier: GtstScholarshipTier) {
  if (tier.medal === 'gold') {
    return {
      card: 'bg-gradient-to-br from-[#00695C] to-[#004D40] text-white border-[#004D40] shadow-[0_16px_34px_-16px_rgba(0,105,92,0.58)]',
      badge: 'bg-white/20 text-white border border-white/25',
      title: 'text-white',
      amount: 'text-white',
      benefits: 'text-[#E8F9F1]',
      iconBg: 'bg-white/18 text-white',
      Icon: Trophy,
    };
  }
  if (tier.medal === 'silver') {
    return {
      card: 'bg-white text-[#172B27] border-[#CFE2FF] shadow-[0_12px_28px_-16px_rgba(59,111,216,0.22)]',
      badge: 'bg-[#E6F5F3] text-[#2D60C8] border border-[#CFE2FF]',
      title: 'text-[#172B27]',
      amount: 'text-[#2D60C8]',
      benefits: 'text-[#667873]',
      iconBg: 'bg-[#E6F5F3] text-[#3B6FD8]',
      Icon: Medal,
    };
  }
  return {
    card: 'bg-white text-[#172B27] border-[#FAD0D0] shadow-[0_12px_28px_-16px_rgba(255,107,107,0.2)]',
    badge: 'bg-[#FFF0F0] text-[#C93B3B] border border-[#FAD0D0]',
    title: 'text-[#172B27]',
    amount: 'text-[#C93B3B]',
    benefits: 'text-[#667873]',
    iconBg: 'bg-[#FFF0F0] text-[#D94343]',
    Icon: Award,
  };
}

/**
 * Rewards & Recognition — three distinct scholarship tier cards plus
 * Top 100 State Tablets and 30 Special Prizes for Girls per State highlights.
 */
export const GtstRewardsSection: React.FC = () => {
  return (
    <section aria-label="Scholarship awards and recognition" className="space-y-3.5">
      <div>
        <p className="font-display text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#00695C]">
          Rewards &amp; Recognition
        </p>
        <h2 className="font-display text-[19px] font-bold text-[#172B27] mt-0.5 leading-snug">
          Scholarship Awards
        </h2>
        <p className="text-[13px] text-[#667873] mt-0.5">
          Compete at three levels — every level comes with real rewards.
        </p>
      </div>

      {/* Three Distinct Scholarship Tier Cards */}
      <div className="space-y-3">
        {GTST_SCHOLARSHIP_TIERS.map((tier) => {
          const styles = getTierStyles(tier);
          const TierIcon = styles.Icon;

          return (
            <article
              key={tier.id}
              className={`rounded-[24px] border p-4.5 ${styles.card}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`h-11 w-11 rounded-2xl shrink-0 flex items-center justify-center ${styles.iconBg}`}
                    aria-hidden="true"
                  >
                    <TierIcon className="h-5 w-5" strokeWidth={2.2} />
                  </span>
                  <div className="min-w-0">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-lg font-display text-[10.5px] font-bold uppercase tracking-[0.04em] ${styles.badge}`}
                    >
                      {tier.tierLabel}
                    </span>
                    <h3
                      className={`font-display text-[15.5px] font-bold mt-1 leading-snug ${styles.title}`}
                    >
                      {tier.level}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="mt-3.5 pt-3 border-t border-current/10 flex items-baseline justify-between gap-2 flex-wrap">
                <p
                  className={`font-display text-[24px] font-extrabold tracking-tight tabular-nums leading-none ${styles.amount}`}
                >
                  {tier.amount}
                </p>
                <p className={`text-[12px] font-semibold ${styles.benefits}`}>
                  {tier.benefits}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Additional Honors: Top 100 Tablets & 30 Girls' Special Prizes */}
      <div className="grid grid-cols-1 gap-2.5">
        <div className="rounded-[20px] bg-white border border-[#B7DFD1] p-4 shadow-[0_10px_24px_-16px_rgba(0,105,92,0.18)] flex items-start gap-3">
          <span
            className="h-10 w-10 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Tablet className="h-5 w-5" strokeWidth={2.1} />
          </span>
          <p className="text-[13px] font-semibold leading-relaxed text-[#172B27]">
            {GTST_CONTENT.tabletsHighlight}
          </p>
        </div>

        <div className="rounded-[20px] bg-[#FFF0F0]/65 border border-[#FAD0D0] p-4 shadow-[0_10px_24px_-16px_rgba(255,107,107,0.16)] flex items-start gap-3">
          <span
            className="h-10 w-10 rounded-2xl bg-white text-[#D94343] flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <Heart className="h-5 w-5" strokeWidth={2.1} />
          </span>
          <p className="text-[13px] font-semibold leading-relaxed text-[#8D2455]">
            {GTST_CONTENT.girlsEmpowermentHighlight}
          </p>
        </div>
      </div>
    </section>
  );
};
