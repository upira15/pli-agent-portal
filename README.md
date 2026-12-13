# PLI / RPLI Agent Desk

A staff-only proposal-preparation portal for Postal Life Insurance (PLI) and Rural Postal Life Insurance (RPLI).

**Website:** https://upira15.github.io/pli-agent-portal/  
**Staff login:** https://upira15.github.io/pli-agent-portal/login.html  
**Repository:** https://github.com/upira15/pli-agent-portal

This is an independent preparation portal, not an official India Post website.

## Current implementation status — 13 December 2026

### Working
- GitHub Pages website and staff login.
- Supabase Auth sign-in for approved staff.
- Roles: `primary_admin`, `admin`, and `agent`.
- Primary Admin can invite agents and appoint additional Admins; accounts remain pending until approved.
- Agents save applications to their own agent account. Admins can assign a proposal to an active agent.
- Application records are stored in Supabase with Row Level Security; agents see their own assigned applications and Admins see the applications permitted by their role.
- Application status workflow: submitted, under review, PDF ready, printed, forwarded, or rejected.
- Expanded authenticated PLI/RPLI form captures proposer identity, dates, contact and address details, occupation/employment details, existing-policy details, coverage/premium inputs, up to three nominees, minor-nominee appointee information, MWPA beneficiaries, and form-specific declaration/health information.
- PLI and RPLI scheme lists and conditional sections are kept separate. PLI Yugal Suraksha has spouse-specific fields. RPLI has its own health and declaration sections.
- Health answers start blank. The form does not silently fill medical answers as “No”.
- The public home-page form is still a demonstration page; it does not submit or save customer applications.

### Still pending — do not treat the portal as production-ready
- Exact coordinate mapping for every field and checkbox on the supplied original PDFs.
- Private server-side PDF generation and page-by-page visual verification using the original templates.
- Secure private uploads for actual photographs, age proofs and signatures/thumb impressions.
- Completion of authorised agent certification, medical examiner certification and official-use/receipt fields by their proper users.
- Confirmation of the current mandatory-field list, scheme rules, eligibility, premium calculations, aggregate limits and thresholds with the responsible India Post/CPC authority.
- Final security review, retention policy and end-to-end tests with synthetic data.

The supplied templates are separate:
- **PLI:** `PLI A.pdf`, regular PLI proposal, 8 pages. This is not the PLI Children Policy form.
- **RPLI:** `RPLI.pdf`, 5 pages. Its fifth page is an instruction page marked “Not to be scanned & uploaded”; the eventual filled proposal output should follow the authorised process and omit that page.

The PLI sample labels additional health and suitability questions for proposals above ₹20 lakh. The portal currently uses this only as a conditional display trigger derived from that supplied sample; the responsible authority must confirm the current rule before production. No premium, eligibility or underwriting decision is calculated by the portal.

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
