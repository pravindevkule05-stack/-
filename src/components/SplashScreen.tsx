import React, {useEffect} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {BrandLogo} from './BrandLogo';
import {useSiteConfig} from '../context/SiteConfigContext';
import {useLanguage} from '../context/LanguageContext';

interface SplashScreenProps {
  visible: boolean;
  onDismiss: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({visible, onDismiss}) => {
  const {settings} = useSiteConfig();
  const {lang, t} = useLanguage();

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 1350);
    return () => window.clearTimeout(timer);
  }, [visible, onDismiss]);

  const parts = settings.brandName.trim().split(/\s+/);
  const firstWord = parts[0] || settings.brandName;
  const restWords = parts.slice(1).join(' ');

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.35, ease: [0.16, 1, 0.3, 1]}}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#B91C1C] via-[#991B1B] to-[#7F1D1D] px-6 text-center text-[#FFFBEB]"
          role="dialog"
          aria-label="TRENDY COLLECTION Splash Screen"
        >
          <motion.div
            initial={{opacity: 0, scale: 0.94}}
            animate={{opacity: 1, scale: 1}}
            transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
            className="flex max-w-md flex-col items-center"
          >
            <div className="mb-6 rounded-xl border-2 border-[#0B0B0D] bg-[#7F1D1D] p-3 shadow-2xl ring-2 ring-[#FACC15]">
              <BrandLogo variant="splash" />
            </div>

            <h2 className="inline-flex flex-wrap items-center justify-center gap-2 rounded-lg border-2 border-[#0B0B0D] bg-[#FACC15] px-4 py-2 font-display text-2xl font-bold tracking-[0.1em] uppercase shadow-lg sm:text-3xl">
              <span className="rounded bg-[#0B0B0D] px-2.5 py-0.5 text-[#FDE047]">
                {firstWord}
              </span>
              {restWords && <span className="text-[#0B0B0D]">{restWords}</span>}
            </h2>

            <div className="my-4 h-px w-32 bg-[#FACC15]" />

            <p className="text-sm font-medium leading-relaxed text-[#FEF9C3] sm:text-base">
              {lang === 'mr' ? settings.taglineMr : settings.taglineEn}
            </p>

            <p className="mt-3 text-xs font-bold tracking-wider text-[#FDE047] tabular-nums">
              {t('संपर्क', 'Contact')} : {settings.contactPhone}
            </p>

            <button
              type="button"
              onClick={onDismiss}
              className="mt-8 rounded-md border-2 border-[#FACC15] bg-[#0B0B0D] px-6 py-2.5 text-xs font-bold tracking-wider text-[#FDE047] uppercase transition-colors hover:bg-[#FACC15] hover:text-[#0B0B0D] cursor-pointer"
            >
              {t('बुटीकमध्ये प्रवेश करा · Enter Store', 'Enter Boutique')}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
