import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };

const batch = 'H797';
const date = '2026-11-26';
const base = 'data/research/2026-10-25-akb-milestones/';
const sourcePath = base + 'sources.json';
const claimPath = base + 'claims.json';
const eventPath = base + 'events.json';
const memberEventPath = base + 'member-events.json';
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const previousBudgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h796.json';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h797.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h797.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';
const eventId = 'akb-2012-27th-single-gingham-check-first-week-chart-result';
const releaseEventId = 'akb-2012-27th-single-release-catalogue';
const electionEventId = 'akb-4th-senbatsu-election-results-2012-06-06';
const topic = 'akb_2012_gingham_check_first_week_chart_result';
const sourceId = 'AKB15-S2360';
const claimId = 'AKB15-C2354';
const preRoot = 'output/h797/prewrite-2026-11-26';
const reportPath = 'docs/research/akb-2012-gingham-check-first-week-sales-h797.md';
const qaPath = 'docs/qa/h797-report.md';

const touched = [sourcePath, claimPath, eventPath, memberEventPath, coveragePath, previousBudgetPath, matrixPath,
  'scripts/validate-r15-research.mjs', 'output/r15-summary.json', 'output/r15/research-validation.json',
  'output/h796/r15-current-after-h796.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'SOURCE_INVENTORY.md', 'README.md', 'docs/research/akb-2012-team-b-waiting-opening-as-run-h796.md',
  'docs/qa/h796-report.md'];
fs.mkdirSync(path.join(root, preRoot), { recursive: true });
const preManifest = preRoot + '/manifest.json';
if (!fs.existsSync(path.join(root, preManifest))) {
  const files = [];
  for (const rel of touched) {
    const file = path.join(root, rel);
    if (!fs.existsSync(file)) continue;
    fs.copyFileSync(file, path.join(root, preRoot, rel.replaceAll('/', '__')));
    files.push({ path: rel, bytes: fs.statSync(file).size, sha256: sha(file) });
  }
  write(preManifest, { id: 'H797-prewrite', created_at: date, file_count: files.length, files });
} else {
  const old = read(preManifest);
  assert(old.id === 'H797-prewrite', 'Unexpected H797 prewrite archive already exists.');
  for (const item of old.files) {
    const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
    assert(fs.existsSync(archived) && sha(archived) === item.sha256, 'H797 prewrite archive hash mismatch: ' + item.path);
  }
}

const sources = read(sourcePath);
const claims = read(claimPath);
const events = read(eventPath);
const memberEvents = read(memberEventPath);
const coverage = read(coveragePath);
const budget = read(previousBudgetPath);
const matrix = read(matrixPath);
assert(!sources.some((x) => x.id === sourceId) && !claims.some((x) => x.id === claimId) &&
  !events.some((x) => x.id === eventId) && !matrix.research_budget_checkpoints.some((x) => x.id === batch),
  'H797 identifiers or checkpoint already exist; stop and review before applying.');
assert(budget.id === 'H796' && budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1561 &&
  budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 3021,
  'H796 owner budget baseline changed; stop and review.');

const releaseEvent = events.find((x) => x.id === releaseEventId);
const electionEvent = events.find((x) => x.id === electionEventId);
assert(releaseEvent?.event_date === '2012-08-29' && releaseEvent.kind === 'official_catalogued_numbered_single_release' &&
  releaseEvent.source_ids.includes('AKB15-S2178') && releaseEvent.claim_ids.includes('AKB15-C2292'),
  'The existing 27th-single catalogue event is missing or changed.');
assert(electionEvent?.event_date === '2012-06-06' && electionEvent.member_names_ja.length >= 16 &&
  electionEvent.member_ids.length >= 16 && electionEvent.source_ids.includes('AKB15-S65'),
  'The directly reported fourth-election result table is missing or changed.');
const roster = electionEvent.member_names_ja.slice(0, 16);
const rosterIds = electionEvent.member_ids.slice(0, 16);
assert(roster.length === 16 && new Set(roster).size === 16 && new Set(rosterIds).size === 16 &&
  rosterIds.filter((x) => x.startsWith('akb-person:')).length === 15 && roster[1] === '渡辺麻友' &&
  rosterIds[1] === 'akb-candidate:g3-watanabe-mayu',
  'Expected the full source top-16 roster with 15 canonical identities and the existing unresolved Watanabe Mayu candidate.');

const beforeBaseline = {
  sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length,
  memberYears: coverage.member_years.length, memberYearRows2012: coverage.member_years.filter((x) => x.year === 2012).length,
};
const source = {
  id: sourceId,
  title: 'ORICON同期報道：「ギンガムチェック」初週118.2万枚與週間1位',
  url: 'https://www.oricon.co.jp/news/2016454/',
  published_at: '2012-09-04T04:00:00+09:00',
  publication_date_status: 'ORICON displays publication at 2012-09-04 04:00 JST; the chart is labelled 2012-09-10 weekly issue.',
  retrieved_at: date,
  source_level: 'B_contemporaneous_national_chart_report_directly_opened',
  observed_via: 'Directly opened ORICON contemporaneous report. It says the election-selected 16 sang the 27th single 「ギンガムチェック」, released August 29; it reports 1.182 million copies in the first week and No.1 on the September 10 weekly chart, and describes this as AKB48’s eighth consecutive and ninth overall million-selling single plus 大島優子’s first million as center. The report names the group size but not all 16 people; identities are mapped using the same-day fourth-election result table AKB15-S65. The numeric measure is an ORICON first-week chart figure, not shipments or lifetime sales.',
  claims: [claimId],
  retrieval_status: 'directly_opened_contemporaneous_chart_report',
  last_rechecked_at: date,
  content_sensitivity: 'public_group_chart_and_selection_metadata',
  rights_status: 'Factual metadata and concise paraphrase only; no article text, photo, artwork, lyrics, audio or video copied.',
};
const claim = {
  id: claimId,
  claim: 'ORICON同期報道於2012-09-04 04:00指出：2012-08-29發售的AKB48第27張單曲「ギンガムチェック」由第4回選拔總選舉的16人演唱，首週賣出118.2萬枚，登上2012-09-10付週間シングルランキング首位。該報道把它稱為AKB48連續第8作、累計第9作突破百萬銷量，並稱這是大島優子擔任Center的作品首次達百萬。ORICON同日結果表AKB15-S65提供選舉排名前16的姓名；官方目錄AKB15-S2178證明單曲編號及發售日。118.2萬枚是報道所列首週榜單數字，不等於唱片出貨量或最終累積銷量；不代表玩家購買、投票或到場。',
  source_ids: [sourceId, 'AKB15-S65', 'AKB15-S2178'],
  event_date: '2012-09-04',
  known_since: '2012-09-04',
  valid_from: null,
  valid_to: null,
  date_precision: 'ORICON article published September 4 at 04:00 JST; it reports the first-week figure and September 10 chart issue for the August 29 release.',
  verification_status: 'Directly inspected ORICON report and official discography list; the exact reported ranking figure and 16-person group context are cross-checked against the same-day ORICON election table for identities. Sales metric is explicitly first-week chart sales, not shipments or cumulative total.',
  claim_type: 'AKB48_SINGLE_FIRST_WEEK_CHART_MILESTONE',
  module: 'GROUP_DISCOGRAPHY_AND_OPTIONAL_FAN_DISCOVERY',
  content_sensitivity: 'Public group chart performance and member work metadata.',
  rights_status: 'Factual metadata and concise paraphrase only; no protected article text, photo, artwork, lyrics, audio or video copied.',
  scope: 'One public chart-news result linked to the existing 27th-single release event. The sixteen names are the first sixteen identities in the directly sourced 2012 election result order; fifteen resolve to canonical member IDs and one remains an existing unresolved candidate identity, so no new owner is invented for it. The article’s rounded first-week number is not a shipment or lifetime total. No player purchase, voting, exposure, attendance or member-private response is inferred.',
};
sources.push(source);
claims.push(claim);

const earlyLabels = new Set(['1期','1.5期','2期','3期','4期','5期','6期','7期']);
const kami8Names = new Set(budget.target_tiers.historical_kami8.members.map((x) => x.member_name_ja));
const tierFor = (row) => kami8Names.has(row.name_ja) ? 'historical_kami8' :
  (row.cohort_labels || []).some((x) => earlyLabels.has(x)) ? 'early_1_to_7_and_1_5' : 'general_member_year';
const creditRows = [];
const addedRows = [];
for (let i = 0; i < roster.length; i += 1) {
  const name = roster[i];
  const memberId = rosterIds[i];
  if (!memberId.startsWith('akb-person:')) continue;
  const years = coverage.member_years.filter((x) => x.member_id === memberId && x.name_ja === name && x.year === 2012);
  assert(years.length === 1, 'Expected one known 2012 member-year row for rank ' + (i + 1) + ' ' + name + '; got ' + years.length + '.');
  const y = years[0];
  assert(!y.counted_topic_ids.includes(topic) && !memberEvents.some((x) => x.member_id === memberId && x.topic_group === topic),
    'Duplicate H797 owner topic for ' + name + '.');
  const tierName = tierFor(y);
  const tier = budget.target_tiers[tierName];
  const beforeCount = y.counted_topic_count;
  const beforeMin = Math.max(0, tier.target_topics.minimum - beforeCount);
  const beforePref = Math.max(0, tier.target_topics.preferred - beforeCount);
  const rowId = 'akb15-member-h797-gingham-chart-2012-' + String(i + 1).padStart(2, '0');
  const row = {
    id: rowId,
    generation: y.generation,
    cohort: y.cohort_label,
    member_id: memberId,
    member_name_ja: name,
    event_date: '2012-08-29',
    known_since: '2012-09-04',
    kind: 'named_election_selected_member_on_27th_single_with_first_week_chart_result',
    topic_group: topic,
    related_event_id: eventId,
    related_event_ids: [eventId, releaseEventId, electionEventId],
    source_ids: [sourceId, 'AKB15-S65', 'AKB15-S2178'],
    claim_ids: [claimId, 'AKB15-C75', 'AKB15-C2292'],
    verification_status: 'The ORICON report identifies this as one of the 16 fourth-election-selected members who sang the 27th single; AKB15-S65 identifies the member in the ordered election results. The first-week sales figure applies to the group release, not to the individual.',
    content_sensitivity: 'public_group_release_and_chart_metadata; no private fan relationship inferred',
    member_year_counted: true,
    research_target_tier: tierName,
    participation_role: 'One of the first 16 Fourth General Election result-table members in the collectively reported selection for 「ギンガムチェック」; the chart result is a shared group metric.',
    date_precision: 'Single release 2012-08-29; ORICON report 2012-09-04; weekly chart issue 2012-09-10.',
    playability: 'research_only; a fictional player might notice the release, a later chart headline, or only a retrospective account according to age, region and media access. No purchase, vote, attendance or individual sales outcome is inferred; no runtime trigger is implemented.',
    scope_note: 'Sixteen member links support one shared single-and-chart story. Do not attribute the group’s 1.182 million first-week figure to an individual member or player. The election result, release date and chart report remain separate timeline facts.',
  };
  memberEvents.push(row);
  addedRows.push(row);
  y.counted_topic_ids.push(topic);
  y.counted_topic_ids.sort((a, b) => a.localeCompare(b));
  y.counted_topic_count += 1;
  const member = coverage.members.find((x) => x.id === memberId);
  assert(member, 'Missing canonical identity for ' + name + '.');
  member.event_count_by_verified_year = member.event_count_by_verified_year || {};
  member.event_count_by_verified_year['2012'] = (member.event_count_by_verified_year['2012'] || 0) + 1;
  member.member_event_candidates = member.member_event_candidates || [];
  member.member_event_candidates.push({ id: rowId, event_date: '2012-08-29', event_year: 2012, kind: row.kind,
    topic_group: topic, source_ids: row.source_ids, verification_status: row.verification_status, counted_toward_member_year_target: true });
  const budgetMember = tier.members.find((x) => x.member_name_ja === name);
  if (budgetMember) budgetMember.current_topic_assignments += 1;
  creditRows.push({ member_id: memberId, member_name_ja: name, rank: i + 1, row_id: rowId, cohort: y.cohort_label,
    target_tier: tierName, before_topic_count: beforeCount, after_topic_count: beforeCount + 1,
    before_minimum_slots: beforeMin, after_minimum_slots: Math.max(0, beforeMin - 1),
    before_preferred_slots: beforePref, after_preferred_slots: Math.max(0, beforePref - 1) });
}
assert(creditRows.length === 15 && new Set(creditRows.map((x) => x.member_id)).size === 15,
  'H797 requires fifteen unique canonical 2012 member-year owner links.');

const event = {
  id: eventId,
  generation: null,
  member_ids: rosterIds,
  member_names_ja: roster,
  event_date: '2012-09-04',
  known_since: '2012-09-04',
  date_precision: 'Public chart result was reported by ORICON on 2012-09-04 at 04:00 JST; the article labels the weekly ranking 2012-09-10付. The underlying single was released 2012-08-29.',
  kind: 'oricon_weekly_chart_report_first_week_sales_million_milestone',
  title: '「ギンガムチェック」初週118.2万枚、9/10付週間1位',
  source_ids: [sourceId, 'AKB15-S65', 'AKB15-S2178'],
  claim_ids: [claimId, 'AKB15-C75', 'AKB15-C2292'],
  topic_group: topic,
  verification_status: 'ORICON directly reports the 27th single by the 16 fourth-election-selected members sold 1.182 million copies in its first week and debuted at No.1 on the September 10 weekly ranking. The election result table supplies the ordered top-16 identities; the official catalogue confirms the title and August 29 release date.',
  actual_attendance: 'not_applicable; no player purchase, voting, listening, chart access or attendance is inferred',
  playability: 'research_only; a future scene may let the player see a chart headline, hear peers discuss it, encounter it later, defer or miss it according to age, region, work and media access. No runtime trigger is implemented.',
  chart_report_date: '2012-09-04',
  chart_issue_date: '2012-09-10',
  chart_type: 'ORICON weekly single chart, first-week reported sales',
  chart_rank: 1,
  reported_first_week_sales_units: 1182000,
  reported_first_week_sales_text: '118.2万枚',
  reported_million_seller_streak: { consecutive: 8, total: 9, as_reported_by_oricon: true },
  center_member_ja: '大島優子',
  center_track_million_first_for_member: true,
  release_event_id: releaseEventId,
  election_result_event_id: electionEventId,
  member_owner_count: addedRows.length,
  owner_members_not_mapped_due_unresolved_identity: ['渡辺麻友'],
  scope_note: 'This is the September 4 public chart report about the August 29 release, not the election event or release date itself. 118.2万 is ORICON’s reported first-week chart figure, not shipments or lifetime sales. The full 16-person source roster is preserved; fifteen canonical identities receive owner links and 渡辺麻友 remains under the existing unresolved candidate ID. No individual sales contribution, player purchase, vote, chart exposure, attendance or member-private response is inferred.',
  related_event_ids: [releaseEventId, electionEventId],
};
events.push(event);

const beforeMin = budget.known_member_year_rows.minimum_topic_assignment_slots_remaining;
const beforePref = budget.known_member_year_rows.preferred_topic_assignment_slots_remaining;
const minReduction = creditRows.filter((x) => x.before_minimum_slots > 0).length;
const prefReduction = creditRows.filter((x) => x.before_preferred_slots > 0).length;
const crossed = creditRows.filter((x) => x.before_minimum_slots === 1).length;
const byTier = {};
for (const x of creditRows) {
  const row = byTier[x.target_tier] || (byTier[x.target_tier] = { owner_links: 0, minimum_reduction: 0, preferred_reduction: 0, rows_crossing_minimum: 0 });
  row.owner_links += 1;
  if (x.before_minimum_slots > 0) row.minimum_reduction += 1;
  if (x.before_preferred_slots > 0) row.preferred_reduction += 1;
  if (x.before_minimum_slots === 1) row.rows_crossing_minimum += 1;
}
for (const [name, row] of Object.entries(byTier)) {
  const tier = budget.target_tiers[name];
  tier.minimum_topic_assignment_slots_remaining -= row.minimum_reduction;
  tier.preferred_topic_assignment_slots_remaining -= row.preferred_reduction;
  tier.rows_meeting_minimum += row.rows_crossing_minimum;
  tier.rows_below_minimum -= row.rows_crossing_minimum;
  tier.known_row_meeting_rate_percent = Number((tier.rows_meeting_minimum / tier.known_member_year_rows * 100).toFixed(1));
  for (const item of [tier.yearly_deficits['2012'], budget.yearly_rollup['2012'][name]]) {
    item.topic_assignment_slots_remaining -= row.minimum_reduction;
    item.rows_meeting_minimum += row.rows_crossing_minimum;
    item.rows_below_minimum -= row.rows_crossing_minimum;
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
budget.status = 'verified_oricon_first_week_chart_result_owner_crosswalk_research_only';
budget.sources.gingham_check_first_week_chart_result_owner_credit = ownerPath;
budget.newly_added_member_event_rows = creditRows.length;
budget.newly_added_member_year_rows = 0;
budget.newly_added_sources = 1;
budget.newly_added_claims = 1;
budget.newly_added_events = 1;
budget.playable_events_added = 0;
budget.next_entry = '先按2012來源已知重要作品、結果及成員名單盤點尚未成family的必納題材；每次先排除已索引的單曲／選舉／公演，再按真實未覆蓋owner-family缺額限量補來源。';
budget.validation = { status: 'pending_single_permitted_R15_research_validator', runtime_verified: false };

const owner = {
  schema: 1,
  id: 'H797-2012-gingham-check-first-week-chart-owner-credit',
  created_at: date,
  status: 'verified_contemporaneous_oricon_chart_report_and_2012_known_year_roster_crosswalk_research_only',
  event_id: eventId,
  release_event_id: releaseEventId,
  election_result_event_id: electionEventId,
  topic_group: topic,
  release_date: '2012-08-29',
  chart_report_date: '2012-09-04',
  chart_issue_date: '2012-09-10',
  source_ids: [sourceId, 'AKB15-S65', 'AKB15-S2178'],
  claim_id: claimId,
  source_statement: 'ORICON 2012-09-04 04:00 directly reports the 27th single’s 1.182 million first-week chart sales and No.1 weekly rank; the 2012-06-06 ORICON election table supplies the ordered top-16 names; the official catalogue supplies the release date.',
  reported_roster_count: 16,
  known_2012_member_year_rows: creditRows.length,
  reported_first_week_sales_units: 1182000,
  reported_first_week_sales_text: '118.2万枚',
  reported_chart_rank: 1,
  new_member_event_rows: creditRows.length,
  new_member_year_rows: 0,
  newly_added_sources: 1,
  newly_added_claims: 1,
  newly_added_events: 1,
  unique_event_families_added: 1,
  event_families_reused: 1,
  minimum_assignment_slot_reduction: minReduction,
  preferred_assignment_slot_reduction: prefReduction,
  rows_crossing_minimum_target: crossed,
  by_tier: byTier,
  before_all_tier_minimum_assignment_slots: beforeMin,
  after_all_tier_minimum_assignment_slots: beforeMin - minReduction,
  before_all_tier_preferred_assignment_slots: beforePref,
  after_all_tier_preferred_assignment_slots: beforePref - prefReduction,
  owner_crosswalk: creditRows,
  source_roster: roster.map((member_name_ja, i) => ({ rank: i + 1, member_name_ja, member_id: rosterIds[i], owner_mapped: rosterIds[i].startsWith('akb-person:') })),
  roster_names_without_canonical_owner_mapping: ['渡辺麻友'],
  temporal_scope: '2012-06-06 election results / 2012-08-29 single release / 2012-09-04 chart report / 2012-09-10 chart issue are separate dates.',
  sales_scope: 'ORICON-reported first-week chart sales only; not shipments, a lifetime total, individual member attribution or player purchases.',
  unchanged_scope: { complete_member_year_denominator: null, full_member_year_denominator: null, exact_v79_event_family_gap: null, unique_event_family_need: null, overall_completion_percent: null },
  runtime_changed: false,
  save_schema_changed: false,
  runtime_verified: false,
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
const checkpoint = {
  id: batch,
  scope: 'Add ORICON’s 2012-09-04 first-week chart result for the 2012-08-29 27th single 「ギンガムチェック」; map only the 16 election-selected members from the same-day result table to known 2012 member-years and preserve first-week/chart/release dates separately.',
  report: reportPath,
  qa_report: qaPath,
  machine_inventory: ownerPath,
  priority_budget: budgetPath,
  generator: 'scripts/research-h797-gingham-check-first-week-sales-crosswalk.mjs',
  prewrite_manifest: preManifest,
  source_url: source.url,
  event_id: eventId,
  release_event_id: releaseEventId,
  reported_roster_count: 16,
  known_2012_member_year_rows: creditRows.length,
  reported_first_week_sales_units: 1182000,
  new_member_event_rows: creditRows.length,
  new_member_year_rows: 0,
  new_event_families: 1,
  event_families_reused: 1,
  minimum_assignment_slot_reduction: minReduction,
  preferred_assignment_slot_reduction: prefReduction,
  rows_crossing_minimum_target: crossed,
  by_tier: byTier,
  all_tier_minimum_assignment_slots_before_after: [beforeMin, beforeMin - minReduction],
  all_tier_preferred_assignment_slots_before_after: [beforePref, beforePref - prefReduction],
  full_member_year_denominator: null,
  unique_event_family_need: null,
  overall_completion_percentage: null,
  sources_added: 1,
  claims_added: 1,
  central_events_added: 1,
  playable_events_added: 0,
  runtime_verified: false,
  research_command: 'node scripts/research-h797-gingham-check-first-week-sales-crosswalk.mjs',
  validation_result: 'Pending the single permitted R15 research validator; no build/game/browser tests.',
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
matrix.research_budget_checkpoints.push(checkpoint);

write(sourcePath, sources);
write(claimPath, claims);
write(eventPath, events);
write(memberEventPath, memberEvents);
write(coveragePath, coverage);
write(ownerPath, owner);
write(budgetPath, budget);
write(matrixPath, matrix);
console.log(JSON.stringify({ id: batch, baseline: beforeBaseline,
  added: { sources: 1, claims: 1, central_events: 1, owner_rows: addedRows.length, member_year_rows: 0 },
  reported_roster: roster.length, reported_first_week_sales: '118.2万枚',
  minimum_gap: [beforeMin, beforeMin - minReduction], preferred_gap: [beforePref, beforePref - prefReduction],
  rows_crossing_minimum: crossed, by_tier: byTier, full_denominator: null, runtime_verified: false,
  prewrite_files: read(preManifest).file_count }, null, 2));
