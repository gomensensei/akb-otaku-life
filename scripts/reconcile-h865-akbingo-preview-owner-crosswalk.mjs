import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const eventId = 'akb-2010-akbingo-program-approved-oshimen-championship';
const topicId = 'akb_2010_akbingo_program_approved_oshimen_championship';
const id = 'H865';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => {
  const target = path.join(root, file);
  const temporary = target + '.h865-tmp';
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(temporary, target);
};
const need = (condition, message) => { if (!condition) throw new Error(message); };

const coverage = read(chronology + '/member-year-coverage.json');
const census = read(chronology + '/member-year-priority-census-h784.json');
const h826 = read(chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json');
const h766 = read(chronology + '/member-year-overlay-rebase-h766.json');
const crosswalks = ['h828', 'h829', 'h830', 'h831'].map((n) => read(chronology + '/member-year-owner-topic-crosswalk-' + n + '.json'));
const overlays = ['h857', 'h858', 'h862', 'h863', 'h864'].map((n) => read(chronology + '/member-year-owner-topic-crosswalk-' + n + '.json'));
const h860 = read(chronology + '/member-year-owner-topic-crosswalk-h860.json');
const h861 = read(chronology + '/member-year-owner-topic-opportunity-scan-h861.json');
const tiers = read(milestones + '/member-priority-tiers.json');
const sources = read(milestones + '/sources.json');
const claims = read(milestones + '/claims.json');
const events = read(milestones + '/events.json');
const memberEvents = read(milestones + '/member-events.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const crosswalkFile = chronology + '/member-year-owner-topic-crosswalk-h865.json';
const saved = fs.existsSync(path.join(root, crosswalkFile)) ? read(crosswalkFile) : null;
const matrixRows = matrix.rows.filter((row) => row.id === id);
const entries = memberEvents.filter((row) => row.related_event_id === eventId);

if (saved || matrixRows.length) {
  need(saved?.id === id && matrixRows.length === 1 && entries.length === 10 && entries.every((row) => row.member_year_counted),
    'H865 artifacts are partially applied; inspect before proceeding.');
  need(saved.counts.unique_owner_topic_links_added === 10 && saved.counts.floor_crossings === 5 &&
    saved.after.rows_meeting_floor === 765 && saved.after.minimum_assignment_gap_slots === 1271,
  'Saved H865 rollup drift.');
  console.log(JSON.stringify({ id, status: 'already_applied_read_only_verified', owner_topic_links: saved.owner_credits.length,
    floor_crossings: saved.counts.floor_crossings, known_rows_meeting_floor: `${saved.after.rows_meeting_floor}/${saved.after.rows}`,
    minimum_gap: saved.after.minimum_assignment_gap_slots, no_rewrite: true }, null, 2));
  process.exit(0);
}

const event = events.find((row) => row.id === eventId);
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));
const source = sourceById.get('AKB15-S1403');
const claim = claimById.get('AKB15-C1410');
need(event?.event_date === '2010-11-17' && event.member_ids.length === 10 && event.member_names_ja.length === 10,
  'The dated NTV archive entry or its ten-name alignment changed.');
need(event.source_ids?.length === 1 && event.source_ids[0] === 'AKB15-S1403' && event.claim_ids?.includes('AKB15-C1410'),
  'The existing event no longer uses the expected official broadcaster source and claim.');
need(source?.url === 'https://www.ntv.co.jp/AKBINGO/oa/2010/' &&
  claim.source_ids.includes(source.id) && claim.event_date === event.event_date && entries.length === 10,
  'NTV source, claim, date or ten existing scheduled-only member rows drifted.');
need(new Set(event.member_ids).size === 10 && new Set(event.member_names_ja).size === 10,
  'The official preview list is not ten unique, aligned names.');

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
for (const crosswalk of [...crosswalks, ...overlays]) for (const row of crosswalk.owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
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
need(before.rows === 1412 && before.rows_meeting_floor === 760 && before.minimum_assignment_gap_slots === 1276 && before.preferred_assignment_gap_slots === 2637,
  'H864 accepted union baseline changed: ' + JSON.stringify(before));
const ownerCredits = [];
const memberEventsById = new Map(memberEvents.map((row, index) => [row.id, index]));
const matchedRows = [];
for (let index = 0; index < event.member_ids.length; index += 1) {
  const memberId = event.member_ids[index];
  const name = event.member_names_ja[index];
  const memberYearId = memberId + '@2010';
  const memberYear = memberYears.get(memberYearId);
  const record = entries.find((row) => row.member_id === memberId && row.member_name_ja === name && row.topic_group === topicId);
  need(memberId.startsWith('akb-person:') && memberYear?.name_ja === name && memberYear.year === 2010,
    'A preview name does not resolve to the exact canonical 2010 member-year row: ' + name);
  need(record && record.member_year_counted === false && record.kind === 'official_broadcaster_archive_named_challenger_schedule_only',
    'Expected existing source-backed schedule-only member-event row: ' + name);
  const existing = topics.get(memberYearId) || new Set();
  need(!existing.has(topicId), 'Duplicate AKBINGO preview topic for ' + name);
  ownerCredits.push({ member_id: memberId, member_year_id: memberYearId, year: 2010, name_ja: name,
    cohort_label: memberYear.cohort_label, existing_topic_count: existing.size, target_floor: floorFor(memberYear),
    topic_id: topicId, event_family_id: eventId, source_ids: [...event.source_ids], claim_ids: [...event.claim_ids],
    counted_scope: 'Counted fact is the official broadcaster page naming this person as one of ten challengers in the dated program entry. It does not assert final on-air appearance, a winner, popularity or viewer exposure.' });
  const entryIndex = memberEventsById.get(record.id);
  need(Number.isInteger(entryIndex), 'Could not locate the existing event ledger row to update.');
  matchedRows.push(entryIndex);
}
need(ownerCredits.length === 10 && matchedRows.length === 10 && new Set(matchedRows).size === 10,
  'Expected exactly ten unique preview named-member owner rows.');
for (const row of ownerCredits) addTopic(row.member_id, row.year, row.topic_id);
const after = rollup();
const crossings = ownerCredits.filter((row) => row.existing_topic_count < row.target_floor && row.existing_topic_count + 1 >= row.target_floor)
  .map((row) => ({ member_year_id: row.member_year_id, name_ja: row.name_ja, cohort_label: row.cohort_label }));
need(crossings.length === 5 && after.rows_meeting_floor === 765 && after.minimum_assignment_gap_slots === 1271 && after.preferred_assignment_gap_slots === 2632,
  'H865 expected five floor crossings and exact rollup; actual=' + JSON.stringify({ after, crossings }));

const matrixBaseline = { ...matrix.counts };
need(matrix.counts.rows === 644 && matrix.counts.checks === 642 && matrix.counts.reference_study_only === 31 && matrix.counts.code_wired_unverified === 20,
  'History matrix baseline changed: ' + JSON.stringify(matrix.counts));
need(!matrix.rows.some((row) => row.id === id), 'H865 matrix row already exists.');

for (const index of matchedRows) {
  memberEvents[index] = { ...memberEvents[index], member_year_counted: true,
    research_target_tier: 'one verified public program-preview naming topic; this is not proof of the advertised final appearance or any member-year quota completion',
    playability: 'research_only; a player can encounter the official program listing, miss the broadcast entry, or skip it; actual exposure is not presumed',
    counted_scope: 'The counted fact is that the official NTV archive names this member as a challenger under the 2010-11-17 AKBINGO! program entry. The archive does not verify the final broadcast lineup, result, winner, popularity or a player’s viewing.',
    date_precision: 'NTV archive heading gives 2010-11-17 as the programme date; the page’s original publication/announcement time is not established.' };
}

const matrixRow = {
  id,
  subject: '2010-11-17《AKBINGO!》番組公認推しメン選手権：十名官方預告名單',
  year_range: '2010-11-17',
  source_ids: ['AKB15-S1403'],
  claim_ids: ['AKB15-C1410'],
  claim_source: '日本テレビ官方《AKBINGO!》2010節目檔案在11月17日欄列出十名挑戰者；預告可證明名單及節目題材，不能證明最後播出片段、勝者或觀眾反應。',
  research_status: 'Promoted ten already existing NTV-preview member rows from scheduled-only to one counted public announcement topic each. The counted event is their exact naming in the official programme entry, not a claim of final on-air performance or contest result. Ten unique owner-topic credits, five floor crossings.',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Require official NTV source S1403 and claim C1410; align all ten listed names to exact canonical AKB member IDs and 2010 member-year rows; count only the public preview naming fact; retain unknown publication time, final aired participation, winner and audience reaction; add one shared topic per name; assert ten unique links, zero duplicate/invalid joins, five floor crossings, and 760/1,412 to 765/1,412 rollup. Runtime remains reference-only.',
  evidence: ['https://www.ntv.co.jp/AKBINGO/oa/2010/', milestones + '/sources.json', milestones + '/claims.json', milestones + '/events.json', milestones + '/member-events.json', crosswalkFile, 'scripts/reconcile-h865-akbingo-preview-owner-crosswalk.mjs', 'docs/research/akb-2010-akbingo-oshimen-preview-owner-crosswalk-h865.md', 'docs/qa/h865-early-cohort-akbingo-preview-static-acceptance.md'],
  known_member_year_rows_reconciled: after.rows,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_names: 10,
  owner_assignments_added: ownerCredits.length,
  minimum_deficit_slots_reduced: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
  preferred_deficit_slots_reduced: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
  full_2009_gap_ledger_rebuilt: false,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  validation_status: 'Static reconciliation passed for all ten officially named challenger records, ten unique owner-topic credits and five floor crossings. This batch is research-only.',
  validation_diff: 'docs/qa/h865-early-cohort-akbingo-preview-static-acceptance.md',
};
matrix.rows.push(matrixRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
matrix.date = '2026-11-30';
matrix.runtime = 'growth-0.116.0';
need(matrix.counts.rows === 645 && matrix.counts.checks === 643 && matrix.counts.reference_study_only === 32 && matrix.counts.runtime_verified_contracts === 0,
  'H865 history matrix counts failed: ' + JSON.stringify(matrix.counts));

const result = {
  schema: 'akb-member-year-owner-topic-crosswalk-v1',
  id,
  created_at: '2026-11-30',
  status: 'official_preview_naming_fact_credited_research_only',
  baseline: { artifact: 'H864 effective owner-topic union', ...before },
  event: { event_id: eventId, date: event.event_date, topic_id: topicId, source_ids: event.source_ids, claim_ids: event.claim_ids,
    interpretation: 'One official programme listing names ten challengers. Count the public naming as a group topic; do not infer final broadcast participants or results.' },
  counts: { source_rows_added: 0, claim_rows_added: 0, group_event_rows_added: 0, existing_member_event_rows_reclassified: 10,
    new_member_event_rows: 0, unique_owner_topic_links_added: ownerCredits.length, duplicate_links: 0, invalid_identity_or_year_joins: 0,
    floor_crossings: crossings.length, new_playable_events: 0, runtime_verified: false },
  owner_credits: ownerCredits,
  floor_crossings: crossings,
  after,
  gap_reduction: { minimum: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
    preferred: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots },
  matrix_counts_before: matrixBaseline,
  matrix_counts_after: matrix.counts,
  status_boundary: 'The counted fact is the official NTV page listing the ten challengers under the 2010-11-17 program entry. It is not a claim that every listed person appeared in the final broadcast, that any one was selected, or that the fictional player watched. The official copy’s limited-opportunity wording refers only to AKBINGO! and is not a statement about overall work or popularity.',
  prewrite_manifest: 'output/h865/prewrite-2026-11-30/manifest.json',
  runtime_verified: false,
};
write(milestones + '/member-events.json', memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
write(crosswalkFile, result);
console.log(JSON.stringify({ id, before, after, owner_topic_links: ownerCredits.length,
  existing_member_event_rows_reclassified: 10, floor_crossings: crossings.length,
  history_matrix: matrix.counts, playable_events_added: 0, runtime_verified: false }, null, 2));
