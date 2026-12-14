import React, { useEffect } from 'react';
import {
  BellRing,
  BookOpen,
  Building2,
  ChevronRight,
  Home,
  Info,
  UserRound,
  X,
} from 'lucide-react';
import { FOUNDATION_IDENTITY } from '../../data/foundation.ts';
import type { TabId } from '../../types/foundation.ts';
import { FoundationLogo } from './FoundationLogo.tsx';

export interface QuickMenuSheetProps {
  open: boolean;
  activeTab: TabId;
  onClose: () => void;
  onSelectTab: (tab: TabId) => void;
  onOpenAbout: () => void;
  onOpenProfile?: () => void;
}

const MENU_ITEMS: ReadonlyArray<{
  tab: TabId;
  label: string;
  caption: string;
  icon: typeof Home;
}> = [
  { tab: 'home', label: 'Home', caption: 'Overview & highlights', icon: Home },
  { tab: 'programs', label: 'Programs', caption: 'GTST+, training & STEM', icon: BookOpen },
  { tab: 'updates', label: 'Updates', caption: 'Announcements & notices', icon: BellRing },
  { tab: 'csr', label: 'CSR', caption: 'Partnerships & proposals', icon: Building2 },
];

export const QuickMenuSheet: React.FC<QuickMenuSheetProps> = ({
  open,
  activeTab,
  onClose,
  onSelectTab,
  onOpenAbout,
  onOpenProfile,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#004D40]/35 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Foundation navigation menu"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] rounded-t-[28px] bg-[#FFFDF6] border-t border-[#DDEBE5] px-[18px] pt-3 pb-6 pb-safe shadow-[0_-18px_48px_-12px_rgba(0,77,64,0.28)] max-h-[84dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="w-10 h-1.5 rounded-full bg-[#B7DFD1] mx-auto mb-3"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[#DDEBE5]">
          <div className="flex items-center gap-3 min-w-0">
            <FoundationLogo size="sm" shape="circle" />
            <div className="min-w-0">
              <h2 className="font-display text-[14.5px] font-bold text-[#172B27] truncate">
                {FOUNDATION_IDENTITY.organizationName}
              </h2>
              <p className="text-[11px] text-[#667873] leading-snug mt-0.5">
                {FOUNDATION_IDENTITY.legalIdentity}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="min-h-[44px] min-w-[44px] rounded-full bg-white border border-[#DDEBE5] flex items-center justify-center text-[#172B27] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3.5 overflow-y-auto space-y-2">
          {onOpenProfile && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenProfile();
              }}
              className="w-full min-h-[56px] rounded-[20px] bg-white border border-[#B7DFD1] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left shadow-[0_6px_18px_-12px_rgba(0,105,92,0.16)] active:scale-[0.985] transition-transform duration-150"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="h-10 w-10 rounded-2xl bg-[#00695C] text-white flex items-center justify-center shrink-0">
                  <UserRound className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-[14px] font-bold text-[#172B27] truncate">
                    My Profile &amp; Settings
                  </p>
                  <p className="text-[12px] text-[#667873] truncate">
                    Manage your account and preferences
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#667873] shrink-0" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAbout();
            }}
            className="w-full min-h-[56px] rounded-[20px] bg-white border border-[#DDEBE5] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left shadow-[0_6px_18px_-12px_rgba(0,77,64,0.12)] active:scale-[0.985] transition-transform duration-150"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="h-10 w-10 rounded-2xl bg-[#E8F9F1] text-[#00695C] flex items-center justify-center shrink-0">
                <Info className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-[14px] font-bold text-[#172B27] truncate">
                  About Give Laurels Foundation
                </p>
                <p className="text-[12px] text-[#667873] truncate">
                  Mission, vision &amp; ISO-certified identity
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#667873] shrink-0" aria-hidden="true" />
          </button>

          <div className="rounded-[22px] bg-white border border-[#DDEBE5] divide-y divide-[#E8F9F1] overflow-hidden shadow-[0_6px_18px_-12px_rgba(0,77,64,0.12)]">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const isCurrent = activeTab === item.tab;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectTab(item.tab);
                  }}
                  className="w-full min-h-[54px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors hover:bg-[#E8F9F1]/60 active:bg-[#E8F9F1]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isCurrent
                          ? 'bg-[#00695C] text-white'
                          : 'bg-[#E8F9F1] text-[#00695C]'
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`font-display text-[13.5px] font-bold truncate ${
                          isCurrent ? 'text-[#004D40]' : 'text-[#172B27]'
                        }`}
                      >
                        {item.label}
                      </p>
                      <p className="text-[11.5px] text-[#667873] truncate">
                        {item.caption}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#667873] shrink-0" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
