import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => {
  const byId = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) byId.set(row.id, { ...byId.get(row.id), ...row });
  return [...byId.values()];
};
const appendUnique = (rows, values) => [...new Set([...(rows ?? []), ...values])];

const sourceRows = [
  {
    id: 'AKB15-S600', title: 'ORICON：AKB48 announces the first 紅白対抗歌合戦',
    url: 'https://www.oricon.co.jp/news/2004426/full/', published_at: '2011-12-05T21:13:00+09:00',
    publication_date_status: 'ORICON page displays December 5, 2011 at 21:13 JST.', retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_named_media_event_announcement_directly_accessed',
    observed_via: 'ORICON reports the planned December 20 event at TOKYO DOME CITY HALL as an AKB48 red/white song contest ahead of the separate New Year’s Eve NHK 紅白歌合戦. The article says ticket and team details would follow; no individual player awareness is established.',
    content_sensitivity: 'public event announcement; distinguish the group contest from NHK broadcast', claims: ['AKB15-C591'],
  },
  {
    id: 'AKB15-S601', title: 'AKB48公式ニュース：2011年紅白對抗歌合戰電影館中繼票務',
    url: 'https://www.akb48.co.jp/news/detailpage/3781', published_at: '2011-12-09',
    publication_date_status: 'Official page is dated December 9, 2011; direct page extraction was unavailable, but the official indexed text gives the ticket schedule.', retrieved_at: '2026-10-27',
    source_level: 'A_official_contemporaneous_cinema_ticket_notice_verified_via_official_search_index',
    observed_via: 'The official notice says the December 20 cinema relay schedule was set, with ticket sales through Ticket Pia except Okinawa; pre-lottery ran December 10–16 and general sales began December 17. Some cinemas planned delayed screenings starting at 20:00. It does not identify the complete cinema list, price, sales result, or any player’s attendance.',
    content_sensitivity: 'announced screening and ticket route only; no assumed availability or attendance', claims: ['AKB15-C592'],
  },
  {
    id: 'AKB15-S602', title: 'ORICON：2011年AKB版紅白的分組及海外電影館投票地區',
    url: 'https://www.oricon.co.jp/news/2004776/full/', published_at: '2011-12-15T21:06:00+09:00',
    publication_date_status: 'ORICON page displays December 15, 2011 at 21:06 JST.', retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_named_media_pre_event_lineup_and_access_report_directly_accessed',
    observed_via: 'ORICON reports the pre-announced roster and team split: 高橋みなみ leads Red, 大島優子 leads White; Red adds NMB48 and White adds SKE48 and HKT48. It names Hong Kong, Taiwan, South Korea, and Singapore among overseas cinema relay locations whose viewers were included in the competition vote. This is a pre-event roster, not proof that every announced person appeared; individual cinema sites and overseas ticket conditions are not listed.',
    content_sensitivity: 'public scheduled roster and reported overseas regions; do not infer local venue access', claims: ['AKB15-C592'],
  },
  {
    id: 'AKB15-S603', title: 'AKB48公式活動回顧：AKB48紅白対抗歌合戦レポ part1',
    url: 'https://www.akb48.co.jp/news/detailpage/6223', published_at: '2011-12-24',
    publication_date_status: 'Official retrospective report is dated December 24, four days after the event.', retrieved_at: '2026-10-27',
    source_level: 'A_official_contemporaneous_event_recap_directly_accessed',
    observed_via: 'The official report describes the December 20 event, its opening circle, repeated rehearsals, DiVA and ノースリーブス opening performances, the two captains, guest judges, named shuffled units and performances, and the JKT48 introduction. It reports 150-plus people in the opening circle, not a verified full event roster or ticketed audience count.',
    content_sensitivity: 'public event recap; quoted staff impressions are not universal fan sentiment', claims: ['AKB15-C593', 'AKB15-C596'],
  },
  {
    id: 'AKB15-S604', title: 'AKB48公式活動回顧：AKB48紅白対抗歌合戦レポ part2',
    url: 'https://www.akb48.co.jp/news/detailpage/6222', published_at: '2011-12-24',
    publication_date_status: 'Official retrospective report is dated December 24, four days after the event.', retrieved_at: '2026-10-27',
    source_level: 'A_official_contemporaneous_event_recap_and_vote_account_directly_accessed',
    observed_via: 'The official report names later units, describes the final performances and single medley, and gives a 12-vote composition: one aggregated cinema vote, one Google real-time-viewer vote, seven judge votes, one venue vote, and two captain votes. It says the cinema, Google+, and venue votes went to White, then records White winning. It does not give the final numeric score.',
    content_sensitivity: 'public vote process and result; retain the unresolved total-score discrepancy with a later official recap', claims: ['AKB15-C594', 'AKB15-C595'],
  },
  {
    id: 'AKB15-S605', title: 'MANTANWEB：第1回AKB48紅白対抗歌合戰結果及事前名單',
    url: 'https://mantan-web.jp/article/20111220dog00m200044000c.html', published_at: '2011-12-20T20:17:00+09:00',
    publication_date_status: 'MANTANWEB page displays December 20, 2011 at 20:17 JST.', retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_named_media_event_report_directly_accessed',
    observed_via: 'MANTANWEB reports the event was held at TOKYO DOME CITY HALL and White won. It describes 139 participants and reproduces the pre-announced roster. Its 139 figure has a different stated scope from the official recap’s 150-plus opening-circle count; the sources do not define a directly comparable counting method.',
    content_sensitivity: 'attributed event report and pre-announced roster; preserve count scope and do not generalize attendance', claims: ['AKB15-C595', 'AKB15-C596'],
  },
  {
    id: 'AKB15-S606', title: 'AKB48官方紅白對抗歌合戰特設頁：2011年set list retrospective',
    url: 'https://www.akb48.co.jp/akb48_kouhaku_6th/', published_at: null,
    publication_date_status: 'Current official sixth-event microsite contains an archive headed SET LIST 2011; the initial publication date of that archive section is not stated.', retrieved_at: '2026-10-27',
    source_level: 'A_official_retrospective_setlist_directly_accessed',
    observed_via: 'The official archive lists the 2011 winner as White 7 votes to Red 4 and names its shuffled-unit performances and selected performers. Its 7+4 total is 11, while the 2011 official report enumerates 12 vote components. Preserve the difference; do not infer which tally or component is missing. The archive is used only for its listed names, songs and later score, not as a contemporaneous knowledge date.',
    content_sensitivity: 'retrospective official set list; score mismatch remains unresolved', claims: ['AKB15-C594', 'AKB15-C595'],
  },
  {
    id: 'AKB15-S607', title: 'リセマム：Google+與YouTube直播及視聽者參與方式',
    url: 'https://s.resemom.jp/article/2011/12/20/5544.html', published_at: '2011-12-20T12:41:00+09:00',
    publication_date_status: 'ReseMom page displays December 20, 2011 at 12:41 JST.', retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_named_media_streaming_and_social_features_report_directly_accessed',
    observed_via: 'The article describes YouTube’s wide stage camera and Google+ close-up streams, a Google+ +1 side-selection feature, hashtagged support posts and Hangouts for up to ten viewers watching together. This is a contemporaneous secondary report of the announced interface, not proof of service availability to every location or a player’s use.',
    content_sensitivity: 'platform features reported by a secondary source; account, device, network, and regional access unknown', claims: ['AKB15-C593', 'AKB15-C594'],
  },
  {
    id: 'AKB15-S608', title: 'AKB48公式ニュース：2011年紅白對抗歌合戰YouTube視聽回顧數據',
    url: 'https://www.akb48.co.jp/news/detailpage/4103', published_at: '2012-01-18',
    publication_date_status: 'Official page is dated January 18, 2012.', retrieved_at: '2026-10-27',
    source_level: 'A_official_post_event_stream_metrics_directly_accessed',
    observed_via: 'The official report says the December 20 broadcast had exceeded 2.7 million YouTube views and attributes a 60% Japan / 40% overseas viewing share. It does not identify unique viewers, individual locations, completion, or the access circumstances of any particular player.',
    content_sensitivity: 'retrospective platform metrics; views are not unique persons or proof of local access', claims: ['AKB15-C597'],
  },
  {
    id: 'AKB15-S609', title: 'AKB48公式DVD公告：2011年AKB48紅白対抗歌合戰商品',
    url: 'https://www.akb48.co.jp/news/detailpage/3603', published_at: '2012-03-27',
    publication_date_status: 'Official announcement is dated March 27, 2012 and says the DVD goes on sale the next day.', retrieved_at: '2026-10-27',
    source_level: 'A_official_retrospective_DVD_release_announcement_directly_accessed',
    observed_via: 'The official announcement lists a March 28, 2012 release, two discs, 281 minutes, a 20-page booklet and a randomly included photo. It describes the cover-song shuffle across AKB48, SKE48, NMB48, HKT48 and JKT48, and calls this JKT48’s first appearance. Product purchase and playback are not assumed.',
    content_sensitivity: 'later optional product and public event metadata; do not mirror video, booklet, or photographs', claims: ['AKB15-C593', 'AKB15-C597'],
  },
];

const claims = [
  {
    id: 'AKB15-C591',
    claim: 'ORICON於2011-12-05報道AKB48將於12月20日在TOKYO DOME CITY HALL舉行首次「AKB48 紅白対抗歌合戦」，讓成員分成紅、白組作歌曲對決。這是AKB48自辦活動，與12月31日播出的NHK「紅白歌合戦」分開；公告不證明玩家當時知情。',
    source_ids: ['AKB15-S600'], event_date: '2011-12-20', known_since: '2011-12-05',
    date_precision: 'ORICON contemporaneous announcement dated December 5 specifies the December 20 event; the 18:00 start is separately reported on event day.',
    verification_status: 'contemporaneous_announcement_of_first_AKB48_group_red_white_song_battle; separate_from_NHK_program',
    scope: 'Do not conflate with the December 31 NHK 紅白歌合戦 or infer universal awareness.',
  },
  {
    id: 'AKB15-C592',
    claim: '官方12月9日電影館公告列出日本中繼排程、沖繩除外的Ticket Pia售票、12月10–16日先行抽選及12月17日一般發售，部分戲院預定20:00延遲場；未列完整戲院名單、價格、售票結果或出席。ORICON於12月15日報道紅組由高橋みなみ領隊並加入NMB48，白組由大島優子領隊並加入SKE48與HKT48；並點名香港、台灣、韓國、新加坡電影館觀眾納入競賽投票。這是公開的預告地區，不代表每位當地玩家有場次或買到票。',
    source_ids: ['AKB15-S601', 'AKB15-S602'], event_date: '2011-12-15', known_since: '2011-12-09',
    date_precision: 'Official cinema-ticket notice dated December 9; ORICON team and overseas-region report dated December 15.',
    verification_status: 'official_Japan_cinema_schedule_and_contemporaneous_media_named_overseas_cinema_regions; exact_local_access_unknown',
    scope: 'Preserve Japan cinema and named overseas regions as distinct evidence; no exact overseas cinema addresses, prices, local listings, ticket outcomes or player attendance are known here.',
  },
  {
    id: 'AKB15-C593',
    claim: '官方活動回顧與set list記錄AKB48及姊妹團體以「AKB48相關歌曲中非自己持歌」為主題作跨團shuffle演出；JKT48首次登場並以印尼語版「会いたかった」演出。同期二手報道描述YouTube遠景、Google+近鏡、+1紅白選擇、hashtag留言及最多10人的Hangout。平台安排不保證個別玩家能連線、加入帳戶或實際參與。',
    source_ids: ['AKB15-S603', 'AKB15-S606', 'AKB15-S607', 'AKB15-S609'], event_date: '2011-12-20', known_since: '2011-12-20',
    date_precision: 'Event dates to December 20; public event recaps appeared December 20 onward. Retrospective archive first publication date is unknown.',
    verification_status: 'official_recap_and_later_official_setlist_support_named_performances_and_JKT_debut; platform_features_attributed_to_contemporaneous_secondary_report',
    scope: 'A named performance is a shared public event topic, not an individual member-player interaction or a claim about every participant’s reception.',
  },
  {
    id: 'AKB15-C594',
    claim: '官方12月24日活動回顧說勝負共計12票：電影館全體一票、Google即時直播觀眾一票、評審七票、場內觀眾一票、兩位隊長各一票；白組獲電影館、Google+及場內票。官方後來的2011年set list則標白組7票、紅組4票，合計11票，與當日所述12票項目數無法調和，未知缺少或額外的票如何計入。',
    source_ids: ['AKB15-S604', 'AKB15-S606', 'AKB15-S607'], event_date: '2011-12-20', known_since: '2011-12-24',
    date_precision: 'Contemporaneous official recap dated December 24; retrospective official set list has no stated initial publication date.',
    verification_status: 'official_vote_process_and_white_win_verified; numeric_tally_conflict_between_official_records_unresolved',
    scope: 'Do not make a definitive score, assign the discrepancy to a specific vote, or state that any individual player determined the result.',
  },
  {
    id: 'AKB15-C595',
    claim: '官方活動報告及MANTANWEB記錄白組由大島優子領隊獲勝，紅組領隊為高橋みなみ；隊長票中兩人互投對方組別是官方報告明載的台上安排。隊長的投票及現場媒體／官方敘述不代表玩家或全體粉絲都作同一種情緒解讀。',
    source_ids: ['AKB15-S604', 'AKB15-S605', 'AKB15-S606'], event_date: '2011-12-20', known_since: '2011-12-20',
    date_precision: 'Event-night MANTANWEB report and later official recap.',
    verification_status: 'white_team_victory_and_captains_verified; later official numeric score remains separately unresolved',
    scope: 'Keep player predictions and remembered reactions as fictional personal history. Do not reward overspending, unhealthy behavior or invented private affection.',
  },
  {
    id: 'AKB15-C596',
    claim: 'MANTANWEB的同期報道稱總數139人；AKB48官方12月24日回顧稱開場圓陣超過150人，該數字指向不同敘述對象／時點，兩個來源沒有提供可直接比較的計數方法。不得把任一數字當成門票觀眾或完整實際出場名單。',
    source_ids: ['AKB15-S603', 'AKB15-S605'], event_date: '2011-12-20', known_since: '2011-12-20',
    date_precision: 'MANTANWEB report dated December 20; official opening-circle description in report dated December 24.',
    verification_status: 'two_attributed_headcounts_with_different_scopes_and_no_reconciliation',
    scope: 'Use the numbers only with attribution and their described scope; do not treat them as the same denominator or as individual player attendance.',
  },
  {
    id: 'AKB15-C597',
    claim: 'AKB48官方於2012-01-18回顧YouTube累積播放超過270萬次，並報視聽比率日本60%、海外40%；這不是獨立觀眾人數或每個海外城市的收視證明。官方DVD公告列2012-03-28發售、兩碟共281分鐘，形成可選的延後回看入口，不要求玩家購買。',
    source_ids: ['AKB15-S608', 'AKB15-S609'], event_date: '2012-01-18/2012-03-28', known_since: '2012-01-18',
    date_precision: 'Official metric report dated January 18 and official DVD announcement dated March 27 for release March 28.',
    verification_status: 'official_post_event_views_and_DVD_release_metadata; unique_viewers_and_individual_playback_unknown',
    scope: 'Views are not unique people; do not infer each region’s connectivity, DVD stock, player purchase, or playback.',
  },
];

const historicalAKBPerformers = [
  '指原莉乃','秋元才加','竹内美宥','島田晴香','河西智美','藤江れいな','仁藤萌乃','島崎遥香','光宗薫','山内鈴蘭',
  '加藤玲奈','小嶋菜月','森川彩香','名取稚菜','佐藤亜美菜','菊地あやか','佐藤すみれ','阿部マリア','仲川遥香','永尾まりや',
  '高城亜樹','北原里英','宮澤佐江','柏木由紀','多田愛佳','宮崎美穂','野中美郷','倉持明日香','小森美果','峯岸みなみ',
  '片山陽加','鈴木紫帆里','川栄李奈','高橋朱里','岩田華怜','田野優花','入山杏奈','佐々木優佳里','大森美優','市川美織',
  '平田梨奈','武藤十夢','仲俣汐里','中村麻里子','小林茉里奈','横山由依','松井咲子','増田有華','大家志津香','中田ちさと',
  '岩佐美咲','小林香菜','石田晴香','鈴木まりや','佐藤夏希','平嶋夏海','近野莉菜','梅田彩佳','内田眞由美','中塚智実',
  '田名部生来','前田亜美','米沢瑠美','伊豆田莉奈','仲谷明香','藤田奈那','松原夏海','板野友美','高橋みなみ','渡辺麻友',
  '篠田麻里子','小嶋陽菜','大島優子','前田敦子',
];

const cohortId = (person) => (person.cohort ?? (person.cohort_labels ?? []).find((label) => /^\d+(?:\.\d+)?期$/.test(label))) ?? null;
const generationOf = (person) => {
  const cohort = cohortId(person);
  return cohort && /^\d+期$/.test(cohort) ? Number(cohort.slice(0, -1)) : null;
};
const priorityOf = (person) => person.research_priority_groups?.includes('historical_kami8')
  ? 'historical_kami8_priority_8_topics'
  : generationOf(person) >= 1 && generationOf(person) <= 7
    ? 'generation_1_to_7_5_topics'
    : 'other_generations_2_to_3_topics';

const stagedMembers = read(chronology + '/staged-members.json');
const discoveries = read(milestones + '/member-discoveries.json');
const resolveRecord = (name) => {
  const candidates = [
    ...stagedMembers.filter((row) => row.name_ja === name).map((row) => ({ row, collection: stagedMembers, kind: 'staged' })),
    ...discoveries.filter((row) => row.name_ja === name).map((row) => ({ row, collection: discoveries, kind: 'discovery' })),
  ];
  if (candidates.length !== 1) throw new Error(`Expected one unified AKB identity/candidate for ${name}; found ${candidates.length}`);
  return candidates[0];
};
if (new Set(historicalAKBPerformers).size !== historicalAKBPerformers.length) throw new Error('H106 performer list contains duplicate names');
const performerRecords = historicalAKBPerformers.map((name) => ({ name, ...resolveRecord(name) }));
const sourcePath = milestones + '/sources.json';
const claimPath = milestones + '/claims.json';
const eventPath = milestones + '/events.json';
const sources = read(sourcePath);
const existingClaims = read(claimPath);
const existingEvents = read(eventPath);
const existingMemberEvents = read(milestones + '/member-events.json');
const existingSourceIds = new Set(sources.map((row) => row.id));
const existingClaimIds = new Set(existingClaims.map((row) => row.id));
if (sourceRows.some((row) => existingSourceIds.has(row.id)) || claims.some((row) => existingClaimIds.has(row.id))) {
  if (!sourceRows.every((row) => existingSourceIds.has(row.id)) || !claims.every((row) => existingClaimIds.has(row.id))) throw new Error('H106 IDs are partially present; refusing partial reapplication');
}

const announcementId = 'akb-2011-first-kouhaku-announcement';
const accessId = 'akb-2011-first-kouhaku-team-and-regional-viewing';
const performanceId = 'akb-2011-first-kouhaku-shuffle-performances';
const resultId = 'akb-2011-first-kouhaku-votes-and-white-victory';
const catchupId = 'akb-2011-first-kouhaku-stream-reach-and-dvd';
const eventRows = [
  {
    id: announcementId, generation: null, member_ids: [], member_names_ja: [], event_date: '2011-12-05/2011-12-20', known_since: '2011-12-05',
    kind: 'first_akb48_red_white_song_battle_announcement', source_ids: ['AKB15-S600'], claim_ids: ['AKB15-C591'],
    verification_status: 'contemporaneous_announcement; separate_event_from_new_years_eve_NHK_kouhaku',
    actual_attendance: 'no player awareness, ticket application or attendance assumed',
    playability: 'research_only; a player may notice the early announcement, hear later news, or miss the event',
    scope_note: 'Keep the AKB48 group-run song contest and the December 31 NHK 紅白歌合戦 as distinct historical events.',
  },
  {
    id: accessId, generation: null, member_ids: [], member_names_ja: [], event_date: '2011-12-09/2011-12-20', known_since: '2011-12-09',
    kind: 'red_white_teams_cinema_regions_and_live_viewing_routes', source_ids: ['AKB15-S601','AKB15-S602','AKB15-S607'], claim_ids: ['AKB15-C592','AKB15-C593'],
    verification_status: 'official_Japan_cinema_ticket_plan_and_contemporaneous_reported_overseas_regions; online_features_from_secondary_report',
    actual_attendance: 'no cinema or online access, ticket result, Google+ account or viewing assumed',
    playability: 'research_only; venue, cinema, online, friend-group, delayed-report, later-DVD and no-contact paths remain design candidates',
    scope_note: 'Ticket dates apply to the official Japanese cinema notice; Hong Kong, Taiwan, South Korea and Singapore are named by ORICON as overseas relay regions, without individual venue details. Reported online features do not prove regional availability.',
  },
  {
    id: performanceId, generation: null, member_ids: performerRecords.map(({ row }) => row.id), member_names_ja: historicalAKBPerformers,
    event_date: '2011-12-20', known_since: '2011-12-24', kind: 'first_red_white_cross_group_song_shuffle_and_jkt48_introduction',
    source_ids: ['AKB15-S603','AKB15-S606','AKB15-S609'], claim_ids: ['AKB15-C593'],
    verification_status: 'official_event_report_and_official_later_setlist_name_performers; pre_event_roster_not_substituted_for_completed_performance',
    actual_attendance: 'named performances are recorded from official recaps/archive; no player attendance assumed',
    playability: 'research_only; players can follow a song, group, or performer, discover the Indonesian-language version later, or have no contact',
    scope_note: 'Contains only the named AKB identities from the official song archive; sister-group performances remain in the group event. One shared performance topic does not imply individual spotlight, private feeling, or full attendance beyond names supported by the archive.',
  },
  {
    id: resultId, generation: null, member_ids: [], member_names_ja: [], event_date: '2011-12-20', known_since: '2011-12-20',
    kind: 'cinema_google_venue_judge_and_captain_vote_white_team_wins', source_ids: ['AKB15-S604','AKB15-S605','AKB15-S606'], claim_ids: ['AKB15-C594','AKB15-C595','AKB15-C596'],
    verification_status: 'white_victory_reported_by_official_and_contemporaneous_media; count scopes and 12-component_vs_11-score discrepancy remain open',
    actual_attendance: 'no individual player vote or presence assumed',
    playability: 'research_only; prediction and later memory may vary, and the player does not decide the actual event result alone',
    scope_note: 'Official event recap counts 12 components and reports White winning; its later official archive lists White 7 to Red 4. MANTANWEB reports 139 people while the official recap says the opening circle exceeded 150; retain each scope without reconciliation.',
  },
  {
    id: catchupId, generation: null, member_ids: [], member_names_ja: [], event_date: '2012-01-18/2012-03-28', known_since: '2012-01-18',
    kind: 'official_stream_metrics_and_optional_DVD_catchup', source_ids: ['AKB15-S608','AKB15-S609'], claim_ids: ['AKB15-C597'],
    verification_status: 'official_post_event_metrics_and_product_release_date; individual exposure_unknown',
    actual_attendance: 'no download, purchase, unique-viewer attribution or playback assumed',
    playability: 'research_only; the later report or DVD may become a delayed callback, while free/no-purchase/no-playback paths remain valid',
    scope_note: 'The official 2.7 million figure is views rather than unique people. DVD is an optional later archive, not a requirement for historical knowledge or fandom.',
  },
];

const stagedClone = structuredClone(stagedMembers);
const discoveriesClone = structuredClone(discoveries);
for (const performer of performerRecords) {
  const person = performer.kind === 'staged'
    ? stagedClone.find((row) => row.id === performer.row.id)
    : discoveriesClone.find((row) => row.id === performer.row.id);
  person.source_ids = appendUnique(person.source_ids, ['AKB15-S606']);
  person.membership_years_verified = appendUnique(person.membership_years_verified, [2011]).sort((a, b) => a - b);
  person.membership_intervals_verified ??= [];
  const existing = person.membership_intervals_verified.find((slice) => slice.activity_presence_at === '2011-12-20');
  if (existing) {
    existing.source_ids = appendUnique(existing.source_ids, ['AKB15-S606']);
    existing.verification_status = 'official_retrospective_setlist_names_a_2011-12-20_performance; date-specific activity only, no continuous interval inferred';
  } else {
    person.membership_intervals_verified.push({
      activity_presence_at: '2011-12-20', valid_from: null, valid_to: null,
      interval_type: 'official_retrospective_2011_red_white_song_battle_performance; date-specific activity only',
      source_ids: ['AKB15-S606'],
      verification_status: 'official_retrospective_setlist_names_a_2011-12-20_performance; date-specific activity only, no continuous interval inferred',
      scope: 'A named set-list performance supports this day only; no join date, departure date or intervening continuous membership is inferred.',
    });
  }
  if (performer.kind === 'staged') {
    for (const path of person.cohort_memberships ?? []) {
      path.source_ids = appendUnique(path.source_ids, ['AKB15-S606']);
      path.membership_years_verified = appendUnique(path.membership_years_verified, [2011]).sort((a, b) => a - b);
      path.membership_intervals_verified ??= [];
      const pathSlice = path.membership_intervals_verified.find((slice) => slice.activity_presence_at === '2011-12-20');
      if (pathSlice) pathSlice.source_ids = appendUnique(pathSlice.source_ids, ['AKB15-S606']);
      else path.membership_intervals_verified.push({
        activity_presence_at: '2011-12-20', valid_from: null, valid_to: null,
        interval_type: 'official_retrospective_2011_red_white_song_battle_performance; date-specific activity only',
        source_ids: ['AKB15-S606'],
        verification_status: 'official_retrospective_setlist_names_a_2011-12-20_performance; no continuous interval inferred',
      });
    }
  }
}

const memberRows = performerRecords.map(({ name, row: person }) => {
  const cohort = cohortId(person);
  const generation = generationOf(person);
  return {
    id: 'akb15-member-h106-kouhaku-' + person.id.replace(/^akb-(?:person|candidate):/, ''),
    generation, cohort, member_id: person.id, member_name_ja: name,
    event_date: '2011-12-20', announcement_date: '2011-12-15', known_since: '2011-12-24',
    kind: 'official_retrospective_named_performance_in_first_red_white_song_battle',
    participation_role: 'named in one or more official retrospective shuffled-unit performances; no individual ranking or private reaction implied',
    topic_group: 'akb_2011_first_red_white_song_battle_shared_named_performance',
    related_event_id: performanceId, related_event_ids: [performanceId, resultId],
    source_ids: ['AKB15-S603','AKB15-S604','AKB15-S606'], claim_ids: ['AKB15-C593'],
    verification_status: 'official_retrospective_setlist_names_performance_on_2011-12-20; date-specific slice only; no continuous membership interval inferred',
    content_sensitivity: 'public performance metadata; no invented personal reaction or member-player relationship',
    member_year_counted: true, research_target_tier: priorityOf(person),
    playability: 'research_only; a player may recognize the song, member, group or none; event contact is not assumed',
    date_precision: 'The official archive identifies the event as 2011; contemporaneous official event reports date it December 20, 2011.',
    scope_note: 'One shared topic per named AKB member for this cross-group event. Other group performers without an individual name in the source are not invented or added to the AKB member table.',
  };
});

write(sourcePath, upsert(sources, sourceRows));
write(claimPath, upsert(existingClaims, claims));
write(eventPath, upsert(existingEvents, eventRows));
write(milestones + '/member-events.json', upsert(existingMemberEvents, memberRows));
write(chronology + '/staged-members.json', stagedClone);
write(milestones + '/member-discoveries.json', discoveriesClone);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const matrixRow = {
  id: 'H106', title: '2011年第1回AKB48 紅白対抗歌合戦：跨團shuffle、地域直播與群體投票', year_range: '2011',
  claim_ids: claims.map((row) => row.id), claim_source: milestones + '/claims.json',
  research_status: 'Contemporaneous official and media records document the Dec 5 announcement, Dec 9 Japan cinema schedule, Dec 15 team/overseas-region report, Dec 20 event and voting, Dec 24 official recap, later official 2011 set list, Jan 2012 stream metrics and Mar 2012 DVD release. Official records differ: the Dec 24 report itemizes 12 voting components while the later official archive prints White 7 / Red 4; participant-count descriptions also have different scopes. These differences remain unresolved. The full official 2011 set list names 74 AKB identities; only one shared topic is added per named person. Individual access, account, ticket, attendance and reactions remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the AKB48 red/white contest distinct from the Dec 31 NHK 紅白歌合戦. Separate the Dec 5 announcement, Dec 15 team announcement, Dec 20 event, post-event coverage and later DVD. The player can pick Red/White for fun, follow a favorite member or song, join a friend-group discussion, choose a local cinema only if supported, use an online stream if their time/device/network/account permit, read later reports, catch up on DVD, or skip/miss the whole event. Named overseas cinema relay regions are Hong Kong, Taiwan, South Korea and Singapore as reported by ORICON, but venue addresses, local ticket terms and attendance are unknown. The event’s cinema and Google audience votes are aggregated channels; the individual player does not determine the historical outcome alone. Preserve the official 12-vote-component vs later 7–4 score discrepancy and the different-scope 139 / 150-plus statements without repair. JKT48’s Indonesian-language 会いたかった performance and cross-group shuffle are real public topics; no invented private member response, universal fan feeling, purchase, parasocial reward, fixed emotion or attendance. Count only one shared named-performance topic per sourced AKB identity and only date-specific 2011 presence, not full membership intervals. Research-only; no runtime/save/replay change.',
  evidence: [
    ...sourceRows.map((row) => milestones + '/sources.json#' + row.id),
    ...claims.map((row) => milestones + '/claims.json#' + row.id),
    ...eventRows.map((row) => milestones + '/events.json#' + row.id),
    ...memberRows.map((row) => milestones + '/member-events.json#' + row.id),
    'docs/research/akb-2011-kouhaku-h106.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H106 adds ten sources, seven claims, five group-event rows, and 74 named AKB performer candidates across the unified member identity table; one shared performance topic per member and 74 date-specific presence slices. All content remains research-only.',
};
matrix.rows = upsert(matrix.rows, [matrixRow]);
matrix.counts = {
  ...matrix.counts, rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study','reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
};
write(matrixPath, matrix);

const report = `# H106：2011年第1回AKB48 紅白対抗歌合戦\n\n研究更新：2026-10-27。歷史資料截止日仍為2026-10-23。**Research-only；未接入runtime、存檔或replay。**\n\n## 史實與可知時間\n\n- **12月5日公布，12月20日舉辦。** AKB48首辦紅白分組歌戰，場地為TOKYO DOME CITY HALL；這場是AKB48自辦活動，不是12月31日NHK「紅白歌合戦」。[ORICON公告](https://www.oricon.co.jp/news/2004426/full/)\n- **紅、白兩隊與地域中繼。** 12月15日ORICON報道高橋みなみ任紅組隊長，加入NMB48；大島優子領白組，加入SKE48及HKT48。報道列香港、台灣、韓國、新加坡為海外影院中繼地區。官方日本場公告寫沖繩除外、票券經Ticket Pia、12月10–16日先行抽選、17日一般發售；部分戲院預告20:00延遲場。沒有來源列齊海外／日本影院地址、票價、每地售票結果或玩家能否到場。[ORICON分組報道](https://www.oricon.co.jp/news/2004776/full/) [官方電影館公告](https://www.akb48.co.jp/news/detailpage/3781)\n- **互聯網不只是一條直播畫面。** ReseMom同期報道YouTube為舞台遠景、Google+提供近鏡、+1選紅白、hashtag留言及最多十人Hangout同看。官方回顧確認Google觀眾有一個集體票，但帳戶、裝置、網絡及地域適用仍未知；不能視作人人都能看或每位觀眾各有一張計票。[ReseMom 12月20日報道](https://s.resemom.jp/article/2011/12/20/5544.html)\n- **跨團翻唱與JKT48首次登場。** 官方稱演出主題為唱AKB48相關曲目中「非自己持歌」的歌曲；官方曲目表記下「DearJ」「Flower」「制服レジスタンス」「愛しきナターシャ」等不同組合，SKE48、NMB48、HKT48亦各自演出。JKT48以印尼語版「会いたかった」登場，官方DVD公告稱為首次登場。這些是群體舞台記錄；不替無名成員杜撰個人鏡頭或觀眾內心。[官方回顧part1](https://www.akb48.co.jp/news/detailpage/6223) [官方回顧part2](https://www.akb48.co.jp/news/detailpage/6222) [官方歷屆曲目表](https://www.akb48.co.jp/akb48_kouhaku_6th/) [官方DVD公告](https://www.akb48.co.jp/news/detailpage/3603)\n- **「你的一票」其實是多層集合票。** 官方回顧列電影館群體一票、Google直播觀眾一票、七名評審各票、會場群體一票及兩隊隊長各一票，共12票；電影館、Google+及會場票投白組，最後白組勝。隊長高橋みなみ與大島優子互投對方隊，是官方記錄的舞台安排。官方後來的2011曲目頁卻寫白7、紅4，合計11；原因未知，兩種記錄並存，不能補猜第12票。[官方投票回顧](https://www.akb48.co.jp/news/detailpage/6222) [官方後來的2011曲目表](https://www.akb48.co.jp/akb48_kouhaku_6th/)\n- **參與人數口徑留白。** MANTANWEB報道寫總數139人；AKB官方四日後回顧說開場圓陣已超過150人。來源描述的對象與計數時點不同，沒有給共同的計數定義，所以不把它們當同一個可直接對比的觀眾數。[MANTANWEB當晚報道](https://mantan-web.jp/article/20111220dog00m200044000c.html)\n- **後來才可接觸。** 官方2012年1月報告稱YouTube播放超270萬次、日本60%、海外40%；這是播放次數與官方報出的比例，不是獨立觀眾或特定國家收視證明。官方DVD於2012年3月28日推出，兩碟281分鐘，可作後來自選回看；不要求玩家購買，也不會因此少一種完整粉絲人生。[官方播放數回顧](https://www.akb48.co.jp/news/detailpage/4103) [官方DVD資料](https://www.akb48.co.jp/news/detailpage/3603)\n\n## 可延伸成遭遇的創作稿（未接runtime）\n\n1. **你先認哪一隊？** 12月15日看到分組後，玩家可以跟朋友押紅或白、只追一位成員、等曲目公開，或覺得這只是年末熱鬧而略過。選邊只記錄玩家當時的期待，不改真實勝負。\n2. **星期二18:00的限制。** 12月20日的中繼和活動與上課、放工、夜班交接相撞。有人請不到假只看到翌日新聞；有人住得近但抽選未中；遠方玩家在同學宿舍或網咖試播；另一個家庭不准孩子在晚間外出。這些條件改變接觸方式，沒有一條必須購票。\n3. **電影館與Google+不是同一種在場感。** 日本地方玩家可先查有沒有中繼場；ORICON提到的香港、台灣、韓國、新加坡玩家仍要面對當地影院、場次、票價與交通是否實際可用的未知。有人與朋友在影院投集合票，有人用Google+另一個鏡頭看，也有人只在論壇讀到「白組勝利」。不要讓玩家個人票數直接決定歷史。\n4. **JKT48的印尼語「会いたかった」。** 一位熟悉日文版本的玩家先認出旋律、稍後才留意語言改變；另一位印尼語使用者把它當成跨團連結；也有人只記得朋友討論兩位隊長互投。來源沒有證明任何一種反應是普遍的。\n5. **活動後回看。** 當晚沒看的人可從12月21日新聞、12月24日官方相片報告、2012年的播放數或DVD自選補看；仍可完全不補。舊的回憶只在角色確實接觸後才回響。\n\n以上選擇皆是待接runtime並實玩驗收的原創情境，不是史實中的玩家個案，也沒有要求粉絲消費、熬夜、遠征或必須有情緒。\n\n## 成員資料與驗收界線\n\n- 官方2011曲目表點名74位AKB身份參演；統一成員表新增74筆同一「跨團shuffle群體舞台」topic及2011-12-20日期切片。姓名以官方曲目表為準；SKE、NMB、HKT、JKT的其他演出者留在團體事件，不冒充AKB成員。這不是74個獨立名場面，也不補完整在籍起訖。\n- 來源不支持的個人特寫、海外影院地址／售票結果、演出完整行政名冊及每個人是否即時看直播，都保留未知。139人與150+圓陣的描述按來源原意並列；12票構成與後來7–4分數差異未解。\n- H106仍是history matrix的runtime gap；未改0.11凍結runtime、存檔、replay或UI。此研究資料驗收不等於遊戲實玩。\n`;
writeFileSync(resolve(root, 'docs/research/akb-2011-kouhaku-h106.md'), report, 'utf8');

console.log(JSON.stringify({
  batch: 'H106', sources_added: sourceRows.length, claims_added: claims.length, group_events_added: eventRows.length,
  member_event_candidates_added: memberRows.length, unique_member_identities: new Set(memberRows.map((row) => row.member_id)).size,
  staged_identities_updated: performerRecords.filter((row) => row.kind === 'staged').length,
  source_discovered_candidates_updated: performerRecords.filter((row) => row.kind === 'discovery').length,
  history_matrix_rows: matrix.rows.length, report: 'docs/research/akb-2011-kouhaku-h106.md',
}, null, 2));
