import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json', summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs', inventory: 'SOURCE_INVENTORY.md',
  readme: 'README.md', progress: 'PROGRESS.md', reportIndex: 'RESEARCH_REPORT.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', tasks: 'TASKS.md',
};
const reportPath = 'docs/research/akb-2016-love-trip-drama-baseball-media-paths-h423.md';
const backupDir = 'output/r15/backups/H423-2026-11-17-preapply';
const sourceIds = Array.from({ length: 6 }, (_, i) => `AKB15-S${1692 + i}`);
const claimIds = Array.from({ length: 6 }, (_, i) => `AKB15-C${1721 + i}`);
const eventIds = [
  'akb-2016-45th-election-selected-song-tieins-announced',
  'akb-2016-love-trip-music-day-first-performance',
  'akb-2016-tokikake-love-trip-drama-theme-run',
  'akb-2016-akbingo-love-trip-performance-rerun',
  'akb-2016-hikari-to-kage-koshien-theme-path',
  'akb-2016-45th-single-love-trip-release-tiein-catalogue',
];
const text = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(text(p));
const putText = (p, v) => writeFileSync(resolve(root, p), v, 'utf8');
const putJson = (p, v) => putText(p, JSON.stringify(v, null, 2) + '\n');
const need = (ok, why) => { if (!ok) throw new Error(why); };
const replaceOnce = (s, before, after, why) => { need(s.includes(before), why); return s.replace(before, after); };

const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), members = json(paths.members);
const coverage = json(paths.coverage), summary = json(paths.summary), matrix = json(paths.matrix);
need(sources.length === 1689 && claims.length === 1720 && events.length === 1272 && members.length === 4430
  && coverage.counts.source_member_event_candidate_rows === 4430 && coverage.counts.known_verified_member_year_records === 1070
  && coverage.counts.verified_member_year_denominator === null && summary.latest_research_batch === 'H422'
  && summary.latest_batch_runtime_changed === false && matrix.counts.rows === 410 && matrix.counts.checks === 409 && matrix.counts.gap === 392,
'Expected the validated H422 baseline; refusing to apply H423 to a changed corpus.');
need(!existsSync(resolve(root, reportPath)) && !existsSync(resolve(root, backupDir))
  && sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id))
  && eventIds.every((id) => !events.some((x) => x.id === id)) && !matrix.rows.some((x) => x.id === 'H423'),
'H423 report, IDs or backup already exist; refusing duplicate import.');

const sourceRows = [
  { id: sourceIds[0], title: 'AKB48官方：總選舉上位16名的夏季雙A面歌曲與日劇主題曲安排', url: 'https://www.akb48.co.jp/news/detailpage/5332822', published_at: '2016-06-01', publication_date_status: 'Official notice date directly displayed.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_election_benefit_and_song_plan_notice', source_level: 'A_official_election_campaign_notice', observed_via: 'AKB48 says the eventual top 16 of the 45th single election would sing a Zexy CM song and the theme for the July NTV Saturday drama 「時をかける少女」; the then-planned August release would be a double A-side. This is the announced benefit and plan, not proof of performance or player exposure.', content_sensitivity: 'public_group_campaign_and_music_tiein_plan', rights_status: 'Metadata and paraphrase only; no artwork or video copied.', claims: [claimIds[0]] },
  { id: sourceIds[1], title: '日本テレビ官方：《時をかける少女》主題曲與首末集播出資料', url: 'https://www.ntv.co.jp/tokikake/music/index.html', published_at: null, publication_date_status: 'The currently archived official music page names the theme; linked story pages date episode 1 to 2016-07-09 and episode 5 to 2016-08-06. Page publication timestamp is not shown.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_drama_music_and_episode_archive', source_level: 'A_official_broadcaster_programme_and_theme_archive', observed_via: 'NTV lists AKB48 「LOVE TRIP」 as the theme song and says the drama airs Saturdays at 9 p.m.; official story pages date episode 1 and episode 5. This supports the association and episode dates, not each household’s affiliate schedule, reception, recording or viewing.', content_sensitivity: 'public_tv_programme_schedule_and_theme_metadata', rights_status: 'Metadata and paraphrase only; no drama text or footage copied.', claims: [claimIds[1]] },
  { id: sourceIds[2], title: 'ORICON：AKB48於THE MUSIC DAY首次披露「LOVE TRIP」', url: 'https://www.oricon.co.jp/news/2074466/', published_at: '2016-07-02T22:00:00+09:00', publication_date_status: 'Contemporaneous report timestamp directly opened.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_same_day_contemporaneous_first_performance_report', source_level: 'B_contemporaneous_entertainment_news_report', observed_via: 'ORICON reports that the 16 members ranked 1–16 in the election first performed 「LOVE TRIP」 on the July 2 NTV special 「THE MUSIC DAY 夏のはじまり。」; it identifies 指原莉乃 as center and describes a dance cue referencing a variety-show gag. Reported performance is an event record, not proof a particular player watched.', content_sensitivity: 'public_performance_and_reported_stage_direction', rights_status: 'Metadata and paraphrase only; no photo, lyrics or full article copied.', claims: [claimIds[2]] },
  { id: sourceIds[3], title: '日本テレビ官方：《AKBINGO!》2016年7月播出內容索引', url: 'https://www.ntv.co.jp/AKBINGO/oa/2016/07/index.html', published_at: null, publication_date_status: 'Official programme archive labels the July 12, 19 and 26 episode dates; no page publication timestamp shown.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_variety_episode_archive', source_level: 'A_official_broadcaster_episode_guide', observed_via: 'The July 12 entry says it would show the 「THE MUSIC DAY」 first-performance footage; the July 26 entry advertises an 「LOVE TRIP」 studio performance. These programme listings support two scheduled episode contents, not all-region carriage, final as-run content, or player viewing.', content_sensitivity: 'public_tv_episode_listing_and_performance_schedule', rights_status: 'Metadata and paraphrase only; no programme script or footage copied.', claims: [claimIds[3]] },
  { id: sourceIds[4], title: '朝日放送官方：2016夏季高校棒球與「熱闘甲子園」主題曲資料', url: 'https://corp.asahi.co.jp/ja/info/info-7369617265300686707/main/0/link/shachoukaiken_2016natsu.pdf', published_at: '2016-07-25', publication_date_status: 'Date shown in PDF body; the press conference took place July 22.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_primary_broadcaster_press_conference_pdf', source_level: 'A_primary_broadcaster_seasonal_programme_record', observed_via: 'ABC identifies 「光と影の日々」 sung by 16 AKB48 high-school-baseball selection members as the 2016 ABC summer high-school baseball support song and 「熱闘甲子園」 theme; the summary says the programme starts August 8. A separate note lists 39 local tournament-final live streams and paid archives, but does not state that these streams carried the song; no such link is inferred.', content_sensitivity: 'public_broadcast_tiein_and_service_context', rights_status: 'Metadata and paraphrase only; no PDF artwork or broadcast content copied.', claims: [claimIds[4]] },
  { id: sourceIds[5], title: 'KING RECORDS官方：AKB48 45th單曲劇場盤產品資料與成員名單', url: 'https://www.kingrecords.co.jp/cs/g/gNMAX-1243/', published_at: null, publication_date_status: 'Official catalogue gives the product release date 2016-08-31; page publication date is not shown.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_label_product_listing_and_track_tieins', source_level: 'A_official_label_catalogue_and_track_credit_listing', observed_via: 'KING RECORDS lists the August 31 release date, 1,047 yen before tax for this theatre edition, the four songs and tie-in descriptions: 「LOVE TRIP」 for 「時をかける少女」, 「しあわせを分けなさい」 for Zexy, 「光と影の日々」 for ABC/「熱闘甲子園」 and 「BLACK FLOWER」 for Hulu drama 「CROW\'S BLOOD」. It prints separate 16-person title-song and baseball-song lists. This is product/credit metadata, not a listener, buyer or attendance record.', content_sensitivity: 'public_product_price_track_and_group_credit_metadata', rights_status: 'Metadata and paraphrase only; no package image, video or lyrics copied.', claims: [claimIds[5]] },
];

const claimRows = [
  { id: claimIds[0], claim: 'AKB48官方2016-06-01公告把第45張單曲總選舉的上位16名連到兩個作品安排：ゼクシィ CM歌曲與7月日本テレビ系土曜劇《時をかける少女》主題曲；公告稱預定8月以雙A面單曲發售。這是賽前／開票前的官方企劃，不等於玩家已知最終歌曲、成員或一定收看。', source_ids: [sourceIds[0]], event_date: '2016-06-01', known_since: '2016-06-01', date_precision: 'official announcement day', verification_status: 'directly_opened_official_announcement; described as plan at that time', scope: 'Do not convert the election result into player votes, predict an outcome or infer access to either commercial/broadcast route.', valid_from: null, valid_to: null },
  { id: claimIds[1], claim: '日本テレビ官方節目檔案列AKB48「LOVE TRIP」為《時をかける少女》主題歌，並標示每週六晚9時播出；故事頁把第1集列為2016-07-09、第5集列為2016-08-06。這只證明官方節目與主題曲關聯及首末集檔案日期，地方聯播台排程、收視訊號、錄影或玩家觀看未核。', source_ids: [sourceIds[1]], event_date: '2016-07-09/2016-08-06', known_since: '2016-07-09', date_precision: 'official archived episode dates for first and fifth episodes', verification_status: 'official_broadcaster_music_and_episode_archive', scope: 'No guaranteed reception, regional affiliate, recording, viewing or fan conversion inferred.', valid_from: null, valid_to: null },
  { id: claimIds[2], claim: 'ORICON於2016-07-02同期報道AKB48總選舉第1至16名成員在日本テレビ《THE MUSIC DAY 夏のはじまり。》首次披露「LOVE TRIP」，並記指原莉乃為Center及一段來自綜藝梗的舞蹈提示。這是同期報道的公開演出；不證明個別玩家觀看，也不把報道對編舞的形容擴大成全民話題。', source_ids: [sourceIds[2]], event_date: '2016-07-02', known_since: '2016-07-02', date_precision: 'same-day contemporaneous report', verification_status: 'contemporaneous_media_report_of_completed_first_performance', scope: 'No player attendance/viewing or universal fan/media reaction inferred.', valid_from: null, valid_to: null },
  { id: claimIds[3], claim: '日本テレビ《AKBINGO!》官方2016年7月節目索引於7月12日寫明將播放《THE MUSIC DAY》的「LOVE TRIP」首次披露影像，7月26日則列出演播室表演。這是官方節目指南所列內容，不是每個地域的最終播出證明，也沒有玩家觀看資料。', source_ids: [sourceIds[3]], event_date: '2016-07-12/2016-07-26', known_since: '2016-07-12', date_precision: 'two official programme-guide episode dates', verification_status: 'official_episode_guide_listings; regional as-run not independently verified', scope: 'Replay through an AKB-focused variety episode is a distinct possible route; no carriage or viewing is assumed.', valid_from: null, valid_to: null },
  { id: claimIds[4], claim: '朝日放送2016-07-25社長會見資料稱AKB48「高校野球選抜メンバー」16人演唱「光と影の日々」，作為ABC夏季高校棒球應援曲及《熱闘甲子園》主題曲；同份資料寫《熱闘甲子園》8月8日開始。它提供與日劇、戀愛題材不同的暑期棒球入口；地方大會直播清單並未明言會播此曲。', source_ids: [sourceIds[4]], event_date: '2016-07-25/2016-08-08', known_since: '2016-07-25', date_precision: 'dated press-conference summary and announced programme start', verification_status: 'primary_broadcaster_document; song association and start schedule directly stated', scope: 'Do not link the song to the regional-final livestreams without evidence; do not infer every prefecture or player access.', valid_from: null, valid_to: null },
  { id: claimIds[5], claim: 'KING RECORDS官方產品目錄列AKB48 45th單曲《LOVE TRIP / しあわせを分けなさい》於2016-08-31發售；劇場盤頁同時列出「LOVE TRIP」日劇、「しあわせを分けなさい」ゼクシィ、「光と影の日々」ABC／《熱闘甲子園》及「BLACK FLOWER」Hulu劇集的歌曲連結，並分列主打歌選拔16人與棒球應援曲16人。該頁是商品與團體credit證據，不證明任何人購買、看劇或粉絲共識。', source_ids: [sourceIds[5]], event_date: '2016-08-31', known_since: '2016-08-31', date_precision: 'official label catalogue release date', verification_status: 'directly_opened_official_label_product_page', scope: 'The listed price and tie-ins are historical product metadata; never make purchase a success condition or infer individual viewing.', valid_from: null, valid_to: null },
];

const eventsToAdd = [
  { id: eventIds[0], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-06-01', known_since: '2016-06-01', kind: 'election_top16_song_and_drama_tiein_plan', title: '總選舉之後的夏日約定：上位16名將唱兩條不同入口', source_ids: [sourceIds[0]], claim_ids: [claimIds[0]], plan: { election: 'AKB48 45th single general election', beneficiary_group: 'eventual top 16', planned_tieins: ['ゼクシィ CM song', 'NTV Saturday drama 時をかける少女 theme song'], release_plan: 'August 2016 double A-side single', outcome_known_at_announcement: false }, verification_status: 'Official announcement of planned benefits and release format; subsequent outcomes recorded separately.', actual_attendance: 'No player ballot, vote or prior knowledge inferred.', playability: 'research_only; a player following the election can anticipate a new song, while another may encounter the result only through television, a drama or later catalogue', related_event_ids: ['akb-2016-45th-sousenkyo-final-results-2016-06-18', eventIds[1], eventIds[5]], scope_note: 'Announcement is not a player choice; eventual selection results and later tie-ins must not be treated as known on June 1.' },
  { id: eventIds[1], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-07-02', known_since: '2016-07-02', kind: 'election_selected_song_first_tv_performance', title: '七月音樂特番先行披露：選舉歌第一次走上電視舞台', source_ids: [sourceIds[2]], claim_ids: [claimIds[2]], performance: { programme: 'THE MUSIC DAY 夏のはじまり。', broadcaster: '日本テレビ系', song: 'LOVE TRIP', first_performance_reported: true, reported_selection_size: 16, reported_center: '指原莉乃', choreography_note: 'ORICON describes a variety-show gag reference; not a claim of universal recognition' }, verification_status: 'Same-day contemporaneous report says first performance took place.', actual_attendance: 'No individual viewer or home recording inferred.', playability: 'research_only; a student may watch with family, a shift worker may miss the broadcast, a friend may mention the new dance, or the player may skip it', related_event_ids: [eventIds[0], eventIds[2], eventIds[3]], scope_note: 'A televised premiere is distinct from the election, later drama broadcast and record release.' },
  { id: eventIds[2], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-07-09/2016-08-06', known_since: '2016-07-09', kind: 'drama_theme_song_scheduled_weekly_broadcast_window', title: '每週六晚九點的日劇入口：《LOVE TRIP》成為《時をかける少女》主題曲', source_ids: [sourceIds[1]], claim_ids: [claimIds[1]], broadcast: { series: '時をかける少女', theme_song: 'AKB48「LOVE TRIP」', schedule: 'Saturday 21:00', official_archived_first_episode: '2016-07-09', official_archived_fifth_episode: '2016-08-06', local_affiliate_and_player_reception: 'unknown' }, verification_status: 'Official NTV theme and episode archive; no player reception evidence.', actual_attendance: 'No household viewing, recording or regional signal inferred.', playability: 'research_only; romance-drama viewers can arrive without following the election, and busy viewers may hear the song later through another route', related_event_ids: [eventIds[0], eventIds[1], eventIds[5]], scope_note: 'The documented programme is a Japanese broadcaster route; overseas streaming and regional affiliate schedules remain unknown.' },
  { id: eventIds[3], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-07-12/2016-07-26', known_since: '2016-07-12', kind: 'variety_show_delayed_first_performance_and_studio_live', title: '錯過音樂特番之後：AKBINGO!節目表另列回放與錄影室演出', source_ids: [sourceIds[3]], claim_ids: [claimIds[3]], episode_guide: { broadcaster: '日本テレビ', entries: [{ date: '2016-07-12', listed_content: 'THE MUSIC DAY first-performance footage' }, { date: '2016-07-26', listed_content: 'LOVE TRIP studio live' }], final_as_run_and_regional_carriage_verified: false }, verification_status: 'Official episode guide records the listed contents; final regional as-run not independently verified.', actual_attendance: 'No player viewing, channel carriage or recording inferred.', playability: 'research_only; an AKBINGO viewer may see the performance after missing its first broadcast; another player may have no local broadcast route', related_event_ids: [eventIds[1], eventIds[2], eventIds[5]], scope_note: 'A delayed variety-program route offers a different encounter window; it is not an implemented replay system.' },
  { id: eventIds[4], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-07-25/2016-08-08', known_since: '2016-07-25', kind: 'summer_high_school_baseball_song_theme_announcement', title: '另一種暑期記憶：「光と影の日々」走進高校棒球應援與《熱闘甲子園》', source_ids: [sourceIds[4]], claim_ids: [claimIds[4]], broadcast: { song: '光と影の日々', broadcaster_brand: 'ABC', labels: ['夏の高校野球応援ソング', '熱闘甲子園テーマソング'], named_group_role: '16高校野球選抜メンバー', program_start_announced: '2016-08-08', regional_tournament_streams_are_song_carriage: 'not established' }, verification_status: 'Primary broadcaster press summary confirms the song role and planned programme start.', actual_attendance: 'No player watching, baseball interest or regional broadcast availability inferred.', playability: 'research_only; a baseball-following family can encounter a different song from the same single, while a player uninterested in sports can simply pass it by', related_event_ids: [eventIds[5]], scope_note: 'ABC documents live streams for regional tournament finals separately; the source does not say those streams used this song.' },
  { id: eventIds[5], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-08-31', known_since: '2016-08-31', kind: '45th_double_a_side_single_release_with_multimedia_tieins', title: '八月末才到實體唱片：一張單曲連住日劇、婚禮廣告、棒球與Hulu劇集', source_ids: [sourceIds[5]], claim_ids: [claimIds[5]], product: { catalogue_release_date: '2016-08-31', catalogue_edition: 'KING RECORDS theatre edition', listed_price_yen_before_tax: 1047, songs_and_listed_tieins: [{ song: 'LOVE TRIP', tiein: 'NTV drama 時をかける少女' }, { song: 'しあわせを分けなさい', tiein: 'ゼクシィ CM' }, { song: '光と影の日々', tiein: 'ABC summer high-school baseball / 熱闘甲子園' }, { song: 'BLACK FLOWER', tiein: 'Hulu drama CROW\'S BLOOD' }], named_title_senbatsu_count: 16, named_baseball_song_selection_count: 16, player_purchase_or_listening: 'unknown' }, verification_status: 'Official label catalogue metadata; only its listed edition price is recorded.', actual_attendance: 'No player purchase, listening or access to the listed media inferred.', playability: 'research_only; choose a permitted song sample, wait for a free broadcast, ask a friend, revisit later, or ignore the release', related_event_ids: [eventIds[0], eventIds[1], eventIds[2], eventIds[3], eventIds[4]], scope_note: 'Tie-in diversity makes the same group work discoverable through changing interests and life stages; purchase is never required.' },
];

const report = `# H423｜《LOVE TRIP》與2016夏季媒體入口：日劇、音樂特番、棒球與延後回看

**狀態：research-only。** 本批追蹤總選舉上位16名歌曲企劃如何穿過音樂特番、日劇、AKBINGO!、高校棒球主題及8月唱片發行。史實只記已公告／有同期報道／官方目錄可核內容；下方人生片段是設計提案，沒有接入runtime。沒有新增成員身份、人年或個人候選，凍結v0.11、存檔與replay未改。

## 史實時間線與證據邊界

2016年6月1日，AKB48官方為第45張單曲總選舉公告上位16名的預定回饋：唱ゼクシィ CM歌及7月日本テレビ系土曜劇《時をかける少女》主題曲，預定8月做雙A面單曲。當時只知道「等開票後會決定是哪些人」，不能把6月18日結果當作6月1日已知。[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/5332822)

7月2日，ORICON同期報道上位16名在《THE MUSIC DAY 夏のはじまり。》首次披露「LOVE TRIP」，並報道指原莉乃擔任Center。編舞有一處被報道描述為引用綜藝節目梗。這是公開表演事件，不是每位玩家都看過的「全國共同記憶」。[ORICON同期報道](https://www.oricon.co.jp/news/2074466/)

日本テレビ官方檔案將《LOVE TRIP》列為《時をかける少女》主題曲，節目時段列每週六晚9時；官方故事頁記第1集2016年7月9日、第5集8月6日。這可以支援「暑假每週跟劇、只看到開頭或尾聲」的選擇設計，但不能推出各地方台逐週同時播、訊號可收、角色有錄影機，或海外可看。[日本テレビ歌曲頁](https://www.ntv.co.jp/tokikake/music/index.html)・[第1集資料](https://www.ntv.co.jp/tokikake/story/01.html)・[第5集資料](https://www.ntv.co.jp/tokikake/story/05.html)

AKBINGO!官方7月節目索引把7月12日「播放《THE MUSIC DAY》首次披露影像」和7月26日「LOVE TRIP錄影室表演」列作節目內容。這是官方節目指南所列節目，未獨立核實所有地方台的實際播映和as-run版本；因此只建立可能的延後入口，不保證玩家能補看。[AKBINGO!官方7月節目表](https://www.ntv.co.jp/AKBINGO/oa/2016/07/index.html)

同一張單曲不只一種風格入口。KING RECORDS官方劇場盤頁列2016年8月31日發售與稅前1,047日圓；並把「LOVE TRIP」連到日劇、「しあわせを分けなさい」連到ゼクシィ CM、「光と影の日々」連到ABC夏季高校棒球／《熱闘甲子園》，「BLACK FLOWER」則列為Hulu劇集插曲。頁面各自列出「LOVE TRIP」16名選拔和「光と影の日々」16名高校棒球選抜名單。此處只記錄團體作品角色，未將名單轉為已核實的逐人年份或年度題材。[KING RECORDS官方產品資料](https://www.kingrecords.co.jp/cs/g/gNMAX-1243/)

朝日放送7月25日社長會見文件稱「光と影の日々」由16名「高校野球選抜メンバー」演唱，作為ABC夏季高校棒球應援歌和《熱闘甲子園》主題歌；另把《熱闘甲子園》開播列在8月8日。文件也談到地方大會決賽直播由26大會增至39大會及付費重看服務，但**沒有說直播裡使用這首歌**，兩者不連成同一個曝光事實。[朝日放送官方資料](https://corp.asahi.co.jp/ja/info/info-7369617265300686707/main/0/link/shachoukaiken_2016natsu.pdf)

## 可寫成的玩家遭遇（提案，非既有玩法）

- **中學生暑假：** 同學星期一談日劇主題曲，家中恰好有週六晚電視時段；可追完整劇集、只記得片尾前的一小段、問同學歌名，或更想看棒球而錯過日劇。
- **棒球興趣家庭：** 晚飯後看《熱闘甲子園》，第一次聽到的是「光と影の日々」而非「LOVE TRIP」。之後才發現同一張AKB單曲還有日劇、婚禮廣告與Hulu劇集的連結；不必先認識總選舉或買CD。
- **兼職／輪班工作者：** 7月2日音樂特番播出時正在返工，未能即時看；AKBINGO!節目表提供另一個可能時段，但當地有沒有播出仍需地域資料支持。也可以完全略過，幾個月後由朋友或唱片店重新遇上。
- **剛入坑的新飯：** 只因日劇或高校棒球記住一首歌，8月底才發現這是總選舉選拔作品；不要求玩家投過票、認識16人或站任何成員立場。
- **海外／多年後回坑：** 當年日本電視台播出不等於所在地可看；玩家可以只在後來官方唱片資料或經合法提供的節目內容中發現聯動，也可以永遠只聽過其中一首。

這些分支可累積「最初是從甚麼媒體聽見」的長期興趣記憶，但粉絲度不因買唱片、追劇、看棒球或追直播而自動上升；成員對玩家的私人感情、粉絲群體共同評價和境外實際可看性均不作推定。

## 邊界與待查

- AKB48公告、日劇頁、KING產品頁、ABC新聞稿及《AKBINGO!》節目表屬官方來源；7月2日首披露由ORICON同期報道確認。來源層級在資料庫分開保存。
- 日劇頁只列日本電視台的作品時段與集數日期，沒有整理各都道府縣聯播台表；海外合法播放權、字幕和串流地區未知。
- AKBINGO!頁是節目內容索引；各地頻道的播出時間、最後實際剪輯、角色是否看過或錄下都未知。
- ABC資料將「熱闘甲子園」主題歌與地方大會決賽直播服務並列，不證明直播使用歌曲；不可設成該線必然曝光。
- KING官方產品頁的1,047円為指定劇場盤稅前標價，不代表所有版本售價或玩家可用價格；不設定購買門檻，不由銷量推導獨立買家數。
- 雖然標籤中有具名成員名單，本批沒有足夠成員人年區間逐一配對所有跨團體／兼任成員；因此不新增候選行、身份或人年。這條作共享團體題材。

## 結果與驗收

- 新增6來源／6主張／6筆群體研究事件；新增0成員候選、身份、人年與日期presence；新增1列矩陣。
- H423後總庫：1,695來源／1,726主張／1,278群體記錄／4,430成員候選；421身份／1,070已知人年（完整分母未知）／2,895日期證據。
- 矩陣411列／410檢查／393缺口／16部分／2僅參考／0完整；事件全部research-only，尚未成為可玩的事件。
- 指定驗收器只驗研究資料一致性及凍結版本，不等於遊戲實玩、存檔重播或瀏覽器驗收。
`;

const batchNote = '- [x] H423｜《LOVE TRIP》2016夏季多入口：新增6來源／6主張／6群體研究事件。把第45回總選上位16名預告、7月2日《THE MUSIC DAY》初披露、日劇週六9時主題曲與首末集檔案、AKBINGO!延後節目表，以及ABC高校棒球歌／8月31日唱片tie-in分開入庫。節目區域收視、玩家購買／觀看、地方大會直播是否使用歌曲均unknown；0成員候選／身份／人年／日期presence，沿用共享團體題材，research-only。詳見[H423研究稿](' + reportPath + ').';

let validator = text(paths.validator);
validator = validator.replaceAll("'H422'].includes(researchSummary.latest_research_batch)", "'H422','H423'].includes(researchSummary.latest_research_batch)");
const h422Start = validator.indexOf("check('H422 verifies the 2016 Niigata regional entry");
const h421Start = validator.indexOf("check('H421 verifies the 2016 Shimazaki final-single", h422Start);
need(h422Start >= 0 && h421Start > h422Start, 'Cannot locate current H422/H421 validator checks.');
let h422Block = validator.slice(h422Start, h421Start);
for (const [before, after] of [
  ['historyMatrix.counts.rows===410', 'historyMatrix.counts.rows>=410'], ['historyMatrix.counts.checks===409', 'historyMatrix.counts.checks>=409'], ['historyMatrix.counts.gap===392', 'historyMatrix.counts.gap>=392'],
  ['sources.length===1689', 'sources.length>=1689'], ['claims.length===1720', 'claims.length>=1720'], ['groupEvents.length===1272', 'groupEvents.length>=1272'],
  ["researchSummary.latest_research_batch==='H422'", "['H422','H423'].includes(researchSummary.latest_research_batch)"],
]) h422Block = replaceOnce(h422Block, before, after, `Cannot make H422 validator forward-compatible: ${before}`);
validator = validator.slice(0, h422Start) + h422Block + validator.slice(h421Start);
const h423Check = [
  "check('H423 verifies the 2016 LOVE TRIP drama, performance, variety and baseball entry paths',()=>{",
  ' const ids=' + JSON.stringify(sourceIds) + ',cids=' + JSON.stringify(claimIds) + ',eids=' + JSON.stringify(eventIds) + ";",
  " const src=ids.map(id=>sources.find(x=>x.id===id)),cls=cids.map(id=>claims.find(x=>x.id===id)),ev=eids.map(id=>groupEvents.find(x=>x.id===id)),row=historyMatrix.rows.find(x=>x.id==='H423'),report=readFileSync(resolve(root,'" + reportPath + "'),'utf8');",
  " requireValue(src.length===6&&src[0]?.retrieval_status.includes('official_election_benefit')&&src[1]?.retrieval_status.includes('official_drama_music')&&src[2]?.retrieval_status.includes('first_performance_report')&&src[3]?.retrieval_status.includes('official_variety_episode')&&src[4]?.retrieval_status.includes('primary_broadcaster')&&src[5]?.retrieval_status.includes('official_label_product'),'H423 must retain official, broadcaster and contemporaneous sources.');",
  " requireValue(cls.length===6&&cls[0]?.claim.includes('雙A面')&&cls[1]?.claim.includes('2016-07-09')&&cls[2]?.claim.includes('首次披露')&&cls[3]?.claim.includes('7月26日')&&cls[4]?.claim.includes('高校野球選抜')&&cls[5]?.claim.includes('BLACK FLOWER'),'H423 claims must cover announcement, drama, first performance, variety replay, baseball and release ties.');",
  " requireValue(ev.length===6&&ev.every(x=>x?.playability?.includes('research_only')&&x.member_ids.length===0&&x.member_names_ja.length===0)&&ev[0]?.plan?.outcome_known_at_announcement===false&&ev[1]?.performance?.first_performance_reported===true&&ev[2]?.broadcast?.local_affiliate_and_player_reception==='unknown'&&ev[3]?.episode_guide?.final_as_run_and_regional_carriage_verified===false&&ev[4]?.broadcast?.regional_tournament_streams_are_song_carriage==='not established'&&ev[5]?.product?.catalogue_release_date==='2016-08-31','H423 must keep the six media contexts separate and avoid inferring individual access.');",
  " requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===411&&historyMatrix.counts.checks===410&&historyMatrix.counts.gap===393&&sources.length===1695&&claims.length===1726&&groupEvents.length===1278&&memberEvents.length===4430&&coverage.counts.source_member_event_candidate_rows===4430&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&researchSummary.latest_research_batch==='H423'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only')&&report.includes('沒有說直播裡使用這首歌'),'H423 totals, unresolved member-year denominator and unchanged research-only boundary must reconcile.');",
  '});',
].join('\n');
need(!validator.includes("check('H423 verifies the 2016 LOVE TRIP"), 'H423 validator check already exists.');
validator = replaceOnce(validator, "check('H422 verifies the 2016 Niigata regional entry", h423Check + "\n\ncheck('H422 verifies the 2016 Niigata regional entry", 'Cannot insert H423 validator before H422.');

const matrixRow = {
  id: 'H423', subject: '2016第45張單曲《LOVE TRIP / しあわせを分けなさい》：選舉預告、日劇、綜藝、棒球與唱片多媒體入口', year_range: '2016-06-01 to 2016-08-31', claim_ids: claimIds, claim_source: akb + 'claims.json',
  research_status: 'Official election announcement, NTV drama and episode archive, official AKBINGO episode guide, primary ABC broadcaster report, official King Records catalogue and same-day ORICON report are kept at their respective evidence levels. Regional carriage, household access, personal viewing, purchase and song use in regional tournament livestreams remain unknown.',
  runtime_status: 'gap', runtime_verified: false, acceptance_contract: 'Preserve the time sequence: pre-result top-16 tie-in announcement; July 2 first TV performance; NTV drama theme and archived episode dates; delayed AKBINGO listings; ABC high-school baseball song and planned Heat Koshien start; August 31 release and catalogue tie-ins. Permit players to discover through drama, music television, baseball, friends or later catalogue, skip or miss all routes; never assume votes, access, viewing, purchase or member affection. Group-level research only, no runtime implementation.',
  evidence: [...sourceIds.map((id) => akb + 'sources.json#' + id), ...claimIds.map((id) => akb + 'claims.json#' + id), ...eventIds.map((id) => akb + 'events.json#' + id)],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0', note: 'Multi-interest media arc is a shared group topic. No individual names were turned into candidate rows because this batch did not verify all cross-group/person-year mappings.'
};
matrix.rows.push(matrixRow); matrix.counts.rows = 411; matrix.counts.checks = 410; matrix.counts.gap = 393;
sources.push(...sourceRows); claims.push(...claimRows); events.push(...eventsToAdd);

let inventory = text(paths.inventory);
const h423Inventory = `### H423｜《LOVE TRIP》日劇、綜藝與高校棒球的夏季入口（S1692–S1697／C1721–C1726）
- [AKB48官方6月1日公告](https://www.akb48.co.jp/news/detailpage/5332822)記總選上位16名預計唱ゼクシィ CM歌與《時をかける少女》主題曲、8月發行雙A面；ORICON同期報道確認7月2日《THE MUSIC DAY》首次披露及指原莉乃Center。
- [日本テレビ官方日劇頁](https://www.ntv.co.jp/tokikake/music/index.html)列《LOVE TRIP》主題曲及每週六21時，首末集頁列7月9日與8月6日；[AKBINGO!官方節目表](https://www.ntv.co.jp/AKBINGO/oa/2016/07/index.html)列7月12日首演影像及7月26日錄影室表演。區域as-run、收視未知。
- [朝日放送官方文件](https://corp.asahi.co.jp/ja/info/info-7369617265300686707/main/0/link/shachoukaiken_2016natsu.pdf)列「光と影の日々」為ABC高校棒球應援曲及《熱闘甲子園》主題歌；[KING RECORDS目錄](https://www.kingrecords.co.jp/cs/g/gNMAX-1243/)列8月31日發售、其他三首tie-in及團體名單。地方大會直播不等於使用歌曲。新增6來源／6主張／6群體事件、0成員候選／身份／人年／日期presence；新增矩陣列H423。詳見[H423研究稿](${reportPath})。

### H422｜《Maxとき315号》新潟地方入口與2017 Request Hour回響（S1686–S1691／C1714–C1720）`;
inventory = replaceOnce(inventory, '### H422｜《Maxとき315号》新潟地方入口與2017 Request Hour回響', h423Inventory, 'Cannot find H422 inventory anchor.');
let readme = text(paths.readme); readme = replaceOnce(readme, '- [x] H422｜', batchNote + '\n- [x] H422｜', 'Cannot find README H422 anchor.');
let progress = text(paths.progress); progress = replaceOnce(progress, '- [x] H422｜', batchNote + '\n- [x] H422｜', 'Cannot find PROGRESS H422 anchor.');
let reportIndex = text(paths.reportIndex); reportIndex = replaceOnce(reportIndex, '- [x] H422｜', batchNote + '\n- [x] H422｜', 'Cannot find RESEARCH_REPORT H422 anchor.');
let handoff = text(paths.handoff);
handoff = replaceOnce(handoff, '## Latest checkpoint — H422', `## Latest checkpoint — H423\n- ${batchNote}\n- Totals: 1,695 sources / 1,726 claims / 1,278 group records / 4,430 member candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,895 date facts. Matrix 411 / 410 / 393 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator result pending the designated research check.\n\n## Previous checkpoint — H422`, 'Cannot find CODEX_HANDOFF H422 anchor.');
let debug = text(paths.debug);
debug = replaceOnce(debug, '## Current checkpoint — after H422', `## Current checkpoint — after H423\n- H423 adds six sourced group-level contexts for the 2016 45th single: election tie-in announcement, July 2 TV premiere, drama schedule/archive, AKBINGO listings, ABC high-school-baseball theme and August 31 label catalogue. It does not assert each player watched, bought, voted or had local/overseas access; no member candidates or years added.\n- Totals: 1,695 sources / 1,726 claims / 1,278 group records / 4,430 member candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,895 date facts. Matrix 411 / 410 / 393 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator result pending the designated research check.\n\n## Previous checkpoint — after H422`, 'Cannot find DEBUG_HANDOFF H422 anchor.');
let tasks = text(paths.tasks); tasks = replaceOnce(tasks, '- [x] H422：', '- [x] H423：2016年《LOVE TRIP》多媒體入口研究，6來源／6主張／6群體事件／新增1矩陣列。以日劇、音樂特番、AKBINGO、ABC高校棒球歌和實體單曲五類路徑呈現同一時代但不同興趣／作息接觸；沒有地方as-run、實際觀看或購買推論。0成員候選／人年／身份；research-only。\n- [x] H422：', 'Cannot find TASKS H422 anchor.');

summary.date = '2026-11-17'; summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = members.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H423'; summary.latest_research_batch_date = '2026-11-17'; summary.latest_batch_sources_added = 6; summary.latest_batch_claims_added = 6;
summary.latest_batch_group_events_added = 6; summary.latest_batch_group_events_updated = 0; summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_member_event_candidates_updated = 0; summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0; summary.latest_batch_member_year_names = '';
summary.latest_batch_member_years_updated = 0; summary.latest_batch_member_year_names_updated = ''; summary.latest_batch_identity_records_added = 0; summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0; summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0; summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = ''; summary.latest_batch_member_year_pairs = ''; summary.latest_batch_completed_member_topics = 0; summary.latest_batch_completed_member_topic_names = '';
summary.latest_batch_topic_counts = {}; summary.latest_batch_member_event_candidates_counted = 0; summary.latest_batch_topic_counts_by_member = {};
summary.latest_batch_counts = { sources: 6, claims: 6, group_events_added: 6, group_events_updated: 0, member_event_rows_added: 0, member_event_candidates_added: 0, member_event_candidates_updated: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.latest_research_batch_counts = summary.latest_batch_counts; summary.h423_sources_added = 6; summary.h423_claims_added = 6; summary.h423_group_events_added = 6; summary.h423_group_events_updated = 0; summary.h423_member_event_candidates_added = 0; summary.h423_member_years_added = 0; summary.h423_identities_added = 0; summary.h423_runtime_changed = false; summary.h423_matrix_rows_added = 1;
summary.latest_research_batch_note = batchNote; summary.latest_batch = batchNote; summary.latest_batch_note = batchNote;
summary.latest_batch_source_note = 'Official and contemporaneous sources document multiple distinct 2016 song entry routes; regional reception, individual exposure, purchases, ballots and player reactions remain unknown.';
summary.member_year_coverage.source_member_event_candidate_rows = coverage.counts.source_member_event_candidate_rows; summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.member_year_coverage.verified_member_year_denominator = null;

const backupPaths = [...Object.values(paths), 'output/r15/research-validation.json'];
mkdirSync(resolve(root, backupDir), { recursive: false });
for (const p of backupPaths) copyFileSync(resolve(root, p), resolve(root, backupDir, p.replaceAll('/', '__')));
putText(reportPath, report); putJson(paths.sources, sources); putJson(paths.claims, claims); putJson(paths.events, events); putJson(paths.members, members);
putJson(paths.summary, summary); putJson(paths.matrix, matrix); putText(paths.validator, validator);
putText(paths.inventory, inventory); putText(paths.readme, readme); putText(paths.progress, progress); putText(paths.reportIndex, reportIndex);
putText(paths.handoff, handoff); putText(paths.debug, debug); putText(paths.tasks, tasks);
console.log(JSON.stringify({ batch: 'H423', backup: backupDir, sources_added: 6, claims_added: 6, group_events_added: 6, member_event_rows_added: 0,
  totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_candidates: members.length, matrix: matrix.counts } }, null, 2));
