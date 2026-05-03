import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useI18n } from "../i18n";
import { Menu, X, Globe } from "lucide-react";

export default function Header() {
  const { t, lang, toggle } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const loc = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [loc.pathname]);

  const links = [
    { href: "#menu", label: t.nav.menu },
    { href: "#story", label: t.nav.story },
    { href: "#gallery", label: t.nav.gallery },
    { href: "#events", label: t.nav.events },
  ];

  return (
    <header
      data-testid="site-header"
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        scrolled ? "bg-charcoal/85 backdrop-blur-xl border-b border-white/5" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between h-20">
        <Link to="/" data-testid="logo-link" className="flex items-center gap-3 group">
          <span className="font-serif italic text-brass text-base md:text-lg tracking-wide">Grand Café</span>
          <span className="hidden sm:inline-block w-px h-5 bg-white/20" />
          <span className="font-serif text-white text-sm md:text-base tracking-[0.25em] uppercase">de Lichttoren</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-10">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              data-testid={`nav-${l.href.replace("#", "")}`}
              className="nav-link text-xs uppercase tracking-[0.25em] text-white/80 hover:text-white transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <button
            data-testid="lang-toggle"
            onClick={toggle}
            className="hidden sm:flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-white/70 hover:text-brass transition-colors"
            aria-label="Toggle language"
          >
            <Globe size={14} />
            <span className={lang === "nl" ? "text-brass" : ""}>NL</span>
            <span className="text-white/30">/</span>
            <span className={lang === "en" ? "text-brass" : ""}>EN</span>
          </button>

          <a
            href="#reserve"
            data-testid="header-reserve-btn"
            className="hidden md:inline-flex bg-brass text-charcoal px-6 py-3 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-brass-light transition-colors"
          >
            {t.nav.reserve}
          </a>

          <button
            data-testid="mobile-menu-toggle"
            className="lg:hidden text-white"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div data-testid="mobile-menu" className="lg:hidden bg-charcoal/95 backdrop-blur-xl border-t border-white/5 px-6 py-8 flex flex-col gap-6">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-white/80 text-sm uppercase tracking-[0.25em]">{l.label}</a>
          ))}
          <button onClick={toggle} data-testid="lang-toggle-mobile" className="text-left text-xs uppercase tracking-[0.25em] text-brass">
            {lang === "nl" ? "Switch to English" : "Schakel naar Nederlands"}
          </button>
          <a href="#reserve" className="bg-brass text-charcoal px-6 py-3 text-xs uppercase tracking-[0.2em] font-semibold text-center">
            {t.nav.reserve}
          </a>
        </div>
      )}
    </header>
  );
}
