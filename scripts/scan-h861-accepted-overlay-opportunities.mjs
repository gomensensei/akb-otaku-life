import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (relativePath) => JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
const coverage = read(`${chronology}/member-year-coverage.json`);
const census = read(`${chronology}/member-year-priority-census-h784.json`);
const h826 = read(`${chronology}/member-year-owner-topic-overlay-reconciliation-h826.json`);
const h766 = read(`${chronology}/member-year-overlay-rebase-h766.json`);
const crosswalks = ['h828', 'h829', 'h830', 'h831'].map((id) => read(`${chronology}/member-year-owner-topic-crosswalk-${id}.json`));
const h857 = read(`${chronology}/member-year-owner-topic-crosswalk-h857.json`);
const h858 = read(`${chronology}/member-year-owner-topic-crosswalk-h858.json`);
const h860 = read(`${chronology}/member-year-owner-topic-crosswalk-h860.json`);
const tiers = read('data/research/2026-10-25-akb-milestones/member-priority-tiers.json');
const memberYears = new Map(coverage.member_years.map((row) => [`${row.member_id}@${row.year}`, row]));
const topicSets = new Map();
const add = (memberId, year, topicId) => {
  const key = `${memberId}@${year}`;
  if (!topicSets.has(key)) topicSets.set(key, new Set());
  topicSets.get(key).add(topicId);
};
for (const row of census.complete_rows) for (const topicId of row.counted_topic_group_ids ?? []) add(row.member_id, row.year, topicId);
for (const row of coverage.member_years) for (const topicId of row.counted_topic_ids ?? []) add(row.member_id, row.year, topicId);
for (const row of h826.credits) add(row.member_id, row.year, row.topic_id);
for (const crosswalk of crosswalks) for (const row of crosswalk.owner_credits) add(row.member_id, row.year, row.topic_id);
for (const row of h766.links) add(row.member_id, row.year, row.topic_id);
for (const row of h857.owner_credits) add(row.member_id, row.year, row.topic_id);
for (const row of h858.owner_credits) add(row.member_id, row.year, row.topic_id);
for (const row of h860.added_owner_credits) add(row.member_year_id.split('@')[0], Number(row.member_year_id.split('@').at(-1)), row.topic_id);

const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => kami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label ?? '') ? 5 : 3;
const rollup = () => {
  let meeting = 0;
  let minimumGap = 0;
  let preferredGap = 0;
  for (const [key, row] of memberYears) {
    const count = topicSets.get(key)?.size ?? 0;
    const floor = floorFor(row);
    if (count >= floor) meeting += 1;
    minimumGap += Math.max(0, floor - count);
    preferredGap += Math.max(0, (floor === 3 ? 5 : floor) - count);
  }
  return { rows: memberYears.size, rows_meeting_floor: meeting, rows_below_floor: memberYears.size - meeting, minimum_gap: minimumGap, preferred_gap: preferredGap };
};
const topicCounts = () => new Map([...memberYears.keys()].map((key) => [key, topicSets.get(key)?.size ?? 0]));
const crossingsSince = (before) => [...memberYears].filter(([key, row]) => (before.get(key) ?? 0) < floorFor(row) && (topicSets.get(key)?.size ?? 0) >= floorFor(row)).map(([key]) => key).sort();

const before = rollup();
if (before.rows !== 1412 || before.rows_meeting_floor !== 718 || before.minimum_gap !== 1325 || before.preferred_gap !== 2746) throw new Error(`H860 baseline drift: ${JSON.stringify(before)}`);
const h860TopicSnapshot = topicCounts();
const candidates = [
  ['H768', `${chronology}/member-year-overlay-rebase-h768.json`, 'validated_research_only_no_regressions_vs_h767', 2009],
  ['H772', `${chronology}/member-year-overlay-rebase-h772.json`, 'validated_research_only_zero_status_regressions_vs_h771', 2013],
  ['H773', `${chronology}/member-year-overlay-rebase-h773.json`, 'validated_research_only_zero_status_regressions_vs_h772', 2009],
  ['H774', `${chronology}/member-year-overlay-rebase-h774.json`, 'validated_research_only_zero_status_regressions_vs_h773', 2009],
  ['H775', `${chronology}/member-year-overlay-rebase-h775.json`, 'validated_research_only_zero_status_regressions_vs_h774', 2009],
  ['H776', `${chronology}/member-year-overlay-rebase-h776.json`, 'validated_research_only_zero_status_regressions_vs_h775', 2013],
  ['H777', `${chronology}/member-year-overlay-rebase-h777.json`, 'validated_research_only_zero_status_regressions_vs_h776', 2018],
];
const stage = [];
const newCredits = [];
const duplicates = [];
const invalid = [];
for (const [batchId, artifactPath, expectedStatus, defaultYear] of candidates) {
  const artifact = read(artifactPath);
  if (artifact.status !== expectedStatus) throw new Error(`${batchId} status drift: ${artifact.status}`);
  const pre = topicCounts();
  let added = 0;
  let duplicate = 0;
  for (const row of artifact.links) {
    const year = Number(row.year ?? (row.member_year_id ? row.member_year_id.split('@').at(-1) : defaultYear));
    const rowName = row.name_ja ?? row.member_name_ja;
    const key = `${row.member_id}@${year}`;
    const known = memberYears.get(key);
    if (!known || !row.topic_id || !(row.source_ids?.length) || !(row.claim_ids?.length) || (row.member_year_id && row.member_year_id !== key) || known.name_ja !== rowName) {
      invalid.push({ batch_id: batchId, member_year_id: row.member_year_id, member_id: row.member_id, year, name_ja: rowName, topic_id: row.topic_id, source_ids: row.source_ids, claim_ids: row.claim_ids });
      continue;
    }
    if (topicSets.get(key)?.has(row.topic_id)) {
      duplicate += 1;
      duplicates.push({ batch_id: batchId, member_year_id: key, topic_id: row.topic_id });
      continue;
    }
    add(row.member_id, Number(row.year), row.topic_id);
    added += 1;
    newCredits.push({ batch_id: batchId, member_year_id: key, name_ja: rowName, topic_id: row.topic_id, event_family_id: row.event_family_id ?? row.event_id ?? row.topic_id, source_ids: row.source_ids, claim_ids: row.claim_ids });
  }
  stage.push({ batch_id: batchId, artifact: artifactPath, status: artifact.status, candidate_rows: artifact.links.length, projected_unique_credits: added, exact_duplicates_after_prior_batches: duplicate, invalid_joins: invalid.filter((row) => row.batch_id === batchId).length, projected_floor_crossings: crossingsSince(pre).length, projected_after: rollup() });
}
const h779Path = `${chronology}/member-year-overlay-rebase-h779.json`;
const h779 = read(h779Path);
if (h779.status !== 'validated_research_only' || h779.validation?.status !== 'passed_with_188_inherited_failures' || h779.validation?.runtime_verified !== false) throw new Error('H779 status boundary drift.');
const h779Topic = h779.selected_topics.find((row) => row.event_id === 'akb-2013-senbatsu-election-final-results-and-center-transition')?.topic_id;
if (!h779Topic) throw new Error('H779 selected 2013 election topic missing.');
const h779Eligible = h779.ranked_member_crosswalk.filter((row) => row.owner_link_added && row.group_at_result_includes_AKB48 && row.member_year_record_exists && row.member_id.startsWith('akb-person:'));
const h779Pre = topicCounts();
let h779Added = 0;
let h779Duplicates = 0;
for (const row of h779Eligible) {
  const key = row.member_year_id;
  const known = memberYears.get(key);
  if (!row.member_id.startsWith('akb-person:') || !known || known.name_ja !== row.canonical_name_ja || !h779.source_ids.length || !h779.claim_ids.length) {
    invalid.push({ batch_id: 'H779', member_year_id: key, member_id: row.member_id, name_ja: row.canonical_name_ja, topic_id: h779Topic, source_ids: h779.source_ids, claim_ids: h779.claim_ids });
    continue;
  }
  if (topicSets.get(key)?.has(h779Topic)) {
    h779Duplicates += 1;
    duplicates.push({ batch_id: 'H779', member_year_id: key, topic_id: h779Topic });
    continue;
  }
  add(row.member_id, 2013, h779Topic);
  h779Added += 1;
  newCredits.push({ batch_id: 'H779', member_year_id: key, name_ja: row.canonical_name_ja, topic_id: h779Topic, event_family_id: h779.selected_topics[0].event_id, source_ids: h779.source_ids, claim_ids: h779.claim_ids });
}
stage.push({ batch_id: 'H779', artifact: h779Path, status: h779.status, candidate_rows: h779.ranked_member_crosswalk.length, eligible_canonical_akb_rows: h779Eligible.length, projected_unique_credits: h779Added, exact_duplicates_after_prior_batches: h779Duplicates, invalid_joins: invalid.filter((row) => row.batch_id === 'H779').length, projected_floor_crossings: crossingsSince(h779Pre).length, projected_after: rollup(), inherited_validation_failures: h779.validation.failed, h779_own_assertion_status: h779.validation.diff ? read('output/h779/r15-diff-2026-11-26.json').added.find((row) => row.name.includes('H779'))?.status : null });
const after = rollup();
const projectedCrossings = crossingsSince(h860TopicSnapshot);
const result = {
  schema: 'akb-accepted-overlay-opportunity-scan-v1',
  id: 'H861',
  created_at: '2026-11-28',
  status: 'validated_existing_overlay_candidates_scanned_not_applied',
  baseline_h860: before,
  scan_scope: candidates.map(([batch_id, artifact, expected_status]) => ({ batch_id, artifact, expected_status })),
  counts: { candidate_artifacts: candidates.length + 1, source_or_roster_rows_reviewed: candidates.reduce((n, [, p]) => n + read(p).links.length, 0) + h779.ranked_member_crosswalk.length, projected_unique_credits: newCredits.length, exact_duplicates_within_h860_or_prior_candidate_batches: duplicates.length, invalid_joins: invalid.length, projected_floor_crossings: projectedCrossings.length, h779_canonical_eligible_rows: h779Eligible.length, h779_withheld_noncanonical_or_nonowner_rows: h779.ranked_member_crosswalk.length - h779Eligible.length },
  stages: stage,
  projected_after_all_scanned_batches: after,
  projected_new_owner_credits: newCredits,
  exact_duplicate_links: duplicates,
  invalid_candidate_joins: invalid,
  exclusions: [
    { artifact: `${chronology}/member-year-overlay-rebase-h769.json`, reason: 'zero owner links' },
    { artifact: `${chronology}/member-year-overlay-rebase-h778.json`, reason: 'zero links; candidate comparison has no new adopted owner links' },
    { artifact: `${chronology}/member-year-overlay-rebase-h779.json`, reason: '26 rows explicitly marked owner_link_added with a canonical AKB identity and existing year row were scanned and all were exact duplicates. The remaining 38 roster rows were withheld from owner credit, including the noncanonical 渡辺麻友 candidate row. H779 validation has 188 inherited failures, so its own H779 assertion was separately checked against the recorded diff.' },
    { artifact: 'H724–H754 candidate and reserve artifacts not in the H860 allowlist', reason: 'not promoted solely because a candidate ledger exists; selected H745/H748–H752 were already included in H860' },
  ],
  status_boundary: 'Projected owner-topic accounting only. This scan does not apply candidate rows, add canonical events, or verify gameplay. H779 noncanonical and non-owner rows remain excluded; its 26 canonical eligible links are already present in H860.',
  runtime_verified: false,
};
const matrix = read('config/qa/history-interaction-matrix.json');
const existingIndex = matrix.rows.findIndex((row) => row.id === 'H861');
const matrixBaseline = { ...matrix.counts };
if (existingIndex >= 0) {
  const old = matrix.rows[existingIndex];
  if (old.runtime_status !== 'reference_study_only' || old.runtime_verified !== false) throw new Error('Existing H861 matrix row is not research-only.');
  matrixBaseline.rows -= 1;
  matrixBaseline.checks -= 1;
  matrixBaseline.reference_study_only -= 1;
}
const matrixRow = {
  id: 'H861',
  subject: 'H768／H772–H777及H779已驗owner overlay對H860有效topic union的淨增機會掃描',
  year_range: '2009, 2013, 2018',
  source_ids: [...new Set([...candidates.flatMap(([, artifactPath]) => read(artifactPath).links.flatMap((row) => row.source_ids ?? [])), ...h779.source_ids])].sort(),
  claim_ids: [...new Set([...candidates.flatMap(([, artifactPath]) => read(artifactPath).links.flatMap((row) => row.claim_ids ?? [])), ...h779.claim_ids])].sort(),
  claim_source: 'Previously validated H768/H772–H777 overlay ledgers and H779 selected 2013 election roster crosswalk; H861 only performed exact-union opportunity accounting.',
  research_status: 'Reviewed 199 prior owner/roster rows against H860. All 135 direct overlay links and 26 canonical AKB owner-add rows in H779 were exact-topic duplicates; 38 other H779 roster rows were not credited. Net new owner topics and floor crossings are both zero. H779 own assertion is PASS in the recorded diff; 188 inherited validation failures remain unchanged.',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Rebuild H860 718/1,412 baseline; scan accepted status and source/claim-backed links from H768/H772–H777 and H779 canonical crosswalk rows; require exact member identity, existing member-year and topic ID; deduplicate against H860 and prior candidates; assert 199 reviewed roster/owner rows, 161 exact duplicates, 0 invalid joins, 0 new credits and 0 floor crossings. H779 candidate/non-owner rows remain uncredited. No runtime or gameplay claim.',
  evidence: [...candidates.map(([, artifactPath]) => artifactPath), h779Path, 'output/h779/r15-diff-2026-11-26.json', 'scripts/scan-h861-accepted-overlay-opportunities.mjs', `${chronology}/member-year-owner-topic-opportunity-scan-h861.json`, 'docs/research/accepted-owner-overlay-opportunity-scan-h861.md'],
  known_member_year_rows_reconciled: after.rows,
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
  validation_status: 'Static opportunity scan passed: all scanned source-backed candidate owner topics already exist in H860; no net credit or floor crossing.',
  validation_diff: 'docs/research/accepted-owner-overlay-opportunity-scan-h861.md',
};
if (existingIndex >= 0) matrix.rows[existingIndex] = matrixRow;
else {
  matrix.rows.push(matrixRow);
  matrix.counts.checks += 1;
  matrix.counts.reference_study_only += 1;
}
matrix.counts.rows = matrix.rows.length;
if (matrixBaseline.rows !== 640 || matrixBaseline.checks !== 638 || matrix.counts.rows !== 641 || matrix.counts.checks !== 639 || matrix.counts.reference_study_only !== 29 || matrix.counts.runtime_verified_contracts !== 0) throw new Error(`H861 matrix count drift: ${JSON.stringify({ matrixBaseline, matrix: matrix.counts })}`);
result.matrix = matrix.counts;
if (result.counts.source_or_roster_rows_reviewed !== 199 || result.counts.exact_duplicates_within_h860_or_prior_candidate_batches !== 161 || result.counts.projected_unique_credits !== 0 || result.counts.invalid_joins !== 0 || result.counts.projected_floor_crossings !== 0 || after.rows_meeting_floor !== 718 || after.minimum_gap !== 1325 || after.preferred_gap !== 2746) {
  throw new Error(`H861 opportunity scan drift: ${JSON.stringify({ counts: result.counts, after })}`);
}
const out = `${chronology}/member-year-owner-topic-opportunity-scan-h861.json`;
fs.writeFileSync(path.join(root, out), `${JSON.stringify(result, null, 2)}\n`, 'utf8');
fs.writeFileSync(path.join(root, 'config/qa/history-interaction-matrix.json'), `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ id: result.id, baseline: before, counts: result.counts, after: result.projected_after_all_scanned_batches, matrix: result.matrix, stage: stage.map(({ batch_id, candidate_rows, projected_unique_credits, exact_duplicates_after_prior_batches, invalid_joins, projected_floor_crossings }) => ({ batch_id, candidate_rows, projected_unique_credits, exact_duplicates_after_prior_batches, invalid_joins, projected_floor_crossings })), exclusions: result.exclusions }, null, 2));
