import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const id = 'H867';
const eventId = 'akb-2006-team-a-2nd-stage-recording-cast';
const topicId = '2006_team_a_2nd_stage_recording_cast';
const names = ['浦野一美', '折井あゆみ', '川崎希', '駒谷仁美', '佐藤由加理', '平嶋夏海', '星野みちる', '増山加弥乃', '渡邊志穂'];
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => {
  const target = path.join(root, file);
  const temporary = target + '.h867-tmp';
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(temporary, target);
};
const need = (condition, message) => { if (!condition) throw new Error(message); };

const coverage = read(chronology + '/member-year-coverage.json');
const census = read(chronology + '/member-year-priority-census-h784.json');
const h826 = read(chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json');
const h766 = read(chronology + '/member-year-overlay-rebase-h766.json');
const priorCrosswalks = ['h828', 'h829', 'h830', 'h831', 'h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866']
  .map((n) => read(chronology + '/member-year-owner-topic-crosswalk-' + n + '.json'));
const h860 = read(chronology + '/member-year-owner-topic-crosswalk-h860.json');
const h861 = read(chronology + '/member-year-owner-topic-opportunity-scan-h861.json');
const tiers = read(milestones + '/member-priority-tiers.json');
const sources = read(milestones + '/sources.json');
const claims = read(milestones + '/claims.json');
const events = read(milestones + '/events.json');
const memberEvents = read(milestones + '/member-events.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const crosswalkFile = chronology + '/member-year-owner-topic-crosswalk-h867.json';
const saved = fs.existsSync(path.join(root, crosswalkFile)) ? read(crosswalkFile) : null;
const matrixRows = matrix.rows.filter((row) => row.id === id);
const event = events.find((row) => row.id === eventId);
const targetRows = memberEvents.filter((row) => row.related_event_id === eventId && names.includes(row.member_name_ja));
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));

if (saved || matrixRows.length) {
  need(saved?.id === id && matrixRows.length === 1 && targetRows.length === names.length && targetRows.every((row) => row.member_year_counted),
    'H867 partial state detected; inspect crosswalk, owner rows and matrix before writing.');
  need(saved.counts.unique_owner_topic_links_added === 9 && saved.counts.floor_crossings === 0 &&
    saved.after.rows_meeting_floor === 765 && saved.after.minimum_assignment_gap_slots === 1260 &&
    saved.after.preferred_assignment_gap_slots === 2621,
    'Saved H867 rollup drift.');
  console.log(JSON.stringify({ id, status: 'already_applied_read_only_verified', owner_topic_links: 9,
    floor_crossings: 0, known_rows_meeting_floor: '765/1412', minimum_gap: 1260, preferred_gap: 2621, no_rewrite: true }, null, 2));
  process.exit(0);
}

need(event?.event_date === '2006-04-15/2006-08-11' && event.member_ids?.length === 20 &&
  event.source_ids?.includes('AKB15-S309') && event.claim_ids?.includes('AKB15-C286'),
  'Existing Team A 2nd stage archive event changed.');
need(targetRows.length === names.length && targetRows.every((row) => !row.member_year_counted &&
  row.topic_group === topicId && row.event_date === event.event_date && row.source_ids.includes('AKB15-S309') && row.claim_ids.includes('AKB15-C286')),
  'Expected nine existing uncounted named recording-credit rows with the archive source and claim.');
need(matrix.counts.rows === 646 && matrix.counts.checks === 644 && matrix.counts.reference_study_only === 33 &&
  matrix.counts.runtime_verified_contracts === 0 && matrix.counts.code_wired_unverified === 20,
  'History matrix baseline changed: ' + JSON.stringify(matrix.counts));
need(matrixRows.length === 0, 'H867 history-matrix row already exists.');
need(sourceById.get('AKB15-S309')?.url === 'https://www.akb48.co.jp/studio_recordings_collection/a2/index.php',
  'AKB15-S309 URL changed; review source mapping.');
need(claimById.get('AKB15-C286')?.source_ids?.includes('AKB15-S309') &&
  claimById.get('AKB15-C286')?.verification_status === 'verified_official_stage_period_and_recording_cast',
  'AKB15-C286 is no longer the expected official stage-period/recording-cast claim.');

const memberYears = new Map(coverage.member_years.map((row) => [row.member_id + '@' + row.year, row]));
const topics = new Map();
const addTopic = (memberId, year, topic) => {
  const key = memberId + '@' + year;
  if (!topics.has(key)) topics.set(key, new Set());
  topics.get(key).add(topic);
};
for (const row of census.complete_rows) for (const topic of row.counted_topic_group_ids || []) addTopic(row.member_id, row.year, topic);
for (const row of coverage.member_years) for (const topic of row.counted_topic_ids || []) addTopic(row.member_id, row.year, topic);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const crosswalk of priorCrosswalks) for (const row of crosswalk.owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h766.links) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h860.added_owner_credits) {
  const [memberId, year] = row.member_year_id.split('@');
  addTopic(memberId, Number(year), row.topic_id);
}
for (const row of h861.projected_new_owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => kami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const rollup = () => {
  let meeting = 0;
  let minimumGap = 0;
  let preferredGap = 0;
  for (const [key, row] of memberYears) {
    const count = topics.get(key)?.size || 0;
    const floor = floorFor(row);
    if (count >= floor) meeting += 1;
    minimumGap += Math.max(0, floor - count);
    preferredGap += Math.max(0, Math.max(5, floor) - count);
  }
  return { rows: memberYears.size, rows_meeting_floor: meeting, rows_below_floor: memberYears.size - meeting,
    minimum_assignment_gap_slots: minimumGap, preferred_assignment_gap_slots: preferredGap,
    known_row_meeting_rate_percent: Number(((meeting / memberYears.size) * 100).toFixed(1)) };
};

const before = rollup();
need(before.rows === 1412 && before.rows_meeting_floor === 765 && before.minimum_assignment_gap_slots === 1269 &&
  before.preferred_assignment_gap_slots === 2630,
  'H866 effective owner union baseline changed: ' + JSON.stringify(before));
const credits = [];
for (const name of names) {
  const record = targetRows.find((row) => row.member_name_ja === name);
  const key = record.member_id + '@2006';
  const memberYear = memberYears.get(key);
  need(memberYear?.name_ja === name && memberYear.year === 2006 && memberYear.cohort_label === '1期',
    'Missing exact 2006 first-generation member-year join for ' + name);
  need(['AKB15-S524', 'AKB15-S1284'].some((sourceId) => memberYear.interval_source_ids?.includes(sourceId)),
    'No independent dated 2006 activity evidence is retained for ' + name);
  const existing = topics.get(key) || new Set();
  need(!existing.has(topicId), 'Duplicate owner topic already present for ' + name);
  credits.push({ member_id: record.member_id, member_year_id: key, year: 2006, name_ja: name,
    cohort_label: memberYear.cohort_label, existing_topic_count: existing.size, target_floor: floorFor(memberYear),
    topic_id: topicId, event_family_id: eventId, source_ids: ['AKB15-S309'], claim_ids: ['AKB15-C286'],
    counted_scope: 'One shared official recording-cast credit for Team A 2nd stage「会いたかった」within the archived 2006-04-15 to 2006-08-11 stage period. This is not a night-by-night cast, an individual highlight, a recording-session date, or proof of attendance at every show.' });
}
need(credits.length === 9 && new Set(credits.map((row) => row.member_id)).size === 9 && credits.every((row) => row.existing_topic_count < row.target_floor),
  'H867 must add nine unique under-floor owner links only.');
for (const row of credits) addTopic(row.member_id, row.year, row.topic_id);
const after = rollup();
const crossings = credits.filter((row) => row.existing_topic_count < row.target_floor && row.existing_topic_count + 1 >= row.target_floor);
need(crossings.length === 0 && after.rows_meeting_floor === 765 && after.rows_below_floor === 647 &&
  after.minimum_assignment_gap_slots === 1260 && after.preferred_assignment_gap_slots === 2621,
  'H867 expected nine non-crossing links; actual=' + JSON.stringify({ after, crossings }));

const refreshedSources = sources.map((source) => source.id === 'AKB15-S309' ? {
  ...source,
  retrieved_at: '2026-11-30',
  last_retrieval_attempt_at: '2026-11-30',
  indexed_official_url: 'https://www.akb48.co.jp/studio_recordings_collection/sp/a2/index.php',
  current_retrieval_status: 'official_search_result_reopened_2026-11-30_cast_and_period; direct_page_fetch_not_retested',
  retrieval_status: 'prior_official_detail_capture_preserved; official_search_result_reopened_2026-11-30_lists_stage_period_and_20_recording_credits; direct_page_fetch_not_retested',
  observed_via: (source.observed_via || '') + ' Reopened 2026-11-30 via the official indexed /sp/a2 result, which renders the 2006-04-15–2006-08-11 period and all 20 recording credits; this was not a fresh direct-page fetch. Recording credits do not imply a cast for each show or exact recording date.',
} : source);

const reclassifiedMemberEvents = memberEvents.map((row) => {
  if (row.related_event_id !== eventId || !names.includes(row.member_name_ja)) return row;
  return { ...row, verification_status: 'verified_official_named_recording_credit_and_2006_stage_period; exact_performance_attendance_not_inferred',
    member_year_counted: true,
    scope_note: 'Official archive names this member among the 20 recording credits for Team A 2nd stage「会いたかった」and gives the stage period as 2006-04-15 to 2006-08-11. The exact recording date and night-by-night cast/attendance are not established.' };
});

const matrixBaseline = { ...matrix.counts };
matrix.rows.push({
  id,
  subject: '2006年Team A 2nd stage「会いたかった」：官方錄音名單九位一期生的人年補聯',
  year_range: '2006-04-15/2006-08-11',
  source_ids: ['AKB15-S309'],
  claim_ids: ['AKB15-C286'],
  claim_source: 'AKB48官方studio recordings資料的現存索引結果列出公演期間及20名收錄成員；同一存檔主張明確區分錄音名單與逐場出演。九位人年另須有2006 member-year coverage row及日期性活動來源。',
  research_status: 'Reclassifies nine existing official recording-credit rows after checking exact canonical 2006 member-year rows and independent date-specific 2006 public activity evidence. No individual highlight is inferred; no formal join date, specific show attendance, or complete nightly cast is claimed.',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Require the existing 20-name official recording-cast event, claim C286, source S309, and exact canonical 2006 rows for all nine first-generation owners. Require existing rows to be previously uncounted and topic-unique. Reclassify exactly nine, add nine unique shared owner-topic links, zero invalid joins/duplicates/floor crossings; assert 765/1,412 remains unchanged while minimum/preferred gaps move 1,269/2,630 to 1,260/2,621. Mark this as research-only and leave runtime unchanged.',
  evidence: ['https://www.akb48.co.jp/studio_recordings_collection/sp/a2/index.php', 'https://www.akb48.co.jp/studio_recordings_collection/index.php', chronology + '/member-year-coverage.json', milestones + '/sources.json', milestones + '/member-events.json', chronology + '/member-year-owner-topic-crosswalk-h867.json', 'docs/research/akb-2006-team-a-second-stage-owner-overlay-h867.md', 'docs/qa/h867-team-a-second-stage-owner-overlay-static-acceptance.md'],
  known_member_year_rows_reconciled: after.rows,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_names: 20,
  owner_assignments_added: credits.length,
  minimum_deficit_slots_reduced: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
  preferred_deficit_slots_reduced: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
  full_2009_gap_ledger_rebuilt: false,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  validation_status: 'Static reconciliation passed for nine existing source-backed recording-credit rows joined to exact 2006 member-year rows. No playable event added.',
  validation_diff: 'docs/qa/h867-team-a-second-stage-owner-overlay-static-acceptance.md',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
matrix.date = '2026-11-30';
need(matrix.counts.rows === 647 && matrix.counts.checks === 645 && matrix.counts.reference_study_only === 34 &&
  matrix.counts.runtime_verified_contracts === 0 && matrix.counts.code_wired_unverified === 20,
  'H867 matrix counts drift: ' + JSON.stringify(matrix.counts));

const crosswalk = {
  schema: 'akb-member-year-owner-topic-crosswalk-v1',
  id,
  created_at: '2026-11-30',
  status: 'nine_existing_official_recording_credit_rows_reconciled_research_only',
  baseline: { artifact: 'H866 effective owner-topic union', ...before },
  event: { event_id: eventId, date: '2006-04-15/2006-08-11', topic_id: topicId,
    source_ids: ['AKB15-S309'], claim_ids: ['AKB15-C286'],
    interpretation: 'One shared Team A 2nd stage recording-cast topic, using the official archive’s period and named credit list. This does not assert presence at each performance.' },
  counts: { source_rows_added: 0, claim_rows_added: 0, group_event_rows_added: 0, existing_member_event_rows_reclassified: 9,
    new_member_event_rows: 0, unique_owner_topic_links_added: credits.length, duplicate_links: 0, invalid_identity_or_year_joins: 0,
    floor_crossings: crossings.length, new_playable_events: 0, runtime_verified: false },
  owner_credits: credits,
  floor_crossings: [],
  after,
  gap_reduction: { minimum: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
    preferred: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots },
  matrix_counts_before: matrixBaseline,
  matrix_counts_after: matrix.counts,
  status_boundary: 'The official recording archive’s indexed result names 20 credits and gives the stage period 2006-04-15 to 2006-08-11. The recording credit is not a per-show cast or attendance record, and it does not establish a recording-session date. Formal member join/leave dates remain unresolved where the coverage schema says so. The linked topic is shared group work, not a personal highlight or player exposure.',
  prewrite_manifest: 'output/h867/prewrite-2026-11-30/manifest.json',
  runtime_verified: false,
};

write(milestones + '/sources.json', refreshedSources);
write(milestones + '/member-events.json', reclassifiedMemberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
write(crosswalkFile, crosswalk);
console.log(JSON.stringify({ id, before, after, reclassified_existing_rows: 9, owner_topic_links: credits.length,
  floor_crossings: crossings.length, history_matrix: matrix.counts, sources_reopened: 1, new_events: 0,
  runtime_playable_events_added: 0 }, null, 2));
