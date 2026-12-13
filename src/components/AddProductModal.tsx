import React, {useEffect, useRef, useState} from 'react';
import {
  X,
  Upload,
  Check,
  AlertCircle,
  Image as ImageIcon,
  Video,
  Youtube,
  Trash2,
  Star,
} from 'lucide-react';
import {
  ProductItem,
  STANDARD_SIZES,
  TrendyCategoryId,
  getCategoryMeta,
} from '../data/catalog';
import {useAuth} from '../context/AuthContext';
import {useCatalog} from '../context/CatalogContext';
import {useLanguage} from '../context/LanguageContext';
import {useSiteConfig} from '../context/SiteConfigContext';

interface AddProductModalProps {
  open: boolean;
  onClose: () => void;
  productToEdit?: ProductItem | null;
}

export const AddProductModal: React.FC<AddProductModalProps> = ({
  open,
  onClose,
  productToEdit = null,
}) => {
  const {isAdmin} = useAuth();
  const {uploadMediaFile, addProduct, updateProduct, resolveMediaUrl} = useCatalog();
  const {lang, t} = useLanguage();
  const {settings} = useSiteConfig();

  const primaryFileRef = useRef<HTMLInputElement>(null);
  const multiFileRef = useRef<HTMLInputElement>(null);
  const videoFileRef = useRef<HTMLInputElement>(null);

  const [nameMr, setNameMr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [category, setCategory] = useState<TrendyCategoryId>('sadhe-blouse');
  const [descriptionMr, setDescriptionMr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [price, setPrice] = useState('950');
  const [discountPrice, setDiscountPrice] = useState('799');
  const [sizes, setSizes] = useState<string[]>(['S', 'M', 'L', 'XL', 'Custom Size']);
  const [coloursText, setColoursText] = useState('Black, Gold, Maroon');
  const [fabric, setFabric] = useState('');
  const [measurementType, setMeasurementType] = useState<'blouse' | 'parkar'>('blouse');
  const [measurementDetails, setMeasurementDetails] = useState('');
  const [stock, setStock] = useState('15');
  const [featured, setFeatured] = useState(true);

  const [primaryPhoto, setPrimaryPhoto] = useState('');
  const [photoRefs, setPhotoRefs] = useState<string[]>([]);
  const [videoRef, setVideoRef] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');

  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSavedNotice(false);
    if (productToEdit) {
      setNameMr(productToEdit.nameMr);
      setNameEn(productToEdit.nameEn);
      setCategory(productToEdit.category);
      setDescriptionMr(productToEdit.descriptionMr);
      setDescriptionEn(productToEdit.descriptionEn);
      setPrice(String(productToEdit.price));
      setDiscountPrice(String(productToEdit.discountPrice));
      setSizes(productToEdit.sizes.length ? productToEdit.sizes : ['M']);
      setColoursText(productToEdit.colours.join(', '));
      setFabric(productToEdit.fabric);
      setMeasurementType(productToEdit.measurementType);
      setMeasurementDetails(productToEdit.measurementDetails);
      setStock(String(productToEdit.stock));
      setFeatured(productToEdit.featured);
      setPrimaryPhoto(productToEdit.primaryPhoto);
      setPhotoRefs(productToEdit.photoRefs);
      setVideoRef(productToEdit.videoRef);
      setYoutubeUrl(productToEdit.youtubeUrl);
    } else {
      setNameMr('');
      setNameEn('');
      setCategory('sadhe-blouse');
      setDescriptionMr('');
      setDescriptionEn('');
      setPrice('950');
      setDiscountPrice('799');
      setSizes(['S', 'M', 'L', 'XL', 'Custom Size']);
      setColoursText('Black, Gold, Maroon');
      setFabric('');
      setMeasurementType('blouse');
      setMeasurementDetails('');
      setStock('15');
      setFeatured(true);
      setPrimaryPhoto('');
      setPhotoRefs([]);
      setVideoRef('');
      setYoutubeUrl('');
    }
  }, [open, productToEdit]);

  if (!open || !isAdmin) return null;

  const handleCategoryChange = (nextCat: TrendyCategoryId) => {
    setCategory(nextCat);
    const meta = getCategoryMeta(nextCat, settings.categories);
    setMeasurementType(meta.measurementType);
  };

  const toggleSize = (sz: string) => {
    setSizes((prev) =>
      prev.includes(sz) ? prev.filter((item) => item !== sz) : [...prev, sz],
    );
  };

  const handlePrimaryPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      setUploadingMedia(true);
      const refId = await uploadMediaFile(file, 'image', nameMr || file.name);
      setPrimaryPhoto(refId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('मुख्य फोटो अपलोड करताना अडचण आली.', 'Failed to upload primary photo.'),
      );
    } finally {
      setUploadingMedia(false);
      if (primaryFileRef.current) primaryFileRef.current.value = '';
    }
  };

  const handleMultiPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setError(null);
    try {
      setUploadingMedia(true);
      const uploaded: string[] = [];
      for (const file of files.slice(0, 6)) {
        const refId = await uploadMediaFile(file, 'image', nameMr || file.name);
        uploaded.push(refId);
      }
      setPhotoRefs((prev) => [...prev, ...uploaded].slice(0, 8));
      if (!primaryPhoto && uploaded[0]) {
        setPrimaryPhoto(uploaded[0]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('अतिरिक्त फोटो अपलोड करताना अडचण आली.', 'Failed to upload gallery photos.'),
      );
    } finally {
      setUploadingMedia(false);
      if (multiFileRef.current) multiFileRef.current.value = '';
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      setUploadingMedia(true);
      const refId = await uploadMediaFile(file, 'video', nameMr || file.name);
      setVideoRef(refId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('व्हिडिओ अपलोड करताना अडचण आली.', 'Video upload failed.'),
      );
    } finally {
      setUploadingMedia(false);
      if (videoFileRef.current) videoFileRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!primaryPhoto) {
      setError(
        t(
          'कृपया प्रॉडक्टचा किमान १ मूळ फोटो मोबाईलवरून अपलोड करा.',
          'Please upload at least one original product photo.',
        ),
      );
      return;
    }
    if (nameMr.trim().length < 2) {
      setError(t('कृपया प्रॉडक्टचे मराठी नाव लिहा.', 'Please enter the product Marathi name.'));
      return;
    }

    const mrpVal = Math.max(1, Number(price) || 1);
    const saleVal = Math.min(mrpVal, Math.max(1, Number(discountPrice) || mrpVal));
    const parsedColours = coloursText
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    const payload = {
      nameMr: nameMr.trim(),
      nameEn: nameEn.trim(),
      category,
      descriptionMr: descriptionMr.trim(),
      descriptionEn: descriptionEn.trim(),
      price: mrpVal,
      discountPrice: saleVal,
      sizes: sizes.length ? sizes : ['M'],
      colours: parsedColours.length ? parsedColours : ['Black & Gold'],
      fabric: fabric.trim() || 'Premium Silk / Cotton',
      measurementType,
      measurementDetails: measurementDetails.trim(),
      stock: Math.max(0, Number(stock) || 0),
      primaryPhoto,
      photoRefs,
      videoRef,
      youtubeUrl: youtubeUrl.trim(),
      featured,
    };

    try {
      setSaving(true);
      if (productToEdit) {
        await updateProduct(productToEdit.id, payload);
      } else {
        await addProduct(payload);
      }
      setSavedNotice(true);
      window.setTimeout(() => {
        setSavedNotice(false);
        onClose();
      }, 850);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('प्रॉडक्ट सेव्ह करताना अडचण आली.', 'Could not save product.'),
      );
    } finally {
      setSaving(false);
    }
  };

  const primaryPreview = resolveMediaUrl(primaryPhoto);

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/70 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-product-title"
    >
      <div className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-5 sm:p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#FDE047]/60 pb-4">
          <div className="flex items-center gap-2.5">
            <ImageIcon className="h-5 w-5 text-[#991B1B]" />
            <div>
              <h3 id="add-product-title" className="font-display text-xl font-bold text-[#0B0B0D]">
                {productToEdit
                  ? t('प्रॉडक्ट संपादित करा · Edit Product', 'Edit Product (Admin)')
                  : t('नवीन प्रॉडक्ट व फोटो/व्हिडिओ जोडा', 'Add New Product & Media (Admin)')}
              </h3>
              <p className="text-xs text-[#5E584D]">
                {t(
                  'फक्त अ‍ॅडमिनचे मूळ फोटो, एकाधिक फोटो गॅलरी आणि व्हिडिओ वेबसाइटवर दिसतील.',
                  'Only admin-uploaded original photos and videos appear on the boutique storefront.',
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

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-5">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. Photo & Video Uploads */}
          <div className="rounded-xl border border-[#FACC15] bg-white p-4 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
              १. {t('मूळ फोटो व व्हिडिओ अपलोड', 'Original Photos & Product Video')}
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <input
                  ref={primaryFileRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => void handlePrimaryPhotoUpload(e)}
                  className="hidden"
                />
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#991B1B]/50 bg-[#FFFBEB] p-3 text-center">
                  {primaryPreview ? (
                    <img
                      src={primaryPreview}
                      alt="Primary preview"
                      className="mb-2.5 h-36 w-full rounded-md object-cover"
                    />
                  ) : (
                    <div className="flex h-28 flex-col items-center justify-center text-xs text-[#5E584D]">
                      <ImageIcon className="mb-1.5 h-7 w-7 text-[#991B1B]" />
                      <span>{t('मुख्य प्रॉडक्ट फोटो *', 'Main Product Photo *')}</span>
                    </div>
                  )}
                  <button
                    type="button"
                    disabled={uploadingMedia}
                    onClick={() => primaryFileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#0B0B0D] px-3 py-1.5 text-xs font-semibold text-[#FDE047] hover:bg-[#1E1E24] disabled:opacity-60 cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>
                      {uploadingMedia
                        ? t('अपलोड होत आहे...', 'Uploading...')
                        : primaryPreview
                        ? t('मुख्य फोटो बदला', 'Change Main Photo')
                        : t('मोबाईलवरून फोटो निवडा', 'Upload Main Photo')}
                    </span>
                  </button>
                </div>
              </div>

              <div className="space-y-3 sm:col-span-7">
                <div>
                  <input
                    ref={multiFileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => void handleMultiPhotoUpload(e)}
                    className="hidden"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#0B0B0D]">
                      {t('अतिरिक्त फोटो (Multiple Photos)', 'Multiple Product Photos')}
                    </span>
                    <button
                      type="button"
                      disabled={uploadingMedia}
                      onClick={() => multiFileRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-md border border-[#FACC15] bg-[#FFFBEB] px-2.5 py-1 text-xs font-semibold text-[#0B0B0D] hover:bg-[#FDE047]/30 cursor-pointer"
                    >
                      <Upload className="h-3 w-3 text-[#991B1B]" />
                      <span>{t('+ अनेक फोटो जोडा', '+ Add Photos')}</span>
                    </button>
                  </div>
                  {photoRefs.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {photoRefs.map((ref, idx) => {
                        const url = resolveMediaUrl(ref);
                        return (
                          <div key={`${ref}-${idx}`} className="relative h-14 w-14 overflow-hidden rounded border border-[#E5E0D5]">
                            {url ? (
                              <img src={url} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full items-center justify-center bg-[#0B0B0D] text-[10px] text-[#FDE047]">
                                #{idx + 1}
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setPhotoRefs((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="absolute top-0.5 right-0.5 rounded bg-black/75 p-0.5 text-white hover:bg-red-700 cursor-pointer"
                              aria-label="Remove photo"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="border-t border-[#E5E0D5] pt-3 space-y-2">
                  <input
                    ref={videoFileRef}
                    type="file"
                    accept="video/*"
                    onChange={(e) => void handleVideoUpload(e)}
                    className="hidden"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0B0B0D]">
                      <Video className="h-3.5 w-3.5 text-[#991B1B]" />
                      <span>{t('प्रॉडक्ट व्हिडिओ (मोबाईल / YouTube)', 'Product Video')}</span>
                    </span>
                    <button
                      type="button"
                      disabled={uploadingMedia}
                      onClick={() => videoFileRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E5E0D5] bg-white px-2.5 py-1 text-xs font-medium text-[#0B0B0D] hover:border-[#991B1B] cursor-pointer"
                    >
                      <Upload className="h-3 w-3 text-[#991B1B]" />
                      <span>{videoRef ? t('व्हिडिओ अपलोड झाला ✓', 'Video Uploaded ✓') : t('व्हिडिओ अपलोड करा', 'Upload Video')}</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Youtube className="h-4 w-4 shrink-0 text-[#991B1B]" />
                    <input
                      type="url"
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      placeholder="https://youtube.com/watch?v=... किंवा Shorts लिंक"
                      className="w-full rounded-md border border-[#E5E0D5] px-2.5 py-1.5 text-xs focus:border-[#991B1B] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Product Details & Category */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('प्रॉडक्ट नाव (मराठी) *', 'Product Name (Marathi) *')}
              </label>
              <input
                type="text"
                required
                value={nameMr}
                onChange={(e) => setNameMr(e.target.value)}
                placeholder="उदा. गोल्डन जरी ब्रोकेड ब्लाऊज पीस"
                className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-sm focus:border-[#C8A24B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('प्रॉडक्ट नाव (English)', 'Product Name (English)')}
              </label>
              <input
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. Golden Zari Brocade Blouse Piece"
                className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-sm focus:border-[#C8A24B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('कॅटेगरी निवडा *', 'Category *')}
              </label>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as TrendyCategoryId)}
                className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-sm focus:border-[#C8A24B] focus:outline-none"
              >
                <optgroup label="BLOUSE COLLECTION">
                  {settings.categories
                    .filter((c) => c.collectionGroup === 'blouse')
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === 'mr' ? `${c.labelMr} (${c.labelEn})` : `${c.labelEn} (${c.labelMr})`}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="PARKAR COLLECTION">
                  {settings.categories
                    .filter((c) => c.collectionGroup === 'parkar')
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === 'mr' ? `${c.labelMr} (${c.labelEn})` : `${c.labelEn} (${c.labelMr})`}
                      </option>
                    ))}
                </optgroup>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('कापड तपशील (Fabric Details)', 'Fabric Details')}
              </label>
              <input
                type="text"
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
                placeholder="उदा. Pure Cotton / Brocade / Satin / Velvet"
                className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-sm focus:border-[#C8A24B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('मूळ किंमत ₹ (Regular Price) *', 'Regular Price ₹ *')}
              </label>
              <input
                type="number"
                required
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-sm tabular-nums focus:border-[#C8A24B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('ऑफर / डिस्काउंट किंमत ₹ (Discount Price)', 'Discount Price ₹')}
              </label>
              <input
                type="number"
                min={1}
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-sm tabular-nums focus:border-[#C8A24B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('रंग (Colours - स्वल्पविरामाने वेगळे करा)', 'Available Colours (comma separated)')}
              </label>
              <input
                type="text"
                value={coloursText}
                onChange={(e) => setColoursText(e.target.value)}
                placeholder="Black, Gold, Maroon, Ivory"
                className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-sm focus:border-[#C8A24B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('स्टॉक उपलब्धता (Stock Qty)', 'Stock Quantity')}
              </label>
              <input
                type="number"
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-sm tabular-nums focus:border-[#C8A24B] focus:outline-none"
              />
            </div>
          </div>

          {/* 3. Sizes & Measurement Type */}
          <div className="rounded-xl border border-[#E5E0D5] bg-white p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#0B0B0D]">
                {t('उपलब्ध साईझ (XS – XXL + Custom Size)', 'Available Sizes')}
              </span>
              <div className="inline-flex rounded-md border border-[#E5E0D5] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setMeasurementType('blouse')}
                  className={`rounded px-2.5 py-1 font-semibold cursor-pointer ${
                    measurementType === 'blouse' ? 'bg-[#0B0B0D] text-[#FDE047]' : 'text-[#5E584D]'
                  }`}
                >
                  {t('ब्लाऊज मापे', 'Blouse Fields')}
                </button>
                <button
                  type="button"
                  onClick={() => setMeasurementType('parkar')}
                  className={`rounded px-2.5 py-1 font-semibold cursor-pointer ${
                    measurementType === 'parkar' ? 'bg-[#0B0B0D] text-[#FDE047]' : 'text-[#5E584D]'
                  }`}
                >
                  {t('परकर मापे', 'Parkar Fields')}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {STANDARD_SIZES.map((sz) => {
                const selected = sizes.includes(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => toggleSize(sz)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      selected
                        ? 'border-[#0B0B0D] bg-[#0B0B0D] text-[#FDE047]'
                        : 'border-[#E5E0D5] bg-white text-[#4A463D]'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('माप व पीस लांबी तपशील (उदा. 0.80m / 1m पीस किंवा फिटिंग टीप)', 'Measurement / Cut Details')}
              </label>
              <input
                type="text"
                value={measurementDetails}
                onChange={(e) => setMeasurementDetails(e.target.value)}
                placeholder="उदा. १ मीटर ब्लाऊज पीस / पॅडेड प्रिन्सेस कट अस्तरसह"
                className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-xs focus:border-[#C8A24B] focus:outline-none"
              />
            </div>
          </div>

          {/* 4. Bilingual Descriptions */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('वर्णन (मराठी)', 'Description (Marathi)')}
              </label>
              <textarea
                rows={2}
                value={descriptionMr}
                onChange={(e) => setDescriptionMr(e.target.value)}
                placeholder="डिझाइन, गळा पॅटर्न आणि वैशिष्ट्ये..."
                className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs focus:border-[#C8A24B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('वर्णन (English)', 'Description (English)')}
              </label>
              <textarea
                rows={2}
                value={descriptionEn}
                onChange={(e) => setDescriptionEn(e.target.value)}
                placeholder="Fabric finish, neckline & boutique notes..."
                className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs focus:border-[#C8A24B] focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-[#0B0B0D] cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#991B1B]"
            />
            <Star className="h-3.5 w-3.5 text-[#991B1B]" />
            <span>{t('मुख्यपृष्ठावर खास प्रॉडक्ट म्हणून दाखवा', 'Feature on Homepage Showcase')}</span>
          </label>

          {savedNotice && (
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <Check className="h-4 w-4" />
              <span>{t('प्रॉडक्ट यशस्वीरीत्या सेव्ह झाले!', 'Product saved successfully!')}</span>
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[#E5E0D5] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#E5E0D5] bg-white px-4 py-2 text-xs font-medium text-[#4A463D] cursor-pointer"
            >
              {t('रद्द करा', 'Cancel')}
            </button>
            <button
              type="submit"
              disabled={saving || uploadingMedia}
              className="rounded-md bg-[#FACC15] border border-[#0B0B0D] px-6 py-2.5 text-sm font-bold text-[#0B0B0D] hover:bg-[#FDE047] disabled:opacity-60 cursor-pointer"
            >
              {saving
                ? t('सेव्ह होत आहे...', 'Saving...')
                : productToEdit
                ? t('बदल सेव्ह करा', 'Save Changes')
                : t('प्रॉडक्ट प्रकाशित करा', 'Publish Product')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
