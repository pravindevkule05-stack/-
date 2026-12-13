import React, {createContext, useContext, useEffect, useState} from 'react';
import {doc, onSnapshot, serverTimestamp, setDoc} from 'firebase/firestore';
import {
  CategoryMeta,
  DEFAULT_CATEGORIES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SIZE_GUIDES,
  SiteSettings,
} from '../data/catalog';
import {OperationType, auth, db, handleFirestoreError} from '../firebase';
import {useAuth} from './AuthContext';

const SITE_CACHE_KEY = 'trendy_collection_site_cache_v1';

interface SiteConfigContextValue {
  settings: SiteSettings;
  syncing: boolean;
  saveSettings: (next: Partial<SiteSettings>) => Promise<void>;
}

const SiteConfigContext = createContext<SiteConfigContextValue | undefined>(undefined);

function sanitizeCategories(raw: unknown): CategoryMeta[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_CATEGORIES;
  }
  const cleaned: CategoryMeta[] = [];
  const seen = new Set<string>();
  for (const item of raw.slice(0, 30)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const rawId = typeof obj.id === 'string' ? obj.id.trim() : '';
    const safeId = rawId
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60);
    if (safeId.length < 2 || seen.has(safeId)) continue;
    seen.add(safeId);
    const group: 'blouse' | 'parkar' =
      obj.collectionGroup === 'parkar' ? 'parkar' : 'blouse';
    const meas: 'blouse' | 'parkar' =
      obj.measurementType === 'parkar' || group === 'parkar' ? 'parkar' : 'blouse';
    cleaned.push({
      id: safeId,
      collectionGroup: group,
      labelMr:
        typeof obj.labelMr === 'string' && obj.labelMr.trim()
          ? obj.labelMr.trim().slice(0, 80)
          : safeId,
      labelEn:
        typeof obj.labelEn === 'string' && obj.labelEn.trim()
          ? obj.labelEn.trim().slice(0, 80)
          : safeId,
      measurementType: meas,
      subtitleMr:
        typeof obj.subtitleMr === 'string' ? obj.subtitleMr.trim().slice(0, 200) : '',
      subtitleEn:
        typeof obj.subtitleEn === 'string' ? obj.subtitleEn.trim().slice(0, 200) : '',
    });
  }
  return cleaned.length > 0 ? cleaned : DEFAULT_CATEGORIES;
}

function mergeSettings(raw: Record<string, unknown> | undefined): SiteSettings {
  if (!raw) return DEFAULT_SITE_SETTINGS;
  return {
    brandName: typeof raw.brandName === 'string' ? raw.brandName : DEFAULT_SITE_SETTINGS.brandName,
    taglineMr: typeof raw.taglineMr === 'string' ? raw.taglineMr : DEFAULT_SITE_SETTINGS.taglineMr,
    taglineEn: typeof raw.taglineEn === 'string' ? raw.taglineEn : DEFAULT_SITE_SETTINGS.taglineEn,
    heroTitleMr: typeof raw.heroTitleMr === 'string' ? raw.heroTitleMr : DEFAULT_SITE_SETTINGS.heroTitleMr,
    heroTitleEn: typeof raw.heroTitleEn === 'string' ? raw.heroTitleEn : DEFAULT_SITE_SETTINGS.heroTitleEn,
    heroDescMr: typeof raw.heroDescMr === 'string' ? raw.heroDescMr : DEFAULT_SITE_SETTINGS.heroDescMr,
    heroDescEn: typeof raw.heroDescEn === 'string' ? raw.heroDescEn : DEFAULT_SITE_SETTINGS.heroDescEn,
    banners:
      Array.isArray(raw.banners) && raw.banners.length > 0
        ? (raw.banners as SiteSettings['banners'])
        : DEFAULT_SITE_SETTINGS.banners,
    categories: sanitizeCategories(raw.categories),
    contactPhone:
      typeof raw.contactPhone === 'string' ? raw.contactPhone : DEFAULT_SITE_SETTINGS.contactPhone,
    whatsappNumber:
      typeof raw.whatsappNumber === 'string'
        ? raw.whatsappNumber
        : DEFAULT_SITE_SETTINGS.whatsappNumber,
    email: typeof raw.email === 'string' ? raw.email : DEFAULT_SITE_SETTINGS.email,
    addressMr: typeof raw.addressMr === 'string' ? raw.addressMr : DEFAULT_SITE_SETTINGS.addressMr,
    addressEn: typeof raw.addressEn === 'string' ? raw.addressEn : DEFAULT_SITE_SETTINGS.addressEn,
    hoursMr: typeof raw.hoursMr === 'string' ? raw.hoursMr : DEFAULT_SITE_SETTINGS.hoursMr,
    hoursEn: typeof raw.hoursEn === 'string' ? raw.hoursEn : DEFAULT_SITE_SETTINGS.hoursEn,
    upiId: typeof raw.upiId === 'string' ? raw.upiId : DEFAULT_SITE_SETTINGS.upiId,
    social:
      raw.social && typeof raw.social === 'object'
        ? {
            ...DEFAULT_SITE_SETTINGS.social,
            ...(raw.social as Partial<SiteSettings['social']>),
          }
        : DEFAULT_SITE_SETTINGS.social,
    sizeGuides:
      raw.sizeGuides && typeof raw.sizeGuides === 'object'
        ? {
            ...DEFAULT_SIZE_GUIDES,
            ...(raw.sizeGuides as SiteSettings['sizeGuides']),
          }
        : DEFAULT_SIZE_GUIDES,
  };
}

export const SiteConfigProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {isAdmin} = useAuth();
  const [syncing, setSyncing] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>(() => {
    try {
      const cached = localStorage.getItem(SITE_CACHE_KEY);
      return cached ? mergeSettings(JSON.parse(cached) as Record<string, unknown>) : DEFAULT_SITE_SETTINGS;
    } catch {
      return DEFAULT_SITE_SETTINGS;
    }
  });

  useEffect(() => {
    const ref = doc(db, 'storeConfig', 'site');
    const unsub = onSnapshot(
      ref,
      (snap) => {
        setSyncing(snap.metadata.hasPendingWrites);
        if (snap.exists()) {
          const merged = mergeSettings(snap.data() as Record<string, unknown>);
          setSettings(merged);
          try {
            localStorage.setItem(SITE_CACHE_KEY, JSON.stringify(merged));
          } catch {
            // ignore
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'storeConfig/site');
      },
    );
    return unsub;
  }, []);

  const saveSettings = async (next: Partial<SiteSettings>) => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid) {
      throw new Error('फक्त अ‍ॅडमिनच वेबसाइट सेटिंग्ज बदलू शकतात.');
    }

    const merged: SiteSettings = {
      ...settings,
      ...next,
      brandName: (next.brandName ?? settings.brandName).trim().slice(0, 80) || 'TRENDY COLLECTION',
      taglineMr: (next.taglineMr ?? settings.taglineMr).trim().slice(0, 200),
      taglineEn: (next.taglineEn ?? settings.taglineEn).trim().slice(0, 200),
      heroTitleMr: (next.heroTitleMr ?? settings.heroTitleMr).trim().slice(0, 200) || 'TRENDY COLLECTION',
      heroTitleEn: (next.heroTitleEn ?? settings.heroTitleEn).trim().slice(0, 200) || 'TRENDY COLLECTION',
      heroDescMr: (next.heroDescMr ?? settings.heroDescMr).trim().slice(0, 600),
      heroDescEn: (next.heroDescEn ?? settings.heroDescEn).trim().slice(0, 600),
      banners: (next.banners ?? settings.banners).slice(0, 6),
      categories: sanitizeCategories(next.categories ?? settings.categories),
      contactPhone: (next.contactPhone ?? settings.contactPhone).trim().slice(0, 20) || '9325577008',
      whatsappNumber:
        (next.whatsappNumber ?? settings.whatsappNumber).trim().slice(0, 20) || '9325577008',
      email: (next.email ?? settings.email).trim().slice(0, 120),
      addressMr: (next.addressMr ?? settings.addressMr).trim().slice(0, 300),
      addressEn: (next.addressEn ?? settings.addressEn).trim().slice(0, 300),
      hoursMr: (next.hoursMr ?? settings.hoursMr).trim().slice(0, 120),
      hoursEn: (next.hoursEn ?? settings.hoursEn).trim().slice(0, 120),
      upiId: (next.upiId ?? settings.upiId).trim().slice(0, 80),
      social: next.social ?? settings.social,
      sizeGuides: next.sizeGuides ?? settings.sizeGuides,
    };

    setSettings(merged);
    try {
      localStorage.setItem(SITE_CACHE_KEY, JSON.stringify(merged));
    } catch {
      // ignore
    }

    try {
      await setDoc(doc(db, 'storeConfig', 'site'), {
        ...merged,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'storeConfig/site');
    }
  };

  return (
    <SiteConfigContext.Provider value={{settings, syncing, saveSettings}}>
      {children}
    </SiteConfigContext.Provider>
  );
};

export function useSiteConfig() {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) {
    throw new Error('useSiteConfig must be used within SiteConfigProvider');
  }
  return ctx;
}
