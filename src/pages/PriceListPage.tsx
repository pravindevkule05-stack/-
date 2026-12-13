import React, {useState} from 'react';
import {
  IndianRupee,
  Ruler,
  Plus,
  Pencil,
  Trash2,
  Check,
  MessageCircle,
  X,
} from 'lucide-react';
import {PriceListItem} from '../data/catalog';
import {useCatalog} from '../context/CatalogContext';
import {useAuth} from '../context/AuthContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteConfig} from '../context/SiteConfigContext';

interface PriceListPageProps {
  onOpenSizeChart: () => void;
}

export const PriceListPage: React.FC<PriceListPageProps> = ({onOpenSizeChart}) => {
  const {priceList, addPriceItem, updatePriceItem, deletePriceItem} = useCatalog();
  const {isAdmin} = useAuth();
  const {lang, t} = useLanguage();
  const {settings} = useSiteConfig();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [titleMr, setTitleMr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [category, setCategory] = useState('साधे ब्लाऊज');
  const [regularPrice, setRegularPrice] = useState('650');
  const [discountPrice, setDiscountPrice] = useState('550');
  const [sizesText, setSizesText] = useState('XS, S, M, L, XL, XXL, Custom Size');
  const [measurementsText, setMeasurementsText] = useState('छाती, कंबर, खांदा, बाही, गळा मापांनुसार');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const openAddForm = () => {
    setEditingId(null);
    setTitleMr('');
    setTitleEn('');
    setCategory(settings.categories[0]?.labelMr || 'साधे ब्लाऊज');
    setRegularPrice('650');
    setDiscountPrice('550');
    setSizesText('XS - XXL + Custom Size');
    setMeasurementsText('');
    setNotes('');
    setShowForm(true);
  };

  const openEditForm = (item: PriceListItem) => {
    setEditingId(item.id);
    setTitleMr(item.titleMr);
    setTitleEn(item.titleEn);
    setCategory(item.category);
    setRegularPrice(String(item.regularPrice));
    setDiscountPrice(String(item.discountPrice));
    setSizesText(item.sizesText);
    setMeasurementsText(item.measurementsText);
    setNotes(item.notes);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (titleMr.trim().length < 2) return;
    setSaving(true);
    try {
      const payload = {
        titleMr,
        titleEn,
        category,
        regularPrice: Number(regularPrice) || 1,
        discountPrice: Number(discountPrice) || Number(regularPrice) || 1,
        sizesText,
        measurementsText,
        notes,
      };
      if (editingId) {
        await updatePriceItem(editingId, payload);
      } else {
        await addPriceItem(payload);
      }
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-[#FACC15]/45 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#FDE047]">
            {settings.brandName} · {t('दरपत्रक', 'Rate Card')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            {t('संपूर्ण दरपत्रक (Price List)', 'Boutique Price List')}
          </h1>
          <p className="mt-1 text-xs text-[#FEF9C3] sm:text-sm">
            {t(
              'साधे, कटोरी, प्रिन्सेस कट, डिझायनर, साधे व भारी ब्लाऊज पीस व परकर यांचे अद्ययावत दर.',
              'Live pricing for tailored blouses, plain & heavy blouse pieces, ready-to-wear, and parkar.',
            )}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onOpenSizeChart}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-4 py-2 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047] cursor-pointer"
          >
            <Ruler className="h-3.5 w-3.5" />
            <span>{t('XS–XXL माप तक्ता पहा', 'View Size Chart')}</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15] bg-[#0B0B0D] px-4 py-2 text-xs font-bold text-[#FDE047] hover:bg-[#1E1E24] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t('नवीन दर जोडा', 'Add New Price')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Admin Inline Add/Edit Form */}
      {isAdmin && showForm && (
        <form
          onSubmit={(e) => void handleSave(e)}
          className="mt-6 rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#E5E0D5] pb-3">
            <h2 className="font-display text-lg font-bold text-[#0B0B0D]">
              {editingId ? t('दर संपादित करा', 'Edit Price Row') : t('नवीन दर नोंदवा', 'Add Price Entry')}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded p-1 text-[#5E584D] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('सेवा / प्रॉडक्ट नाव (मराठी) *', 'Title (Marathi) *')}
              </label>
              <input
                type="text"
                required
                value={titleMr}
                onChange={(e) => setTitleMr(e.target.value)}
                placeholder="उदा. भारी जरी ब्रोकेड ब्लाऊज पीस"
                className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-xs focus:border-[#C8A24B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('नाव (English)', 'Title (English)')}
              </label>
              <input
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="Heavy Zari Brocade Blouse Piece"
                className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-xs focus:border-[#C8A24B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('कॅटेगरी', 'Category')}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs focus:border-[#C8A24B] focus:outline-none"
              >
                {settings.categories.map((c) => (
                  <option key={c.id} value={c.labelMr}>
                    {c.labelMr} ({c.labelEn})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('मूळ दर ₹ *', 'Regular Price ₹ *')}
              </label>
              <input
                type="number"
                required
                min={1}
                value={regularPrice}
                onChange={(e) => setRegularPrice(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-xs tabular-nums focus:border-[#C8A24B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('डिस्काउंट दर ₹ *', 'Discount Price ₹ *')}
              </label>
              <input
                type="number"
                required
                min={1}
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-xs tabular-nums focus:border-[#C8A24B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('साईझ / पीस कट', 'Sizes / Cut Length')}
              </label>
              <input
                type="text"
                value={sizesText}
                onChange={(e) => setSizesText(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-xs focus:border-[#C8A24B] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('माप तपशील', 'Measurement Details')}
              </label>
              <input
                type="text"
                value={measurementsText}
                onChange={(e) => setMeasurementsText(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-xs focus:border-[#C8A24B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('इतर टीप', 'Notes')}
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-xs focus:border-[#C8A24B] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-md border border-[#E5E0D5] px-4 py-2 text-xs font-medium text-[#5E584D] cursor-pointer"
            >
              {t('रद्द', 'Cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0B0B0D] px-5 py-2 text-xs font-semibold text-[#E2C376] cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{saving ? t('सेव्ह होत आहे...', 'Saving...') : t('सेव्ह करा', 'Save Entry')}</span>
            </button>
          </div>
        </form>
      )}

      {/* Price Table */}
      <div className="mt-8 overflow-x-auto rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB]">
        {priceList.length === 0 ? (
          <div className="p-12 text-center">
            <IndianRupee className="mx-auto h-9 w-9 text-[#991B1B]" />
            <h2 className="mt-3 font-display text-xl font-bold text-[#0B0B0D]">
              {t('दरपत्रकातील नोंदी अद्याप जोडलेल्या नाहीत', 'No Price List Entries Yet')}
            </h2>
            <p className="mt-1 text-xs text-[#4A3B2C] sm:text-sm">
              {t(
                'अ‍ॅडमिन डॅशबोर्ड किंवा वरील बटनावरून नवीन दर व डिस्काउंट किंमती जोडा.',
                'Admin can add, edit, and delete pricing rows directly from here or Admin Console.',
              )}
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b-2 border-[#FACC15] bg-[#7F1D1D] text-[#FDE047]">
                <th className="px-4 py-3 font-semibold">{t('विभाग व सेवा', 'Item & Category')}</th>
                <th className="px-4 py-3 font-semibold">{t('साईझ / माप', 'Sizes & Measurements')}</th>
                <th className="px-4 py-3 font-semibold">{t('मूळ किंमत', 'Regular')}</th>
                <th className="px-4 py-3 font-semibold">{t('ऑफर किंमत', 'Discount Price')}</th>
                <th className="px-4 py-3 text-right font-semibold">{t('ऑर्डर / कृती', 'Action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FDE047]/60">
              {priceList.map((item) => {
                const whatsappUrl = `https://wa.me/91${settings.whatsappNumber}?text=${encodeURIComponent(
                  `नमस्कार ${settings.brandName}, मला दरपत्रकातील "${item.titleMr}" (₹${item.discountPrice}) साठी बुकिंग / ऑर्डर करायची आहे.`,
                )}`;
                return (
                  <tr key={item.id} className="hover:bg-[#FEF9C3]/60">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#0B0B0D]">
                        {lang === 'mr' ? item.titleMr : item.titleEn || item.titleMr}
                      </p>
                      <p className="text-[11px] font-semibold text-[#991B1B]">{item.category}</p>
                      {item.notes && <p className="mt-0.5 text-[11px] text-[#5E584D]">{item.notes}</p>}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#4A463D]">
                      <p className="font-medium text-[#0B0B0D]">{item.sizesText}</p>
                      {item.measurementsText && (
                        <p className="mt-0.5 text-[11px] text-[#5E584D]">{item.measurementsText}</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-[#5E584D] line-through tabular-nums">
                      ₹{item.regularPrice}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-[#0B0B0D] tabular-nums">
                      ₹{item.discountPrice}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-3 py-1.5 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>WhatsApp</span>
                        </a>
                        {isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditForm(item)}
                              className="rounded border border-[#E5E0D5] p-1.5 text-[#0B0B0D] hover:border-[#C8A24B] cursor-pointer"
                              aria-label="Edit"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void deletePriceItem(item.id)}
                              className="rounded border border-red-200 p-1.5 text-red-700 hover:bg-red-50 cursor-pointer"
                              aria-label="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
