import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useI18n } from "../i18n";

const FOOD_IMG = "https://static.prod-images.emergentagent.com/jobs/84656b5b-482b-4c1d-9105-b370a55a3cc2/images/18f3eea48eecccd36a005e4a206cd0f07e3e9cd36bb2c4feaad4152b6431fb11.png";

const ORDER = ["lunch_classics", "flatbreads", "burgers", "salads", "grill", "sides", "kids", "three_course"];

function priceLabel(p) {
  return p === 0 ? "" : `€ ${p.toFixed(2)}`;
}

export default function MenuSection() {
  const { t, lang } = useI18n();
  const [items, setItems] = useState([]);
  const [active, setActive] = useState("lunch_classics");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/menu").then((r) => { setItems(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const cats = ORDER.filter((c) => items.some((i) => i.category === c));
  const filtered = items.filter((i) => i.category === active);

  return (
    <section id="menu" data-testid="menu-section" className="py-24 md:py-32 bg-charcoal-surface border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-16">
          <div>
            <div className="flex items-center gap-4 mb-6">
              <span className="brass-rule" />
              <span className="text-xs uppercase tracking-[0.35em] text-brass">{t.menu.eyebrow}</span>
            </div>
            <h2 className="font-serif text-white text-4xl md:text-6xl leading-none tracking-tight">{t.menu.title}</h2>
            <p className="text-white/50 mt-4 text-sm uppercase tracking-[0.2em]">{t.menu.lunchHours}</p>
          </div>
          <div className="text-xs uppercase tracking-[0.2em] text-white/40">{t.menu.vLegend}</div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-12 border-b border-white/10 pb-4 overflow-x-auto" data-testid="menu-tabs">
          {cats.map((c) => (
            <button
              key={c}
              data-testid={`menu-tab-${c}`}
              onClick={() => setActive(c)}
              className={`px-5 py-2 text-xs uppercase tracking-[0.25em] whitespace-nowrap transition-all ${
                active === c
                  ? "text-brass border-b-2 border-brass -mb-[18px] pb-3"
                  : "text-white/50 hover:text-white border-b-2 border-transparent -mb-[18px] pb-3"
              }`}
            >
              {t.menu.categories[c] || c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7" data-testid="menu-items">
            {loading && <div className="text-white/50 text-sm">{t.common.loading}</div>}
            {!loading && filtered.length === 0 && <div className="text-white/40 text-sm">—</div>}
            <ul className="space-y-7">
              {filtered.map((it) => {
                const name = lang === "nl" ? it.name_nl : it.name_en;
                const desc = lang === "nl" ? it.description_nl : it.description_en;
                return (
                  <li key={it.id} data-testid={`menu-item-${it.id}`} className="group">
                    <div className="flex items-baseline">
                      <h3 className="font-serif text-white text-xl md:text-2xl tracking-tight">
                        {name}
                        {it.tags?.map((tag) => (
                          <span key={tag} className="ml-3 text-xs uppercase tracking-[0.2em] text-brass align-middle">
                            ({tag})
                          </span>
                        ))}
                      </h3>
                      <span className="dot-leader" />
                      <span className="font-sans text-brass text-sm tabular-nums whitespace-nowrap">
                        {priceLabel(it.price)}
                      </span>
                    </div>
                    {desc && <p className="mt-1 text-white/55 text-sm italic">{desc}</p>}
                  </li>
                );
              })}
            </ul>

            {active === "three_course" && (
              <div className="mt-12 p-8 border border-brass/30 bg-charcoal">
                <div className="text-xs uppercase tracking-[0.3em] text-brass mb-2">{t.menu.threeCoursePrice}</div>
                <p className="text-white/60 text-sm">{lang === "nl" ? "Kies één gerecht per gang." : "Choose one dish per course."}</p>
              </div>
            )}
            {active !== "three_course" && (
              <div className="mt-12 p-6 border-l-2 border-brass bg-charcoal">
                <p className="text-white/70 text-sm">{t.menu.twoCourse}</p>
              </div>
            )}
            <p className="mt-8 text-xs uppercase tracking-[0.25em] text-white/40">{t.menu.allergyNote}</p>
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-28 aspect-[4/5] overflow-hidden">
              <img src={FOOD_IMG} alt="Specialty dish" className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105" loading="lazy" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
