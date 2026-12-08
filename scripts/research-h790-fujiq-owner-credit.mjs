import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const writeJson = (rel, value) => fs.writeFileSync(path.join(root, rel), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const relFiles = [
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  'config/qa/history-interaction-matrix.json',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
];
const backupRoot = path.join(root, 'output/h790/prewrite-2026-11-26');
const backupManifest = path.join(backupRoot, 'manifest.json');
const ownerCreditsPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h790.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h790.json';
const acceptedGroup = 'film_tie_in_attraction_opening';
const eventId = 'akb-densenuta-fujiq-opening-2007-07-21';
const sourceId = 'AKB15-S28';
const sourcePublished = '2007-07-22';
const expectedMembers = [
  ['akb-person:b264a34e48ed', '秋元才加'],
  ['akb-person:f14b013cfcf1', '成田梨紗'],
  ['akb-person:b733bfa0fe2a', '川崎希'],
  ['akb-person:16959b5a09f3', '佐藤由加理'],
  ['akb-person:95d928ce4da2', '増山加弥乃'],
  ['akb-person:7a61c70a02ec', '駒谷仁美'],
];

if (!fs.existsSync(backupManifest)) {
  fs.mkdirSync(backupRoot, { recursive: true });
  const files = [];
  for (const rel of relFiles) {
    const source = path.join(root, rel);
    const destination = path.join(backupRoot, rel);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(source, destination);
    files.push({ path: rel, bytes: fs.statSync(source).size, sha256: sha256(source) });
  }
  fs.writeFileSync(backupManifest, `${JSON.stringify({ id: 'H790-prewrite', created_local_date: '2026-11-26', file_count: files.length, files }, null, 2)}\n`, 'utf8');
}

const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const source = readJson('data/research/2026-10-25-akb-milestones/sources.json').find((row) => row.id === sourceId);
const event = readJson('data/research/2026-10-25-akb-milestones/events.json').find((row) => row.id === eventId);
const census = readJson('data/research/2026-10-25-member-chronology/member-year-priority-census-h784.json');
const budget = readJson('data/research/2026-10-25-member-chronology/member-year-priority-budget-h789.json');
const beforeLegacyTwoPlus = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
if (!source || !event || source.source_level !== 'B_contemporary_trade_press' || source.published_at !== sourcePublished) {
  throw new Error('H790 source/event crosswalk changed; stop and review instead of applying credits.');
}
if (event.event_date !== '2007-07-21' || !event.source_ids.includes(sourceId) || event.member_names_ja.length !== 8) {
  throw new Error('H790 central event no longer matches the eight-name ORICON roster.');
}

const sourceRoster = new Set(event.member_ids);
const rosterRows = memberEvents.filter((row) => row.related_event_id === eventId && row.topic_group === acceptedGroup);
if (rosterRows.length !== 8 || rosterRows.some((row) => !row.source_ids.includes(sourceId))) {
  throw new Error(`Expected eight source-linked member rows; found ${rosterRows.length}.`);
}
const beforeRows = [];
const changedRows = [];
for (const [memberId, name] of expectedMembers) {
  if (!sourceRoster.has(memberId)) throw new Error(`Expected member ${name} is not on the central source-backed roster.`);
  const row = rosterRows.find((item) => item.member_id === memberId && item.member_name_ja === name);
  const memberYear = coverage.member_years.find((item) => item.member_id === memberId && item.year === 2007);
  const member = coverage.members.find((item) => item.id === memberId);
  const budgetRow = census.complete_rows.find((item) => item.member_id === memberId && item.year === 2007);
  if (!row || !memberYear || !member || !budgetRow) throw new Error(`Missing exact 2007 owner crosswalk for ${name}.`);
  if (memberYear.counted_topic_ids.includes(acceptedGroup) !== row.member_year_counted) {
    throw new Error(`${name} raw-event and coverage topic state disagree before H790.`);
  }
  if (row.member_year_counted && memberYear.counted_topic_ids.includes(acceptedGroup)) continue;
  if (row.member_year_counted || memberYear.counted_topic_ids.includes(acceptedGroup)) {
    throw new Error(`Partial/ambiguous prior credit for ${name}; stop and review.`);
  }
  beforeRows.push({
    member_id: memberId,
    member_name_ja: name,
    event_record_id: row.id,
    target_tier: budgetRow.target_tier,
    before_topic_count: budgetRow.distinct_counted_topic_groups,
    before_minimum_slots: budgetRow.remaining_topic_assignments_to_floor,
    before_preferred_slots: budgetRow.remaining_topic_assignments_to_preferred,
  });
  const evidenceFact = {
    fact_type: 'date_specific_public_activity_presence',
    date_value: '2007-07-21',
    source_ids: [sourceId],
    status: 'verified_contemporary_named_completed_member_event_presence',
    interpretation: 'ORICON published on 2007-07-22 and names this person among the AKB48 members present at the July 21 opening event. One event-day presence only; no formal accession date or continuous membership interval is inferred.',
  };
  const factIndex = memberYear.supporting_date_facts.findIndex((fact) => fact.date_value === evidenceFact.date_value && fact.source_ids?.includes(sourceId));
  if (factIndex >= 0) memberYear.supporting_date_facts[factIndex] = evidenceFact;
  else memberYear.supporting_date_facts.push(evidenceFact);
  if (!memberYear.counted_topic_ids.includes(acceptedGroup)) {
    memberYear.counted_topic_ids.push(acceptedGroup);
    memberYear.counted_topic_ids.sort((a, b) => a.localeCompare(b));
    memberYear.counted_topic_count += 1;
  }
  member.event_count_by_verified_year['2007'] = (member.event_count_by_verified_year['2007'] ?? 0) + 1;
  const candidateMirror = member.member_event_candidates.find((item) => item.id === row.id);
  if (candidateMirror) {
    candidateMirror.verification_status = 'verified_contemporary_named_completed_member_event_presence; date-specific 2007-07-21 participation only; no formal accession or continuous interval inferred';
    candidateMirror.counted_toward_member_year_target = true;
  }
  row.member_year_counted = true;
  row.verification_status = 'Verified by contemporaneous ORICON report published 2007-07-22: named among the AKB48 members present at the 2007-07-21 Fuji-Q opening event. Date-specific event participation only; formal accession and continuous membership interval remain unknown.';
  row.playability = 'research_only; the report is knowable no earlier than 2007-07-22 and may lead a fictional player to consider a later visit during the attraction period subject to location, time, money, transport and access. No player attendance, member response, private interaction or runtime trigger is implemented.';
  row.scope_note = 'One shared opening-event topic for a source-named participant. ORICON reports the member at the completed opening; this does not establish fictional player attendance, private contact, the member’s formal accession date or a continuous membership interval.';
  const newCount = budgetRow.distinct_counted_topic_groups + 1;
  changedRows.push({
    member_id: memberId,
    member_name_ja: name,
    event_record_id: row.id,
    target_tier: budgetRow.target_tier,
    before_topic_count: budgetRow.distinct_counted_topic_groups,
    after_topic_count: newCount,
    before_minimum_slots: budgetRow.remaining_topic_assignments_to_floor,
    after_minimum_slots: Math.max(0, budgetRow.minimum_planning_topics - newCount),
    before_preferred_slots: budgetRow.remaining_topic_assignments_to_preferred,
    after_preferred_slots: Math.max(0, budgetRow.preferred_planning_topics - newCount),
  });
}
if (changedRows.length !== 6) throw new Error(`H790 expects six newly credited early-cohort rows; found ${changedRows.length}.`);

const afterLegacyTwoPlus = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
if (beforeLegacyTwoPlus !== coverage.counts.member_years_with_at_least_two_topics_legacy_baseline) {
  throw new Error('Legacy two-topic baseline no longer reconciles; do not overwrite its counter.');
}
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = afterLegacyTwoPlus;

const updatedBudget = structuredClone(budget);
for (const credit of changedRows) {
  const tier = updatedBudget.target_tiers[credit.target_tier];
  const person = tier.members.find((item) => item.member_id === credit.member_id);
  if (!person) throw new Error(`Budget person missing for ${credit.member_name_ja}.`);
  person.current_topic_assignments += 1;
  person.topic_assignment_slots_remaining = Math.max(0, person.topic_assignment_slots_remaining - (credit.before_minimum_slots > 0 ? 1 : 0));
}
const early = updatedBudget.target_tiers.early_1_to_7_and_1_5;
const actualGapReduction = changedRows.filter((row) => row.before_minimum_slots > 0).length;
const actualPreferredReduction = changedRows.filter((row) => row.before_preferred_slots > 0).length;
if (actualGapReduction !== 5 || actualPreferredReduction !== 5) throw new Error('H790 expected exactly five assignment-slot reductions in each early-tier target.');
early.minimum_topic_assignment_slots_remaining -= actualGapReduction;
early.preferred_topic_assignment_slots_remaining -= actualPreferredReduction;
early.yearly_deficits['2007'].topic_assignment_slots_remaining -= actualGapReduction;
updatedBudget.yearly_rollup['2007'].early_1_to_7_and_1_5.topic_assignment_slots_remaining -= actualGapReduction;
updatedBudget.known_member_year_rows.minimum_topic_assignment_slots_remaining -= actualGapReduction;
updatedBudget.known_member_year_rows.preferred_topic_assignment_slots_remaining -= actualPreferredReduction;
updatedBudget.known_member_year_rows.unique_member_topic_group_assignments += changedRows.length;
updatedBudget.bounded_candidate_context.indexed_unique_member_topic_group_assignments += changedRows.length;
updatedBudget.id = 'H790';
updatedBudget.as_of = '2026-11-26';
updatedBudget.status = 'source_verified_existing_event_owner_credit_rebase';
updatedBudget.sources.current_member_year_rows = 'H789 H784 known-row census plus H790 verified source-backed owner credits';
updatedBudget.sources.fujiq_event_owner_credit = ownerCreditsPath;
updatedBudget.newly_added_member_event_rows = 0;
updatedBudget.updated_existing_member_event_rows = changedRows.length;
updatedBudget.newly_counted_existing_member_event_rows = changedRows.length;
updatedBudget.newly_added_member_year_rows = 0;
updatedBudget.newly_added_sources = 0;
updatedBudget.newly_added_claims = 0;
updatedBudget.newly_added_events = 0;
updatedBudget.playable_events_added = 0;
updatedBudget.next_entry = 'Continue 2012 early-tier and Kami8 source-to-event-to-member-year crosswalks. Keep exact family need and full member-year denominator null until each year has a deduplicated source inventory; do not multiply assignment slots by 2–3.';

const creditRecord = {
  schema: 1,
  id: 'H790-2007-fujiq-densenuta-owner-credit',
  created_at: '2026-11-26',
  status: 'verified_source_backed_member_topic_credits_research_only',
  event_id: eventId,
  topic_group: acceptedGroup,
  event_date: '2007-07-21',
  known_since: sourcePublished,
  source_ids: [sourceId, 'AKB15-S27'],
  source_statement: 'The 2007-07-22 ORICON report names eight AKB48 members at the July 21 富士急ハイランド opening event. The official attraction notice supplies the scheduled campaign dates and price details; it is not used to claim player access or attendance.',
  named_roster_count: 8,
  previously_counted_named_roster_rows: 2,
  existing_rows_promoted_to_counted: changedRows.length,
  early_tier_rows_promoted: changedRows.length,
  early_tier_rows_already_at_minimum: changedRows.filter((row) => row.before_minimum_slots === 0).length,
  early_tier_minimum_slot_reduction: actualGapReduction,
  early_tier_preferred_slot_reduction: actualPreferredReduction,
  early_2007_before: { known_rows: 57, rows_meeting_minimum: 12, rows_below_minimum: 45, assignment_slots: 150 },
  early_2007_after: { known_rows: 57, rows_meeting_minimum: 12, rows_below_minimum: 45, assignment_slots: 145 },
  owner_crosswalk: changedRows,
  unchanged_member_year_scope: { new_member_year_rows: 0, full_denominator: null, overall_completion_percent: null, unique_event_family_need: null },
  playability: 'Research-only. A fictional player’s route may be to hear about the opening after the report, consider a later eligible visit, or skip it. Do not assign the player an opening-day seat, member interaction, or guaranteed access. Keep the horror and suicide-theme content abstract/optional; no runtime trigger is implemented.',
  runtime_changed: false,
  save_schema_changed: false,
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};

const matrix = readJson('config/qa/history-interaction-matrix.json');
if (matrix.research_budget_checkpoints.some((entry) => entry.id === 'H790')) throw new Error('H790 matrix checkpoint already exists; review before rerunning.');
matrix.research_budget_checkpoints.push({
  id: 'H790',
  scope: 'Promote six existing source-named 2007 Fuji-Q opening-event member rows after direct contemporary source verification; rebase only their known 2007 early-tier owner-topic budget.',
  report: 'docs/research/akb-2007-fujiq-owner-credit-h790.md',
  qa_report: 'docs/qa/h790-report.md',
  machine_inventory: ownerCreditsPath,
  priority_budget: budgetPath,
  generator: 'scripts/research-h790-fujiq-owner-credit.mjs',
  prewrite_manifest: 'output/h790/prewrite-2026-11-26/manifest.json',
  source_url: source.url,
  event_id: eventId,
  named_roster_count: 8,
  existing_member_event_rows_promoted: changedRows.length,
  new_member_event_rows: 0,
  new_member_year_rows: 0,
  early_2007_known_rows: 57,
  early_2007_rows_meeting_minimum_before_after: [12, 12],
  early_2007_rows_below_minimum_before_after: [45, 45],
  early_2007_minimum_assignment_slots_before_after: [150, 145],
  early_tier_total_minimum_assignment_slots_before_after: [686, 681],
  all_tier_minimum_assignment_slots_before_after: [1671, 1666],
  all_tier_preferred_assignment_slots_before_after: [3157, 3152],
  full_member_year_denominator: null,
  unique_event_family_need: null,
  overall_completion_percentage: null,
  sources_added: 0,
  claims_added: 0,
  central_events_added: 0,
  runtime_moments_added: 0,
  new_playable_events: 0,
  playability_status: 'Source-verified owner-topic rebase only; event remains research-only and no player attendance or interaction is assumed.',
  runtime_verified: false,
  research_command: 'node scripts/research-h790-fujiq-owner-credit.mjs',
  validation_result: 'Pending the single permitted R15 research validator; no gameplay/build/browser tests.',
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
});

writeJson('data/research/2026-10-25-akb-milestones/member-events.json', memberEvents);
writeJson('data/research/2026-10-25-member-chronology/member-year-coverage.json', coverage);
writeJson(ownerCreditsPath, creditRecord);
writeJson(budgetPath, updatedBudget);
writeJson('config/qa/history-interaction-matrix.json', matrix);

const afterFiles = relFiles.map((rel) => ({ path: rel, bytes: fs.statSync(path.join(root, rel)).size, sha256: sha256(path.join(root, rel)) }));
const result = {
  id: 'H790',
  source_id: sourceId,
  event_id: eventId,
  member_event_rows_promoted: changedRows.length,
  new_member_event_rows: 0,
  new_member_year_rows: 0,
  early_2007_gap_slots_before_after: [150, 145],
  early_tier_total_gap_slots_before_after: [686, 681],
  all_tier_gap_slots_before_after: [1671, 1666],
  preferred_gap_slots_before_after: [3157, 3152],
  legacy_two_topic_rows_before_after: [beforeLegacyTwoPlus, afterLegacyTwoPlus],
  matrix_checkpoints: matrix.research_budget_checkpoints.length,
  prewrite_manifest: 'output/h790/prewrite-2026-11-26/manifest.json',
  after_sha256: afterFiles,
  runtime_changed: false,
  runtime_verified: false,
};
console.log(JSON.stringify(result, null, 2));
