import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const assert = (ok, message) => { if (!ok) throw new Error(message); };

const batch = 'H801';
const date = '2026-11-26';
const dataRoot = 'data/research/2026-10-25-akb-milestones/';
const chronologyRoot = 'data/research/2026-10-25-member-chronology/';
const eventsPath = dataRoot + 'events.json';
const memberEventsPath = dataRoot + 'member-events.json';
const sourcesPath = dataRoot + 'sources.json';
const coveragePath = chronologyRoot + 'member-year-coverage.json';
const registerPath = chronologyRoot + 'member-roster-register.json';
const priorBudgetPath = chronologyRoot + 'member-year-priority-budget-h800.json';
const ownerPath = chronologyRoot + 'member-year-owner-credit-h801.json';
const budgetPath = chronologyRoot + 'member-year-priority-budget-h801.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';
const validatorPath = 'scripts/validate-r15-research.mjs';
const eventId = 'akb-2019-kyushu-national-handshake-schedule-2019-04-13';
const topic = 'akb_2019_kyushu_national_handshake_scheduled_roster_shared_topic';
const sourceId = 'AKB15-S1834';
const claimId = 'AKB15-C1897';
const outRoot = 'output/h801';
const preRoot = outRoot + '/prewrite-2026-11-26';
const touched = [
  'scripts/research-h801-kyushu-handshake-owner-crosswalk.mjs', validatorPath,
  eventsPath, memberEventsPath, sourcesPath, coveragePath, registerPath, priorBudgetPath,
  matrixPath, summaryPath, 'output/r15/research-validation.json',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
  'output/h800/postwrite-2026-11-26/manifest.json', 'output/h800/r15-current-after-h800.json',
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
  write(preManifestPath, { id: 'H801-prewrite', created_at: date, file_count: files.length, files });
} else {
  const pre = read(preManifestPath);
  assert(pre.id === 'H801-prewrite', 'Unexpected H801 prewrite manifest exists.');
  for (const item of pre.files) {
    const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
    assert(fs.existsSync(archived) && sha(archived) === item.sha256, 'H801 prewrite SHA mismatch: ' + item.path);
  }
}

const events = read(eventsPath);
const memberEvents = read(memberEventsPath);
const sources = read(sourcesPath);
const coverage = read(coveragePath);
const register = read(registerPath);
const budget = read(priorBudgetPath);
const matrix = read(matrixPath);
const summary = read(summaryPath);
assert(budget.id === 'H800' && budget.known_member_year_rows.total_rows === 1376 &&
  budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1538 &&
  budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 2996,
  'H800 owner-budget baseline changed; stop and inspect before applying H801.');
assert(summary.latest_research_batch === 'H800' && matrix.research_budget_checkpoints.length === 57 &&
  !matrix.research_budget_checkpoints.some((x) => x.id === batch), 'H801 baseline or checkpoint has already changed.');
const event = events.find((x) => x.id === eventId);
const source = sources.find((x) => x.id === sourceId);
assert(event && event.event_date === '2019-04-13' && event.kind === 'kyushu_national_handshake_advance_schedule' &&
  event.member_names_ja.length === 32 && event.member_ids.length === 0 && event.access?.scheduled_participant_count === 32 &&
  event.access?.lineup_subject_to_change === true && event.access?.actual_attendance_or_as_run_roster === 'unknown' &&
  event.source_ids.includes(sourceId) && event.claim_ids.includes(claimId) &&
  source?.url === 'https://www.akb48.co.jp/news/detailpage/34158637' && source.source_level === 'A_official_event_schedule_and_access_rules',
  'H801 must reuse the unchanged 32-name official advance schedule, not an inferred as-run roster.');
assert(!memberEvents.some((x) => x.topic_group === topic) && !memberEvents.some((x) => x.id.startsWith('akb15-member-h801-')),
  'H801 owner topic or row IDs already exist; stop and inspect.');
assert(coverage.counts.known_verified_member_year_records === 1376 && coverage.counts.verified_member_year_denominator === null,
  'H801 expected the H800 known-row count and unknown full denominator.');

const coverageByName = new Map(coverage.members.map((x) => [x.name_ja, x]));
const yearsByMember = new Map(coverage.member_years.filter((x) => x.year === 2019).map((x) => [x.member_id, x]));
const rosterTeams = new Map();
for (const [team, names] of Object.entries(event.access.scheduled_participants_by_team)) {
  for (const name of names) {
    assert(!rosterTeams.has(name), 'Official H801 team schedule duplicated a name: ' + name);
    rosterTeams.set(name, team);
  }
}
assert(rosterTeams.size === 32 && event.member_names_ja.every((name) => rosterTeams.has(name)),
  'H801 team groupings must account for the official 32-name roster exactly.');

const identities = event.member_names_ja.map((name) => {
  const matches = coverage.members.filter((x) => x.name_ja === name);
  assert(matches.length === 1, 'Official schedule name must map to exactly one existing identity: ' + name);
  return matches[0];
});
const goto = coverageByName.get('後藤萌咲');
assert(goto?.id === 'akb-person:72d6814b0baf' && !yearsByMember.has(goto.id) &&
  !goto.membership_years_verified.includes(2019), 'The one H801 date-only year gap changed; stop and review identity scope.');
assert(identities.filter((x) => !yearsByMember.has(x.id)).length === 1 && identities.some((x) => x.id === goto.id),
  'H801 should add exactly one source-backed scheduled-role year for 後藤萌咲.');

const dateFact = {
  fact_type: 'date_specific_public_activity_schedule', date_value: '2019-04-13', source_ids: [sourceId], claim_ids: [claimId],
  status: 'AKB48 official 2019-03-25 notice names 後藤萌咲 as a scheduled participant; the roster was subject to sudden change and actual as-run participation is not established.',
  interpretation: 'One scheduled public-work date supports the member-year and announced role only. It does not prove attendance, completed performance, or a continuous membership interval.',
  topic_group: topic, counts_as_separate_member_year_topic: true,
};
const newYear = {
  member_id: goto.id, name_ja: goto.name_ja, year: 2019, interval_source_ids: [sourceId],
  preserved_evidence_record_ids: [], supporting_date_facts: [dateFact], cohort_label: goto.cohort_labels?.[0] || 'ドラフト 1期',
  counted_topic_count: 0, counted_topic_ids: [], generation: null, assigned_priority_groups: [],
  reference_topic_count: 2, required_topic_count: 2, target_is_mandatory: false,
  coverage_status: 'source_supported_scheduled_public_activity_year; actual participation and continuous interval unknown',
  assigned_target_status: 'below_assigned_topic_target_no_forced_search', id: goto.id + '@2019',
  cohort_labels: [...(goto.cohort_labels || [])],
};
coverage.member_years.push(newYear);
coverage.member_years.sort((a, b) => a.year - b.year || a.member_id.localeCompare(b.member_id));
goto.membership_years_verified.push(2019);
goto.membership_years_verified = [...new Set(goto.membership_years_verified)].sort((a, b) => a - b);
goto.coverage_status_by_year = goto.coverage_status_by_year || {};
goto.coverage_status_by_year['2019'] = 'source_supported_date_specific_scheduled_activity_year; no as-run participation or continuous interval inferred';
goto.membership_intervals_verified.push({
  valid_from: null, valid_to: null, activity_presence_at: '2019-04-13',
  interval_type: 'date-specific official public-event schedule; scheduled role only, with actual appearance unverified',
  source_ids: [sourceId],
  verification_status: 'AKB48 official notice lists 後藤萌咲 among 32 scheduled participants and warns the roster may change; the notice does not confirm actual appearance or formal membership boundaries.',
  scope: 'This supports the announced role and membership year only; it does not prove the member actually performed, physically attended, or had a continuous membership interval.',
});
const gotoScheduleInterval = goto.membership_intervals_verified.find((x) => x.activity_presence_at === '2019-04-13' && x.source_ids.includes(sourceId));
const gotoCohortPath = goto.cohort_memberships.find((x) => x.cohort_label === newYear.cohort_label);
assert(gotoCohortPath && gotoScheduleInterval, 'H801 must update 後藤萌咲 through the unified cohort path without creating another identity.');
gotoCohortPath.membership_years_verified.push(2019);
gotoCohortPath.membership_years_verified = [...new Set(gotoCohortPath.membership_years_verified)].sort((a, b) => a - b);
gotoCohortPath.membership_intervals_verified.push(structuredClone(gotoScheduleInterval));

const priorYearCount = coverage.member_years.filter((x) => x.member_id === goto.id).length - 1;
assert(priorYearCount === 2, 'H801 expected to preserve 後藤萌咲’s two prior point-year rows.');
register.date_evidence.push({
  member_id: goto.id, cohort_label: newYear.cohort_label, cohort_path_labels: [...(goto.cohort_labels || [])],
  fact_type: 'date_specific_public_activity_schedule', date_value: '2019-04-13', date_precision: 'day', source_ids: [sourceId],
  status: 'AKB48 official advance notice lists 後藤萌咲 as a scheduled Kyushu handshake participant; lineup may change, and as-run participation is unknown.',
  interpretation: 'One announced schedule date only; not proof of a completed appearance, physical attendance, or a continuous membership interval.',
  event_id: eventId, topic_group: topic, counts_as_separate_member_year_topic: true,
});
register.counts.member_date_evidence_facts += 1;
register.counts.known_date_presence_member_year_records += 1;
register.updated_at = date;
coverage.counts.known_verified_member_year_records += 1;
coverage.counts.preserved_source_linked_year_records += 1;
coverage.counts.member_years_below_assigned_topic_target += 1;

const minTargets = { early_1_to_7_and_1_5: 5, historical_kami8: 8, general_member_year: 3 };
const prefTargets = { early_1_to_7_and_1_5: 5, historical_kami8: 8, general_member_year: 5 };
const earlyCohorts = new Set(['1期','1.5期','2期','3期','4期','5期','6期','7期']);
const kami8Names = new Set(budget.target_tiers.historical_kami8.members.map((x) => x.member_name_ja));
const tierFor = (identity, year) => kami8Names.has(identity.name_ja) ? 'historical_kami8' :
  (year.cohort_labels || identity.cohort_labels || []).some((x) => earlyCohorts.has(x)) ? 'early_1_to_7_and_1_5' : 'general_member_year';
const identityById = new Map(coverage.members.map((x) => [x.id, x]));
const tierById = new Map();
for (const year of coverage.member_years.filter((x) => x.year === 2019)) {
  const identity = identityById.get(year.member_id);
  if (identity) tierById.set(year.member_id, tierFor(identity, year));
}
const budgetedGoto = budget.target_tiers.general_member_year.members.find((x) => x.member_id === goto.id);
assert(budgetedGoto && budgetedGoto.known_member_year_rows === 2 && budgetedGoto.years.includes(2018),
  'H801 expected 後藤萌咲 to remain in the existing general-member budget tier.');
budget.known_member_year_rows.total_rows += 1;
budget.known_member_year_rows.unique_member_year_ids += 1;
budget.known_member_year_rows.rows_below_minimum += 1;
budget.known_member_year_rows.minimum_topic_assignment_slots_remaining += 3;
budget.known_member_year_rows.preferred_topic_assignment_slots_remaining += 5;
const generalTier = budget.target_tiers.general_member_year;
generalTier.known_member_year_rows += 1;
generalTier.rows_below_minimum += 1;
generalTier.minimum_topic_assignment_slots_remaining += 3;
generalTier.preferred_topic_assignment_slots_remaining += 5;
generalTier.yearly_deficits['2019'].known_member_year_rows += 1;
generalTier.yearly_deficits['2019'].rows_below_minimum += 1;
generalTier.yearly_deficits['2019'].topic_assignment_slots_remaining += 3;
budget.yearly_rollup['2019'].general_member_year.known_member_year_rows += 1;
budget.yearly_rollup['2019'].general_member_year.rows_below_minimum += 1;
budget.yearly_rollup['2019'].general_member_year.topic_assignment_slots_remaining += 3;
budgetedGoto.known_member_year_rows += 1;
budgetedGoto.years.push(2019);
budgetedGoto.years.sort((a, b) => a - b);
budgetedGoto.rows_below_minimum += 1;
budgetedGoto.topic_assignment_slots_remaining += 3;

const ownerRows = [];
for (let index = 0; index < identities.length; index += 1) {
  const identity = identities[index];
  const year = coverage.member_years.find((x) => x.member_id === identity.id && x.year === 2019);
  assert(year && event.member_names_ja[index] === identity.name_ja && !year.counted_topic_ids.includes(topic) &&
    !memberEvents.some((x) => x.member_id === identity.id && x.topic_group === topic),
    'H801 must map each official planned participant to one unique 2019 identity/topic: ' + identity.name_ja);
  const tierName = tierFor(identity, year);
  const tier = budget.target_tiers[tierName];
  const budgetMember = tier.members.find((x) => x.member_id === identity.id);
  assert(budgetMember, 'H801 member is missing from the inherited budget tier: ' + identity.name_ja);
  const beforeCount = year.counted_topic_count;
  const beforeMin = Math.max(0, minTargets[tierName] - beforeCount);
  const beforePref = Math.max(0, prefTargets[tierName] - beforeCount);
  const suffix = identity.id.replace(/^akb-(?:person|candidate):/, '');
  const rowId = 'akb15-member-h801-kyushu-handshake-2019-' + suffix;
  const row = {
    id: rowId, generation: year.generation, cohort: year.cohort_label, member_id: identity.id,
    member_name_ja: identity.name_ja, event_date: '2019-04-13', known_since: '2019-03-25',
    kind: 'national_handshake_scheduled_participant', topic_group: topic, related_event_id: eventId, related_event_ids: [eventId],
    source_ids: [sourceId], claim_ids: [claimId], verification_status: 'AKB48 official advance notice names this member in the planned Kyushu national-handshake roster; the notice explicitly says the roster may change, and actual as-run participation is unknown.',
    content_sensitivity: 'public_scheduled_group_work_metadata; no attendance, purchase, player exposure, or private interaction inferred',
    member_year_counted: true, research_target_tier: tierName, participation_role: 'Scheduled participant in ' + (rosterTeams.get(identity.name_ja) || 'official team') + '; actual appearance unverified.',
    date_precision: 'Announcement published 2019-03-25; event scheduled for 2019-04-13; listed lineup subject to change.',
    scheduled_only: true, actual_as_run_participation: 'unknown',
    playability: 'research_only; a fictional player may weigh regional travel, household budget, leave or class schedule, event-ticket eligibility, admission cutoff, and two handshake windows; they may decide early, save, ask for leave, travel, follow reports later, skip or miss the route. This does not prove a purchase, journey, admission, completed member appearance, or member response; no runtime trigger is implemented.',
    scope_note: 'The official notice lists this member as scheduled, not confirmed as-run. It names eligible event tickets from 「NO WAY MAN」/「ジワるDAYS」 first-press limited CDs, says the ticket serial is not used, describes limited on-site CD stock, 17:00 entry cutoff and 14:15/14:30 plus 17:30 handshake windows. These constraints can shape a fictional fan route; individual access, local travel time and attendance remain unknown.',
  };
  memberEvents.push(row);
  year.counted_topic_ids.push(topic);
  year.counted_topic_ids.sort((a, b) => a.localeCompare(b));
  year.counted_topic_count += 1;
  year.supporting_date_facts = year.supporting_date_facts || [];
  year.supporting_date_facts.push({ ...dateFact, status: identity.name_ja + ' is named in the official planned-participant roster; as-run presence is unknown.' });
  identity.event_count_by_verified_year = identity.event_count_by_verified_year || {};
  identity.event_count_by_verified_year['2019'] = (identity.event_count_by_verified_year['2019'] || 0) + 1;
  identity.member_event_candidates = identity.member_event_candidates || [];
  identity.member_event_candidates.push({ id: rowId, event_date: row.event_date, event_year: 2019, kind: row.kind,
    topic_group: topic, source_ids: [sourceId], verification_status: row.verification_status,
    counted_toward_member_year_target: true, scheduled_only: true });
  budgetMember.current_topic_assignments += 1;
  if (identity.id === goto.id) budgetMember.topic_assignment_slots_remaining -= 1;
  ownerRows.push({ member_id: identity.id, member_name_ja: identity.name_ja, row_id: rowId,
    cohort: year.cohort_label, target_tier: tierName, team: rosterTeams.get(identity.name_ja),
    before_topic_count: beforeCount, after_topic_count: beforeCount + 1,
    before_minimum_slots: beforeMin, after_minimum_slots: Math.max(0, beforeMin - 1),
    before_preferred_slots: beforePref, after_preferred_slots: Math.max(0, beforePref - 1),
    identity_status: identity.id.startsWith('akb-candidate:') ? 'existing_named_candidate_kept_unresolved' : 'canonical_identity',
    existing_2019_member_year: identity.id !== goto.id, scheduled_only: true });
}
assert(ownerRows.length === 32 && new Set(ownerRows.map((x) => x.member_id)).size === 32 &&
  ownerRows.filter((x) => x.identity_status === 'existing_named_candidate_kept_unresolved').length === 3,
  'H801 must retain all 32 identities exactly once, including three existing unresolved candidates.');

const beforeMin = 1538;
const beforePref = 2996;
const minReduction = ownerRows.filter((x) => x.before_minimum_slots > 0).length;
const prefReduction = ownerRows.filter((x) => x.before_preferred_slots > 0).length;
const crossed = ownerRows.filter((x) => x.before_minimum_slots === 1).length;
const byTier = {};
for (const row of ownerRows) {
  const delta = byTier[row.target_tier] || (byTier[row.target_tier] = { owner_links: 0, minimum_reduction: 0, preferred_reduction: 0, rows_crossing_minimum: 0 });
  delta.owner_links += 1;
  if (row.before_minimum_slots > 0) delta.minimum_reduction += 1;
  if (row.before_preferred_slots > 0) delta.preferred_reduction += 1;
  if (row.before_minimum_slots === 1) delta.rows_crossing_minimum += 1;
}
for (const [tierName, delta] of Object.entries(byTier)) {
  const tier = budget.target_tiers[tierName];
  tier.minimum_topic_assignment_slots_remaining -= delta.minimum_reduction;
  tier.preferred_topic_assignment_slots_remaining -= delta.preferred_reduction;
  tier.rows_meeting_minimum += delta.rows_crossing_minimum;
  tier.rows_below_minimum -= delta.rows_crossing_minimum;
  tier.known_row_meeting_rate_percent = Number((tier.rows_meeting_minimum / tier.known_member_year_rows * 100).toFixed(1));
  for (const item of [tier.yearly_deficits['2019'], budget.yearly_rollup['2019'][tierName]]) {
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
assert(budget.known_member_year_rows.total_rows === 1377 &&
  budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === beforeMin + 3 - minReduction &&
  budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === beforePref + 5 - prefReduction,
  'H801 known-row and assignment-gap arithmetic does not reconcile.');
budget.id = batch;
budget.as_of = date;
budget.status = 'verified_official_2019_kyushu_handshake_schedule_roster_owner_crosswalk_research_only';
budget.sources.kyushu_national_handshake_schedule_roster_owner_crosswalk = ownerPath;
budget.newly_added_member_event_rows = ownerRows.length;
budget.newly_added_member_year_rows = 1;
budget.newly_added_sources = 0;
budget.newly_added_claims = 0;
budget.newly_added_events = 0;
budget.reused_group_events = 1;
budget.playable_events_added = 0;
budget.next_entry = '先以北九州官方握手會日程補足32名排定名單的年份owner，並將排定與實演分開。下一批只選已存在中央事件、未被topic_group覆蓋且能導出不同地區／工時／票券選擇的題材；遇到無年份列者先作來源支持的日期點year review，不先捏造連續在籍。';
budget.validation = { status: 'pending_single_permitted_R15_research_validator', runtime_verified: false };

event.member_ids = ownerRows.map((x) => x.member_id);
event.member_owner_topic_group = topic;
event.member_owner_count = ownerRows.length;
event.akb_known_member_year_owner_count = ownerRows.length;
event.selection_source_roster_count = 32;
event.scheduled_roster_count = 32;
event.mapped_member_year_count = 32;
event.scope_note = (event.scope_note || '') + ' H801 links the existing 32-name official scheduled roster to 32 named AKB identities/2019 point-year records, adding one date-specific schedule year for 後藤萌咲. The notice is an advance plan subject to change; it does not establish any as-run performer, purchase, admission, travel, or player attendance.';
source.retrieved_at = date;
source.last_rechecked_at = date;
source.retrieval_status = 'official_event_page_directly_reopened_2026-11-26';
source.observed_via = 'Directly reopened AKB48 official page dated 2019-03-25. It lists 32 scheduled participants and warns the roster may change; event-ticket, timing and entry rules are advance conditions, not proof of any individual member appearance, purchase or player attendance.';

const owner = {
  schema: 1, id: 'H801-2019-kyushu-handshake-schedule-owner-credit', created_at: date,
  status: 'verified_official_2019_kyushu_handshake_schedule_roster_owner_crosswalk_research_only', event_id: eventId,
  topic_group: topic, source_ids: [sourceId], claim_ids: [claimId], announcement_date: '2019-03-25',
  event_date: '2019-04-13', official_scheduled_roster_count: 32, mapped_identity_count: 32,
  preexisting_2019_member_year_rows: 31, new_date_specific_member_year_rows: 1, new_member_event_rows: 32,
  newly_added_sources: 0, newly_added_claims: 0, newly_added_events: 0, unique_event_families_added: 0,
  event_families_reused: 1, canonical_identity_owner_rows: ownerRows.filter((x) => x.identity_status === 'canonical_identity').length,
  existing_candidate_identity_owner_rows: ownerRows.filter((x) => x.identity_status === 'existing_named_candidate_kept_unresolved').length,
  minimum_assignment_slot_reduction: minReduction - 3, preferred_assignment_slot_reduction: prefReduction - 5,
  rows_crossing_minimum_target: crossed, before_all_tier_minimum_assignment_slots: beforeMin,
  after_all_tier_minimum_assignment_slots: budget.known_member_year_rows.minimum_topic_assignment_slots_remaining,
  before_all_tier_preferred_assignment_slots: beforePref,
  after_all_tier_preferred_assignment_slots: budget.known_member_year_rows.preferred_topic_assignment_slots_remaining,
  complete_member_year_denominator: null, exact_unique_event_family_need: null, overall_completion_percent: null,
  attendance_boundary: 'The official page is an advance schedule. Its participant list may change; no as-run member cast or player travel, purchase, admission, or attendance is inferred.',
  access_facts: { venue_ja: event.access.venue_ja, opening: event.access.doors, live_start: event.access.live_start,
    general_handshake_start: event.access.general_handshake_start, priority_start: event.access.priority_handshake_start,
    entry_cutoff: event.access.venue_entry_cutoff, second_session_start: event.access.second_session_start,
    all_handshakes_end: event.access.all_handshakes_end, eligible_ticket_sources: event.access.eligible_ticket_sources,
    serial_used: event.access.ticket_serial_used, on_site_stock_limited: true },
  owner_crosswalk: ownerRows,
  unmapped_name_count: 0, new_member_year_identity: { member_id: goto.id, member_name_ja: goto.name_ja,
    status: 'Existing identity; add one date-specific year from official scheduled role only. No joined/continuous interval or actual appearance inferred.' },
  playable_design_scope: 'A potential fictional fan encounter can weigh the northern Kyushu venue, travel budget, leave/class/family duties, two eligible CD event tickets, possible limited on-site stock, first admission block, a 17:00 cutoff and 17:30 second session. Keep local travel time, individual access and as-run members unknown; allow save, ask for leave, follow later reporting, skip or miss. Research-only; no runtime trigger.',
  runtime_changed: false, save_schema_changed: false, runtime_verified: false,
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
const checkpoint = {
  id: batch,
  scope: 'Map the 32-name 2019-04-13 Kitakyushu national-handshake advance roster to 32 source-named identities; add one point-year for 後藤萌咲 from the official planned roster only; preserve the as-run and player-attendance unknowns.',
  report: 'docs/research/akb-2019-kyushu-national-handshake-owner-crosswalk-h801.md',
  qa_report: 'docs/qa/h801-report.md', machine_inventory: ownerPath, priority_budget: budgetPath,
  generator: 'scripts/research-h801-kyushu-handshake-owner-crosswalk.mjs', prewrite_manifest: preManifestPath,
  source_url: source.url, event_id: eventId, official_scheduled_roster_count: 32, mapped_member_years: 32,
  new_member_event_rows: 32, new_member_year_rows: 1, new_event_families: 0, reused_event_families: 1,
  minimum_assignment_slot_reduction: owner.minimum_assignment_slot_reduction,
  preferred_assignment_slot_reduction: owner.preferred_assignment_slot_reduction,
  rows_crossing_minimum_target: crossed, all_tier_minimum_assignment_slots_before_after: [beforeMin, budget.known_member_year_rows.minimum_topic_assignment_slots_remaining],
  all_tier_preferred_assignment_slots_before_after: [beforePref, budget.known_member_year_rows.preferred_topic_assignment_slots_remaining],
  full_member_year_denominator: null, unique_event_family_need: null, overall_completion_percentage: null,
  sources_added: 0, claims_added: 0, central_events_added: 0, runtime_moments_added: 0, playable_events_added: 0,
  playability_status: 'Research-only scheduled-roster crosswalk. The announcement is conditional; no as-run role, purchase, travel, admission or attendance is inferred.',
  runtime_verified: false, research_command: 'node scripts/research-h801-kyushu-handshake-owner-crosswalk.mjs',
  validation_result: 'Pending the single permitted R15 research validator.', frozen_boundary: owner.frozen_boundary,
};
matrix.research_budget_checkpoints.push(checkpoint);
summary.date = date;
summary.latest_research_batch = batch;
summary.latest_research_batch_date = date;
summary.latest_batch_member_event_rows_added = ownerRows.length;
summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_counts = { sources_added: 0, claims_added: 0, group_event_records_updated: 1,
  group_events_added: 0, member_event_rows_added: ownerRows.length, member_year_rows_added: 1,
  minimum_slots_net_change: budget.known_member_year_rows.minimum_topic_assignment_slots_remaining - beforeMin,
  preferred_slots_net_change: budget.known_member_year_rows.preferred_topic_assignment_slots_remaining - beforePref,
  runtime_moments_added: 0, playable_events_added: 0 };
summary.known_verified_member_year_records = 1377;
summary.member_year_coverage = summary.member_year_coverage || {};
summary.member_year_coverage.known_verified_member_year_records = 1377;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.h801 = { official_scheduled_roster_count: 32, mapped_member_years: 32,
  member_event_rows_added: 32, member_year_rows_added: 1, sources_added: 0, claims_added: 0,
  central_events_added: 0, event_families_reused: 1,
  minimum_assignment_gap_before_after: [beforeMin, budget.known_member_year_rows.minimum_topic_assignment_slots_remaining],
  preferred_assignment_gap_before_after: [beforePref, budget.known_member_year_rows.preferred_topic_assignment_slots_remaining],
  minimum_slots_net_change: budget.known_member_year_rows.minimum_topic_assignment_slots_remaining - beforeMin,
  preferred_slots_net_change: budget.known_member_year_rows.preferred_topic_assignment_slots_remaining - beforePref,
  rows_crossing_minimum: crossed, runtime_moments_added: 0, playable_events_added: 0,
  runtime_changed: false, runtime_verified: false, complete_member_year_denominator: null,
  unique_event_family_need: null, overall_completion_percent: null };
summary.research_validation_note = 'H801 extends the source-backed scheduled-roster and point-year index only; no game runtime, triggers, player access or attendance are verified.';

let validator = fs.readFileSync(path.join(root, validatorPath), 'utf8');
const replace = (from, to, minimumCount = 1) => {
  const count = validator.split(from).length - 1;
  assert(count >= minimumCount, 'Validator patch anchor count ' + count + ' below ' + minimumCount + ': ' + from.slice(0, 100));
  validator = validator.replaceAll(from, to);
};
replace("'H800'].includes(batchAtLoad)", "'H800','H801'].includes(batchAtLoad)", 10);
replace("!row.id.startsWith('akb15-member-h800-')", "!row.id.startsWith('akb15-member-h800-') && !row.id.startsWith('akb15-member-h801-')");
replace("|| row.id.startsWith('akb15-member-h800-')).length", "|| row.id.startsWith('akb15-member-h800-') || row.id.startsWith('akb15-member-h801-')).length");
replace("    const h800DescendantEvents = h800DescendantOwner?.unique_event_families_added || 0;\n    const h798DescendantRows = h798OnlyDescendantRows + h799DescendantRows + h800DescendantRows;",
  "    const h800DescendantEvents = h800DescendantOwner?.unique_event_families_added || 0;\n    const h801OwnerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h801.json';\n    const h801Owner = existsSync(resolve(root, h801OwnerPath)) ? readCurrent(h801OwnerPath) : null;\n    const h801DescendantRows = h801Owner?.id === 'H801-2019-kyushu-handshake-schedule-owner-credit' ? h801Owner.new_member_event_rows : 0;\n    const h801DescendantMemberYears = h801Owner?.id === 'H801-2019-kyushu-handshake-schedule-owner-credit' ? h801Owner.new_date_specific_member_year_rows : 0;\n    const h801DateEvidenceFacts = h801Owner?.id === 'H801-2019-kyushu-handshake-schedule-owner-credit' ? 1 : 0;\n    const h798DescendantRows = h798OnlyDescendantRows + h799DescendantRows + h800DescendantRows + h801DescendantRows;");
replace("currentCoverage.member_years.length === beforeCoverage.member_years.length + 43 && currentRoster.date_evidence.length === beforeRoster.date_evidence.length + 82",
  "currentCoverage.member_years.length === beforeCoverage.member_years.length + 43 + h801DescendantMemberYears && currentRoster.date_evidence.length === beforeRoster.date_evidence.length + 82 + h801DateEvidenceFacts");
replace("['H784','H795','H796','H797','H798','H799','H800'].includes(currentSummary.latest_research_batch)",
  "['H784','H795','H796','H797','H798','H799','H800','H801'].includes(currentSummary.latest_research_batch)");
replace("const h800Current = currentSummary.latest_research_batch === 'H800';",
  "const h800Current = currentSummary.latest_research_batch === 'H800';\n    const h801Current = currentSummary.latest_research_batch === 'H801';");
replace("(h800Current ? h800DescendantRows : h799Current ? h799DescendantRows", "(h801Current ? h801DescendantRows : h800Current ? h800DescendantRows : h799Current ? h799DescendantRows");
replace("currentCoverage.counts.known_verified_member_year_records === 1376", "currentCoverage.counts.known_verified_member_year_records === (h801Current ? 1377 : 1376)");
replace("currentSummary.known_verified_member_year_records === 1376 && currentSummary.member_year_coverage?.known_verified_member_year_records === 1376",
  "currentSummary.known_verified_member_year_records === (h801Current ? 1377 : 1376) && currentSummary.member_year_coverage?.known_verified_member_year_records === (h801Current ? 1377 : 1376)");
replace("matrix.research_budget_checkpoints.length === (matrix.research_budget_checkpoints.some((x) => x.id === 'H800') ? 57",
  "matrix.research_budget_checkpoints.length === (matrix.research_budget_checkpoints.some((x) => x.id === 'H801') ? 58 : matrix.research_budget_checkpoints.some((x) => x.id === 'H800') ? 57", 4);
replace("matrix.research_budget_checkpoints.length === 57", "matrix.research_budget_checkpoints.length === (matrix.research_budget_checkpoints.some((x) => x.id === 'H801') ? 58 : 57)");
replace("summary.latest_research_batch === 'H800' && summary.latest_batch_member_event_rows_added === 16 && summary.h800?.runtime_verified === false",
  "summary.h800?.member_event_rows_added === 16 && summary.h800?.runtime_verified === false");
replace("coverage.counts.known_verified_member_year_records === 1376 && coverage.counts.verified_member_year_denominator === null",
  "coverage.counts.known_verified_member_year_records === (matrix.research_budget_checkpoints.some((x) => x.id === 'H801') ? 1377 : 1376) && coverage.counts.verified_member_year_denominator === null", 2);
const h801Block = `
const h801OwnerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h801.json';
if (existsSync(resolve(root, h801OwnerPath))) {
  check('H801 crosswalks the 2019 Kyushu handshake scheduled roster and keeps as-run attendance unknown', () => {
    const owner = readCurrent(h801OwnerPath);
    const sources = readCurrent('data/research/2026-10-25-akb-milestones/sources.json');
    const claims = readCurrent('data/research/2026-10-25-akb-milestones/claims.json');
    const events = readCurrent('data/research/2026-10-25-akb-milestones/events.json');
    const rows = readCurrent('data/research/2026-10-25-akb-milestones/member-events.json');
    const coverage = readCurrent('data/research/2026-10-25-member-chronology/member-year-coverage.json');
    const register = readCurrent('data/research/2026-10-25-member-chronology/member-roster-register.json');
    const matrix = readCurrent('config/qa/history-interaction-matrix.json');
    const summary = readCurrent('output/r15-summary.json');
    const budget = readCurrent('data/research/2026-10-25-member-chronology/member-year-priority-budget-h801.json');
    const source = sources.find((x) => x.id === 'AKB15-S1834');
    const claim = claims.find((x) => x.id === 'AKB15-C1897');
    const event = events.find((x) => x.id === owner.event_id);
    const checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === 'H801');
    const addedRows = rows.filter((x) => x.id.startsWith('akb15-member-h801-kyushu-handshake-2019-'));
    const topicRows = rows.filter((x) => x.related_event_id === owner.event_id && x.topic_group === owner.topic_group && x.member_year_counted === true);
    const yearRows = owner.owner_crosswalk.map((x) => coverage.member_years.find((y) => y.member_id === x.member_id && y.year === 2019));
    const goto = coverage.members.find((x) => x.name_ja === '後藤萌咲');
    const scheduledFact = goto?.membership_intervals_verified.find((x) => x.activity_presence_at === '2019-04-13' && x.source_ids.includes('AKB15-S1834'));
    const cohortPath = goto?.cohort_memberships.find((x) => x.cohort_label === 'ドラフト 1期');
    requireValue(source?.url === 'https://www.akb48.co.jp/news/detailpage/34158637' && source.last_rechecked_at === '2026-11-26' && source.source_level === 'A_official_event_schedule_and_access_rules' && claim?.source_ids.includes('AKB15-S1834') && claim?.event_date === '2019-04-13', 'H801 must retain the directly reopened AKB48 official schedule and its linked access-rule claim.');
    requireValue(event?.event_date === '2019-04-13' && event.member_names_ja.length === 32 && event.member_ids.length === 32 && event.member_owner_topic_group === owner.topic_group && event.access?.lineup_subject_to_change === true && event.access?.actual_attendance_or_as_run_roster === 'unknown', 'H801 must preserve all 32 planned names and the schedule/as-run distinction.');
    requireValue(owner.official_scheduled_roster_count === 32 && owner.mapped_identity_count === 32 && owner.preexisting_2019_member_year_rows === 31 && owner.new_date_specific_member_year_rows === 1 && owner.owner_crosswalk.length === 32 && new Set(owner.owner_crosswalk.map((x) => x.member_id)).size === 32 && owner.existing_candidate_identity_owner_rows === 3, 'H801 must map 32 identities while keeping three existing candidates unresolved and adding only one date-specific year.');
    requireValue(addedRows.length === 32 && topicRows.length === 32 && yearRows.length === 32 && yearRows.every((y) => y?.counted_topic_ids.includes(owner.topic_group)) && addedRows.every((x) => x.member_year_counted === true && x.scheduled_only === true && x.actual_as_run_participation === 'unknown' && x.source_ids.includes('AKB15-S1834') && x.claim_ids.includes('AKB15-C1897') && x.playability.startsWith('research_only;')), 'H801 must add one shared scheduled-roster topic without inferring completed performances, purchase or attendance.');
    requireValue(goto?.membership_years_verified.includes(2019) && scheduledFact?.interval_type.includes('scheduled role only') && scheduledFact?.valid_from === null && scheduledFact?.valid_to === null && cohortPath?.membership_years_verified.includes(2019) && cohortPath.membership_intervals_verified.some((x) => x.activity_presence_at === '2019-04-13' && x.source_ids.includes('AKB15-S1834')) && yearRows.find((y) => y?.member_id === goto.id)?.counted_topic_count === 1 && register.date_evidence.some((x) => x.member_id === goto.id && x.date_value === '2019-04-13' && x.source_ids.includes('AKB15-S1834')) && register.counts.known_date_presence_member_year_records === 1377, 'H801 must add one official scheduled-role point-year for 後藤萌咲 through the unified cohort path without creating continuous membership dates.');
    requireValue(owner.new_member_event_rows === 32 && owner.newly_added_sources === 0 && owner.newly_added_claims === 0 && owner.newly_added_events === 0 && owner.event_families_reused === 1 && owner.after_all_tier_minimum_assignment_slots === budget.known_member_year_rows.minimum_topic_assignment_slots_remaining && owner.after_all_tier_preferred_assignment_slots === budget.known_member_year_rows.preferred_topic_assignment_slots_remaining && budget.known_member_year_rows.total_rows === 1377 && checkpoint?.new_event_families === 0 && checkpoint.new_member_event_rows === 32 && checkpoint.new_member_year_rows === 1 && checkpoint.playable_events_added === 0 && checkpoint.runtime_verified === false && matrix.research_budget_checkpoints.length === 58 && matrix.counts.rows === 619 && matrix.counts.checks === 618 && matrix.counts.gap === 525 && matrix.counts.reference_study_only === 26 && coverage.counts.known_verified_member_year_records === 1377 && coverage.counts.verified_member_year_denominator === null && summary.latest_research_batch === 'H801' && summary.latest_batch_member_event_rows_added === 32 && summary.known_verified_member_year_records === 1377 && summary.h801?.runtime_verified === false && summary.h801?.overall_completion_percent === null, 'H801 updates the source-backed owner index and known lower bound only; full denominator, matrix acceptance and runtime remain unchanged.');
  });
}

`;
replace('const result = {', h801Block + 'const result = {');
fs.writeFileSync(path.join(root, validatorPath), validator, 'utf8');

event.member_ids = identities.map((x) => x.id);
coverage.counts.known_verified_member_year_records = 1377;
summary.known_verified_member_year_records = 1377;
summary.member_year_coverage.known_verified_member_year_records = 1377;
write(eventsPath, events);
write(memberEventsPath, memberEvents);
write(sourcesPath, sources);
write(coveragePath, coverage);
write(registerPath, register);
write(ownerPath, owner);
write(budgetPath, budget);
write(matrixPath, matrix);
write(summaryPath, summary);
console.log(JSON.stringify({ id: batch, added: { sources: 0, claims: 0, central_events: 0, reused_events: 1,
  owner_rows: ownerRows.length, member_year_rows: 1, date_evidence_facts: 1 }, roster: { official_scheduled: 32,
  mapped_known_years: 32, new_date_point_year: '後藤萌咲' }, minimum_gap: [beforeMin, budget.known_member_year_rows.minimum_topic_assignment_slots_remaining],
  preferred_gap: [beforePref, budget.known_member_year_rows.preferred_topic_assignment_slots_remaining],
  minimum_reduction_before_new_year_cost: minReduction, preferred_reduction_before_new_year_cost: prefReduction,
  rows_crossing_minimum: crossed, byTier, known_member_year_rows: coverage.counts.known_verified_member_year_records,
  matrix_checkpoints: matrix.research_budget_checkpoints.length, runtime_verified: false }, null, 2));
