import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json', summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  inventory: 'SOURCE_INVENTORY.md', readme: 'README.md', progress: 'PROGRESS.md', reportIndex: 'RESEARCH_REPORT.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', tasks: 'TASKS.md',
};
const reportPath = 'docs/research/akb-2016-2017-max-toki-niigata-local-entry-and-request-hour-h422.md';
const backupDir = 'output/r15/backups/H422-2026-11-17-preapply';
const singleId = 'akb-2016-43rd-kimi-wa-melody-release-2016-03-09';
const newEventIds = [
  'akb-2016-max-toki-recochoku-early-digital-release',
  'akb-2016-tyo-ngt-niigata-station-campaign',
  'akb-2017-group-request-hour-max-toki-first-place',
  'ngt-2017-theatre-anniversary-max-toki-encore',
  'ngt-2017-first-solo-concert-max-toki-bookends',
  'ngt-2017-oricon-major-debut-visit-max-toki-center',
];
const sourceIds = Array.from({ length: 6 }, (_, i) => `AKB15-S${1686 + i}`);
const claimIds = Array.from({ length: 7 }, (_, i) => `AKB15-C${1714 + i}`);
const h421ReportPath = 'docs/research/akb-2016-shimazaki-final-single-graduation-stream-h421.md';
const text = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(text(p));
const putText = (p, v) => writeFileSync(resolve(root, p), v, 'utf8');
const putJson = (p, v) => putText(p, JSON.stringify(v, null, 2) + '\n');
const need = (ok, why) => { if (!ok) throw new Error(why); };
const replaceOnce = (s, before, after, why) => { need(s.includes(before), why); return s.replace(before, after); };

const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), members = json(paths.members);
const coverage = json(paths.coverage), summary = json(paths.summary), matrix = json(paths.matrix);
need(sources.length === 1683 && claims.length === 1713 && events.length === 1266 && members.length === 4430
  && coverage.counts.source_member_event_candidate_rows === 4430 && coverage.counts.known_verified_member_year_records === 1070
  && coverage.counts.verified_member_year_denominator === null && summary.latest_research_batch === 'H421'
  && summary.latest_batch_runtime_changed === false && matrix.counts.rows === 409 && matrix.counts.checks === 408
  && matrix.counts.gap === 391, 'Expected the validated H421 baseline; refusing to apply H422 to a changed corpus.');
need(!matrix.rows.some((x) => x.id === 'H422') && newEventIds.every((id) => !events.some((x) => x.id === id))
  && sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id))
  && !existsSync(resolve(root, reportPath)) && !existsSync(resolve(root, backupDir)), 'H422 IDs, report or backup already exists; refusing duplicate import.');
const single = events.find((x) => x.id === singleId);
need(single && !single.source_ids?.includes(sourceIds[2]), 'Expected the existing 43rd-single release event to enrich, not duplicate.');

const sourceRows = [
  { id: sourceIds[0], title: 'NGT48官方：43rd十周年單曲收錄曲Rekochoku先行配信', url: 'https://ngt48.jp/news/detail/100000525', published_at: '2016-02-24', publication_date_status: 'Official notice date displayed on directly opened page.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_early_digital_distribution_notice', source_level: 'A_official_digital_distribution_notice', observed_via: 'NGT48 announced that coupling songs from the March 9 AKB48 10th-anniversary single 「君はメロディー」 had begun early distribution on RecoChoku, naming NGT48「Maxとき315号」. The notice does not establish an individual account, price, territory, purchase or listener.', content_sensitivity: 'public_catalogue_and_digital_release_notice', rights_status: 'Metadata and paraphrase only; no audio, cover or full notice copied.', claims: [claimIds[0]] },
  { id: sourceIds[1], title: 'JR東日本新潟支社：TYO×NGT48「Maxとき315号」新潟地區宣傳計劃', url: 'https://www.jreast.co.jp/niigata/press/20160304ngt48.pdf', published_at: '2016-03-04', publication_date_status: 'The directly opened PDF body is dated 2016-03-04; search metadata shows an inconsistent 2007 date, which is not used.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_primary_company_press_release_pdf_body_date_cross_checked', source_level: 'A_primary_railway_company_regional_campaign_schedule', observed_via: 'JR東日本新潟支社 says the spring TYO travel campaign would partner with NGT48 and its first original song 「Maxとき315号」; the 「ときめき、TYO」 TV commercial was scheduled to start March 7 on local Niigata broadcasters, and NGT posters were planned for stations in the prefecture. These are announced campaign placements, not proof of every airing, poster display, passenger exposure or player access.', content_sensitivity: 'public_regional_tourism_advertising_plan', rights_status: 'Metadata and paraphrase only; PDF image and creative not copied.', claims: [claimIds[1]] },
  { id: sourceIds[2], title: 'NGT48官方唱片目錄：43rd「君はメロディー」Type D', url: 'https://ngt48.jp/discography/detail/1', published_at: null, publication_date_status: 'Official product page directly lists the release date 2016-03-09; page publication date is not displayed.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_discography_full_type_d_listing', source_level: 'A_official_product_catalogue_release_and_track_metadata', observed_via: 'The official NGT48 catalogue lists 「Maxとき315号（NGT48）」 and its Music Video on Type D of AKB48 43rd single 「君はメロディー」, with March 9, 2016 release date. It does not provide individual NGT members for this track on the opened catalogue page.', content_sensitivity: 'public_product_and_group_credit_metadata', rights_status: 'Metadata and paraphrase only; no artwork, video or lyrics copied.', claims: [claimIds[2]] },
  { id: sourceIds[3], title: 'AKB48官方：Request Hour 2017結果及969首候選回顧', url: 'https://www.akb48.co.jp/news/detailpage/13560601', published_at: '2017-06-19', publication_date_status: 'Official date displayed on directly opened page; event dates are stated in the retrospective.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_post_event_result_and_vote_scope_notice', source_level: 'A_official_event_result_retrospective_and_archive_announcement', observed_via: 'The official page says the January 21–22, 2017 Request Hour Best 100 selected from 969 songs by fan votes, and identifies 「Maxとき315号」 as the winning song. The winner result is official; the source does not give ballot count, unique voters or each player’s vote.', content_sensitivity: 'public_group_event_result_and_fan_vote_format', rights_status: 'Metadata and paraphrase only; no video or full article copied.', claims: [claimIds[3]] },
  { id: sourceIds[4], title: 'NGT48官方：劇場一周年公演與TDC首次單獨演唱會曲目回顧', url: 'https://ngt48.jp/discography/detail/7', published_at: '2017-07-07', publication_date_status: 'Official product page is dated 2017-07-07 and retrospectively dates the recorded shows.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_release_page_with_completed_show_dates_and_setlists', source_level: 'A_official_performance_archive_listing_and_setlist_retrospective', observed_via: 'NGT48’s official release page says the January 10 theatre anniversary performance ended with all 26 members performing 「Maxとき315号」; it says the February 20 first solo TDC concert opened and closed with the song. This is an official retrospective/setlist record, not proof of a player’s attendance or viewing.', content_sensitivity: 'public_group_performance_archive', rights_status: 'Metadata and paraphrase only; no video or booklet copied.', claims: [claimIds[4], claimIds[5]] },
  { id: sourceIds[5], title: 'ORICON：NGT48全國媒體宣傳、以及高倉萌香作「Maxとき315号」Center的同期報道', url: 'https://www.oricon.co.jp/news/2088957/full/', published_at: '2017-04-10T16:44:00+09:00', publication_date_status: 'Article timestamp directly opened.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_contemporaneous_media_visit_and_song_center_report', source_level: 'B_contemporaneous_press_report_with_named_member_role', observed_via: 'ORICON names 高倉萌香 as center of 「Maxとき315号」 and says five members visited its newsroom; it also reports that 25 NGT48 members were due to promote the major-label debut in 16 cities across April 10–11. Keep this as the article’s reported press-tour plan and attributed member role, not complete proof that all 16 stops took place.', content_sensitivity: 'public_media_visit_member_role_and_group_promotion_schedule', rights_status: 'Metadata and paraphrase only; no photo or full article copied.', claims: [claimIds[6]] },
];

const claimRows = [
  { id: claimIds[0], claim: 'NGT48官方於2016-02-24表示，AKB48十周年單曲「君はメロディー」的NGT48及乃木坂AKB coupling曲已在RecoChoku先行配信，點名「Maxとき315号」。這建立一條早於3月9日實體單曲發售的官方數位接觸路徑，不證明玩家下載、付款、所在地可用或實際聽過。', source_ids: [sourceIds[0]], event_date: '2016-02-24', known_since: '2016-02-24', date_precision: 'day; official notice date', verification_status: 'directly_opened_official_early_distribution_notice', scope: 'Individual account, cost, rights territory, catalogue lifetime, listening and player awareness remain unknown.', valid_from: null, valid_to: null },
  { id: claimIds[1], claim: 'JR東日本新潟支社的2016-03-04公告把「Maxとき315号」與新幹線旅行品牌TYO連結，將「ときめき、TYO」電視CM排定3月7日起在新潟縣內各地方台播出，並計劃在縣內車站張貼NGT48海報。公告正文日期為2016年3月4日；PDF搜尋索引顯示的2007年中繼資料與正文不一致，以正文和URL年份為準。實際每台播出及每站張貼尚未核實。', source_ids: [sourceIds[1]], event_date: '2016-03-04/2016-03-07', known_since: '2016-03-04', date_precision: 'announcement day and scheduled TV start day', verification_status: 'primary_company_plan_directly_opened; actual placement not independently confirmed', scope: 'Regional route is a campaign plan; no guaranteed player exposure, travel or purchase.', valid_from: null, valid_to: null },
  { id: claimIds[2], claim: 'NGT48官方唱片目錄將「Maxとき315号（NGT48）」及其Music Video列於AKB48 43rd單曲「君はメロディー」Type D，發售日2016-03-09。這補全既有43rd單曲事件的NGT group-credit與MV入口；官方此頁沒有列出這首歌曲的個別成員名單。', source_ids: [sourceIds[2]], event_date: '2016-03-09', known_since: '2016-03-09', date_precision: 'official catalogue release date', verification_status: 'directly_opened_official_product_page', scope: 'Group credit only; do not invent individual singer rows from the group credit or infer a player bought Type D.', valid_from: null, valid_to: null },
  { id: claimIds[3], claim: 'AKB48官方於2017年6月的Request Hour影音商品公告回顧1月21–22日Best 100從969首作品由粉絲投票選出，第一名為NGT48「Maxとき315号」。此是有明確投票格式與排名的群體回響；公告沒有票數或獨立投票者數量，也不代表全體飯圈共識。', source_ids: [sourceIds[3]], event_date: '2017-01-21/2017-01-22', known_since: '2017-06-19', date_precision: 'event dates are explicit in retrospective official notice; source became available June 19', verification_status: 'official_post_event_result_and_vote_scope', scope: 'Do not assign ballots, access or voting to the player; preserve later archival discovery as a valid entry.', valid_from: null, valid_to: null },
  { id: claimIds[4], claim: 'NGT48官方影音產品頁回顧2017-01-10劇場一周年特別公演，列出全26名成員於Encore共同演唱「Maxとき315号」。這證明官方存檔所記的完成演出與團體曲目，並不證明個別玩家到場或觀看。', source_ids: [sourceIds[4]], event_date: '2017-01-10', known_since: '2017-07-07', date_precision: 'day; dated in later official archive listing', verification_status: 'official_completed_performance_retrospective', scope: 'One group song performance, not 26 new independent personal anecdotes or continuous membership evidence.', valid_from: null, valid_to: null },
  { id: claimIds[5], claim: 'NGT48官方影音產品頁回顧2017-02-20於TDC Hall舉行首次單獨演唱會，26人以「Maxとき315号」開場並再次以之作Encore收尾。這支持同一首地方歌由早期宣傳累積到大型舞台的回聲，不代表玩家在場或該演出為所有觀眾的共同記憶。', source_ids: [sourceIds[4]], event_date: '2017-02-20', known_since: '2017-07-07', date_precision: 'day; dated in later official archive listing', verification_status: 'official_completed_concert_retrospective', scope: 'Setlist and 26-member group count come from a later official archive listing; no player viewing or member-year is inferred.', valid_from: null, valid_to: null },
  { id: claimIds[6], claim: 'ORICON於2017-04-10報道高倉萌香為「Maxとき315号」Center，並記NGT48 25名成員將分赴16個城市宣傳4月12日主流出道單曲。這是同期媒體對指定成員職位與巡迴宣傳計劃的報道，沒有證明16站全數完成；此批保留她的名字於群體媒體事件，不建立尚未完成AKB名冊身份對照的成員年度候選。', source_ids: [sourceIds[5]], event_date: '2017-04-10/2017-04-11', known_since: '2017-04-10', date_precision: 'article timestamp and scheduled two-day PR route', verification_status: 'directly_opened_contemporaneous_media_report; route completion not established', scope: 'Name/role is attributed to ORICON. Do not infer player reaction, private member personality or full attendance at the announced tour.', valid_from: null, valid_to: null },
];

const eventsToAdd = [
  { id: newEventIds[0], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-02-24', known_since: '2016-02-24', kind: 'official_coupling_song_early_digital_release', title: '實體單曲前兩週：先在RecoChoku遇見新潟的歌', source_ids: [sourceIds[0]], claim_ids: [claimIds[0]], digital_route: { service: 'レコチョク', official_notice: 'early distribution had started', item: 'NGT48「Maxとき315号」', individual_price_account_region_and_catalogue_lifetime_known: false }, verification_status: 'Official notice documents an early digital route, not a specific listener.', actual_attendance: 'No individual download, account, purchase or listening inferred.', playability: 'research_only; a player may hear it through a permitted digital route, hear about it from a friend, wait for physical release, or never encounter it', related_event_ids: [singleId, newEventIds[1], newEventIds[2]], scope_note: 'A digital catalogue entry is distinct from user access; do not make purchase mandatory.' },
  { id: newEventIds[1], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-03-04/2016-03-07', known_since: '2016-03-04', kind: 'regional_rail_travel_campaign_announcement_and_local_tv_schedule', title: '新潟車站望向東京：TYO × NGT48的地方宣傳窗', source_ids: [sourceIds[1]], claim_ids: [claimIds[1]], campaign: { sponsor: 'JR東日本新潟支社', travel_brand: 'TYO', song: 'Maxとき315号', tv_commercial_start_scheduled: '2016-03-07', broadcast_scope: 'local Niigata broadcasters', station_poster_status: 'announced for stations in Niigata prefecture; actual station-by-station placement unverified', commercial_title: 'ときめき、TYO', narrative: 'high-school friends leave Niigata for Tokyo by Joetsu Shinkansen' }, verification_status: 'Primary company plan directly opened; actual transmission and poster placements not verified.', actual_attendance: 'No player presence at Niigata Station, ad viewing or travel inferred.', playability: 'research_only; a Niigata resident might notice the spot at home or at a station, a Tokyo resident might meet the song online, and another player may miss it entirely', related_event_ids: [newEventIds[0], singleId, newEventIds[2]], scope_note: 'Geography changes the possible encounter; it does not guarantee exposure or a trip.' },
  { id: newEventIds[2], generation: 0, member_ids: [], member_names_ja: [], event_date: '2017-01-21/2017-01-22', known_since: '2017-06-19', kind: 'fan_voted_request_hour_song_first_place', title: '去年新認識的一首歌，成為969曲投票中的第1位', source_ids: [sourceIds[3]], claim_ids: [claimIds[3]], result: { competition: 'AKB48グループ リクエストアワー セットリストベスト100 2017', eligible_song_count: 969, choice_method: 'fan vote', song: 'Maxとき315号', rank: 1, ballot_count_and_unique_voters: 'not stated in this source' }, verification_status: 'Official retrospective result and ballot scope.', actual_attendance: 'No player ballot, theatre attendance, stream access or reaction inferred.', playability: 'research_only; earlier exposure may make the result feel personal, while a new fan may discover the song only through the ranking and a non-voter can still follow the result', related_event_ids: [newEventIds[0], singleId, newEventIds[3], newEventIds[4]], scope_note: 'A high placement can be a delayed echo of prior interest; do not treat fan vote result as universal preference.' },
  { id: newEventIds[3], generation: 0, member_ids: [], member_names_ja: [], event_date: '2017-01-10', known_since: '2017-07-07', kind: 'ngt_theatre_first_anniversary_song_return', title: '劇場一周年Encore：26人で歌う「Maxとき315号」', source_ids: [sourceIds[4]], claim_ids: [claimIds[4]], performance: { venue: 'NGT48劇場', show: '劇場オープン1周年特別記念公演', attendance_group_count_reported: 26, song: 'Maxとき315号', set_position: 'encore', status: 'official retrospective marks event as held' }, verification_status: 'Later official video product page retrospectively records the performance and song.', actual_attendance: 'No player attendance or viewing inferred.', playability: 'research_only; local theatre access, delayed home video, news, or no encounter are separate paths', related_event_ids: [newEventIds[2], newEventIds[4]], scope_note: 'The recorded group count and song are a shared group fact, not individual biographies.' },
  { id: newEventIds[4], generation: 0, member_ids: [], member_names_ja: [], event_date: '2017-02-20', known_since: '2017-07-07', kind: 'first_solo_concert_song_opener_and_closer', title: '初單獨演唱會的首尾同一曲：Maxとき315号', source_ids: [sourceIds[4]], claim_ids: [claimIds[5]], performance: { venue: 'TOKYO DOME CITY HALL', show: 'NGT48 1周年記念コンサート in TDC ～Maxときめかせちゃっていいですか？～', group_count_reported: 26, opening_song: 'Maxとき315号', closing_song: 'Maxとき315号', status: 'official retrospective marks event as held' }, verification_status: 'Later official product page directly names the completed event and song positions.', actual_attendance: 'No player ticket, travel or stream inferred.', playability: 'research_only; a local fan may choose a distant trip, a worker may wait for the archive, and a later listener may enter the story through the repeated opening/closing motif', related_event_ids: [newEventIds[2], newEventIds[3], newEventIds[5]], scope_note: 'The venue is in Tokyo, so NGT’s Niigata origin and a Tokyo concert create an explicit regional travel decision without requiring attendance.' },
  { id: newEventIds[5], generation: 0, member_ids: [], member_names_ja: ['高倉萌香'], event_date: '2017-04-10', known_since: '2017-04-10', kind: 'major_debut_media_visit_and_attributed_song_center_role', title: '出道宣傳走出新潟：同期報道標記高倉萌香為歌曲Center', source_ids: [sourceIds[5]], claim_ids: [claimIds[6]], media_report: { outlet: 'ORICON', visit_date: '2017-04-10', named_member_count: 5, cited_song_role: { member: '高倉萌香', role: 'Maxとき315号 Center' }, group_pr_route: { members_reported: 25, cities_announced: 16, announced_dates: '2017-04-10/2017-04-11', completion_of_all_stops_verified: false } }, verification_status: 'Contemporaneous press report; member role and remaining promotion plan attributed to ORICON.', actual_attendance: 'The newsroom visit is reported; completion of every announced PR stop and player exposure are unknown.', playability: 'research_only; a fan may see the newsroom article, a city-specific PR story, or discover the center role years later; no member-personal interaction is inferred', related_event_ids: [newEventIds[2], newEventIds[4]], scope_note: 'The named member role is retained at group-event level because the current canonical AKB member-year index does not contain a verified Takakura identity/year row.' },
];

const report = `# H422｜《Maxとき315号》：新潟地方入口與翌年投票回響

**狀態：research-only。** 這條線把一首歌從數位先行、地方交通宣傳、AKB單曲收錄走到Request Hour第1位與NGT劇場／東京單獨演唱會的重演連起來。研究事件是可選遭遇素材，不是每位玩家都會經歷的固定傳記；runtime、存檔、replay及凍結v0.11均未改。

## 來源核對與原有資料去重

H203已記錄AKB48 43rd「君はメロディー」的主打歌21名歌手及2016-03-09發售；該 Type A 的官方產品頁不能單獨證明 Type D 的 NGT48 coupling。H422因此直接開啟NGT48官方目錄的 Type D 頁，把「Maxとき315号」與其MV加回既有43rd release事件，而不另造一個發售日或將NGT48 credit誤認成21名主打成員之一。

本批新增6來源、7主張、6筆群體事件，更新既有43rd單曲事件1筆，新增1列矩陣。新增身份、人年、成員候選及日期presence皆0。高倉萌香的Center職務只保留在ORICON支持的群體媒體事件中；此批沒有足以把她映射到AKB 1–22期canonical成員人年的資料，因此不捏造新identity或把她塞入AKB世代表。

## 歷史軌跡

2016年2月24日，NGT48官方先公告「Maxとき315号」已在RecoChoku開始先行配信，早於3月9日的AKB48十周年單曲。這令玩家可能先在數位目錄看到歌、由同學轉發，或等實體CD；帳戶資格、費用、所在市場、實際下載和收聽均未知。[NGT48先行配信公告](https://ngt48.jp/news/detail/100000525)

3月4日，JR東日本新潟支社公布TYO與NGT48及該曲合作。公司把「ときめき、TYO」CM排定3月7日起在新潟縣地方台播映，亦計劃在縣內車站張貼海報；廣告以新潟站、上越新幹線和幾位高中生前往東京為連續故事。這給新潟居民一個家中電視或車站的可選第一次接觸點；通勤者可能只看見海報的一角，外縣玩家則可能完全遇不到。官方頁只證明計劃與開始日期，尚未逐台、逐站核實實際投放。PDF正文日期是2016-03-04；搜尋索引錯列2007年份，故不使用索引日期。[JR東日本新潟支社公告](https://www.jreast.co.jp/niigata/press/20160304ngt48.pdf)

NGT48官方唱片頁列 Type D 於3月9日發售，CD及DVD均收錄「Maxとき315号」；此為 group credit，該頁沒有列出該曲每位歌手。選 Type D、只聽數位版、同事在車上播給你聽、或把此曲跳過都可以，沒有強迫購買分支。[NGT48官方Type D唱片頁](https://ngt48.jp/discography/detail/1)

到2017年，舞台回響增加兩種入口。官方回顧記1月21–22日Request Hour Best 100從969曲以粉絲投票選出，第一名是「Maxとき315号」；票數和獨立投票者數量沒有列出，所以只保存名次與玩法形式。NGT48官方影音頁記劇場一周年Encore由26名成員一起唱這首歌；2月20日首次單獨TDC演唱會則用它開場又收尾。這些群體演出可以讓舊聞在多年後重新變成玩家的「起點」，但不代表所有NGT飯都投了票或所有觀眾都到場。[AKB48 Request Hour 2017官方回顧](https://www.akb48.co.jp/news/detailpage/13560601)；[NGT48一周年公演與演唱會官方影音頁](https://ngt48.jp/discography/detail/7)

4月10日，ORICON同期報道高倉萌香是此曲Center，並記載NGT48 25名成員分赴16個城市宣傳首張主流出道單曲的計劃。這提供一個具名成員角色與地域巡迴媒體入口；計劃的16站是否全數實現仍未核實。此角色屬公開工作，不推導其私下性格、玩家與成員的私人感情或粉絲對她的統一評價。[ORICON 4月10日同期報道](https://www.oricon.co.jp/news/2088957/full/)

## 可改寫成的人生遭遇（未接入玩法）

- **新潟中學生／高中生：** 家中電視播到TYO短CM，放學路過新潟站又看見「NOW! GO to TOKYO」海報；可問朋友她們是誰、回家找歌、只記住新幹線，或無感離開。歌被數位推薦到手機亦可成為較晚入口。
- **新潟輪班工作者：** 換班時錯過電視廣告，只在站內看見海報；若當月收入、交通和休假不合適，仍可免費搜尋、等CD店試聽、看後來劇場報道，或者把關注留待明年。
- **東京／海外玩家：** 不會自動看到新潟地方廣告；可從RecoChoku入口、同學分享、官方單曲目錄或次年Request Hour結果認識此曲。地區可用性必須另外核實，不把官方新聞頁當成授權地區無限制。
- **多年後回坑者：** 先看到「969曲第1位」的資料，再回聽當年曲目、追看劇場一周年或單獨演唱會影像。可由結果倒追地方起源，但不能把後來的排名倒灌成2016年已知的必然結局。

興趣記憶可從「新幹線廣告第一次聽見」「只認得歌名，隔年才知道由NGT48演唱」「為第一名回頭補聽」「劇場Encore成為晚到入口」生成。這些是玩法提案而非實作；不消費、不投票、不旅行、不看直播或錯過廣告都不扣粉絲度。

## 邊界與缺口

- JR東日本來源為主要公司PDF正文，搜尋中繼資料日期衝突已明示；電視播出自3月7日起及車站海報屬公告安排，未聲稱各地實際投放全數完成。
- RecoChoku公告證明曾有先行配信公告，不證明免費、可跨區、玩家有帳戶或有收聽。
- NGT官方 Type D 頁僅以團體名義列出「Maxとき315号」，未提供個別名單；不從後來名冊回填2016 lineup。
- Request Hour的969首與第一名來自官方回顧，沒有票數、獨立投票人數或玩家投票事實。
- 劇場及TDC演出以官方影音商品頁回顧；實際觀眾席、直播及玩家觀看未知。ORICON的16城市巡迴是報道中的計劃，非全站完成證明。
- Takakura的中心職務有ORICON同期報道，但當前AKB canonical cohort/person-year索引沒有足夠證據建立對應，因此保留在群體事件，不添人年。

## 結果及驗收

- 新增6來源／7主張／6群體事件；更新既有43rd單曲事件1筆；新增身份、人年、成員候選、日期presence均0。
- H422後總庫：1,689來源／1,720主張／1,272群體記錄／4,430成員候選；421身份／1,070已知人年（分母未知）／2,895日期證據。
- 矩陣預期410列／409檢查／392缺口／16部分／2僅參考／0完整。
- 指定驗收器只檢查研究資料一致性與凍結版本，不代表遊戲玩法或瀏覽器實玩。
`;

const batchNote = '- [x] H422｜《Maxとき315号》新潟地方宣傳與翌年Request Hour回響：新增6來源／7主張／6群體事件，更新既有43rd單曲事件1筆；記錄RecoChoku先行配信、新潟縣CM／車站海報計劃、Type D歌曲與MV、969曲投票第1位、劇場一周年Encore、TDC首單獨演唱會首尾重現，以及ORICON記錄高倉萌香Center與16城宣傳計劃。未知實際廣告投放、播放器／地域資格、投票數與16站完成情況均保留。新增身份／人年／成員候選／日期presence為0；不把NGT群體歌曲credit倒灌為個人名單。research-only，詳見[H422研究稿](' + reportPath + ').';

let h421Report = text(h421ReportPath);
let inventory = text(paths.inventory);
inventory = replaceOnce(inventory, '### H421｜島崎遥香的最後Center單曲、畢業公演與直播中斷', `### H422｜《Maxとき315号》新潟地方入口與2017 Request Hour回響（S1686–S1691／C1714–C1720）
- [NGT48官方RecoChoku先行配信公告](https://ngt48.jp/news/detail/100000525)記2016-02-24已先行配信「Maxとき315号」；[JR東日本新潟支社PDF](https://www.jreast.co.jp/niigata/press/20160304ngt48.pdf)正文日期2016-03-04、排定新潟地方台3月7日起播TYO CM及縣內車站海報，實際逐站投放未知。
- [NGT48官方43rd Type D目錄](https://ngt48.jp/discography/detail/1)直列3月9日發售、歌曲及MV，僅支持NGT48 group credit，未列個別歌手；更新既有43rd事件，不另造release。AKB48官方回顧1月21–22日2017 Request Hour於969首粉絲投票中選出第1位；[NGT48官方一周年影音頁](https://ngt48.jp/discography/detail/7)回顧劇場Encore與TDC首單獨演唱會首尾曲；ORICON另記高倉萌香Center及16城PR計劃，未證全數完成。新增6群體事件／0身份、人年、候選與日期presence。詳見[H422研究稿](${reportPath}).

### H421｜島崎遥香的最後Center單曲、畢業公演與直播中斷`, 'Cannot find H421 inventory insertion anchor.');
let readme = text(paths.readme); readme = replaceOnce(readme, '\n\n- [x] H421｜', `\n\n${batchNote}\n- [x] H421｜`, 'Cannot find README H421 anchor.');
let progress = text(paths.progress); progress = replaceOnce(progress, '- [x] H421｜', `${batchNote}\n- [x] H421｜`, 'Cannot find PROGRESS H421 anchor.');
let reportIndex = text(paths.reportIndex); reportIndex = replaceOnce(reportIndex, '- [x] H421｜', `${batchNote}\n- [x] H421｜`, 'Cannot find research report H421 anchor.');
let handoff = text(paths.handoff); handoff = replaceOnce(handoff, '## Latest checkpoint — H421', `## Latest checkpoint — H422\n${batchNote}\n\n## Previous checkpoint — H421`, 'Cannot find CODEX_HANDOFF H421 anchor.');
let debug = text(paths.debug); debug = replaceOnce(debug, '## Current checkpoint — after H421', `## Current checkpoint — after H422\n- H422 adds the Niigata regional-entry arc for 「Maxとき315号」: official RecoChoku early distribution, JR East local TV/poster plan, official Type D credit, 2017 Request Hour win, theatre/TDC recurrences and ORICON’s attributed Takakura center role. The local ad was planned; actual station placements and every PR stop are not proven. No new identity/member-year/member candidate/date-presence.\n- Totals: 1,689 sources / 1,720 claims / 1,272 group records / 4,430 member candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,895 date facts. Matrix 410 / 409 / 392 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- H422 validator result will be recorded after the designated research validator runs.\n\n## Previous checkpoint — after H421`, 'Cannot find DEBUG_HANDOFF H421 anchor.');
let tasks = text(paths.tasks); tasks = replaceOnce(tasks, '- [x] H421：', '- [x] H422：整理《Maxとき315号》地方入口與延後回響；6來源／7主張／6群體事件／更新43rd release事件1筆。新增0身份、人年、成員候選、日期presence；新聞計劃與實際曝光分開。research-only。\n- [x] H421：', 'Cannot find TASKS H421 anchor.');

let validator = text(paths.validator);
validator = validator.replace(/,'H421'(?=\])/g, ",'H421','H422'");
const h421Start = validator.indexOf("check('H421 verifies the 2016 Shimazaki final-single");
const h420Start = validator.indexOf("check('H420 preserves 2016 preliminary-result media scope", h421Start);
need(h421Start >= 0 && h420Start > h421Start, 'Cannot locate H421 validator block to make it cumulative.');
let h421Block = validator.slice(h421Start, h420Start);
for (const [before, after] of [
  ['historyMatrix.counts.rows===409', 'historyMatrix.counts.rows>=409'], ['historyMatrix.counts.checks===408', 'historyMatrix.counts.checks>=408'], ['historyMatrix.counts.gap===391', 'historyMatrix.counts.gap>=391'],
  ['sources.length===1683', 'sources.length>=1683'], ['claims.length===1713', 'claims.length>=1713'], ['groupEvents.length===1266', 'groupEvents.length>=1266'],
  ['memberEvents.length===4430', 'memberEvents.length>=4430'], ['coverage.counts.source_member_event_candidate_rows===4430', 'coverage.counts.source_member_event_candidate_rows>=4430'],
  ["researchSummary.latest_research_batch==='H421'", "['H421','H422'].includes(researchSummary.latest_research_batch)"],
]) h421Block = replaceOnce(h421Block, before, after, `Cannot make H421 validator forward compatible: ${before}`);
validator = validator.slice(0, h421Start) + h421Block + validator.slice(h420Start);
const h422Check = [
  "check('H422 verifies the 2016 Niigata regional entry and 2017 Max Toki fan-vote echo',()=>{",
  " const ids=" + JSON.stringify(sourceIds) + ",cids=" + JSON.stringify(claimIds) + ",eids=" + JSON.stringify(newEventIds) + ";",
  " const src=ids.map(id=>sources.find(x=>x.id===id)),cls=cids.map(id=>claims.find(x=>x.id===id)),ev=eids.map(id=>groupEvents.find(x=>x.id===id)),old=groupEvents.find(x=>x.id==='" + singleId + "'),row=historyMatrix.rows.find(x=>x.id==='H422'),report=readFileSync(resolve(root,'" + reportPath + "'),'utf8');",
  " requireValue(src.length===6&&src[0]?.retrieval_status.includes('early_digital_distribution')&&src[1]?.retrieval_status.includes('primary_company_press_release')&&src[2]?.retrieval_status.includes('official_discography')&&src[3]?.retrieval_status.includes('official_post_event_result')&&src[4]?.retrieval_status.includes('official_release_page')&&src[5]?.retrieval_status.includes('contemporaneous_media_visit'),'H422 must keep all opened official/company sources and the attributed media report.');",
  " requireValue(cls.length===7&&cls[0]?.claim.includes('RecoChoku')&&cls[1]?.claim.includes('3月7日')&&cls[2]?.claim.includes('Type D')&&cls[3]?.claim.includes('969曲')&&cls[4]?.claim.includes('26名')&&cls[5]?.claim.includes('開場')&&cls[6]?.claim.includes('高倉萌香'),'H422 claims must preserve digital access, local campaign, catalogue, vote result, theatre, TDC and attributed center role.');",
  " requireValue(ev.length===6&&ev.every(x=>x?.playability?.includes('research_only'))&&ev[0]?.digital_route?.service==='レコチョク'&&ev[1]?.campaign?.station_poster_status.includes('unverified')&&ev[2]?.result?.rank===1&&ev[2]?.result?.eligible_song_count===969&&ev[3]?.performance?.status.includes('retrospective')&&ev[4]?.performance?.opening_song==='Maxとき315号'&&ev[4]?.performance?.closing_song==='Maxとき315号'&&ev[5]?.media_report?.group_pr_route?.completion_of_all_stops_verified===false,'H422 events must separate regional plan, fan vote result and later group-stage echoes.');",
  " requireValue(old?.source_ids.includes('AKB15-S1688')&&old?.claim_ids.includes('AKB15-C1716')&&old?.regional_song_access?.individual_member_credit_page_does_not_name_singers===true,'H422 must enrich the existing 43rd single and preserve group-only credit scope.');",
  " requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===410&&historyMatrix.counts.checks===409&&historyMatrix.counts.gap===392&&sources.length===1689&&claims.length===1720&&groupEvents.length===1272&&memberEvents.length===4430&&coverage.counts.source_member_event_candidate_rows===4430&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&researchSummary.latest_research_batch==='H422'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only')&&report.includes('JR東日本'),'H422 totals, unknown denominator and unchanged research-only runtime must reconcile.');",
  "});",
].join('\n');
need(!validator.includes("check('H422 verifies the 2016 Niigata regional entry"), 'H422 validator already exists.');
validator = replaceOnce(validator, "check('H421 verifies the 2016 Shimazaki final-single", h422Check + "\n\ncheck('H421 verifies the 2016 Shimazaki final-single", 'Cannot insert H422 before H421 validator.');

const h422Row = { id: 'H422', subject: '《Maxとき315号》新潟地方宣傳入口、粉絲投票第1位與劇場／TDC延後回響', year_range: '2016-02-24 to 2017-04-11', claim_ids: claimIds, claim_source: akb + 'claims.json',
  research_status: 'Direct official notices, railway-company campaign plan, official product pages, official vote-result retrospective and contemporaneous ORICON report are separated. Local advertising placements, individual digital eligibility/listening, vote counts, all announced PR stops and complete NGT singer roster remain unknown.',
  runtime_status: 'gap', runtime_verified: false, acceptance_contract: 'Link the official RecoChoku early release and Niigata-local TYO advertisement plan to the existing 43rd single release; preserve the 2017 969-song vote and first-place outcome plus theatre/TDC performances as delayed echoes. Keep the JR East schedule separate from verified player exposure; do not infer purchases, ballots, trips, universal fan opinion or NGT individual member-year identities. All scene branches are research-only; no runtime, save, replay or v0.11 behavior is claimed.',
  evidence: [...sourceIds.map((id) => akb + 'sources.json#' + id), ...claimIds.map((id) => akb + 'claims.json#' + id), ...newEventIds.map((id) => akb + 'events.json#' + id), akb + 'events.json#' + singleId], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Group-level historical arc only; no member candidate or AKB cohort identity was created. The cited Takakura role stays attributed to ORICON within the group event.' };
matrix.rows.push(h422Row); matrix.counts.rows = 410; matrix.counts.checks = 409; matrix.counts.gap = 392;
events.push(...eventsToAdd); sources.push(...sourceRows); claims.push(...claimRows);
single.source_ids = [...new Set([...(single.source_ids ?? []), sourceIds[2]])]; single.claim_ids = [...new Set([...(single.claim_ids ?? []), claimIds[2]])];
single.regional_song_access = { source_ids: [sourceIds[0], sourceIds[1], sourceIds[2]], claim_ids: [claimIds[0], claimIds[1], claimIds[2]], early_digital_notice: '2016-02-24 RecoChoku; individual terms and player access unknown', niigata_local_campaign: '2016-03-04 announcement; TV schedule starts 2016-03-07; actual station placements unverified', group_track_and_music_video: 'Official Type D page lists Maxとき315号 and MV; group credit only', individual_member_credit_page_does_not_name_singers: true, delayed_2017_request_hour_echo: newEventIds[2] };

coverage.updated_at = '2026-11-17'; summary.date = '2026-11-17';
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = members.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H422'; summary.latest_research_batch_date = '2026-11-17'; summary.latest_batch_sources_added = 6; summary.latest_batch_claims_added = 7;
summary.latest_batch_group_events_added = 6; summary.latest_batch_group_events_updated = 1; summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_member_event_candidates_updated = 0; summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0; summary.latest_batch_member_year_names = '';
summary.latest_batch_member_years_updated = 0; summary.latest_batch_member_year_names_updated = ''; summary.latest_batch_identity_records_added = 0; summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0; summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0; summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = ''; summary.latest_batch_member_year_pairs = ''; summary.latest_batch_completed_member_topics = 0; summary.latest_batch_completed_member_topic_names = '';
summary.latest_batch_topic_counts = {}; summary.latest_batch_member_event_candidates_counted = 0; summary.latest_batch_topic_counts_by_member = {};
summary.latest_batch_counts = { sources: 6, claims: 7, group_events_added: 6, group_events_updated: 1, member_event_rows_added: 0, member_event_candidates_added: 0, member_event_candidates_updated: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.latest_research_batch_counts = summary.latest_batch_counts; summary.h422_sources_added = 6; summary.h422_claims_added = 7; summary.h422_group_events_added = 6; summary.h422_group_events_updated = 1; summary.h422_member_event_candidates_added = 0; summary.h422_member_years_added = 0; summary.h422_identities_added = 0; summary.h422_runtime_changed = false; summary.h422_matrix_rows_added = 1;
summary.latest_research_batch_note = batchNote; summary.latest_batch = batchNote; summary.latest_batch_note = batchNote;
summary.latest_batch_source_note = 'Six primary official/company and contemporaneous media sources support a Niigata digital/local campaign route and sourced 2017 group echoes; the station placements, player access, ballot totals and all-city PR completion are explicitly unknown.';
summary.member_year_coverage.source_member_event_candidate_rows = coverage.counts.source_member_event_candidate_rows; summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.member_year_coverage.verified_member_year_denominator = null;

const filesToBackup = [...new Set([...Object.values(paths), 'output/r15/research-validation.json'])];
mkdirSync(resolve(root, backupDir), { recursive: false });
for (const p of filesToBackup) copyFileSync(resolve(root, p), resolve(root, backupDir, p.replaceAll('/', '__')));
putText(reportPath, report); putJson(paths.sources, sources); putJson(paths.claims, claims); putJson(paths.events, events); putJson(paths.members, members);
putJson(paths.coverage, coverage); putJson(paths.summary, summary); putJson(paths.matrix, matrix); putText(paths.validator, validator);
putText(paths.inventory, inventory); putText(paths.readme, readme); putText(paths.progress, progress); putText(paths.reportIndex, reportIndex);
putText(paths.handoff, handoff); putText(paths.debug, debug); putText(paths.tasks, tasks);
console.log(JSON.stringify({ batch: 'H422', backup: backupDir, sources_added: 6, claims_added: 7, events_added: 6, events_updated: 1, member_rows_added: 0,
  totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_candidates: members.length, matrix: matrix.counts } }, null, 2));
