import React from "react";
import { useI18n } from "../i18n";

const HERO_IMG = "https://static.prod-images.emergentagent.com/jobs/84656b5b-482b-4c1d-9105-b370a55a3cc2/images/81b8703b8135e593fb3c4fde14e4091082a8c4a196c51a89c6cd26e47c8a5f88.png";

export default function Hero() {
  const { t } = useI18n();
  return (
    <section data-testid="hero" className="relative min-h-screen w-full overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center scale-105"
        style={{ backgroundImage: `url(${HERO_IMG})` }}
        aria-hidden
      />
      <div className="absolute inset-0 hero-overlay" aria-hidden />

      <div className="relative max-w-7xl mx-auto px-6 md:px-12 min-h-screen flex flex-col justify-end pb-24 md:pb-32">
        <div className="max-w-3xl">
          <div className="flex items-center gap-4 mb-8 reveal in" style={{ animationDelay: "0.1s" }}>
            <span className="brass-rule" />
            <span className="text-xs uppercase tracking-[0.35em] text-brass">{t.hero.eyebrow}</span>
          </div>

          <h1
            data-testid="hero-title"
            className="font-serif text-white text-5xl sm:text-6xl lg:text-7xl xl:text-8xl leading-[0.95] tracking-tight whitespace-pre-line mb-10"
          >
            {t.hero.title}
          </h1>

          <p className="text-white/70 text-base md:text-lg max-w-xl mb-12 leading-relaxed">{t.hero.sub}</p>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#reserve"
              data-testid="hero-reserve-btn"
              className="bg-brass text-charcoal px-10 py-4 text-xs uppercase tracking-[0.25em] font-semibold hover:bg-brass-light transition-colors"
            >
              {t.hero.cta}
            </a>
            <a
              href="#menu"
              data-testid="hero-menu-btn"
              className="border border-brass text-brass px-10 py-4 text-xs uppercase tracking-[0.25em] font-semibold hover:bg-brass hover:text-charcoal transition-colors"
            >
              {t.hero.secondary}
            </a>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="absolute bottom-6 right-6 md:right-12 hidden md:flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-white/40">
        <span>Scroll</span>
        <span className="w-12 h-px bg-white/30" />
      </div>
    </section>
  );
}
