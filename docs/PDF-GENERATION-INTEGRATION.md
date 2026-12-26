# PLI / RPLI Official PDF Generation — Operations Guide

Updated: 13 December 2026.

## Official templates
- PLI: `PLI_official_fillable_template.pdf`, derived from the user's PLI A.pdf (8 pages).
- RPLI: `RPLI_official_fillable_template.pdf`, derived from the user's RPLI.pdf (4 proposal pages). The original instruction-only fifth page is omitted from the customer output.
- Field mapping: `fillable_field_manifest.csv` (811 interactive form widgets).
- Template QA notes: `QA_REPORT.txt`.

The original form artwork is retained. Medical examiner, postal-office, receipt, proposer-signature and agent-signature fields are not fabricated or automatically completed.

## Primary Admin: upload the blank templates once
1. Open the staff portal and sign in using the active Primary Admin account.
2. In the dashboard, locate **Official PDF templates — one-time setup**.
3. Select the PLI and RPLI fillable template PDFs saved on the computer.
4. Select **Upload both templates to private storage**.
5. Wait for the success message confirming that both templates were stored.

The upload server checks the signed-in user's Primary Admin role. Files are stored in the private Supabase bucket:
- `pli-rpli-private/templates/PLI_official_fillable_template.pdf`
- `pli-rpli-private/templates/RPLI_official_fillable_template.pdf`

Do not place customer documents, service-role keys or generated proposals in the public GitHub repository.

## Staff: generate a proposal PDF
1. Sign in as an active Agent or Admin.
2. Save a PLI or RPLI application through the authenticated dashboard.
3. Find the saved application in the Applications table.
4. Select **Generate PDF**.
5. The server chooses the correct official template, checks the staff role and (for an Agent) verifies that the application is assigned to that Agent, then generates the PDF.
6. The dashboard provides a signed download link. It expires after 10 minutes. Generate a fresh link when needed.

Generated PDFs are saved privately under `applications/{application-id}/` and the application row records the storage path and generation timestamp. An audit event is recorded.

## Deployed Supabase functions
- `upload-official-templates`: active, JWT required, Primary Admin only.
- `generate-official-pdf`: active, JWT required, Agent / Admin / Primary Admin; Agents may generate only their own assigned applications.
- Existing application creation, staff management and status-change functions remain deployed.

The Supabase service key is used only inside the server function. It must never be added to browser JavaScript or GitHub.

## December 26, 2026 generator update
- RPLI fillable proposal template is four pages because source page 5 is the instruction page marked not to be scanned/uploaded. The generator page-count check now expects four RPLI pages (PLI remains eight pages).
- Health declarations and medical answers are not collected or populated. Printed health sections remain blank for completion by the proposer/authorised person.
- PLI proposer handwritten signature is placed in both marked proposer-signature locations; RPLI proposer signature is placed in its marked signature box.
- Only the PLI MWPA beneficiary/trustee details receive a continuation sheet; unrelated health, suitability and agent-certification details are not appended.

## Current limits and safety rules
- Template upload has not yet been completed from a signed-in Primary Admin browser session.
- There are currently no live application rows, so real end-to-end PDF generation has not yet been tested.
- The current PDF font supports English/Latin characters. Tamil and other unsupported scripts are rejected until a suitable approved font is embedded.
- Very long text that does not fit in a printed field is rejected for review rather than silently clipped.
- MWPA details are included in a clearly titled continuation annexure; ordinary nominee fields are not populated for MWPA.
- Any other data without a suitable field on the official form must be identified for an approved continuation sheet. Do not place it in an unrelated printed box.
- The resulting file is a preparation aid. Confirm the current form edition, mandatory details, scheme rules and acceptance with the responsible postal office before using real customer applications.

## Acceptance tests required before production
- Ordinary PLI and ordinary RPLI.
- PLI Yugal Suraksha including spouse fields.
- One, two and three nominees, with shares correctly filled.
- Minor nominee with appointee.
- PLI MWPA and RPLI MWPA with ordinary nomination kept blank.
- Explicit Yes and No health answers across all questionnaire pages.
- Long names, address fields, dates, phone/email, long declarations and unsupported scripts.
- Verify a different Agent cannot generate another Agent's PDF; verify Admin access follows the intended permissions.
- Compare every generated page against the supplied original PDFs. Confirm signatures, medical examiner and official-use fields remain blank.
