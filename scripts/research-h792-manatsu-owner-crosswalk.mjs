import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const writeJson = (relative, value) => fs.writeFileSync(path.join(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const assert = (condition, message) => { if (!condition) throw new Error(message); };

const batch = 'H792';
const createdAt = '2026-11-25';
const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const claimPath = 'data/research/2026-10-25-akb-milestones/claims.json';
const eventPath = 'data/research/2026-10-25-akb-milestones/events.json';
const memberEventPath = 'data/research/2026-10-25-akb-milestones/member-events.json';
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const validatorPath = 'scripts/validate-r15-research.mjs';
const h791BudgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h791.json';
const h791OwnerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h791.json';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h792.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h792.json';
const eventId = 'akb-2012-manatsu-sounds-good-selection-announcement-and-first-performance';
const topicGroup = 'akb_2012_26th_single_selection_and_first_performance';
const sourceId = 'AKB15-S2355';
const claimId = 'AKB15-C2350';

const relativeFiles = [sourcePath, claimPath, eventPath, memberEventPath, coveragePath, matrixPath, validatorPath,
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md'];
const backupRootRelative = 'output/h792/prewrite-2026-11-25';
const backupRoot = path.join(root, backupRootRelative);
const backupManifestPath = path.join(backupRoot, 'manifest.json');
const priorManifest = fs.existsSync(backupManifestPath) ? readJson(backupRootRelative + '/manifest.json') : null;

const sourceRosterByUnit = [
  { unit: 'AKB48 Team A (affiliation before the same-day transfer announcement)', names: ['倉持明日香','小嶋陽菜','指原莉乃','篠田麻里子','高城亜樹','高橋みなみ','前田敦子'] },
  { unit: 'AKB48 Team K (affiliation before the same-day transfer announcement)', names: ['板野友美','大島優子','峯岸みなみ','宮澤佐江','横山由依'] },
  { unit: 'AKB48 Team B (affiliation before the same-day transfer announcement)', names: ['河西智美','柏木由紀','北原里英','渡辺麻友'] },
  { unit: 'AKB48 Team 4 (affiliation before the same-day transfer announcement)', names: ['阿部マリア','市川美織','入山杏奈','島崎遥香','島田晴香','竹内美宥','山内鈴蘭'] },
  { unit: 'AKB48 research students', names: ['岩田華怜','加藤玲奈','川栄李奈','高橋朱里'] },
  { unit: 'SKE48 Team S', names: ['木崎ゆりあ','松井珠理奈','松井玲奈'] },
  { unit: 'SKE48 Team KII', names: ['高柳明音'] },
  { unit: 'SKE48 Team E', names: ['木本花音'] },
  { unit: 'NMB48 Team N', names: ['山本彩','渡辺美優紀'] },
  { unit: 'NMB48 Team M', names: ['城恵理子'] },
  { unit: 'HKT48 Team H', names: ['兒玉遥'] },
];
const akbNames = sourceRosterByUnit.slice(0, 5).flatMap((x) => x.names).concat(['松井珠理奈','渡辺美優紀']);
const allNames = sourceRosterByUnit.flatMap((x) => x.names);
assert(allNames.length === 36 && new Set(allNames).size === 36, 'The ORICON-reported 36-member lineup transcription is not unique or complete.');
assert(akbNames.length === 29 && new Set(akbNames).size === 29, 'Expected 29 AKB-affiliated names including two concurrent members.');

fs.mkdirSync(backupRoot, { recursive: true });
if (priorManifest) {
  assert(priorManifest.id === 'H792-prewrite' && priorManifest.files.length === relativeFiles.length, 'Existing H792 prewrite archive is not the expected resumable snapshot.');
  for (const entry of priorManifest.files) assert(sha(path.join(root, entry.path)) === entry.sha256, `H792 files already changed since its prewrite archive: ${entry.path}`);
} else {
  const backupEntries = [];
  for (const relative of relativeFiles) {
    const file = path.join(root, relative);
    const backup = path.join(backupRoot, relative.replaceAll('/', '__'));
    fs.copyFileSync(file, backup);
    backupEntries.push({ path: relative, bytes: fs.statSync(file).size, sha256: sha(file) });
  }
  fs.writeFileSync(backupManifestPath, `${JSON.stringify({ id: 'H792-prewrite', created_at: createdAt, files: backupEntries }, null, 2)}\n`, 'utf8');
}

const sources = readJson(sourcePath);
const claims = readJson(claimPath);
const events = readJson(eventPath);
const memberEvents = readJson(memberEventPath);
const coverage = readJson(coveragePath);
const matrix = readJson(matrixPath);
const budget = readJson(h791BudgetPath);
const priorOwner = readJson(h791OwnerPath);
assert(!sources.some((x) => x.id === sourceId) && !claims.some((x) => x.id === claimId) && !events.some((x) => x.id === eventId), 'H792 source, claim, or event ID already exists.');
assert(!matrix.research_budget_checkpoints.some((x) => x.id === batch), 'H792 matrix checkpoint already exists.');
assert(budget.id === 'H791' && priorOwner.id === 'H791-2012-fourth-election-owner-credit', 'H791 immediate baseline changed; stop and review.');
const officialDiscography = sources.find((x) => x.id === 'AKB15-S2178');
assert(officialDiscography?.url === 'https://cdn.akb48.co.jp/about/discography/category-1/', 'Official numbered-single catalogue source changed.');

const groupEvent = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2012-03-24',
  event_end_date: null,
  known_since: '2012-03-24',
  kind: '26th_single_selection_announcement_and_first_performance',
  title: '26th Single「真夏のSounds good !」36人選拔發表與初披露',
  source_ids: [sourceId, 'AKB15-S2178'],
  claim_ids: [claimId],
  topic_group: topicGroup,
  verification_status: 'ORICON同期報道直接列出さいたまスーパーアリーナ公演第二日Encore的首次演出與36名選拔名單；AKB官方現行唱片目錄確認作品為第26張單曲、列明2012-05-23發售。名單隊伍標籤依報道說明，為同日移籍／兼任發表以前的所屬。',
  actual_attendance: 'ORICON reports that all 36 selected members appeared in the encore first performance. This is a reported stage performance by the named lineup, not proof of any player ticket, travel or attendance.',
  playability: 'research_only; a player could learn the selection through a live report, TV/news, a friend or later archive, but location, ticket, broadcast access and viewing are not guaranteed; no runtime trigger exists.',
  selection_size_reported: 36,
  first_performance: true,
  release_date_catalogued: '2012-05-23',
  akb_affiliation_owner_count: akbNames.length,
  full_reported_roster_by_source_label: sourceRosterByUnit,
  source_scope_note: 'The event is the 2012-03-24 selection announcement and first stage performance. The later 2012-05-23 product release is a catalogue date, not a second copy of this same-day story. ORICON notes its printed team affiliations are before that day’s transfer announcement; the same-day shuffle is a separate topic. The other seven SKE/NMB/HKT names stay in the group roster and are not counted as AKB member-year owners unless an AKB affiliation is printed.',
  scope_note: 'One shared selection/first-performance family. The full reported group roster has 36 people; the AKB owner crosswalk includes only the 29 names listed under AKB teams/research students or explicitly concurrent with AKB. The list is not a player attendance list. No first-time-selection body-count claim is used because the article’s prose and roster markers are not fully consistent on the Team 4 subset.',
  related_event_ids: [],
};

const source = {
  id: sourceId,
  title: 'ORICON同期報道：AKB48 26th Single「真夏のSounds good !」36人選拔初披露及名單',
  url: 'https://www.oricon.co.jp/news/2009050/full/',
  published_at: '2012-03-24',
  publication_date_status: 'Contemporaneous article timestamp shown as 2012-03-24 20:42.',
  retrieved_at: createdAt,
  source_level: 'B_contemporaneous_national_entertainment_press',
  observed_via: 'Directly reopened the same-day ORICON report and inspected its date, first-performance context, 36-person selection roster, group/team labels and note that affiliation labels precede the transfer announcement. The article reports the 2012-03-24 Saitama Super Arena day-two encore; this does not establish player exposure or venue attendance.',
  content_sensitivity: 'public_group_performance_and_selection_roster',
  rights_status: 'Factual metadata and concise paraphrase only; no lyrics, images, video, or full article text copied.',
  claims: [claimId],
  retrieval_status: 'directly_reopened_same_day_contemporaneous_report',
  last_rechecked_at: createdAt,
};
const claim = {
  id: claimId,
  claim: 'ORICON於2012-03-24報道：AKB48於さいたまスーパーアリーナ公演第二日的Encore首次演唱第26張單曲「真夏のSounds good !」，並逐名列出36人選拔。報道標示所屬Team為當日移籍／兼任發表以前的版本。AKB48官方現行ディスコグラフィー將「真夏のSounds good !」列為第26張單曲及2012-05-23發售。這是同一首單曲的選拔／初披露題材，不推定任何玩家得知、購買、看過或在場。',
  source_ids: [sourceId, 'AKB15-S2178'],
  event_date: '2012-03-24',
  known_since: '2012-03-24',
  valid_from: null,
  valid_to: null,
  date_precision: 'The ORICON article is timestamped March 24 and says the performance took place that day; the official catalogue independently lists the May 23 release date.',
  verification_status: 'Directly inspected contemporaneous report for selection and performance roster; direct official catalogue for the single number, title and release date.',
  claim_type: 'AKB48_GROUP_SINGLE_SELECTION_AND_FIRST_PERFORMANCE',
  module: 'GROUP_DISCOGRAPHY_AND_FAN_DISCOVERY',
  content_sensitivity: 'Public group performance and member work metadata.',
  rights_status: 'Factual metadata and concise paraphrase only; no protected artwork, lyrics, audio, video or article text copied.',
  scope: 'The article names 36 selected performers across AKB48, SKE48, NMB48 and HKT48. Only 29 listed under AKB teams/research students or explicitly concurrent with AKB are linked to known AKB 2012 member-year rows. The article says team labels precede same-day transfers. No first-time-selection count, individual player access, ticket, attendance, purchase, fan consensus or private member response is inferred.',
};

const h8Names = new Set(budget.target_tiers.historical_kami8.members.map((row) => row.member_name_ja));
const earlyLabels = new Set(['1期','1.5期','2期','3期','4期','5期','6期','7期']);
const tierFor = (row) => h8Names.has(row.name_ja) ? 'historical_kami8' : (row.cohort_labels ?? []).some((label) => earlyLabels.has(label)) ? 'early_1_to_7_and_1_5' : 'general_member_year';
const creditRows = [];
const ownerCrosswalk = [];
const seenMembers = new Set();
for (const name of akbNames) {
  const yearMatches = coverage.member_years.filter((row) => row.year === 2012 && row.name_ja === name);
  assert(yearMatches.length === 1, `Expected one known 2012 member-year row for ${name}; found ${yearMatches.length}.`);
  const year = yearMatches[0];
  assert(!seenMembers.has(year.member_id), `Duplicate AKB identity in lineup: ${year.member_id}.`);
  seenMembers.add(year.member_id);
  assert(!year.counted_topic_ids.includes(topicGroup), `${name} already has H792 topic in year coverage.`);
  assert(!memberEvents.some((row) => row.member_id === year.member_id && row.topic_group === topicGroup), `${name} already has an H792 member-event row.`);
  const tierName = tierFor(year);
  const tier = budget.target_tiers[tierName];
  const beforeCount = year.counted_topic_count;
  const beforeMin = Math.max(0, tier.target_topics.minimum - beforeCount);
  const beforePref = Math.max(0, tier.target_topics.preferred - beforeCount);
  const rowId = `akb15-member-h792-manatsu-2012-${year.member_id.split(':').at(-1)}`;
  const memberEvent = {
    id: rowId,
    generation: year.generation,
    cohort: year.cohort_label,
    member_id: year.member_id,
    member_name_ja: name,
    event_date: '2012-03-24',
    announcement_date: '2012-03-24',
    known_since: '2012-03-24',
    kind: 'member_named_in_26th_single_selection_and_first_performance',
    topic_group: topicGroup,
    related_event_id: eventId,
    related_event_ids: [eventId],
    source_ids: [sourceId, 'AKB15-S2178'],
    claim_ids: [claimId],
    verification_status: `The same-day ORICON roster names ${name} under AKB48 at the 36-person first performance. The report's team label is before the same-day transfer announcement; only the dated public performance is credited.`,
    content_sensitivity: 'public_member_work_and_selection_metadata; no private response or fan relationship inferred',
    member_year_counted: true,
    research_target_tier: tierName,
    participation_role: 'Named as one of the 36 selected members in the same-day reported first performance of 「真夏のSounds good !」.',
    date_precision: 'ORICON directly dates the appearance and report to 2012-03-24; the reported prior Team label is not a claim about post-announcement assignment.',
    playability: 'research_only; the fictional player may encounter news, a television report, a friend’s discussion or a later archive, or miss/skip it. No player ticket, access, viewing, purchase, attendance, ballot or member-player contact is inferred; no runtime trigger is implemented.',
    scope_note: 'One member owner-link to the shared 2012 selection/first-performance topic. Do not count each listed person as a separate event or infer later Team assignment from this pre-transfer roster.',
  };
  memberEvents.push(memberEvent);
  const fact = {
    fact_type: 'date_specific_contemporaneous_reported_group_performance',
    date_value: '2012-03-24',
    source_ids: [sourceId],
    status: 'verified_same_day_named_selection_and_first_performance; player_exposure_not_established',
    interpretation: `ORICON names ${name} in the 36-member selection for the first performance of 「真夏のSounds good !」. This records public group work only; the same-day printed Team label predates transfer announcements.`,
  };
  year.supporting_date_facts.push(fact);
  year.counted_topic_ids.push(topicGroup);
  year.counted_topic_ids.sort((a, b) => a.localeCompare(b));
  year.counted_topic_count += 1;
  const member = coverage.members.find((row) => row.id === year.member_id);
  assert(member, `Missing canonical coverage member for ${name}.`);
  member.event_count_by_verified_year ??= {};
  member.event_count_by_verified_year['2012'] = (member.event_count_by_verified_year['2012'] ?? 0) + 1;
  member.member_event_candidates ??= [];
  member.member_event_candidates.push({
    id: rowId, event_date: '2012-03-24', event_year: 2012, kind: memberEvent.kind,
    topic_group: topicGroup, source_ids: memberEvent.source_ids,
    verification_status: memberEvent.verification_status, counted_toward_member_year_target: true,
  });
  const afterCount = beforeCount + 1;
  const credit = {
    member_id: year.member_id, member_name_ja: name, cohort: year.cohort_label, row_id: rowId,
    target_tier: tierName, before_topic_count: beforeCount, after_topic_count: afterCount,
    before_minimum_slots: beforeMin, after_minimum_slots: Math.max(0, beforeMin - 1),
    before_preferred_slots: beforePref, after_preferred_slots: Math.max(0, beforePref - 1),
  };
  creditRows.push(credit);
  ownerCrosswalk.push({ member_id: year.member_id, member_name_ja: name, source_group_label: sourceRosterByUnit.find((unit) => unit.names.includes(name)).unit, row_id: rowId, target_tier: tierName });
}

assert(creditRows.length === 29 && seenMembers.size === 29, 'H792 must link 29 distinct AKB-affiliated members to known 2012 rows.');
groupEvent.member_ids = akbNames.map((name) => coverage.member_years.find((row) => row.year === 2012 && row.name_ja === name).member_id);
groupEvent.member_names_ja = [...akbNames];
sources.push(source);
officialDiscography.claims ??= [];
officialDiscography.claims.push(claimId);
claims.push(claim);
events.push(groupEvent);

const beforeMinimum = budget.known_member_year_rows.minimum_topic_assignment_slots_remaining;
const beforePreferred = budget.known_member_year_rows.preferred_topic_assignment_slots_remaining;
const minReduction = creditRows.filter((row) => row.before_minimum_slots > 0).length;
const prefReduction = creditRows.filter((row) => row.before_preferred_slots > 0).length;
const rowsCrossing = creditRows.filter((row) => row.before_minimum_slots === 1).length;
const tierDeltas = {};
for (const row of creditRows) {
  const delta = tierDeltas[row.target_tier] ??= { new_owner_links: 0, minimum_reduction: 0, preferred_reduction: 0, rows_crossing_minimum: 0 };
  delta.new_owner_links += 1;
  if (row.before_minimum_slots > 0) delta.minimum_reduction += 1;
  if (row.before_preferred_slots > 0) delta.preferred_reduction += 1;
  if (row.before_minimum_slots === 1) delta.rows_crossing_minimum += 1;
}
for (const [tierName, delta] of Object.entries(tierDeltas)) {
  const tier = budget.target_tiers[tierName];
  const annual = tier.yearly_deficits['2012'];
  const annualRollup = budget.yearly_rollup['2012'][tierName];
  tier.minimum_topic_assignment_slots_remaining -= delta.minimum_reduction;
  tier.preferred_topic_assignment_slots_remaining -= delta.preferred_reduction;
  tier.rows_meeting_minimum += delta.rows_crossing_minimum;
  tier.rows_below_minimum -= delta.rows_crossing_minimum;
  tier.known_row_meeting_rate_percent = Number((tier.rows_meeting_minimum / tier.known_member_year_rows * 100).toFixed(1));
  for (const aggregate of [annual, annualRollup]) {
    aggregate.topic_assignment_slots_remaining -= delta.minimum_reduction;
    aggregate.rows_meeting_minimum += delta.rows_crossing_minimum;
    aggregate.rows_below_minimum -= delta.rows_crossing_minimum;
  }
}
budget.known_member_year_rows.minimum_topic_assignment_slots_remaining -= minReduction;
budget.known_member_year_rows.preferred_topic_assignment_slots_remaining -= prefReduction;
budget.known_member_year_rows.rows_meeting_minimum += rowsCrossing;
budget.known_member_year_rows.rows_below_minimum -= rowsCrossing;
budget.known_member_year_rows.unique_member_topic_group_assignments += creditRows.length;
budget.bounded_candidate_context.indexed_unique_member_topic_group_assignments += creditRows.length;
budget.id = batch;
budget.as_of = createdAt;
budget.status = 'source_verified_shared_selection_performance_owner_credit_rebase';
budget.sources.current_member_year_rows = 'H791 known-row owner ledger plus H792 same-day ORICON selection/performance roster crosswalk';
budget.sources.manatsu_selection_performance_owner_credit = ownerPath;
budget.newly_added_member_event_rows = creditRows.length;
budget.newly_added_member_year_rows = 0;
budget.newly_added_sources = 1;
budget.newly_added_claims = 1;
budget.newly_added_events = 1;
budget.playable_events_added = 0;
budget.next_entry = 'Continue a bounded source-to-existing-topic crosswalk for remaining 2012 mandatory singles and dated public work; check owner links and duplicate families before opening any optional candidate search. Effective global gap remains unknown because historical runtime overlays and the complete member-year denominator are not fully merged.';
budget.validation = { ...(budget.validation ?? {}), status: 'pending_the_single_permitted_R15_research_validator' };
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;

const owner = {
  schema: 1,
  id: 'H792-2012-manatsu-selection-performance-owner-credit',
  created_at: createdAt,
  status: 'verified_contemporaneous_36_person_roster_29_akb_member_topic_credits_research_only',
  event_id: eventId,
  topic_group: topicGroup,
  event_date: '2012-03-24',
  known_since: '2012-03-24',
  source_ids: [sourceId, 'AKB15-S2178'],
  source_statement: 'Same-day ORICON directly reports the encore first performance and lists all 36 members. Twenty-nine names are under AKB team/research-student labels or explicitly concurrent with AKB; seven sister-group-only names remain in the complete group roster without AKB member-year owner credits.',
  all_group_roster_count: 36,
  AKB_affiliation_rows: 29,
  new_member_event_rows: creditRows.length,
  new_member_year_rows: 0,
  unique_event_families_added: 1,
  event_families_reused: 0,
  member_year_owner_links_added: creditRows.length,
  minimum_assignment_slot_reduction: minReduction,
  preferred_assignment_slot_reduction: prefReduction,
  rows_crossing_minimum_target: rowsCrossing,
  by_tier: tierDeltas,
  before_all_tier_minimum_assignment_slots: beforeMinimum,
  after_all_tier_minimum_assignment_slots: beforeMinimum - minReduction,
  before_all_tier_preferred_assignment_slots: beforePreferred,
  after_all_tier_preferred_assignment_slots: beforePreferred - prefReduction,
  owner_crosswalk: creditRows,
  akb_owner_name_order: akbNames,
  full_reported_roster_by_source_label: sourceRosterByUnit,
  unresolved_sister_group_owner_ids: ['木崎ゆりあ','松井玲奈','高柳明音','木本花音','山本彩','城恵理子','兒玉遥'],
  event_family_note: 'One source-reported announcement/first-performance family, not 36 individual events. The May 23 catalogue release date is referenced as metadata and is not counted as a second event here.',
  unchanged_scope: { full_member_year_denominator: null, overall_completion_percentage: null, exact_v79_family_counts: null, unique_event_family_need: null },
  playability: 'Research-only. No player exposure, ticket, travel, leave, viewing, purchase, attendance, voting or member-player relationship is assumed; no runtime trigger or save behavior is implemented.',
  runtime_changed: false,
  save_schema_changed: false,
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
budget.validation = { status: 'pending_the_single_permitted_R15_research_validator', runtime_verified: false };

const checkpoint = {
  id: batch,
  scope: 'Directly inspect the same-day ORICON 36-person「真夏のSounds good !」first-performance roster and crosswalk the 29 names with AKB affiliation to known 2012 member-years; keep same-day shuffle separate.',
  report: 'docs/research/akb-2012-manatsu-selection-owner-credit-h792.md',
  qa_report: 'docs/qa/h792-report.md',
  machine_inventory: ownerPath,
  priority_budget: budgetPath,
  generator: 'scripts/research-h792-manatsu-owner-crosswalk.mjs',
  prewrite_manifest: `${backupRootRelative}/manifest.json`,
  source_url: source.url,
  event_id: eventId,
  all_group_roster_count: 36,
  AKB_affiliation_rows: 29,
  new_member_event_rows: 29,
  new_member_year_rows: 0,
  new_event_families: 1,
  minimum_assignment_slot_reduction: minReduction,
  preferred_assignment_slot_reduction: prefReduction,
  rows_crossing_minimum_target: rowsCrossing,
  by_tier: tierDeltas,
  all_tier_minimum_assignment_slots_before_after: [beforeMinimum, beforeMinimum - minReduction],
  all_tier_preferred_assignment_slots_before_after: [beforePreferred, beforePreferred - prefReduction],
  full_member_year_denominator: null,
  unique_event_family_need: null,
  overall_completion_percentage: null,
  sources_added: 1,
  claims_added: 1,
  central_events_added: 1,
  runtime_moments_added: 0,
  new_playable_events: 0,
  playability_status: 'Research-only source-backed roster and owner crosswalk; player encounter conditions and runtime triggers are not implemented.',
  runtime_verified: false,
  research_command: 'node scripts/research-h792-manatsu-owner-crosswalk.mjs',
  validation_result: 'Pending the single permitted R15 research validator; no build/game/browser tests.',
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
matrix.research_budget_checkpoints.push(checkpoint);

const updateText = (relative, begin, end, replacement) => {
  const file = path.join(root, relative);
  const content = fs.readFileSync(file, 'utf8');
  const start = content.indexOf(begin);
  const finish = content.indexOf(end);
  assert((start < 0 && finish < 0) || (start >= 0 && finish > start), `Bad marker state in ${relative}.`);
  const next = start < 0 ? `${replacement}\n\n${content}` : `${content.slice(0, start)}${replacement}${content.slice(finish + end.length).replace(/^\s*\n/, '')}`;
  fs.writeFileSync(file, next, 'utf8');
};

// Extend only the historical descendant reconciliation; keep the old H790/H791 tuples stable.
let validator = fs.readFileSync(path.join(root, validatorPath), 'utf8');
const oldDescendant = `  const h791CreditPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h791.json';\n  const h791Credit = existsSync(resolve(root, h791CreditPath)) ? readCurrent(h791CreditPath) : null;\n  const h791AdditionalMemberEventRows = h791Credit?.id === 'H791-2012-fourth-election-owner-credit' ? h791Credit.new_member_event_rows : 0;`;
const newDescendant = `  const h791CreditPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h791.json';\n  const h791Credit = existsSync(resolve(root, h791CreditPath)) ? readCurrent(h791CreditPath) : null;\n  const h791AdditionalMemberEventRows = h791Credit?.id === 'H791-2012-fourth-election-owner-credit' ? h791Credit.new_member_event_rows : 0;\n  const h792CreditPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h792.json';\n  const h792Credit = existsSync(resolve(root, h792CreditPath)) ? readCurrent(h792CreditPath) : null;\n  const h792AdditionalMemberEventRows = h792Credit?.id === 'H792-2012-manatsu-selection-performance-owner-credit' ? h792Credit.new_member_event_rows : 0;\n  const h792NewSources = h792Credit ? 1 : 0;\n  const h792NewClaims = h792Credit ? 1 : 0;\n  const h792NewEvents = h792Credit ? 1 : 0;`;
assert(validator.split(oldDescendant).length === 2, 'Could not find unique H791 descendant counter in the research validator.');
validator = validator.replace(oldDescendant, newDescendant);
const oldSourceCount = `  requireValue((summary.latest_research_batch === 'H784' ? sources.length === 2218 && claims.length === 2341 : sources.length === 2217 && claims.length === 2339) && ['AKB15-S2350','AKB15-S2351','AKB15-S2352','AKB15-S2353'].every((id) => sources.some((x) => x.id === id)) && ['AKB15-C2345','AKB15-C2346','AKB15-C2347'].every((id) => claims.some((x) => x.id === id)), 'H783 source and claim ledger must remain intact after later additions.');`;
const newSourceCount = `  requireValue((summary.latest_research_batch === 'H784' ? sources.length === 2218 + h792NewSources && claims.length === 2341 + h792NewClaims : sources.length === 2217 + h792NewSources && claims.length === 2339 + h792NewClaims) && ['AKB15-S2350','AKB15-S2351','AKB15-S2352','AKB15-S2353'].every((id) => sources.some((x) => x.id === id)) && ['AKB15-C2345','AKB15-C2346','AKB15-C2347'].every((id) => claims.some((x) => x.id === id)), 'H783 source and claim ledger must remain intact after later additions.');`;
assert(validator.split(oldSourceCount).length === 2, 'Could not find unique H783 source/claim total assertion.');
validator = validator.replace(oldSourceCount, newSourceCount);
const oldDescendantTotals = `  requireValue(preSources.length === 2213 && preClaims.length === 2336 && preEvents.length === 1659 && preMemberEvents.length === 5855 && preCoverage.member_years.length === 1332 && (summary.latest_research_batch === 'H784' ? sources.length === preSources.length + 5 && claims.length === preClaims.length + 5 && events.length === preEvents.length + 1 && memberEvents.length === preMemberEvents.length + 135 + h791AdditionalMemberEventRows && coverage.member_years.length === preCoverage.member_years.length + 44 && rosterRegister.date_evidence.length === preRoster.date_evidence.length + 87 : sources.length === preSources.length + 4 && claims.length === preClaims.length + 3 && events.length === preEvents.length + 1 && memberEvents.length === preMemberEvents.length + 53 + h791AdditionalMemberEventRows && coverage.member_years.length === preCoverage.member_years.length + 1 && rosterRegister.date_evidence.length === preRoster.date_evidence.length + 5), 'H783 and later descendant member-event deltas must match their independent prewrite checkpoints.');`;
const newDescendantTotals = `  requireValue(preSources.length === 2213 && preClaims.length === 2336 && preEvents.length === 1659 && preMemberEvents.length === 5855 && preCoverage.member_years.length === 1332 && (summary.latest_research_batch === 'H784' ? sources.length === preSources.length + 5 + h792NewSources && claims.length === preClaims.length + 5 + h792NewClaims && events.length === preEvents.length + 1 + h792NewEvents && memberEvents.length === preMemberEvents.length + 135 + h791AdditionalMemberEventRows + h792AdditionalMemberEventRows && coverage.member_years.length === preCoverage.member_years.length + 44 && rosterRegister.date_evidence.length === preRoster.date_evidence.length + 87 : sources.length === preSources.length + 4 + h792NewSources && claims.length === preClaims.length + 3 + h792NewClaims && events.length === preEvents.length + 1 + h792NewEvents && memberEvents.length === preMemberEvents.length + 53 + h791AdditionalMemberEventRows + h792AdditionalMemberEventRows && coverage.member_years.length === preCoverage.member_years.length + 1 && rosterRegister.date_evidence.length === preRoster.date_evidence.length + 5), 'H783 and later descendant deltas must match their independent prewrite checkpoints.');`;
assert(validator.split(oldDescendantTotals).length === 2, 'Could not find unique H783 descendant total assertion.');
validator = validator.replace(oldDescendantTotals, newDescendantTotals);
validator += `\n\nconst h792OwnerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h792.json';\nif (existsSync(resolve(root, h792OwnerPath))) {\n  check('H792 2012 真夏のSounds good ! roster maps 29 AKB owners from the same-day 36-person report', () => {\n    const owner = readCurrent(h792OwnerPath);\n    const sources = readCurrent('data/research/2026-10-25-akb-milestones/sources.json');\n    const claims = readCurrent('data/research/2026-10-25-akb-milestones/claims.json');\n    const events = readCurrent('data/research/2026-10-25-akb-milestones/events.json');\n    const rows = readCurrent('data/research/2026-10-25-akb-milestones/member-events.json');\n    const coverage = readCurrent('data/research/2026-10-25-member-chronology/member-year-coverage.json');\n    const matrix = readCurrent('config/qa/history-interaction-matrix.json');\n    const source = sources.find((x) => x.id === 'AKB15-S2355');\n    const claim = claims.find((x) => x.id === 'AKB15-C2350');\n    const event = events.find((x) => x.id === owner.event_id);\n    const owned = rows.filter((x) => x.id.startsWith('akb15-member-h792-manatsu-2012-'));\n    const topicRows = rows.filter((x) => x.related_event_id === owner.event_id && x.topic_group === owner.topic_group && x.member_year_counted === true);\n    const checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === 'H792');\n    const ids = new Set(owner.owner_crosswalk.map((x) => x.member_id));\n    const years = owner.owner_crosswalk.map((x) => coverage.member_years.find((y) => y.member_id === x.member_id && y.year === 2012));\n    const budget = readCurrent('data/research/2026-10-25-member-chronology/member-year-priority-budget-h792.json');\n    requireValue(source?.url === 'https://www.oricon.co.jp/news/2009050/full/' && source.published_at === '2012-03-24' && claim?.source_ids.includes('AKB15-S2355') && event?.selection_size_reported === 36 && event?.first_performance === true, 'H792 must bind the same-day ORICON report, selection roster and first performance.');\n    requireValue(owner.all_group_roster_count === 36 && owner.AKB_affiliation_rows === 29 && owner.owner_crosswalk.length === 29 && ids.size === 29 && years.length === 29 && years.every((y) => y?.counted_topic_ids.includes(owner.topic_group)) && event?.member_ids.length === 29 && event.member_names_ja.length === 29 && topicRows.length === 29, 'H792 must map 29 unique AKB-affiliated names to known 2012 member-year rows while retaining the full 36-name group roster.');\n    requireValue(owned.length === 29 && owned.every((x) => x.source_ids.includes('AKB15-S2355') && x.claim_ids.includes('AKB15-C2350') && x.member_year_counted === true && x.playability.startsWith('research_only')) && event?.playability.startsWith('research_only') && event.actual_attendance.includes('reports'), 'H792 links must remain sourced, research-only, and avoid converting a report into player attendance.');\n    requireValue(owner.new_member_event_rows === 29 && owner.unique_event_families_added === 1 && owner.new_member_year_rows === 0 && checkpoint?.new_event_families === 1 && checkpoint.new_playable_events === 0 && checkpoint.runtime_verified === false && budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1611 && budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 3074, 'H792 matrix and budget must record 29 owner links, one event family, raw index rebase, and no gameplay acceptance.');\n  });\n}\n`;
fs.writeFileSync(path.join(root, validatorPath), validator, 'utf8');

// The news report explicitly dates the press conference/event itself and gives the first performance list.
// The append above happened after source construction; save all modified ledgers atomically per file.
writeJson(sourcePath, sources);
writeJson(claimPath, claims);
writeJson(eventPath, events);
writeJson(memberEventPath, memberEvents);
writeJson(coveragePath, coverage);
writeJson(ownerPath, owner);
writeJson(budgetPath, budget);
writeJson(matrixPath, matrix);

const coreResult = {
  id: batch,
  status: 'core_crosswalk_applied_pending_research_validation_and_docs',
  created_at: createdAt,
  new_source_ids: [sourceId],
  new_claim_ids: [claimId],
  new_group_event_ids: [eventId],
  new_member_event_rows: creditRows.length,
  new_member_year_rows: 0,
  new_event_families: 1,
  minimum_assignment_slot_reduction: minReduction,
  preferred_assignment_slot_reduction: prefReduction,
  rows_crossing_minimum: rowsCrossing,
  before_minimum_slots: beforeMinimum,
  after_minimum_slots: beforeMinimum - minReduction,
  before_preferred_slots: beforePreferred,
  after_preferred_slots: beforePreferred - prefReduction,
  runtime_changed: false,
  runtime_verified: false,
  prewrite_manifest: `${backupRootRelative}/manifest.json`,
};
writeJson('output/h792/core-apply-result.json', coreResult);
console.log(JSON.stringify(coreResult, null, 2));
