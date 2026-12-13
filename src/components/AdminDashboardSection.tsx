import React, {useEffect, useRef, useState} from 'react';
import {
  LayoutDashboard,
  Plus,
  Pencil,
  Trash2,
  Package,
  IndianRupee,
  Ruler,
  Images,
  Globe,
  HardDrive,
  Upload,
  Check,
  Download,
  Truck,
  Youtube,
  Instagram,
  Facebook,
  FolderTree,
  Shield,
  KeyRound,
  LogOut,
  Mail,
  UserPlus,
} from 'lucide-react';
import {
  CategoryMeta,
  DEFAULT_CATEGORIES,
  DEFAULT_SIZE_GUIDES,
  PriceListItem,
  ProductItem,
  SiteBanner,
  SiteSettings,
  TrendyCategoryId,
  getCategoryMeta,
} from '../data/catalog';
import {useAuth} from '../context/AuthContext';
import {useCatalog} from '../context/CatalogContext';
import {useOrders, OrderStatus, PaymentStatus} from '../context/OrdersContext';
import {useSiteConfig} from '../context/SiteConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {BOOTSTRAPPED_ADMIN_EMAIL} from '../firebase';
import {ProductVisual} from './ProductVisual';

interface AdminDashboardSectionProps {
  onOpenAddProduct: () => void;
  onEditProduct: (product: ProductItem) => void;
  onOpenDriveLinks: () => void;
  onOpenLogoUploader: () => void;
}

type AdminTab =
  | 'products'
  | 'categories'
  | 'pricelist'
  | 'sizes'
  | 'galleries'
  | 'orders'
  | 'site'
  | 'security';
const SIZE_KEYS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;

export const AdminDashboardSection: React.FC<AdminDashboardSectionProps> = ({
  onOpenAddProduct,
  onEditProduct,
  onOpenDriveLinks,
  onOpenLogoUploader,
}) => {
  const {
    user,
    isAdmin,
    isPrimaryAdmin,
    adminEmails,
    addAdminEmail,
    removeAdminEmail,
    updateAdminPassword,
    sendAdminPasswordReset,
    signOutAdmin,
  } = useAuth();
  const {
    products,
    priceList,
    galleries,
    deleteProduct,
    updateProduct,
    addPriceItem,
    updatePriceItem,
    deletePriceItem,
    addGallery,
    deleteGallery,
    uploadMediaFile,
    resolveMediaUrl,
  } = useCatalog();
  const {allAdminOrders, updateOrderFulfillment} = useOrders();
  const {settings, saveSettings} = useSiteConfig();
  const {lang, t} = useLanguage();

  const [tab, setTab] = useState<AdminTab>('products');
  const [notice, setNotice] = useState<string | null>(null);

  // Price List Draft
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [pTitleMr, setPTitleMr] = useState('');
  const [pTitleEn, setPTitleEn] = useState('');
  const [pCategory, setPCategory] = useState(
    settings.categories[0]?.labelMr || 'साधे ब्लाऊज',
  );
  const [pRegular, setPRegular] = useState('650');
  const [pDiscount, setPDiscount] = useState('550');
  const [pSizes, setPSizes] = useState('XS - XXL + Custom Size');
  const [pMeasurements, setPMeasurements] = useState('');
  const [pNotes, setPNotes] = useState('');

  // Categories Draft
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catGroup, setCatGroup] = useState<'blouse' | 'parkar'>('blouse');
  const [catLabelMr, setCatLabelMr] = useState('');
  const [catLabelEn, setCatLabelEn] = useState('');
  const [catSubMr, setCatSubMr] = useState('');
  const [catSubEn, setCatSubEn] = useState('');

  // Security Draft
  const [newAdminEmailInput, setNewAdminEmailInput] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [securityMsg, setSecurityMsg] = useState<{ok: boolean; text: string} | null>(null);

  // Sizes Editor Draft
  const [activeSizeKey, setActiveSizeKey] = useState<(typeof SIZE_KEYS)[number]>('M');
  const [sizeGuidesDraft, setSizeGuidesDraft] = useState(settings.sizeGuides);

  // Gallery Draft
  const galleryFileRef = useRef<HTMLInputElement>(null);
  const galleryVideoRef = useRef<HTMLInputElement>(null);
  const [gTitleMr, setGTitleMr] = useState('');
  const [gTitleEn, setGTitleEn] = useState('');
  const [gDesc, setGDesc] = useState('');
  const [gType, setGType] = useState<'photo' | 'video' | 'collection'>('photo');
  const [gMediaRefs, setGMediaRefs] = useState<string[]>([]);
  const [gLinksText, setGLinksText] = useState('');
  const [uploadingGalleryMedia, setUploadingGalleryMedia] = useState(false);

  // Orders Draft
  const [courierDraft, setCourierDraft] = useState<Record<string, string>>({});
  const [trackingDraft, setTrackingDraft] = useState<Record<string, string>>({});

  // Site / Banner / Social Draft
  const [siteDraft, setSiteDraft] = useState<SiteSettings>(settings);
  const [ytVideosText, setYtVideosText] = useState(settings.social.youtubeVideos.join('\n'));
  const [igReelsText, setIgReelsText] = useState(settings.social.instagramReels.join('\n'));
  const [fbVideosText, setFbVideosText] = useState(settings.social.facebookVideos.join('\n'));
  const [savingSite, setSavingSite] = useState(false);

  useEffect(() => {
    setSizeGuidesDraft(settings.sizeGuides);
    setSiteDraft(settings);
    setYtVideosText(settings.social.youtubeVideos.join('\n'));
    setIgReelsText(settings.social.instagramReels.join('\n'));
    setFbVideosText(settings.social.facebookVideos.join('\n'));
  }, [settings]);

  if (!isAdmin) return null;

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2600);
  };

  const handleSavePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pTitleMr.trim().length < 2) return;
    const payload = {
      titleMr: pTitleMr,
      titleEn: pTitleEn,
      category: pCategory,
      regularPrice: Number(pRegular) || 1,
      discountPrice: Number(pDiscount) || Number(pRegular) || 1,
      sizesText: pSizes,
      measurementsText: pMeasurements,
      notes: pNotes,
    };
    if (editingPriceId) {
      await updatePriceItem(editingPriceId, payload);
      flashNotice(t('दरपत्रक अपडेट झाले!', 'Price item updated!'));
    } else {
      await addPriceItem(payload);
      flashNotice(t('नवीन दर जोडला!', 'Price item added!'));
    }
    setEditingPriceId(null);
    setPTitleMr('');
    setPTitleEn('');
    setPMeasurements('');
    setPNotes('');
  };

  const handleLoadPriceForEdit = (item: PriceListItem) => {
    setEditingPriceId(item.id);
    setPTitleMr(item.titleMr);
    setPTitleEn(item.titleEn);
    setPCategory(item.category);
    setPRegular(String(item.regularPrice));
    setPDiscount(String(item.discountPrice));
    setPSizes(item.sizesText);
    setPMeasurements(item.measurementsText);
    setPNotes(item.notes);
  };

  const handleSaveSizeGuides = async () => {
    await saveSettings({sizeGuides: sizeGuidesDraft});
    flashNotice(t('साईझ व माप मार्गदर्शक जतन झाले!', 'Size & measurement chart saved!'));
  };

  const handleUploadGalleryFiles = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'image' | 'video',
  ) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadingGalleryMedia(true);
    try {
      const refs: string[] = [];
      for (const file of files.slice(0, 6)) {
        const refId = await uploadMediaFile(file, kind, gTitleMr || file.name);
        refs.push(refId);
      }
      setGMediaRefs((prev) => [...prev, ...refs].slice(0, 12));
    } finally {
      setUploadingGalleryMedia(false);
      if (galleryFileRef.current) galleryFileRef.current.value = '';
      if (galleryVideoRef.current) galleryVideoRef.current.value = '';
    }
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (gTitleMr.trim().length < 2) return;
    const links = gLinksText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    await addGallery({
      titleMr: gTitleMr,
      titleEn: gTitleEn,
      description: gDesc,
      galleryType: gType,
      mediaRefs: gMediaRefs,
      videoLinks: links,
    });
    setGTitleMr('');
    setGTitleEn('');
    setGDesc('');
    setGMediaRefs([]);
    setGLinksText('');
    flashNotice(t('नवीन गॅलरी प्रकाशित झाली!', 'Gallery published!'));
  };

  const handleUploadBannerPhoto = async (
    e: React.ChangeEvent<HTMLInputElement>,
    bannerIndex: number,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const refId = await uploadMediaFile(file, 'image', 'Banner');
    setSiteDraft((prev) => {
      const updated = [...prev.banners];
      if (updated[bannerIndex]) {
        updated[bannerIndex] = {...updated[bannerIndex], imageUrl: refId};
      }
      return {...prev, banners: updated};
    });
    e.target.value = '';
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catLabelMr.trim() && !catLabelEn.trim()) return;
    const generatedId =
      editingCatId ||
      (catLabelEn || catLabelMr)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') ||
      `cat-${Date.now()}`;
    const safeId = generatedId.length >= 2 ? generatedId.slice(0, 50) : `cat-${Date.now()}`;

    const nextItem: CategoryMeta = {
      id: safeId,
      collectionGroup: catGroup,
      labelMr: catLabelMr.trim() || catLabelEn.trim(),
      labelEn: catLabelEn.trim() || catLabelMr.trim(),
      measurementType: catGroup,
      subtitleMr: catSubMr.trim(),
      subtitleEn: catSubEn.trim(),
    };

    const nextList = editingCatId
      ? settings.categories.map((c) => (c.id === editingCatId ? nextItem : c))
      : [...settings.categories, nextItem];

    await saveSettings({categories: nextList});
    setEditingCatId(null);
    setCatLabelMr('');
    setCatLabelEn('');
    setCatSubMr('');
    setCatSubEn('');
    flashNotice(t('कॅटेगरी अपडेट झाली!', 'Category saved!'));
  };

  const handleDeleteCategory = async (catId: string) => {
    if (settings.categories.length <= 1) return;
    await saveSettings({
      categories: settings.categories.filter((c) => c.id !== catId),
    });
    flashNotice(t('कॅटेगरी काढली!', 'Category removed!'));
  };

  const handleResetCategories = async () => {
    await saveSettings({categories: DEFAULT_CATEGORIES});
    flashNotice(t('मूळ ११ कॅटेगरीज रिस्टोअर झाल्या!', 'Default categories restored!'));
  };

  const handleAddAuthorizedEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityMsg(null);
    try {
      await addAdminEmail(newAdminEmailInput);
      setNewAdminEmailInput('');
      setSecurityMsg({
        ok: true,
        text: t('नवीन अ‍ॅडमिन ईमेल सुरक्षितपणे जोडले!', 'Authorized admin email added!'),
      });
    } catch (err) {
      setSecurityMsg({
        ok: false,
        text: err instanceof Error ? err.message : t('ईमेल जोडता आले नाही.', 'Failed to add email.'),
      });
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecurityMsg(null);
    if (newPass !== confirmPass) {
      setSecurityMsg({ok: false, text: t('दोन्ही पासवर्ड जुळत नाहीत.', 'Passwords do not match.')});
      return;
    }
    const res = await updateAdminPassword(newPass);
    setSecurityMsg({ok: res.ok, text: res.message});
    if (res.ok) {
      setNewPass('');
      setConfirmPass('');
    }
  };

  const handleAddBanner = () => {
    const nextBanner: SiteBanner = {
      id: `banner-${Date.now()}`,
      titleMr: 'स्पेशल कलेक्शन ऑफर',
      titleEn: 'Special Boutique Drop',
      subtitleMr: 'साधे, कटोरी, डिझायनर व भारी ब्लाऊज पीस',
      subtitleEn: 'Handpicked luxury blouses and blouse pieces',
      imageUrl: '/src/assets/images/hero_trendy_luxury_1797118740708.jpg',
      ctaLabelMr: 'आता पहा',
      ctaLabelEn: 'Shop Now',
      targetCategory: 'all',
    };
    setSiteDraft((prev) => ({
      ...prev,
      banners: [...prev.banners, nextBanner].slice(0, 6),
    }));
  };

  const handleSaveSiteConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSite(true);
    try {
      await saveSettings({
        ...siteDraft,
        social: {
          ...siteDraft.social,
          youtubeVideos: ytVideosText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 12),
          instagramReels: igReelsText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 12),
          facebookVideos: fbVideosText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 12),
        },
      });
      flashNotice(t('वेबसाइट सेटिंग्ज, बॅनर व सोशल मीडिया सेव्ह झाले!', 'Site settings & banners saved!'));
    } finally {
      setSavingSite(false);
    }
  };

  const handleExportOrdersCsv = () => {
    const headers = ['OrderNumber', 'Date', 'Customer', 'Phone', 'Total', 'Payment', 'Status'];
    const rows = allAdminOrders.map((o) => [
      o.orderNumber,
      o.createdAtLabel,
      `"${o.customerName}"`,
      o.customerPhone,
      o.totalAmount,
      `${o.paymentMethod}-${o.paymentStatus}`,
      o.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trendy-collection-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeBlouseGuide =
    sizeGuidesDraft[activeSizeKey]?.blouse || DEFAULT_SIZE_GUIDES[activeSizeKey].blouse;
  const activeParkarGuide =
    sizeGuidesDraft[activeSizeKey]?.parkar || DEFAULT_SIZE_GUIDES[activeSizeKey].parkar;

  const tabs: {id: AdminTab; label: string; icon: React.ReactNode}[] = [
    {id: 'products', label: t('प्रॉडक्ट्स', 'Products'), icon: <Package className="h-3.5 w-3.5" />},
    {id: 'categories', label: t('कॅटेगरीज', 'Categories'), icon: <FolderTree className="h-3.5 w-3.5" />},
    {id: 'pricelist', label: t('दरपत्रक', 'Price List'), icon: <IndianRupee className="h-3.5 w-3.5" />},
    {id: 'sizes', label: t('साईझ व मापे', 'Measurements'), icon: <Ruler className="h-3.5 w-3.5" />},
    {id: 'galleries', label: t('गॅलरी व व्हिडिओ', 'Galleries'), icon: <Images className="h-3.5 w-3.5" />},
    {id: 'orders', label: t('ऑर्डर्स', 'Orders'), icon: <Truck className="h-3.5 w-3.5" />},
    {id: 'site', label: t('बॅनर, संपर्क व सोशल', 'Banners & Social'), icon: <Globe className="h-3.5 w-3.5" />},
    {id: 'security', label: t('सुरक्षा व ईमेल', 'Admin Security'), icon: <Shield className="h-3.5 w-3.5" />},
  ];

  return (
    <section className="mt-10 rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-5 sm:p-7 shadow-xl">
      {/* Top Admin Header & Summary KPIs */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#FDE047]/60 pb-5 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-[#7F1D1D] border border-[#FACC15] p-2.5 text-[#FDE047]">
            <LayoutDashboard className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#991B1B]">
              No-Code Control Center · {settings.brandName}
            </p>
            <h2 className="font-display text-2xl font-bold text-[#0B0B0D]">
              {t('संपूर्ण अ‍ॅडमिन डॅशबोर्ड', 'Complete Admin Dashboard')}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenAddProduct}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0B0B0D] px-3.5 py-2 text-xs font-semibold text-[#FDE047] hover:bg-[#1E1E24] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t('नवीन प्रॉडक्ट / फोटो', 'Add Product')}</span>
          </button>
          <button
            type="button"
            onClick={onOpenDriveLinks}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#FACC15] border border-[#0B0B0D] px-3.5 py-2 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047] cursor-pointer"
          >
            <HardDrive className="h-3.5 w-3.5" />
            <span>{t('अँड्रॉइड व गुगल ड्राईव्ह सेटअप', 'Android & Drive Setup')}</span>
          </button>
          <button
            type="button"
            onClick={onOpenLogoUploader}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E0D5] bg-white px-3.5 py-2 text-xs font-medium text-[#0B0B0D] hover:border-[#991B1B] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5 text-[#991B1B]" />
            <span>{t('लोगो बदला', 'Brand Logo')}</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-[#FACC15] bg-white p-4">
          <p className="text-xs font-medium text-[#5E584D]">{t('एकूण प्रॉडक्ट्स', 'Total Products')}</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#0B0B0D] tabular-nums">
            {products.length}
          </p>
        </div>
        <div className="rounded-lg border border-[#FACC15] bg-white p-4">
          <p className="text-xs font-medium text-[#5E584D]">{t('एकूण कॅटेगरीज', 'Total Categories')}</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#0B0B0D] tabular-nums">
            {settings.categories.length}
          </p>
        </div>
        <div className="rounded-lg border border-[#FACC15] bg-white p-4">
          <p className="text-xs font-medium text-[#5E584D]">{t('ग्राहक ऑर्डर्स', 'Customer Orders')}</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#0B0B0D] tabular-nums">
            {allAdminOrders.length}
          </p>
        </div>
        <div className="rounded-lg border border-[#FACC15] bg-white p-4">
          <p className="text-xs font-medium text-[#5E584D]">{t('फोटो/व्हिडिओ गॅलरी', 'Galleries')}</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#0B0B0D] tabular-nums">
            {galleries.length}
          </p>
        </div>
      </div>

      {notice && (
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
          <Check className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-[#E5E0D5] pb-4">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-semibold cursor-pointer ${
              tab === item.id
                ? 'border-[#0B0B0D] bg-[#0B0B0D] text-[#FDE047]'
                : 'border-[#E5E0D5] bg-white text-[#0B0B0D] hover:border-[#991B1B]'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: PRODUCTS MANAGEMENT */}
      {tab === 'products' && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
              {t('प्रॉडक्ट व फोटो/व्हिडिओ व्यवस्थापन', 'Product & Media Catalog')}
            </h3>
            <button
              type="button"
              onClick={onOpenAddProduct}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#FACC15] border border-[#0B0B0D] px-3.5 py-1.5 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t('नवीन प्रॉडक्ट अपलोड करा', 'Upload New Product')}</span>
            </button>
          </div>

          {products.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#991B1B]/50 bg-white p-8 text-center text-xs text-[#5E584D]">
              {t(
                'अद्याप कोणतेही प्रॉडक्ट अपलोड केलेले नाहीत. वरील बटनावर क्लिक करून तुमचा पहिला मूळ फोटो व व्हिडिओ अपलोड करा.',
                'No products uploaded yet. Click Upload New Product to add original photos and videos.',
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {products.map((prod) => {
                const cat = getCategoryMeta(prod.category, settings.categories);
                return (
                  <div
                    key={prod.id}
                    className="flex gap-4 rounded-lg border border-[#E5E0D5] bg-white p-3.5"
                  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-[#141418]">
                      <ProductVisual product={prod} />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <p className="text-[11px] font-semibold text-[#991B1B]">
                          {lang === 'mr' ? cat.labelMr : cat.labelEn}
                        </p>
                        <h4 className="font-semibold text-sm text-[#0B0B0D]">{prod.nameMr}</h4>
                        <p className="text-xs text-[#5E584D] tabular-nums">
                          ₹{prod.discountPrice} (MRP ₹{prod.price}) · Stock: {prod.stock}
                        </p>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onEditProduct(prod)}
                          className="inline-flex items-center gap-1 rounded border border-[#E5E0D5] bg-white px-2.5 py-1 text-xs font-medium text-[#0B0B0D] hover:border-[#C8A24B] cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>{t('संपादित करा', 'Edit')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void updateProduct(prod.id, {stock: prod.stock + 5})
                          }
                          className="rounded border border-[#E5E0D5] bg-white px-2.5 py-1 text-xs font-medium text-[#0B0B0D] cursor-pointer"
                        >
                          +5 Stock
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteProduct(prod.id)}
                          className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>{t('हटवा', 'Delete')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 1B: DYNAMIC CATEGORIES MANAGEMENT */}
      {tab === 'categories' && (
        <div className="mt-6 space-y-6">
          <form
            onSubmit={(e) => void handleSaveCategory(e)}
            className="rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
                {editingCatId
                  ? t('कॅटेगरी संपादित करा', 'Edit Category')
                  : t('नवीन ब्लाऊज / परकर कॅटेगरी जोडा', 'Add Blouse or Parkar Category')}
              </h3>
              <button
                type="button"
                onClick={() => void handleResetCategories()}
                className="rounded border border-[#E5E0D5] bg-white px-3 py-1 text-xs font-medium text-[#5E584D] hover:text-[#0B0B0D] cursor-pointer"
              >
                {t('मूळ कॅटेगरीज रिस्टोअर करा', 'Restore Defaults')}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={catLabelMr}
                onChange={(e) => setCatLabelMr(e.target.value)}
                placeholder={t('मराठी नाव (उदा. जरी कटोरी ब्लाऊज) *', 'Marathi Label *')}
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={catLabelEn}
                onChange={(e) => setCatLabelEn(e.target.value)}
                placeholder={t('English Name (e.g. Zari Katori) *', 'English Label *')}
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
              />
              <select
                value={catGroup}
                onChange={(e) => setCatGroup(e.target.value as 'blouse' | 'parkar')}
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="blouse">BLOUSE COLLECTION (ब्लाऊज)</option>
                <option value="parkar">PARKAR COLLECTION (परकर)</option>
              </select>
              <input
                type="text"
                value={catSubMr}
                onChange={(e) => setCatSubMr(e.target.value)}
                placeholder={t('मराठी वर्णन', 'Subtitle (Marathi)')}
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs sm:col-span-2"
              />
              <input
                type="text"
                value={catSubEn}
                onChange={(e) => setCatSubEn(e.target.value)}
                placeholder={t('English Subtitle', 'Subtitle (English)')}
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-md bg-[#0B0B0D] px-5 py-2 text-xs font-semibold text-[#FDE047] cursor-pointer"
              >
                {editingCatId ? t('कॅटेगरी अपडेट करा', 'Update Category') : t('नवीन कॅटेगरी जोडा', 'Add Category')}
              </button>
              {editingCatId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCatId(null);
                    setCatLabelMr('');
                    setCatLabelEn('');
                    setCatSubMr('');
                    setCatSubEn('');
                  }}
                  className="rounded-md border border-[#E5E0D5] bg-white px-4 py-2 text-xs text-[#5E584D] cursor-pointer"
                >
                  {t('रद्द', 'Cancel')}
                </button>
              )}
            </div>
          </form>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {settings.categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-[#E5E0D5] bg-white p-3.5 text-xs"
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A7828]">
                    {cat.collectionGroup === 'parkar' ? 'PARKAR COLLECTION' : 'BLOUSE COLLECTION'}
                  </p>
                  <p className="font-semibold text-sm text-[#0B0B0D]">
                    {cat.labelMr} · {cat.labelEn}
                  </p>
                  <p className="text-[#5E584D]">{lang === 'mr' ? cat.subtitleMr : cat.subtitleEn}</p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(cat.id);
                      setCatGroup(cat.collectionGroup);
                      setCatLabelMr(cat.labelMr);
                      setCatLabelEn(cat.labelEn);
                      setCatSubMr(cat.subtitleMr);
                      setCatSubEn(cat.subtitleEn);
                    }}
                    className="rounded border border-[#E5E0D5] px-2.5 py-1 text-xs font-medium cursor-pointer"
                  >
                    {t('संपादित', 'Edit')}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCategory(cat.id)}
                    className="rounded border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 cursor-pointer"
                  >
                    {t('हटवा', 'Delete')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: PRICE LIST MANAGEMENT */}
      {tab === 'pricelist' && (
        <div className="mt-6 space-y-6">
          <form
            onSubmit={(e) => void handleSavePrice(e)}
            className="rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-4 space-y-3"
          >
            <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
              {editingPriceId
                ? t('दरपत्रक ओळ संपादित करा', 'Edit Price Entry')
                : t('नवीन दरपत्रक ओळ जोडा', 'Add Price List Entry')}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={pTitleMr}
                onChange={(e) => setPTitleMr(e.target.value)}
                placeholder={t('मराठी नाव (उदा. भारी जरी ब्लाऊज पीस) *', 'Title (Marathi) *')}
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={pTitleEn}
                onChange={(e) => setPTitleEn(e.target.value)}
                placeholder={t('English नाव', 'Title (English)')}
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
              />
              <select
                value={pCategory}
                onChange={(e) => setPCategory(e.target.value)}
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
              >
                {settings.categories.map((c) => (
                  <option key={c.id} value={c.labelMr}>
                    {c.labelMr} ({c.labelEn})
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                min={1}
                value={pRegular}
                onChange={(e) => setPRegular(e.target.value)}
                placeholder="मूळ किंमत ₹"
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs tabular-nums"
              />
              <input
                type="number"
                required
                min={1}
                value={pDiscount}
                onChange={(e) => setPDiscount(e.target.value)}
                placeholder="डिस्काउंट किंमत ₹"
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs tabular-nums"
              />
              <input
                type="text"
                value={pSizes}
                onChange={(e) => setPSizes(e.target.value)}
                placeholder="साईझ (XS - XXL / 1 Meter)"
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={pMeasurements}
                onChange={(e) => setPMeasurements(e.target.value)}
                placeholder={t('माप तपशील', 'Measurements Info')}
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs sm:col-span-2"
              />
              <input
                type="text"
                value={pNotes}
                onChange={(e) => setPNotes(e.target.value)}
                placeholder={t('अतिरिक्त टीप', 'Notes')}
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-md bg-[#0B0B0D] px-5 py-2 text-xs font-semibold text-[#FDE047] cursor-pointer"
              >
                {editingPriceId ? t('अपडेट करा', 'Update') : t('दर जोडा', 'Add Price')}
              </button>
              {editingPriceId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingPriceId(null);
                    setPTitleMr('');
                    setPTitleEn('');
                  }}
                  className="rounded-md border border-[#E5E0D5] bg-white px-4 py-2 text-xs font-medium text-[#5E584D] cursor-pointer"
                >
                  {t('रद्द करा', 'Cancel')}
                </button>
              )}
            </div>
          </form>

          <div className="space-y-2">
            {priceList.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E0D5] bg-white px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#0B0B0D]">
                    {item.titleMr} · <span className="text-[#9A7828]">{item.category}</span>
                  </p>
                  <p className="text-[#5E584D] tabular-nums">
                    ₹{item.discountPrice} (मूळ ₹{item.regularPrice}) · {item.sizesText}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleLoadPriceForEdit(item)}
                    className="rounded border border-[#E5E0D5] px-2.5 py-1 text-xs font-medium cursor-pointer"
                  >
                    {t('संपादित', 'Edit')}
                  </button>
                  <button
                    type="button"
                    onClick={() => void deletePriceItem(item.id)}
                    className="rounded border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 cursor-pointer"
                  >
                    {t('हटवा', 'Delete')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SIZES & MEASUREMENTS MANAGEMENT */}
      {tab === 'sizes' && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {SIZE_KEYS.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setActiveSizeKey(sz)}
                  className={`rounded-md border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    activeSizeKey === sz
                      ? 'border-[#0B0B0D] bg-[#0B0B0D] text-[#FDE047]'
                      : 'border-[#E5E0D5] bg-white text-[#4A463D]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void handleSaveSizeGuides()}
              className="rounded-md bg-[#FACC15] border border-[#0B0B0D] px-5 py-2 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047] cursor-pointer"
            >
              {t('माप तक्ता सेव्ह करा', 'Save Measurement Defaults')}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Blouse 8 Fields */}
            <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-4 space-y-3">
              <h4 className="font-display text-base font-bold text-[#0B0B0D]">
                {activeSizeKey} — {t('ब्लाऊज मापे (८ फील्ड्स)', 'Blouse Measurements (8 Fields)')}
              </h4>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {(
                  [
                    ['chest', 'छातीचे माप'],
                    ['waist', 'कंबर माप'],
                    ['shoulder', 'खांदा'],
                    ['blouseLength', 'ब्लाऊज लांबी'],
                    ['sleeveLength', 'बाही लांबी'],
                    ['neckDesign', 'गळा डिझाइन'],
                    ['frontNeck', 'फ्रंट नेक'],
                    ['backNeck', 'बॅक नेक'],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field}>
                    <label className="block text-[11px] font-medium text-[#5E584D]">{label}</label>
                    <input
                      type="text"
                      value={activeBlouseGuide[field]}
                      onChange={(e) =>
                        setSizeGuidesDraft((prev) => ({
                          ...prev,
                          [activeSizeKey]: {
                            ...prev[activeSizeKey],
                            blouse: {...activeBlouseGuide, [field]: e.target.value},
                          },
                        }))
                      }
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Parkar 5 Fields */}
            <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-4 space-y-3">
              <h4 className="font-display text-base font-bold text-[#0B0B0D]">
                {activeSizeKey} — {t('परकर मापे (५ फील्ड्स)', 'Parkar Measurements (5 Fields)')}
              </h4>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {(
                  [
                    ['waist', 'कंबर'],
                    ['length', 'लांबी'],
                    ['gher', 'घेर'],
                    ['fabricType', 'कापड प्रकार'],
                    ['customNote', 'कस्टम माप'],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field} className={field === 'customNote' ? 'col-span-2' : ''}>
                    <label className="block text-[11px] font-medium text-[#5E584D]">{label}</label>
                    <input
                      type="text"
                      value={activeParkarGuide[field]}
                      onChange={(e) =>
                        setSizeGuidesDraft((prev) => ({
                          ...prev,
                          [activeSizeKey]: {
                            ...prev[activeSizeKey],
                            parkar: {...activeParkarGuide, [field]: e.target.value},
                          },
                        }))
                      }
                      className="mt-0.5 w-full rounded border border-[#E5E0D5] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: GALLERIES & VIDEOS */}
      {tab === 'galleries' && (
        <div className="mt-6 space-y-6">
          <form
            onSubmit={(e) => void handleSaveGallery(e)}
            className="rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-4 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
              {t('नवीन फोटो / व्हिडिओ गॅलरी तयार करा', 'Create Separate Photo or Video Gallery')}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={gTitleMr}
                onChange={(e) => setGTitleMr(e.target.value)}
                placeholder={t('गॅलरी शीर्षक (मराठी) *', 'Gallery Title (Marathi) *')}
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={gTitleEn}
                onChange={(e) => setGTitleEn(e.target.value)}
                placeholder={t('शीर्षक (English)', 'Title (English)')}
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
              />
              <select
                value={gType}
                onChange={(e) =>
                  setGType(e.target.value as 'photo' | 'video' | 'collection')
                }
                className="rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
              >
                <option value="photo">{t('फोटो गॅलरी', 'Photo Gallery')}</option>
                <option value="video">{t('व्हिडिओ गॅलरी', 'Video Gallery')}</option>
                <option value="collection">{t('नवीन कलेक्शन', 'New Collection Showcase')}</option>
              </select>
            </div>

            <input
              type="text"
              value={gDesc}
              onChange={(e) => setGDesc(e.target.value)}
              placeholder={t('गॅलरी वर्णन', 'Description')}
              className="w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
            />

            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={galleryFileRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => void handleUploadGalleryFiles(e, 'image')}
                className="hidden"
              />
              <input
                ref={galleryVideoRef}
                type="file"
                accept="video/*"
                onChange={(e) => void handleUploadGalleryFiles(e, 'video')}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingGalleryMedia}
                onClick={() => galleryFileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs font-medium cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5 text-[#C8A24B]" />
                <span>{t('गॅलरी फोटो अपलोड करा', 'Upload Photos')}</span>
              </button>
              <button
                type="button"
                disabled={uploadingGalleryMedia}
                onClick={() => galleryVideoRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs font-medium cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5 text-[#C8A24B]" />
                <span>{t('कलेक्शन व्हिडिओ अपलोड करा', 'Upload Video')}</span>
              </button>
              {gMediaRefs.length > 0 && (
                <span className="text-xs font-medium text-emerald-700">
                  {gMediaRefs.length} {t('फायली अपलोड झाल्या', 'media uploaded')}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E584D]">
                {t('YouTube / Instagram / Facebook व्हिडिओ लिंक्स (दर ओळीला १ लिंक)', 'Video Links (One per line)')}
              </label>
              <textarea
                rows={2}
                value={gLinksText}
                onChange={(e) => setGLinksText(e.target.value)}
                placeholder="https://youtube.com/shorts/..."
                className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={uploadingGalleryMedia}
              className="rounded-md bg-[#0B0B0D] px-5 py-2 text-xs font-semibold text-[#FDE047] cursor-pointer"
            >
              {t('गॅलरी प्रकाशित करा', 'Publish Gallery')}
            </button>
          </form>

          <div className="space-y-3">
            {galleries.map((g) => (
              <div
                key={g.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E0D5] bg-white p-4 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#0B0B0D]">
                    {g.titleMr} ({g.galleryType})
                  </p>
                  <p className="text-[#5E584D]">
                    {g.mediaRefs.length} media · {g.videoLinks.length} links
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteGallery(g.id)}
                  className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t('हटवा', 'Delete')}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CUSTOMER ORDERS */}
      {tab === 'orders' && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
              {t('ग्राहक ऑर्डर व्यवस्थापन', 'Customer Orders & Courier Fulfillment')}
            </h3>
            <button
              type="button"
              onClick={handleExportOrdersCsv}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E0D5] bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-[#0B0B0D] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#C8A24B]" />
              <span>{t('विक्री रिपोर्ट (CSV)', 'Export Sales CSV')}</span>
            </button>
          </div>

          {allAdminOrders.length === 0 ? (
            <p className="rounded-lg border border-[#E5E0D5] bg-[#FAF9F6] p-8 text-center text-xs text-[#5E584D]">
              {t('अद्याप कोणतीही ऑर्डर नाही.', 'No customer orders recorded yet.')}
            </p>
          ) : (
            <div className="space-y-3">
              {allAdminOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-lg border border-[#E5E0D5] bg-[#FAF9F6] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#0B0B0D] tabular-nums">
                        #{order.orderNumber} · {order.customerName} ({order.customerPhone})
                      </p>
                      <p className="text-xs text-[#5E584D]">
                        {order.deliveryAddress} ({order.pincode}) · ₹{order.totalAmount} · {order.paymentMethod}
                      </p>
                    </div>
                    <span className="rounded border border-[#C8A24B]/40 bg-white px-2.5 py-1 text-xs font-semibold text-[#0B0B0D]">
                      {order.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs text-[#4A463D]">
                    {order.items.map((it, i) => (
                      <p key={i}>
                        • {it.nameMarathi} ({it.size}
                        {it.selectedColour ? `, ${it.selectedColour}` : ''}) × {it.quantity}
                        {it.measurementsSummary ? ` — ${it.measurementsSummary}` : ''}
                      </p>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-2 border-t border-[#E5E0D5] pt-3 sm:grid-cols-4">
                    <input
                      type="text"
                      value={courierDraft[order.id] ?? order.courierName}
                      onChange={(e) =>
                        setCourierDraft((prev) => ({...prev, [order.id]: e.target.value}))
                      }
                      placeholder={t('कुरिअर नाव', 'Courier Name')}
                      className="rounded border border-[#E5E0D5] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={trackingDraft[order.id] ?? order.trackingId}
                      onChange={(e) =>
                        setTrackingDraft((prev) => ({...prev, [order.id]: e.target.value}))
                      }
                      placeholder={t('ट्रॅकिंग नंबर', 'Tracking ID')}
                      className="rounded border border-[#E5E0D5] bg-white px-2.5 py-1.5 text-xs tabular-nums"
                    />
                    <select
                      value={order.status}
                      onChange={(e) =>
                        void updateOrderFulfillment(order.id, {
                          status: e.target.value as OrderStatus,
                          courierName: courierDraft[order.id] ?? order.courierName,
                          trackingId: trackingDraft[order.id] ?? order.trackingId,
                        })
                      }
                      className="rounded border border-[#E5E0D5] bg-white px-2.5 py-1.5 text-xs font-medium"
                    >
                      <option value="placed">Placed</option>
                      <option value="accepted">Accepted</option>
                      <option value="dispatched">Dispatched</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <select
                      value={order.paymentStatus}
                      onChange={(e) =>
                        void updateOrderFulfillment(order.id, {
                          status: order.status,
                          paymentStatus: e.target.value as PaymentStatus,
                        })
                      }
                      className="rounded border border-[#E5E0D5] bg-white px-2.5 py-1.5 text-xs font-medium"
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: SITE BANNERS, TEXT, CONTACT & SOCIAL MEDIA EDITOR */}
      {tab === 'site' && (
        <form onSubmit={(e) => void handleSaveSiteConfig(e)} className="mt-6 space-y-6">
          {/* Website Text & Contact */}
          <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-4 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
              {t('वेबसाइट शीर्षक, वर्णन व संपर्क तपशील', 'Brand Text & Contact Details')}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-medium text-[#5E584D]">Brand Name</label>
                <input
                  type="text"
                  value={siteDraft.brandName}
                  onChange={(e) => setSiteDraft({...siteDraft, brandName: e.target.value})}
                  className="mt-1 w-full rounded border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5E584D]">UPI ID</label>
                <input
                  type="text"
                  value={siteDraft.upiId}
                  onChange={(e) => setSiteDraft({...siteDraft, upiId: e.target.value})}
                  className="mt-1 w-full rounded border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5E584D]">Tagline (Marathi)</label>
                <input
                  type="text"
                  value={siteDraft.taglineMr}
                  onChange={(e) => setSiteDraft({...siteDraft, taglineMr: e.target.value})}
                  className="mt-1 w-full rounded border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5E584D]">Tagline (English)</label>
                <input
                  type="text"
                  value={siteDraft.taglineEn}
                  onChange={(e) => setSiteDraft({...siteDraft, taglineEn: e.target.value})}
                  className="mt-1 w-full rounded border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5E584D]">Contact Phone</label>
                <input
                  type="text"
                  value={siteDraft.contactPhone}
                  onChange={(e) => setSiteDraft({...siteDraft, contactPhone: e.target.value})}
                  className="mt-1 w-full rounded border border-[#E5E0D5] bg-white px-3 py-2 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5E584D]">WhatsApp Number</label>
                <input
                  type="text"
                  value={siteDraft.whatsappNumber}
                  onChange={(e) => setSiteDraft({...siteDraft, whatsappNumber: e.target.value})}
                  className="mt-1 w-full rounded border border-[#E5E0D5] bg-white px-3 py-2 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5E584D]">Address (Marathi)</label>
                <input
                  type="text"
                  value={siteDraft.addressMr}
                  onChange={(e) => setSiteDraft({...siteDraft, addressMr: e.target.value})}
                  className="mt-1 w-full rounded border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5E584D]">Hours (Marathi)</label>
                <input
                  type="text"
                  value={siteDraft.hoursMr}
                  onChange={(e) => setSiteDraft({...siteDraft, hoursMr: e.target.value})}
                  className="mt-1 w-full rounded border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Website Banners Editor */}
          <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
                {t('वेबसाइट बॅनर संपादक (Banner Editor)', 'Homepage Banner Editor')}
              </h3>
              <button
                type="button"
                onClick={handleAddBanner}
                className="inline-flex items-center gap-1 rounded-md border border-[#E5E0D5] bg-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-[#C8A24B]" />
                <span>{t('नवीन बॅनर जोडा', 'Add Banner')}</span>
              </button>
            </div>

            {siteDraft.banners.map((b, idx) => (
              <div
                key={b.id}
                className="rounded-lg border border-[#E5E0D5] bg-white p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#9A7828]">Banner #{idx + 1}</span>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1 rounded border border-[#E5E0D5] px-2.5 py-1 text-xs font-medium cursor-pointer">
                      <Upload className="h-3 w-3 text-[#C8A24B]" />
                      <span>{t('फोटो बदला', 'Upload Image')}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handleUploadBannerPhoto(e, idx)}
                        className="hidden"
                      />
                    </label>
                    {siteDraft.banners.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setSiteDraft((prev) => ({
                            ...prev,
                            banners: prev.banners.filter((_, i) => i !== idx),
                          }))
                        }
                        className="rounded border border-red-200 px-2 py-1 text-xs text-red-700 cursor-pointer"
                      >
                        {t('हटवा', 'Remove')}
                      </button>
                    )}
                  </div>
                </div>

                {b.imageUrl && (
                  <img
                    src={resolveMediaUrl(b.imageUrl) || b.imageUrl}
                    alt={b.titleMr}
                    className="h-24 w-full rounded object-cover"
                  />
                )}

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={b.titleMr}
                    onChange={(e) => {
                      const next = [...siteDraft.banners];
                      next[idx] = {...b, titleMr: e.target.value};
                      setSiteDraft({...siteDraft, banners: next});
                    }}
                    placeholder="Title (Marathi)"
                    className="rounded border border-[#E5E0D5] px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={b.titleEn}
                    onChange={(e) => {
                      const next = [...siteDraft.banners];
                      next[idx] = {...b, titleEn: e.target.value};
                      setSiteDraft({...siteDraft, banners: next});
                    }}
                    placeholder="Title (English)"
                    className="rounded border border-[#E5E0D5] px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={b.subtitleMr}
                    onChange={(e) => {
                      const next = [...siteDraft.banners];
                      next[idx] = {...b, subtitleMr: e.target.value};
                      setSiteDraft({...siteDraft, banners: next});
                    }}
                    placeholder="Subtitle (Marathi)"
                    className="rounded border border-[#E5E0D5] px-2.5 py-1.5 text-xs"
                  />
                  <select
                    value={b.targetCategory}
                    onChange={(e) => {
                      const next = [...siteDraft.banners];
                      next[idx] = {
                        ...b,
                        targetCategory: e.target.value as TrendyCategoryId | 'all',
                      };
                      setSiteDraft({...siteDraft, banners: next});
                    }}
                    className="rounded border border-[#E5E0D5] bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="all">All Collections</option>
                    {settings.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.labelMr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>

          {/* Social Media Links & Video Reels */}
          <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-4 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
              {t('सोशल मीडिया लिंक्स (YouTube, Instagram, Facebook)', 'Social Media Links & Video Feeds')}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="flex items-center gap-1 text-[11px] font-medium text-[#5E584D]">
                  <Youtube className="h-3.5 w-3.5 text-[#C8A24B]" />
                  <span>YouTube Channel URL</span>
                </label>
                <input
                  type="url"
                  value={siteDraft.social.youtubeChannelUrl}
                  onChange={(e) =>
                    setSiteDraft({
                      ...siteDraft,
                      social: {...siteDraft.social, youtubeChannelUrl: e.target.value},
                    })
                  }
                  className="mt-1 w-full rounded border border-[#E5E0D5] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="flex items-center gap-1 text-[11px] font-medium text-[#5E584D]">
                  <Instagram className="h-3.5 w-3.5 text-[#C8A24B]" />
                  <span>Instagram Profile URL</span>
                </label>
                <input
                  type="url"
                  value={siteDraft.social.instagramUrl}
                  onChange={(e) =>
                    setSiteDraft({
                      ...siteDraft,
                      social: {...siteDraft.social, instagramUrl: e.target.value},
                    })
                  }
                  className="mt-1 w-full rounded border border-[#E5E0D5] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="flex items-center gap-1 text-[11px] font-medium text-[#5E584D]">
                  <Facebook className="h-3.5 w-3.5 text-[#C8A24B]" />
                  <span>Facebook Page URL</span>
                </label>
                <input
                  type="url"
                  value={siteDraft.social.facebookUrl}
                  onChange={(e) =>
                    setSiteDraft({
                      ...siteDraft,
                      social: {...siteDraft.social, facebookUrl: e.target.value},
                    })
                  }
                  className="mt-1 w-full rounded border border-[#E5E0D5] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-[11px] font-medium text-[#5E584D]">
                  YouTube Videos (1 link per line)
                </label>
                <textarea
                  rows={3}
                  value={ytVideosText}
                  onChange={(e) => setYtVideosText(e.target.value)}
                  className="mt-1 w-full rounded border border-[#E5E0D5] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5E584D]">
                  Instagram Reels (1 link per line)
                </label>
                <textarea
                  rows={3}
                  value={igReelsText}
                  onChange={(e) => setIgReelsText(e.target.value)}
                  className="mt-1 w-full rounded border border-[#E5E0D5] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#5E584D]">
                  Facebook Videos (1 link per line)
                </label>
                <textarea
                  rows={3}
                  value={fbVideosText}
                  onChange={(e) => setFbVideosText(e.target.value)}
                  className="mt-1 w-full rounded border border-[#E5E0D5] bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSite}
            className="w-full rounded-md bg-[#0B0B0D] py-3 text-sm font-semibold text-[#FDE047] hover:bg-[#1E1E24] disabled:opacity-60 cursor-pointer"
          >
            {savingSite
              ? t('सेव्ह होत आहे...', 'Saving...')
              : t('सर्व वेबसाइट सेटिंग्ज व बॅनर्स सेव्ह करा', 'Save All Website Settings')}
          </button>
        </form>
      )}

      {/* TAB 7: ADMIN SECURITY, PASSWORD & AUTHORIZED EMAILS */}
      {tab === 'security' && (
        <div className="mt-6 space-y-6">
          {securityMsg && (
            <div
              className={`rounded-lg border p-3 text-xs font-medium ${
                securityMsg.ok
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              {securityMsg.text}
            </div>
          )}

          {/* Current Admin Session & Logout */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border-2 border-[#FACC15] bg-[#7F1D1D] p-5 text-white">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FDE047]">
                {isPrimaryAdmin ? t('मुख्य स्टोअर अ‍ॅडमिन', 'Primary Store Owner') : t('अधिकृत अ‍ॅडमिन', 'Authorized Admin')}
              </p>
              <p className="mt-1 text-base font-bold text-white">{user?.email}</p>
              <p className="mt-0.5 text-xs text-[#FEF9C3]">
                {t('फोटो, व्हिडिओ व स्टोअर बदलण्याची संपूर्ण परवानगी सक्रिय आहे.', 'Admin-only uploads & store management active.')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex items-center gap-2 rounded-md bg-[#FACC15] border border-[#0B0B0D] px-4 py-2 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>{t('अ‍ॅडमिन लॉगआउट', 'Logout Admin')}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Password Change & Reset */}
            <form
              onSubmit={(e) => void handleChangePassword(e)}
              className="rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-5 space-y-3"
            >
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#C8A24B]" />
                <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
                  {t('पासवर्ड बदला / रीसेट करा', 'Update or Reset Password')}
                </h3>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E584D]">
                  {t('नवीन पासवर्ड (किमान ६ अक्षरे)', 'New Password (min 6 chars)')}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E584D]">
                  {t('नवीन पासवर्ड पुन्हा टाका', 'Confirm New Password')}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="submit"
                  className="rounded-md bg-[#0B0B0D] px-4 py-2 text-xs font-semibold text-[#FDE047] cursor-pointer"
                >
                  {t('पासवर्ड अपडेट करा', 'Update Password')}
                </button>
                {user?.email && (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await sendAdminPasswordReset(user.email || '');
                      setSecurityMsg({ok: res.ok, text: res.message});
                    }}
                    className="rounded-md border border-[#E5E0D5] bg-white px-3.5 py-2 text-xs font-medium text-[#0B0B0D] cursor-pointer"
                  >
                    {t('रीसेट ईमेल पाठवा', 'Send Reset Link')}
                  </button>
                )}
              </div>
            </form>

            {/* Authorized Admin Emails Management */}
            <div className="rounded-xl border border-[#E5E0D5] bg-white p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#991B1B]" />
                <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
                  {t('अधिकृत अ‍ॅडमिन ईमेल (Configurable Admin Emails)', 'Authorized Admin Emails')}
                </h3>
              </div>

              <div className="rounded-md border border-[#FACC15] bg-[#FFFBEB] px-3 py-2 text-xs">
                <span className="font-semibold text-[#991B1B]">Primary Owner: </span>
                <span className="font-medium text-[#0B0B0D]">{BOOTSTRAPPED_ADMIN_EMAIL}</span>
              </div>

              {isPrimaryAdmin ? (
                <>
                  <form onSubmit={(e) => void handleAddAuthorizedEmail(e)} className="flex gap-2">
                    <input
                      type="email"
                      required
                      value={newAdminEmailInput}
                      onChange={(e) => setNewAdminEmailInput(e.target.value)}
                      placeholder="newadmin@gmail.com"
                      className="flex-1 rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-md bg-[#FACC15] border border-[#0B0B0D] px-3.5 py-2 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047] cursor-pointer"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>{t('जोडा', 'Add')}</span>
                    </button>
                  </form>

                  <div className="space-y-1.5">
                    {adminEmails.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between rounded border border-[#E5E0D5] bg-white px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-[#0B0B0D]">{entry.email}</span>
                        <button
                          type="button"
                          onClick={() => void removeAdminEmail(entry.id)}
                          className="text-red-700 hover:underline cursor-pointer"
                        >
                          {t('काढा', 'Remove')}
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-xs text-[#5E584D]">
                  {t(
                    'अतिरिक्त अ‍ॅडमिन ईमेल फक्त मुख्य मालक जोडू किंवा काढू शकतात.',
                    'Only the primary store owner can add or remove additional admin emails.',
                  )}
                </p>
              )}

              <p className="text-[11px] leading-relaxed text-[#5E584D] border-t border-[#E5E0D5] pt-2">
                {t(
                  'टीप: ईमेल व पासवर्डने लॉगिन वापरण्यासाठी Firebase Console → Authentication → Sign-in method मध्ये "Email/Password" चालू करा.',
                  'Tip: To sign in with Email & Password, enable the Email/Password provider in Firebase Console → Authentication → Sign-in method.',
                )}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
