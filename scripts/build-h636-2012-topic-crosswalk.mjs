import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(awaitRead(path));
function awaitRead(path) {
  return readFileSync(resolve(root, path), 'utf8');
}
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`);

const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const h616 = read('data/research/2026-10-25-akb-milestones/akb-2012-member-mandatory-products-h616.json');
const h617 = read('data/research/2026-10-25-akb-milestones/akb-2012-sashihara-mandatory-member-events-h617.json');
const h618 = read('data/research/2026-10-25-akb-milestones/akb-2012-manatsu-shared-track-roster-h618.json');
const h621 = read('data/research/2026-10-25-akb-milestones/akb-2012-election-lineup-roster-h621.json');
const h635 = read('data/research/2026-10-25-akb-milestones/akb-2012-mandatory-overlay-rollup-h635.json');
const h636Path = 'data/research/2026-10-25-akb-milestones/akb-2012-shared-member-topic-crosswalk-h636.json';
const validationPath = 'output/r15/h636-validation.json';
const priorH636 = existsSync(resolve(root, h636Path)) ? read(h636Path) : null;
const validationHash = existsSync(resolve(root, validationPath))
  ? createHash('sha256').update(readFileSync(resolve(root, validationPath))).digest('hex').toUpperCase()
  : null;
const archivedValidation = validationHash ? read(validationPath) : null;
const completedValidation = priorH636?.validation?.status === 'passed'
  && priorH636.validation.archiveSha256 === validationHash
  && archivedValidation?.failed === 0
  ? { status: 'passed', passed: archivedValidation.passed, failed: archivedValidation.failed, archive: validationPath, archiveSha256: validationHash }
  : { status: 'pending', passed: null, failed: null, archive: validationPath, archiveSha256: null };

const yearRows = coverage.member_years.filter((row) => row.year === 2012);
const rowById = new Map(yearRows.map((row) => [row.member_id, row]));
const rowByName = new Map(yearRows.map((row) => [row.name_ja, row]));
const kami8 = new Set([
  '前田敦子', '大島優子', '篠田麻里子', '渡辺麻友',
  '高橋みなみ', '小嶋陽菜', '板野友美', '柏木由紀',
]);
const earlyCohort = /^(?:1期|2期|3期|4期|5期|6期|7期|1\.5期)$/;
const targetFor = (row) => kami8.has(row.name_ja) ? 8 : earlyCohort.test(row.cohort_label) ? 5 : 3;
const positiveGap = (row) => Math.max(0, targetFor(row) - row.counted_topic_count);

const previousGapReductions = new Map(yearRows.map((row) => [row.member_id, 0]));
for (const member of h616.mandatory_record_audit.historical_kami8_assignments) {
  const row = rowByName.get(member.member_name_ja);
  if (row) previousGapReductions.set(row.member_id, previousGapReductions.get(row.member_id) + member.target_gap_closed);
}
previousGapReductions.set(
  h617.baseline.sashihara_member_id,
  previousGapReductions.get(h617.baseline.sashihara_member_id) + h617.mandatory_record_audit.sashihara_reference_shortfall_closed_in_runtime_overlay,
);

const topicDefinitions = [
  {
    topicId: 'akb-2012-26th-manatsu-sounds-good-release',
    eventFamilyId: 'akb-2012-26th-single-release',
    date: '2012-05-23',
    publiclyKnownFrom: '2012-04-05',
    sourceIds: ['AKB15-S2292', 'AKB15-S2178', 'AKB15-S2293'],
    participants: h618.shared_work_audit.participants,
    identityField: 'member_id',
    dedupeTopicIds: [],
    nameField: 'name_ja',
    evidenceField: 'track_lineups',
    eligibilityField: 'member_year_index_status',
    eligibilityValue: '2012_member_year_row_present',
    rule: 'Count the 26th single once per source-named participant, regardless of how many included tracks name the person. Reuse the existing release topic; do not split the single, its C/W tracks or its sales report into extra topics.',
  },
  {
    topicId: 'akb-2012-27th-gingham-check-release',
    eventFamilyId: 'akb-2012-27th-election-selected-single-release',
    date: '2012-08-29',
    publiclyKnownFrom: '2012-06-06',
    sourceIds: ['AKB15-S2296', 'AKB15-S2297'],
    participants: h621.participant_crosswalk.rows,
    identityField: 'member_id',
    dedupeTopicIds: ['2012_27th_single_senbatsu_election_cycle'],
    nameField: 'name_ja',
    evidenceField: 'rank',
    eligibilityField: null,
    eligibilityValue: null,
    rule: 'Count the 27th single/election-result roster once per source-named ranked person. Election results and the resulting single/coupling lineups remain one shared release topic here; do not create a second election topic for the same roster.',
  },
];

const newAssignments = [];
const topicMetrics = [];
for (const topic of topicDefinitions) {
  const seen = new Set();
  let sourceNamedCount = 0;
  let identityMatchedCount = 0;
  let knownYearRowCount = 0;
  let preexistingTopicCount = 0;
  const excludedNames = [];
  for (const participant of topic.participants) {
    const name = participant[topic.nameField];
    if (!name) continue;
    sourceNamedCount += 1;
    const memberId = participant[topic.identityField];
    if (!memberId) {
      excludedNames.push({ nameJa: name, reason: 'no exact existing identity link in the reviewed H618/H621 crosswalk' });
      continue;
    }
    identityMatchedCount += 1;
    const row = rowById.get(memberId);
    if (!row) {
      excludedNames.push({ nameJa: name, memberId, reason: 'no source-supported 2012 member-year row in the current partial chronology index' });
      continue;
    }
    if (topic.eligibilityField && participant[topic.eligibilityField] !== topic.eligibilityValue) {
      excludedNames.push({ nameJa: name, memberId, reason: 'existing roster crosswalk does not mark a 2012 member-year row' });
      continue;
    }
    knownYearRowCount += 1;
    if (seen.has(memberId)) continue;
    seen.add(memberId);
    if (row.counted_topic_ids.includes(topic.topicId) || topic.dedupeTopicIds.some((id) => row.counted_topic_ids.includes(id))) {
      preexistingTopicCount += 1;
      continue;
    }
    newAssignments.push({
      topicId: topic.topicId,
      eventFamilyId: topic.eventFamilyId,
      memberId,
      nameJa: name,
      memberYearId: row.id,
      sourceIds: topic.sourceIds,
      sourceEvidence: participant[topic.evidenceField] ?? null,
      priorCountedTopicIds: row.counted_topic_ids,
    });
  }
  topicMetrics.push({
    topicId: topic.topicId,
    eventFamilyId: topic.eventFamilyId,
    date: topic.date,
    publiclyKnownFrom: topic.publiclyKnownFrom,
    sourceIds: topic.sourceIds,
    sourceNamedParticipantRows: sourceNamedCount,
    identityMatchedRows: identityMatchedCount,
    sourceNamedKnown2012MemberYearRows: knownYearRowCount,
    alreadyCountedForThisTopic: preexistingTopicCount,
    newlyCrosswalkedAssignments: newAssignments.filter((row) => row.topicId === topic.topicId).length,
    excludedNames,
    eventFamilyRule: topic.rule,
  });
}

const countsByMember = new Map(yearRows.map((row) => [row.member_id, 0]));
for (const assignment of newAssignments) countsByMember.set(assignment.memberId, countsByMember.get(assignment.memberId) + 1);
const memberImpacts = yearRows
  .filter((row) => countsByMember.get(row.member_id) > 0)
  .map((row) => {
    const baselineGap = positiveGap(row);
    const priorGapReduction = previousGapReductions.get(row.member_id);
    const gapAfterH616H617 = Math.max(0, baselineGap - priorGapReduction);
    const newCount = countsByMember.get(row.member_id);
    const gapAfterH636 = Math.max(0, gapAfterH616H617 - newCount);
    return {
      memberId: row.member_id,
      nameJa: row.name_ja,
      memberYearId: row.id,
      cohortLabel: row.cohort_label,
      targetTier: kami8.has(row.name_ja) ? 'historical_kami8' : earlyCohort.test(row.cohort_label) ? 'generation_1_to_7_or_1_5' : 'general_floor_3',
      ownerTarget: targetFor(row),
      chronologyCountedTopicsBeforeOverlay: row.counted_topic_count,
      rawPositiveGapBeforeAnyOverlay: baselineGap,
      H616H617GapReductionAlreadyReconciled: priorGapReduction,
      residualAfterH616H617: gapAfterH616H617,
      H636NewDistinctTopicAssignments: newCount,
      residualAfterH636: gapAfterH636,
      rawGapClosedByH636: gapAfterH616H617 - gapAfterH636,
    };
  });

const tierCounts = {};
for (const tier of ['historical_kami8', 'generation_1_to_7_or_1_5', 'general_floor_3']) {
  const inTier = memberImpacts.filter((row) => row.targetTier === tier);
  tierCounts[tier] = {
    touchedMemberYearRows: inTier.length,
    newDistinctTopicAssignments: inTier.reduce((sum, row) => sum + row.H636NewDistinctTopicAssignments, 0),
    residualGapBeforeH636: inTier.reduce((sum, row) => sum + row.residualAfterH616H617, 0),
    residualGapAfterH636: inTier.reduce((sum, row) => sum + row.residualAfterH636, 0),
    rawGapClosedByH636: inTier.reduce((sum, row) => sum + row.rawGapClosedByH636, 0),
  };
}

const baselineGap = yearRows.reduce((sum, row) => sum + positiveGap(row), 0);
const residualAfterH616H617 = yearRows.reduce((sum, row) => sum + Math.max(0, positiveGap(row) - previousGapReductions.get(row.member_id)), 0);
const residualAfterH636 = yearRows.reduce((sum, row) => {
  const priorGap = Math.max(0, positiveGap(row) - previousGapReductions.get(row.member_id));
  return sum + Math.max(0, priorGap - countsByMember.get(row.member_id));
}, 0);
const newH636GapClosed = residualAfterH616H617 - residualAfterH636;
const electionAlreadyCounted = topicMetrics.find((topic) => topic.topicId === 'akb-2012-27th-gingham-check-release').alreadyCountedForThisTopic;

const output = {
  id: 'H636',
  title: 'Source-backed 2012 single-roster crosswalk and member-year budget closeout',
  createdAt: '2026-11-21',
  status: 'bounded_existing_roster_crosswalk; research_only; global_overlay_partial',
  inputs: [
    'data/research/2026-10-25-akb-milestones/akb-2012-member-mandatory-products-h616.json',
    'data/research/2026-10-25-akb-milestones/akb-2012-sashihara-mandatory-member-events-h617.json',
    'data/research/2026-10-25-akb-milestones/akb-2012-manatsu-shared-track-roster-h618.json',
    'data/research/2026-10-25-akb-milestones/akb-2012-election-lineup-roster-h621.json',
    'data/research/2026-10-25-akb-milestones/akb-2012-mandatory-overlay-rollup-h635.json',
    'data/research/2026-10-25-member-chronology/member-year-coverage.json',
    'src/world/akb-moments-v12.ts',
  ],
  sourceAudit: [
    { sourceIds: ['AKB15-S2292', 'AKB15-S2178', 'AKB15-S2293'], note: 'TOWER directly lists the 26th single track lineups; the existing official cross-checks support the release date and selected title-track roster. This reuses the H618 verified crosswalk and does not add a source record.' },
    { sourceIds: ['AKB15-S2296', 'AKB15-S2297'], note: 'The official 27th election notice defines the 64 selected places and schedule; the contemporaneous TOWER/ORICON result page lists ranks 1–64. Existing H621 crosswalk and current 27th release card are reused.' },
  ],
  method: {
    knownYearRows: yearRows.length,
    targetRules: 'historical Kami8=8; AKB48 1期–7期 and retained 1.5期=5 unless in project Kami8; all other evidenced rows use the owner planning floor of 3.',
    deduplication: 'one assignment per member-year per existing release topic; multiple included tracks, rankings, sale reports, editions and articles do not multiply a topic. H621 election selection/result is bundled with the existing 27th single topic.',
    previousOverlayAssignments: h635.overlay_rollup.documented_source_backed_member_assignments,
    sourceNamedUnmatchedOrNoYearRowsAreExcluded: true,
    centralChronologyWritten: false,
    fullMemberYearDenominator: null,
  },
  topicMetrics,
  memberAssignments: newAssignments,
  memberImpacts,
  rollup: {
    distinctExistingTopicsCrosswalked: topicMetrics.length,
    sourceBackedNewMemberYearTopicAssignments: newAssignments.length,
    h621TopicAssignmentsAlreadyCountedAndDeduplicated: electionAlreadyCounted,
    h618SourceNamedKnownYearRows: topicMetrics[0].sourceNamedKnown2012MemberYearRows,
    h621SourceNamedKnownYearRows: topicMetrics[1].sourceNamedKnown2012MemberYearRows,
    currentKnown2012Rows: yearRows.length,
    ownerTargetPositiveGapBeforeH616H617H618H621: baselineGap,
    gapAfterH616H617: residualAfterH616H617,
    gapAfterH616H617H618H621: residualAfterH636,
    verifiedRawGapClosedByH616H617: residualAfterH635Gap(),
    verifiedRawGapClosedByH636: newH636GapClosed,
    h632GlobalRawGapUpperBoundAfterH616H617H618H621Only: 1686 - (baselineGap - residualAfterH636),
    currentExactGlobalGap: null,
    currentExact2012Gap: null,
    distinctEventNeed: null,
    tierCounts,
  },
  annualBudget: {
    existingRuntimeTopics2012: 33,
    existingGroupSharedAxisTopics2012: 16,
    planningSoftBand: [5, 10],
    optionalGroupNewsCapacity: 0,
    newRuntimeTopics: 0,
    newSources: 0,
    newClaims: 0,
    newCentralEvents: 0,
    newMemberEventRows: 0,
  },
  candidateFunnel: {
    existingIndexOnly: true,
    indexed2012DateRows: 56,
    rowsRemainingAfterPriorReviews: 49,
    newlyOpenedLeads: 0,
    candidateEventUnit: 'unique dated occurrences after event-family deduplication',
    remainingDistinctEventNeed: null,
    candidateComparison2x: null,
    hardCeiling3x: null,
    stopRule: 'Do not multiply member-year assignment gaps into a candidate event count. Finish one pass over the existing 2012 index, count unique eligible event families after deduplication, then compare 2x and stop by 3x only if a measurable distinct-event need remains.',
  },
  compatibility: {
    v0_11FreezeChanged: false,
    saveSchemaChanged: false,
    replaySchemaChanged: false,
    engineChanged: false,
    rngChanged: false,
    rosterChanged: false,
    runtimeChanged: false,
    runtimeVerified: false,
  },
  validation: {
    command: 'node scripts/validate-r15-research.mjs',
    ...completedValidation,
    scope: 'Source-index and member-year arithmetic only; no gameplay, save, replay or runtime acceptance.',
    runtimeVerified: false,
  },
};

function residualAfterH635Gap() {
  return baselineGap - residualAfterH616H617;
}

writeJson('data/research/2026-10-25-akb-milestones/akb-2012-shared-member-topic-crosswalk-h636.json', output);

const summary = read('output/r15-summary.json');
summary.latest_planning_checkpoint = 'H636';
summary.latest_planning_checkpoint_note = 'H616/H617 close 25 of the 2012 known-row reference gap; H636 maps two already existing, source-backed single rosters with 115 new member-year topic links and closes 80 further capped slots. The 2012 batch residual is 81 across the partial 93-row index; global exact gap, full member-year denominator and distinct event need remain unknown. No runtime card was added or playtested.';
summary.h636_2012_topic_crosswalk = {
  existing_topics_crosswalked: output.rollup.distinctExistingTopicsCrosswalked,
  new_source_backed_member_year_topic_assignments: output.rollup.sourceBackedNewMemberYearTopicAssignments,
  h618_known_2012_rows: output.rollup.h618SourceNamedKnownYearRows,
  h621_known_2012_rows: output.rollup.h621SourceNamedKnownYearRows,
  h621_existing_topic_assignments_deduplicated: output.rollup.h621TopicAssignmentsAlreadyCountedAndDeduplicated,
  gap_closed_after_h616_h617: output.rollup.verifiedRawGapClosedByH636,
  known_2012_partial_index_rows: output.rollup.currentKnown2012Rows,
  known_2012_residual_after_only_reviewed_batches: output.rollup.gapAfterH616H617H618H621,
  h632_raw_gap_upper_bound_after_only_reviewed_batches: output.rollup.h632GlobalRawGapUpperBoundAfterH616H617H618H621Only,
  current_exact_gap: null,
  distinct_event_need: null,
  new_runtime_topics: 0,
  runtime_verified: false,
  validation_result: output.validation.status === 'passed' ? `${output.validation.passed}/${output.validation.passed} PASS, 0 FAIL` : 'pending',
  validation_sha256: output.validation.archiveSha256,
};
writeJson('output/r15-summary.json', summary);

const matrix = read('config/qa/history-interaction-matrix.json');
const checkpoint = {
  id: 'H636',
  scope: 'Crosswalk two existing source-backed 2012 single rosters to the partial member-year index; deduplicate prior topic IDs and keep assignment gaps separate from event demand.',
  report: 'docs/research/akb-2012-shared-member-topic-crosswalk-h636.md',
  machine_inventory: 'data/research/2026-10-25-akb-milestones/akb-2012-shared-member-topic-crosswalk-h636.json',
  existing_topics_crosswalked: output.rollup.distinctExistingTopicsCrosswalked,
  h618_source_named_known_2012_rows: output.rollup.h618SourceNamedKnownYearRows,
  h621_source_named_known_2012_rows: output.rollup.h621SourceNamedKnownYearRows,
  h621_preexisting_topic_links_deduplicated: output.rollup.h621TopicAssignmentsAlreadyCountedAndDeduplicated,
  new_source_backed_topic_member_year_assignments: output.rollup.sourceBackedNewMemberYearTopicAssignments,
  verified_raw_gap_reduction: output.rollup.verifiedRawGapClosedByH636,
  known_2012_rows: output.rollup.currentKnown2012Rows,
  known_2012_raw_gap_before_overlays: output.rollup.ownerTargetPositiveGapBeforeH616H617H618H621,
  known_2012_gap_after_h616_h617: output.rollup.gapAfterH616H617,
  known_2012_gap_after_h616_h617_h618_h621_only: output.rollup.gapAfterH616H617H618H621,
  h632_global_raw_gap_upper_bound_after_only_reviewed_overlays: output.rollup.h632GlobalRawGapUpperBoundAfterH616H617H618H621Only,
  current_exact_gap: null,
  distinct_event_need: null,
  optional_group_news_capacity_2012: 0,
  new_sources_or_claims: 0,
  new_historical_event_rows: 0,
  new_member_event_rows: 0,
  runtime_moments_added: 0,
  playability_status: 'existing_mandatory_topic_crosswalk_only',
  runtime_verified: false,
  validation_command: 'node scripts/validate-r15-research.mjs',
  validation_result: output.validation.status === 'passed' ? `${output.validation.passed}/${output.validation.passed} PASS, 0 FAIL` : 'pending',
  validation_output: 'output/r15/h636-validation.json',
  validation_sha256: output.validation.archiveSha256,
  validation_scope: 'Source crosswalk and budget arithmetic only; not runtime, save/replay or gameplay acceptance.',
};
matrix.research_budget_checkpoints = matrix.research_budget_checkpoints.filter((row) => row.id !== 'H636');
matrix.research_budget_checkpoints.push(checkpoint);
writeJson('config/qa/history-interaction-matrix.json', matrix);
