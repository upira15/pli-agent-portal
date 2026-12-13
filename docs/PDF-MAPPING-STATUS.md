# PLI / RPLI PDF mapping status

Updated: 13 December 2026

This document records the current PDF mapping work. It does not enable PDF generation and is not approval to produce or issue customer proposals.

## Completed draft work

- Inspected the supplied PLI proposal PDF (8 pages) and RPLI proposal PDF (5 pages).
- Confirmed the supplied PDFs are flattened/non-fillable; the intended implementation is a controlled text/checkbox overlay on the original official page artwork.
- Created first-pass, top-left-origin PyMuPDF coordinate manifests for page 1 of both forms.
- Rendered and visually inspected synthetic page-1 overlay previews.
- Compared the original PDFs with the previews at 150 DPI using PDFium: only page 1 changed; all other pages were pixel-identical.
- Rendered and visually reviewed page 2 for each form and completed a section-level audit.
- Reviewed the remaining pages to inventory declarations, health sections, and areas reserved for medical examiners or official use.

## Page handling

### PLI (8 pages)

All 8 source pages are retained in the eventual output. Pages 7-8 contain declarations, signature/thumb-impression lines, certifications, medical-examiner and official-use sections. The software must not invent or automatically populate these reserved details.

### RPLI (5 pages)

The eventual customer application PDF retains pages 1-4. Page 4's medical-examiner and official-use sections remain blank for the authorized personnel. Page 5 is an instruction page marked "Not to be scanned & uploaded" and is excluded from the customer application PDF. Keep the original source file privately.

## Safety and correctness requirements

- Health, eligibility and declaration answers must be explicitly provided; blank or unknown must never be changed to "No".
- Ordinary nomination and MWPA beneficiary/trustee routes are mutually exclusive.
- Do not generate or imitate photographs, signatures, thumb impressions, medical examiner certificates, agent certifications, receipt details, or postal official-use entries.
- Long names and addresses, date digits, checkboxes, nominee rows, conditional PLI questions and the Yugal Suraksha spouse sections require visual acceptance tests.
- Store source templates and generated PDFs in the private Supabase bucket. Access must be enforced server-side for authenticated staff.

## Remaining gates before production

1. Complete field-level coordinate maps for every customer-fillable page.
2. Test every mapped page with synthetic data and re-render it for visual review.
3. Test long text, text clipping, dates, checkboxes, all nominee rows, MWPA, conditional health sections, and page assembly.
4. Keep PLI and RPLI templates in private storage and implement the server-side PDF overlay function.
5. Verify staff-only upload/download access and confirm that the public preview form cannot generate or expose a real application PDF.

**Current status: PDF generation remains disabled in the live portal.**
