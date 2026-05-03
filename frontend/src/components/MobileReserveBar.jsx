import React, { useState, useEffect } from "react";
import { useI18n } from "../i18n";
import { CalendarCheck } from "lucide-react";

export default function MobileReserveBar() {
  const { t } = useI18n();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 500);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      data-testid="mobile-reserve-bar"
      className={`md:hidden fixed bottom-0 left-0 right-0 z-40 bg-charcoal/95 backdrop-blur-xl border-t border-white/10 px-4 py-3 flex items-center gap-3 transition-transform duration-500 ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="flex-1 min-w-0">
        <div className="text-[10px] uppercase tracking-[0.25em] text-brass">{t.mobileBar.eyebrow}</div>
        <div className="text-sm text-white truncate">{t.mobileBar.sub}</div>
      </div>
      <a
        href="#reserve"
        data-testid="mobile-reserve-bar-cta"
        className="flex-shrink-0 bg-brass text-charcoal px-5 py-3 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-brass-light transition-colors inline-flex items-center gap-2"
      >
        <CalendarCheck size={14} />
        {t.mobileBar.cta}
      </a>
    </div>
  );
}
