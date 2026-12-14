import React from 'react';
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  CircleCheck,
  Clock3,
  Info,
  Lock,
  type LucideIcon,
} from 'lucide-react';
import type { StatusVariant } from '../../types/foundation.ts';

export interface StatusBadgeProps {
  label: string;
  variant?: StatusVariant;
  className?: string;
}

const VARIANT_CONFIG: Record<
  StatusVariant,
  { container: string; icon: LucideIcon; iconColor: string }
> = {
  registration_open: {
    container: 'bg-[#E8F9F1] text-[#004D40] border border-[#B7DFD1]/70',
    icon: CircleCheck,
    iconColor: 'text-[#16834A]',
  },
  active: {
    container: 'bg-[#E8F9F1] text-[#004D40] border border-[#B7DFD1]/70',
    icon: CheckCircle2,
    iconColor: 'text-[#16834A]',
  },
  coming_soon: {
    container: 'bg-[#FFF8E1] text-[#8A5A00] border border-[#F7DF94]',
    icon: Clock3,
    iconColor: 'text-[#E69A16]',
  },
  closed: {
    container: 'bg-[#F2F6F4] text-[#172B27] border border-[#DDEBE5]',
    icon: Lock,
    iconColor: 'text-[#667873]',
  },
  upcoming: {
    container: 'bg-[#FFF8E1] text-[#8A5A00] border border-[#F7DF94]',
    icon: CalendarClock,
    iconColor: 'text-[#E69A16]',
  },
  completed: {
    container: 'bg-[#E8F9F1] text-[#004D40] border border-[#B7DFD1]/70',
    icon: CheckCircle2,
    iconColor: 'text-[#00695C]',
  },
  announcement: {
    container: 'bg-[#FFF0F0] text-[#B83232] border border-[#FAD0D0]',
    icon: Bell,
    iconColor: 'text-[#FF6B6B]',
  },
  info: {
    container: 'bg-[#E6F5F3] text-[#004D40] border border-[#B2DFDB]',
    icon: Info,
    iconColor: 'text-[#00695C]',
  },
};

/**
 * Accessible semantic status badge styled with the Give Laurels Foundation
 * Deep Teal, Mint Green, Amber, and Coral palette.
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  variant = 'info',
  className = '',
}) => {
  const { container, icon: Icon, iconColor } = VARIANT_CONFIG[variant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-semibold leading-none whitespace-nowrap shrink-0 ${container} ${className}`}
    >
      <Icon className={`h-3.5 w-3.5 shrink-0 ${iconColor}`} strokeWidth={2.2} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
