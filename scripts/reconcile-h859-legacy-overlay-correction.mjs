import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (relativePath) => JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
const write = (relativePath, value) => fs.writeFileSync(path.join(root, relativePath), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const coverage = read(`${chronology}/member-year-coverage.json`);
const h784 = read(`${chronology}/member-year-priority-census-h784.json`);
const h826 = read(`${chronology}/member-year-owner-topic-overlay-reconciliation-h826.json`);
const h766 = read(`${chronology}/member-year-overlay-rebase-h766.json`);
const h778 = read(`${chronology}/member-year-overlay-rebase-h778.json`);
const prior = ['h828', 'h829', 'h830', 'h831'].map((id) => read(`${chronology}/member-year-owner-topic-crosswalk-${id}.json`));
const h857 = read(`${chronology}/member-year-owner-topic-crosswalk-h857.json`);
const h858 = read(`${chronology}/member-year-owner-topic-crosswalk-h858.json`);
const oldH858 = read('output/h859/prewrite-2026-11-27/data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h858.json');
const tiers = read('data/research/2026-10-25-akb-milestones/member-priority-tiers.json');
const matrix = read('config/qa/history-interaction-matrix.json');

const memberYears = new Map(coverage.member_years.map((row) => [`${row.member_id}@${row.year}`, row]));
const topicSets = new Map();
const addTopic = (memberId, year, topicId) => {
  const key = `${memberId}@${year}`;
  if (!topicSets.has(key)) topicSets.set(key, new Set());
  topicSets.get(key).add(topicId);
};
for (const row of h784.complete_rows) for (const topicId of row.counted_topic_group_ids ?? []) addTopic(row.member_id, row.year, topicId);
for (const row of coverage.member_years) for (const topicId of row.counted_topic_ids ?? []) addTopic(row.member_id, row.year, topicId);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const crosswalk of prior) for (const row of crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);

const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => kami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label ?? '') ? 5 : 3;
const rollup = () => {
  let meeting = 0;
  let minGap = 0;
  let preferredGap = 0;
  for (const [key, row] of memberYears) {
    const count = topicSets.get(key)?.size ?? 0;
    const floor = floorFor(row);
    if (count >= floor) meeting += 1;
    minGap += Math.max(0, floor - count);
    preferredGap += Math.max(0, (floor === 3 ? 5 : floor) - count);
  }
  return {
    rows: memberYears.size,
    rows_meeting_floor: meeting,
    rows_below_floor: memberYears.size - meeting,
    minimum_assignment_gap_slots: minGap,
    preferred_assignment_gap_slots: preferredGap,
    known_row_meeting_rate_percent: Number(((meeting / memberYears.size) * 100).toFixed(1)),
  };
};
const snapshot = () => new Map([...memberYears.keys()].map((key) => [key, topicSets.get(key)?.size ?? 0]));
const floorCrossings = (before) => [...memberYears].filter(([key, row]) => (before.get(key) ?? 0) < floorFor(row) && (topicSets.get(key)?.size ?? 0) >= floorFor(row)).map(([key]) => key).sort();

const beforeLegacy = rollup();
if (beforeLegacy.rows !== 1412 || beforeLegacy.rows_meeting_floor !== 632 || beforeLegacy.minimum_assignment_gap_slots !== 1504 || beforeLegacy.preferred_assignment_gap_slots !== 2982) {
  throw new Error(`H859 pre-H766 baseline drift: ${JSON.stringify(beforeLegacy)}`);
}
const preH766Topics = snapshot();
const h766Keys = new Set();
const badJoins = [];
for (const link of h766.links) {
  const key = `${link.member_id}@${link.year}`;
  const row = memberYears.get(key);
  const identity = coverage.members.filter((item) => item.id === link.member_id);
  const creditKey = `${key}|${link.topic_id}`;
  if (!row || row.name_ja !== link.name_ja || identity.length !== 1 || identity[0].name_ja !== link.name_ja || !link.member_year_id.endsWith(`@${link.year}`)) {
    badJoins.push({ member_year_id: link.member_year_id, name_ja: link.name_ja });
    continue;
  }
  if (h766Keys.has(creditKey)) throw new Error(`Duplicate H766 credit: ${creditKey}`);
  if (topicSets.get(key)?.has(link.topic_id)) throw new Error(`H766 credit already present in the effective base: ${creditKey}`);
  h766Keys.add(creditKey);
  addTopic(link.member_id, link.year, link.topic_id);
}
if (badJoins.length || h766.links.length !== 69 || h766Keys.size !== 69) throw new Error(`H766 link validation failed: rows=${h766.links.length}, unique=${h766Keys.size}, invalid=${badJoins.length}`);
const afterH766 = rollup();
const h766Crossings = floorCrossings(preH766Topics);
if (afterH766.rows_meeting_floor !== 641 || afterH766.minimum_assignment_gap_slots !== 1492 || afterH766.preferred_assignment_gap_slots !== 2954 || h766Crossings.length !== 9) {
  throw new Error(`H766 restored rollup drift: ${JSON.stringify(afterH766)}, crossings=${h766Crossings.length}`);
}

const preH857Topics = snapshot();
for (const row of h857.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
const afterH857 = rollup();
const h857Crossings = floorCrossings(preH857Topics);
if (h857.owner_credits.length !== 23 || afterH857.rows_meeting_floor !== 648 || afterH857.minimum_assignment_gap_slots !== 1475 || afterH857.preferred_assignment_gap_slots !== 2931 || h857Crossings.length !== 7) {
  throw new Error(`H857 corrected rollup drift: ${JSON.stringify(afterH857)}, credits=${h857.owner_credits.length}, crossings=${h857Crossings.length}`);
}

const h778Rank16 = h778.ranked_member_crosswalk.filter((row) => row.member_year_owner_link_new);
const h778SelectedTopic = h778.selected_topics.find((row) => row.event_id === 'akb-2016-45th-sousenkyo-final-results-2016-06-18');
const h784Kojima = h784.complete_rows.find((row) => row.member_id === 'akb-person:d49b6f930135' && row.year === 2016);
const h784FinalAliases = ['akb_2016_45th_sousenkyo_final_rank', 'minegishi_2016_45th_single_sousenkyo_result'];
if (h778Rank16.length !== 1 || h778Rank16[0].canonical_name_ja !== '小嶋陽菜' || !h778SelectedTopic || !h784Kojima || !h784FinalAliases.some((alias) => h784Kojima.counted_topic_group_ids.includes(alias))) {
  throw new Error('H778 rank-16 and H784 central-only final-result alias could not be joined for deduplication.');
}

const preH858Topics = snapshot();
for (const row of h858.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
const afterH858 = rollup();
const h858Crossings = floorCrossings(preH858Topics);
if (h858.before_rollup.rows_meeting_floor !== 648 || h858.before_rollup.minimum_assignment_gap_slots !== 1475 || h858.before_rollup.preferred_assignment_gap_slots !== 2931 || h858.owner_credits.length !== 24 || afterH858.rows_meeting_floor !== 655 || afterH858.minimum_assignment_gap_slots !== 1463 || afterH858.preferred_assignment_gap_slots !== 2918 || h858Crossings.length !== 7) {
  throw new Error(`H858 corrected rollup drift: ${JSON.stringify(afterH858)}, credits=${h858.owner_credits.length}, crossings=${h858Crossings.length}`);
}
if (oldH858.before_rollup.rows_meeting_floor !== 639 || oldH858.after_rollup.rows_meeting_floor !== 646) throw new Error('H858 pre-correction snapshot did not match the superseded report.');

const artifact = {
  schema: 'akb-member-year-overlay-correction-audit-v1',
  id: 'H859',
  created_at: '2026-11-27',
  status: 'corrected_effective_overlay_reconciled_research_only',
  inputs: [
    `${chronology}/member-year-coverage.json`,
    `${chronology}/member-year-priority-census-h784.json`,
    `${chronology}/member-year-owner-topic-overlay-reconciliation-h826.json`,
    `${chronology}/member-year-overlay-rebase-h766.json`,
    `${chronology}/member-year-overlay-rebase-h778.json`,
    ...['h828', 'h829', 'h830', 'h831'].map((id) => `${chronology}/member-year-owner-topic-crosswalk-${id}.json`),
    `${chronology}/member-year-owner-topic-crosswalk-h857.json`,
    `${chronology}/member-year-owner-topic-crosswalk-h858.json`,
    'output/h859/prewrite-2026-11-27/data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h858.json',
  ],
  correction: {
    superseded_report: { h858_meeting_rows: 646, known_rows: 1412, percent: 45.8 },
    reason: 'H858 baseline reconstruction omitted the 69 source-linked H766 owner credits. The old percentage undercounted previously researched credits; it was not a new historical finding.',
    h766_owner_links_restored: h766Keys.size,
    h766_invalid_member_year_or_identity_joins: badJoins.length,
    h766_duplicate_owner_keys: 0,
    h778_new_crosswalk_credit_already_counted_in_h784: true,
    h778_identity: '小嶋陽菜 (rank 16 crosswalk; public persona disclosed as にゃんにゃん仮面 at the result date)',
    h778_h784_aliases: h784FinalAliases.filter((alias) => h784Kojima.counted_topic_group_ids.includes(alias)),
    no_new_canonical_member_year_rows: true,
    no_runtime_or_playable_changes: true,
  },
  stage_rollups: [
    { stage: 'H856 prior effective known-row baseline', ...beforeLegacy },
    { stage: 'H766 legacy credits restored (+69 owner links)', ...afterH766, minimum_gap_change: beforeLegacy.minimum_assignment_gap_slots - afterH766.minimum_assignment_gap_slots, preferred_gap_change: beforeLegacy.preferred_assignment_gap_slots - afterH766.preferred_assignment_gap_slots, floor_crossings: h766Crossings.length },
    { stage: 'H857 2014 shared-roster batch (+23 owner links)', ...afterH857, floor_crossings: h857Crossings.length },
    { stage: 'H858 2016 roster batch (+24 owner links)', ...afterH858, floor_crossings: h858Crossings.length },
  ],
  final_known_row_meeting_rate_percent: afterH858.known_row_meeting_rate_percent,
  full_member_year_denominator: null,
  overall_game_completion_percent: null,
  runtime_verified: false,
};

const matrixRow = {
  id: 'H859',
  subject: 'H766-H858有效成員人年owner-topic overlay基線修正與累積重算',
  year_range: '2014/2016 effective-overlay reconciliation',
  source_ids: [],
  claim_ids: [],
  claim_source: 'Existing source-backed H766/H778/H857/H858 artifacts; no new claims.',
  research_status: 'Audit found that the H858 reconstruction omitted 69 valid H766 owner credits. Rebuilt the sequence from H784/H826/H828-H831, restored H766, then applied H857 and H858 owner credits. H778 rank-16 小嶋陽菜 crosswalk is deduplicated against her existing H784 central-only final-result topic alias.',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Reproduce known-row floor rollups of 632 -> 641 after 69 H766 owner credits -> 648 after 23 H857 credits -> 655 after 24 H858 credits, all over the same 1,412 known rows. Verify exact H766 identity/year joins, H778/H784 final-result alias dedupe, 9/7/7 stage floor crossings, minimum/preferred gaps 1,504 -> 1,492 -> 1,475 -> 1,463 and 2,982 -> 2,954 -> 2,931 -> 2,918. Keep full denominator and overall completion unknown; no runtime claim.',
  evidence: [
    `${chronology}/member-year-overlay-rebase-h766.json`,
    `${chronology}/member-year-overlay-rebase-h778.json`,
    `${chronology}/member-year-owner-topic-crosswalk-h857.json`,
    `${chronology}/member-year-owner-topic-crosswalk-h858.json`,
    `${chronology}/member-year-owner-topic-crosswalk-h859.json`,
    'scripts/reconcile-h859-legacy-overlay-correction.mjs',
    'docs/qa/h859-legacy-overlay-correction-static-acceptance.md',
  ],
  known_member_year_rows_reconciled: 1412,
  shared_event_families: 0,
  candidate_families_reviewed: 0,
  source_roster_names: 0,
  owner_assignments_added: 0,
  minimum_deficit_slots_reduced: 0,
  preferred_deficit_slots_reduced: 0,
  full_2009_gap_ledger_rebuilt: false,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  validation_status: 'Static cumulative overlay reconstruction and identity/topic alias assertions passed; no runtime validation.',
  validation_diff: 'docs/qa/h859-legacy-overlay-correction-static-acceptance.md',
};
const index = matrix.rows.findIndex((row) => row.id === 'H859');
if (index < 0) {
  matrix.rows.push(matrixRow);
  matrix.counts.checks += 1;
  matrix.counts.reference_study_only += 1;
} else matrix.rows[index] = matrixRow;
matrix.counts.rows = matrix.rows.length;
if (matrix.counts.rows !== 639 || matrix.counts.checks !== 637 || matrix.rows.length !== 639) {
  throw new Error(`H859 matrix count drift: ${JSON.stringify(matrix.counts)}`);
}

write(`${chronology}/member-year-owner-topic-crosswalk-h859.json`, artifact);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ id: 'H859', stages: artifact.stage_rollups, old_report: artifact.correction.superseded_report, h766_links: h766Keys.size, h778_alias_deduped: true, history_rows: matrix.counts.rows, history_checks: matrix.counts.checks }, null, 2));
