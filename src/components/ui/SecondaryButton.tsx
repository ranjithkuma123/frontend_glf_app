import React from 'react';

export interface SecondaryButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  fullWidth?: boolean;
  tone?: 'lavender' | 'mint' | 'surface' | 'amber';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const SecondaryButton: React.FC<SecondaryButtonProps> = ({
  children,
  fullWidth = false,
  tone = 'mint',
  leftIcon,
  rightIcon,
  className = '',
  type = 'button',
  ...rest
}) => {
  const toneClasses =
    tone === 'amber'
      ? 'bg-[#FFC107] text-[#004D40] border border-[#F5B000] shadow-[0_6px_16px_-6px_rgba(255,193,7,0.5)] hover:brightness-105'
      : tone === 'surface'
        ? 'bg-white text-[#172B27] border border-[#DDEBE5] hover:border-[#B7DFD1] hover:text-[#00695C]'
        : 'bg-[#E8F9F1] text-[#004D40] border border-[#B7DFD1] hover:bg-[#D5F2E4]';

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-2xl font-display text-[14px] font-semibold whitespace-nowrap transition-all duration-150 active:scale-[0.98] disabled:opacity-55 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00695C] ${toneClasses} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...rest}
    >
      {leftIcon && <span className="shrink-0">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
};
