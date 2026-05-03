import React, { useState } from "react";
import { api } from "../lib/api";
import { useI18n } from "../i18n";
import { Check, Loader2 } from "lucide-react";

const TIMES = [
  "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30",
];

const todayStr = () => new Date().toISOString().split("T")[0];

export default function ReservationForm() {
  const { t } = useI18n();
  const [form, setForm] = useState({
    name: "", email: "", phone: "",
    date: todayStr(), time: "19:00", party_size: 2,
    occasion: "", requests: "",
  });
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errMsg, setErrMsg] = useState("");

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setStatus("loading"); setErrMsg("");
    try {
      await api.post("/reservations", { ...form, party_size: Number(form.party_size) });
      setStatus("success");
      setForm({ name: "", email: "", phone: "", date: todayStr(), time: "19:00", party_size: 2, occasion: "", requests: "" });
    } catch (err) {
      setStatus("error");
      setErrMsg(err?.response?.data?.detail || t.reserve.error);
    }
  };

  return (
    <section id="reserve" data-testid="reservation-section" className="py-24 md:py-32 bg-charcoal border-t border-white/5">
      <div className="max-w-6xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-4 mb-6">
              <span className="brass-rule" />
              <span className="text-xs uppercase tracking-[0.35em] text-brass">{t.reserve.eyebrow}</span>
            </div>
            <h2 className="font-serif text-white text-4xl md:text-5xl leading-[1.05] tracking-tight mb-6">{t.reserve.title}</h2>
            <p className="text-white/60 text-base leading-relaxed">{t.reserve.sub}</p>

            <div className="mt-12 pt-8 border-t border-white/10 space-y-3">
              <div className="text-xs uppercase tracking-[0.2em] text-white/40">{t.footer.contact}</div>
              <a href="tel:+31402668000" className="block text-white text-lg hover:text-brass transition-colors" data-testid="phone-link">+31 (0)40 266 8000</a>
              <a href="mailto:info@delichttoren.nl" className="block text-white/70 text-sm hover:text-brass transition-colors">info@delichttoren.nl</a>
            </div>
          </div>

          <form onSubmit={submit} data-testid="reservation-form" className="lg:col-span-8 bg-charcoal-surface p-8 md:p-12 border border-white/5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
              <Field label={t.reserve.name} testid="res-name">
                <input required value={form.name} onChange={update("name")} className={inputCls} data-testid="res-name-input" />
              </Field>
              <Field label={t.reserve.email} testid="res-email">
                <input required type="email" value={form.email} onChange={update("email")} className={inputCls} data-testid="res-email-input" />
              </Field>
              <Field label={t.reserve.phone} testid="res-phone">
                <input required type="tel" value={form.phone} onChange={update("phone")} className={inputCls} data-testid="res-phone-input" />
              </Field>
              <Field label={t.reserve.party} testid="res-party">
                <input required type="number" min="1" max="30" value={form.party_size} onChange={update("party_size")} className={inputCls} data-testid="res-party-input" />
              </Field>
              <Field label={t.reserve.date} testid="res-date">
                <input required type="date" min={todayStr()} value={form.date} onChange={update("date")} className={inputCls} data-testid="res-date-input" />
              </Field>
              <Field label={t.reserve.time} testid="res-time">
                <select value={form.time} onChange={update("time")} className={inputCls + " bg-charcoal-surface"} data-testid="res-time-input">
                  {TIMES.map((t) => <option key={t} value={t} className="bg-charcoal-surface">{t}</option>)}
                </select>
              </Field>
              <Field label={t.reserve.occasion} testid="res-occasion" full>
                <input value={form.occasion} onChange={update("occasion")} className={inputCls} data-testid="res-occasion-input" />
              </Field>
              <Field label={t.reserve.requests} testid="res-requests" full>
                <textarea rows={3} value={form.requests} onChange={update("requests")} className={inputCls + " resize-none"} data-testid="res-requests-input" />
              </Field>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <button
                type="submit"
                data-testid="reservation-submit-button"
                disabled={status === "loading"}
                className="bg-brass text-charcoal px-10 py-4 text-xs uppercase tracking-[0.25em] font-semibold hover:bg-brass-light transition-colors disabled:opacity-60 inline-flex items-center gap-2"
              >
                {status === "loading" && <Loader2 size={14} className="animate-spin" />}
                {t.reserve.submit}
              </button>
              {status === "success" && (
                <div data-testid="reservation-success" className="flex items-center gap-2 text-brass text-sm">
                  <Check size={16} /> {t.reserve.success}
                </div>
              )}
              {status === "error" && (
                <div data-testid="reservation-error" className="text-red-400 text-sm">{errMsg}</div>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

const inputCls = "w-full bg-transparent border-b border-white/15 px-0 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-brass transition-colors text-base";

function Field({ label, children, full, testid }) {
  return (
    <label data-testid={testid} className={`block ${full ? "md:col-span-2" : ""}`}>
      <span className="block text-xs uppercase tracking-[0.25em] text-white/50 mb-2">{label}</span>
      {children}
    </label>
  );
}
