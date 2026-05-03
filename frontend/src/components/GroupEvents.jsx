import React, { useState } from "react";
import { api } from "../lib/api";
import { useI18n } from "../i18n";
import { Check, Loader2 } from "lucide-react";

const TYPES_NL = ["Privédiner", "Bedrijfsevent", "Verjaardag", "Bruiloft", "Borrel", "Anders"];
const TYPES_EN = ["Private dinner", "Corporate event", "Birthday", "Wedding", "Cocktail reception", "Other"];

export default function GroupEvents() {
  const { t, lang } = useI18n();
  const types = lang === "nl" ? TYPES_NL : TYPES_EN;
  const [form, setForm] = useState({
    name: "", email: "", phone: "", event_type: types[0], party_size: 12, preferred_date: "", message: "",
  });
  const [status, setStatus] = useState("idle");

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    try {
      await api.post("/group-inquiries", { ...form, party_size: Number(form.party_size) });
      setStatus("success");
      setForm({ name: "", email: "", phone: "", event_type: types[0], party_size: 12, preferred_date: "", message: "" });
    } catch {
      setStatus("error");
    }
  };

  return (
    <section id="events" data-testid="events-section" className="py-24 md:py-32 bg-charcoal border-t border-white/5">
      <div className="max-w-6xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-4 mb-6">
            <span className="brass-rule" />
            <span className="text-xs uppercase tracking-[0.35em] text-brass">{t.events.eyebrow}</span>
          </div>
          <h2 className="font-serif text-white text-4xl md:text-5xl leading-[1.05] tracking-tight mb-6">{t.events.title}</h2>
          <p className="text-white/60 text-base leading-relaxed">{t.events.sub}</p>
        </div>

        <form onSubmit={submit} data-testid="group-form" className="lg:col-span-7 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
            <Field label={t.events.name}><input required value={form.name} onChange={update("name")} className={inputCls} data-testid="group-name-input" /></Field>
            <Field label={t.events.email}><input required type="email" value={form.email} onChange={update("email")} className={inputCls} data-testid="group-email-input" /></Field>
            <Field label={t.events.phone}><input value={form.phone} onChange={update("phone")} className={inputCls} data-testid="group-phone-input" /></Field>
            <Field label={t.events.partySize}><input required type="number" min="2" value={form.party_size} onChange={update("party_size")} className={inputCls} data-testid="group-party-input" /></Field>
            <Field label={t.events.eventType}>
              <select value={form.event_type} onChange={update("event_type")} className={inputCls + " bg-charcoal-surface"} data-testid="group-type-input">
                {types.map((tt) => <option key={tt} value={tt} className="bg-charcoal-surface">{tt}</option>)}
              </select>
            </Field>
            <Field label={t.events.preferredDate}><input type="date" value={form.preferred_date} onChange={update("preferred_date")} className={inputCls} data-testid="group-date-input" /></Field>
            <Field label={t.events.message} full>
              <textarea required rows={4} value={form.message} onChange={update("message")} className={inputCls + " resize-none"} data-testid="group-message-input" />
            </Field>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <button type="submit" data-testid="group-submit-button" disabled={status === "loading"}
              className="border border-brass text-brass px-10 py-4 text-xs uppercase tracking-[0.25em] font-semibold hover:bg-brass hover:text-charcoal transition-colors disabled:opacity-60 inline-flex items-center gap-2">
              {status === "loading" && <Loader2 size={14} className="animate-spin" />}
              {t.events.submit}
            </button>
            {status === "success" && (
              <div data-testid="group-success" className="flex items-center gap-2 text-brass text-sm"><Check size={16} /> {t.events.success}</div>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}

const inputCls = "w-full bg-transparent border-b border-white/15 px-0 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-brass transition-colors text-base";
function Field({ label, children, full }) {
  return (
    <label className={`block ${full ? "md:col-span-2" : ""}`}>
      <span className="block text-xs uppercase tracking-[0.25em] text-white/50 mb-2">{label}</span>
      {children}
    </label>
  );
}
