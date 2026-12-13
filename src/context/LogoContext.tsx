import React, {createContext, useContext, useEffect, useState} from 'react';
import {deleteDoc, doc, onSnapshot, serverTimestamp, setDoc} from 'firebase/firestore';
import {OperationType, auth, db, handleFirestoreError} from '../firebase';
import {useAuth} from './AuthContext';

const DEFAULT_LOGO_SRC = '/brand-logo.svg';

interface LogoContextValue {
  logoSrc: string;
  isCustomLogo: boolean;
  setCustomLogo: (dataUrl: string) => Promise<void>;
  resetLogo: () => Promise<void>;
}

const LogoContext = createContext<LogoContextValue | undefined>(undefined);

function updateDocumentFavicon(href: string) {
  if (typeof document === 'undefined') return;
  const links = document.querySelectorAll<HTMLLinkElement>('link[rel*="icon"]');
  links.forEach((link) => {
    link.href = href;
    if (href.startsWith('data:image/png')) {
      link.type = 'image/png';
    } else if (href.startsWith('data:image/jpeg')) {
      link.type = 'image/jpeg';
    } else if (href.startsWith('data:image/webp')) {
      link.type = 'image/webp';
    } else if (href.endsWith('.svg') || href.startsWith('data:image/svg')) {
      link.type = 'image/svg+xml';
    }
  });
}

export const LogoProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {isAdmin} = useAuth();
  const [logoSrc, setLogoSrc] = useState<string>(DEFAULT_LOGO_SRC);

  useEffect(() => {
    const ref = doc(db, 'storeConfig', 'branding');
    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (typeof data?.logoDataUrl === 'string' && data.logoDataUrl.length > 10) {
            setLogoSrc(data.logoDataUrl);
            return;
          }
        }
        setLogoSrc(DEFAULT_LOGO_SRC);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'storeConfig/branding');
      },
    );
    return unsubscribe;
  }, []);

  const isCustomLogo = logoSrc !== DEFAULT_LOGO_SRC;

  useEffect(() => {
    updateDocumentFavicon(logoSrc);
  }, [logoSrc]);

  const setCustomLogo = async (dataUrl: string) => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid) {
      throw new Error('फक्त अधिकृत अ‍ॅडमिनच लोगो बदलू शकतात.');
    }
    const cleanUrl = dataUrl.slice(0, 260000);
    try {
      await setDoc(doc(db, 'storeConfig', 'branding'), {
        logoDataUrl: cleanUrl,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'storeConfig/branding');
    }
  };

  const resetLogo = async () => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid) {
      throw new Error('फक्त अधिकृत अ‍ॅडमिनच लोगो बदलू शकतात.');
    }
    try {
      await deleteDoc(doc(db, 'storeConfig', 'branding'));
      setLogoSrc(DEFAULT_LOGO_SRC);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'storeConfig/branding');
    }
  };

  return (
    <LogoContext.Provider value={{logoSrc, isCustomLogo, setCustomLogo, resetLogo}}>
      {children}
    </LogoContext.Provider>
  );
};

export function useBrandLogo() {
  const ctx = useContext(LogoContext);
  if (!ctx) {
    throw new Error('useBrandLogo must be used within LogoProvider');
  }
  return ctx;
}
