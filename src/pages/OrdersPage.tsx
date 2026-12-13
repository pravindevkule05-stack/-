import React, {useState} from 'react';
import {
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  MessageCircle,
  ArrowRight,
  LogIn,
} from 'lucide-react';
import {BrandLogo} from '../components/BrandLogo';
import {useAuth} from '../context/AuthContext';
import {CustomerOrderRecord, OrderStatus, useOrders} from '../context/OrdersContext';
import {useSiteConfig} from '../context/SiteConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {PageRoute} from '../components/Header';

interface OrdersPageProps {
  onNavigate: (page: PageRoute) => void;
}

function getStepIndex(status: OrderStatus): number {
  if (status === 'placed') return 0;
  if (status === 'accepted') return 1;
  if (status === 'dispatched') return 2;
  if (status === 'delivered') return 3;
  return -1;
}

export const OrdersPage: React.FC<OrdersPageProps> = ({onNavigate}) => {
  const {user, signInCustomer} = useAuth();
  const {orders, cancelMyOrder} = useOrders();
  const {settings} = useSiteConfig();
  const {t} = useLanguage();
  const [signingIn, setSigningIn] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const trackSteps: {key: OrderStatus; label: string}[] = [
    {key: 'placed', label: t('नोंदवली', 'Placed')},
    {key: 'accepted', label: t('स्वीकारली', 'Accepted')},
    {key: 'dispatched', label: t('पाठवली', 'Dispatched')},
    {key: 'delivered', label: t('डिलिव्हर्ड', 'Delivered')},
  ];

  const handleCustomerSignIn = async () => {
    setSigningIn(true);
    await signInCustomer();
    setSigningIn(false);
  };

  const handleCancel = async (order: CustomerOrderRecord) => {
    setCancellingId(order.id);
    try {
      await cancelMyOrder(order.id);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-6 border-b border-[#FACC15]/45 pb-8 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <div className="rounded-lg border-2 border-[#0B0B0D] bg-[#7F1D1D] p-2.5 ring-1 ring-[#FACC15]">
            <BrandLogo variant="page" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#FDE047]">
              {settings.brandName} · {t('ऑर्डर ट्रॅकिंग', 'Order Tracking')}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-white">
              {t('माझ्या ऑर्डर्स (My Orders)', 'My Orders')}
            </h1>
            <p className="mt-1 text-sm text-[#FEF9C3]">
              {t(
                'तुमच्या ऑर्डरची स्थिती, मापे, कुरिअर तपशील व पेमेंट माहिती येथे पहा.',
                'Track your boutique orders, selected measurements, courier status, and payment summary.',
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className="inline-flex items-center gap-2 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-5 py-2.5 text-sm font-bold text-[#0B0B0D] hover:bg-[#FDE047] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{t('नवीन खरेदी करा', 'Shop Collections')}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {!user?.emailVerified && (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-bold text-[#0B0B0D]">
              {t(
                'सर्व उपकरणांवर ऑनलाइन सिंक व कुरिअर ट्रॅकिंगसाठी Google लॉगिन करा',
                'Sign in with Google for Cloud Sync across Devices',
              )}
            </h2>
            <p className="mt-0.5 text-xs text-[#4A3B2C]">
              {t(
                'लॉगिन केल्यास अ‍ॅडमिनकडून ऑर्डर स्वीकारताच व पाठवताच तुम्हाला येथे थेट अपडेट दिसेल.',
                'Your orders sync live across mobile and desktop when signed in.',
              )}
            </p>
          </div>
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleCustomerSignIn()}
            className="inline-flex items-center gap-2 rounded-md bg-[#0B0B0D] px-4 py-2 text-xs font-bold text-[#FDE047] hover:bg-[#1E1E24] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>{signingIn ? t('लॉगिन होत आहे...', 'Signing in...') : t('Google ने लॉगिन करा', 'Sign in with Google')}</span>
          </button>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="mt-10 rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-[#991B1B]" />
          <h2 className="mt-3 font-display text-xl font-bold text-[#0B0B0D]">
            {t('तुम्ही अद्याप कोणतीही ऑर्डर नोंदवलेली नाही', 'No Orders Placed Yet')}
          </h2>
          <p className="mt-1 text-sm text-[#4A3B2C]">
            {t(
              'साधे, कटोरी, प्रिन्सेस कट, डिझायनर ब्लाऊज, ब्लाऊज पीस किंवा परकर निवडून ऑर्डर नोंदवा.',
              'Browse our boutique categories and place your order with custom measurements.',
            )}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#0B0B0D] px-5 py-2.5 text-sm font-bold text-[#FDE047] cursor-pointer"
          >
            <span>{t('कलेक्शन पहा', 'Explore Collections')}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {orders.map((order) => {
            const stepIdx = getStepIndex(order.status);
            const isCancelled = order.status === 'cancelled';

            const helpMsg = encodeURIComponent(
              `नमस्कार ${settings.brandName}, माझ्या ऑर्डर #${order.orderNumber} बद्दल माहिती हवी आहे.`,
            );

            return (
              <article
                key={order.id}
                className="rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-5 sm:p-6"
              >
                <div className="flex flex-col justify-between gap-3 border-b border-[#E5E0D5] pb-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E584D]">
                      <span className="font-bold text-[#0B0B0D] tabular-nums">
                        #{order.orderNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{order.createdAtLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{order.paymentMethod}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          order.paymentStatus === 'paid'
                            ? 'font-semibold text-emerald-700'
                            : 'font-semibold text-[#9A7828]'
                        }
                      >
                        {order.paymentStatus === 'paid'
                          ? t('पेमेंट पूर्ण', 'Paid')
                          : t('पेमेंट बाकी', 'Pending')}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#5E584D]">
                      {order.deliveryAddress} ({order.pincode}) · {order.customerPhone}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-[#5E584D]">{t('एकूण रक्कम', 'Total Amount')}</p>
                    <p className="font-display text-xl font-bold text-[#0B0B0D] tabular-nums">
                      ₹{order.totalAmount}
                    </p>
                  </div>
                </div>

                {isCancelled ? (
                  <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800">
                    <XCircle className="h-4 w-4 shrink-0" />
                    <span>{t('ही ऑर्डर रद्द करण्यात आली आहे.', 'This order has been cancelled.')}</span>
                  </div>
                ) : (
                  <div className="mt-5">
                    <div className="grid grid-cols-4 gap-2">
                      {trackSteps.map((step, idx) => {
                        const completed = idx <= stepIdx;
                        return (
                          <div key={step.key} className="flex flex-col items-start">
                            <div
                              className={`h-1.5 w-full rounded-sm ${
                                completed ? 'bg-[#C8A24B]' : 'bg-[#E5E0D5]'
                              }`}
                            />
                            <span
                              className={`mt-1.5 text-[11px] font-semibold sm:text-xs ${
                                completed ? 'text-[#0B0B0D]' : 'text-[#5E584D]'
                              }`}
                            >
                              {step.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {(order.courierName || order.trackingId) && (
                      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-[#E5E0D5] bg-[#FAF9F6] px-4 py-2.5 text-xs text-[#0B0B0D]">
                        <Truck className="h-4 w-4 text-[#C8A24B]" />
                        <span>
                          {t('कुरिअर', 'Courier')}: <strong>{order.courierName || '-'}</strong>
                        </span>
                        {order.trackingId && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {t('ट्रॅकिंग क्र.', 'Tracking ID')}: <strong>{order.trackingId}</strong>
                            </span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-4 space-y-2 border-t border-[#E5E0D5] pt-4">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order.id}-${idx}`}
                      className="flex items-start justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div>
                        <span className="font-semibold text-[#0B0B0D]">{item.nameMarathi}</span>
                        <span className="ml-2 text-xs text-[#5E584D] tabular-nums">
                          {item.size}
                          {item.selectedColour ? ` · ${item.selectedColour}` : ''} · {item.quantity} qty
                        </span>
                        {item.measurementsSummary && (
                          <p className="mt-0.5 text-[11px] text-[#5E584D]">
                            {item.measurementsSummary}
                          </p>
                        )}
                      </div>
                      <span className="font-semibold text-[#0B0B0D] tabular-nums">
                        ₹{item.price * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E0D5] pt-4">
                  <div className="flex items-center gap-1.5 text-xs text-[#5E584D]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#C8A24B]" />
                    <span>
                      {order.isLocalOnly
                        ? t('या डिव्हाइसवर ऑफलाइन जतन केलेली ऑर्डर', 'Saved offline on this device')
                        : t('क्लाउड खात्यावर सिंक केलेली ऑर्डर', 'Synced with cloud account')}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={`https://wa.me/91${settings.whatsappNumber}?text=${helpMsg}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E0D5] bg-white px-3 py-1.5 text-xs font-medium text-[#0B0B0D] hover:border-[#C8A24B]"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#C8A24B]" />
                      <span>{t('मदत / WhatsApp', 'WhatsApp Help')}</span>
                    </a>

                    {order.status === 'placed' && (
                      <button
                        type="button"
                        disabled={cancellingId === order.id}
                        onClick={() => void handleCancel(order)}
                        className="rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-60 cursor-pointer"
                      >
                        {cancellingId === order.id
                          ? t('रद्द होत आहे...', 'Cancelling...')
                          : t('ऑर्डर रद्द करा', 'Cancel Order')}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
