import React, {useEffect, useState} from 'react';
import {
  User,
  LogIn,
  LogOut,
  ShieldCheck,
  Package,
  IndianRupee,
  Phone,
  CheckCircle2,
  Images,
} from 'lucide-react';
import {BrandLogo} from '../components/BrandLogo';
import {AdminDashboardSection} from '../components/AdminDashboardSection';
import {ProductItem} from '../data/catalog';
import {useAuth} from '../context/AuthContext';
import {useOrders} from '../context/OrdersContext';
import {useSiteConfig} from '../context/SiteConfigContext';
import {useLanguage} from '../context/LanguageContext';
import {PageRoute} from '../components/Header';

interface AccountPageProps {
  onNavigate: (page: PageRoute) => void;
  onOpenAdminLogin: () => void;
  onOpenAddProduct: () => void;
  onEditProduct: (product: ProductItem) => void;
  onOpenDriveLinks: () => void;
  onOpenLogoUploader: () => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  onNavigate,
  onOpenAdminLogin,
  onOpenAddProduct,
  onEditProduct,
  onOpenDriveLinks,
  onOpenLogoUploader,
}) => {
  const {user, isAdmin, signInCustomer, signOutUser} = useAuth();
  const {profile, saveProfile, orders} = useOrders();
  const {settings} = useSiteConfig();
  const {t} = useLanguage();

  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(profile.address);
  const [pincode, setPincode] = useState(profile.pincode);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    setName(profile.name);
    setPhone(profile.phone);
    setAddress(profile.address);
    setPincode(profile.pincode);
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveProfile({
        name,
        phone,
        email: user?.email || profile.email,
        address,
        pincode,
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  const handleCustomerSignIn = async () => {
    setSigningIn(true);
    await signInCustomer();
    setSigningIn(false);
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
              {settings.brandName} · {t('ग्राहक व अ‍ॅडमिन खाते', 'Account & Console')}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-white">
              {t('माझे खाते (My Account)', 'My Account')}
            </h1>
            <p className="mt-1 text-sm text-[#FEF9C3]">
              {t(
                'पत्ता, मोबाईल नंबर जतन करा व तुमच्या ऑर्डर्स व्यवस्थापित करा.',
                'Save your delivery address, phone number, and sync your orders.',
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {user?.emailVerified ? (
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-2 rounded-md border border-[#FACC15] bg-[#0B0B0D] px-4 py-2 text-xs font-bold text-[#FDE047] hover:bg-[#1E1E24] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 text-[#FACC15]" />
              <span>{t('लॉगआउट', 'Logout')} ({user.email})</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void handleCustomerSignIn()}
              className="inline-flex items-center gap-2 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-4 py-2.5 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047] disabled:opacity-60 cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{signingIn ? t('लॉगिन होत आहे...', 'Signing in...') : t('Google ने लॉगिन करा', 'Sign in with Google')}</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <form
            onSubmit={(e) => void handleSaveProfile(e)}
            className="rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-6"
          >
            <div className="flex items-center gap-2 border-b border-[#E5E0D5] pb-4">
              <User className="h-5 w-5 text-[#991B1B]" />
              <h2 className="font-display text-xl font-bold text-[#0B0B0D]">
                {t('ग्राहक प्रोफाइल व डिलिव्हरी पत्ता', 'Customer Profile & Delivery Address')}
              </h2>
            </div>

            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#5E584D]">
                    {t('संपूर्ण नाव', 'Full Name')}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('तुमचे पूर्ण नाव', 'Your full name')}
                    className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#C8A24B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E584D]">
                    {t('मोबाईल नंबर', 'Mobile Number')}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-sm tabular-nums focus:border-[#C8A24B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5E584D]">
                  {t('डिलिव्हरी पत्ता', 'Delivery Address')}
                </label>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t('घर क्र., रस्ता, गाव/शहर', 'House no, street, city')}
                  className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#C8A24B] focus:outline-none"
                />
              </div>

              <div className="sm:max-w-[200px]">
                <label className="block text-xs font-medium text-[#5E584D]">
                  {t('पिनकोड', 'Pincode')}
                </label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="411001"
                  className="mt-1 w-full rounded-md border border-[#E5E0D5] px-3 py-2 text-sm tabular-nums focus:border-[#C8A24B] focus:outline-none"
                />
              </div>

              {savedNotice && (
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{t('माहिती यशस्वीरीत्या जतन झाली!', 'Profile saved!')}</span>
                </p>
              )}

              <div>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-md bg-[#0B0B0D] px-5 py-2.5 text-sm font-bold text-[#FDE047] hover:bg-[#1E1E24] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? t('जतन होत आहे...', 'Saving...') : t('माहिती जतन करा', 'Save Profile')}
                </button>
              </div>
            </div>
          </form>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-6">
            <h3 className="font-display text-lg font-bold text-[#0B0B0D]">
              {t('जलद विभाग', 'Quick Store Links')}
            </h3>
            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className="flex w-full items-center justify-between rounded-lg border border-[#E5E0D5] bg-white px-4 py-3 text-left text-sm font-medium text-[#0B0B0D] hover:border-[#991B1B] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Package className="h-4 w-4 text-[#991B1B]" />
                  <span>{t('माझ्या ऑर्डर्स पहा', 'My Orders')}</span>
                </span>
                <span className="text-xs text-[#5E584D] tabular-nums">{orders.length} →</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('pricelist')}
                className="flex w-full items-center justify-between rounded-lg border border-[#E5E0D5] bg-white px-4 py-3 text-left text-sm font-medium text-[#0B0B0D] hover:border-[#991B1B] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  <IndianRupee className="h-4 w-4 text-[#991B1B]" />
                  <span>{t('दरपत्रक व साईझ तक्ता', 'Price List & Size Chart')}</span>
                </span>
                <span className="text-xs text-[#5E584D]">→</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('galleries')}
                className="flex w-full items-center justify-between rounded-lg border border-[#E5E0D5] bg-white px-4 py-3 text-left text-sm font-medium text-[#0B0B0D] hover:border-[#991B1B] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Images className="h-4 w-4 text-[#991B1B]" />
                  <span>{t('फोटो, व्हिडिओ व सोशल मीडिया', 'Galleries & Video Reels')}</span>
                </span>
                <span className="text-xs text-[#5E584D]">→</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="flex w-full items-center justify-between rounded-lg border border-[#E5E0D5] bg-white px-4 py-3 text-left text-sm font-medium text-[#0B0B0D] hover:border-[#991B1B] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[#991B1B]" />
                  <span>{t('संपर्क व अँड्रॉइड अ‍ॅप', 'Contact & App')} ({settings.contactPhone})</span>
                </span>
                <span className="text-xs text-[#5E584D]">→</span>
              </button>
            </div>
          </div>

          {!isAdmin && (
            <div className="rounded-xl border-2 border-[#FACC15] bg-[#0B0B0D] p-5 text-[#FFFBEB]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#FDE047]">
                    {t('स्टोअर मालक / अ‍ॅडमिन लॉगिन', 'Boutique Admin Login')}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#FEF9C3]">
                    {t(
                      'फक्त अधिकृत अ‍ॅडमिनसाठी फोटो, दरपत्रक, बॅनर्स व ऑर्डर्स नियंत्रण',
                      'Exclusive owner login for managing products, prices, banners, and orders',
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenAdminLogin}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#FACC15] px-3.5 py-2 text-xs font-bold text-[#0B0B0D] hover:bg-[#FDE047] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{t('अ‍ॅडमिन लॉगिन', 'Admin Login')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {isAdmin && (
        <AdminDashboardSection
          onOpenAddProduct={onOpenAddProduct}
          onEditProduct={onEditProduct}
          onOpenDriveLinks={onOpenDriveLinks}
          onOpenLogoUploader={onOpenLogoUploader}
        />
      )}
    </div>
  );
};
