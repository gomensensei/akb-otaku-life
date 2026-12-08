import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const addExact = (rows, value, label) => {
  const old = rows.find((row) => row.id === value.id);
  if (old && JSON.stringify(old) !== JSON.stringify(value)) throw new Error(`${label} ${value.id} exists with different contents`);
  if (!old) rows.push(value);
};
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const staged = read(`${chronology}/staged-members.json`);
const discoveries = read(`${pack}/member-discoveries.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const roster = (name) => {
  const matches = [...staged, ...discoveries].filter((row) => row.name_ja === name);
  if (matches.length !== 1) throw new Error(`Expected one canonical identity for ${name}; found ${matches.length}`);
  return matches[0];
};

const cast = [
  { name: '谷川聖', prefecture: '秋田', role: '秋田県代表として公式エピソード目錄に列名。' },
  { name: '横山結衣', prefecture: '青森', role: '青森県代表として公式エピソード目錄に列名。' },
  { name: '長久玲奈', prefecture: '福井', role: '福井県代表として公式エピソード目錄に列名。' },
].map((person) => ({ ...person, identity: roster(person.name) }));
const memberIds = cast.map((person) => person.identity.id);
const memberNames = cast.map((person) => person.name);
const topicGroup = 'akb_2017_anroke_aomori_episode16_shared_broadcast';
const broadcastId = 'akb-2017-team8-anroke-aomori-episode16-broadcast';
const noticeId = 'akb-2017-team8-anroke-aomori-episode16-preair-notice';

const sourceRows = [
  {
    id: 'AKB15-S871',
    title: 'テレ朝チャンネル：『AKB48チーム8のあんた、ロケロケ！』#16青森県編アーカイブ',
    url: 'https://www.tv-asahi.co.jp/ch/team8_anroke/?pa=post',
    published_at: null,
    publication_date_status: 'The current official provider page has no established publication date. Its indexed #16 entry identifies July 7, 2017 as the first broadcast date.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_provider_episode_archive_search_index_only',
    observed_via: 'The official TV Asahi Channel archive search index lists episode #16 with 初回放送：7月7日（金）, three members 谷川聖（秋田）・横山結衣（青森）・長久玲奈（福井）, and an Aomori-prefecture first-part synopsis mentioning 津軽スコップ三味線, games with ツル多はげます会, and preparation for the Aomori tour. Direct page retrieval returned a cache miss. This is official retrospective programme-catalogue metadata, not a transcript, complete recording, audience report, or proof of any particular viewer.',
    content_sensitivity: 'official episode metadata paraphrased; no video accessed or reproduced; no audience response inferred',
    rights_status: 'metadata_only; episode video not accessed or reproduced',
    claims: ['AKB15-C870'],
  },
  {
    id: 'AKB15-S872',
    title: 'メデタイ・ツルタ：Team 8《あんた、ロケロケ！》青森縣篇播前地方介紹',
    url: 'https://www.medetai-tsuruta.jp/14415.html',
    published_at: '2017-06-27',
    publication_date_status: 'The directly opened Tsuruta tourism-promotion page is dated June 27, 2017 and describes the July 7 broadcast as upcoming.',
    retrieved_at: '2026-10-28',
    source_level: 'B_local_tourism_promotion_page_directly_opened',
    observed_via: 'The page says three Team 8 members including Aomori representative 横山結衣 would visit つがる富士見荘 in 鶴田町, meet ツル多はげます会, and try a suction-cup tug-of-war in the July 7, 2017 22:00–23:00 CS broadcast. It frames the segment around learning how to bring brightness to the July 29–30 Hirosaki tour. The page is a local tourism-promotion site, not a station post-air report; it supplies pre-air place and schedule context only.',
    content_sensitivity: 'local event promotion and broadcast schedule metadata paraphrased; no image or video copied',
    rights_status: 'metadata_only; linked media not accessed or reproduced',
    claims: ['AKB15-C871'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C870',
    claim: 'テレ朝チャンネル現行官方節目目錄的搜尋索引將《AKB48チーム8のあんた、ロケロケ！》#16列作2017-07-07初回放送，列出谷川聖、横山結衣、長久玲奈，並摘要青森縣前篇的津軽スコップ三味線、與ツル多はげます会的遊戲及青森巡演準備。這是節目提供者的回顧式目錄紀錄；原頁本輪cache miss，沒有取得逐字稿或影像，亦不證明特定玩家收到頻道、收看、錄影或可回看。',
    source_ids: ['AKB15-S871'],
    event_date: '2017-07-07',
    known_since: '2017-07-07',
    date_precision: 'The official archive index labels July 7, 2017 as the episode’s first broadcast date; page publication date and archive-entry creation date are unknown.',
    verification_status: 'official_provider_archive_lists_first_broadcast_date_episode_cast_and_synopsis; individual reception_and_replay_unknown',
    claim_type: 'TEAM8_ANROKE_AOMORI_EPISODE_16_OFFICIAL_ARCHIVE',
    module: 'GROUP_MEDIA_EVENT',
    sensitivity: 'normal',
    rights_status: 'metadata_only; episode video not accessed',
    content_review_status: 'episode title, cast, and synopsis paraphrased from provider index; not treated as transcript or viewer report',
  },
  {
    id: 'AKB15-C871',
    claim: '青森縣鶴田町觀光推廣網站於2017-06-27發布播前介紹，排定《あんた、ロケロケ！》於7月7日22:00–23:00播出，並預告三名Team 8成員到訪つがる富士見荘、與ツル多はげます会進行吸盤綱引き等遊戲。文章同時把節目連到7月29–30日弘前市全國巡演的宣傳準備；這是播前行程與當地情境，不是播後紀錄、成員完整旅程或巡演完成證據。實際初回播出日期另由電視台現行節目目錄列出。',
    source_ids: ['AKB15-S872'],
    event_date: '2017-06-27',
    scheduled_event_date: '2017-07-07 22:00–23:00',
    known_since: '2017-06-27',
    date_precision: 'The local page is dated June 27; July 7 at 22:00–23:00 is the announced schedule.',
    verification_status: 'directly_opened_local_promotion_notice; broadcast_and_named_cast_completion_only_confirmed_by_separate_official_provider_archive',
    claim_type: 'TEAM8_ANROKE_AOMORI_EPISODE_16_PREAIR_LOCAL_NOTICE',
    module: 'REGIONAL_MEDIA_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_only',
    content_review_status: 'announcement paraphrased; scheduled activity kept separate from archived broadcast record',
  },
];

const memberRows = cast.map((person) => ({
  id: `akb15-member-h154-anroke-episode16-${person.identity.id.replace(/[^A-Za-z0-9-]/g, '-')}`,
  generation: null,
  cohort: 'チーム8',
  member_id: person.identity.id,
  member_name_ja: person.name,
  event_date: '2017-07-07',
  known_since: '2017-07-07',
  kind: 'official_provider_catalogue_listed_team8_episode_participation',
  topic_group: topicGroup,
  related_event_id: broadcastId,
  source_ids: ['AKB15-S871'],
  claim_ids: ['AKB15-C870'],
  verification_status: 'Official provider episode archive lists this member in the cast for the dated episode; no solo moment, private trait, or audience response inferred.',
  content_sensitivity: 'public_group_broadcast_activity; paraphrased; no private motive or member-player relationship inferred',
  member_year_counted: true,
  research_target_tier: 'team8_shared_group_broadcast_topic; no additional individual_highlight target imposed',
  participation_role: person.role,
  playability: 'research_only; 2017 channel plan, regional reception, schedule fit, viewing and recording unknown; a player may watch, miss or skip without changing the world event',
  date_precision: 'Official provider archive search-index entry labels July 7, 2017 as the first broadcast; source page publication date is unknown.',
  scope_note: 'All three named members share one broadcast topic; the catalogue does not support a separate individual highlight for each. This records public programme casting, not the player’s access or viewing.',
}));

const eventRows = [
  {
    id: noticeId,
    generation: null,
    group_relation: '鶴田町地方觀光網站預告《あんた、ロケロケ！》青森縣篇會走訪つがる富士見荘與ツル多はげます会，並連到弘前市預定巡演；只記播前公布。',
    member_ids: [], member_names_ja: [],
    scheduled_member_ids: memberIds, scheduled_member_names_ja: memberNames,
    event_date: '2017-06-27', scheduled_event_date: '2017-07-07 22:00–23:00',
    known_since: '2017-06-27',
    kind: 'team8_anroke_aomori_local_preair_notice',
    source_ids: ['AKB15-S872'], claim_ids: ['AKB15-C871'],
    verification_status: 'Directly opened local tourism-promotion notice names the planned segment and three planned members; it is not post-air confirmation.',
    actual_attendance: 'Pre-air notice only. It does not establish completed filming, episode transmission, or any fan’s access.',
    playability: 'research_only; local broadcast, media contracts, and player viewing are not implemented',
    scope_note: 'Keep the June 27 notice separate from the July 7 official episode archive. Do not infer that an Aomori-born player, local resident, or Team 8 fan saw it.',
    related_event_ids: [broadcastId],
  },
  {
    id: broadcastId,
    generation: null,
    group_relation: 'テレ朝チャンネル現行官方節目目錄列出《あんた、ロケロケ！》#16為2017-07-07初回放送，並列三名Team 8成員及青森縣篇摘要；當地播前頁把企劃連到つがる富士見荘、ツル多はげます会及弘前巡演宣傳。',
    member_ids: memberIds, member_names_ja: memberNames,
    scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2017-07-07', known_since: '2017-07-07',
    kind: 'team8_anroke_aomori_episode_first_broadcast_archive_record',
    source_ids: ['AKB15-S871', 'AKB15-S872'], claim_ids: ['AKB15-C870', 'AKB15-C871'],
    verification_status: 'Official provider archive lists a first broadcast date, episode cast, and synopsis; local source supplies earlier place/schedule context. No full video or individual viewing record accessed.',
    actual_attendance: 'The provider archive records an episode first-air date and names its cast. It does not show whether a player had the channel, watched, recorded, or found a later replay.',
    playability: 'research_only; historic channel availability and viewing access remain unverified',
    scope_note: 'One shared Team 8 media topic, not three individual highlights. Friday 22:00–23:00 is the scheduled broadcast window in the local notice; 2017 household contracts, channel footprint, replay window, and player time off remain unknown. Do not infer the full Hirosaki tour took place from its pre-air promotion.',
    related_event_ids: [noticeId],
  },
];

const matrixRow = {
  id: 'H154',
  subject: '2017年Team 8《あんた、ロケロケ！》青森縣篇第16集與鶴田町播前地方介紹',
  year_range: '2017',
  claim_ids: ['AKB15-C870', 'AKB15-C871'],
  claim_source: `${pack}/claims.json`,
  research_status: 'The official TV Asahi Channel current episode index lists #16 as first broadcast July 7, 2017, names three Team 8 members, and summarizes the Aomori episode. A directly opened June 27 local tourism-promotion notice supplies planned Tsuruta location, local participants, and the upcoming Hirosaki tour context. The provider page was search-index only; this is not a full transcript or proof of viewer access.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the June 27 local pre-air notice separate from the official archive’s July 7 first-broadcast record. Count only one shared group topic for 谷川聖, 横山結衣, and 長久玲奈; do not invent solo highlights or player reactions. Do not infer CS channel access, actual reception, individual viewing, household recording, replay availability, or completion of the separately scheduled Hirosaki tour. All content remains research-only; runtime/save/replay and frozen 0.11 stay untouched.',
  evidence: [
    `${pack}/sources.json#AKB15-S871`, `${pack}/sources.json#AKB15-S872`,
    `${pack}/claims.json#AKB15-C870`, `${pack}/claims.json#AKB15-C871`,
    `${pack}/events.json#${noticeId}`, `${pack}/events.json#${broadcastId}`,
    ...memberRows.map((row) => `${pack}/member-events.json#${row.id}`),
    'docs/research/akb-2017-anroke-aomori-episode16-h154.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only shared Team 8 programme topic. Episode archive is official but was available only through its search-index excerpt in this pass. Pre-air schedule, broadcast catalogue, and player exposure remain separate.',
};

for (const row of sourceRows) addExact(sources, row, 'source');
for (const row of claimRows) addExact(claims, row, 'claim');
for (const row of memberRows) addExact(memberEvents, row, 'member event');
for (const row of eventRows) addExact(events, row, 'group event');
const oldMatrix = matrix.rows.find((row) => row.id === matrixRow.id);
if (oldMatrix && JSON.stringify(oldMatrix) !== JSON.stringify(matrixRow)) throw new Error('H154 exists with different contents');
if (!oldMatrix) {
  matrix.rows.push(matrixRow);
  matrix.counts.rows += 1;
  matrix.counts.checks += 1;
  matrix.counts.gap += 1;
}

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
const summary = {
  batch: 'H154', sources_added: sourceRows.length, source_ids: sourceRows.map((row) => row.id),
  claims_added: claimRows.length, claim_ids: claimRows.map((row) => row.id),
  group_events_added: eventRows.length, group_event_ids: eventRows.map((row) => row.id),
  member_event_rows_added: memberRows.length, member_event_ids: memberRows.map((row) => row.id),
  member_years_added: null, member_year_delta: 'pending coverage rebuild',
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_rows: memberEvents.length,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, research_only: true, runtime_changed: false,
};
write('output/r15-h154-apply-summary.json', summary);
console.log(JSON.stringify({batch:'H154',sources:sources.length,claims:claims.length,group_events:events.length,member_event_rows:memberEvents.length,matrix:matrix.counts}));
