import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const read = (relativePath) => JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
const write = (relativePath, value) => fs.writeFileSync(path.join(root, relativePath), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const coverage = read(`${chronology}/member-year-coverage.json`);
const census = read(`${chronology}/member-year-priority-census-h784.json`);
const h826 = read(`${chronology}/member-year-owner-topic-overlay-reconciliation-h826.json`);
const h766 = read(`${chronology}/member-year-overlay-rebase-h766.json`);
const previousCrosswalks = ['h828', 'h829', 'h830', 'h831'].map((id) => read(`${chronology}/member-year-owner-topic-crosswalk-${id}.json`));
const h857 = read(`${chronology}/member-year-owner-topic-crosswalk-h857.json`);
const h858 = read(`${chronology}/member-year-owner-topic-crosswalk-h858.json`);
const tiers = read(`${milestones}/member-priority-tiers.json`);
const matrix = read('config/qa/history-interaction-matrix.json');

const memberYears = new Map(coverage.member_years.map((row) => [`${row.member_id}@${row.year}`, row]));
const identityRows = new Map();
for (const member of coverage.members) {
  const rows = identityRows.get(member.id) ?? [];
  rows.push(member);
  identityRows.set(member.id, rows);
}
const topicSets = new Map();
const addTopic = (memberId, year, topicId) => {
  const key = `${memberId}@${year}`;
  if (!topicSets.has(key)) topicSets.set(key, new Set());
  topicSets.get(key).add(topicId);
};

for (const row of census.complete_rows) for (const topicId of row.counted_topic_group_ids ?? []) addTopic(row.member_id, row.year, topicId);
for (const row of coverage.member_years) for (const topicId of row.counted_topic_ids ?? []) addTopic(row.member_id, row.year, topicId);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const crosswalk of previousCrosswalks) for (const row of crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h766.links) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h857.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h858.owner_credits) addTopic(row.member_id, row.year, row.topic_id);

const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => kami8.has(row.name_ja)
  ? 8
  : /^([1-7])期$|^1\.5期$/.test(row.cohort_label ?? '')
    ? 5
    : 3;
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
  return {
    rows: memberYears.size,
    rows_meeting_floor: meeting,
    rows_below_floor: memberYears.size - meeting,
    minimum_assignment_gap_slots: minimumGap,
    preferred_assignment_gap_slots: preferredGap,
    known_row_meeting_rate_percent: Number(((meeting / memberYears.size) * 100).toFixed(1)),
  };
};
const snapshotTopics = () => new Map([...memberYears.keys()].map((key) => [key, topicSets.get(key)?.size ?? 0]));
const floorCrossings = (before) => [...memberYears].filter(([key, row]) =>
  (before.get(key) ?? 0) < floorFor(row) && (topicSets.get(key)?.size ?? 0) >= floorFor(row),
).map(([key]) => key).sort();

const before = rollup();
if (before.rows !== 1412 || before.rows_meeting_floor !== 655 || before.minimum_assignment_gap_slots !== 1463 || before.preferred_assignment_gap_slots !== 2918) {
  throw new Error(`H859 corrected baseline drift: ${JSON.stringify(before)}`);
}
const preH860Topics = snapshotTopics();

const specs = [
  { id: 'H764', path: `${chronology}/member-year-overlay-rebase-h764.json`, array: 'links', status: 'reconciled_research_only' },
  { id: 'H765', path: `${chronology}/member-year-overlay-rebase-h765.json`, array: 'links', status: 'validated_research_only_no_regressions_vs_h764' },
  { id: 'H767', path: `${chronology}/member-year-overlay-rebase-h767.json`, array: 'links', status: 'validated_research_only_no_regressions_vs_h766' },
  { id: 'H671', path: `${chronology}/member-year-runtime-overlay-reconciliation-h671.json`, array: 'assignments', status: 'bounded_reconciliation_research_only_central_ledger_not_rewritten' },
  { id: 'H770', path: `${chronology}/member-year-overlay-rebase-h770.json`, array: 'links', status: 'validated_research_only_no_regressions_vs_h769' },
  { id: 'H758', path: `${chronology}/member-year-owner-target-reconciliation-h758.json`, array: 'h758_member_year_topic_assignments', status: 'validated_research_only' },
  { id: 'H759', path: `${chronology}/member-year-owner-target-reconciliation-h759.json`, array: 'h759_member_year_topic_assignments', status: 'validated_research_only' },
  { id: 'H760', path: `${chronology}/member-year-owner-target-reconciliation-h760.json`, array: 'h760_member_year_topic_assignments', status: 'validated_research_only' },
  { id: 'H761', path: `${chronology}/member-year-owner-target-reconciliation-h761.json`, array: 'h761_member_year_topic_assignments', status: 'validated_research_only' },
  { id: 'H762', path: `${chronology}/member-year-owner-target-reconciliation-h762.json`, array: 'h762_member_year_topic_assignments', status: 'validated_research_only' },
  { id: 'H745', path: `${chronology}/member-year-candidate-event-reconciliation-h745.json`, array: 'credits', status: 'source_reviewed_research_overlay' },
  { id: 'H748', path: `${chronology}/member-year-candidate-event-reconciliation-h748.json`, array: 'assignments', status: 'validated_research_only' },
  { id: 'H749', path: `${chronology}/member-year-candidate-event-reconciliation-h749.json`, array: 'assignments', status: 'validated_research_only' },
  { id: 'H750', path: `${chronology}/member-year-candidate-event-reconciliation-h750.json`, array: 'assignments', status: 'validated_research_only' },
  { id: 'H751', path: `${chronology}/member-year-candidate-event-reconciliation-h751.json`, array: 'assignments', status: 'validated_research_only' },
  { id: 'H752', path: `${chronology}/member-year-candidate-event-reconciliation-h752.json`, array: 'assignments', status: 'validated_research_only' },
];
const sourceNameAlias = { member_id: 'akb-person:67e340476ea3', year: 2007, source_name_ja: '菊地彩香', canonical_name_ja: '菊地あやか' };
const stageRollups = [];
const addedCredits = [];
const duplicateCredits = [];
const nameAliasMatches = [];
const invalidJoins = [];
const familyKeys = new Set();
let candidateRows = 0;

const normalize = (row) => ({
  memberId: row.member_id ?? row.memberId,
  year: Number(row.year ?? String(row.member_year_id ?? row.memberYearId ?? '').split('@').at(-1)),
  memberYearId: row.member_year_id ?? row.memberYearId ?? null,
  sourceName: row.name_ja ?? row.nameJa ?? row.member_name_ja ?? row.memberNameJa,
  topicId: row.topic_id ?? row.topicId ?? row.topic_group_id ?? row.topic_group ?? row.topicGroup,
  eventFamilyId: row.event_family_id ?? row.eventFamilyId ?? row.eventFamily ?? null,
  sourceIds: row.source_ids ?? row.sourceIds ?? [],
  claimIds: row.claim_ids ?? row.claimIds ?? [],
});

for (const spec of specs) {
  const artifact = read(spec.path);
  if (artifact.status !== spec.status) throw new Error(`${spec.id} status drift: ${artifact.status}`);
  const rows = artifact[spec.array];
  if (!Array.isArray(rows)) throw new Error(`${spec.id} missing ${spec.array}`);
  candidateRows += rows.length;
  const beforeStage = snapshotTopics();
  let added = 0;
  let duplicate = 0;
  let aliasCount = 0;
  for (const raw of rows) {
    const row = normalize(raw);
    const key = `${row.memberId}@${row.year}`;
    const knownYear = memberYears.get(key);
    const identities = identityRows.get(row.memberId) ?? [];
    const aliasMatch = spec.id === 'H770'
      && row.memberId === sourceNameAlias.member_id
      && row.year === sourceNameAlias.year
      && row.sourceName === sourceNameAlias.source_name_ja
      && knownYear?.name_ja === sourceNameAlias.canonical_name_ja
      && identities.some((item) => item.name_ja === sourceNameAlias.canonical_name_ja);
    const nameMatches = knownYear?.name_ja === row.sourceName || aliasMatch;
    const exactMemberYearId = !row.memberYearId || row.memberYearId === `${row.memberId}@${row.year}`;
    if (!knownYear || identities.length !== 1 || !nameMatches || !exactMemberYearId || !row.topicId || !row.sourceIds.length) {
      invalidJoins.push({ batch_id: spec.id, member_id: row.memberId, member_year_id: row.memberYearId, year: row.year, source_name_ja: row.sourceName, expected_name_ja: knownYear?.name_ja ?? null, topic_id: row.topicId, source_ids: row.sourceIds });
      continue;
    }
    if (aliasMatch) {
      aliasCount += 1;
      nameAliasMatches.push({ batch_id: spec.id, ...sourceNameAlias, topic_id: row.topicId, source_ids: row.sourceIds });
    }
    const topicSet = topicSets.get(key) ?? new Set();
    if (topicSet.has(row.topicId)) {
      duplicate += 1;
      duplicateCredits.push({ batch_id: spec.id, member_year_id: key, member_name_ja: knownYear.name_ja, source_name_ja: row.sourceName, topic_id: row.topicId, source_ids: row.sourceIds });
      continue;
    }
    addTopic(row.memberId, row.year, row.topicId);
    added += 1;
    const eventFamilyId = row.eventFamilyId ?? row.topicId;
    familyKeys.add(`${row.year}|${eventFamilyId}`);
    addedCredits.push({ batch_id: spec.id, member_year_id: key, member_name_ja: knownYear.name_ja, source_name_ja: row.sourceName, topic_id: row.topicId, event_family_id: eventFamilyId, source_ids: row.sourceIds, claim_ids: row.claimIds });
  }
  stageRollups.push({
    batch_id: spec.id,
    artifact: spec.path,
    status: artifact.status,
    candidate_owner_rows: rows.length,
    new_owner_topic_credits: added,
    existing_exact_topic_duplicates: duplicate,
    source_name_alias_matches: aliasCount,
    invalid_member_year_or_identity_joins: invalidJoins.filter((row) => row.batch_id === spec.id).length,
    floor_crossings: floorCrossings(beforeStage),
    after_rollup: rollup(),
  });
}

const h764 = read(`${chronology}/member-year-overlay-rebase-h764.json`);
const h764Batches = Object.fromEntries(Object.entries(h764.links.reduce((groups, row) => {
  groups[row.batch_id] = (groups[row.batch_id] ?? 0) + 1;
  return groups;
}, {})).sort(([a], [b]) => a.localeCompare(b)));
const h636 = read(`${milestones}/akb-2012-shared-member-topic-crosswalk-h636.json`);
const h637 = read(`${milestones}/akb-2012-mandatory-work-crosswalk-h637.json`);
const h671 = read(`${chronology}/member-year-runtime-overlay-reconciliation-h671.json`);
const h671Keys = new Set(h671.assignments.map((row) => `${row.member_id}@${row.year}|${row.topic_group_id}`));
const h637InH671 = h637.newAssignments.filter((row) => h671Keys.has(`${row.memberId}@${Number(String(row.memberYearId).split('@').at(-1))}|${row.topicId}`)).length;
const h770 = read(`${chronology}/member-year-overlay-rebase-h770.json`);
const h767 = read(`${chronology}/member-year-overlay-rebase-h767.json`);
const h757 = read(`${chronology}/member-year-owner-target-reconciliation-h757.json`);
const h757OnlyCandidates = h757.h757_member_year_topic_assignments.filter((row) => !h770.links.some((link) => link.member_id === row.member_id && link.year === row.year));
const after = rollup();
const totalCrossings = floorCrossings(preH860Topics);

if (candidateRows !== 457 || addedCredits.length !== 430 || duplicateCredits.length !== 27 || invalidJoins.length !== 0) {
  throw new Error(`H860 link reconciliation drift: sourceRows=${candidateRows}, added=${addedCredits.length}, duplicates=${duplicateCredits.length}, invalid=${invalidJoins.length}`);
}
if (h764Batches.H636 !== 115 || h764Batches.H624 !== 48 || h636.memberAssignments.length !== 115 || h637InH671 !== 5) {
  throw new Error(`H860 nested legacy crosswalk checks failed: ${JSON.stringify({ h764Batches, h636Rows: h636.memberAssignments.length, h637InH671 })}`);
}
if (h767.links.length !== 30 || stageRollups.find((row) => row.batch_id === 'H767').existing_exact_topic_duplicates !== 26 || stageRollups.find((row) => row.batch_id === 'H767').new_owner_topic_credits !== 4) {
  throw new Error('H860 H767 final-result topic did not deduplicate against existing central owner topics as expected.');
}
if (h770.roster.status_counts.new_canonical_link !== 39 || h770.roster.status_counts.candidate_identity_withheld !== 2 || h757OnlyCandidates.length !== 2) {
  throw new Error('H860 H770 strict 39-person canonical roster or two withheld candidate identities drifted.');
}
if (after.rows !== 1412 || after.rows_meeting_floor !== 718 || after.minimum_assignment_gap_slots !== 1325 || after.preferred_assignment_gap_slots !== 2746 || totalCrossings.length !== 63) {
  throw new Error(`H860 final rollup drift: ${JSON.stringify(after)}, floorCrossings=${totalCrossings.length}`);
}

const existingIndex = matrix.rows.findIndex((row) => row.id === 'H860');
const matrixBaseline = { ...matrix.counts };
if (existingIndex >= 0) {
  const existingH860 = matrix.rows[existingIndex];
  if (existingH860.runtime_status !== 'reference_study_only' || existingH860.runtime_verified !== false) {
    throw new Error('H860 existing matrix row is not the expected research-only row.');
  }
  matrixBaseline.rows -= 1;
  matrixBaseline.checks -= 1;
  matrixBaseline.reference_study_only -= 1;
}
const matrixRow = {
  id: 'H860',
  subject: 'H764–H770／H671／H745–H762既有來源型owner overlays併入H859修正後人年底帳',
  year_range: '2007–2023; 2010–2013 and 2012 overlays included',
  source_ids: [...new Set(addedCredits.flatMap((row) => row.source_ids))].sort(),
  claim_ids: [...new Set(addedCredits.flatMap((row) => row.claim_ids))].sort(),
  claim_source: 'Existing source-backed overlay artifacts and their original source/claim registers; H860 adds no new historical claims.',
  research_status: 'H859 effective overlay omitted earlier accepted owner-topic reconciliations. H860 restored only explicitly selected source-backed/reconciled batches, validated unique member-year identity joins, counted exact topic IDs once, and retained source-name/candidate boundaries. The resulting 718/1,412 is a lower bound over the current partial 1,412-row register, not complete roster coverage.',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Rebuild H859 655/1,412 baseline, apply 16 allowlisted prior overlay artifacts, require exact source-backed member-year and identity joins except the documented same-ID 菊地彩香→菊地あやか source-name form, deduplicate 27 exact existing topic links, assert H764 contains H636 115 and H624 48 rows, assert H671 contains all five H637 work credits, preserve H770 39 canonical scheduled names and withhold two candidates, and reproduce 718/1,412 with minimum/preferred gaps 1,325/2,746. No runtime or gameplay claim.',
  evidence: [...specs.map((spec) => spec.path), `${milestones}/akb-2012-shared-member-topic-crosswalk-h636.json`, `${milestones}/akb-2012-mandatory-work-crosswalk-h637.json`, `${chronology}/member-year-owner-target-reconciliation-h757.json`, 'scripts/reconcile-h860-legacy-owner-overlay.mjs', 'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h860.json', 'docs/research/member-year-owner-topic-crosswalk-h860.md', 'docs/qa/h860-effective-owner-overlay-acceptance.md'],
  known_member_year_rows_reconciled: after.rows,
  shared_event_families: 0,
  candidate_families_reviewed: 0,
  source_roster_names: 0,
  owner_assignments_added: addedCredits.length,
  minimum_deficit_slots_reduced: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
  preferred_deficit_slots_reduced: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
  full_2009_gap_ledger_rebuilt: false,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  validation_status: 'Static inclusion audit passed: 457 candidate owner rows; 430 new exact member-year-topic credits; 27 exact duplicates withheld; 0 invalid identity/year joins after one documented source-name alias; 63 known rows crossed their floor. No runtime validation.',
  validation_diff: 'docs/qa/h860-effective-owner-overlay-acceptance.md',
};
if (existingIndex >= 0) matrix.rows[existingIndex] = matrixRow;
else {
  matrix.rows.push(matrixRow);
  matrix.counts.checks += 1;
  matrix.counts.reference_study_only += 1;
}
matrix.counts.rows = matrix.rows.length;
if (matrixBaseline.rows !== 639 || matrixBaseline.checks !== 637 || matrix.counts.rows !== 640 || matrix.counts.checks !== 638 || matrix.counts.reference_study_only !== 28 || matrix.counts.runtime_verified_contracts !== 0) {
  throw new Error(`H860 matrix count drift: before=${JSON.stringify(matrixBaseline)} after=${JSON.stringify(matrix.counts)}`);
}

const artifact = {
  schema: 'akb-member-year-effective-owner-overlay-inclusion-audit-v1',
  id: 'H860',
  created_at: '2026-11-28',
  status: 'source_backed_legacy_owner_overlay_union_reconciled_research_only',
  baseline: {
    artifact: 'H859',
    known_rows: before.rows,
    rows_meeting_floor: before.rows_meeting_floor,
    rows_below_floor: before.rows_below_floor,
    known_row_meeting_rate_percent: before.known_row_meeting_rate_percent,
    minimum_assignment_gap_slots: before.minimum_assignment_gap_slots,
    preferred_assignment_gap_slots: before.preferred_assignment_gap_slots,
  },
  inclusion_scope: specs.map((spec) => ({ id: spec.id, path: spec.path, expected_status: spec.status })),
  stage_rollups: stageRollups,
  counts: {
    selected_artifacts: specs.length,
    source_artifact_owner_rows_reviewed: candidateRows,
    new_exact_member_year_topic_credits: addedCredits.length,
    exact_existing_topic_duplicates_withheld: duplicateCredits.length,
    invalid_member_year_or_identity_joins: invalidJoins.length,
    documented_source_name_alias_matches: nameAliasMatches.length,
    floor_crossings: totalCrossings.length,
    distinct_existing_event_topic_families_touched: familyKeys.size,
    new_canonical_sources: 0,
    new_canonical_claims: 0,
    new_canonical_events: 0,
    new_canonical_member_events: 0,
    new_member_year_rows: 0,
    runtime_moments_added: 0,
    playable_events_added: 0,
    runtime_verified: false,
  },
  after: {
    ...after,
    minimum_gap_reduction: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
    preferred_gap_reduction: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
  },
  family_and_identity_dedupe: {
    h764_contains_h636_and_h624: h764Batches,
    h671_contains_h637_assignments: { h637_source_backed_assignments: h637.newAssignments.length, found_in_h671: h637InH671 },
    h767_final_result_rows_already_counted: 26,
    h770_2007_bingo_roster: { canonical_known_year_rows_used: 39, candidate_identity_rows_withheld: 2, same_person_source_name_aliases_preserved: nameAliasMatches },
    h757_previous_bingo_overlay_rows_not_readded: h757.h757_member_year_topic_assignments.length,
    h778_h784_koharu_rank_16_alias_remains_deduplicated: true,
  },
  added_owner_credits: addedCredits,
  duplicate_owner_credits: duplicateCredits,
  withheld_invalid_joins: invalidJoins,
  full_member_year_denominator: null,
  overall_game_completion_percent: null,
  status_boundary: 'This audits source-backed research owner links only. It does not create or verify playable AKB events, runtime triggers, saved games, or replay behavior. Other reserve/candidate artifacts not in the allowlist remain excluded.',
  prewrite_manifest: 'output/h860/prewrite-2026-11-28/manifest.json',
  runtime_verified: false,
};

write(`${chronology}/member-year-owner-topic-crosswalk-h860.json`, artifact);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({
  id: 'H860',
  before,
  after: artifact.after,
  counts: artifact.counts,
  batches: stageRollups.map(({ batch_id, candidate_owner_rows, new_owner_topic_credits, existing_exact_topic_duplicates, source_name_alias_matches, floor_crossings }) => ({ batch_id, candidate_owner_rows, new_owner_topic_credits, existing_exact_topic_duplicates, source_name_alias_matches, floor_crossings: floor_crossings.length })),
  matrix: matrix.counts,
}, null, 2));
