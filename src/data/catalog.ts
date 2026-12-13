export type TrendyCategoryId = string;

export interface CategoryMeta {
  id: TrendyCategoryId;
  collectionGroup: 'blouse' | 'parkar';
  labelMr: string;
  labelEn: string;
  measurementType: 'blouse' | 'parkar';
  subtitleMr: string;
  subtitleEn: string;
}

export const DEFAULT_CATEGORIES: CategoryMeta[] = [
  // BLOUSE COLLECTION
  {
    id: 'sadhe-blouse',
    collectionGroup: 'blouse',
    labelMr: 'साधे ब्लाऊज',
    labelEn: 'Plain Blouse',
    measurementType: 'blouse',
    subtitleMr: 'रोजच्या वापरासाठी व कॉटन साड्यांसाठी आरामदायी फिटिंग',
    subtitleEn: 'Classic tailored everyday & saree blouses',
  },
  {
    id: 'katori-blouse',
    collectionGroup: 'blouse',
    labelMr: 'कटोरी ब्लाऊज',
    labelEn: 'Katori Blouse',
    measurementType: 'blouse',
    subtitleMr: 'परफेक्ट कटोरी शेप व पारंपरिक मराठी फिटिंग',
    subtitleEn: 'Traditional contoured katori cut with clean finish',
  },
  {
    id: 'princess-cut',
    collectionGroup: 'blouse',
    labelMr: 'प्रिन्सेस कट ब्लाऊज',
    labelEn: 'Princess Cut Blouse',
    measurementType: 'blouse',
    subtitleMr: 'सिल्क व पार्टीवेअर साड्यांसाठी आधुनिक पॅडेड/नॉन-पॅडेड लूक',
    subtitleEn: 'Sculpted princess seam styling for silk & festive drapes',
  },
  {
    id: 'designer-blouse',
    collectionGroup: 'blouse',
    labelMr: 'डिझायनर ब्लाऊज',
    labelEn: 'Designer Blouse',
    measurementType: 'blouse',
    subtitleMr: 'जरी वर्क, पॅच, मिरर व बुटीक स्पेशल डिझाइन्स',
    subtitleEn: 'Handcrafted embroidery, zari work & statement backs',
  },
  {
    id: 'cotton-blouse',
    collectionGroup: 'blouse',
    labelMr: 'कॉटन ब्लाऊज',
    labelEn: 'Cotton Blouse',
    measurementType: 'blouse',
    subtitleMr: 'शुद्ध कॉटन, इकत, खण व आरामदायी उन्हाळी कलेक्शन',
    subtitleEn: 'Breathable pure cotton, khan & handloom blouses',
  },
  {
    id: 'readymade-blouse',
    collectionGroup: 'blouse',
    labelMr: 'रेडीमेड ब्लाऊज',
    labelEn: 'Readymade Blouse',
    measurementType: 'blouse',
    subtitleMr: 'XS ते XXL साईझमध्ये तयार व तत्काळ उपलब्ध ब्लाऊज',
    subtitleEn: 'Ready-to-wear boutique blouses across XS to XXL',
  },
  {
    id: 'custom-blouse',
    collectionGroup: 'blouse',
    labelMr: 'कस्टम ब्लाऊज',
    labelEn: 'Custom Blouse',
    measurementType: 'blouse',
    subtitleMr: 'तुमच्या स्वतःच्या मापांनुसार व पसंतीच्या गळ्यानुसार शिलाई',
    subtitleEn: 'Made-to-measure bespoke blouses stitched to your specs',
  },
  // PARKAR COLLECTION
  {
    id: 'various-parkar',
    collectionGroup: 'parkar',
    labelMr: 'विविध प्रकारचे परकर',
    labelEn: 'Assorted Parkar',
    measurementType: 'parkar',
    subtitleMr: 'सॅटिन, पॉपलिन, शिमर व फ्लेअर्ड साडी परकर प्रकार',
    subtitleEn: 'Satin, poplin, shimmer & flared saree petticoats',
  },
  {
    id: 'designer-parkar',
    collectionGroup: 'parkar',
    labelMr: 'डिझायनर परकर',
    labelEn: 'Designer Parkar',
    measurementType: 'parkar',
    subtitleMr: 'लेस, फ्रिल, एम्ब्रॉयडरी व मॅचिंग बुटीक डिझायनर परकर',
    subtitleEn: 'Lace-hemmed, frilled & designer boutique petticoats',
  },
  {
    id: 'cotton-parkar',
    collectionGroup: 'parkar',
    labelMr: 'कॉटन परकर',
    labelEn: 'Cotton Parkar',
    measurementType: 'parkar',
    subtitleMr: '१००% मऊ कॉटन कापड, मजबूत नाडी व टिकाऊ डबल शिलाई',
    subtitleEn: 'Soft 100% pure cotton parkar with reinforced stitching',
  },
  {
    id: 'readymade-parkar',
    collectionGroup: 'parkar',
    labelMr: 'रेडीमेड परकर',
    labelEn: 'Readymade Parkar',
    measurementType: 'parkar',
    subtitleMr: 'XS ते XXL व सर्व साड्यांच्या रंगात तत्काळ उपलब्ध परकर',
    subtitleEn: 'Ready-to-ship saree parkars in all popular shades',
  },
];

// Preserved legacy category fallbacks so older uploaded products still resolve cleanly
export const LEGACY_CATEGORIES: CategoryMeta[] = [
  {
    id: 'sadhe-blouse-piece',
    collectionGroup: 'blouse',
    labelMr: 'साधे ब्लाऊज पीस',
    labelEn: 'Plain Blouse Piece',
    measurementType: 'blouse',
    subtitleMr: 'रूबिया, २×२ कॉटन व दररोजच्या वापरासाठी ब्लाऊज पीस',
    subtitleEn: 'Plain unstitched cotton & rubia blouse pieces',
  },
  {
    id: 'bhari-blouse-piece',
    collectionGroup: 'blouse',
    labelMr: 'भारी ब्लाऊज पीस',
    labelEn: 'Heavy Blouse Piece',
    measurementType: 'blouse',
    subtitleMr: 'ब्रोकेड, जरी, वेलवेट व वर्कचे भारी ब्लाऊज पीस',
    subtitleEn: 'Heavy festive brocade, zari & silk blouse pieces',
  },
  {
    id: 'parkar',
    collectionGroup: 'parkar',
    labelMr: 'परकर',
    labelEn: 'Parkar (Petticoat)',
    measurementType: 'parkar',
    subtitleMr: 'कॉटन, सॅटिन व फ्लेअर्ड परकर',
    subtitleEn: 'Tailored cotton & satin saree petticoats',
  },
  {
    id: 'new-collection',
    collectionGroup: 'blouse',
    labelMr: 'नवीन कलेक्शन',
    labelEn: 'New Collection',
    measurementType: 'blouse',
    subtitleMr: 'बुटीकमधील सर्वात ताजे डिझाइन्स',
    subtitleEn: 'Latest studio arrivals',
  },
  {
    id: 'special-collection',
    collectionGroup: 'blouse',
    labelMr: 'स्पेशल कलेक्शन',
    labelEn: 'Special Collection',
    measurementType: 'blouse',
    subtitleMr: 'लग्नसराई व खास सणांसाठी शाही कलेक्शन',
    subtitleEn: 'Limited festive & bridal luxury showcase',
  },
];

export const PRODUCT_CATEGORIES: CategoryMeta[] = DEFAULT_CATEGORIES;

export const STANDARD_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Custom Size'] as const;

export interface BlouseMeasurements {
  chest: string;
  waist: string;
  shoulder: string;
  blouseLength: string;
  sleeveLength: string;
  neckDesign: string;
  frontNeck: string;
  backNeck: string;
}

export interface ParkarMeasurements {
  waist: string;
  length: string;
  gher: string;
  fabricType: string;
  customNote: string;
}

export type SizeGuideRow = {
  size: 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';
  blouse: BlouseMeasurements;
  parkar: ParkarMeasurements;
};

export const DEFAULT_SIZE_GUIDES: Record<
  'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL',
  Omit<SizeGuideRow, 'size'>
> = {
  XS: {
    blouse: {
      chest: '30"',
      waist: '25"',
      shoulder: '13.5"',
      blouseLength: '13.5"',
      sleeveLength: '5"',
      neckDesign: 'गोल / Round',
      frontNeck: '6"',
      backNeck: '8.5"',
    },
    parkar: {
      waist: '28"–32"',
      length: '36"',
      gher: '72"',
      fabricType: 'Pure Cotton / Satin',
      customNote: 'नियमित ड्रॉस्ट्रिंग',
    },
  },
  S: {
    blouse: {
      chest: '32"',
      waist: '27"',
      shoulder: '14"',
      blouseLength: '14"',
      sleeveLength: '5.5"',
      neckDesign: 'गोल / पान गळा',
      frontNeck: '6.5"',
      backNeck: '9"',
    },
    parkar: {
      waist: '30"–34"',
      length: '37"',
      gher: '74"',
      fabricType: 'Pure Cotton / Satin',
      customNote: 'नियमित ड्रॉस्ट्रिंग',
    },
  },
  M: {
    blouse: {
      chest: '34"',
      waist: '29"',
      shoulder: '14.5"',
      blouseLength: '14"',
      sleeveLength: '6"',
      neckDesign: 'गोल / बोट नेक',
      frontNeck: '6.5"',
      backNeck: '9.5"',
    },
    parkar: {
      waist: '32"–36"',
      length: '38"',
      gher: '76"',
      fabricType: 'Pure Cotton / Satin',
      customNote: 'डबल सिलाई मजबूत',
    },
  },
  L: {
    blouse: {
      chest: '36"',
      waist: '31"',
      shoulder: '15"',
      blouseLength: '14.5"',
      sleeveLength: '6.5"',
      neckDesign: 'स्वीटहार्ट / गोल',
      frontNeck: '7"',
      backNeck: '9.5"',
    },
    parkar: {
      waist: '34"–38"',
      length: '38.5"',
      gher: '78"',
      fabricType: 'Pure Cotton / Satin',
      customNote: 'आरामदायी फ्लेअर',
    },
  },
  XL: {
    blouse: {
      chest: '38"',
      waist: '33"',
      shoulder: '15.5"',
      blouseLength: '15"',
      sleeveLength: '7"',
      neckDesign: 'यू नेक / बोट नेक',
      frontNeck: '7"',
      backNeck: '10"',
    },
    parkar: {
      waist: '36"–42"',
      length: '39"',
      gher: '80"',
      fabricType: 'Pure Cotton / Satin',
      customNote: 'जादा घेर उपलब्ध',
    },
  },
  XXL: {
    blouse: {
      chest: '40"–42"',
      waist: '35"–37"',
      shoulder: '16"',
      blouseLength: '15.5"',
      sleeveLength: '7.5"',
      neckDesign: 'गोल / कॉलर',
      frontNeck: '7.5"',
      backNeck: '10"',
    },
    parkar: {
      waist: '40"–46"',
      length: '40"',
      gher: '84"',
      fabricType: 'Pure Cotton / Satin',
      customNote: 'कस्टम प्लस-साइज फिटिंग',
    },
  },
};

export interface ProductItem {
  id: string;
  nameMr: string;
  nameEn: string;
  category: TrendyCategoryId;
  descriptionMr: string;
  descriptionEn: string;
  price: number;
  discountPrice: number;
  sizes: string[];
  colours: string[];
  fabric: string;
  measurementType: 'blouse' | 'parkar';
  measurementDetails: string;
  stock: number;
  primaryPhoto: string;
  photoRefs: string[];
  videoRef: string;
  youtubeUrl: string;
  featured: boolean;
  published: boolean;
  ownerUid: string;
  createdAtMs: number;
}

export interface PriceListItem {
  id: string;
  titleMr: string;
  titleEn: string;
  category: string;
  regularPrice: number;
  discountPrice: number;
  sizesText: string;
  measurementsText: string;
  notes: string;
}

export interface GalleryCollection {
  id: string;
  titleMr: string;
  titleEn: string;
  description: string;
  galleryType: 'photo' | 'video' | 'collection';
  mediaRefs: string[];
  videoLinks: string[];
}

export interface SiteBanner {
  id: string;
  titleMr: string;
  titleEn: string;
  subtitleMr: string;
  subtitleEn: string;
  imageUrl: string;
  ctaLabelMr: string;
  ctaLabelEn: string;
  targetCategory: TrendyCategoryId | 'all';
}

export interface SocialLinksConfig {
  youtubeChannelUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeVideos: string[];
  instagramReels: string[];
  facebookVideos: string[];
}

export interface SiteSettings {
  brandName: string;
  taglineMr: string;
  taglineEn: string;
  heroTitleMr: string;
  heroTitleEn: string;
  heroDescMr: string;
  heroDescEn: string;
  banners: SiteBanner[];
  categories: CategoryMeta[];
  contactPhone: string;
  whatsappNumber: string;
  email: string;
  addressMr: string;
  addressEn: string;
  hoursMr: string;
  hoursEn: string;
  upiId: string;
  social: SocialLinksConfig;
  sizeGuides: Record<'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL', Omit<SizeGuideRow, 'size'>>;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'TRENDY COLLECTION',
  taglineMr: 'लक्झरी बुटीक · ब्लाऊज व परकर विशेष कलेक्शन',
  taglineEn: 'Luxury Boutique · Bespoke Blouses & Designer Parkar Collection',
  heroTitleMr: 'शाही फिटिंग व डिझायनर कलेक्शनची नवी ओळख',
  heroTitleEn: 'Bespoke Blouses & Timeless Boutique Craft',
  heroDescMr:
    'साधे, कटोरी, प्रिन्सेस कट, डिझायनर, कॉटन, रेडीमेड व कस्टम ब्लाऊज तसेच सर्व प्रकारचे परकर — अचूक मापांसह व थेट WhatsApp ऑर्डर सुविधेसह.',
  heroDescEn:
    'Precision tailoring across Plain, Katori, Princess Cut, Designer, Cotton, Readymade & Custom Blouses plus Designer & Cotton Parkar collections.',
  banners: [
    {
      id: 'hero-main',
      titleMr: 'TRENDY COLLECTION — शाही बुटीक',
      titleEn: 'TRENDY COLLECTION — Couture Drop',
      subtitleMr: 'ब्लाऊज व परकर कलेक्शन · अचूक माप, ओरिजिनल फोटोज व थेट ऑर्डर',
      subtitleEn: 'Crafted to your exact chest, waist, sleeve & neck measurements',
      imageUrl: '/src/assets/images/hero_trendy_luxury_1797118740708.jpg',
      ctaLabelMr: 'कलेक्शन पहा',
      ctaLabelEn: 'Explore Collection',
      targetCategory: 'all',
    },
  ],
  categories: DEFAULT_CATEGORIES,
  contactPhone: '9325577008',
  whatsappNumber: '9325577008',
  email: 'pravindevkule05@gmail.com',
  addressMr: 'TRENDY COLLECTION बुटीक, मुख्य बाजार रोड',
  addressEn: 'TRENDY COLLECTION Boutique, Main Market Road',
  hoursMr: 'दररोज सकाळी १०:०० ते रात्री ८:३०',
  hoursEn: 'Daily 10:00 AM to 8:30 PM',
  upiId: '9325577008@upi',
  social: {
    youtubeChannelUrl: 'https://www.youtube.com',
    instagramUrl: 'https://www.instagram.com',
    facebookUrl: 'https://www.facebook.com',
    youtubeVideos: [],
    instagramReels: [],
    facebookVideos: [],
  },
  sizeGuides: DEFAULT_SIZE_GUIDES,
};

export function getCategoryMeta(
  id: TrendyCategoryId,
  categoriesList: CategoryMeta[] = DEFAULT_CATEGORIES,
): CategoryMeta {
  return (
    categoriesList.find((c) => c.id === id) ||
    DEFAULT_CATEGORIES.find((c) => c.id === id) ||
    LEGACY_CATEGORIES.find((c) => c.id === id) || {
      id,
      collectionGroup: 'blouse',
      labelMr: id,
      labelEn: id,
      measurementType: 'blouse',
      subtitleMr: '',
      subtitleEn: '',
    }
  );
}
