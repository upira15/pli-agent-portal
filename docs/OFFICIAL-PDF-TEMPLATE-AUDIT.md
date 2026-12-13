# Official PDF Template Audit

Audit date: 2026-12-12

This audit records the exact source templates supplied for the PLI/RPLI portal. These files are the approved inputs for the first PDF-overlay implementation. Do not substitute, recreate, resize, or silently update them.

## Source template fingerprints

| Template ID | Source file | Pages | Page size (PDF points) | SHA-256 |
|---|---|---:|---:|---|
| PLI_A_2026_12_12 | PLI A.pdf | 8 | 595.32 × 841.92 | f7bb146c63688371caf06cb1a91f3a82f5c8714a95b24a0bef2194dc9ba6b3a2 |
| RPLI_2026_12_12 | RPLI.pdf | 5 | 594.96 × 841.92 | d59c4bc4a7904163351ef0c13cddfe16c49670b3be3cb52665a3122fd0c04dbf |

Both are portrait A4-sized pages. PLI and RPLI are separate templates and must have separate coordinate manifests.

## Page inventory confirmed visually

### PLI A.pdf (8 pages)

1. Official-use header, proposer identity, policy type, spouse/Yugal Suraksha details.
2. Address, contact, employment/income, permanent address, nomination/MWPA information.
3. Nominee and appointee detail blocks (including repeated rows).
4. Additional policy details, coverage/premium details, health declarations.
5. Continuation of health questions and medical/health history.
6. High-sum-assured additional health questions, personal habits, suitability analysis, declaration continuation.
7. Proposer/spouse declaration, immediate superior certificate, agent/sales-force declaration and high-sum-assured recommendation section.
8. Medical examiner certificate and official-use sections.

### RPLI.pdf (5 pages)

1. Agent/advisor and proposer identity, policy type, address/contact, occupation/income, nomination details.
2. Nominee/appointee continuation, existing policy details, coverage/premium and health questions.
3. Proposer declaration and related signature/attestation sections.
4. Medical examiner certificate and official-use sections.
5. Printed instructions only. The page is marked not to be scanned/uploaded; exclude it from the customer-filled PDF output.

## Coordinate convention

- Use PDF points, not browser pixels.
- Page origin for the application manifest: top-left.
- Store page numbers as 1-based page numbers.
- Store each text field as a rectangle (x, y, width, height), not just a guessed baseline.
- Store each checkbox as a centre point plus a mark size.
- Store photo and signature areas as rectangles.
- Preserve each source page's original dimensions and artwork.

## Implementation status

- [x] Confirmed source files and page counts.
- [x] Confirmed page dimensions and calculated SHA-256 fingerprints.
- [x] Visually reviewed page layouts.
- [x] Authenticated staff data-capture v2 deployed and synthetic save-flow scenarios checked.
- [ ] Exact field rectangles and checkbox centres measured and visually verified on every page.
- [ ] Separate machine-readable PLI and RPLI coordinate manifests.
- [ ] PDF overlay renderer and private server-side generation.
- [ ] Dummy-data visual acceptance tests.

**Important:** This audit is not the coordinate map and does not authorize live PDF generation. No coordinates should be guessed from this inventory. The next engineering step is to measure each fillable region against the original PDF and record it in versioned manifests. Official-use, medical examiner, and agent certification fields must remain unfilled unless the authorized person completes them.

## Current portal status — 13 December 2026

The expanded staff-only PLI/RPLI data-entry form has been deployed to GitHub Pages. It records proposal data as schema version 2 and keeps the public customer form disconnected. Synthetic PLI, RPLI, minor-nominee and MWPA save-flow tests passed. This is not approval to generate or submit a completed policy proposal.

The PDF renderer remains disabled. The RPLI source archive has five pages, but page 5 is an instruction page marked not to be scanned/uploaded; the filled customer output must contain pages 1–4 only, subject to the current authorised office process. Exact coordinates still need to be measured and verified against the source PDFs before any filled PDF is used.
