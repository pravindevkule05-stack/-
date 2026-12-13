import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowUpDown,
  Heart,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Ruler,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ProductItem,
  STANDARD_SIZES,
  TrendyCategoryId,
  getCategoryMeta,
} from '../data/catalog';
import {useCatalog} from '../context/CatalogContext';
import {useAuth} from '../context/AuthContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteConfig} from '../context/SiteConfigContext';
import {useWishlist} from '../context/WishlistContext';
import {ProductVisual} from '../components/ProductVisual';

interface ProductsPageProps {
  initialCategory?: TrendyCategoryId | 'all';
  onSelectProduct: (product: ProductItem) => void;
  onOpenSizeChart: () => void;
  onOpenAddProduct: () => void;
  onEditProduct: (product: ProductItem) => void;
}

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'discount';
type GroupTab = 'all' | 'blouse' | 'parkar';

export const ProductsPage: React.FC<ProductsPageProps> = ({
  initialCategory = 'all',
  onSelectProduct,
  onOpenSizeChart,
  onOpenAddProduct,
  onEditProduct,
}) => {
  const {products, deleteProduct} = useCatalog();
  const {isAdmin} = useAuth();
  const {lang, t} = useLanguage();
  const {settings} = useSiteConfig();
  const {isWishlisted, toggleWishlist} = useWishlist();

  const [groupFilter, setGroupFilter] = useState<GroupTab>('all');
  const [categoryFilter, setCategoryFilter] = useState<TrendyCategoryId | 'all'>(initialCategory);
  const [sizeFilter, setSizeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);

  useEffect(() => {
    setCategoryFilter(initialCategory);
    if (initialCategory !== 'all') {
      const meta = getCategoryMeta(initialCategory, settings.categories);
      setGroupFilter(meta.collectionGroup);
    } else {
      setGroupFilter('all');
    }
  }, [initialCategory, settings.categories]);

  const visibleCategories = useMemo(() => {
    if (groupFilter === 'all') return settings.categories;
    return settings.categories.filter((c) => c.collectionGroup === groupFilter);
  }, [settings.categories, groupFilter]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const catMeta = getCategoryMeta(p.category, settings.categories);
      if (groupFilter !== 'all' && catMeta.collectionGroup !== groupFilter) return false;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (sizeFilter !== 'all' && !p.sizes.includes(sizeFilter)) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (!q) return true;
      return (
        p.nameMr.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        catMeta.labelMr.toLowerCase().includes(q) ||
        catMeta.labelEn.toLowerCase().includes(q) ||
        p.colours.some((c) => c.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.discountPrice - b.discountPrice);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.discountPrice - a.discountPrice);
    }
    if (sortBy === 'discount') {
      return [...list].sort((a, b) => {
        const pctA = a.price > 0 ? (a.price - a.discountPrice) / a.price : 0;
        const pctB = b.price > 0 ? (b.price - b.discountPrice) / b.price : 0;
        return pctB - pctA;
      });
    }
    return list;
  }, [products, settings.categories, groupFilter, categoryFilter, sizeFilter, inStockOnly, searchQuery, sortBy]);

  const activeCategoryMeta =
    categoryFilter === 'all' ? null : getCategoryMeta(categoryFilter, settings.categories);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Row */}
      <div className="flex flex-col items-start justify-between gap-4 border-b border-[#FACC15]/45 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#FDE047]">
            {settings.brandName} · {t('कॅटलॉग', 'Catalog')}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            {activeCategoryMeta
              ? lang === 'mr'
                ? activeCategoryMeta.labelMr
                : activeCategoryMeta.labelEn
              : groupFilter === 'blouse'
              ? t('ब्लाऊज कलेक्शन (BLOUSE COLLECTION)', 'Blouse Collection')
              : groupFilter === 'parkar'
              ? t('परकर कलेक्शन (PARKAR COLLECTION)', 'Parkar Collection')
              : t('सर्व ब्लाऊज व परकर कलेक्शन', 'All Boutique Collections')}
          </h1>
          <p className="mt-1 text-xs text-[#FEF9C3] sm:text-sm">
            {activeCategoryMeta
              ? lang === 'mr'
                ? activeCategoryMeta.subtitleMr
                : activeCategoryMeta.subtitleEn
              : t(
                  'साधे, कटोरी, प्रिन्सेस कट, डिझायनर, कॉटन, रेडीमेड व कस्टम ब्लाऊज आणि विविध प्रकारचे परकर.',
                  'Plain, Katori, Princess Cut, Designer, Cotton, Readymade & Custom Blouses and Parkar.',
                )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={`tel:+91${settings.contactPhone}`}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15] bg-[#0B0B0D] px-3.5 py-2 text-xs font-bold text-[#FDE047] hover:bg-[#1E1E24]"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>{t('कॉल करा', 'Call Store')}</span>
          </a>

          <button
            type="button"
            onClick={onOpenSizeChart}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-4 py-2 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047] cursor-pointer"
          >
            <Ruler className="h-3.5 w-3.5" />
            <span>{t('साईझ व माप तक्ता', 'Size Guide')}</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAddProduct}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15] bg-[#0B0B0D] px-4 py-2 text-xs font-bold text-[#FDE047] hover:bg-[#1E1E24] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t('नवीन प्रॉडक्ट जोडा', 'Add Product')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Collection Group Switcher */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            {id: 'all', label: t('सर्व विभाग', 'All Collections')},
            {id: 'blouse', label: t('ब्लाऊज कलेक्शन (BLOUSE)', 'BLOUSE COLLECTION')},
            {id: 'parkar', label: t('परकर कलेक्शन (PARKAR)', 'PARKAR COLLECTION')},
          ] as {id: GroupTab; label: string}[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setGroupFilter(tab.id);
              setCategoryFilter('all');
            }}
            className={`rounded-md border px-4 py-2 text-xs font-bold tracking-wide cursor-pointer ${
              groupFilter === tab.id
                ? 'border-[#0B0B0D] bg-[#FACC15] text-[#0B0B0D]'
                : 'border-[#FACC15]/50 bg-[#7F1D1D] text-[#FEF9C3] hover:border-[#FDE047]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Dynamic Category Filter Strip */}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`rounded-md border px-3 py-1.5 text-xs font-bold cursor-pointer ${
            categoryFilter === 'all'
              ? 'border-[#FACC15] bg-[#0B0B0D] text-[#FDE047]'
              : 'border-[#FACC15]/45 bg-[#FFFBEB] text-[#0B0B0D] hover:bg-[#FEF08A]'
          }`}
        >
          {t('सर्व', 'All')} ({products.filter((p) => {
            const catMeta = getCategoryMeta(p.category, settings.categories);
            return groupFilter === 'all' || catMeta.collectionGroup === groupFilter;
          }).length})
        </button>

        {visibleCategories.map((cat) => {
          const count = products.filter((p) => p.category === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`rounded-md border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                categoryFilter === cat.id
                  ? 'border-[#FACC15] bg-[#0B0B0D] text-[#FDE047]'
                  : 'border-[#FACC15]/45 bg-[#FFFBEB] text-[#0B0B0D] hover:bg-[#FEF08A]'
              }`}
            >
              {lang === 'mr' ? cat.labelMr : cat.labelEn} ({count})
            </button>
          );
        })}
      </div>

      {/* Search, Size, Sort & Stock Bar */}
      <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-3.5 sm:grid-cols-12 sm:items-center">
        <div className="relative sm:col-span-5">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#5E584D]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('नाव, कापड किंवा रंग शोधा...', 'Search by name, fabric or colour...')}
            className="w-full rounded-md border border-[#E5E0D5] bg-[#FAF9F6] py-2 pr-3 pl-9 text-xs focus:border-[#C8A24B] focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <select
            value={sizeFilter}
            onChange={(e) => setSizeFilter(e.target.value)}
            className="w-full rounded-md border border-[#E5E0D5] bg-[#FAF9F6] px-2.5 py-2 text-xs focus:border-[#C8A24B] focus:outline-none"
          >
            <option value="all">{t('सर्व साईझ', 'All Sizes')}</option>
            {STANDARD_SIZES.map((sz) => (
              <option key={sz} value={sz}>
                {sz}
              </option>
            ))}
          </select>
        </div>

        <div className="relative sm:col-span-3">
          <ArrowUpDown className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-[#5E584D]" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="w-full rounded-md border border-[#E5E0D5] bg-[#FAF9F6] py-2 pr-2.5 pl-8 text-xs focus:border-[#C8A24B] focus:outline-none"
          >
            <option value="newest">{t('नवीनतम प्रथम', 'Newest First')}</option>
            <option value="price-asc">{t('किंमत: कमी ते जास्त', 'Price: Low to High')}</option>
            <option value="price-desc">{t('किंमत: जास्त ते कमी', 'Price: High to Low')}</option>
            <option value="discount">{t('सर्वाधिक सूट', 'Biggest Discount')}</option>
          </select>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-[#0B0B0D] sm:col-span-2 cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 accent-[#0B0B0D]"
          />
          <span>{t('उपलब्धच', 'In Stock')}</span>
        </label>
      </div>

      {/* Products Grid or Clean Empty State */}
      {filteredProducts.length === 0 ? (
        <div className="mt-10 rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-12 text-center">
          <Sparkles className="mx-auto h-9 w-9 text-[#991B1B]" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#0B0B0D]">
            {products.length === 0
              ? t(
                  'अ‍ॅडमिनने अद्याप या विभागात फोटो अपलोड केलेले नाहीत',
                  'No Original Products Uploaded Yet',
                )
              : t(
                  'या फिल्टरमध्ये कोणतेही प्रॉडक्ट सापडले नाही',
                  'No Matching Products Found',
                )}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs text-[#4A3B2C] sm:text-sm">
            {products.length === 0
              ? t(
                  'वेबसाइटवर फक्त अ‍ॅडमिनने अपलोड केलेले मूळ फोटो व व्हिडिओ दिसतात.',
                  'Only authentic photos and videos uploaded by the store admin appear here.',
                )
              : t(
                  'कृपया वेगळी कॅटेगरी किंवा साईझ फिल्टर निवडा.',
                  'Try clearing search or choosing another category.',
                )}
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAddProduct}
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#0B0B0D] px-5 py-2.5 text-xs font-bold text-[#FDE047] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{t('नवीन प्रॉडक्ट फोटो/व्हिडिओ जोडा', 'Upload First Product')}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const cat = getCategoryMeta(product.category, settings.categories);
            const wished = isWishlisted(product.id);
            const whatsappUrl = `https://wa.me/91${settings.whatsappNumber}?text=${encodeURIComponent(
              `नमस्कार *${settings.brandName}*,\nमला "${product.nameMr}" (${cat.labelMr})\nकिंमत: ₹${product.discountPrice}\nसाईझ: ${
                product.sizes[0] || 'M'
              }\nऑर्डर करायची आहे.`,
            )}`;

            return (
              <article
                key={product.id}
                className="flex flex-col overflow-hidden rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FDE047]"
              >
                <div className="relative aspect-[4/4] w-full overflow-hidden bg-[#7F1D1D]">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="h-full w-full cursor-pointer"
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

                  {isAdmin && (
                    <div className="absolute top-2.5 right-2.5 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditProduct(product)}
                        className="rounded-md bg-[#0B0B0D]/85 p-2 text-[#E2C376] hover:bg-[#0B0B0D] cursor-pointer"
                        aria-label="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteProduct(product.id)}
                        className="rounded-md bg-red-900/90 p-2 text-white hover:bg-red-800 cursor-pointer"
                        aria-label="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-xs font-bold text-[#991B1B]">
                      {lang === 'mr' ? cat.labelMr : cat.labelEn} ·{' '}
                      <span className={product.stock > 0 ? 'text-emerald-700' : 'text-red-700'}>
                        {product.stock > 0
                          ? t(`स्टॉक (${product.stock})`, `In Stock (${product.stock})`)
                          : t('स्टॉक संपला', 'Out of Stock')}
                      </span>
                    </p>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="mt-1 text-left font-display text-xl font-bold text-[#0B0B0D] hover:text-[#991B1B] cursor-pointer"
                    >
                      {lang === 'mr' ? product.nameMr : product.nameEn || product.nameMr}
                    </button>

                    <p className="mt-1 text-xs text-[#4A3B2C]">
                      {product.fabric} · {product.colours.slice(0, 3).join(', ')}
                    </p>

                    <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
                      <span className="text-xl font-bold text-[#0B0B0D]">
                        ₹{product.discountPrice}
                      </span>
                      {product.price > product.discountPrice && (
                        <>
                          <span className="text-xs text-[#5E584D] line-through">
                            ₹{product.price}
                          </span>
                          <span className="text-xs font-semibold text-emerald-700">
                            {Math.round(
                              ((product.price - product.discountPrice) / product.price) * 100,
                            )}
                            % {t('सूट', 'OFF')}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="rounded-md bg-[#0B0B0D] py-2.5 text-xs font-bold text-[#FDE047] hover:bg-[#1E1E24] cursor-pointer"
                    >
                      {t('माप व सविस्तर पहा', 'Size & Details')}
                    </button>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#0B0B0D] bg-[#FACC15] py-2.5 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>{t('WhatsApp ऑर्डर', 'WhatsApp Order')}</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
