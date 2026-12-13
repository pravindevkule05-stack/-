import React from 'react';
import {Heart, MessageCircle, Trash2, X} from 'lucide-react';
import {ProductItem, getCategoryMeta} from '../data/catalog';
import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteConfig} from '../context/SiteConfigContext';
import {useWishlist} from '../context/WishlistContext';
import {ProductVisual} from './ProductVisual';

interface WishlistDrawerProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: ProductItem) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  open,
  onClose,
  onSelectProduct,
}) => {
  const {products} = useCatalog();
  const {wishlistIds, removeFromWishlist, clearWishlist} = useWishlist();
  const {lang, t} = useLanguage();
  const {settings} = useSiteConfig();

  if (!open) return null;

  const savedProducts = wishlistIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is ProductItem => Boolean(p));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishlist-drawer-title"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l-2 border-[#FACC15] bg-[#FFFBEB] shadow-2xl">
        <div className="flex items-center justify-between border-b-2 border-[#FACC15] bg-[#7F1D1D] px-6 py-4 text-[#FFFBEB]">
          <div className="flex items-center gap-2.5">
            <Heart className="h-5 w-5 text-[#FDE047]" />
            <div>
              <h2 id="wishlist-drawer-title" className="font-display text-xl font-bold text-[#FDE047]">
                {t('पसंत केलेले कलेक्शन', 'Saved Wishlist')}
              </h2>
              <p className="text-xs text-[#FEF9C3] tabular-nums">
                {savedProducts.length} {t('प्रॉडक्ट्स सेव्ह केले', 'saved items')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#D6D0C4] hover:bg-white/10 cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {savedProducts.length === 0 ? (
            <div className="py-16 text-center">
              <Heart className="mx-auto h-10 w-10 text-[#C8A24B]/70" />
              <p className="mt-3 text-sm font-semibold text-[#0B0B0D]">
                {t('तुमची विशलिस्ट सध्या रिकामी आहे.', 'Your wishlist is empty.')}
              </p>
              <p className="mt-1 text-xs text-[#5E584D]">
                {t(
                  'आवडलेल्या ब्लाऊज किंवा परकरवरील हार्ट आयकॉनवर टॅप करून येथे सेव्ह करा.',
                  'Tap the heart icon on any blouse or parkar to save it for later.',
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {savedProducts.map((product) => {
                const cat = getCategoryMeta(product.category, settings.categories);
                const whatsappUrl = `https://wa.me/91${settings.whatsappNumber}?text=${encodeURIComponent(
                  `नमस्कार *${settings.brandName}*, मला विशलिस्ट मधील "${product.nameMr}" (${cat.labelMr}) किंमत ₹${product.discountPrice} बद्दल ऑर्डर करायची आहे.`,
                )}`;
                return (
                  <div
                    key={product.id}
                    className="flex gap-3.5 rounded-xl border border-[#E5E0D5] bg-white p-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(product);
                      }}
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#141418] cursor-pointer"
                    >
                      <ProductVisual product={product} />
                    </button>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-[#9A7828] truncate">
                            {lang === 'mr' ? cat.labelMr : cat.labelEn}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onSelectProduct(product);
                            }}
                            className="text-left font-display text-sm font-bold text-[#0B0B0D] hover:text-[#9A7828] truncate block w-full cursor-pointer"
                          >
                            {lang === 'mr' ? product.nameMr : product.nameEn || product.nameMr}
                          </button>
                          <p className="mt-0.5 text-sm font-bold text-[#0B0B0D] tabular-nums">
                            ₹{product.discountPrice}
                            {product.price > product.discountPrice && (
                              <span className="ml-1.5 text-xs font-normal text-[#5E584D] line-through">
                                ₹{product.price}
                              </span>
                            )}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromWishlist(product.id)}
                          className="rounded p-1 text-[#5E584D] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                          aria-label={t('विशलिस्ट मधून काढा', 'Remove from wishlist')}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2.5 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="flex-1 rounded-md bg-[#0B0B0D] py-1.5 text-xs font-bold text-[#FDE047] hover:bg-[#1E1E24] cursor-pointer"
                        >
                          {t('माप निवडा', 'Select Size')}
                        </button>
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-2.5 py-1.5 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={clearWishlist}
                className="w-full rounded-md border border-[#E5E0D5] bg-white py-2 text-xs font-medium text-[#5E584D] hover:text-red-700 cursor-pointer"
              >
                {t('सर्व विशलिस्ट साफ करा', 'Clear Wishlist')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
