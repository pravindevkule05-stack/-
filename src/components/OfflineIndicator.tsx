import React, {useEffect, useState} from 'react';
import {WifiOff, RefreshCw} from 'lucide-react';
import {useLanguage} from '../context/LanguageContext';

interface OfflineIndicatorProps {
  syncing?: boolean;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({syncing = false}) => {
  const {t} = useLanguage();
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline && !syncing) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-md border border-[#C8A24B]/50 bg-[#0B0B0D] px-3.5 py-2 text-xs font-medium text-[#FAF9F6] shadow-lg"
    >
      {!isOnline ? (
        <>
          <WifiOff className="h-3.5 w-3.5 text-[#E2C376]" />
          <span>
            {t(
              'ऑफलाइन मोड — सेव्ह केलेला डेटा दिसत आहे (ऑनलाइन होताच सिंक होईल)',
              'Offline Mode — Cached store data active (syncs when online)',
            )}
          </span>
        </>
      ) : (
        <>
          <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#E2C376]" />
          <span>{t('ऑनलाइन सिंक सुरू आहे...', 'Syncing changes online...')}</span>
        </>
      )}
    </div>
  );
};
