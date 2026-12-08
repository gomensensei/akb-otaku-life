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
  { name: '吉川七瀬', role: '番組司會者；チバテレ摘要記錄她在一題回答後評論岡部麟。' },
  { name: '小栗有以', role: '第2集出演名單列名；摘要沒有提供獨立個人段落。' },
  { name: '髙橋彩音', role: '第2集出演名單列名；摘要沒有提供獨立個人段落。' },
  { name: '小田えりな', role: '第2集出演名單列名；摘要沒有提供獨立個人段落。' },
  { name: '岡部麟', role: 'チバテレ摘要記錄她成為一題「第8名」答案，並描述現場反應；不延伸為對其日常外貌的事實判斷。' },
  { name: '清水麻璃亜', role: 'チバテレ摘要記錄她在相關題目後補充岡部麟上課時的情況；只作節目內發言摘要。' },
  { name: '左伴彩佳', role: '第2集出演名單列名；摘要沒有提供獨立個人段落。' },
  { name: '本田仁美', role: '第2集出演名單列名；摘要沒有提供獨立個人段落。' },
  { name: '佐藤栞', role: '第2集出演名單列名；摘要沒有提供獨立個人段落。' },
].map((person) => ({ ...person, identity: roster(person.name) }));

const memberIds = cast.map((row) => row.identity.id);
const memberNames = cast.map((row) => row.name);
const sourceId = 'AKB15-S875';
const claimId = 'AKB15-C874';
const eventId = 'akb-2017-team8-kanto-hakusho-episode02-station-archive';
const topicGroup = 'akb_2017_kanto_hakusho_episode02_shared_quiz_program';

const sourceRow = {
  id: sourceId,
  title: 'チバテレ官方：『KANTO白書 バッチこーい！』第2集節目頁',
  url: 'https://www.chiba-tv.com/program/detail/1068/16417',
  published_at: '2017-10-22',
  publication_date_status: 'The station-owned archive page labels episode #02 as October 22, 2017; a separate archive-entry publication timestamp is not exposed.',
  retrieved_at: '2026-10-28',
  source_level: 'A_station_owned_episode_archive_directly_opened',
  observed_via: 'The directly opened Chiba TV episode page identifies #02 as 2017.10.22, gives the synopsis title 「第2回 バッチバチ！クイズ！正解は8番目」, describes a nine-member ranking quiz and a brief exchange attributed to 吉川七瀬, 岡部麟 (called りんちゃん in the synopsis), and 清水麻璃亜, then lists nine Team 8 cast members. This is the broadcaster’s episode metadata and editorial synopsis, not a full transcript, complete recording, independently verified off-air fact, or audience report.',
  content_sensitivity: 'public entertainment programme synopsis paraphrased; a playful on-air appearance-ranking topic is not generalized as a real-world appearance fact; no image or video copied',
  rights_status: 'metadata_and_paraphrase_only; episode video not accessed or reproduced',
  claims: [claimId],
};

const claimRow = {
  id: claimId,
  claim: 'チバテレ自家節目檔案將《AKB48チーム8のKANTO白書 バッチこーい！》第2集列作2017-10-22，標示企劃為「第2回 バッチバチ！クイズ！正解は8番目」，摘要描述九人順位問答，並將其中一次回答、吉川七瀬的評論及清水麻璃亜的補充說法連到岡部麟（摘要稱「りんちゃん」）；同頁列九名Team 8出演者。這是節目方對該集的摘要，不是逐字稿，不把問答當作成員日常外貌事實，也不證明玩家當年收訊或收看。',
  source_ids: [sourceId],
  event_date: '2017-10-22',
  known_since: '2017-10-22',
  date_precision: 'The station archive labels the episode with the date 2017-10-22; it does not expose a separate archive publication timestamp or independent broadcast log.',
  verification_status: 'station_owned_episode_archive_directly_opened; dated entry, episode synopsis, and nine listed cast members verified; individual reception unknown',
  claim_type: 'TEAM8_KANTO_HAKUSHO_EPISODE_02_STATION_ARCHIVE',
  module: 'GROUP_MEDIA_EVENT',
  sensitivity: 'normal',
  rights_status: 'metadata_and_paraphrase_only; episode video not accessed',
  content_review_status: 'station synopsis paraphrased and attributed; the quiz is not treated as a real-world appearance assessment, transcript, or audience response',
};

const memberRows = cast.map((person) => ({
  id: 'akb15-member-h156-kanto-hakusho-episode02-' + person.identity.id.replace(/[^A-Za-z0-9-]/g, '-'),
  generation: null,
  cohort: 'チーム8',
  member_id: person.identity.id,
  member_name_ja: person.name,
  event_date: '2017-10-22',
  known_since: '2017-10-22',
  kind: 'station_archived_team8_regional_variety_episode_02_participation',
  topic_group: topicGroup,
  related_event_id: eventId,
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'The Chiba TV episode #02 archive lists this member in the cast for its dated entry; any role beyond the station synopsis is not inferred.',
  content_sensitivity: 'public_group_broadcast_activity; paraphrased; no private motive or member-player relationship inferred',
  member_year_counted: true,
  research_target_tier: 'team8_shared_group_broadcast_topic; no extra individual_highlight quota imposed',
  participation_role: person.role,
  playability: 'research_only; household reception, channel plan, actual transmission details, schedule fit, recording/replay, and player viewing remain unknown; later access to the archive is not 2017 firsthand exposure',
  date_precision: 'Chiba TV station archive labels the episode 2017-10-22; personal exposure date is unknown.',
  scope_note: 'All nine listed members share one episode topic. Only the three members named in the station synopsis receive synopsis-level role descriptions; no extra personal scene is generated for the other six, and the appearance-ranking game is not treated as a real-world fact.',
}));

const eventRow = {
  id: eventId,
  generation: null,
  group_relation: 'チバテレ官方第2集檔案記錄一個「正解は8番目」順位問答企劃，並摘要列出相關節目內互動；同頁列出九名Team 8出演者。這是與首集不同的單集群體題材。',
  member_ids: memberIds,
  member_names_ja: memberNames,
  scheduled_member_ids: [],
  scheduled_member_names_ja: [],
  event_date: '2017-10-22',
  known_since: '2017-10-22',
  kind: 'team8_kanto_hakusho_episode02_station_archive_record',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'The station-owned archive directly identifies the dated #02 entry, synopsis, and nine Team 8 cast names; archive-entry publication timestamp, independent broadcast log, and viewer access are not exposed.',
  actual_attendance: 'The archive identifies a dated episode and cast. It is not evidence of individual household reception, player viewing, recording, or replay.',
  playability: 'research_only; regional broadcast, channel access, scheduling, memory, and player exposure are not implemented',
  scope_note: 'One shared episode topic for nine listed members. The station synopsis is paraphrased and attributed; its appearance-ranking game is not a fact about any member outside the programme. Only 吉川七瀬, 岡部麟, and 清水麻璃亜 have roles explicitly described in the synopsis; no additional solo highlights are invented.',
  related_event_ids: ['akb-2017-team8-kanto-hakusho-episode01-first-broadcast'],
};

const matrixRow = {
  id: 'H156',
  subject: '2017年チバテレ《KANTO白書 バッチこーい！》第2集「正解は8番目」',
  year_range: '2017',
  claim_ids: [claimId],
  claim_source: pack + '/claims.json',
  research_status: 'Chiba TV station-owned #02 archive directly opened; it labels the episode 2017-10-22, supplies a paraphrasable quiz synopsis, and lists nine Team 8 cast members. It is broadcaster metadata, not a transcript or household-access report.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Count one separate shared episode topic for the nine station-listed members. Preserve the station synopsis as attributed programme content: only 吉川七瀬, 岡部麟, and 清水麻璃亜 receive its named roles. Do not generalize the appearance-ranking quiz into real-world appearance facts or infer private character, audience response, household reception, personal viewing, recording, or replay. All content remains research-only; runtime/save/replay and frozen 0.11 stay untouched.',
  evidence: [
    pack + '/sources.json#' + sourceId,
    pack + '/claims.json#' + claimId,
    pack + '/events.json#' + eventId,
    ...memberRows.map((row) => pack + '/member-events.json#' + row.id),
    'docs/research/akb-2017-kanto-hakusho-episode02-h156.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only shared Team 8 regional programme topic. Station archive date, synopsis, and cast list are direct; archive publication time and individual exposure remain unknown.',
};

addExact(sources, sourceRow, 'source');
addExact(claims, claimRow, 'claim');
addExact(events, eventRow, 'group event');
for (const row of memberRows) addExact(memberEvents, row, 'member event');
const oldMatrix = matrix.rows.find((row) => row.id === matrixRow.id);
if (oldMatrix && JSON.stringify(oldMatrix) !== JSON.stringify(matrixRow)) throw new Error('H156 exists with different contents');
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
  batch: 'H156',
  source_added: sourceRow.id,
  claim_added: claimRow.id,
  group_event_added: eventRow.id,
  member_event_rows_added: memberRows.map((row) => row.id),
  member_event_row_count_added: memberRows.length,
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
write('output/r15-h156-apply-summary.json', summary);
console.log(JSON.stringify({ batch: 'H156', sources: sources.length, claims: claims.length, group_events: events.length, member_event_rows: memberEvents.length, matrix: matrix.counts }));
