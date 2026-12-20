import { Page, Section } from "./types";
const s = (type: string, data: Record<string, string>, id = Math.random().toString(36).slice(2, 8)): Section => ({ id, type, data });
const pg = (slug: string, title: string, description: string, sections: Section[]): Page => ({ slug, title, description, status: "published", sections });
const contactCta = s("cta", { title: "Start a project", text: "Tell us about your event or idea and we will get back to you by email.", label: "Contact us", href: "/contact" });

export const starterPages: Record<string, Page> = {
  home: pg("home", "Home", "MediaScope Production: video production, cinematography, photography and live streaming.", [
    s("hero", { headline: "We create visual experiences that move the world.", text: "From cinematic storytelling to professional live broadcasting, MediaScope Production transforms moments, ideas, and events into powerful visual experiences.", cta1Label: "Explore Our Work", cta1Href: "/work", cta2Label: "Start a Project", cta2Href: "/contact" }),
    s("split", { title: "Capture. Create. Stream. Inspire.", text: "Video production, cinematography, photography, wedding and corporate coverage, post-production and live streaming, from one production team.", image: "", reverse: "no" }),
    s("cta", { title: "Services", text: "Video, photography, events and live streaming.", label: "See our services", href: "/services" }),
    contactCta,
  ]),
  services: pg("services", "Services", "Video production, photography, live streaming, weddings, corporate and event coverage.", [
    s("text", { title: "Services", text: "Video production: concept, shooting and delivery of professional video.\nCinematography: cinematic image-making for films and campaigns.\nPhotography: portraits, events, weddings and commercial work.\nLive streaming: professional broadcasting of weddings, conferences and corporate events.\nWedding production: photo and video coverage of your day.\nCorporate production: brand films, interviews and internal communications.\nEvent coverage: photo and video documentation of events.\nVideo editing and post-production: editing, colour and finishing.\nCreative content production: content made for social and digital channels." }),
    contactCta,
  ]),
  "live-streaming": pg("live-streaming", "Live Streaming", "Professional live streaming for weddings, conferences and corporate events.", [
    s("text", { title: "Live streaming", text: "We broadcast weddings, conferences, corporate events and other occasions, either on public streaming platforms or with a private viewing page. Contact us to discuss what suits your event." }),
    contactCta,
  ]),
  work: pg("work", "Our Work", "Selected projects by MediaScope Production.", [
    s("text", { title: "Our work", text: "Selected projects will appear here. Add them in the admin: Pages > Our Work > add a gallery or video section." }),
    contactCta,
  ]),
  innovation: pg("innovation", "Innovation & Creative Technology", "MediaScope Production's colour-grading plugin, in development.", [
    s("text", { title: "Innovation & Creative Technology", text: "We are developing our own colour-grading plugin for Adobe Premiere Pro and DaVinci Resolve.\nStatus: in development. It has not been released.\nFeatures and updates will be published here once confirmed." }),
  ]),
  about: pg("about", "About", "About MediaScope Production.", [
    s("text", { title: "About MediaScope Production", text: "MediaScope Production is a creative media and production company working in video, cinematography, photography and live streaming." }),
    s("text", { title: "Vision, mission and values", text: "Edit this section in the admin to add your company's vision, mission and values." }),
    contactCta,
  ]),
  contact: pg("contact", "Contact", "Contact MediaScope Production.", [
    s("text", { title: "Contact", text: "General: info@mediascopeproduction.com\nBookings: bookings@mediascopeproduction.com\nSales: sales@mediascopeproduction.com\nPartnerships and other: contact@mediascopeproduction.com" }),
    s("contact", { title: "Project inquiry", text: "" }),
  ]),
};
