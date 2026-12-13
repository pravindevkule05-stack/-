import React, {useEffect, useState} from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Phone,
  CheckCircle2,
  MessageCircle,
  Copy,
  Check,
  Truck,
  Wallet,
} from 'lucide-react';
import {PaymentMethod, useOrders} from '../context/OrdersContext';
import {useSiteConfig} from '../context/SiteConfigContext';
import {useLanguage} from '../context/LanguageContext';

export interface CartItem {
  key: string;
  productId: string;
  nameMarathi: string;
  categoryLabel: string;
  price: number;
  size: string;
  selectedColour: string;
  measurementsSummary: string;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClear,
}) => {
  const {profile, placeOrder, saveProfile} = useOrders();
  const {settings} = useSiteConfig();
  const {t} = useLanguage();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('WHATSAPP');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState<{
    orderNumber: string;
    total: number;
    paymentMethod: PaymentMethod;
    messageText: string;
  } | null>(null);

  useEffect(() => {
    if (open) {
      if (!customerName && profile.name) setCustomerName(profile.name);
      if (!customerPhone && profile.phone) setCustomerPhone(profile.phone);
      if (!address && profile.address) setAddress(profile.address);
      if (!pincode && profile.pincode) setPincode(profile.pincode);
    }
  }, [open, profile, customerName, customerPhone, address, pincode]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal >= 999 || subtotal === 0 ? 0 : 60;
  const grandTotal = subtotal + deliveryFee;

  const composeOrderText = (orderNumber?: string, chosenPayment = paymentMethod) =>
    `नमस्कार *${settings.brandName}*,\n` +
    (orderNumber ? `ऑर्डर क्र.: #${orderNumber}\n` : '') +
    `ऑर्डर तपशील:\n` +
    items
      .map(
        (item, i) =>
          `${i + 1}. ${item.nameMarathi} (साईझ: ${item.size}, रंग: ${item.selectedColour}) × ${
            item.quantity
          } = ₹${item.price * item.quantity}\n   मापे: ${item.measurementsSummary}`,
      )
      .join('\n') +
    `\nडिलिव्हरी शुल्क: ${deliveryFee === 0 ? 'मोफत (Free)' : `₹${deliveryFee}`}` +
    `\nएकूण रक्कम: ₹${grandTotal}\nपेमेंट: ${chosenPayment}` +
    `\nनाव: ${customerName || '-'}\nमोबाईल: ${customerPhone || '-'}` +
    (address ? `\nपत्ता: ${address} (${pincode || '-'})` : '');

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (customerName.trim().length < 2) {
      setError(t('कृपया तुमचे संपूर्ण नाव लिहा.', 'Please enter your full name.'));
      return;
    }
    if (customerPhone.trim().length < 8) {
      setError(t('कृपया वैध मोबाईल नंबर लिहा.', 'Please enter a valid mobile number.'));
      return;
    }
    if (address.trim().length < 4 || pincode.trim().length < 4) {
      setError(t('कृपया पत्ता व पिनकोड लिहा.', 'Please enter delivery address and pincode.'));
      return;
    }

    try {
      setSubmitting(true);
      const created = await placeOrder({
        customerName,
        customerPhone,
        deliveryAddress: address,
        pincode,
        paymentMethod,
        totalAmount: grandTotal,
        items: items.map((item) => ({
          productId: item.productId,
          nameMarathi: item.nameMarathi,
          categoryLabel: item.categoryLabel,
          size: item.size,
          selectedColour: item.selectedColour,
          measurementsSummary: item.measurementsSummary,
          quantity: item.quantity,
          price: item.price,
        })),
      });

      await saveProfile({
        name: customerName,
        phone: customerPhone,
        email: profile.email,
        address,
        pincode,
      });

      const messageText = composeOrderText(created.orderNumber, paymentMethod);
      setOrderConfirmed({
        orderNumber: created.orderNumber,
        total: grandTotal,
        paymentMethod,
        messageText,
      });
      onClear();
    } catch {
      setError(t('ऑर्डर नोंदवताना अडचण आली.', 'Could not place order. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappOrderText = encodeURIComponent(
    orderConfirmed ? orderConfirmed.messageText : composeOrderText(),
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65" role="dialog" aria-modal="true">
      <div className="flex h-full w-full max-w-md flex-col border-l-2 border-[#FACC15] bg-[#FFFBEB] shadow-2xl">
        <div className="flex items-center justify-between border-b-2 border-[#FACC15] bg-[#7F1D1D] px-6 py-4 text-[#FFFBEB]">
          <div>
            <h2 className="font-display text-xl font-bold text-[#FDE047]">
              {t('तुमची शॉपिंग बॅग', 'Your Boutique Bag')}
            </h2>
            <p className="text-xs text-[#FEF9C3]">
              {settings.brandName} · {t('₹999 वरील ऑर्डरवर मोफत डिलिव्हरी', 'Free shipping above ₹999')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOrderConfirmed(null);
              onClose();
            }}
            className="rounded-md p-1.5 text-[#D6D0C4] hover:bg-white/10 cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {orderConfirmed ? (
            <div className="rounded-xl border border-[#C8A24B]/40 bg-white p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#C8A24B]" />
              <h3 className="mt-3 font-display text-xl font-bold text-[#0B0B0D]">
                {t('ऑर्डर यशस्वीरीत्या नोंदवली!', 'Order Confirmed!')}
              </h3>
              <p className="mt-1 text-xs font-semibold text-[#9A7828] tabular-nums">
                Order #{orderConfirmed.orderNumber} · ₹{orderConfirmed.total}
              </p>
              <div className="mt-3 rounded-md border border-[#E5E0D5] bg-[#FAF9F6] p-3 text-left text-xs whitespace-pre-line text-[#0B0B0D]">
                {orderConfirmed.messageText}
              </div>
              <div className="mt-4 space-y-2">
                <a
                  href={`https://wa.me/91${settings.whatsappNumber}?text=${encodeURIComponent(
                    orderConfirmed.messageText,
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-4 py-2.5 text-sm font-bold text-[#0B0B0D] hover:bg-[#FDE047]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t('WhatsApp वर पाठवा', 'Send on WhatsApp')}</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(orderConfirmed.messageText);
                    setCopiedMsg(true);
                    window.setTimeout(() => setCopiedMsg(false), 2000);
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[#E5E0D5] bg-white py-2 text-xs font-medium text-[#0B0B0D] cursor-pointer"
                >
                  {copiedMsg ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#C8A24B]" />
                  )}
                  <span>{copiedMsg ? t('कॉपी झाले!', 'Copied!') : t('मेसेज कॉपी करा', 'Copy Summary')}</span>
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-semibold text-[#0B0B0D]">
                {t('तुमची बॅग सध्या रिकामी आहे.', 'Your bag is currently empty.')}
              </p>
              <p className="mt-1 text-xs text-[#5E584D]">
                {t(
                  'कलेक्शनमधून ब्लाऊज किंवा परकर निवडा आणि मापांसह ऑर्डर करा.',
                  'Choose a blouse or parkar from our collections and add your custom measurements.',
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex items-start justify-between gap-4 border-b border-[#E5E0D5] pb-4"
                >
                  <div>
                    <h4 className="text-sm font-semibold text-[#0B0B0D]">{item.nameMarathi}</h4>
                    <p className="mt-0.5 text-xs text-[#5E584D] tabular-nums">
                      {item.size} · {item.selectedColour} · ₹{item.price}
                    </p>
                    {item.measurementsSummary && (
                      <p className="mt-1 text-[11px] text-[#4A463D]">{item.measurementsSummary}</p>
                    )}
                    <div className="mt-2 inline-flex items-center rounded-md border border-[#E5E0D5] bg-white">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, -1)}
                        className="p-1.5 text-[#4A463D] cursor-pointer"
                        aria-label="Decrease"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, 1)}
                        className="p-1.5 text-[#4A463D] cursor-pointer"
                        aria-label="Increase"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#0B0B0D] tabular-nums">
                      ₹{item.price * item.quantity}
                    </p>
                    <button
                      type="button"
                      onClick={() => onRemove(item.key)}
                      className="mt-2 inline-flex items-center gap-1 text-xs text-[#5E584D] hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{t('काढा', 'Remove')}</span>
                    </button>
                  </div>
                </div>
              ))}

              <form onSubmit={(e) => void handleConfirmOrder(e)} className="space-y-3 pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5E584D]">
                  {t('डिलिव्हरी व पेमेंट तपशील', 'Delivery & Payment')}
                </p>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t('तुमचे पूर्ण नाव *', 'Full Name *')}
                  className="w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-sm focus:border-[#C8A24B] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={t('मोबाईल नंबर *', 'Mobile Number *')}
                    className="w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-sm tabular-nums focus:border-[#C8A24B] focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder={t('पिनकोड *', 'Pincode *')}
                    className="w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-sm tabular-nums focus:border-[#C8A24B] focus:outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t('संपूर्ण पत्ता *', 'Delivery Address *')}
                  className="w-full rounded-md border border-[#E5E0D5] bg-white px-3 py-2 text-sm focus:border-[#C8A24B] focus:outline-none"
                />

                <div>
                  <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#5E584D]">
                    <Wallet className="h-3.5 w-3.5 text-[#C8A24B]" />
                    <span>{t('पेमेंट पद्धत:', 'Payment Method:')}</span>
                  </p>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['WHATSAPP', 'COD', 'UPI', 'ONLINE'] as PaymentMethod[]).map((pm) => (
                      <button
                        key={pm}
                        type="button"
                        onClick={() => setPaymentMethod(pm)}
                        className={`rounded-md border py-2 text-[11px] font-semibold cursor-pointer ${
                          paymentMethod === pm
                            ? 'border-[#0B0B0D] bg-[#0B0B0D] text-[#FDE047]'
                            : 'border-[#E5E0D5] bg-white text-[#0B0B0D]'
                        }`}
                      >
                        {pm}
                      </button>
                    ))}
                  </div>
                  {paymentMethod === 'UPI' && (
                    <p className="mt-1.5 rounded bg-[#FAF9F6] px-2.5 py-1.5 text-[11px] text-[#0B0B0D] tabular-nums">
                      UPI ID: <strong>{settings.upiId}</strong>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 border-t border-[#E5E0D5] pt-3 text-xs text-[#5E584D]">
                  <div className="flex justify-between">
                    <span>{t('कपड्यांची किंमत', 'Subtotal')}</span>
                    <span className="tabular-nums">₹{subtotal}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1">
                      <Truck className="h-3.5 w-3.5 text-[#991B1B]" />
                      <span>{t('डिलिव्हरी', 'Delivery')}</span>
                    </span>
                    <span className="font-medium text-emerald-700 tabular-nums">
                      {deliveryFee === 0 ? t('मोफत', 'Free') : `₹${deliveryFee}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#E5E0D5] pt-2 text-sm font-bold text-[#0B0B0D]">
                    <span>{t('एकूण रक्कम', 'Total Payable')}</span>
                    <span className="text-base tabular-nums">₹{grandTotal}</span>
                  </div>
                </div>

                {error && <p className="text-xs font-medium text-red-700">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-md bg-[#0B0B0D] py-2.5 text-sm font-bold text-[#FDE047] hover:bg-[#1E1E24] disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? t('नोंदवत आहे...', 'Confirming...')
                    : t('ऑर्डर कन्फर्म करा', 'Confirm Order')}
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`https://wa.me/91${settings.whatsappNumber}?text=${whatsappOrderText}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[#0B0B0D] bg-[#FACC15] py-2 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{t('WhatsApp ऑर्डर', 'WhatsApp Order')}</span>
                  </a>
                  <a
                    href={`tel:+91${settings.contactPhone}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-[#0B0B0D]/25 bg-white py-2 text-xs font-semibold text-[#0B0B0D] hover:border-[#991B1B]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#991B1B]" />
                    <span>{t('थेट कॉल करा', 'Call Store')}</span>
                  </a>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
