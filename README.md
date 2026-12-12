# PLI Agent Desk

A first-stage, browser-only prototype for a PLI/RPLI agent-assisted application preparation workspace.

## Current prototype
- PLI / RPLI selector
- Policy category selector
- Common intake demonstration
- Children Policy fields based on the uploaded four-page Department of Posts sample
- Local photo/signature image preview
- Demo completion message (no data is saved or transmitted)
- Agent dashboard layout preview

## Important limitations
This is **not production-ready** and is not an official India Post portal. The sample supplied so far is a Children Policy proposal form only. Other policy categories need their current official proposal forms and verified field requirements before exact form mapping or PDF generation can be implemented.

Do not enter real customer data or upload real identity documents, photographs, signatures, or medical information in this prototype. There is no authentication, database, private file storage, access control, or secure backend yet.

## GitHub Pages
Repository Settings → Pages → Build and deployment → Deploy from a branch → Branch: `main` → Folder: `/ (root)` → Save.

The site should then be available at:
`https://upira15.github.io/pli-agent-portal/`

## Planned production stages
1. Confirm official current forms and product-specific eligibility.
2. Implement secure agent authentication and agent-scoped access.
3. Add a backend database with row-level security and private document storage.
4. Map each verified proposal form and generate accurate PDFs.
5. Add review, status tracking, audit history, and agent workflows.

Never place database service-role keys, passwords, or customer documents in this public repository.
