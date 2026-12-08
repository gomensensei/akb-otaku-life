import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const outputDir = 'output/h904';
const outputFile = outputDir + '/annual-inventory-2008-v2.json';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const coverage = read(chronology + '/member-year-coverage.json');
const census = read(chronology + '/member-year-priority-census-h784.json');
const h826 = read(chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json');
const h766 = read(chronology + '/member-year-overlay-rebase-h766.json');
const tiers = read(milestones + '/member-priority-tiers.json');
const events = read(milestones + '/events.json');
const memberEvents = read(milestones + '/member-events.json');
const sourcesByCorpus = [read(milestones + '/sources.json'), read('data/research/2026-10-25-member-events/sources.json')];
const claimsByCorpus = [read(milestones + '/claims.json'), read('data/research/2026-10-25-member-events/claims.json')];
const sourceIds = new Set(sourcesByCorpus.flat().map((row) => row.id));
const claimById = new Map(claimsByCorpus.flat().map((row) => [row.id, row]));
const eventById = new Map(events.map((row) => [row.id, row]));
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
for (const id of ['h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866', 'h867', 'h868', 'h869', 'h870', 'h872', 'h873', 'h875', 'h876', 'h878', 'h879', 'h881', 'h882', 'h883', 'h884', 'h886', 'h887', 'h888', 'h889', 'h890', 'h891', 'h892', 'h893', 'h894', 'h895', 'h896', 'h898', 'h899', 'h900', 'h901', 'h902']) {
  const crosswalk = read(chronology + '/member-year-owner-topic-crosswalk-' + id + '.json');
  for (const row of crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
}
const h860 = read(chronology + '/member-year-owner-topic-crosswalk-h860.json');
for (const row of h860.added_owner_credits) {
  const [memberId, year] = row.member_year_id.split('@');
  addTopic(memberId, Number(year), row.topic_id);
}
const h861 = read(chronology + '/member-year-owner-topic-opportunity-scan-h861.json');
for (const row of h861.projected_new_owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);

const historicalKami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => historicalKami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const allYearMemberEventRows = memberEvents.filter((row) =>
  Number(row.event_date?.slice(0, 4)) === 2008 || (!row.event_date && Number(row.member_year) === 2008));
const eventYearRows = allYearMemberEventRows.filter((row) => row.member_year_counted === true);
const nonCountedMemberEventRows = allYearMemberEventRows.filter((row) => row.member_year_counted !== true);
const resolvedIdentity = read(chronology + '/identity-resolutions.json');
const canonicalize = new Map((resolvedIdentity.resolutions || []).map((row) => [row.source_member_id, row.canonical_member_id]));
const ownerEventMap = new Map();
for (const row of eventYearRows) {
  const key = (canonicalize.get(row.member_id) || row.member_id) + '@2008';
  if (!ownerEventMap.has(key)) ownerEventMap.set(key, []);
  ownerEventMap.get(key).push(row);
}
const allOwnerEventMap = new Map();
for (const row of allYearMemberEventRows) {
  const key = (canonicalize.get(row.member_id) || row.member_id) + '@2008';
  if (!allOwnerEventMap.has(key)) allOwnerEventMap.set(key, []);
  allOwnerEventMap.get(key).push(row);
}

const yearRows = coverage.member_years.filter((row) => row.year === 2008).map((row) => {
  const key = row.member_id + '@2008';
  const topics = [...(topicMap.get(key) || [])].sort();
  const eventRows = ownerEventMap.get(key) || [];
  const allEventRows = allOwnerEventMap.get(key) || [];
  const eventTopics = [...new Set(eventRows.map((item) => item.topic_group).filter(Boolean))].sort();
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
    source_backed_member_event_record_count: eventRows.length,
    all_dated_source_backed_member_event_record_count: allEventRows.length,
    member_event_records_excluded_from_annual_count: allEventRows.filter((item) => item.member_year_counted !== true).length,
    member_event_topic_ids: eventTopics,
    member_event_records: allEventRows.map((item) => ({
      id: item.id,
      date: item.event_date,
      name_as_recorded: item.member_name_ja,
      record_kind: item.kind,
      member_year_counted: item.member_year_counted === true,
      topic_id: item.topic_group || null,
      event_id: item.related_event_id || null,
      source_ids: item.source_ids || [],
      claim_ids: item.claim_ids || [],
      source_ids_resolve: (item.source_ids || []).every((id) => sourceIds.has(id)),
      claim_ids_resolve: (item.claim_ids || []).every((id) => claimById.has(id)),
    })),
  };
});

const canonicalYearKeys = new Set(yearRows.map((row) => row.member_id + '@2008'));
const orphanOwners = new Map();
for (const row of eventYearRows) {
  const memberId = canonicalize.get(row.member_id) || row.member_id;
  const key = memberId + '@2008';
  if (canonicalYearKeys.has(key)) continue;
  if (!orphanOwners.has(key)) orphanOwners.set(key, { member_id: memberId, year: 2008, names_as_recorded: new Set(), event_ids: new Set(), topic_ids: new Set(), source_ids: new Set(), claim_ids: new Set(), row_ids: new Set() });
  const owner = orphanOwners.get(key);
  owner.names_as_recorded.add(row.member_name_ja);
  if (row.related_event_id) owner.event_ids.add(row.related_event_id);
  if (row.topic_group) owner.topic_ids.add(row.topic_group);
  for (const id of row.source_ids || []) owner.source_ids.add(id);
  for (const id of row.claim_ids || []) owner.claim_ids.add(id);
  owner.row_ids.add(row.id);
}

const yearEvents = events.filter((row) => /^2008/.test(row.event_date || ''));
const eventCatalog = yearEvents.map((event) => ({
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

const memberEventAudit = allYearMemberEventRows.map((row) => {
  const event = eventById.get(row.related_event_id);
  const sourceResolved = (row.source_ids || []).every((id) => sourceIds.has(id));
  const claimsResolved = (row.claim_ids || []).every((id) => claimById.has(id));
  const sourceClaimOverlap = (row.source_ids || []).some((sourceId) =>
    (row.claim_ids || []).some((claimId) => (claimById.get(claimId)?.source_ids || []).includes(sourceId)));
  return {
    id: row.id,
    member_id: row.member_id,
    member_name_ja: row.member_name_ja,
    event_date: row.event_date,
    kind: row.kind,
    member_year_counted: row.member_year_counted === true,
    annual_count_treatment: row.member_year_counted === true
      ? 'counted_in_current_member_year_topic_ledger'
      : 'indexed_as_source_backed_public_event_or_candidate_but_not_counted_in_annual_denominator',
    topic_group: row.topic_group || null,
    related_event_id: row.related_event_id || null,
    source_ids: row.source_ids || [],
    claim_ids: row.claim_ids || [],
    source_ids_resolve: sourceResolved,
    claim_ids_resolve: claimsResolved,
    related_event_resolves: Boolean(event),
    source_claim_relation_resolves: sourceClaimOverlap,
    canonical_member_year_present: canonicalYearKeys.has((canonicalize.get(row.member_id) || row.member_id) + '@2008'),
  };
});

const h865 = JSON.parse(execFileSync(process.execPath, [path.join(root, 'scripts/analyze-h865-early-cohort-opportunities.mjs')], { cwd: root, encoding: 'utf8' }));
const floorCounts = { rows: yearRows.length, meeting_reference: 0, below_reference: 0, gap_slots: 0, by_cohort: {} };
for (const row of yearRows) {
  const cohort = row.cohort_label;
  if (!floorCounts.by_cohort[cohort]) floorCounts.by_cohort[cohort] = { rows: 0, meeting_reference: 0, below_reference: 0, gap_slots: 0 };
  const group = floorCounts.by_cohort[cohort];
  group.rows += 1;
  if (row.reference_status === 'at_or_above_nonmandatory_reference') {
    floorCounts.meeting_reference += 1;
    group.meeting_reference += 1;
  } else {
    floorCounts.below_reference += 1;
    floorCounts.gap_slots += row.reference_gap;
    group.below_reference += 1;
    group.gap_slots += row.reference_gap;
  }
}

const summary = {
  batch: 'H904',
  year: 2008,
  status: 'bounded_full_year_inventory_readonly_research',
  source_cutoff: coverage.data_cutoff || null,
  scope_note: 'Covers all currently evidenced canonical 2008 member-year rows plus source-backed member-event records and group event records. It does not establish a complete active roster or full denominator. A named event owner without a canonical year row remains a separate point-presence/identity reconciliation item.',
  inventory_counts: {
    canonical_member_year_rows: yearRows.length,
    unique_canonical_members: new Set(yearRows.map((row) => row.member_id)).size,
    source_backed_member_event_rows: allYearMemberEventRows.length,
    member_event_rows_counted_in_current_member_year_topic_ledger: eventYearRows.length,
    member_event_rows_not_counted_in_current_member_year_topic_ledger: nonCountedMemberEventRows.length,
    member_event_names_as_recorded: new Set(allYearMemberEventRows.map((row) => row.member_name_ja)).size,
    distinct_member_event_owner_ids: new Set(allYearMemberEventRows.map((row) => row.member_id)).size,
    member_event_rows_with_all_source_ids_resolving: memberEventAudit.filter((row) => row.source_ids_resolve).length,
    member_event_rows_with_all_claim_ids_resolving: memberEventAudit.filter((row) => row.claim_ids_resolve).length,
    member_event_rows_with_event_and_claim_source_overlap: memberEventAudit.filter((row) => row.related_event_resolves && row.source_claim_relation_resolves).length,
    member_event_rows_matching_canonical_member_year_after_identity_resolution: memberEventAudit.filter((row) => row.canonical_member_year_present).length,
    non_counted_member_event_records_with_resolved_sources_and_claims: memberEventAudit.filter((row) => !row.member_year_counted && row.source_ids_resolve && row.claim_ids_resolve && row.source_claim_relation_resolves).length,
    member_event_owner_years_without_canonical_row: orphanOwners.size,
    group_event_records: yearEvents.length,
    group_event_records_with_source_and_claim_references: eventCatalog.filter((row) => row.has_source_and_claim_references).length,
    group_event_records_with_all_referenced_source_and_claim_ids_resolving: eventCatalog.filter((row) => row.has_source_and_claim_references && row.source_ids_resolve && row.claim_ids_resolve).length,
    group_event_records_with_resolved_claim_source_relation: eventCatalog.filter((row) => row.source_claim_relation_resolves).length,
  },
  topic_reference_summary: floorCounts,
  h865_after_h902: {
    known_member_year_rows: h865.baseline.rows,
    rows_meeting_priority_reference: h865.baseline.rows_meeting_floor,
    minimum_gap_slots: h865.baseline.minimum_assignment_gap_slots,
    preferred_gap_slots: h865.baseline.preferred_assignment_gap_slots,
    '2008_priority_underfloor': h865.priority_deficits_by_year['2008'] || { rows: 0, gap_slots: 0 },
    denominator_complete: false,
  },
  member_year_rows: yearRows.sort((a, b) => a.name_ja.localeCompare(b.name_ja, 'ja')),
  owner_years_without_canonical_row: [...orphanOwners.values()].map((row) => ({
    member_id: row.member_id,
    year: row.year,
    names_as_recorded: [...row.names_as_recorded].sort(),
    event_ids: [...row.event_ids].sort(),
    topic_ids: [...row.topic_ids].sort(),
    source_ids: [...row.source_ids].sort(),
    claim_ids: [...row.claim_ids].sort(),
    member_event_row_ids: [...row.row_ids].sort(),
    treatment: 'Keep as source-backed date-specific event-owner evidence; do not infer a continuous interval or silently add to canonical member-year denominator.',
  })).sort((a, b) => a.member_id.localeCompare(b.member_id)),
  member_event_index: memberEventAudit,
  non_counted_member_event_records: memberEventAudit.filter((row) => !row.member_year_counted),
  group_event_catalog: eventCatalog,
  input_hashes: [
    chronology + '/member-year-coverage.json', chronology + '/member-year-priority-census-h784.json',
    chronology + '/member-year-owner-topic-crosswalk-h902.json', milestones + '/events.json', milestones + '/member-events.json',
    milestones + '/sources.json', milestones + '/claims.json', 'data/research/2026-10-25-member-events/sources.json',
    'data/research/2026-10-25-member-events/claims.json',
  ].map((file) => ({ file, sha256: sha(file) })),
};

if (floorCounts.rows !== 68 || eventYearRows.length !== 386 || nonCountedMemberEventRows.length !== 34 || yearEvents.length !== 76) {
  throw new Error('H904 baseline changed: ' + JSON.stringify({ rows: floorCounts.rows, countedMemberEvents: eventYearRows.length, nonCountedMemberEvents: nonCountedMemberEventRows.length, events: yearEvents.length }));
}
if (fs.existsSync(path.join(root, outputFile))) throw new Error('Refusing to overwrite ' + outputFile);
fs.mkdirSync(path.join(root, outputDir), { recursive: true });
fs.writeFileSync(path.join(root, outputFile), JSON.stringify(summary, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({
  batch: 'H904', status: summary.status, output: outputFile,
  known_member_year_rows: floorCounts.rows,
  member_years_meeting_reference: floorCounts.meeting_reference,
  member_years_below_reference: floorCounts.below_reference,
  reference_gap_slots: floorCounts.gap_slots,
  source_backed_member_event_rows: allYearMemberEventRows.length,
  counted_member_event_rows: eventYearRows.length,
  non_counted_member_event_rows: nonCountedMemberEventRows.length,
  event_owners_without_canonical_year_row: orphanOwners.size,
  group_event_records: yearEvents.length,
  source_claim_resolved_group_events: summary.inventory_counts.group_event_records_with_all_referenced_source_and_claim_ids_resolving,
  h865_priority_rows_2008: summary.h865_after_h902['2008_priority_underfloor'].rows,
}, null, 2));
