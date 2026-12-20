import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db, configured } from "../firebase";
import { PagesAdmin } from "./PagesAdmin";
import { NavAdmin, SettingsAdmin, InquiriesAdmin } from "./Others";

const tabs = ["Pages", "Navigation", "Settings", "Inquiries"] as const;
export default function Admin() {
  if (!configured) return <div className="login"><h1>Firebase not configured</h1><p>The VITE_FIREBASE_* build variables are missing. Add them in Cloudflare as build variables, then redeploy.</p></div>;
  return <AdminInner />;
}
function AdminInner() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [tab, setTab] = useState<(typeof tabs)[number]>("Pages");
  const [err, setErr] = useState("");
  useEffect(() => onAuthStateChanged(auth, async u => {
    setUser(u); setIsAdmin(null);
    if (u) { try { setIsAdmin((await getDoc(doc(db, "admins", u.uid))).exists()); } catch { setIsAdmin(false); } }
  }), []);
  if (user === undefined) return <p className="pad">Loading…</p>;
  if (!user) return <form className="login" onSubmit={async e => {
    e.preventDefault(); const f = new FormData(e.currentTarget); setErr("");
    try { await signInWithEmailAndPassword(auth, String(f.get("email")), String(f.get("password"))); } catch { setErr("Email or password is incorrect."); }
  }}><h1>MediaScope admin</h1><label>Email<input name="email" type="email" required /></label>
    <label>Password<input name="password" type="password" required /></label>{err && <p className="err">{err}</p>}<button className="btn solid">Sign in</button></form>;
  if (isAdmin === null) return <p className="pad">Checking access…</p>;
  if (!isAdmin) return <div className="login"><h1>No access</h1><p>This account isn’t an administrator. Ask the site owner to add your user ID ({user.uid}) to the admins collection.</p><button className="btn" onClick={() => signOut(auth)}>Sign out</button></div>;
  return <div className="adm"><aside><b>MediaScope</b>{tabs.map(t => <button key={t} className={t === tab ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}
    <a href="/" target="_blank" rel="noopener">View site</a><button onClick={() => signOut(auth)}>Sign out</button></aside>
    <section>{tab === "Pages" && <PagesAdmin />}{tab === "Navigation" && <NavAdmin />}{tab === "Settings" && <SettingsAdmin />}{tab === "Inquiries" && <InquiriesAdmin />}</section></div>;
}
