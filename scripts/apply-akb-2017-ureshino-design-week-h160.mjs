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
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const priorIds = new Set(memberEvents.map((row) => row.member_id));
const memberRowsFrom = [
  ['akb-person:df6bee3be20f', '川原美咲'],
  ['akb-person:f9f0aa096778', '山田菜々美'],
  ['akb-person:47bff33f309c', '倉野尾成美'],
];
if (!memberRowsFrom.every(([id]) => priorIds.has(id))) throw new Error('H160 identity does not resolve to existing canonical member IDs');

const sourceIds = ['AKB15-S883', 'AKB15-S884', 'AKB15-S885'];
const claimIds = ['AKB15-C882', 'AKB15-C883', 'AKB15-C884'];
const noticeId = 'akb-2017-ureshino-design-week-scheduled-program';
const stageId = 'akb-2017-ureshino-otoha-festival-official-completed-report';
const paradeId = 'akb-2017-ureshino-pihyara-parade-official-completed-report';
const topicGroup = 'akb_2017_ureshino_design_week_team8_shared_appearance';
const members = memberRowsFrom.map(([id, name]) => ({ id, name }));

const sourceRows = [
  {
    id: sourceIds[0],
    title: '株式会社エイブル＆パートナーズ：嬉野デザインウィーク2017事前プレスリリース',
    url: 'https://pdf.irpocket.com/C3272/Rt66/tWR4/ME0V.pdf',
    published_at: '2017-11-10',
    publication_date_status: 'The directly opened sponsor release is dated November 10, 2017, one day before the two public events involving Team 8.',
    retrieved_at: '2026-10-28',
    source_level: 'B_event_sponsor_pre_event_release_directly_opened',
    observed_via: 'Sponsor press release for the 2017-11-10 through 12 Ureshino Design Week. It lists Otoha-sai at Ureshino Onsen Park on Nov. 11 from 13:00–17:00 as free, and the Ureshino Pihyara music parade from 17:00–17:30 from the park to Toyotama Hime Shrine as free, no advance reservation required, and day-of participation welcome. This is a planned schedule, not proof each planned activity occurred exactly as listed.',
    content_sensitivity: 'public event information; no personal data',
    rights_status: 'metadata_and_paraphrase_only; no photos, video or release text copied',
    claims: [claimIds[0]],
  },
  {
    id: sourceIds[1],
    title: 'AKB48 Team 8：〈嬉野デザインウィーク2017〉ダイジェスト動画公開中！',
    url: 'https://www.akb48team8.jp/news/kyushu/20180130-650159503286428.php',
    published_at: '2018-01-30',
    publication_date_status: 'The official Team 8 archive page is dated January 30, 2018 and reports back on the November 11, 2017 event.',
    retrieved_at: '2026-10-28',
    source_level: 'A_group_official_post_event_report_directly_opened',
    observed_via: 'Team 8’s retrospective says the event occurred on 2017-11-11, states that 佐賀県代表・川原美咲, 山田菜々美 and 倉野尾成美 appeared in both 「音話祭」 and 「ピーヒャラ」, and links an official digest video. The text confirms appearance, not individual lines, exact songs, clothing or player attendance.',
    content_sensitivity: 'official public event record; video content not transcribed or mirrored',
    rights_status: 'metadata_and_limited_paraphrase_only; linked video remains on its official platform',
    claims: [claimIds[1]],
  },
  {
    id: sourceIds[2],
    title: '嬉野市議会：平成29年第4回定例会市長挨拶（嬉野デザインウィーク2017実施回顧）',
    url: 'https://www.city.ureshino.lg.jp/var/rev0/0013/3917/201857152315.pdf',
    published_at: '2017-12-01',
    publication_date_status: 'The official council record identifies the regular session convened on December 1, 2017; the cited mayoral address retrospectively describes the November 10–12 event.',
    retrieved_at: '2026-10-28',
    source_level: 'A_municipal_official_council_record_post_event_directly_opened',
    observed_via: 'The mayor’s opening address says Ureshino Design Week 2017 was held November 10–12 and describes Otoha-sai at the park and a parade of kimono-clad performers making music through town. The city’s positive characterization of the three days is the mayor’s public summary, not an attendee survey; the passage does not name Team 8 members.',
    content_sensitivity: 'official municipal public record',
    rights_status: 'metadata_and_paraphrase_only; no PDF pages reproduced',
    claims: [claimIds[2]],
  },
];

const claimRows = [
  {
    id: claimIds[0],
    claim: '株式会社エイブル＆パートナーズ於2017-11-10發布嬉野デザインウィーク2017事前資料，列出「音話祭」預定11月11日13:00–17:00在嬉野温泉公園舉行、免費參加；「嬉野ピーヒャラ」預定17:00–17:30由公園走至豊玉姫神社，同為免費、免事前預約並歡迎當日參加。這是活動前公布的時間與參與方式，不等於玩家接觸、準時開始或所有細節實際照表完成。',
    source_ids: [sourceIds[0]],
    event_date: '2017-11-11',
    known_since: '2017-11-10',
    date_precision: 'The sponsor release is dated the day before the listed events; listed time and participation terms are prospective.',
    verification_status: 'Directly opened sponsor release; details are attributed to the pre-event document and are not treated as independent proof of completion.',
    claim_type: 'URESHINO_DESIGN_WEEK_2017_PRE_EVENT_PROGRAM_AND_ACCESS',
    module: 'REGIONAL_PUBLIC_CULTURAL_EVENT_AND_PARADE',
    sensitivity: 'normal',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Keep sponsor schedule distinct from later official after-event reports and individual player access.',
  },
  {
    id: claimIds[1],
    claim: 'AKB48 Team 8官方於2018-01-30回顧2017-11-11嬉野デザインウィーク，表示活動精華影片已公開，並記載佐賀縣代表川原美咲、兵庫縣代表山田菜々美、熊本縣代表倉野尾成美三人均出演「音話祭」及「ピーヒャラ」。官方文字支持三人參與兩項活動；沒有從影片推演個人演唱、對話、穿着、觀眾人數或玩家到場。',
    source_ids: [sourceIds[1]],
    event_date: '2017-11-11',
    known_since: '2018-01-30',
    date_precision: 'The official page is dated January 30, 2018 and identifies November 11, 2017 as the event date.',
    verification_status: 'Directly opened official Team 8 retrospective; the three named members are explicitly said to have appeared in both event components.',
    claim_type: 'TEAM8_URESHINO_DESIGN_WEEK_THREE_MEMBERS_POST_EVENT_APPEARANCE',
    module: 'TEAM8_SHARED_REGIONAL_CULTURAL_EVENT',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'One shared event topic for all three members; no invented member-specific dialogue or audience consensus.',
  },
  {
    id: claimIds[2],
    claim: '嬉野市議會2017年12月1日定例會紀錄所載市長開會發言，回顧11月10–12日舉辦嬉野デザインウィーク2017，並描述「音話祭」與和裝出演者沿街奏樂的「嬉野ピーヒャラ」。市長稱活動令三日充滿活力，是官方發言者的整體評價，不視為量化調查；此段沒有具名Team 8成員，也不證明玩家目擊。',
    source_ids: [sourceIds[2]],
    event_date: '2017-11-10',
    known_since: '2017-12-01',
    date_precision: 'The municipal record gives the event range as November 10–12 and was convened December 1, 2017.',
    verification_status: 'Directly opened official Ureshino City council PDF; retrospective account is attributed to the mayor’s address and contains no AKB member roster.',
    claim_type: 'URESHINO_MAYOR_COUNCIL_RETROSPECTIVE_EVENT_CONTEXT',
    module: 'REGIONAL_CULTURAL_EVENT_MUNICIPAL_CONTEXT',
    sensitivity: 'normal',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Attribute the city’s positive characterization to the mayor; do not infer surveyed audience sentiment.',
  },
];

const eventRows = [
  {
    id: noticeId,
    generation: null,
    group_relation: '協賛者於11月10日發布事前日程，列嬉野デザインウィーク中的「音話祭」與街區巡遊「嬉野ピーヒャラ」安排；此列記預定內容與免費／免預約條件，並非完成紀錄。',
    member_ids: [],
    member_names_ja: [],
    scheduled_member_ids: [],
    scheduled_member_names_ja: [],
    event_date: '2017-11-11',
    known_since: '2017-11-10',
    scheduled_event_date: '2017-11-11',
    kind: 'ureshino_design_week_pre_event_program_notice',
    source_ids: [sourceIds[0]],
    claim_ids: [claimIds[0]],
    verification_status: 'Directly opened sponsor release; event and access details are planned schedule only.',
    actual_attendance: 'No individual member or player attendance is inferred from the pre-event notice.',
    playability: 'research_only; discovery, regional distance, transport cost, work/school schedule, attendance, parade participation, and memories are not implemented',
    scope_note: 'The release lists a 13:00–17:00 music festival and a 17:00–17:30 public parade. “Free” and no advance reservation are event wording, not a guarantee of transport, sightline, arrival timing or personal participation.',
    related_event_ids: [stageId, paradeId],
  },
  {
    id: stageId,
    generation: null,
    group_relation: 'Team 8官方後續頁確認川原美咲、山田菜々美、倉野尾成美三人出演「音話祭」；市長開會發言亦回顧溫泉公園的佐賀與弘前音樂活動。沒有可靠來源列出三人的曲目或個別舞台動作。',
    member_ids: members.map((row) => row.id),
    member_names_ja: members.map((row) => row.name),
    scheduled_member_ids: [],
    scheduled_member_names_ja: [],
    event_date: '2017-11-11',
    known_since: '2018-01-30',
    kind: 'team8_ureshino_otoha_sai_official_post_event_report',
    source_ids: [sourceIds[0], sourceIds[1], sourceIds[2]],
    claim_ids: [claimIds[0], claimIds[1], claimIds[2]],
    verification_status: 'Official Team 8 retrospective directly names all three appearances; city council supplies separate municipal event context.',
    actual_attendance: 'The official group page confirms member participation; distinct audience size and player presence are not supplied.',
    playability: 'research_only; local awareness, travel, work/school leave, free entry and whether the player watched are unimplemented',
    scope_note: 'One shared Team 8 appearance topic. Do not infer individual songs, member dialogue, audience size, regional reach or player awareness.',
    related_event_ids: [noticeId, paradeId],
  },
  {
    id: paradeId,
    generation: null,
    group_relation: 'Team 8官方後續頁確認同三人出演「嬉野ピーヒャラ」；事前資料把它列為免預約、歡迎當日加入的街區音樂巡遊，嬉野市長後來回顧和裝出演者沿街奏樂。市長描述的是全體節目脈絡，不推成三人的服裝或演奏細節。',
    member_ids: members.map((row) => row.id),
    member_names_ja: members.map((row) => row.name),
    scheduled_member_ids: [],
    scheduled_member_names_ja: [],
    event_date: '2017-11-11',
    known_since: '2018-01-30',
    kind: 'team8_ureshino_pihyara_official_post_event_report',
    source_ids: [sourceIds[0], sourceIds[1], sourceIds[2]],
    claim_ids: [claimIds[0], claimIds[1], claimIds[2]],
    verification_status: 'Official Team 8 retrospective confirms the three named members appeared; the sponsor and city sources separately describe planned route/access and city-wide retrospective context.',
    actual_attendance: 'The official group source supports member appearance, not the number of participants or whether a specific player joined the parade.',
    playability: 'research_only; route access, transport, schedule, crowding, weather, ability to join and player memory are not implemented',
    scope_note: 'The no-reservation/day-of-welcome terms are prospective sponsor wording. No exact participation count, crowd condition, member costume, song performance or player participation is asserted.',
    related_event_ids: [noticeId, stageId],
  },
];

const memberRows = members.map((member) => ({
  id: 'akb15-member-h160-ureshino-' + member.id.replace(/[^A-Za-z0-9-]/g, '-'),
  generation: null,
  cohort: 'チーム8',
  member_id: member.id,
  member_name_ja: member.name,
  event_date: '2017-11-11',
  known_since: '2018-01-30',
  kind: 'officially_reported_team8_regional_music_festival_and_parade_appearance',
  topic_group: topicGroup,
  related_event_id: stageId,
  source_ids: [sourceIds[0], sourceIds[1], sourceIds[2]],
  claim_ids: [claimIds[0], claimIds[1], claimIds[2]],
  verification_status: 'The official Team 8 retrospective names this member among the three who appeared in both Otoha-sai and Ureshino Pihyara; sponsor schedule and city account provide separate event context.',
  content_sensitivity: 'official public event appearance; no private characterization or player relationship inferred',
  member_year_counted: true,
  research_target_tier: 'team8_shared_regional_culture_topic; one joint appearance across two linked activities, not an individual highlight quota',
  participation_role: 'The team-owned retrospective says this member appeared in both the music event and the town parade. It does not assign this person a solo, quote, outfit, instrument or separate role.',
  playability: 'research_only; no player awareness, home region, travel, cost, time-off, parade participation or memory is inferred; local visitor, casual passerby, distant viewer, later video discovery and no contact remain unimplemented alternatives',
  date_precision: 'Event date is November 11, 2017 in the Team 8 retrospective; the official page was published January 30, 2018.',
  scope_note: 'Count one shared Team 8 topic for both event components. No individual member highlight or fan consensus is asserted.',
}));

const matrixRow = {
  id: 'H160',
  subject: '2017嬉野デザインウィーク「音話祭／嬉野ピーヒャラ」與Team 8地域文化活動',
  year_range: '2017',
  claim_ids: claimIds,
  claim_source: pack + '/claims.json',
  research_status: 'Able & Partners’ November 10 release gives the planned Nov. 11 free music event and no-reservation/day-of-welcome parade schedule. Team 8’s January 2018 official retrospective names 川原美咲、山田菜々美、倉野尾成美 as appearing in both. Ureshino City’s December council record separately describes the completed festival and town parade; its positive characterization is the mayor’s summary, not a survey.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep sponsor schedule, Team 8 named after-event appearance and municipal retrospective context separate. The three members share one topic spanning the two linked activities. Treat free entry/no advance reservation as sponsor-published terms; never infer player location, travel, work/school leave, turnout, exact crowd conditions, individual member songs, clothing or quotes, or that every scheduled detail occurred. The city’s “lively” characterization belongs to the mayor’s address, not measured public consensus. Linked digest video is metadata-only and was not copied or transcribed. Research-only; runtime, save/replay and frozen 0.11 remain untouched.',
  evidence: [
    ...sourceIds.map((id) => pack + '/sources.json#' + id),
    ...claimIds.map((id) => pack + '/claims.json#' + id),
    ...[noticeId, stageId, paradeId].map((id) => pack + '/events.json#' + id),
    ...memberRows.map((row) => pack + '/member-events.json#' + row.id),
    'docs/research/akb-2017-ureshino-design-week-h160.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'A local public cultural program combines a scheduled music stage with a no-reservation town parade; research confirms three Team 8 appearances, not player participation or individual stage details.',
};

for (const row of sourceRows) addExact(sources, row, 'source');
for (const row of claimRows) addExact(claims, row, 'claim');
for (const row of eventRows) {
  const oldIndex = events.findIndex((entry) => entry.id === row.id);
  if (oldIndex >= 0) {
    if (!events[oldIndex].source_ids?.includes(sourceIds[0])) throw new Error(`Refusing to replace unrelated event ${row.id}`);
    events[oldIndex] = row;
  } else events.push(row);
}
for (let i = memberEvents.length - 1; i >= 0; i -= 1) {
  if (memberEvents[i].id.startsWith('akb15-member-h160-ureshino-')) {
    if (!memberEvents[i].source_ids?.includes(sourceIds[0])) throw new Error(`Refusing to replace unrelated member event ${memberEvents[i].id}`);
    memberEvents.splice(i, 1);
  }
}
for (const row of memberRows) addExact(memberEvents, row, 'member event');
const oldMatrix = matrix.rows.find((row) => row.id === matrixRow.id);
if (oldMatrix) {
  if (oldMatrix.runtime_status !== 'gap' || oldMatrix.claim_ids?.join('|') !== claimIds.join('|')) throw new Error('Refusing to replace an unrelated H160 matrix row');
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
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h160-apply-summary.json', {
  batch: 'H160',
  sources_added: sourceIds,
  claims_added: claimIds,
  group_events_added: eventRows.map((row) => row.id),
  member_event_rows_added: memberRows.map((row) => row.id),
  member_event_row_count_added: memberRows.length,
  counted_shared_member_topics: memberRows.length,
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
});
console.log(JSON.stringify({ batch: 'H160', sources: sources.length, claims: claims.length, group_events: events.length, member_event_rows: memberEvents.length, shared_members: members.map((row) => row.name), matrix: matrix.counts }));
