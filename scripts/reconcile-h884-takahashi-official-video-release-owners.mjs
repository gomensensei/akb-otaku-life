import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const write = process.argv.includes('--write');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const save = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const addOnce = (rows, value, label) => {
  const existing = rows.find((row) => row.id === value.id);
  if (existing && JSON.stringify(existing) !== JSON.stringify(value)) throw new Error(`${label} ID collision: ${value.id}`);
  if (!existing) rows.push(value);
};

const sourcesPath = `${milestones}/sources.json`;
const claimsPath = `${milestones}/claims.json`;
const eventsPath = `${milestones}/events.json`;
const memberEventsPath = `${milestones}/member-events.json`;
const crosswalkPath = `${chronology}/member-year-owner-topic-crosswalk-h884.json`;
const sources = read(sourcesPath);
const claims = read(claimsPath);
const events = read(eventsPath);
const memberEvents = read(memberEventsPath);
const coverage = read(`${chronology}/member-year-coverage.json`);
const tiers = read(`${milestones}/member-priority-tiers.json`);
const oldScan = read('output/h883/h865-opportunity-scan.json');
const sourceId = 'AKB15-S91';
const claimId = 'AKB15-C2399';
const eventId = 'akb-2016-takahashi-graduation-video-release-retrospective-2016-07-20';
const topicId = 'takahashi_2016_official_graduation_video_release';
const familyId = 'takahashi_2016_official_graduation_video_release';
const owners = [
  { member_id: 'akb-person:b74d55ad9b06', name_ja: '高橋みなみ', generation: 1, cohort: '1期', before: 4, floor: 8, role: 'The official release catalogue names her as the subject and records 31 songs performed as center in the Yokohama concert.' },
  { member_id: 'akb-person:6df6b6046973', name_ja: '前田敦子', generation: 1, cohort: '1期', before: 2, floor: 8, role: 'The official product description says she appeared from the first song in the recorded Yokohama concert.' },
  { member_id: 'akb-person:1cf17106cc30', name_ja: '大島優子', generation: 2, cohort: '2期', before: 3, floor: 8, role: 'The official product description names her among the alumni who appeared in the recorded Yokohama concert.' },
  { member_id: 'akb-person:58aae5951bd8', name_ja: '板野友美', generation: 1, cohort: '1期', before: 2, floor: 8, role: 'The official product description names her among the alumni who appeared in the recorded Yokohama concert.' },
  { member_id: 'akb-person:fa184c895afe', name_ja: '篠田麻里子', generation: 1, cohort: '1.5期', before: 2, floor: 8, role: 'The official product description names her among the alumni who appeared in the recorded Yokohama concert.' },
];

if (oldScan.baseline.rows !== 1413 || oldScan.baseline.rows_meeting_floor !== 777 || oldScan.baseline.minimum_assignment_gap_slots !== 1217 || oldScan.baseline.preferred_assignment_gap_slots !== 2578 || oldScan.priority_deficits_by_year['2016']?.gap_slots !== 39) {
  throw new Error('H884 H865 baseline drift; inspect current effective owner union.');
}
const deficitNames = oldScan.priority_deficits_by_year['2016']?.names || [];
for (const owner of owners) {
  const row = coverage.member_years.find((item) => item.member_id === owner.member_id && item.year === 2016);
  if (!row || row.name_ja !== owner.name_ja || row.cohort_label !== owner.cohort) throw new Error(`Missing canonical 2016 member-year: ${owner.name_ja}.`);
  if (!tiers.historical_kami8.member_names_ja.includes(owner.name_ja)) throw new Error(`${owner.name_ja} is not in the project-defined historical-kami8 tier.`);
  if (!deficitNames.includes(`${owner.name_ja}:${owner.before}/${owner.floor}`)) throw new Error(`H865 does not show expected underfloor baseline for ${owner.name_ja}.`);
  if (row.counted_topic_ids.includes(topicId)) throw new Error(`${owner.name_ja} already has the media-release topic in the base row.`);
  if (memberEvents.some((item) => item.member_id === owner.member_id && item.member_year_counted && Number(item.member_year || item.event_date?.slice(0, 4)) === 2016 && item.topic_group === topicId && item.id !== `akb15-member-h884-takahashi-video-${owner.member_id.slice(-12)}`)) {
    throw new Error(`${owner.name_ja} has a conflicting media-release owner row.`);
  }
}
const source = sources.find((item) => item.id === sourceId);
if (!source || source.url !== 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=310') throw new Error('Expected official 2016 DVD/Blu-ray catalogue is missing.');
const event = events.find((item) => item.id === eventId);
if (!event || event.event_date !== '2016-07-20' || !event.member_ids.includes(owners[0].member_id)) throw new Error('Expected Takahashi official graduation video-release event is missing.');

const claim = {
  id: claimId,
  claim: 'AKB48官方目錄標示高橋みなみ畢業演唱會DVD／Blu-ray於2016-07-20發售，Disc 1收錄3月27日横浜スタジアム畢業演唱會，Disc 2收錄4月8日劇場特別畢業公演。產品說明具名記錄高橋みなみ以Center演唱31曲、前田敦子由首曲登場合唱，以及大島優子、板野友美、篠田麻里子等畢業生在演唱會出場。H884只把一項官方影像商品公開topic連到五位具名成員；不拆曲目、碟片或成員亮相數，也不推玩家購買、觀看或出席。',
  source_ids: [sourceId],
  event_date: '2016-07-20',
  known_since: '2016-07-20',
  valid_from: '2016-07-20',
  valid_to: '2016-07-20',
  date_precision: 'Official product catalogue lists the DVD/Blu-ray release date as 2016-07-20.',
  verification_status: 'verified_directly_opened_official_discography_media_release_and_named_performance_metadata',
  claim_type: 'OFFICIAL_GRADUATION_CONCERT_VIDEO_RELEASE_WITH_NAMED_FEATURED_PERFORMERS',
  module: 'GROUP_MEDIA_RELEASE_HISTORY',
  sensitivity: 'normal',
  content_sensitivity: 'official public media product and named group-performance metadata',
  rights_status: 'Factual metadata and concise paraphrase only; no video, images, audio, lyrics or complete product copy mirrored.',
  scope: 'One official DVD/Blu-ray product release on 2016-07-20. It contains two different graduation performances; this owner batch counts the product release as one media-publication topic, not a second live-concert attendance event. Named alumni participation is limited to the official catalogue description. No purchase, viewing, player location, complete footage-access status or private interaction is inferred.',
};
if (claims.some((item) => item.id === claimId && JSON.stringify(item) !== JSON.stringify(claim))) throw new Error('H884 claim ID collision; existing claim differs.');

const updatedSource = structuredClone(source);
updatedSource.retrieved_at = '2026-11-30';
updatedSource.retrieval_status = 'directly_opened_official_discography_catalogue';
updatedSource.observed_via = 'Directly reopened the official catalogue. It lists release 2016-07-20; Disc 1 is the 2016-03-27 Yokohama graduation concert and Disc 2 the 2016-04-08 theater farewell. The description names 前田敦子 in the opening, 大島優子、板野友美、篠田麻里子 as appearing alumni, and 高橋みなみ as center for 31 songs. The page is product metadata, not evidence of any player purchase or viewing.';
updatedSource.claim_ids = [...new Set([...(updatedSource.claim_ids || []), 'AKB15-C101', claimId])];
const updatedEvent = structuredClone(event);
updatedEvent.claim_ids = [...new Set([...(updatedEvent.claim_ids || []), claimId])];
updatedEvent.supplemental_participant_evidence = [
  ...(updatedEvent.supplemental_participant_evidence || []).filter((item) => item.claim_id !== claimId),
  {
    source_id: sourceId,
    claim_id: claimId,
    performance_date: '2016-03-27',
    publication_date: '2016-07-20',
    performance_slot: 'Disc 1 of the official DVD/Blu-ray; the product also includes the April 8 theater performance on Disc 2',
    participants: owners.slice(1).map((owner) => ({ member_id: owner.member_id, name_ja: owner.name_ja, reported_parts: owner.role })),
    complete_official_cast_confirmed: false,
    source_boundary: 'Official catalogue names selected alumni and the product contents. Supplemental names refer to the publicly released recording, not a new live appearance or complete as-run roster.',
  },
];
const scopeAddition = ' H884 counts the dated official DVD/Blu-ray publication as one separate media-release topic; named alumni are linked to the released concert recording, not treated as appearing again on the July release date.';
if (!updatedEvent.scope_note.includes('H884 counts')) updatedEvent.scope_note += scopeAddition;

const newMemberEvents = owners.map((owner) => ({
  id: `akb15-member-h884-takahashi-video-${owner.member_id.slice(-12)}`,
  generation: owner.generation,
  cohort: owner.cohort,
  member_id: owner.member_id,
  member_name_ja: owner.name_ja,
  member_year: 2016,
  event_date: '2016-07-20',
  known_since: '2016-07-20',
  kind: 'officially_released_graduation_concert_and_theater_video_product_named_group_work',
  topic_group: topicId,
  related_event_id: eventId,
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: `The directly opened official product catalogue confirms the media-release date and names ${owner.name_ja}'s public performance role or featured concert appearance.`,
  content_sensitivity: 'official_public_media_product_and_named_performance_metadata',
  member_year_counted: true,
  member_year_count_reason: 'One public media-product release topic on an existing 2016 activity-year row; the released recording makes a prior group performance available as a dated public product. It does not imply purchase, viewing, player access, or a second live appearance.',
  participation_role: owner.role,
  research_target_tier: 'historical_kami8',
  playability: 'research_only; product awareness or later viewing may vary; no purchase, subscription, player access, or attendance inferred',
  date_precision: 'Official product page lists release date 2016-07-20; recorded performances occurred on March 27 and April 8.',
  scope_note: 'One official video-product release family shared by five named performers; do not count two discs, song credits, repeated appearances, or the prior live concert as extra release topics.',
  identity_resolution_status: `Exact canonical identity and existing 2016 activity-year row confirmed for ${owner.name_ja} (${owner.cohort}).`,
}));
for (const row of newMemberEvents) {
  const existing = memberEvents.find((item) => item.id === row.id);
  if (existing && JSON.stringify(existing) !== JSON.stringify(row)) throw new Error(`H884 member-event ID collision: ${row.id}`);
  if (memberEvents.some((item) => item.member_id === row.member_id && item.member_year_counted && Number(item.member_year || item.event_date?.slice(0, 4)) === 2016 && item.topic_group === topicId && item.id !== row.id)) {
    throw new Error(`${row.member_name_ja} already has the H884 topic under another member-event ID.`);
  }
}

const ownerCredits = owners.map((owner) => ({
  member_id: owner.member_id,
  member_name_ja: owner.name_ja,
  year: 2016,
  member_year_id: `${owner.member_id}@2016`,
  cohort_label: owner.cohort,
  target_tier: 'historical_kami8',
  event_id: eventId,
  event_family_id: familyId,
  topic_id: topicId,
  source_ids: [sourceId],
  claim_ids: [claimId],
  basis: `The official 2016-07-20 product catalogue documents the released graduation performance recording and explicitly identifies ${owner.name_ja}'s work in its content description. Count one shared media-release topic, not another live appearance or per-song credit.`,
  before_topic_count: owner.before,
  after_topic_count: owner.before + 1,
  target_floor: owner.floor,
  member_event_id: `akb15-member-h884-takahashi-video-${owner.member_id.slice(-12)}`,
  membership_boundary: 'The record concerns a named performance in an official product released during 2016; it does not infer an active AKB48 membership interval for former members.',
}));

const baseline = oldScan.baseline;
const crosswalk = {
  schema: 'member-year-owner-topic-crosswalk-1',
  id: 'H884',
  created_at: '2026-11-30',
  status: 'source_checked_static_reconciliation',
  baseline: {
    artifact: 'H883 effective owner-topic union before H884',
    rows: baseline.rows,
    rows_meeting_floor: baseline.rows_meeting_floor,
    rows_below_floor: baseline.rows_below_floor,
    minimum_assignment_gap_slots: baseline.minimum_assignment_gap_slots,
    preferred_assignment_gap_slots: baseline.preferred_assignment_gap_slots,
    known_row_meeting_rate_percent: baseline.known_row_meeting_rate_percent,
    priority_2016_rows_below_floor: oldScan.priority_deficits_by_year['2016'].rows,
    priority_2016_gap_slots: oldScan.priority_deficits_by_year['2016'].gap_slots,
  },
  batch_rule: 'Count one official DVD/Blu-ray release topic dated 2016-07-20, shared only by the five historical-kami8 members named in the official catalogue description. This is a distinct public media-release date and availability event, not an additional concert attendance or appearance; do not split discs, songs, edits or repeated featured mentions. No purchase/viewing is inferred.',
  event: {
    id: eventId,
    date: '2016-07-20',
    family_id: familyId,
    source_roster_names: owners.length,
    credited_owner_count: owners.length,
    source_list_scope: 'Official discography page directly opened. The product includes the March 27 concert and April 8 theater performance; it explicitly names 高橋みなみ, 前田敦子, 大島優子, 板野友美 and 篠田麻里子 in its concert description. The page does not establish player purchase/viewing or a complete song-by-song cast.',
    source_ids: [sourceId],
    claim_ids: ['AKB15-C101', claimId],
    new_central_events: 0,
  },
  owner_credits: ownerCredits,
  member_year_rows_added: [],
  after: {
    rows: baseline.rows,
    rows_meeting_floor: baseline.rows_meeting_floor,
    rows_below_floor: baseline.rows_below_floor,
    minimum_assignment_gap_slots: baseline.minimum_assignment_gap_slots - owners.length,
    preferred_assignment_gap_slots: baseline.preferred_assignment_gap_slots - owners.length,
    known_row_meeting_rate_percent: baseline.known_row_meeting_rate_percent,
    priority_rows_below_floor: baseline.priority_rows_below_floor,
    priority_2016_rows_below_floor: oldScan.priority_deficits_by_year['2016'].rows,
    priority_2016_gap_slots: oldScan.priority_deficits_by_year['2016'].gap_slots - owners.length,
  },
  counts: {
    candidate_families_reviewed: 1,
    source_roster_name_placements: owners.length,
    canonical_identity_matches: owners.length,
    known_member_year_rows_reconciled: owners.length,
    shared_event_families: 1,
    owner_assignments_added: owners.length,
    same_family_duplicates_prevented: 0,
    member_year_rows_added: 0,
    minimum_deficit_slots_reduced: owners.length,
    preferred_deficit_slots_reduced: owners.length,
    floors_crossed: [],
    runtime_moments_added: 0,
    new_playable_events: 0,
    runtime_verified_contracts: 0,
  },
  source_boundary: 'The source is AKB48’s official 2016-07-20 DVD/Blu-ray catalogue. It supports product release, the two recorded performance dates, Takahashi’s 31-song center credit, Maeda’s opening appearance and the named alumni appearances. This is one later media-publication topic; it does not prove anyone purchased or watched it, or that the player could access it in every region. No complete official as-run lineup is inferred.',
  runtime_verified: false,
  full_member_year_denominator: null,
  overall_completion_percent: null,
};

const priorCrosswalk = fs.existsSync(path.join(root, crosswalkPath)) ? read(crosswalkPath) : null;
if (priorCrosswalk && JSON.stringify(priorCrosswalk) !== JSON.stringify(crosswalk)) throw new Error('H884 crosswalk ID collision; inspect before changing it.');

if (write) {
  const sourceIndex = sources.findIndex((item) => item.id === sourceId);
  sources[sourceIndex] = updatedSource;
  addOnce(claims, claim, 'claim');
  events[events.findIndex((item) => item.id === eventId)] = updatedEvent;
  for (const row of newMemberEvents) addOnce(memberEvents, row, 'member-event');
  save(sourcesPath, sources);
  save(claimsPath, claims);
  save(eventsPath, events);
  save(memberEventsPath, memberEvents);
  save(crosswalkPath, crosswalk);
}

console.log(JSON.stringify({
  batch: 'H884', mode: write ? 'write' : 'read_only', source_id: sourceId, claim_id: claimId, event_id: eventId,
  baseline_2016_gap_slots: oldScan.priority_deficits_by_year['2016'].gap_slots,
  owner_credits: owners.map((owner) => `${owner.name_ja} ${owner.before}/${owner.floor} -> ${owner.before + 1}/${owner.floor}`),
  floor_crossings: [], new_central_events: 0, new_member_year_rows: 0, new_runtime_content: 0,
  one_media_release_topic: topicId, duplicate_song_disc_live_event_credits: 0, data_write_performed: write,
}, null, 2));
