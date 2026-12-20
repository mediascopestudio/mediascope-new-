# MediaScope Production website

React + Vite + TypeScript + Firebase (Auth, Firestore), deployed on Cloudflare (Workers with static assets).

## Setup
1. Firebase console: create a project, enable Email/Password auth, create Firestore.
2. Copy `.env.example` to `.env` and fill in your web app config. Add the same `VITE_FIREBASE_*` variables in Cloudflare Pages (Settings > Environment variables).
3. Publish `firestore.rules` (Firestore > Rules).
4. Create your admin user in Firebase Auth, then in Firestore create document `admins/<that user's UID>` (any field, e.g. role: "owner"). Only these users can edit content.
5. `npm install && npm run build` (output: `dist`).

## Cloudflare
Connect the GitHub repo, branch `main`, build command `npm run build`, deploy command `npx wrangler deploy`. `wrangler.jsonc` serves `dist` and handles client-side routes. Add the VITE_FIREBASE_* values as BUILD variables.

## Using the CMS
Go to /admin. Pages: create, add sections, Save draft, Preview, Publish. The homepage is the page with slug `home`. Navigation: add items, sub-items, external links. Content changes need no redeploy.

## Not built yet
Media library and uploads, portfolio/services/clients/testimonials collections, SEO fields beyond page description, private live streaming (Cloudflare Stream), drag-and-drop ordering, scheduled publishing, roles beyond admin, server-side spam protection (Turnstile + Pages Function), AI chatbot backend.
