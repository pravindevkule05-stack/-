import React, {useState} from 'react';
import {ProductItem} from '../data/catalog';
import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';

interface ProductVisualProps {
  product: ProductItem;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({product, className = ''}) => {
  const {resolveMediaUrl} = useCatalog();
  const {lang} = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);

  const src = resolveMediaUrl(product.primaryPhoto);

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={lang === 'mr' ? product.nameMr : product.nameEn || product.nameMr}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center bg-[#141418] p-6 text-center text-[#FAF9F6] ${className}`}
    >
      <div className="mb-3 h-10 w-10 rounded-full border border-[#C8A24B]/50 flex items-center justify-center">
        <span className="font-display text-lg font-bold text-[#E2C376]">TC</span>
      </div>
      <p className="font-display text-base font-semibold text-[#E2C376]">
        {lang === 'mr' ? product.nameMr : product.nameEn || product.nameMr}
      </p>
      <p className="mt-1 text-[11px] text-[#A9A295]">{product.fabric}</p>
    </div>
  );
};
