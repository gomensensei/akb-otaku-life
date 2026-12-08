import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const assert = (condition, message) => { if (!condition) throw new Error(message); };

const batch = 'H794';
const date = '2026-11-26';
const core = 'data/research/2026-10-25-akb-milestones/';
const sourcePath = core + 'sources.json';
const claimPath = core + 'claims.json';
const eventPath = core + 'events.json';
const memberEventPath = core + 'member-events.json';
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const h793BudgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h793.json';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h794.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h794.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const eventId = 'akb-2012-tokyo-dome-team-shuffle-announcement-and-rosters';
const effectiveEventId = 'akb-2012-new-team-system-effective-date';
const topic = 'akb_2012_tokyo_dome_three_team_roster_announcement_shared_topic';
const sourcesForRoster = ['AKB15-S664', 'AKB15-S665'];
const claimId = 'AKB15-C658';
const reportPath = 'docs/research/akb-2012-tokyo-dome-team-roster-owner-credit-h794.md';
const qaPath = 'docs/qa/h794-report.md';
const preRoot = 'output/h794/prewrite-2026-11-26';
const touched = [sourcePath, claimPath, eventPath, memberEventPath, coveragePath, matrixPath, 'scripts/validate-r15-research.mjs',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md', reportPath, qaPath];
const preManifest = preRoot + '/manifest.json';
fs.mkdirSync(path.join(root, preRoot), { recursive: true });
if (!fs.existsSync(path.join(root, preManifest))) {
  const files = [];
  for (const rel of touched) {
    const file = path.join(root, rel);
    if (!fs.existsSync(file)) continue;
    fs.copyFileSync(file, path.join(root, preRoot, rel.replaceAll('/', '__')));
    files.push({ path: rel, bytes: fs.statSync(file).size, sha256: sha(file) });
  }
  write(preManifest, { id: 'H794-prewrite', created_at: date, file_count: files.length, files });
} else {
  const manifest = read(preManifest);
  assert(manifest.id === 'H794-prewrite', 'Unexpected H794 prewrite archive already exists.');
  for (const item of manifest.files) assert(sha(path.join(root, item.path)) === item.sha256, 'H794 input changed after prewrite: ' + item.path);
}

const sources = read(sourcePath);
const claims = read(claimPath);
const events = read(eventPath);
const rows = read(memberEventPath);
const coverage = read(coveragePath);
const budget = read(h793BudgetPath);
const matrix = read(matrixPath);
assert(budget.id === 'H793' && budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1605 && budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 3086, 'H793 budget baseline changed; stop and review.');
assert(sourcesForRoster.every((id) => sources.some((x) => x.id === id)) && claims.some((x) => x.id === claimId), 'H794 must use existing official and contemporaneous roster sources/claim.');
assert(!matrix.research_budget_checkpoints.some((x) => x.id === batch), 'H794 matrix checkpoint already exists.');
const event = events.find((x) => x.id === eventId);
const effectiveEvent = events.find((x) => x.id === effectiveEventId);
assert(event && event.event_date === '2012-08-24' && event.member_names_ja.length === 68 && event.member_ids.length === 68, 'The existing 68-name announcement roster is missing or changed.');
assert(effectiveEvent?.event_date === '2012-11-01' && !event.topic_group, 'Expected an uncounted announcement roster linked to a distinct November effective date.');
assert(rows.filter((x) => x.related_event_id === eventId).length === 0, 'Unexpected owner rows already point to the H794 roster event.');
const teams = [
  { team: 'A', names: event.member_names_ja.slice(0, 22) },
  { team: 'K', names: event.member_names_ja.slice(22, 45) },
  { team: 'B', names: event.member_names_ja.slice(45, 68) },
];
assert(teams.map((x) => x.names.length).join('/') === '22/23/23' && new Set(event.member_names_ja).size === 68, 'The official Team A/K/B roster counts are not 22/23/23 unique names.');
const allNames = teams.flatMap((x) => x.names);
const tierEarly = new Set(['1期','1.5期','2期','3期','4期','5期','6期','7期']);
const tierKami8 = new Set(budget.target_tiers.historical_kami8.members.map((x) => x.member_name_ja));
const tierFor = (row) => tierKami8.has(row.name_ja) ? 'historical_kami8' : (row.cohort_labels || []).some((x) => tierEarly.has(x)) ? 'early_1_to_7_and_1_5' : 'general_member_year';
const creditRows = [];
const crosswalk = [];
for (const group of teams) for (const name of group.names) {
  const ys = coverage.member_years.filter((x) => x.year === 2012 && x.name_ja === name);
  assert(ys.length === 1, 'Expected exactly one known 2012 member-year row for ' + name + ', found ' + ys.length + '.');
  const y = ys[0];
  assert(event.member_ids.includes(y.member_id), 'Official source roster and canonical identity disagree for ' + name + '.');
  assert(!y.counted_topic_ids.includes(topic), 'The team-announcement topic is already counted for ' + name + '.');
  assert(!rows.some((x) => x.member_id === y.member_id && x.topic_group === topic), 'Duplicate owner topic already exists for ' + name + '.');
  const tierName = tierFor(y);
  const tier = budget.target_tiers[tierName];
  const beforeCount = y.counted_topic_count;
  const beforeMin = Math.max(0, tier.target_topics.minimum - beforeCount);
  const beforePref = Math.max(0, tier.target_topics.preferred - beforeCount);
  const rowId = 'akb15-member-h794-tokyo-dome-roster-2012-' + y.member_id.split(':').at(-1);
  const memberEvent = {
    id: rowId, generation: y.generation, cohort: y.cohort_label, member_id: y.member_id, member_name_ja: name,
    event_date: '2012-08-24', announcement_date: '2012-08-24', known_since: '2012-08-24',
    kind: 'named_in_tokyo_dome_team_reorganization_roster_announcement', topic_group: topic,
    related_event_id: eventId, related_event_ids: [eventId, effectiveEventId], source_ids: sourcesForRoster, claim_ids: [claimId],
    verification_status: 'AKB48 official 2012-08-24 page names this person in the new Team ' + group.team + ' roster; MANTANWEB contemporaneously reports the announcement. The later official notice dates the new team system to 2012-11-01. This is an announced assignment, not proof of stage attendance or that it was already effective on August 24.',
    content_sensitivity: 'public_member_roster_and_organization_metadata; no private response inferred',
    member_year_counted: true, research_target_tier: tierName,
    participation_role: 'Named in the 2012-08-24 announced Team ' + group.team + ' roster; assignment was announced on this date and the new team system later took effect on 2012-11-01.',
    announced_team: group.team, announced_effective_date: '2012-11-01', effective_date_source_ids: ['AKB15-S669'],
    date_precision: 'Roster announcement 2012-08-24; later official notice states new team system was effective from 2012-11-01.',
    playability: 'research_only; the fictional player may read a news update, hear discussion, follow one or several team paths, or miss/skip the announcement. No stadium attendance, ticket, travel, live viewing, purchase, member reaction, or player-member contact is inferred; no runtime trigger is implemented.',
    scope_note: 'One shared roster-announcement topic. No individual scene is inferred. The named 22/23/23 list records future team destinations. Keep the 2012-11-01 effective date as a linked later beat and do not count it as the same dated event.',
  };
  rows.push(memberEvent);
  y.supporting_date_facts.push({ fact_type: 'date_specific_official_announced_team_roster', date_value: '2012-08-24', source_ids: sourcesForRoster,
    status: 'verified_official_named_future_team_assignment; not_effective_until_2012_11_01',
    interpretation: 'AKB48官方新体制名冊於2012-08-24公布，將' + name + '列入Team ' + group.team + '；官方後續公告確認新體制自2012-11-01施行。公告日不等於生效日。' });
  y.counted_topic_ids.push(topic); y.counted_topic_ids.sort((a, b) => a.localeCompare(b)); y.counted_topic_count += 1;
  const member = coverage.members.find((x) => x.id === y.member_id);
  assert(member, 'Missing canonical identity for ' + name + '.');
  member.event_count_by_verified_year = member.event_count_by_verified_year || {};
  member.event_count_by_verified_year['2012'] = (member.event_count_by_verified_year['2012'] || 0) + 1;
  member.member_event_candidates = member.member_event_candidates || [];
  member.member_event_candidates.push({ id: rowId, event_date: '2012-08-24', event_year: 2012, kind: memberEvent.kind, topic_group: topic,
    source_ids: sourcesForRoster, verification_status: memberEvent.verification_status, counted_toward_member_year_target: true });
  creditRows.push({ member_id: y.member_id, member_name_ja: name, cohort: y.cohort_label, row_id: rowId, announced_team: group.team, target_tier: tierName,
    before_topic_count: beforeCount, after_topic_count: beforeCount + 1, before_minimum_slots: beforeMin, after_minimum_slots: Math.max(0, beforeMin - 1),
    before_preferred_slots: beforePref, after_preferred_slots: Math.max(0, beforePref - 1) });
  crosswalk.push({ member_id: y.member_id, member_name_ja: name, announced_team: group.team, source_roster_index: event.member_names_ja.indexOf(name) + 1, row_id: rowId, target_tier: tierName });
}
assert(creditRows.length === 68 && new Set(creditRows.map((x) => x.member_id)).size === 68, 'Expected 68 unique source-backed member-year owner rows.');

event.topic_group = topic;
event.related_event_ids = [...new Set([...(event.related_event_ids || []), effectiveEventId])];
event.announced_roster_counts_by_team = { A: 22, K: 23, B: 23, total: 68 };
event.announced_roster_by_team = teams;
event.announced_effective_date = '2012-11-01';
event.effective_date_source_ids = ['AKB15-S669'];
event.roster_owner_crosswalk_count = 68;
event.playability = 'research_only; a player can encounter the August 24 organization announcement through local news, scheduled media or discussion, then later see the November 1 effective-date beat. Location, language, work schedule, travel, ticket, live attendance and personal response are not inferred; no runtime trigger exists.';
event.scope_note = 'One shared public roster-announcement event for the 22/23/23 Team A/K/B lists (68 names). The announcement date is 2012-08-24; a separate official notice reports the system effective from 2012-11-01. This event is a named future roster, not an as-run concert cast or proof that all 68 were physically present in Tokyo Dome. The five transfers away from AKB are recorded in the adjacent transfer-assignment event and are not added to these three team lists.';

const beforeMin = budget.known_member_year_rows.minimum_topic_assignment_slots_remaining;
const beforePref = budget.known_member_year_rows.preferred_topic_assignment_slots_remaining;
const minReduction = creditRows.filter((x) => x.before_minimum_slots > 0).length;
const prefReduction = creditRows.filter((x) => x.before_preferred_slots > 0).length;
const crossed = creditRows.filter((x) => x.before_minimum_slots === 1).length;
const byTier = {};
for (const x of creditRows) {
  const d = byTier[x.target_tier] || (byTier[x.target_tier] = { owner_links: 0, minimum_reduction: 0, preferred_reduction: 0, rows_crossing_minimum: 0 });
  d.owner_links += 1;
  if (x.before_minimum_slots > 0) d.minimum_reduction += 1;
  if (x.before_preferred_slots > 0) d.preferred_reduction += 1;
  if (x.before_minimum_slots === 1) d.rows_crossing_minimum += 1;
}
for (const [name, d] of Object.entries(byTier)) {
  const t = budget.target_tiers[name];
  t.minimum_topic_assignment_slots_remaining -= d.minimum_reduction;
  t.preferred_topic_assignment_slots_remaining -= d.preferred_reduction;
  t.rows_meeting_minimum += d.rows_crossing_minimum;
  t.rows_below_minimum -= d.rows_crossing_minimum;
  t.known_row_meeting_rate_percent = Number((t.rows_meeting_minimum / t.known_member_year_rows * 100).toFixed(1));
  for (const v of [t.yearly_deficits['2012'], budget.yearly_rollup['2012'][name]]) {
    v.topic_assignment_slots_remaining -= d.minimum_reduction;
    v.rows_meeting_minimum += d.rows_crossing_minimum;
    v.rows_below_minimum -= d.rows_crossing_minimum;
  }
}
budget.known_member_year_rows.minimum_topic_assignment_slots_remaining -= minReduction;
budget.known_member_year_rows.preferred_topic_assignment_slots_remaining -= prefReduction;
budget.known_member_year_rows.rows_meeting_minimum += crossed;
budget.known_member_year_rows.rows_below_minimum -= crossed;
budget.known_member_year_rows.unique_member_topic_group_assignments += creditRows.length;
budget.bounded_candidate_context.indexed_unique_member_topic_group_assignments += creditRows.length;
budget.id = batch; budget.as_of = date; budget.status = 'verified_official_68_name_team_roster_announcement_crosswalk_research_only';
budget.newly_added_member_event_rows = creditRows.length; budget.newly_added_member_year_rows = 0;
budget.newly_added_sources = 0; budget.newly_added_claims = 0; budget.newly_added_events = 0;
budget.playable_events_added = 0; budget.sources.official_team_roster_owner_credit = ownerPath;
budget.next_entry = 'Continue through the remaining 2012 shared public events and single-work rosters, prioritizing an existing event with a complete source roster and an unresolved owner map; keep announcement, effective date, performance, release and player exposure separate.';
budget.validation = { status: 'pending_single_permitted_R15_research_validator', runtime_verified: false };

const owner = {
  schema: 1, id: 'H794-2012-tokyo-dome-team-roster-owner-credit', created_at: date,
  status: 'verified_official_22_23_23_team_rosters_mapped_to_68_known_2012_member_years_research_only',
  event_id: eventId, related_effective_event_id: effectiveEventId, topic_group: topic,
  announcement_date: '2012-08-24', announced_effective_date: '2012-11-01', known_since: '2012-08-24',
  source_ids: sourcesForRoster, claim_id: claimId, effective_date_source_ids: ['AKB15-S669'],
  source_statement: 'AKB48 official 2012-08-24 page lists Team A 22, Team K 23 and Team B 23; MANTANWEB reports the same Tokyo Dome first-day reorganization. A separate official 2012-11-19 notice says the new team system took effect November 1. These are announcement and effective dates, not interchangeable.',
  source_team_roster_counts: { A: 22, K: 23, B: 23, total: 68 }, known_2012_member_year_rows: 68,
  new_member_event_rows: 68, new_member_year_rows: 0, unique_event_families_added: 0, event_families_reused: 1,
  member_year_owner_links_added: 68, minimum_assignment_slot_reduction: minReduction, preferred_assignment_slot_reduction: prefReduction,
  rows_crossing_minimum_target: crossed, by_tier: byTier,
  before_all_tier_minimum_assignment_slots: beforeMin, after_all_tier_minimum_assignment_slots: beforeMin - minReduction,
  before_all_tier_preferred_assignment_slots: beforePref, after_all_tier_preferred_assignment_slots: beforePref - prefReduction,
  owner_crosswalk: creditRows, source_roster_crosswalk: crosswalk,
  temporal_scope: 'The August 24 public roster is an announced assignment. AKB48’s November 19 official notice states that the new system was effective from November 1. Do not turn the August announcement into an already-effective team status or infer stage attendance from the roster.',
  overlapping_scope: 'Five members’ transfers away from AKB48 have a separate same-date central event and topic. This roster event covers only names on the announced Team A/K/B lists. Public member explanations the next day are also separate source-specific facts.',
  unchanged_scope: { complete_member_year_denominator: null, exact_v79_event_family_gap: null, unique_event_family_need: null, overall_completion_percent: null },
  runtime_changed: false, save_schema_changed: false, runtime_verified: false,
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
const checkpoint = {
  id: batch,
  scope: 'Directly inspect the existing official 68-name Tokyo Dome Team A/K/B roster announcement; crosswalk all 22/23/23 listed names to known 2012 member-years and keep its Nov 1 effective date as a separate later beat.',
  report: reportPath, qa_report: qaPath, machine_inventory: ownerPath, priority_budget: budgetPath,
  generator: 'scripts/research-h794-tokyo-dome-team-roster-owner-crosswalk.mjs', prewrite_manifest: preManifest,
  source_url: 'https://www.akb48.co.jp/news/detail.php?id=7929', event_id: eventId,
  source_roster_counts: { A: 22, K: 23, B: 23, total: 68 }, known_2012_member_year_rows: 68,
  new_member_event_rows: 68, new_member_year_rows: 0, new_event_families: 0, event_families_reused: 1,
  minimum_assignment_slot_reduction: minReduction, preferred_assignment_slot_reduction: prefReduction,
  rows_crossing_minimum_target: crossed, by_tier: byTier,
  all_tier_minimum_assignment_slots_before_after: [beforeMin, beforeMin - minReduction],
  all_tier_preferred_assignment_slots_before_after: [beforePref, beforePref - prefReduction],
  full_member_year_denominator: null, unique_event_family_need: null, overall_completion_percentage: null,
  sources_added: 0, claims_added: 0, central_events_added: 0, runtime_moments_added: 0, new_playable_events: 0,
  playability_status: 'Research-only source-backed roster crosswalk with linked later effective-date record; no trigger, player exposure, or stage attendance is implemented.',
  runtime_verified: false, research_command: 'node scripts/research-h794-tokyo-dome-team-roster-owner-crosswalk.mjs',
  validation_result: 'Pending the single permitted R15 research validator; no build/game/browser tests.',
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
matrix.research_budget_checkpoints.push(checkpoint);
write(eventPath, events); write(memberEventPath, rows); write(coveragePath, coverage); write(ownerPath, owner); write(budgetPath, budget); write(matrixPath, matrix);
console.log(JSON.stringify({ id: batch, roster: { A: 22, K: 23, B: 23, total: 68 }, mapped_2012_year_rows: 68,
  source_additions: 0, claim_additions: 0, central_event_additions: 0, owner_links_added: 68,
  minimum_gap: [beforeMin, beforeMin - minReduction], preferred_gap: [beforePref, beforePref - prefReduction],
  rows_crossing_minimum: crossed, by_tier: byTier, member_year_denominator: null, runtime_verified: false,
  prewrite_files: read(preManifest).file_count }, null, 2));
