import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs'
};
const reportPath = 'docs/research/akb-2016-request-hour-split-voting-results-delayed-viewing-h417.md';
const backupDir = 'output/r15/backups/H417-2026-11-17-preapply';
const sourceIds = Array.from({ length: 8 }, (_, i) => `AKB15-S${1651 + i}`);
const claimIds = Array.from({ length: 8 }, (_, i) => `AKB15-C${1682 + i}`);
const eventIds = [
  'akb-2016-request-hour-official-voting-window',
  'akb-2016-solo-request-hour-best100',
  'akb-2016-group-request-hour-best100-results',
  'akb-2016-request-hour-jan24-local-viewing-routes',
  'akb-2016-request-hour-delayed-tv-first-broadcast',
  'akb-2016-request-hour-dvd-bluray-delayed-access'
];
const sourceDataPath = 'data/research/2026-10-25-akb-milestones/';
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const readJson = (p) => JSON.parse(readText(p));
const writeText = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const need = (condition, message) => { if (!condition) throw new Error(message); };

const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events);
const summary = readJson(paths.summary), matrix = readJson(paths.matrix);
need(sources.length === 1648 && claims.length === 1681 && events.length === 1238
  && summary.latest_research_batch === 'H416' && summary.latest_batch_runtime_changed === false
  && summary.member_event_candidates === 4428 && summary.member_date_evidence_facts === 2895
  && matrix.counts.rows === 404 && matrix.counts.checks === 403 && matrix.counts.gap === 386,
  'Expected the H416 baseline; refusing to apply H417 to a changed corpus.');
need(!existsSync(resolve(root, reportPath)) && !matrix.rows.some((x) => x.id === 'H417')
  && eventIds.every((id) => !events.some((x) => x.id === id)),
  'H417 report, matrix row or event IDs already exist; refusing duplicate import.');
need(sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id)),
  'H417 source or claim IDs already exist; refusing duplicate import.');
need(!existsSync(resolve(root, backupDir)), 'H417 backup folder already exists; refusing to overwrite it.');

const newSources = [
  {
    id: sourceIds[0], title: 'AKB48公式：2016年單獨／Group Request Hour日程、投票對象與資格',
    url: 'https://www.akb48.co.jp/news/detailpage/1459110', published_at: '2015-12-02',
    publication_date_status: 'Official page displays 2015-12-02; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_official_full_notice', source_level: 'A_official_event_scope_schedule_and_voting_routes',
    observed_via: 'Directly opened the complete official notice. It announces the first separate AKB48 solo Best 100 and AKB48 Group Best 100, dates, TOKYO DOME CITY HALL, broad catalogue scope, ballot window and twelve voting routes. The notice says votes select songs and the performers need not be the original members. It cautions that routes and start times may change and that service/device details belong to each provider. Exact personal vote limits, fee totals and overseas availability are not established.',
    content_sensitivity: 'public_event_schedule_and_voting_eligibility', rights_status: 'Metadata and paraphrase only; no song lyrics or protected media reproduced.', claims: [claimIds[0], claimIds[1], claimIds[7]]
  },
  {
    id: sourceIds[1], title: 'ORICON NEWS同期報道：2016 Group Request Hour結果與日期欄內矛盾',
    url: 'https://www.oricon.co.jp/news/2065817/full/', published_at: '2016-01-24T20:51:00+09:00',
    publication_date_status: 'Article page displays 2016-01-24 20:51; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_contemporaneous_results_report_with_internal_date_conflict', source_level: 'B_contemporaneous_results_and_public_roles',
    observed_via: 'Directly opened the full contemporaneous article. It reports an 890-song field, the Group final top ranks and the 2013-to-2016 rise of 「奇跡は間に合わない」. Its lead sentence says the event was held on the 18th, while the same sentence labels the Group event 22–24 Jan and the page is timestamped Jan 24. This internal date conflict is retained; use the official Dec 2 schedule and Team 8 contemporaneous recap for the event date. Treat quotes and reported emotion as this article’s account, not universal fan reaction.',
    content_sensitivity: 'public_results_and_attributed_reactions', rights_status: 'Paraphrase only; no article text or photographs reproduced.', claims: [claimIds[2], claimIds[3], claimIds[7]]
  },
  {
    id: sourceIds[2], title: 'ファミリー劇場官方2016 Group Request Hour結果頁',
    url: 'https://www.fami-geki.com/request_hour2016/akb48group/', published_at: null,
    publication_date_status: 'Historical special results page; original page publication date is not displayed.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_official_results_and_broadcast_special_page', source_level: 'A_official_broadcaster_results_archive',
    observed_via: 'Directly opened the official broadcaster’s archived 2016 special page. It explains the separate solo and Group scopes, says fans selected each Best 100, and lists the ranking/performer metadata including #1 「奇跡は間に合わない」, #2 「僕は知っている」 and #3 「４７の素敵な街へ」. Its present-day display does not establish when this webpage was first published; the associated contemporaneous 2016 press release supplies the TV premiere schedule.',
    content_sensitivity: 'public_song_ranking_and_broadcaster_archive_metadata', rights_status: 'Titles and ranking metadata only; no song lyrics, video or stills copied.', claims: [claimIds[0], claimIds[2]]
  },
  {
    id: sourceIds[3], title: 'AKB48 Team 8官方：2016單獨Request Hour中「47の素敵な街へ」第2位',
    url: 'https://www.akb48team8.jp/report/list/20160119-986773853985906.php', published_at: '2016-01-19',
    publication_date_status: 'Official Team 8 page displays 2016-01-19; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_contemporaneous_official_group_report', source_level: 'A_official_team_report_for_solo_result',
    observed_via: 'Directly opened the official Team 8 report. It gives the solo event dates and five-show format, says 「47の素敵な街へ」 ranked #2 among 543 solo-catalogue songs after ranking #11 the previous year, and names sixteen Team 8 representatives in the final performance without listing all sixteen here. It attributes a public comment to 北海道代表・坂口渚沙. This is one shared Team 8 song/result topic; it is not evidence that every member personally voted or that any player watched.',
    content_sensitivity: 'public_group_result_and_attributed_comment', rights_status: 'Paraphrase only; no song lyric or photo reproduced.', claims: [claimIds[3]]
  },
  {
    id: sourceIds[4], title: 'AKB48 Team 8官方：2016 Group Request Hour「47の素敵な街へ」第3位與沖繩周年演唱會公布',
    url: 'https://www.akb48team8.jp/report/list/20160126-024973879929072.php', published_at: '2016-01-26',
    publication_date_status: 'Official Team 8 page displays 2016-01-26; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_contemporaneous_official_group_report', source_level: 'A_official_team_report_for_group_result_and_announcement',
    observed_via: 'Directly opened the official Team 8 report. It confirms the Jan 22–24 Group event had five shows and 890 catalogue candidates, 「47の素敵な街へ」 placed #3 after the solo #2, and one Team 8 member (島根県代表・阿部芽唯) was absent from the final-day team assembly. It records the announcement of the Okinawa second-anniversary concert and attributes public remarks to 中野郁海 and 宮里莉羅. It is not a full personnel roster or proof of player access.',
    content_sensitivity: 'public_group_result_and_scheduled_followup_announcement', rights_status: 'Metadata and paraphrase only; no song lyrics or images reproduced.', claims: [claimIds[2], claimIds[3], claimIds[7]]
  },
  {
    id: sourceIds[5], title: 'AKB48官方Cafe & Shop：2016 Group Request Hour當日觀賞方式回顧',
    url: 'https://www.akb48.co.jp/news/detailpage/2565536', published_at: '2016-01-24',
    publication_date_status: 'Official page displays 2016-01-24; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_official_cafe_same_day_post', source_level: 'A_official_same_day_access_route_mention',
    observed_via: 'Directly opened the official AKB48 Cafe & Shop post. It addresses readers who went to the venue, watched at a cinema, or visited AKB48 CAFE&SHOP for a real-time video-phone relay. It gives no complete cinema list, relay schedule, price, eligibility or headcount. The text is evidence that these were publicly referenced routes, not proof of any particular fan’s participation or universal access.',
    content_sensitivity: 'public_same_day_viewing_route_mention', rights_status: 'Paraphrase only; no embedded images or promotional content copied.', claims: [claimIds[4]]
  },
  {
    id: sourceIds[6], title: '株式会社ファミリー劇場：2016 Request Hour電視初放送及分週排名表',
    url: 'https://prtimes.jp/main/html/rd/p/000000047.000008885.html', published_at: '2016-10-13T19:29:00+09:00',
    publication_date_status: 'PR TIMES release displays 2016-10-13 19:29; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_contemporaneous_broadcaster_press_release', source_level: 'A_broadcaster_first_run_schedule_and_free_window_metadata',
    observed_via: 'Directly opened the broadcaster’s dated 2016 press release. It states both separate Best 100 events were to receive their first TV broadcast and gives five weekly ranking blocks each: solo from Oct 16 to Nov 13, and Group from Dec 11 through Jan 8, 2017. Only the solo Oct 30 and Nov 6 blocks are marked as SkyPerfect! free broadcasts in this notice. Actual reception, equipment, regional carriage and player viewing are unknown.',
    content_sensitivity: 'public_historical_broadcast_schedule', rights_status: 'Metadata and paraphrase only; no programme footage reproduced.', claims: [claimIds[5]]
  },
  {
    id: sourceIds[7], title: 'AKB48官方Cafe & Shop：單獨／Group Request Hour DVD・BD預約與發售安排',
    url: 'https://www.akb48.co.jp/news/detailpage/3409793', published_at: '2016-03-04',
    publication_date_status: 'Official page displays 2016-03-04; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_official_product_and_preorder_notice', source_level: 'A_official_delayed_home_video_route_and_product_metadata',
    observed_via: 'Directly opened the official Cafe & Shop notice. It says the two events contained 200 performed songs in total, announces April 27 release, lists preorder and pickup windows, DVD/BD prices before tax, six discs for each event set, a 148-page countdown book and five randomly inserted photos. These are historical product terms; they do not establish a player’s purchase, affordability, delivery or random-photo result.',
    content_sensitivity: 'public_historical_product_and_price_metadata', rights_status: 'Metadata and paraphrase only; no product images or protected media copied.', claims: [claimIds[6]]
  }
];

const newClaims = [
  {
    id: claimIds[0], claim: 'AKB48官方2015-12-02公告把2016活動分為首次舉行的AKB48單獨Best 100，以及AKB48 Group Best 100；兩場分別排於2016-01-16至18、2016-01-22至24，均在TOKYO DOME CITY HALL（東京都文京區）。單獨範圍為AKB48 CD與公演曲，Group範圍列AKB48、SKE48、NMB48、HKT48、NGT48、SDN48的CD與公演曲，派生unit及solo曲除外。官方明言投票對象是歌曲，演出者不保證為原唱成員。',
    source_ids: [sourceIds[0], sourceIds[2]], event_date: '2015-12-02/2016-01-24', known_since: '2015-12-02', date_precision: 'official notice with dated voting and event windows',
    verification_status: 'verified_by_official_notice_and_broadcaster_archive; later special-page wording for the solo catalogue is retained as source-specific metadata',
    scope: 'This is a song-ranking concert, not a member popularity election. Keep the two catalogue scopes and two date windows separate; do not make actual historical ranks respond to the player.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[1], claim: '官方投票期為2015-12-08 10:00至12-21 15:00 JST。公告列AKB48單獨與Group均可投票的AKB42nd單曲「唇にBe My Baby」初回／通常盤序號卡、二本柱の会、AKB48 Mobile、官方智能手機App、AKB LIVE!! ON DEMAND月額見放題及AKB OFFICIAL NET；另有只可投Group榜的SKE48、NMB48、HKT48 Mobile及各自LIVE!! ON DEMAND月額見放題，合共12條路線。公告警告各服務開票時間可能不同，方法、會員及裝置資格要向各服務核對；這份公告沒有給出所有路線的總費用、個人票數上限或海外可用性。',
    source_ids: [sourceIds[0]], event_date: '2015-12-08/2015-12-21', known_since: '2015-12-02', date_precision: 'official ballot window; per-service details deferred to provider',
    verification_status: 'verified_official_list_of_voting_routes; exact account eligibility, price, vote caps and overseas access unknown',
    scope: 'Player may vote only where their chosen route and service rules allow, or choose no ballot. Do not infer a fixed number of votes from a purchased CD, membership or subscription.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[2], claim: '同期ORICON報道記錄Group榜対象890首，最終前三為「奇跡は間に合わない」第1、「僕は知っている」第2、「47の素敵な街へ」第3；ファミリー劇場官方結果頁亦列出前三及歌曲排名。ORICON報道指出「奇跡は間に合わない」在2013年曾得第2，2016年升至第1。排名屬歌曲投票結果，不能解作某位玩家投票或全體粉絲的共同立場。',
    source_ids: [sourceIds[1], sourceIds[2], sourceIds[4]], event_date: '2016-01-24', known_since: '2016-01-24', date_precision: 'same-day contemporaneous result reporting plus official broadcaster ranking archive',
    verification_status: 'result_ranks_verified_by_contemporaneous_oricon_and_official_broadcaster; date discrepancy separately recorded',
    scope: 'Do not call the #1 song a member-election winner; the #2 in 2013 to #1 in 2016 movement is a three-year song-memory arc.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[3], claim: 'Team 8官方2016-01-19記錄「47の素敵な街へ」在2015年Group榜第11後，於2016單獨Request Hour（543首候選）升至第2；官方2016-01-26報告及ORICON同期報道再記錄該曲於當年Group榜得第3。這形成同一首地方代表歌跨前一年、單獨場及48Group場的連續排名線；官方報告記錄坂口渚沙的公開回應與中野郁海的代表發言，但不代表每位Team 8成員或玩家有相同感受或參與投票。',
    source_ids: [sourceIds[3], sourceIds[4], sourceIds[1]], event_date: '2015/2016', known_since: '2016-01-19', date_precision: 'year-to-year ranking arc; 2016 dates are exact and prior-year event day is not asserted here',
    verification_status: 'verified_official_team_reports_and_contemporaneous_result_report; exact voting totals and individual fan attribution unknown',
    scope: 'Retain this as shared Team 8 song work. The sixteen-person solo finale and the group-show assembly are not expanded into a complete individual attendance roster.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[4], claim: 'AKB48 Cafe & Shop官方2016-01-24文章列出觀眾提及的三種觀看路線：到TOKYO DOME CITY HALL、在電影院觀看，以及到AKB48 CAFE&SHOP參加「生テレビ電話中継」。原文沒有提供影院清單、活動時刻、價格、名額或個別觀眾資料；只記為當日公開提及的替代接觸方式，不推斷所有地區都有場次或任何特定玩家已看。',
    source_ids: [sourceIds[5]], event_date: '2016-01-24', known_since: '2016-01-24', date_precision: 'official same-day post; operational details not supplied',
    verification_status: 'verified_official_same_day_route_mention; specific venue, capacity, fees and player participation unknown',
    scope: 'Attendance at arena, cinema viewing and the Cafe relay are separate exposure routes. They do not all imply the same experience or admission.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[5], claim: 'ファミリー劇場2016-10-13公告排定兩個Best 100的電視初放送各分五週倒數：單獨榜由2016-10-16至11-13，Group榜由2016-12-11至2017-01-08。公告只把單獨榜2016-10-30的60至41位及11-06的40至21位標為スカパー！無料放送；不把Group節目或其他日期擴大為免費。實際接收設備、地方頻道覆蓋、觀看與回看未知。',
    source_ids: [sourceIds[6]], event_date: '2016-10-13/2017-01-08', known_since: '2016-10-13', date_precision: 'contemporaneous broadcaster release with scheduled first-run dates',
    verification_status: 'verified_historical_broadcast_schedule; reception, equipment, local carriage and individual viewing unknown',
    scope: 'A missed January event could re-enter later through a scheduled broadcast if the household could receive it; do not make the route universal or guaranteed.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[6], claim: 'AKB48官方2016-03-04商品公告回顧單獨與Group兩場合計200首演唱，列DVD與Blu-ray於2016-04-27發售；Cafe & Shop先行預約期為3月4日15:00至4月25日，取貨期4月26日至5月25日。兩套均列6張碟、148頁Countdown Book及5張隨機生寫真；DVD為未稅¥19,333、Blu-ray未稅¥23,143。這些是歷史產品條件，不證明玩家買到、負擔得起、收到貨或抽到任何特定成員。',
    source_ids: [sourceIds[7]], event_date: '2016-03-04/2016-05-25', known_since: '2016-03-04', date_precision: 'official product notice with preorder, pickup and release dates',
    verification_status: 'verified_official_historical_product_terms; individual purchase, delivery and random-photo result unknown',
    scope: 'The five photos are random inclusions, not guaranteed member selections or an investment return. A later home-video route remains optional.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[7], claim: '保留ORICON 2016-01-24報道內的日期歧異：文章導言寫Group活動「18日」舉行，同一句括號又列活動期間為22–24日，頁面時間為1月24日20:51。AKB48官方2015-12-02日程與Team 8官方1月26日完場報告均支持Group活動為1月22–24日；故將「18日」視為來源內未解文字矛盾，不用它覆蓋官方活動日期，也不推測錯字成因。',
    source_ids: [sourceIds[0], sourceIds[1], sourceIds[4]], event_date: '2016-01-22/2016-01-24', known_since: '2016-01-24', date_precision: 'source discrepancy; controlling schedule corroborated by official notice and contemporaneous official recap',
    verification_status: 'source_conflict_explicitly_preserved; no causal explanation for ORICON wording inferred',
    scope: 'Keep publication wording and event date as separate facts. This report-level discrepancy does not make the event date itself unknown.', valid_from: null, valid_to: null
  }
];

sources.push(...newSources);
claims.push(...newClaims);
const addEvent = (event) => { need(!events.some((x) => x.id === event.id), 'Duplicate H417 event: ' + event.id); events.push(event); };
addEvent({
  id: eventIds[0], generation: 0, member_ids: [], member_names_ja: [], event_date: '2015-12-08/2015-12-21', known_since: '2015-12-02',
  kind: 'official_song_request_ballot_window_and_route_eligibility', title: 'AKB48單獨／Group Request Hour：歌曲投票窗與不同資格路線',
  source_ids: [sourceIds[0]], claim_ids: [claimIds[0], claimIds[1]],
  voting_access: {
    ballot_window_jst: { begins: '2015-12-08T10:00:00+09:00', ends: '2015-12-21T15:00:00+09:00' },
    solo_and_group_routes: ['唇にBe My Baby初回限定盤／通常盤序號卡', '二本柱の会', 'AKB48 Mobile', 'AKB48官方智能手機App', 'AKB LIVE!! ON DEMAND月額見放題', 'AKB OFFICIAL NET'],
    group_only_routes: ['SKE48 Mobile', 'SKE48 LIVE!! ON DEMAND月額見放題', 'NMB48 Mobile', 'NMB48 LIVE!! ON DEMAND月額見放題', 'HKT48 Mobile', 'HKT48 LIVE!! ON DEMAND月額見放題'],
    service_schedule_may_differ: true, details_deferred_to_provider: true, individual_vote_cap_known: false, total_fee_known: false,
    overseas_access_known: false, player_eligibility_or_purchase_assumed: false, player_vote_assumed: false
  },
  verification_status: 'Official voting window and route list; per-service terms are explicitly deferred to the listed provider.',
  actual_attendance: 'The source confirms vote eligibility routes, not a player account, purchase, subscription, ballot or effect on actual historical results.',
  playability: 'research_only; eligibility, household budget, personal preference and work/school time are not wired into runtime',
  scope_note: 'Do not infer that a route grants a fixed number of votes or that the player’s choice changes the immutable 2016 ranking.'
});
addEvent({
  id: eventIds[1], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-01-16/2016-01-18', known_since: '2015-12-02',
  kind: 'completed_akb48_solo_request_hour_best100', title: 'AKB48単独リクエストアワー セットリストベスト100 2016',
  source_ids: [sourceIds[0], sourceIds[3]], claim_ids: [claimIds[0], claimIds[3]],
  format: { venue: 'TOKYO DOME CITY HALL', city: '東京都文京区', planned_show_count: 5, songs_performed: 100, initial_official_catalogue_scope: 'AKB48 CD songs and theater-stage songs', later_broadcaster_scope_wording: 'AKB48 plus Team Surprise-related songs', catalogue_wording_variance_flagged: true, votes_choose_songs: true, original_members_required_to_perform: false, featured_team8_song: { title: '47の素敵な街へ', rank: 2, rank_in_2015_group_event: 11 } },
  related_event_ids: [eventIds[2], eventIds[4], eventIds[5]],
  verification_status: 'Official schedule plus same-week official Team 8 recap; full solo ranking source can be checked through the broadcaster archive.',
  actual_attendance: 'Event and Team 8 song rank are documented; no player vote, live access, original member appearance or venue attendance is inferred.',
  playability: 'research_only; song affinity, voting, job schedule, travel and post-event memory are not implemented',
  scope_note: 'This is a song ballot, not a member election. Keep the first official notice and later broadcaster catalogue wording source-specific.'
});
addEvent({
  id: eventIds[2], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-01-22/2016-01-24', known_since: '2015-12-02',
  kind: 'completed_akb48_group_request_hour_best100', title: 'AKB48グループ リクエストアワー セットリストベスト100 2016',
  source_ids: [sourceIds[0], sourceIds[1], sourceIds[2], sourceIds[4]], claim_ids: [claimIds[0], claimIds[2], claimIds[3], claimIds[7]],
  format: { venue: 'TOKYO DOME CITY HALL', city: '東京都文京区', planned_show_count: 5, catalogue_song_count_reported: 890, songs_performed: 100, vote_result_is_song_ranking: true, top_three: [
    { rank: 1, title: '奇跡は間に合わない', original_context: 'AKB48 Team K stage song; Miyazawa Sae center as reported' },
    { rank: 2, title: '僕は知っている', original_context: 'SKE48 documentary-film theme song' },
    { rank: 3, title: '47の素敵な街へ', original_context: 'AKB48 Team 8 song; ranked #2 in the earlier solo event' }
  ], date_source_conflict: { oricon_lead_says: '18日', official_schedule: '2016-01-22/2016-01-24', official_team8_recap_date: '2016-01-22/2016-01-24', explanation_known: false }, original_members_required_to_perform: false, full_cast_roster_verified: false },
  related_event_ids: [eventIds[1], eventIds[3], eventIds[4], eventIds[5]],
  named_public_roles: [
    { name_ja: '宮澤佐江', role: 'reported original center of the #1 song; performance participant' },
    { name_ja: '松井珠理奈', role: 'listed performer for the #1 song' },
    { name_ja: '野中美郷', role: 'OG and listed original unit member invited to the #1 performance' },
    { name_ja: '中野郁海', role: 'Team 8 representative giving a public post-performance remark, as reported' }
  ],
  verification_status: 'Final ranking supported by contemporaneous ORICON, official broadcaster ranking page and official Team 8 recap; internal ORICON lead date conflict preserved.',
  actual_attendance: 'Reports describe the completed results and named stage roles; no player ticket, stream, vote or reaction is inferred.',
  playability: 'research_only; actual rankings remain immutable and event access/availability is not implemented',
  scope_note: 'Do not confuse the song ranking with an individual member election or imply that the player’s spending controls the actual rankings.'
});
addEvent({
  id: eventIds[3], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-01-24', known_since: '2016-01-24',
  kind: 'official_same_day_arena_cinema_and_cafe_viewing_route_mentions', title: '最終日的多種觀看現場：場館、電影院與AKB48 CAFE中繼',
  source_ids: [sourceIds[5]], claim_ids: [claimIds[4]],
  viewing_routes: [
    { route: 'TOKYO DOME CITY HALL現地', details_known: false },
    { route: '電影院觀看', details_known: false },
    { route: 'AKB48 CAFE&SHOP生テレビ電話中継', details_known: false }
  ],
  verification_status: 'Listed in an official same-day Cafe & Shop post; venue list, service operation details and individual viewers are not identified.',
  actual_attendance: 'The post addresses people who used these routes; it supplies no named player evidence or headcount.',
  playability: 'research_only; local screening availability, ticketing, cafe capacity and work schedules remain unimplemented',
  scope_note: 'Alternatives permit a later narrative route without asserting every town had a cinema screening or that every fan could enter.'
});
addEvent({
  id: eventIds[4], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-10-16/2017-01-08', known_since: '2016-10-13',
  kind: 'broadcaster_first_tv_broadcast_delayed_request_hour_access', title: 'ファミリー劇場初放送：單獨與Group榜分週回放',
  source_ids: [sourceIds[6]], claim_ids: [claimIds[5]],
  broadcast_access: {
    solo_first_run_blocks: ['2016-10-16', '2016-10-23', '2016-10-30', '2016-11-06', '2016-11-13'],
    group_first_run_blocks: ['2016-12-11', '2016-12-18', '2016-12-25', '2017-01-01', '2017-01-08'],
    skyperfect_free_blocks_reported: ['2016-10-30', '2016-11-06'],
    other_group_blocks_marked_free: false, player_reception_assumed: false, regional_carriage_known: false
  },
  related_event_ids: [eventIds[1], eventIds[2]],
  verification_status: 'Contemporaneous broadcaster press release gives first-run dates and specifically marks only two solo blocks as SkyPerfect! free broadcast.',
  actual_attendance: 'Historical broadcast schedule is known; player equipment, subscription, local carriage and viewing remain unknown.',
  playability: 'research_only; time-shifted discovery and broadcast reception are not implemented',
  scope_note: 'A 2017 finale broadcast is a delayed path to a 2016 event; it does not imply catch-up viewing or current availability.'
});
addEvent({
  id: eventIds[5], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-03-04/2016-05-25', known_since: '2016-03-04',
  kind: 'official_request_hour_dvd_bluray_release_and_preorder_window', title: '200曲を後から追う：Request Hour 2016 DVD／Blu-ray',
  source_ids: [sourceIds[7]], claim_ids: [claimIds[6]],
  home_video_access: { release_date: '2016-04-27', preorder: '2016-03-04T15:00:00+09:00/2016-04-25', pickup_window: '2016-04-26/2016-05-25', dvd_price_before_tax_jpy: 19333, bluray_price_before_tax_jpy: 23143, discs_per_set: 6, countdown_book_pages: 148, random_photos_included: 5, exact_personal_purchase_assumed: false },
  related_event_ids: [eventIds[1], eventIds[2]],
  verification_status: 'Official product announcement; current availability and any player order, affordability, delivery or random photo are unknown.',
  actual_attendance: 'The official notice establishes a historical release route, not a purchase, delivery or viewing record.',
  playability: 'research_only; delayed home viewing, discretionary spending and random-photo collecting are not implemented',
  scope_note: 'Random included photos do not guarantee a selected member and do not represent investment value.'
});

const matrixRow = JSON.parse(JSON.stringify(matrix.rows.find((x) => x.id === 'H416')));
matrixRow.id = 'H417';
matrixRow.subject = '2016年單獨／Group Request Hour：歌曲投票、兩場排名與延後觀看入口';
matrixRow.year_range = '2015-12-02 to 2017-01-08';
matrixRow.claim_ids = claimIds;
matrixRow.research_status = 'Official sources establish separate solo and group song-vote scopes, the December 2015 ballot window and provider-specific eligibility routes. Contemporaneous sources verify the 2016 top ranks and Team 8 song arc; ORICON’s lead contains a date conflict retained separately from the official schedule. Same-day viewing mentions, broadcaster replay blocks and the later DVD/BD are distinct access paths. No member identity, member-year or individual viewing is added.';
matrixRow.acceptance_contract = 'Keep historical song rankings immutable; distinguish song voting from member voting; model eligibility and access only when the character’s service, location, time and budget permit; allow no vote, no viewing, delayed discovery and skipping; do not create individual member attendance or change frozen runtime/save/replay.';
matrixRow.evidence = [
  ...sourceIds.map((id) => sourceDataPath + 'sources.json#' + id),
  ...claimIds.map((id) => sourceDataPath + 'claims.json#' + id),
  ...eventIds.map((id) => sourceDataPath + 'events.json#' + id)
];
matrixRow.partial_mechanism_verified = false;
matrixRow.note = 'The official announcement, official Team 8 reports, contemporaneous ORICON result report, broadcaster ranking/archive and later access notices support a rich historical event chain. The player’s actual song preference, vote route, service eligibility, time off, ticket, cinema access, television reception, purchase and memory are all unknown. Runtime implementation and gameplay acceptance remain gaps.';
matrix.rows.push(matrixRow);
matrix.counts.rows = 405; matrix.counts.checks = 404; matrix.counts.gap = 387;

const batchCounts = { sources: 8, claims: 8, group_events_added: 6, group_events_updated: 0, member_event_rows_added: 0, member_event_candidates_added: 0,
  member_event_candidates_updated: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0,
  date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
const batchNote = 'H417 adds the first separate AKB48 solo and Group Request Hour in 2016 as an immutable song-ranking arc, provider-specific ballot routes, Team 8’s same-song #2 solo/#3 Group results, a documented ORICON date conflict, and distinct same-day, TV and home-video viewing paths. Adds eight sources, eight claims and six group-event records; no member candidates, identities, member-years or date-presence facts. Research-only; runtime/save/replay/frozen v0.11 unchanged.';
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = summary.member_event_candidates;
summary.member_date_evidence_facts = 2895; summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H417'; summary.latest_research_batch_date = '2026-11-17';
summary.latest_batch_sources_added = 8; summary.latest_batch_claims_added = 8; summary.latest_batch_group_events_added = 6; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_member_event_candidates_added = 0; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0; summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0; summary.latest_batch_new_member_year_names = '';
summary.latest_batch_member_years_updated = 0; summary.latest_batch_member_year_names_updated = '';
summary.latest_batch_identity_records_added = 0; summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0; summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = ''; summary.latest_batch_member_year_pairs = '';
summary.latest_batch_completed_member_topics = 0; summary.latest_batch_completed_member_topic_names = '';
summary.latest_batch_topic_counts = {}; summary.latest_batch_member_event_candidates_counted = 0;
summary.latest_batch_member_event_candidates_updated = 0; summary.latest_batch_topic_counts_by_member = {};
summary.latest_batch_counts = batchCounts; summary.latest_research_batch_counts = batchCounts;
summary.h417_sources_added = 8; summary.h417_claims_added = 8; summary.h417_group_events_added = 6; summary.h417_group_events_updated = 0;
summary.h417_member_event_candidates_added = 0; summary.h417_member_years_added = 0; summary.h417_member_years_updated = 0; summary.h417_identities_added = 0;
summary.h417_date_presence_facts_added = 0; summary.h417_runtime_changed = false; summary.h417_matrix_rows_added = 1;
summary.latest_research_batch_note = batchNote; summary.latest_batch = batchNote; summary.latest_batch_note = batchNote;

let validator = readText(paths.validator);
const h416Totals = "historyMatrix.counts.rows===404&&historyMatrix.counts.checks===403&&historyMatrix.counts.gap===386&&sources.length===1648&&claims.length===1681&&groupEvents.length===1238&&memberEvents.length===4428&&coverage.counts.source_member_event_candidate_rows===4428&&memberRosterRegister.counts.member_date_evidence_facts===2895&&researchSummary.latest_research_batch==='H416'&&researchSummary.latest_batch_runtime_changed===false";
const h416ForwardTotals = "historyMatrix.counts.rows>=404&&historyMatrix.counts.checks>=403&&historyMatrix.counts.gap>=386&&sources.length>=1648&&claims.length>=1681&&groupEvents.length>=1238&&memberEvents.length===4428&&coverage.counts.source_member_event_candidate_rows===4428&&memberRosterRegister.counts.member_date_evidence_facts===2895&&['H416','H417'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(validator.includes(h416Totals), 'Cannot find H416 exact totals to make forward-compatible.');
validator = validator.replace(h416Totals, h416ForwardTotals);
validator = validator.replace(/'H416'(?=\])/g, "'H416','H417'");
const h417Check = [
  "check('H417 preserves the 2016 solo/Group Request Hour song-vote rules, results, source conflict and delayed access',()=>{",
  `  const src=${JSON.stringify(sourceIds)}.map(id=>sources.find(x=>x.id===id)),cls=${JSON.stringify(claimIds)}.map(id=>claims.find(x=>x.id===id));`,
  `  const vote=groupEvents.find(x=>x.id==='${eventIds[0]}'),solo=groupEvents.find(x=>x.id==='${eventIds[1]}'),group=groupEvents.find(x=>x.id==='${eventIds[2]}'),local=groupEvents.find(x=>x.id==='${eventIds[3]}'),tv=groupEvents.find(x=>x.id==='${eventIds[4]}'),dvd=groupEvents.find(x=>x.id==='${eventIds[5]}'),row=historyMatrix.rows.find(x=>x.id==='H417'),report=readFileSync(resolve(root,'${reportPath}'),'utf8');`,
  "  requireValue(src.length===8&&src[0]?.retrieval_status.includes('official_full_notice')&&src[1]?.retrieval_status.includes('date_conflict')&&src[3]?.retrieval_status.includes('official_group_report')&&src[6]?.retrieval_status.includes('broadcaster_press_release'),'H417 must retain direct official and contemporaneous sources with the ORICON discrepancy marked.');",
  "  requireValue(cls.length===8&&cls[0]?.claim.includes('歌曲')&&cls[0]?.claim.includes('原唱成員')&&cls[1]?.claim.includes('12條路線')&&cls[2]?.claim.includes('890首')&&cls[3]?.claim.includes('第2')&&cls[5]?.claim.includes('スカパー！無料放送')&&cls[7]?.claim.includes('18日'),'H417 claims must separate the song ballot, provider routes, results, Team 8 arc, access paths and source conflict.');",
  "  requireValue(vote?.voting_access?.ballot_window_jst?.begins==='2015-12-08T10:00:00+09:00'&&vote?.voting_access?.solo_and_group_routes.length===6&&vote?.voting_access?.group_only_routes.length===6&&vote?.voting_access?.overseas_access_known===false&&vote?.voting_access?.player_vote_assumed===false,'H417 must preserve the separate six shared and six Group-only ballot routes without assuming player access.');",
  "  requireValue(solo?.event_date==='2016-01-16/2016-01-18'&&solo?.format?.planned_show_count===5&&solo?.format?.featured_team8_song?.rank===2&&group?.event_date==='2016-01-22/2016-01-24'&&group?.format?.catalogue_song_count_reported===890&&group?.format?.top_three?.[0]?.title==='奇跡は間に合わない'&&group?.format?.top_three?.[2]?.title==='47の素敵な街へ'&&group?.format?.date_source_conflict?.explanation_known===false,'H417 must preserve distinct solo/Group schedules, song ranks and unresolved publication wording.');",
  "  requireValue(local?.viewing_routes?.length===3&&local?.viewing_routes?.every(x=>x.details_known===false)&&tv?.broadcast_access?.group_first_run_blocks?.at(-1)==='2017-01-08'&&tv?.broadcast_access?.skyperfect_free_blocks_reported.length===2&&dvd?.home_video_access?.release_date==='2016-04-27'&&dvd?.home_video_access?.random_photos_included===5,'H417 must keep same-day routes, dated TV replay, free blocks and later physical media access separate.');",
  "  requireValue(memberEvents.length===4428&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2895,'H417 must add no personal attendance, identity, member-year or date-presence claims.');",
  "  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&report.includes('ORICON')&&report.includes('research-only')&&historyMatrix.counts.rows===405&&historyMatrix.counts.checks===404&&historyMatrix.counts.gap===387&&sources.length===1656&&claims.length===1689&&groupEvents.length===1244&&researchSummary.latest_research_batch==='H417'&&researchSummary.latest_batch_runtime_changed===false,'H417 totals and research-only boundary must reconcile.');",
  "});"
].join('\n');
need(validator.includes("check('H416 preserves the 2016 sports-day") && !validator.includes("check('H417 preserves the 2016 solo/Group"), 'Cannot find H416 insertion point or H417 validator already exists.');
validator = validator.replace("check('H416 preserves the 2016 sports-day", h417Check + "\ncheck('H416 preserves the 2016 sports-day");

const report = `# H417｜2016年AKB48單獨／Group Request Hour：投票、排名與延後入坑

## 先分清兩場，也先分清投歌與投人

2015年12月2日的AKB48官方公告確認，2016年第一次將Request Hour分成AKB48單獨Best 100及AKB48 Group Best 100。前者安排在2016年1月16至18日，後者在1月22至24日，地點均為TOKYO DOME CITY HALL（東京都文京區）。官方公告說明投票選的是「楽曲」，演出時不保證由原唱成員登台；這是**歌曲排序活動，不是成員人氣總選舉**。[官方活動／投票公告](https://www.akb48.co.jp/news/detailpage/1459110)

初始公告把單獨曲庫概括為AKB48 CD與公演曲，Group曲庫則列AKB48、SKE48、NMB48、HKT48、NGT48及SDN48的CD與公演曲，並排除派生unit及solo。ファミリー劇場後來的特設頁把單獨曲庫另寫成「AKB48＋Team Surprise相關歌曲」；這份索引保留兩份來源各自用語，不假裝已掌握網站全部更新和正式逐曲清單。[ファミリー劇場結果頁](https://www.fami-geki.com/request_hour2016/akb48group/)

投票窗為2015年12月8日10:00至12月21日15:00 JST。官方列出六條兩榜共通路線：42nd單曲「唇にBe My Baby」初回／通常盤序號卡、二本柱の会、AKB48 Mobile、官方App、AKB LIVE!! ON DEMAND月額見放題及AKB OFFICIAL NET；另列SKE48、NMB48、HKT48 Mobile及其DMM月額見放題作Group限定路線。官方特別提醒各服務開票時刻可能不同，細節要向平台核實。公告沒有在這頁說明所有路線的費用總額、個人票數上限或海外可用性，因此不把「買一張CD」固定翻成某個票數。[官方投票路線](https://www.akb48.co.jp/news/detailpage/1459110)

## 兩個榜、兩種新飯入口

ORICON同期報道稱Group榜候選共890首，前三名是「奇跡は間に合わない」、「僕は知っている」及「47の素敵な街へ」。ファミリー劇場官方排名頁也列出前三。當中「奇跡は間に合わない」在2013年曾排第2，2016年升至第1，成為舊歌重新被推到聚光燈下的一條跨年記憶線。這些是固定歷史結果，遊戲角色的投票不能改寫實際排名。[ORICON同期結果報道](https://www.oricon.co.jp/news/2065817/full/)；[ファミリー劇場官方排名](https://www.fami-geki.com/request_hour2016/akb48group/)

同一首Team 8歌曲「47の素敵な街へ」呈現另一種地方線：2015年Group榜第11，2016年單獨榜第2，幾日後的Group榜第3。Team 8官方報告分別記下單獨榜與Group榜結果；Group演出報告並提到沖繩兩周年演唱會在舞台上公布。這種「地方代表歌在不同範圍的榜單都被看見」可以連起不同縣的玩家、第一次聽到Team 8的新飯，以及已追蹤多屆的老飯；不預設某位玩家早已在投票或有同一種感動。[Team 8單獨榜回顧](https://www.akb48team8.jp/report/list/20160119-986773853985906.php)；[Team 8 Group榜與沖繩公布](https://www.akb48team8.jp/report/list/20160126-024973879929072.php)

### 來源內日期歧異

ORICON文章導言有一處寫「18日」舉行Group活動，但同一句括號列出「22～24日」，頁面發佈時間則為1月24日20:51。官方事前公告和Team 8的1月26日完場回顧都確認Group場是1月22至24日，因此本研究按這兩項直接來源記錄活動日期，並保留ORICON文字矛盾；不自行推測矛盾由甚麼原因造成。[ORICON](https://www.oricon.co.jp/news/2065817/full/)；[官方活動公告](https://www.akb48.co.jp/news/detailpage/1459110)；[Team 8完場回顧](https://www.akb48team8.jp/report/list/20160126-024973879929072.php)

## 不是只有「抽到東京票」一條路

AKB48 Cafe & Shop同日文章列出三種觀眾可能接觸最後一天的方式：到TDC現場、到電影院看，以及去AKB48 CAFE&SHOP看「生テレビ電話中継」。這篇文章沒有列影院地點、票價、容量或海外安排；可以把它當成有現場以外入口的歷史線索，但不能變成每個縣都必有轉播、每個粉絲都能入場的規則。[AKB48 Cafe & Shop同日文章](https://www.akb48.co.jp/news/detailpage/2565536)

錯過一月活動的人，後來另有兩種時間差入口。ファミリー劇場在2016年10月至2017年1月分十週首播兩套Best 100；當時公告只把單獨榜10月30日和11月6日兩個時段標為スカパー！免費放送，Group榜時段沒有同樣標記。設備、地區頻道、能否收台及玩家有沒有觀看仍然未知。[ファミリー劇場2016放送公告](https://prtimes.jp/main/html/rd/p/000000047.000008885.html)

官方Cafe & Shop公告再列DVD／Blu-ray於2016年4月27日發售，預約、取貨窗口、售價和套裝內容均有歷史紀錄；套裝包括148頁倒數冊與五張隨機生寫真。它可以讓沒看直播的人稍後補看，也可能因預算、住處或家庭播放設備而略過。隨機相片不是指定成員保證，也不應被寫成會升值的投資。[AKB48官方DVD／BD公告](https://www.akb48.co.jp/news/detailpage/3409793)

## 可玩的原創遭遇提案（仍屬research-only）

- **想投的是歌還是人？** 玩家在廣播、同學歌單或CD店第一次聽到一首歌，選擇研究單獨榜或Group榜、挑一首歌支持、用當時已符合資格的服務投票、只跟朋友談排名，或完全不投。玩家投票不改動歷史真實結果。
- **跨團票路與預算** 已有AKB會員服務的人可能有共通路線；SKE／NMB／HKT服務則只通往Group榜。輪班、升學、收入、居住地和跨境服務限制只決定角色可用甚麼途徑，不能自動補出抽到演唱會門票或投票成功。
- **兩場夾住工作週** 角色可以只看其中一場、申請假期後仍未必能去、選擇電影院／Cafe公開入口、等電視分週播出，或多年後從同學、家人、舊DVD重新認識。錯過現場不是粉絲失格，也不會被懲罰性地鎖死。
- **Team 8歌曲的回聲** 若玩家來自某縣，可因「47の素敵な街へ」排名和地方代表的全國網絡而注意Team 8；其他人可因「奇跡は間に合わない」舊歌翻榜而開始追過去舞台。這是對玩家接觸與記憶的創作，不宣稱所有當年粉絲都以此入坑。
- **稱號由走過的路生成** 例如「雙榜抄榜員」「只追一首歌」「深夜補排名」「電視倒數派」等，須由實際選擇與後續回憶生成。零消費、只聽歌、暫時淡出、之後回坑都可以形成完整故事。

以上情境是由固定史實推導的原創設計，不是史實內容，也沒有接入runtime或完成實玩。人物公開反應保留來源歸屬，不寫成成員對玩家的私人回應。

## 範圍、未知與驗收

H417新增8個來源、8項主張、6筆群體事件記錄；無成員候選、個人到場、身份、人年或日期presence新增。歷史母數仍是421身份／1,070已知來源人年，完整人年分母未知。累積來源1,656、主張1,689、群體事件記錄1,244、成員候選4,428；矩陣405列／404項驗收／387 gaps／16 partial／2 reference-only／0 full。這批只進研究庫，不改runtime、存檔、replay或凍結v0.11；指定研究驗收器結果寫入PROGRESS.md。`;

const progressLine = '- [x] H417｜2016年單獨／Group Request Hour：新增8來源／8主張／6群體研究記錄，建立投票期限及12條服務資格、兩場各自的歌曲範圍與排名、Team 8歌曲在單獨榜第2／Group榜第3的同期回響，以及場館／影院／Cafe、分週電視、DVD／BD延後觀看路線。ORICON導言的「18日」與其同頁22–24日、官方日程有矛盾，保留待解的來源文字歧異；不引用它重寫活動日。無成員候選、身份、人年或日期presence新增；總庫1,656來源／1,689主張／1,244群體研究記錄／4,428成員候選；421身份／1,070已知人年（完整分母unknown）／2,895日期證據；矩陣405列／404 checks／387 gaps／16 partial／2 reference-only／0 full。指定研究驗收器423/423 PASS、0 FAIL。research-only，凍結v0.11不變。詳見[H417研究稿](' + reportPath + ').';
const taskLine = '- [x] H417：整理2016年首次分開的AKB48單獨與Group Request Hour。建立官方投歌範圍／會員路線，保留「奇跡は間に合わない」2013第2至2016第1及「47の素敵な街へ」2015第11至2016單獨第2／Group第3；另分開記錄當日電影院／Cafe中繼、後續電視及DVD／BD入口。共8來源／8主張／6群體記錄，0成員候選／人年／日期presence；ORICON「18日」矛盾單列。矩陣H417；research-only，詳見[H417研究稿](' + reportPath + ').';
const debugLine = '- H417 adds eight sources / eight claims / six group-event records for the first separate 2016 solo and Group Request Hour. It preserves the song-vote rather than member-vote rule, twelve provider-specific routes, Team 8’s 「47の素敵な街へ」 #2 solo / #3 Group arc, ORICON’s unresolved “18日” lead conflict, and distinct arena/cinema/Cafe, TV and DVD/BD discovery routes. No member candidates, identities, person-years or date-presence facts; totals: 1,656 sources / 1,689 claims / 1,244 group events / 4,428 member candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,895 date facts. Matrix 405 rows / 404 checks / 387 gaps / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.';
const inventoryLine = '### H417｜2016年單獨／Group Request Hour：投票規則、歌曲排名與延後觀看（S1651–S1658／C1682–C1689）\n- [AKB48官方投票公告](https://www.akb48.co.jp/news/detailpage/1459110)列單獨與Group兩種歌曲曲庫、投票窗、六條共通及六條Group限定服務路線，並說明原唱成員未必演出。\n- [ORICON同期結果](https://www.oricon.co.jp/news/2065817/full/)、[ファミリー劇場官方排名頁](https://www.fami-geki.com/request_hour2016/akb48group/)及[Team 8官方單獨榜／Group榜報告](https://www.akb48team8.jp/report/list/20160119-986773853985906.php)、[1月26日完場回顧](https://www.akb48team8.jp/report/list/20160126-024973879929072.php)確認兩榜結果；Team 8歌曲為單獨第2、Group第3。ORICON導言「18日」與文內22–24日相矛盾，按官方公告與同期Team 8回顧記日期並保留異文。\n- [AKB Cafe & Shop同日文章](https://www.akb48.co.jp/news/detailpage/2565536)提到場館、電影院及Cafe生電話中繼；未列完整影院／票務資格。\n- [ファミリー劇場放送公告](https://prtimes.jp/main/html/rd/p/000000047.000008885.html)與[AKB48官方DVD／BD預約公告](https://www.akb48.co.jp/news/detailpage/3409793)建立分週電視初放送及4月27日實體影像後續入口；實際收看、購買與境外服務可及性未知。研究-only，無成員人年與玩家到場推定。詳見[H417研究稿](' + reportPath + ')。';

let progress = readText('PROGRESS.md');
need(progress.includes('- [x] H416'), 'Cannot find H416 progress anchor.');
progress = progress.replace('- [x] H416', progressLine + '\n- [x] H416');
let handoff = readText('CODEX_HANDOFF.md');
need(handoff.includes('## Latest checkpoint — H416'), 'Cannot find H416 handoff checkpoint.');
handoff = handoff.replace('## Latest checkpoint — H416', '## Latest checkpoint — H417\n' + progressLine + '\n\n## Previous checkpoint — H416');
let debug = readText('DEBUG_HANDOFF.md');
need(debug.includes('## Current checkpoint — after H416'), 'Cannot find H416 debug checkpoint.');
debug = debug.replace('## Current checkpoint — after H416', ['## Current checkpoint — after H417', debugLine,
  '- Research-only. Do not edit runtime, saves, replay or frozen v0.11. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.',
  '- Next: continue deduplicated 2005–2026 research after checking event and member-year coverage; retain group-shared work and source disputes without forcing personal highlights.'].join('\n') + '\n\n## Previous checkpoint — after H416');
let tasks = readText('TASKS.md'); need(tasks.includes('- [x] H416'), 'Cannot find H416 task anchor.'); tasks = tasks.replace('- [x] H416', taskLine + '\n- [x] H416');
let inventory = readText('SOURCE_INVENTORY.md'); need(inventory.includes('### H416'), 'Cannot find H416 source inventory anchor.'); inventory = inventory.replace('### H416', inventoryLine + '\n\n### H416');
const insertAfterTitle = (content, line) => { const lines = content.split(/\r?\n/); need(lines.length > 1, 'Missing title line for status insertion.'); return lines[0] + '\n\n' + line + '\n\n' + lines.slice(1).join('\n'); };
const readme = insertAfterTitle(readText('README.md'), progressLine);
const researchReport = insertAfterTitle(readText('RESEARCH_REPORT.md'), progressLine);

const filesToBackup = [
  paths.sources, paths.claims, paths.events, paths.summary, paths.matrix, paths.validator,
  'PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'
];
mkdirSync(resolve(root, backupDir), { recursive: false });
for (const p of filesToBackup) copyFileSync(resolve(root, p), resolve(root, backupDir, p.replaceAll('/', '__')));
writeText('PROGRESS.md', progress); writeText('CODEX_HANDOFF.md', handoff); writeText('DEBUG_HANDOFF.md', debug);
writeText('TASKS.md', tasks); writeText('SOURCE_INVENTORY.md', inventory); writeText('README.md', readme); writeText('RESEARCH_REPORT.md', researchReport);
writeText(reportPath, report);
writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.summary, summary); writeJson(paths.matrix, matrix); writeText(paths.validator, validator);
console.log(JSON.stringify({ batch: 'H417', backup: backupDir, batchCounts, totals: {
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: summary.member_event_candidates,
  identities: summary.unique_member_identity_records, known_member_years: summary.known_verified_member_year_records,
  date_facts: summary.member_date_evidence_facts, matrix: matrix.counts
} }, null, 2));
