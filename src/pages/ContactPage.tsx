import React, {useState} from 'react';
import {
  Phone,
  Clock,
  MessageSquare,
  CheckCircle2,
  Smartphone,
  Copy,
  Check,
  HardDrive,
  ExternalLink,
  MapPin,
  Mail,
} from 'lucide-react';
import {BrandLogo} from '../components/BrandLogo';
import {PWAInstallButton} from '../components/PWAInstallButton';
import {ShareLinkButton} from '../components/ShareLinkButton';
import {useStoreLinks} from '../context/StoreLinksContext';
import {useSiteConfig} from '../context/SiteConfigContext';
import {useLanguage} from '../context/LanguageContext';

interface ContactPageProps {
  onPreviewSplash: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({onPreviewSplash}) => {
  const {links} = useStoreLinks();
  const {settings} = useSiteConfig();
  const {lang, t} = useLanguage();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('ब्लाऊज व ब्लाऊज पीस ऑर्डर');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const composedInquiryMsg =
    `नमस्कार *${settings.brandName}*,\n` +
    `नाव: ${name}\nफोन: ${phone}\nविषय: ${topic}\nसंदेश: ${message || 'चौकशी'}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSent(true);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard
        .writeText(composedInquiryMsg)
        .then(() => setCopiedMsg(true))
        .catch(() => {});
    }
  };

  const whatsappDirectUrl = `https://wa.me/91${settings.whatsappNumber}?text=${encodeURIComponent(
    `नमस्कार ${settings.brandName}, मला ${topic} बद्दल संपर्क करायचा आहे.`,
  )}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-6 border-b border-[#FACC15]/45 pb-8 md:flex-row md:items-center">
        <div className="flex items-center gap-5">
          <div className="rounded-lg border-2 border-[#0B0B0D] bg-[#7F1D1D] p-3 ring-1 ring-[#FACC15]">
            <BrandLogo variant="page" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FDE047]">
              {t('संपर्क व चौकशी · Contact', 'Contact Boutique')}
            </p>
            <h1 className="mt-1 inline-flex flex-wrap items-center gap-2 rounded border border-[#0B0B0D] bg-[#FACC15] px-3 py-1 font-display text-2xl font-bold text-[#0B0B0D] sm:text-3xl">
              {settings.brandName}
            </h1>
            <p className="mt-2 text-sm font-medium text-[#FEF9C3]">
              {lang === 'mr' ? settings.taglineMr : settings.taglineEn}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={`tel:+91${settings.contactPhone}`}
            className="inline-flex items-center gap-2 rounded-md border border-[#FACC15] bg-[#0B0B0D] px-5 py-2.5 text-sm font-bold text-[#FDE047] hover:bg-[#1E1E24] tabular-nums whitespace-nowrap shrink-0"
          >
            <Phone className="h-4 w-4" />
            <span>{t('कॉल करा', 'Call')}: {settings.contactPhone}</span>
          </a>
          <a
            href={whatsappDirectUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-5 py-2.5 text-sm font-bold text-[#0B0B0D] hover:bg-[#FDE047] whitespace-nowrap shrink-0"
          >
            <MessageSquare className="h-4 w-4" />
            <span>{t('WhatsApp मेसेज', 'WhatsApp Chat')}</span>
          </a>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-6 space-y-4 text-sm">
            <h2 className="font-display text-xl font-bold text-[#0B0B0D]">
              {t('बुटीक संपर्क माहिती', 'Boutique Contact Details')}
            </h2>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
              <div>
                <p className="text-xs text-[#5E584D]">{t('मोबाईल व WhatsApp क्रमांक', 'Phone & WhatsApp')}</p>
                <a
                  href={`tel:+91${settings.contactPhone}`}
                  className="mt-0.5 block text-lg font-bold text-[#0B0B0D] hover:text-[#991B1B] tabular-nums"
                >
                  {settings.contactPhone}
                </a>
              </div>
            </div>

            {settings.email && (
              <div className="flex items-start gap-3 border-t border-[#E5E0D5] pt-4">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
                <div>
                  <p className="text-xs text-[#5E584D]">{t('ईमेल', 'Email')}</p>
                  <p className="mt-0.5 font-medium text-[#0B0B0D]">{settings.email}</p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3 border-t border-[#E5E0D5] pt-4">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
              <div>
                <p className="text-xs text-[#5E584D]">{t('पत्ता', 'Address')}</p>
                <p className="mt-0.5 font-medium text-[#0B0B0D]">
                  {lang === 'mr' ? settings.addressMr : settings.addressEn}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-[#E5E0D5] pt-4">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
              <div>
                <p className="text-xs text-[#5E584D]">{t('वेळ', 'Boutique Hours')}</p>
                <p className="mt-0.5 font-medium text-[#0B0B0D]">
                  {lang === 'mr' ? settings.hoursMr : settings.hoursEn}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border-2 border-[#FACC15] bg-[#0B0B0D] p-6 text-[#FFFBEB]">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#FACC15] bg-[#7F1D1D] p-1.5">
                <BrandLogo variant="icon" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FACC15]">
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Android PWA & Drive Setup</span>
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-[#FDE047]">
                  {t('मोबाईल अ‍ॅप डाउनलोड / इन्स्टॉल', 'Install Mobile App')}
                </h3>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#D6D0C4]">
              {t(
                'तुमच्या अँड्रॉइड फोनवर ऑफलाइन होमपेज, ऑनलाइन सिंक आणि Google Drive लिंकसह अ‍ॅप सेव्ह करा.',
                'Install on Android or iPhone for offline access, online sync, and quick Drive catalog downloads.',
              )}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <PWAInstallButton variant="primary" />
              {links.androidApkUrl && (
                <a
                  href={links.androidApkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#C8A24B]/50 bg-[#141418] px-3.5 py-2 text-xs font-semibold text-[#E2C376]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{t('अँड्रॉइड APK डाउनलोड', 'Download Android APK')}</span>
                </a>
              )}
              {links.driveUrl && (
                <a
                  href={links.driveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-[#141418] px-3.5 py-2 text-xs font-medium text-white"
                >
                  <HardDrive className="h-3.5 w-3.5 text-[#C8A24B]" />
                  <span>{t('गुगल ड्राईव्ह कॅटलॉग', 'Google Drive Catalog')}</span>
                </a>
              )}
              <button
                type="button"
                onClick={onPreviewSplash}
                className="rounded-md border border-white/20 px-3.5 py-2 text-xs font-medium text-[#D6D0C4] cursor-pointer"
              >
                {t('स्प्लॅश स्क्रीन पहा', 'Preview Splash')}
              </button>
            </div>
          </div>

          <ShareLinkButton variant="card" />
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#0B0B0D]">
              {t('संदेश पाठवा · Quick Inquiry', 'Send Quick Inquiry')}
            </h2>
            <p className="mt-1 text-xs text-[#5E584D]">
              {t(
                'ब्लाऊज डिझाइन्स, साधे व भारी ब्लाऊज पीस, परकर किंवा कस्टम मापांबद्दल विचारा.',
                'Ask about custom blouses, plain & heavy blouse pieces, parkar, or wholesale inquiries.',
              )}
            </p>

            {sent ? (
              <div className="mt-6 rounded-lg border border-[#C8A24B]/40 bg-[#FAF9F6] p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#C8A24B]" />
                <h3 className="mt-3 font-display text-xl font-bold text-[#0B0B0D]">
                  {t('तुमचा ऑटो-मेसेज तयार आहे!', 'Inquiry Ready to Send!')}
                </h3>
                <div className="mt-4 rounded-md border border-[#E5E0D5] bg-white p-3 text-left text-xs whitespace-pre-line text-[#0B0B0D]">
                  {composedInquiryMsg}
                </div>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <a
                    href={`https://wa.me/91${settings.whatsappNumber}?text=${encodeURIComponent(
                      composedInquiryMsg,
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md bg-[#C8A24B] px-5 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#E2C376]"
                  >
                    {t('WhatsApp वर पाठवा', 'Send on WhatsApp')}
                  </a>
                  <a
                    href={`sms:+91${settings.contactPhone}?body=${encodeURIComponent(
                      composedInquiryMsg,
                    )}`}
                    className="rounded-md border border-[#E5E0D5] bg-white px-4 py-2 text-xs font-medium text-[#0B0B0D]"
                  >
                    {t('SMS पाठवा', 'Send SMS')}
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(composedInquiryMsg);
                      setCopiedMsg(true);
                      window.setTimeout(() => setCopiedMsg(false), 2000);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E5E0D5] bg-white px-4 py-2 text-xs font-medium text-[#0B0B0D] cursor-pointer"
                  >
                    {copiedMsg ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedMsg ? t('कॉपी झाले', 'Copied') : t('कॉपी करा', 'Copy')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setCopiedMsg(false);
                      setName('');
                      setPhone('');
                      setMessage('');
                    }}
                    className="rounded-md border border-[#E5E0D5] px-5 py-2 text-xs font-medium text-[#5E584D] cursor-pointer"
                  >
                    {t('नवीन संदेश', 'New Inquiry')}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#5E584D]">
                      {t('तुमचे नाव *', 'Your Name *')}
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('पूर्ण नाव', 'Full Name')}
                      className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5E584D]">
                      {t('मोबाईल नंबर *', 'Mobile Number *')}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="98XXXXXXXX"
                      className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-sm tabular-nums focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5E584D]">
                    {t('विषय निवडा', 'Select Topic')}
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-sm focus:border-[#C8A24B] focus:outline-none"
                  >
                    <option value="ब्लाऊज व ब्लाऊज पीस ऑर्डर">
                      {t('ब्लाऊज व ब्लाऊज पीस ऑर्डर (साधे / भारी)', 'Blouse & Plain / Heavy Blouse Piece Order')}
                    </option>
                    <option value="कस्टम माप शिलाई चौकशी">
                      {t('कस्टम माप शिलाई चौकशी', 'Custom Measurement Tailoring')}
                    </option>
                    <option value="परकर व स्पेशल कलेक्शन">
                      {t('परकर व स्पेशल कलेक्शन', 'Parkar & Special Collection')}
                    </option>
                    <option value="इतर चौकशी">{t('इतर चौकशी', 'Other Inquiry')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#5E584D]">
                    {t('संदेश / माप तपशील', 'Message / Measurement Details')}
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t(
                      'साईझ, रंग, कापड किंवा ऑर्डरबद्दल माहिती लिहा...',
                      'Write your preferred size, colour, fabric, or custom notes...',
                    )}
                    className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#C8A24B] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-md bg-[#0B0B0D] py-2.5 text-sm font-bold text-[#FDE047] transition-colors hover:bg-[#1E1E24] cursor-pointer"
                >
                  {t('चौकशी पाठवा', 'Prepare Inquiry Message')}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
