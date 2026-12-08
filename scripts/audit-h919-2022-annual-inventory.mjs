import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const outputDir = 'output/h919';
const h919MemberEventSidecarPath = 'data/research/h919-2022-year-supplement/member-events.json';
const verifyExisting = process.argv.includes('--verify-existing');
const planOnly = process.argv.includes('--plan-only');
const refreshDerivedOutput = process.argv.includes('--refresh-derived-output');
const outputFile = outputDir + '/annual-inventory-2022-v1.json';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const h919AnniversaryPath = chronology + '/h919-2022-theater-17th-anniversary-as-run-crosswalk.json';
const h919Anniversary = fs.existsSync(path.join(root, h919AnniversaryPath)) ? read(h919AnniversaryPath) : null;
const h919CentralCrosswalkPath = chronology + '/member-event-central-event-crosswalk-h919.json';
const h919CentralCrosswalk = fs.existsSync(path.join(root, h919CentralCrosswalkPath)) ? read(h919CentralCrosswalkPath) : { matches: [] };
const h919CentralCrosswalkById = new Map((h919CentralCrosswalk.matches || []).map((row) => [row.member_event_id, row]));
const relatedEventIdFor = (row) => row.related_event_id || h919CentralCrosswalkById.get(row.id)?.central_event_id || null;
const relatedEventLinkSourceFor = (row) => row.related_event_id ? 'canonical_direct' : h919CentralCrosswalkById.has(row.id) ? 'h919_source_claim_date_crosswalk' : null;

const coverage = read(chronology + '/member-year-coverage.json');
const census = read(chronology + '/member-year-priority-census-h784.json');
const h826 = read(chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json');
const h766 = read(chronology + '/member-year-overlay-rebase-h766.json');
const tiers = read(milestones + '/member-priority-tiers.json');
const events = [
  ...read(milestones + '/events.json'),
  ...(h919Anniversary?.central_event_records || []),
];
const memberEvents = [
  ...read(milestones + '/member-events.json'),
  ...(fs.existsSync(path.join(root, h919MemberEventSidecarPath)) ? read(h919MemberEventSidecarPath) : []),
  ...(h919Anniversary?.member_events || []),
];
const sourcesByCorpus = [
  read(milestones + '/sources.json'),
  read('data/research/2026-10-25-member-events/sources.json'),
  h919Anniversary?.source_records || [],
];
const claimsByCorpus = [
  read(milestones + '/claims.json'),
  read('data/research/2026-10-25-member-events/claims.json'),
  h919Anniversary?.claim_records || [],
];
const sourceIds = new Set(sourcesByCorpus.flat().map((row) => row.id));
const claimById = new Map(claimsByCorpus.flat().map((row) => [row.id, row]));
const eventById = new Map(events.map((row) => [row.id, row]));
const resolvedIdentity = read(chronology + '/identity-resolutions.json');
const canonicalize = new Map((resolvedIdentity.resolutions || []).map((row) => [row.source_member_id, row.canonical_member_id]));
const canonicalMemberId = (id) => canonicalize.get(id) || id;
const memberYears = new Map(coverage.member_years.map((row) => [row.member_id + '@' + row.year, row]));
const topicMap = new Map();
const addTopic = (memberId, year, topicId) => {
  const key = memberId + '@' + year;
  if (!topicMap.has(key)) topicMap.set(key, new Set());
  topicMap.get(key).add(topicId);
};

for (const row of census.complete_rows) for (const topic of row.counted_topic_group_ids || []) addTopic(row.member_id, row.year, topic);
for (const row of coverage.member_years) for (const topic of row.counted_topic_ids || []) addTopic(row.member_id, row.year, topic);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const id of ['h828', 'h829', 'h830', 'h831']) {
  const crosswalk = read(chronology + '/member-year-owner-topic-crosswalk-' + id + '.json');
  for (const row of crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
}
for (const row of h766.links) addTopic(row.member_id, row.year, row.topic_id);
for (const id of ['h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866', 'h867', 'h868', 'h869', 'h870', 'h872', 'h873', 'h875', 'h876', 'h878', 'h879', 'h881', 'h882', 'h883', 'h884', 'h886', 'h887', 'h888', 'h889', 'h890', 'h891', 'h892', 'h893', 'h894', 'h895', 'h896', 'h898', 'h899', 'h900', 'h901', 'h902', 'h906']) {
  const crosswalk = read(chronology + '/member-year-owner-topic-crosswalk-' + id + '.json');
  for (const row of crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
}
const priorH908CrosswalkPath = chronology + '/member-year-owner-topic-crosswalk-h908.json';
const priorH908Crosswalk = read(priorH908CrosswalkPath);
for (const row of priorH908Crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
const h909CrosswalkPath = chronology + '/member-year-owner-topic-crosswalk-h909.json';
const h909Crosswalk = read(h909CrosswalkPath);
for (const row of h909Crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
const h910CrosswalkPath = chronology + '/member-year-owner-topic-crosswalk-h910.json';
const h910Crosswalk = read(h910CrosswalkPath);
for (const row of h910Crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
const h919CrosswalkPath = chronology + '/member-year-owner-topic-crosswalk-h919.json';
const h911CrosswalkPath = chronology + '/member-year-owner-topic-crosswalk-h911.json';
const h911Crosswalk = read(h911CrosswalkPath);
for (const row of h911Crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
const h919Crosswalk = fs.existsSync(path.join(root, h919CrosswalkPath)) ? read(h919CrosswalkPath) : { owner_credits: [] };
const h860 = read(chronology + '/member-year-owner-topic-crosswalk-h860.json');
for (const row of h860.added_owner_credits) {
  const [memberId, year] = row.member_year_id.split('@');
  addTopic(memberId, Number(year), row.topic_id);
}
const h861 = read(chronology + '/member-year-owner-topic-opportunity-scan-h861.json');
for (const row of h861.projected_new_owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);

const historicalKami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => historicalKami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const yearOf = (row) => String(row.event_date || '').includes('2022') || (!row.event_date && Number(row.member_year) === 2022);
const allYearMemberEventRows = memberEvents.filter(yearOf);
const countedMemberEventRows = allYearMemberEventRows.filter((row) => row.member_year_counted === true);
const nonCountedMemberEventRows = allYearMemberEventRows.filter((row) => row.member_year_counted !== true);
for (const row of allYearMemberEventRows) {
  const relatedEventId = relatedEventIdFor(row);
  if (!row.member_year_counted || !row.topic_group || !relatedEventId || !eventById.has(relatedEventId)) continue;
  if (/scheduled|planned|candidate|unconfirmed/i.test(row.kind || '') || !row.source_ids?.length || !row.claim_ids?.length) continue;
  if (!(row.source_ids || []).every((id) => sourceIds.has(id)) || !(row.claim_ids || []).every((id) => claimById.has(id))) continue;
  const hasSourceClaimOverlap = (row.claim_ids || []).some((claimId) => (claimById.get(claimId)?.source_ids || []).some((sourceId) => (row.source_ids || []).includes(sourceId)));
  if (!hasSourceClaimOverlap) continue;
  addTopic(canonicalMemberId(row.member_id), 2022, row.topic_group);
}
const topicMapBeforeH919 = new Map([...topicMap.entries()].map(([key, topics]) => [key, new Set(topics)]));
for (const row of h919Crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
const ownerEventMap = new Map();
const allOwnerEventMap = new Map();
for (const row of allYearMemberEventRows) {
  const key = canonicalMemberId(row.member_id) + '@2022';
  if (!allOwnerEventMap.has(key)) allOwnerEventMap.set(key, []);
  allOwnerEventMap.get(key).push(row);
  if (row.member_year_counted === true) {
    if (!ownerEventMap.has(key)) ownerEventMap.set(key, []);
    ownerEventMap.get(key).push(row);
  }
}

const yearRows = coverage.member_years.filter((row) => row.year === 2022).map((row) => {
  const key = row.member_id + '@2022';
  const topics = [...(topicMap.get(key) || [])].sort();
  const countedRows = ownerEventMap.get(key) || [];
  const allRows = allOwnerEventMap.get(key) || [];
  const floor = floorFor(row);
  return {
    member_id: row.member_id,
    member_year_id: row.id || key,
    name_ja: row.name_ja,
    cohort_label: row.cohort_label || 'unknown',
    reference_floor: floor,
    known_distinct_topics: topics.length,
    reference_gap: Math.max(0, floor - topics.length),
    reference_status: topics.length >= floor ? 'at_or_above_nonmandatory_reference' : 'below_nonmandatory_reference_no_forced_followup',
    topic_ids: topics,
    counted_source_backed_member_event_record_count: countedRows.length,
    all_dated_source_backed_member_event_record_count: allRows.length,
    source_backed_records_not_counted_in_annual_topic_ledger: allRows.filter((item) => item.member_year_counted !== true).length,
    member_event_records: allRows.map((item) => ({
      id: item.id,
      date: item.event_date,
      name_as_recorded: item.member_name_ja,
      record_kind: item.kind,
      member_year_counted: item.member_year_counted === true,
      topic_id: item.topic_group || null,
      event_id: relatedEventIdFor(item),
      event_link_source: relatedEventLinkSourceFor(item),
      source_ids: item.source_ids || [],
      claim_ids: item.claim_ids || [],
      source_ids_resolve: (item.source_ids || []).every((id) => sourceIds.has(id)),
      claim_ids_resolve: (item.claim_ids || []).every((id) => claimById.has(id)),
    })),
  };
});
const canonicalYearKeys = new Set(yearRows.map((row) => row.member_id + '@2022'));

const eventOwners = allYearMemberEventRows.map((row) => {
  const relatedEventId = relatedEventIdFor(row);
  const event = eventById.get(relatedEventId);
  const sourceResolved = (row.source_ids || []).every((id) => sourceIds.has(id));
  const claimsResolved = (row.claim_ids || []).every((id) => claimById.has(id));
  const sourceClaimOverlap = (row.source_ids || []).some((sourceId) =>
    (row.claim_ids || []).some((claimId) => (claimById.get(claimId)?.source_ids || []).includes(sourceId)));
  return {
    id: row.id,
    member_id: row.member_id,
    canonical_member_id_after_identity_resolution: canonicalMemberId(row.member_id),
    member_name_ja: row.member_name_ja,
    event_date: row.event_date,
    kind: row.kind,
    member_year_counted: row.member_year_counted === true,
    annual_count_treatment: row.member_year_counted === true ? 'counted_in_current_member_year_topic_ledger' : 'indexed_but_not_counted_in_annual_topic_ledger',
    topic_group: row.topic_group || null,
    related_event_id: relatedEventId,
    related_event_link_source: relatedEventLinkSourceFor(row),
    source_ids: row.source_ids || [],
    claim_ids: row.claim_ids || [],
    source_ids_resolve: sourceResolved,
    claim_ids_resolve: claimsResolved,
    related_event_resolves: relatedEventId ? Boolean(event) : null,
    source_claim_relation_resolves: sourceClaimOverlap,
    canonical_member_year_present: canonicalYearKeys.has(canonicalMemberId(row.member_id) + '@2022'),
    missing_central_event_link_is_not_itself_a_new_member_year: !relatedEventId,
  };
});

const yearEvents = events.filter((row) => String(row.event_date || '').includes('2022'));
const groupEventCatalog = yearEvents.map((event) => ({
  event_id: event.id,
  event_date: event.event_date,
  kind: event.kind,
  title: event.title_ja || event.title || null,
  source_ids: event.source_ids || [],
  claim_ids: event.claim_ids || [],
  source_ids_resolve: (event.source_ids || []).every((id) => sourceIds.has(id)),
  claim_ids_resolve: (event.claim_ids || []).every((id) => claimById.has(id)),
  has_source_and_claim_references: Boolean(event.source_ids?.length && event.claim_ids?.length),
  source_claim_relation_resolves: Boolean(event.source_ids?.length && event.claim_ids?.length) && (event.claim_ids || []).every((claimId) => {
    const claim = claimById.get(claimId);
    return claim && (claim.source_ids || []).some((id) => (event.source_ids || []).includes(id));
  }),
  named_roster_count: event.member_ids?.length || 0,
}));

const orphanOwnerYears = new Map();
for (const row of countedMemberEventRows) {
  const canonicalId = canonicalMemberId(row.member_id);
  if (canonicalYearKeys.has(canonicalId + '@2022')) continue;
  const key = canonicalId + '@2022';
  if (!orphanOwnerYears.has(key)) orphanOwnerYears.set(key, { member_id: canonicalId, year: 2022, names: new Set(), row_ids: new Set(), event_ids: new Set(), source_ids: new Set(), claim_ids: new Set() });
  const owner = orphanOwnerYears.get(key);
  owner.names.add(row.member_name_ja);
  owner.row_ids.add(row.id);
  const relatedEventId = relatedEventIdFor(row);
  if (relatedEventId) owner.event_ids.add(relatedEventId);
  for (const id of row.source_ids || []) owner.source_ids.add(id);
  for (const id of row.claim_ids || []) owner.claim_ids.add(id);
}

const floorSummary = { rows: yearRows.length, meeting_reference: 0, below_reference: 0, gap_slots: 0, by_cohort: {} };
for (const row of yearRows) {
  const cohort = row.cohort_label;
  if (!floorSummary.by_cohort[cohort]) floorSummary.by_cohort[cohort] = { rows: 0, meeting_reference: 0, below_reference: 0, gap_slots: 0 };
  const bucket = floorSummary.by_cohort[cohort];
  bucket.rows += 1;
  if (row.reference_status === 'at_or_above_nonmandatory_reference') {
    floorSummary.meeting_reference += 1;
    bucket.meeting_reference += 1;
  } else {
    floorSummary.below_reference += 1;
    floorSummary.gap_slots += row.reference_gap;
    bucket.below_reference += 1;
    bucket.gap_slots += row.reference_gap;
  }
}
const yearRowsBeforeH919 = coverage.member_years.filter((row) => row.year === 2022).map((row) => {
  const count = topicMapBeforeH919.get(row.member_id + '@2022')?.size || 0;
  const floor = floorFor(row);
  return { member_id: row.member_id, name_ja: row.name_ja, cohort_label: row.cohort_label || 'unknown', reference_floor: floor, known_distinct_topics: count, reference_gap: Math.max(0, floor - count) };
});
const floorSummaryBeforeH919 = { rows: yearRowsBeforeH919.length, meeting_reference: 0, below_reference: 0, gap_slots: 0 };
for (const row of yearRowsBeforeH919) {
  if (row.known_distinct_topics >= row.reference_floor) floorSummaryBeforeH919.meeting_reference += 1;
  else {
    floorSummaryBeforeH919.below_reference += 1;
    floorSummaryBeforeH919.gap_slots += row.reference_gap;
  }
}
const priorH865Snapshot = read('output/h911/h865-opportunity-scan-after-overlay.json');
const h919PriorityPath = 'output/h919/h865-opportunity-scan-after-overlay.json';
const h919PrioritySnapshot = fs.existsSync(path.join(root, h919PriorityPath)) ? read(h919PriorityPath) : null;
const h865Snapshot = h919PrioritySnapshot?.after_overlay || priorH865Snapshot.after_overlay;
const priority2022Rows = yearRows.filter((row) => row.reference_floor >= 5 && row.reference_gap > 0);
const priority2022 = {
  rows: priority2022Rows.length,
  gap_slots: priority2022Rows.reduce((sum, row) => sum + row.reference_gap, 0),
  names: priority2022Rows.map((row) => row.name_ja + ':' + row.known_distinct_topics + '/' + row.reference_floor),
};
const distinctTopics2022 = new Set(yearRows.flatMap((row) => row.topic_ids));
const cohortCounts2022 = Object.fromEntries([...yearRows.reduce((counts, row) => counts.set(row.cohort_label, (counts.get(row.cohort_label) || 0) + 1), new Map()).entries()].sort((a, b) => a[0].localeCompare(b[0], 'ja')));

const summary = {
  batch: 'H919',
  year: 2022,
  status: 'bounded_full_year_inventory_readonly_research',
  source_cutoff: coverage.data_cutoff || null,
  scope_note: 'Inventories all currently evidenced canonical 2022 member-year rows, all source-backed member-event records, and all dated 2022 group event ledger records. It does not establish a complete active roster or exhaustive event-family denominator. Standalone member-event evidence without a central group-event link stays standalone and does not establish full-year continuity.',
  supplemental_evidence_note: {
    sidecar_source_records: h919Anniversary?.source_records?.length || 0,
    sidecar_claim_records: h919Anniversary?.claim_records?.length || 0,
    sidecar_central_event_records: h919Anniversary?.central_event_records?.length || 0,
    sidecar_member_event_records: (fs.existsSync(path.join(root, h919MemberEventSidecarPath)) ? read(h919MemberEventSidecarPath).length : 0) + (h919Anniversary?.member_events?.length || 0),
    point_only_member_year_owner_observations: h919Anniversary?.point_only_member_year_rows || [],
    shared_canonical_ledger_rows_added: 0,
    purpose: 'Optional H919-only sidecar evidence is joined into the annual inventory. Point-only attendance does not create canonical member-years, and no shared canonical research ledger rows are written.',
  },
  inventory_counts: {
    canonical_member_year_rows: yearRows.length,
    unique_canonical_members: new Set(yearRows.map((row) => row.member_id)).size,
    cohort_rows: cohortCounts2022,
    source_backed_member_event_rows: allYearMemberEventRows.length,
    member_event_rows_counted_in_current_member_year_topic_ledger: countedMemberEventRows.length,
    member_event_rows_not_counted_in_current_member_year_topic_ledger: nonCountedMemberEventRows.length,
    member_event_names_as_recorded: new Set(allYearMemberEventRows.map((row) => row.member_name_ja)).size,
    distinct_member_event_owner_ids: new Set(allYearMemberEventRows.map((row) => row.member_id)).size,
    member_event_rows_with_all_source_ids_resolving: eventOwners.filter((row) => row.source_ids_resolve).length,
    member_event_rows_with_all_claim_ids_resolving: eventOwners.filter((row) => row.claim_ids_resolve).length,
    member_event_rows_with_resolved_claim_source_overlap: eventOwners.filter((row) => row.claim_ids_resolve && row.source_claim_relation_resolves).length,
    member_event_rows_with_central_event_link: eventOwners.filter((row) => row.related_event_id).length,
    member_event_rows_with_resolving_central_event_link: eventOwners.filter((row) => row.related_event_id && row.related_event_resolves).length,
    member_event_rows_matching_canonical_member_year_after_identity_resolution: eventOwners.filter((row) => row.canonical_member_year_present).length,
    member_event_owner_years_without_canonical_row: orphanOwnerYears.size,
    group_event_records: yearEvents.length,
    group_event_records_with_source_and_claim_references: groupEventCatalog.filter((row) => row.has_source_and_claim_references).length,
    group_event_records_with_all_referenced_source_and_claim_ids_resolving: groupEventCatalog.filter((row) => row.has_source_and_claim_references && row.source_ids_resolve && row.claim_ids_resolve).length,
    group_event_records_with_resolved_claim_source_relation: groupEventCatalog.filter((row) => row.source_claim_relation_resolves).length,
    unique_member_year_topic_ids: distinctTopics2022.size,
    member_year_topic_assignments: yearRows.reduce((sum, row) => sum + row.topic_ids.length, 0),
  },
  provenance_exception_index: {
    member_event_rows_without_resolved_source_claim_overlap: eventOwners.filter((row) => !row.source_claim_relation_resolves).map((row) => ({ id: row.id, member_name_ja: row.member_name_ja, source_ids: row.source_ids, claim_ids: row.claim_ids, counted: row.member_year_counted })),
    group_event_records_without_resolved_source_claim_relation: groupEventCatalog.filter((row) => !row.source_claim_relation_resolves).map((row) => ({ event_id: row.event_id, date: row.event_date, source_ids: row.source_ids, claim_ids: row.claim_ids })),
  },
  topic_reference_summary: floorSummary,
  topic_reference_summary_before_h919_overlay: floorSummaryBeforeH919,
  h865_current_known_lower_bound: {
    known_member_year_rows: h865Snapshot.rows,
    rows_meeting_priority_reference: h865Snapshot.rows_meeting_floor,
    minimum_gap_slots: h865Snapshot.minimum_assignment_gap_slots,
    preferred_gap_slots: h865Snapshot.preferred_assignment_gap_slots,
    known_row_meeting_rate_percent: h865Snapshot.known_row_meeting_rate_percent,
    year_2022_priority_underfloor: priority2022,
    denominator_complete: false,
  },
  h865_before_h919_shared_context_overlay: {
    global: priorH865Snapshot.after_overlay,
    year_2022_priority_underfloor: h919Crosswalk?.baseline ? {
      rows: h919Crosswalk.baseline.year_2022_priority_underfloor_rows,
      gap_slots: h919Crosswalk.baseline.year_2022_priority_gap_slots,
      names: h919Crosswalk.baseline.year_2022_priority_names,
    } : priority2022,
  },
  h865_after_h919_shared_context_overlay: h919PrioritySnapshot || null,
  member_year_rows: yearRows.sort((a, b) => a.name_ja.localeCompare(b.name_ja, 'ja')),
  member_event_index: eventOwners,
  member_event_owner_years_without_canonical_row: [...orphanOwnerYears.values()].map((row) => ({
    member_id: row.member_id, year: row.year, names_as_recorded: [...row.names].sort(), member_event_row_ids: [...row.row_ids].sort(),
    event_ids: [...row.event_ids].sort(), source_ids: [...row.source_ids].sort(), claim_ids: [...row.claim_ids].sort(),
    treatment: 'Keep as sourced date-specific or uncounted event-owner evidence; do not infer continuous activity or silently add to the canonical member-year denominator.',
  })).sort((a, b) => a.member_id.localeCompare(b.member_id)),
  non_counted_member_event_records: eventOwners.filter((row) => !row.member_year_counted),
  group_event_catalog: groupEventCatalog,
  input_hashes: [
    chronology + '/member-year-coverage.json', chronology + '/member-year-priority-census-h784.json',
    chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json', chronology + '/member-year-overlay-rebase-h766.json',
    chronology + '/identity-resolutions.json', milestones + '/member-priority-tiers.json',
    ...['h828', 'h829', 'h830', 'h831', 'h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866', 'h867', 'h868', 'h869', 'h870', 'h872', 'h873', 'h875', 'h876', 'h878', 'h879', 'h881', 'h882', 'h883', 'h884', 'h886', 'h887', 'h888', 'h889', 'h890', 'h891', 'h892', 'h893', 'h894', 'h895', 'h896', 'h898', 'h899', 'h900', 'h901', 'h902', 'h906'].map((id) => chronology + '/member-year-owner-topic-crosswalk-' + id + '.json'),
    priorH908CrosswalkPath, h909CrosswalkPath, h910CrosswalkPath, h911CrosswalkPath,
    chronology + '/member-year-owner-topic-crosswalk-h860.json', chronology + '/member-year-owner-topic-opportunity-scan-h861.json',
    ...(fs.existsSync(path.join(root, h919CrosswalkPath)) ? [h919CrosswalkPath] : []),
    ...(fs.existsSync(path.join(root, h919CentralCrosswalkPath)) ? [h919CentralCrosswalkPath] : []),
    ...(fs.existsSync(path.join(root, h919MemberEventSidecarPath)) ? [h919MemberEventSidecarPath] : []),
    ...(h919Anniversary ? [h919AnniversaryPath] : []),
    milestones + '/events.json', milestones + '/member-events.json',
    milestones + '/sources.json', milestones + '/claims.json', 'data/research/2026-10-25-member-events/sources.json',
    'data/research/2026-10-25-member-events/claims.json', 'output/h908/h865-opportunity-scan-after-overlay.json',
    'output/h909/h865-opportunity-scan-after-overlay.json', 'output/h910/h865-opportunity-scan-after-overlay.json', 'output/h911/h865-opportunity-scan-after-overlay.json',
    'output/h917/annual-inventory-2020-v1.json',
  ].map((file) => ({ file, sha256: sha(file) })),
};

const expectedCounts = { memberYears: 11, memberEvents: 120, counted: 43, nonCounted: 77, groupEvents: 24 };
if (!planOnly && (floorSummary.rows !== expectedCounts.memberYears || allYearMemberEventRows.length !== expectedCounts.memberEvents || countedMemberEventRows.length !== expectedCounts.counted || nonCountedMemberEventRows.length !== expectedCounts.nonCounted || yearEvents.length !== expectedCounts.groupEvents)) {
  throw new Error('H919 inventory baseline changed: ' + JSON.stringify({ expectedCounts, memberYears: floorSummary.rows, memberEvents: allYearMemberEventRows.length, counted: countedMemberEventRows.length, notCounted: nonCountedMemberEventRows.length, groupEvents: yearEvents.length }));
}
if (planOnly) {
  console.log(JSON.stringify({ batch: 'H919', status: 'read_only_2022_plan', memberYears: floorSummary.rows, memberEvents: allYearMemberEventRows.length, counted: countedMemberEventRows.length, nonCounted: nonCountedMemberEventRows.length, groupEvents: yearEvents.length, memberEventsWithClaimSourceOverlap: summary.inventory_counts.member_event_rows_with_resolved_claim_source_overlap, memberEventsWithCentralEventLink: summary.inventory_counts.member_event_rows_with_resolving_central_event_link, groupEventsWithClaimSourceOverlap: summary.inventory_counts.group_event_records_with_resolved_claim_source_relation, memberReferenceExceptions: eventOwners.filter(row => !row.source_claim_relation_resolves).map(row => ({ id: row.id, name: row.member_name_ja, counted: row.member_year_counted, source_ids: row.source_ids, claim_ids: row.claim_ids })), groupReferenceExceptions: groupEventCatalog.filter(row => !row.source_claim_relation_resolves).map(row => ({ event_id: row.event_id, date: row.event_date, kind: row.kind, source_ids: row.source_ids, claim_ids: row.claim_ids })), membersMeetingReferenceBeforeH919: floorSummaryBeforeH919.meeting_reference, membersBelowReferenceBeforeH919: floorSummaryBeforeH919.below_reference, gapsBeforeH919: floorSummaryBeforeH919.gap_slots, membersMeetingReference: floorSummary.meeting_reference, membersBelowReference: floorSummary.below_reference, gapSlotsAfterOverlay: floorSummary.gap_slots, belowReferenceNames: yearRows.filter(row => row.reference_gap > 0).map(row => ({ name: row.name_ja, cohort: row.cohort_label, known: row.known_distinct_topics, floor: row.reference_floor, gap: row.reference_gap })), h865_2022: priority2022, prior_h865: h865Snapshot }, null, 2));
  process.exit(0);
}
if (verifyExisting) {
  if (!fs.existsSync(path.join(root, outputFile))) throw new Error('Cannot verify missing inventory: ' + outputFile);
  const saved = read(outputFile);
  if (JSON.stringify(saved) !== JSON.stringify(summary)) throw new Error('Saved inventory differs from a fresh read-only reconstruction: ' + outputFile);
  console.log(JSON.stringify({
    batch: 'H919', status: 'read_only_reconstruction_matches_saved_inventory', output: outputFile,
    known_member_year_rows: floorSummary.rows,
    member_event_rows: allYearMemberEventRows.length,
    counted_member_event_rows: countedMemberEventRows.length,
    non_counted_member_event_rows: nonCountedMemberEventRows.length,
    member_event_rows_claim_linked: summary.inventory_counts.member_event_rows_with_resolved_claim_source_overlap,
    member_event_rows_with_event_link: summary.inventory_counts.member_event_rows_with_resolving_central_event_link,
    group_event_records: yearEvents.length,
    group_event_source_claim_links: summary.inventory_counts.group_event_records_with_resolved_claim_source_relation,
    members_meeting_reference: floorSummary.meeting_reference,
    members_below_reference: floorSummary.below_reference,
    h865_2022_underfloor_rows: priority2022.rows,
    h865_2022_gap_slots: priority2022.gap_slots,
    denominator_complete: false,
  }, null, 2));
  process.exit(0);
}
if (fs.existsSync(path.join(root, outputFile)) && !refreshDerivedOutput) throw new Error('Refusing to overwrite ' + outputFile + '; use --refresh-derived-output only for this unsealed H919 draft.');
fs.mkdirSync(path.join(root, outputDir), { recursive: true });
fs.writeFileSync(path.join(root, outputFile), JSON.stringify(summary, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({
  batch: 'H919', status: summary.status, output: outputFile,
  known_member_year_rows: floorSummary.rows,
  member_event_rows: allYearMemberEventRows.length,
  counted_member_event_rows: countedMemberEventRows.length,
  non_counted_member_event_rows: nonCountedMemberEventRows.length,
  member_event_rows_claim_linked: summary.inventory_counts.member_event_rows_with_resolved_claim_source_overlap,
  member_event_rows_with_event_link: summary.inventory_counts.member_event_rows_with_resolving_central_event_link,
  group_event_records: yearEvents.length,
  group_event_source_claim_links: summary.inventory_counts.group_event_records_with_resolved_claim_source_relation,
  members_meeting_reference: floorSummary.meeting_reference,
  members_below_reference: floorSummary.below_reference,
  h865_2022_underfloor_rows: priority2022.rows,
  h865_2022_gap_slots: priority2022.gap_slots,
  denominator_complete: false,
}, null, 2));

