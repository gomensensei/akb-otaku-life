import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };

const batch = 'H798';
const date = '2026-11-26';
const base = 'data/research/2026-10-25-akb-milestones/';
const sourcePath = base + 'sources.json';
const claimPath = base + 'claims.json';
const eventPath = base + 'events.json';
const memberEventPath = base + 'member-events.json';
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const priorBudgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h797.json';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h798.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h798.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const reportPath = 'docs/research/akb-2012-uza-chart-sales-milestone-h798.md';
const qaPath = 'docs/qa/h798-report.md';
const preRoot = 'output/h798/prewrite-2026-11-26';
const eventId = 'akb-2012-uza-first-week-oricon-result-as-reported';
const sourceId = 'AKB15-S681';
const claimId = 'AKB15-C2355';
const topic = 'akb_2012_uza_first_week_chart_and_group_sales_milestone';
const releaseId = 'akb-2012-uza-release-formats-and-new-team-couplings';
const selectionId = 'akb-2012-uza-first-live-performance-and-double-center';

const touched = [sourcePath, claimPath, eventPath, memberEventPath, coveragePath, priorBudgetPath, matrixPath,
  'scripts/validate-r15-research.mjs', 'output/r15-summary.json', 'output/r15/research-validation.json',
  'output/h797/r15-current-after-h797.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'SOURCE_INVENTORY.md', 'README.md', 'docs/research/akb-2012-gingham-check-first-week-sales-h797.md',
  'docs/qa/h797-report.md', 'output/h797/postwrite-2026-11-26/manifest.json'];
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
  write(preManifest, { id: 'H798-prewrite', created_at: date, file_count: files.length, files });
} else {
  const old = read(preManifest);
  assert(old.id === 'H798-prewrite', 'Unexpected H798 prewrite archive already exists.');
  for (const item of old.files) {
    const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
    assert(fs.existsSync(archived) && sha(archived) === item.sha256, 'H798 prewrite archive hash mismatch: ' + item.path);
  }
}

const sources = read(sourcePath);
const claims = read(claimPath);
const events = read(eventPath);
const memberEvents = read(memberEventPath);
const coverage = read(coveragePath);
const budget = read(priorBudgetPath);
const matrix = read(matrixPath);
assert(budget.id === 'H797' && budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1561 &&
  budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 3021, 'H797 owner-budget baseline changed; stop and review.');
assert(!claims.some((x) => x.id === claimId) && !matrix.research_budget_checkpoints.some((x) => x.id === batch), 'H798 claim or checkpoint already exists; stop and review.');

const source = sources.find((x) => x.id === sourceId);
const event = events.find((x) => x.id === eventId);
const selection = events.find((x) => x.id === selectionId);
const release = events.find((x) => x.id === releaseId);
assert(source?.url === 'https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20121106-1042968.html' &&
  event?.event_date === '2012-11-05/2012-11-06' && event.claim_ids.includes('AKB15-C675') &&
  selection?.member_names_ja.length === 13 && selection.member_ids.length === 13 && release?.event_date === '2012-10-31',
  'Existing UZA chart, selection and release records are missing or changed.');
const roster = selection.member_names_ja.map((member_name_ja, i) => ({ member_name_ja, member_id: selection.member_ids[i] }));
const canonical = roster.filter((x) => x.member_id.startsWith('akb-person:'));
assert(canonical.length === 12 && roster.filter((x) => x.member_id === 'akb-candidate:g3-watanabe-mayu').length === 1,
  'Expected 12 canonical AKB owner identities and the preserved unresolved Watanabe candidate.');

const before = { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length,
  knownMemberYears: coverage.member_years.length };
const existingTopic = memberEvents.filter((x) => x.topic_group === topic);
assert(existingTopic.length === 0 && !event.topic_group && !memberEvents.some((x) => x.id.startsWith('akb15-member-h798-')), 'H798 owner topic or event topic is already assigned; stop and review.');
const newClaim = {
  id: claimId,
  claim: '日刊スポーツ2012-11-06同期報道轉述Oricon週榜：「UZA」於11月5日登上週間第一，發售初週112.9萬枚，為AKB48連續第15作週榜首位。報道另稱截至該榜，AKB48 29張入榜單曲合計1,759.7萬枚、11張入榜專輯合計270.3萬枚，合計2,030萬枚，超過SPEED的1,954.6萬枚並成為女性團體歷代第一；該篇將此列為女性團體首次突破單曲與專輯總銷量2,000萬枚。報道並稱單曲百萬自「桜の木になろう」起連續9作、合計第10作，將2,000萬總銷及第10張百萬單曲描述為女性藝人史上首次。以上均為同期新聞轉述的榜單／累計統計口徑，不等於出貨量、個人購買、個別成員銷量或每位粉絲均知情。',
  source_ids: [sourceId, 'AKB15-S673', 'AKB15-S2356', 'AKB15-S2357'],
  event_date: '2012-11-05/2012-11-06', known_since: '2012-11-06', valid_from: null, valid_to: null,
  date_precision: 'The article is dated 2012-11-06 07:19; it says the weekly rank was learned on Nov 5 and reports a first-week figure for the Oct 31 release. The data spans the weekly chart report, publication and running-catalogue snapshot as separate claims.',
  verification_status: 'Directly re-opened contemporaneous Nikkan Sports article; its reported Oricon first-week/week-rank and cumulative catalogue figures are attributed to that report. UZA performer names are cross-referenced through the existing contemporary first-performance selection record; the chart article itself names the double centers rather than all performers.',
  claim_type: 'AKB48_SINGLE_AND_CATALOGUE_CHART_MILESTONES', module: 'GROUP_DISCOGRAPHY_AND_OPTIONAL_FAN_DISCOVERY',
  content_sensitivity: 'Public chart and sales-history metadata.',
  rights_status: 'Factual metadata and concise paraphrase only; no article text, photo, artwork, lyrics, audio or video copied.',
  scope: 'One shared UZA chart-report event family. 112.9万 and the catalogue totals are the newspaper’s reported chart-sales figures, not certified shipment totals or individual attribution. 12 canonical members in the previously sourced 13-person AKB-specific lineup are linked as group performers; the existing unresolved 渡辺麻友 candidate remains unmapped. No purchase, fandom, listening, chart exposure, attendance or private member response is inferred.',
};
claims.push(newClaim);
source.last_rechecked_at = date;
source.retrieval_status = 'directly_reopened_contemporaneous_chart_report';
source.observed_via = 'Re-opened the contemporaneous Nikkan Sports article. It reports UZA first-week sales of 1.129 million and weekly No.1; it gives a combined 20.30 million singles-and-albums chart total (29 singles / 17.597 million plus 11 albums / 2.703 million), compares SPEED at 19.546 million, and reports group/artist historical milestones. These are attributed press/Oricon chart figures, not shipments or individual sales. Existing UZA selection sources provide the named 13-person AKB-specific roster subset; the article itself does not list the full roster.';
source.claims = [...new Set([...(source.claims || []), claimId])];
const rosterRows = [];
const ownerRows = [];
const earlyLabels = new Set(['1期','1.5期','2期','3期','4期','5期','6期','7期']);
const kami8Names = new Set(budget.target_tiers.historical_kami8.members.map((x) => x.member_name_ja));
const tierFor = (row) => kami8Names.has(row.name_ja) ? 'historical_kami8' :
  (row.cohort_labels || []).some((x) => earlyLabels.has(x)) ? 'early_1_to_7_and_1_5' : 'general_member_year';
for (let i = 0; i < roster.length; i += 1) {
  const member = roster[i];
  const yearRows = coverage.member_years.filter((x) => x.member_id === member.member_id && x.name_ja === member.member_name_ja && x.year === 2012);
  if (!member.member_id.startsWith('akb-person:')) {
    rosterRows.push({ ...member, owner_mapped: false, reason: 'existing unresolved candidate; no canonical member-year ownership assigned' });
    continue;
  }
  assert(yearRows.length === 1, 'Expected one known 2012 member-year row for ' + member.member_name_ja + '; got ' + yearRows.length + '.');
  const y = yearRows[0];
  assert(!y.counted_topic_ids.includes(topic) && !memberEvents.some((x) => x.member_id === member.member_id && x.topic_group === topic), 'Duplicate H798 owner topic: ' + member.member_name_ja);
  const targetTier = tierFor(y);
  const tier = budget.target_tiers[targetTier];
  const beforeCount = y.counted_topic_count;
  const beforeMin = Math.max(0, tier.target_topics.minimum - beforeCount);
  const beforePref = Math.max(0, tier.target_topics.preferred - beforeCount);
  const rowId = `akb15-member-h798-uza-chart-2012-${member.member_id.slice('akb-person:'.length)}`;
  const row = {
    id: rowId, generation: y.generation, cohort: y.cohort_label, member_id: member.member_id, member_name_ja: member.member_name_ja,
    event_date: '2012-11-05/2012-11-06', known_since: '2012-11-06', kind: 'named_uza_single_performer_on_shared_first_week_and_catalogue_chart_report',
    topic_group: topic, related_event_id: eventId, related_event_ids: [eventId, releaseId, selectionId],
    source_ids: [sourceId, 'AKB15-S673', 'AKB15-S2356', 'AKB15-S2357'], claim_ids: [claimId, 'AKB15-C675', 'AKB15-C667', 'AKB15-C2351'],
    verification_status: 'The chart figure is a group-level UZA/AKB48 result from the contemporaneous Nikkan Sports report. The member is among the canonical identities in the existing contemporaneous UZA selection/as-run record; no individual unit sales are assigned.',
    content_sensitivity: 'public_group_chart_and_single_selection_metadata; no private fan relationship inferred', member_year_counted: true,
    research_target_tier: targetTier, participation_role: 'One of the twelve canonical identities in the existing thirteen-person AKB-specific selection record linked to the single; the reported chart and catalogue sales are group figures.',
    date_precision: 'UZA release 2012-10-31; reported ranking learned 2012-11-05; Nikkan Sports publication 2012-11-06.',
    playability: 'research_only; a future player may see a chart headline, encounter the combined catalogue milestone later, hear a peer discussion, defer or miss it according to age, region, work and media access. No purchase, personal sales, chart awareness, attendance or individual contribution is inferred; no runtime trigger is implemented.',
    scope_note: 'One shared group chart-history topic, not one story per member. Do not attribute the group’s 1.129 million first-week or 20.30 million combined catalogue chart figures to an individual member or player.',
  };
  memberEvents.push(row);
  y.counted_topic_ids.push(topic);
  y.counted_topic_ids.sort((a, b) => a.localeCompare(b));
  y.counted_topic_count += 1;
  const coverageMember = coverage.members.find((x) => x.id === member.member_id);
  assert(coverageMember, 'Missing canonical identity for ' + member.member_name_ja + '.');
  coverageMember.event_count_by_verified_year = coverageMember.event_count_by_verified_year || {};
  coverageMember.event_count_by_verified_year['2012'] = (coverageMember.event_count_by_verified_year['2012'] || 0) + 1;
  coverageMember.member_event_candidates = coverageMember.member_event_candidates || [];
  coverageMember.member_event_candidates.push({ id: rowId, event_date: row.event_date, event_year: 2012, kind: row.kind,
    topic_group: topic, source_ids: row.source_ids, verification_status: row.verification_status, counted_toward_member_year_target: true });
  const budgetMember = tier.members.find((x) => x.member_name_ja === member.member_name_ja);
  if (budgetMember) budgetMember.current_topic_assignments += 1;
  const ownerRow = { member_id: member.member_id, member_name_ja: member.member_name_ja, row_id: rowId, cohort: y.cohort_label,
    target_tier: targetTier, before_topic_count: beforeCount, after_topic_count: beforeCount + 1,
    before_minimum_slots: beforeMin, after_minimum_slots: Math.max(0, beforeMin - 1),
    before_preferred_slots: beforePref, after_preferred_slots: Math.max(0, beforePref - 1) };
  rosterRows.push({ ...member, owner_mapped: true });
  ownerRows.push(ownerRow);
}
assert(ownerRows.length === 12 && rosterRows.length === 13, 'H798 must add twelve canonical owners from thirteen named AKB-specific roster entries.');

event.source_ids = [...new Set([...(event.source_ids || []), 'AKB15-S673', 'AKB15-S2356', 'AKB15-S2357'])];
event.claim_ids = [...new Set([...(event.claim_ids || []), claimId, 'AKB15-C667', 'AKB15-C2351'])];
event.reported_first_week_sales_units = 1129000;
event.reported_first_week_sales_text = '112.9万枚';
event.reported_weekly_rank = 1;
event.reported_rank_learned_date = '2012-11-05';
event.reported_million_single_streak = { consecutive: 9, total: 10, as_reported_in_nikkan_sports: true, starting_single: '桜の木になろう' };
event.reported_combined_catalogue_sales_units = 20300000;
event.reported_combined_catalogue_sales_text = '2,030万枚';
event.reported_catalogue_composition = { singles_count: 29, singles_units: 17597000, albums_count: 11, albums_units: 2703000 };
event.reported_sister_group_comparison = { group: 'SPEED', units: 19546000, surpassed_as_reported: true };
event.group_milestone_note = 'Nikkan Sports reports this as the first female group to exceed 20 million combined singles/albums chart sales; it describes both the 20-million total and tenth million-selling single as historical firsts for female artists. Preserve as the newspaper’s attributed chart-history framing.';
event.member_owner_count = ownerRows.length;
event.unresolved_owner_candidates = ['渡辺麻友'];
event.scope_note = (event.scope_note || '') + ' H798 adds a source-backed owner crosswalk from the existing 13-person AKB-specific UZA selection record: 12 canonical known-year members are linked, and 渡辺麻友 remains an unresolved candidate. All sales totals remain shared reported Oricon chart figures; no individual member or player purchase/sales is inferred.';

const beforeMin = budget.known_member_year_rows.minimum_topic_assignment_slots_remaining;
const beforePref = budget.known_member_year_rows.preferred_topic_assignment_slots_remaining;
const minReduction = ownerRows.filter((x) => x.before_minimum_slots > 0).length;
const prefReduction = ownerRows.filter((x) => x.before_preferred_slots > 0).length;
const crossed = ownerRows.filter((x) => x.before_minimum_slots === 1).length;
const byTier = {};
for (const x of ownerRows) {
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
budget.known_member_year_rows.unique_member_topic_group_assignments += ownerRows.length;
budget.bounded_candidate_context.indexed_unique_member_topic_group_assignments += ownerRows.length;
budget.id = batch;
budget.as_of = date;
budget.status = 'verified_reopened_nikkan_sports_oricon_chart_and_existing_uza_owner_crosswalk_research_only';
budget.sources.uza_first_week_and_catalogue_chart_result_owner_credit = ownerPath;
budget.newly_added_member_event_rows = ownerRows.length;
budget.newly_added_member_year_rows = 0;
budget.newly_added_sources = 0;
budget.newly_added_claims = 1;
budget.newly_added_events = 0;
budget.reused_group_events = 1;
budget.playable_events_added = 0;
budget.next_entry = '2012既有單曲chart結果的第一輪交叉核對已找到UZA這條遺漏owner關聯並沿用原事件；下一步改按已去重的年度作品目錄核對仍欠的其他年代與題材，不重複擴張同一首歌的銷量快訊。';
budget.validation = { status: 'pending_single_permitted_R15_research_validator', runtime_verified: false };

const owner = {
  schema: 1, id: 'H798-2012-uza-chart-sales-milestone-owner-credit', created_at: date,
  status: 'verified_reopened_nikkan_sports_oricon_chart_and_existing_uza_owner_crosswalk_research_only',
  event_id: eventId, release_event_id: releaseId, selection_event_id: selectionId, topic_group: topic,
  source_ids: [sourceId, 'AKB15-S673', 'AKB15-S2356', 'AKB15-S2357'], claim_id: claimId, existing_chart_claim_id: 'AKB15-C675',
  report_date: '2012-11-06', ranking_learned_date: '2012-11-05', release_date: '2012-10-31',
  reported_roster_count: 16, akb_selection_roster_rows: rosterRows.length, known_2012_member_year_rows: ownerRows.length,
  reported_first_week_sales_units: 1129000, reported_first_week_sales_text: '112.9万枚',
  reported_combined_catalogue_sales_units: 20300000, reported_combined_catalogue_sales_text: '2,030万枚',
  new_member_event_rows: ownerRows.length, new_member_year_rows: 0, newly_added_sources: 0, newly_added_claims: 1,
  newly_added_events: 0, unique_event_families_added: 0, event_families_reused: 1,
  minimum_assignment_slot_reduction: minReduction, preferred_assignment_slot_reduction: prefReduction,
  rows_crossing_minimum_target: crossed, by_tier: byTier,
  before_all_tier_minimum_assignment_slots: beforeMin, after_all_tier_minimum_assignment_slots: beforeMin - minReduction,
  before_all_tier_preferred_assignment_slots: beforePref, after_all_tier_preferred_assignment_slots: beforePref - prefReduction,
  source_roster: rosterRows, owner_crosswalk: ownerRows,
  unmapped: [{ name_ja: '渡辺麻友', existing_id: 'akb-candidate:g3-watanabe-mayu', reason: 'identity remains an unresolved candidate in the canonical index; do not promote from this topic' }],
  reporting_scope: 'All sales quantities and historical-rank framing are attributed to the contemporaneous Nikkan Sports report’s Oricon chart account. They are not shipments, individual member sales, an audited lifetime total, or evidence of player purchases/awareness.',
  unchanged_scope: { complete_member_year_denominator: null, full_member_year_denominator: null, exact_v79_event_family_gap: null, unique_event_family_need: null, overall_completion_percent: null },
  runtime_changed: false, save_schema_changed: false, runtime_verified: false,
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
const checkpoint = {
  id: batch, scope: 'Enrich the existing 2012-11-05/06 UZA Oricon chart-result event with Nikkan Sports-reported group catalogue milestones and map the existing 13-person AKB-specific selection subset to canonical known 2012 member-years; preserve the unresolved 渡辺麻友 candidate.',
  report: reportPath, qa_report: qaPath, machine_inventory: ownerPath, priority_budget: budgetPath,
  generator: 'scripts/research-h798-uza-sales-milestone-owner-crosswalk.mjs', prewrite_manifest: preManifest,
  source_url: source.url, event_id: eventId, release_event_id: releaseId, selection_event_id: selectionId,
  reported_roster_count: 16, known_2012_member_year_rows: ownerRows.length, reported_first_week_sales_units: 1129000,
  reported_combined_catalogue_sales_units: 20300000, new_member_event_rows: ownerRows.length, new_member_year_rows: 0,
  new_event_families: 0, reused_event_families: 1, minimum_assignment_slot_reduction: minReduction,
  preferred_assignment_slot_reduction: prefReduction, rows_crossing_minimum_target: crossed,
  by_tier: byTier, all_tier_minimum_assignment_slots_before_after: [beforeMin, beforeMin - minReduction],
  all_tier_preferred_assignment_slots_before_after: [beforePref, beforePref - prefReduction],
  full_member_year_denominator: null, unique_event_family_need: null, overall_completion_percentage: null,
  sources_added: 0, claims_added: 1, central_events_added: 0, playable_events_added: 0,
  runtime_verified: false, research_command: 'node scripts/research-h798-uza-sales-milestone-owner-crosswalk.mjs',
  validation_result: 'Pending the single permitted R15 research validator; no build/game/browser tests.',
  frozen_boundary: 'growth-0.90.0 / moments v79 / members v43 / save schema 1',
};
matrix.research_budget_checkpoints.push(checkpoint);

write(sourcePath, sources); write(claimPath, claims); write(eventPath, events); write(memberEventPath, memberEvents);
write(coveragePath, coverage); write(ownerPath, owner); write(budgetPath, budget); write(matrixPath, matrix);
console.log(JSON.stringify({ id: batch, baseline: before, added: { sources: 0, claims: 1, central_events: 0, reused_events: 1, owner_rows: ownerRows.length, member_year_rows: 0 },
  source_first_week: '112.9万枚', reported_combined_catalogue: '2,030万枚', roster: { reported: 16, AKB_specific_subset: rosterRows.length, canonical_owners: ownerRows.length, unresolved: ['渡辺麻友'] },
  minimum_gap: [beforeMin, beforeMin - minReduction], preferred_gap: [beforePref, beforePref - prefReduction], rows_crossing_minimum: crossed,
  by_tier: byTier, full_denominator: null, runtime_verified: false, prewrite_files: read(preManifest).file_count }, null, 2));
