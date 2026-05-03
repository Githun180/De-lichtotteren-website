import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { LogOut, Loader2, Trash2, Plus, Save } from "lucide-react";

const CATEGORIES = ["lunch_classics", "flatbreads", "burgers", "salads", "grill", "sides", "kids", "three_course"];

export default function Admin() {
  const [token, setToken] = useState(() => localStorage.getItem("lt_admin_token") || "");
  const [tab, setTab] = useState("reservations");

  if (!token) return <Login onSuccess={(t) => { localStorage.setItem("lt_admin_token", t); setToken(t); }} />;

  const logout = () => { localStorage.removeItem("lt_admin_token"); setToken(""); };

  return (
    <div className="min-h-screen bg-charcoal text-white">
      <header className="border-b border-white/5 px-6 md:px-12 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-serif italic text-brass text-base">Grand Café</span>
          <span className="w-px h-5 bg-white/20" />
          <span className="font-serif tracking-[0.25em] uppercase text-sm">de Lichttoren · Admin</span>
        </div>
        <button onClick={logout} data-testid="admin-logout" className="text-xs uppercase tracking-[0.25em] text-white/50 hover:text-brass flex items-center gap-2">
          <LogOut size={14} /> Logout
        </button>
      </header>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-10">
        <div className="flex gap-2 mb-10 border-b border-white/10">
          {[
            { k: "reservations", label: "Reserveringen" },
            { k: "menu", label: "Menu" },
            { k: "inquiries", label: "Group Events" },
          ].map((tabItem) => (
            <button
              key={tabItem.k}
              data-testid={`admin-tab-${tabItem.k}`}
              onClick={() => setTab(tabItem.k)}
              className={`px-5 py-3 text-xs uppercase tracking-[0.25em] -mb-px border-b-2 ${
                tab === tabItem.k ? "border-brass text-brass" : "border-transparent text-white/50 hover:text-white"
              }`}
            >
              {tabItem.label}
            </button>
          ))}
        </div>

        {tab === "reservations" && <Reservations />}
        {tab === "menu" && <MenuAdmin />}
        {tab === "inquiries" && <Inquiries />}
      </div>
    </div>
  );
}

function Login({ onSuccess }) {
  const [email, setEmail] = useState("admin@lichttoren.nl");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setErr("");
    try {
      const r = await api.post("/auth/login", { email, password });
      onSuccess(r.data.token);
    } catch {
      setErr("Invalid credentials");
    } finally { setLoading(false); }
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-charcoal px-6">
      <form onSubmit={submit} data-testid="admin-login-form" className="w-full max-w-md bg-charcoal-surface p-10 border border-white/5">
        <h1 className="font-serif text-3xl mb-8 text-white">Admin Login</h1>
        <label className="block mb-6">
          <span className="block text-xs uppercase tracking-[0.25em] text-white/50 mb-2">Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} required data-testid="admin-email-input" />
        </label>
        <label className="block mb-8">
          <span className="block text-xs uppercase tracking-[0.25em] text-white/50 mb-2">Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} required data-testid="admin-password-input" />
        </label>
        {err && <div className="mb-4 text-red-400 text-sm">{err}</div>}
        <button data-testid="admin-login-button" disabled={loading} className="w-full bg-brass text-charcoal py-4 text-xs uppercase tracking-[0.25em] font-semibold hover:bg-brass-light transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2">
          {loading && <Loader2 size={14} className="animate-spin" />} Sign in
        </button>
      </form>
    </div>
  );
}

function Reservations() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = () => api.get("/admin/reservations").then((r) => { setList(r.data); setLoading(false); }).catch(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    await api.patch(`/admin/reservations/${id}/status`, null, { params: { status } });
    load();
  };

  if (loading) return <div className="text-white/50">Loading…</div>;
  if (list.length === 0) return <div className="text-white/50 text-sm" data-testid="no-reservations">No reservations yet.</div>;

  return (
    <div className="overflow-x-auto" data-testid="reservations-list">
      <table className="w-full text-sm">
        <thead className="text-xs uppercase tracking-[0.25em] text-white/40">
          <tr><th className="text-left pb-4">Date</th><th className="text-left pb-4">Time</th><th className="text-left pb-4">Name</th><th className="text-left pb-4">Party</th><th className="text-left pb-4">Email</th><th className="text-left pb-4">Phone</th><th className="text-left pb-4">Status</th><th /></tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.id} className="border-t border-white/5">
              <td className="py-4">{r.date}</td><td>{r.time}</td><td>{r.name}</td><td>{r.party_size}</td>
              <td className="text-white/60">{r.email}</td><td className="text-white/60">{r.phone}</td>
              <td><span className={`text-xs uppercase tracking-[0.2em] ${r.status === "confirmed" ? "text-brass" : r.status === "cancelled" ? "text-red-400" : "text-white/50"}`}>{r.status}</span></td>
              <td className="text-right">
                <select value={r.status} onChange={(e) => setStatus(r.id, e.target.value)} className="bg-charcoal-surface border border-white/10 px-2 py-1 text-xs">
                  <option>pending</option><option>confirmed</option><option>cancelled</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Inquiries() {
  const [list, setList] = useState([]);
  useEffect(() => { api.get("/admin/group-inquiries").then((r) => setList(r.data)); }, []);
  if (list.length === 0) return <div className="text-white/50 text-sm">No inquiries yet.</div>;
  return (
    <div className="space-y-4" data-testid="inquiries-list">
      {list.map((i) => (
        <div key={i.id} className="bg-charcoal-surface border border-white/5 p-6">
          <div className="flex justify-between items-start gap-4 mb-2">
            <div className="font-serif text-lg">{i.name} <span className="text-white/40 text-sm">· {i.event_type} · {i.party_size} pax</span></div>
            <div className="text-xs uppercase tracking-[0.2em] text-white/40">{i.preferred_date || "—"}</div>
          </div>
          <div className="text-white/60 text-sm mb-3">{i.email} · {i.phone}</div>
          <p className="text-white/80 text-sm">{i.message}</p>
        </div>
      ))}
    </div>
  );
}

function MenuAdmin() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const load = () => api.get("/menu", { params: { active_only: false } }).then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const blank = { category: "lunch_classics", name_nl: "", name_en: "", description_nl: "", description_en: "", price: 0, tags: [], order: 0, active: true };

  const save = async (item) => {
    if (item.id) await api.put(`/admin/menu/${item.id}`, item);
    else await api.post("/admin/menu", item);
    setEditing(null); setCreating(false); load();
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    await api.delete(`/admin/menu/${id}`);
    load();
  };

  return (
    <div data-testid="menu-admin">
      <div className="flex justify-between items-center mb-6">
        <div className="text-white/60 text-sm">{items.length} items</div>
        <button onClick={() => { setCreating(true); setEditing({ ...blank }); }} data-testid="add-menu-item" className="bg-brass text-charcoal px-5 py-2 text-xs uppercase tracking-[0.25em] inline-flex items-center gap-2"><Plus size={14} /> Add</button>
      </div>

      {editing && <ItemForm item={editing} onSave={save} onCancel={() => { setEditing(null); setCreating(false); }} creating={creating} />}

      <div className="mt-6 space-y-2">
        {items.map((it) => (
          <div key={it.id} className="bg-charcoal-surface border border-white/5 px-5 py-4 flex items-center gap-4">
            <div className="text-xs uppercase tracking-[0.2em] text-brass w-40">{it.category}</div>
            <div className="flex-1">
              <div className="text-white">{it.name_nl}</div>
              <div className="text-white/40 text-xs">{it.name_en}</div>
            </div>
            <div className="text-brass tabular-nums">€ {it.price.toFixed(2)}</div>
            <button onClick={() => setEditing(it)} className="text-white/50 hover:text-brass text-xs uppercase tracking-[0.2em]">Edit</button>
            <button onClick={() => remove(it.id)} className="text-white/50 hover:text-red-400"><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ItemForm({ item, onSave, onCancel, creating }) {
  const [f, setF] = useState(item);
  const u = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === "number" ? Number(e.target.value) : e.target.value }));
  const submit = (e) => { e.preventDefault(); onSave({ ...f, tags: typeof f.tags === "string" ? f.tags.split(",").map((s) => s.trim()).filter(Boolean) : f.tags }); };
  return (
    <form onSubmit={submit} className="bg-charcoal-surface border border-brass/30 p-6 mb-4 grid grid-cols-2 gap-4">
      <label className="text-sm">Category
        <select value={f.category} onChange={u("category")} className={inputCls + " bg-charcoal-surface"}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="text-sm">Price
        <input type="number" step="0.01" value={f.price} onChange={u("price")} className={inputCls} />
      </label>
      <label className="text-sm">Name (NL) <input value={f.name_nl} onChange={u("name_nl")} className={inputCls} required /></label>
      <label className="text-sm">Name (EN) <input value={f.name_en} onChange={u("name_en")} className={inputCls} required /></label>
      <label className="text-sm col-span-2">Description (NL) <input value={f.description_nl} onChange={u("description_nl")} className={inputCls} /></label>
      <label className="text-sm col-span-2">Description (EN) <input value={f.description_en} onChange={u("description_en")} className={inputCls} /></label>
      <label className="text-sm">Tags (comma) <input value={Array.isArray(f.tags) ? f.tags.join(",") : f.tags} onChange={(e) => setF((s) => ({ ...s, tags: e.target.value }))} className={inputCls} placeholder="V, VG" /></label>
      <label className="text-sm">Order <input type="number" value={f.order} onChange={u("order")} className={inputCls} /></label>
      <div className="col-span-2 flex gap-3 mt-2">
        <button type="submit" className="bg-brass text-charcoal px-6 py-2 text-xs uppercase tracking-[0.25em] inline-flex items-center gap-2"><Save size={14} /> {creating ? "Create" : "Save"}</button>
        <button type="button" onClick={onCancel} className="border border-white/20 px-6 py-2 text-xs uppercase tracking-[0.25em] text-white/70">Cancel</button>
      </div>
    </form>
  );
}

const inputCls = "w-full bg-transparent border-b border-white/15 px-0 py-2 text-white focus:outline-none focus:border-brass mt-1 text-base";
