import React, {useState} from 'react';
import {useBrandLogo} from '../context/LogoContext';
import {useSiteConfig} from '../context/SiteConfigContext';

export type BrandLogoVariant = 'header' | 'hero' | 'splash' | 'footer' | 'page' | 'icon';

interface BrandLogoProps {
  variant?: BrandLogoVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<BrandLogoVariant, string> = {
  header: 'h-9 sm:h-10 w-auto max-w-[140px]',
  hero: 'h-24 sm:h-28 md:h-32 w-auto max-w-[260px]',
  splash: 'h-32 sm:h-40 w-auto max-w-[280px]',
  footer: 'h-16 sm:h-20 w-auto max-w-[200px]',
  page: 'h-20 sm:h-24 w-auto max-w-[220px]',
  icon: 'h-14 w-auto max-w-[56px]',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({variant = 'header', className = ''}) => {
  const {logoSrc} = useBrandLogo();
  const {settings} = useSiteConfig();
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`inline-flex items-center justify-center rounded border border-[#C8A24B]/40 bg-[#0B0B0D] px-3 py-1.5 text-center ${className}`}
        aria-label={settings.brandName}
      >
        <span className="font-display text-sm font-bold text-[#E2C376]">{settings.brandName}</span>
      </div>
    );
  }

  return (
    <img
      src={logoSrc}
      alt={settings.brandName}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-contain select-none ${VARIANT_CLASSES[variant]} ${className}`}
    />
  );
};
