import React, { useEffect, useRef, useState } from 'react';
import { BeauticianAboutSection } from '../components/beautician/BeauticianAboutSection.tsx';
import { BeauticianEquipmentNotice } from '../components/beautician/BeauticianEquipmentNotice.tsx';
import { BeauticianHeroCard } from '../components/beautician/BeauticianHeroCard.tsx';
import { BeauticianLearnGrid } from '../components/beautician/BeauticianLearnGrid.tsx';
import { BeauticianRegistrationCta } from '../components/beautician/BeauticianRegistrationCta.tsx';
import { BEAUTICIAN_CONTENT } from '../data/beautician.ts';
import type { InAppBrowserRequest } from '../services/inAppBrowserPolicy.ts';

export interface BeauticianDetailScreenProps {
  onOpenInAppBrowser: (request: InAppBrowserRequest) => void;
}

/**
 * Complete Free Basic Beautician Training Course Detail Screen.
 * Integrates all official Hero, About Us, Training Programme, Important Equipment
 * Notice, and Registration CTA sections inside the established pastel lavender,
 * violet, pink, and white mobile design system, opening registration inside the
 * app's embedded browser without launching external browsers.
 */
export const BeauticianDetailScreen: React.FC<BeauticianDetailScreenProps> = ({
  onOpenInAppBrowser,
}) => {
  const [isOpeningRegistration, setIsOpeningRegistration] = useState(false);
  const cooldownTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current !== null) {
        window.clearTimeout(cooldownTimerRef.current);
      }
    };
  }, []);

  const handleRegisterClick = () => {
    if (isOpeningRegistration) {
      return;
    }

    setIsOpeningRegistration(true);
    onOpenInAppBrowser({
      url: BEAUTICIAN_CONTENT.registrationUrl,
      title: 'Beautician Training Registration',
      programId: 'beautician-training',
    });
    cooldownTimerRef.current = window.setTimeout(() => {
      setIsOpeningRegistration(false);
    }, 900);
  };

  return (
    <div className="space-y-6 pb-2 animate-screen-enter">
      {/* 1. Hero Section + Official Bridal Makeup Image + 5 Course Facts + Primary CTA */}
      <BeauticianHeroCard
        onRegisterClick={handleRegisterClick}
        isOpeningRegistration={isOpeningRegistration}
      />

      {/* 2. About Us + 4 Empowerment Highlights */}
      <BeauticianAboutSection />

      {/* 3. Our Training Programme (3 Modules × 5 Official Topics) */}
      <BeauticianLearnGrid />

      {/* 4. Important Notice – Bring Your Own Equipment (Always Visible) */}
      <BeauticianEquipmentNotice />

      {/* 5. Registration CTA Section */}
      <BeauticianRegistrationCta
        onRegisterClick={handleRegisterClick}
        isOpeningRegistration={isOpeningRegistration}
      />
    </div>
  );
};
