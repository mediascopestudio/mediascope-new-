import { useEffect, useState } from "react";
import { collection, getDocs, doc, getDoc, setDoc, updateDoc, deleteDoc, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";
import { Site, NavItem, defaultSite, uid } from "../types";

function useSite() {
  const [site, setSite] = useState<Site | null>(null); const [msg, setMsg] = useState("");
  useEffect(() => { getDoc(doc(db, "settings", "site")).then(s => setSite({ ...defaultSite, ...(s.exists() ? (s.data() as Partial<Site>) : {}) })); }, []);
  const save = async (s: Site) => { await setDoc(doc(db, "settings", "site"), s); setSite(s); setMsg("Saved."); setTimeout(() => setMsg(""), 2500); };
  return { site, setSite, save, msg };
}

function NavList({ items, onChange }: { items: NavItem[]; onChange: (i: NavItem[]) => void }) {
  const upd = (id: string, p: Partial<NavItem>) => onChange(items.map(i => i.id === id ? { ...i, ...p } : i));
  const mv = (i: number, d: number) => { const b = [...items]; const j = i + d; if (j < 0 || j >= b.length) return; [b[i], b[j]] = [b[j], b[i]]; onChange(b); };
  return <ul className="navedit">{items.map((it, i) => <li key={it.id}>
    <div className="row"><input value={it.label} placeholder="Label" onChange={e => upd(it.id, { label: e.target.value })} />
      <input value={it.href} placeholder="/page-slug or https://…" onChange={e => upd(it.id, { href: e.target.value })} />
      <button onClick={() => mv(i, -1)}>Up</button><button onClick={() => mv(i, 1)}>Down</button>
      <button onClick={() => upd(it.id, { hidden: !it.hidden })}>{it.hidden ? "Show" : "Hide"}</button>
      <button onClick={() => upd(it.id, { children: [...it.children, { id: uid(), label: "New item", href: "/", children: [] }] })}>Add sub-item</button>
      <button onClick={() => confirm("Remove this menu item?") && onChange(items.filter(x => x.id !== it.id))}>Remove</button></div>
    {it.children.length > 0 && <NavList items={it.children} onChange={c => upd(it.id, { children: c })} />}</li>)}</ul>;
}

export function NavAdmin() {
  const { site, setSite, save, msg } = useSite(); if (!site) return <p>Loading…</p>;
  const add = (k: "nav" | "footerNav") => setSite({ ...site, [k]: [...site[k], { id: uid(), label: "New item", href: "/", children: [] }] });
  return <div><h1>Navigation</h1>{msg && <p className="ok">{msg}</p>}
    <h2>Main menu</h2><NavList items={site.nav} onChange={nav => setSite({ ...site, nav })} /><button onClick={() => add("nav")}>Add menu item</button>
    <h2>Footer menu</h2><NavList items={site.footerNav} onChange={footerNav => setSite({ ...site, footerNav })} /><button onClick={() => add("footerNav")}>Add footer item</button>
    <div className="row sticky"><button className="btn solid" onClick={() => save(site)}>Save navigation</button></div></div>;
}

export function SettingsAdmin() {
  const { site, setSite, save, msg } = useSite(); if (!site) return <p>Loading…</p>;
  const f = (k: keyof Site, label: string) => <label key={k}>{label}<input value={String(site[k])} onChange={e => setSite({ ...site, [k]: e.target.value })} /></label>;
  return <div><h1>Website settings</h1>{msg && <p className="ok">{msg}</p>}
    {f("name", "Website name")}{f("slogan", "Slogan")}{f("email", "General email")}{f("bookingsEmail", "Bookings email")}{f("instagram", "Instagram URL")}{f("banner", "Announcement banner (leave empty to hide)")}{f("footer", "Footer text")}
    <h2>AI Assistant</h2>
    <label className="check"><input type="checkbox" checked={site.aiEnabled} onChange={e => setSite({ ...site, aiEnabled: e.target.checked })} /> Enable public AI assistant</label>
    <p className="warn">No AI provider is configured yet, so no chatbot is shown to visitors, even when this is on. The chatbot will need a server-side function with your provider key set in Cloudflare.</p>
    <div className="row sticky"><button className="btn solid" onClick={() => save(site)}>Save settings</button></div></div>;
}

type Inq = { id: string; name: string; email: string; phone?: string; service?: string; date?: string; location?: string; budget?: string; message: string; status: string };
export function InquiriesAdmin() {
  const [list, setList] = useState<Inq[]>([]);
  const load = async () => setList((await getDocs(query(collection(db, "inquiries"), orderBy("createdAt", "desc")))).docs.map(d => ({ id: d.id, ...(d.data() as Omit<Inq, "id">) })));
  useEffect(() => { load(); }, []);
  return <div><h1>Inquiries</h1>{list.length === 0 && <p>No inquiries yet.</p>}
    {list.map(i => <fieldset key={i.id}><legend>{i.name} · {i.status}</legend>
      <p><a href={`mailto:${i.email}`}>{i.email}</a> {i.phone}</p><p>{[i.service, i.date, i.location, i.budget].filter(Boolean).join(" · ")}</p><p>{i.message}</p>
      <div className="row">{["read", "replied", "archived"].map(s => <button key={s} onClick={async () => { await updateDoc(doc(db, "inquiries", i.id), { status: s }); load(); }}>Mark {s}</button>)}
        <button onClick={async () => { if (confirm("Delete this inquiry?")) { await deleteDoc(doc(db, "inquiries", i.id)); load(); } }}>Delete</button></div></fieldset>)}</div>;
}
