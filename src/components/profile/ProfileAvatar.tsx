import React, { useEffect, useState } from 'react';
import { UserRound } from 'lucide-react';

export interface ProfileAvatarProps {
  photoUrl?: string | null;
  displayName?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', { box: string; text: string; icon: string }> = {
  sm: { box: 'h-9 w-9', text: 'text-[12.5px]', icon: 'h-[18px] w-[18px]' },
  md: { box: 'h-12 w-12', text: 'text-[15px]', icon: 'h-5 w-5' },
  lg: { box: 'h-16 w-16', text: 'text-[20px]', icon: 'h-7 w-7' },
};

function getInitials(displayName?: string | null): string | null {
  if (!displayName) return null;
  const parts = displayName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return null;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Displays the authenticated user's real profile photo with graceful fallback
 * to initials or a clean user icon (zero broken image frames).
 */
export const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  photoUrl,
  displayName,
  size = 'md',
  className = '',
}) => {
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    setPhotoFailed(false);
  }, [photoUrl]);

  const { box, text, icon } = SIZE_CLASSES[size];
  const initials = getInitials(displayName);
  const showPhoto = Boolean(photoUrl) && !photoFailed;

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full overflow-hidden bg-[#E8F9F1] text-[#00695C] border border-[#B7DFD1] shrink-0 select-none ${box} ${className}`}
    >
      {showPhoto && photoUrl ? (
        <img
          src={photoUrl}
          alt={displayName ? `${displayName} profile photo` : 'Account profile photo'}
          referrerPolicy="no-referrer"
          onError={() => setPhotoFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : initials ? (
        <span className={`font-display font-bold leading-none ${text}`} aria-hidden="true">
          {initials}
        </span>
      ) : (
        <UserRound className={icon} strokeWidth={2} aria-hidden="true" />
      )}
    </span>
  );
};
