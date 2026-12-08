import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const eventId = 'akb-2014-fifth-janken-final-results-and-solo-right-2014-09-17';
const topicId = '2014_fifth_janken_top16_and_spring_wind_pianissimo';
const memberNames = ['宮崎美穂', '柏木由紀'];
const id = 'H866';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => {
  const target = path.join(root, file);
  const temporary = target + '.h866-tmp';
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(temporary, target);
};
const need = (condition, message) => { if (!condition) throw new Error(message); };

const coverage = read(chronology + '/member-year-coverage.json');
const census = read(chronology + '/member-year-priority-census-h784.json');
const h826 = read(chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json');
const h766 = read(chronology + '/member-year-overlay-rebase-h766.json');
const h828to831 = ['h828', 'h829', 'h830', 'h831'].map((n) => read(chronology + '/member-year-owner-topic-crosswalk-' + n + '.json'));
const overlays = ['h857', 'h858', 'h862', 'h863', 'h864', 'h865']
  .map((n) => read(chronology + '/member-year-owner-topic-crosswalk-' + n + '.json'));
const h860 = read(chronology + '/member-year-owner-topic-crosswalk-h860.json');
const h861 = read(chronology + '/member-year-owner-topic-opportunity-scan-h861.json');
const tiers = read(milestones + '/member-priority-tiers.json');
const sources = read(milestones + '/sources.json');
const claims = read(milestones + '/claims.json');
const events = read(milestones + '/events.json');
const memberEvents = read(milestones + '/member-events.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const crosswalkFile = chronology + '/member-year-owner-topic-crosswalk-h866.json';
const saved = fs.existsSync(path.join(root, crosswalkFile)) ? read(crosswalkFile) : null;
const matrixRows = matrix.rows.filter((row) => row.id === id);
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));
const event = events.find((row) => row.id === eventId);
const targetRows = memberEvents.filter((row) => row.related_event_id === eventId && memberNames.includes(row.member_name_ja));
const needSavedState = () => {
  need(saved?.id === id && matrixRows.length === 1 && targetRows.length === 2 && targetRows.every((row) => row.member_year_counted),
    'H866 has a partial or inconsistent prior application; inspect the crosswalk, matrix and existing event rows before writing.');
  need(saved.counts.unique_owner_topic_links_added === 2 && saved.counts.floor_crossings === 0 &&
    saved.after.rows_meeting_floor === 765 && saved.after.minimum_assignment_gap_slots === 1269 &&
    saved.after.preferred_assignment_gap_slots === 2630,
  'Saved H866 rollup drift.');
};
if (saved || matrixRows.length) {
  needSavedState();
  console.log(JSON.stringify({ id, status: 'already_applied_read_only_verified', owner_topic_links: saved.owner_credits.length,
    floor_crossings: saved.counts.floor_crossings, known_rows_meeting_floor: `${saved.after.rows_meeting_floor}/${saved.after.rows}`,
    minimum_gap: saved.after.minimum_assignment_gap_slots, preferred_gap: saved.after.preferred_assignment_gap_slots, no_rewrite: true }, null, 2));
  process.exit(0);
}

need(event?.event_date === '2014-09-17' && event.source_ids?.includes('AKB15-S1040') && event.source_ids?.includes('AKB15-S1041') &&
  event.claim_ids?.includes('AKB15-C1044'), 'The existing dated janken result event or its contemporary result sources changed.');
need(targetRows.length === 2, 'Expected only the two already recorded under-floor AKB member-event rows.');
need(matrix.counts.rows === 645 && matrix.counts.checks === 643 && matrix.counts.reference_study_only === 32 &&
  matrix.counts.runtime_verified_contracts === 0 && matrix.counts.code_wired_unverified === 20,
'History matrix baseline changed: ' + JSON.stringify(matrix.counts));
need(!matrixRows.length, 'H866 history matrix row already exists.');

const sourceIds = ['AKB15-S1040', 'AKB15-S1041', 'AKB15-S1043', 'AKB15-S1044'];
const claimIds = ['AKB15-C1044', 'AKB15-C1046', 'AKB15-C1047'];
for (const sourceId of sourceIds) need(sourceById.has(sourceId), 'Missing source ' + sourceId);
for (const claimId of claimIds) need(claimById.has(claimId), 'Missing claim ' + claimId);
need(sourceById.get('AKB15-S1040').url === 'https://www.nikkansports.com/entertainment/akb48/janken/result/result2014.html' &&
  sourceById.get('AKB15-S1043').url === 'https://www.oricon.co.jp/news/2044064/full/' &&
  sourceById.get('AKB15-S1044').url === 'https://www.oricon.co.jp/news/2045142/full/',
'The result or later coupling-roster source URL changed.');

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
for (const overlay of [...h828to831, ...overlays]) for (const row of overlay.owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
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
need(before.rows === 1412 && before.rows_meeting_floor === 765 && before.minimum_assignment_gap_slots === 1271 &&
  before.preferred_assignment_gap_slots === 2632, 'H865 accepted owner union baseline changed: ' + JSON.stringify(before));
const ownerCredits = [];
for (const name of memberNames) {
  const record = targetRows.find((row) => row.member_name_ja === name);
  const memberYear = coverage.member_years.find((row) => row.member_id === record.member_id && row.year === 2014);
  const key = record.member_id + '@2014';
  need(memberYear?.name_ja === name && memberYear.year === 2014, 'Missing exact 2014 member-year join for ' + name);
  need(record.member_year_counted === true && record.topic_group === topicId && record.event_date === '2014-09-17',
    'Existing member-event row is not the expected counted 2014 shared janken topic for ' + name);
  need(record.claim_ids.includes('AKB15-C1044') && record.claim_ids.includes('AKB15-C1046') && record.claim_ids.includes('AKB15-C1047') &&
    ['AKB15-S1040', 'AKB15-S1043', 'AKB15-S1044'].every((sourceId) => record.source_ids.includes(sourceId)),
  'Existing member-event row lacks the result and later top-16 coupling evidence for ' + name);
  const existing = topics.get(key) || new Set();
  need(!existing.has(topicId), 'Duplicate owner topic already present for ' + name);
  ownerCredits.push({ member_id: record.member_id, member_year_id: key, year: 2014, name_ja: name,
    cohort_label: memberYear.cohort_label, existing_topic_count: existing.size, target_floor: floorFor(memberYear),
    topic_id: topicId, event_family_id: eventId, source_ids: [...record.source_ids], claim_ids: [...record.claim_ids],
    counted_scope: 'One shared public-work topic: named 2nd–16th ranked performers of 春風ピアニッシモ, with the tournament result as context. This does not create a personal highlight, player attendance, or a member-player relationship.' });
}
need(new Set(ownerCredits.map((row) => row.member_id)).size === 2, 'Expected two unique canonical member identities.');
for (const row of ownerCredits) addTopic(row.member_id, row.year, row.topic_id);
const after = rollup();
const crossings = ownerCredits.filter((row) => row.existing_topic_count < row.target_floor && row.existing_topic_count + 1 >= row.target_floor);
need(crossings.length === 0 && after.rows_meeting_floor === 765 && after.rows_below_floor === 647 &&
  after.minimum_assignment_gap_slots === 1269 && after.preferred_assignment_gap_slots === 2630,
'H866 expected two unique non-crossing owner assignments; actual=' + JSON.stringify({ after, crossings }));

const refreshedSources = sources.map((source) => sourceIds.includes(source.id) ? {
  ...source,
  retrieved_at: '2026-11-30',
  last_retrieval_attempt_at: '2026-11-30',
  retrieval_status: 'directly_reopened_2026-11-30',
  observed_via: (source.observed_via || '') + ' Directly reopened 2026-11-30 for H866: used only to support the dated tournament result and the later named top-16/coupling-song record; no player exposure is inferred.',
} : source);

const matrixBaseline = { ...matrix.counts };
const matrixRow = {
  id,
  subject: '2014年第5回じゃんけん大会：AKB成員共享「春風ピアニッシモ」題材補聯',
  year_range: '2014-09-17/2014-11-28',
  source_ids: sourceIds,
  claim_ids: claimIds,
  claim_source: '日刊スポーツ／Billboard Japan報道2014年9月17日大会賽果；ORICON 11月3日列出第2至16位共同收錄曲計劃，11月28日列出15位演唱者名單並確認小嶋陽菜為Center。',
  research_status: 'No source, claim, group-event or member-event rows added. Two existing source-backed shared-work rows (宮崎美穂, 柏木由紀) receive the missing unique owner-topic links. The linked topic is the shared top-16 coupling song, not an individual highlight. 渡辺美優紀 is identified by sources as NMB48/SKE48 and is not counted as an AKB48 member-year.',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Join only the two existing counted member-event rows for 宮崎美穂 and 柏木由紀 to their exact canonical 2014 member-year rows. Require existing claims C1044/C1046/C1047 and sources S1040/S1041/S1043/S1044; retain the event/result date separately from the November coupling announcement and broadcast report. Add exactly two unique owner-topic links, zero duplicate/invalid joins and zero floor crossings; assert 765/1,412 stays unchanged while minimum/preferred gaps move 1,271/2,632 to 1,269/2,630. This matrix row is research-only; runtime remains unchanged.',
  evidence: ['https://www.nikkansports.com/entertainment/akb48/janken/result/result2014.html', 'https://www.billboard-japan.com/d_news/detail/22561/2', 'https://www.oricon.co.jp/news/2044064/full/', 'https://www.oricon.co.jp/news/2045142/full/', chronology + '/member-year-owner-topic-crosswalk-h866.json', milestones + '/member-events.json', 'docs/research/akb-2014-janken-top16-owner-overlay-h866.md', 'docs/qa/h866-2014-janken-owner-overlay-static-acceptance.md'],
  known_member_year_rows_reconciled: after.rows,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_names: 2,
  owner_assignments_added: ownerCredits.length,
  minimum_deficit_slots_reduced: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
  preferred_deficit_slots_reduced: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
  full_2009_gap_ledger_rebuilt: false,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  validation_status: 'Static reconciliation passed for two existing source-backed owner rows. No new playable event was added; H864 remains separately code-wired-unverified.',
  validation_diff: 'docs/qa/h866-2014-janken-owner-overlay-static-acceptance.md',
};
matrix.rows.push(matrixRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
matrix.date = '2026-11-30';
need(matrix.counts.rows === 646 && matrix.counts.checks === 644 && matrix.counts.reference_study_only === 33 &&
  matrix.counts.runtime_verified_contracts === 0 && matrix.counts.code_wired_unverified === 20,
  'H866 matrix counts failed: ' + JSON.stringify(matrix.counts));

const result = {
  schema: 'akb-member-year-owner-topic-crosswalk-v1',
  id,
  created_at: '2026-11-30',
  status: 'two_existing_source_backed_shared_topic_links_reconciled_research_only',
  baseline: { artifact: 'H865 effective owner-topic union', ...before },
  event: { event_id: eventId, date: '2014-09-17', topic_id: topicId, source_ids: sourceIds, claim_ids: claimIds,
    interpretation: 'Watanabe Miyuki’s tournament win and solo debut right are a fixed public result; the later 2nd–16th coupling song and named lineup are separate dated facts. The two credited AKB member-years share one group-work topic.' },
  counts: { source_rows_added: 0, claim_rows_added: 0, group_event_rows_added: 0, existing_member_event_rows_reused: 2,
    new_member_event_rows: 0, unique_owner_topic_links_added: ownerCredits.length, duplicate_links: 0, invalid_identity_or_year_joins: 0,
    floor_crossings: crossings.length, new_playable_events: 0, runtime_verified: false },
  owner_credits: ownerCredits,
  floor_crossings: [],
  after,
  gap_reduction: { minimum: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
    preferred: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots },
  matrix_counts_before: matrixBaseline,
  matrix_counts_after: matrix.counts,
  status_boundary: 'The 2014 tournament result is dated 2014-09-17. The 2nd–16th 春風ピアニッシモ announcement and named singers were reported on later dates; keep those publication dates distinct. The group topic is shared work and does not assert individual prominence, all-region viewing or a player’s exposure. The singer 渡辺美優紀 is identified as NMB48/SKE48, not an AKB48 member-year.',
  prewrite_manifest: 'output/h866/prewrite-2026-11-30/manifest.json',
  runtime_verified: false,
};

write(milestones + '/sources.json', refreshedSources);
write('config/qa/history-interaction-matrix.json', matrix);
write(crosswalkFile, result);
console.log(JSON.stringify({ id, before, after, owner_topic_links: ownerCredits.length, floor_crossings: crossings.length,
  history_matrix: matrix.counts, source_records_reopened: sourceIds.length, runtime_playable_events_added: 0 }, null, 2));
