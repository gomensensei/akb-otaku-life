import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (relativePath) => JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
const writeJson = (relativePath, value) => fs.writeFileSync(path.join(root, relativePath), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const hash = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const relativeFiles = [
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  'config/qa/history-interaction-matrix.json',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
];
const backupRootRelative = 'output/h791/prewrite-2026-11-25';
const backupRoot = path.join(root, backupRootRelative);
const backupManifestPath = path.join(backupRoot, 'manifest.json');
const ownerCreditsPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h791.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h791.json';
const reportPath = 'docs/research/akb-2012-fourth-election-owner-credit-h791.md';
const qaPath = 'docs/qa/h791-report.md';
const eventId = 'akb-4th-senbatsu-election-results-2012-06-06';
const topicGroup = '2012_27th_single_senbatsu_election_cycle';
const sourceId = 'AKB15-S65';
const claimId = 'AKB15-C75';

// Rank and group labels transcribed from the directly opened same-day ORICON 1–64 result table.
// Only rows whose published affiliation includes AKB are creditable to this AKB member-year slice.
const akbRankedRoster = [
  [1, '大島優子', 'AKB・K'], [2, '渡辺麻友', 'AKB・B'], [3, '柏木由紀', 'AKB・B'],
  [4, '指原莉乃', 'AKB・A'], [5, '篠田麻里子', 'AKB・A'], [6, '高橋みなみ', 'AKB・A'],
  [7, '小嶋陽菜', 'AKB・A'], [8, '板野友美', 'AKB・K'], [9, '松井珠理奈', 'SKE・S／AKB・K'],
  [11, '宮澤佐江', 'AKB・K'], [12, '河西智美', 'AKB・B'], [13, '北原里英', 'AKB・B'],
  [14, '峯岸みなみ', 'AKB・K'], [15, '横山由依', 'AKB・K'], [16, '梅田彩佳', 'AKB・K'],
  [17, '高城亜樹', 'AKB・A'], [19, '渡辺美優紀', 'NMB・N／AKB・B'], [20, '秋元才加', 'AKB・K'],
  [21, '佐藤亜美菜', 'AKB・B'], [22, '倉持明日香', 'AKB・A'], [23, '島崎遥香', 'AKB・4'],
  [26, '増田有華', 'AKB・B'], [33, '岩佐美咲', 'AKB・A'], [36, '仲谷明香', 'AKB・A'],
  [37, '中田ちさと', 'AKB・A'], [38, '宮崎美穂', 'AKB・B'], [39, '永尾まりや', 'AKB・4'],
  [40, '藤江れいな', 'AKB・K'], [41, '小林香菜', 'AKB・B'], [42, '前田亜美', 'AKB・A'],
  [44, '仲川遥香', 'AKB・A'], [45, '田野優花', 'AKB・4'], [48, '片山陽加', 'AKB・A'],
  [49, '武藤十夢', 'AKB・研'], [50, '石田晴香', 'AKB・B'], [51, '菊地あやか', 'AKB・K'],
  [52, '多田愛佳', 'AKB・A'], [53, '松井咲子', 'AKB・K'], [54, '山内鈴蘭', 'AKB・4'],
  [55, '仁藤萌乃', 'AKB・K'], [57, '大場美奈', 'AKB・4'], [58, '市川美織', 'AKB・4'],
  [59, '大家志津香', 'AKB・A'], [61, '佐藤すみれ', 'AKB・B'], [64, '小森美果', 'AKB・B'],
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(!fs.existsSync(backupManifestPath), 'H791 prewrite archive already exists; do not rerun or overwrite it.');
assert(akbRankedRoster.length === 45, `Expected 45 AKB-affiliated rows parsed from the 64-rank result table; got ${akbRankedRoster.length}.`);
assert(new Set(akbRankedRoster.map(([rank]) => rank)).size === 45, 'Duplicate rank in the AKB result roster.');

fs.mkdirSync(backupRoot, { recursive: true });
const backupEntries = [];
for (const relativePath of relativeFiles) {
  const sourcePath = path.join(root, relativePath);
  const backupPath = path.join(backupRoot, relativePath.replaceAll('/', '__'));
  fs.copyFileSync(sourcePath, backupPath);
  backupEntries.push({ path: relativePath, bytes: fs.statSync(sourcePath).size, sha256: hash(sourcePath) });
}
fs.writeFileSync(backupManifestPath, `${JSON.stringify({ id: 'H791-prewrite', created_at: '2026-11-25', files: backupEntries }, null, 2)}\n`, 'utf8');

const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const census = readJson('data/research/2026-10-25-member-chronology/member-year-priority-census-h784.json');
const budget = readJson('data/research/2026-10-25-member-chronology/member-year-priority-budget-h790.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const source = sources.find((row) => row.id === sourceId);
const claim = claims.find((row) => row.id === claimId);
const event = events.find((row) => row.id === eventId);
assert(source?.url === 'https://www.oricon.co.jp/news/2012628/full/' && source.published_at === '2012-06-06', 'The same-day ORICON result source changed; stop and review.');
assert(claim && event && event.event_date === '2012-06-06' && event.source_ids.includes(sourceId), 'The existing 2012 final-election claim/event crosswalk changed.');
assert(matrix.research_budget_checkpoints.every((row) => row.id !== 'H791'), 'H791 already exists in the matrix; stop instead of overwriting.');

const existingFinalRows = memberEvents.filter((row) => row.related_event_id === eventId && row.topic_group === topicGroup);
const priorResultNames = new Set(existingFinalRows.map((row) => row.member_name_ja));
assert(existingFinalRows.length === 5 && [...priorResultNames].sort().join('|') === ['大島優子', '小嶋陽菜', '峯岸みなみ', '板野友美', '高橋みなみ'].sort().join('|'), 'The pre-existing five result-owner rows changed; do not apply stale assumptions.');
const beforeLegacyTwoPlus = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
assert(beforeLegacyTwoPlus === coverage.counts.member_years_with_at_least_two_topics_legacy_baseline, 'Legacy two-topic counter does not reconcile before H791.');
const newCredits = [];
const rosterWithIds = [];
const seenMemberIds = new Set();

for (const [rank, name, affiliation] of akbRankedRoster) {
  const yearMatches = coverage.member_years.filter((row) => row.year === 2012 && row.name_ja === name);
  assert(yearMatches.length === 1, `Expected one known 2012 member-year row for ${name}; got ${yearMatches.length}.`);
  const memberYear = yearMatches[0];
  assert(!seenMemberIds.has(memberYear.member_id), `Multiple ranked names resolve to the same identity: ${memberYear.member_id}.`);
  seenMemberIds.add(memberYear.member_id);
  const member = coverage.members.find((row) => row.id === memberYear.member_id);
  const censusRow = census.complete_rows.find((row) => row.member_id === memberYear.member_id && row.year === 2012);
  assert(member && censusRow, `Missing member or H784 budget row for ${name}.`);
  const existing = memberEvents.find((row) => row.related_event_id === eventId && row.member_id === memberYear.member_id && row.topic_group === topicGroup);
  const hasCountedTopic = memberYear.counted_topic_ids.includes(topicGroup);
  if (existing) {
    assert(existing.member_year_counted && hasCountedTopic && priorResultNames.has(name), `Existing result credit for ${name} is inconsistent.`);
    const evidence = memberYear.supporting_date_facts.find((fact) => fact.date_value === '2012-06-06' && fact.source_ids?.includes(sourceId));
    if (!evidence) memberYear.supporting_date_facts.push({
      fact_type: 'date_specific_public_election_result_participation',
      date_value: '2012-06-06',
      source_ids: [sourceId],
      status: 'verified_contemporaneous_named_final_rank_result; ceremony_attendance_not_established',
      interpretation: `Same-day ORICON result table lists ${name} at rank ${rank} with the printed affiliation ${affiliation}. This supports public election-result participation only, not physical attendance at the counting ceremony.`,
    });
    existing.participation_role = `Listed in the same-day final result table at rank ${rank} with published affiliation ${affiliation}; this is not evidence of physical attendance at the ceremony.`;
    existing.verification_status = `Directly inspected same-day ORICON table; named at rank ${rank} under affiliation ${affiliation}. Election-result participation only; ceremony attendance is not established.`;
    existing.scope_note = 'One ranked participant in the shared 2012 election-cycle topic; do not infer stage presence, player ballot, purchase or universal fan reaction.';
    rosterWithIds.push({ rank, member_id: memberYear.member_id, member_name_ja: name, affiliation, row_id: existing.id, prior_counted: true, target_tier: censusRow.target_tier, before_topic_count: censusRow.distinct_counted_topic_groups, before_minimum_slots: censusRow.remaining_topic_assignments_to_floor, before_preferred_slots: censusRow.remaining_topic_assignments_to_preferred });
    continue;
  }
  assert(!hasCountedTopic, `${name} already has the result topic in the chronology but lacks an expected event row.`);
  const rowId = `akb15-member-h791-election-2012-${memberYear.member_id.split(':').at(-1)}`;
  assert(!memberEvents.some((row) => row.id === rowId), `H791 member-event ID already exists: ${rowId}.`);
  const row = {
    id: rowId,
    generation: memberYear.generation,
    cohort: memberYear.cohort_label,
    member_id: memberYear.member_id,
    member_name_ja: name,
    event_date: '2012-06-06',
    announcement_date: '2012-06-06',
    known_since: '2012-06-06',
    kind: 'member_named_in_contemporaneous_final_senbatsu_election_result',
    topic_group: topicGroup,
    related_event_id: eventId,
    related_event_ids: [eventId],
    source_ids: ['AKB15-S64', sourceId],
    claim_ids: [claimId],
    verification_status: `Directly inspected same-day ORICON table; named at rank ${rank} under affiliation ${affiliation}. Election-result participation only; ceremony attendance is not established.`,
    content_sensitivity: 'public_election_result_and_career_metadata; no private motive or player relationship inferred',
    member_year_counted: true,
    research_target_tier: censusRow.target_tier,
    participation_role: `Listed in the same-day final result table at rank ${rank} with published affiliation ${affiliation}; this is not evidence of physical attendance at the ceremony.`,
    date_precision: 'The same-day report establishes the dated public final result and published rank/affiliation; it does not establish each member’s physical presence at the venue.',
    playability: 'research_only; a fictional player may encounter results through locally available news or a chosen broadcast route, or skip/miss it. No personal ballot, purchase, venue attendance, actual audience response, or member-player contact is inferred; no runtime trigger is implemented.',
    scope_note: 'One member owner-link to the shared 2012 election-cycle topic. The public rank table is not a stage attendance list and does not establish player voting or a universal fan reaction.',
  };
  memberEvents.push(row);
  const fact = {
    fact_type: 'date_specific_public_election_result_participation',
    date_value: '2012-06-06',
    source_ids: [sourceId],
    status: 'verified_contemporaneous_named_final_rank_result; ceremony_attendance_not_established',
    interpretation: `Same-day ORICON result table lists ${name} at rank ${rank} with the printed affiliation ${affiliation}. This supports public election-result participation only, not physical attendance at the counting ceremony.`,
  };
  memberYear.supporting_date_facts.push(fact);
  memberYear.counted_topic_ids.push(topicGroup);
  memberYear.counted_topic_ids.sort((a, b) => a.localeCompare(b));
  memberYear.counted_topic_count += 1;
  member.event_count_by_verified_year ??= {};
  member.event_count_by_verified_year['2012'] = (member.event_count_by_verified_year['2012'] ?? 0) + 1;
  member.member_event_candidates ??= [];
  member.member_event_candidates.push({
    id: rowId,
    event_date: '2012-06-06',
    event_year: 2012,
    kind: row.kind,
    topic_group: topicGroup,
    source_ids: row.source_ids,
    verification_status: row.verification_status,
    counted_toward_member_year_target: true,
  });
  newCredits.push({
    rank, member_id: memberYear.member_id, member_name_ja: name, affiliation, row_id: rowId,
    target_tier: censusRow.target_tier,
    before_topic_count: censusRow.distinct_counted_topic_groups,
    after_topic_count: censusRow.distinct_counted_topic_groups + 1,
    before_minimum_slots: censusRow.remaining_topic_assignments_to_floor,
    after_minimum_slots: Math.max(0, censusRow.remaining_topic_assignments_to_floor - 1),
    before_preferred_slots: censusRow.remaining_topic_assignments_to_preferred,
    after_preferred_slots: Math.max(0, censusRow.remaining_topic_assignments_to_preferred - 1),
  });
  rosterWithIds.push({ rank, member_id: memberYear.member_id, member_name_ja: name, affiliation, row_id: rowId, prior_counted: false, target_tier: censusRow.target_tier, before_topic_count: censusRow.distinct_counted_topic_groups, before_minimum_slots: censusRow.remaining_topic_assignments_to_floor, before_preferred_slots: censusRow.remaining_topic_assignments_to_preferred });
}

assert(newCredits.length === 40, `Expected 40 new result owner rows after the prior five; found ${newCredits.length}.`);
assert(rosterWithIds.length === 45 && new Set(rosterWithIds.map((row) => row.member_id)).size === 45, 'The final AKB affiliation crosswalk is not 45 unique identities.');

event.member_ids = rosterWithIds.slice().sort((a, b) => a.rank - b.rank).map((row) => row.member_id);
event.member_names_ja = rosterWithIds.slice().sort((a, b) => a.rank - b.rank).map((row) => row.member_name_ja);
event.verification_status = 'Same-day ORICON article directly lists the final ranks 1–64 and printed group/team affiliations; the official retrospective history index also records the event but currently returns HTTP 503. The 45 rows linked here are only those whose printed affiliation includes AKB.';
event.actual_attendance = 'not_assumed; result-table participation is recorded, not physical presence at the venue';
event.scope_note = 'One shared election result event. ORICON’s 64-rank table includes 45 identities with AKB in the printed affiliation (including two concurrent members); each has a known 2012 member-year row. The result table is not a venue attendance list. 前田敦子’s candidacy decline remains a separate March announcement. No player ballot, purchase, venue attendance, private motive or universal fan reaction is inferred.';
claim.claim = '第4回AKB48選拔總選舉於2012-06-06在日本武道館開票。同期ORICON報道列出1–64位結果及各人刊載的團體／Team affiliation，其中45位具名人員的標示包含AKB48（包括兼任成員）；官方歷屆索引亦列明日期及結果但目前直接取用回傳503。前田敦子不在最終候選結果名單，官方另有辭退公告；不推論其原因，不把排名表當成全員現場出席證明，亦不推論玩家投票、消費或普遍粉絲反應。';
claim.verification_status = 'Same-day ORICON report directly lists the 1–64 final results and printed affiliations; official retrospective index is search-indexed but currently returns HTTP 503. Member-year links use exact names and separately known 2012 rows.';
claim.scope = 'One shared 2012 election-cycle family. Forty-five result-table identities with AKB in their printed affiliation are linked; 前田敦子’s earlier candidacy decline remains a separate dated announcement within the wider election cycle. No stage attendance, player ballot or universal fan reaction inferred.';
source.observed_via = 'Directly reopened the same-day ORICON article and inspected the complete 1–64 final result table, including names, ranks and the group/team affiliation printed for every result. This crosswalk selects 45 identities whose printed affiliation includes AKB, including concurrent members; it does not treat the list as venue attendance. The official retrospective index remains secondary corroboration because its direct page currently returns HTTP 503.';
source.last_retrieval_attempt_at = '2026-11-25';
source.current_retrieval_status = 'directly_reopened_same_day_result_table_and_rank_affiliations';

const beforePrioritySlots = budget.known_member_year_rows.minimum_topic_assignment_slots_remaining;
const beforePreferredSlots = budget.known_member_year_rows.preferred_topic_assignment_slots_remaining;
const minimumReduction = newCredits.filter((row) => row.before_minimum_slots > 0).length;
const preferredReduction = newCredits.filter((row) => row.before_preferred_slots > 0).length;
const rowsCrossingMinimum = newCredits.filter((row) => row.before_minimum_slots === 1).length;
assert(minimumReduction === 33 && preferredReduction === 35, `Expected 33/35 floor/preferred reductions; got ${minimumReduction}/${preferredReduction}.`);
const tierDeltas = {};
for (const row of newCredits) {
  const tier = row.target_tier;
  tierDeltas[tier] ??= { new_owner_links: 0, minimum_reduction: 0, preferred_reduction: 0, rows_crossing_minimum: 0 };
  const delta = tierDeltas[tier];
  delta.new_owner_links += 1;
  delta.minimum_reduction += row.before_minimum_slots > 0 ? 1 : 0;
  delta.preferred_reduction += row.before_preferred_slots > 0 ? 1 : 0;
  delta.rows_crossing_minimum += row.before_minimum_slots === 1 ? 1 : 0;
  const tierBudget = budget.target_tiers[tier];
  const person = tierBudget?.members.find((entry) => entry.member_id === row.member_id);
  assert(person, `Member missing from H790 tier budget: ${row.member_name_ja}`);
  person.current_topic_assignments += 1;
  if (row.before_minimum_slots > 0) person.topic_assignment_slots_remaining -= 1;
  if (row.before_minimum_slots === 1) {
    person.rows_meeting_minimum += 1;
    person.rows_below_minimum -= 1;
  }
}
for (const [tierName, delta] of Object.entries(tierDeltas)) {
  const tier = budget.target_tiers[tierName];
  const annual = tier.yearly_deficits['2012'];
  const annualRollup = budget.yearly_rollup['2012'][tierName];
  assert(annual && annualRollup, `Missing 2012 budget lane for ${tierName}.`);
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
budget.known_member_year_rows.minimum_topic_assignment_slots_remaining -= minimumReduction;
budget.known_member_year_rows.preferred_topic_assignment_slots_remaining -= preferredReduction;
budget.known_member_year_rows.rows_meeting_minimum += rowsCrossingMinimum;
budget.known_member_year_rows.rows_below_minimum -= rowsCrossingMinimum;
budget.known_member_year_rows.unique_member_topic_group_assignments += newCredits.length;
budget.bounded_candidate_context.indexed_unique_member_topic_group_assignments += newCredits.length;
budget.id = 'H791';
budget.as_of = '2026-11-25';
budget.status = 'source_verified_shared_event_owner_credit_rebase';
budget.sources.current_member_year_rows = 'H789/H790 known-row ledger plus H791 same-day election result owner links';
budget.sources.election_result_owner_credit = ownerCreditsPath;
budget.newly_added_member_event_rows = newCredits.length;
budget.updated_existing_member_event_rows = 5;
budget.newly_counted_existing_member_event_rows = 0;
budget.newly_added_member_year_rows = 0;
budget.newly_added_sources = 0;
budget.newly_added_claims = 0;
budget.newly_added_events = 0;
budget.playable_events_added = 0;
budget.next_entry = 'Continue bounded 2012 crosswalks for existing high-yield source-backed public works; keep scheduled-only rosters uncredited until as-run or report evidence is retrievable. Recompute family need after deduplication; do not multiply assignment slots by 2–3.';
budget.validation = { ...(budget.validation ?? {}), status: 'pending_the_single_permitted_R15_research_validator' };

const afterLegacyTwoPlus = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = afterLegacyTwoPlus;

const ownerCreditRecord = {
  schema: 1,
  id: 'H791-2012-fourth-election-owner-credit',
  created_at: '2026-11-25',
  status: 'verified_same_day_result_table_member_topic_credits_research_only',
  event_id: eventId,
  topic_group: topicGroup,
  event_date: '2012-06-06',
  known_since: '2012-06-06',
  source_ids: ['AKB15-S64', sourceId],
  source_statement: 'Same-day ORICON directly lists all 64 final ranks and printed affiliations; 45 rows include AKB affiliation, including concurrent members. The ranking confirms public result participation, not physical presence at the venue.',
  all_group_result_rows_in_source: 64,
  AKB_affiliation_rows: rosterWithIds.length,
  previously_counted_final_result_rows: existingFinalRows.length,
  new_member_event_rows: newCredits.length,
  new_member_year_rows: 0,
  unique_event_families_added: 0,
  event_families_reused: 1,
  member_year_owner_links_added: newCredits.length,
  minimum_assignment_slot_reduction: minimumReduction,
  preferred_assignment_slot_reduction: preferredReduction,
  rows_crossing_minimum_target: rowsCrossingMinimum,
  by_tier: tierDeltas,
  before_all_tier_minimum_assignment_slots: beforePrioritySlots,
  after_all_tier_minimum_assignment_slots: beforePrioritySlots - minimumReduction,
  before_all_tier_preferred_assignment_slots: beforePreferredSlots,
  after_all_tier_preferred_assignment_slots: beforePreferredSlots - preferredReduction,
  owner_crosswalk: newCredits,
  roster_crosswalk: rosterWithIds.sort((a, b) => a.rank - b.rank),
  unchanged_scope: { full_member_year_denominator: null, overall_completion_percentage: null, exact_v79_family_counts: null, unique_event_family_need: null },
  playability: 'Research-only. No player ballot, purchase, ceremony attendance, venue access or member-player relationship is assumed; no runtime event or save behavior is implemented.',
  runtime_changed: false,
  save_schema_changed: false,
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};

const matrixCheckpoint = {
  id: 'H791',
  scope: 'Use the directly inspected same-day ORICON 1–64 result table to map the 45 entries whose printed affiliation includes AKB to known 2012 member-years; add 40 owner links to the existing election topic and rebase only supported tier slots.',
  report: reportPath,
  qa_report: qaPath,
  machine_inventory: ownerCreditsPath,
  priority_budget: budgetPath,
  generator: 'scripts/research-h791-election-result-owner-credit.mjs',
  prewrite_manifest: `${backupRootRelative}/manifest.json`,
  source_url: source.url,
  event_id: eventId,
  all_group_result_rows_in_source: 64,
  AKB_affiliation_rows: rosterWithIds.length,
  new_member_event_rows: newCredits.length,
  existing_result_rows_updated: 5,
  new_member_year_rows: 0,
  new_event_families: 0,
  reused_event_families: 1,
  minimum_assignment_slot_reduction: minimumReduction,
  preferred_assignment_slot_reduction: preferredReduction,
  rows_crossing_minimum_target: rowsCrossingMinimum,
  by_tier: tierDeltas,
  all_tier_minimum_assignment_slots_before_after: [beforePrioritySlots, beforePrioritySlots - minimumReduction],
  all_tier_preferred_assignment_slots_before_after: [beforePreferredSlots, beforePreferredSlots - preferredReduction],
  full_member_year_denominator: null,
  unique_event_family_need: null,
  overall_completion_percentage: null,
  sources_added: 0,
  claims_added: 0,
  central_events_added: 0,
  runtime_moments_added: 0,
  new_playable_events: 0,
  playability_status: 'Research-only owner-topic crosswalk; ranking is not a stage attendance list and no runtime trigger was added.',
  runtime_verified: false,
  research_command: 'node scripts/research-h791-election-result-owner-credit.mjs',
  validation_result: 'Pending the single permitted R15 research validator; no gameplay/build/browser tests.',
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
matrix.research_budget_checkpoints.push(matrixCheckpoint);

const progressBlock = `<!-- H791-STATUS-BEGIN -->\n# H791｜2012第四回總選舉：把64名次表對回45條AKB人年\n\n- **基線 → 本輪新增：**H790後全已知最低差額1,666／偏好3,152格，unique event family need仍unknown → 直讀ORICON同日第4回總選舉1–64名次及刊載所屬 → 45條所屬含AKB的名次列與已知2012人年一對一對上；沿既有一個選舉family新增40個member-event owner links → 交叉算前最低差額${beforePrioritySlots}→${beforePrioritySlots - minimumReduction}、偏好${beforePreferredSlots}→${beforePreferredSlots - preferredReduction} → 等唯一允許的R15研究驗證後完成QA，再轉下一個有來源、能去重的2012題材。\n- **驗證界線：**總選名次表不等於武道館現場出席表；不推定玩家投票、購買或成員對玩家感情。完整人年分母、active v79 family數、overall completion與unique family gap維持unknown/null；研究內容不等於已可玩。0.90.0／v79／v43／schema1凍結。\n- **產物：**[H791研究稿](${reportPath})、[QA](${qaPath})、[owner JSON](${ownerCreditsPath})、[預算JSON](${budgetPath})、[prewrite SHA](${backupRootRelative}/manifest.json)。\n<!-- H791-STATUS-END -->\n\n`;
const prependStatus = (relativePath, block, startMarker, endMarker) => {
  const file = path.join(root, relativePath);
  const content = fs.readFileSync(file, 'utf8');
  const start = content.indexOf(startMarker);
  const end = content.indexOf(endMarker);
  const merged = start >= 0 && end > start ? `${content.slice(0, start)}${block}${content.slice(end + endMarker.length).replace(/^\s*\n/, '')}` : block + content;
  fs.writeFileSync(file, merged, 'utf8');
};
prependStatus('PROGRESS.md', progressBlock, '<!-- H791-STATUS-BEGIN -->', '<!-- H791-STATUS-END -->');
prependStatus('TASKS.md', `<!-- H791-TASKS-BEGIN -->\n# H791｜第四回選拔總選舉1–64名次表crosswalk\n\n- [x] 直讀ORICON同日結果表，整理排名與刊載Team標籤；只抽取45條帶AKB affiliation的結果，對到45個唯一已知2012人年身份。\n- [x] 以一個既有選舉topic新增40個成員owner links；5筆既有結果owner更新說明，不新增事件family或人年。\n- [x] 依5／8／3目標回算2012 tier及全局差額，不把owner assignment當新聞數。\n- [ ] 跑單一允許的R15研究validator並記錄與H790差異；不跑build/game/browser/unit/save/replay。\n- [ ] 後驗收更新來源／QA／handoff與postwrite SHA；` + '`runtime_verified=false`' + `。\n<!-- H791-TASKS-END -->\n\n`, '<!-- H791-TASKS-BEGIN -->', '<!-- H791-TASKS-END -->');

const report = `# H791｜2012年第4回選拔總選舉：名次表對照成員人年\n\n## 基線 → 新增 → 實際驗證 → 下一入口\n\nH790後owner-topic最低／偏好指派差額${beforePrioritySlots}／${beforePreferredSlots}格，2012全source event family去重需求unknown → 直讀ORICON於2012-06-06刊出的結果表，核名次、刊載團體與Team → 45名刊載所屬包含AKB的人員全部唯一對到已知2012 member-year列；對既有選舉family增加40個source-backed成員連結 → 本輪先完成40筆人工交叉檢查、腳本一致性與存檔；R15研究驗證待跑 → 完成驗證後沿2012既有大事件去重，不補 scheduled-only 出演名單。\n\n## 查到甚麼\n\n[ORICON同日報道](https://www.oricon.co.jp/news/2012628/full/)在2012-06-06 21:06刊出第4回AKB48選拔總選舉開票結果，直接列出1至64位、團體／Team標籤和票數。表內有45名結果的所屬標籤含AKB48；其中包括當時刊載為兼任的松井珠理奈與渡辺美優紀。這裡把「出現在結果表且標籤含AKB」當成公開競選結果參與，不把結果頁冒充武道館現場出席名單。\n\nAKB48官方歷屆結果頁已在既有來源AKB15-S64記錄，但目前直接頁面取用回傳503；本輪名次、姓名、所屬以可直接閱讀的同期ORICON逐行核對。前田敦子辭退候選的官方公告仍由既有AKB15-S66記錄，與6月結果分開，不推測辭退原因。\n\n## Owner crosswalk與實際差額\n\n| 範圍 | 增補的member-event rows | 新增event family | 最低格減少 | 偏好格減少 | 達最低線列增加 |\n|---|---:|---:|---:|---:|---:|\n| 歷代神8 | ${tierDeltas.historical_kami8.new_owner_links} | 0 | ${tierDeltas.historical_kami8.minimum_reduction} | ${tierDeltas.historical_kami8.preferred_reduction} | ${tierDeltas.historical_kami8.rows_crossing_minimum} |\n| 1–7期／1.5期 | ${tierDeltas.early_1_to_7_and_1_5.new_owner_links} | 0 | ${tierDeltas.early_1_to_7_and_1_5.minimum_reduction} | ${tierDeltas.early_1_to_7_and_1_5.preferred_reduction} | ${tierDeltas.early_1_to_7_and_1_5.rows_crossing_minimum} |\n| 其他已知路徑 | ${tierDeltas.general_member_year.new_owner_links} | 0 | ${tierDeltas.general_member_year.minimum_reduction} | ${tierDeltas.general_member_year.preferred_reduction} | ${tierDeltas.general_member_year.rows_crossing_minimum} |\n| **合計** | **${newCredits.length}** | **0** | **${minimumReduction}** | **${preferredReduction}** | **${rowsCrossingMinimum}** |\n\n另有5名最終結果owner原已在member-event表，本輪只把其名次／來源範圍註明清楚；前田敦子辭退仍是先前獨立公告列。這是同一張總選舉結果表支持40個玩家可關注的成員切入點，而不是40件獨立歷史新聞。來源不支持的其餘SKE／NMB／HKT單獨所屬結果沒有併進AKB member-year範圍。\n\n本輪令已知總差額最低${beforePrioritySlots}→${beforePrioritySlots - minimumReduction}，偏好${beforePreferredSlots}→${beforePreferredSlots - preferredReduction}。2012早期tier最低差額94→${budget.target_tiers.early_1_to_7_and_1_5.yearly_deficits['2012'].topic_assignment_slots_remaining}；歷代神8 21→${budget.target_tiers.historical_kami8.yearly_deficits['2012'].topic_assignment_slots_remaining}；其他tier 70→${budget.target_tiers.general_member_year.yearly_deficits['2012'].topic_assignment_slots_remaining}。差額只計owner-topic assignment，不是獨立事件或搜尋quota。\n\n## 可以轉成遊戲的方向（尚未實作）\n\n玩家可以在當日透過自己可接收的節目／娛樂新聞路徑得知名次；若受年齡、居住地、家中媒體、上課／輪班時間影響，可以只看到結果、沒有跟到直播、或事後才在報紙／網路討論串補看。選擇可以是投入一筆自己負擔得起的支持、只是記下名次、關心不同隊伍／成員、略過或事後回坑。這些是原創玩家處境，不代替史實，也不假設玩家投票、購買CD、在會場、或全體粉絲具有同一反應。研究稿沒有加runtime事件或存檔行為。\n\n## 驗收與保留限制\n\n- 新增member-event 40列、更新既有結果列5筆、central event與既有claim的範圍；新source／claim／event／member-year/runtime moment均0。\n- 45個名次owner都必須有唯一2012人年列；成員關係只限報道明示的2012 affiliation，不補正式加入／離開日期或連續在籍區間。\n- 唯一允許的研究檢查：\`node scripts/validate-r15-research.mjs\`。待結果寫入QA／handoff；不跑build、遊戲、browser、unit、simulation、save/load或replay。\n- growth-0.90.0／moments v79／members v43／save schema 1凍結；runtime_verified=false。\n- 詳見機器資料：[H791 owner crosswalk](${ownerCreditsPath})、[H791 known-row budget](${budgetPath})、[prewrite SHA](${backupRootRelative}/manifest.json)。\n`;
fs.writeFileSync(path.join(root, reportPath), report, 'utf8');
fs.writeFileSync(path.join(root, qaPath), `# H791 QA｜總選結果表owner crosswalk（研究資料）\n\n- ORICON同日來源逐行：1–64名，45條團體／Team標籤含AKB，45個唯一member ID、45/45唯一2012人年列。\n- 新member-event rows：${newCredits.length}；既有結果owner rows：5；新增source／claim／central event／member-year／runtime：0。\n- 獨立event family新增0，沿用一個2012選舉結果family；不能把45個owner links報成45個事件。\n- 指派格：最低${beforePrioritySlots}→${beforePrioritySlots - minimumReduction}；偏好${beforePreferredSlots}→${beforePreferredSlots - preferredReduction}；跨過最低線人年列${rowsCrossingMinimum}。\n- 來源只支持公開排名結果，不證明全部上台／現場出席、玩家投票、個人消費或普遍粉絲感受。\n- R15 research validator：pending；記錄實際exit、tuple比較與SHA後更新。\n- runtime_verified=false；不執行build/game/browser/unit/save/replay。\n- 冻結：growth-0.90.0 / moments v79 / members v43 / schema1。\n`, 'utf8');

writeJson('data/research/2026-10-25-akb-milestones/sources.json', sources);
writeJson('data/research/2026-10-25-akb-milestones/claims.json', claims);
writeJson('data/research/2026-10-25-akb-milestones/events.json', events);
writeJson('data/research/2026-10-25-akb-milestones/member-events.json', memberEvents);
writeJson('data/research/2026-10-25-member-chronology/member-year-coverage.json', coverage);
writeJson(ownerCreditsPath, ownerCreditRecord);
writeJson(budgetPath, budget);
writeJson('config/qa/history-interaction-matrix.json', matrix);

const result = {
  id: 'H791',
  source_result_rows: 64,
  AKB_affiliation_rows: rosterWithIds.length,
  unique_2012_member_year_matches: seenMemberIds.size,
  new_member_event_rows: newCredits.length,
  existing_result_rows_updated: existingFinalRows.length,
  unique_event_families_added: 0,
  minimum_assignment_slots_before_after: [beforePrioritySlots, beforePrioritySlots - minimumReduction],
  preferred_assignment_slots_before_after: [beforePreferredSlots, beforePreferredSlots - preferredReduction],
  rows_crossing_minimum_target: rowsCrossingMinimum,
  tier_deltas: tierDeltas,
  prewrite_manifest: `${backupRootRelative}/manifest.json`,
  validation: 'pending',
  runtime_changed: false,
  runtime_verified: false,
};
writeJson('output/h791/core-apply-result.json', result);
console.log(JSON.stringify(result, null, 2));
