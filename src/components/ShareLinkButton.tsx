import React, {useState} from 'react';
import {Share2, Copy, Check, MessageCircle, Smartphone, HardDrive, ExternalLink} from 'lucide-react';
import {useStoreLinks} from '../context/StoreLinksContext';
import {useSiteConfig} from '../context/SiteConfigContext';
import {useLanguage} from '../context/LanguageContext';

const PUBLIC_SHARED_URL = 'https://ais-pre-eliti5zi7qjr6invpdcv2d-299870834908.asia-east1.run.app';

export function getShareableUrl(): string {
  if (typeof window === 'undefined') return PUBLIC_SHARED_URL;
  const origin = window.location.origin;
  if (origin.includes('ais-dev-')) {
    return PUBLIC_SHARED_URL;
  }
  return origin;
}

export function getAndroidAppUrl(): string {
  return `${getShareableUrl()}/?app=android`;
}

interface ShareLinkButtonProps {
  variant?: 'card' | 'inline';
}

export const ShareLinkButton: React.FC<ShareLinkButtonProps> = ({variant = 'inline'}) => {
  const {links} = useStoreLinks();
  const {settings} = useSiteConfig();
  const {lang, t} = useLanguage();
  const [copiedKey, setCopiedKey] = useState<'web' | 'android' | 'drive' | 'msg' | null>(null);

  const shareUrl = getShareableUrl();
  const androidUrl = links.androidApkUrl || getAndroidAppUrl();
  const driveUrl = links.driveUrl;

  const autoPromoMessage =
    `नमस्कार! *${settings.brandName}* मध्ये तुमचे स्वागत आहे.\n` +
    `${lang === 'mr' ? settings.taglineMr : settings.taglineEn}\n` +
    `संपर्क / WhatsApp: ${settings.contactPhone}\n\n` +
    `🌐 वेबसाइट लिंक: ${shareUrl}\n` +
    `📱 अँड्रॉइड अ‍ॅप लिंक: ${androidUrl}` +
    (driveUrl ? `\n📁 गुगल ड्राईव्ह लिंक: ${driveUrl}` : '');

  const copyText = async (text: string, key: 'web' | 'android' | 'drive' | 'msg') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2200);
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: settings.brandName,
          text: autoPromoMessage,
          url: androidUrl,
        });
        return;
      } catch {
        // fallback
      }
    }
    await copyText(autoPromoMessage, 'msg');
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(autoPromoMessage)}`;

  if (variant === 'card') {
    return (
      <div className="rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-6">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#991B1B]">
          <Share2 className="h-3.5 w-3.5 text-[#991B1B]" />
          <span>{t('वेबसाइट, अँड्रॉइड व गुगल ड्राईव्ह लिंक', 'Store, Android & Drive Links')}</span>
        </div>
        <h3 className="mt-1.5 font-display text-lg font-bold text-[#0B0B0D]">
          {t('ग्राहकांना लिंक व ऑटो मेसेज पाठवा', 'Share Boutique Link & Auto-Message')}
        </h3>

        <div className="mt-3 space-y-2.5">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[#5E584D]">
              {t('वेबसाइट लिंक', 'Website Link')}
            </label>
            <div className="flex items-center gap-2 rounded-md border border-[#E5E0D5] bg-[#FAF9F6] px-3 py-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                aria-label="Website Link"
                onClick={(e) => (e.target as HTMLInputElement).select()}
                className="w-full bg-transparent text-xs text-[#4A463D] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void copyText(shareUrl, 'web')}
                className="inline-flex items-center gap-1 rounded bg-[#0B0B0D] px-2.5 py-1 text-xs font-medium text-[#E2C376] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedKey === 'web' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedKey === 'web' ? t('कॉपी', 'Copied') : t('कॉपी', 'Copy')}</span>
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1 text-[11px] font-medium text-[#9A7828]">
              <Smartphone className="h-3 w-3" />
              <span>{t('अँड्रॉइड अ‍ॅप लिंक (Android Link)', 'Android App Link')}</span>
            </label>
            <div className="flex items-center gap-2 rounded-md border border-[#C8A24B]/40 bg-[#FAF9F6] px-3 py-2">
              <input
                type="text"
                readOnly
                value={androidUrl}
                aria-label="Android App Link"
                onClick={(e) => (e.target as HTMLInputElement).select()}
                className="w-full bg-transparent text-xs text-[#0B0B0D] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => void copyText(androidUrl, 'android')}
                className="inline-flex items-center gap-1 rounded bg-[#C8A24B] px-2.5 py-1 text-xs font-semibold text-[#0B0B0D] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedKey === 'android' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedKey === 'android' ? t('कॉपी', 'Copied') : t('कॉपी', 'Copy')}</span>
              </button>
            </div>
          </div>

          {driveUrl && (
            <div>
              <label className="mb-1 flex items-center gap-1 text-[11px] font-medium text-[#0B0B0D]">
                <HardDrive className="h-3 w-3 text-[#C8A24B]" />
                <span>{t('गुगल ड्राईव्ह लिंक (Google Drive)', 'Google Drive Link')}</span>
              </label>
              <div className="flex items-center gap-2 rounded-md border border-[#E5E0D5] bg-[#FAF9F6] px-3 py-2">
                <input
                  type="text"
                  readOnly
                  value={driveUrl}
                  aria-label="Google Drive Link"
                  onClick={(e) => (e.target as HTMLInputElement).select()}
                  className="w-full bg-transparent text-xs text-[#4A463D] focus:outline-none"
                />
                <a
                  href={driveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded border border-[#E5E0D5] bg-white px-2 py-1 text-xs font-medium text-[#0B0B0D] whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="h-3 w-3 text-[#C8A24B]" />
                  <span>{t('उघडा', 'Open')}</span>
                </a>
                <button
                  type="button"
                  onClick={() => void copyText(driveUrl, 'drive')}
                  className="inline-flex items-center gap-1 rounded bg-[#0B0B0D] px-2.5 py-1 text-xs font-medium text-[#E2C376] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedKey === 'drive' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedKey === 'drive' ? t('कॉपी', 'Copied') : t('कॉपी', 'Copy')}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-4 py-2 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047] whitespace-nowrap shrink-0"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>{t('WhatsApp ऑटो मेसेज शेअर', 'Share on WhatsApp')}</span>
          </a>
          <button
            type="button"
            onClick={() => void copyText(autoPromoMessage, 'msg')}
            className="inline-flex items-center gap-2 rounded-md border border-[#E5E0D5] bg-white px-4 py-2 text-xs font-medium text-[#0B0B0D] hover:border-[#C8A24B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedKey === 'msg' ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedKey === 'msg' ? t('कॉपी झाले!', 'Copied!') : t('मेसेज कॉपी करा', 'Copy Invite')}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleNativeShare()}
            className="inline-flex items-center gap-2 rounded-md border border-[#E5E0D5] bg-white px-4 py-2 text-xs font-medium text-[#0B0B0D] hover:border-[#C8A24B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{t('इतर अ‍ॅप्सवर पाठवा', 'Share')}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={whatsappShareUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15] bg-[#0B0B0D] px-3 py-1.5 text-xs font-semibold text-[#FDE047] hover:bg-[#FACC15] hover:text-[#0B0B0D] whitespace-nowrap shrink-0"
      >
        <MessageCircle className="h-3.5 w-3.5" />
        <span>{t('WhatsApp शेअर', 'WhatsApp Share')}</span>
      </a>
      <button
        type="button"
        onClick={() => void copyText(androidUrl, 'android')}
        className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15]/45 bg-[#991B1B] px-3 py-1.5 text-xs font-medium text-[#FEF9C3] hover:border-[#FDE047] whitespace-nowrap shrink-0 cursor-pointer"
      >
        {copiedKey === 'android' ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#FDE047]" />
            <span>{t('लिंक कॉपी झाली!', 'Link Copied!')}</span>
          </>
        ) : (
          <>
            <Smartphone className="h-3.5 w-3.5 text-[#FDE047]" />
            <span>{t('अँड्रॉइड लिंक कॉपी', 'Copy Android Link')}</span>
          </>
        )}
      </button>
      {driveUrl && (
        <a
          href={driveUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15]/45 bg-[#0B0B0D] px-3 py-1.5 text-xs font-medium text-[#FDE047] hover:border-[#FDE047] whitespace-nowrap shrink-0"
        >
          <HardDrive className="h-3.5 w-3.5" />
          <span>{t('गुगल ड्राईव्ह', 'Google Drive')}</span>
        </a>
      )}
    </div>
  );
};
