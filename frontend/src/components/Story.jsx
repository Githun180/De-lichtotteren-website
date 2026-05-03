import React from "react";
import { useI18n } from "../i18n";

const STORY_IMG = "https://images.unsplash.com/photo-1526069631228-723c945bea6b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1ODR8MHwxfHNlYXJjaHwzfHx1cHNjYWxlJTIwaW5kdXN0cmlhbCUyMHJlc3RhdXJhbnQlMjBpbnRlcmlvciUyMHdhcm0lMjBsaWdodGluZ3xlbnwwfHx8fDE3Nzc3OTg0MzJ8MA&ixlib=rb-4.1.0&q=85";

export default function Story() {
  const { t } = useI18n();
  return (
    <section id="story" data-testid="story-section" className="py-24 md:py-40 bg-charcoal">
      <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
        <div className="lg:col-span-5 order-2 lg:order-1">
          <div className="flex items-center gap-4 mb-6">
            <span className="brass-rule" />
            <span className="text-xs uppercase tracking-[0.35em] text-brass">{t.story.eyebrow}</span>
          </div>
          <h2 className="font-serif text-white text-4xl md:text-5xl leading-[1.05] tracking-tight mb-8">
            {t.story.title}
          </h2>
          <p className="text-white/70 text-base md:text-lg leading-relaxed mb-6">{t.story.body1}</p>
          <p className="text-white/60 text-base md:text-lg leading-relaxed">{t.story.body2}</p>

          <div className="mt-12 grid grid-cols-3 gap-8 max-w-md">
            <div>
              <div className="font-serif text-brass text-3xl">1909</div>
              <div className="text-xs uppercase tracking-[0.2em] text-white/40 mt-1">Bouwjaar</div>
            </div>
            <div>
              <div className="font-serif text-brass text-3xl">4.1<span className="text-base">★</span></div>
              <div className="text-xs uppercase tracking-[0.2em] text-white/40 mt-1">Google</div>
            </div>
            <div>
              <div className="font-serif text-brass text-3xl">696+</div>
              <div className="text-xs uppercase tracking-[0.2em] text-white/40 mt-1">Reviews</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 order-1 lg:order-2 relative">
          <div className="aspect-[4/5] w-full overflow-hidden">
            <img
              src={STORY_IMG}
              alt="Lichttoren interior"
              className="w-full h-full object-cover transition-transform duration-1000 hover:scale-105"
              loading="lazy"
            />
          </div>
          <div className="absolute -bottom-6 -left-6 bg-brass text-charcoal px-8 py-4 hidden lg:block">
            <div className="text-xs uppercase tracking-[0.25em] font-semibold">Eindhoven · NL</div>
          </div>
        </div>
      </div>
    </section>
  );
}
