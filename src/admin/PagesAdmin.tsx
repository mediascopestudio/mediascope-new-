import { useEffect, useState } from "react";
import { collection, getDocs, doc, setDoc, deleteDoc, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { Page, Section, SECTION_TYPES, uid } from "../types";
import { starterPages } from "../starter";

const move = <T,>(a: T[], i: number, d: number) => { const b = [...a]; const j = i + d; if (j < 0 || j >= b.length) return b; [b[i], b[j]] = [b[j], b[i]]; return b; };
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function PagesAdmin() {
  const [pages, setPages] = useState<Page[]>([]); const [cur, setCur] = useState<Page | null>(null); const [msg, setMsg] = useState("");
  const load = async () => setPages((await getDocs(collection(db, "pages"))).docs.map(d => d.data() as Page));
  useEffect(() => { load(); }, []);
  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 3000); };
  async function save(p: Page, status?: Page["status"]) {
    const next = { ...p, status: status ?? p.status, updatedAt: serverTimestamp() };
    await setDoc(doc(db, "pages", p.slug), next);
    await addDoc(collection(db, "pages", p.slug, "revisions"), { ...next, savedAt: serverTimestamp() });
    setCur({ ...p, status: next.status }); load(); flash(status === "published" ? "Published." : status === "draft" ? "Unpublished." : "Saved.");
  }
  if (!cur) return <div><h1>Pages</h1>{msg && <p className="ok">{msg}</p>}
    <form className="inline" onSubmit={e => { e.preventDefault(); const t = String(new FormData(e.currentTarget).get("t")); const slug = slugify(t);
      if (!slug) return; if (pages.some(p => p.slug === slug)) return flash("A page with that URL already exists.");
      setCur({ title: t, slug, description: "", status: "draft", sections: [] }); }}>
      <input name="t" placeholder="New page title" required /><button className="btn solid">Create page</button></form>
    <table><tbody>{[...pages, ...Object.values(starterPages).filter(sp => !pages.some(p => p.slug === sp.slug))].map(p => <tr key={p.slug}><td>{p.title}</td><td>/{p.slug === "home" ? "" : p.slug}</td><td>{pages.some(x => x.slug === p.slug) ? p.status : "starter (save to customise)"}</td>
      <td><button onClick={() => setCur(p)}>Edit</button></td></tr>)}</tbody></table>
        {pages.length === 0 && <p>No pages yet. Create one above.</p>}</div>;

  const setSec = (sections: Section[]) => setCur({ ...cur, sections });
  return <div><button onClick={() => setCur(null)}>← All pages</button><h1>{cur.title}</h1>{msg && <p className="ok">{msg}</p>}
    <p>URL: /{cur.slug === "home" ? "" : cur.slug} · Status: <b>{cur.status}</b></p>
    <label>Title<input value={cur.title} onChange={e => setCur({ ...cur, title: e.target.value })} /></label>
    <label>Description (SEO)<textarea rows={2} value={cur.description} onChange={e => setCur({ ...cur, description: e.target.value })} /></label>
    <h2>Sections</h2>
    {cur.sections.map((s, i) => <fieldset key={s.id} className={s.hidden ? "dim" : ""}><legend>{SECTION_TYPES[s.type]?.label}{s.hidden && " (hidden)"}</legend>
      <div className="row">
        <button onClick={() => setSec(move(cur.sections, i, -1))}>Move up</button><button onClick={() => setSec(move(cur.sections, i, 1))}>Move down</button>
        <button onClick={() => setSec(cur.sections.map(x => x.id === s.id ? { ...x, hidden: !x.hidden } : x))}>{s.hidden ? "Show" : "Hide"}</button>
        <button onClick={() => { const c = [...cur.sections]; c.splice(i + 1, 0, { ...s, id: uid(), data: { ...s.data } }); setSec(c); }}>Duplicate</button>
        <button onClick={() => confirm("Delete this section?") && setSec(cur.sections.filter(x => x.id !== s.id))}>Delete</button></div>
      {SECTION_TYPES[s.type].fields.map(f => <label key={f.key}>{f.label}{f.area
        ? <textarea rows={3} value={s.data[f.key] || ""} onChange={e => setSec(cur.sections.map(x => x.id === s.id ? { ...x, data: { ...x.data, [f.key]: e.target.value } } : x))} />
        : <input value={s.data[f.key] || ""} onChange={e => setSec(cur.sections.map(x => x.id === s.id ? { ...x, data: { ...x.data, [f.key]: e.target.value } } : x))} />}</label>)}
    </fieldset>)}
    <label>Add a section<select value="" onChange={e => e.target.value && setSec([...cur.sections, { id: uid(), type: e.target.value, data: {} }])}>
      <option value="">Choose a layout…</option>{Object.entries(SECTION_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
    <div className="row sticky"><button className="btn" onClick={() => save(cur)}>Save draft</button>
      <a className="btn" href={`/preview/${cur.slug}`} target="_blank" rel="noopener">Preview saved version</a>
      <button className="btn solid" onClick={() => save(cur, "published")}>Publish</button>
      {cur.status === "published" && <button className="btn" onClick={() => save(cur, "draft")}>Unpublish</button>}
      <button className="btn" onClick={async () => { if (confirm(`Delete “${cur.title}” permanently?`)) { await deleteDoc(doc(db, "pages", cur.slug)); setCur(null); load(); } }}>Delete page</button></div></div>;
}
