import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, rel))).digest('hex').toUpperCase();
const assert = (ok, message) => { if (!ok) throw new Error(message); };

const batch = 'H804';
const date = '2026-11-26';
const dataRoot = 'data/research/2026-10-25-akb-milestones/';
const chronologyRoot = 'data/research/2026-10-25-member-chronology/';
const eventsPath = dataRoot + 'events.json';
const memberEventsPath = dataRoot + 'member-events.json';
const coveragePath = chronologyRoot + 'member-year-coverage.json';
const priorBudgetPath = chronologyRoot + 'member-year-priority-budget-h803.json';
const ownerPath = chronologyRoot + 'member-year-owner-credit-h804.json';
const budgetPath = chronologyRoot + 'member-year-priority-budget-h804.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';
const eventId = 'akb-2012-29th-single-eien-pressure-and-mv-request';
const jankenEventId = 'akb-2012-29th-janken-budokan-results-and-selection';
const topic = 'akb_2012_eien_pressure_release_and_first_center_topic';
const rosterNames = [
  '内田眞由美','板野友美','竹内美宥','仁藤萌乃','梅田彩佳','篠田麻里子','前田亜美',
  '横山由依','中田ちさと','阿部マリア','島崎遥香','柏木由紀','中村麻里子','松原夏海',
];
const sisterGroupNames = ['木本花音','上野圭澄'];
const sourceIds = ['AKB15-S659','AKB15-S661','AKB15-S662'];
const claimIds = ['AKB15-C653','AKB15-C656'];
const existingParuruRowId = 'akb15-member-h118-akb_2012_eien_pressure_release_and_first_center_topic-952eeb36702b';
const outRoot = 'output/h804';
const preRoot = outRoot + '/prewrite-2026-11-26';
const touched = [
  'scripts/research-h804-eien-pressure-release-crosswalk.mjs', 'scripts/finalize-h804-eien-pressure-release-crosswalk.mjs',
  'scripts/validate-r15-research.mjs', eventsPath, memberEventsPath, coveragePath, priorBudgetPath, matrixPath, summaryPath,
  'output/r15/research-validation.json', 'output/h803/r15-current-after-h803.json',
  'PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md','README.md',
  'output/h803/postwrite-2026-11-26/manifest.json',
];
fs.mkdirSync(path.join(root, preRoot), { recursive: true });
const preManifestPath = preRoot + '/manifest.json';
if (!fs.existsSync(path.join(root, preManifestPath))) {
  const files = [];
  for (const rel of touched) {
    const file = path.join(root, rel);
    if (!fs.existsSync(file)) continue;
    fs.copyFileSync(file, path.join(root, preRoot, rel.replaceAll('/', '__')));
    files.push({ path: rel, bytes: fs.statSync(file).size, sha256: sha(rel) });
  }
  write(preManifestPath, { id: 'H804-prewrite', created_at: date, file_count: files.length, files });
} else {
  const manifest = read(preManifestPath);
  assert(manifest.id === 'H804-prewrite', 'Unexpected H804 prewrite manifest exists.');
  for (const item of manifest.files) {
    const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
    assert(fs.existsSync(archived) && fs.statSync(archived).size === item.bytes && sha(archived) === item.sha256,
      'H804 prewrite SHA mismatch: ' + item.path);
  }
}

const events = read(eventsPath);
const memberEvents = read(memberEventsPath);
const coverage = read(coveragePath);
const priorBudget = read(priorBudgetPath);
const matrix = read(matrixPath);
const summary = read(summaryPath);
assert(priorBudget.id === 'H803' && priorBudget.known_member_year_rows.total_rows === 1377 &&
  priorBudget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1511 &&
  priorBudget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 2959,
  'H804 expected the sealed H803 budget; stop on drift.');
assert(summary.latest_research_batch === 'H803' && summary.latest_batch_member_event_rows_added === 0 &&
  matrix.research_budget_checkpoints.length === 60 && !matrix.research_budget_checkpoints.some((x) => x.id === batch) &&
  coverage.counts.known_verified_member_year_records === 1377 && coverage.counts.verified_member_year_denominator === null,
  'H804 baseline changed or already partially applied.');
assert(events.length === 1665 && memberEvents.length === 6306 &&
  !fs.existsSync(path.join(root, ownerPath)) && !fs.existsSync(path.join(root, budgetPath)),
  'H804 dataset counts or artifact IDs already changed.');

const event = events.find((x) => x.id === eventId);
const janken = events.find((x) => x.id === jankenEventId);
assert(event && janken && event.event_date === '2012-11-08/2012-12-05' &&
  janken.event_date === '2012-09-18' && janken.member_names_ja.join('|') === rosterNames.join('|') &&
  janken.member_ids.length === 14 && event.member_ids.length === 0 && event.member_names_ja.length === 0,
  'H804 requires the existing release event and same-day source-backed 14-person AKB janken roster.');
assert(event.related_event_ids.includes(jankenEventId) && !event.member_owner_topic_group,
  'H804 release-to-janken link or owner metadata already changed; inspect before applying.');
const sources = read(dataRoot + 'sources.json');
const claims = read(dataRoot + 'claims.json');
assert(sourceIds.every((id) => sources.some((x) => x.id === id)) && claimIds.every((id) => claims.some((x) => x.id === id)),
  'H804 can only reuse source and claim records already present.');
assert(claims.find((x) => x.id === 'AKB15-C653')?.source_ids.includes('AKB15-S659') &&
  claims.find((x) => x.id === 'AKB15-C656')?.source_ids.includes('AKB15-S661') &&
  claims.find((x) => x.id === 'AKB15-C656')?.source_ids.includes('AKB15-S662'),
  'H804 roster and release claims must retain their linked source evidence.');

const coverageMembers = new Map(coverage.members.map((x) => [x.name_ja, x]));
const earlyCohorts = new Set(['1期','1.5期','2期','3期','4期','5期','6期','7期']);
const kami8Ids = new Set(priorBudget.target_tiers.historical_kami8.members.map((x) => x.member_id));
const tierFor = (year) => kami8Ids.has(year.member_id) ? 'historical_kami8' :
  (year.cohort_labels || []).some((x) => earlyCohorts.has(x)) ? 'early_1_to_7_and_1_5' : 'general_member_year';
const crosswalk = [];
const newRows = [];
let updatedParuru = null;
for (let i = 0; i < rosterNames.length; i++) {
  const name = rosterNames[i];
  const identity = coverageMembers.get(name);
  assert(identity && identity.id === janken.member_ids[i] && identity.id.startsWith('akb-person:'),
    'H804 needs an exact existing canonical identity for source-named AKB member ' + name);
  const year = coverage.member_years.find((x) => x.member_id === identity.id && x.year === 2012);
  assert(year && (identity.id === 'akb-person:952eeb36702b' || !year.counted_topic_ids.includes(topic)),
    'H804 expected an existing 2012 row without a duplicate release topic for ' + name);
  const existingTopicRow = memberEvents.find((x) => x.member_id === identity.id && x.topic_group === topic && x.member_year_counted === true);
  const rowId = identity.id === 'akb-person:952eeb36702b' ? existingParuruRowId :
    'akb15-member-h804-eien-pressure-release-2012-' + identity.id.replace(/^akb-person:/, '');
  if (identity.id === 'akb-person:952eeb36702b') {
    assert(existingTopicRow?.id === existingParuruRowId && existingTopicRow.related_event_id === eventId,
      'H804 expected the existing counted release topic for 島崎遥香.');
    existingTopicRow.source_ids = [...new Set([...existingTopicRow.source_ids, ...sourceIds])].sort((a,b)=>a.localeCompare(b));
    existingTopicRow.claim_ids = [...new Set([...existingTopicRow.claim_ids, ...claimIds])].sort((a,b)=>a.localeCompare(b));
    existingTopicRow.scope_note += ' H804 adds the same-day ORICON 16-person selection roster and official release-detail sources; it is the existing single release topic, not a second Janken tournament credit.';
    updatedParuru = existingTopicRow.id;
    crosswalk.push({ member_id:identity.id, member_name_ja:name, row_id:rowId, existing_topic_owner:true,
      before_topic_count:year.counted_topic_count, after_topic_count:year.counted_topic_count,
      target_tier:tierFor(year), exact_name_mapping:true, identity_status:'existing_identity_record' });
    continue;
  }
  assert(!existingTopicRow && !memberEvents.some((x) => x.id === rowId), 'H804 duplicate owner row for ' + name);
  const tierName = tierFor(year);
  const tier = priorBudget.target_tiers[tierName];
  const budgetMember = tier.members.find((x) => x.member_id === identity.id && x.years.includes(2012));
  assert(budgetMember, 'H804 member-year absent from the inherited target budget: ' + name);
  const before = year.counted_topic_count;
  const minTarget = tier.target_topics.minimum;
  const preferredTarget = tier.target_topics.preferred;
  const row = {
    id:rowId, generation:year.generation, cohort:year.cohort_label, member_id:identity.id, member_name_ja:name,
    event_date:event.event_date, known_since:'2012-11-08', kind:'named_member_in_janken_selected_29th_single_release_roster',
    topic_group:topic, related_event_id:eventId, related_event_ids:[eventId,jankenEventId,'akb-2012-29th-janken-shimazaki-press-conference'].sort((a,b)=>a.localeCompare(b)),
    source_ids:sourceIds, claim_ids:claimIds,
    verification_status:'Named in the same-day ORICON report as one of the 14 AKB members selected for 「永遠プレッシャー」; official sources verify the 2012-11-08 announcement, 2012-12-05 release and product structure.',
    content_sensitivity:'public_professional_group_work_metadata; no purchase, voting, attendance or private member response inferred',
    member_year_counted:true, research_target_tier:tierName,
    participation_role:'One of 14 named AKB48 members in the 29th-single selection roster; two separately named SKE48 members remain in the full selection record but outside AKB member-year rows.',
    date_precision:'Single details announced 2012-11-08; release date 2012-12-05; source roster is the completed 2012-09-18 Janken selection result, not a separate appearance date.',
    playability:'research_only; a future fictional player can hear the song through an available preview or later broadcast, notice the Music Video Request top-three results, choose one version or none, wait for a friend or remain uninterested; age, location, media access and budget can change exposure, and product availability outside Japan is unverified. No runtime trigger is implemented.',
    scope_note:'One shared 29th-single release and Music Video Request follow-up topic, distinct from the 2012-09-18 Janken tournament result. The source roster contains 14 AKB and two SKE members; this AKB owner row does not imply attendance at any release event or that this person individually participated in the MV Request vote.'
  };
  memberEvents.push(row);
  year.counted_topic_ids.push(topic);
  year.counted_topic_ids.sort((a,b)=>a.localeCompare(b));
  year.counted_topic_count += 1;
  identity.event_count_by_verified_year = identity.event_count_by_verified_year || {};
  identity.event_count_by_verified_year['2012'] = (identity.event_count_by_verified_year['2012'] || 0) + 1;
  identity.member_event_candidates = identity.member_event_candidates || [];
  identity.member_event_candidates.push({ id:rowId,event_date:row.event_date,event_year:2012,kind:row.kind,topic_group:topic,
    source_ids:sourceIds,verification_status:row.verification_status,counted_toward_member_year_target:true });
  budgetMember.current_topic_assignments += 1;
  newRows.push(row);
  crosswalk.push({ member_id:identity.id,member_name_ja:name,row_id:rowId,existing_topic_owner:false,
    target_tier:tierName,before_topic_count:before,after_topic_count:before+1,
    before_minimum_slots:Math.max(0,minTarget-before),after_minimum_slots:Math.max(0,minTarget-before-1),
    before_preferred_slots:Math.max(0,preferredTarget-before),after_preferred_slots:Math.max(0,preferredTarget-before-1),
    exact_name_mapping:true,identity_status:'existing_identity_record' });
}
assert(newRows.length === 13 && crosswalk.length === 14 && updatedParuru === existingParuruRowId,
  'H804 must add thirteen new owners and enrich the existing fourteenth owner once.');

event.member_ids = janken.member_ids.slice();
event.member_names_ja = rosterNames.slice();
event.full_selection_roster_names_ja = [...rosterNames.slice(0,10), rosterNames[10], rosterNames[11], rosterNames[12], rosterNames[13], ...sisterGroupNames];
event.full_selection_roster = {
  source_claim_id:'AKB15-C653', source_id:'AKB15-S659', source_event_date:'2012-09-18',
  total_named_selected_members:16, akb48_named_members:14, sister_group_named_members:2,
  sister_group:'SKE48', sister_group_member_names_ja:sisterGroupNames,
  source_scope:'Same-day ORICON report names the 14 AKB and two SKE selected members; only AKB identities are linked to AKB member-year rows.'
};
event.source_ids = [...new Set([...event.source_ids, ...sourceIds])].sort((a,b)=>a.localeCompare(b));
event.claim_ids = [...new Set([...event.claim_ids, ...claimIds])].sort((a,b)=>a.localeCompare(b));
event.member_owner_topic_group = topic;
event.member_owner_count = 14;
event.member_owner_count_basis = 'Fourteen source-named AKB members in the 16-person release selection; two SKE48 members are retained separately in the full group roster.';
event.verification_status = 'Official 29th-single announcement and catalog establish the title, 2012-12-05 release, 島崎遥香 as center and Music Video Request product context; same-day ORICON report establishes the 14 AKB plus two SKE named selection roster. The Janken tournament itself remains a separate dated event.';
event.scope_note = 'This later release encounter follows the separate 2012-09-18 Janken contest. The 2012-11-08 official announcement separated the product reveal from the 2012-12-05 release; official product details list four versions and a fan-voted Music Video Request top-three tie-in. A fictional player may hear, wait, choose a format or spend nothing. Regional availability, actual individual purchases and votes are not established. The 16-person selected roster comprises 14 AKB48 and two SKE48 members; only the 14 AKB identities receive AKB member-year owner rows.';
event.related_event_ids = [...new Set([...(event.related_event_ids || []),jankenEventId])].sort((a,b)=>a.localeCompare(b));

const beforeMin = priorBudget.known_member_year_rows.minimum_topic_assignment_slots_remaining;
const beforePref = priorBudget.known_member_year_rows.preferred_topic_assignment_slots_remaining;
const minReduction = newRows.filter((x) => x.member_year_counted && crosswalk.find(y=>y.member_id===x.member_id).before_minimum_slots > 0).length;
const prefReduction = newRows.filter((x) => crosswalk.find(y=>y.member_id===x.member_id).before_preferred_slots > 0).length;
const crossed = crosswalk.filter((x) => !x.existing_topic_owner && x.before_minimum_slots === 1).length;
const byTier = {};
for (const row of crosswalk.filter((x) => !x.existing_topic_owner)) {
  const d = byTier[row.target_tier] || (byTier[row.target_tier] = { owner_links:0,minimum_reduction:0,preferred_reduction:0,rows_crossing_minimum:0 });
  d.owner_links += 1;
  if (row.before_minimum_slots > 0) d.minimum_reduction += 1;
  if (row.before_preferred_slots > 0) d.preferred_reduction += 1;
  if (row.before_minimum_slots === 1) d.rows_crossing_minimum += 1;
}
const budget = structuredClone(priorBudget);
for (const [tierName, delta] of Object.entries(byTier)) {
  const tier = budget.target_tiers[tierName];
  tier.minimum_topic_assignment_slots_remaining -= delta.minimum_reduction;
  tier.preferred_topic_assignment_slots_remaining -= delta.preferred_reduction;
  tier.rows_meeting_minimum += delta.rows_crossing_minimum;
  tier.rows_below_minimum -= delta.rows_crossing_minimum;
  tier.known_row_meeting_rate_percent = Number((tier.rows_meeting_minimum / tier.known_member_year_rows * 100).toFixed(1));
  const yearTier = tier.yearly_deficits['2012'];
  const rollupTier = budget.yearly_rollup['2012'][tierName];
  assert(yearTier && rollupTier, 'H804 2012 tier rollup missing: ' + tierName);
  for (const x of [yearTier,rollupTier]) {
    x.topic_assignment_slots_remaining -= delta.minimum_reduction;
    x.rows_meeting_minimum += delta.rows_crossing_minimum;
    x.rows_below_minimum -= delta.rows_crossing_minimum;
  }
}
budget.known_member_year_rows.minimum_topic_assignment_slots_remaining -= minReduction;
budget.known_member_year_rows.preferred_topic_assignment_slots_remaining -= prefReduction;
budget.known_member_year_rows.rows_meeting_minimum += crossed;
budget.known_member_year_rows.rows_below_minimum -= crossed;
budget.known_member_year_rows.unique_member_topic_group_assignments += newRows.length;
budget.bounded_candidate_context.indexed_unique_member_topic_group_assignments += newRows.length;
budget.id = batch;
budget.as_of = date;
budget.status = 'verified_same_day_janken_selection_and_official_29th_single_release_owner_crosswalk_research_only';
budget.sources.eien_pressure_release_and_mv_request_owner_credit = ownerPath;
budget.newly_added_member_event_rows = newRows.length;
budget.newly_counted_existing_member_event_rows = newRows.length;
budget.updated_existing_member_event_rows = 1;
budget.newly_added_member_year_rows = 0;
budget.newly_added_sources = 0;
budget.newly_added_claims = 0;
budget.newly_added_events = 0;
budget.reused_group_events = 1;
budget.playable_events_added = 0;
budget.minimum_assignment_slot_reduction = minReduction;
budget.preferred_assignment_slot_reduction = prefReduction;
budget.rows_crossing_minimum_target = crossed;
budget.next_entry = 'H804將永遠プレッシャー完整選拔名單接回同一個已存在的發售／MV Request事件。下一步先讀2012年度必納單曲及其現存selection/chart/owner topics，再挑一項去重後仍缺的作品事件；不可把MV、發售、榜單機械拆卡。';
budget.validation = { status:'pending_single_permitted_R15_research_validator',runtime_verified:false };

const owner = {
  schema:1,id:'H804-2012-eien-pressure-release-roster-owner-credit',created_at:date,
  status:'verified_existing_official_29th_single_and_same_day_roster_crosswalk_research_only',
  event_id:eventId,topic_group:topic,source_ids:sourceIds,claim_ids:claimIds,
  same_day_janken_event_id:jankenEventId,selection_roster:{total:16,akb48:14,ske48:2,akb_names_ja:rosterNames,ske48_names_ja:sisterGroupNames},
  new_member_event_rows:newRows.length,updated_existing_member_event_rows:1,new_member_year_rows:0,
  newly_added_sources:0,newly_added_claims:0,newly_added_events:0,unique_event_families_added:0,event_families_reused:1,
  member_year_topic_assignments_added:newRows.length,minimum_assignment_slot_reduction:minReduction,preferred_assignment_slot_reduction:prefReduction,
  rows_crossing_minimum_target:crossed,before_all_tier_minimum_assignment_slots:beforeMin,
  after_all_tier_minimum_assignment_slots:beforeMin-minReduction,before_all_tier_preferred_assignment_slots:beforePref,
  after_all_tier_preferred_assignment_slots:beforePref-prefReduction,by_tier:byTier,owner_crosswalk:crosswalk,
  complete_member_year_denominator:null,unique_event_family_need:null,overall_completion_percent:null,
  player_interpretation:'Use the separate September result and November release as a delayed echo: a player may know the winner first, encounter the official product details later, hear the song without buying, discuss the Music Video Request top three, choose one version, or ignore it. Actual media access and overseas availability are not inferred.',
  evidence_limits:['The 16-person source roster is 14 AKB48 and two SKE48; two SKE members are not counted as AKB member-years.',
    'ORICON names the selection roster; official catalog/news verifies the release date and product structure. The Janken contest remains a separate event.',
    'No evidence establishes any simulated player’s purchase, vote, attendance, or private interaction with a member.'],
  runtime_changed:false,runtime_verified:false,playable_events_added:0,prewrite_manifest:preManifestPath,
  validation:{status:'pending_single_permitted_R15_research_validator',runtime_verified:false},
};
const checkpoint = {
  id:batch,as_of:date,title:'2012「永遠プレッシャー」29th single release roster crosswalk',
  scope:'Connect the existing official single/MV Request event to its source-named 14 AKB selection members; retain two SKE names separately and do not duplicate the September Janken topic.',
  report:'docs/research/akb-2012-eien-pressure-release-roster-crosswalk-h804.md',qa_report:'docs/qa/h804-report.md',
  machine_inventory:ownerPath,priority_budget:budgetPath,generator:'scripts/research-h804-eien-pressure-release-crosswalk.mjs',
  prewrite_manifest:preManifestPath,event_id:eventId,same_day_selection_event_id:jankenEventId,
  sources_added:0,claims_added:0,central_events_added:0,central_events_updated:1,new_event_families:0,reused_event_families:1,
  new_member_event_rows:newRows.length,updated_member_event_rows:1,new_member_year_rows:0,
  member_year_topic_assignments_added:newRows.length,minimum_assignment_slot_reduction:minReduction,
  preferred_assignment_slot_reduction:prefReduction,rows_crossing_minimum_target:crossed,
  playable_events_added:0,full_member_year_denominator:null,unique_event_family_need:null,overall_completion_percentage:null,runtime_verified:false,
  validation_result:'Pending the single permitted R15 research validator.',
};
matrix.research_budget_checkpoints.push(checkpoint);
summary.date=date;summary.latest_research_batch=batch;summary.latest_research_batch_date=date;
summary.latest_batch_member_event_rows_added=newRows.length;summary.latest_batch_runtime_changed=false;
summary.latest_research_batch_counts={sources_added:0,claims_added:0,group_event_records_updated:1,group_events_added:0,
  member_event_rows_added:newRows.length,member_event_rows_updated:1,member_year_rows_added:0,
  minimum_slots_reduced:minReduction,preferred_slots_reduced:prefReduction,runtime_moments_added:0,playable_events_added:0};
summary.h804={new_member_event_rows:newRows.length,updated_existing_member_event_rows:1,unique_selection_owners:14,
  full_selection_members:16,akb48_members:14,ske48_members_not_added_to_akb_years:2,new_member_year_rows:0,new_sources:0,new_claims:0,
  new_central_events:0,new_event_families:0,reused_event_families:1,member_year_topic_assignments_added:newRows.length,
  minimum_assignment_slots_reduced:minReduction,preferred_assignment_slots_reduced:prefReduction,
  minimum_gap_after:beforeMin-minReduction,preferred_gap_after:beforePref-prefReduction,
  full_member_year_denominator:null,unique_event_family_need:null,overall_completion_percent:null,
  runtime_changed:false,runtime_verified:false,playable_events_added:0,validation_status:'pending_single_permitted_R15_research_validator'};

write(eventsPath,events);write(memberEventsPath,memberEvents);write(coveragePath,coverage);
write(ownerPath,owner);write(budgetPath,budget);write(matrixPath,matrix);write(summaryPath,summary);
console.log(JSON.stringify({id:batch,updated:{central_events:1,existing_member_event_rows:1},
  added:{sources:0,claims:0,central_events:0,member_event_rows:newRows.length,member_year_rows:0,topic_assignments:newRows.length},
  roster:{akb48:rosterNames.length,ske48:sisterGroupNames.length},
  minimum_gap:{before:beforeMin,reduction:minReduction,after:beforeMin-minReduction},
  preferred_gap:{before:beforePref,reduction:prefReduction,after:beforePref-prefReduction},rows_crossing_minimum:crossed,
  runtime_verified:false,matrix_checkpoints:matrix.research_budget_checkpoints.length},null,2));
