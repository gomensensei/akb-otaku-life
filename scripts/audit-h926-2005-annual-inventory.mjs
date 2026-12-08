import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const year = 2005;
const batch = 'H926';
const outputFile = 'output/h926/annual-inventory-2005-v1.json';
const verifyExisting = process.argv.includes('--verify-existing');
const planOnly = process.argv.includes('--plan-only');
const refresh = process.argv.includes('--refresh-derived-output');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const ids = [
  'h828', 'h829', 'h830', 'h831', 'h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866', 'h867', 'h868',
  'h869', 'h870', 'h872', 'h873', 'h875', 'h876', 'h878', 'h879', 'h881', 'h882', 'h883', 'h884', 'h886',
  'h887', 'h888', 'h889', 'h890', 'h891', 'h892', 'h893', 'h894', 'h895', 'h896', 'h898', 'h899', 'h900',
  'h901', 'h902', 'h906',
];

const coveragePath = chronology + '/member-year-coverage.json';
const censusPath = chronology + '/member-year-priority-census-h784.json';
const identityPath = chronology + '/identity-resolutions.json';
const tiersPath = milestones + '/member-priority-tiers.json';
const coverage = read(coveragePath);
const census = read(censusPath);
const tiers = read(tiersPath);
const memberYears = coverage.member_years.filter((row) => row.year === year);
const memberYearMap = new Map(memberYears.map((row) => [row.member_id + '@' + year, row]));
const canonicalize = new Map((read(identityPath).resolutions || []).map((row) => [row.source_member_id, row.canonical_member_id]));
const canonicalMemberId = (id) => canonicalize.get(id) || id;

const events = read(milestones + '/events.json');
const memberEvents = read(milestones + '/member-events.json');
const sources = [read(milestones + '/sources.json'), read('data/research/2026-10-25-member-events/sources.json')].flat();
const claims = [read(milestones + '/claims.json'), read('data/research/2026-10-25-member-events/claims.json')].flat();
const sourceIds = new Set(sources.map((row) => row.id));
const claimById = new Map(claims.map((row) => [row.id, row]));
const eventById = new Map(events.map((row) => [row.id, row]));
const yearText = String(year);
const isInYear = (row) => String(row.event_date || '').includes(yearText) || (!row.event_date && Number(row.member_year) === year);
const yearMemberEvents = memberEvents.filter(isInYear);
const yearEvents = events.filter((row) => String(row.event_date || '').includes(yearText));
const relatedEventIdFor = (row) => row.related_event_id || row.related_event_ids?.[0] || null;
const hasSourceClaimOverlap = (row, resolvedClaimIds = row.claim_ids || []) =>
  (resolvedClaimIds || []).some((claimId) => (claimById.get(claimId)?.source_ids || []).some((sourceId) => (row.source_ids || []).includes(sourceId)));

const topicMap = new Map();
const addTopic = (memberId, topicId) => {
  const key = canonicalMemberId(memberId) + '@' + year;
  if (!topicMap.has(key)) topicMap.set(key, new Set());
  topicMap.get(key).add(topicId);
};
for (const row of census.complete_rows || []) {
  if (row.year === year) for (const topicId of row.counted_topic_group_ids || []) addTopic(row.member_id, topicId);
}
for (const row of memberYears) for (const topicId of row.counted_topic_ids || []) addTopic(row.member_id, topicId);
const h826Path = chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json';
for (const row of read(h826Path).credits || []) if (row.year === year) addTopic(row.member_id, row.topic_id);
const h766Path = chronology + '/member-year-overlay-rebase-h766.json';
for (const row of read(h766Path).links || []) if (row.year === year) addTopic(row.member_id, row.topic_id);
for (const id of ids) {
  const file = chronology + '/member-year-owner-topic-crosswalk-' + id + '.json';
  const crosswalk = read(file);
  for (const row of crosswalk.owner_credits || []) if (row.year === year) addTopic(row.member_id, row.topic_id);
}
const h860Path = chronology + '/member-year-owner-topic-crosswalk-h860.json';
for (const row of read(h860Path).added_owner_credits || []) {
  const [memberId, rowYear] = row.member_year_id.split('@');
  if (Number(rowYear) === year) addTopic(memberId, row.topic_id);
}
const h861Path = chronology + '/member-year-owner-topic-opportunity-scan-h861.json';
for (const row of read(h861Path).projected_new_owner_credits || []) if (row.year === year) addTopic(row.member_id, row.topic_id);
const h893Path = chronology + '/member-year-owner-topic-crosswalk-h893.json';
const h899Path = chronology + '/member-year-owner-topic-crosswalk-h899.json';
const h893 = read(h893Path);
const h899 = read(h899Path);

for (const row of yearMemberEvents) {
  const eventId = relatedEventIdFor(row);
  const claimsResolve = (row.claim_ids || []).every((id) => claimById.has(id));
  const sourcesResolve = (row.source_ids || []).every((id) => sourceIds.has(id));
  if (row.member_year_counted !== true || !row.topic_group || !eventId || !eventById.has(eventId)) continue;
  if (/scheduled|planned|candidate|unconfirmed/i.test(row.kind || '') || !row.source_ids?.length || !row.claim_ids?.length) continue;
  if (!sourcesResolve || !claimsResolve || !hasSourceClaimOverlap(row)) continue;
  addTopic(row.member_id, row.topic_group);
}

const historicalKami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => historicalKami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const countedByMember = new Map();
const allByMember = new Map();
for (const row of yearMemberEvents) {
  const key = canonicalMemberId(row.member_id) + '@' + year;
  if (!allByMember.has(key)) allByMember.set(key, []);
  allByMember.get(key).push(row);
  if (row.member_year_counted === true) {
    if (!countedByMember.has(key)) countedByMember.set(key, []);
    countedByMember.get(key).push(row);
  }
}
const yearRows = memberYears.map((row) => {
  const key = row.member_id + '@' + year;
  const topics = [...(topicMap.get(key) || [])].sort();
  const floor = floorFor(row);
  const allRows = allByMember.get(key) || [];
  return {
    member_id: row.member_id,
    member_year_id: row.id || key,
    name_ja: row.name_ja,
    cohort_label: row.cohort_label || 'unknown',
    activity_interval_status: row.activity_interval_status || null,
    reference_floor_nonmandatory: floor,
    known_distinct_topics: topics.length,
    reference_gap_nonmandatory: Math.max(0, floor - topics.length),
    reference_status: topics.length >= floor ? 'at_or_above_nonmandatory_reference' : 'below_nonmandatory_reference_no_forced_followup',
    topic_ids: topics,
    counted_source_backed_member_event_record_count: (countedByMember.get(key) || []).length,
    all_dated_source_backed_member_event_record_count: allRows.length,
    member_event_record_ids: allRows.map((item) => item.id),
    existing_shared_overlay_credits: [...new Set([
      ...h893.owner_credits.filter((item) => item.member_id === row.member_id && item.year === year).map((item) => item.topic_id),
      ...h899.owner_credits.filter((item) => item.member_id === row.member_id && item.year === year).map((item) => item.topic_id),
    ])],
  };
});

const memberEventIndex = yearMemberEvents.map((row) => {
  const resolvedId = canonicalMemberId(row.member_id);
  const relatedEventId = relatedEventIdFor(row);
  const claimIds = row.claim_ids || [];
  const sourceResolved = (row.source_ids || []).every((id) => sourceIds.has(id));
  const claimResolved = claimIds.every((id) => claimById.has(id));
  return {
    id: row.id,
    member_id: row.member_id,
    canonical_member_id_after_identity_resolution: resolvedId,
    member_name_ja: row.member_name_ja,
    event_date: row.event_date || null,
    kind: row.kind || null,
    member_year_counted: row.member_year_counted === true,
    topic_group: row.topic_group || null,
    related_event_id: relatedEventId,
    related_event_link_resolves: relatedEventId ? eventById.has(relatedEventId) : null,
    source_ids: row.source_ids || [],
    claim_ids: claimIds,
    source_ids_resolve: sourceResolved,
    claim_ids_resolve: claimResolved,
    source_claim_relation_resolves: sourceResolved && claimResolved && hasSourceClaimOverlap(row, claimIds),
    canonical_member_year_present: memberYearMap.has(resolvedId + '@' + year),
  };
});
const groupEventCatalog = yearEvents.map((row) => {
  const sourceResolved = (row.source_ids || []).every((id) => sourceIds.has(id));
  const claimIds = row.claim_ids || [];
  const claimsResolved = claimIds.every((id) => claimById.has(id));
  return {
    event_id: row.id,
    event_date_as_recorded: row.event_date,
    date_precision: /^\d{4}-\d{2}-\d{2}$/.test(row.event_date) ? 'day' : /^\d{4}-\d{2}$/.test(row.event_date) ? 'month' : 'period_or_year_level',
    relation_to_2005: [...String(row.event_date).matchAll(/\d{4}/g)].map((match) => Number(match[0])).some((itemYear) => itemYear !== year) ? 'cross_year_record_including_2005' : 'dated_or_period_record_in_2005',
    kind: row.kind || null,
    title: row.title || null,
    source_ids: row.source_ids || [],
    claim_ids: claimIds,
    source_ids_resolve: sourceResolved,
    claim_ids_resolve: claimsResolved,
    source_claim_relation_resolves: sourceResolved && claimsResolved && hasSourceClaimOverlap(row, claimIds),
    named_member_count_if_recorded: (row.member_names_ja || []).length || null,
  };
});

const summary = { rows: yearRows.length, meeting_reference: 0, below_reference: 0, gap_slots: 0, by_cohort: {} };
for (const row of yearRows) {
  const bucket = summary.by_cohort[row.cohort_label] ||= { rows: 0, meeting_reference: 0, below_reference: 0, gap_slots: 0 };
  bucket.rows++;
  if (row.reference_gap_nonmandatory === 0) { summary.meeting_reference++; bucket.meeting_reference++; }
  else { summary.below_reference++; summary.gap_slots += row.reference_gap_nonmandatory; bucket.below_reference++; bucket.gap_slots += row.reference_gap_nonmandatory; }
}
const priorityRows = yearRows.filter((row) => row.reference_floor_nonmandatory >= 5 && row.reference_gap_nonmandatory > 0);
const distinctTopics = new Set(yearRows.flatMap((row) => row.topic_ids));
const orphanRows = memberEventIndex.filter((row) => !row.canonical_member_year_present);
const counted = memberEventIndex.filter((row) => row.member_year_counted);
const notCounted = memberEventIndex.filter((row) => !row.member_year_counted);
const provenanceExceptions = {
  member_event_rows_without_source_claim_relation: memberEventIndex.filter((row) => !row.source_claim_relation_resolves).map((row) => row.id),
  member_event_rows_without_central_event_link: memberEventIndex.filter((row) => !row.related_event_link_resolves).map((row) => ({ id: row.id, member_name_ja: row.member_name_ja, event_date: row.event_date, kind: row.kind, counted: row.member_year_counted })),
  non_counted_member_event_records: notCounted.map((row) => ({ id: row.id, member_name_ja: row.member_name_ja, event_date: row.event_date, kind: row.kind, topic_group: row.topic_group })),
  group_event_records_without_source_claim_relation: groupEventCatalog.filter((row) => !row.source_claim_relation_resolves).map((row) => row.event_id),
};
const inputFiles = [
  coveragePath, censusPath, identityPath, tiersPath, h826Path, h766Path, h860Path, h861Path,
  ...ids.map((id) => chronology + '/member-year-owner-topic-crosswalk-' + id + '.json'),
  h893Path, h899Path,
  milestones + '/events.json', milestones + '/member-events.json', milestones + '/sources.json', milestones + '/claims.json',
  'data/research/2026-10-25-member-events/sources.json', 'data/research/2026-10-25-member-events/claims.json',
];

const inventory = {
  batch,
  year,
  status: 'bounded_full_year_inventory_readonly_research',
  inventory_as_of: '2026-12-01',
  source_cutoff_in_coverage: coverage.data_cutoff || null,
  scope_note: 'Inventories all currently indexed canonical 2005 member-year rows, source-backed member-event records with a 2005 date or year tag, and central group/shared event ledger rows whose recorded date includes 2005. This is not a complete member roster, exhaustive work list, or deduplicated event-family census. Cross-year records remain identified as such; retrospective knowledge date is not treated as contemporaneous player exposure.',
  source_and_counting_note: 'Existing central ledgers and crosswalks are read-only. The H893 A1 season credit and H899 HOT☆FANTASY group-context credits are shared annual-topic accounting, not proof of an individual performance or attendance. No new source, claim, central event, member event, member-year, owner credit, or runtime card is created in this batch.',
  supplemental_evidence_note: {
    new_sources: 0, new_claims: 0, new_central_events: 0, new_member_events: 0, new_member_year_rows: 0,
    existing_h893_a1_owner_topic_credits_in_2005: h893.owner_credits.filter((row) => row.year === year).length,
    existing_h899_hot_fantasy_shared_context_credits_in_2005: h899.owner_credits.filter((row) => row.year === year).length,
    h893_scope: 'One A1 stage-season/recording-credit topic crosses the 2005–2006 boundary; source-backed stage opening date is 2005-12-08, but this is not an exact nightly cast or recording-session date.',
    h899_scope: 'One official group-work topic is shared with the 20 current 1期 member-years for coverage planning; the official chronology does not name an as-run performer roster.',
  },
  inventory_counts: {
    canonical_member_year_rows: yearRows.length,
    unique_canonical_members: new Set(yearRows.map((row) => row.member_id)).size,
    cohort_rows: Object.fromEntries([...yearRows.reduce((map, row) => map.set(row.cohort_label, (map.get(row.cohort_label) || 0) + 1), new Map()).entries()].sort((a, b) => a[0].localeCompare(b[0], 'ja'))),
    source_backed_member_event_rows: memberEventIndex.length,
    member_event_rows_counted_in_current_annual_topic_ledger: counted.length,
    member_event_rows_preserved_but_not_counted: notCounted.length,
    member_event_names_as_recorded: new Set(memberEventIndex.map((row) => row.member_name_ja)).size,
    member_event_rows_with_all_source_ids_resolving: memberEventIndex.filter((row) => row.source_ids_resolve).length,
    member_event_rows_with_all_claim_ids_resolving: memberEventIndex.filter((row) => row.claim_ids_resolve).length,
    member_event_rows_with_resolved_source_claim_overlap: memberEventIndex.filter((row) => row.source_claim_relation_resolves).length,
    member_event_rows_with_resolving_central_event_link: memberEventIndex.filter((row) => row.related_event_link_resolves === true).length,
    member_event_rows_matching_canonical_member_year_after_identity_resolution: memberEventIndex.filter((row) => row.canonical_member_year_present).length,
    counted_member_event_owner_years_without_canonical_row: new Set(orphanRows.filter((row) => row.member_year_counted).map((row) => row.canonical_member_id_after_identity_resolution + '@' + year)).size,
    group_event_ledger_records_with_2005_date_strings: groupEventCatalog.length,
    group_event_records_with_resolved_source_claim_relation: groupEventCatalog.filter((row) => row.source_claim_relation_resolves).length,
    group_event_records_with_all_source_ids_resolving: groupEventCatalog.filter((row) => row.source_ids_resolve).length,
    group_event_records_with_all_claim_ids_resolving: groupEventCatalog.filter((row) => row.claim_ids_resolve).length,
    group_records_including_a_cross_year_period: groupEventCatalog.filter((row) => row.relation_to_2005 === 'cross_year_record_including_2005').length,
    unique_member_year_topic_ids: distinctTopics.size,
    member_year_topic_assignments: yearRows.reduce((sum, row) => sum + row.topic_ids.length, 0),
  },
  topic_reference_summary: summary,
  priority_reference_summary: {
    early_cohort_and_historical_kami8_rows_below_nonmandatory_reference: priorityRows.length,
    remaining_nonmandatory_topic_slots: priorityRows.reduce((sum, row) => sum + row.reference_gap_nonmandatory, 0),
    below_reference_members: priorityRows.map((row) => ({ name_ja: row.name_ja, cohort_label: row.cohort_label, known_topics: row.known_distinct_topics, floor: row.reference_floor_nonmandatory, gap: row.reference_gap_nonmandatory })),
    note: 'The 5-topic numbered-generation and 8-topic historical Kami8 targets are research references, not release gates. Sparse 2005 work remains sparse; no follow-up topic was forced into the ledger.',
  },
  member_year_rows: yearRows.sort((a, b) => a.name_ja.localeCompare(b.name_ja, 'ja')),
  member_event_index: memberEventIndex,
  provenance_exception_index: provenanceExceptions,
  member_event_owner_years_without_canonical_row: orphanRows.map((row) => ({ member_event_id: row.id, member_name_ja: row.member_name_ja, member_id: row.canonical_member_id_after_identity_resolution, event_date: row.event_date, counted: row.member_year_counted, treatment: 'Retain as point evidence; do not infer continuous activity or create a member-year row.' })),
  non_counted_member_event_records: notCounted,
  group_event_catalog: groupEventCatalog,
  group_event_family_denominator: null,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_verified: false,
  input_hashes: [...new Set(inputFiles)].map((file) => ({ file, sha256: sha(file) })),
};

if (memberYears.length !== 20 || yearMemberEvents.length !== 51 || counted.length !== 50 || notCounted.length !== 1 || yearEvents.length !== 24) {
  throw new Error('H926 fixed baseline changed: ' + JSON.stringify({ memberYears: memberYears.length, memberEvents: yearMemberEvents.length, counted: counted.length, notCounted: notCounted.length, groupRows: yearEvents.length }));
}

const result = {
  batch, status: planOnly ? 'read_only_2005_plan' : 'read_only_reconstruction', year,
  memberYears: yearRows.length,
  cohorts: inventory.inventory_counts.cohort_rows,
  memberEvents: memberEventIndex.length,
  countedMemberEvents: counted.length,
  notCountedMemberEvents: notCounted.length,
  memberSourceClaimLinks: inventory.inventory_counts.member_event_rows_with_resolved_source_claim_overlap + '/' + memberEventIndex.length,
  memberCentralEventLinks: inventory.inventory_counts.member_event_rows_with_resolving_central_event_link + '/' + memberEventIndex.length,
  groupLedgerRows: groupEventCatalog.length,
  groupSourceClaimLinks: inventory.inventory_counts.group_event_records_with_resolved_source_claim_relation + '/' + groupEventCatalog.length,
  topicIds: distinctTopics.size,
  topicAssignments: inventory.inventory_counts.member_year_topic_assignments,
  rowsMeetingNonmandatoryReference: summary.meeting_reference + '/' + summary.rows,
  rowsBelowNonmandatoryReference: priorityRows.length,
  remainingTopicSlots: summary.gap_slots,
  existingH893Credits: inventory.supplemental_evidence_note.existing_h893_a1_owner_topic_credits_in_2005,
  existingH899Credits: inventory.supplemental_evidence_note.existing_h899_hot_fantasy_shared_context_credits_in_2005,
};

if (planOnly) {
  console.log(JSON.stringify({ ...result, sourceClaimExceptions: memberEventIndex.filter((row) => !row.source_claim_relation_resolves).map((row) => row.id), groupSourceClaimExceptions: groupEventCatalog.filter((row) => !row.source_claim_relation_resolves).map((row) => row.event_id), belowReferenceNames: result && inventory.priority_reference_summary.below_reference_members }, null, 2));
  process.exit(0);
}
if (verifyExisting) {
  if (!fs.existsSync(path.join(root, outputFile))) throw new Error('Missing inventory: ' + outputFile);
  const saved = read(outputFile);
  if (JSON.stringify(saved) !== JSON.stringify(inventory)) throw new Error('Saved H926 inventory differs from read-only reconstruction.');
  console.log(JSON.stringify({ ...result, status: 'read_only_reconstruction_matches_saved_inventory', output: outputFile }, null, 2));
  process.exit(0);
}
if (fs.existsSync(path.join(root, outputFile)) && !refresh) throw new Error('Refusing to overwrite ' + outputFile + '; use --refresh-derived-output for this derived inventory.');
fs.mkdirSync(path.dirname(path.join(root, outputFile)), { recursive: true });
fs.writeFileSync(path.join(root, outputFile), JSON.stringify(inventory, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ ...result, status: 'derived_inventory_written', output: outputFile }, null, 2));
