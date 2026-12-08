import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const id = 'H870';
const sourceId = 'AKB15-S2383';
const claimId = 'AKB15-C2378';
const eventId = 'akb-2006-team-k-k3-recording-cast-archive';
const topicId = 'akb_2007_team_k_k3_recording_cast_archive';
const roster = ['秋元才加', '今井優', '梅田彩佳', '大島優子', '大堀恵', '奥真奈美', '小野恵令奈', '河西智美', '小林香菜',
  '佐藤夏希', '高田彩奈', '野呂佳代', '早野薫', '増田有華', '松原夏海', '宮澤佐江'];
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => {
  const target = path.join(root, file);
  const temporary = target + '.h870-tmp';
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(temporary, target);
};
const need = (condition, message) => { if (!condition) throw new Error(message); };

const coverage = read(chronology + '/member-year-coverage.json');
const census = read(chronology + '/member-year-priority-census-h784.json');
const h826 = read(chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json');
const h766 = read(chronology + '/member-year-overlay-rebase-h766.json');
const priorCrosswalks = ['h828', 'h829', 'h830', 'h831', 'h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866', 'h867', 'h868', 'h869']
  .map((n) => read(chronology + '/member-year-owner-topic-crosswalk-' + n + '.json'));
const h860 = read(chronology + '/member-year-owner-topic-crosswalk-h860.json');
const h861 = read(chronology + '/member-year-owner-topic-opportunity-scan-h861.json');
const tiers = read(milestones + '/member-priority-tiers.json');
const sources = read(milestones + '/sources.json');
const claims = read(milestones + '/claims.json');
const events = read(milestones + '/events.json');
const memberEvents = read(milestones + '/member-events.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const crosswalkFile = chronology + '/member-year-owner-topic-crosswalk-h870.json';
const saved = fs.existsSync(path.join(root, crosswalkFile)) ? read(crosswalkFile) : null;
const matrixRows = matrix.rows.filter((row) => row.id === id);
const priorEvent = events.find((row) => row.id === eventId);
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));
const ownerRows = memberEvents.filter((row) => row.related_event_id === eventId);

if (saved || matrixRows.length || priorEvent) {
  need(saved?.id === id && matrixRows.length === 1 && priorEvent && ownerRows.length === 15 && ownerRows.every((row) => row.member_year_counted),
    'H870 partial state detected; inspect artifacts before writing.');
  need(saved.counts.unique_owner_topic_links_added === 15 && saved.counts.floor_crossings === 0 &&
    saved.after.rows_meeting_floor === 770 && saved.after.minimum_assignment_gap_slots === 1247 &&
    saved.after.preferred_assignment_gap_slots === 2608,
    'Saved H870 rollup drift.');
  console.log(JSON.stringify({ id, status: 'already_applied_read_only_verified', owner_topic_links: 15,
    floor_crossings: 0, known_rows_meeting_floor: '770/1412', minimum_gap: 1247, preferred_gap: 2608, no_rewrite: true }, null, 2));
  process.exit(0);
}

need(!sourceById.has(sourceId) && !claimById.has(claimId) && !events.some((row) => row.id === eventId) &&
  !memberEvents.some((row) => row.related_event_id === eventId), 'H870 canonical IDs or owner rows already exist.');
const sourceNumericIds = sources.map((row) => /^AKB15-S(\d+)$/.exec(row.id)).filter(Boolean).map((m) => Number(m[1]));
const claimNumericIds = claims.map((row) => /^AKB15-C(\d+)$/.exec(row.id)).filter(Boolean).map((m) => Number(m[1]));
need(Math.max(...sourceNumericIds) === 2382 && Math.max(...claimNumericIds) === 2377,
  'Source/claim sequence advanced; select new IDs after reviewing the current ledger.');
need(matrix.counts.rows === 649 && matrix.counts.checks === 647 && matrix.counts.reference_study_only === 36 &&
  matrix.counts.runtime_verified_contracts === 0 && matrix.counts.code_wired_unverified === 20 && matrixRows.length === 0,
  'History matrix baseline changed: ' + JSON.stringify(matrix.counts));

const memberYears = new Map(coverage.member_years.map((row) => [row.member_id + '@' + row.year, row]));
const topics = new Map();
const addTopic = (memberId, year, topic) => {
  const key = memberId + '@' + year;
  if (!topics.has(key)) topics.set(key, new Set());
  topics.get(key).add(topic);
};
for (const row of census.complete_rows) for (const topic of row.counted_topic_group_ids || []) addTopic(row.member_id, row.year, topic);
for (const row of coverage.member_years) for (const topic of row.counted_topic_ids || []) addTopic(row.member_id, row.year, topic);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h766.links) addTopic(row.member_id, row.year, row.topic_id);
for (const crosswalk of priorCrosswalks) for (const row of crosswalk.owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h860.added_owner_credits) {
  const [memberId, year] = row.member_year_id.split('@');
  addTopic(memberId, Number(year), row.topic_id);
}
for (const row of h861.projected_new_owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => kami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const rollup = () => {
  let meeting = 0;
  let minimumGap = 0;
  let preferredGap = 0;
  for (const [key, row] of memberYears) {
    const count = topics.get(key)?.size || 0;
    const floor = floorFor(row);
    if (count >= floor) meeting += 1;
    minimumGap += Math.max(0, floor - count);
    preferredGap += Math.max(0, Math.max(5, floor) - count);
  }
  return { rows: memberYears.size, rows_meeting_floor: meeting, rows_below_floor: memberYears.size - meeting,
    minimum_assignment_gap_slots: minimumGap, preferred_assignment_gap_slots: preferredGap,
    known_row_meeting_rate_percent: Number(((meeting / memberYears.size) * 100).toFixed(1)) };
};
const before = rollup();
need(before.rows === 1412 && before.rows_meeting_floor === 770 && before.minimum_assignment_gap_slots === 1249 &&
  before.preferred_assignment_gap_slots === 2610, 'H869 baseline changed: ' + JSON.stringify(before));

const sourceRows = roster.map((name) => {
  const memberYear = [...memberYears.values()].find((row) => row.name_ja === name && row.year === 2007);
  need(memberYear, 'Missing source-named 2007 member-year row for ' + name);
  return { name_ja: name, member_id: memberYear.member_id, cohort_label: memberYear.cohort_label, canonical: memberYear.member_id.startsWith('akb-person:') };
});
need(sourceRows.length === 16 && new Set(sourceRows.map((row) => row.name_ja)).size === 16, 'Official 16-name list changed.');
const ownerCandidates = sourceRows.filter((row) => row.canonical).map((row) => {
  const memberYear = memberYears.get(row.member_id + '@2007');
  const evidence = memberYear.interval_source_ids.filter((source) => sourceById.has(source));
  need(evidence.length > 0, 'No existing dated source evidence on the canonical 2007 member-year row for ' + row.name_ja);
  const datedRows = memberEvents.filter((item) => item.member_id === row.member_id && item.member_name_ja === row.name_ja &&
    item.member_year_counted && Number(item.member_year || item.event_date?.slice(0, 4)) === 2007 &&
    String(item.event_date || '').slice(0, 10) >= '2007-01-01' && String(item.event_date || '').slice(0, 10) <= '2007-06-22' &&
    item.source_ids?.length && item.claim_ids?.length && item.source_ids.every((id) => sourceById.has(id)) && item.claim_ids.every((id) => claimById.has(id)));
  need(datedRows.length > 0, 'No independently sourced date-specific 2007 activity row overlaps the documented stage period for ' + row.name_ja);
  const existing = topics.get(row.member_id + '@2007') || new Set();
  need(!existing.has(topicId), 'Duplicate owner topic already exists for ' + row.name_ja);
  return { member_id: row.member_id, member_year_id: row.member_id + '@2007', year: 2007, name_ja: row.name_ja,
    cohort_label: row.cohort_label, existing_topic_count: existing.size, target_floor: floorFor(memberYear),
    topic_id: topicId, event_family_id: eventId, source_ids: [sourceId], claim_ids: [claimId],
    activity_evidence_source_ids: [...new Set(evidence)], overlapping_dated_activity_event_ids: [...new Set(datedRows.map((item) => item.related_event_id))],
    counted_scope: 'One shared official Team K 3rd stage recording-member credit assigned to the 2007 member-year because the archive lists the stage active through 2007-06-22 and the existing canonical row has independently sourced 2007 activity evidence within that stage period. This does not date the recording or assert the person appeared in any particular show.' };
});
need(ownerCandidates.length === 15 && sourceRows.filter((row) => !row.canonical).length === 1 &&
  sourceRows.find((row) => !row.canonical)?.name_ja === '増田有華', 'Only canonical identities may receive owner-year credits; unresolved roster identity should remain visible but uncounted.');
for (const row of ownerCandidates) addTopic(row.member_id, row.year, row.topic_id);
const after = rollup();
const underfloor = ownerCandidates.filter((row) => row.existing_topic_count < row.target_floor);
const crossings = ownerCandidates.filter((row) => row.existing_topic_count < row.target_floor && row.existing_topic_count + 1 >= row.target_floor);
need(underfloor.length === 2 && underfloor.every((row) => ['今井優', '高田彩奈'].includes(row.name_ja)) && crossings.length === 0 &&
  after.rows_meeting_floor === 770 && after.rows_below_floor === 642 && after.minimum_assignment_gap_slots === 1247 &&
  after.preferred_assignment_gap_slots === 2608,
  'Unexpected H870 rollup or target deficit: ' + JSON.stringify({ after, underfloor: underfloor.map((r) => r.name_ja), crossings }));

const newSource = {
  id: sourceId,
  title: 'AKB48公式ディスコグラフィー：Team K 3rd stage「脳内パラダイス」公演期與錄音成員',
  url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=10',
  published_at: null,
  publication_date_status: 'official page lists product release 2013-01-01; original webpage publication/update date unknown',
  retrieved_at: '2026-11-30',
  source_level: 'A_official_discography_detail_direct_fetch',
  observed_via: 'Official AKB48 discography detail page directly opened on 2026-11-30. It lists RELEASE 2013.01.01, Team K 3rd stage「脳内パラダイス」stage period 2006-12-17 through 2007-06-22, and 16「収録メンバー」names. The roster is an official recording-member credit, not a nightly cast, attendance record, exact recording date, or formal member interval.',
  content_sensitivity: 'public_group_recording_credit; no attendance or personal response inferred',
  claims: [claimId],
  current_retrieval_status: 'official_discography_detail_directly_opened_2026-11-30_period_and_roster_visible',
  last_retrieval_attempt_at: '2026-11-30',
};
const newClaim = {
  id: claimId,
  claim: 'AKB48官方ディスコグラフィー「AKB48 Team K 3rd stage『脳内パラダイス』」頁列出商品發售日2013-01-01、公演期間2006-12-17至2007-06-22，以及16名「収録メンバー」：秋元才加、今井優、梅田彩佳、大島優子、大堀恵、奥真奈美、小野恵令奈、河西智美、小林香菜、佐藤夏希、高田彩奈、野呂佳代、早野薫、増田有華、松原夏海、宮澤佐江。',
  source_ids: [sourceId],
  event_date: '2006-12-17/2007-06-22',
  known_since: '2013-01-01',
  valid_from: '2006-12-17',
  valid_to: '2007-06-22',
  date_precision: 'Official catalog gives the stage period and a 2013-01-01 release date; individual recording dates and catalog-page publication/update date are unknown.',
  verification_status: 'verified_official_discography_detail_direct_fetch_2026-11-30',
  scope: 'Official recording-member credits are not a night-by-night lineup, proof of attendance, exact recording dates, or continuous membership dates. Annual owner links in this batch are limited to canonical 2007 member-year rows with separate date-specific activity evidence during the documented stage period. The source-named 増田有華 row currently maps to an unresolved candidate identity and is therefore preserved in the event roster but excluded from canonical owner-year counting.',
  content_sensitivity: 'public_group_recording_credit; no personal reaction or player attendance inferred',
};

const eventRosterIds = sourceRows.map((row) => row.member_id);
const newEvent = {
  id: eventId,
  generation: 2,
  member_ids: eventRosterIds,
  member_names_ja: roster,
  event_date: '2006-12-17/2007-06-22',
  member_year_owner_years: [2007],
  known_since: '2013-01-01',
  kind: 'team_k_third_stage_official_recording_cast_archive',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'verified_official_discography_direct_fetch_2026-11-30; stage_period_and_16_recording_members_listed',
  actual_attendance: 'Archive lists recording members for the stage, but exact recording date, night-by-night performers, and audience attendance are unknown.',
  playability: 'research_only_not_runtime_verified',
  group_relation: 'official_stage_recording_credit',
  scope_note: 'Separate from individual day reports and other Team K 2007 topics. The archive credits sixteen recording members; this is not a complete stage-by-stage cast or attendance record. The stage period spans 2006 and 2007; this batch links only canonical 2007 member-year rows with independent date-specific activity sources inside the documented period. 増田有華 remains a source-named unresolved candidate identity and receives no canonical member-year owner row. A future fictional fan may find the release archive later, revisit a favorite song, save the money, defer, skip, or never trigger it. No purchase, fan exposure, stage visit, or member response is presumed.'
};

const newMemberEvents = ownerCandidates.map((row) => ({
  id: 'akb15-member-h870-k3-recording-' + row.member_id.split(':').pop(),
  generation: 2,
  cohort: row.cohort_label,
  member_id: row.member_id,
  member_name_ja: row.name_ja,
  event_date: '2006-12-17/2007-06-22',
  member_year: 2007,
  known_since: '2013-01-01',
  kind: 'official_stage_recording_member_credit',
  topic_group: topicId,
  related_event_id: eventId,
  related_event_ids: [eventId],
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'official_discography_directly_names_member_as_recording_member_for_stage; no_nightly_cast_or_exact_recording_date_inferred',
  content_sensitivity: 'public_group_recording_credit; no attendance or personal response inferred',
  member_year_counted: true,
  research_target_tier: 'early_1_to_7_and_historic_kami8',
  participation_role: '列入AKB48官方ディスコグラフィー此Team K 3rd stage的16名「収録メンバー」之一；只記錄共同錄音credit，不代表每場出演。',
  date_precision: 'Official archive lists the stage period 2006-12-17 to 2007-06-22 and the 2013-01-01 product release; exact recording date unknown.',
  playability: 'research_only; future player may encounter this archive through a later release notice, friend, shop, or catalog, then read, defer, skip, save for another priority, or never see it. No runtime trigger, purchase, attendance, or member response is implemented or inferred.',
  scope_note: 'This is one source-backed 2007 owner-year topic, supported by the official stage recording credit and the existing canonical 2007 member-year row with dated activity evidence during the stage period. It does not prove the member recorded in 2007 or appeared on any specific night. No 2006 owner-year credit is inferred from the period start.'
}));

const matrixBaseline = { ...matrix.counts };
matrix.rows.push({
  id,
  subject: '2007年Team K 3rd stage「脳内パラダイス」：官方錄音成員名單與二期生人年補聯',
  year_range: '2006-12-17/2007-06-22',
  source_ids: [sourceId],
  claim_ids: [claimId],
  claim_source: 'AKB48官方ディスコグラフィー頁直接列出公演期間、2013-01-01商品發售日及16名「収録メンバー」。',
  research_status: 'Direct official page reopened. Fifteen canonical 2期 identities link to existing 2007 member-year rows with separate dated activity evidence during the stage period. One source-named 増田有華 candidate identity remains unlinked to canonical owner-year coverage. Two canonical rows are underfloor; neither crosses with one shared topic. No exact recording or show date is inferred.',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Assert official 16-name roster, direct source S2383 and claim C2378. Keep the candidate identity 増田有華 on the group event only and link exactly 15 canonical 2007 2期 rows with independent date-specific activity sources inside the documented stage period. Add 15 unique shared owner topics, 0 duplicates/invalid joins/crossings. Expected 770/1,412, minimum gap1247 and preferred gap2608. Do not infer 2006 yearly credit, 2007 recording date, nightly cast or attendance. Runtime unchanged.',
  evidence: ['https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=10', chronology + '/member-year-coverage.json', milestones + '/sources.json', milestones + '/claims.json', milestones + '/events.json', milestones + '/member-events.json', chronology + '/member-year-owner-topic-crosswalk-h870.json', 'docs/research/akb-2006-team-k-k3-recording-cast-owner-crosswalk-h870.md', 'docs/qa/h870-team-k-k3-recording-cast-static-acceptance.md'],
  known_member_year_rows_reconciled: after.rows,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_names: 16,
  canonical_owner_assignments_added: ownerCandidates.length,
  unresolved_candidate_roster_names: 1,
  minimum_deficit_slots_reduced: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
  preferred_deficit_slots_reduced: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
  full_2009_gap_ledger_rebuilt: false,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  validation_status: 'Static research reconciliation only: 16 official roster names, 15 canonical owner links, two under-floor owners, zero floor crossings. One candidate identity excluded from canonical owner counting.',
  validation_diff: 'docs/qa/h870-team-k-k3-recording-cast-static-acceptance.md',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
matrix.date = '2026-11-30';
need(matrix.counts.rows === 650 && matrix.counts.checks === 648 && matrix.counts.reference_study_only === 37 &&
  matrix.counts.runtime_verified_contracts === 0 && matrix.counts.code_wired_unverified === 20,
  'H870 matrix counts changed: ' + JSON.stringify(matrix.counts));

const crosswalk = {
  schema: 'akb-member-year-owner-topic-crosswalk-v1',
  id,
  created_at: '2026-11-30',
  status: 'official_recording_roster_linked_to_15_canonical_2007_member_years_research_only',
  baseline: { artifact: 'H869 effective owner-topic union', ...before },
  event: { event_id: eventId, date: '2006-12-17/2007-06-22', owner_years: [2007], known_since: '2013-01-01', topic_id: topicId,
    source_ids: [sourceId], claim_ids: [claimId], interpretation: 'One shared official recording-member credit for Team K 3rd stage; annual link limited to the 2007 member-year because the stage continued through 2007 and existing canonical 2007 activity sources overlap the documented period.' },
  official_roster_names_ja: roster,
  canonical_owner_names_ja: ownerCandidates.map((row) => row.name_ja),
  unresolved_candidate_names_ja: ['増田有華'],
  counts: { source_rows_added: 1, claim_rows_added: 1, group_event_rows_added: 1, member_event_rows_added: newMemberEvents.length,
    member_year_rows_added: 0, unique_owner_topic_links_added: ownerCandidates.length, duplicate_links: 0, invalid_identity_or_year_joins: 0,
    underfloor_owner_rows: underfloor.length, floor_crossings: crossings.length,
    min_gap_slots_reduced: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
    preferred_gap_slots_reduced: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
    new_playable_events: 0, runtime_verified: false },
  owner_credits: ownerCandidates,
  underfloor_owners: underfloor.map((row) => ({ name_ja: row.name_ja, existing_topics: row.existing_topic_count, floor: row.target_floor })),
  floor_crossings: [],
  after,
  gap_reduction: { minimum: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
    preferred: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots },
  matrix_counts_before: matrixBaseline,
  matrix_counts_after: matrix.counts,
  source_boundary: 'Official page lists stage period 2006-12-17 through 2007-06-22 and 16 recording-member credits. It does not state exact recording date, nightly roster, or attendance.',
  owner_year_boundary: 'Only existing canonical 2007 member-year rows with independent dated activity sources during the stage period receive owner links. No 2006 link is inferred merely from the stage start. 増田有華 remains an unresolved candidate ID and is excluded from canonical owner rows.',
  prewrite_manifest: 'output/h870/prewrite-2026-11-30/manifest.json',
  runtime_verified: false,
};

const newEvents = [...events, newEvent];
const newMemberEventRows = [...memberEvents, ...newMemberEvents];
write(milestones + '/sources.json', [...sources, newSource]);
write(milestones + '/claims.json', [...claims, newClaim]);
write(milestones + '/events.json', newEvents);
write(milestones + '/member-events.json', newMemberEventRows);
write('config/qa/history-interaction-matrix.json', matrix);
write(crosswalkFile, crosswalk);
console.log(JSON.stringify({ id, before, after, source_rows_added: 1, claim_rows_added: 1, event_rows_added: 1,
  official_roster_names: roster.length, canonical_owner_links: ownerCandidates.length, unresolved_candidate_names: ['増田有華'],
  underfloor_owners: underfloor.map((row) => row.name_ja), floor_crossings: crossings.length,
  matrix: matrix.counts, minimum_gap_reduction: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
  preferred_gap_reduction: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots, runtime_playable_events_added: 0 }, null, 2));
