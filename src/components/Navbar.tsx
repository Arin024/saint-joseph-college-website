import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  activeView: 'website' | 'portal';
  onNavigateView: (view: 'website' | 'portal') => void;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Programmes', href: '#programmes' },
  { label: 'Campus', href: '#facilities' },
  { label: 'Admissions', href: '#admissions' },
];

export function Navbar({ activeView, onNavigateView }: NavbarProps) {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    if (activeView !== 'website') {
      onNavigateView('website');
      setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Zone */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigateView('website');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0 min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2B5B] rounded"
        >
          <img
            src="./favicon-96x96.png"
            alt="Saint Joseph Advanced College Crest"
            width={36}
            height={36}
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0 rounded-full"
          />
          <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#0F2B5B] whitespace-nowrap truncate">
            Saint Joseph College
          </span>
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => handleLinkClick(item.href)}
              className="hover:text-[#0F2B5B] transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#15803D]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigateView(activeView === 'portal' ? 'website' : 'portal');
            }}
            className="px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-[#0F2B5B] text-white hover:bg-[#0B224D] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2B5B] cursor-pointer"
          >
            {activeView === 'portal'
              ? 'College Website'
              : user
              ? 'Open Portal'
              : 'Student Portal'}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2.5 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => handleLinkClick(item.href)}
                className="px-3 py-3 text-sm font-medium text-slate-700 hover:text-[#0F2B5B] hover:bg-slate-50 rounded-lg"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
