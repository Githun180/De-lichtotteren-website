import React, { useState, useEffect } from "react";
import { useI18n } from "../i18n";
import { X, Sparkles } from "lucide-react";

export default function SeasonalBanner() {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem("lt_banner_dismissed_v1");
    if (!dismissed) setVisible(true);
  }, []);

  const close = () => {
    localStorage.setItem("lt_banner_dismissed_v1", "1");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      data-testid="seasonal-banner"
      className="relative z-[60] bg-brass text-charcoal"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold tracking-wide min-w-0">
          <Sparkles size={14} className="flex-shrink-0" />
          <span className="truncate">
            <span className="uppercase tracking-[0.2em] mr-2 hidden sm:inline">{t.banner.eyebrow}</span>
            {t.banner.message}
          </span>
          <a
            href="#reserve"
            data-testid="seasonal-banner-cta"
            className="hidden md:inline-flex items-center gap-1 underline underline-offset-4 decoration-charcoal/40 hover:decoration-charcoal whitespace-nowrap"
          >
            {t.banner.cta} →
          </a>
        </div>
        <button
          data-testid="seasonal-banner-close"
          onClick={close}
          aria-label="Dismiss"
          className="flex-shrink-0 p-1 hover:bg-charcoal/10 transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
