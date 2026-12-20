import { createContext, useContext, useEffect, useRef, useState, ReactNode, FormEvent } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { doc, getDoc, addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, configured } from "../firebase";
const withTimeout = <T,>(p: Promise<T>, ms = 4000) => Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);
import { Page, Site, NavItem, Section, defaultSite } from "../types";

const Ctx = createContext<Site>(defaultSite);
export function SiteProvider({ children }: { children: ReactNode }) {
  const [site, setSite] = useState<Site>(defaultSite);
  useEffect(() => { if (!configured) return; withTimeout(getDoc(doc(db, "settings", "site"))).then(s => s.exists() && setSite({ ...defaultSite, ...(s.data() as Partial<Site>) })).catch(() => {}); }, []);
  return <Ctx.Provider value={site}>{children}</Ctx.Provider>;
}

function Menu({ items }: { items: NavItem[] }) {
  return <ul>{items.filter(i => !i.hidden).map(i => (
    <li key={i.id}>{/^https?:/.test(i.href) ? <a href={i.href} rel="noopener">{i.label}</a> : <Link to={i.href || "/"}>{i.label}</Link>}
      {i.children?.length > 0 && <Menu items={i.children} />}</li>))}</ul>;
}

export function Layout({ children }: { children: ReactNode }) {
  const site = useContext(Ctx); const [open, setOpen] = useState(false); const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  return <>
    {site.banner && <div className="banner">{site.banner}</div>}
    <header className="nav"><Link to="/" className="brand"><i className="tally" aria-hidden />{site.name}</Link>
      <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
      <nav className={open ? "open" : ""}><Menu items={site.nav} /></nav></header>
    <main>{children}</main>
    <footer className="foot"><p className="slogan">{site.slogan}</p>
      <nav><Menu items={site.footerNav} /></nav>
      <p>{site.email}{site.bookingsEmail && <> · {site.bookingsEmail}</>}</p><p>{site.footer}</p></footer>
  </>;
}

function useReveal() {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = r.current; if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("in"); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return r;
}
const L = (href: string, label: string, cls: string) => /^https?:/.test(href) ? <a className={cls} href={href}>{label}</a> : <Link className={cls} to={href || "/"}>{label}</Link>;

function InquiryForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle"); const [err, setErr] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    if (f.get("website")) return setState("done"); // honeypot
    const g = (k: string) => String(f.get(k) || "").trim();
    if (!g("name") || !/.+@.+\..+/.test(g("email")) || g("message").length < 10) { setErr("Add your name, a valid email and a message of at least 10 characters."); return setState("error"); }
    setState("sending");
    try {
      await addDoc(collection(db, "inquiries"), { name: g("name"), email: g("email"), phone: g("phone"), service: g("service"), date: g("date"), location: g("location"), budget: g("budget"), message: g("message"), status: "new", createdAt: serverTimestamp() });
      setState("done");
    } catch { setErr("We couldn’t send your inquiry. Email us directly instead."); setState("error"); }
  }
  if (state === "done") return <p className="ok" role="status">Inquiry sent. We’ll reply by email.</p>;
  return <form onSubmit={submit} className="form" noValidate>
    <input name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden />
    <label>Full name<input name="name" required maxLength={120} /></label>
    <label>Email<input name="email" type="email" required maxLength={200} /></label>
    <label>Phone<input name="phone" type="tel" maxLength={40} /></label>
    <label>Service<input name="service" maxLength={100} /></label>
    <label>Event or project date<input name="date" type="date" /></label>
    <label>Location<input name="location" maxLength={150} /></label>
    <label>Budget range (optional)<input name="budget" maxLength={80} /></label>
    <label className="wide">Project description<textarea name="message" rows={5} required maxLength={4000} /></label>
    {state === "error" && <p className="err" role="alert">{err}</p>}
    <button className="btn solid" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send inquiry"}</button>
  </form>;
}

function Block({ s }: { s: Section }) {
  const ref = useReveal(); const d = s.data;
  switch (s.type) {
    case "hero": return <section className="hero">
      {d.video ? <video src={d.video} poster={d.image} autoPlay muted loop playsInline preload="metadata" /> : d.image && <img src={d.image} alt="" />}
      <div className="hero-in"><h1>{d.headline}</h1><p>{d.text}</p>
        <div className="row">{d.cta1Label && L(d.cta1Href, d.cta1Label, "btn solid")}{d.cta2Label && L(d.cta2Href, d.cta2Label, "btn")}</div></div></section>;
    case "split": return <section className={"split reveal" + (d.reverse === "yes" ? " rev" : "")} ref={ref}>
      <div><h2>{d.title}</h2><p>{d.text}</p></div>{d.image && <img src={d.image} alt="" loading="lazy" />}</section>;
    case "text": return <section className="textblock reveal" ref={ref}><h2>{d.title}</h2><p>{d.text}</p></section>;
    case "video": return <section className="vid reveal" ref={ref}>{d.title && <h2>{d.title}</h2>}<video src={d.url} poster={d.poster} controls preload="none" playsInline /></section>;
    case "gallery": return <section className="gal reveal" ref={ref}>{d.title && <h2>{d.title}</h2>}<div>{(d.images || "").split("\n").filter(Boolean).map((u, i) => <img key={i} src={u.trim()} alt="" loading="lazy" />)}</div></section>;
    case "cta": return <section className="ctas reveal" ref={ref}><h2>{d.title}</h2><p>{d.text}</p>{d.label && L(d.href, d.label, "btn solid")}</section>;
    case "contact": return <section className="textblock reveal" id="contact" ref={ref}><h2>{d.title || "Start a project"}</h2>{d.text && <p>{d.text}</p>}<InquiryForm /></section>;
    default: return null;
  }
}

const fallbackHome: Page = { title: "Home", slug: "home", description: "", status: "published", sections: [{ id: "h", type: "hero", data: {
  headline: "We create visual experiences that move the world.", text: "From cinematic storytelling to professional live broadcasting, MediaScope Production transforms moments, ideas, and events into powerful visual experiences.",
  cta1Label: "Explore Our Work", cta1Href: "/work", cta2Label: "Start a Project", cta2Href: "/contact" } }] };

export function PageView({ preview }: { preview?: boolean }) {
  const p = useParams(); const loc = useLocation();
  const slug = preview ? p.slug! : (loc.pathname.replace(/^\/|\/$/g, "") || "home");
  const [page, setPage] = useState<Page | null | undefined>(undefined);
  useEffect(() => {
    setPage(undefined);
    if (!configured) { setPage(slug === "home" ? fallbackHome : null); return; }
    withTimeout(getDoc(doc(db, "pages", slug))).then(s => {
      if (s.exists()) { const d = s.data() as Page; setPage(d.status === "published" || preview ? d : null); }
      else setPage(slug === "home" ? fallbackHome : null);
    }).catch(() => setPage(slug === "home" ? fallbackHome : null));
  }, [slug, preview]);
  useEffect(() => { if (page) document.title = `${page.title} — MediaScope Production`; }, [page]);
  if (page === undefined) return <div className="pad" aria-busy />;
  if (page === null) return <section className="textblock"><h1>Page not found</h1><Link to="/" className="btn">Back to home</Link></section>;
  return <>{preview && <div className="banner">Preview — {page.status}</div>}
    {page.sections.filter(s => !s.hidden).map(s => <Block key={s.id} s={s} />)}</>;
}
