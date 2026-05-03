import React from "react";
import { useI18n } from "../i18n";
import { Instagram, Facebook, MapPin, Phone, Mail } from "lucide-react";

const HOURS_NL = [
  ["Zondag", "10:00 — 21:00"],
  ["Maandag", "11:00 — 21:00"],
  ["Dinsdag", "11:00 — 22:00"],
  ["Woensdag", "11:00 — 22:00"],
  ["Donderdag", "11:00 — 23:00"],
  ["Vrijdag", "11:00 — 00:30"],
  ["Zaterdag", "10:00 — 00:30"],
];
const HOURS_EN = [
  ["Sunday", "10:00 — 21:00"],
  ["Monday", "11:00 — 21:00"],
  ["Tuesday", "11:00 — 22:00"],
  ["Wednesday", "11:00 — 22:00"],
  ["Thursday", "11:00 — 23:00"],
  ["Friday", "11:00 — 00:30"],
  ["Saturday", "10:00 — 00:30"],
];

export default function Footer() {
  const { t, lang } = useI18n();
  const hours = lang === "nl" ? HOURS_NL : HOURS_EN;
  return (
    <footer data-testid="site-footer" className="bg-charcoal border-t border-white/5 pt-24 md:pt-32 pb-10">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-5">
            <h3 className="font-serif text-white text-4xl md:text-5xl leading-[1.05] tracking-tight">
              Grand Café<br /><span className="text-brass italic">de Lichttoren</span>
            </h3>
            <p className="text-white/60 text-base mt-6 max-w-md">{t.footer.tagline}</p>
            <div className="flex items-center gap-4 mt-8">
              <a href="#" aria-label="Instagram" className="text-white/50 hover:text-brass transition-colors"><Instagram size={18} /></a>
              <a href="#" aria-label="Facebook" className="text-white/50 hover:text-brass transition-colors"><Facebook size={18} /></a>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="text-xs uppercase tracking-[0.3em] text-brass mb-5">{t.footer.hours}</div>
            <ul className="space-y-2 text-sm">
              {hours.map(([d, h]) => (
                <li key={d} className="flex justify-between text-white/70">
                  <span>{d}</span>
                  <span className="tabular-nums">{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <div className="text-xs uppercase tracking-[0.3em] text-brass mb-5">{t.footer.contact}</div>
            <ul className="space-y-4 text-sm text-white/70">
              <li className="flex gap-3"><MapPin size={16} className="text-brass mt-0.5 flex-shrink-0" /><span>{t.footer.addressLine}</span></li>
              <li className="flex gap-3"><Phone size={16} className="text-brass mt-0.5 flex-shrink-0" /><a href="tel:+31402668000" className="hover:text-brass">+31 (0)40 266 8000</a></li>
              <li className="flex gap-3"><Mail size={16} className="text-brass mt-0.5 flex-shrink-0" /><a href="mailto:info@delichttoren.nl" className="hover:text-brass">info@delichttoren.nl</a></li>
            </ul>
            <div className="mt-6 aspect-[16/9] overflow-hidden border border-white/10">
              <iframe
                title="map"
                src="https://www.google.com/maps?q=Lichttoren+6,+5611+BJ+Eindhoven&output=embed"
                className="w-full h-full grayscale opacity-80"
                loading="lazy"
              />
            </div>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-white/5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs uppercase tracking-[0.25em] text-white/40">{t.footer.rights}</p>
          <a href="/admin" data-testid="admin-link" className="text-xs uppercase tracking-[0.25em] text-white/30 hover:text-brass">{t.nav.admin}</a>
        </div>
      </div>
    </footer>
  );
}
