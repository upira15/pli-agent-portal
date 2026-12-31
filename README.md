# PLI / RPLI Agent Desk

A staff-only proposal-preparation portal for Postal Life Insurance (PLI) and Rural Postal Life Insurance (RPLI).

**Website:** https://upira15.github.io/pli-agent-portal/  
**Staff login:** https://upira15.github.io/pli-agent-portal/login.html  
**Repository:** https://github.com/upira15/pli-agent-portal

This is an independent preparation portal, not an official India Post website.

## Current implementation status — 31 December 2026

### Simplified customer workflow
- The public customer page collects only a photograph and handwritten signature.
- The customer selects PLI or RPLI. No name, address, nominee, policy, premium, health or declaration fields are collected.
- Each active agent shares a personal customer upload link containing the agent code. The customer does not type the agent code.
- The public Edge Function validates the active agent code, stores both images in private Supabase storage and creates a minimal application assigned to that agent.
- The agent dashboard lists assigned submissions and generates a PDF from the matching official template.
- The PDF generator inserts only the customer's photograph and signature in the reserved spaces. Every other official form field remains blank for manual completion.
- PLI output uses the 8-page PLI template. RPLI output uses the 4-page proposal template; the instruction-only fifth page is omitted.
- Generated PDFs remain private; preview and download links are short-lived signed URLs.
- Existing staff login, roles, application status controls and Primary Admin template-upload controls are retained.

### Production safeguards
- This is an independent proposal-preparation portal, not an official India Post website.
- Blank templates must remain in the private `pli-rpli-private` bucket at `templates/PLI_official_fillable_template.pdf` and `templates/RPLI_official_fillable_template.pdf`.
- Verify photo/signature placement on both forms with synthetic images before using customer records.
- Check each generated PDF visually before printing or forwarding. Agents must manually complete all remaining fields and follow current India Post/CPC instructions.
- Customer images and generated PDFs must remain in private storage. Never place customer images, identity information, medical documents or secret keys in GitHub or public links.
- Use an agent-specific upload link; submissions with missing or inactive agent codes are rejected.

## Supabase setup and project

The PLI/RPLI Supabase project is configured in `supabase-config.js` with the browser-safe project URL and publishable key. Never put a service-role or secret key in this public repository.

The database foundation is in `supabase/schema.sql`. The deployed server-side functions are:
- `create-application`
- `manage-staff`
- `update-application-status`

These functions verify the signed-in user and staff role before making protected changes. Keep Row Level Security enabled on all application and staff data.

## Staff onboarding

1. Sign in as the Primary Admin at `/login.html`.
2. Open the Staff directory in the dashboard.
3. Invite an Agent with a unique agent code, or appoint an additional Admin.
4. The invited user accepts the email invitation and sets up their account.
5. The Primary Admin (or an authorised Admin for an Agent) approves the pending account.
6. The active Agent can sign in and prepare applications assigned to that account.

## GitHub Pages

Repository Settings → Pages → Build and deployment → Deploy from a branch → Branch: `main` → Folder: `/ (root)`.

## Important data-handling note

Use synthetic test records until the PDF coordinate map, uploads, retention controls and end-to-end access tests are complete. Medical and identity information is sensitive. Do not put customer data, photographs, signatures, medical documents, or service-role credentials in GitHub files, public URLs, browser local storage, or public messages.
