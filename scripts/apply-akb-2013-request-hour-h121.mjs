import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const addExact = (rows, row, label) => {
  const existing = rows.find((candidate) => candidate.id === row.id);
  if (existing) {
    if (JSON.stringify(existing) !== JSON.stringify(row)) throw new Error(`${label} ${row.id} differs; inspect before applying`);
    return false;
  }
  rows.push(row);
  return true;
};
const appendUnique = (rows, items) => [...new Set([...(rows ?? []), ...items])];

const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const staged = read(`${chronology}/staged-members.json`);
const discoveries = read(`${pack}/member-discoveries.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const people = [...staged, ...discoveries];
const byName = new Map(people.map((person) => [person.name_ja, person]));
const person = (name) => {
  const found = byName.get(name);
  if (!found) throw new Error(`Missing canonical or source-backed member identity for ${name}`);
  return found;
};

const sourceRows = [
  { id:'AKB15-S682', title:'AKB48公式：2013 Request Hour開催日與五團體對象曲目', url:'https://www.akb48.co.jp/news/detailpage/8464', published_at:'2012-10-14', source_level:'A_official_event_announcement_directly_opened_via_search_index', observed_via:'官方搜尋索引全文可讀：公告四晚1月24–27日於TOKYO DOME CITY HALL舉行，對象列AKB48、SKE48、NMB48、HKT48、SDN48單曲／專輯及公演歌曲，派生unit與solo排除。', claims:['AKB15-C676'] },
  { id:'AKB15-S683', title:'AKB48官方：Request Hour 2013投票期、536曲及11項投票資格', url:'https://www.akb48.co.jp/news/detail.php?id=8962', published_at:'2012-11-28', source_level:'A_official_voting_rules_directly_opened', observed_via:'直接開啟官方公告：投票期2012-10-30 10:00至11-30 15:00；列出UZA通常盤投票serial與十項會籍／付費服務渠道，合共11條列明路徑；頁面稱対象536曲，但曲種概述漏列HKT48，與10月14日公告及結果頁不一致，保留原文差異。', claims:['AKB15-C677'] },
  { id:'AKB15-S684', title:'AKB48官方：Request Hour 2013一般售票抽選與票價', url:'https://www.akb48.co.jp/news/detailpage/9480', published_at:'2013-01-17', source_level:'A_official_ticket_notice_directly_opened', observed_via:'直接開啟官方一般發售通知：1月24–27日各場指定席4,800日圓，每人每場最多申請兩張；1月18日10時至20日10時受理，非先到先得，申請多時以抽選決定；需填申請人與同行者資料並作入場本人確認。未列中籤率。', claims:['AKB15-C678'] },
  { id:'AKB15-S685', title:'AKB48官方：Request Hour 2013四晚排名結果', url:'https://www.akb48.co.jp/request_hour/2013/result.php', published_at:'2013-01-27', source_level:'A_official_result_archive_directly_opened', observed_via:'直接開啟官方結果頁：1月24–27日由100位倒數至1位，首位「走れ！ペンギン」，第2「奇跡は間に合わない」、第4「ヘビーローテーション」、第16「UZA」；結果名次不說明各玩家投票、歌曲投票動機或現場觀看。', claims:['AKB15-C679'] },
  { id:'AKB15-S686', title:'AKB48官方YouTube：Unit Festival及Request Hour五日完全直播資訊', url:'https://www.youtube.com/watch?v=LyAZuOAdC34', published_at:'2013-01-23', source_level:'A_official_channel_upload_metadata_and_description; direct_page_unavailable', observed_via:'官方AKB48 YouTube頻道搜尋索引／影片metadata顯示2013-01-23發布，說明稱1月23日Unit Festival及1月24–27日Request Hour共五日完全直播；本次直接開頁回傳Internal Error。實際各地連線、觀看與回放可用性未知。', claims:['AKB15-C681'] },
  { id:'AKB15-S687', title:'映画.com同期報道：Team 4代表曲第1位與成員公開反應', url:'https://secure.eiga.com/news/20130129/14/', published_at:'2013-01-29', source_level:'B_contemporary_entertainment_report_directly_opened', observed_via:'直接開啟1月29日同期報道。報道將「走れ！ペンギン」勝出描述為已解散Team 4代表曲回歸舞台的故事，提及部分粉絲呼籲重聚，並記島崎遥香的公開發言及島田晴香流淚。這是該報道的敘事及受訪者個別反應，不是全體投票者調查或所有粉絲共識。', claims:['AKB15-C680','AKB15-C681'] },
  { id:'AKB15-S688', title:'AKB48官方：Request Hour 2013 DVD／Blu-ray售後回看版本', url:'https://www.akb48.co.jp/news/detailpage/11721', published_at:'2013-04-24', source_level:'A_official_product_release_notice_directly_opened', observed_via:'直接開啟官方發售通知：DVD於4月24日發售、Blu-ray列6月12日；4晚各有單日DVD，每張4,990日圓；通常四日套裝DVD 16,800日圓，特別箱另有較高價版本。目錄描述收錄四日演出及making；公告不證明個人購買、借閱、庫存或看完。', claims:['AKB15-C682'] },
  { id:'AKB15-S689', title:'AKB48官方：UZA福岡握手場追加成員、握手lane及放送部名單', url:'https://www.akb48.co.jp/news/detailpage/9732', published_at:'2013-02-08', source_level:'A_official_pre_event_schedule_update_directly_opened', observed_via:'直接開啟官方2月8日更新：2月11日福岡場在2月7日原16名預告以外，再列阿部マリア、大場美奈、竹內美宥、中村麻里子、名取稚菜、山內鈴蘭六人及lane安排；六人列入放送部，mini-FM受天氣與收音機影響。這是活動前三日的更新，仍只證明預定參加，未證活動完成或個別到場。', claims:['AKB15-C683'] },
];

const claimRows = [
  { id:'AKB15-C676', claim:'AKB官方2012-10-14公布「AKB48 リクエストアワー セットリストベスト100 2013」於2013-01-24至27在TOKYO DOME CITY HALL舉行，對象列AKB48、SKE48、NMB48、HKT48、SDN48的單曲、專輯及公演歌曲，派生unit與solo歌曲除外。這是預告及投票範圍，不是玩家已知或入場紀錄。', source_ids:['AKB15-S682'], event_date:'2012-10-14/2013-01-27', known_since:'2012-10-14', verification_status:'Official event announcement and five-group song scope directly available in official archive search result; scheduled dates later corroborated by official page.', scope:'A new fan may meet the event via a song they already know; no prior fan status or voting is required.' },
  { id:'AKB15-C677', claim:'AKB官方11月28日公告列投票期2012-10-30 10:00至11-30 15:00、536首登錄曲及11條投票資格／服務路徑，包括UZA通常盤serial，以及AKB48、SKE48、NMB48、HKT48會籍與部分付費串流會員。該頁對象曲簡述漏列HKT48，與10月14日官方對象公告及最終結果頁存在文字差異；此差異不據以刪除HKT曲目。票權不等於免費或每人可無限投。', source_ids:['AKB15-S683','AKB15-S682','AKB15-S685'], event_date:'2012-10-30/2012-11-30', known_since:'2012-10-30', verification_status:'Official voting period, listed 11 access routes and 536 title count directly opened; HKT wording discrepancy preserved against official start/result records.', scope:'The player can use one available eligible route, listen without voting, wait until results, or skip; spending is not required for narrative participation.' },
  { id:'AKB15-C678', claim:'官方一般售票頁列四晚指定席4,800日圓、每場每人最多申請兩張，2013-01-18至20受理並於申請多時抽選；另有個人／同行者資料核對。票價與申請規則不是中選率、旅行總成本或玩家能請假／到場的證明。', source_ids:['AKB15-S684'], event_date:'2013-01-17/2013-01-20', known_since:'2013-01-17', verification_status:'Official general-sale application dates, ticket price, per-show limit and lottery caveat directly opened.', scope:'A player may apply for one available night, not apply, lose the draw, or choose home viewing; budget, school/work shifts and travel are independent constraints.' },
  { id:'AKB15-C679', claim:'AKB官方結果頁列2013-01-24至27四晚由第100位倒數至第1位；「走れ！ペンギン」第1、「奇跡は間に合わない」第2、「ヘビーローテーション」第4、「UZA」第16。名次只證公開結果，不證明每位玩家投過、到場、認同排名或對歌曲有同一感受。', source_ids:['AKB15-S685'], event_date:'2013-01-24/2013-01-27', known_since:'2013-01-24', verification_status:'Official ranking archive directly opened; selected ranks transcribed from the four-day 100-to-1 result.', scope:'The yearly countdown can be followed live, in headlines, in fragments, or years later; not every player needs to know all 100 songs.' },
  { id:'AKB15-C680', claim:'映画.com 2013-01-29同期報道把「走れ！ペンギン」第1與2012年秋解散的Team 4連結，稱部分粉絲曾呼籲讓Team 4再同台；報道並記島崎遥香作為該曲Center的公開發言，以及島田晴香談及Team 4後落淚。這是單篇媒體的敘事與兩位成員的個別公開反應，不代表票數成因或全體粉絲感受。', source_ids:['AKB15-S687','AKB15-S685'], event_date:'2013-01-27', known_since:'2013-01-29', verification_status:'Contemporary report directly opened and names the two members and reported reaction; fan motive remains attributed media framing, not survey evidence.', scope:'A player may remember a prior team, discover the context later, prefer the song alone, feel little, or skip the emotional framing.' },
  { id:'AKB15-C681', claim:'AKB48官方YouTube頻道於2013-01-23發布宣傳metadata，稱Unit Festival與1月24–27日Request Hour合計五日完全直播；映画.com其後報道五日均有直播及累計播放次數超過800萬、最後一日360萬。播放次數按來源原口徑保留，不等於獨立觀眾、地區可及或單一玩家實際收看。', source_ids:['AKB15-S686','AKB15-S687'], event_date:'2013-01-23/2013-01-27', known_since:'2013-01-23', verification_status:'Official channel description/index metadata records planned five-day stream; contemporary report describes completion and platform playback counts; live access for individual regions unknown.', scope:'A player with evening work, school or unreliable internet may miss live slots; do not assume an archive replay. Later official DVD is a separate optional route.' },
  { id:'AKB15-C682', claim:'AKB官方於2013-04-24發售Request Hour四晚DVD與不同套裝，另列6月12日Blu-ray；單晚DVD售價4,990日圓，通常四日DVD套裝16,800日圓，特別箱更貴。這些是當時商品目錄與發售價，不代表玩家現在可買、負擔得起、借到或已看。', source_ids:['AKB15-S688'], event_date:'2013-04-24/2013-06-12', known_since:'2013-04-24', verification_status:'Official release notice directly opened; listed release dates, edition contents and historical retail prices recorded.', scope:'A player may later borrow one night, watch a permitted excerpt, save for a chosen set, ask a friend, or never revisit the event.' },
  { id:'AKB15-C683', claim:'AKB官方2月8日把UZA福岡握手場從2月7日原列16名的預告更新為具體lane與放送部名單；新增列名六人為阿部マリア、大場美奈、竹內美宥、中村麻里子、名取稚菜、山內鈴蘭，部分lane須待AKB放送部結束後。這是2月11日活動前三日的排程更新，非完成紀錄；六名成員仍為scheduled-only，不計完成在籍活動。', source_ids:['AKB15-S689'], event_date:'2013-02-08/2013-02-11', known_since:'2013-02-08', verification_status:'Official pre-event update directly opened; six additions, lanes and broadcast roster recorded. Event completion and individual attendance remain unverified.', scope:'Update H120’s earlier 16-person advance notice without silently treating the revised 22-person planned roster as a final attendance list.' },
];

const eventRows = [
  { id:'akb-2013-request-hour-announcement-and-five-group-song-scope', generation:null, group_relation:'AKB48 Group voting-based Request Hour event; five groups listed in original official announcement', member_ids:[], member_names_ja:[], event_date:'2012-10-14/2013-01-27', known_since:'2012-10-14', kind:'request_hour_event_announcement_and_scope', source_ids:['AKB15-S682'], claim_ids:['AKB15-C676'], verification_status:'Official announcement establishes event dates, venue and eligible-group catalogue scope.', actual_attendance:'Not applicable to announcement; player notice and attendance unknown.', playability:'research_only; event facts and player encounters are not connected to runtime', scope_note:'Keep early announcement date distinct from vote opening, event dates and eventual ranking.', related_event_ids:['akb-2012-uza-release-formats-and-new-team-couplings'] },
  { id:'akb-2012-request-hour-2013-vote-window-and-eligibility-routes', generation:null, group_relation:'536 registered song titles and eleven official vote access listings', member_ids:[], member_names_ja:[], event_date:'2012-10-30/2012-11-30', known_since:'2012-10-30', kind:'fan_song_vote_window_and_multiple_access_routes', source_ids:['AKB15-S683','AKB15-S682','AKB15-S685'], claim_ids:['AKB15-C677'], verification_status:'Official rules give dates, title count and access options; the November page’s group summary has an HKT omission relative to official initial scope/results.', actual_attendance:'Not applicable to voting rules; no player vote or aggregate ballot total claimed.', playability:'research_only; ballot eligibility and narrative memory are not implemented', scope_note:'Paid memberships, product serials and ordinary media attention are separate paths; do not make spending the only route.', related_event_ids:['akb-2012-uza-release-formats-and-new-team-couplings'] },
  { id:'akb-2013-request-hour-ticket-lottery-and-four-night-schedule', generation:null, group_relation:'Four consecutive Tokyo Dome City Hall evening shows', member_ids:[], member_names_ja:[], event_date:'2013-01-24/2013-01-27', known_since:'2013-01-17', kind:'general_ticket_application_lottery_and_venue_schedule', source_ids:['AKB15-S684'], claim_ids:['AKB15-C678'], verification_status:'Official general-sale notice directly records dates, price, application cap and draw rule.', actual_attendance:'Ticket notice does not establish applications, lottery results, travel or attendance.', playability:'research_only; player leave, travel and ticket outcomes are not simulated', scope_note:'4,800 yen is one ticket price, not total trip cost; odds were not published in this notice.', related_event_ids:['akb-2013-request-hour-results-and-ranking'] },
  { id:'akb-2013-request-hour-four-day-top100-results', generation:null, group_relation:'Four-night countdown of the 100 audience-voted songs', member_ids:[], member_names_ja:[], event_date:'2013-01-24/2013-01-27', known_since:'2013-01-24', kind:'completed_four_day_song_countdown_and_official_results', source_ids:['AKB15-S685'], claim_ids:['AKB15-C679'], verification_status:'Official result archive records the ranked songs and nightly bands; it does not establish the full stage participant roster or the presence of any named person.', actual_attendance:'Completed event and published rankings; audience count and individual player attendance not established.', playability:'research_only; countdown, ticket draw and player access are not implemented', scope_note:'The list is a group memory record, not an instruction that every player follow every night.', related_event_ids:['akb-2012-uza-release-formats-and-new-team-couplings'] },
  { id:'akb-2013-request-hour-team4-song-and-attributed-media-reaction', generation:null, group_relation:'Media coverage links the first-ranked song to former Team 4; two named members’ public reaction', member_ids:['akb-person:952eeb36702b','akb-person:ce78f959e1c4'], member_names_ja:['島崎遥香','島田晴香'], event_date:'2013-01-27', known_since:'2013-01-29', kind:'contemporary_media_framing_and_named_member_public_reaction', source_ids:['AKB15-S687','AKB15-S685'], claim_ids:['AKB15-C680'], verification_status:'One directly opened contemporaneous report describes part of the fan context and reports two named members’ reactions; not a survey or universal fan response.', actual_attendance:'The report describes the event and quoted public remarks; no player access or whole-audience emotion inferred.', playability:'research_only; member topics and player interpretation are not connected to runtime', scope_note:'Preserve the distinction between media interpretation, member remarks, individual fan memory and verified vote causation.', related_event_ids:['akb-2012-tokyo-dome-team-shuffle-announcement-and-rosters'] },
  { id:'akb-2013-request-hour-five-day-youtube-live-and-viewing', generation:null, group_relation:'Official YouTube live route announced for Unit Festival plus four Request Hour nights', member_ids:[], member_names_ja:[], event_date:'2013-01-23/2013-01-27', known_since:'2013-01-23', kind:'official_online_live_stream_and_reported_playback_counts', source_ids:['AKB15-S686','AKB15-S687'], claim_ids:['AKB15-C681'], verification_status:'Official channel upload description/index and contemporary press report support five-day live-stream framing; regional access and unique viewer counts unknown.', actual_attendance:'Streaming and reported playback totals do not establish who watched or whether a player could connect.', playability:'research_only; regional media access and viewing state are not simulated', scope_note:'A work shift or school timetable can prevent live viewing; do not assume archived replay availability.', related_event_ids:['akb-2013-request-hour-results-and-ranking'] },
  { id:'akb-2013-request-hour-delayed-disc-release', generation:null, group_relation:'Optional later four-night DVD/Blu-ray viewing products', member_ids:[], member_names_ja:[], event_date:'2013-04-24/2013-06-12', known_since:'2013-04-24', kind:'official_four_night_home_video_release', source_ids:['AKB15-S688'], claim_ids:['AKB15-C682'], verification_status:'Official release notice lists products, contents and historical price; actual availability or viewer acquisition unknown.', actual_attendance:'Not applicable to live attendance; purchase, borrowing and viewing are unknown.', playability:'research_only; delayed-viewing routes are not implemented', scope_note:'Individual-night DVD and complete sets create different budget and time choices; no route is mandatory.', related_event_ids:['akb-2013-request-hour-results-and-ranking'] },
  { id:'akb-2013-uza-fukuoka-schedule-update-added-roster-and-lanes', generation:null, group_relation:'Six additional scheduled participants and lane/broadcast assignments for the UZA Kyushu event', member_ids:['akb-person:9eaa4a1b979b','akb-person:929437455f6b','akb-person:d02d64016495','akb-person:9381db0a943b','akb-person:49281d430e8c','akb-person:cf99e21c2a6c'], member_names_ja:['阿部マリア','大場美奈','竹内美宥','中村麻里子','名取稚菜','山内鈴蘭'], event_date:'2013-02-08/2013-02-11', known_since:'2013-02-08', kind:'regional_event_preannouncement_roster_and_lane_update', source_ids:['AKB15-S689'], claim_ids:['AKB15-C683'], verification_status:'Official update names the six additional planned participants and lanes three days before event; completion is not verified.', actual_attendance:'Scheduled-only; no evidence found in this follow-up batch confirming event completion or individual attendance.', playability:'research_only; schedule update is not connected to runtime', scope_note:'This is an additive correction to the initial 16-name schedule, not a final attendance report.', related_event_ids:['akb-2013-uza-fukuoka-event-schedule-and-roster'] },
];

for (const row of sourceRows) addExact(sources, { ...row, publication_date_status:'Publication date retained at source precision; event date is stored separately.', retrieved_at:'2026-10-27', content_sensitivity:'Public event, voting, ticket, member work or media report; no private relationship inferred.' }, 'source');
for (const row of claimRows) addExact(claims, { date_precision:'Use source date precision; distinguish announcement, voting window, live event, report, scheduled roster and product release.', ...row }, 'claim');

const resultsEvent = events.find((row) => row.id === 'akb-2013-request-hour-four-day-top100-results');
if (resultsEvent && JSON.stringify(resultsEvent) !== JSON.stringify(eventRows.find((row) => row.id === resultsEvent.id))) {
  const oldMembers = (resultsEvent.member_names_ja ?? []).join('|');
  if (oldMembers !== '島崎遥香|島田晴香' || JSON.stringify(resultsEvent.source_ids) !== JSON.stringify(['AKB15-S685'])) {
    throw new Error('H121 result-event provenance changed unexpectedly; inspect before correcting');
  }
  resultsEvent.member_ids = [];
  resultsEvent.member_names_ja = [];
  resultsEvent.verification_status = 'Official result archive records the ranked songs and nightly bands; it does not establish the full stage participant roster or the presence of any named person.';
}
for (const row of eventRows) addExact(events, row, 'group event');

function makeMemberRow(name, eventId, date, announced, knownSince, kind, topicGroup, sourceIds, claimIds, role, scope, counted) {
  const identity = person(name);
  const numeric = Number(String(identity.cohort ?? '').match(/\d+/)?.[0] ?? 0) || null;
  const event = eventRows.find((row) => row.id === eventId);
  return {
    id:`akb15-member-h121-${topicGroup}-${identity.id.replace(/^akb-person:/,'')}`,
    generation:numeric,
    cohort:identity.cohort,
    member_id:identity.id,
    member_name_ja:identity.name_ja,
    event_date:date,
    announcement_date:announced,
    known_since:knownSince,
    kind,
    topic_group:topicGroup,
    related_event_id:eventId,
    related_event_ids:[eventId],
    source_ids:sourceIds,
    claim_ids:claimIds,
    verification_status:counted?'contemporary_reported_public_performance_or_member_statement; only the named individual is described':'official_pre_event_added_roster_only; scheduled, no individual attendance established; not counted as completed member-year activity',
    content_sensitivity:'public_member_work_or_public_response; no private motive or player relationship inferred',
    member_year_counted:counted,
    research_target_tier:(identity.research_priority_groups??[]).includes('historical_kami8')?'historical_kami8_8_topics':numeric!==null&&numeric>=1&&numeric<=7?'generation_1_to_7_5_topics':'other_generations_2_topics',
    participation_role:role,
    playability:'research_only; this sourced topic is not an implemented player encounter',
    date_precision:counted?'Contemporary report identifies a public performance and/or statement at the event; publication date is stored separately.':'Official three-day-prior update lists a planned participant; the event and individual attendance remain unverified.',
    scope_note:scope,
  };
}

const memberRows = [
  makeMemberRow('島崎遥香','akb-2013-request-hour-team4-song-and-attributed-media-reaction','2013-01-27','2013-01-27','2013-01-29','Request_Hour_2013_first_ranked_song_center_and_reported_public_remark','akb_2013_request_hour_public_reaction_shimazaki',['AKB15-S687'],['AKB15-C680'],'Contemporary report identifies her as the center for 「走れ！ペンギン」 and attributes a public thank-you remark to her.','Keep the attributed media account separate from fictional player interpretation; do not infer private feelings or voters’ shared intent.',true),
  makeMemberRow('島田晴香','akb-2013-request-hour-team4-song-and-attributed-media-reaction','2013-01-27','2013-01-27','2013-01-29','Request_Hour_2013_reported_public_response_to_former_Team4_song','akb_2013_request_hour_public_reaction_shimada',['AKB15-S687'],['AKB15-C680'],'Contemporary report describes a public remark about Team 4 and reports that she cried.','This is one report of one member’s public reaction, not proof of a uniform response from former members or fans.',true),
  makeMemberRow('阿部マリア','akb-2013-uza-fukuoka-schedule-update-added-roster-and-lanes','2013-02-11','2013-02-08','2013-02-08','UZA_Fukuoka_added_lane_member_scheduled_only','akb_2013_uza_fukuoka_added_members_scheduled_candidate',['AKB15-S689'],['AKB15-C683'],'Named in the updated official lane schedule and AKB放送部 roster.','Scheduled-only candidate; retain the listed February 11 plan but do not infer performance, attendance or individual completed work.',false),
  makeMemberRow('大場美奈','akb-2013-uza-fukuoka-schedule-update-added-roster-and-lanes','2013-02-11','2013-02-08','2013-02-08','UZA_Fukuoka_added_lane_member_scheduled_only','akb_2013_uza_fukuoka_added_members_scheduled_candidate',['AKB15-S689'],['AKB15-C683'],'Named in the updated official lane schedule and AKB放送部 roster.','Scheduled-only candidate; retain the listed February 11 plan but do not infer performance, attendance or individual completed work.',false),
  makeMemberRow('竹内美宥','akb-2013-uza-fukuoka-schedule-update-added-roster-and-lanes','2013-02-11','2013-02-08','2013-02-08','UZA_Fukuoka_added_lane_member_scheduled_only','akb_2013_uza_fukuoka_added_members_scheduled_candidate',['AKB15-S689'],['AKB15-C683'],'Named in the updated official lane schedule and AKB放送部 roster.','Scheduled-only candidate; retain the listed February 11 plan but do not infer performance, attendance or individual completed work.',false),
  makeMemberRow('中村麻里子','akb-2013-uza-fukuoka-schedule-update-added-roster-and-lanes','2013-02-11','2013-02-08','2013-02-08','UZA_Fukuoka_added_lane_member_scheduled_only','akb_2013_uza_fukuoka_added_members_scheduled_candidate',['AKB15-S689'],['AKB15-C683'],'Named in the updated official lane schedule and AKB放送部 roster.','Scheduled-only candidate; retain the listed February 11 plan but do not infer performance, attendance or individual completed work.',false),
  makeMemberRow('名取稚菜','akb-2013-uza-fukuoka-schedule-update-added-roster-and-lanes','2013-02-11','2013-02-08','2013-02-08','UZA_Fukuoka_added_lane_member_scheduled_only','akb_2013_uza_fukuoka_added_members_scheduled_candidate',['AKB15-S689'],['AKB15-C683'],'Named in the updated official lane schedule and AKB放送部 roster.','Scheduled-only candidate; retain the listed February 11 plan but do not infer performance, attendance or individual completed work.',false),
  makeMemberRow('山内鈴蘭','akb-2013-uza-fukuoka-schedule-update-added-roster-and-lanes','2013-02-11','2013-02-08','2013-02-08','UZA_Fukuoka_added_lane_member_scheduled_only','akb_2013_uza_fukuoka_added_members_scheduled_candidate',['AKB15-S689'],['AKB15-C683'],'Named in the updated official lane schedule and AKB放送部 roster.','Scheduled-only candidate; retain the listed February 11 plan but do not infer performance, attendance or individual completed work.',false),
];
for (const row of memberRows) addExact(memberEvents, row, 'member event');

const h121Report = `# 2012–2013：Request Hour 536首歌的投票季、四夜倒數與錯過後回看

更新：2026-10-27。H121研究批次。把歌曲投票資格、四晚演出、新聞／YouTube接觸及售後回看分開；本文只整理公開史實與原創玩家遭遇草稿，不連接runtime／存檔／replay。

## 歌曲排名如何變成一段粉絲生活

- **入坑新手不必先懂536首**：2012年秋官方開始為2013 Request Hour收票。官方初始公告把AKB48、SKE48、NMB48、HKT48、SDN48歌曲列入對象；11月規則頁稱共有536首並列出11條投票路徑。頁面對象曲簡述漏掉HKT48，官方初始公告和最後結果頁則有HKT48；保留這個官方文字差異。玩家可以只投剛在朋友車上聽到的一首、聽不懂全部歌名、只看最後榜單，或者完全略過。
- **CD序號只是多種資格之一**：官方列UZA通常盤附投票serial，另列不同團體會員、官方app及部分月額串流服務會員。各項費用、帳號條件與實際投票上限並不相同；不把付費數量寫成私人感情，也不要求買CD才可以成為故事裡的聽眾。玩家可能沿用已有資格、因預算不開新會員、只和同學交換歌單，或不投票但等結果。
- **1月四夜不是每個人都能請假追場**：1月24至27日每晚從100位倒數到25位。官方一般售票列每晚4,800日圓、申請多時抽選、每人每場最多兩張及身分確認。票價未包括往返東京、住宿、餐費和請假成本；未中籤、不能成行、不申請及只追一晚都可以是完整粉絲經歷。當年在日本讀書或輪班者亦可能只在下班後看排行新聞。
- **家裡看直播是另一條路**：AKB官方頻道宣傳Unit Festival及四晚Request Hour共五日完全直播；同期報道稱播出後累計播放次數超過800萬、最後一天360萬。這是平台播放次數和媒體報道，不等於獨立觀眾或每個地區都成功連線。小學生可能和家人共看幾首，夜班者可能只在休息時間看短段，海外玩家或只收到隔天文字摘要；不要推成人人直播在線。
- **《走れ！ペンギン》第一名有可辨認的媒體敘事**：官方結果列它第一，《UZA》第十六。映画.com同期把結果連到已於前一年秋季解散的Team 4，報道部分粉絲曾呼籲重聚，並記島崎遥香作為Center的公開說話及島田晴香對Team 4的公開反應。這是新聞的故事框架與兩位成員的個別反應，不是官方調查、所有投票動機或飯圈一致想法。新飯可先喜歡旋律，後來才明白Team 4背景；老飯也可以不認同媒體的情緒化讀法。
- **春天才補看亦是一種參與**：官方4月24日推出四晚DVD，另有單夜盤及較昂貴套裝；公告列單晚DVD 4,990日圓、通常四日DVD 16,800日圓，特殊版更高。這些是當時售價，不保證現在有貨或每個玩家能買。後來借朋友一晚、只看獲獎歌曲片段、在官方允許的內容中重遇某首歌、或者把錢用在生活上而不回看，都可自然合流。

## 原創遭遇草稿（未實裝）

> **2012年11月，你在下課後／放工後收到朋友訊息：「我想投《走れ！ペンギン》，你呢？」**
>
> 你可查看自己現有的合法投票資格，選一首歌投票；若需要另開付費服務，先看本月預算，也可不新增支出。你可以問朋友為何挑這首、只收下歌名、改投你最近聽到的曲，或說「今次先不投，我想等現場結果」。等到四夜倒數，你可能只趕得及看第1位，也可能完全錯過直播。幾個月後有人拿來DVD，你可借一晚、只看《走れ！ペンギン》、不看、或第一次知道《UZA》排第16。

可形成的回顧標籤只看玩家真實分支，例如「只投過一票的人」、「四夜倒數觀眾」、「朋友歌單入坑」、「後來才認識Team 4」。稱號不用開會員、買多張CD、熬夜或哭泣作門檻；不投票與沒有看直播不減低粉絲價值。

## 成員題材與證據界線

H121新增8個來源、8項主張、8個團體研究事件與8筆具名成員題材。島崎遥香與島田晴香各一筆，限於電影.com對2013-01-27舞台和1月29日報道的個別描述；不把記者框架寫成全體粉絲意圖。福岡UZA更新的六人只保留2013-02-08公布的scheduled-only行程，不計為已完成在籍活動。2012-11-28規則頁的曲目範圍漏列HKT48，依2012-10-14官方初始公告和官方結果頁交叉保留，不推定官方差異的原因。官方YouTube影片頁本次直開為Internal Error；只用頻道metadata／官方索引及同期報道界定直播，地區實際可及性仍未知。全部玩家分支為研究稿，未接runtime。

## 來源

- [AKB48官方：2013 Request Hour初始公告與五團體歌曲範圍](https://www.akb48.co.jp/news/detailpage/8464)
- [AKB48官方：投票期、536首與11條投票路徑](https://www.akb48.co.jp/news/detail.php?id=8962)
- [AKB48官方：一般售票、指定席與抽選](https://www.akb48.co.jp/news/detailpage/9480)
- [AKB48官方：四晚排名結果](https://www.akb48.co.jp/request_hour/2013/result.php)
- [AKB48官方YouTube：五日直播metadata](https://www.youtube.com/watch?v=LyAZuOAdC34)
- [映画.com同期報道：Team 4曲目與成員公開反應](https://secure.eiga.com/news/20130129/14/)
- [AKB48官方：四晚DVD／Blu-ray商品與發售日期](https://www.akb48.co.jp/news/detailpage/11721)
- [AKB48官方：2月8日福岡場新增成員與lane更新](https://www.akb48.co.jp/news/detailpage/9732)
`;
const reportPath = 'docs/research/akb-2013-request-hour-h121.md';
const existingReport = (() => { try { return readFileSync(resolve(root, reportPath), 'utf8'); } catch { return null; } })();
if (existingReport && existingReport !== h121Report) throw new Error('H121 report already exists with different contents; inspect before changing');
if (!existingReport) writeFileSync(resolve(root, reportPath), h121Report, 'utf8');

const h121 = {
  id:'H121',
  subject:'2012–2013 Request Hour投票資格、536首曲目、四晚倒數、官方直播及Team 4公開回響',
  year_range:'2012-2013',
  claim_ids:claimRows.map((row)=>row.id),
  claim_source:`${pack}/claims.json`,
  research_status:'Official announcement and rules establish five-group scope, 536 listed song candidates, voting window and eleven access routes; official ticket notice supplies a lottery route; official results identify the first-ranked and selected songs. Contemporary press attributes the Team 4 interpretation and individual member remarks. Official stream metadata and reporting describe five-day distribution; later product catalogue offers optional home viewing. Fukuoka roster follow-up remains scheduled-only.',
  runtime_status:'gap',
  runtime_verified:false,
  acceptance_contract:'Keep vote methods, four-night ticket lottery, live-stream announcement, rankings, media interpretation, member statements, later discs and regional scheduled roster update as separate evidence. Preserve HKT inclusion in the October official announcement and result while noting the November rules page omission. Attribute the Team 4 reading to one contemporary media report; do not convert it into universal fan intent or private member feelings. Distinguish playback counts from unique viewers and do not infer region access. Keep six February 8 Fukuoka additions scheduled-only and uncounted. Every player story remains research-only.',
  evidence:[
    ...claimRows.map((row)=>`${pack}/claims.json#${row.id}`),
    ...sourceRows.map((row)=>`${pack}/sources.json#${row.id}`),
    ...eventRows.map((row)=>`${pack}/events.json#${row.id}`),
    ...memberRows.map((row)=>`${pack}/member-events.json#${row.id}`),
    `${chronology}/staged-members.json`,
    `${pack}/member-discoveries.json`,
    'docs/research/akb-2012-uza-release-and-event-access-h120.md',
    reportPath,
  ],
  partial_mechanism_verified:false,
  tested_engine:'growth-0.12.0',
  note:'Adds eight sources, eight claims, eight group events and eight named topic candidates: two contemporary-reported public response topics and six scheduled-only additions to the prior Fukuoka advance roster. No player vote, purchase, viewing, ticket draw, attendance, group-wide fan motive or private response is inferred. Research-only; no runtime/save/replay change.',
};
addExact(matrix.rows, h121, 'history matrix');
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row)=>row.id!=='H19').length;
matrix.counts.gap = matrix.rows.filter((row)=>row.runtime_status==='gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row)=>row.runtime_status==='partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row)=>['not_applicable_reference_study','reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row)=>row.runtime_status==='full'&&row.runtime_verified===true).length;

const summaryPath = 'output/r15-h121-apply-summary.json';
const summary = {
  batch:'H121', sources_added:sourceRows.length, claims_added:claimRows.length,
  group_events_added:eventRows.length, member_topic_rows_added:memberRows.length,
  reported_member_topics:2, scheduled_only_fukuoka_additions:6,
  new_member_years_added:null, research_only:true,
};
for (const [path,value] of [
  [`${pack}/sources.json`,sources], [`${pack}/claims.json`,claims], [`${pack}/events.json`,events],
  [`${pack}/member-events.json`,memberEvents], ['config/qa/history-interaction-matrix.json',matrix],
  [summaryPath,summary],
]) write(path,value);

const h120ReportPath = resolve(root, 'docs/research/akb-2012-uza-release-and-event-access-h120.md');
let h120Report = readFileSync(h120ReportPath, 'utf8');
const followup = '\n## 後續公告補記（H121）\n\nAKB官方2月8日更新九州場lane與放送部名單，在2月7日原先16名預告之外再列六人：阿部マリア、大場美奈、竹內美宥、中村麻里子、名取稚菜、山內鈴蘭。更新仍早於2月11日活動，全部列作scheduled-only，未證完成或個別到場；見[H121 Request Hour與福岡更新研究](akb-2013-request-hour-h121.md)。\n';
if (!h120Report.includes('後續公告補記（H121）')) {
  h120Report = `${h120Report.trimEnd()}\n${followup}`;
  writeFileSync(h120ReportPath, h120Report, 'utf8');
}

console.log(JSON.stringify({batch:'H121',sources_added:sourceRows.length,claims_added:claimRows.length,group_events_added:eventRows.length,member_topic_rows_added:memberRows.length,reported_member_topics:2,scheduled_only_fukuoka_additions:6,matrix_rows:matrix.counts.rows,matrix_checks:matrix.counts.checks}));
