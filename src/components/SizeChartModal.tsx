import React, {useState} from 'react';
import {X, Ruler} from 'lucide-react';
import {useSiteConfig} from '../context/SiteConfigContext';
import {useLanguage} from '../context/LanguageContext';

interface SizeChartModalProps {
  open: boolean;
  onClose: () => void;
}

const STANDARD_KEYS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;

export const SizeChartModal: React.FC<SizeChartModalProps> = ({open, onClose}) => {
  const {settings} = useSiteConfig();
  const {t} = useLanguage();
  const [tab, setTab] = useState<'blouse' | 'parkar'>('blouse');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-chart-title"
    >
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D5] pb-4">
          <div className="flex items-center gap-3">
            <Ruler className="h-5 w-5 text-[#991B1B]" />
            <div>
              <h3 id="size-chart-title" className="font-display text-2xl font-bold text-[#0B0B0D]">
                {t('साईझ व माप तक्ता (XS ते XXL)', 'Size & Measurement Guide (XS – XXL)')}
              </h3>
              <p className="text-xs text-[#5E584D]">
                {t(
                  'कस्टम साईझ ऑर्डर करताना तुम्ही तुमचे अचूक माप स्वतः भरू शकता.',
                  'You can also select Custom Size on any product to enter exact measurements.',
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#5E584D] hover:bg-black/5 cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 inline-flex rounded-lg bg-[#FEF08A]/50 p-1 border border-[#FACC15]">
          <button
            type="button"
            onClick={() => setTab('blouse')}
            className={`rounded-md px-4 py-1.5 text-xs font-bold cursor-pointer ${
              tab === 'blouse' ? 'bg-[#0B0B0D] text-[#FDE047]' : 'text-[#0B0B0D]'
            }`}
          >
            {t('ब्लाऊज मापे (Blouse)', 'Blouse Measurements')}
          </button>
          <button
            type="button"
            onClick={() => setTab('parkar')}
            className={`rounded-md px-4 py-1.5 text-xs font-bold cursor-pointer ${
              tab === 'parkar' ? 'bg-[#0B0B0D] text-[#FDE047]' : 'text-[#0B0B0D]'
            }`}
          >
            {t('परकर मापे (Parkar)', 'Parkar Measurements')}
          </button>
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border-2 border-[#FACC15] bg-white">
          {tab === 'blouse' ? (
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#FACC15] bg-[#7F1D1D] text-[#FDE047]">
                  <th className="px-3 py-2.5 font-semibold">Size</th>
                  <th className="px-3 py-2.5 font-semibold">{t('छाती', 'Chest')}</th>
                  <th className="px-3 py-2.5 font-semibold">{t('कंबर', 'Waist')}</th>
                  <th className="px-3 py-2.5 font-semibold">{t('खांदा', 'Shoulder')}</th>
                  <th className="px-3 py-2.5 font-semibold">{t('ब्लाऊज लांबी', 'Length')}</th>
                  <th className="px-3 py-2.5 font-semibold">{t('बाही लांबी', 'Sleeve')}</th>
                  <th className="px-3 py-2.5 font-semibold">{t('गळा डिझाइन', 'Neck')}</th>
                  <th className="px-3 py-2.5 font-semibold">{t('फ्रंट / बॅक', 'Front / Back')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E0D5] tabular-nums">
                {STANDARD_KEYS.map((sz) => {
                  const row = settings.sizeGuides[sz].blouse;
                  return (
                    <tr key={sz} className="hover:bg-[#FAF9F6]">
                      <td className="px-3 py-2.5 font-bold text-[#0B0B0D]">{sz}</td>
                      <td className="px-3 py-2.5">{row.chest}</td>
                      <td className="px-3 py-2.5">{row.waist}</td>
                      <td className="px-3 py-2.5">{row.shoulder}</td>
                      <td className="px-3 py-2.5">{row.blouseLength}</td>
                      <td className="px-3 py-2.5">{row.sleeveLength}</td>
                      <td className="px-3 py-2.5">{row.neckDesign}</td>
                      <td className="px-3 py-2.5">
                        {row.frontNeck} / {row.backNeck}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#FACC15] bg-[#7F1D1D] text-[#FDE047]">
                  <th className="px-3 py-2.5 font-semibold">Size</th>
                  <th className="px-3 py-2.5 font-semibold">{t('कंबर', 'Waist')}</th>
                  <th className="px-3 py-2.5 font-semibold">{t('लांबी', 'Length')}</th>
                  <th className="px-3 py-2.5 font-semibold">{t('घेर', 'Gher')}</th>
                  <th className="px-3 py-2.5 font-semibold">{t('कापड प्रकार', 'Fabric Type')}</th>
                  <th className="px-3 py-2.5 font-semibold">{t('कस्टम माप', 'Notes')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E0D5] tabular-nums">
                {STANDARD_KEYS.map((sz) => {
                  const row = settings.sizeGuides[sz].parkar;
                  return (
                    <tr key={sz} className="hover:bg-[#FAF9F6]">
                      <td className="px-3 py-2.5 font-bold text-[#0B0B0D]">{sz}</td>
                      <td className="px-3 py-2.5">{row.waist}</td>
                      <td className="px-3 py-2.5">{row.length}</td>
                      <td className="px-3 py-2.5">{row.gher}</td>
                      <td className="px-3 py-2.5">{row.fabricType}</td>
                      <td className="px-3 py-2.5">{row.customNote}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
