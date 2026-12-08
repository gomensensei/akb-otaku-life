import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const root = process.cwd();
const write = process.argv.includes('--write');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const save = (file, value) => fs.writeFileSync(path.join(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const base = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const sourcePath = `${base}/sources.json`;
const claimPath = `${base}/claims.json`;
const eventPath = `${base}/events.json`;
const memberEventPath = `${base}/member-events.json`;
const sourceRows = read(sourcePath);
const claims = read(claimPath);
const events = read(eventPath);
const memberEvents = read(memberEventPath);
const coverage = read(`${chronology}/member-year-coverage.json`);
const baseline = read('output/h886/h865-opportunity-scan.json');

const sourceId = 'AKB15-S2402';
const fanSourceId = 'AKB15-S2403';
const claimId = 'AKB15-C2400';
const fanClaimId = 'AKB15-C2401';
const eventId = 'akb-2013-so-long-first-televised-performance';
const ownerId = 'akb-person:fa184c895afe';
const ownerName = '篠田麻里子';
const topicId = 'akb_2013_so_long_first_televised_performance_2013_01_22';
const memberEventId = 'akb15-member-h887-so-long-tv-shinoda-fa184c895afe';
const crosswalkPath = `${chronology}/member-year-owner-topic-crosswalk-h887.json`;
const baseline2013 = baseline.priority_deficits_by_year['2013'];
const ownerYear = coverage.member_years.find((row) => row.member_id === ownerId && row.year === 2013);
const rosterNames = ['大島優子','渡辺麻友','柏木由紀','指原莉乃','篠田麻里子','高橋みなみ','小嶋陽菜','板野友美','松井珠理奈','松井玲奈','北原里英','峯岸みなみ','横山由依','山本彩','渡辺美優紀','島崎遥香'];
const identities = rosterNames.map((name) => {
  const member = coverage.members.find((row) => row.name_ja === name);
  if (!member) return { name_ja: name, member_id: null, identity_status: 'name_only_no_exact_canonical_roster_record' };
  if (member.id.startsWith('akb-candidate:')) return { name_ja: name, member_id: member.id, identity_status: 'candidate_record_present_owner_credit_withheld_by_existing_identity_policy' };
  return { name_ja: name, member_id: member.id, identity_status: 'canonical_person_record' };
});
const personCount = identities.filter((row) => row.identity_status === 'canonical_person_record').length;
const candidateCount = identities.filter((row) => row.identity_status.startsWith('candidate_record')).length;
const nameOnlyCount = identities.filter((row) => row.identity_status.startsWith('name_only')).length;

if (baseline.baseline.rows !== 1413 || baseline.baseline.rows_meeting_floor !== 777 || baseline.baseline.minimum_assignment_gap_slots !== 1211 || baseline.baseline.preferred_assignment_gap_slots !== 2572 || baseline2013?.rows !== 23 || baseline2013.gap_slots !== 69 || !baseline2013.names.includes(`${ownerName}:7/8`)) {
  throw new Error('H887 H865 baseline drift; refresh the effective owner union before proceeding.');
}
if (!ownerYear || ownerYear.cohort_label !== '1.5期' || !ownerYear.assigned_priority_groups.includes('historical_kami8')) throw new Error('篠田麻里子 2013 source-linked year row or priority label is missing.');
if (identities.length !== 16 || personCount !== 14 || candidateCount !== 1 || nameOnlyCount !== 1) throw new Error(`Unexpected 16-name identity crosswalk: ${personCount} person, ${candidateCount} candidate, ${nameOnlyCount} name-only.`);
const existingRows = {
  sources: [sourceRows.find((row) => row.id === sourceId), sourceRows.find((row) => row.id === fanSourceId)],
  claims: [claims.find((row) => row.id === claimId), claims.find((row) => row.id === fanClaimId)],
  event: events.find((row) => row.id === eventId),
  memberEvent: memberEvents.find((row) => row.id === memberEventId),
};
const h887AlreadyPresent = Object.values(existingRows).some((value) => Array.isArray(value) ? value.some(Boolean) : Boolean(value));
if (write && h887AlreadyPresent) throw new Error('H887 source/event/member-event IDs already exist; inspect instead of writing twice.');

const sourcesToAdd = [
  {
    id: sourceId,
    title: '日刊スポーツ：まゆゆ新曲「So long！」センター',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20130123-1075357.html',
    published_at: '2013-01-23T06:17:00+09:00',
    publication_date_status: 'The directly opened contemporaneous page displays 2013-01-23 06:17 JST.',
    retrieved_at: '2026-11-30',
    source_level: 'B_contemporaneous_news_report_directly_opened',
    retrieval_status: 'directly_opened_full_contemporaneous_report_2026-11-30',
    observed_via: 'Directly opened the complete report. It states the 2013-01-22 TBS 「火曜曲！」 broadcast was the first performance of 30th single 「So long！」, and that 渡辺麻友 first centered an AKB48 title track; it names 島崎遥香 and 松井珠理奈 as the other two front positions. It does not name the full 16-person as-run roster.',
    content_sensitivity: 'public television performance and center metadata; no private response inferred',
    rights_status: 'Factual metadata and concise paraphrase only; no photographs, full article, lyrics, footage, or transcript copied.',
    claims: [claimId],
  },
  {
    id: fanSourceId,
    title: 'AKB48 チームBのファンより：渡辺麻友「So long！」センターで歌う（総選挙分析ライター）',
    url: 'https://tedpapa.hatenablog.com/entry/2013/01/23/000000',
    published_at: '2013-01-23',
    publication_date_status: 'The blog entry is dated 2013-01-23 and describes the previous day’s broadcast.',
    retrieved_at: '2026-11-30',
    source_level: 'C_contemporaneous_first_person_fan_observation',
    retrieval_status: 'directly_opened_contemporaneous_blog_entry_2026-11-30',
    observed_via: 'Directly opened the entry. The writer describes watching the 2013-01-22 live TBS program and lists sixteen members said to have performed 「So long！」. This is one contemporary viewer’s roster account, not an official full as-run cast or fan consensus.',
    content_sensitivity: 'public fan commentary and one viewer’s reported broadcast roster',
    rights_status: 'Source metadata and concise paraphrase only; no blog text or embedded footage copied.',
    claims: [fanClaimId],
  },
];

const claimsToAdd = [
  {
    id: claimId,
    claim: '日刊スポーツ於2013年1月23日報道：AKB48在1月22日TBS系「火曜曲！」首次電視演出第30張單曲「So long！」；渡辺麻友首次擔任AKB48單曲表題曲Center，前列另外兩人為島崎遥香及松井珠理奈。此claim限於同期報道所列事實，不含完整16人名單或玩家收看情況。',
    source_ids: [sourceId],
    event_date: '2013-01-22',
    known_since: '2013-01-23',
    valid_from: '2013-01-22',
    valid_to: '2013-01-22',
    date_precision: 'Nikkansports report published 2013-01-23 at 06:17 JST states the performance took place on the previous day.',
    verification_status: 'verified_contemporaneous_report_directly_opened',
    claim_type: 'GROUP_TELEVISION_FIRST_PERFORMANCE_AND_FIRST_TITLE_TRACK_CENTER',
    module: 'AKB48_GROUP_MEDIA_AND_SONG_HISTORY',
    sensitivity: 'normal',
    content_sensitivity: 'Public broadcast/performance metadata.',
    rights_status: 'Factual metadata and concise paraphrase only; no lyrics, photographs, video, audio or transcript copied.',
    scope: 'One dated TV performance and one contemporaneous center report. Does not establish individual viewing, audience reach, regional carriage, player discovery or the full cast.',
  },
  {
    id: fanClaimId,
    claim: '一位2013年1月23日的同期AKB粉絲網誌作者記錄自己觀看前一晚TBS「火曜曲！」兩小時直播，並列出其所述的16名「So long！」演出成員，其中包括篠田麻里子。這只代表一位觀眾的as-run名單記錄；不是官方完整演出名單、普遍粉絲記憶或玩家接觸證據。',
    source_ids: [fanSourceId],
    event_date: '2013-01-22',
    known_since: '2013-01-23',
    valid_from: '2013-01-22',
    valid_to: '2013-01-22',
    date_precision: 'The blog post date is 2013-01-23; it explicitly discusses the 2013-01-22 program.',
    verification_status: 'attributed_contemporaneous_fan_testimony_directly_opened',
    claim_type: 'FAN_TESTIMONY_ABOUT_ONE_BROADCAST_AND_REPORTED_PERFORMER_LIST',
    module: 'AKB48_CONTEMPORARY_VIEWER_AND_GROUP_PERFORMANCE_MEMORY',
    sensitivity: 'normal',
    content_sensitivity: 'One public fan’s contemporaneous viewing account; no private personal details included.',
    rights_status: 'Paraphrase and source metadata only; no full post or embedded video copied.',
    scope: 'The reported list has sixteen entries. Fifteen names have a current roster/candidate record, fourteen resolve to person IDs; 渡辺麻友 remains a candidate identity withheld from owner linkage and 松井玲奈 remains name-only in this roster snapshot. This claim does not establish an official complete cast.',
  },
];

const eventToAdd = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: ['AKB48'],
  event_date: '2013-01-22',
  known_since: '2013-01-23',
  date_precision: 'Nikkansports reports the broadcast occurred on 2013-01-22; the contemporaneous viewer post appeared on 2013-01-23.',
  kind: 'first_televised_performance_of_numbered_single',
  title: '第30張單曲「So long！」首次電視演出（TBS「火曜曲！」）',
  source_ids: [sourceId, fanSourceId],
  claim_ids: [claimId, fanClaimId],
  verification_status: 'The date, programme, first performance and first title-track center are supported by same-day news; the sixteen-name roster is attributed to one contemporary viewer.',
  actual_attendance: 'not_applicable_to_player; no player location or viewing is inferred',
  playability: 'research_only; no new runtime moment in H887',
  scope_note: 'This is the 2013-01-22 televised first performance, distinct from the 2013-02-20 single release and the 2013-01-24 Request Hour MV preview. Nikkansports names the front three only. A contemporary viewer lists sixteen performers; that report is not an official complete as-run roster. No television availability by player region, personal viewing, discovery, purchase or prior fandom is inferred.',
  supplemental_participant_evidence: [{
    source_id: fanSourceId,
    claim_id: fanClaimId,
    performance_date: '2013-01-22',
    reported_performer_count: 16,
    reported_names_ja: rosterNames,
    identity_crosswalk: identities,
    complete_official_cast_confirmed: false,
    individual_owner_credit_added: 1,
    source_boundary: 'One contemporary viewer’s reported television roster. Only the source-named, canonical 2013 member-year currently below its assigned priority floor is linked in H887; this is not a full official cast assertion.',
  }],
};

const memberEventToAdd = {
  id: memberEventId,
  generation: 1.5,
  cohort: '1.5期',
  member_id: ownerId,
  member_name_ja: ownerName,
  member_year: 2013,
  event_date: '2013-01-22',
  known_since: '2013-01-23',
  kind: 'contemporary_viewer_reported_named_performer_in_first_televised_performance',
  topic_group: topicId,
  related_event_id: eventId,
  source_ids: [sourceId, fanSourceId],
  claim_ids: [claimId, fanClaimId],
  verification_status: 'Nikkansports directly confirms the first television performance date; a contemporary 2013-01-23 viewer account names 篠田麻里子 among sixteen performers. The full roster is viewer-reported, not official.',
  content_sensitivity: 'public_group_broadcast_metadata; one attributed contemporary fan viewing account',
  member_year_counted: true,
  member_year_count_reason: 'One named public group-performance topic within the existing 2013 activity-year row. The linked account is contemporary viewer testimony; it is not a continuous membership-date claim or proof of the player’s viewing.',
  participation_role: 'Named among sixteen performers in one contemporary viewer’s account of the first televised So long! performance.',
  research_target_tier: 'historical_kami8',
  playability: 'research_only; no player access, viewing, purchase, location, work leave or private interaction is inferred',
  date_precision: 'Performance 2013-01-22 per same-day news; viewer account published 2013-01-23.',
  scope_note: 'Count one broadcast topic only. Keep it separate from the So long! release, MV preview and other later performances. The roster attribution is one viewer’s record, not a complete official cast.',
  identity_resolution_status: 'Exact canonical identity 篠田麻里子 (1.5期) and existing 2013 activity-year row confirmed; no continuous interval is added.',
};

const crosswalk = {
  schema: 'member-year-owner-topic-crosswalk-1',
  id: 'H887',
  created_at: '2026-11-30',
  status: 'source_checked_static_reconciliation',
  baseline: {
    artifact: 'H886 H865 effective owner-topic union before H887',
    rows: 1413,
    rows_meeting_floor: 777,
    minimum_assignment_gap_slots: 1211,
    preferred_assignment_gap_slots: 2572,
    known_row_meeting_rate_percent: 55,
    priority_2013_rows_below_floor: 23,
    priority_2013_gap_slots: 69,
    shinoda_2013_effective_topics: 7,
  },
  batch_rule: 'Treat the 2013-01-22 first televised performance as one dated group topic distinct from the single release and MV preview. Use Nikkansports for the date/program/first-center fact and an attributed contemporary viewer report for the sixteen-name list. Add only 篠田麻里子 because she has an exact canonical 2013 member-year row and is currently at 7/8; do not credit 渡辺麻友 because owner identity is withheld, do not create a 松井玲奈 identity, and do not add already-at-floor names.',
  event: {
    id: eventId,
    date: '2013-01-22',
    known_since: '2013-01-23',
    family_id: topicId,
    source_name_placements: 16,
    canonical_person_identity_matches: personCount,
    candidate_identity_records: candidateCount,
    name_only_placements: nameOnlyCount,
    owner_credits_added: 1,
    owner_credit_scope: 'One shared broadcast topic for the single underfloor historical-kami8 member-year 篠田麻里子. The remaining reported names are preserved in the attributed roster crosswalk without new owner links.',
    source_ids: [sourceId, fanSourceId],
    claim_ids: [claimId, fanClaimId],
    new_source_count: 2,
    new_claim_count: 2,
    new_central_event_count: 1,
  },
  reported_roster_identity_crosswalk: identities,
  owner_credits: [{
    member_id: ownerId,
    member_name_ja: ownerName,
    year: 2013,
    member_year_id: `${ownerId}@2013`,
    cohort_label: '1.5期',
    target_tiers: ['historical_kami8'],
    event_id: eventId,
    event_family_id: topicId,
    topic_id: topicId,
    source_ids: [sourceId, fanSourceId],
    claim_ids: [claimId, fanClaimId],
    before_effective_topic_count: 7,
    after_effective_topic_count: 8,
    target_floor: 8,
    member_event_id: memberEventId,
    reason: 'A contemporary viewer’s roster explicitly names 篠田麻里子 in the first televised performance. H865 shows her exact 2013 person-year at 7/8; the owner topic is not in the existing effective union.',
    distinct_from: ['akb-2013-30th-single-release-catalogue', 'akb-2013-so-long-mv-preview-at-request-hour'],
    membership_boundary: 'A dated public performance point only; it does not establish an accession, departure, continuous interval, or the viewer’s knowledge among other fans.',
  }],
  other_roster_names_not_owner_credited: identities.filter((row) => row.name_ja !== ownerName).map((row) => ({
    ...row,
    reason: row.identity_status.startsWith('candidate_record')
      ? 'Existing identity policy withholds owner linkage for this candidate record.'
      : row.identity_status.startsWith('name_only')
        ? 'No exact canonical person identity exists in this roster snapshot; preserve name-only placement.'
        : 'No underfloor owner need for this member-year in the current priority batch; do not add a duplicate topic solely because the person appears in the shared source roster.',
  })),
  after_projection: {
    rows: 1413,
    rows_meeting_floor: 778,
    minimum_assignment_gap_slots: 1210,
    preferred_assignment_gap_slots: 2571,
    known_row_meeting_rate_percent: 55.1,
    priority_rows_below_floor: 212,
    priority_2013_rows_below_floor: 22,
    priority_2013_gap_slots: 68,
    floor_crossings: [`${ownerId}@2013`],
    full_member_year_denominator: null,
    overall_completion_percent: null,
  },
  counts: {
    candidate_families_reviewed: 1,
    source_name_placements: 16,
    canonical_person_identity_matches: personCount,
    candidate_identity_records: candidateCount,
    name_only_placements: nameOnlyCount,
    owner_assignments_added: 1,
    distinct_group_event_families: 1,
    member_year_rows_added: 0,
    same_family_duplicates_prevented: 0,
    minimum_deficit_slots_reduced: 1,
    preferred_deficit_slots_reduced: 1,
    floors_crossed: [`${ownerId}@2013`],
    runtime_events_added: 0,
    runtime_verified: false,
  },
  source_boundary: 'Nikkansports directly confirms the date, TBS program, first performance and first title-track center, naming the front three. A separate contemporaneous viewer blog names sixteen performers, including 篠田麻里子; this is one viewer’s as-run account, not an official complete roster or evidence of local access or an individual player viewing.',
  runtime_verified: false,
};

const currentCrosswalk = fs.existsSync(path.join(root, crosswalkPath)) ? read(crosswalkPath) : null;
if (currentCrosswalk && JSON.stringify(currentCrosswalk) !== JSON.stringify(crosswalk)) throw new Error('H887 crosswalk ID collision; inspect before updating.');
if (!write && !currentCrosswalk) throw new Error('H887 crosswalk is not written yet; run once with --write.');

if (!write) {
  const expected = {
    sources: sourcesToAdd,
    claims: claimsToAdd,
    event: eventToAdd,
    memberEvent: memberEventToAdd,
    crosswalk,
  };
  const actual = {
    sources: existingRows.sources,
    claims: existingRows.claims,
    event: existingRows.event,
    memberEvent: existingRows.memberEvent,
    crosswalk: currentCrosswalk,
  };
  if (Object.keys(expected).some((key) => !isDeepStrictEqual(actual[key], expected[key]))) {
    throw new Error('H887 existing data does not match the expected source-bounded reconciliation; inspect changed records.');
  }
}

if (write) {
  sourceRows.push(...sourcesToAdd);
  claims.push(...claimsToAdd);
  events.push(eventToAdd);
  memberEvents.push(memberEventToAdd);
  save(sourcePath, sourceRows);
  save(claimPath, claims);
  save(eventPath, events);
  save(memberEventPath, memberEvents);
  save(crosswalkPath, crosswalk);
}

console.log(JSON.stringify({
  batch: 'H887',
  mode: write ? 'write' : 'read_only',
  reported_names: rosterNames.length,
  canonical_people: personCount,
  candidate_records: candidateCount,
  name_only: nameOnlyCount,
  owner_links: 1,
  floor_crossings: crosswalk.counts.floors_crossed,
  expected_known_rows_meeting_floor: crosswalk.after_projection.rows_meeting_floor,
  expected_minimum_gap: crosswalk.after_projection.minimum_assignment_gap_slots,
  runtime_verified: false,
}, null, 2));
