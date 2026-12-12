# PLI Agent Desk

A staged PLI/RPLI proposal-preparation portal for customers, agents and administrators.

## Current website
- Customer-facing PLI/RPLI demonstration form at the home page.
- Staff login at `/login.html` using Supabase Auth email/password.
- Staff dashboard at `/dashboard.html`, with role-aware read access to staff profiles and applications.
- Roles: `primary_admin`, `admin`, and `agent`; application visibility is controlled by database Row Level Security.
- Database foundation: `supabase/schema.sql`.
- Browser configuration: `supabase-config.js` (publishable key only).

## Required setup before testing login
1. Open `supabase-config.js` in this repository.
2. Replace `PASTE_YOUR_SUPABASE_PUBLISHABLE_KEY_HERE` with the project's publishable key. Do not use a service-role or secret key.
3. In Supabase → Authentication → URL Configuration, set the Site URL to `https://upira15.github.io/pli-agent-portal/` and add these Redirect URLs:
   - `https://upira15.github.io/pli-agent-portal/`
   - `https://upira15.github.io/pli-agent-portal/login.html`
   - `https://upira15.github.io/pli-agent-portal/dashboard.html`
4. Ensure Email/Password sign-in is enabled in Supabase Authentication.

## Current limitations
The customer form is still a preview and does not save or submit customer data. The staff dashboard is read-only. Agent registration, approval, additional-admin appointment, customer application submission, private uploads, official PDF generation, and workflow status updates require protected server-side functions and are not enabled yet.

Do not enter real customer information or upload real identity documents, photos, signatures, or medical information until secure submission and storage workflows are completed. Never put a Supabase service-role/secret key in this public repository. The browser publishable key is intended for public clients and relies on correctly configured Row Level Security.

This is an independent proposal-preparation portal, not an official India Post website.

## GitHub Pages
Repository Settings → Pages → Build and deployment → Deploy from a branch → Branch: `main` → Folder: `/ (root)`.

Website: https://upira15.github.io/pli-agent-portal/
