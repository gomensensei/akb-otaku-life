import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const hash = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const assert = (condition, message) => { if (!condition) throw new Error(message); };

const batch = 'H793';
const date = '2026-11-26';
const base = 'data/research/2026-10-25-akb-milestones/';
const sourcePath = base + 'sources.json';
const claimPath = base + 'claims.json';
const eventPath = base + 'events.json';
const memberEventPath = base + 'member-events.json';
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const h792BudgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h792.json';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h793.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h793.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const validatorPath = 'scripts/validate-r15-research.mjs';
const eventId = 'akb-2012-uza-first-live-performance-and-double-center';
const topic = 'akb_2012_uza_first_live_double_center_shared_topic';
const sourceIds = ['AKB15-S2356', 'AKB15-S2357'];
const claimId = 'AKB15-C2351';
const reportPath = 'docs/research/akb-2012-uza-first-performance-owner-credit-h793.md';
const qaPath = 'docs/qa/h793-report.md';
const preRoot = 'output/h793/prewrite-2026-11-26';

const touched = [sourcePath, claimPath, eventPath, memberEventPath, coveragePath, matrixPath, validatorPath,
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
  reportPath, qaPath, h792BudgetPath];
const preManifest = preRoot + '/manifest.json';
fs.mkdirSync(path.join(root, preRoot), { recursive: true });
if (!fs.existsSync(path.join(root, preManifest))) {
  const files = [];
  for (const rel of touched) {
    const file = path.join(root, rel);
    if (!fs.existsSync(file)) continue;
    fs.copyFileSync(file, path.join(root, preRoot, rel.replaceAll('/', '__')));
    files.push({ path: rel, bytes: fs.statSync(file).size, sha256: hash(file) });
  }
  write(preManifest, { id: 'H793-prewrite', created_at: date, file_count: files.length, files });
} else {
  const old = read(preManifest);
  assert(old.id === 'H793-prewrite', 'Unexpected H793 prewrite archive already exists.');
  for (const item of old.files) assert(hash(path.join(root, item.path)) === item.sha256, 'H793 input changed after its prewrite archive: ' + item.path);
}

const sources = read(sourcePath);
const claims = read(claimPath);
const events = read(eventPath);
const memberEvents = read(memberEventPath);
const coverage = read(coveragePath);
const budget = read(h792BudgetPath);
const matrix = read(matrixPath);
assert(!sources.some((x) => sourceIds.includes(x.id)) && !claims.some((x) => x.id === claimId), 'H793 source or claim ID already exists.');
assert(!matrix.research_budget_checkpoints.some((x) => x.id === batch), 'H793 checkpoint already exists.');
assert(budget.id === 'H792' && budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1611 && budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 3093, 'H792 owner budget baseline changed; stop and review.');

const event = events.find((x) => x.id === eventId);
assert(event && event.event_date === '2012-09-18' && event.kind === 'UZA_first_live_preview_and_double_center_announcement', 'The existing UZA first-performance event is missing or changed.');
const knownExisting = ['大島優子', '松井珠理奈'];
const listed14 = ['島崎遥香','渡辺美優紀','横山由依','峯岸みなみ','指原莉乃','山本彩','小嶋陽菜','篠田麻里子','松井玲奈','柏木由紀','板野友美','高橋みなみ','渡辺麻友','宮脇咲良'];
const fullRoster = [...knownExisting, ...listed14];
const ownerNames = ['大島優子','松井珠理奈','島崎遥香','渡辺美優紀','横山由依','峯岸みなみ','指原莉乃','小嶋陽菜','篠田麻里子','柏木由紀','板野友美','高橋みなみ','渡辺麻友'];
assert(fullRoster.length === 16 && new Set(fullRoster).size === 16, 'The cross-source 16-name UZA roster is not unique.');
assert(ownerNames.length === 13 && new Set(ownerNames).size === 13 && knownExisting.every((x) => ownerNames.includes(x)), 'The intended 13-name AKB member-year crosswalk is inconsistent.');
assert(memberEvents.filter((x) => x.related_event_id === eventId && x.topic_group === topic && x.member_year_counted === true).length === 2, 'Expected exactly the two existing center owner links before H793.');

const beforeBaseline = {
  sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length,
  memberYears: coverage.member_years.length, memberYearRows2012: coverage.member_years.filter((x) => x.year === 2012).length,
};
const h792Checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === 'H792');
assert(h792Checkpoint && h792Checkpoint.event_id === 'akb-2012-manatsu-sounds-good-selection-announcement-and-first-performance', 'H792 checkpoint baseline changed.');

const addedSources = [
  {
    id: sourceIds[0], title: 'MANTANWEB同期報道：「UZA」選拔名單與宮脇咲良初選拔',
    url: 'https://mantan-web.jp/article/20120918dog00m200042000c.html', published_at: '2012-09-18T18:04:00+09:00',
    publication_date_status: 'MANTANWEB page displays 2012-09-18 18:04.', retrieved_at: date,
    source_level: 'B_contemporaneous_national_entertainment_press',
    observed_via: 'Directly opened contemporaneous report. It names 14 selection members, separately identifies 大島優子 and 松井珠理奈 as the double centers, and states 宮脇咲良 entered the selection for the first time from HKT48. Used with the report of the performed 16-member lineup; names are not expanded into individual private behavior.',
    claims: [claimId], retrieval_status: 'directly_opened_contemporaneous_report', last_rechecked_at: date,
    content_sensitivity: 'public_group_selection_and_performance_metadata',
    rights_status: 'Factual metadata and concise paraphrase only; no article text, photo, audio, video or lyrics copied.',
  },
  {
    id: sourceIds[1], title: 'デイリースポーツ同期報道：「UZA」新選拔16人於猜拳大會舞台初披露',
    url: 'https://www.daily.co.jp/gossip/2012/09/19/0005389527.shtml', published_at: '2012-09-19',
    publication_date_status: 'Page displays 2012-09-19; report describes the September 18 event.', retrieved_at: date,
    source_level: 'B_contemporaneous_national_sports_entertainment_press',
    observed_via: 'Directly opened the full report. It says the 16 newly selected members performed 「UZA」 with professional dance group Beat Buddy Boi on the stage of the September 18 janken tournament, and describes the double-center announcement. It is evidence for the reported group performance, not player attendance.',
    claims: [claimId], retrieval_status: 'directly_opened_contemporaneous_report', last_rechecked_at: date,
    content_sensitivity: 'public_group_selection_and_performance_metadata',
    rights_status: 'Factual metadata and concise paraphrase only; no article text, photo, audio, video or lyrics copied.',
  },
];
const claim = {
  id: claimId,
  claim: '2012-09-18日本武道館「第3回じゃんけん大会」開幕時，28th單曲「UZA」由選拔16人與Beat Buddy Boi共同初披露；同期報道確認大島優子、松井珠理奈為雙中心。MANTANWEB列出14名其他選拔成員並稱宮脇咲良首次入選。兩篇同期報道合併的完整16人名單為：大島優子、松井珠理奈、島崎遥香、渡辺美優紀、横山由依、峯岸みなみ、指原莉乃、山本彩、小嶋陽菜、篠田麻里子、松井玲奈、柏木由紀、板野友美、高橋みなみ、渡辺麻友、宮脇咲良。這是同一場初披露事件的名單補證，不等於玩家到場／觀看或任何成員對玩家的私人反應。',
  source_ids: sourceIds,
  event_date: '2012-09-18', known_since: '2012-09-18', valid_from: null, valid_to: null,
  date_precision: 'Daily Sports page published September 19 and reports the September 18 stage event; MANTANWEB is timestamped September 18 at 18:04.',
  verification_status: 'Directly inspected two contemporaneous reports. Daily Sports names the performed 16-member selection; MANTANWEB lists 14 names and names both centers in the same event context. Three roster names do not have an identified AKB 2012 member-year row in the current chronology and are not assigned one.',
  claim_type: 'AKB48_GROUP_SINGLE_SELECTION_AND_FIRST_PERFORMANCE', module: 'GROUP_DISCOGRAPHY_AND_FAN_DISCOVERY',
  content_sensitivity: 'Public group performance and member work metadata.',
  rights_status: 'Factual metadata and concise paraphrase only; no protected artwork, lyrics, audio, video or article text copied.',
  scope: 'One shared 2012 UZA first-performance and double-center announcement topic. Thirteen names have a unique known 2012 member-year row and receive owner credits; the other three names remain in the reported 16-person roster without a fabricated AKB owner row. Selection listing and performance are group facts only; no individual fan exposure, attendance, ticket, purchase, fan consensus or private response is inferred.',
};

const earlyLabels = new Set(['1期','1.5期','2期','3期','4期','5期','6期','7期']);
const h8Names = new Set(budget.target_tiers.historical_kami8.members.map((x) => x.member_name_ja));
const tierFor = (row) => h8Names.has(row.name_ja) ? 'historical_kami8' : (row.cohort_labels || []).some((x) => earlyLabels.has(x)) ? 'early_1_to_7_and_1_5' : 'general_member_year';
const newOwnerNames = ownerNames.filter((name) => !knownExisting.includes(name));
const creditRows = [];
const ownerRows = [];
for (const name of ownerNames) {
  const ys = coverage.member_years.filter((x) => x.year === 2012 && x.name_ja === name);
  assert(ys.length === 1, 'Expected one known 2012 member-year row for ' + name + ', found ' + ys.length + '.');
  const y = ys[0];
  if (knownExisting.includes(name)) {
    assert(y.counted_topic_ids.includes(topic), 'Existing UZA center owner is absent from chronology: ' + name);
    continue;
  }
  assert(!y.counted_topic_ids.includes(topic), 'UZA topic already counted for ' + name + '.');
  assert(!memberEvents.some((x) => x.member_id === y.member_id && x.topic_group === topic), 'UZA owner row already exists for ' + name + '.');
  const tierName = tierFor(y);
  const tier = budget.target_tiers[tierName];
  const beforeCount = y.counted_topic_count;
  const beforeMin = Math.max(0, tier.target_topics.minimum - beforeCount);
  const beforePref = Math.max(0, tier.target_topics.preferred - beforeCount);
  const rowId = 'akb15-member-h793-uza-2012-' + y.member_id.split(':').at(-1);
  const row = {
    id: rowId, generation: y.generation, cohort: y.cohort_label, member_id: y.member_id, member_name_ja: name,
    event_date: '2012-09-18', known_since: '2012-09-18', kind: 'named_member_in_16_person_uza_first_performance',
    topic_group: topic, related_event_id: eventId, related_event_ids: [eventId], source_ids: sourceIds, claim_ids: [claimId],
    verification_status: 'MANTANWEB names this person among the 14 members other than the two named centers; Daily Sports reports that the 16-person UZA selection performed at the event on 2012-09-18. This is public work evidence only.',
    content_sensitivity: 'public_member_work_and_selection_metadata; no private response or fan relationship inferred',
    member_year_counted: true, research_target_tier: tierName,
    participation_role: 'Named in the 16-person selection reported as performing the first stage presentation of 「UZA」.',
    date_precision: 'The performance date is 2012-09-18; Daily Sports publication date is 2012-09-19.',
    playability: 'research_only; the fictional player may encounter a news report, broadcast, friend discussion or later archive, or may miss/skip it. No individual player ticket, attendance, viewing, purchase or member contact is inferred; no runtime trigger is implemented.',
    scope_note: 'One member owner link to an existing shared UZA first-performance event family. Do not count each selection member as a separate event or attribute the group dance choreography to this person alone.',
  };
  memberEvents.push(row);
  y.supporting_date_facts.push({
    fact_type: 'date_specific_contemporaneous_reported_group_performance', date_value: '2012-09-18', source_ids: sourceIds,
    status: 'verified_named_selection_member_in_reported_16_person_first_performance; player_exposure_not_established',
    interpretation: '同期報道將' + name + '列入「UZA」16人選拔名單；另一篇報道確認16人於2012-09-18舞台初披露。此為團體工作記錄，不推定玩家接觸或成員個人反應。',
  });
  y.counted_topic_ids.push(topic);
  y.counted_topic_ids.sort((a, b) => a.localeCompare(b));
  y.counted_topic_count += 1;
  const member = coverage.members.find((x) => x.id === y.member_id);
  assert(member, 'Missing canonical coverage identity for ' + name + '.');
  member.event_count_by_verified_year = member.event_count_by_verified_year || {};
  member.event_count_by_verified_year['2012'] = (member.event_count_by_verified_year['2012'] || 0) + 1;
  member.member_event_candidates = member.member_event_candidates || [];
  member.member_event_candidates.push({ id: rowId, event_date: '2012-09-18', event_year: 2012, kind: row.kind, topic_group: topic, source_ids: sourceIds, verification_status: row.verification_status, counted_toward_member_year_target: true });
  creditRows.push({
    member_id: y.member_id, member_name_ja: name, cohort: y.cohort_label, row_id: rowId, target_tier: tierName,
    before_topic_count: beforeCount, after_topic_count: beforeCount + 1,
    before_minimum_slots: beforeMin, after_minimum_slots: Math.max(0, beforeMin - 1),
    before_preferred_slots: beforePref, after_preferred_slots: Math.max(0, beforePref - 1),
  });
  ownerRows.push({ member_id: y.member_id, member_name_ja: name, row_id: rowId, target_tier: tierName, year: 2012 });
}
assert(creditRows.length === 11 && new Set(creditRows.map((x) => x.member_id)).size === 11, 'Expected 11 newly linked, distinct member-years.');

for (const s of addedSources) sources.push(s);
claims.push(claim);
event.source_ids = [...new Set([...(event.source_ids || []), ...sourceIds])];
event.claim_ids = [...new Set([...(event.claim_ids || []), claimId])];
event.member_ids = ownerNames.map((name) => coverage.member_years.find((x) => x.year === 2012 && x.name_ja === name).member_id);
event.member_names_ja = [...ownerNames];
event.selection_size_reported = 16;
event.full_reported_selection_roster = fullRoster;
event.reported_selection_roster_scope = 'MANTANWEB names 14 selection members and separately names the two double centers; Daily Sports confirms the 16-member selection performed. Three names are retained in the full event roster but have no identified 2012 AKB member-year row in this crosswalk.';
event.owner_year_crosswalk_count = 13;
event.first_performance = true;
event.actual_attendance = 'Daily Sports reports that the 16 selected members performed. This establishes a named group performance only, not any individual player attendance, access, eligibility, broadcast or viewing.';
event.playability = 'research_only; the player could encounter an announcement or report through locally available media, conversation or later archive, or miss/skip it; no date-specific trigger or player attendance is implemented.';
event.scope_note = 'One shared 2012 UZA selection/first-performance family. The cross-source full roster contains 16 names; 13 map to known 2012 member-year rows. Three roster names remain in the event record without an AKB owner-year assignment because no corresponding 2012 row was identified. The double-center announcement and janken tournament result remain distinct facts.';
for (const row of memberEvents.filter((x) => x.related_event_id === eventId && x.topic_group === topic && ['大島優子','松井珠理奈'].includes(x.member_name_ja))) {
  row.source_ids = [...new Set([...(row.source_ids || []), ...sourceIds])];
  row.claim_ids = [...new Set([...(row.claim_ids || []), claimId])];
  row.verification_status += ' H793 adds two contemporaneous roster/performance reports; the credited fact remains the public group performance.';
}

const beforeMinimum = budget.known_member_year_rows.minimum_topic_assignment_slots_remaining;
const beforePreferred = budget.known_member_year_rows.preferred_topic_assignment_slots_remaining;
const minReduction = creditRows.filter((x) => x.before_minimum_slots > 0).length;
const prefReduction = creditRows.filter((x) => x.before_preferred_slots > 0).length;
const crossed = creditRows.filter((x) => x.before_minimum_slots === 1).length;
const deltas = {};
for (const row of creditRows) {
  const d = deltas[row.target_tier] || (deltas[row.target_tier] = { new_owner_links: 0, minimum_reduction: 0, preferred_reduction: 0, rows_crossing_minimum: 0 });
  d.new_owner_links += 1;
  if (row.before_minimum_slots > 0) d.minimum_reduction += 1;
  if (row.before_preferred_slots > 0) d.preferred_reduction += 1;
  if (row.before_minimum_slots === 1) d.rows_crossing_minimum += 1;
}
for (const [name, d] of Object.entries(deltas)) {
  const t = budget.target_tiers[name];
  t.minimum_topic_assignment_slots_remaining -= d.minimum_reduction;
  t.preferred_topic_assignment_slots_remaining -= d.preferred_reduction;
  t.rows_meeting_minimum += d.rows_crossing_minimum;
  t.rows_below_minimum -= d.rows_crossing_minimum;
  t.known_row_meeting_rate_percent = Number((t.rows_meeting_minimum / t.known_member_year_rows * 100).toFixed(1));
  for (const aggregate of [t.yearly_deficits['2012'], budget.yearly_rollup['2012'][name]]) {
    aggregate.topic_assignment_slots_remaining -= d.minimum_reduction;
    aggregate.rows_meeting_minimum += d.rows_crossing_minimum;
    aggregate.rows_below_minimum -= d.rows_crossing_minimum;
  }
}
budget.known_member_year_rows.minimum_topic_assignment_slots_remaining -= minReduction;
budget.known_member_year_rows.preferred_topic_assignment_slots_remaining -= prefReduction;
budget.known_member_year_rows.rows_meeting_minimum += crossed;
budget.known_member_year_rows.rows_below_minimum -= crossed;
budget.known_member_year_rows.unique_member_topic_group_assignments += creditRows.length;
budget.bounded_candidate_context.indexed_unique_member_topic_group_assignments += creditRows.length;
budget.id = batch;
budget.as_of = date;
budget.status = 'verified_existing_uza_event_full_roster_and_incremental_owner_credit_research_only';
budget.sources.uza_first_performance_owner_credit = ownerPath;
budget.newly_added_member_event_rows = creditRows.length;
budget.newly_added_member_year_rows = 0;
budget.newly_added_sources = 2;
budget.newly_added_claims = 1;
budget.newly_added_events = 0;
budget.playable_events_added = 0;
budget.next_entry = 'Continue bounded, source-led 2012 owner crosswalks, beginning with an existing high-value single or public stage family only after its full topic and roster are checked. Count one shared event family once and leave names without a known member-year owner explicit.';
budget.validation = { status: 'pending_single_permitted_R15_research_validator', runtime_verified: false };

const owner = {
  schema: 1, id: 'H793-2012-uza-existing-event-owner-credit', created_at: date,
  status: 'verified_contemporaneous_16_person_roster_13_known_akb_member_year_owners_existing_event_family_research_only',
  event_id: eventId, topic_group: topic, event_date: '2012-09-18', known_since: '2012-09-18', source_ids: sourceIds, claim_id: claimId,
  sources_statement: 'MANTANWEB directly inspected: 14 named selection members plus the two separately named double centers; Daily Sports directly inspected: all 16 selection members performed with Beat Buddy Boi at the janken-tournament stage. The existing Cinema Today source already established the first preview and centers. The topic and event are reused.',
  full_reported_roster_count: 16, known_2012_member_year_rows: 13, existing_center_owner_rows: 2,
  new_member_event_rows: creditRows.length, new_member_year_rows: 0, unique_event_families_added: 0, event_families_reused: 1,
  member_year_owner_links_added: creditRows.length, minimum_assignment_slot_reduction: minReduction, preferred_assignment_slot_reduction: prefReduction,
  rows_crossing_minimum_target: crossed, by_tier: deltas,
  before_all_tier_minimum_assignment_slots: beforeMinimum, after_all_tier_minimum_assignment_slots: beforeMinimum - minReduction,
  before_all_tier_preferred_assignment_slots: beforePreferred, after_all_tier_preferred_assignment_slots: beforePreferred - prefReduction,
  owner_crosswalk: creditRows, all_16_reported_names: fullRoster,
  known_member_year_owner_names: ownerNames,
  roster_names_without_identified_2012_member_year: ['山本彩','松井玲奈','宮脇咲良'],
  event_family_note: 'The 16-person UZA group selection and first stage performance are one shared event family. Thirteen names have owner rows in the existing 2012 chronology; the three remaining roster names are preserved without fabricated or unavailable member-year credits. This adds no event family.',
  unchanged_scope: { complete_member_year_denominator: null, exact_v79_event_family_gap: null, unique_event_family_need: null, overall_completion_percent: null },
  runtime_changed: false, save_schema_changed: false, runtime_verified: false,
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};

const checkpoint = {
  id: batch, scope: 'Directly inspect two contemporaneous reports for the existing 2012 UZA first-performance event; crosswalk the reported 16-person selection to the known 2012 member-year rows without opening a duplicate event.',
  report: reportPath, qa_report: qaPath, machine_inventory: ownerPath, priority_budget: budgetPath,
  generator: 'scripts/research-h793-uza-existing-event-owner-crosswalk.mjs', prewrite_manifest: preManifest,
  source_url: addedSources[1].url, event_id: eventId, full_reported_roster_count: 16,
  known_2012_member_year_rows: 13, new_member_event_rows: 11, new_member_year_rows: 0,
  new_event_families: 0, event_families_reused: 1, minimum_assignment_slot_reduction: minReduction,
  preferred_assignment_slot_reduction: prefReduction, rows_crossing_minimum_target: crossed, by_tier: deltas,
  all_tier_minimum_assignment_slots_before_after: [beforeMinimum, beforeMinimum - minReduction],
  all_tier_preferred_assignment_slots_before_after: [beforePreferred, beforePreferred - prefReduction],
  full_member_year_denominator: null, unique_event_family_need: null, overall_completion_percentage: null,
  sources_added: 2, claims_added: 1, central_events_added: 0, runtime_moments_added: 0, new_playable_events: 0,
  playability_status: 'Research-only roster enrichment and member-year owner crosswalk; no player exposure or runtime trigger is implemented.',
  runtime_verified: false, research_command: 'node scripts/research-h793-uza-existing-event-owner-crosswalk.mjs',
  validation_result: 'Pending the single permitted R15 research validator; no build/game/browser tests.',
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
matrix.research_budget_checkpoints.push(checkpoint);

write(sourcePath, sources); write(claimPath, claims); write(eventPath, events); write(memberEventPath, memberEvents);
write(coveragePath, coverage); write(budgetPath, budget); write(ownerPath, owner); write(matrixPath, matrix);

console.log(JSON.stringify({ id: batch, baseline: beforeBaseline, sources_added: 2, claims_added: 1, central_events_added: 0,
  event_family_reused: eventId, full_roster: fullRoster.length, known_member_year_rows: ownerNames.length,
  new_owner_links: creditRows.length, new_year_rows: 0, min_gap: [beforeMinimum, beforeMinimum - minReduction],
  preferred_gap: [beforePreferred, beforePreferred - prefReduction], rows_crossing_minimum: crossed,
  by_tier: deltas, member_year_denominator: null, runtime_verified: false, prewrite_files: read(preManifest).file_count }, null, 2));
