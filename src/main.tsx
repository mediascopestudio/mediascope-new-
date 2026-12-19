import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SiteProvider, Layout, PageView } from "./site/Site";
import "./styles.css";
const Admin = lazy(() => import("./admin/Admin"));
createRoot(document.getElementById("root")!).render(
  <StrictMode><BrowserRouter><Routes>
    <Route path="/admin/*" element={<Suspense fallback={<p className="pad">Loading…</p>}><Admin /></Suspense>} />
    <Route path="/preview/:slug" element={<SiteProvider><Layout><PageView preview /></Layout></SiteProvider>} />
    <Route path="*" element={<SiteProvider><Layout><PageView /></Layout></SiteProvider>} />
  </Routes></BrowserRouter></StrictMode>
);
