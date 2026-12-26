// Turns saved applications into the column layout of the Web_Data sheet in the Excel forms.
export const HEADERS = {"PLI": ["agent_name", "agent_code", "proposal_no", "receipt_date", "li7a", "amt_deposited", "dep_po", "receipt_no", "policy_no", "proposal_date", "declaration_date", "policy_type", "title", "first_name", "middle_name", "last_name", "father_name", "spouse_of", "gender", "marital", "dob", "age_proof", "age_proof_no", "aadhaar", "nationality", "children", "pregnant", "last_delivery", "exp_delivery", "abortion_details", "ys_name", "ys_dob", "ys_age_proof", "ys_proof_no", "ys_aadhaar", "ys_nationality", "comm_same", "comm_line", "comm_village", "comm_taluka", "comm_city", "comm_district", "comm_state", "comm_country", "comm_pin", "perm_line", "perm_village", "perm_taluka", "perm_city", "perm_district", "perm_state", "perm_country", "perm_pin", "phone", "mobile", "email", "occupation", "occupation_other", "organisation", "designation", "service_date", "superior", "pan", "income", "ddo", "office_line", "office_village", "office_taluka", "office_city", "office_district", "office_state", "office_country", "office_pin", "office_phone", "office_email", "qualification", "qualification_other", "nom1_first", "nom1_middle", "nom1_last", "nom1_rel", "nom1_gender", "nom1_dob", "nom1_age", "nom1_share", "nom1_rel_other", "nom1_line", "nom1_village", "nom1_taluka", "nom1_city", "nom1_district", "nom1_state", "nom1_country", "nom1_pin", "nom1_phone", "nom1_email", "nom2_first", "nom2_middle", "nom2_last", "nom2_rel", "nom2_gender", "nom2_dob", "nom2_age", "nom2_share", "nom2_rel_other", "nom2_line", "nom2_village", "nom2_taluka", "nom2_city", "nom2_district", "nom2_state", "nom2_country", "nom2_pin", "nom2_phone", "nom2_email", "nom3_first", "nom3_middle", "nom3_last", "nom3_rel", "nom3_gender", "nom3_dob", "nom3_age", "nom3_share", "nom3_rel_other", "nom3_line", "nom3_village", "nom3_taluka", "nom3_city", "nom3_district", "nom3_state", "nom3_country", "nom3_pin", "nom3_phone", "nom3_email", "app_first", "app_middle", "app_last", "app_rel", "app_gender", "app_dob", "app_age", "app_line", "app_village", "app_taluka", "app_city", "app_district", "app_state", "app_country", "app_pin", "app_phone", "app_email", "pol1_no", "pol1_type", "pol1_sum", "pol1_mat", "pol2_no", "pol2_type", "pol2_sum", "pol2_mat", "pol3_no", "pol3_type", "pol3_sum", "pol3_mat", "pol4_no", "pol4_type", "pol4_sum", "pol4_mat", "pol5_no", "pol5_type", "pol5_sum", "pol5_mat", "pol6_no", "pol6_type", "pol6_sum", "pol6_mat", "oth1_no", "oth1_type", "oth1_ins", "oth1_sum", "oth1_mat", "oth2_no", "oth2_type", "oth2_ins", "oth2_sum", "oth2_mat", "oth3_no", "oth3_type", "oth3_ins", "oth3_sum", "oth3_mat", "oth4_no", "oth4_type", "oth4_ins", "oth4_sum", "oth4_mat", "oth5_no", "oth5_type", "oth5_ins", "oth5_sum", "oth5_mat", "oth6_no", "oth6_type", "oth6_ins", "oth6_sum", "oth6_mat", "ceasing_age", "term", "sum_assured", "premium", "pay_initial", "pay_next", "pay_freq", "sound_health", "dis1", "dis1_sp", "dis2", "dis2_sp", "dis3", "dis3_sp", "dis4", "dis4_sp", "dis5", "dis5_sp", "dis6", "dis6_sp", "dis7", "dis7_sp", "dis8", "dis8_sp", "dis9", "dis9_sp", "dis10", "dis10_sp", "dis11", "dis11_sp", "dis12", "dis12_sp", "dis13", "dis13_sp", "dis14", "dis14_sp", "dis15", "dis15_sp", "family_history", "family_details", "lv1_kind", "lv1_period", "lv1_ail", "lv1_hosp", "lv1_from", "lv1_to", "lv2_kind", "lv2_period", "lv2_ail", "lv2_hosp", "lv2_from", "lv2_to", "lv3_kind", "lv3_period", "lv3_ail", "lv3_hosp", "lv3_from", "lv3_to", "deformity", "deformity_type", "deformity_nature", "family_doctor", "add1", "add1_sp", "add2", "add2_sp", "add3", "add3_sp", "add5", "add5_sp", "add6", "add6_sp", "add7", "add7_sp", "add8", "add8_sp", "add9", "add9_sp", "add10", "add10_sp", "fem1", "fem2", "fem3", "smoke", "smoke_freq", "alcohol", "alcohol_freq", "drugs", "drugs_freq", "habits_any", "habits_other", "yearly1", "yearly2", "yearly3", "yearly4", "yearly5", "yearly6", "yearly7", "monthly1", "monthly2", "monthly3", "monthly4", "monthly5", "monthly6", "monthly7", "inc1", "inc2", "inc3", "inc4", "inc5", "inc6", "inc7", "exp1", "exp2", "exp3", "exp4", "exp5", "exp6", "exp7", "assets", "asset_details", "dep1_name", "dep1_g", "dep1_rel", "dep1_dob", "dep1_occ", "dep1_d", "dep2_name", "dep2_g", "dep2_rel", "dep2_dob", "dep2_occ", "dep2_d", "dep3_name", "dep3_g", "dep3_rel", "dep3_dob", "dep3_occ", "dep3_d", "dep4_name", "dep4_g", "dep4_rel", "dep4_dob", "dep4_occ", "dep4_d", "hyp", "hyp_years", "med_fee", "parent_decl", "age_at_entry", "spouse_parent", "spouse_age", "emp_status", "employer", "sup_name", "sup_desig", "sup_date", "place", "premium_rate", "mwpa_beneficiaries", "mwpa_trustee"], "RPLI": ["agent_code", "agent_name", "group_leader", "proposal_date", "declaration_date", "policy_type", "existing_policy", "customer_id", "title", "first_name", "middle_name", "last_name", "aadhaar", "pan", "parent_type", "parent_first", "parent_middle", "parent_last", "gender", "dob", "marital", "age_proof", "age_proof_other", "children", "pregnant", "exp_delivery", "comm_same", "comm_line", "comm_village", "comm_po", "comm_district", "comm_state", "comm_pin", "mobile", "email", "perm_line", "perm_village", "perm_po", "perm_district", "perm_state", "perm_pin", "perm_mobile", "perm_email", "occupation", "income", "nom1_name", "nom1_line", "nom1_gender", "nom1_dob", "nom1_aadhaar", "nom1_rel", "nom1_share", "nom1_contact", "nom2_name", "nom2_line", "nom2_gender", "nom2_dob", "nom2_aadhaar", "nom2_rel", "nom2_share", "nom2_contact", "nom3_name", "nom3_line", "nom3_gender", "nom3_dob", "nom3_aadhaar", "nom3_rel", "nom3_share", "nom3_contact", "app_first", "app_middle", "app_last", "app_rel", "app_gender", "app_dob", "app_phone", "mwpa_beneficiaries", "pol1_no", "pol1_type", "pol1_cat", "pol1_sum", "pol1_mat", "pol2_no", "pol2_type", "pol2_cat", "pol2_sum", "pol2_mat", "pol3_no", "pol3_type", "pol3_cat", "pol3_sum", "pol3_mat", "pol4_no", "pol4_type", "pol4_cat", "pol4_sum", "pol4_mat", "ceasing_age", "term", "sum_assured", "premium", "pay_initial", "pay_next", "pay_freq", "sound_health", "dis1", "dis2", "dis3", "dis4", "dis5", "dis6", "dis7", "dis8", "dis9", "dis10", "dis11", "dis12", "dis13", "dis14", "dis15", "dis16", "lv1_hosp", "lv1_hp", "lv1_ail", "lv2_hosp", "lv2_hp", "lv2_ail", "lv3_hosp", "lv3_hp", "lv3_ail", "deformity", "deformity_nature", "parent_decl", "age_at_entry", "hyp", "hyp_years", "med_fee", "declarant_name", "declarant_language", "declarant_address", "agent_working_as", "agent_bo", "agent_division", "agent_mobile", "agent_email", "proposal_no", "receipt_date", "li7a", "amt_deposited", "policy_no"]};

const date = v => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : (v || ''); };
const RENAME = {
  'Driving Licence': 'Driving License', 'Defence Identity Card': 'Defence Dept. Identity Card',
  'Deemed University / Educational Institution': 'Deemed University/Educational Institution',
  'Senior Secondary': 'Sr. Secondary Education', 'Mr': 'Mr.', 'Mrs': 'Mrs.', 'Ms': 'Ms.'
};
const opt = v => RENAME[v] || v || '';
const aadhaar = v => String(v || '').replace(/^(\d{4})(\d{4})(\d{4})$/, '$1 $2 $3');
const hypStatus = v => /^Suffering/.test(v || '') ? 'Suffering but controlled' : (v ? 'Not suffering' : '');
const ynWord = v => (v === 'Yes' || v === 'No') ? v : '';

// Address: the dashboard stores village, city, post office, taluka, district, state, country, pin.
// PLI has no post-office box, so it is folded into the address line. RPLI keeps a post-office column.
function addr(out, p, a, type) {
  if (!a) return;
  if (typeof a === 'string') { out[p + '_line'] = a; return; }
  const po = a.post_office ? 'PO ' + a.post_office : '';
  if (type === 'RPLI') {
    out[p + '_line'] = a.full_address || '';
    out[p + '_village'] = a.village || '';
    out[p + '_po'] = a.post_office || '';
    out[p + '_district'] = [a.taluka, a.district].filter(Boolean).join(', ');
    out[p + '_state'] = a.state || '';
    out[p + '_pin'] = a.pin || '';
  } else {
    out[p + '_line'] = [a.full_address, po].filter(Boolean).join(', ');
    out[p + '_village'] = a.village || '';
    out[p + '_taluka'] = a.taluka || '';
    out[p + '_city'] = a.city || '';
    out[p + '_district'] = a.district || '';
    out[p + '_state'] = a.state || '';
    out[p + '_country'] = a.country || '';
    out[p + '_pin'] = a.pin || '';
  }
}

// Splits "Full Name" into first / middle / last words.
function split(full, first, last, middle) {
  const w = String(full || '').trim().split(/\s+/).filter(Boolean);
  const f = first || w.shift() || '';
  const l = last || (w.length ? w.pop() : '');
  return { first: f, middle: middle || w.join(' '), last: l };
}

// Converts a stored question map ({"01":"Yes"} or array) into {1:"Yes",...}.
const indexed = g => {
  if (Array.isArray(g)) return Object.fromEntries(g.map((v, i) => [i + 1, v]).filter(x => x[1] != null && x[1] !== ''));
  return Object.fromEntries(Object.entries(g || {}).map(([k, v]) => [Number(k), v]).filter(x => x[1] != null && x[1] !== ''));
};

function nominee(out, p, n, type) {
  const s = split(n.name || n.full_name);
  if (type === 'RPLI') {
    out[`${p}_name`] = n.name || '';
    out[`${p}_line`] = typeof n.address === 'string' ? n.address : [n.address?.village, n.address?.post_office].filter(Boolean).join(', ');
    out[`${p}_gender`] = n.gender || ''; out[`${p}_dob`] = date(n.date_of_birth);
    out[`${p}_aadhaar`] = aadhaar(n.aadhaar); out[`${p}_rel`] = n.relationship || '';
    out[`${p}_share`] = n.share_percent ?? ''; out[`${p}_contact`] = [n.mobile, n.email].filter(Boolean).join(' / ');
    return;
  }
  out[`${p}_first`] = s.first; out[`${p}_middle`] = s.middle; out[`${p}_last`] = s.last;
  out[`${p}_rel`] = n.relationship || ''; out[`${p}_gender`] = n.gender || ''; out[`${p}_dob`] = date(n.date_of_birth);
  out[`${p}_share`] = n.share_percent ?? ''; out[`${p}_phone`] = n.mobile || ''; out[`${p}_email`] = n.email || '';
  if (typeof n.address === 'string') out[`${p}_line`] = n.address;
  else addr(out, p, n.address, 'PLI');
}

export function toExcelRow(app) {
  const type = app.insurance_type;
  const d = app.proposal_data || {}, p = d.proposer || {}, c = d.coverage || {}, e = d.employment || {};
  const h = d.health || {}, f = d.female_details || {}, y = d.yugal_spouse || {};
  const ref = d.agent_reference || {}, rp = d.rpli || {}, dec = d.declarations || {};
  const suit = d.suitability || {}, ac = dec.agent_certification || d.agent_certification || {};
  const out = {};
  const set = (k, v) => { out[k] = v ?? ''; };

  // Agent and proposal reference
  set('agent_name', rp.agent_name || ref.assigned_agent_name); set('agent_code', ref.assigned_agent_code || rp.agent_code);
  set('proposal_date', date(d.proposal_date)); set('declaration_date', date(dec.declaration_date || d.declaration_date));
  set('policy_type', app.scheme || d.scheme || c.scheme);
  set('group_leader', [rp.group_leader_name, rp.group_leader_code].filter(Boolean).join(' '));
  set('existing_policy', ynWord(p.existing_policy)); set('customer_id', p.customer_id);

  // Proposer
  const s = split(p.full_name, p.first_name, p.last_name, p.middle_name);
  set('title', opt(p.salutation)); set('first_name', s.first); set('middle_name', s.middle); set('last_name', s.last);
  set('gender', p.gender); set('marital', p.marital_status); set('dob', date(p.date_of_birth));
  set('age_proof', opt(p.age_proof_type)); set('age_proof_no', p.age_proof_detail); set('age_proof_other', p.age_proof_type === 'Other' ? p.age_proof_detail : '');
  set('aadhaar', aadhaar(p.aadhaar)); set('pan', p.pan || e.pan); set('nationality', p.nationality);
  if (type === 'RPLI') {
    set('parent_type', p.parent_type || ''); const par = split(p.father_or_mother_name);
    set('parent_first', par.first); set('parent_middle', par.middle); set('parent_last', par.last);
  } else set('father_name', p.father_or_mother_name);
  set('spouse_of', p.spouse_name);
  set('mobile', p.mobile); set('email', p.email); set('phone', p.phone_std);
  set('comm_same', ynWord(p.same_address === 'Yes' ? 'Yes' : p.same_address === 'No' ? 'No' : ''));
  addr(out, 'comm', p.communication_address, type);
  const perm = p.same_address === 'Yes' ? p.communication_address : p.permanent_address;
  addr(out, 'perm', perm, type);

  // Female proponent
  set('children', f.children_count); set('pregnant', ynWord(f.pregnant)); set('exp_delivery', f.expected_delivery_month);
  set('last_delivery', date(f.last_delivery_date)); set('abortion_details', f.pregnancy_history);

  // Yugal Suraksha spouse (PLI)
  set('ys_name', y.full_name); set('ys_dob', date(y.date_of_birth)); set('ys_age_proof', opt(y.age_proof_type));
  set('ys_proof_no', y.age_proof_detail); set('ys_aadhaar', aadhaar(y.aadhaar)); set('ys_nationality', y.nationality);

  // Employment and income
  const occ = opt(e.occupation_category || p.occupation);
  set('occupation', occ); set('occupation_other', e.occupation_other || p.occupation_other);
  set('income', p.monthly_income); set('organisation', e.organisation); set('designation', e.designation);
  set('service_date', date(e.service_entry_date)); set('superior', e.immediate_superior); set('ddo', e.ddo_code);
  set('pan', p.pan || e.pan);
  addr(out, 'office', { full_address: e.office_address }, type);
  set('office_phone', e.office_phone); set('office_email', e.official_email);
  set('qualification', opt(e.qualification));
  set('emp_status', e.employment_status); set('employer', e.superior_certificate?.organisation);
  set('sup_name', e.superior_certificate?.name); set('sup_desig', e.superior_certificate?.designation);
  set('sup_date', date(e.superior_certificate?.date)); set('place', e.superior_certificate?.place);

  // Coverage and premium
  set('sum_assured', c.sum_assured === '' || c.sum_assured == null ? '' : Number(c.sum_assured));
  set('term', c.policy_term_years); set('ceasing_age', c.maturity_age); set('premium', c.premium);
  set('pay_initial', c.initial_payment_mode); set('pay_next', c.subsequent_payment_mode); set('pay_freq', c.premium_frequency);

  // Nominees, appointee or MWPA beneficiaries
  const mwpa = d.mwpa || {};
  const nomNames = type === 'RPLI' ? ['nom1', 'nom2', 'nom3'] : ['nom1', 'nom2', 'nom3'];
  if (mwpa.enabled === 'Yes') {
    (mwpa.beneficiaries || []).slice(0, 3).forEach((b, i) => {
      set(`mwp${i + 1}_name`, b.name); set(`mwp${i + 1}_dob`, date(b.date_of_birth));
      set(`mwp${i + 1}_rel`, b.relationship); set(`mwp${i + 1}_share`, b.share_percent);
    });
    const t = mwpa.trustee || {};
    set('trust_type', t.type); set('trust_name', t.trust_name); set('trustee_name', t.name);
    set('trustee_rel', t.relationship); set('trustee_addr', t.address); set('trustee_phone', t.phone); set('trustee_email', t.email);
    set('mwpa_beneficiaries', (mwpa.beneficiaries || []).map(b => b.name).filter(Boolean).join('; '));
    set('mwpa_trustee', [t.trust_name, t.name].filter(Boolean).join(' / '));
  } else {
    (d.nominees || []).slice(0, 3).forEach((n, i) => nominee(out, nomNames[i], n, type));
    const ap = d.appointee || {};
    if (ap.full_name) {
      if (type === 'RPLI') {
        const a = split(ap.full_name);
        set('app_first', a.first); set('app_middle', a.middle); set('app_last', a.last);
        set('app_rel', ap.relationship); set('app_gender', ap.gender); set('app_dob', date(ap.date_of_birth)); set('app_phone', ap.mobile);
      } else {
        nominee(out, 'app', { name: ap.full_name, relationship: ap.relationship, gender: ap.gender, date_of_birth: ap.date_of_birth, mobile: ap.mobile, address: ap.address }, 'PLI');
      }
    }
  }

  // Existing PLI/RPLI policies and other insurers
  (d.existing_pli_rpli_policies || []).slice(0, 6).forEach((r, i) => {
    if (type === 'RPLI') {
      if (i < 4) { set(`pol${i + 1}_no`, r.policy_no); set(`pol${i + 1}_type`, r.type); set(`pol${i + 1}_cat`, 'PLI/RPLI'); set(`pol${i + 1}_sum`, r.sum_assured); set(`pol${i + 1}_mat`, date(r.maturity_date)); }
    } else {
      set(`pol${i + 1}_no`, r.policy_no); set(`pol${i + 1}_type`, r.type); set(`pol${i + 1}_sum`, r.sum_assured); set(`pol${i + 1}_mat`, date(r.maturity_date));
    }
  });
  if (type === 'PLI') (d.other_insurer_policies || []).slice(0, 6).forEach((r, i) => {
    set(`oth${i + 1}_no`, r.policy_no); set(`oth${i + 1}_type`, r.type); set(`oth${i + 1}_ins`, r.insurer);
    set(`oth${i + 1}_sum`, r.sum_assured); set(`oth${i + 1}_mat`, date(r.maturity_date));
  });

  // Health
  set('sound_health', ynWord(h.sound_health));
  const ans = indexed(h.answers?.proposer), ansSp = indexed(h.answers?.proposer_spouse);
  Object.entries(ans).forEach(([n, v]) => set(`dis${n}`, v));
  Object.entries(ansSp).forEach(([n, v]) => set(`dis${n}_sp`, v));
  if (type === 'PLI') {
    const add = indexed(h.additional_answers), addSp = indexed(h.additional_answers_spouse);
    Object.entries(add).forEach(([n, v]) => set(`add${n}`, v));
    Object.entries(addSp).forEach(([n, v]) => set(`add${n}_sp`, v));
    set('fem1', ynWord(h.female_additional?.abortion)); set('fem2', ynWord(h.female_additional?.investigations)); set('fem3', ynWord(h.female_additional?.consultation));
    const hab = h.personal_habits || [];
    set('smoke', hab[0]?.answer); set('smoke_freq', hab[0]?.frequency);
    set('alcohol', hab[1]?.answer); set('alcohol_freq', hab[1]?.frequency);
    set('drugs', hab[2]?.answer); set('drugs_freq', hab[2]?.frequency);
    set('habits_any', hab[3]?.answer); set('habits_other', hab[3]?.frequency);
    set('assets', suit.savings_assets); set('asset_details', suit.financial_details);
    set('family_history', ynWord(h.family_history?.has_history)); set('family_details', h.family_history?.details);
    set('family_doctor', h.family_doctor);
  }
  set('deformity', ynWord(h.physical_deformity?.has_deformity)); set('deformity_nature', h.physical_deformity?.details);
  (h.hospitalisations || []).slice(0, 3).forEach((r, i) => {
    const n = i + 1;
    if (type === 'RPLI') { set(`lv${n}_hosp`, r.hospital); set(`lv${n}_hp`, [date(r.from), date(r.to)].filter(Boolean).join(' to ')); set(`lv${n}_ail`, r.ailment); }
    else { set(`lv${n}_kind`, r.kind_of_leave); set(`lv${n}_ail`, r.ailment); set(`lv${n}_hosp`, r.hospital); set(`lv${n}_from`, date(r.from)); set(`lv${n}_to`, date(r.to)); set(`lv${n}_period`, [date(r.from), date(r.to)].filter(Boolean).join(' to ')); }
  });

  // Declarations and agent certificate
  const decl = dec.proponent_parent_name !== undefined || dec.proponent_age !== undefined ? 'proponent' : 'declarant';
  set('parent_decl', dec.proponent_parent_name || dec.declarant_parent_name);
  set('age_at_entry', dec.proponent_age || dec.declarant_age);
  set('hyp', hypStatus(dec.hypertension_diabetes_status)); set('hyp_years', dec.hypertension_diabetes_duration);
  set('med_fee', dec.medical_exam_fee);
  set('declarant_name', dec.illiterate_declarant?.name); set('declarant_language', dec.illiterate_declarant?.language); set('declarant_address', dec.illiterate_declarant?.address);
  set('agent_working_as', ac.working_as); set('agent_bo', ac.office_bo_so); set('agent_division', ac.division); set('agent_mobile', ac.mobile); set('agent_email', ac.email);
  if (type === 'PLI') { set('spouse_parent', dec.spouse_parent); set('spouse_age', dec.spouse_age); set('spouse_hyp', hypStatus(dec.spouse_hypertension_diabetes_status)); }
  set('sup_date', date(e.superior_certificate?.date));
  return out;
}

// Stops Excel from running customer-typed text as a formula, and quotes for CSV.
function cell(v) {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

export function toCsv(apps, type) {
  const cols = HEADERS[type];
  const rows = apps.filter(a => a.insurance_type === type).map(toExcelRow);
  return { count: rows.length, csv: '\uFEFF' + [cols, ...rows.map(r => cols.map(k => r[k]))].map(r => r.map(cell).join(',')).join('\r\n') };
}
