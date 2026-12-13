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


## Current implementation state — 13 December 2026
The staff dashboard has an authenticated PLI/RPLI data-entry form at `schema_version: 2`. Synthetic save-flow checks passed for regular PLI, regular RPLI, a minor nominee/appointee, PLI MWPA and RPLI MWPA. The Pages deployment completed successfully. This validates the client-side data assembly and static deployment, not a live database save with an approved agent account.

PDF generation is deliberately disabled. Exact field rectangles and checkbox centres have not yet been measured, the private template storage path is not yet configured, and no fully populated PDF has passed visual review. Do not use a generated or manually approximated overlay as a completed official proposal.

For the eventual RPLI output, use the original source template's pages 1–4 and omit the instruction-only fifth page. Keep the original five-page source file unchanged in the private archive.
