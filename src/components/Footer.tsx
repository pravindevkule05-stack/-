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

  return (
    <footer className="border-t border-[#C8A24B]/30 bg-[#0B0B0D] text-[#FAF9F6]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-4">
              <div className="rounded-lg border border-[#C8A24B]/35 bg-[#FAF9F6] p-1.5">
                <BrandLogo variant="footer" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold tracking-wider text-[#E2C376] uppercase">
                  {settings.brandName}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#D6D0C4]">
                  {lang === 'mr' ? settings.taglineMr : settings.taglineEn}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-[#D6D0C4]">
              <a
                href={`tel:+91${settings.contactPhone}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[#E2C376] tabular-nums"
              >
                <Phone className="h-4 w-4 text-[#C8A24B]" />
                <span>{settings.contactPhone}</span>
              </a>
              <span className="text-[#C8A24B]" aria-hidden="true">
                ·
              </span>
              <span>{lang === 'mr' ? settings.hoursMr : settings.hoursEn}</span>
            </div>

            <p className="mt-2 text-xs text-[#A9A295]">
              {lang === 'mr' ? settings.addressMr : settings.addressEn}
            </p>

            {/* Social Media Icons */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {settings.social.youtubeChannelUrl && (
                <a
                  href={settings.social.youtubeChannelUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#C8A24B]/35 bg-[#141418] px-3 py-1.5 text-xs font-medium text-[#FAF9F6] hover:border-[#E2C376] hover:text-[#E2C376]"
                >
                  <Youtube className="h-3.5 w-3.5 text-[#C8A24B]" />
                  <span>YouTube</span>
                </a>
              )}
              {settings.social.instagramUrl && (
                <a
                  href={settings.social.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#C8A24B]/35 bg-[#141418] px-3 py-1.5 text-xs font-medium text-[#FAF9F6] hover:border-[#E2C376] hover:text-[#E2C376]"
                >
                  <Instagram className="h-3.5 w-3.5 text-[#C8A24B]" />
                  <span>Instagram</span>
                </a>
              )}
              {settings.social.facebookUrl && (
                <a
                  href={settings.social.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#C8A24B]/35 bg-[#141418] px-3 py-1.5 text-xs font-medium text-[#FAF9F6] hover:border-[#E2C376] hover:text-[#E2C376]"
                >
                  <Facebook className="h-3.5 w-3.5 text-[#C8A24B]" />
                  <span>Facebook</span>
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C8A24B]">
              {t('विभाग · Store Pages', 'Store Pages')}
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-[#D6D0C4]">
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('home')}
                  className="hover:text-[#E2C376] cursor-pointer"
                >
                  {t('मुख्यपृष्ठ · Home', 'Home')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('shop')}
                  className="hover:text-[#E2C376] cursor-pointer"
                >
                  {t('सर्व कलेक्शन · Shop', 'All Collections')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('pricelist')}
                  className="hover:text-[#E2C376] cursor-pointer"
                >
                  {t('दरपत्रक व साईझ · Price List', 'Price List & Sizes')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('galleries')}
                  className="hover:text-[#E2C376] cursor-pointer"
                >
                  {t('फोटो व व्हिडिओ गॅलरी', 'Photo & Video Galleries')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('orders')}
                  className="hover:text-[#E2C376] cursor-pointer"
                >
                  {t('माझ्या ऑर्डर्स', 'My Orders')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('contact')}
                  className="hover:text-[#E2C376] cursor-pointer"
                >
                  {t('संपर्क व चौकशी', 'Contact Us')}
                </button>
              </li>
            </ul>
          </div>

          {/* PWA, Language & Admin */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C8A24B]">
              {t('अ‍ॅप, भाषा व अ‍ॅडमिन', 'App, Language & Admin')}
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#A9A295]">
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
                className="inline-flex items-center gap-1.5 rounded-md border border-[#C8A24B]/40 bg-[#141418] px-3 py-2 text-xs font-medium text-[#E2C376] hover:border-[#E2C376] cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{lang === 'mr' ? 'Switch to English' : 'मराठीत पहा'}</span>
              </button>
              <button
                type="button"
                onClick={onPreviewSplash}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#141418] px-3 py-2 text-xs font-medium text-[#D6D0C4] hover:border-[#C8A24B]/50 cursor-pointer"
              >
                <Smartphone className="h-3.5 w-3.5 text-[#C8A24B]" />
                <span>{t('स्प्लॅश स्क्रीन', 'Splash Screen')}</span>
              </button>
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#141418] px-3 py-2 text-xs font-medium text-[#D6D0C4] hover:border-[#C8A24B]/50 cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#C8A24B]" />
                <span>{isAdmin ? t('अ‍ॅडमिन डॅशबोर्ड', 'Admin Console') : t('अ‍ॅडमिन लॉगिन', 'Admin Login')}</span>
              </button>
            </div>
            <div className="mt-4">
              <ShareLinkButton variant="inline" />
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#A9A295] sm:flex-row sm:items-center">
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
