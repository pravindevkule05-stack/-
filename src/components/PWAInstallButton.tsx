import React, {useState} from 'react';
import {Download, Smartphone, X, CheckCircle2} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {BrandLogo} from './BrandLogo';
import {useLanguage} from '../context/LanguageContext';
import {useSiteConfig} from '../context/SiteConfigContext';

interface PWAInstallButtonProps {
  variant?: 'primary' | 'subtle';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'primary',
  className = '',
}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const {t} = useLanguage();
  const {settings} = useSiteConfig();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return (
      <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FDE047]">
        <CheckCircle2 className="h-4 w-4 text-[#FACC15]" />
        <span>{t('PWA अ‍ॅप इन्स्टॉल आहे', 'App Installed')}</span>
      </div>
    );
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) setShowGuide(true);
    } else {
      setShowGuide(true);
    }
  };

  const buttonClasses =
    variant === 'primary'
      ? 'inline-flex items-center justify-center gap-2 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-4 py-2 text-xs font-bold text-[#0B0B0D] transition-colors hover:bg-[#FDE047] whitespace-nowrap shrink-0 cursor-pointer'
      : 'inline-flex items-center justify-center gap-2 rounded-md border border-[#FACC15] bg-[#FFFBEB] px-4 py-2 text-xs font-semibold text-[#0B0B0D] transition-colors hover:bg-[#FEF08A] whitespace-nowrap shrink-0 cursor-pointer';

  return (
    <>
      <button type="button" onClick={handleClick} className={`${buttonClasses} ${className}`}>
        <Download className="h-3.5 w-3.5" />
        <span>{t('मोबाईल अ‍ॅप इन्स्टॉल करा', 'Install PWA App')}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 text-[#0B0B0D]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-md rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <BrandLogo variant="icon" />
                <div>
                  <h3 id="pwa-guide-title" className="font-display text-lg font-bold text-[#0B0B0D]">
                    {settings.brandName} App
                  </h3>
                  <p className="text-xs text-[#5E584D]">
                    {t('Add to Home Screen · Offline Ready', 'Installable Mobile PWA')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-md p-1.5 text-[#5E584D] hover:bg-black/5 cursor-pointer"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-3 border-t border-[#E5E0D5] pt-4 text-sm text-[#0B0B0D]">
              {isIOS ? (
                <>
                  <p className="font-semibold text-[#9A7828]">
                    {t('iPhone / Safari वर जोडण्यासाठी:', 'Install on iPhone / Safari:')}
                  </p>
                  <ol className="list-decimal space-y-1.5 pl-5 text-[#4A463D]">
                    <li>{t('Safari मधील Share बटनावर टॅप करा.', 'Tap the Share icon in Safari.')}</li>
                    <li>
                      {t('Add to Home Screen पर्याय निवडा.', 'Scroll and tap Add to Home Screen.')}
                    </li>
                    <li>{t('Add वर क्लिक करा.', 'Tap Add to save the app.')}</li>
                  </ol>
                </>
              ) : (
                <>
                  <p className="font-semibold text-[#9A7828]">
                    {t('Android मोबाईलवर इन्स्टॉल करण्यासाठी:', 'Install on Android / Chrome:')}
                  </p>
                  <ol className="list-decimal space-y-1.5 pl-5 text-[#4A463D]">
                    <li>
                      {t(
                        'Chrome मेनू (⋮) वर टॅप करा.',
                        'Tap the browser menu (⋮) in the top right.',
                      )}
                    </li>
                    <li>
                      {t(
                        'Add to Home screen किंवा Install app निवडा.',
                        'Select Add to Home screen or Install app.',
                      )}
                    </li>
                    <li>
                      {t(
                        'ऑफलाइन होमपेज आणि ऑनलाइन सिंक अ‍ॅप तयार होईल.',
                        'The app saves to your home screen with offline caching & online sync.',
                      )}
                    </li>
                  </ol>
                </>
              )}
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-lg border border-[#E5E0D5] bg-white px-4 py-3 text-xs text-[#4A463D]">
              <Smartphone className="h-4 w-4 text-[#C8A24B]" />
              <span>
                {t('ऑफलाइन होमपेज व ऑनलाइन सिंक समर्थित', 'Offline homepage & online sync enabled')}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-md bg-[#0B0B0D] py-2.5 text-sm font-bold text-[#FDE047] hover:bg-[#1E1E24] cursor-pointer"
            >
              {t('समजले / बंद करा', 'Got it')}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
