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

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.35, ease: [0.16, 1, 0.3, 1]}}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B0B0D] px-6 text-center text-[#FAF9F6]"
          role="dialog"
          aria-label="TRENDY COLLECTION Splash Screen"
        >
          <motion.div
            initial={{opacity: 0, scale: 0.94}}
            animate={{opacity: 1, scale: 1}}
            transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
            className="flex max-w-md flex-col items-center"
          >
            <div className="mb-6 rounded-xl border border-[#C8A24B]/40 bg-[#FAF9F6] p-3">
              <BrandLogo variant="splash" />
            </div>

            <h2 className="font-display text-3xl font-bold tracking-[0.14em] text-[#E2C376] uppercase sm:text-4xl">
              {settings.brandName}
            </h2>

            <div className="my-3 h-px w-28 bg-[#C8A24B]/70" />

            <p className="text-sm font-medium leading-relaxed text-[#D6D0C4] sm:text-base">
              {lang === 'mr' ? settings.taglineMr : settings.taglineEn}
            </p>

            <p className="mt-3 text-xs font-semibold tracking-wider text-[#C8A24B] tabular-nums">
              {t('संपर्क', 'Contact')} : {settings.contactPhone}
            </p>

            <button
              type="button"
              onClick={onDismiss}
              className="mt-8 rounded-md border border-[#C8A24B]/45 bg-[#141418] px-6 py-2 text-xs font-semibold tracking-wider text-[#E2C376] uppercase transition-colors hover:bg-[#C8A24B] hover:text-[#0B0B0D] cursor-pointer"
            >
              {t('बुटीकमध्ये प्रवेश करा · Enter Store', 'Enter Boutique')}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
