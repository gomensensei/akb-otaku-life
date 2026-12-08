import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const outCrosswalk = chronology + '/member-year-owner-topic-crosswalk-h909.json';
const outPriority = 'output/h909/h865-opportunity-scan-after-overlay.json';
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
const h908 = read('output/h908/h865-opportunity-scan-after-overlay.json').after_overlay;
if (baseline.rows !== h908.rows || baseline.rows_meeting_floor !== h908.rows_meeting_floor ||
    baseline.minimum_assignment_gap_slots !== h908.minimum_assignment_gap_slots ||
    baseline.preferred_assignment_gap_slots !== h908.preferred_assignment_gap_slots) {
  throw new Error('Pre-H909 H865 reconstruction does not match H908 baseline: ' + JSON.stringify({ baseline, expected: h908 }));
}

const topicSpecs = [
  {
    event_id: 'akb-2012-give-me-five-baby-blossom-request-hour-first-live-performance', topic_id: 'akb_2012_give_me_five_baby_blossom_request_hour_first_performance',
    event_family_id: 'akb-2012-give-me-five-baby-blossom-request-hour-first-live-performance', event_date: '2012-01-22',
    title_ja: '25th single「GIVE ME FIVE!」Baby Blossom首次現場演出', source_ids: ['AKB15-S2358', 'AKB15-S2178'], claim_ids: ['AKB15-C2352'],
    related_event_ids: ['akb-2012-25th-single-release-catalogue'],
    source_limit: 'ORICON同期報道及官方目錄支持團體首次公開演出、樂隊編成與其後單曲發行；不代表個別玩家到場或在更早時已知練習。'
  },
  {
    event_id: 'akb-2012-manatsu-sounds-good-selection-announcement-and-first-performance', topic_id: 'akb_2012_26th_single_selection_and_first_performance',
    event_family_id: 'akb-2012-manatsu-sounds-good-selection-announcement-and-first-performance', event_date: '2012-03-24',
    title_ja: '26th single「真夏のSounds good !」36人選拔發表與初披露', source_ids: ['AKB15-S2355', 'AKB15-S2178'], claim_ids: ['AKB15-C2350'],
    related_event_ids: [],
    source_limit: 'ORICON同期報道點名36人及初披露；來源註明Team affiliation採組閣前狀態。不推定玩家到場、看過或聽過。'
  },
  {
    event_id: 'akb-2012-27th-single-gingham-check-first-week-chart-result', topic_id: 'akb_2012_gingham_check_first_week_chart_result',
    event_family_id: 'akb-2012-27th-single-gingham-check-first-week-chart-result', event_date: '2012-09-04',
    title_ja: '27th single「ギンガムチェック」ORICON初週榜結果', source_ids: ['AKB15-S2360', 'AKB15-S65', 'AKB15-S2178'], claim_ids: ['AKB15-C2354', 'AKB15-C75', 'AKB15-C2292'],
    related_event_ids: ['akb-4th-senbatsu-election-results-2012-06-06', 'akb-2012-27th-single-release-catalogue'],
    source_limit: '同期報道分開發行、榜期與估算銷量；榜單數字不等於唯一買家、粉絲人數或個別玩家消費。'
  },
  {
    event_id: 'akb-2012-uza-release-formats-and-new-team-couplings', topic_id: 'akb_2012_uza_single_release_and_team_songs',
    event_family_id: 'akb-2012-uza-release-formats-and-new-team-couplings', event_date: '2012-10-31',
    title_ja: '28th single「UZA」發售與新Team歌曲版本', source_ids: ['AKB15-S675', 'AKB15-S676'], claim_ids: ['AKB15-C670'],
    related_event_ids: ['akb-2012-uza-first-live-performance-and-double-center', 'akb-2012-new-team-system-effective-date'],
    source_limit: '官方商品資料確認發售與版本收錄差異；不假定玩家購買任何版本或取得全部DVD內容。'
  },
  {
    event_id: 'akb-2012-29th-single-eien-pressure-and-mv-request', topic_id: 'akb_2012_eien_pressure_release_and_first_center_topic',
    event_family_id: 'akb-2012-29th-single-eien-pressure-and-mv-request', event_date: '2012-11-08/2012-12-05',
    title_ja: '29th single「永遠プレッシャー」發售與Music Video Request回響', source_ids: ['AKB15-S659', 'AKB15-S661', 'AKB15-S662'], claim_ids: ['AKB15-C653', 'AKB15-C656'],
    related_event_ids: ['akb-2012-29th-janken-budokan-results-and-selection'],
    source_limit: '猜拳大會選拔與MV Request投票是不同公開機制；不推定玩家參賽、投票、購買或入選。'
  },
];

const targetRows = coverage.member_years.filter((row) => row.year === 2012 && floorFor(row) >= 5 && (topicMap.get(row.member_id + '@2012')?.size || 0) < floorFor(row));
const baselinePriority = targetRows.map((row) => row.name_ja + ':' + (topicMap.get(row.member_id + '@2012')?.size || 0) + '/' + floorFor(row));
const baselineGap = targetRows.reduce((sum, row) => sum + floorFor(row) - (topicMap.get(row.member_id + '@2012')?.size || 0), 0);
if (targetRows.length !== 6 || baselineGap !== 12) throw new Error('Expected six current H865 2012 priority rows / 12 gap slots, got ' + targetRows.length + '/' + baselineGap);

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
  const key = row.member_id + '@2012';
  const beforeSet = topicMap.get(key) || new Set();
  const beforeCount = beforeSet.size;
  const needed = topics.filter((topic) => !beforeSet.has(topic.topic_id));
  for (const topic of needed) {
    ownerCredits.push({
      member_id: row.member_id,
      member_year_id: key,
      year: 2012,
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
      credit_basis: 'An existing source-backed 2012 single release, performance, selection, or chart topic is linked as group-year context for a current H865 early-cohort/Kami8 underfloor row. It does not claim this person was selected, recorded, performed, attended, purchased, listened, or knew the item at the time; delayed discovery and no exposure remain valid.',
    });
  }
  for (const topic of needed) add(row.member_id, 2012, topic.topic_id);
}
const after = rollup();
const afterYearRows = coverage.member_years.filter((row) => row.year === 2012).map((row) => ({
  member_id: row.member_id, name_ja: row.name_ja, cohort_label: row.cohort_label || 'unknown',
  reference_floor: floorFor(row), topic_count: topicMap.get(row.member_id + '@2012')?.size || 0,
}));
const yearUnderfloor = afterYearRows.filter((row) => row.topic_count < row.reference_floor);
const priorityUnderfloor = afterYearRows.filter((row) => historicalKami8.has(row.name_ja) || /^([1-7])期$|^1\.5期$/.test(row.cohort_label)).filter((row) => row.topic_count < row.reference_floor);
const priority = {
  batch: 'H909', year: 2012, status: 'post_h909_research_overlay_reference_snapshot',
  baseline_before_overlay: baseline,
  after_overlay: after,
  year_2012: {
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
  batch: 'H909',
  created_at: '2026-12-01',
  status: 'research_only_2012_single_release_and_performance_shared_context',
  year: 2012,
  candidate_event_families_reviewed: topicSpecs.length,
  distinct_topics_reviewed: topicSpecs.length,
  distinct_owner_topic_links_added: ownerCredits.length,
  new_sources_added: 0,
  new_claims_added: 0,
  new_central_events_added: 0,
  new_member_events_added: 0,
  new_member_year_rows_added: 0,
  new_event_families_added: 0,
  evidence_scope: 'Reuse five distinct existing source-backed AKB48 2012 single/performance/selection/chart topics for all currently listed H865 early-cohort/Kami8 underfloor canonical year rows. The complete annual inventory also includes every current 2012 member-year, all indexed individual member-event records and all dated 2012 group-event ledger records. Shared links are year-level group context, not individual credits or player exposure.',
  baseline: {
    h865_known_member_year_rows: baseline.rows,
    h865_rows_meeting_reference: baseline.rows_meeting_floor,
    h865_minimum_gap_slots: baseline.minimum_assignment_gap_slots,
    h865_preferred_gap_slots: baseline.preferred_assignment_gap_slots,
    year_2012_priority_underfloor_rows: targetRows.length,
    year_2012_priority_gap_slots: baselineGap,
    year_2012_priority_names: baselinePriority,
  },
  after: {
    h865_known_member_year_rows: after.rows,
    h865_rows_meeting_reference: after.rows_meeting_floor,
    h865_minimum_gap_slots: after.minimum_assignment_gap_slots,
    h865_preferred_gap_slots: after.preferred_assignment_gap_slots,
    year_2012_known_member_year_rows: afterYearRows.length,
    year_2012_priority_underfloor_rows: priority.year_2012.known_early_kami8_underfloor_rows,
    year_2012_priority_gap_slots: priority.year_2012.known_early_kami8_gap_slots,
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
    chronology + '/member-year-overlay-rebase-h766.json', chronology + '/member-year-owner-topic-crosswalk-h906.json', chronology + '/member-year-owner-topic-crosswalk-h908.json',
    milestones + '/member-priority-tiers.json', milestones + '/events.json', milestones + '/member-events.json',
    milestones + '/sources.json', milestones + '/claims.json', 'output/h908/h865-opportunity-scan-after-overlay.json',
  ].map((file) => ({ file, sha256: sha(file) })),
};

if (verify) {
  const savedCrosswalk = read(outCrosswalk);
  const savedPriority = read(outPriority);
  if (JSON.stringify(savedCrosswalk) !== JSON.stringify(crosswalk)) throw new Error('Saved H909 crosswalk differs from fresh reconstruction.');
  if (JSON.stringify(savedPriority) !== JSON.stringify(priority)) throw new Error('Saved H909 H865 outcome differs from fresh reconstruction.');
  console.log(JSON.stringify({ status: 'read_only_reconstruction_matches_saved_H909_outputs', owners: ownerCredits.length, distinctTopics: topicSpecs.length, before: crosswalk.baseline, after: crosswalk.after }, null, 2));
  process.exit(0);
}
if (!write) throw new Error('Use --write once to create H909 outputs, or --verify-existing for a read-only reconstruction.');
if (fs.existsSync(path.join(root, outCrosswalk)) || fs.existsSync(path.join(root, outPriority))) throw new Error('Refusing to overwrite an existing H909 crosswalk or priority snapshot.');
fs.mkdirSync(path.dirname(path.join(root, outCrosswalk)), { recursive: true });
fs.mkdirSync(path.dirname(path.join(root, outPriority)), { recursive: true });
fs.writeFileSync(path.join(root, outCrosswalk), JSON.stringify(crosswalk, null, 2) + '\n', 'utf8');
fs.writeFileSync(path.join(root, outPriority), JSON.stringify(priority, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'H909_outputs_written_once', owner_topic_links_added: ownerCredits.length, distinct_topics: topicSpecs.length, before: crosswalk.baseline, after: crosswalk.after }, null, 2));
