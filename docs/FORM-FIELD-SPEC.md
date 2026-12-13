# PLI/RPLI Customer Form Specification

Status: authenticated staff data-capture v2 deployed on 13 December 2026, based on the user-supplied sample PDFs. This is not a statement of current underwriting rules. Before production, the responsible India Post/CPC authority must confirm the latest form revision, scheme eligibility, thresholds, limits, wording and document requirements.

## Source templates
- PLI: `PLI A.pdf`, 8 pages, regular Postal Life Insurance proposal (not a children policy).
- RPLI: `RPLI.pdf`, 5 pages, Rural Postal Life Insurance proposal.
- The two templates are separate. Do not merge their fields into one undifferentiated form.
- The website is an independent proposal-preparation portal, not an official India Post website.

## Shared form framework
The authenticated staff dashboard now saves completed proposal records through the protected create-application Edge Function. The public home-page form remains a demonstration and does not accept customer submissions. PDF generation, supporting-document uploads and final review/approval remain pending. Required/optional status must be configurable and verified against current instructions; do not mark a field mandatory merely because it appears on a sample form.

### Agent and proposal reference
- Agent/advisor code and name (resolved from an active staff record on the server; never trust a customer-entered code alone).
- Proposal date and declaration date.
- Product/policy type.
- Existing PLI/RPLI policy question and customer ID when applicable.

### Proposer identity
- Salutation; first, middle and last name.
- Parent name(s) and spouse name where the template calls for them.
- Gender, date of birth, marital status, nationality.
- Age-proof category and details.
- Aadhaar number and PAN number are marked optional in the supplied RPLI instructions; the PLI sample has Aadhaar and PAN fields. Confirm current official collection requirements and purpose before enabling collection. Do not make either mandatory by default.
- Female-proposer questions where applicable: number of children, pregnancy status, expected delivery month, last delivery and relevant history as specified by the selected official form.

### Address and contact
- Communication address and permanent address, with same-as-communication option.
- Village/locality, city, post office, taluka, district, state, country and PIN.
- Mobile, telephone where relevant, and email.

### Employment, occupation and income
- Occupation category and free-text other option.
- Employer/organisation, designation, date of entry into service and immediate superior where applicable.
- PAN, monthly income, DDO code, office address, office phone/email and qualification as applicable to PLI.
- RPLI occupation and monthly income fields.

### Coverage and premium
- Scheme/product, age at maturity or premium-ceasing age, policy term, sum assured.
- Premium amount and initial/subsequent payment modes.
- Frequency options shown in the samples: monthly, quarterly, half-yearly and yearly.
- Do not calculate or promise eligibility, premium, sum-assured acceptance or policy terms from locally invented rules. Any calculator must use an approved, versioned official rate source and show its effective date.

### Existing policies
- PLI/RPLI policy rows with policy number, type, sum assured and maturity date.
- Other life/health/non-life policies where the PLI form requests them.
- Support multiple rows (up to the sample form capacity: six PLI/RPLI and six other-insurer rows for PLI; four PLI/RPLI rows in RPLI sample).
- Display totals as user-entered/review values only; do not enforce aggregate acceptance limits until current official rules are confirmed.

### Nomination / MWPA
- Up to three nominees, each with full name, address, gender, date of birth/age, optional Aadhaar, relationship, share percentage, mobile and email.
- Validate that entered shares total 100% when nomination is used.
- If any nominee is a minor, collect the appointee details required by the template.
- MWPA route is mutually exclusive with nomination in the supplied forms. Collect beneficiary details and, where applicable, trustee/trust details on a separate section. Do not show nomination fields as active for MWPA cases.
- RPLI sample includes nominee name/address, gender, DOB, optional Aadhaar, relationship, share and mobile/email. PLI has more detailed nominee address and appointee fields.

## PLI-only sections
- Scheme options from supplied sample: WLA, CWA, EA, AEA and YS (Yugal Suraksha). Confirm current product names/codes before production.
- YS conditional spouse section: spouse name, DOB, age proof, Aadhaar, nationality, spouse photograph/signature as required by the official process, and spouse health/declaration information.
- PLI employment/service fields and immediate-superior certificate.
- Health information for proposer and spouse for YS: sound-health question; the full question list in PLI sample section 11; family medical history; medical leave/hospitalisation in the last three years; deformity/congenital-defect details; family doctor.
- Conditional additional health information in sample sections 12 and 12.1, personal habits in section 13, and suitability analysis in section 14. The sample labels these as required when sum assured/aggregate sum assured is above ₹20 lakh. This threshold must be checked against current official instructions before implementation.
- Suitability analysis includes affordability, current/projected income and expenditure, savings/assets, and family/dependent details.
- Proponent/spouse declarations and signatures; immediate-superior certificate; agent/DO/FO/sales-person certification; medical examiner certificate and official-use fields.

## RPLI-only sections
- Scheme options from supplied sample: WLA, CWLA, EA, AEA and GY (Gram Suraksha). Confirm current product names/codes before production.
- RPLI health section: current sound-health question; all listed medical-history questions; hospitalisation during the last three years (up to three rows); physical deformity/congenital defect and details.
- RPLI declarations: proposer declaration, illiterate-proposer/declarant declaration, agent/sales-person declaration, medical examiner certificate and official-use/receipt fields.
- RPLI sample page 5 instructions say Aadhaar/PAN are optional; confirm the current official process before asking for these details or documents.

## Documents and signatures
- Capture proposer photograph and actual proposer signature/thumb impression; spouse photo/signature only where the official template/process requires it.
- Age proof and other supporting documents only as required by the current official process.
- Never generate, imitate or pre-fill a customer's signature or thumb impression.
- Medical reports and health information are sensitive. They must not be placed in public GitHub files, public URLs, browser local storage or WhatsApp messages.
- Files must use private storage, server-issued upload permissions, ownership checks, file type/size checks, access logs and retention/deletion rules before live collection is enabled.

## Workflow and PDF mapping
1. Customer completes the correct PLI or RPLI form.
2. Server validates the active agent and assigns the application; customer-supplied agent code is only a hint, not authority.
3. Customer reviews the complete proposal and confirms consent/declarations.
4. Application is stored with a generated reference number.
5. Agent reviews the application and records agent-only certification fields.
6. Official PDF is generated by mapping validated fields to the matching supplied template; customer and agent signatures must be actual captured signatures.
7. Official-use, receipt, medical examiner and CPC fields remain blank until completed by the authorised person.

## Production blockers
- Confirm current official PLI/RPLI form revisions and scheme codes.
- Confirm current mandatory/optional fields, sum-assured thresholds, aggregate limits and underwriting requirements with India Post/CPC.
- Implement and test server-side customer submission, private uploads, role-based access and audit logs.
- Map every field to exact PDF page/coordinates and test generated PDFs against the supplied originals.
- Keep real customer data disabled until security and workflow tests pass.


## Portal implementation note — 13 December 2026
- The staff dashboard now writes `proposal_data` using `schema_version: 2`.
- The form includes separate PLI and RPLI sections, with conditional PLI Yugal Suraksha spouse answers, sample higher-sum-assured fields, RPLI health/declaration fields, MWPA, nominee and minor-appointee validation.
- Health questions are not preselected. The operator must record the proposer's explicit response.
- Agent and immediate-superior details can be recorded; actual signatures, photographs, thumb impressions, medical examiner certification and official-use/receipt fields are not generated or fabricated.
- Synthetic PLI, RPLI, minor-nominee and MWPA save-flow simulations passed. This does not replace live permission tests using an approved agent account.
- The v2 data-capture form is not a filled-PDF feature. Keep production PDF output disabled until exact field coordinates, private template storage and rendered acceptance tests are complete.
