import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { GTST_FAQS } from '../../data/gtst.ts';

/**
 * Expandable accordion cards for GTST+ FAQs with smooth height transition
 * and comfortable 54px mobile touch targets.
 */
export const GtstFaqAccordion: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(GTST_FAQS[0]?.id ?? null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-2.5">
      {GTST_FAQS.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const buttonId = `faq-trigger-${item.id}`;

        return (
          <div
            key={item.id}
            className={`rounded-[20px] bg-white border transition-colors duration-150 overflow-hidden shadow-[0_8px_22px_-14px_rgba(0,105,92,0.14)] ${
              isOpen ? 'border-[#26A69A]/70' : 'border-[#DDEBE5]'
            }`}
          >
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggleItem(item.id)}
              className="w-full min-h-[54px] px-4 py-3.5 flex items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#00695C]"
            >
              <span className="font-display text-[14px] font-semibold leading-snug text-[#172B27]">
                {item.question}
              </span>
              <span
                className={`h-8 w-8 rounded-xl shrink-0 flex items-center justify-center transition-all duration-200 ${
                  isOpen
                    ? 'bg-[#00695C] text-white rotate-180'
                    : 'bg-[#FFFDF6] text-[#00695C]'
                }`}
                aria-hidden="true"
              >
                <ChevronDown className="h-4 w-4" strokeWidth={2.2} />
              </span>
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="px-4 pb-4 pt-0.5 border-t border-[#FFFDF6]">
                  <p className="text-[13px] leading-relaxed text-[#667873] pt-2.5">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
