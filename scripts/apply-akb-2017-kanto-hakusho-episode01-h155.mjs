import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const addExact = (rows, value, label) => {
  const old = rows.find((row) => row.id === value.id);
  if (old && JSON.stringify(old) !== JSON.stringify(value)) throw new Error(label + ' ' + value.id + ' exists with different contents');
  if (!old) rows.push(value);
};

const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const staged = read(chronology + '/staged-members.json');
const discoveries = read(pack + '/member-discoveries.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const roster = (name) => {
  const matches = [...staged, ...discoveries].filter((row) => row.name_ja === name);
  if (matches.length !== 1) throw new Error('Expected one canonical identity for ' + name + '; found ' + matches.length);
  return matches[0];
};

const cast = [
  { name: '吉川七瀬', prefecture: '千葉', role: '千葉県代表。Team 8公式告知が初MCと記し、初回アーカイブでは司会として列名。' },
  { name: '小栗有以', prefecture: '東京', role: '東京都代表として初回放送の出演者一覧に列名。' },
  { name: '髙橋彩音', prefecture: '埼玉', role: '埼玉県代表として初回放送の出演者一覧に列名。' },
  { name: '小田えりな', prefecture: '神奈川', role: '神奈川県代表として初回放送の出演者一覧に列名。' },
  { name: '岡部麟', prefecture: '茨城', role: '茨城県代表として初回放送の出演者一覧に列名。' },
  { name: '清水麻璃亜', prefecture: '群馬', role: '群馬県代表として初回放送の出演者一覧に列名。' },
  { name: '左伴彩佳', prefecture: '山梨', role: '山梨県代表として初回放送の出演者一覧に列名。' },
  { name: '本田仁美', prefecture: '栃木', role: '栃木県代表として初回放送の出演者一覧に列名。' },
  { name: '佐藤栞', prefecture: '新潟', role: '新潟県代表として初回放送の出演者一覧に列名。' },
].map((person) => ({ ...person, identity: roster(person.name) }));
const memberIds = cast.map((row) => row.identity.id);
const memberNames = cast.map((row) => row.name);
const topicGroup = 'akb_2017_kanto_hakusho_episode01_shared_regional_program';
const noticeId = 'akb-2017-team8-kanto-hakusho-episode01-preair-notice';
const broadcastId = 'akb-2017-team8-kanto-hakusho-episode01-first-broadcast';

const sourceRows = [
  {
    id: 'AKB15-S873',
    title: 'チバテレ官方：『KANTO白書 バッチこーい！』第1集節目頁',
    url: 'https://www.chiba-tv.com/program/detail/1068/16418',
    published_at: '2017-10-08',
    publication_date_status: 'The station-owned archive page identifies episode #01 with the date October 8, 2017. A separate page-publication timestamp is not exposed.',
    retrieved_at: '2026-10-28',
    source_level: 'A_station_owned_episode_archive_directly_opened',
    observed_via: 'The directly opened Chiba TV page labels episode #01 as 2017.10.08, marks the programme ended, summarizes the opening ceremony and 吉川七瀬’s declaration, 小田えりな’s song attempt, a Chiba TV executive appearing in the studio, and a ranking segment, then lists nine Team 8 members. This is station archive metadata and a paraphrased synopsis, not a transcript, complete recording, or proof that a particular person received or watched the broadcast.',
    content_sensitivity: 'station programme metadata and synopsis paraphrased; no video, images, or audience reaction copied',
    rights_status: 'metadata_only; episode video not accessed or reproduced',
    claims: ['AKB15-C872'],
  },
  {
    id: 'AKB15-S874',
    title: 'AKB48 Team 8官方：チバテレ《KANTO白書 バッチこーい！》首播預告與放送區域',
    url: 'https://www.akb48team8.jp/news/kanto/20171006-286826300145414.php',
    published_at: '2017-10-06',
    publication_date_status: 'Directly opened Team 8 archive notice is dated October 6, 2017, two days before the scheduled premiere.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_group_preair_announcement_directly_opened',
    observed_via: 'The official notice schedules the premiere for Sunday, October 8 at 23:30, with a weekly 23:30–24:00 slot and new episodes every other week. It names eight regional members plus MC 吉川七瀬, identifies Chiba TV, and states 「千葉県全域、一部関東エリア」. This documents the announced footprint, not household signal reception, a 2017 contract, personal viewing, recording, or replay.',
    content_sensitivity: 'official schedule and regional broadcast-area notice; no individual access inferred',
    rights_status: 'metadata_only',
    claims: ['AKB15-C873'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C872',
    claim: 'チバテレ自家節目頁將《AKB48チーム8のKANTO白書 バッチこーい！》第1集列作2017-10-08，並提供「開會式」、吉川七瀬宣誓、初期企劃及九名Team 8出演者的摘要與名單。這是電視台直接保存的單集節目檔案，可作日期與列名演出題材；頁面不是逐字稿或完整影音，也不證明任何玩家實際收訊、收看、錄影或取得回看。', 
    source_ids: ['AKB15-S873'],
    event_date: '2017-10-08',
    known_since: '2017-10-08',
    date_precision: 'Chiba TV episode archive page displays the episode date as October 8, 2017; archive-entry creation date and full broadcast log are not separately exposed.',
    verification_status: 'station_owned_episode_archive_directly_opened; dated episode, synopsis, and named cast verified; individual reception unknown',
    claim_type: 'TEAM8_KANTO_HAKUSHO_EPISODE_01_STATION_ARCHIVE',
    module: 'GROUP_MEDIA_EVENT',
    sensitivity: 'normal',
    rights_status: 'metadata_only; episode video not accessed',
    content_review_status: 'station synopsis paraphrased; not treated as transcript, full cast beyond the listed nine, or audience report',
  },
  {
    id: 'AKB15-C873',
    claim: 'AKB48 Team 8官方於2017-10-06預告《KANTO白書 バッチこーい！》將在10月8日23:30首播，固定時段為星期日23:30–24:00、隔週製作新集；告知列八名關東成員及MC吉川七瀬，並寫明チバテレ與「千葉県全域、一部関東エリア」放送區域。這是播前公布的節目時段與官方標示區域，不代表各地實際訊號、2017家庭訂閱方案或玩家收看。', 
    source_ids: ['AKB15-S874'],
    event_date: '2017-10-06',
    scheduled_event_date: '2017-10-08 23:30–24:00',
    known_since: '2017-10-06',
    date_precision: 'The Team 8 notice date is October 6; the October 8 broadcast slot and recurring schedule are prospective information in that notice.',
    verification_status: 'official_preair_schedule_and_stated_broadcast_area_directly_opened; individual reception and viewing unknown',
    claim_type: 'TEAM8_KANTO_HAKUSHO_EPISODE_01_PREAIR_NOTICE',
    module: 'REGIONAL_MEDIA_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_only',
    content_review_status: 'notice paraphrased; stated broadcast area kept distinct from actual household reception',
  },
];

const memberRows = cast.map((person) => ({
  id: 'akb15-member-h155-kanto-hakusho-episode01-' + person.identity.id.replace(/[^A-Za-z0-9-]/g, '-'),
  generation: null,
  cohort: 'チーム8',
  member_id: person.identity.id,
  member_name_ja: person.name,
  event_date: '2017-10-08',
  known_since: '2017-10-08',
  kind: 'station_archived_team8_regional_variety_first_episode_participation',
  topic_group: topicGroup,
  related_event_id: broadcastId,
  source_ids: ['AKB15-S873'],
  claim_ids: ['AKB15-C872'],
  verification_status: 'Chiba TV first-episode archive lists this member in one dated programme cast; no separate personal scene, private trait, or audience response inferred.',
  content_sensitivity: 'public_group_broadcast_activity; paraphrased; no private motive or member-player relationship inferred',
  member_year_counted: true,
  research_target_tier: 'team8_shared_group_broadcast_topic; no additional individual_highlight target imposed',
  participation_role: person.role,
  playability: 'research_only; the notice states Chiba and part of Kanto as broadcast area, but household reception, channel plan, schedule fit, recording/replay, and player viewing are unknown; a player can watch, miss, or skip',
  date_precision: 'Chiba TV station archive identifies the first episode by the date 2017-10-08; individual viewing date is unknown.',
  scope_note: 'All nine members share one first-episode topic. 吉川七瀬’s MC assignment is a sourced role in that same programme, not a separate fabricated personal highlight. No player access or reception is inferred from birthplace or residence.',
}));

const eventRows = [
  {
    id: noticeId,
    generation: null,
    group_relation: 'Team 8官方公布關東成員冠名節目將於チバテレ開播，並列出預定出演者、每週時段及公告所述放送區域。',
    member_ids: [], member_names_ja: [],
    scheduled_member_ids: memberIds, scheduled_member_names_ja: memberNames,
    event_date: '2017-10-06',
    scheduled_event_date: '2017-10-08 23:30–24:00',
    known_since: '2017-10-06',
    kind: 'team8_kanto_hakusho_episode01_preair_notice',
    source_ids: ['AKB15-S874'], claim_ids: ['AKB15-C873'],
    verification_status: 'Official pre-air notice directly opened; it records schedule, planned nine-member cast, channel, and stated service area, not completed broadcast or viewing.',
    actual_attendance: 'Pre-air schedule only. It does not prove the program aired as planned or that any named member/player watched.',
    playability: 'research_only; broadcast footprint and player access systems are not implemented',
    scope_note: 'Keep the notice date and planned premiere separate from the station archive entry. 「千葉県全域、一部関東エリア」 is the notice wording, not a household-level reception guarantee.',
    related_event_ids: [broadcastId],
  },
  {
    id: broadcastId,
    generation: null,
    group_relation: 'チバテレ單集檔案把第1集列於2017-10-08，記下開會式、吉川七瀬的宣誓、初期挑戰及排名企劃，列出Team 8九名成員。這是關東區域冠名節目的共同首集題材。',
    member_ids: memberIds, member_names_ja: memberNames,
    scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2017-10-08',
    known_since: '2017-10-08',
    kind: 'team8_kanto_hakusho_episode01_station_archive_record',
    source_ids: ['AKB15-S873', 'AKB15-S874'],
    claim_ids: ['AKB15-C872', 'AKB15-C873'],
    verification_status: 'Station-owned episode archive directly lists the dated #01 entry and nine Team 8 cast names; the earlier notice separately provides planned slot and stated broadcast area.',
    actual_attendance: 'Episode archive lists the programme date and cast. It is not evidence of household reception, a specific player viewing, recording, or replay.',
    playability: 'research_only; regional broadcast, channel access, scheduling, and player viewing are not implemented',
    scope_note: 'One shared programme topic for nine members. The Sunday 23:30 slot and stated Chiba/partial-Kanto area can shape future encounter eligibility, but exact reception and historical recording/replay remain unknown.',
    related_event_ids: [noticeId],
  },
];

const matrixRow = {
  id: 'H155',
  subject: '2017年チバテレ《KANTO白書 バッチこーい！》首集與關東地方時段',
  year_range: '2017',
  claim_ids: ['AKB15-C872', 'AKB15-C873'],
  claim_source: pack + '/claims.json',
  research_status: 'Chiba TV station archive directly opened for its dated #01 entry on 2017-10-08, synopsis, and nine named members. The Team 8 official archive notice dated 2017-10-06 separately supplies the prospective time slot, weekly cadence, and stated service area. Historic reception, viewer access, and replay remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the October 6 pre-air notice separate from the station-owned October 8 episode archive. Count one shared group topic for nine named Team 8 members; 吉川七瀬’s first-MC role remains part of the same topic. Do not infer household reception, a cable/satellite plan, recording, replay, personal viewing, or exposure from residence. All data remain research-only; runtime/save/replay and frozen 0.11 stay untouched.',
  evidence: [
    pack + '/sources.json#AKB15-S873', pack + '/sources.json#AKB15-S874',
    pack + '/claims.json#AKB15-C872', pack + '/claims.json#AKB15-C873',
    pack + '/events.json#' + noticeId, pack + '/events.json#' + broadcastId,
    ...memberRows.map((row) => pack + '/member-events.json#' + row.id),
    'docs/research/akb-2017-kanto-hakusho-episode01-h155.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only regional group programme. Station-owned episode page is direct; the official area statement is pre-air notice language, not actual reception proof.',
};

for (const row of sourceRows) addExact(sources, row, 'source');
for (const row of claimRows) addExact(claims, row, 'claim');
for (const row of memberRows) addExact(memberEvents, row, 'member event');
for (const row of eventRows) addExact(events, row, 'group event');
const oldMatrix = matrix.rows.find((row) => row.id === matrixRow.id);
if (oldMatrix && JSON.stringify(oldMatrix) !== JSON.stringify(matrixRow)) throw new Error('H155 exists with different contents');
if (!oldMatrix) {
  matrix.rows.push(matrixRow);
  matrix.counts.rows += 1;
  matrix.counts.checks += 1;
  matrix.counts.gap += 1;
}

write(pack + '/sources.json', sources);
write(pack + '/claims.json', claims);
write(pack + '/events.json', events);
write(pack + '/member-events.json', memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
const summary = {
  batch: 'H155',
  sources_added: sourceRows.length,
  source_ids: sourceRows.map((row) => row.id),
  claims_added: claimRows.length,
  claim_ids: claimRows.map((row) => row.id),
  group_events_added: eventRows.length,
  group_event_ids: eventRows.map((row) => row.id),
  member_event_rows_added: memberRows.length,
  member_event_ids: memberRows.map((row) => row.id),
  member_years_added: null,
  member_year_delta: 'pending coverage rebuild',
  sources: sources.length,
  claims: claims.length,
  group_events: events.length,
  member_event_rows: memberEvents.length,
  matrix_rows: matrix.counts.rows,
  matrix_checks: matrix.counts.checks,
  research_only: true,
  runtime_changed: false,
};
write('output/r15-h155-apply-summary.json', summary);
console.log(JSON.stringify({batch:'H155',sources:sources.length,claims:claims.length,group_events:events.length,member_event_rows:memberEvents.length,matrix:matrix.counts}));
