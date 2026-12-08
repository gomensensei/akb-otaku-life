import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const people = read('data/research/2026-10-25-member-chronology/staged-members.json');
const before = { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length };
const expected = { sources: 990, claims: 996, events: 824, memberEvents: 3122 };
if (Object.keys(expected).some((key) => before[key] !== expected[key])) throw new Error(`H191 base changed: ${JSON.stringify(before)}`);
if (matrix.rows.some((row) => row.id === 'H191')) throw new Error('H191 already exists; refusing duplicate application');
for (let n = 991; n <= 995; n++) if (sources.some((row) => row.id === `AKB15-S${n}`)) throw new Error(`Source already exists: AKB15-S${n}`);
for (let n = 997; n <= 1002; n++) if (claims.some((row) => row.id === `AKB15-C${n}`)) throw new Error(`Claim already exists: AKB15-C${n}`);

const sourceByName = new Map(people.map((person) => [person.name_ja.normalize('NFKC').replace(/\s/gu, ''), person]));
const memberId = (name) => {
  const person = sourceByName.get(name.normalize('NFKC').replace(/\s/gu, ''));
  if (!person) throw new Error(`Missing canonical identity for sourced participant ${name}`);
  return person.id;
};
const trio = ['高橋みなみ', '小嶋陽菜', '峯岸みなみ'];
const namedMembers = [...trio, '大島優子'];
const existingTopics = new Set(memberEvents.map((row) => `${row.member_id}|${row.topic_group}`));
const newMemberRows = [];

const sourcesAdded = [
  {
    id: 'AKB15-S991', title: 'ORICON同期報道：AKB48劇場8周年特別公演與Lady Gaga影像祝賀',
    url: 'https://www.oricon.co.jp/news/2031743/full/', published_at: '2013-12-08T19:14:00+09:00',
    publication_date_status: 'Contemporaneous ORICON article is timestamped 2013-12-08 19:14 JST; a later page update is separately displayed.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_event_report',
    observed_via: 'Directly opened the complete ORICON article. It reports the completed December 8 eighth-anniversary performance, 76 regular members plus 10 trainees, a sequence of team songs and songs presented by generation from 15th to 1st, the first-generation trio of 高橋みなみ／小嶋陽菜／峯岸みなみ performing「ハート・エレキ 3人ver」, 峯岸みなみ performing a「剛力ダンス」in the bridge, and Lady Gaga sending a congratulatory video with a blown kiss and short message. It reports「桜の花びらたち」as the final song. It does not provide a complete 86-person attendance roster, ticket odds, or any individual fan’s access/viewing.',
    content_sensitivity: 'public group performance and attributed public member activity', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C997','AKB15-C998','AKB15-C999'],
  },
  {
    id: 'AKB15-S992', title: 'HKT48 Mobile官方保存頁：AKB48劇場8周年公演時間、參演總數與大堂入場規則',
    url: 'https://sp.hkt48.jp/qschedule_detail?sche_id=386', published_at: null,
    publication_date_status: 'Official schedule archive exposes the event date and terms but not the original posting time; do not treat its current page timestamp as original announcement time.',
    retrieved_at: '2026-10-29', source_level: 'A_official_archived_schedule_and_access_rules',
    observed_via: 'Directly opened the HKT48 Mobile schedule page. It lists a 17:00 planned start, AKB48 76 members and 10 trainees, says 内山奈月 would not appear for school reasons, disallows 100MVP entry, and restricts lobby admission to ticket winners, cancellation-wait winners and selected monitor-viewing applicants. It says monitor viewers were re-lotteried from people who had applied through the general, family/couple, or women/junior categories and were not awarded tickets or cancellation-wait admission. Original publication time and individual eligibility are unknown.',
    content_sensitivity: 'public schedule and ticket-access rules', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C997','AKB15-C1000','AKB15-C1001'],
  },
  {
    id: 'AKB15-S993', title: 'マイナビニュース同期報道：八周年的期別曲目、全員謝辭與櫻花終曲',
    url: 'https://news.mynavi.jp/article/20131209-a220/', published_at: '2013-12-09T13:30:00+09:00',
    publication_date_status: 'Contemporaneous report is timestamped 2013-12-09 13:30 JST.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_event_and_member_quote_report',
    observed_via: 'Directly opened the full Mynavi report. It confirms 86 participants (76 regular members and 10 trainees), identifies 内山奈月 as absent for school, describes cohort-by-cohort performances and the 1st-generation trio, and attributes to 大島優子 the public description of「桜の花びらたち」as the group’s beginning song. It also describes the Lady Gaga congratulatory video. This is a reporter-attributed public statement, not evidence of a private relationship or unanimous audience feeling.',
    content_sensitivity: 'public group performance and attributed public statement', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C997','AKB15-C998','AKB15-C999'],
  },
  {
    id: 'AKB15-S994', title: 'AKB48 Official Blog：2013年12月前半劇場公演予定表',
    url: 'https://ameblo.jp/akihabara48/entry-11694693276.html', published_at: null,
    publication_date_status: 'Official schedule page presents December 1–15 plans; its original posting timestamp was not visible in the accessed page.',
    retrieved_at: '2026-10-29', source_level: 'A_official_pre_event_schedule',
    observed_via: 'Directly opened the AKB48 Official Blog schedule. It lists the December 8 eighth-anniversary performance as planned for 18:00 and warns that start times could change. The HKT48 Mobile archive lists 17:00; neither schedule page establishes the final start time, and ORICON’s completed-event report does not state one.',
    content_sensitivity: 'public planned schedule', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1001'],
  },
  {
    id: 'AKB15-S995', title: 'AKB48官方公告：2021年劇場周年公演DMM復刻配信方案',
    url: 'https://www.akb48.co.jp/news/detailpage/81567930', published_at: '2021-11-30',
    publication_date_status: 'Official notice dated 2021-11-30; the listed package ran from 18:00 JST that day through 23:59 on 2021-12-12.',
    retrieved_at: '2026-10-29', source_level: 'A_official_later_archive_access_notice',
    observed_via: 'Directly opened the official AKB48 notice for the 16th-anniversary revival package. It lists the 2013-12-08 eighth-anniversary performance among past recordings available from 2021-11-30 18:00 through 2021-12-12 23:59, requires an AKB48 LIVE!! ON DEMAND monthly all-you-can-watch membership, and says there was no individual single-title purchase. This proves a later offered access route, not that any particular fan subscribed, watched, or could use the service in their region.',
    content_sensitivity: 'public historical streaming offer and paid access terms', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1002'],
  },
];

const claimsAdded = [
  {
    id: 'AKB15-C997', claim: 'AKB48劇場8周年特別公演於2013-12-08在秋葉原劇場舉行；ORICON與翌日マイナビ報道稱76名正規成員及10名研究生、共86名出演。官方HKT48 Mobile日程另註明內山奈月因學業未出演。同期ORICON沒有列全86人名單；不以其他年份或不同場次cast補全，也不推定玩家到場。',
    source_ids: ['AKB15-S991','AKB15-S992','AKB15-S993'], event_date: '2013-12-08', known_since: '2013-12-08T19:14:00+09:00',
    date_precision: 'Completed event is reported by ORICON at 19:14 JST on December 8; official archived schedule pages do not expose their original posting times.',
    verification_status: 'same_day_media_and_official_schedule_confirm_date_and_86_total; complete_performed_name_roster_not_collected', claim_type: '2013_AKB_THEATER_EIGHTH_ANNIVERSARY_PERFORMANCE', module: 'THEATER_ANNIVERSARY_AND_GENERATIONAL_MEMORY', sensitivity: 'public performance roster count', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not infer all attendees, ticket odds, fan sentiment or member-level reactions from a reported group total; allow no exposure or later discovery.',
  },
  {
    id: 'AKB15-C998', claim: '同期報道所列曲序先由Team A/K/B/4及正規成員演唱，接續15期至1期各以期別曲目登場，最後以「桜の花びらたち」全員合唱。マイナビ把該曲的「起點」說法歸於大島優子；這是報道中的公開發言。歷史曲目可令資深粉絲回想不同時期，也可成為新飯第一次認識舊曲的入口，但兩種感受都不是全體粉絲史實。',
    source_ids: ['AKB15-S991','AKB15-S993'], event_date: '2013-12-08', known_since: '2013-12-08T19:14:00+09:00',
    date_precision: 'ORICON report timestamped 2013-12-08 19:14 JST lists the performed set; Mynavi published its attributed Oshima statement on December 9.',
    verification_status: 'contemporaneous_setlist_and_attributed_public_statement; individual audience_memory_not_inferred', claim_type: '2013_EIGHTH_ANNIVERSARY_COHORT_RELAY_AND_SAKURA_FINALE', module: 'MULTI_GENERATION_SONG_MEMORY', sensitivity: 'public setlist and attributed member statement', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Store Japanese song titles as printed. Do not copy lyrics or portray any fan response as universal.',
  },
  {
    id: 'AKB15-C999', claim: 'ORICON與マイナビ報道均指高橋みなみ、小嶋陽菜、峯岸みなみ三位1期生演唱「ハート・エレキ 3人ver」；ORICON記峯岸於間奏表演「剛力ダンス」，高橋隨後跟上。其後播放Lady Gaga的八周年祝福VTR，包含飛吻與短句。這些是具來源的公開舞台內容，不表示三人真實私下性格或觀眾一致反應。',
    source_ids: ['AKB15-S991','AKB15-S993'], event_date: '2013-12-08', known_since: '2013-12-08T19:14:00+09:00',
    date_precision: 'Named performance and video message are described in ORICON’s December 8 19:14 report and Mynavi’s December 9 report.',
    verification_status: 'two_contemporaneous_named_event_reports; paraphrased_without_unnecessary_long_quote', claim_type: '2013_EIGHTH_ANNIVERSARY_FIRST_GENERATION_AND_GAGA_VIDEO', module: 'PUBLIC_MEMBER_MOMENT_AND_SURPRISE_MEDIA_EVENT', sensitivity: 'public performance detail', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'No simulated private message from a named member to the player; Gaga’s video is a public group message.',
  },
  {
    id: 'AKB15-C1000', claim: 'HKT48 Mobile保存的官方日程記2013-12-08「100MVP入場」不可用，當日大堂只向公演中選者、取消等待中選者，以及經一般／家庭情侶／女性中學生申請後再抽中的monitor觀覽者開放。這提供多條不同門檻，但沒有申請母數、中選率、票價、海外資格或玩家申請結果。',
    source_ids: ['AKB15-S992'], event_date: '2013-12-08', known_since: null,
    date_precision: 'Official archived page records the event-date conditions; original announcement/publication time is not shown.',
    verification_status: 'official_archived_access_conditions; odds_price_and_individual_outcomes_unknown', claim_type: '2013_EIGHTH_ANNIVERSARY_RESTRICTED_LOBBY_AND_MONITOR_LOTTERY', module: 'EVENT_ACCESS_AND_LIFE_CONSTRAINTS', sensitivity: 'public ticket and venue access rules', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not create guaranteed admission or assume the player can reach the venue; applying, missing the lottery and later viewing remain separate routes.',
  },
  {
    id: 'AKB15-C1001', claim: 'AKB48 Official Blog預定表列2013-12-08周年公演18:00並說時間可能變更；HKT48 Mobile官方保存頁列17:00。ORICON的完演報道未記實際開演時刻，故現有來源只支持官方時間資料有差異，實際開演時間unknown，不自行選定其中一項或用粉絲紀錄覆蓋。',
    source_ids: ['AKB15-S992','AKB15-S994'], event_date: '2013-12-08', known_since: null,
    date_precision: 'Both official schedule pages lack an exposed original posting timestamp; the completed-event report does not establish actual start time.',
    verification_status: 'two_official_schedule_pages_conflict_17_vs_18; actual_start_time_unresolved', claim_type: '2013_EIGHTH_ANNIVERSARY_SCHEDULE_TIME_DISCREPANCY', module: 'SCHEDULE_CHANGE_AND_EVENT_KNOWABILITY', sensitivity: 'public schedule discrepancy', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep planned times distinct from completed-event timing; do not fabricate an on-time arrival consequence.',
  },
  {
    id: 'AKB15-C1002', claim: 'AKB48官方於2021-11-30公告，2013-12-08的劇場八周年特別公演會在11月30日18:00至12月12日23:59納入DMM周年復刻配信；需AKB48 LIVE!! ON DEMAND月額見放題會員，不提供單件購買。這是一條晚八年的付費回看入口，不證明特定觀眾曾訂閱或觀看。',
    source_ids: ['AKB15-S995'], event_date: '2021-11-30/2021-12-12', known_since: '2021-11-30',
    date_precision: 'Official notice dated November 30 lists the revival window ending December 12 23:59 JST; exact personal viewing is unknown.',
    verification_status: 'official_later_revival_offer_and_monthly_access_terms; no_individual_viewing_inferred', claim_type: '2021_AKB_EIGHTH_ANNIVERSARY_DMM_REVIVAL_WINDOW', module: 'DELAYED_ARCHIVE_AND_RETURNING_FAN_ACCESS', sensitivity: 'public paid archive offer', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Paid archive is optional; do not make membership or spending a success condition and do not assume regional service access.',
  },
];

const addedEventIds = [];
const addEvent = (row) => {
  if (events.some((existing) => existing.id === row.id)) throw new Error(`Duplicate event ${row.id}`);
  events.push({ generation: null, member_ids: [], member_names_ja: [], actual_attendance: 'A contemporaneous source reports the event or access rule; individual fan attendance, admission, viewing and response are not inferred.', playability: 'research_only; characters may follow the local theater, a schedule lottery, media news, a later archive, other interests, no-access or no-encounter paths. No mandatory purchase, attendance or emotional response.', ...row });
  addedEventIds.push(row.id);
};
const mainEventId = 'akb-2013-theater-8th-anniversary-performance-2013-12-08';
const trioIds = trio.map(memberId);
const namedIds = namedMembers.map(memberId);

addEvent({ id: mainEventId, group_relation: 'The eighth-anniversary special performance assembled 76 regular members and 10 trainees, moved from team songs through songs associated with cohorts from 15th to 1st, and closed with「桜の花びらたち」. A video message from Lady Gaga followed the three named first-generation performers.', event_date: '2013-12-08', known_since: '2013-12-08T19:14:00+09:00', kind: 'theater_anniversary_generational_relay_and_gaga_video', source_ids: ['AKB15-S991','AKB15-S993'], claim_ids: ['AKB15-C997','AKB15-C998','AKB15-C999'], verification_status: 'completed_performance_reported_same_day; 86 total confirmed; full cast names not reconstructed', member_ids: namedIds, member_names_ja: namedMembers, actual_attendance: 'ORICON and Mynavi report 86 performers in total; this batch maps only the four named participants needed for separately sourced public details and does not claim those four are a complete cast. ORICON reports the video message and setlist; ticket odds and fan access are unknown.', scope_note: 'A sequence of generation-linked songs creates possible different memories for long-time and newer fans; reactions are fictional player paths, not a universal fan response. No full attendance roster is inferred.' });
addEvent({ id: 'akb-2013-theater-8th-anniversary-schedule-and-lobby-access-2013-12-08', group_relation: 'Official schedule pages provide different planned start times and describe restricted lobby access with lottery routes; the completed-event start time remains unresolved.', event_date: '2013-12-08', known_since: null, kind: 'anniversary_schedule_discrepancy_and_lobby_access', source_ids: ['AKB15-S992','AKB15-S994'], claim_ids: ['AKB15-C1000','AKB15-C1001'], verification_status: 'two_official_schedule_archives_disagree_on_planned_start_time; actual_start_time_unknown', actual_attendance: 'Only designated ticket winners, cancellation-wait winners and selected monitor viewers were described as eligible for lobby entry; no individual outcome, entry capacity or general walk-in access is shown.', related_event_ids: [mainEventId], scope_note: 'Preserve the 17:00 versus 18:00 planned-time discrepancy. No missed-event penalty, travel, ticket win or player attendance is assumed.' });
addEvent({ id: 'akb-2021-theater-8th-anniversary-dmm-revival-2021-11-30', group_relation: 'The 2013 theater anniversary became available again during an official paid monthly DMM revival window eight years later.', event_date: '2021-11-30/2021-12-12', known_since: '2021-11-30', kind: 'theater_anniversary_later_paid_revival_window', source_ids: ['AKB15-S995'], claim_ids: ['AKB15-C1002'], verification_status: 'official_offer_window_and_membership_terms_reported; personal access_or_viewing_unknown', actual_attendance: 'This is a later archive offer, not proof that a particular fan had an account or watched.', related_event_ids: [mainEventId], scope_note: 'The offer may enable a later discovery or revisit only if the character’s finances, device and region permit; skipping it remains valid.' });

const rowDefs = [
  ...trio.map((name) => ({ name, cohort: '1期', generation: 1, topic: '2013_akb_theater_8th_anniversary_first_gen_trio', kind: 'member_named_in_first_generation_anniversary_performance', role: 'Named 1st-generation performer of「ハート・エレキ 3人ver」', claimIds: ['AKB15-C999'], scope: 'ORICON identifies this member in the three-person unit; only that unit is recorded, not a complete performance history or player interaction.' })),
  { name: '峯岸みなみ', cohort: '1期', generation: 1, topic: '2013_akb_theater_8th_anniversary_minegishi_dance_detail', kind: 'member_publicly_reported_dance_detail', role: 'ORICON reports her「剛力ダンス」during the bridge of the unit performance.', claimIds: ['AKB15-C999'], scope: 'This is a sourced public stage detail. Do not extrapolate it into private personality, universal audience reaction or a member-to-player interaction.' },
  { name: '大島優子', cohort: '2期', generation: 2, topic: '2013_akb_theater_8th_anniversary_oshima_sakura_statement', kind: 'member_attributed_public_statement_about_group_song', role: 'Mynavi attributes to her the public description of「桜の花びらたち」as the group’s beginning song.', claimIds: ['AKB15-C998'], scope: 'Public statement reported the following day; paraphrase attribution and do not imply every fan shared the same memory.' },
];
for (const def of rowDefs) {
  const id = memberId(def.name);
  if (existingTopics.has(`${id}|${def.topic}`)) throw new Error(`Duplicate member topic ${def.name} ${def.topic}`);
  const knownSince = def.name === '大島優子' ? '2013-12-09T13:30:00+09:00' : '2013-12-08T19:14:00+09:00';
  const sourceIds = def.name === '大島優子' ? ['AKB15-S993'] : ['AKB15-S991'];
  const eventDate = '2013-12-08';
  const row = {
    id: `akb15-member-h191-${def.topic}-${id.replace(/^akb-person:/, '')}`,
    generation: def.generation, cohort: def.cohort, member_id: id, member_name_ja: def.name,
    event_date: eventDate, known_since: knownSince, kind: def.kind, topic_group: def.topic,
    related_event_id: mainEventId, source_ids: sourceIds, claim_ids: def.claimIds,
    verification_status: def.name === '大島優子' ? 'Mynavi contemporaneous report attributes this public statement to her; no private intent is inferred.' : 'ORICON contemporaneous event report names this performer and the public stage detail; no private dialogue is inferred.',
    content_sensitivity: 'public group performance and attributed public stage detail; no private relationship inferred',
    member_year_counted: true,
    research_target_tier: 'One source-backed public event topic; member-level moments are recorded only where the report names them, with no quota-filled event invented.',
    participation_role: def.role,
    playability: 'research_only; a character may know this from live attendance, contemporaneous media, a later paid archive, other interests, or no encounter. No player presence or reaction is inferred.',
    date_precision: def.name === '大島優子' ? 'Event dated 2013-12-08; this public statement is documented in a report published 2013-12-09 13:30 JST.' : 'Event and named performance are documented in the ORICON report published 2013-12-08 19:14 JST.',
    scope_note: def.scope,
  };
  memberEvents.push(row);
  newMemberRows.push(row);
  existingTopics.add(`${id}|${def.topic}`);
}

if (sourcesAdded.length !== 5 || claimsAdded.length !== 6 || addedEventIds.length !== 3 || newMemberRows.length !== 5 || namedIds.length !== 4) throw new Error('H191 expected counts changed');
const historyRow = {
  id: 'H191', subject: '2013年AKB48劇場8周年：期別曲目接力、Lady Gaga影像祝賀與延後回看', year_range: '2013–2021',
  claim_ids: claimsAdded.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'Contemporaneous ORICON and Mynavi reports confirm the 2013-12-08 event, 86-person total, cohort-linked setlist, first-generation trio and Lady Gaga video message; HKT48 Mobile and AKB Official Blog schedules disagree on planned start time (17:00 vs 18:00), and the actual start remains unknown. Official access rules describe a restricted lobby/monitor lottery. An official 2021 notice later offered a paid monthly DMM replay window. Five named participant-topic rows are evidence-scoped; the full 86-name actual roster is not reconstructed.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep group evidence distinct from invented fan scenarios. Preserve the reported 86 total, but do not fill the full roster from other events. Retain Japanese setlist titles. Keep the 17:00/18:00 schedule discrepancy and actual start unknown; do not use a fan log to erase the conflict. Apply the official lobby and monitor lottery conditions without inventing odds, prices, or walk-in access. Attribute the Lady Gaga video and the named Minegishi/Oshima details to reports; no private relationship or universal fan emotion. Treat the 2021 monthly DMM archive as a later optional paid path, not proof of viewing or access. Research-only; no runtime, save/replay or playthrough integration.',
  evidence: [
    ...sourcesAdded.map((row) => `${pack}/sources.json#${row.id}`),
    ...claimsAdded.map((row) => `${pack}/claims.json#${row.id}`),
    ...addedEventIds.map((id) => `${pack}/events.json#${id}`),
    ...newMemberRows.map((row) => `${pack}/member-events.json#${row.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds five sources, six claims, three group events and five named public-event topic rows for four members; no full cast reconstruction, no new membership interval, no player access outcome, runtime, save, replay or gameplay verification.',
};
matrix.rows.push(historyRow);
matrix.rows.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

const report = `# H191 — 2013年AKB48劇場8周年：期別曲目接力、驚喜影像與延後回看\n\n**狀態：research-only。** 本批只增研究資料、來源索引與驗收；沒有改runtime、存檔或replay，沒有遊戲實玩證據。0.11凍結保持不變。所有玩家分支都是原創遭遇草稿，與事件史實分開。\n\n## 可核實的史實\n\n- **2013年12月8日，八周年特別公演。** 同期ORICON稱正規成員76人、研究生10人合計86人出演；HKT48 Mobile也存有相同總數並寫明內山奈月因學業未演出。這個批次沒有重建完整86人名冊，不以其他年份或不同場次補位。\n- **由新到舊的期別歌目。** 報道列出各Team曲目後，節目再由15期逐期往1期演唱；包括「君の瞳はプラネタリウム」、「君だけに9！9！9！」等，最後全員演唱「桜の花びらたち」。Mynavi把大島優子稱此曲為團體起點的話歸因於她；這是公開報道，不宣稱所有粉絲都有同一回憶。\n- **一段三人舞台接一則影像祝賀。** ORICON報道高橋みなみ、小嶋陽菜、峯岸みなみ三位1期生演唱「ハート・エレキ 3人ver」；峯岸在間奏跳「剛力ダンス」，高橋跟上。之後螢幕播放Lady Gaga的八周年祝賀短片與飛吻。這些均是公開舞台內容，不延伸為真實成員私下面對玩家的反應。\n- **開演時間存在官方資料差異。** AKB48 Official Blog預定表寫18:00，HKT48 Mobile官方保存頁寫17:00；兩頁原始公告時間均未顯示，ORICON完演報道亦沒有給實際開演時間。故實際時間維持unknown，不能把其中一個預定時間當成確定開演。\n- **劇場大堂不是自由進出。** HKT48 Mobile記載當日不可使用100MVP入場；大堂只向公演中選、取消等待中選及再次抽籤選出的monitor觀覽者開放。monitor抽籤對象限於曾經一般／家庭情侶／女性中學生枠申請但沒有取得演出或取消等待席位的人。沒有公布抽選率、申請數、票價或個人結果。\n- **八年後有付費回看窗口。** AKB官方2021公告列出2013年公演於2021-11-30 18:00至12-12 23:59納入DMM周年復刻配信；需月額見放題會員，沒有單件購買。這只證明曾有一條較晚的付費回看路徑，不證明任何角色有會員、服務可用或實際觀看。\n\n## 玩家遭遇草稿（尚未進runtime）\n\n1. 秋葉原附近的學生或上班者看到周年消息：角色可以申請適用票種、再抽大堂monitor席、因課表／班表不申請、抽選落空，或只是看翌日報道。時間差未解，分支不把遲到寫成角色失誤。\n2. 老飯聽見不同期別輪流唱歌，可能辨認出自己第一次接觸AKB時熟悉的歌；新飯也可能第一次注意「桜の花びらたち」或其中一個期別。角色可有自己的感受，資料不預設全場哭泣、懷舊或一致反應。\n3. 住在遠方的玩家不一定能去劇場。八年後，若符合當時服務與預算條件，可看付費DMM回放；也可以只看摘要、沒有會員、錯過窗口或完全不接觸。\n4. 依成員工作記錄有名有據的演出與公開舞台細節：三位1期生共享一個單位題材，峯岸的舞蹈細節另列，大島的公開說法按隔日報道記錄。其餘未逐人核實名單以團體事件共用，不硬造個人場面。\n\n## 驗收與缺口\n\n- 新增5來源、6主張、3個團體事件與5筆具名成員topic；涉及高橋みなみ、小嶋陽菜、峯岸みなみ、大島優子。現有來源支持四名公開表演／發言，不足以證明完整86人名單。\n- 5筆均屬日期限定2013公開工作，這四人的2013已核人年不變；不新增或改寫入團、離隊、休止區間。\n- 17:00／18:00官方預定表差異、實際開演、申請量、中選率、票價、海外服務權益與任何人的觀看情況unknown。Lady Gaga短片及歌曲只存文字metadata與有限摘要，不鏡像影片、照片或歌詞。\n- 本批research-only；驗收通過只證明研究資料、矩陣與凍結檢查，不代表遊戲實玩。\n\n## 來源\n\n- [ORICON 2013-12-08 19:14：86人、期別曲目與Lady Gaga影像](https://www.oricon.co.jp/news/2031743/full/)\n- [HKT48 Mobile官方保存日程：17:00、參演總數及大堂條件](https://sp.hkt48.jp/qschedule_detail?sche_id=386)（原始頁面發布時間unknown）\n- [マイナビ 2013-12-09 13:30：期別演出與大島優子公開說法](https://news.mynavi.jp/article/20131209-a220/)\n- [AKB48 Official Blog：12月1–15日預定表](https://ameblo.jp/akihabara48/entry-11694693276.html)（原始發布時間unknown；列18:00預定）\n- [AKB48官方 2021-11-30 DMM復刻配信公告](https://www.akb48.co.jp/news/detailpage/81567930)\n- 本地資料：${sourcesAdded.map((row) => `${pack}/sources.json#${row.id}`).join('、')}；claims C997–C1002；group events ${addedEventIds.length}筆；member event candidates ${newMemberRows.length}筆。\n`;
writeFileSync(resolve(root, 'docs/research/akb-2013-theater-8th-anniversary-h191.md'), report, 'utf8');

sources.push(...sourcesAdded);
claims.push(...claimsAdded);
write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ batch: 'H191', before, after: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length }, added: { sources: sourcesAdded.length, claims: claimsAdded.length, groupEvents: addedEventIds.length, memberRows: newMemberRows.length, namedMembers: namedMembers.length, newMemberYearsExpected: 0 }, matrix: matrix.counts }, null, 2));
