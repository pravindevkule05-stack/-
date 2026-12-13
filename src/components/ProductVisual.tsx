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
      className={`flex h-full w-full flex-col items-center justify-center bg-[#7F1D1D] p-6 text-center text-[#FFFBEB] ${className}`}
    >
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#FACC15] bg-[#0B0B0D]">
        <span className="font-display text-lg font-bold text-[#FDE047]">TC</span>
      </div>
      <p className="font-display text-base font-bold text-[#FDE047]">
        {lang === 'mr' ? product.nameMr : product.nameEn || product.nameMr}
      </p>
      <p className="mt-1 text-[11px] text-[#FEF9C3]">{product.fabric}</p>
    </div>
  );
};
