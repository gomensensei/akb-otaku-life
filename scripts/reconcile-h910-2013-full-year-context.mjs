import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const outCrosswalk = chronology + '/member-year-owner-topic-crosswalk-h910.json';
const outPriority = 'output/h910/h865-opportunity-scan-after-overlay.json';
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
const priorH908CrosswalkPath = chronology + '/member-year-owner-topic-crosswalk-h908.json';
const priorH908Crosswalk = read(priorH908CrosswalkPath);
for (const row of priorH908Crosswalk.owner_credits) add(row.member_id, row.year, row.topic_id);
const priorH909CrosswalkPath = chronology + '/member-year-owner-topic-crosswalk-h909.json';
const priorH909Crosswalk = read(priorH909CrosswalkPath);
for (const row of priorH909Crosswalk.owner_credits) add(row.member_id, row.year, row.topic_id);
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
const h909 = read('output/h909/h865-opportunity-scan-after-overlay.json').after_overlay;
if (baseline.rows !== h909.rows || baseline.rows_meeting_floor !== h909.rows_meeting_floor ||
    baseline.minimum_assignment_gap_slots !== h909.minimum_assignment_gap_slots ||
    baseline.preferred_assignment_gap_slots !== h909.preferred_assignment_gap_slots) {
  throw new Error('Pre-H910 H865 reconstruction does not match H909 baseline: ' + JSON.stringify({ baseline, expected: h909 }));
}

const topicSpecs = [
  {
    event_id: 'akb-2013-request-hour-four-day-top100-results', topic_id: 'akb_2013_request_hour_four_day_top100_results',
    event_family_id: 'akb-2013-request-hour-four-day-results', event_date: '2013-01-24/2013-01-27',
    title_ja: 'AKB48 リクエストアワー セットリストベスト100 2013四晚結果', source_ids: ['AKB15-S685'], claim_ids: ['AKB15-C679'],
    related_event_ids: ['akb-2013-request-hour-five-day-youtube-live-and-viewing'],
    source_limit: 'AKB官方結果頁列出四晚Top 100名次；不推定任何成員或玩家曾投票、到場、觀看或認同結果。'
  },
  {
    event_id: 'akb-5th-senbatsu-election-final-results-2013-06-08', topic_id: '2013_32nd_single_senbatsu_election_final_results',
    event_family_id: 'akb-2013-fifth-senbatsu-election-final-counting', event_date: '2013-06-08',
    title_ja: '第5回AKB48選抜総選挙最終結果', source_ids: ['AKB15-S2404'], claim_ids: ['AKB15-C2402'],
    related_event_ids: ['akb-2013-senbatsu-election-candidate-roster-and-64-result-bands'],
    source_limit: 'AKB官方最終結果公告列出64名次；名次不代表玩家投票、購買、到場或所有粉絲感受一致。'
  },
  {
    event_id: 'akb-2013-kfc-staff-version-publication', topic_id: 'akb_2013_kfc_staff_version_workplace_dance_video',
    event_family_id: 'akb-2013-kfc-staff-version-publication', event_date: '2013-07-19',
    title_ja: '「恋するフォーチュンクッキー」STAFF Ver.公開', source_ids: ['AKB15-S709'], claim_ids: ['AKB15-C695'],
    related_event_ids: ['akb-2013-32nd-single-koi-fortune-cookie-release-lineup'],
    source_limit: '同期マイナビ報道描述官方Staff Ver.與365名、35職種的工作人員；原YouTube頁在本輪直接擷取失敗，不把報道推廣到所有職員或觀眾。'
  },
  {
    event_id: 'akb-2013-team4-relaunch-and-promotions', topic_id: 'akb_2013_team4_relaunch_promotions',
    event_family_id: 'akb-2013-team4-relaunch-and-promotions', event_date: '2013-08-24',
    title_ja: '新Team 4發足及研究生昇格公告', source_ids: ['AKB15-S717'], claim_ids: ['AKB15-C706'],
    related_event_ids: [],
    source_limit: '官方公告點名16名昇格成員並說明新制度方向、開始日另待公告；同topic只作團體架構背景，不推定其他成員出席或私人反應。'
  },
  {
    event_id: 'akb-2013-five-dome-tour-completion-and-reported-scale', topic_id: 'akb_2013_five_dome_tour_completion',
    event_family_id: 'akb-2013-five-dome-tour', event_date: '2013-08-25',
    title_ja: 'AKB48・2013真夏のドームツアー完成', source_ids: ['AKB15-S719'], claim_ids: ['AKB15-C707'],
    related_event_ids: ['akb-2013-five-dome-tour-ticket-presale-and-route'],
    source_limit: '日刊スポーツ同期報道記錄五都市十一場結束及約40萬動員說法；官方先行公告預測45萬，兩個估算口徑分列，不推定個人入場。'
  },
  {
    event_id: 'akb-2013-theater-8th-anniversary-performance-2013-12-08', topic_id: '2013_akb_theater_8th_anniversary_cohort_relay',
    event_family_id: 'akb-2013-theater-8th-anniversary-performance-2013-12-08', event_date: '2013-12-08',
    title_ja: 'AKB48劇場8周年特別公演與期別曲目接力', source_ids: ['AKB15-S991', 'AKB15-S993'], claim_ids: ['AKB15-C998', 'AKB15-C999'],
    related_event_ids: [],
    source_limit: 'ORICON及マイナビ記錄期別曲目和Lady Gaga祝福影像；不把報道所述成員反應泛化，也不推定目標成員或玩家當晚在場。'
  },
];
const targetRows = coverage.member_years.filter((row) => row.year === 2013 && floorFor(row) >= 5 && (topicMap.get(row.member_id + '@2013')?.size || 0) < floorFor(row));
const baselinePriority = targetRows.map((row) => row.name_ja + ':' + (topicMap.get(row.member_id + '@2013')?.size || 0) + '/' + floorFor(row));
const baselineGap = targetRows.reduce((sum, row) => sum + floorFor(row) - (topicMap.get(row.member_id + '@2013')?.size || 0), 0);
if (targetRows.length !== 19 || baselineGap !== 52) throw new Error('Expected 19 current H865 2013 priority rows / 52 gap slots, got ' + targetRows.length + '/' + baselineGap);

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
  const key = row.member_id + '@2013';
  const beforeSet = topicMap.get(key) || new Set();
  const beforeCount = beforeSet.size;
  const needed = topics.filter((topic) => !beforeSet.has(topic.topic_id));
  for (const topic of needed) {
    ownerCredits.push({
      member_id: row.member_id,
      member_year_id: key,
      year: 2013,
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
      credit_basis: 'An existing source-backed 2013 group event topic is linked as group-year context for a current H865 early-cohort/Kami8 underfloor row. This is cohort-level group-year context, not a personal credit or proof of selection, recording, performance, attendance, purchase, listening, or contemporaneous awareness; delayed discovery and no exposure remain valid.',
    });
  }
  for (const topic of needed) add(row.member_id, 2013, topic.topic_id);
}
const after = rollup();
const afterYearRows = coverage.member_years.filter((row) => row.year === 2013).map((row) => ({
  member_id: row.member_id, name_ja: row.name_ja, cohort_label: row.cohort_label || 'unknown',
  reference_floor: floorFor(row), topic_count: topicMap.get(row.member_id + '@2013')?.size || 0,
}));
const yearUnderfloor = afterYearRows.filter((row) => row.topic_count < row.reference_floor);
const priorityUnderfloor = afterYearRows.filter((row) => historicalKami8.has(row.name_ja) || /^([1-7])期$|^1\.5期$/.test(row.cohort_label)).filter((row) => row.topic_count < row.reference_floor);
const priority = {
  batch: 'H910', year: 2013, status: 'post_h909_research_overlay_reference_snapshot',
  baseline_before_overlay: baseline,
  after_overlay: after,
  year_2013: {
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
  batch: 'H910',
  created_at: '2026-12-01',
  status: 'research_only_2013_full_year_group_context_overlay',
  year: 2013,
  candidate_event_families_reviewed: topicSpecs.length,
  distinct_topics_reviewed: topicSpecs.length,
  distinct_owner_topic_links_added: ownerCredits.length,
  new_sources_added: 0,
  new_claims_added: 0,
  new_central_events_added: 0,
  new_member_events_added: 0,
  new_member_year_rows_added: 0,
  new_event_families_added: 0,
  evidence_scope: 'Reuse six distinct existing source-backed AKB48 2013 group-event topics spanning Request Hour, the fifth election, the Koi Fortune Cookie staff video, Team 4 relaunch, the five-dome tour, and the theater anniversary for currently listed H865 early-cohort/Kami8 underfloor canonical year rows. The complete annual inventory also includes every current 2013 member-year, all indexed individual member-event records and all dated 2013 group-event ledger records. Shared links are year-level group context, not individual credits or player exposure.',
  baseline: {
    h865_known_member_year_rows: baseline.rows,
    h865_rows_meeting_reference: baseline.rows_meeting_floor,
    h865_minimum_gap_slots: baseline.minimum_assignment_gap_slots,
    h865_preferred_gap_slots: baseline.preferred_assignment_gap_slots,
    year_2013_priority_underfloor_rows: targetRows.length,
    year_2013_priority_gap_slots: baselineGap,
    year_2013_priority_names: baselinePriority,
  },
  after: {
    h865_known_member_year_rows: after.rows,
    h865_rows_meeting_reference: after.rows_meeting_floor,
    h865_minimum_gap_slots: after.minimum_assignment_gap_slots,
    h865_preferred_gap_slots: after.preferred_assignment_gap_slots,
    year_2013_known_member_year_rows: afterYearRows.length,
    year_2013_priority_underfloor_rows: priority.year_2013.known_early_kami8_underfloor_rows,
    year_2013_priority_gap_slots: priority.year_2013.known_early_kami8_gap_slots,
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
    chronology + '/member-year-overlay-rebase-h766.json', chronology + '/member-year-owner-topic-crosswalk-h906.json', chronology + '/member-year-owner-topic-crosswalk-h908.json', priorH909CrosswalkPath,
    milestones + '/member-priority-tiers.json', milestones + '/events.json', milestones + '/member-events.json',
    milestones + '/sources.json', milestones + '/claims.json', 'output/h909/h865-opportunity-scan-after-overlay.json',
  ].map((file) => ({ file, sha256: sha(file) })),
};

if (verify) {
  const savedCrosswalk = read(outCrosswalk);
  const savedPriority = read(outPriority);
  if (JSON.stringify(savedCrosswalk) !== JSON.stringify(crosswalk)) throw new Error('Saved H910 crosswalk differs from fresh reconstruction.');
  if (JSON.stringify(savedPriority) !== JSON.stringify(priority)) throw new Error('Saved H910 H865 outcome differs from fresh reconstruction.');
  console.log(JSON.stringify({ status: 'read_only_reconstruction_matches_saved_H910_outputs', owners: ownerCredits.length, distinctTopics: topicSpecs.length, before: crosswalk.baseline, after: crosswalk.after }, null, 2));
  process.exit(0);
}
if (!write) throw new Error('Use --write once to create H910 outputs, or --verify-existing for a read-only reconstruction.');
if (fs.existsSync(path.join(root, outCrosswalk)) || fs.existsSync(path.join(root, outPriority))) throw new Error('Refusing to overwrite an existing H910 crosswalk or priority snapshot.');
fs.mkdirSync(path.dirname(path.join(root, outCrosswalk)), { recursive: true });
fs.mkdirSync(path.dirname(path.join(root, outPriority)), { recursive: true });
fs.writeFileSync(path.join(root, outCrosswalk), JSON.stringify(crosswalk, null, 2) + '\n', 'utf8');
fs.writeFileSync(path.join(root, outPriority), JSON.stringify(priority, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'H910_outputs_written_once', owner_topic_links_added: ownerCredits.length, distinct_topics: topicSpecs.length, before: crosswalk.baseline, after: crosswalk.after }, null, 2));
