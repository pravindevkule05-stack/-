import React from 'react';
import {
  Phone,
  ShieldCheck,
  Smartphone,
  Youtube,
  Instagram,
  Facebook,
  Globe,
} from 'lucide-react';
import {BrandLogo} from './BrandLogo';
import {ShareLinkButton} from './ShareLinkButton';
import {PWAInstallButton} from './PWAInstallButton';
import {PageRoute} from './Header';
import {useAuth} from '../context/AuthContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteConfig} from '../context/SiteConfigContext';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  onOpenAdminLogin: () => void;
  onPreviewSplash: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenAdminLogin,
  onPreviewSplash,
}) => {
  const {isAdmin} = useAuth();
  const {lang, toggleLang, t} = useLanguage();
  const {settings} = useSiteConfig();

  const handleNav = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const brandParts = settings.brandName.trim().split(/\s+/);
  const firstWord = brandParts[0] || settings.brandName;
  const restWords = brandParts.slice(1).join(' ');

  return (
    <footer className="border-t-2 border-[#FACC15] bg-[#7F1D1D] text-[#FFFBEB]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-4">
              <div className="rounded-lg border-2 border-[#0B0B0D] bg-[#991B1B] p-1.5 ring-1 ring-[#FACC15]">
                <BrandLogo variant="footer" />
              </div>
              <div>
                <h2 className="inline-flex flex-wrap items-center gap-1.5 rounded border border-[#0B0B0D] bg-[#FACC15] px-2.5 py-1 font-display text-xl font-bold tracking-wider uppercase">
                  <span className="rounded-sm bg-[#0B0B0D] px-2 py-0.5 text-[#FDE047]">
                    {firstWord}
                  </span>
                  {restWords && <span className="text-[#0B0B0D]">{restWords}</span>}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#FEF9C3]">
                  {lang === 'mr' ? settings.taglineMr : settings.taglineEn}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#FEF9C3]">
              <a
                href={`tel:+91${settings.contactPhone}`}
                className="inline-flex items-center gap-2 text-sm font-bold text-white hover:text-[#FDE047] tabular-nums"
              >
                <Phone className="h-4 w-4 text-[#FACC15]" />
                <span>{settings.contactPhone}</span>
              </a>
              <span className="text-[#FACC15]" aria-hidden="true">
                ·
              </span>
              <span>{lang === 'mr' ? settings.hoursMr : settings.hoursEn}</span>
            </div>

            <p className="mt-2 text-xs text-[#FEE2E2]">
              {lang === 'mr' ? settings.addressMr : settings.addressEn}
            </p>

            {/* Social Media Icons */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {settings.social.youtubeChannelUrl && (
                <a
                  href={settings.social.youtubeChannelUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15]/50 bg-[#0B0B0D] px-3 py-1.5 text-xs font-semibold text-[#FDE047] hover:bg-[#FACC15] hover:text-[#0B0B0D]"
                >
                  <Youtube className="h-3.5 w-3.5" />
                  <span>YouTube</span>
                </a>
              )}
              {settings.social.instagramUrl && (
                <a
                  href={settings.social.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15]/50 bg-[#0B0B0D] px-3 py-1.5 text-xs font-semibold text-[#FDE047] hover:bg-[#FACC15] hover:text-[#0B0B0D]"
                >
                  <Instagram className="h-3.5 w-3.5" />
                  <span>Instagram</span>
                </a>
              )}
              {settings.social.facebookUrl && (
                <a
                  href={settings.social.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15]/50 bg-[#0B0B0D] px-3 py-1.5 text-xs font-semibold text-[#FDE047] hover:bg-[#FACC15] hover:text-[#0B0B0D]"
                >
                  <Facebook className="h-3.5 w-3.5" />
                  <span>Facebook</span>
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#FDE047]">
              {t('विभाग · Store Pages', 'Store Pages')}
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-[#FEF9C3]">
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('home')}
                  className="hover:text-[#FDE047] cursor-pointer"
                >
                  {t('मुख्यपृष्ठ · Home', 'Home')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('shop')}
                  className="hover:text-[#FDE047] cursor-pointer"
                >
                  {t('सर्व कलेक्शन · Shop', 'All Collections')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('pricelist')}
                  className="hover:text-[#FDE047] cursor-pointer"
                >
                  {t('दरपत्रक व साईझ · Price List', 'Price List & Sizes')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('galleries')}
                  className="hover:text-[#FDE047] cursor-pointer"
                >
                  {t('फोटो व व्हिडिओ गॅलरी', 'Photo & Video Galleries')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('orders')}
                  className="hover:text-[#FDE047] cursor-pointer"
                >
                  {t('माझ्या ऑर्डर्स', 'My Orders')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('contact')}
                  className="hover:text-[#FDE047] cursor-pointer"
                >
                  {t('संपर्क व चौकशी', 'Contact Us')}
                </button>
              </li>
            </ul>
          </div>

          {/* PWA, Language & Admin */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#FDE047]">
              {t('अ‍ॅप, भाषा व अ‍ॅडमिन', 'App, Language & Admin')}
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#FEE2E2]">
              {t(
                'ऑफलाइन मोड व ऑनलाइन सिंकसह इंस्टॉलेबल PWA अ‍ॅप आणि मराठी/इंग्रजी भाषा पर्याय.',
                'Installable PWA with Offline Mode, Online Sync, and bilingual Marathi/English experience.',
              )}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <PWAInstallButton variant="primary" />
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15]/70 bg-[#0B0B0D] px-3 py-2 text-xs font-semibold text-[#FDE047] hover:bg-[#FACC15] hover:text-[#0B0B0D] cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{lang === 'mr' ? 'Switch to English' : 'मराठीत पहा'}</span>
              </button>
              <button
                type="button"
                onClick={onPreviewSplash}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15]/40 bg-[#991B1B] px-3 py-2 text-xs font-medium text-[#FEF9C3] hover:border-[#FDE047] cursor-pointer"
              >
                <Smartphone className="h-3.5 w-3.5 text-[#FDE047]" />
                <span>{t('स्प्लॅश स्क्रीन', 'Splash Screen')}</span>
              </button>
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15]/40 bg-[#0B0B0D] px-3 py-2 text-xs font-semibold text-[#FDE047] hover:border-[#FDE047] cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#FACC15]" />
                <span>{isAdmin ? t('अ‍ॅडमिन डॅशबोर्ड', 'Admin Console') : t('अ‍ॅडमिन लॉगिन', 'Admin Login')}</span>
              </button>
            </div>
            <div className="mt-4">
              <ShareLinkButton variant="inline" />
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#FACC15]/25 pt-6 text-xs text-[#FEE2E2] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.brandName}. All rights reserved.
          </p>
          <p className="tabular-nums">
            {t('संपर्क', 'Contact')}: {settings.contactPhone} · WhatsApp Ordering
          </p>
        </div>
      </div>
    </footer>
  );
};
