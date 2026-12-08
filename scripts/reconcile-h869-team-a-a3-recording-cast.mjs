import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const id = 'H869';
const eventId = 'akb-2006-team-a-a3-recording-cast-archive';
const topicId = 'akb_2006_team_a_a3_recording_cast_archive';
const claimId = 'AKB15-C2377';
const roster = [
  '板野友美', '浦野一美', '大江朝美', '大島麻衣', '折井あゆみ',
  '川崎希', '小嶋陽菜', '駒谷仁美', '佐藤由加理', '篠田麻里子',
  '高橋みなみ', '戸島花', '中西里菜', '成田梨紗', '平嶋夏海',
  '星野みちる', '前田敦子', '増山加弥乃', '峯岸みなみ', '渡邊志穂',
];
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => {
  const target = path.join(root, file);
  const temporary = target + '.h869-tmp';
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(temporary, target);
};
const need = (condition, message) => { if (!condition) throw new Error(message); };

const coverage = read(chronology + '/member-year-coverage.json');
const census = read(chronology + '/member-year-priority-census-h784.json');
const h826 = read(chronology + '/member-year-owner-topic-overlay-reconciliation-h826.json');
const h766 = read(chronology + '/member-year-overlay-rebase-h766.json');
const priorCrosswalks = ['h828', 'h829', 'h830', 'h831', 'h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866', 'h867', 'h868']
  .map((n) => read(chronology + '/member-year-owner-topic-crosswalk-' + n + '.json'));
const h860 = read(chronology + '/member-year-owner-topic-crosswalk-h860.json');
const h861 = read(chronology + '/member-year-owner-topic-opportunity-scan-h861.json');
const tiers = read(milestones + '/member-priority-tiers.json');
const sources = read(milestones + '/sources.json');
const claims = read(milestones + '/claims.json');
const events = read(milestones + '/events.json');
const memberEvents = read(milestones + '/member-events.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const crosswalkFile = chronology + '/member-year-owner-topic-crosswalk-h869.json';
const saved = fs.existsSync(path.join(root, crosswalkFile)) ? read(crosswalkFile) : null;
const matrixRows = matrix.rows.filter((row) => row.id === id);
const eventAlready = events.find((row) => row.id === eventId);
const ownerRows = memberEvents.filter((row) => row.related_event_id === eventId && roster.includes(row.member_name_ja));
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));

if (saved || matrixRows.length || eventAlready) {
  need(saved?.id === id && matrixRows.length === 1 && eventAlready && ownerRows.length === roster.length &&
    ownerRows.every((row) => row.member_year_counted), 'H869 partial state detected; inspect artifacts before writing.');
  need(saved.counts.unique_owner_topic_links_added === 20 && saved.counts.floor_crossings === 5 &&
    saved.after.rows_meeting_floor === 770 && saved.after.minimum_assignment_gap_slots === 1249 &&
    saved.after.preferred_assignment_gap_slots === 2610,
    'Saved H869 rollup drift.');
  console.log(JSON.stringify({ id, status: 'already_applied_read_only_verified', owner_topic_links: 20,
    floor_crossings: 5, known_rows_meeting_floor: '770/1412', minimum_gap: 1249, preferred_gap: 2610, no_rewrite: true }, null, 2));
  process.exit(0);
}

const baseEvent = events.find((row) => row.id === 'akb-2006-team-a-a3-who-is-for-someone-opening');
need(baseEvent?.event_date === '2006-08-20' && baseEvent.member_ids?.length === 0 &&
  baseEvent.claim_ids?.includes('AKB15-C521'), 'Keep the opening-night event separate and unchanged.');
need(!events.some((row) => row.id === eventId) && !claims.some((row) => row.id === claimId), 'H869 IDs already exist.');
need(!memberEvents.some((row) => row.related_event_id === eventId), 'H869 owner rows already exist.');
need(matrix.counts.rows === 648 && matrix.counts.checks === 646 && matrix.counts.reference_study_only === 35 &&
  matrix.counts.runtime_verified_contracts === 0 && matrix.counts.code_wired_unverified === 20 && matrixRows.length === 0,
  'History matrix baseline changed: ' + JSON.stringify(matrix.counts));
const source = sourceById.get('AKB15-S534');
need(source?.url === 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=2', 'Unexpected official catalog source URL.');
need(claimById.has('AKB15-C521') && source.claims?.includes('AKB15-C521'), 'Existing combined opening/stage claim missing.');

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
for (const crosswalk of priorCrosswalks) for (const row of crosswalk.owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h766.links) addTopic(row.member_id, row.year, row.topic_id);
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
need(before.rows === 1412 && before.rows_meeting_floor === 765 && before.minimum_assignment_gap_slots === 1260 &&
  before.preferred_assignment_gap_slots === 2621, 'H868 baseline changed: ' + JSON.stringify(before));

const ownerCandidates = [];
for (const name of roster) {
  const memberYear = [...memberYears.values()].find((row) => row.name_ja === name && row.year === 2006);
  need(memberYear && /^([1-7])期$|^1\.5期$/.test(memberYear.cohort_label || ''), 'Missing exact early-cohort 2006 member-year for ' + name);
  need(['AKB15-S524', 'AKB15-S535', 'AKB15-S551', 'AKB15-S1284'].some((id) => memberYear.interval_source_ids?.includes(id)),
    'No date-specific 2006 activity evidence on the canonical member-year row for ' + name);
  const existing = topics.get(memberYear.member_id + '@2006') || new Set();
  need(!existing.has(topicId), 'Duplicate topic already counted for ' + name);
  ownerCandidates.push({ member_id: memberYear.member_id, member_year_id: memberYear.member_id + '@2006', year: 2006,
    name_ja: name, cohort_label: memberYear.cohort_label, existing_topic_count: existing.size, target_floor: floorFor(memberYear),
    topic_id: topicId, event_family_id: eventId, source_ids: ['AKB15-S534'], claim_ids: [claimId],
    activity_evidence_source_ids: memberYear.interval_source_ids.filter((id) => ['AKB15-S524', 'AKB15-S535', 'AKB15-S551', 'AKB15-S1284'].includes(id)),
    counted_scope: 'One shared official Team A 3rd stage recording-member credit for the archive-listed stage period. The member-year topic is assigned to 2006 only because this canonical 2006 row independently carries date-specific 2006 activity evidence; no 2007 annual credit is inferred from the archive period.' });
}
need(ownerCandidates.length === 20 && new Set(ownerCandidates.map((row) => row.member_id)).size === 20,
  'The official 20-name recording roster did not join to 20 unique canonical member identities.');
for (const row of ownerCandidates) addTopic(row.member_id, row.year, row.topic_id);
const after = rollup();
const crossings = ownerCandidates.filter((row) => row.existing_topic_count < row.target_floor && row.existing_topic_count + 1 >= row.target_floor);
const underfloor = ownerCandidates.filter((row) => row.existing_topic_count < row.target_floor);
need(underfloor.length === 11 && crossings.length === 5 && after.rows_meeting_floor === 770 && after.rows_below_floor === 642 &&
  after.minimum_assignment_gap_slots === 1249 && after.preferred_assignment_gap_slots === 2610,
  'Unexpected H869 impact: ' + JSON.stringify({ after, crossings: crossings.map((r) => r.name_ja), underfloor: underfloor.map((r) => r.name_ja) }));

const refreshedSources = sources.map((row) => row.id === 'AKB15-S534' ? {
  ...row,
  claims: [...new Set([...(row.claims || []), claimId])],
  retrieved_at: '2026-11-30',
  last_retrieval_attempt_at: '2026-11-30',
  source_level: 'A_official_discography_page_directly_opened',
  current_retrieval_status: 'official_discography_detail_directly_opened_2026-11-30; stage_period_and_20_recording_members_visible',
  observed_via: (row.observed_via || '') + ' On 2026-11-30 the official discography detail URL was directly opened. Its rendered page states RELEASE 2013.01.01, stage period 2006-08-20 to 2007-01-25, and a 20-person 「収録メンバー」 list. The direct page fetch supersedes the earlier 2026-11-06 HTTP 404/index-only retrieval note for this URL. The roster is an official recording-member credit, not a nightly as-run cast, attendance record, recording-session date, or exact membership interval.',
  retrieval_status: 'direct_official_discography_page_reopened_2026-11-30; stage_period_and_20_recording_member_names_read_directly',
} : row);

const refreshedClaims = claims.map((row) => row.id === 'AKB15-C521' ? {
  ...row,
  claim: '同期新聞核Team A 3rd stage「誰かのために」於2006-08-20開幕；AKB48官方ディスコグラフィー頁於2026-11-30直讀，列公演期間2006-08-20至2007-01-25及20名收錄成員。收錄名單不是初日或逐場出演表。',
  verification_status: 'contemporary_news_confirms_opening; official_stage_period_and_recording_credits_directly_read_2026-11-30',
  scope: 'Use the 2006-08-20 date for the contemporary-reported opening and the official catalog dates for the stage period. The 20 names are recording-member credits, not a first-night or per-show roster. No exact recording date, attendance, or formal membership interval is inferred.',
} : row);
refreshedClaims.push({
  id: claimId,
  claim: 'AKB48官方ディスコグラフィー「AKB48 Team A 3rd stage『誰かのために』」頁列出商品發售日2013-01-01、公演期間2006-08-20至2007-01-25，以及20名「収録メンバー」：板野友美、浦野一美、大江朝美、大島麻衣、折井あゆみ、川崎希、小嶋陽菜、駒谷仁美、佐藤由加理、篠田麻里子、高橋みなみ、戸島花、中西里菜、成田梨紗、平嶋夏海、星野みちる、前田敦子、増山加弥乃、峯岸みなみ、渡邊志穂。',
  source_ids: ['AKB15-S534'],
  event_date: '2006-08-20/2007-01-25',
  known_since: '2013-01-01',
  valid_from: '2006-08-20',
  valid_to: '2007-01-25',
  date_precision: 'The official catalog gives the stage period and a 2013-01-01 product release date; individual recording dates and the catalog-page publication/update time are unknown.',
  verification_status: 'verified_official_discography_detail_direct_fetch_2026-11-30',
  scope: 'The listed names are official recording-member credits only. They do not establish the opening-night lineup, nightly appearances, attendance at every show, exact recording dates, or exact member join/leave intervals. The event period spans 2006 and 2007; this research batch assigns an owner-topic only to canonical 2006 member-year rows with separate date-specific 2006 activity evidence, and does not infer a 2007 owner credit.',
  content_sensitivity: 'public_group_recording_credit; no personal reaction or player attendance inferred',
});

const stageEvent = {
  id: eventId,
  generation: null,
  member_ids: ownerCandidates.map((row) => row.member_id),
  member_names_ja: roster,
  event_date: '2006-08-20/2007-01-25',
  known_since: '2013-01-01',
  kind: 'team_a_third_stage_official_recording_cast_archive',
  source_ids: ['AKB15-S534'],
  claim_ids: [claimId],
  verification_status: 'verified_official_discography_direct_fetch_2026-11-30; recording_member_credits_and_stage_period_listed',
  actual_attendance: 'The archive lists recording members for the stage. Opening-night and each-show lineups, audience attendance, and individual recording-session dates are unknown.',
  playability: 'research_only_not_runtime_verified',
  group_relation: 'official_stage_recording_credit',
  scope_note: 'Separate from the 2006-08-20 opening-night event and its reported crowd/queue/fan observations. The official 「収録メンバー」 list supports one shared recording-credit topic, not per-show performance, attendance, or membership intervals. A fictional player may discover the archive later, remember a song, compare the set list with their own life, defer, skip, or encounter it through another fan; no purchase, exposure, or emotional response is required. The 2006 owner-year links below have independent date-specific 2006 activity evidence; no 2007 annual member credit is inferred from the period ending in 2007.'
};

const existingTopicMembers = new Set(memberEvents.filter((row) => row.related_event_id === eventId).map((row) => row.member_name_ja));
need(existingTopicMembers.size === 0, 'Unexpected preexisting H869 member rows.');
const newMemberEvents = ownerCandidates.map((owner) => ({
  id: 'akb15-member-h869-a3-recording-' + owner.member_id.split(':').pop(),
  generation: owner.cohort_label === '1.5期' ? 1.5 : Number(owner.cohort_label.replace('期', '')),
  cohort: owner.cohort_label,
  member_id: owner.member_id,
  member_name_ja: owner.name_ja,
  event_date: '2006-08-20/2007-01-25',
  known_since: '2013-01-01',
  kind: 'official_stage_recording_member_credit',
  topic_group: topicId,
  related_event_id: eventId,
  related_event_ids: [eventId],
  source_ids: ['AKB15-S534'],
  claim_ids: [claimId],
  verification_status: 'official_discography_directly_names_member_as_recording_member_for_the_stage; no_nightly_cast_inferred',
  content_sensitivity: 'public_group_recording_credit; no attendance or personal response inferred',
  member_year_counted: true,
  research_target_tier: 'early_1_to_7_and_1_5',
  participation_role: '列入AKB48官方ディスコグラフィー此公演的20名「収録メンバー」之一；只記錄共同錄音credit，不代表每場出演。',
  date_precision: 'Official archive lists the stage period 2006-08-20 to 2007-01-25 and the 2013-01-01 product release; exact recording date is unknown.',
  playability: 'research_only; future route may let a player encounter the archive at a plausible later time, choose to read/listen/remember, save for another interest, defer, skip, or learn about it through another fan. No runtime trigger, purchase, attendance, access, or member response is implemented or inferred.',
  scope_note: 'This topic is linked to the canonical 2006 member-year only because that row independently carries date-specific 2006 activity evidence. The archive period continues into 2007, but this source does not identify which member recorded in which year; no 2007 annual owner credit or interval inference is made.'
}));

const matrixBaseline = { ...matrix.counts };
matrix.rows.push({
  id,
  subject: '2006年Team A 3rd stage「誰かのために」：官方錄音成員名單及一期／1.5期人年補聯',
  year_range: '2006-08-20/2007-01-25',
  source_ids: ['AKB15-S534'],
  claim_ids: [claimId],
  claim_source: 'AKB48官方ディスコグラフィー頁直接列出公演期間、2013-01-01商品發售日及20名「収録メンバー」。',
  research_status: 'Directly reopened official page. Add one shared recording-credit topic to twenty exact canonical 2006 member-year rows with separate date-specific 2006 activity evidence. Eleven were below their cohort floor; five cross it. The official recording list is not a nightly cast and the period also includes 2007, so no 2007 owner-year is inferred.',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Assert the official 20-name roster and source/claim; keep the existing opening event with member_ids empty. Link exactly 20 unique canonical 2006 1期／1.5期 member-year rows, each with date-specific 2006 evidence and no duplicate topic. Expected 11 initially under floor, 5 crossings; 765/1,412 to 770/1,412, minimum gap 1,260 to 1,249, preferred gap 2,621 to 2,610. No 2007 credit, new runtime route, player attendance, or nightly cast inference.',
  evidence: ['https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=2', chronology + '/member-year-coverage.json', milestones + '/sources.json', milestones + '/claims.json', milestones + '/events.json', milestones + '/member-events.json', chronology + '/member-year-owner-topic-crosswalk-h869.json', 'docs/research/akb-2006-team-a-a3-recording-cast-owner-crosswalk-h869.md', 'docs/qa/h869-team-a-a3-recording-cast-static-acceptance.md'],
  known_member_year_rows_reconciled: after.rows,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_names: 20,
  owner_assignments_added: ownerCandidates.length,
  minimum_deficit_slots_reduced: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
  preferred_deficit_slots_reduced: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
  full_2009_gap_ledger_rebuilt: false,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  validation_status: 'Static research reconciliation only; source directly names 20 recording credits, 20 canonical 2006 member-year rows join with date-specific activity evidence, 11 under-floor owners and five crossings. Runtime not modified or verified.',
  validation_diff: 'docs/qa/h869-team-a-a3-recording-cast-static-acceptance.md',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
matrix.date = '2026-11-30';
need(matrix.counts.rows === 649 && matrix.counts.checks === 647 && matrix.counts.reference_study_only === 36 &&
  matrix.counts.runtime_verified_contracts === 0 && matrix.counts.code_wired_unverified === 20,
  'H869 matrix count drift: ' + JSON.stringify(matrix.counts));

const crosswalk = {
  schema: 'akb-member-year-owner-topic-crosswalk-v1',
  id,
  created_at: '2026-11-30',
  status: 'official_direct_catalog_recording_roster_joined_to_20_canonical_2006_member_years_research_only',
  baseline: { artifact: 'H868 effective owner-topic union', ...before },
  event: { event_id: eventId, date: '2006-08-20/2007-01-25', known_since: '2013-01-01', topic_id: topicId,
    source_ids: ['AKB15-S534'], claim_ids: [claimId], interpretation: 'One shared official recording-member credit for the Team A 3rd stage archive, separate from the opening-night encounter.' },
  counts: { source_rows_added: 0, source_rows_refreshed: 1, claim_rows_added: 1, group_event_rows_added: 1,
    member_event_rows_added: newMemberEvents.length, member_year_rows_added: 0, unique_owner_topic_links_added: ownerCandidates.length,
    duplicate_links: 0, invalid_identity_or_year_joins: 0, underfloor_owner_rows: underfloor.length, floor_crossings: crossings.length,
    min_gap_slots_reduced: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
    preferred_gap_slots_reduced: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
    new_playable_events: 0, runtime_verified: false },
  official_roster_names_ja: roster,
  owner_credits: ownerCandidates,
  floor_crossings: crossings.map((row) => ({ member_id: row.member_id, member_year_id: row.member_year_id, name_ja: row.name_ja,
    cohort_label: row.cohort_label, before: row.existing_topic_count, floor: row.target_floor })),
  underfloor_owners: underfloor.map((row) => ({ name_ja: row.name_ja, cohort_label: row.cohort_label, before: row.existing_topic_count, floor: row.target_floor })),
  after,
  gap_reduction: { minimum: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
    preferred: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots },
  matrix_counts_before: matrixBaseline,
  matrix_counts_after: matrix.counts,
  source_boundary: 'The official discography detail page was directly opened 2026-11-30 and lists a 2013-01-01 release, stage period 2006-08-20 to 2007-01-25 and twenty recording members. This is not a per-night cast, attendance, exact recording date or individual annual roster.',
  owner_year_boundary: 'All twenty links are assigned to existing canonical 2006 member-year rows only because those rows have independent date-specific activity evidence. The stage archive spans 2007 but does not identify each member recording by year; no 2007 owner credit is inferred.',
  prewrite_manifests: ['output/h869/prewrite-2026-11-30/manifest.json', 'output/h869/prewrite-amendment-2026-11-30/manifest.json'],
  runtime_verified: false,
};

const refreshedEvents = [...events, stageEvent];
const refreshedMemberEvents = [...memberEvents, ...newMemberEvents];
write(milestones + '/sources.json', refreshedSources);
write(milestones + '/claims.json', refreshedClaims);
write(milestones + '/events.json', refreshedEvents);
write(milestones + '/member-events.json', refreshedMemberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
write(crosswalkFile, crosswalk);
console.log(JSON.stringify({ id, before, after, new_claims: 1, new_events: 1, new_member_event_rows: newMemberEvents.length,
  owner_topic_links: ownerCandidates.length, underfloor_owners: underfloor.map((row) => row.name_ja),
  floor_crossings: crossings.map((row) => row.name_ja), history_matrix: matrix.counts,
  minimum_gap_reduction: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
  preferred_gap_reduction: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
  runtime_playable_events_added: 0 }, null, 2));
