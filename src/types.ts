export type NavItem = { id: string; label: string; href: string; hidden?: boolean; children: NavItem[] };
export type Section = { id: string; type: string; hidden?: boolean; data: Record<string, string> };
export type Page = { title: string; slug: string; description: string; status: "draft" | "published" | "archived"; sections: Section[] };
export type Site = {
  name: string; slogan: string; email: string; bookingsEmail: string; instagram: string; footer: string; banner: string;
  aiEnabled: boolean; nav: NavItem[]; footerNav: NavItem[];
};
export const defaultSite: Site = {
  name: "MediaScope Production", slogan: "Capture. Create. Stream. Inspire.", email: "info@mediascopeproduction.com",
  bookingsEmail: "bookings@mediascopeproduction.com", instagram: "", footer: "© MediaScope Production", banner: "", aiEnabled: false,
  nav: [
    { id: "n1", label: "Work", href: "/work", children: [] }, { id: "n2", label: "Services", href: "/services", children: [] },
    { id: "n3", label: "Live Streaming", href: "/live-streaming", children: [] }, { id: "n4", label: "Innovation", href: "/innovation", children: [] },
    { id: "n5", label: "About", href: "/about", children: [] }, { id: "n6", label: "Contact", href: "/contact", children: [] }],
  footerNav: [],
};
export const SECTION_TYPES: Record<string, { label: string; fields: { key: string; label: string; area?: boolean }[] }> = {
  hero: { label: "Hero", fields: [{ key: "headline", label: "Headline" }, { key: "text", label: "Supporting text", area: true }, { key: "video", label: "Background video URL" }, { key: "image", label: "Background image URL" }, { key: "cta1Label", label: "Button 1 label" }, { key: "cta1Href", label: "Button 1 link" }, { key: "cta2Label", label: "Button 2 label" }, { key: "cta2Href", label: "Button 2 link" }] },
  split: { label: "Image and text", fields: [{ key: "title", label: "Title" }, { key: "text", label: "Text", area: true }, { key: "image", label: "Image URL" }, { key: "reverse", label: "Image on the left? (yes/no)" }] },
  text: { label: "Text block", fields: [{ key: "title", label: "Title" }, { key: "text", label: "Text", area: true }] },
  video: { label: "Full-width video", fields: [{ key: "title", label: "Title" }, { key: "url", label: "Video URL (mp4)" }, { key: "poster", label: "Poster image URL" }] },
  gallery: { label: "Image gallery", fields: [{ key: "title", label: "Title" }, { key: "images", label: "Image URLs, one per line", area: true }] },
  cta: { label: "Call to action", fields: [{ key: "title", label: "Title" }, { key: "text", label: "Text", area: true }, { key: "label", label: "Button label" }, { key: "href", label: "Button link" }] },
  contact: { label: "Inquiry form", fields: [{ key: "title", label: "Title" }, { key: "text", label: "Intro", area: true }] },
};
export const uid = () => Math.random().toString(36).slice(2, 9);
