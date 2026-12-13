import React, {useRef, useState} from 'react';
import {Upload, RotateCcw, X, Check, Image as ImageIcon} from 'lucide-react';
import {useBrandLogo} from '../context/LogoContext';
import {useAuth} from '../context/AuthContext';
import {BrandLogo} from './BrandLogo';

interface OwnerLogoModalProps {
  open: boolean;
  onClose: () => void;
  onPreviewSplash: () => void;
}

function compressLogoToSafeDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('फाइल वाचता आली नाही.'));
    reader.onload = () => {
      const raw = reader.result as string;
      if (file.type === 'image/svg+xml' && raw.length <= 240000) {
        resolve(raw);
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('इमेज लोड होताना अडचण आली.'));
      img.onload = () => {
        const maxDim = 480;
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
          resolve(raw);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const pngOut = canvas.toDataURL('image/png');
        if (pngOut.length <= 240000) {
          resolve(pngOut);
          return;
        }
        resolve(canvas.toDataURL('image/webp', 0.85));
      };
      img.src = raw;
    };
    reader.readAsDataURL(file);
  });
}

export const OwnerLogoModal: React.FC<OwnerLogoModalProps> = ({
  open,
  onClose,
  onPreviewSplash,
}) => {
  const {isAdmin} = useAuth();
  const {isCustomLogo, setCustomLogo, resetLogo} = useBrandLogo();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!open || !isAdmin) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('कृपया वैध इमेज फाइल निवडा (PNG, JPG, WebP किंवा SVG).');
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setError('फाइलचा आकार 4MB पेक्षा कमी असावा.');
      return;
    }

    try {
      setSaving(true);
      const safeDataUrl = await compressLogoToSafeDataUrl(file);
      if (safeDataUrl.length > 250000) {
        setError('लोगो फाइल खूप मोठी आहे. कृपया छोटी PNG किंवा JPG फाइल निवडा.');
        return;
      }
      await setCustomLogo(safeDataUrl);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } catch {
      setError('लोगो सेव्ह करताना अडचण आली. कृपया पुन्हा प्रयत्न करा.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-logo-title"
    >
      <div className="w-full max-w-lg rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E8E1D7] pb-4">
          <div>
            <h3 id="owner-logo-title" className="font-display text-xl font-bold text-[#0B0B0D]">
              अधिकृत व्यवसाय लोगो अपलोड करा (Admin)
            </h3>
            <p className="mt-1 text-xs text-[#5E5256]">
              मूळ आकार, रंग व मराठी अक्षरे न बदलता सर्व ग्राहकांना वेबसाईटवर दिसेल.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#5E5256] hover:bg-[#F3EFE9] cursor-pointer"
            aria-label="बंद करा"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex flex-col items-center rounded-lg border border-dashed border-[#7A1C33]/35 bg-white p-6 text-center">
          <div className="mb-4 flex min-h-[112px] items-center justify-center">
            <BrandLogo variant="page" />
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-md bg-[#991B1B] px-4 py-2 text-sm font-semibold text-[#FDE047] hover:bg-[#7F1D1D] disabled:opacity-60 cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              <span>{saving ? 'सेव्ह होत आहे...' : 'मूळ लोगो फाइल निवडा'}</span>
            </button>

            {isCustomLogo && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void resetLogo()}
                className="inline-flex items-center gap-2 rounded-md border border-[#E8E1D7] bg-white px-4 py-2 text-sm font-medium text-[#5E5256] hover:text-[#1A1517] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>मूळ परत करा</span>
              </button>
            )}
          </div>

          {error && <p className="mt-3 text-xs font-medium text-red-700">{error}</p>}
          {savedNotice && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#7A1C33]">
              <Check className="h-4 w-4" />
              <span>लोगो सर्वत्र अपडेट झाला!</span>
            </p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onPreviewSplash();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A1C33] hover:underline cursor-pointer"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>स्प्लॅश स्क्रीन तपासा</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-[#1A1517] px-5 py-2 text-sm font-medium text-white hover:bg-[#332A2D] cursor-pointer"
          >
            पूर्ण झाले
          </button>
        </div>
      </div>
    </div>
  );
};
