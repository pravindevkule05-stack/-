import React, {useState} from 'react';
import {Heart, ShoppingBag, Menu, X} from 'lucide-react';
import {BrandLogo} from './BrandLogo';
import {useLanguage} from '../context/LanguageContext';
import {useSiteConfig} from '../context/SiteConfigContext';

export type PageRoute =
  | 'home'
  | 'shop'
  | 'pricelist'
  | 'galleries'
  | 'orders'
  | 'account'
  | 'contact';

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onNavigate,
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
}) => {
  const {t, lang, toggleLang} = useLanguage();
  const {settings} = useSiteConfig();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: {id: PageRoute; label: string}[] = [
    {id: 'home', label: t('मुख्यपृष्ठ', 'Home')},
    {id: 'shop', label: t('कलेक्शन', 'Shop')},
    {id: 'pricelist', label: t('दरपत्रक', 'Price List')},
    {id: 'galleries', label: t('गॅलरी', 'Galleries')},
    {id: 'account', label: t('खाते', 'Account')},
  ];

  const handleNav = (page: PageRoute) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const brandParts = settings.brandName.trim().split(/\s+/);
  const firstWord = brandParts[0] || settings.brandName;
  const restWords = brandParts.slice(1).join(' ');

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#FACC15] bg-[#7F1D1D]/95 text-[#FFFBEB] backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Mark (single-line Yellow & Black nameplate on Red) */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
          aria-label={settings.brandName}
        >
          <BrandLogo variant="header" />
          <span className="inline-flex items-center gap-1.5 rounded border border-[#0B0B0D] bg-[#FACC15] px-2 py-0.5 font-display text-sm font-bold tracking-[0.06em] uppercase sm:text-lg">
            <span className="rounded-sm bg-[#0B0B0D] px-1.5 py-0.5 text-[#FDE047]">
              {firstWord}
            </span>
            {restWords && <span className="text-[#0B0B0D]">{restWords}</span>}
          </span>
        </button>

        {/* Zone 2: 5 Single-Line Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#FEF9C3]">
          {navItems.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'font-bold text-[#FDE047]' : 'hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute right-0 bottom-0 left-0 h-0.5 bg-[#FACC15]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Wishlist + Shopping Bag + Mobile Drawer Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenWishlist}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#FACC15]/70 bg-[#0B0B0D] px-2.5 py-2 text-xs font-semibold text-[#FDE047] transition-colors hover:border-[#FDE047] whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={t('विशलिस्ट उघडा', 'Open wishlist')}
          >
            <Heart className={`h-4 w-4 ${wishlistCount > 0 ? 'fill-[#FACC15] text-[#FACC15]' : ''}`} />
            <span className="tabular-nums">{wishlistCount}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-md border border-[#0B0B0D] bg-[#FACC15] px-3.5 py-2 text-xs font-bold text-[#0B0B0D] transition-colors hover:bg-[#FDE047] whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={t('शॉपिंग बॅग उघडा', 'Open shopping bag')}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>{t('बॅग', 'Bag')}</span>
            <span className="tabular-nums">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#FACC15]/60 bg-[#0B0B0D] text-[#FDE047] md:hidden cursor-pointer"
            aria-label={t('मेनू उघडा', 'Toggle menu')}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#FACC15]/40 bg-[#7F1D1D] px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm font-semibold cursor-pointer ${
                    active
                      ? 'bg-[#FACC15] text-[#0B0B0D]'
                      : 'text-[#FEF9C3] hover:bg-black/20'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
            <div className="mt-2 grid grid-cols-3 gap-1.5 border-t border-[#FACC15]/25 pt-2">
              <button
                type="button"
                onClick={() => handleNav('orders')}
                className="rounded-md px-2.5 py-2 text-left text-xs font-medium text-[#FEF9C3] hover:bg-black/20 cursor-pointer"
              >
                {t('माझ्या ऑर्डर्स', 'Orders')}
              </button>
              <button
                type="button"
                onClick={() => handleNav('contact')}
                className="rounded-md px-2.5 py-2 text-left text-xs font-medium text-[#FEF9C3] hover:bg-black/20 cursor-pointer"
              >
                {t('संपर्क', 'Contact')}
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="rounded-md border border-[#FACC15] bg-[#0B0B0D] px-2.5 py-2 text-center text-xs font-bold text-[#FDE047] cursor-pointer"
              >
                {lang === 'mr' ? 'English' : 'मराठी'}
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
