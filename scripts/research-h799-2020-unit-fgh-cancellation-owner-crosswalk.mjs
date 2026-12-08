import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const assert = (ok, message) => { if (!ok) throw new Error(message); };

const batch = 'H799';
const date = '2026-11-26';
const dataRoot = 'data/research/2026-10-25-akb-milestones/';
const chronologyRoot = 'data/research/2026-10-25-member-chronology/';
const eventPath = dataRoot + 'events.json';
const memberEventsPath = dataRoot + 'member-events.json';
const coveragePath = chronologyRoot + 'member-year-coverage.json';
const priorBudgetPath = chronologyRoot + 'member-year-priority-budget-h798.json';
const ownerPath = chronologyRoot + 'member-year-owner-credit-h799.json';
const budgetPath = chronologyRoot + 'member-year-priority-budget-h799.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';
const eventId = 'akb-2020-new-unit-fgh-cancellation';
const topic = 'akb_2020_unit_fgh_cancelled_scheduled_performance';
const sourceIds = ['AKB15-S1946'];
const claimIds = ['AKB15-C2036'];
const outRoot = 'output/h799';
const preRoot = outRoot + '/prewrite-2026-11-26';

const units = [
  { unit: 'F', scheduled_show_date: '2020-02-26', doors: '17:30', start: '18:30', names: ['行天優莉奈','齋藤陽菜','高岡薫','髙橋彩音','向井地美音','吉橋柚花'] },
  { unit: 'G', scheduled_show_date: '2020-02-27', doors: '17:30', start: '18:30', names: ['大森美優','柏木由紀','佐々木優佳里','馬嘉伶','武藤十夢','吉川七瀬'] },
  { unit: 'H', scheduled_show_date: '2020-02-28', doors: '17:30', start: '18:30', names: ['加藤玲奈','込山榛香','篠崎彩奈','左伴彩佳','宮崎美穂','茂木忍'] },
];
const touched = [
  'scripts/research-h799-2020-unit-fgh-cancellation-owner-crosswalk.mjs',
  eventPath, memberEventsPath, coveragePath, priorBudgetPath, matrixPath, 'scripts/validate-r15-research.mjs',
  summaryPath, 'output/r15/research-validation.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md',
  'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md', 'docs/research/akb-2012-uza-chart-sales-milestone-h798.md',
  'docs/qa/h798-report.md', 'output/h798/postwrite-2026-11-26/manifest.json',
];
fs.mkdirSync(path.join(root, preRoot), { recursive: true });
const preManifestPath = preRoot + '/manifest.json';
if (!fs.existsSync(path.join(root, preManifestPath))) {
  const files = [];
  for (const rel of touched) {
    const file = path.join(root, rel);
    if (!fs.existsSync(file)) continue;
    fs.copyFileSync(file, path.join(root, preRoot, rel.replaceAll('/', '__')));
    files.push({ path: rel, bytes: fs.statSync(file).size, sha256: sha(file) });
  }
  write(preManifestPath, { id: 'H799-prewrite', created_at: date, file_count: files.length, files });
} else {
  const pre = read(preManifestPath);
  assert(pre.id === 'H799-prewrite', 'Unexpected H799 prewrite manifest exists.');
  for (const item of pre.files) {
    const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
    assert(fs.existsSync(archived) && sha(archived) === item.sha256, 'H799 prewrite SHA mismatch: ' + item.path);
  }
}

const events = read(eventPath);
const memberEvents = read(memberEventsPath);
const coverage = read(coveragePath);
const budget = read(priorBudgetPath);
const matrix = read(matrixPath);
const summary = read(summaryPath);
assert(budget.id === 'H798' && budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1561 &&
  budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 3021, 'H798 owner budget baseline changed; stop and review.');
assert(!matrix.research_budget_checkpoints.some((x) => x.id === batch), 'H799 checkpoint already exists; stop and review.');
const event = events.find((x) => x.id === eventId);
assert(event && event.event_date === '2020-02-26/2020-02-28' && event.member_names_ja.length === 18 && event.member_ids.length === 18 &&
  event.source_ids.includes('AKB15-S1946') && event.claim_ids.includes('AKB15-C2036'), 'Existing F/G/H cancellation record is missing or changed.');
assert(units.flatMap((x) => x.names).length === event.member_names_ja.length &&
  new Set(units.flatMap((x) => x.names)).size === 18 &&
  units.flatMap((x) => x.names).every((name) => event.member_names_ja.includes(name)),
  'Official F/G/H names must match the existing cancellation roster; source presentation order may differ.');
assert(!memberEvents.some((x) => x.topic_group === topic) && !memberEvents.some((x) => x.id.startsWith('akb15-member-h799-')),
  'H799 owner topic or IDs already exist; stop and review.');

const coverageById = new Map(coverage.members.map((x) => [x.id, x]));
const yearsById = new Map(coverage.member_years.filter((x) => x.year === 2020).map((x) => [x.member_id, x]));
const earlyCohorts = new Set(['1期','1.5期','2期','3期','4期','5期','6期','7期']);
const kami8Names = new Set(budget.target_tiers.historical_kami8.members.map((x) => x.member_name_ja));
const tierFor = (y) => kami8Names.has(y.name_ja) ? 'historical_kami8' :
  (y.cohort_labels || []).some((x) => earlyCohorts.has(x)) ? 'early_1_to_7_and_1_5' : 'general_member_year';
const unitByName = new Map(units.flatMap((u) => u.names.map((name) => [name, u])));
const ownerRows = [];
const addedRows = [];
for (let i = 0; i < event.member_ids.length; i += 1) {
  const memberId = event.member_ids[i];
  const name = event.member_names_ja[i];
  const unit = unitByName.get(name);
  assert(unit, 'Member is not assigned to a verified F/G/H schedule: ' + name);
  const identity = coverageById.get(memberId);
  const year = yearsById.get(memberId);
  assert(identity && identity.name_ja === name && year && year.name_ja === name,
    'The existing member identity and 2020 year row must match the official cancellation roster: ' + name);
  assert(!year.counted_topic_ids.includes(topic) && !memberEvents.some((x) => x.member_id === memberId && x.topic_group === topic),
    'Duplicate H799 topic for ' + name);
  const tierName = tierFor(year);
  const tier = budget.target_tiers[tierName];
  const beforeCount = year.counted_topic_count;
  const beforeMin = Math.max(0, tier.target_topics.minimum - beforeCount);
  const beforePref = Math.max(0, tier.target_topics.preferred - beforeCount);
  const suffix = memberId.replace(/^akb-(?:person|candidate):/, '');
  const rowId = 'akb15-member-h799-unit-' + unit.unit.toLowerCase() + '-cancellation-' + suffix;
  const row = {
    id: rowId, generation: year.generation, cohort: year.cohort_label, member_id: memberId, member_name_ja: name,
    event_date: unit.scheduled_show_date, known_since: '2020-02-26', kind: 'named_planned_performer_on_cancelled_new_unit_show',
    topic_group: topic, related_event_id: eventId, related_event_ids: [eventId],
    source_ids: sourceIds, claim_ids: claimIds, verification_status: 'Direct AKB48 notice lists this person among six planned performers for the named unit and says that show was cancelled before taking place.',
    content_sensitivity: 'public_scheduled_work_and_cancellation; no private reaction or player access inferred',
    member_year_counted: true, research_target_tier: tierName, unit_code: unit.unit,
    scheduled_show_date: unit.scheduled_show_date, scheduled_show_time_jst: unit.start, cancellation_status: 'cancelled_before_performance',
    participation_role: 'Named in the official advance roster for Unit ' + unit.unit + '; the scheduled performance did not take place on this date.',
    date_precision: 'Official cancellation notice dated 2020-02-26; Unit ' + unit.unit + ' had been scheduled for ' + unit.scheduled_show_date + ' at 18:30 JST.',
    playability: 'research_only; a future player may learn that the planned unit show was cancelled, wait for the announced replacement, redirect a planned day off, watch other available group material or skip the story. No ticket purchase, refund, attendance, stream availability or member reaction is inferred; no runtime trigger is implemented.',
    scope_note: 'Count the public roster-and-cancellation topic, not a performed show. The official notice lists six names per unit; keep the later replacement performances as a separate dated topic.',
  };
  memberEvents.push(row);
  year.counted_topic_ids.push(topic);
  year.counted_topic_ids.sort((a, b) => a.localeCompare(b));
  year.counted_topic_count += 1;
  identity.event_count_by_verified_year = identity.event_count_by_verified_year || {};
  identity.event_count_by_verified_year['2020'] = (identity.event_count_by_verified_year['2020'] || 0) + 1;
  identity.member_event_candidates = identity.member_event_candidates || [];
  identity.member_event_candidates.push({
    id: rowId, event_date: row.event_date, event_year: 2020, kind: row.kind, topic_group: topic,
    source_ids: sourceIds, verification_status: row.verification_status, counted_toward_member_year_target: true,
  });
  const budgetMember = tier.members.find((x) => x.member_id === memberId);
  assert(budgetMember, 'H799 member not found in the H798 budget tier: ' + name);
  budgetMember.current_topic_assignments += 1;
  const owner = {
    member_id: memberId, member_name_ja: name, row_id: rowId, unit_code: unit.unit, scheduled_show_date: unit.scheduled_show_date,
    cohort: year.cohort_label, target_tier: tierName, before_topic_count: beforeCount, after_topic_count: beforeCount + 1,
    before_minimum_slots: beforeMin, after_minimum_slots: Math.max(0, beforeMin - 1),
    before_preferred_slots: beforePref, after_preferred_slots: Math.max(0, beforePref - 1),
    identity_status: memberId.startsWith('akb-candidate:') ? 'existing_named_member_candidate_kept_unresolved; no identity promotion' : 'canonical_identity',
  };
  ownerRows.push(owner);
  addedRows.push(row);
}
assert(ownerRows.length === 18 && new Set(ownerRows.map((x) => x.member_id)).size === 18, 'H799 must map all eighteen distinct scheduled names once.');

const beforeMin = budget.known_member_year_rows.minimum_topic_assignment_slots_remaining;
const beforePref = budget.known_member_year_rows.preferred_topic_assignment_slots_remaining;
const minReduction = ownerRows.filter((x) => x.before_minimum_slots > 0).length;
const prefReduction = ownerRows.filter((x) => x.before_preferred_slots > 0).length;
const crossed = ownerRows.filter((x) => x.before_minimum_slots === 1).length;
const byTier = {};
for (const row of ownerRows) {
  const tier = byTier[row.target_tier] || (byTier[row.target_tier] = { owner_links: 0, minimum_reduction: 0, preferred_reduction: 0, rows_crossing_minimum: 0 });
  tier.owner_links += 1;
  if (row.before_minimum_slots > 0) tier.minimum_reduction += 1;
  if (row.before_preferred_slots > 0) tier.preferred_reduction += 1;
  if (row.before_minimum_slots === 1) tier.rows_crossing_minimum += 1;
}
for (const [name, delta] of Object.entries(byTier)) {
  const tier = budget.target_tiers[name];
  tier.minimum_topic_assignment_slots_remaining -= delta.minimum_reduction;
  tier.preferred_topic_assignment_slots_remaining -= delta.preferred_reduction;
  tier.rows_meeting_minimum += delta.rows_crossing_minimum;
  tier.rows_below_minimum -= delta.rows_crossing_minimum;
  tier.known_row_meeting_rate_percent = Number((tier.rows_meeting_minimum / tier.known_member_year_rows * 100).toFixed(1));
  for (const item of [tier.yearly_deficits['2020'], budget.yearly_rollup['2020'][name]]) {
    item.topic_assignment_slots_remaining -= delta.minimum_reduction;
    item.rows_meeting_minimum += delta.rows_crossing_minimum;
    item.rows_below_minimum -= delta.rows_crossing_minimum;
  }
}
budget.known_member_year_rows.minimum_topic_assignment_slots_remaining -= minReduction;
budget.known_member_year_rows.preferred_topic_assignment_slots_remaining -= prefReduction;
budget.known_member_year_rows.rows_meeting_minimum += crossed;
budget.known_member_year_rows.rows_below_minimum -= crossed;
budget.known_member_year_rows.unique_member_topic_group_assignments += ownerRows.length;
budget.bounded_candidate_context.indexed_unique_member_topic_group_assignments += ownerRows.length;
budget.id = batch;
budget.as_of = date;
budget.status = 'verified_official_2020_fgh_cancellation_roster_owner_crosswalk_research_only';
budget.sources.unit_fgh_cancellation_roster_owner_credit = ownerPath;
budget.newly_added_member_event_rows = ownerRows.length;
budget.newly_added_member_year_rows = 0;
budget.newly_added_sources = 0;
budget.newly_added_claims = 0;
budget.newly_added_events = 0;
budget.reused_group_events = 1;
budget.playable_events_added = 0;
budget.next_entry = '基於H755/H785已證明22年團體最低題材下限達標，下一批按目前最大已知member-year最低缺額與具名已核實作品／取消／成員工作家族，做source與topic去重後有限owner crosswalk；只在剩餘獨立家族需求量清楚時比較2x候選並以3x封頂。';
budget.validation = { status: 'pending_single_permitted_R15_research_validator', runtime_verified: false };

event.unit_cancellation_rosters = units.map((x) => ({ unit: x.unit, scheduled_show_date: x.scheduled_show_date, doors_jst: x.doors, start_jst: x.start,
  status: 'cancelled_before_performance', names: x.names }));
event.member_owner_topic_group = topic;
event.member_owner_count = ownerRows.length;
event.scope_note = (event.scope_note || '') + ' H799 maps all 18 official planned performers to one source-backed roster-and-cancellation topic, in three six-person units on Feb 26–28. No performance is inferred; 吉橋柚花 remains linked through her existing unresolved draft-3 candidate ID.';

const owner = {
  schema: 1, id: 'H799-2020-unit-fgh-cancellation-owner-credit', created_at: date,
  status: 'verified_official_2020_fgh_cancellation_roster_owner_crosswalk_research_only',
  event_id: eventId, topic_group: topic, source_ids: sourceIds, claim_ids: claimIds,
  official_notice_date: '2020-02-26', public_cause_as_stated: 'government request related to COVID-19 infection-control measures',
  scheduled_performance_dates: ['2020-02-26','2020-02-27','2020-02-28'], unit_count: 3, scheduled_names_per_unit: 6,
  reported_roster_count: 18, known_2020_member_year_rows: ownerRows.length, new_member_event_rows: ownerRows.length,
  new_member_year_rows: 0, newly_added_sources: 0, newly_added_claims: 0, newly_added_events: 0, unique_event_families_added: 0, event_families_reused: 1,
  canonical_identity_owner_rows: ownerRows.filter((x) => x.identity_status === 'canonical_identity').length,
  existing_candidate_identity_owner_rows: ownerRows.filter((x) => x.identity_status !== 'canonical_identity').length,
  minimum_assignment_slot_reduction: minReduction, preferred_assignment_slot_reduction: prefReduction, rows_crossing_minimum_target: crossed,
  by_tier: byTier, before_all_tier_minimum_assignment_slots: beforeMin, after_all_tier_minimum_assignment_slots: beforeMin - minReduction,
  before_all_tier_preferred_assignment_slots: beforePref, after_all_tier_preferred_assignment_slots: beforePref - prefReduction,
  owner_crosswalk: ownerRows, unit_rosters: units,
  source_scope: 'The cancellation notice lists the planned Unit F/G/H names and dates. All three original performances were cancelled; no member performed on those dates through this planned roster.',
  identity_scope: 'Seventeen rows use canonical AKB identities. 吉橋柚花 is linked through the existing named ドラフト3期 candidate ID and is not promoted or merged.',
  playable_design_scope: 'A future fan story may branch on knowledge, leave plans, distance or waiting for reschedule; the historical cancellation is immutable. This batch adds no runtime trigger, attendance, ticket/refund outcome, stream availability or member-private reaction.',
  unchanged_scope: { complete_member_year_denominator: null, full_member_year_denominator: null, exact_v79_event_family_gap: null, unique_event_family_need: null, overall_completion_percent: null },
  runtime_changed: false, save_schema_changed: false, runtime_verified: false,
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
const checkpoint = {
  id: batch, scope: 'Crosswalk the 18 named performers on AKB48 official Unit F/G/H cancellation notice to the existing 2020 member-year rows; keep the three planned dates distinct and do not count cancelled shows as performed.',
  report: 'docs/research/akb-2020-unit-fgh-cancellation-owner-crosswalk-h799.md', qa_report: 'docs/qa/h799-report.md',
  machine_inventory: ownerPath, priority_budget: budgetPath, generator: 'scripts/research-h799-2020-unit-fgh-cancellation-owner-crosswalk.mjs',
  prewrite_manifest: preManifestPath, source_url: 'https://www.akb48.co.jp/news/detailpage/40311779', event_id: eventId,
  reported_roster_count: 18, known_2020_member_year_rows: ownerRows.length, new_member_event_rows: ownerRows.length,
  new_member_year_rows: 0, new_event_families: 0, reused_event_families: 1,
  minimum_assignment_slot_reduction: minReduction, preferred_assignment_slot_reduction: prefReduction, rows_crossing_minimum_target: crossed,
  by_tier: byTier, all_tier_minimum_assignment_slots_before_after: [beforeMin, beforeMin - minReduction],
  all_tier_preferred_assignment_slots_before_after: [beforePref, beforePref - prefReduction],
  full_member_year_denominator: null, unique_event_family_need: null, overall_completion_percentage: null,
  sources_added: 0, claims_added: 0, central_events_added: 0, runtime_moments_added: 0, playable_events_added: 0,
  playability_status: 'Research-only roster/cancellation crosswalk; the 18 named performances were cancelled before performance.',
  runtime_verified: false, research_command: 'node scripts/research-h799-2020-unit-fgh-cancellation-owner-crosswalk.mjs',
  validation_result: 'Pending the single permitted R15 research validator.', frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
matrix.research_budget_checkpoints.push(checkpoint);
summary.date = date;
summary.latest_research_batch = batch;
summary.latest_research_batch_date = date;
summary.latest_batch_member_event_rows_added = ownerRows.length;
summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_counts = {
  sources_added: 0, claims_added: 0, group_event_records_updated: 1, group_events_added: 0,
  member_event_rows_added: ownerRows.length, member_year_rows_added: 0,
  minimum_slots_reduced: minReduction, preferred_slots_reduced: prefReduction,
  runtime_moments_added: 0, playable_events_added: 0,
};
summary.h799 = {
  reported_roster_count: 18, known_2020_member_year_rows: 18,
  canonical_identity_owner_rows: 17, existing_candidate_identity_owner_rows: 1,
  member_event_rows_added: 18, member_year_rows_added: 0, sources_added: 0, claims_added: 0,
  central_events_added: 0, event_families_reused: 1, minimum_assignment_slots_reduced: minReduction,
  preferred_assignment_slots_reduced: prefReduction, rows_crossing_minimum: crossed,
  runtime_moments_added: 0, playable_events_added: 0, runtime_changed: false, runtime_verified: false,
  complete_member_year_denominator: null, unique_event_family_need: null, overall_completion_percent: null,
  validation_status: 'pending_single_permitted_R15_research_validator',
};
write(eventPath, events);
write(memberEventsPath, memberEvents);
write(coveragePath, coverage);
write(ownerPath, owner);
write(budgetPath, budget);
write(matrixPath, matrix);
write(summaryPath, summary);
console.log(JSON.stringify({ id: batch, added: { sources: 0, claims: 0, central_events: 0, reused_events: 1, owner_rows: ownerRows.length, member_year_rows: 0 },
  roster: { total: 18, canonical: owner.canonical_identity_owner_rows, existing_candidate: owner.existing_candidate_identity_owner_rows },
  minimum_gap: [beforeMin, beforeMin - minReduction], preferred_gap: [beforePref, beforePref - prefReduction], rows_crossing_minimum: crossed,
  byTier, runtime_verified: false, matrix_checkpoints: matrix.research_budget_checkpoints.length }, null, 2));
