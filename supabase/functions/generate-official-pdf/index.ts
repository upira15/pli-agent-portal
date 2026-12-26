import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { PDFDocument, StandardFonts } from "npm:pdf-lib@1.17.1";

const cors = {
  "Access-Control-Allow-Origin": "https://upira15.github.io",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
type Obj = Record<string, any>;
const obj = (v: unknown): Obj => v && typeof v === "object" && !Array.isArray(v) ? v as Obj : {};
const get = (o: Obj, path: string, fallback: unknown = ""): any => {
  let v: any = o;
  for (const part of path.split(".")) v = v == null ? undefined : v[part];
  return v == null ? fallback : v;
};
const str = (v: unknown): string => v == null ? "" : String(v).trim();
const dateDigits = (v: unknown): string => {
  const s = str(v);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) return m[3] + m[2] + m[1];
  const d = /^(\d{2})[/-](\d{2})[/-](\d{4})$/.exec(s);
  return d ? d[1] + d[2] + d[3] : "";
};
const dateText = (v: unknown): string => {
  const s = str(v), d = dateDigits(s);
  return d ? d.slice(0,2) + "/" + d.slice(2,4) + "/" + d.slice(4) : s;
};
const ageAt = (dob: unknown, at: unknown): string => {
  const d = str(dob), a = str(at);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !/^\d{4}-\d{2}-\d{2}$/.test(a)) return "";
  const b = new Date(d + "T00:00:00Z"), r = new Date(a + "T00:00:00Z");
  let n = r.getUTCFullYear() - b.getUTCFullYear();
  if (r.getUTCMonth() < b.getUTCMonth() || (r.getUTCMonth() === b.getUTCMonth() && r.getUTCDate() < b.getUTCDate())) n--;
  return n >= 0 ? String(n) : "";
};
const splitName = (p: Obj) => {
  const full = str(p.full_name);
  let first = str(p.first_name), middle = str(p.middle_name), last = str(p.last_name);
  const parts = full ? full.split(/\\s+/).filter(Boolean) : [];
  if (!first && parts.length) {
    first = parts[0] || "";
    if (!middle && parts.length > 2) middle = parts.slice(1,-1).join(" ");
    if (!last && parts.length > 1) last = parts[parts.length - 1];
  } else if (first && !last && parts.length > 1) {
    const firstIndex = parts.findIndex(x => x.toLowerCase() === first.toLowerCase());
    const remaining = firstIndex >= 0 ? parts.slice(firstIndex + 1) : [];
    if (remaining.length) {
      if (middle) {
        const middleParts = middle.toLowerCase().split(/\\s+/);
        const rest = remaining.slice(middleParts.length);
        if (rest.length) last = rest.join(" ");
      } else {
        last = remaining[remaining.length - 1];
        if (remaining.length > 1) middle = remaining.slice(0,-1).join(" ");
      }
    }
  }
  return { first, middle, last };
};
const yes = (v: unknown) => ["yes","true","1","y"].includes(str(v).toLowerCase());
const relationshipKey = (s: unknown): string => {
  const v = str(s).toLowerCase().replace(/[.]/g,"").replace(/[-_]/g," ").trim();
  const map: Record<string,string> = {
    brother:"brother", sister:"sister", son:"son", daughter:"daughter", mother:"mother",
    father:"father", spouse:"spouse", wife:"spouse", husband:"spouse",
    "father in law":"father_in_law", "mother in law":"mother_in_law",
  };
  return map[v] || "others";
};
const ageProofKey = (s: unknown): string => {
  const v = str(s).toLowerCase();
  if (v.includes("birth")) return "birth_certificate";
  if (v.includes("matric")) return "matriculation";
  if (v.includes("driv")) return "driving_license";
  if (v.includes("passport")) return "passport";
  if (v === "pan") return "pan";
  if (v.includes("service")) return "service_register";
  if (v.includes("defence") || v.includes("defense")) return "defence_id";
  return "other";
};
const occupationKey = (s: unknown): string => {
  const v = str(s).toLowerCase();
  if (v.includes("central")) return "central_govt";
  if (v.includes("state")) return "state_govt";
  if (v.includes("psu")) return "psu";
  if (v.includes("rail")) return "railway";
  if (v.includes("bank")) return "bank";
  if (v.includes("telecom")) return "telecom";
  if (v.includes("contract")) return "contractual";
  if (v.includes("joint")) return "joint_venture";
  if (v.includes("defence") || v.includes("defense")) return "defence";
  if (v.includes("para")) return "paramilitary";
  if (v.includes("cooperative")) return "cooperative";
  if (v.includes("university") || v.includes("educational")) return "deemed_university";
  return "other";
};
function createValues(kind: string, scheme: string, p: Obj) {
  const t: Record<string,string> = {}, c: Record<string,boolean> = {};
  const T = (k: string, v: unknown) => { const s = str(v); if (s) t[k] = s; };
  const C = (k: string, v: unknown) => { if (v === true) c[k] = true; };
  const D = (base: string, v: unknown) => {
    const digits = dateDigits(v);
    if (digits.length === 8) for (let i=0;i<8;i++) T(base + "__digit" + (i+1), digits[i]);
  };
  const YN = (base: string, v: unknown, yesName = base + "_yes", noName = base + "_no") => {
    if (str(v).toLowerCase() === "yes" || v === true) C(yesName,true);
    else if (str(v).toLowerCase() === "no" || v === false) C(noName,true);
  };
  const proposer = obj(p.proposer), spouse = obj(p.yugal_spouse);
  const given = splitName(proposer), schemeLower = scheme.toUpperCase();
  const comm = obj(proposer.communication_address);
  const perm = yes(proposer.same_address) ? comm : obj(proposer.permanent_address);
  const employment = obj(p.employment), coverage = obj(p.coverage);
  const agent = obj(p.agent_reference), rpli = obj(p.rpli), cert = obj(p.agent_certification);
  const declarations = obj(p.declarations), health = obj(p.health);
  const female = str(proposer.gender).toLowerCase() === "female" ? obj(p.female_details) :
    (schemeLower === "YS" && str(spouse.gender).toLowerCase() === "female" ? obj(spouse.female_details) : {});
  const firstProposalDate = p.proposal_date;
  const declDate = p.declaration_date || p.proposal_date;

  // Policy and proposer identity.
  for (const code of ["WLA","CWA","CWLA","EA","AEA","YS","GY"]) if (code === schemeLower) {
    C("policy_" + code.toLowerCase(),true);
  }
  T("proposer_first_name",given.first); T("proposer_middle_name",given.middle); T("proposer_last_name",given.last);
  T("father_name",proposer.parent_type === "Father" ? proposer.father_or_mother_name : "");
  T("husband_name",proposer.spouse_name);
  C("proposer_gender_m",str(proposer.gender).toLowerCase()==="male");
  C("proposer_gender_f",str(proposer.gender).toLowerCase()==="female");
  T("marital_status",proposer.marital_status);
  D("proposer_dob",proposer.date_of_birth); if (kind==="RPLI") { D("proposal_date",firstProposalDate); D("declaration_date",declDate); }
  const proof = ageProofKey(proposer.age_proof_type);
  if (kind === "PLI") {
    if (proof !== "other") C("age_proof_" + proof,true);
    T("age_proof_service_register_number",proposer.age_proof_detail);
  } else {
    C("age_proof_" + proof,true); T("age_proof_other_details",proposer.age_proof_detail);
    C("proposer_title_mr",["mr","m/s","master"].includes(str(proposer.salutation).toLowerCase()));
    C("proposer_title_mrs",str(proposer.salutation).toLowerCase()==="mrs");
    C("proposer_title_ms",str(proposer.salutation).toLowerCase()==="ms");
    C("father_name_selected",str(proposer.parent_type)==="Father");
    C("mother_name_selected",str(proposer.parent_type)==="Mother");
  }
  T("father_or_mother_name",proposer.father_or_mother_name);
  T("aadhaar_number",proposer.aadhaar); T("pan_number",proposer.pan);
  T("nationality",proposer.nationality);
  C("proposer_gender_gender_m",str(proposer.gender).toLowerCase()==="male");
  C("proposer_gender_gender_f",str(proposer.gender).toLowerCase()==="female");
  C("proposer_gender_gender_other",str(proposer.gender).toLowerCase()==="other");
  C("marital_marital_married",str(proposer.marital_status).toLowerCase()==="married");
  C("marital_marital_unmarried",str(proposer.marital_status).toLowerCase()==="unmarried");
  C("marital_marital_other",str(proposer.marital_status).toLowerCase()==="others");
  T("female_children_count",female.children_count);
  YN("female_pregnant",female.pregnant);
  T("female_expected_delivery_date",female.expected_delivery_month);
  D("female_last_delivery_date",female.last_delivery_date);
  T("female_pregnancy_or_surgery_details",female.pregnancy_history);
  T("ys_spouse_name",spouse.full_name);
  D("ys_spouse_dob",spouse.date_of_birth);
  T("ys_spouse_age_proof_number",spouse.age_proof_detail);
  T("ys_spouse_aadhaar_number",spouse.aadhaar); T("ys_spouse_nationality",spouse.nationality);
  if (kind === "PLI") {
    const sk = ageProofKey(spouse.age_proof_type);
    if (sk !== "other") C("ys_spouse_age_proof_" + sk,true);
  }

  // Contact and addresses.
  const line1 = str(comm.line1 || comm.street || comm.building || comm.address_line1 || comm.village || comm.locality);
  const line2 = str(comm.line2 || comm.address_line2);
  T("communication_address_line1",line1); T("communication_address_line2",line2);
  T("communication_village",comm.village || comm.locality); T("communication_taluka",comm.taluka);
  T("communication_city",comm.city); T("communication_district",comm.district);
  T("communication_state",comm.state); T("communication_country",comm.country); T("communication_pin",comm.pin);
  T("permanent_address_line1",perm.line1 || perm.street || perm.building || perm.address_line1 || perm.village || perm.locality);
  T("permanent_address_line2",perm.line2 || perm.address_line2);
  T("permanent_village",perm.village || perm.locality); T("permanent_taluka",perm.taluka);
  T("permanent_city",perm.city); T("permanent_district",perm.district);
  T("permanent_state",perm.state); T("permanent_country",perm.country); T("permanent_pin",perm.pin);
  C("same_communication_permanent_address",yes(proposer.same_address));
  T("phone_std",proposer.phone_std); T("mobile_number",proposer.mobile); T("email",proposer.email);
  T("communication_post_office",comm.post_office); T("communication_taluka_district",[comm.taluka,comm.district].filter(Boolean).join(" / "));
  T("communication_mobile",proposer.mobile); T("communication_email",proposer.email);
  T("permanent_post_office",perm.post_office); T("permanent_taluka_district",[perm.taluka,perm.district].filter(Boolean).join(" / "));
  T("permanent_mobile",proposer.mobile); T("permanent_email",proposer.email);

  // Occupation, employment and education.
  T("occupation_other",proposer.occupation_other || (kind==="RPLI" ? proposer.occupation : ""));
  T("occupation",proposer.occupation || employment.occupation_category);
  T("organization_name",employment.organisation); T("designation",employment.designation);
  D("date_of_entry_service",employment.service_entry_date);
  T("immediate_superior_designation",employment.immediate_superior);
  T("employment_pan",employment.pan || proposer.pan); T("monthly_income",proposer.monthly_income ?? employment.monthly_income);
  T("ddo_code",employment.ddo_code); T("office_phone",employment.office_phone); T("official_email",employment.official_email);
  const office = obj(employment.office_address);
  T("office_address_line1",employment.office_address); T("office_village",office.village);
  T("office_taluka",office.taluka); T("office_city",office.city); T("office_district",office.district);
  T("office_state",office.state); T("office_country",office.country); T("office_pin",office.pin);
  const occupationValue = str(employment.occupation_category || proposer.occupation);
  if (occupationValue && !["other","other / non-standard"].includes(occupationValue.toLowerCase())) C("occupation_" + occupationKey(occupationValue),true);
  if (kind==="PLI" && occupationValue.toLowerCase()==="other") T("occupation_other",proposer.occupation_other || occupationValue);

  const qual = str(employment.qualification).toLowerCase();
  const qMap: Record<string,string> = { "post graduate":"postgraduate","graduate":"graduate","diploma":"diploma","senior secondary":"higher_secondary","high school":"high_school","middle class":"middle","primary education":"primary","illiterate":"illiterate","other":"other" };
  if (qMap[qual]) C("qualification_" + qMap[qual],true);
  T("qualification_other_details",qual==="other" ? employment.qualification_other : "");

  // Cover and premium.
  YN("existing_policy",proposer.existing_policy);
  C("existing_policy_yes",yes(proposer.existing_policy)); C("existing_policy_no",str(proposer.existing_policy).toLowerCase()==="no");
  T("existing_policy_customer_id",proposer.customer_id);
  T("premium_ceasing_age",coverage.maturity_age); T("policy_term_years",coverage.policy_term_years);
  T("sum_assured",coverage.sum_assured); T("premium_amount",coverage.premium);
  T("initial_premium_payment_mode",coverage.initial_payment_mode);
  T("subsequent_premium_payment_mode",coverage.subsequent_payment_mode);
  const freq = str(coverage.premium_frequency).toLowerCase().replace(/[ -]/g,"_");
  if (freq.includes("monthly")) C("premium_frequency_monthly",true);
  if (freq.includes("quarter")) C("premium_frequency_quarterly",true);
  if (freq.includes("half")) C("premium_frequency_half_yearly",true);
  if (freq.includes("year")) C("premium_frequency_yearly",true);

  // Ordinary nominees. Never place MWPA beneficiaries into ordinary nomination boxes.
  const nominees = Array.isArray(p.nominees) ? p.nominees.slice(0,3) : [];
  for (let i=0;i<3;i++) {
    const n = obj(nominees[i]), idx=i+1, np="nominee_"+idx+"_";
    const nm=splitName({full_name:n.name,first_name:n.first_name,middle_name:n.middle_name,last_name:n.last_name});
    const address=obj(n.address && typeof n.address==="object" ? n.address : {});
    if (kind === "PLI") {
      T(np+"first_name",nm.first); T(np+"middle_name",nm.middle); T(np+"last_name",nm.last);
      C(np+"relationship_"+relationshipKey(n.relationship),!!str(n.relationship));
      T(np+"share",n.share_percent); C(np+"gender_m",str(n.gender).toLowerCase()==="male"); C(np+"gender_f",str(n.gender).toLowerCase()==="female");
      D(np+"dob",n.date_of_birth); T(np+"age",ageAt(n.date_of_birth,firstProposalDate));
      T(np+"address_line1",typeof n.address==="string" ? n.address : address.line1);
      T(np+"address_line2",address.line2); T(np+"village",address.village); T(np+"taluka",address.taluka);
      T(np+"city",address.city); T(np+"district",address.district); T(np+"state",address.state);
      T(np+"country",address.country); T(np+"pin",address.pin); T(np+"phone",n.mobile); T(np+"email",n.email);
    } else {
      const addr = typeof n.address==="string" ? n.address : [address.line1,address.line2,address.village,address.city,address.post_office,address.taluka,address.district,address.state,address.pin].filter(Boolean).join(", ");
      T(np+"name_address",[n.name,addr].filter(Boolean).join("\n"));
      T(np+"gender",n.gender); T(np+"dob",dateText(n.date_of_birth)); T(np+"aadhaar",n.aadhaar);
      T(np+"relationship",n.relationship); T(np+"share",n.share_percent);
      T(np+"contact",[n.mobile,n.email].filter(Boolean).join(" / "));
    }
  }
  const ap = obj(p.appointee), apName=splitName({full_name:ap.full_name});
  T("appointee_first_name",apName.first); T("appointee_middle_name",apName.middle); T("appointee_last_name",apName.last);
  T("appointee_relationship",ap.relationship); T("appointee_mobile",ap.mobile);
  C("appointee_gender_m",str(ap.gender).toLowerCase()==="male"); C("appointee_gender_f",str(ap.gender).toLowerCase()==="female");
  D("appointee_dob",ap.date_of_birth); T("appointee_phone",ap.mobile); T("appointee_email",ap.email);
  const apAddr=obj(ap.address); T("appointee_address_line1",typeof ap.address==="string"?ap.address:apAddr.line1);
  T("appointee_address_line2",apAddr.line2); T("appointee_village",apAddr.village); T("appointee_taluka",apAddr.taluka);
  T("appointee_city",apAddr.city); T("appointee_district",apAddr.district); T("appointee_state",apAddr.state);
  T("appointee_country",apAddr.country); T("appointee_pin",apAddr.pin);

  // Existing policies and other insurers.
  const ownPolicies = Array.isArray(p.existing_pli_rpli_policies) ? p.existing_pli_rpli_policies : [];
  const otherPolicies = Array.isArray(p.other_insurer_policies) ? p.other_insurer_policies : [];
  if (kind==="PLI") {
    ownPolicies.slice(0,6).forEach((x:any,i:number)=>{
      const n=i+1,b="other_pli_policy_"+n+"_";
      T(b+"number",x.policy_no); T(b+"type",x.type); T(b+"sum_assured",x.sum_assured); T(b+"maturity_date",dateText(x.maturity_date));
    });
    T("other_pli_policy_total",ownPolicies.reduce((a:number,x:any)=>a+Number(x.sum_assured||0),0));
    otherPolicies.slice(0,6).forEach((x:any,i:number)=>{
      const b="other_company_policy_"+(i+1)+"_";
      T(b+"number",x.policy_no); T(b+"type",x.type); T(b+"insurer",x.insurer); T(b+"sum_assured",x.sum_assured); T(b+"maturity_date",dateText(x.maturity_date));
    });
    T("other_company_policy_total",otherPolicies.reduce((a:number,x:any)=>a+Number(x.sum_assured||0),0));
  } else {
    [...ownPolicies,...otherPolicies].slice(0,4).forEach((x:any,i:number)=>{
      const b="other_policy_"+(i+1)+"_";
      T(b+"number",x.policy_no); T(b+"type",x.type); T(b+"company",x.insurer || x.type);
      T(b+"sum_assured",x.sum_assured); T(b+"maturity_date",dateText(x.maturity_date));
    });
    T("other_policy_total",[...ownPolicies,...otherPolicies].reduce((a:number,x:any)=>a+Number(x.sum_assured||0),0));
  }

  // Health declarations are intentionally not collected or populated in this workflow.
  // Keep only the selected RPLI agent/group, female-proposer and declaration-date fields.
  if (kind==="RPLI") {
    T("agent_advisor_code",agent.assigned_agent_code || rpli.agent_code);
    T("agent_salesperson_name",agent.assigned_agent_name || cert.name || agent.prepared_by);
    T("group_leader_name_code",[rpli.group_leader_name,rpli.group_leader_code].filter(Boolean).join(" / "));
    const femaleR=obj(p.female_details);
    T("female_children_count",femaleR.children_count);
    YN("female_pregnant",femaleR.pregnant);
    T("female_expected_delivery_date",femaleR.expected_delivery_month);
    D("proponent_declaration_date",declDate);
  }
  // PLI MWPA details are supplied on a clearly labelled continuation sheet.
  if (kind==="PLI" && (str(p.nomination_mode).toUpperCase()==="MWPA" || yes(get(p,"mwpa.enabled")))) {
    const beneficiaryList=Array.isArray(get(p,"mwpa.beneficiaries",[]))?get(p,"mwpa.beneficiaries",[]):[];
    const firstBeneficiary=obj(beneficiaryList[0]);
    T("mwpa_beneficiary_details",[firstBeneficiary.name,"See attached MWPA continuation sheet"].filter(Boolean).join(" - "));
  }
  return { t, c };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  const origin = req.headers.get("origin");
  if (origin && origin !== "https://upira15.github.io") return reply({ error: "Origin not allowed" }, 403);
  const url=Deno.env.get("SUPABASE_URL"), anon=Deno.env.get("SUPABASE_ANON_KEY");
  const service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"), auth=req.headers.get("Authorization");
  if(!url||!anon||!service||!auth?.startsWith("Bearer ")) return reply({error:"Server configuration or staff sign-in missing"},500);
  const user=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
  const {data:u,error:ue}=await user.auth.getUser(auth.slice(7));
  if(ue||!u.user) return reply({error:"Valid staff sign-in required"},401);
  const db=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:actor,error:pe}=await db.from("staff_profiles").select("role,status").eq("user_id",u.user.id).maybeSingle();
  if(pe) return reply({error:"Could not verify staff permissions"},500);
  if(!actor||actor.status!=="active"||!["agent","admin","primary_admin"].includes(actor.role)) return reply({error:"Active staff account required"},403);
  let body:Obj; try{body=await req.json()}catch{return reply({error:"Invalid JSON"},400)}
  const id=str(body.application_id);
  if(!/^[0-9a-f-]{36}$/i.test(id)) return reply({error:"A valid application ID is required"},400);
  const {data:app,error:ae}=await db.from("applications")
    .select("id,application_number,insurance_type,agent_user_id,status,proposal_data,private_files")
    .eq("id",id).maybeSingle();
  if(ae) return reply({error:"Could not retrieve application"},500);
  if(!app) return reply({error:"Application not found"},404);
  if(actor.role==="agent" && app.agent_user_id!==u.user.id) return reply({error:"This application is not assigned to your agent account"},403);
  const kind=str(app.insurance_type).toUpperCase();
  if(!["PLI","RPLI"].includes(kind)) return reply({error:"Unknown insurance type"},400);
  const bucket=db.storage.from("pli-rpli-private");
  const templatePath=kind==="PLI"?"templates/PLI_official_fillable_template.pdf":"templates/RPLI_official_fillable_template.pdf";
  const {data:template,error:te}=await bucket.download(templatePath);
  if(te||!template) return reply({error:"Official "+kind+" template is not uploaded yet. The Primary Admin must upload both fillable templates from the dashboard."},409);
  try {
    const bytes=new Uint8Array(await template.arrayBuffer());
    const pdf=await PDFDocument.load(bytes,{updateMetadata:false});
    const expectedPages=kind==="PLI"?8:4;
    if(pdf.getPageCount()!==expectedPages) return reply({error:"The uploaded "+kind+" template has "+pdf.getPageCount()+" pages; expected "+expectedPages+". Re-upload the correct official template."},422);
    const form=pdf.getForm();
    const proposal=obj(app.proposal_data);
    const scheme=str(proposal.scheme);
    const values=createValues(kind,scheme,proposal);
    const baseFont=await pdf.embedFont(StandardFonts.Helvetica);
    const fieldNames=new Set(form.getFields().map(f=>f.getName()));
    // Match only within the selected insurance template. Normalize case and
    // separators so field naming style differences do not silently blank data.
    const normalizeFieldName=(name:string)=>name.toLowerCase()
      .replace(/^(pli|rpli)[_ .-]+/,"")
      .replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"");
    const normalizedFields=new Map<string,string>();
    for(const actual of fieldNames) {
      const normalized=normalizeFieldName(actual);
      if(normalized && !normalizedFields.has(normalized)) normalizedFields.set(normalized,actual);
    }
    const resolveField=(name:string)=>fieldNames.has(name)?name:
      (normalizedFields.get(normalizeFieldName(name)) || null);
    const unmappedTextFields:string[]=[],unmappedCheckboxFields:string[]=[],mappedTextFields:string[]=[],textFieldTypeSample:string[]=[],textWriteErrors:string[]=[];
    let filledText=0,filledChecks=0,unmatchedText=0,unmatchedChecks=0;
    for(const [name,value] of Object.entries(values.t)){
      if(!value) continue;
      const actualName=resolveField(name);
      if(!actualName){unmatchedText++;unmappedTextFields.push(name);continue;}
      try {
        const rawField=form.getField(actualName); textFieldTypeSample.push(actualName+" => "+rawField.constructor.name); const field=form.getTextField(actualName);
        const cleanValue=value.replace(/[\r\n]+/g," / ").trim();
        if(/[^\x09\x0A\x0D\x20-\x7E]/.test(cleanValue)) {
          return reply({error:"This application includes non-Latin characters in '"+name+"'. Add an approved Unicode Tamil/Indian-language PDF font before generating this document."},422);
        }
        if(cleanValue.length>300) return reply({error:"The value for '"+name+"' is too long for the official form box. Correct it or use an approved annexure."},422);
        const widget=field.acroField.getWidgets()[0];
        const rect=widget?.getRectangle();
        const usableWidth=Math.max(1,(rect?.width||60)-4);
        const measured=baseFont.widthOfTextAtSize(cleanValue,1);
        const fontSize=Math.min(8,usableWidth/Math.max(1,measured));
        if(fontSize<4) return reply({error:"The value for '"+name+"' will not fit legibly in the official form box. Shorten it or provide a separate supporting sheet."},422);
        field.setText(cleanValue);
        field.setFontSize(Math.max(4,fontSize));
        filledText++;mappedTextFields.push(name+" => "+actualName);
      } catch (e) { unmatchedText++;unmappedTextFields.push(name); if(textWriteErrors.length<20) textWriteErrors.push(name+" => "+String(e)); }
    }
    for(const [name,checked] of Object.entries(values.c)){
      if(!checked) continue;
      const actualName=resolveField(name);
      if(!actualName){unmatchedChecks++;unmappedCheckboxFields.push(name);continue;}
      try { form.getCheckBox(actualName).check(); filledChecks++; } catch { unmatchedChecks++;unmappedCheckboxFields.push(name); }
    }
    const mappingDiagnostics={template_form_field_count:fieldNames.size,proposed_text_values:Object.keys(values.t).length,nonempty_text_values:Object.entries(values.t).slice(0,60),matched_text_values:filledText,unmatched_text_values:unmatchedText,proposed_checkbox_values:Object.keys(values.c).length,matched_checkbox_values:filledChecks,unmatched_checkbox_values:unmatchedChecks,matched_text_fields:mappedTextFields.slice(0,60),unmatched_text_fields:unmappedTextFields.slice(0,60),text_field_type_sample:textFieldTypeSample.slice(0,30),text_write_errors:textWriteErrors,template_field_name_sample:Array.from(fieldNames).slice(0,120),proposal_root_keys:Object.keys(proposal),proposer_data_keys:Object.keys(obj(proposal.proposer)),template_path:templatePath};
    if(filledText<5) return reply({success:false,error:"PDF field mapping failed. Only "+filledText+" text fields matched; no blank PDF was saved.",diagnostics:mappingDiagnostics},200);
    // Update appearances once, then flatten without repeating that pass.
    form.updateFieldAppearances(baseFont);
    form.flatten({updateFieldAppearances:false});

    // Insert uploaded customer photographs and handwritten signatures into the
    // reserved spaces on the official templates. Never fill agent/official boxes.
    const uploaded = Array.isArray(app.private_files) ? app.private_files as Record<string, unknown>[] : [];
    const imageFor = async (kindName: string) => {
      const item = uploaded.find(x => x.kind === kindName && typeof x.path === "string");
      if (!item) return null;
      const { data, error } = await bucket.download(String(item.path));
      if (error || !data) throw new Error("Could not retrieve uploaded " + kindName + ".");
      const bytes = new Uint8Array(await data.arrayBuffer());
      const mime = str(item.content_type);
      if (mime === "image/png") return await pdf.embedPng(bytes);
      if (mime === "image/jpeg") return await pdf.embedJpg(bytes);
      throw new Error("Unsupported stored image type for " + kindName + ".");
    };
    const drawFit = (pageIndex: number, image: any, x: number, top: number, width: number, height: number) => {
      if (!image) return;
      const page = pdf.getPage(pageIndex);
      const fitted = image.scaleToFit(width, height);
      page.drawImage(image, { x: x + (width - fitted.width) / 2, y: page.getHeight() - top - (height + fitted.height) / 2, width: fitted.width, height: fitted.height });
    };
    const proposerPhoto = await imageFor("proposer_photo");
    const proposerSignature = await imageFor("proposer_signature");
    const spousePhoto = kind === "PLI" && scheme === "YS" ? await imageFor("spouse_photo") : null;
    const spouseSignature = kind === "PLI" && scheme === "YS" ? await imageFor("spouse_signature") : null;
    if (kind === "PLI") {
      drawFit(0, spousePhoto, 429.5, 16.5, 72, 92.8);
      drawFit(0, proposerPhoto, 504.1, 16.5, 72, 92.8);
      // Page 7: spouse and proposer signature lines in the declaration section.
      drawFit(6, spouseSignature, 75, 338, 195, 34);
      drawFit(6, proposerSignature, 340, 338, 225, 34);
      // The official PLI acknowledgement page also has a proposer signature box.
      drawFit(7, proposerSignature, 404.9, 270.2, 164.1, 39.7);
    } else {
      drawFit(0, proposerPhoto, 474, 14.5, 83.5, 86);
      // RPLI page 3: proposer signature/thumb-impression reserved box.
      drawFit(2, proposerSignature, 419.4, 398.8, 126.9, 37);
    }

    // Only PLI MWPA beneficiary/trustee details need a continuation sheet.
    // Unselected health, suitability, agent-certification and other declaration data
    // are deliberately not copied onto the customer PDF.
    const mwpaSelected = kind==="PLI" && (str(proposal.nomination_mode).toUpperCase()==="MWPA" || yes(get(proposal,"mwpa.enabled")));
    if (mwpaSelected) {
      const beneficiaries = Array.isArray(get(proposal,"mwpa.beneficiaries",[])) ? get(proposal,"mwpa.beneficiaries",[]) : [];
      const trustee = obj(get(proposal,"mwpa.trustee",{}));
      const lines:string[] = [
        "CONTINUATION SHEET - PLI MWPA BENEFICIARY / TRUSTEE DETAILS",
        "Attached to the original official PLI proposal form",
        "Application No.: "+str(app.application_number),
        "Scheme: "+scheme,
        "Proposer: "+str(get(proposal,"proposer.full_name"))
      ];
      beneficiaries.slice(0,3).forEach((b:any,i:number)=>{
        lines.push("", "BENEFICIARY "+(i+1));
        if(str(b.name)) lines.push("Name: "+str(b.name));
        if(str(b.date_of_birth)) lines.push("Date of birth: "+dateText(b.date_of_birth));
        if(str(b.relationship)) lines.push("Relationship: "+str(b.relationship));
        if(b.share_percent!==undefined && b.share_percent!==null) lines.push("Share: "+String(b.share_percent)+"%");
        if(str(b.address)) lines.push("Address: "+str(b.address));
      });
      lines.push("", "TRUSTEE DETAILS");
      for (const [label,value] of [
        ["Trustee type",trustee.type],["Trust name",trustee.trust_name],
        ["Individual trustee name",trustee.name],["Relationship",trustee.relationship],
        ["Address",trustee.address],["Phone",trustee.phone],["Email",trustee.email]
      ]) if(str(value)) lines.push(label+": "+str(value));
      const allText=lines.join("\n");
      if(/[^\x09\x0A\x0D\x20-\x7E]/.test(allText)) {
        return reply({error:"MWPA continuation details contain non-Latin text. Add an approved Unicode PDF font before generating."},422);
      }
      const wrapped:string[]=[];
      for(const line of lines) {
        if(!line) { wrapped.push(""); continue; }
        const words=line.split(/\s+/); let current="";
        for(const word of words) {
          const next=current?current+" "+word:word;
          if(baseFont.widthOfTextAtSize(next,9)>510 && current) { wrapped.push(current); current=word; }
          else current=next;
        }
        if(current) wrapped.push(current);
      }
      let pageIndex=0;
      while(pageIndex<wrapped.length) {
        const annexure=pdf.addPage([595.28,841.89]);
        let y=790, lineIndex=0;
        while(pageIndex<wrapped.length && y>55) {
          const line=wrapped[pageIndex];
          const size=pageIndex===0?13:(pageIndex<5?10:9);
          annexure.drawText(line,{x:42,y,size,font:baseFont});
          y-=pageIndex===0?26:15;
          pageIndex++;lineIndex++;
        }
        if(lineIndex===0) return reply({error:"Could not lay out the MWPA continuation page."},500);
      }
    }
    // Validate the loaded document's page count before saving. Re-opening the
    // complete output PDF here duplicated a full parse and exceeded the Edge CPU
    // budget on the official templates.
    const generatedPageCount=pdf.getPageCount();
    if(generatedPageCount < expectedPages) return reply({error:"Generated PDF validation failed: original official pages are missing."},500);
    const output=await pdf.save({useObjectStreams:true,addDefaultPage:false,updateFieldAppearances:false});
    if(output.length<1000) return reply({error:"Generated PDF validation failed: output is unexpectedly small."},500);
    if(output.length>9*1024*1024) return reply({error:"Generated PDF exceeds the private bucket file limit"},413);
    const safeNo=str(app.application_number).replace(/[^A-Za-z0-9_-]/g,"_").slice(0,80);
    const path="applications/"+id+"/"+safeNo+"-"+kind+"-official.pdf";
    const {error:uploadError}=await bucket.upload(path,output,{contentType:"application/pdf",cacheControl:"0",upsert:true});
    if(uploadError) return reply({error:"Could not save the completed PDF privately: "+uploadError.message},500);
    const generatedAt=new Date().toISOString();
    const nextStatus=["submitted","under_review","pdf_ready"].includes(str(app.status))?"pdf_ready":app.status;
    const {error:updateError}=await db.from("applications").update({pdf_storage_path:path,pdf_generated_at:generatedAt,status:nextStatus,updated_at:generatedAt}).eq("id",id);
    if(updateError) return reply({error:"PDF was stored, but the application record could not be updated"},500);
    await db.from("application_events").insert({application_id:id,actor_user_id:u.user.id,event_type:"official_pdf_generated",details:{insurance_type:kind,filled_text_fields:filledText,filled_checkboxes:filledChecks}});
    const {data:preview,error:previewError}=await bucket.createSignedUrl(path,600);
    if(previewError||!preview?.signedUrl) return reply({error:"PDF was generated and stored, but a preview link could not be created"},500);
    const {data:signed,error:signedError}=await bucket.createSignedUrl(path,600,{"download":safeNo+"-"+kind+"-official.pdf"});
    if(signedError||!signed?.signedUrl) return reply({error:"PDF was generated and stored, but a download link could not be created"},500);
    return reply({
      success:true,application_number:app.application_number,insurance_type:kind,
      filled_text_fields:filledText,filled_checkboxes:filledChecks,
      pdf_page_count:generatedPageCount,
      unmapped_fields:unmatchedText+unmatchedChecks,
      unmapped_text_field_names:unmappedTextFields.slice(0,40),
      unmapped_checkbox_field_names:unmappedCheckboxFields.slice(0,40),
      field_mapping_diagnostics:mappingDiagnostics,
      pdf_storage_path:path,preview_url:preview.signedUrl,signed_url:signed.signedUrl,
      signed_url_expires_in_seconds:600,
      warning:"Check the completed PDF carefully. This automated fill is a preparation aid, not approval by India Post. Signature, medical examiner and postal-office sections remain blank."
    });
  } catch(error) {
    console.error("official pdf generation failed",error);
    return reply({error:"PDF generation failed. Verify the uploaded blank template and field names, then inspect the function logs."},500);
  }
});