import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S435', title: 'ORICON：柏木由紀・高城亜樹・倉持明日香新ユニット「フレンチ・キス」發表',
    url: 'https://www.oricon.co.jp/news/77650/full/', published_at: '2010-06-29',
    publication_date_status: 'Contemporaneous report published 2010-06-29 06:00; it says the unit was revealed on June 28.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_interview_and_unit_announcement_report',
    observed_via: 'ORICON names 柏木由紀, 高城亜樹 and 倉持明日香 as the three-person French Kiss unit announced on June 28, with a debut single 「ずっと前から」 planned for autumn. It reports the single was scheduled as the ending theme of NHK Educational TV anime 「メジャー 第6シリーズ」 from July 3, and digital distribution was scheduled to start that day at 19:00. The article also carries public member comments about the new unit; these are press-reported statements, not player-directed dialogue.',
    content_sensitivity: 'public_member_interview_and_cross_media_schedule', claims: ['AKB15-C416', 'AKB15-C417'],
  },
  {
    id: 'AKB15-S436', title: '日刊スポーツ：フレンチ・キス於Team B公演公開結成及命名背景',
    url: 'https://www.nikkansports.com/entertainment/news/p-et-tp0-20100629-647093.html', published_at: '2010-06-29',
    publication_date_status: 'Contemporaneous report published 2010-06-29 07:28; it says the announcement was made during the June 28 Team B performance.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_theater_announcement_report',
    observed_via: 'Nikkansports says 柏木由紀 announced the new unit during a Team B theater show on June 28 and reports an audience response. It names 柏木由紀, 高城亜樹 and 倉持明日香, describes the 「親にまで紹介したい３人組」 phrase as producer 秋元康’s public description, and reports the 「メジャー」 season-six ending-theme tie-in. The audience reaction is the article’s account of that theater audience, not a universal fan response.',
    content_sensitivity: 'public_theater_announcement_and_attributed_producer_description', claims: ['AKB15-C416', 'AKB15-C417'],
  },
  {
    id: 'AKB15-S437', title: 'シネマトゥデイ：フレンチ・キス新曲與成員訊息影片公開',
    url: 'https://www.cinematoday.jp/news/N0025433', published_at: '2010-07-05',
    publication_date_status: 'Contemporaneous article published 2010-07-05 21:30; it reports that the unit introduction video and song were published online.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_online_media_release_report',
    observed_via: 'Cinema Today reports that a French Kiss introduction/message video and the song 「ずっと 前から」 were made available online on July 5. It names 倉持明日香, 柏木由紀 and 高城亜樹 and paraphrases public comments about how different ages might hear the song. The page does not establish access by country, device, platform availability over time or that every fan watched it.',
    content_sensitivity: 'public_online_promotion_and_member_comments', claims: ['AKB15-C418'],
  },
  {
    id: 'AKB15-S438', title: '日刊スポーツ：フレンチ・キス「花の三姉妹」初次短篇コント',
    url: 'https://www.nikkansports.com/entertainment/news/p-et-tp0-20100817-666813.html', published_at: '2010-08-17',
    publication_date_status: 'Contemporaneous report published 2010-08-17 09:29; it dates the first comedy sketch only to early August.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_report_of_small_audience_performance',
    observed_via: 'Nikkansports reports that 柏木由紀, 高城亜樹 and 倉持明日香 performed a first comedy sketch in early August before an audience of 100, under the 「花の三姉妹」 framing, and says it was planned for the debut single’s bonus DVD. It does not give an exact performance day or establish that a general public could attend.',
    content_sensitivity: 'public_stage_performance_and_named_roles', claims: ['AKB15-C419'],
  },
  {
    id: 'AKB15-S439', title: 'ORICON：フレンチ・キス「花の三姉妹」コント披露與DVD內容',
    url: 'https://www.oricon.co.jp/news/79119/full/', published_at: '2010-08-17',
    publication_date_status: 'Contemporaneous article published 2010-08-17 06:00; it independently describes the recorded sketch and named roles.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_interview_and_performance_report',
    observed_via: 'ORICON reports a ten-minute 「花の三姉妹」 sketch shown to about 100 people in early August and identifies 柏木由紀 as ひまわり／ツッコミ, 高城亜樹 as もみじ／ボケ, and 倉持明日香 as コスモス／ボケ. It says the sketch and making-of footage were included in the planned 「ずっと前から」 comedy-DVD edition. Public remarks are attributed to interviewees and are not reproduced as player dialogue.',
    content_sensitivity: 'public_comedy_performance_and_interview', claims: ['AKB15-C419'],
  },
  {
    id: 'AKB15-S440', title: 'アニメイトタイムズ：先行劇場お披露目與出道活動預告',
    url: 'https://www.animatetimes.com/news/details.php?id=1282276782', published_at: '2010-08-20',
    publication_date_status: 'Contemporaneous advance notice published 2010-08-20 12:58.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_event_schedule',
    observed_via: 'Animate Times names 柏木由紀, 高城亜樹 and 倉持明日香 and previews AKB48 theater introduction events on August 21, 23 and 31, limited to 600 places total (200 per session), plus a Shinjuku Wald 9 screening event planned for the September 8 single release and a CD-purchase-based baseball challenge planned for August/September promotion. The page directs readers to the then-official site for details; ticket methods, geography, costs beyond listed CD editions, and actual completion of the three preview sessions are not established by this advance notice.',
    content_sensitivity: 'public_advance_schedule_and_participation_conditions', claims: ['AKB15-C420', 'AKB15-C421', 'AKB15-C422'],
  },
  {
    id: 'AKB15-S441', title: 'アニメイトタイムズ：フレンチ・キス新宿バルト9出道單曲上映活動會後報告',
    url: 'https://www.animatetimes.com/news/details.php?id=1283967389', published_at: '2010-09-09',
    publication_date_status: 'Contemporaneous post-event report published 2010-09-09 02:29; it says the event occurred on September 8.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_post_event_report',
    observed_via: 'Animate Times reports that the September 8 release-day event at Shinjuku Wald 9 included a screening of the trio’s drama, stage greetings, mini-live and handshake sessions, arranged as four sessions of 400 attendees (1,600 total reported). It names all three members. The report does not establish how applicants were selected, ticket price, out-of-area access or that any fictional player attended.',
    content_sensitivity: 'public_post_event_report_and_reported_capacity', claims: ['AKB15-C421'],
  },
  {
    id: 'AKB15-S442', title: 'WEBザテレビジョン：フレンチ・キス幕張メッセ野球互動活動與單曲日榜',
    url: 'https://thetv.jp/news/detail/17037/', published_at: '2010-09-13',
    publication_date_status: 'Contemporaneous report published 2010-09-13 16:51; it says the event was held September 11 and the single was released September 8.', retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_post_event_report',
    observed_via: 'WEBザテレビジョン reports the trio’s September 11 fan event at Makuhari Messe, restricted to CD purchasers, as a baseball-themed batting interaction: the members pitched one ball each using a machine and fans tried to hit. It says the September 8 daily ORICON single chart placed 「ずっと 前から」 fourth; this is a daily position, not a weekly ranking or sales total. The report names all three members and describes one father’s surprise appearance without implying every family attended.',
    content_sensitivity: 'public_buyer_event_report_and_attributed_member_reactions', claims: ['AKB15-C422'],
  },
];

const claims = [
  {
    id: 'AKB15-C416',
    claim: 'フレンチ・キス於2010-06-28的Team B劇場公演公開結成。6月29日的ORICON與日刊スポーツ均列出柏木由紀、高城亜樹、倉持明日香三人；日刊スポーツ把現場觀眾反應寫成該場報道，不推廣為全體粉絲反應。柏木對成團的期待只按媒體記錄的公開發言處理，不能改寫成她對玩家說話。',
    source_ids: ['AKB15-S435', 'AKB15-S436'], event_date: '2010-06-28', known_since: '2010-06-29',
    date_precision: 'The unit was announced at the June 28 Team B theater performance; contemporaneous reports were published June 29.',
    verification_status: 'two_contemporaneous_reports_name_the_unit_and_three_members',
    scope: 'Use the public Team B announcement as the event; do not assert that a player attended the theater or invent a private member-player conversation.',
  },
  {
    id: 'AKB15-C417',
    claim: 'ORICON與日刊スポーツ報道，法式キス的出道曲「ずっと前から」預定／自2010-07-03起作NHK教育テレビ動畫「メジャー 第6シリーズ」片尾曲。這讓動畫觀眾可能由片尾曲認識新ユニット，但節目在不同地域的可收視性、家庭設備與玩家是否看到該集仍須另外有證據。',
    source_ids: ['AKB15-S435', 'AKB15-S436'], event_date: '2010-07-03', known_since: '2010-06-29',
    date_precision: 'The tie-in was announced June 29 for use from July 3; individual broadcasts and local reception are not mapped.',
    verification_status: 'contemporaneous_named_tie_in_schedule; local_broadcast_access_unknown',
    scope: 'Model possible discovery through an accessible anime broadcast, a later media report, or no exposure; never assume nationwide viewing.',
  },
  {
    id: 'AKB15-C418',
    claim: 'シネマトゥデイ於2010-07-05報道フレンチ・キス三人介紹影片及「ずっと 前から」已在網上公開。報道點名三名成員，並轉述對不同年齡聽眾的公開宣傳想法；這不證明所有地區、裝置或平台使用者都能播放，也不證明玩家曾觀看。',
    source_ids: ['AKB15-S437'], event_date: '2010-07-05', known_since: '2010-07-05',
    date_precision: 'Online publication was reported July 5, 2010; platform reach and duration are unknown.',
    verification_status: 'contemporaneous_report_of_public_online_release; access_conditions_unknown',
    scope: 'May inspire a shared computer, school/library access if locally plausible, or a missed link; do not invent a specific service, price or country-level availability.',
  },
  {
    id: 'AKB15-C419',
    claim: '日刊スポーツ與ORICON分別報道フレンチ・キス在2010年8月上旬向約100名觀眾首次披露一段約10分鐘的「花の三姉妹」コント；報道列柏木由紀作ひまわり／ツッコミ、高城亜樹作もみじ／ボケ、倉持明日香作コスモス／ボケ，並指其收錄於「ずっと前から」コントDVD版。只能確定同期媒體所述的觀眾規模與角色，不推確切演出日或普遍公開入場資格。',
    source_ids: ['AKB15-S438', 'AKB15-S439'], event_date: '2010-08', known_since: '2010-08-17',
    date_precision: 'Both contemporaneous reports say early August; no exact performance day is provided.',
    verification_status: 'two_contemporaneous_reports_of_small_audience_sketch; exact_day_unknown',
    scope: 'Treat the named comedy roles as a sourced public performance concept, not evidence of any member’s private personality. Do not claim the fictional player could buy a ticket to the 100-person audience or heard the sketch live.',
  },
  {
    id: 'AKB15-C420',
    claim: 'アニメイトタイムズ於2010-08-20預告8月21、23、31日於AKB48劇場舉行三場先行お披露目、每場200名合計600名，並預告9月8日新宿バルト9上映活動與CD購入者限定的「剛球一本勝負」棒球互動。此來源只證明公布了預定安排；三場先行活動是否全數照常完成、抽選規則、票價、CD購入地區、海外／遠距資格皆未由該公告證實。',
    source_ids: ['AKB15-S440'], event_date: '2010-08-21/2010-08-23/2010-08-31', known_since: '2010-08-20',
    date_precision: 'Advance schedule published August 20; three introduction sessions are not independently confirmed as completed.',
    verification_status: 'contemporaneous_scheduled_events; completion_and_application_rules_unknown',
    scope: 'Keep the three introduction sessions as scheduled-only; do not infer entry odds, application mechanism or individual member attendance.',
  },
  {
    id: 'AKB15-C421',
    claim: 'アニメイトタイムズ會後報道確認フレンチ・キス在2010-09-08單曲發售日於新宿バルト9舉行主演短劇上映、舞台問候、迷你Live及握手活動，媒體報稱四節、每節400名、合計1,600人。這是會後報道的活動規模，不代表任何玩家成功申請、購票或到場；報道沒有提供完整入場條件。',
    source_ids: ['AKB15-S440', 'AKB15-S441'], event_date: '2010-09-08', known_since: '2010-09-09',
    date_precision: 'The event took place on the single release date September 8; a contemporaneous report appeared September 9.',
    verification_status: 'scheduled_in_advance_and_confirmed_in_post_event_report; member_individual_attendance_not_player_access',
    scope: 'Use post-event recap as a later route for readers; do not derive odds or cost from the reported capacity.',
  },
  {
    id: 'AKB15-C422',
    claim: 'WEBザテレビジョン於2010-09-13報道，三人於9月11日在幕張メッセ舉行CD購入者限定的棒球主題Fan交流活動；活動玩法是成員以ピッチングマシーン投出一球、參與粉絲嘗試擊球。報道另稱單曲9月8日的ORICON日榜第4位；這只是日榜位置，不能改成週間榜或銷售數字。購買資格、具體応募方法與個人中選率未知。',
    source_ids: ['AKB15-S440', 'AKB15-S442'], event_date: '2010-09-11', known_since: '2010-09-13',
    date_precision: 'Event date September 11 and single release September 8 are stated in a September 13 contemporaneous report.',
    verification_status: 'post_event_report_confirms_buyer_event; chart_metric_attributed_as_daily_rank_only',
    scope: 'Allow a later news-discovery route or no exposure; do not imply CD purchase guarantees access or that the reported ranking predicts a personal fan response.',
  },
];

const ids = {
  '柏木由紀': { id: 'akb-person:d05fc2cc24fd', generation: 3, cohort: '3期' },
  '高城亜樹': { id: 'akb-person:fe5dc9d9c394', generation: 6, cohort: '6期' },
  '倉持明日香': { id: 'akb-person:341d41227184', generation: 4, cohort: '4期' },
};
const trioNames = Object.keys(ids);
const trioIds = trioNames.map((name) => ids[name].id);
const makeEvent = (id, date, known, kind, sourceIds, claimIds, scope, scheduled = false) => ({
  id, generation: null, member_ids: trioIds, member_names_ja: trioNames, event_date: date, known_since: known, kind,
  source_ids: sourceIds, claim_ids: claimIds,
  verification_status: scheduled ? 'advance_schedule_only_completion_not_cross_confirmed' : 'contemporaneous_public_group_event_reported',
  actual_attendance: scheduled ? 'The advance notice names the group and plans; completion of every listed session has not been verified.' : 'Sources concern the named group event and do not establish any fictional player’s access or attendance.',
  playability: 'research_only; use opt-in discovery, local media availability, age/life schedule, travel and budget constraints without hard-wiring exposure or success.', scope_note: scope,
});
const events = [
  makeEvent('akb-2010-french-kiss-team-b-theater-announcement', '2010-06-28', '2010-06-29', 'unit_announcement_at_team_b_theater_performance', ['AKB15-S435','AKB15-S436'], ['AKB15-C416'], 'The unit reveal took place at a Team B theater performance. Media-reported crowd reaction is limited to that audience; player attendance and private contact are unknown.'),
  makeEvent('akb-2010-french-kiss-major-anime-ending-theme', '2010-07-03', '2010-06-29', 'anime_ending_theme_cross_media_launch', ['AKB15-S435','AKB15-S436'], ['AKB15-C417'], '「ずっと前から」 was announced as the ending theme of 「メジャー 第6シリーズ」. Do not infer the player watched the episode or had local reception.'),
  makeEvent('akb-2010-french-kiss-online-message-video', '2010-07-05', '2010-07-05', 'online_unit_message_and_song_publication', ['AKB15-S437'], ['AKB15-C418'], 'A contemporary article reports that a group message video and song were posted online. Platform, regional availability and player viewing remain unknown.'),
  makeEvent('akb-2010-french-kiss-hana-no-sanshimai-comedy', '2010-08', '2010-08-17', 'early_august_hana_no_sanshimai_comedy_performance', ['AKB15-S438','AKB15-S439'], ['AKB15-C419'], 'Reports say the trio performed a roughly ten-minute sketch before about 100 people in early August. Exact date and general public access are unknown.'),
  makeEvent('akb-2010-french-kiss-theater-preview-schedule', '2010-08-21/2010-08-23/2010-08-31', '2010-08-20', 'scheduled_theater_introduction_sessions', ['AKB15-S440'], ['AKB15-C420'], 'Three sessions of 200 planned attendees each were announced. Keep as scheduled-only; no completion, selection method, cost or player attendance is asserted.', true),
  makeEvent('akb-2010-french-kiss-wald9-release-screening', '2010-09-08', '2010-08-20', 'release_day_drama_screening_stage_greeting_mini_live_handshake', ['AKB15-S440','AKB15-S441'], ['AKB15-C420','AKB15-C421'], 'The pre-event plan and post-event report are separated. The later report gives four sessions of 400 attendees, not application odds or player access.'),
  makeEvent('akb-2010-french-kiss-makuhari-baseball-fan-event', '2010-09-11', '2010-08-20', 'cd_purchase_limited_baseball_interaction_event', ['AKB15-S440','AKB15-S442'], ['AKB15-C420','AKB15-C422'], 'The event was advertised in advance and later reported as held. It was CD-purchaser-limited; no guarantee of selection or actual access is inferred.'),
];

const priorityNames = new Set(read(`${base}/member-priority-tiers.json`).historical_kami8.member_names_ja);
const tiers = new Map(trioNames.map((name) => [name, priorityNames.has(name) ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics']));
const eventMembers = [
  { event: events[0], source: 'AKB15-S435', claim: 'AKB15-C416', counted: true, kind: 'french_kiss_unit_announcement_at_team_b_theater' },
  { event: events[1], source: 'AKB15-S435', claim: 'AKB15-C417', counted: true, kind: 'french_kiss_major_anime_tie_in' },
  { event: events[2], source: 'AKB15-S437', claim: 'AKB15-C418', counted: true, kind: 'french_kiss_online_message_video_release' },
  { event: events[3], source: 'AKB15-S438', claim: 'AKB15-C419', counted: true, kind: 'hana_no_sanshimai_comedy_performance' },
  { event: events[4], source: 'AKB15-S440', claim: 'AKB15-C420', counted: false, kind: 'scheduled_french_kiss_theater_preview' },
  { event: events[5], source: 'AKB15-S441', claim: 'AKB15-C421', counted: true, kind: 'french_kiss_wald9_release_day_event' },
  { event: events[6], source: 'AKB15-S442', claim: 'AKB15-C422', counted: true, kind: 'french_kiss_cd_limited_baseball_fan_event' },
];
const memberEvents = eventMembers.flatMap(({ event, source, claim, counted, kind }) => trioNames.map((name) => ({
  id: `akb15-member-french-kiss-2010-${name}-${kind}`.replaceAll(' ', '-'), generation: ids[name].generation, cohort: ids[name].cohort,
  member_id: ids[name].id, member_name_ja: name, event_date: event.event_date,
  announcement_date: event.known_since, known_since: event.known_since, kind,
  participation_role: counted ? 'Named member of the contemporaneously reported French Kiss group event' : 'Named in an advance event schedule; completion not confirmed',
  topic_group: event.id, related_event_id: event.id, related_event_ids: [event.id], source_ids: event.source_ids, claim_ids: event.claim_ids,
  verification_status: counted ? event.verification_status : 'scheduled_only; no individual completion confirmed',
  content_sensitivity: 'public_group_event_or_scheduled_appearance', member_year_counted: counted,
  research_target_tier: tiers.get(name),
  playability: counted ? 'research_only; one dated public topic for a named unit member, not proof of player access or private member relationship' : 'research_only; scheduled candidate only and excluded from completed annual topic counts',
  date_precision: event.scope_note,
  scope_note: counted ? `${name} is named in a public report about the unit event. Do not infer player attendance, individual fan access, or private response.` : `${name} is listed for planned sessions only; completion and individual attendance remain unconfirmed.`,
})));

const sourcesPath = `${base}/sources.json`, claimsPath = `${base}/claims.json`, eventsPath = `${base}/events.json`, memberEventsPath = `${base}/member-events.json`;
write(sourcesPath, upsert(read(sourcesPath), sources));
write(claimsPath, upsert(read(claimsPath), claims));
write(eventsPath, upsert(read(eventsPath), events));
write(memberEventsPath, upsert(read(memberEventsPath), memberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
matrix.rows = upsert(matrix.rows, [{
  id: 'H63', subject: '2010年French Kiss：劇場公布、アニメタイアップ、花の三姉妹與互動式出道活動', year_range: '2010',
  claim_ids: claims.map((row) => row.id),
  research_status: 'Eight contemporaneous sources document the three-member unit announcement, 「メジャー 第6シリーズ」 tie-in, online message video, early-August comedy sketch, advance theater-event schedule, September 8 Shinjuku Wald 9 event, and September 11 Makuhari baseball interaction. Six event paths are reported as completed; the three August theater preview sessions remain scheduled-only.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the 2010-06-28 Team B announcement distinct from the July anime tie-in, July online video, early-August comedy performance, advance-only theater preview schedule, September 8 release-day cinema event and September 11 CD-purchaser baseball event. Count only the six publicly reported completed topic paths once per named unit member; do not count the three unconfirmed theater preview sessions. Report the September 8 ORICON result only as a contemporaneous daily rank 4, never as a weekly rank or sales total. The September 8 cinema report says four sessions of 400 attendees, not admission odds. The September 11 activity was described as CD-purchaser-limited; do not infer price, entry odds, selection method or guaranteed attendance. Player narratives may involve a local anime broadcast if accessible, online discovery if available, comedy DVD choice, study/work schedule conflicts, travel limits, later press coverage or no exposure. Public member quotations, roles and reported characterization must never become private dialogue or proof of real personality. All material stays research-only; runtime unchanged.',
  evidence: [
    `${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, `${base}/member-events.json`,
    'docs/research/akb-2010-french-kiss-cross-media-and-fan-events.md',
  ], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. The group-event chronology offers different media and travel paths; local broadcast reception, event application rules and individual player access are not established.',
}]);
matrix.counts = {
  ...matrix.counts, checks: matrix.rows.length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length,
};
write(matrixPath, matrix);

console.log(JSON.stringify({ sources_upserted: sources.length, claims_upserted: claims.length, group_events_upserted: events.length, member_candidates_upserted: memberEvents.length, counted_member_topics_added: memberEvents.filter((row) => row.member_year_counted).length, scheduled_only_candidates: memberEvents.filter((row) => !row.member_year_counted).length, matrix: matrix.counts }, null, 2));
