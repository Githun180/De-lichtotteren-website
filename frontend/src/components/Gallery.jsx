import React from "react";
import { useI18n } from "../i18n";

const IMGS = [
  "https://images.unsplash.com/photo-1526069631228-723c945bea6b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1ODR8MHwxfHNlYXJjaHwzfHx1cHNjYWxlJTIwaW5kdXN0cmlhbCUyMHJlc3RhdXJhbnQlMjBpbnRlcmlvciUyMHdhcm0lMjBsaWdodGluZ3xlbnwwfHx8fDE3Nzc3OTg0MzJ8MA&ixlib=rb-4.1.0&q=85",
  "https://images.unsplash.com/photo-1560089910-71cde6d046b2?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1ODR8MHwxfHNlYXJjaHw0fHx1cHNjYWxlJTIwaW5kdXN0cmlhbCUyMHJlc3RhdXJhbnQlMjBpbnRlcmlvciUyMHdhcm0lMjBsaWdodGluZ3xlbnwwfHx8fDE3Nzc3OTg0MzJ8MA&ixlib=rb-4.1.0&q=85",
  "https://images.unsplash.com/photo-1675670601305-3e04ec45430f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1MTN8MHwxfHNlYXJjaHwzfHxmaW5lJTIwZGluaW5nJTIwcGxhdGVkJTIwZm9vZCUyMGRhcmslMjBiYWNrZ3JvdW5kfGVufDB8fHx8MTc3Nzc5ODQzMnww&ixlib=rb-4.1.0&q=85",
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1559329007-40df8a9345d8?w=1200&auto=format&fit=crop&q=80",
];

export default function Gallery() {
  const { lang } = useI18n();
  return (
    <section id="gallery" data-testid="gallery-section" className="py-24 md:py-32 bg-charcoal-surface border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex items-end justify-between mb-12 flex-wrap gap-6">
          <div>
            <div className="flex items-center gap-4 mb-6">
              <span className="brass-rule" />
              <span className="text-xs uppercase tracking-[0.35em] text-brass">
                {lang === "nl" ? "Sfeer" : "Atmosphere"}
              </span>
            </div>
            <h2 className="font-serif text-white text-4xl md:text-5xl leading-[1.05] tracking-tight">
              {lang === "nl" ? "Een blik binnen." : "A glimpse inside."}
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-3 md:gap-4">
          <Tile src={IMGS[0]} className="col-span-12 md:col-span-7 aspect-[16/10]" testid="gallery-1" />
          <Tile src={IMGS[1]} className="col-span-6 md:col-span-5 aspect-[4/5]" testid="gallery-2" />
          <Tile src={IMGS[2]} className="col-span-6 md:col-span-3 aspect-square" testid="gallery-3" />
          <Tile src={IMGS[3]} className="col-span-6 md:col-span-4 aspect-square" testid="gallery-4" />
          <Tile src={IMGS[4]} className="col-span-12 md:col-span-5 aspect-[4/3]" testid="gallery-5" />
        </div>
      </div>
    </section>
  );
}

function Tile({ src, className, testid }) {
  return (
    <div className={`overflow-hidden ${className}`} data-testid={testid}>
      <img src={src} alt="" className="w-full h-full object-cover transition-transform duration-1000 hover:scale-110" loading="lazy" />
    </div>
  );
}
