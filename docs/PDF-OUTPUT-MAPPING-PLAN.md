# Official PDF Output Mapping Plan

The user has confirmed that the uploaded PLI A.pdf and RPLI.pdf are the current forms to use. Every collected value must be placed into its corresponding field on the correct original PDF template. The output must not be a summary sheet or a newly designed substitute form.

## Source templates
- PLI: PLI A.pdf — 8 pages, regular PLI proposal form.
- RPLI: RPLI.pdf — 5 pages.
- Keep PLI and RPLI as separate templates and separate mapping definitions.
- The uploaded samples are treated as the current working templates per user confirmation. Retain a template version identifier/hash so later official revisions can be distinguished.

## Required PDF generation behaviour
1. Select the correct source PDF based on application insurance_type (PLI or RPLI).
2. Fill only the matching fields on the matching source template.
3. Preserve original page size, text, boxes, lines, section labels and page order.
4. Map each answer to its exact field location; do not rely on a generic sequence of form values.
5. For checkbox choices, draw a clear tick/cross in the matching printed checkbox without obscuring labels.
6. For dates, format as DD/MM/YYYY where the printed form expects that format.
7. For Yes/No medical questions, map each answer to the correct question row and proposer/spouse column.
8. For multiple nominees, map each nominee to its own printed nominee block/row, including share percentage. Map appointee only when applicable.
9. For MWPA, use the beneficiary/trustee section and do not fill nomination fields.
10. Place uploaded photograph and actual signature/thumb impression only in the correct designated spaces. Never fabricate or imitate signatures.
11. Leave official-use-only, policy number, receipt, medical examiner, CPC and other authorised-official fields blank unless an authorised staff member later supplies those values.
12. If a field has no corresponding place in the source form, do not squeeze it into an unrelated field. Flag it for review or attach an authorised continuation sheet if the office approves that procedure.
13. If required data is missing, show a validation report and do not silently generate a misleading completed PDF.
14. Keep generated PDFs private and downloadable only by the assigned agent and authorised administrators.

## Field mapping inventory by page

### PLI A.pdf
- Page 1: official-use block (leave blank); proposal/declaration dates; product type; proposer identity; parent/husband name; gender/marital status/DOB; age-proof choice; Aadhaar; nationality; female-proposer details; Yugal Suraksha spouse photo/details/age proof/Aadhaar/nationality.
- Page 2: communication and permanent address; contact details; employment details; office address/contact; qualification; MWPA beneficiary and trustee reference/details; nomination section and first nominee fields.
- Page 3: second and third nominee blocks; appointee details for minor nominee.
- Page 4: additional existing PLI/RPLI policies and other insurers' policies; coverage; premium and payment mode/frequency; health section 11(a)-(b).
- Page 5: health section 11(c)-(f); additional health information section 12; female additional health information 12.1; personal habits section 13; suitability analysis section 14 begins/continues as printed.
- Page 6: suitability analysis continuation; proposer/spouse declaration section 15.
- Page 7: declaration continuation; immediate superior certificate; agent/DO/FO certification and suitability questions for higher sum assured.
- Page 8: agent/DO/FO/sales person/broker details and certification; proposer acknowledgement; medical examiner certificate and medical notes. Leave official/medical examiner fields blank until authorised.

### RPLI.pdf
- Page 1: photograph; agent/advisor code and name; group leader; proposal/declaration dates; product type; existing policy/customer ID; proposer details; Aadhaar/PAN; parent name; gender/DOB/marital status; age proof; female-proposer details; correspondence/permanent address; occupation/income; nomination rows.
- Page 2: nominee rows continuation; appointee for minor nominee; MWPA beneficiary; existing PLI/RPLI policies; coverage details; premium and payment modes/frequency; health section begins.
- Page 3: health questions and hospitalisation/deformity details; proposer declaration; illiterate proposer/declarant declaration; agent/sales person declaration.
- Page 4: medical examiner certificate and medical-officer notes; leave medical examiner fields blank for authorised completion.
- Page 5: instructions only, explicitly marked not to be scanned/uploaded. Keep it in the archived source template, but exclude it from the customer-filled PDF output (pages 1–4 only), unless an authorised current office instruction supersedes this.

## Exact coordinate mapping is a separate mandatory engineering step
The page/section inventory above is not a coordinate map. Before production, inspect each PDF page's dimensions and printed field positions, then create a field-to-page-coordinate manifest for every field. Verify coordinates by rendering filled test PDFs and visually comparing them with the original blank forms. Test long names, long addresses, multi-line answers, tick marks, nominee blocks, photos and signatures to ensure no overlap or clipping.

## Data integrity and validation
- Use stable structured field identifiers, not display labels, as the data contract between forms, database and PDF renderer.
- Store PLI and RPLI payloads with explicit schema versions.
- Preserve the exact customer answer; do not rewrite medical declarations or infer missing answers.
- Use explicit booleans/enums for checkbox and Yes/No responses.
- Validate nominee share totals when nomination is selected; enforce MWPA and nomination as mutually exclusive.
- Conditional PLI fields: Yugal Suraksha spouse data; sample higher-sum-assured sections; verify the current threshold and rules with the authorised office before applying automated conditions.
- RPLI and PLI have different scheme lists, question sets and page structures. Never reuse one template's page coordinates for the other.

## Acceptance tests before activation
- One dummy PLI proposal populates all applicable PLI pages in the correct locations.
- One dummy RPLI proposal populates all applicable RPLI pages in the correct locations.
- PLI Yugal Suraksha test places spouse fields and photo/signature correctly.
- PLI MWPA test leaves nomination empty and places beneficiary/trustee details correctly.
- Minor nominee test places appointee details correctly.
- Three-nominee test puts each nominee and share into the correct block.
- Health yes/no answers land in the correct row and correct person column.
- Missing required answers block PDF generation with a clear field list.
- Official-use/medical examiner fields remain blank.
- Long text and uploads do not overlap, clip or distort the source PDF.
- Generated PDFs remain private and access-controlled.

## Security boundary
Do not enable real customer uploads or production PDF generation until the server-side submission, private file storage, role checks, audit logging and access controls are implemented and tested. No service-role or secret key may be committed to GitHub.


## Current implementation state — 13 December 2026 (integration deployed; acceptance pending)

### Fillable templates
- `PLI_official_fillable_template.pdf`: original PLI A.pdf artwork with 573 interactive AcroForm widgets across 8 pages. Page 8 remains untouched for medical examiner / postal office use.
- `RPLI_official_fillable_template.pdf`: original RPLI.pdf artwork with 238 interactive widgets across 4 proposal pages. Source instruction page 5 is excluded from the customer proposal output; page 4 remains untouched for medical examiner / official use.
- `fillable_field_manifest.csv` lists each field name, page, type and rectangle. `QA_REPORT.txt` records technical checks and representative synthetic visual samples.
- The local template QA checked page geometry, field names, widget bounds, empty checkbox defaults, and representative text, date and checkbox rendering. This is not a live database test or formal postal acceptance.

### Deployed integration
- `upload-official-templates`: active Supabase Edge Function, JWT required, active Primary Admin only. It validates both PDF uploads and stores them in the private `pli-rpli-private` bucket under `templates/`.
- `generate-official-pdf`: active Supabase Edge Function, JWT required. It verifies staff role and agent ownership, reads the saved application, fetches the matching private template, fills the mapped fields, flattens the PDF, stores it under `applications/{application-id}/`, updates `pdf_storage_path` and `pdf_generated_at`, writes an audit event and returns a signed download link valid for 10 minutes.
- The staff dashboard includes a one-time template-upload panel for the Primary Admin and a Generate / Download Official PDF action beside each saved application.
- MWPA applications receive a continuation annexure for beneficiary and (for PLI) trustee particulars. Ordinary nominee fields are not filled for MWPA.
- Text values are sized to fit available text-field widths. Overlong values and unsupported non-Latin characters are rejected rather than silently truncated or corrupted.

### Acceptance status
- The Primary Admin has not yet uploaded the two fillable templates to the private bucket.
- The production database currently has no application rows, so a live generated proposal has not yet been visually reviewed.
- Field mapping is broad but needs a complete property-by-property comparison against populated synthetic PLI and RPLI applications. Do not treat the current build as production-verified.
- Required next tests: ordinary PLI, ordinary RPLI, PLI Yugal Suraksha, one/two/three nominees, minor nominee/appointee, PLI and RPLI MWPA, explicit Yes/No health answers, long names/addresses and application ownership restrictions.
- Any value that has no corresponding printed box should be placed only on a clearly labelled continuation page after approval, not squeezed into an unrelated field.
- Signature, thumb impression, medical examiner, official-use and receipt areas remain blank for their proper users.

For RPLI, retain the original five-page source file privately and use proposal pages 1–4 in the customer-filled output. Source page 5 explicitly says it is not to be scanned/uploaded.
