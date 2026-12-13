import React, {useState} from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  HardDrive,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {useLanguage} from '../context/LanguageContext';
import {BOOTSTRAPPED_ADMIN_EMAIL} from '../firebase';

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
  onOpenAddProduct: () => void;
  onOpenLogoUploader: () => void;
  onOpenDriveLinks: () => void;
  onOpenAdminConsole: () => void;
}

type AuthModeTab = 'login' | 'setup' | 'forgot';

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  open,
  onClose,
  onOpenAddProduct,
  onOpenLogoUploader,
  onOpenDriveLinks,
  onOpenAdminConsole,
}) => {
  const {
    user,
    isAdmin,
    authError,
    signInAdmin,
    signInAdminWithEmail,
    registerAdminEmail,
    sendAdminPasswordReset,
    signOutAdmin,
    clearAuthError,
  } = useAuth();
  const {t} = useLanguage();

  const [tab, setTab] = useState<AuthModeTab>('login');
  const [email, setEmail] = useState(BOOTSTRAPPED_ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!open) return null;

  const handleClose = () => {
    clearAuthError();
    setStatusMessage(null);
    onClose();
  };

  const handleGoogleLogin = async () => {
    setStatusMessage(null);
    setLoading(true);
    await signInAdmin();
    setLoading(false);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    setStatusMessage(null);
    setLoading(true);

    if (tab === 'login') {
      await signInAdminWithEmail(email, password);
    } else if (tab === 'setup') {
      if (password !== confirmPassword) {
        setStatusMessage(
          t('दोन्ही पासवर्ड जुळत नाहीत.', 'Passwords do not match.'),
        );
        setLoading(false);
        return;
      }
      const res = await registerAdminEmail(email, password);
      if (res.ok) {
        setStatusMessage(res.message);
        setPassword('');
        setConfirmPassword('');
      }
    } else if (tab === 'forgot') {
      const res = await sendAdminPasswordReset(email);
      if (res.ok) {
        setStatusMessage(res.message);
      }
    }

    setLoading(false);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border-2 border-[#FACC15] bg-[#FFFBEB] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D5] pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#991B1B]" />
            <div>
              <h3 id="admin-modal-title" className="font-display text-xl font-bold text-[#0B0B0D]">
                {t('अ‍ॅडमिन नियंत्रण · Admin Access', 'Admin Control Access')}
              </h3>
              <p className="text-xs text-[#5E584D]">
                {t('फक्त अधिकृत अ‍ॅडमिनसाठी संपूर्ण वेबसाइट नियंत्रण', 'Authorized store admin access only')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-md p-1.5 text-[#5E584D] hover:bg-black/5 cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {authError && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {statusMessage && (
            <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {isAdmin && user ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-[#E5E0D5] bg-white p-4">
                <p className="text-xs text-[#5E584D]">{t('लॉगिन केलेले अ‍ॅडमिन खाते:', 'Logged in Admin:')}</p>
                <p className="mt-1 text-sm font-semibold text-[#0B0B0D]">{user.email}</p>
                <p className="mt-1 text-xs font-medium text-[#9A7828]">
                  {t('अ‍ॅडमिन परमिशन सक्रिय आहे', 'Admin permissions active')}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onOpenAdminConsole();
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0B0B0D] py-2.5 text-sm font-bold text-[#FDE047] hover:bg-[#1E1E24] cursor-pointer"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>{t('संपूर्ण अ‍ॅडमिन डॅशबोर्ड उघडा', 'Open Full Admin Dashboard')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onOpenAddProduct();
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#0B0B0D] bg-[#FACC15] py-2.5 text-sm font-bold text-[#0B0B0D] hover:bg-[#FDE047] cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  <span>{t('नवीन प्रॉडक्ट व फोटो/व्हिडिओ जोडा', 'Add Product Photo / Video')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onOpenDriveLinks();
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#E5E0D5] bg-white py-2.5 text-sm font-medium text-[#0B0B0D] hover:border-[#C8A24B] cursor-pointer"
                >
                  <HardDrive className="h-4 w-4 text-[#C8A24B]" />
                  <span>{t('गुगल ड्राईव्ह व अँड्रॉइड लिंक', 'Google Drive & Android Links')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onOpenLogoUploader();
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#E5E0D5] bg-white py-2.5 text-sm font-medium text-[#0B0B0D] hover:border-[#C8A24B] cursor-pointer"
                >
                  <Upload className="h-4 w-4 text-[#C8A24B]" />
                  <span>{t('अधिकृत ब्रँड लोगो बदला', 'Update Brand Logo')}</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await signOutAdmin();
                    handleClose();
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#E5E0D5] bg-white py-2 text-xs font-medium text-[#5E584D] hover:text-[#0B0B0D] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{t('अ‍ॅडमिन लॉगआउट', 'Admin Logout')}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Tab switcher */}
              <div className="grid grid-cols-3 rounded-lg border border-[#E5E0D5] bg-white p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    clearAuthError();
                    setStatusMessage(null);
                    setTab('login');
                  }}
                  className={`rounded-md py-1.5 transition-colors cursor-pointer ${
                    tab === 'login'
                      ? 'bg-[#0B0B0D] text-[#FDE047]'
                      : 'text-[#5E584D] hover:text-[#0B0B0D]'
                  }`}
                >
                  {t('ईमेल लॉगिन', 'Email Login')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAuthError();
                    setStatusMessage(null);
                    setTab('setup');
                  }}
                  className={`rounded-md py-1.5 transition-colors cursor-pointer ${
                    tab === 'setup'
                      ? 'bg-[#0B0B0D] text-[#FDE047]'
                      : 'text-[#5E584D] hover:text-[#0B0B0D]'
                  }`}
                >
                  {t('प्रथमच सेटअप', 'Set Password')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAuthError();
                    setStatusMessage(null);
                    setTab('forgot');
                  }}
                  className={`rounded-md py-1.5 transition-colors cursor-pointer ${
                    tab === 'forgot'
                      ? 'bg-[#0B0B0D] text-[#FDE047]'
                      : 'text-[#5E584D] hover:text-[#0B0B0D]'
                  }`}
                >
                  {t('पासवर्ड विसरलात?', 'Forgot?')}
                </button>
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0B0B0D]">
                    {t('अ‍ॅडमिन ईमेल (Admin Email)', 'Admin Email')}
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A7828]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={BOOTSTRAPPED_ADMIN_EMAIL}
                      className="w-full rounded-md border border-[#E5E0D5] bg-white py-2 pl-9 pr-3 text-sm text-[#0B0B0D] focus:border-[#C8A24B] focus:outline-none"
                    />
                  </div>
                </div>

                {tab !== 'forgot' && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0B0B0D]">
                      {t('पासवर्ड (Password)', 'Password')}
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A7828]" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-md border border-[#E5E0D5] bg-white py-2 pl-9 pr-3 text-sm text-[#0B0B0D] focus:border-[#C8A24B] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {tab === 'setup' && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0B0B0D]">
                      {t('पासवर्ड पुन्हा टाका', 'Confirm Password')}
                    </label>
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A7828]" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-md border border-[#E5E0D5] bg-white py-2 pl-9 pr-3 text-sm text-[#0B0B0D] focus:border-[#C8A24B] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0B0B0D] py-2.5 text-sm font-bold text-[#FDE047] hover:bg-[#1E1E24] disabled:opacity-60 cursor-pointer"
                >
                  {tab === 'login' && (
                    <span>{loading ? t('तपासत आहे...', 'Signing in...') : t('ईमेल व पासवर्डने लॉगिन करा', 'Sign In with Email')}</span>
                  )}
                  {tab === 'setup' && (
                    <span>{loading ? t('प्रक्रिया सुरू...', 'Creating...') : t('नवीन अ‍ॅडमिन पासवर्ड सेट करा', 'Create Admin Password')}</span>
                  )}
                  {tab === 'forgot' && (
                    <span>{loading ? t('पाठवत आहे...', 'Sending...') : t('पासवर्ड रीसेट लिंक पाठवा', 'Send Reset Link')}</span>
                  )}
                </button>
              </form>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-[#E5E0D5]" />
                <span className="mx-3 shrink text-[11px] font-medium uppercase tracking-wider text-[#8C8474]">
                  {t('किंवा · OR', 'OR')}
                </span>
                <div className="flex-grow border-t border-[#E5E0D5]" />
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleLogin}
                className="inline-flex w-full items-center justify-center gap-3 rounded-md border border-[#DADCE0] bg-white py-2.5 px-4 text-sm font-medium text-[#1F1F1F] shadow-xs transition-colors hover:bg-[#F8F9FA] disabled:opacity-60 cursor-pointer"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                <span>{t('Google ने लॉगिन + Drive Sync', 'Sign in with Google + Drive Sync')}</span>
              </button>

              <p className="text-[11px] leading-relaxed text-[#6E675A]">
                {t(
                  `फक्त अधिकृत ईमेल (${BOOTSTRAPPED_ADMIN_EMAIL} किंवा Admin Security मध्ये जोडलेले ईमेल) लॉगिन करू शकतात.`,
                  `Only authorized admin emails (${BOOTSTRAPPED_ADMIN_EMAIL} or added allowlist emails) can sign in.`,
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
