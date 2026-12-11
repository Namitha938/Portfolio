import { useState, useEffect, useRef, useCallback } from 'react';
import { Download, Menu, X, Sun, Moon } from 'lucide-react';
import { navItems, personalInfo } from '../data/portfolio';
import ThemeToast, { type ToastMessage } from './ThemeToast';

export default function Navbar() {
  const [activeSection, setActiveSection] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const [themeToast, setThemeToast] = useState<ToastMessage | null>(null);
  const [isLightMode, setIsLightMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('theme') === 'light';
  });

  const dismissToast = useCallback(() => setThemeToast(null), []);

  const toggleTheme = () => {
    setIsLightMode((prev) => {
      const next = !prev;
      setThemeToast(
        next
          ? {
              id: Date.now(),
              emoji: '☀️',
              title: 'Flashbang Warning!',
              description: 'Light mode activated. Brave choice — hope your sunglasses are ready!',
            }
          : {
              id: Date.now(),
              emoji: '🌙',
              title: 'Back to the Dark Side',
              description: 'Cosmic dark mode restored. Your eyes thank you.',
            }
      );
      return next;
    });
  };

  useEffect(() => {
    const root = document.documentElement;
    if (isLightMode) {
      root.classList.add('light');
      localStorage.setItem('theme', 'light');
    } else {
      root.classList.remove('light');
      localStorage.setItem('theme', 'dark');
    }
  }, [isLightMode]);

  const navLinksRef = useRef<{ [key: string]: HTMLAnchorElement | null }>({});

  // Track active section on scroll
  useEffect(() => {
    let frame = 0;
    let currentSection = 'home';
    let currentScrolled = false;
    const handleScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const scrolled = window.scrollY > 20;
        if (scrolled !== currentScrolled) {
          currentScrolled = scrolled;
          setIsScrolled(scrolled);
        }
        const scrollPos = window.scrollY + 160;

        for (let i = navItems.length - 1; i >= 0; i--) {
          const item = navItems[i];
          const el = document.getElementById(item.id);
          if (el && el.offsetTop <= scrollPos) {
            if (currentSection !== item.id) {
              currentSection = item.id;
              setActiveSection(item.id);
            }
            break;
          }
        }
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Update sliding pill position whenever active section changes or window resizes
  useEffect(() => {
    const updateIndicator = () => {
      const activeEl = navLinksRef.current[activeSection];
      if (activeEl) {
        setIndicatorStyle({
          left: activeEl.offsetLeft,
          width: activeEl.offsetWidth,
          opacity: 1,
        });
      }
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeSection]);

  const handleNavClick = (id: string) => {
    setActiveSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-background/85 backdrop-blur-xl border-b border-border/80 shadow-card py-2.5'
          : 'bg-transparent border-b border-transparent py-4'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo */}
        <a
          href="#home"
          onClick={() => handleNavClick('home')}
          className="font-display text-base sm:text-lg font-bold tracking-tight transition-transform hover:scale-105 shrink-0"
        >
          {personalInfo.name} <span className="text-gradient">{personalInfo.lastName}</span>
        </a>

        {/* Desktop Animated Segmented Pill Slider Bar */}
        <div className="hidden xl:flex items-center">
          <div className="relative rounded-full border border-border/70 bg-secondary/35 p-1 backdrop-blur-md shadow-inner">
            {/* The Animated Sliding Pill Indicator */}
            <span
              aria-hidden="true"
              className="absolute top-1 bottom-1 rounded-full bg-gradient-brand shadow-glow transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]"
              style={{
                left: `${indicatorStyle.left}px`,
                width: `${indicatorStyle.width}px`,
                opacity: indicatorStyle.opacity,
              }}
            />

            {/* Nav Items */}
            <ul className="relative flex items-center gap-0.5">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <a
                      ref={(el) => (navLinksRef.current[item.id] = el)}
                      href={`#${item.id}`}
                      onClick={() => handleNavClick(item.id)}
                      className={`relative z-10 block rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'text-primary-foreground font-semibold'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* CTA, Theme Toggle & Mobile/Tablet Menu Toggle */}
        <div className="flex items-center gap-2">
          {/* Light / Dark Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isLightMode ? 'Switch to dark mode' : 'Switch to light mode'}
            title={isLightMode ? 'Switch to dark mode' : 'Switch to light mode'}
            className="rounded-full border border-border bg-secondary/35 p-2 text-foreground transition-all hover:border-primary/60 hover:bg-secondary hover:scale-105 active:scale-95 cursor-pointer"
          >
            {isLightMode ? (
              <Moon className="size-4 text-primary" />
            ) : (
              <Sun className="size-4 text-primary" />
            )}
          </button>

          {/* Direct Resume Download Button */}
          <a
            href={personalInfo.resumeUrl}
            download="Namitha_Singu_Resume.pdf"
            className="btn-shimmer hidden items-center gap-1.5 rounded-full bg-gradient-brand p-[1px] sm:inline-flex transition-transform hover:scale-105 active:scale-95 cursor-pointer shadow-sm"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground">
              <Download className="size-3.5 text-primary" /> Resume
            </span>
          </a>

          <button
            aria-label="Toggle menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="rounded-full border border-border p-2 xl:hidden text-foreground hover:bg-secondary/40 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="glass mx-4 mt-3 rounded-2xl p-4 xl:hidden animate-in fade-in slide-in-from-top-2 duration-200 border border-border">
          <ul className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => handleNavClick(item.id)}
                    className={`block rounded-xl px-4 py-2 text-sm transition-all ${
                      isActive
                        ? 'bg-gradient-brand text-primary-foreground font-semibold shadow-glow'
                        : 'text-muted-foreground hover:bg-secondary/40 hover:text-foreground'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
            <li className="pt-2 border-t border-border/60 mt-1">
              <a
                href={personalInfo.resumeUrl}
                download="Namitha_Singu_Resume.pdf"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-brand p-[1px] w-full cursor-pointer"
              >
                <span className="flex items-center justify-center gap-2 rounded-xl bg-background px-4 py-2.5 text-sm font-semibold w-full">
                  <Download className="size-4 text-primary" /> Download Resume (PDF)
                </span>
              </a>
            </li>
          </ul>
        </div>
      )}

      {/* Cheeky Light/Dark Mode Toast Notification */}
      <ThemeToast toast={themeToast} onDismiss={dismissToast} />
    </header>
  );
}
