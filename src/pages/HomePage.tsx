import React, {useState} from 'react';
import {
  ArrowRight,
  Facebook,
  Globe,
  Heart,
  Instagram,
  MessageCircle,
  Phone,
  Play,
  Plus,
  Ruler,
  ShieldCheck,
  Sparkles,
  Youtube,
} from 'lucide-react';
import {
  ProductItem,
  TrendyCategoryId,
  getCategoryMeta,
} from '../data/catalog';
import {useLanguage} from '../context/LanguageContext';
import {useSiteConfig} from '../context/SiteConfigContext';
import {useCatalog} from '../context/CatalogContext';
import {useAuth} from '../context/AuthContext';
import {useWishlist} from '../context/WishlistContext';
import {ProductVisual} from '../components/ProductVisual';
import {PWAInstallButton} from '../components/PWAInstallButton';
import {PageRoute} from '../components/Header';
import heroBackdrop from '../assets/images/hero_trendy_luxury_1797118740708.jpg';

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onSelectCategory: (cat: TrendyCategoryId | 'all') => void;
  onSelectProduct: (product: ProductItem) => void;
  onOpenSizeChart: () => void;
  onOpenAddProduct: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onSelectCategory,
  onSelectProduct,
  onOpenSizeChart,
  onOpenAddProduct,
}) => {
  const {lang, toggleLang, t} = useLanguage();
  const {settings} = useSiteConfig();
  const {products, priceList, resolveMediaUrl} = useCatalog();
  const {isAdmin} = useAuth();
  const {isWishlisted, toggleWishlist} = useWishlist();
  const [bannerIdx, setBannerIdx] = useState(0);

  const banners = settings.banners.length > 0 ? settings.banners : [];
  const activeBanner = banners[bannerIdx % Math.max(1, banners.length)];
  const activeBannerSrc = activeBanner?.imageUrl
    ? resolveMediaUrl(activeBanner.imageUrl) || activeBanner.imageUrl
    : heroBackdrop;

  const blouseCategories = settings.categories.filter(
    (cat) => cat.collectionGroup === 'blouse',
  );
  const parkarCategories = settings.categories.filter(
    (cat) => cat.collectionGroup === 'parkar',
  );

  const featuredProducts = (products.filter((p) => p.featured).length > 0
    ? products.filter((p) => p.featured)
    : products
  ).slice(0, 8);

  return (
    <div className="bg-[#991B1B] text-[#FFFBEB]">
      {/* Luxury Red, Yellow & Black Hero Banner */}
      <section className="relative overflow-hidden border-b-2 border-[#FACC15] bg-[#7F1D1D] text-[#FFFBEB]">
        <img
          src={activeBannerSrc || heroBackdrop}
          alt={settings.brandName}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#7F1D1D]/95 via-[#991B1B]/80 to-[#7F1D1D]/55" />

        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 rounded border border-[#0B0B0D] bg-[#FACC15] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.16em] text-[#0B0B0D]">
              <span className="rounded-sm bg-[#0B0B0D] px-1.5 py-0.5 text-[#FDE047]">
                {settings.brandName}
              </span>
              <span>{t('लक्झरी बुटीक', 'Luxury Boutique')}</span>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleLang}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15] bg-[#0B0B0D] px-3 py-1.5 text-xs font-bold text-[#FDE047] hover:bg-[#FACC15] hover:text-[#0B0B0D] cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{lang === 'mr' ? 'English' : 'मराठी'}</span>
              </button>
              <PWAInstallButton variant="primary" />
            </div>
          </div>

          <div className="mt-8 max-w-2xl">
            <h1 className="font-display text-3xl font-bold leading-tight text-[#FDE047] drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] sm:text-5xl">
              {activeBanner
                ? lang === 'mr'
                  ? activeBanner.titleMr
                  : activeBanner.titleEn
                : lang === 'mr'
                ? settings.heroTitleMr
                : settings.heroTitleEn}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#FEF9C3] sm:text-base">
              {activeBanner
                ? lang === 'mr'
                  ? activeBanner.subtitleMr
                  : activeBanner.subtitleEn
                : lang === 'mr'
                ? settings.heroDescMr
                : settings.heroDescEn}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onSelectCategory(activeBanner?.targetCategory || 'all')
                }
                className="inline-flex items-center gap-2 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-6 py-3 text-sm font-bold text-[#0B0B0D] transition-colors hover:bg-[#FDE047] cursor-pointer"
              >
                <span>
                  {activeBanner
                    ? lang === 'mr'
                      ? activeBanner.ctaLabelMr
                      : activeBanner.ctaLabelEn
                    : t('कलेक्शन पहा', 'Explore Collection')}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onOpenSizeChart}
                className="inline-flex items-center gap-2 rounded-md border border-[#FACC15]/75 bg-[#0B0B0D] px-5 py-3 text-sm font-semibold text-[#FDE047] hover:bg-[#1E1E24] cursor-pointer"
              >
                <Ruler className="h-4 w-4 text-[#FACC15]" />
                <span>{t('साईझ व माप तक्ता', 'Size & Measurements')}</span>
              </button>

              <a
                href={`tel:+91${settings.contactPhone}`}
                className="inline-flex items-center gap-2 rounded-md border border-[#FACC15]/60 bg-[#7F1D1D]/90 px-5 py-3 text-sm font-semibold text-[#FEF9C3] hover:border-[#FDE047] hover:text-white"
              >
                <Phone className="h-4 w-4 text-[#FDE047]" />
                <span>{t('थेट कॉल करा', 'Direct Call')}</span>
              </a>
            </div>
          </div>

          {banners.length > 1 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {banners.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBannerIdx(idx)}
                  className={`rounded-md border px-3 py-1 text-xs font-bold cursor-pointer ${
                    idx === bannerIdx % banners.length
                      ? 'border-[#0B0B0D] bg-[#FACC15] text-[#0B0B0D]'
                      : 'border-[#FACC15]/50 bg-[#0B0B0D]/80 text-[#FDE047]'
                  }`}
                >
                  {lang === 'mr' ? b.titleMr : b.titleEn}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* BLOUSE COLLECTION & PARKAR COLLECTION Showcase */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
        {/* BLOUSE COLLECTION */}
        <div>
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#FACC15]/45 pb-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#FDE047]">
                BLOUSE COLLECTION · {t('ब्लाऊज विशेष विभाग', 'Tailored & Couture Blouses')}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                {t('ब्लाऊज कलेक्शन', 'Blouse Collection')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-3 py-1.5 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047] cursor-pointer"
            >
              <span>{t('सर्व प्रॉडक्ट्स पहा', 'View All Products')}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {blouseCategories.map((cat) => {
              const count = products.filter((p) => p.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="group flex flex-col justify-between rounded-xl border-2 border-[#FACC15]/70 bg-[#FFFBEB] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FDE047] hover:bg-[#0B0B0D] hover:text-[#FFFBEB] cursor-pointer"
                >
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#991B1B] group-hover:text-[#FACC15]">
                      {cat.labelEn}
                    </p>
                    <h3 className="mt-1 font-display text-base font-bold text-[#0B0B0D] group-hover:text-[#FDE047]">
                      {cat.labelMr}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#4A3B2C] group-hover:text-[#FEF9C3]">
                      {lang === 'mr' ? cat.subtitleMr : cat.subtitleEn}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-[#FDE047]/70 pt-2.5 text-xs font-bold text-[#0B0B0D] group-hover:border-[#FACC15]/30 group-hover:text-[#FDE047] tabular-nums">
                    <span>
                      {count} {t('डिझाइन्स', 'Items')}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* PARKAR COLLECTION */}
        <div>
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#FACC15]/45 pb-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#FDE047]">
                PARKAR COLLECTION · {t('परकर विशेष विभाग', 'Saree Petticoats & Designer Parkar')}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                {t('परकर कलेक्शन', 'Parkar Collection')}
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenSizeChart}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15] bg-[#0B0B0D] px-3 py-1.5 text-xs font-bold text-[#FDE047] hover:bg-[#FACC15] hover:text-[#0B0B0D] cursor-pointer"
            >
              <Ruler className="h-3.5 w-3.5" />
              <span>{t('परकर माप तक्ता पहा', 'Parkar Measurement Chart')}</span>
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {parkarCategories.map((cat) => {
              const count = products.filter((p) => p.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="group flex flex-col justify-between rounded-xl border-2 border-[#FACC15]/70 bg-[#FFFBEB] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FDE047] hover:bg-[#0B0B0D] hover:text-[#FFFBEB] cursor-pointer"
                >
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#991B1B] group-hover:text-[#FACC15]">
                      {cat.labelEn}
                    </p>
                    <h3 className="mt-1 font-display text-base font-bold text-[#0B0B0D] group-hover:text-[#FDE047]">
                      {cat.labelMr}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#4A3B2C] group-hover:text-[#FEF9C3]">
                      {lang === 'mr' ? cat.subtitleMr : cat.subtitleEn}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-[#FDE047]/70 pt-2.5 text-xs font-bold text-[#0B0B0D] group-hover:border-[#FACC15]/30 group-hover:text-[#FDE047] tabular-nums">
                    <span>
                      {count} {t('डिझाइन्स', 'Items')}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Admin-Uploaded Products Showcase (Strict Zero Sample Photos) */}
      <section className="border-y-2 border-[#FACC15] bg-[#7F1D1D]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#FACC15]">
                {t('मूळ बुटीक फोटोज', 'Original Studio Uploads')}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#FDE047] sm:text-3xl">
                {t('ताजे व खास कलेक्शन', 'Featured Boutique Pieces')}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {isAdmin && (
                <button
                  type="button"
                  onClick={onOpenAddProduct}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15] bg-[#0B0B0D] px-4 py-2 text-xs font-bold text-[#FDE047] hover:bg-[#1E1E24] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t('नवीन प्रॉडक्ट अपलोड करा', 'Upload Product')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="rounded-md border border-[#0B0B0D] bg-[#FACC15] px-4 py-2 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047] cursor-pointer"
              >
                {t('संपूर्ण कॅटलॉग पहा', 'Browse Full Shop')}
              </button>
            </div>
          </div>

          {featuredProducts.length === 0 ? (
            <div className="mt-8 rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-8 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-[#991B1B]" />
              <h3 className="mt-3 font-display text-xl font-bold text-[#0B0B0D]">
                {t(
                  'येथे फक्त अ‍ॅडमिनने अपलोड केलेले मूळ फोटो व व्हिडिओ दिसतील',
                  'Only Original Boutique Photos & Videos Uploaded by Admin',
                )}
              </h3>
              <p className="mx-auto mt-1.5 max-w-xl text-xs leading-relaxed text-[#4A3B2C] sm:text-sm">
                {t(
                  'सध्या कोणतेही नमुना फोटो दाखवले जात नाहीत. अधिकृत अ‍ॅडमिन खात्यातून लॉगिन करून तुमचे स्वतःचे ब्लाऊज व परकरचे फोटो आणि व्हिडिओ अपलोड करा.',
                  'No stock sample photos are shown. Sign in as Admin to upload your own original blouse and parkar photos & videos.',
                )}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {isAdmin ? (
                  <button
                    type="button"
                    onClick={onOpenAddProduct}
                    className="inline-flex items-center gap-2 rounded-md bg-[#0B0B0D] px-5 py-2.5 text-xs font-bold text-[#FDE047] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{t('पहिला मूळ फोटो अपलोड करा', 'Upload First Product')}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('pricelist')}
                    className="inline-flex items-center gap-2 rounded-md bg-[#0B0B0D] px-5 py-2.5 text-xs font-bold text-[#FDE047] cursor-pointer"
                  >
                    <span>{t('दरपत्रक व साईझ तक्ता पहा', 'View Price List & Sizes')}</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => {
                const cat = getCategoryMeta(product.category, settings.categories);
                const wished = isWishlisted(product.id);
                const whatsappUrl = `https://wa.me/91${settings.whatsappNumber}?text=${encodeURIComponent(
                  `नमस्कार ${settings.brandName}, मला "${product.nameMr}" (${cat.labelMr}) किंमत ₹${product.discountPrice} बद्दल ऑर्डर करायची आहे.`,
                )}`;
                return (
                  <article
                    key={product.id}
                    className="flex flex-col overflow-hidden rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FDE047]"
                  >
                    <div className="relative aspect-[4/4] w-full overflow-hidden bg-[#991B1B]">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="h-full w-full text-left cursor-pointer"
                      >
                        <ProductVisual product={product} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        className="absolute top-2.5 left-2.5 rounded-full border border-[#FACC15] bg-[#0B0B0D]/85 p-2 text-[#FDE047] hover:bg-[#0B0B0D] cursor-pointer"
                        aria-label={t('विशलिस्टमध्ये जतन करा', 'Save to wishlist')}
                      >
                        <Heart className={`h-4 w-4 ${wished ? 'fill-[#FACC15] text-[#FACC15]' : ''}`} />
                      </button>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <p className="text-[11px] font-bold text-[#991B1B]">
                          {lang === 'mr' ? cat.labelMr : cat.labelEn} ·{' '}
                          {product.stock > 0
                            ? t('उपलब्ध', 'In Stock')
                            : t('स्टॉक संपला', 'Out of Stock')}
                        </p>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="mt-1 text-left font-display text-base font-bold text-[#0B0B0D] hover:text-[#991B1B] cursor-pointer"
                        >
                          {lang === 'mr' ? product.nameMr : product.nameEn || product.nameMr}
                        </button>
                        <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                          <span className="text-lg font-bold text-[#0B0B0D]">
                            ₹{product.discountPrice}
                          </span>
                          {product.price > product.discountPrice && (
                            <span className="text-xs text-[#5E584D] line-through">
                              ₹{product.price}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="rounded-md bg-[#0B0B0D] py-2 text-xs font-bold text-[#FDE047] hover:bg-[#1E1E24] cursor-pointer"
                        >
                          {t('माप व तपशील', 'Select Size')}
                        </button>
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-md border border-[#0B0B0D] bg-[#FACC15] py-2 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Social Media & Price List Strip */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border-2 border-[#FACC15] bg-[#0B0B0D] p-6 text-[#FFFBEB] lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#FACC15]">
                  {t('सोशल मीडिया व रिल्स', 'YouTube · Instagram · Facebook')}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#FDE047]">
                  {t('नवीन कलेक्शन व्हिडिओ व बुटीक शोकेस', 'Watch Studio Reels & Collection Videos')}
                </h3>
              </div>
              <Play className="h-6 w-6 text-[#FDE047]" />
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#FEF9C3]">
              {t(
                'आमचे नवीन ब्लाऊज डिझाइन्स, परकर कलेक्शन आणि फिटिंग टिप्स थेट सोशल मीडियावर पहा.',
                'Follow our studio on YouTube, Instagram, and Facebook for fresh arrivals and bespoke stitching showcases.',
              )}
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {settings.social.youtubeChannelUrl && (
                <a
                  href={settings.social.youtubeChannelUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-[#FACC15] px-4 py-2 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047]"
                >
                  <Youtube className="h-4 w-4" />
                  <span>YouTube</span>
                </a>
              )}
              {settings.social.instagramUrl && (
                <a
                  href={settings.social.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-[#FACC15]/70 bg-[#7F1D1D] px-4 py-2 text-xs font-semibold text-[#FDE047] hover:bg-[#991B1B]"
                >
                  <Instagram className="h-4 w-4" />
                  <span>Instagram</span>
                </a>
              )}
              {settings.social.facebookUrl && (
                <a
                  href={settings.social.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-[#FACC15]/70 bg-[#7F1D1D] px-4 py-2 text-xs font-semibold text-[#FDE047] hover:bg-[#991B1B]"
                >
                  <Facebook className="h-4 w-4" />
                  <span>Facebook</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => onNavigate('galleries')}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15]/50 px-4 py-2 text-xs font-semibold text-[#FDE047] hover:border-[#FDE047] cursor-pointer"
              >
                <span>{t('गॅलरी व व्हिडिओ पहा', 'Open Galleries')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-6 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#991B1B]">
                <ShieldCheck className="h-4 w-4 text-[#991B1B]" />
                <span>{t('दरपत्रक व अचूक मापे', 'Editable Rate Card & Measurements')}</span>
              </div>
              <h3 className="mt-1.5 font-display text-2xl font-bold text-[#0B0B0D]">
                {t('स्पष्ट दरपत्रक आणि XS–XXL मापे', 'Transparent Price List & Custom Fit')}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#4A3B2C]">
                {priceList.length > 0
                  ? t(
                      `सध्या दरपत्रकात ${priceList.length} दर उपलब्ध आहेत. सर्व ब्लाऊज व परकर डिझाइन्सचे दर पहा.`,
                      `${priceList.length} active rate entries across blouses and parkar collections.`,
                    )
                  : t(
                      'साधे, कटोरी, प्रिन्सेस कट, डिझायनर, कॉटन, रेडीमेड व कस्टम ब्लाऊज आणि परकर यांचे दर व माप मार्गदर्शक पहा.',
                      'Check stitching & boutique rates along with complete 8-point Blouse and 5-point Parkar measurement charts.',
                    )}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('pricelist')}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0B0B0D] px-4 py-2.5 text-xs font-bold text-[#FDE047] hover:bg-[#1E1E24] cursor-pointer"
              >
                <span>{t('दरपत्रक उघडा', 'Open Price List')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onOpenSizeChart}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-4 py-2.5 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047] cursor-pointer"
              >
                <Ruler className="h-3.5 w-3.5" />
                <span>{t('माप तक्ता', 'Size Chart')}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
