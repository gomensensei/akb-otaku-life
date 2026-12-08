import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const addExact = (rows, row, label) => {
  const old = rows.find((entry) => entry.id === row.id);
  if (old && JSON.stringify(old) !== JSON.stringify(row)) throw new Error(`${label} ${row.id} exists with different contents`);
  if (!old) rows.push(row);
};

const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const members = [
  { id: 'akb-person:15dcea7b238f', name: '谷川聖' },
  { id: 'akb-person:bc2f7bc85cf2', name: '佐藤七海' },
  { id: 'akb-person:c1192cbf226a', name: '舞木香純' },
];
const memberEventIds = members.map(({ id }) => 'akb15-member-h161-fukushima-kids-festa-' + id.replace(/[^A-Za-z0-9-]/g, '-'));
if (!members.every((member) => stagedMembers.some((row) => row.id === member.id && row.name_ja === member.name))) {
  throw new Error('H161 canonical member identities must resolve to the shared staged-members table');
}

const sourceIds = ['AKB15-S886', 'AKB15-S887'];
const claimIds = ['AKB15-C885', 'AKB15-C886'];
const officialEventId = 'akb-2017-fukushima-kids-festa-official-retrospective';
const witnessEventId = 'akb-2017-fukushima-kids-festa-team8-single-attendee-report';
const topicGroup = 'akb_2017_fukushima_kids_festa_team8_shared_stage';

const sourceRows = [
  {
    id: sourceIds[0],
    title: '福島県教育委員会：第9章 社会教育（平成29年度事業報告）',
    url: 'https://www.pref.fukushima.jp/uploaded/attachment/297303.pdf',
    published_at: null,
    publication_date_status: 'The official retrospective report records the fiscal-2017 program; its exact public release date was not established in this review.',
    retrieved_at: '2026-10-28',
    source_level: 'A_prefectural_education_board_annual_retrospective_directly_opened',
    observed_via: 'Directly opened Fukushima Prefecture Board of Education social-education report, chapter 9, pages 200–201. It names the Board as organizer, records the public event at Iwaki Seaside Nature House on October 28–29, 2017, gives 3,213 participants across the event, and summarizes nature/outdoor activities, sports and stage shows. It does not name AKB48 Team 8 or give a per-day, stage, or performer audience count.',
    content_sensitivity: 'official public institutional report; no personal data',
    rights_status: 'metadata_and_paraphrase_only; no PDF pages reproduced',
    claims: [claimIds[0]],
  },
  {
    id: sourceIds[1],
    title: '参加者の回顧：10/29 ふくしまキッズフェスタ2017',
    url: 'https://wotaku.hatenablog.jp/entry/2017/11/04/162423',
    published_at: '2017-11-04',
    publication_date_status: 'The directly opened Hatena entry is dated November 4, 2017 and identifies the visit as October 29.',
    retrieved_at: '2026-10-28',
    source_level: 'C_single_attendee_firsthand_blog_directly_opened',
    observed_via: 'One attendee’s first-person account says they visited the October 29 Team 8 event in Fukushima, saw the preceding children’s show end before Team 8 took the stage, and captioned photographs with the names 谷川聖、佐藤七海、舞木香純. The writer recalls rain easing around the group’s stage appearance and estimates the stage lasted about 30 minutes. These are one person’s recollection and estimate, not an official schedule or generalized weather/audience evidence. The writer’s handle and unrelated travel details are excluded from game content; neither full text nor photographs are copied.',
    content_sensitivity: 'public fan blog; single-witness evidence; anonymize author and exclude unrelated personal details',
    rights_status: 'metadata_and_limited_paraphrase_only; no full text, comments, photos or video mirrored',
    claims: [claimIds[1]],
  },
];

const claimRows = [
  {
    id: claimIds[0],
    claim: '福島縣教育委員會年度報告記載「ふくしまキッズフェスタ2017 in いわき」於2017年10月28至29日在いわき海浜自然の家舉行，對象為一般人士，活動兩日合計3,213名參加者；內容包括自然體驗、戶外玩樂、多項運動體驗及舞台演出。總數只屬整個活動，不能當作單日、AKB舞台或成員接觸人數；報告未提及Team 8。',
    source_ids: [sourceIds[0]],
    event_date: '2017-10-28/2017-10-29',
    known_since: null,
    date_precision: 'The official retrospective gives the exact two-day range but the report publication date was not established.',
    verification_status: 'Directly opened official Fukushima Prefecture Board of Education annual report; event scope, two-day attendance and broad activity types are directly attributed to the report.',
    claim_type: 'FUKUSHIMA_KIDS_FESTA_2017_OFFICIAL_TWO_DAY_RETROSPECTIVE',
    module: 'FAMILY_NATURE_EVENT_AND_LOCAL_PUBLIC_PROGRAM',
    sensitivity: 'normal',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Do not assign 3,213 participants to one day, one stage, or AKB audience; the official report does not name Team 8.',
  },
  {
    id: claimIds[1],
    claim: '一位參加者於2017-11-04刊出的第一人稱回顧稱自己在2017-10-29前往「team8の福島イベント」，寫到兒童節目結束後Team 8上台，並以照片標示谷川聖、佐藤七海、舞木香純。作者記錄到場時下雨、Team 8登場時雨勢暫歇，並把舞台估作約30分鐘。這是單一參加者的回憶與時長估算，未有官方Team 8完場紀錄交叉確認；不推成普遍天候、觀眾反應、精確演出時間或全部預定環節。',
    source_ids: [sourceIds[1]],
    event_date: '2017-10-29',
    known_since: '2017-11-04',
    date_precision: 'The post is dated November 4, 2017; its title and text identify the event visit as October 29, 2017.',
    verification_status: 'Directly opened single-attendee first-person account. Three names appear as photo captions in the described Team 8 stage sequence; no independent official member roster or post-event report was located in this batch.',
    claim_type: 'FUKUSHIMA_KIDS_FESTA_TEAM8_SINGLE_ATTENDEE_STAGE_RECOLLECTION',
    module: 'TEAM8_SHARED_FAMILY_EVENT_STAGE_AND_WEATHER_RECOLLECTION',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Count one shared stage topic, attribute rain and duration to one attendee, anonymize the author, and do not copy photos or reproduce the post.',
  },
];

const eventRows = [
  {
    id: officialEventId,
    generation: null,
    group_relation: '福島縣教育委員會年度報告回顧兩日親子自然體驗活動，列舉戶外遊戲、運動體驗和多類舞台節目。官方總參加者數跨兩日，報告沒有記載AKB48出演或Team 8舞台觀眾數。',
    member_ids: [],
    member_names_ja: [],
    scheduled_member_ids: [],
    scheduled_member_names_ja: [],
    event_date: '2017-10-28/2017-10-29',
    known_since: null,
    kind: 'prefectural_education_board_two_day_family_nature_event_retrospective',
    source_ids: [sourceIds[0]],
    claim_ids: [claimIds[0]],
    verification_status: 'Official prefectural education-board retrospective; Team 8 and its stage are not named in this source.',
    actual_attendance: '3,213 participants is the report’s combined two-day festival count; it is not a single-day figure, stage count, or AKB audience figure.',
    playability: 'research_only; local access, player attendance, transport, costs, family schedule, and choices among activities are not implemented',
    scope_note: 'Keep the family/nature-program facts and total attendance separate from the Team 8 eyewitness report. Do not claim all 3,213 attendees saw the same activity.',
    related_event_ids: [witnessEventId],
  },
  {
    id: witnessEventId,
    generation: null,
    group_relation: '一位當日參加者回憶10月29日於兒童節目後看到Team 8舞台，並在三張照片下標示谷川聖、佐藤七海、舞木香純。此為單一目擊者記錄，非官方完場資料；雨勢與約30分鐘時長均按作者回憶／估算保存。',
    member_ids: members.map((member) => member.id),
    member_names_ja: members.map((member) => member.name),
    scheduled_member_ids: [],
    scheduled_member_names_ja: [],
    event_date: '2017-10-29',
    known_since: '2017-11-04',
    kind: 'team8_shared_local_family_event_stage_single_attendee_recollection',
    source_ids: [sourceIds[0], sourceIds[1]],
    claim_ids: claimIds,
    verification_status: 'The date-specific member appearance comes from one directly opened attendee account; the official annual report supplies festival context only and does not independently confirm the Team 8 stage.',
    actual_attendance: 'One attendee says they saw the stage and labels three members in photographs. No stage turnout, all-member attendance, or wider audience reaction is known.',
    playability: 'research_only; no schedule-known-beforehand, player attendance, weather simulation, transport plan, family presence, or member interaction is implemented',
    scope_note: 'This is one shared group-stage topic. The ~30-minute duration and rain easing are the attendee’s estimates/recollection; no official performance time, cancellation record, set list, quote, or audience consensus is asserted.',
    related_event_ids: [officialEventId],
  },
];

const memberRows = members.map((member, index) => ({
  id: memberEventIds[index],
  generation: null,
  cohort: 'チーム8',
  member_id: member.id,
  member_name_ja: member.name,
  event_date: '2017-10-29',
  known_since: '2017-11-04',
  kind: 'single_attendee_named_team8_shared_stage_presence_at_family_nature_event',
  topic_group: topicGroup,
  related_event_id: witnessEventId,
  source_ids: [sourceIds[1]],
  claim_ids: [claimIds[1]],
  verification_status: 'One attendee’s dated account describes the Team 8 stage and labels this member in a photograph; it is not independently confirmed by an official post-event source.',
  content_sensitivity: 'public member stage presence; single-witness source; no fan username or private characterization stored',
  member_year_counted: true,
  research_target_tier: 'one_shared_Team8_topic_from_a_named_single-witness_activity_slice; not an individual-highlight quota',
  participation_role: 'The attendee labels this member in the described group-stage photographs; no solo, line, song, quote, clothing detail, or separate role is inferred.',
  playability: 'research_only; player awareness, family context, travel, weather choices, and contact with members are not implemented',
  date_precision: 'The attendee identifies the visit as October 29, 2017; the report was published November 4, 2017.',
  scope_note: 'All three members share one Team 8 stage topic. This source supports a date-specific public activity slice only; it does not establish formal accession or a continuous membership interval.',
}));

const matrixRow = {
  id: 'H161',
  subject: '2017ふくしまキッズフェスタ：家庭自然體驗活動與Team 8雨中地方舞台',
  year_range: '2017',
  claim_ids: claimIds,
  claim_source: pack + '/claims.json',
  research_status: 'The Fukushima Prefecture Board of Education retrospective directly records the two-day public family/nature event and 3,213 combined participants but does not mention Team 8. One November 4 attendee recollection describes seeing the October 29 Team 8 stage and labels three members in photos; weather and duration remain single-witness recollection/estimate, not an official schedule or independent confirmation.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the official two-day festival and the single-attendee Team 8 observation as separate evidence layers. Never use 3,213 as a one-day or stage audience count. Attribute rain and the approximate 30-minute duration only to that attendee. The report does not independently confirm Team 8; do not infer advance lineup knowledge, complete set list, cancellations, public consensus, player attendance, member dialogue, private traits, or a continuous membership interval. Anonymize the blog author and do not mirror text/photos. Research-only; runtime, save/replay and frozen 0.11 remain untouched.',
  evidence: [
    ...sourceIds.map((id) => pack + '/sources.json#' + id),
    ...claimIds.map((id) => pack + '/claims.json#' + id),
    ...[officialEventId, witnessEventId].map((id) => pack + '/events.json#' + id),
    ...memberRows.map((row) => pack + '/member-events.json#' + row.id),
    'data/research/2026-10-25-member-chronology/staged-members.json#H161-date-specific-presence',
    'docs/research/akb-2017-fukushima-kids-festa-team8-h161.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research supports a family/nature event and one attendee’s Team 8 stage encounter; player life-stage, weather, attendance and travel branches remain narrative draft only.',
};

for (const row of sourceRows) addExact(sources, row, 'source');
for (const row of claimRows) addExact(claims, row, 'claim');
for (const row of eventRows) {
  const oldIndex = events.findIndex((entry) => entry.id === row.id);
  if (oldIndex >= 0) {
    if (!events[oldIndex].source_ids?.includes(sourceIds[1])) throw new Error(`Refusing to replace unrelated event ${row.id}`);
    events[oldIndex] = row;
  } else events.push(row);
}
for (let i = memberEvents.length - 1; i >= 0; i -= 1) {
  if (memberEvents[i].id.startsWith('akb15-member-h161-fukushima-kids-festa-')) {
    if (!memberEvents[i].source_ids?.includes(sourceIds[1])) throw new Error(`Refusing to replace unrelated member event ${memberEvents[i].id}`);
    memberEvents.splice(i, 1);
  }
}
for (const row of memberRows) addExact(memberEvents, row, 'member event');

for (const member of members) {
  const row = stagedMembers.find((entry) => entry.id === member.id);
  if (!row) throw new Error(`Missing staged member ${member.id}`);
  if (row.name_ja !== member.name) throw new Error(`Name mismatch for ${member.id}`);
  row.source_ids = [...new Set([...(row.source_ids ?? []), sourceIds[1]])];
  row.membership_years_verified = [...new Set([...(row.membership_years_verified ?? []), 2017])].sort((a, b) => a - b);
  row.membership_intervals_verified ??= [];
  const existing = row.membership_intervals_verified.find((interval) => interval.activity_presence_at === '2017-10-29' && interval.source_ids?.includes(sourceIds[1]));
  if (!existing) row.membership_intervals_verified.push({
    valid_from: null,
    valid_to: null,
    activity_presence_at: '2017-10-29',
    interval_type: 'single-attendee-named date-specific Team 8 public activity presence; no formal accession or continuous interval inferred',
    source_ids: [sourceIds[1]],
    verification_status: `H161 single attendee report describes the Team 8 stage on 2017-10-29 and labels ${member.name} in a photograph; no official group after-event source was located in this batch.`,
    scope: 'One-day public activity slice only; does not establish formal accession, departure, or uninterrupted membership.',
  });
  const presenceNote = `H161 single attendee account supports ${member.name} in a named 2017-10-29 Team 8 public stage slice; no continuous membership interval inferred.`;
  if (!row.verification_status?.includes(presenceNote)) row.verification_status = [row.verification_status, presenceNote].filter(Boolean).join('; ');
}

const oldMatrix = matrix.rows.find((row) => row.id === matrixRow.id);
if (oldMatrix) {
  if (oldMatrix.runtime_status !== 'gap' || oldMatrix.claim_ids?.join('|') !== claimIds.join('|')) throw new Error('Refusing to replace unrelated H161 matrix row');
  matrix.rows[matrix.rows.findIndex((row) => row.id === matrixRow.id)] = matrixRow;
} else {
  matrix.rows.push(matrixRow);
  matrix.counts.rows += 1;
  matrix.counts.checks += 1;
  matrix.counts.gap += 1;
}

write(pack + '/sources.json', sources);
write(pack + '/claims.json', claims);
write(pack + '/events.json', events);
write(pack + '/member-events.json', memberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h161-apply-summary.json', {
  batch: 'H161',
  sources_added: sourceRows.length,
  claims_added: claimRows.length,
  group_events_added: eventRows.length,
  member_event_rows_added: memberRows.length,
  shared_topic_groups: 1,
  date_specific_member_presence_added: members.map((member) => member.name),
  formal_membership_intervals_added: 0,
  research_only: true,
  runtime_changed: false,
  denominator: null,
});
console.log(JSON.stringify({ batch: 'H161', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, matrix: matrix.counts, added_sources: sourceRows.length, added_claims: claimRows.length, shared_member_rows: memberRows.length, formal_intervals_added: 0 }, null, 2));
