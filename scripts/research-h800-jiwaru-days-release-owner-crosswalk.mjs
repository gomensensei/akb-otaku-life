import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const assert = (ok, message) => { if (!ok) throw new Error(message); };

const batch = 'H800';
const date = '2026-11-26';
const dataRoot = 'data/research/2026-10-25-akb-milestones/';
const chronologyRoot = 'data/research/2026-10-25-member-chronology/';
const eventPath = dataRoot + 'events.json';
const memberEventsPath = dataRoot + 'member-events.json';
const coveragePath = chronologyRoot + 'member-year-coverage.json';
const priorBudgetPath = chronologyRoot + 'member-year-priority-budget-h799.json';
const ownerPath = chronologyRoot + 'member-year-owner-credit-h800.json';
const budgetPath = chronologyRoot + 'member-year-priority-budget-h800.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';
const eventId = 'akb-2019-55th-jiwaru-days-release';
const topic = 'akb_2019_55th_jiwaru_days_release_day_shared_selection';
const sourceIds = ['AKB15-S134', 'AKB15-S1831'];
const claimIds = ['AKB15-C139', 'AKB15-C1894'];
const outRoot = 'output/h800';
const preRoot = outRoot + '/prewrite-2026-11-26';
const touched = [
  'scripts/research-h800-jiwaru-days-release-owner-crosswalk.mjs', eventPath, memberEventsPath, coveragePath, priorBudgetPath,
  matrixPath, summaryPath, 'scripts/validate-r15-research.mjs', 'output/r15/research-validation.json',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
  'docs/research/akb-2020-unit-fgh-cancellation-owner-crosswalk-h799.md', 'docs/qa/h799-report.md',
  'output/h799/postwrite-2026-11-26/manifest.json',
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
  write(preManifestPath, { id: 'H800-prewrite', created_at: date, file_count: files.length, files });
} else {
  const pre = read(preManifestPath);
  assert(pre.id === 'H800-prewrite', 'Unexpected H800 prewrite manifest exists.');
  for (const item of pre.files) {
    const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
    assert(fs.existsSync(archived) && sha(archived) === item.sha256, 'H800 prewrite SHA mismatch: ' + item.path);
  }
}

const events = read(eventPath);
const memberEvents = read(memberEventsPath);
const coverage = read(coveragePath);
const budget = read(priorBudgetPath);
const matrix = read(matrixPath);
const summary = read(summaryPath);
assert(budget.id === 'H799' && budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1543 &&
  budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 3003, 'H799 owner budget baseline changed; stop and review.');
assert(summary.latest_research_batch === 'H799' && !matrix.research_budget_checkpoints.some((x) => x.id === batch), 'H800 checkpoint/summary baseline already changed; stop and review.');
const event = events.find((x) => x.id === eventId);
assert(event && event.event_date === '2019-03-13' && event.kind === '55th_single_release_and_sashihara_graduation_song' &&
  event.member_names_ja.length === 22 && event.member_ids.length === 16 && sourceIds.every((x) => event.source_ids.includes(x)) &&
  claimIds.every((x) => event.claim_ids.includes(x)), 'Existing official release event or 22-name selection context is missing or changed.');
assert(!memberEvents.some((x) => x.topic_group === topic) && !memberEvents.some((x) => x.id.startsWith('akb15-member-h800-')),
  'H800 owner topic or IDs already exist; stop and review.');

const coverageById = new Map(coverage.members.map((x) => [x.id, x]));
const yearsById = new Map(coverage.member_years.filter((x) => x.year === 2019).map((x) => [x.member_id, x]));
const earlyCohorts = new Set(['1期','1.5期','2期','3期','4期','5期','6期','7期']);
const kami8Names = new Set(budget.target_tiers.historical_kami8.members.map((x) => x.member_name_ja));
const tierFor = (y) => kami8Names.has(y.name_ja) ? 'historical_kami8' :
  (y.cohort_labels || []).some((x) => earlyCohorts.has(x)) ? 'early_1_to_7_and_1_5' : 'general_member_year';
const existingTitleRows = memberEvents.filter((x) => x.topic_group === 'akb48_2019_jiwaru_days_title_mv_reveal' && x.member_year_counted === true);
const existingTitleOwners = new Set(existingTitleRows.map((x) => x.member_id));
const ownerRows = [];
for (const memberId of event.member_ids) {
  const identity = coverageById.get(memberId);
  const year = yearsById.get(memberId);
  assert(identity && year && event.member_names_ja.includes(identity.name_ja),
    'An existing release-event ID must map to a source-named 2019 member-year: ' + memberId);
  assert(!year.counted_topic_ids.includes(topic) && !memberEvents.some((x) => x.member_id === memberId && x.topic_group === topic),
    'Duplicate H800 topic for ' + identity.name_ja);
  assert(existingTitleOwners.has(memberId), 'H800 release owner must be one of the 16 source-named identities already linked to the earlier 2019 MV-selection notice: ' + identity.name_ja);
  const unitName = identity.name_ja;
  const tierName = tierFor(year);
  const tier = budget.target_tiers[tierName];
  const beforeCount = year.counted_topic_count;
  const beforeMin = Math.max(0, tier.target_topics.minimum - beforeCount);
  const beforePref = Math.max(0, tier.target_topics.preferred - beforeCount);
  const suffix = memberId.replace(/^akb-(?:person|candidate):/, '');
  const rowId = 'akb15-member-h800-jiwaru-release-2019-' + suffix;
  const row = {
    id: rowId, generation: year.generation, cohort: year.cohort_label, member_id: memberId, member_name_ja: unitName,
    event_date: '2019-03-13', known_since: '2019-02-26', kind: 'named_55th_single_release_selection_member',
    topic_group: topic, related_event_id: eventId, related_event_ids: [eventId, 'akb-2019-jiwaru-days-title-mv-reveal-2019-02-26'],
    source_ids: sourceIds, claim_ids: claimIds,
    verification_status: 'AKB48 official release catalogue and official Team 8 notice identify the 55th single release date and a 22-member selection roster; this identity is one of the existing source-named AKB member-year IDs.',
    content_sensitivity: 'public_group_release_and_selection_metadata; no individual purchase or fan exposure inferred',
    member_year_counted: true, research_target_tier: tierName,
    participation_role: 'One of the 16 existing AKB member-year identities mapped to the source-named 22-person 「ジワるDAYS」 selection; release dated 2019-03-13.',
    date_precision: 'official notice published 2019-02-26; release date 2019-03-13',
    playability: 'research_only; a future player might hear of the release through local media, a shop or a friend, then listen, wait, save money, choose another activity or skip. No purchase, availability, player knowledge or member response is inferred; no runtime trigger is implemented.',
    scope_note: 'One dated release-day group-work topic, separate from the 2019-02-26 selection/MV announcement and 2019-06-17 chart report. This links the existing 16 AKB member-year IDs only; the full 22-person source roster stays in the central event and sister-group-only names are not assigned invented AKB member-years.',
  };
  memberEvents.push(row);
  year.counted_topic_ids.push(topic);
  year.counted_topic_ids.sort((a, b) => a.localeCompare(b));
  year.counted_topic_count += 1;
  identity.event_count_by_verified_year = identity.event_count_by_verified_year || {};
  identity.event_count_by_verified_year['2019'] = (identity.event_count_by_verified_year['2019'] || 0) + 1;
  identity.member_event_candidates = identity.member_event_candidates || [];
  identity.member_event_candidates.push({ id: rowId, event_date: row.event_date, event_year: 2019, kind: row.kind, topic_group: topic,
    source_ids: sourceIds, verification_status: row.verification_status, counted_toward_member_year_target: true });
  const budgetMember = tier.members.find((x) => x.member_id === memberId);
  assert(budgetMember, 'H800 member not found in the H799 budget tier: ' + identity.name_ja);
  budgetMember.current_topic_assignments += 1;
  ownerRows.push({
    member_id: memberId, member_name_ja: unitName, row_id: rowId, cohort: year.cohort_label, target_tier: tierName,
    before_topic_count: beforeCount, after_topic_count: beforeCount + 1,
    before_minimum_slots: beforeMin, after_minimum_slots: Math.max(0, beforeMin - 1),
    before_preferred_slots: beforePref, after_preferred_slots: Math.max(0, beforePref - 1),
    already_linked_to_pre_release_notice_topic: true, identity_status: 'canonical_identity',
  });
}
assert(ownerRows.length === 16 && new Set(ownerRows.map((x) => x.member_id)).size === 16, 'H800 must map all sixteen existing distinct AKB member-year IDs exactly once.');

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
  for (const item of [tier.yearly_deficits['2019'], budget.yearly_rollup['2019'][name]]) {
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
budget.status = 'verified_official_2019_jiwaru_days_release_owner_crosswalk_research_only';
budget.sources.jiwaru_days_55th_single_release_owner_credit = ownerPath;
budget.newly_added_member_event_rows = ownerRows.length;
budget.newly_added_member_year_rows = 0;
budget.newly_added_sources = 0;
budget.newly_added_claims = 0;
budget.newly_added_events = 0;
budget.reused_group_events = 1;
budget.playable_events_added = 0;
budget.next_entry = '2019年官方單曲發布topic已補到16個既有人年；按同一來源圖去重後，下一批先選明確已有中央事件與直接具名名單、且未被更早公告topic覆蓋的必納發售／演出。不要把選拔公布、MV公開、發售、榜單自動當成同一場，也不要單靠不同event_id就重複計數。';
budget.validation = { status: 'pending_single_permitted_R15_research_validator', runtime_verified: false };

event.member_owner_topic_group = topic;
event.member_owner_count = ownerRows.length;
event.akb_known_member_year_owner_count = ownerRows.length;
event.selection_source_roster_count = 22;
event.scope_note = (event.scope_note || '') + ' H800 adds one shared release-day topic for the 16 existing source-named AKB member-year IDs. The central selection roster remains 22 names; sister-group-only names are not assigned unverified AKB member-years. The earlier Feb 26 selection/MV notice and June 17 chart report remain separate dated topics.';

const owner = {
  schema: 1, id: 'H800-2019-jiwaru-days-release-owner-credit', created_at: date,
  status: 'verified_official_2019_jiwaru_days_release_owner_crosswalk_research_only', event_id: eventId, topic_group: topic,
  source_ids: sourceIds, claim_ids: claimIds, official_notice_date: '2019-02-26', release_date: '2019-03-13',
  full_official_selection_roster_count: 22, existing_akb_member_year_ids: 16, known_2019_member_year_rows: ownerRows.length,
  new_member_event_rows: ownerRows.length, new_member_year_rows: 0, newly_added_sources: 0, newly_added_claims: 0,
  newly_added_events: 0, unique_event_families_added: 0, event_families_reused: 1,
  canonical_identity_owner_rows: ownerRows.length, existing_candidate_identity_owner_rows: 0,
  minimum_assignment_slot_reduction: minReduction, preferred_assignment_slot_reduction: prefReduction, rows_crossing_minimum_target: crossed,
  by_tier: byTier, before_all_tier_minimum_assignment_slots: beforeMin, after_all_tier_minimum_assignment_slots: beforeMin - minReduction,
  before_all_tier_preferred_assignment_slots: beforePref, after_all_tier_preferred_assignment_slots: beforePref - prefReduction,
  owner_crosswalk: ownerRows,
  prior_related_2019_topic: { topic_group: 'akb48_2019_jiwaru_days_title_mv_reveal', owner_count: existingTitleOwners.size,
    relation: 'Earlier 2019-02-26 selection/MV disclosure; separate from the 2019-03-13 single-release date.' },
  source_scope: 'Official release catalogue and 2019-02-26 official Team 8 notice support the 2019-03-13 release date and complete 22-name selection roster. Six names without an existing AKB member-year ID are not added to this crosswalk.',
  playable_design_scope: 'Potential player encounter is a release-day discovery/listening/budget/skip branch. Work, region, age, household spending, media access and prior knowledge can alter exposure, but this batch implements no runtime trigger and infers no purchase or member response.',
  unchanged_scope: { complete_member_year_denominator: null, full_member_year_denominator: null, exact_v79_event_family_gap: null, unique_event_family_need: null, overall_completion_percent: null },
  runtime_changed: false, save_schema_changed: false, runtime_verified: false,
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
const checkpoint = {
  id: batch, scope: 'Crosswalk the existing 2019-03-13 55th single release event to its 16 existing AKB member-year IDs; preserve the full 22-name official selection roster and separate the Feb 26 selection/MV notice from the release and June 17 chart report.',
  report: 'docs/research/akb-2019-jiwaru-days-release-owner-crosswalk-h800.md', qa_report: 'docs/qa/h800-report.md',
  machine_inventory: ownerPath, priority_budget: budgetPath, generator: 'scripts/research-h800-jiwaru-days-release-owner-crosswalk.mjs',
  prewrite_manifest: preManifestPath, source_url: 'https://www.akb48team8.jp/news/list/20190226-334635534974792.php', event_id: eventId,
  full_official_selection_roster_count: 22, known_2019_member_year_rows: ownerRows.length, new_member_event_rows: ownerRows.length,
  new_member_year_rows: 0, new_event_families: 0, reused_event_families: 1,
  minimum_assignment_slot_reduction: minReduction, preferred_assignment_slot_reduction: prefReduction, rows_crossing_minimum_target: crossed,
  by_tier: byTier, all_tier_minimum_assignment_slots_before_after: [beforeMin, beforeMin - minReduction],
  all_tier_preferred_assignment_slots_before_after: [beforePref, beforePref - prefReduction],
  full_member_year_denominator: null, unique_event_family_need: null, overall_completion_percentage: null,
  sources_added: 0, claims_added: 0, central_events_added: 0, runtime_moments_added: 0, playable_events_added: 0,
  playability_status: 'Research-only release-day owner crosswalk; purchase, player exposure, travel and attendance are not inferred.',
  runtime_verified: false, research_command: 'node scripts/research-h800-jiwaru-days-release-owner-crosswalk.mjs',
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
  member_event_rows_added: ownerRows.length, member_year_rows_added: 0, minimum_slots_reduced: minReduction,
  preferred_slots_reduced: prefReduction, runtime_moments_added: 0, playable_events_added: 0,
};
summary.h800 = { full_official_selection_roster_count: 22, known_2019_member_year_rows: 16, canonical_identity_owner_rows: 16,
  member_event_rows_added: 16, member_year_rows_added: 0, sources_added: 0, claims_added: 0, central_events_added: 0,
  event_families_reused: 1, minimum_assignment_slots_reduced: minReduction, preferred_assignment_slots_reduced: prefReduction,
  rows_crossing_minimum: crossed, minimum_assignment_gap_before_after: [beforeMin, beforeMin - minReduction],
  preferred_assignment_gap_before_after: [beforePref, beforePref - prefReduction], runtime_moments_added: 0,
  playable_events_added: 0, runtime_changed: false, runtime_verified: false, complete_member_year_denominator: null,
  unique_event_family_need: null, overall_completion_percent: null, validation_status: 'pending_single_permitted_R15_research_validator' };
write(eventPath, events);
write(memberEventsPath, memberEvents);
write(coveragePath, coverage);
write(ownerPath, owner);
write(budgetPath, budget);
write(matrixPath, matrix);
write(summaryPath, summary);
console.log(JSON.stringify({ id: batch, added: { sources: 0, claims: 0, central_events: 0, reused_events: 1, owner_rows: ownerRows.length, member_year_rows: 0 },
  roster: { official_selection: 22, known_akb_year_rows: 16 }, minimum_gap: [beforeMin, beforeMin - minReduction],
  preferred_gap: [beforePref, beforePref - prefReduction], rows_crossing_minimum: crossed, byTier,
  runtime_verified: false, matrix_checkpoints: matrix.research_budget_checkpoints.length }, null, 2));
