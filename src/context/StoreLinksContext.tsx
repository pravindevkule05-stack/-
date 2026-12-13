import React, {createContext, useContext, useEffect, useState} from 'react';
import {doc, onSnapshot, serverTimestamp, setDoc} from 'firebase/firestore';
import {OperationType, auth, db, handleFirestoreError} from '../firebase';
import {useAuth} from './AuthContext';

export interface StoreLinksData {
  driveUrl: string;
  driveFolderId: string;
  driveFolderName: string;
  androidApkUrl: string;
}

interface StoreLinksContextValue {
  links: StoreLinksData;
  saveStoreLinks: (next: Partial<StoreLinksData>) => Promise<void>;
}

const DEFAULT_LINKS: StoreLinksData = {
  driveUrl: '',
  driveFolderId: '',
  driveFolderName: '',
  androidApkUrl: '',
};

const StoreLinksContext = createContext<StoreLinksContextValue | undefined>(undefined);

export const StoreLinksProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {isAdmin} = useAuth();
  const [links, setLinks] = useState<StoreLinksData>(DEFAULT_LINKS);

  useEffect(() => {
    const ref = doc(db, 'storeConfig', 'links');
    const unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setLinks({
            driveUrl: typeof data?.driveUrl === 'string' ? data.driveUrl : '',
            driveFolderId: typeof data?.driveFolderId === 'string' ? data.driveFolderId : '',
            driveFolderName: typeof data?.driveFolderName === 'string' ? data.driveFolderName : '',
            androidApkUrl: typeof data?.androidApkUrl === 'string' ? data.androidApkUrl : '',
          });
        } else {
          setLinks(DEFAULT_LINKS);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'storeConfig/links');
      },
    );
    return unsubscribe;
  }, []);

  const saveStoreLinks = async (next: Partial<StoreLinksData>) => {
    const uid = auth.currentUser?.uid;
    if (!isAdmin || !uid) {
      throw new Error('फक्त अधिकृत अ‍ॅडमिनच गुगल ड्राईव्ह व अँड्रॉइड लिंक बदलू शकतात.');
    }

    const merged: StoreLinksData = {
      driveUrl: (next.driveUrl ?? links.driveUrl).trim().slice(0, 500),
      driveFolderId: (next.driveFolderId ?? links.driveFolderId).trim().slice(0, 128),
      driveFolderName: (next.driveFolderName ?? links.driveFolderName).trim().slice(0, 120),
      androidApkUrl: (next.androidApkUrl ?? links.androidApkUrl).trim().slice(0, 500),
    };

    try {
      await setDoc(doc(db, 'storeConfig', 'links'), {
        ...merged,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'storeConfig/links');
    }
  };

  return (
    <StoreLinksContext.Provider value={{links, saveStoreLinks}}>
      {children}
    </StoreLinksContext.Provider>
  );
};

export function useStoreLinks() {
  const ctx = useContext(StoreLinksContext);
  if (!ctx) {
    throw new Error('useStoreLinks must be used within StoreLinksProvider');
  }
  return ctx;
}
