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
- Authenticated staff form captures the selected PLI/RPLI customer fields: proposer identity, address/contact, applicable occupation/employment details, up to three nominees, minor-nominee appointee, PLI MWPA details, coverage and premium. Health declarations are not collected or auto-filled.
- PLI and RPLI scheme lists and conditional sections are kept separate. PLI Yugal Suraksha has spouse-specific fields. RPLI has its own health and declaration sections.
- Health answers start blank. The form does not silently fill medical answers as “No”.
- The public home-page form is still a demonstration page; it does not submit or save customer applications.

### PDF integration — deployed; acceptance testing still pending
- Fillable AcroForm versions of both official source forms have been created from the uploaded PDFs. PLI A remains 8 pages. RPLI proposal output uses pages 1–4 and omits its instruction-only source page 5.
- Supabase Edge Functions `upload-official-templates` and `generate-official-pdf` are deployed and require a valid staff session. Template upload is restricted to the active Primary Admin.
- The staff dashboard has a Primary Admin-only template-upload panel and a Generate / Download Official PDF action beside each saved application.
- The generator selects the matching original-layout template, fills mapped fields, inserts the proposer photograph and handwritten signature in the marked spaces, flattens the PDF, stores it privately, updates the application record, and returns separate signed preview and download links valid for 10 minutes. RPLI output is four proposal pages; its instruction-only fifth page is excluded.
- MWPA applications receive a continuation annexure for beneficiary/trustee details; ordinary nomination fields are not filled for MWPA.
- Both templates are uploaded in private storage. Existing saved records are present; two generated PDFs are recorded. The latest generator version still requires fresh synthetic PLI and RPLI acceptance tests after the December field-selection changes.
- The mapping is being narrowed to the fields selected in the user's highlighted PLI/RPLI references. Health answers, suitability and unselected declaration details are not copied into generated PDFs. PLI proposer signature is inserted in both marked signature locations; RPLI proposer signature is inserted in its marked signature box.
- The current PDF font supports English/Latin characters; unsupported scripts such as Tamil are rejected rather than silently corrupted. Long values that cannot fit are rejected for review.

### Still pending — do not treat the portal as production-ready
- Upload both fillable templates to private storage from the Primary Admin dashboard.
- Run synthetic PLI, RPLI, Yugal Suraksha, multiple-nominee, minor-appointee and MWPA end-to-end PDF tests; inspect every page for clipping, omitted fields and checkbox alignment.
- Add approved font support for Tamil and other scripts before entering those scripts into generated PDFs.
- Confirm any field not represented on the official form and use an approved continuation sheet rather than placing information in an unrelated box.
- Secure private uploads for actual photographs, age proofs and signatures/thumb impressions.
- Complete authorised agent certification, medical examiner certification and official-use/receipt fields through their proper users.
- Confirm current mandatory fields, scheme rules, eligibility, premium calculations, aggregate limits and thresholds with the responsible India Post/CPC authority.
- Complete security review, retention policy and formal acceptance testing with synthetic data.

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
