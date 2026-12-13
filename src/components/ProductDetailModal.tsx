import React, {useEffect, useMemo, useState} from 'react';
import {
  X,
  ShoppingBag,
  MessageCircle,
  Check,
  Ruler,
  Play,
  Share2,
  Plus,
  Minus,
  ExternalLink,
  Heart,
  Phone,
} from 'lucide-react';
import {
  BlouseMeasurements,
  DEFAULT_SIZE_GUIDES,
  ParkarMeasurements,
  ProductItem,
  STANDARD_SIZES,
  getCategoryMeta,
} from '../data/catalog';
import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteConfig} from '../context/SiteConfigContext';
import {useWishlist} from '../context/WishlistContext';

interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToCart: (opts: {
    product: ProductItem;
    size: string;
    colour: string;
    quantity: number;
    measurementsSummary: string;
  }) => void;
  onOpenSizeChart: () => void;
}

function getYoutubeEmbedUrl(raw: string): string | null {
  try {
    const url = new URL(raw);
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace('/', '').trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (url.hostname.includes('youtube.com')) {
      if (url.pathname.includes('/shorts/')) {
        const id = url.pathname.split('/shorts/')[1]?.split('/')[0];
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
      const v = url.searchParams.get('v');
      return v ? `https://www.youtube.com/embed/${v}` : null;
    }
    return null;
  } catch {
    return null;
  }
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onOpenSizeChart,
}) => {
  const {resolveMediaUrl} = useCatalog();
  const {lang, t} = useLanguage();
  const {settings} = useSiteConfig();
  const {isWishlisted, toggleWishlist} = useWishlist();

  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [showVideoTab, setShowVideoTab] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [selectedColour, setSelectedColour] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [added, setAdded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [blouseMeas, setBlouseMeas] = useState<BlouseMeasurements>(
    DEFAULT_SIZE_GUIDES.M.blouse,
  );
  const [parkarMeas, setParkarMeas] = useState<ParkarMeasurements>(
    DEFAULT_SIZE_GUIDES.M.parkar,
  );

  const allPhotoUrls = useMemo(() => {
    if (!product) return [];
    const raw = [product.primaryPhoto, ...product.photoRefs].filter(Boolean);
    const resolved = raw.map((r) => resolveMediaUrl(r)).filter(Boolean);
    return Array.from(new Set(resolved));
  }, [product, resolveMediaUrl]);

  const resolvedVideoUrl = product?.videoRef ? resolveMediaUrl(product.videoRef) : '';
  const youtubeEmbed = product?.youtubeUrl ? getYoutubeEmbedUrl(product.youtubeUrl) : null;
  const hasVideo = Boolean(resolvedVideoUrl || product?.youtubeUrl);

  useEffect(() => {
    if (!product) return;
    setActiveMediaIdx(0);
    setShowVideoTab(false);
    setQuantity(1);
    setAdded(false);
    const firstSize = product.sizes[0] || 'M';
    setSelectedSize(firstSize);
    setSelectedColour(product.colours[0] || 'Black');

    const guideKey = (['XS', 'S', 'M', 'L', 'XL', 'XXL'].includes(firstSize)
      ? firstSize
      : 'M') as keyof typeof DEFAULT_SIZE_GUIDES;
    const guide = settings.sizeGuides[guideKey] || DEFAULT_SIZE_GUIDES[guideKey];
    setBlouseMeas({...guide.blouse});
    setParkarMeas({...guide.parkar});
  }, [product, settings.sizeGuides]);

  if (!product) return null;

  const catMeta = getCategoryMeta(product.category, settings.categories);
  const wished = isWishlisted(product.id);
  const isParkar =
    product.measurementType === 'parkar' ||
    catMeta.measurementType === 'parkar' ||
    product.category.includes('parkar');
  const outOfStock = product.stock <= 0;
  const discountPct =
    product.price > product.discountPrice
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : 0;

  const handleSizeSelect = (sz: string) => {
    setSelectedSize(sz);
    if (['XS', 'S', 'M', 'L', 'XL', 'XXL'].includes(sz)) {
      const k = sz as keyof typeof DEFAULT_SIZE_GUIDES;
      const g = settings.sizeGuides[k] || DEFAULT_SIZE_GUIDES[k];
      setBlouseMeas({...g.blouse});
      setParkarMeas({...g.parkar});
    }
  };

  const buildMeasurementsSummary = (): string => {
    if (isParkar) {
      return `कंबर: ${parkarMeas.waist}, लांबी: ${parkarMeas.length}, घेर: ${parkarMeas.gher}, कापड: ${parkarMeas.fabricType}${
        parkarMeas.customNote ? `, टीप: ${parkarMeas.customNote}` : ''
      }`;
    }
    return `छाती: ${blouseMeas.chest}, कंबर: ${blouseMeas.waist}, खांदा: ${blouseMeas.shoulder}, ब्लाऊज लांबी: ${blouseMeas.blouseLength}, बाही: ${blouseMeas.sleeveLength}, गळा: ${blouseMeas.neckDesign}, फ्रंट: ${blouseMeas.frontNeck}, बॅक: ${blouseMeas.backNeck}`;
  };

  const handleAdd = () => {
    if (outOfStock) return;
    onAddToCart({
      product,
      size: selectedSize,
      colour: selectedColour,
      quantity,
      measurementsSummary: buildMeasurementsSummary(),
    });
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
      onClose();
    }, 800);
  };

  const whatsappText = encodeURIComponent(
    `नमस्कार *${settings.brandName}*,\nमला खालील प्रॉडक्टची ऑर्डर द्यायची आहे:\n\n` +
      `• प्रॉडक्ट: ${product.nameMr}${product.nameEn ? ` (${product.nameEn})` : ''}\n` +
      `• विभाग: ${catMeta.labelMr} (${catMeta.labelEn})\n` +
      `• किंमत: ₹${product.discountPrice} × ${quantity} = ₹${product.discountPrice * quantity}\n` +
      `• साईझ: ${selectedSize}\n` +
      `• रंग: ${selectedColour}\n` +
      `• मापे: ${buildMeasurementsSummary()}\n\n` +
      `कृपया उपलब्धता व पेमेंट तपशील कळवा.`,
  );

  const whatsappUrl = `https://wa.me/91${settings.whatsappNumber}?text=${whatsappText}`;

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareText = `${settings.brandName}: ${product.nameMr} — ₹${product.discountPrice}`;
    if (navigator.share) {
      try {
        await navigator.share({title: product.nameMr, text: shareText, url: shareUrl});
        return;
      } catch {
        // fallback copy
      }
    }
    navigator.clipboard?.writeText(`${shareText}\n${shareUrl}`);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const sizeButtons =
    product.sizes.length > 0 ? product.sizes : ([...STANDARD_SIZES] as string[]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div className="relative grid max-h-[94vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] shadow-2xl md:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-20 rounded-full border border-[#FACC15] bg-[#0B0B0D]/90 p-2 text-[#FDE047] shadow-sm hover:bg-[#0B0B0D] cursor-pointer"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Left: Multi-Photo Gallery & Product Video */}
        <div className="flex flex-col bg-[#7F1D1D] p-4 md:col-span-5">
          <div className="relative aspect-[4/4] w-full overflow-hidden rounded-lg border-2 border-[#FACC15]/60 bg-[#0B0B0D]">
            {showVideoTab && hasVideo ? (
              resolvedVideoUrl ? (
                <video
                  src={resolvedVideoUrl}
                  controls
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : youtubeEmbed ? (
                <iframe
                  src={youtubeEmbed}
                  title={product.nameMr}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center text-[#FAF9F6]">
                  <Play className="h-10 w-10 text-[#C8A24B]" />
                  <p className="mt-2 text-xs text-[#D6D0C4]">
                    {t('प्रॉडक्ट व्हिडिओ लिंक पहा', 'Open Product Video')}
                  </p>
                  <a
                    href={product.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-[#C8A24B] px-4 py-2 text-xs font-semibold text-[#0B0B0D]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{t('व्हिडिओ पहा', 'Watch Video')}</span>
                  </a>
                </div>
              )
            ) : allPhotoUrls[activeMediaIdx] ? (
              <img
                src={allPhotoUrls[activeMediaIdx]}
                alt={lang === 'mr' ? product.nameMr : product.nameEn || product.nameMr}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#E2C376]">
                {product.nameMr}
              </div>
            )}
          </div>

          {/* Thumbnail Strip & Video Toggle */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {allPhotoUrls.map((url, idx) => (
              <button
                key={`${url.slice(0, 30)}-${idx}`}
                type="button"
                onClick={() => {
                  setShowVideoTab(false);
                  setActiveMediaIdx(idx);
                }}
                className={`h-14 w-14 overflow-hidden rounded-md border transition-colors cursor-pointer ${
                  !showVideoTab && activeMediaIdx === idx
                    ? 'border-[#E2C376] ring-1 ring-[#E2C376]'
                    : 'border-white/20 opacity-75 hover:opacity-100'
                }`}
              >
                <img src={url} alt="" className="h-full w-full object-cover" />
              </button>
            ))}

            {hasVideo && (
              <button
                type="button"
                onClick={() => setShowVideoTab(true)}
                className={`flex h-14 items-center gap-1.5 rounded-md border px-3 text-xs font-bold transition-colors cursor-pointer ${
                  showVideoTab
                    ? 'border-[#0B0B0D] bg-[#FACC15] text-[#0B0B0D]'
                    : 'border-[#FACC15]/60 bg-[#0B0B0D] text-[#FDE047]'
                }`}
              >
                <Play className="h-3.5 w-3.5" />
                <span>{t('व्हिडिओ', 'Video')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Right: Contiguous Purchase & Measurement Module */}
        <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E584D]">
              <span className="font-bold text-[#991B1B]">
                {lang === 'mr' ? catMeta.labelMr : catMeta.labelEn}
              </span>
              <span aria-hidden="true">·</span>
              <span className={outOfStock ? 'font-semibold text-red-700' : 'text-emerald-700 font-medium'}>
                {outOfStock
                  ? t('स्टॉक संपला', 'Out of Stock')
                  : t(`स्टॉक उपलब्ध (${product.stock})`, `In Stock (${product.stock})`)}
              </span>
            </div>

            <h3 id="pdp-title" className="mt-1.5 font-display text-2xl font-bold text-[#0B0B0D]">
              {lang === 'mr' ? product.nameMr : product.nameEn || product.nameMr}
            </h3>
            {product.nameEn && lang === 'mr' && (
              <p className="text-xs text-[#5E584D]">{product.nameEn}</p>
            )}

            <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
              <span className="text-2xl font-bold text-[#0B0B0D] tabular-nums">
                ₹{product.discountPrice}
              </span>
              {product.price > product.discountPrice && (
                <>
                  <span className="text-sm text-[#5E584D] line-through tabular-nums">
                    ₹{product.price}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                    {discountPct}% {t('सूट', 'OFF')}
                  </span>
                </>
              )}
            </div>

            {(product.descriptionMr || product.descriptionEn) && (
              <p className="mt-2.5 text-xs leading-relaxed text-[#4A463D] sm:text-sm">
                {lang === 'mr'
                  ? product.descriptionMr || product.descriptionEn
                  : product.descriptionEn || product.descriptionMr}
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-y border-[#E5E0D5] py-2.5 text-xs text-[#4A463D]">
              <span>
                <strong className="text-[#0B0B0D]">{t('कापड', 'Fabric')}:</strong> {product.fabric}
              </span>
              {product.measurementDetails && (
                <span>
                  <strong className="text-[#0B0B0D]">{t('माप तपशील', 'Measurements')}:</strong>{' '}
                  {product.measurementDetails}
                </span>
              )}
            </div>

            {/* Size Selector (XS - XXL + Custom Size) */}
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#0B0B0D]">
                  {t('साईझ निवडा', 'Select Size')}:
                </p>
                <button
                  type="button"
                  onClick={onOpenSizeChart}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#991B1B] hover:underline cursor-pointer"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  <span>{t('साईझ तक्ता पहा', 'Size Chart')}</span>
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {sizeButtons.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => handleSizeSelect(sz)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      selectedSize === sz
                        ? 'border-[#0B0B0D] bg-[#0B0B0D] text-[#FDE047]'
                        : 'border-[#E5E0D5] bg-white text-[#0B0B0D] hover:border-[#991B1B]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Colour & Quantity Row */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-[#0B0B0D]">
                  {t('रंग निवडा', 'Select Colour')}:
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {product.colours.map((clr) => (
                    <button
                      key={clr}
                      type="button"
                      onClick={() => setSelectedColour(clr)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                        selectedColour === clr
                          ? 'border-[#0B0B0D] bg-[#C8A24B]/20 font-semibold text-[#0B0B0D]'
                          : 'border-[#E5E0D5] bg-white text-[#4A463D]'
                      }`}
                    >
                      {clr}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#0B0B0D]">
                  {t('संख्या (Quantity)', 'Quantity')}:
                </p>
                <div className="mt-1.5 inline-flex items-center rounded-md border border-[#E5E0D5] bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2 text-[#0B0B0D] hover:bg-[#FAF9F6] cursor-pointer"
                    aria-label="Decrease"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-4 text-xs font-bold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="p-2 text-[#0B0B0D] hover:bg-[#FAF9F6] cursor-pointer"
                    aria-label="Increase"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Editable Measurement Inputs (Blouse 8 fields OR Parkar 5 fields) */}
            <div className="mt-4 rounded-lg border border-[#E5E0D5] bg-white p-3.5">
              <p className="text-xs font-semibold text-[#0B0B0D]">
                {isParkar
                  ? t('परकर माप तपशील (संपादित करता येतील)', 'Parkar Measurements (Editable)')
                  : t('ब्लाऊज माप तपशील (संपादित करता येतील)', 'Blouse Measurements (Editable)')}
              </p>

              {isParkar ? (
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] text-[#5E584D]">{t('कंबर', 'Waist')}</label>
                    <input
                      type="text"
                      value={parkarMeas.waist}
                      onChange={(e) => setParkarMeas({...parkarMeas, waist: e.target.value})}
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] px-2 py-1 text-xs tabular-nums focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5E584D]">{t('लांबी', 'Length')}</label>
                    <input
                      type="text"
                      value={parkarMeas.length}
                      onChange={(e) => setParkarMeas({...parkarMeas, length: e.target.value})}
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] px-2 py-1 text-xs tabular-nums focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5E584D]">{t('घेर', 'Gher')}</label>
                    <input
                      type="text"
                      value={parkarMeas.gher}
                      onChange={(e) => setParkarMeas({...parkarMeas, gher: e.target.value})}
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] px-2 py-1 text-xs tabular-nums focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5E584D]">
                      {t('कापड प्रकार', 'Fabric Type')}
                    </label>
                    <input
                      type="text"
                      value={parkarMeas.fabricType}
                      onChange={(e) => setParkarMeas({...parkarMeas, fabricType: e.target.value})}
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] px-2 py-1 text-xs focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-[#5E584D]">
                      {t('कस्टम माप', 'Custom Measurement')}
                    </label>
                    <input
                      type="text"
                      value={parkarMeas.customNote}
                      onChange={(e) => setParkarMeas({...parkarMeas, customNote: e.target.value})}
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] px-2 py-1 text-xs focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div>
                    <label className="block text-[11px] text-[#5E584D]">
                      {t('छातीचे माप', 'Chest')}
                    </label>
                    <input
                      type="text"
                      value={blouseMeas.chest}
                      onChange={(e) => setBlouseMeas({...blouseMeas, chest: e.target.value})}
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] px-2 py-1 text-xs tabular-nums focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5E584D]">
                      {t('कंबर माप', 'Waist')}
                    </label>
                    <input
                      type="text"
                      value={blouseMeas.waist}
                      onChange={(e) => setBlouseMeas({...blouseMeas, waist: e.target.value})}
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] px-2 py-1 text-xs tabular-nums focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5E584D]">
                      {t('खांदा', 'Shoulder')}
                    </label>
                    <input
                      type="text"
                      value={blouseMeas.shoulder}
                      onChange={(e) => setBlouseMeas({...blouseMeas, shoulder: e.target.value})}
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] px-2 py-1 text-xs tabular-nums focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5E584D]">
                      {t('ब्लाऊज लांबी', 'Blouse Length')}
                    </label>
                    <input
                      type="text"
                      value={blouseMeas.blouseLength}
                      onChange={(e) => setBlouseMeas({...blouseMeas, blouseLength: e.target.value})}
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] px-2 py-1 text-xs tabular-nums focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5E584D]">
                      {t('बाही लांबी', 'Sleeve Length')}
                    </label>
                    <input
                      type="text"
                      value={blouseMeas.sleeveLength}
                      onChange={(e) => setBlouseMeas({...blouseMeas, sleeveLength: e.target.value})}
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] px-2 py-1 text-xs tabular-nums focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5E584D]">
                      {t('गळा डिझाइन', 'Neck Design')}
                    </label>
                    <input
                      type="text"
                      value={blouseMeas.neckDesign}
                      onChange={(e) => setBlouseMeas({...blouseMeas, neckDesign: e.target.value})}
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] px-2 py-1 text-xs focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5E584D]">
                      {t('फ्रंट नेक', 'Front Neck')}
                    </label>
                    <input
                      type="text"
                      value={blouseMeas.frontNeck}
                      onChange={(e) => setBlouseMeas({...blouseMeas, frontNeck: e.target.value})}
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] px-2 py-1 text-xs tabular-nums focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5E584D]">
                      {t('बॅक नेक', 'Back Neck')}
                    </label>
                    <input
                      type="text"
                      value={blouseMeas.backNeck}
                      onChange={(e) => setBlouseMeas({...blouseMeas, backNeck: e.target.value})}
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] px-2 py-1 text-xs tabular-nums focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Primary Actions: WhatsApp Order + Add to Bag + Share */}
          <div className="mt-5 space-y-2.5">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-4 py-2.5 text-sm font-bold text-[#0B0B0D] transition-colors hover:bg-[#FDE047]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{t('WhatsApp वर ऑर्डर करा', 'Order via WhatsApp')}</span>
              </a>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAdd}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0B0B0D] px-4 py-2.5 text-sm font-bold text-[#FDE047] transition-colors hover:bg-[#1C1C22] disabled:opacity-50 cursor-pointer"
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>{t('बॅगमध्ये जोडले!', 'Added to Bag!')}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    <span>
                      {t('बॅगमध्ये जोडा', 'Add to Bag')} · ₹{product.discountPrice * quantity}
                    </span>
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#5E584D]">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0B0B0D] hover:text-[#9A7828] cursor-pointer"
                >
                  <Heart className={`h-3.5 w-3.5 ${wished ? 'fill-[#C8A24B] text-[#C8A24B]' : 'text-[#C8A24B]'}`} />
                  <span>
                    {wished
                      ? t('विशलिस्टमध्ये जतन केले', 'Saved in Wishlist')
                      : t('विशलिस्टमध्ये जोडा', 'Save to Wishlist')}
                  </span>
                </button>
                <a
                  href={`tel:+91${settings.contactPhone}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0B0B0D] hover:text-[#9A7828]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#C8A24B]" />
                  <span>{t('थेट कॉल', 'Direct Call')}</span>
                </a>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleShare()}
                  className="inline-flex items-center gap-1.5 font-medium text-[#0B0B0D] hover:text-[#9A7828] cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5 text-[#C8A24B]" />
                  <span>
                    {copiedLink
                      ? t('लिंक कॉपी झाली!', 'Link Copied!')
                      : t('शेअर करा', 'Share')}
                  </span>
                </button>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                    typeof window !== 'undefined' ? window.location.href : '',
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[#9A7828] hover:underline"
                >
                  Facebook
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
