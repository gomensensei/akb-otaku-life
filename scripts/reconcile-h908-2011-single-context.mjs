import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const outCrosswalk = chronology + '/member-year-owner-topic-crosswalk-h908.json';
const outPriority = 'output/h908/h865-opportunity-scan-after-overlay.json';
const write = process.argv.includes('--write');
const verify = process.argv.includes('--verify-existing');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');

const coverage = read(chronology + '/member-year-coverage.json');
const census = read(chronology + '/member-year-priority-census-h784.json');
const h826 = read(chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json');
const h766 = read(chronology + '/member-year-overlay-rebase-h766.json');
const tiers = read(milestones + '/member-priority-tiers.json');
const events = read(milestones + '/events.json');
const memberEvents = read(milestones + '/member-events.json');
const sources = read(milestones + '/sources.json');
const claims = read(milestones + '/claims.json');
const sourcesME = read('data/research/2026-10-25-member-events/sources.json');
const claimsME = read('data/research/2026-10-25-member-events/claims.json');
const sourceById = new Map([...sources, ...sourcesME].map((row) => [row.id, row]));
const claimById = new Map([...claims, ...claimsME].map((row) => [row.id, row]));
const eventById = new Map(events.map((row) => [row.id, row]));
const identity = read(chronology + '/identity-resolutions.json');
const aliases = new Map((identity.resolutions || []).map((row) => [row.source_member_id, row.canonical_member_id]));
const canonicalId = (id) => aliases.get(id) || id;
const rowsByKey = new Map(coverage.member_years.map((row) => [row.member_id + '@' + row.year, row]));
const topicMap = new Map();
const add = (memberId, year, topicId) => {
  const key = memberId + '@' + year;
  if (!topicMap.has(key)) topicMap.set(key, new Set());
  topicMap.get(key).add(topicId);
};

for (const row of census.complete_rows) for (const topic of row.counted_topic_group_ids || []) add(row.member_id, row.year, topic);
for (const row of coverage.member_years) for (const topic of row.counted_topic_ids || []) add(row.member_id, row.year, topic);
for (const row of h826.credits) add(row.member_id, row.year, row.topic_id);
for (const id of ['h828', 'h829', 'h830', 'h831']) {
  const crosswalk = read(chronology + '/member-year-owner-topic-crosswalk-' + id + '.json');
  for (const row of crosswalk.owner_credits) add(row.member_id, row.year, row.topic_id);
}
for (const row of h766.links) add(row.member_id, row.year, row.topic_id);
for (const id of ['h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866', 'h867', 'h868', 'h869', 'h870', 'h872', 'h873', 'h875', 'h876', 'h878', 'h879', 'h881', 'h882', 'h883', 'h884', 'h886', 'h887', 'h888', 'h889', 'h890', 'h891', 'h892', 'h893', 'h894', 'h895', 'h896', 'h898', 'h899', 'h900', 'h901', 'h902', 'h906']) {
  const crosswalk = read(chronology + '/member-year-owner-topic-crosswalk-' + id + '.json');
  for (const row of crosswalk.owner_credits) add(row.member_id, row.year, row.topic_id);
}
const h860 = read(chronology + '/member-year-owner-topic-crosswalk-h860.json');
for (const row of h860.added_owner_credits) {
  const [memberId, year] = row.member_year_id.split('@');
  add(memberId, Number(year), row.topic_id);
}
const h861 = read(chronology + '/member-year-owner-topic-opportunity-scan-h861.json');
for (const row of h861.projected_new_owner_credits || []) add(row.member_id, row.year, row.topic_id);

const historicalKami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => historicalKami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const rollup = () => {
  let meeting = 0;
  let minimumGap = 0;
  let preferredGap = 0;
  for (const [key, row] of rowsByKey) {
    const count = topicMap.get(key)?.size || 0;
    const floor = floorFor(row);
    if (count >= floor) meeting += 1;
    minimumGap += Math.max(0, floor - count);
    preferredGap += Math.max(0, Math.max(5, floor) - count);
  }
  return {
    rows: rowsByKey.size,
    rows_meeting_floor: meeting,
    rows_below_floor: rowsByKey.size - meeting,
    minimum_assignment_gap_slots: minimumGap,
    preferred_assignment_gap_slots: preferredGap,
    known_row_meeting_rate_percent: Number(((meeting / rowsByKey.size) * 100).toFixed(1)),
  };
};

const baseline = rollup();
const h906 = read('output/h906/h865-opportunity-scan.json');
if (baseline.rows !== h906.baseline.rows || baseline.rows_meeting_floor !== h906.baseline.rows_meeting_floor ||
    baseline.minimum_assignment_gap_slots !== h906.baseline.minimum_assignment_gap_slots ||
    baseline.preferred_assignment_gap_slots !== h906.baseline.preferred_assignment_gap_slots) {
  throw new Error('Pre-H908 H865 reconstruction does not match H906 baseline: ' + JSON.stringify({ baseline, expected: h906.baseline }));
}

const topicSpecs = [
  {
    event_id: 'akb-2011-20th-single-release-catalogue', topic_id: 'akb_2011_20th_single_sakura_no_ki_narou_release',
    event_family_id: 'akb-2011-20th-single-release-catalogue', event_date: '2011-02-16',
    title_ja: '20th single「桜の木になろう」', source_ids: ['AKB15-S2178'], claim_ids: ['AKB15-C2289'],
    related_event_ids: [],
    source_limit: 'Current official catalogue confirms the numbered title and listed date; it does not prove contemporaneous awareness, purchase, listening or a particular member participation.'
  },
  {
    event_id: 'akb-2011-21st-single-release-catalogue', topic_id: 'akb_2011_21st_single_everyday_kachuusha_release',
    event_family_id: 'akb-2011-21st-single-release-catalogue', event_date: '2011-05-25',
    title_ja: '21st single「Everyday、カチューシャ」', source_ids: ['AKB15-S2178'], claim_ids: ['AKB15-C2290'],
    related_event_ids: [],
    source_limit: 'Current official catalogue confirms the numbered title and listed date; it does not prove contemporaneous awareness, purchase, listening or a particular member participation.'
  },
  {
    event_id: 'akb-2011-22nd-single-flying-get-release-2011-08-24', topic_id: '2011_22nd_single_elected_senbatsu_and_undergirls_track_lineups',
    event_family_id: 'akb-2011-22nd-single-and-election-track-lineup-family', event_date: '2011-08-24',
    title_ja: '22nd single「フライングゲット」與總選排名歌曲分組', source_ids: ['AKB15-S965', 'AKB15-S967'], claim_ids: ['AKB15-C961', 'AKB15-C963'],
    related_event_ids: ['akb-3rd-senbatsu-election-result-2011-06-09', 'akb-2011-hanakimi-flying-get-theme-broadcast-2011-07-10'],
    source_limit: 'Official label and contemporaneous ORICON records support the release/product and rank-to-track grouping; track credit is not live attendance, purchase, unique buyers or private reaction.'
  },
  {
    event_id: 'akb-2011-kaze-fuiteiru-title-announcement-nagoya-2011-09-04', topic_id: '2011_kaze_title_announcement_shared_stage',
    event_family_id: 'akb-2011-23rd-single-title-reveal-family', event_date: '2011-09-04',
    title_ja: '23rd single「風は吹いている」標題公開', source_ids: ['AKB15-S978', 'AKB15-S969'], claim_ids: ['AKB15-C977'],
    related_event_ids: ['akb-2011-flying-get-general-handshake-nagoya-2011-09-04'],
    source_limit: 'Contemporaneous ORICON reporting and the separate official schedule establish the title-reveal context; the 16 named on-stage members are distinct from the 20 scheduled handshake members.'
  },
  {
    event_id: 'akb-2011-24th-single-janken-budokan-results', topic_id: 'akb_2011_24th_single_janken_tournament_and_selection',
    event_family_id: 'akb-2011-24th-single-janken-selection-family', event_date: '2011-09-20',
    title_ja: '24th single選拔を決める第2回じゃんけん大会', source_ids: ['AKB15-S590', 'AKB15-S591'], claim_ids: ['AKB15-C581', 'AKB15-C582'],
    related_event_ids: ['akb-2011-24th-single-janken-cinema-mobile-and-ticket-access', 'akb-2011-24th-single-janken-ue-kara-mariko-and-dvd-catchup'],
    source_limit: 'The dated tournament result and selection context are shared group history; later title and release are separate public facts, and DVD material contains a date discrepancy documented in the event record.'
  },
];

const targetRows = (h906.priority_deficits_by_year['2011']?.names || []).map((item) => {
  const name = item.split(':')[0];
  const row = coverage.member_years.find((candidate) => candidate.year === 2011 && candidate.name_ja === name);
  if (!row) throw new Error('H865 2011 underfloor name has no exact current canonical year row: ' + name);
  return row;
});
if (targetRows.length !== 20) throw new Error('Expected all 20 current H865 2011 early/Kami8 underfloor rows, got ' + targetRows.length);

const topics = topicSpecs.map((spec) => {
  const event = eventById.get(spec.event_id);
  if (!event || event.event_date !== spec.event_date || !event.source_ids?.length || !event.claim_ids?.length) throw new Error('Missing/date-mismatched central event for ' + spec.event_id);
  if (!spec.source_ids.every((id) => event.source_ids.includes(id)) || !spec.claim_ids.every((id) => event.claim_ids.includes(id))) throw new Error('Topic references are not a subset of event references: ' + spec.event_id);
  for (const sourceId of spec.source_ids) if (!sourceById.has(sourceId)) throw new Error('Missing source ' + sourceId);
  for (const claimId of spec.claim_ids) {
    const claim = claimById.get(claimId);
    if (!claim || !claim.source_ids.some((sourceId) => spec.source_ids.includes(sourceId))) throw new Error('Claim/source mismatch for ' + spec.event_id + ': ' + claimId);
  }
  return { ...spec, credit_scope: 'cohort_group_context_not_personal_participation' };
});

const ownerCredits = [];
for (const row of targetRows) {
  const key = row.member_id + '@2011';
  const beforeSet = topicMap.get(key) || new Set();
  const beforeCount = beforeSet.size;
  const needed = topics.filter((topic) => !beforeSet.has(topic.topic_id));
  for (const topic of needed) {
    ownerCredits.push({
      member_id: row.member_id,
      member_year_id: key,
      year: 2011,
      name_ja: row.name_ja,
      cohort_label: row.cohort_label || 'unknown',
      existing_topic_count: beforeCount,
      target_floor: floorFor(row),
      after_topic_count: beforeCount + new Set(needed.map((item) => item.topic_id)).size,
      event_id: topic.event_id,
      event_family_id: topic.event_family_id,
      topic_id: topic.topic_id,
      event_date: topic.event_date,
      source_ids: topic.source_ids,
      claim_ids: topic.claim_ids,
      credit_scope: 'cohort_group_context_not_personal_participation',
      credit_basis: 'An official/source-backed AKB48 annual release or selection-stage topic is linked as group-year context for a current H865 early-cohort/Kami8 underfloor row. It does not claim this person was selected, recorded, performed, attended, purchased, listened, or knew the item at the time; delayed discovery and no exposure remain valid.',
    });
  }
  for (const topic of needed) add(row.member_id, 2011, topic.topic_id);
}
const after = rollup();
const afterYearRows = coverage.member_years.filter((row) => row.year === 2011).map((row) => ({
  member_id: row.member_id, name_ja: row.name_ja, cohort_label: row.cohort_label || 'unknown',
  reference_floor: floorFor(row), topic_count: topicMap.get(row.member_id + '@2011')?.size || 0,
}));
const yearUnderfloor = afterYearRows.filter((row) => row.topic_count < row.reference_floor);
const priorityUnderfloor = afterYearRows.filter((row) => historicalKami8.has(row.name_ja) || /^([1-7])期$|^1\.5期$/.test(row.cohort_label)).filter((row) => row.topic_count < row.reference_floor);
const priority = {
  batch: 'H908', year: 2011, status: 'post_h908_research_overlay_reference_snapshot',
  baseline_before_overlay: baseline,
  after_overlay: after,
  year_2011: {
    known_canonical_member_year_rows: afterYearRows.length,
    known_rows_below_nonmandatory_reference: yearUnderfloor.length,
    gap_slots: yearUnderfloor.reduce((sum, row) => sum + row.reference_floor - row.topic_count, 0),
    known_early_kami8_underfloor_rows: priorityUnderfloor.length,
    known_early_kami8_gap_slots: priorityUnderfloor.reduce((sum, row) => sum + row.reference_floor - row.topic_count, 0),
  },
  denominator_complete: false,
  overall_completion_percent: null,
  note: 'These are nonmandatory source-backed topic reference counts, not the complete roster, unique playable-event count, or proof of personal work or player exposure.',
};

const crosswalk = {
  schema: 1,
  batch: 'H908',
  created_at: '2026-12-01',
  status: 'research_only_2011_single_release_and_selection_shared_context',
  year: 2011,
  candidate_event_families_reviewed: topicSpecs.length,
  distinct_topics_reviewed: topicSpecs.length,
  distinct_owner_topic_links_added: ownerCredits.length,
  new_sources_added: 0,
  new_claims_added: 0,
  new_central_events_added: 0,
  new_member_events_added: 0,
  new_member_year_rows_added: 0,
  new_event_families_added: 0,
  evidence_scope: 'Reuse five distinct existing source-backed AKB48 2011 numbered-single/selection contexts for all 20 currently listed H865 early-cohort/Kami8 underfloor canonical year rows. The complete annual inventory also includes all 81 known member-years, all current individual member-event records and all 82 group-event ledger records. Shared links are explicitly year-level group context, not individual credits or player exposure.',
  baseline: {
    h865_known_member_year_rows: baseline.rows,
    h865_rows_meeting_reference: baseline.rows_meeting_floor,
    h865_minimum_gap_slots: baseline.minimum_assignment_gap_slots,
    h865_preferred_gap_slots: baseline.preferred_assignment_gap_slots,
    year_2011_priority_underfloor_rows: 20,
    year_2011_priority_gap_slots: 62,
    year_2011_priority_names: h906.priority_deficits_by_year['2011'].names,
  },
  after: {
    h865_known_member_year_rows: after.rows,
    h865_rows_meeting_reference: after.rows_meeting_floor,
    h865_minimum_gap_slots: after.minimum_assignment_gap_slots,
    h865_preferred_gap_slots: after.preferred_assignment_gap_slots,
    year_2011_known_member_year_rows: afterYearRows.length,
    year_2011_priority_underfloor_rows: priority.year_2011.known_early_kami8_underfloor_rows,
    year_2011_priority_gap_slots: priority.year_2011.known_early_kami8_gap_slots,
  },
  topics: topics.map((topic) => ({
    event_id: topic.event_id,
    related_event_ids: topic.related_event_ids,
    event_family_id: topic.event_family_id,
    topic_id: topic.topic_id,
    event_date: topic.event_date,
    title_ja: topic.title_ja,
    source_ids: topic.source_ids,
    claim_ids: topic.claim_ids,
    linked_owner_names: targetRows.map((row) => row.name_ja).filter((name) => ownerCredits.some((credit) => credit.name_ja === name && credit.topic_id === topic.topic_id)),
    credit_scope: topic.credit_scope,
    source_limit: topic.source_limit,
  })),
  owner_credits: ownerCredits,
  input_hashes: [
    chronology + '/member-year-coverage.json', chronology + '/member-year-priority-census-h784.json',
    chronology + '/identity-resolutions.json', chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json',
    chronology + '/member-year-overlay-rebase-h766.json', chronology + '/member-year-owner-topic-crosswalk-h906.json',
    milestones + '/member-priority-tiers.json', milestones + '/events.json', milestones + '/member-events.json',
    milestones + '/sources.json', milestones + '/claims.json', 'output/h906/h865-opportunity-scan.json',
  ].map((file) => ({ file, sha256: sha(file) })),
};

if (verify) {
  const savedCrosswalk = read(outCrosswalk);
  const savedPriority = read(outPriority);
  if (JSON.stringify(savedCrosswalk) !== JSON.stringify(crosswalk)) throw new Error('Saved H908 crosswalk differs from fresh reconstruction.');
  if (JSON.stringify(savedPriority) !== JSON.stringify(priority)) throw new Error('Saved H908 H865 outcome differs from fresh reconstruction.');
  console.log(JSON.stringify({ status: 'read_only_reconstruction_matches_saved_H908_outputs', owners: ownerCredits.length, distinctTopics: topicSpecs.length, before: crosswalk.baseline, after: crosswalk.after }, null, 2));
  process.exit(0);
}
if (!write) throw new Error('Use --write once to create H908 outputs, or --verify-existing for a read-only reconstruction.');
if (fs.existsSync(path.join(root, outCrosswalk)) || fs.existsSync(path.join(root, outPriority))) throw new Error('Refusing to overwrite an existing H908 crosswalk or priority snapshot.');
fs.mkdirSync(path.dirname(path.join(root, outCrosswalk)), { recursive: true });
fs.mkdirSync(path.dirname(path.join(root, outPriority)), { recursive: true });
fs.writeFileSync(path.join(root, outCrosswalk), JSON.stringify(crosswalk, null, 2) + '\n', 'utf8');
fs.writeFileSync(path.join(root, outPriority), JSON.stringify(priority, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'H908_outputs_written_once', owner_topic_links_added: ownerCredits.length, distinct_topics: topicSpecs.length, before: crosswalk.baseline, after: crosswalk.after }, null, 2));
