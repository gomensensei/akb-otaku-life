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

const lineup = [
  '坂口渚沙', '横山結衣', '谷川聖', '佐藤七海', '早坂つむぎ', '佐藤朱', '舞木香純', '岡部麟',
  '本田仁美', '清水麻璃亜', '小栗有以', '佐藤栞', '左伴彩佳', '横道侑里', '永野芹佳', '大西桃香',
].map((name) => ({ name, identity: roster(name) }));
const observedNames = new Set(['横山結衣', '谷川聖', '佐藤七海', '早坂つむぎ', '佐藤朱', '舞木香純']);
const observed = lineup.filter((row) => observedNames.has(row.name));
const scheduledOnly = lineup.filter((row) => !observedNames.has(row.name));
const sourceIds = ['AKB15-S877', 'AKB15-S878', 'AKB15-S879'];
const claimIds = ['AKB15-C876', 'AKB15-C877', 'AKB15-C878'];
const scheduleId = 'akb-2017-rakuten-team8-crimson-red-collaboration-scheduled';
const gameId = 'akb-2017-rakuten-softbank-match-final-score-context';
const reportId = 'akb-2017-rakuten-team8-collaboration-single-attendee-report';
const topicGroup = 'akb_2017_rakuten_team8_crimson_red_day';

const sourceRows = [
  {
    id: sourceIds[0],
    title: '東北楽天ゴールデンイーグルス官方：AKB48 Team 8聯動與參加名單公告',
    url: 'https://www.rakuteneagles.jp/news/detail/00000372.html',
    published_at: '2017-06-26',
    publication_date_status: 'The team-owned page is directly dated June 26, 2017.',
    retrieved_at: '2026-10-28',
    source_level: 'A_team_owned_event_notice_directly_opened',
    observed_via: 'The directly opened Rakuten Eagles notice dated 2017-06-26 lists 16 planned AKB48 Team 8 members for the July 1 Fukuoka SoftBank game at Kobo Park Miyagi. It announces planned pregame Rakuten.FM, a pregame stage, an inning-three stadium-MC attempt, a cheering stage, a postgame field mini-live, and a sticker rally. The notice says viewing the mini-live requires a game ticket or Smile Glico Park admission; its detailed schedule does not prove that each planned segment occurred or that every listed member appeared in each one.',
    content_sensitivity: 'public event schedule, named planned participants, and access rules; paraphrased; no photos or video copied',
    rights_status: 'metadata_and_paraphrase_only; no event images, audio, or video copied',
    claims: [claimIds[0]],
  },
  {
    id: sourceIds[1],
    title: '東北楽天ゴールデンイーグルス官方：2017-07-01比賽記分板',
    url: 'https://www.rakuteneagles.jp/gamelive/result/2017070101/',
    published_at: '2017-07-01',
    publication_date_status: 'The club-owned scoreboard is directly labelled 2017.07.01 and marks the game finished; no separate page-publication timestamp is exposed.',
    retrieved_at: '2026-10-28',
    source_level: 'A_team_owned_final_scoreboard_directly_opened',
    observed_via: 'The directly opened Rakuten Eagles result page labels the July 1 game at Kobo Park Miyagi finished and shows Rakuten 9, Fukuoka SoftBank 10, with an official attendance field of 26,383. This confirms the baseball game outcome only; it does not establish whether the separately scheduled Team 8 segments proceeded.',
    content_sensitivity: 'public sports score and club-reported attendance; not an independent count of unique eventgoers or AKB viewers',
    rights_status: 'metadata_and_paraphrase_only; no scorecard image copied',
    claims: [claimIds[1]],
  },
  {
    id: sourceIds[2],
    title: '2017-07-01一位到場者的楽天×Team 8活動記錄（個人觀察，節錄範圍已最小化）',
    url: 'https://morisakitaku.hatenablog.com/entry/2017/07/01/213520',
    published_at: '2017-07-01T21:35:00+09:00',
    publication_date_status: 'The directly opened Hatena Blog page displays a 2017-07-01 21:35 post timestamp.',
    retrieved_at: '2026-10-28',
    source_level: 'C_single_attendee_first_person_blog_directly_opened',
    observed_via: 'One public first-person attendee post says the author arrived at Kobo Park at 11:00 and describes the sticker rally, Rakuten.FM appearance, pregame stage, selected inning appearances, game, and postgame mini-live. It lists songs in the set and records the author’s personal reaction to the late-game crowd and result. This is one person’s account, not an organizer report, a complete transcript, or evidence of common fan sentiment. Only public event observations are retained; the author handle, images, and unrelated personal travel / interpersonal details are not reproduced in project narrative.',
    content_sensitivity: 'public first-person fan account; minimized to event observations; no author handle or images reproduced; privacy review required before public narrative reuse',
    rights_status: 'metadata_and_limited_paraphrase_only; no post images, complete text, or video copied',
    claims: [claimIds[2]],
  },
];

const claimRows = [
  {
    id: claimIds[0],
    claim: '東北楽天ゴールデンイーグルス2017-06-26官方公告為7月1日主場賽安排AKB48 Team 8聯動，列16名預定參加者，並預告公開電台、賽前舞台、第三局下半場MC挑戰、應援舞台、賽後場上迷你Live與貼紙拉力賽。公告稱觀賞賽後迷你Live須持當日棒球觀戰票或Smile Glico Park入園票；公告是預告與資格說明，不證明每個節目環節完成、每位成員逐項出場或玩家取得門票。',
    source_ids: [sourceIds[0]],
    event_date: '2017-07-01',
    known_since: '2017-06-26',
    date_precision: 'Official announcement published June 26 gives July 1 as the game date; segment-specific times are only provided where stated, and several remain approximate or conditional.',
    verification_status: 'club_owned_pre_event_notice_directly_opened; 16 planned names and listed event/access conditions verified as announcements; segment completion and actual per-member appearance unknown',
    claim_type: 'TEAM8_RAKUTEN_CRIMSON_RED_COLLABORATION_SCHEDULE',
    module: 'REGIONAL_LIVE_EVENT',
    sensitivity: 'normal',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Keep announced lineup and plan in scheduled fields; do not infer every segment occurred or that all 16 took part in each segment.',
  },
  {
    id: claimIds[1],
    claim: '楽天球團官方記分板將2017-07-01在Koboパーク宮城舉行的福岡ソフトバンク戦標為已結束，比分為東北楽天ゴールデンイーグルス9、福岡ソフトバンクホークス10，並列球團觀眾數26,383。這只能確認比賽結果與球團頁列出的進場數，不能證明Team 8所有聯動環節完成，也不能把觀眾數等同AKB觀眾或獨立個人數。',
    source_ids: [sourceIds[1]],
    event_date: '2017-07-01',
    known_since: '2017-07-01',
    date_precision: 'The official scoreboard labels the date and a finished result; it does not expose when the result page was first published.',
    verification_status: 'club_owned_scoreboard_directly_opened; finished game, venue, score, and club-reported attendance directly visible; separate collaboration-segment completion not established',
    claim_type: 'RAKUTEN_SOFTBANK_20170701_FINAL_SCORE_CONTEXT',
    module: 'SPORTS_EVENT',
    sensitivity: 'normal',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Attendance remains the club page’s reported count, not an estimate of unique Team 8 viewers.',
  },
  {
    id: claimIds[2],
    claim: '一篇2017-07-01 21:35刊出的公開到場者網誌記錄作者11時抵達、參與貼紙拉力賽，看到公開電台與賽前舞台，並在比賽中段記下横山結衣、谷川聖、佐藤七海、早坂つむぎ、佐藤朱、舞木香純於不同局數的應援出場；作者亦列出賽後迷你Live曲目並記錄個人觀感。這是一位到場者的有限觀察，可支持所記時刻的事件經歷，不等同官方全程紀錄、完整演出名單或粉絲普遍感受。作者帳號、圖片及與活動無關的私人旅程細節不納入遊戲內容。',
    source_ids: [sourceIds[2], sourceIds[1]],
    event_date: '2017-07-01',
    known_since: '2017-07-01',
    date_precision: 'The attendee post was timestamped 21:35 on July 1, 2017; the reported event sequence is the author’s own account.',
    verification_status: 'single_first_person_attendee_report_directly_opened; named inning appearances, public stage sequence, and setlist are attributed only to this observer; not independently corroborated as full roster/transcript',
    claim_type: 'TEAM8_RAKUTEN_COLLABORATION_SINGLE_ATTENDEE_OBSERVATION',
    module: 'FAN_EXPERIENCE_AND_LIVE_EVENT',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Personal fan reaction is one account’s perspective, not a collective claim; omit handle, photos, and unrelated personal or interpersonal details; privacy review required before public narrative reuse.',
  },
];

const scheduleEvent = {
  id: scheduleId,
  generation: null,
  group_relation: '楽天球團2017-06-26預告7月1日主場賽與Team 8聯動，列出16名預定參加者及公開電台、賽前舞台、場內應援、第三局MC挑戰、賽後迷你Live與貼紙拉力賽；票券門檻只按原公告所述。',
  member_ids: [],
  member_names_ja: [],
  scheduled_member_ids: lineup.map((row) => row.identity.id),
  scheduled_member_names_ja: lineup.map((row) => row.name),
  event_date: '2017-06-26',
  known_since: '2017-06-26',
  scheduled_event_date: '2017-07-01',
  kind: 'team8_rakuten_crimson_red_collaboration_pre_event_notice',
  source_ids: [sourceIds[0]],
  claim_ids: [claimIds[0]],
  verification_status: 'Directly opened club notice; this row records announcement, planned lineup and announced access conditions, not event-segment completion.',
  actual_attendance: 'No member is counted as having appeared from this notice alone; audience access or ticket purchase is unknown.',
  playability: 'research_only; ticket acquisition, transport, work/school schedule, event-segment completion, and player attendance are not implemented',
  scope_note: 'All 16 names remain scheduled-only in this row. A separate single-attendee account is used only for the six members it explicitly names at inning appearances; no full appearance roster is inferred.',
  related_event_ids: [gameId, reportId],
};

const gameEvent = {
  id: gameId,
  generation: null,
  group_relation: '楽天球團官方記分板確認7月1日Koboパーク宮城主場賽已完場；比分9比10及觀眾數26,383均按球團頁口徑。此為棒球賽背景，不證明Team 8聯動各環節完成。',
  member_ids: [],
  member_names_ja: [],
  scheduled_member_ids: [],
  scheduled_member_names_ja: [],
  event_date: '2017-07-01',
  known_since: '2017-07-01',
  kind: 'rakuten_softbank_game_official_final_score_context',
  source_ids: [sourceIds[1]],
  claim_ids: [claimIds[1]],
  verification_status: 'The club-owned scoreboard labels the game finished and lists score, venue and attendance; no Team 8 program status is inferred.',
  actual_attendance: 'The club page lists 26,383 at the baseball game; this is not an AKB audience count, unique-person estimate, or proof of an individual’s attendance.',
  playability: 'research_only; sports-fandom crossover, local broadcast access, player ticket purchase and event participation are not implemented',
  scope_note: 'A 9–10 sports result can supply historical tension in a future fictional encounter, while the outcome remains immutable and separate from player choice.',
  related_event_ids: [scheduleId, reportId],
};

const reportEvent = {
  id: reportId,
  generation: null,
  group_relation: '一位到場者的同日網誌記錄賽前公開節目、分局應援出場及賽後迷你Live；作者對球迷投入、比分和現場情緒的描述只代表其個人觀察。官方比分可與其賽果相對照，但官方未提供Team 8聯動的全程播後報告。',
  member_ids: observed.map((row) => row.identity.id),
  member_names_ja: observed.map((row) => row.name),
  scheduled_member_ids: scheduledOnly.map((row) => row.identity.id),
  scheduled_member_names_ja: scheduledOnly.map((row) => row.name),
  event_date: '2017-07-01',
  known_since: '2017-07-01',
  kind: 'team8_rakuten_collaboration_single_attendee_after_event_report',
  source_ids: [sourceIds[2], sourceIds[1], sourceIds[0]],
  claim_ids: [claimIds[1], claimIds[2]],
  verification_status: 'A directly opened single-attendee post describes the listed itinerary and six named inning appearances; the official club notice supplies the planned roster and the official scoreboard supplies the game result. This triangulation does not make the diary a full official cast or audience survey.',
  actual_attendance: 'The account reports its author arrived at 11:00 and saw the stated portions. It does not show that all scheduled members appeared, that every audience member experienced the same event, or that the player attended.',
  playability: 'research_only; location, ticket or park access, travel time, time off, sports interest, partial attendance, later reports, and player memory are design possibilities rather than implemented branches',
  scope_note: 'The post’s song list is a single attendee’s setlist note, not an official track list. The account’s phrase describing the event as a “神イベ” is an individual blog title, not a fandom consensus. Its author handle, images, and unrelated travel/interpersonal details are excluded.',
  related_event_ids: [scheduleId, gameId],
};

const memberRows = lineup.map((row) => {
  const saw = observedNames.has(row.name);
  const appearance = row.name === '横山結衣' || row.name === '谷川聖'
    ? 'One attendee account says the member appeared during the first inning’s bottom half.'
    : row.name === '佐藤七海' || row.name === '早坂つむぎ'
      ? 'One attendee account says the member appeared during the third inning’s bottom half.'
      : row.name === '佐藤朱' || row.name === '舞木香純'
        ? 'One attendee account says the member appeared during the fourth inning’s bottom half.'
        : 'The Rakuten notice lists the member among the 16 planned participants; the single attendee report does not name this member in a specific appearance.';
  return {
    id: 'akb15-member-h158-rakuten-team8-' + row.identity.id.replace(/[^A-Za-z0-9-]/g, '-'),
    generation: null,
    cohort: 'チーム8',
    member_id: row.identity.id,
    member_name_ja: row.name,
    event_date: '2017-07-01',
    known_since: saw ? '2017-07-01' : '2017-06-26',
    kind: saw ? 'single_attendee_reported_team8_inning_appearance' : 'scheduled_team8_regional_sports_collaboration_candidate',
    topic_group: topicGroup,
    related_event_id: reportId,
    source_ids: saw ? [sourceIds[0], sourceIds[1], sourceIds[2]] : [sourceIds[0]],
    claim_ids: saw ? [claimIds[0], claimIds[1], claimIds[2]] : [claimIds[0]],
    verification_status: saw
      ? 'One directly opened same-day attendee post names this member in a specific inning appearance. Treat the detail as one observer’s report; no official segment-by-segment cast log or independent confirmation was found.'
      : 'The club notice names this member as a planned participant, but this attendee account does not establish an individual appearance; keep scheduled-only and do not count as a completed member topic.',
    content_sensitivity: saw
      ? 'public performance observation, paraphrased and attributed to one attendee; no private characterization or player relationship inferred'
      : 'public pre-event lineup only; no completed individual participation or personal reaction inferred',
    member_year_counted: saw,
    research_target_tier: saw ? 'team8_shared_regional_sports_topic; one attendee report, no extra individual-highlight quota' : 'scheduled_only_candidate_not_counted_as_completed_topic',
    participation_role: appearance,
    playability: 'research_only; the source does not establish player location, ticket purchase, schedule fit, attendance, local reception, or memory; ignore, follow only the baseball game, attend part, or learn later are unimplemented design branches',
    date_precision: 'The official announcement schedules the collaboration for July 1. For the six named appearances, that date and inning come from a same-day individual attendee report; all other names remain scheduled only.',
    scope_note: saw
      ? 'Six named members share one event topic. The attendee’s subjective reaction is not generalized; no private fan or member details are used.'
      : 'Keep this person in the announced lineup only. The source does not establish a specific segment or completed appearance for this member.',
  };
});

const matrixRow = {
  id: 'H158',
  subject: '2017年Koboパーク宮城「クリムゾンレッド大作戦」與Team 8棒球場聯動',
  year_range: '2017',
  claim_ids: claimIds,
  claim_source: pack + '/claims.json',
  research_status: 'Rakuten Eagles pre-event notice directly opened: 16 planned names, multiple announced segment types and the mini-live access threshold. The club scoreboard confirms the baseball game ended 9–10 with club-reported attendance 26,383. One directly opened same-day attendee post describes parts of the program and names six members at inning appearances; this is individual eyewitness evidence, not an official complete performance log or common fan response.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Separate the June 26 plan, July 1 completed baseball match, and one attendee’s partial event-day account. Keep all 16 in the scheduled roster, but only the six names explicitly described in inning appearances may be counted as observed shared-topic candidates; the other ten remain scheduled-only. Record the club’s mini-live ticket/park-entry requirement as stated. Do not infer ticket cost, individual member appearance in every planned segment, audience identity, player attendance, view access, community consensus, or an official complete setlist. Minimize the public fan account: omit author handle, photos, travel/interpersonal details and verbatim passages, and require privacy review before public narrative reuse. All content remains research-only; runtime/save/replay and frozen 0.11 stay untouched.',
  evidence: [
    ...sourceIds.map((id) => pack + '/sources.json#' + id),
    ...claimIds.map((id) => pack + '/claims.json#' + id),
    ...[scheduleId, gameId, reportId].map((id) => pack + '/events.json#' + id),
    ...memberRows.map((row) => pack + '/member-events.json#' + row.id),
    'docs/research/akb-2017-rakuten-team8-collaboration-h158.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'One sports-fandom crossover and a single observer’s limited account. This is not a playable event or representative fan survey.',
};

for (const row of sourceRows) addExact(sources, row, 'source');
for (const row of claimRows) addExact(claims, row, 'claim');
for (const row of [scheduleEvent, gameEvent, reportEvent]) addExact(events, row, 'group event');
for (const row of memberRows) addExact(memberEvents, row, 'member event');
const oldMatrix = matrix.rows.find((row) => row.id === matrixRow.id);
if (oldMatrix && JSON.stringify(oldMatrix) !== JSON.stringify(matrixRow)) throw new Error('H158 exists with different contents');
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
write('output/r15-h158-apply-summary.json', {
  batch: 'H158',
  sources_added: sourceIds,
  claims_added: claimIds,
  group_events_added: [scheduleId, gameId, reportId],
  member_event_rows_added: memberRows.map((row) => row.id),
  member_event_row_count_added: memberRows.length,
  attendee_reported_member_rows: observed.length,
  scheduled_only_member_rows: scheduledOnly.length,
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
console.log(JSON.stringify({ batch: 'H158', sources: sources.length, claims: claims.length, group_events: events.length, member_event_rows: memberEvents.length, observed_member_rows: observed.length, scheduled_only_member_rows: scheduledOnly.length, matrix: matrix.counts }));
