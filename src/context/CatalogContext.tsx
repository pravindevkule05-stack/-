import React, {createContext, useContext, useEffect, useState} from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {getDownloadURL, ref as storageRef, uploadBytes} from 'firebase/storage';
import {
  GalleryCollection,
  PriceListItem,
  ProductItem,
  TrendyCategoryId,
} from '../data/catalog';
import {OperationType, auth, db, handleFirestoreError, storage} from '../firebase';
import {useAuth} from './AuthContext';

export interface ProductInput {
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
}

export interface PriceListInput {
  titleMr: string;
  titleEn: string;
  category: string;
  regularPrice: number;
  discountPrice: number;
  sizesText: string;
  measurementsText: string;
  notes: string;
}

export interface GalleryInput {
  titleMr: string;
  titleEn: string;
  description: string;
  galleryType: 'photo' | 'video' | 'collection';
  mediaRefs: string[];
  videoLinks: string[];
}

export interface MediaAssetRecord {
  id: string;
  kind: 'image' | 'video';
  title: string;
  dataUrl: string;
  mimeType: string;
}

const PRODUCTS_CACHE_KEY = 'tc_products_cache_v1';
const PRICELIST_CACHE_KEY = 'tc_pricelist_cache_v1';
const GALLERIES_CACHE_KEY = 'tc_galleries_cache_v1';

interface CatalogContextValue {
  products: ProductItem[];
  mediaList: MediaAssetRecord[];
  priceList: PriceListItem[];
  galleries: GalleryCollection[];
  hasPendingSync: boolean;
  resolveMediaUrl: (refOrUrl: string) => string;
  uploadMediaFile: (
    file: File,
    kind: 'image' | 'video',
    title?: string,
  ) => Promise<string>;
  deleteMediaAsset: (mediaId: string) => Promise<void>;
  addProduct: (input: ProductInput) => Promise<void>;
  updateProduct: (id: string, input: Partial<ProductInput>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addPriceItem: (input: PriceListInput) => Promise<void>;
  updatePriceItem: (id: string, input: Partial<PriceListInput>) => Promise<void>;
  deletePriceItem: (id: string) => Promise<void>;
  addGallery: (input: GalleryInput) => Promise<void>;
  updateGallery: (id: string, input: Partial<GalleryInput>) => Promise<void>;
  deleteGallery: (id: string) => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | undefined>(undefined);

function compressImageToDataUrl(file: File, maxDim = 900, maxBytes = 240000): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('फाइल वाचता आली नाही.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('फोटो लोड झाला नाही.'));
      img.onload = () => {
        let {width, height} = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > maxBytes && quality > 0.35) {
          quality -= 0.08;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        resolve(dataUrl);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('व्हिडिओ वाचता आला नाही.'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });
}

export const CatalogProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {isAdmin} = useAuth();
  const [products, setProducts] = useState<ProductItem[]>(() => {
    try {
      const raw = localStorage.getItem(PRODUCTS_CACHE_KEY);
      return raw ? (JSON.parse(raw) as ProductItem[]) : [];
    } catch {
      return [];
    }
  });
  const [mediaMap, setMediaMap] = useState<Record<string, MediaAssetRecord>>({});
  const [priceList, setPriceList] = useState<PriceListItem[]>(() => {
    try {
      const raw = localStorage.getItem(PRICELIST_CACHE_KEY);
      return raw ? (JSON.parse(raw) as PriceListItem[]) : [];
    } catch {
      return [];
    }
  });
  const [galleries, setGalleries] = useState<GalleryCollection[]>(() => {
    try {
      const raw = localStorage.getItem(GALLERIES_CACHE_KEY);
      return raw ? (JSON.parse(raw) as GalleryCollection[]) : [];
    } catch {
      return [];
    }
  });
  const [hasPendingSync, setHasPendingSync] = useState(false);

  // Subscribe to Admin-Uploaded Products (NO fake/sample products!)
  useEffect(() => {
    const q = query(collection(db, 'products'), where('published', '==', true), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setHasPendingSync(snap.metadata.hasPendingWrites);
        const list: ProductItem[] = snap.docs
          .map((d): ProductItem => {
            const data = d.data();
            const createdTs = data.createdAt as {toMillis?: () => number} | undefined;
            return {
              id: d.id,
              nameMr: String(data.nameMr || ''),
              nameEn: String(data.nameEn || ''),
              category: data.category as TrendyCategoryId,
              descriptionMr: String(data.descriptionMr || ''),
              descriptionEn: String(data.descriptionEn || ''),
              price: Number(data.price || 0),
              discountPrice: Number(data.discountPrice || data.price || 0),
              sizes: Array.isArray(data.sizes) ? data.sizes.map(String) : ['M'],
              colours: Array.isArray(data.colours) ? data.colours.map(String) : ['Black'],
              fabric: String(data.fabric || ''),
              measurementType: data.measurementType === 'parkar' ? 'parkar' : 'blouse',
              measurementDetails: String(data.measurementDetails || ''),
              stock: Number(data.stock ?? 0),
              primaryPhoto: String(data.primaryPhoto || ''),
              photoRefs: Array.isArray(data.photoRefs) ? data.photoRefs.map(String) : [],
              videoRef: String(data.videoRef || ''),
              youtubeUrl: String(data.youtubeUrl || ''),
              featured: Boolean(data.featured),
              published: Boolean(data.published),
              ownerUid: String(data.ownerUid || ''),
              createdAtMs: typeof createdTs?.toMillis === 'function' ? createdTs.toMillis() : Date.now(),
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setProducts(list);
        try {
          localStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify(list));
        } catch {
          // ignore
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'products');
      },
    );
    return unsub;
  }, []);

  // Subscribe to Uploaded Media Assets
  useEffect(() => {
    const q = query(collection(db, 'media'), limit(120));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const next: Record<string, MediaAssetRecord> = {};
        snap.docs.forEach((d) => {
          const data = d.data();
          next[d.id] = {
            id: d.id,
            kind: data.kind === 'video' ? 'video' : 'image',
            title: String(data.title || ''),
            dataUrl: String(data.dataUrl || ''),
            mimeType: String(data.mimeType || 'image/jpeg'),
          };
        });
        setMediaMap(next);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'media');
      },
    );
    return unsub;
  }, []);

  // Subscribe to Separate Editable Price List
  useEffect(() => {
    const q = query(collection(db, 'priceList'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: PriceListItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            titleMr: String(data.titleMr || ''),
            titleEn: String(data.titleEn || ''),
            category: String(data.category || ''),
            regularPrice: Number(data.regularPrice || 0),
            discountPrice: Number(data.discountPrice || 0),
            sizesText: String(data.sizesText || ''),
            measurementsText: String(data.measurementsText || ''),
            notes: String(data.notes || ''),
          };
        });
        setPriceList(list);
        try {
          localStorage.setItem(PRICELIST_CACHE_KEY, JSON.stringify(list));
        } catch {
          // ignore
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'priceList');
      },
    );
    return unsub;
  }, []);

  // Subscribe to Separate Photo/Video Galleries
  useEffect(() => {
    const q = query(collection(db, 'galleries'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: GalleryCollection[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            titleMr: String(data.titleMr || ''),
            titleEn: String(data.titleEn || ''),
            description: String(data.description || ''),
            galleryType:
              data.galleryType === 'video'
                ? 'video'
                : data.galleryType === 'collection'
                ? 'collection'
                : 'photo',
            mediaRefs: Array.isArray(data.mediaRefs) ? data.mediaRefs.map(String) : [],
            videoLinks: Array.isArray(data.videoLinks) ? data.videoLinks.map(String) : [],
          };
        });
        setGalleries(list);
        try {
          localStorage.setItem(GALLERIES_CACHE_KEY, JSON.stringify(list));
        } catch {
          // ignore
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'galleries');
      },
    );
    return unsub;
  }, []);

  const resolveMediaUrl = (refOrUrl: string): string => {
    if (!refOrUrl) return '';
    if (refOrUrl.startsWith('media:')) {
      const id = refOrUrl.slice(6);
      return mediaMap[id]?.dataUrl || '';
    }
    return mediaMap[refOrUrl]?.dataUrl || refOrUrl;
  };

  const uploadMediaFile = async (
    file: File,
    kind: 'image' | 'video',
    title = '',
  ): Promise<string> => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid) {
      throw new Error('फक्त अधिकृत अ‍ॅडमिनच फोटो व व्हिडिओ अपलोड करू शकतात.');
    }

    const mediaId = `med-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    if (kind === 'image') {
      const compressed = await compressImageToDataUrl(file);
      await setDoc(doc(db, 'media', mediaId), {
        kind: 'image',
        title: (title || file.name).slice(0, 140),
        dataUrl: compressed.slice(0, 740000),
        mimeType: 'image/jpeg',
        ownerUid: uid,
        createdAt: serverTimestamp(),
      });
      return `media:${mediaId}`;
    }

    // Video upload: try Firebase Storage first; fall back to compact Firestore asset if <= 520KB binary
    try {
      const sRef = storageRef(storage, `trendy-videos/${mediaId}-${file.name}`);
      await uploadBytes(sRef, file);
      const downloadUrl = await getDownloadURL(sRef);
      await setDoc(doc(db, 'media', mediaId), {
        kind: 'video',
        title: (title || file.name).slice(0, 140),
        dataUrl: downloadUrl.slice(0, 740000),
        mimeType: (file.type || 'video/mp4').slice(0, 80),
        ownerUid: uid,
        createdAt: serverTimestamp(),
      });
      return `media:${mediaId}`;
    } catch {
      if (file.size <= 520 * 1024) {
        const videoDataUrl = await readFileAsDataUrl(file);
        if (videoDataUrl.length <= 740000) {
          await setDoc(doc(db, 'media', mediaId), {
            kind: 'video',
            title: (title || file.name).slice(0, 140),
            dataUrl: videoDataUrl,
            mimeType: (file.type || 'video/mp4').slice(0, 80),
            ownerUid: uid,
            createdAt: serverTimestamp(),
          });
          return `media:${mediaId}`;
        }
      }
      throw new Error(
        'मोठ्या व्हिडिओसाठी YouTube लिंक वापरा किंवा ५००KB पेक्षा लहान मोबाईल क्लिप निवडा.',
      );
    }
  };

  const deleteMediaAsset = async (mediaId: string) => {
    if (!isAdmin || !auth.currentUser?.uid) return;
    const cleanId = mediaId.startsWith('media:') ? mediaId.slice(6) : mediaId;
    try {
      await deleteDoc(doc(db, 'media', cleanId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `media/${cleanId}`);
    }
  };

  const addProduct = async (input: ProductInput) => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid) throw new Error('Admin access required.');
    const docId = `prod-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const price = Math.max(1, Math.round(input.price));
    const discountPrice = Math.min(price, Math.max(1, Math.round(input.discountPrice || price)));

    try {
      await setDoc(doc(db, 'products', docId), {
        nameMr: input.nameMr.trim().slice(0, 140),
        nameEn: input.nameEn.trim().slice(0, 140),
        category: input.category,
        descriptionMr: input.descriptionMr.trim().slice(0, 1000),
        descriptionEn: input.descriptionEn.trim().slice(0, 1000),
        price,
        discountPrice,
        sizes: (input.sizes.length ? input.sizes : ['M']).slice(0, 10),
        colours: (input.colours.length ? input.colours : ['Black & Gold']).slice(0, 12),
        fabric: (input.fabric.trim() || 'Premium Silk').slice(0, 140),
        measurementType: input.measurementType,
        measurementDetails: input.measurementDetails.trim().slice(0, 500),
        stock: Math.max(0, Math.round(input.stock)),
        primaryPhoto: input.primaryPhoto.slice(0, 260000),
        photoRefs: input.photoRefs.slice(0, 8),
        videoRef: input.videoRef.slice(0, 500),
        youtubeUrl: input.youtubeUrl.trim().slice(0, 500),
        featured: Boolean(input.featured),
        published: true,
        ownerUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `products/${docId}`);
    }
  };

  const updateProduct = async (id: string, input: Partial<ProductInput>) => {
    if (!isAdmin || !auth.currentUser?.uid) throw new Error('Admin access required.');
    const existing = products.find((p) => p.id === id);
    if (!existing) return;
    const price = Math.max(1, Math.round(input.price ?? existing.price));
    const discountPrice = Math.min(
      price,
      Math.max(1, Math.round(input.discountPrice ?? existing.discountPrice)),
    );
    try {
      await updateDoc(doc(db, 'products', id), {
        nameMr: (input.nameMr ?? existing.nameMr).trim().slice(0, 140),
        nameEn: (input.nameEn ?? existing.nameEn).trim().slice(0, 140),
        category: input.category ?? existing.category,
        descriptionMr: (input.descriptionMr ?? existing.descriptionMr).trim().slice(0, 1000),
        descriptionEn: (input.descriptionEn ?? existing.descriptionEn).trim().slice(0, 1000),
        price,
        discountPrice,
        sizes: (input.sizes ?? existing.sizes).slice(0, 10),
        colours: (input.colours ?? existing.colours).slice(0, 12),
        fabric: (input.fabric ?? existing.fabric).trim().slice(0, 140) || 'Silk',
        measurementType: input.measurementType ?? existing.measurementType,
        measurementDetails: (input.measurementDetails ?? existing.measurementDetails)
          .trim()
          .slice(0, 500),
        stock: Math.max(0, Math.round(input.stock ?? existing.stock)),
        primaryPhoto: (input.primaryPhoto ?? existing.primaryPhoto).slice(0, 260000),
        photoRefs: (input.photoRefs ?? existing.photoRefs).slice(0, 8),
        videoRef: (input.videoRef ?? existing.videoRef).slice(0, 500),
        youtubeUrl: (input.youtubeUrl ?? existing.youtubeUrl).trim().slice(0, 500),
        featured: input.featured ?? existing.featured,
        published: true,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${id}`);
    }
  };

  const deleteProduct = async (id: string) => {
    if (!isAdmin || !auth.currentUser?.uid) throw new Error('Admin access required.');
    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
    }
  };

  const addPriceItem = async (input: PriceListInput) => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid) throw new Error('Admin access required.');
    const docId = `prc-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    const regularPrice = Math.max(1, Math.round(input.regularPrice));
    const discountPrice = Math.min(regularPrice, Math.max(1, Math.round(input.discountPrice || regularPrice)));
    try {
      await setDoc(doc(db, 'priceList', docId), {
        titleMr: input.titleMr.trim().slice(0, 140),
        titleEn: input.titleEn.trim().slice(0, 140),
        category: input.category.trim().slice(0, 60) || 'साधे ब्लाऊज',
        regularPrice,
        discountPrice,
        sizesText: (input.sizesText.trim() || 'XS - XXL').slice(0, 120),
        measurementsText: input.measurementsText.trim().slice(0, 300),
        notes: input.notes.trim().slice(0, 300),
        ownerUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `priceList/${docId}`);
    }
  };

  const updatePriceItem = async (id: string, input: Partial<PriceListInput>) => {
    if (!isAdmin || !auth.currentUser?.uid) throw new Error('Admin access required.');
    const existing = priceList.find((p) => p.id === id);
    if (!existing) return;
    const regularPrice = Math.max(1, Math.round(input.regularPrice ?? existing.regularPrice));
    const discountPrice = Math.min(
      regularPrice,
      Math.max(1, Math.round(input.discountPrice ?? existing.discountPrice)),
    );
    try {
      await updateDoc(doc(db, 'priceList', id), {
        titleMr: (input.titleMr ?? existing.titleMr).trim().slice(0, 140),
        titleEn: (input.titleEn ?? existing.titleEn).trim().slice(0, 140),
        category: (input.category ?? existing.category).trim().slice(0, 60),
        regularPrice,
        discountPrice,
        sizesText: (input.sizesText ?? existing.sizesText).trim().slice(0, 120),
        measurementsText: (input.measurementsText ?? existing.measurementsText).trim().slice(0, 300),
        notes: (input.notes ?? existing.notes).trim().slice(0, 300),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `priceList/${id}`);
    }
  };

  const deletePriceItem = async (id: string) => {
    if (!isAdmin || !auth.currentUser?.uid) throw new Error('Admin access required.');
    try {
      await deleteDoc(doc(db, 'priceList', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `priceList/${id}`);
    }
  };

  const addGallery = async (input: GalleryInput) => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid) throw new Error('Admin access required.');
    const docId = `gal-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    try {
      await setDoc(doc(db, 'galleries', docId), {
        titleMr: input.titleMr.trim().slice(0, 140),
        titleEn: input.titleEn.trim().slice(0, 140),
        description: input.description.trim().slice(0, 500),
        galleryType: input.galleryType,
        mediaRefs: input.mediaRefs.slice(0, 12),
        videoLinks: input.videoLinks.slice(0, 10),
        ownerUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `galleries/${docId}`);
    }
  };

  const updateGallery = async (id: string, input: Partial<GalleryInput>) => {
    if (!isAdmin || !auth.currentUser?.uid) throw new Error('Admin access required.');
    const existing = galleries.find((g) => g.id === id);
    if (!existing) return;
    try {
      await updateDoc(doc(db, 'galleries', id), {
        titleMr: (input.titleMr ?? existing.titleMr).trim().slice(0, 140),
        titleEn: (input.titleEn ?? existing.titleEn).trim().slice(0, 140),
        description: (input.description ?? existing.description).trim().slice(0, 500),
        galleryType: input.galleryType ?? existing.galleryType,
        mediaRefs: (input.mediaRefs ?? existing.mediaRefs).slice(0, 12),
        videoLinks: (input.videoLinks ?? existing.videoLinks).slice(0, 10),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `galleries/${id}`);
    }
  };

  const deleteGallery = async (id: string) => {
    if (!isAdmin || !auth.currentUser?.uid) throw new Error('Admin access required.');
    try {
      await deleteDoc(doc(db, 'galleries', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `galleries/${id}`);
    }
  };

  return (
    <CatalogContext.Provider
      value={{
        products,
        mediaList: Object.values(mediaMap),
        priceList,
        galleries,
        hasPendingSync,
        resolveMediaUrl,
        uploadMediaFile,
        deleteMediaAsset,
        addProduct,
        updateProduct,
        deleteProduct,
        addPriceItem,
        updatePriceItem,
        deletePriceItem,
        addGallery,
        updateGallery,
        deleteGallery,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
};

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used within CatalogProvider');
  }
  return ctx;
}
