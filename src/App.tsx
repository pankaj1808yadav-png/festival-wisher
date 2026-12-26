import { Globe, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { AdUnit } from './components/AdUnit';
import { CookieConsent } from './components/CookieConsent';
import { FestivalAmbientEffect } from './components/FestivalAmbientEffect';
import { SearchModal } from './components/SearchModal';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { AdminPage } from './pages/AdminPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { CardsPage } from './pages/CardsPage';
import { FestivalsPage } from './pages/FestivalsPage';
import { GamesPage } from './pages/GamesPage';
import { HomePage } from './pages/HomePage';
import { IdeasPage } from './pages/IdeasPage';
import { LegalPage } from './pages/LegalPage';
import { StoriesPage } from './pages/StoriesPage';
import { SurprisesPage } from './pages/SurprisesPage';
import { UpcomingPage } from './pages/UpcomingPage';
import { WishesPage } from './pages/WishesPage';

function PlatformShell() {
  const {
    currentPath,
    navigate,
    lang,
    toggleLang,
    theme,
    toggleTheme,
    setSearchOpen,
    effectiveFestival,
    effectiveSource,
    visitorPreviewSlug,
    setVisitorPreviewSlug,
  } = usePlatform();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', hi: 'सरप्राइज़', en: 'Surprises' },
    { path: '/stories', hi: 'कहानियाँ', en: 'Stories' },
    { path: '/wishes', hi: 'शुभकामनाएँ', en: 'Wishes' },
    { path: '/games', hi: 'गेम्स', en: 'Games' },
  ];

  const isRootShowingSurprises =
    !effectiveFestival || effectiveFestival.slug === 'christmas';

  const renderRoute = () => {
    const clean = currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '');
    if (clean === '/') return isRootShowingSurprises ? <SurprisesPage /> : <HomePage />;
    if (clean === '/home') return <HomePage />;
    if (clean === '/festivals') return <FestivalsPage />;
    if (clean.startsWith('/festivals/')) return <FestivalsPage slug={clean.slice('/festivals/'.length)} />;
    if (clean === '/upcoming') return <UpcomingPage />;
    if (clean === '/cards') return <CardsPage />;
    if (clean === '/ideas') return <IdeasPage />;
    if (clean === '/stories') return <StoriesPage />;
    if (clean.startsWith('/stories/')) return <StoriesPage slug={clean.slice('/stories/'.length)} />;
    if (clean === '/articles') return <ArticlesPage />;
    if (clean.startsWith('/articles/')) return <ArticlesPage slug={clean.slice('/articles/'.length)} />;
    if (clean === '/wishes') return <WishesPage />;
    if (clean === '/games') return <GamesPage />;
    if (clean === '/surprises') return <SurprisesPage />;
    if (clean === '/about') return <LegalPage page="about" />;
    if (clean === '/contact') return <LegalPage page="contact" />;
    if (clean === '/privacy-policy') return <LegalPage page="privacy-policy" />;
    if (clean === '/terms') return <LegalPage page="terms" />;
    if (clean === '/disclaimer') return <LegalPage page="disclaimer" />;
    if (clean === '/cookie-policy') return <LegalPage page="cookie-policy" />;
    if (clean === '/admin' || clean === '/admin/login') return <AdminPage />;
    return isRootShowingSurprises ? <SurprisesPage /> : <HomePage />;
  };

  const handleNav = (to: string) => {
    setMobileMenuOpen(false);
    navigate(to);
  };

  const cleanPath = currentPath === '/' ? '/' : currentPath.replace(/\/+$/, '');
  const showingSurprisesView =
    cleanPath === '/surprises' || (cleanPath === '/' && isRootShowingSurprises);
  const showAmbient =
    Boolean(effectiveFestival?.enabledFeatures?.ambientEffect) &&
    effectiveFestival?.theme?.ambientEffect !== 'none' &&
    !showingSurprisesView &&
    cleanPath !== '/games' &&
    cleanPath !== '/admin' &&
    cleanPath !== '/admin/login';

  return (
    <div className="relative flex min-h-screen flex-col festival-bg-page text-[#14221A] dark:text-[#F8F5EE] transition-colors duration-300">
      {showAmbient && effectiveFestival && (
        <FestivalAmbientEffect effect={effectiveFestival.theme.ambientEffect} enabled={showAmbient} />
      )}

      {/* Optional subtle visitor theme preview exit bar */}
      {visitorPreviewSlug && (
        <div
          className="relative z-40 border-b border-black/20 px-4 py-1.5 text-center text-[11px] font-medium text-white"
          style={{
            backgroundColor: effectiveFestival ? effectiveFestival.accentColor : '#14221A',
            backgroundImage: 'linear-gradient(rgba(0,0,0,0.38), rgba(0,0,0,0.38))',
          }}
        >
          <span>
            {lang === 'hi'
              ? `आप अभी ${effectiveFestival ? effectiveFestival.name.hi : 'सामान्य थीम'} का पर्सनल प्रीव्यू देख रहे हैं।`
              : `Previewing ${effectiveFestival ? effectiveFestival.name.en : 'Default theme'} locally (only for you).`}
          </span>
          <button
            type="button"
            onClick={() => setVisitorPreviewSlug(null)}
            className="ml-3 underline font-semibold cursor-pointer"
          >
            {lang === 'hi' ? 'ऑटो मोड पर लौटें' : 'Reset to live auto'}
          </button>
        </div>
      )}

      {/* Clean 3-Zone Top Bar */}
      <header
        className="sticky top-0 z-30 border-b border-[#14221A]/10 dark:border-white/12 festival-bg-header backdrop-blur-sm transition-colors duration-300"
        style={effectiveFestival ? { borderBottomColor: `${effectiveFestival.accentColor}40` } : undefined}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-3">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="flex items-center gap-2 font-display text-lg font-bold tracking-tight text-[#14221A] dark:text-[#F8F5EE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Festival Wisher</span>
            {effectiveFestival && (
              <span
                className="hidden lg:inline-block h-2 w-2 rounded-full"
                title={`${effectiveFestival.name.en} (${effectiveSource})`}
                style={{ backgroundColor: effectiveFestival.accentColor }}
              />
            )}
          </button>

          {/* Zone 2: 4 concise single-line links (Festivals stays strictly automatic) */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-6 text-sm font-medium text-[#43574B] dark:text-[#C2D1C5]">
            {navItems.map((item) => {
              const active =
                item.path === '/'
                  ? currentPath === '/' || currentPath === '/surprises'
                  : currentPath === item.path || currentPath.startsWith(`${item.path}/`);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'festival-accent-text font-semibold'
                      : 'hover:text-[#14221A] dark:hover:text-[#F8F5EE]'
                  }`}
                >
                  {lang === 'hi' ? item.hi : item.en}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Compact Utilities (Search, HI/EN, Theme, Mobile Menu) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search site"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#14221A]/12 dark:border-[#F8F5EE]/15 text-[#14221A] dark:text-[#F8F5EE] hover:border-[#EAB308] cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Switch language between Hindi and English"
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#14221A]/12 dark:border-[#F8F5EE]/15 px-2.5 text-xs font-semibold text-[#14221A] dark:text-[#F8F5EE] hover:border-[#EAB308] whitespace-nowrap cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
              {lang === 'hi' ? 'EN' : 'हिंदी'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#14221A]/12 dark:border-[#F8F5EE]/15 text-[#14221A] dark:text-[#F8F5EE] hover:border-[#EAB308] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#14221A]/12 dark:border-[#F8F5EE]/15 text-[#14221A] dark:text-[#F8F5EE] md:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav className="border-t border-[#14221A]/10 dark:border-[#F8F5EE]/10 festival-bg-header px-5 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#14221A] dark:text-[#F8F5EE] hover:bg-black/5 dark:hover:bg-white/10"
                >
                  {lang === 'hi' ? item.hi : item.en}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleNav('/upcoming')}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#14221A] dark:text-[#F8F5EE] hover:bg-black/5 dark:hover:bg-white/10"
              >
                {lang === 'hi' ? 'आने वाले त्योहार (काउंटडाउन)' : 'Upcoming Countdowns'}
              </button>
              <button
                type="button"
                onClick={() => handleNav('/cards')}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#14221A] dark:text-[#F8F5EE] hover:bg-black/5 dark:hover:bg-white/10"
              >
                {lang === 'hi' ? 'ग्रीटिंग कार्ड मेकर' : 'Greeting Card Maker'}
              </button>
              <button
                type="button"
                onClick={() => handleNav('/ideas')}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#14221A] dark:text-[#F8F5EE] hover:bg-black/5 dark:hover:bg-white/10"
              >
                {lang === 'hi' ? 'सेलिब्रेशन आइडियाज़' : 'Celebration Ideas'}
              </button>
              <button
                type="button"
                onClick={() => handleNav('/articles')}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#14221A] dark:text-[#F8F5EE] hover:bg-black/5 dark:hover:bg-white/10"
              >
                {lang === 'hi' ? 'आइडियाज़ और गाइड्स' : 'Articles & Guides'}
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="relative z-20 flex-1">{renderRoute()}</main>

      {/* Footer-adjacent AdSense slot (hidden unless configured) */}
      <AdUnit placement="footerAdjacent" className="relative z-20 px-5" />

      {/* Platform Footer */}
      <footer
        className="relative z-20 border-t border-[#14221A]/10 dark:border-white/12 festival-bg-footer px-5 py-12 transition-colors duration-300"
        style={effectiveFestival ? { borderTopColor: `${effectiveFestival.accentColor}40` } : undefined}
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 sm:grid-cols-3 text-sm">
          <div>
            <p className="font-display text-lg font-bold text-[#14221A] dark:text-[#F8F5EE]">Festival Wisher</p>
            <p className="mt-2 text-xs leading-relaxed text-[#43574B] dark:text-[#C2D1C5]">
              मेरी तरफ से <strong>Pankaj Yadav</strong> · Year-round festival stories, wishes, guides, free games, and interactive surprises.
            </p>
            <p className="mt-2 text-xs text-[#43574B] dark:text-[#C2D1C5]">
              <a href="mailto:panku20002@gmail.com" className="hover:underline">
                panku20002@gmail.com
              </a>
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#14221A] dark:text-[#F8F5EE]">Explore</p>
            <ul className="mt-3 space-y-2 text-xs text-[#43574B] dark:text-[#C2D1C5]">
              <li><button type="button" onClick={() => handleNav('/')} className="hover:underline cursor-pointer">Santa Surprise</button></li>
              <li><button type="button" onClick={() => handleNav('/home')} className="hover:underline cursor-pointer">Festival Home</button></li>
              <li><button type="button" onClick={() => handleNav('/upcoming')} className="hover:underline cursor-pointer">Upcoming Countdowns</button></li>
              <li><button type="button" onClick={() => handleNav('/cards')} className="hover:underline cursor-pointer">Greeting Card Maker</button></li>
              <li><button type="button" onClick={() => handleNav('/ideas')} className="hover:underline cursor-pointer">Celebration Ideas</button></li>
              <li><button type="button" onClick={() => handleNav('/stories')} className="hover:underline cursor-pointer">Stories (20)</button></li>
              <li><button type="button" onClick={() => handleNav('/articles')} className="hover:underline cursor-pointer">Guides &amp; DIY (20)</button></li>
              <li><button type="button" onClick={() => handleNav('/wishes')} className="hover:underline cursor-pointer">Wishes &amp; Cards</button></li>
              <li><button type="button" onClick={() => handleNav('/games')} className="hover:underline cursor-pointer">Free Mini-Games (7)</button></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#14221A] dark:text-[#F8F5EE]">Legal</p>
            <ul className="mt-3 space-y-2 text-xs text-[#43574B] dark:text-[#C2D1C5]">
              <li><button type="button" onClick={() => handleNav('/about')} className="hover:underline cursor-pointer">About Us</button></li>
              <li><button type="button" onClick={() => handleNav('/contact')} className="hover:underline cursor-pointer">Contact Us</button></li>
              <li><button type="button" onClick={() => handleNav('/privacy-policy')} className="hover:underline cursor-pointer">Privacy Policy</button></li>
              <li><button type="button" onClick={() => handleNav('/terms')} className="hover:underline cursor-pointer">Terms &amp; Conditions</button></li>
              <li><button type="button" onClick={() => handleNav('/disclaimer')} className="hover:underline cursor-pointer">Disclaimer</button></li>
              <li><button type="button" onClick={() => handleNav('/cookie-policy')} className="hover:underline cursor-pointer">Cookie Policy</button></li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-6xl border-t border-[#14221A]/10 dark:border-white/10 pt-6 text-center text-xs text-[#43574B] dark:text-[#C2D1C5]">
          © 2026 Festival Wisher · Created by Pankaj Yadav (मेरी तरफ से Pankaj Yadav)
        </div>
      </footer>

      <SearchModal />
      <CookieConsent />
    </div>
  );
}

export default function App() {
  return (
    <PlatformProvider>
      <PlatformShell />
    </PlatformProvider>
  );
}
