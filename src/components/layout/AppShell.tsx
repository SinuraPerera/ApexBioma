import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, UserRound, X } from 'lucide-react';
import { useI18n, type LanguageCode } from '../../i18n';
import { usePreferences } from '../../context/PreferencesContext';
import { OfflineIndicator } from '../pwa/OfflineIndicator';
import { useAuth } from '../../context/AuthContext';
import { AuthModal } from '../auth/AuthModal';

const LANGUAGES: Array<{ code: LanguageCode; label: string; name: string }> = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'si', label: 'සිං', name: 'Sinhala' },
  { code: 'ta', label: 'தமி', name: 'Tamil' },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t, language, setLanguage } = useI18n();
  const { prefs, toggleTheme } = usePreferences();
  const { account, openAuthModal } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileMenuOpen]);

  const primaryLinks = [
    { to: '/communication', label: t.nav.communicate },
    { to: '/anatomy', label: t.nav.anatomy },
    { to: '/biology', label: t.nav.biology },
    { to: '/academy', label: t.nav.academy },
    { to: '/ai-assistant', label: t.nav.aiAssistant },
    { to: '/pet-care', label: t.nav.petCare },
    { to: '/livestock', label: t.nav.livestock },
    { to: '/health-solutions', label: t.nav.solutions },
    { to: '/one-health', label: t.nav.oneHealth },
    { to: '/genetics', label: t.nav.genetics },
    { to: '/laboratory-research', label: t.nav.labResearch },
    { to: '/plant-agriculture', label: t.nav.plantAgriculture },
    { to: '/infectious-diseases', label: t.nav.infectiousDiseases },
    { to: '/pharmaceutical-research', label: t.nav.pharmaceuticalResearch },
    { to: '/bioinformatics', label: t.nav.bioinformatics },
    { to: '/sri-lanka-opportunities', label: t.nav.sriLankaOpportunities },
    { to: '/library', label: t.nav.references },
  ];

  const isActivePrefix = (to: string) =>
    location.pathname === to || location.pathname.startsWith(`${to}/`);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:px-4 focus:py-2 focus:rounded-lg btn-primary focus:text-sm focus:font-medium"
      >
        Skip to main content
      </a>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="site-header sticky top-0 z-40 backdrop-blur-md shadow-sm" style={{ backgroundColor: 'var(--bg-surface)', borderBottomColor: 'var(--border-default)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <Link
            to="/"
            aria-label={`${t.common.brandName} home`}
            className="h-10 shrink-0 flex items-center"
          >
            <img
              src="/logo.png"
              alt="ApexBioma"
              className="h-10 w-auto max-w-[180px] object-contain"
            />
          </Link>

          {/* Zone 2: Language and account controls */}
          <div className="flex items-center gap-2 shrink-0">
            {account ? (
              <Link
                to="/profile"
                className="hidden sm:inline-flex items-center gap-2 min-h-[36px] px-3 rounded-lg border text-xs font-semibold transition-all duration-200 hover:shadow-md"
                style={{ borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
              >
                <UserRound className="w-4 h-4" aria-hidden="true" />
                <span>{account.name}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('signin')}
                className="hidden sm:inline-flex items-center gap-2 min-h-[36px] px-3 rounded-lg border text-xs font-semibold transition-all duration-200 hover:shadow-md cursor-pointer"
                style={{ borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
              >
                <UserRound className="w-4 h-4" aria-hidden="true" />
                <span>Sign in</span>
              </button>
            )}
            <div
              role="group"
              aria-label="Language selector"
              className="inline-flex items-center p-1 rounded-lg transition-all duration-200"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)' }}
            >
              {LANGUAGES.map((item) => {
                const selected = language === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLanguage(item.code)}
                    aria-label={`Switch language to ${item.name}`}
                    aria-pressed={selected}
                    className={`min-h-[32px] min-w-[34px] px-2.5 py-1 text-xs font-semibold rounded-md transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                      selected ? 'shadow-md' : ''
                    }`}
                    style={{
                      backgroundColor: selected ? 'var(--accent-primary)' : 'transparent',
                      color: selected ? 'white' : 'var(--text-secondary)'
                    }}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="header-icon-button min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border transition-all duration-200 hover:shadow-md cursor-pointer"
              style={{ borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Full-width navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="All ApexBioma sections"
            className="border-t px-4 sm:px-6 lg:px-8 py-5 backdrop-blur-md"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
          >
            <div className="max-w-7xl mx-auto">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    Explore ApexBioma
                  </div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    All healthcare, biology, research, and care sections
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-lg cursor-pointer"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                {[
                  ...primaryLinks,
                  { to: '/care', label: t.nav.care },
                  { to: '/profile', label: t.nav.profile },
                  { to: '/settings', label: t.nav.settings },
                  { to: '/admin', label: t.nav.admin },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-3 min-h-[44px] rounded-lg text-sm font-medium transition-all duration-200 hover:shadow-sm"
                    style={{
                      backgroundColor: isActivePrefix(item.to) ? 'var(--bg-subtle)' : 'transparent',
                      color: isActivePrefix(item.to) ? 'var(--accent-primary)' : 'var(--text-primary)'
                    }}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              {!account && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal('signin');
                  }}
                  className="mt-4 w-full sm:w-auto px-4 py-2.5 min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  Sign in / Create account
                </button>
              )}
            </div>
          </nav>
        )}
      </header>

      <OfflineIndicator />
      <AuthModal />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>

      {/* Centered compact footer */}
      {location.pathname !== '/anatomy/explorer' && location.pathname !== '/communication/board' && (
      <footer className="mt-16 border-t" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--deep-space-blue)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 text-center">
          <div className="space-y-2">
            <Link
              to="/"
              className="inline-block text-2xl font-bold"
              style={{ color: 'var(--vanilla-custard)' }}
            >
              {t.common.brandName}
            </Link>
            <p className="text-sm" style={{ color: 'rgba(234, 226, 183, 0.72)' }}>
              {t.footer.missionNote}
            </p>
          </div>

          <nav aria-label="Footer navigation" className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm">
            <Link to="/" className="hover:text-[var(--sunflower-gold)] transition-colors" style={{ color: 'var(--vanilla-custard)' }}>Home</Link>
            <Link to="/biology" className="hover:text-[var(--sunflower-gold)] transition-colors" style={{ color: 'var(--vanilla-custard)' }}>{t.nav.biology}</Link>
            <Link to="/health-solutions" className="hover:text-[var(--sunflower-gold)] transition-colors" style={{ color: 'var(--vanilla-custard)' }}>{t.nav.solutions}</Link>
            <Link to="/library" className="hover:text-[var(--sunflower-gold)] transition-colors" style={{ color: 'var(--vanilla-custard)' }}>{t.nav.references}</Link>
            <Link to="/care" className="hover:text-[var(--sunflower-gold)] transition-colors" style={{ color: 'var(--vanilla-custard)' }}>{t.nav.care}</Link>
            <Link to="/profile" className="hover:text-[var(--sunflower-gold)] transition-colors" style={{ color: 'var(--vanilla-custard)' }}>{t.nav.profile}</Link>
            <Link to="/settings" className="hover:text-[var(--sunflower-gold)] transition-colors" style={{ color: 'var(--vanilla-custard)' }}>{t.nav.settings}</Link>
          </nav>

          <div className="mt-7 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 min-h-[36px] px-3 rounded-lg border text-xs font-medium transition-all duration-200 hover:shadow-md cursor-pointer"
              style={{ borderColor: 'rgba(234, 226, 183, 0.24)', color: 'var(--vanilla-custard)' }}
            >
              {prefs.theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4" style={{ color: 'var(--sunflower-gold)' }} aria-hidden="true" />
                  <span>{t.common.lightTheme}</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" style={{ color: 'var(--vanilla-custard)' }} aria-hidden="true" />
                  <span>{t.common.darkTheme}</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-8 pt-6 border-t" style={{ borderColor: 'rgba(234, 226, 183, 0.16)' }}>
            <p className="text-xs" style={{ color: 'rgba(234, 226, 183, 0.58)' }}>
              © {new Date().getFullYear()} {t.common.brandName}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
      )}
    </div>
  );
};
