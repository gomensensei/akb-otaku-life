import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const paths = {
  sources: `${base}sources.json`, claims: `${base}claims.json`, events: `${base}events.json`, members: `${base}member-events.json`,
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  coverage: `${chronology}member-year-coverage.json`, register: `${chronology}member-roster-register.json`,
  validator: 'scripts/validate-r15-research.mjs',
};
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const writeJson = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const need = (condition, message) => { if (!condition) throw new Error(message); };

const backupDir = resolve(root, 'output/r15/backups/H397-2026-11-16');
mkdirSync(backupDir, { recursive: true });
const mutableDocs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
for (const path of [...Object.values(paths), ...mutableDocs]) {
  const from = resolve(root, path), to = resolve(backupDir, path.replaceAll('/', '__'));
  need(existsSync(from), `Required H397 input missing: ${path}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const sources = JSON.parse(read(paths.sources));
const claims = JSON.parse(read(paths.claims));
const events = JSON.parse(read(paths.events));
const memberEvents = JSON.parse(read(paths.members));
const summary = JSON.parse(read(paths.summary));
const matrix = JSON.parse(read(paths.matrix));
const coverage = JSON.parse(read(paths.coverage));
const register = JSON.parse(read(paths.register));
let validator = read(paths.validator);
need(summary.latest_research_batch === 'H396' && sources.length === 1548 && claims.length === 1582
  && events.length === 1158 && memberEvents.length === 4204 && register.counts.member_date_evidence_facts === 2734
  && coverage.counts.known_verified_member_year_records === 1011 && coverage.counts.verified_member_year_denominator === null
  && matrix.counts.rows === 384 && matrix.counts.checks === 383 && matrix.counts.gap === 366,
  'Expected H396 baseline and unknown complete member-year denominator.');

const sourceIds = ['AKB15-S1551', 'AKB15-S1552', 'AKB15-S1553', 'AKB15-S1554'];
const claimIds = ['AKB15-C1583', 'AKB15-C1584', 'AKB15-C1585', 'AKB15-C1586', 'AKB15-C1587'];
const ids = {
  drama: 'akb-2011-sakura-kara-no-tegamii-drama-series',
  ar: 'akb-2011-sakura-kara-no-tegamii-gng-ar-promotion',
  broadcast: 'akb-2011-sakura-kara-no-tegamii-data-broadcast-and-multichannel',
  dvd: 'akb-2011-sakura-kara-no-tegamii-dvd-catch-up-release',
};
const topics = {
  drama: '2011_sakura_kara_no_tegamii_drama_cast_and_short_series',
  ar: '2011_sakura_kara_no_tegamii_gng_ar_scheduled_member_microcontent',
};
const cast = [
  '北原里英', '片山陽加', '高橋みなみ', '奥真奈美', '佐藤亜美菜', '中田ちさと', '大島優子', '渡辺麻友', '宮澤佐江',
  '小嶋陽菜', '小林香菜', '峯岸みなみ', '秋元才加', '宮崎美穂', '大家志津香', '増田有華', '米沢瑠美', '仲川遥香',
  '板野友美', '野中美郷', '柏木由紀', '佐藤夏希', '河西智美', '高城亜樹', '松井咲子', '篠田麻里子', '指原莉乃', '松原夏海', '前田敦子',
];
const arMembers = ['小嶋陽菜', '板野友美', '宮澤佐江', '秋元才加'];
const sourceUrls = [
  'https://www.ntv.co.jp/akbsakura/',
  'https://mantan-web.jp/article/20110226dog00m200026000c.html',
  'https://www.koozyt.com/press/2011/pr110218.html',
  'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=161',
];
need(!sources.some((x) => sourceIds.includes(x.id) || sourceUrls.includes(x.url))
  && !claims.some((x) => claimIds.includes(x.id))
  && !events.some((x) => Object.values(ids).includes(x.id))
  && !matrix.rows.some((x) => x.id === 'H397')
  && !memberEvents.some((x) => Object.values(topics).includes(x.topic_group)),
  'H397 sources, claims, events, topics, or matrix row already exist; inspect before reuse.');

sources.push({
  id: sourceIds[0], title: '日本テレビ官方：《桜からの手紙》節目概要與出演者索引', url: sourceUrls[0], published_at: null,
  publication_date_status: 'Current NTV programme archive; original publication date is not displayed in the indexed extract.',
  retrieved_at: '2026-11-16', source_level: 'A_official_broadcaster_program_archive_indexed_cast_and_broadcast_range',
  observed_via: 'The current NTV page could be searched and its indexed full text was retrieved, while a direct open exposed only the page iframe. The index states broadcast 2011-02-26 through 2011-03-06, nine consecutive nights, 17 linked short stories, graduation theme and theme song 「桜の木になろう」. It lists 25 students in 3年C組 and four additional AKB48 names outside that class: 篠田麻里子, 指原莉乃, 松原夏海 and 前田敦子. This is a current official programme archive, not a contemporary 2011 access log, full AKB48 membership roster, or per-episode cast sheet.',
  content_sensitivity: 'official_programme_metadata_and_named_cast; fictional drama subject matter requires sensitivity controls',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[0], claimIds[1]],
  retrieval_status: 'official_page_direct_open_iframe_only_full_relevant_text_from_search_index',
});
sources.push({
  id: sourceIds[1], title: 'MANTANWEB同期報道：《桜からの手紙》播出編排、數碼互動與短篇外傳預告', url: sourceUrls[1], published_at: '2011-02-26',
  publication_date_status: 'MANTANWEB displays 2011-02-26 18:00; article presents programme and features, not an as-run report.',
  retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_entertainment_press_program_preview_directly_opened',
  observed_via: 'Directly opened the contemporaneous article. It describes nine consecutive days and 17 short stories, about ten minutes each except the first 30-minute episode and final 60-minute episode. It reports a data-broadcast screen that can enlarge a chosen member, a stamp rally tied to viewed episodes with mobile-site off-shot videos, and an announced lottery for 480 names to be shown on the final episode screen after all stamps are collected. A five-minute 41Ch/42Ch spin-off featuring 大島優子 and 板野友美 was scheduled for 2011-03-05 at 01:00. The report does not establish actual reception, all-area carriage, participation, winners, names displayed, or the broadcast as-run for every feature.',
  content_sensitivity: 'contemporary_program_preview_includes_sensitive_fictional_themes; do not turn self-harm depiction into reward or spectacle',
  rights_status: 'limited_factual_paraphrase_only', claims: [claimIds[0], claimIds[3]],
  retrieval_status: 'directly_opened_contemporaneous_report',
});
sources.push({
  id: sourceIds[2], title: 'クウジット官方新聞稿：AKB48ドラマSP「桜からの手紙」GnG AR應用及標記排程', url: sourceUrls[2], published_at: '2011-02-18',
  publication_date_status: 'The release is dated 2011-02-18.', retrieved_at: '2026-11-16',
  source_level: 'A_contemporaneous_AR_vendor_press_release_with_named_content_and_schedule',
  observed_via: 'Directly opened the vendor release. It announces a free Android app offered 2011-02-20 through 2011-03-06; some Android models may have operating restrictions. iPhone users are directed to the separate GnG application. It schedules four marker-based member micro-scenes via newspaper and NTV non-linked data broadcast: 小嶋陽菜 on Yomiuri newspaper 2/20 and NTV data broadcast 2/21–26; 板野友美 on the 2/27 16:00 drama-promotion programme and data broadcast; 宮澤佐江 on NTV data broadcast 2/28–3/5; 秋元才加 on the 3/6 16:00 promotion and data broadcast. These are announced windows, not individual app retrieval or an as-run record.',
  content_sensitivity: 'public_product_schedule_and_named_member_microcontent; device access not universal',
  rights_status: 'limited_factual_paraphrase_only', claims: [claimIds[2]],
  retrieval_status: 'directly_opened_contemporaneous_vendor_release_pdf',
});
sources.push({
  id: sourceIds[3], title: 'AKB48官方片目：《桜からの手紙》DVD-BOX商品頁', url: sourceUrls[3], published_at: null,
  publication_date_status: 'Current official discography item displays release date 2011-05-04; original page publication date not displayed.',
  retrieved_at: '2026-11-16', source_level: 'A_official_discography_product_metadata',
  observed_via: 'Directly opened the current official AKB48 product page. It lists the deluxe DVD-BOX release date as 2011-05-04, nine nights and 17 short stories, a five-disc package, 183 minutes of main programme, and a special disc containing the advance PR programme, multi-channel versions for 大島優子 and 板野友美, and NG footage. The deluxe edition was listed at ¥17,048 before tax; a drama-themed photo was limited to physical AKB48 SHOP stores, not the web shop. This proves product metadata and a later home-video route, not stock, purchase, broadcast reception, or access in every region.',
  content_sensitivity: 'official_product_metadata_and_delayed_home_video_access',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[4]],
  retrieval_status: 'directly_opened_current_official_product_archive',
});

claims.push({
  id: claimIds[0],
  claim: '日本テレビ現行節目頁索引與2011年2月26日MANTANWEB同期介紹，將《桜からの手紙～AKB48 それぞれの卒業物語～》描述為2011年2月26日至3月6日連續九夜、共17話的短篇學園劇，以「卒業」為題並由「桜の木になろう」作主題歌。MANTANWEB稱大部分單話約10分鐘，首話30分鐘、最終話60分鐘。同期報道刊於首播日而為節目介紹，不是每個地區或每一功能的播後紀錄。',
  source_ids: [sourceIds[0], sourceIds[1]], event_date: '2011-02-26', known_since: '2011-02-26',
  date_precision: 'The official current archive gives 2011-02-26 through 2011-03-06; MANTANWEB published a preview on 2011-02-26.',
  verification_status: 'official_current_programme_archive_and_contemporaneous_first_day_preview_agree_on_range_and_format; individual_episode_as_run_and_region_access_unknown',
  valid_from: null, valid_to: null, claim_type: '2011_AKB_SHORT_DRAMA_BROADCAST_RANGE_AND_FORMAT',
  module: 'AKB48_GROUP_TELEVISION_AND_DRAMA_WORK', sensitivity: 'normal',
  content_sensitivity: 'fictional_school_drama_has_sensitive_storylines; avoid spectacle and offer opt-out',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'Broadcast range and format do not show that a particular household received or watched the programme. Do not reproduce scripts or infer public popularity, ratings, or complete episode-specific member appearances.',
  content_review_status: 'Use the series as an optional media-contact moment. Sensitive fictional themes, including self-harm depiction reported by MANTANWEB, are never a challenge, reward, or required event; provide content controls and a skip path.',
});
claims.push({
  id: claimIds[1],
  claim: `日本テレビ現行節目頁出演者索引列出3年C組25人及班級以外4人（篠田麻里子、指原莉乃、松原夏海、前田敦子），合共29個姓名：${cast.join('、')}。此名單是節目cast索引，不是AKB48完整成員名冊、各話出場表、拍攝日誌或逐位成員全年在籍區間；演員名單只支持共同戲劇作品題材。`,
  source_ids: [sourceIds[0], sourceIds[3]], event_date: '2011-02-26', known_since: '2011-02-26',
  date_precision: 'Series broadcast range is 2011-02-26 to 2011-03-06; individual roles/episode dates are not encoded here.',
  verification_status: 'official_NTV_indexed_cast_list_25_class_members_plus_4_outside_class; series_home_video_metadata_confirms_completed_17_episode_product',
  valid_from: null, valid_to: null, claim_type: '2011_SAKURA_KARA_NO_TEGAMII_OFFICIAL_PROGRAMME_CAST_INDEX',
  module: 'AKB48_MEMBER_SHARED_PUBLIC_DRAMA_WORK', sensitivity: 'normal',
  content_sensitivity: 'public_cast_metadata; no private character inference', rights_status: 'limited_factual_paraphrase_only',
  scope: 'The official current programme archive is indexed with the named cast; a direct open returned only its embedded iframe. Cast membership does not prove every member appeared in every episode or every player had access.',
  content_review_status: 'Treat fictional drama roles as acting roles, not member personality or biography. No dialogue, private feeling, or fan response is attributed to a named member.',
});
claims.push({
  id: claimIds[2],
  claim: 'クウジット於2011-02-18公布《AKB48 ドラマ SP 桜からの手紙》免費Android應用預定2月20日至3月6日提供；部分機種可能受限制，iPhone用戶則使用另一個GnG應用。新聞稿列四段具名成員微內容及標記時間：小嶋陽菜（2月20日讀売新聞紙面、2月21日至26日日本テレビ非連動數據放送）、板野友美（2月27日16時PR節目及數據放送）、宮澤佐江（2月28日至3月5日數據放送）、秋元才加（3月6日16時PR節目及數據放送）。這是供應商公告的投放排程，不是每位玩家掃描、成功播放或實際播出證明。',
  source_ids: [sourceIds[2]], event_date: '2011-02-20', known_since: '2011-02-18',
  date_precision: 'Vendor announcement gives a scheduled campaign window and per-marker release windows; individual retrieval/as-run unknown.',
  verification_status: 'direct_contemporaneous_vendor_schedule; announced availability and individual access remain distinct',
  valid_from: null, valid_to: null, claim_type: '2011_SAKURA_KARA_NO_TEGAMII_GNG_AR_SCHEDULE',
  module: 'AKB48_DIGITAL_PROMOTION_AND_MEMBER_PUBLIC_WORK', sensitivity: 'normal',
  content_sensitivity: 'public_device-based promotion; some devices restricted', rights_status: 'limited_factual_paraphrase_only',
  scope: 'The marker schedule is an announced promotion. It does not establish compatible devices in every household, data-broadcast carriage by every station, app downloads, marker scans, or completed playback.',
  content_review_status: 'Possible fictional choice: use a compatible phone and an available marker, choose only one segment, skip the technology, or discover the series later. No real member reaction or private access is implied.',
});
claims.push({
  id: claimIds[3],
  claim: 'MANTANWEB於2011-02-26報道，節目數據放送可設定所選成員較大畫面，並介紹按觀看話數累積印章、以手機網站看拍攝花絮的安排；集齊印章者可參加480人名義顯示抽選。報道又預告2011-03-05凌晨1時日本テレビ41Ch／42Ch各播5分鐘短篇，分別有大島優子／板野友美。這些是同期報道的互動機制及播出預告；現有材料未核實各地收視、最後實播、抽選母數、中選名單或玩家取得印章。',
  source_ids: [sourceIds[1], sourceIds[3]], event_date: '2011-02-26', known_since: '2011-02-26',
  date_precision: 'The 2011-02-26 contemporaneous article states the later special was scheduled for 2011-03-05 01:00; the 2011-05-04 DVD lists Oshima/Itano multichannel versions as included material.',
  verification_status: 'contemporaneous_preview_reports_mechanisms_and_future_special; DVD confirms versions as product extras; all-area_as-run_and_lottery_outcomes_unknown',
  valid_from: null, valid_to: null, claim_type: '2011_SAKURA_KARA_NO_TEGAMII_DATA_BROADCAST_STAMPS_AND_MULTICHANNEL_PLAN',
  module: 'AKB48_INTERACTIVE_TV_AND_FAN_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'optional media mechanics; avoid implying guaranteed lottery or personal recognition', rights_status: 'limited_factual_paraphrase_only',
  scope: '480 is the number of planned displayed names, not the number of applicants or an acceptance rate. DVD extras support existence of versions only; no complete broadcast log or successful player path is verified.',
  content_review_status: 'Model work shifts, sleep, household television, device support and interest as optional access constraints. Choosing a preferred display is a player setting, not a statement of a named member’s affection.',
});
claims.push({
  id: claimIds[4],
  claim: 'AKB48現行官方片目列《桜からの手紙》豪華版DVD-BOX於2011-05-04發售，收錄九夜／17話正片、183分鐘本篇、五碟及大島優子／板野友美多頻道版；豪華版標價17,048日圓另加稅，附加生写真只限實體AKB48 SHOP店舖。這為錯過即時播出的玩家提供一條較後的家庭觀看研究路徑，但不證明商品當地有貨、玩家購買、完整播放服務或每個故事均以同一版本發售。',
  source_ids: [sourceIds[3]], event_date: '2011-05-04', known_since: null,
  date_precision: 'Official product archive displays 2011-05-04 release date; original product-page publication date is unknown.',
  verification_status: 'direct_official_product_archive_metadata; retail stock_and_personal_purchase_unknown',
  valid_from: null, valid_to: null, claim_type: '2011_SAKURA_KARA_NO_TEGAMII_DVD_RELEASE_AND_LATE_ACCESS',
  module: 'AKB48_HOME_VIDEO_AND_LATE_FAN_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'priced product and optional collection route; no spending pressure', rights_status: 'limited_factual_paraphrase_only',
  scope: 'The product page describes a deluxe item and selected-store photo availability only. It is not a record of actual stock, sale totals, a player purchase, or guaranteed personal access.',
  content_review_status: 'Treat later DVD viewing as an optional catch-up route; a player may borrow, view none, wait, or keep no merchandise. Do not reward spending or infer member attention.',
});

const dramaEvent = {
  id: ids.drama, generation: null, member_ids: [], member_names_ja: cast,
  event_date: '2011-02-26', event_end_date: '2011-03-06', known_since: '2011-02-26',
  kind: '2011_akb48_nine_night_short_drama_series_and_official_cast_index',
  source_ids: [sourceIds[0], sourceIds[1], sourceIds[3]], claim_ids: [claimIds[0], claimIds[1], claimIds[4]],
  verification_status: 'Current official broadcaster index and contemporaneous first-day press preview agree on the 9-night / 17-story format; official later DVD metadata confirms the finished home-video product. This is not an as-run log, audience measurement, or per-episode cast sheet.',
  broadcast_schedule: {
    scheduled_start: '2011-02-26', scheduled_end: '2011-03-06', consecutive_nights: 9, short_story_count: 17,
    format: 'Graduation-themed connected short drama; most episodes around ten minutes, first episode 30 minutes and final episode 60 minutes according to MANTANWEB preview.',
    theme_song: '桜の木になろう', actual_regional_broadcast: 'unknown', as_run_by_episode: 'unknown',
  },
  cast_scope: {
    official_index_names: cast, listed_3c_students: 25, listed_outside_3c: ['篠田麻里子', '指原莉乃', '松原夏海', '前田敦子'],
    named_cast_total: 29, complete_AKB48_membership_roster: false,
    individual_episode_roles: 'not fully encoded in this record',
  },
  playability: 'research_only; a fictional player may encounter the graduation-themed short series through television, a friend, or later home video. Choices can include following episodes when family television and school/work hours permit, watching intermittently, skipping sensitive content, keeping up through a recap, or never encountering it. Viewing and emotional response are fictional; no one is required to watch or buy anything.',
  scope_note: 'This is a group drama work and official cast-index topic. It is separate from H396 school campaign. Sensitive storylines reported in the preview are not reproduced as collectible scenes, challenges, or rewards. The cast list does not establish individual episode presence or public audience reach.',
};
const arEvent = {
  id: ids.ar, generation: null, member_ids: [], member_names_ja: arMembers,
  event_date: '2011-02-20', event_end_date: '2011-03-06', known_since: '2011-02-18',
  kind: '2011_sakura_drama_gng_phone_camera_marker_promotion_schedule',
  source_ids: [sourceIds[2]], claim_ids: [claimIds[2]],
  verification_status: 'Contemporaneous AR vendor release specifies the planned app window and four named marker schedules; individual scans, playback and as-run availability are unknown.',
  app_access_plan: {
    android_app: 'AKB48 ドラマ SP 桜からの手紙; announced free from 2011-02-20 to 2011-03-06; some models had limitations',
    iphone_route: 'separate GnG application named in the vendor release',
    mechanic: 'point a phone camera at a CyberCode marker shown on paper or the broadcaster data screen to display a short member school-life video',
    marker_schedule: [
      { member: '小嶋陽菜', dates: '2011-02-20 Yomiuri newspaper; 2011-02-21 to 2011-02-26 NTV non-linked data broadcast', title: '教室で居眠り編' },
      { member: '板野友美', dates: '2011-02-27 16:00 promotion programme and NTV non-linked data broadcast', title: '秘密のメール編' },
      { member: '宮澤佐江', dates: '2011-02-28 to 2011-03-05 NTV non-linked data broadcast', title: '廊下に立ってなさい編' },
      { member: '秋元才加', dates: '2011-03-06 16:00 promotion programme and NTV non-linked data broadcast', title: '視力検査編' },
    ],
    actual_downloads_scans_and_playback: 'unknown',
  },
  playability: 'research_only; a fictional player with a compatible phone may try one available marker, borrow/use a household device with permission, read the paper notice without scanning, choose another member’s main drama, or skip the app. Shift work, device compatibility, network access and the limited date window change opportunity; no device or successful scan is assumed.',
  scope_note: 'The release is a scheduled campaign, not an as-run report. A marker is a promotional route, not a real member privately talking to the player. Four named member rows are retained as scheduled-only candidates and do not count as verified annual work topics.',
};
const dataBroadcastEvent = {
  id: ids.broadcast, generation: null, member_ids: [], member_names_ja: ['大島優子', '板野友美'],
  event_date: '2011-02-26', event_end_date: '2011-03-06', known_since: '2011-02-26',
  kind: '2011_sakura_drama_data_broadcast_favorite_screen_stamp_rally_and_multichannel_preview',
  source_ids: [sourceIds[1], sourceIds[3]], claim_ids: [claimIds[3]],
  verification_status: 'MANTANWEB describes interaction and a planned late-night special; official DVD later lists the Oshima/Itano multichannel versions as extras. Regional carriage, actual stamps, application numbers and lottery outcomes are unknown.',
  interaction_features: {
    preferred_member_screen: 'Reported data-broadcast option to show a chosen member larger; no member reaction or intimacy inferred.',
    episode_stamps: 'MANTANWEB reports stamps tied to watched stories and mobile-site off-shot videos; no complete user journey is verified.',
    planned_name_lottery: { displayed_name_slots: 480, condition_reported: 'collect all stamps', applicant_count: 'unknown', winners: 'unknown', final_displayed_names: 'unknown' },
    late_night_multichannel: { scheduled_at: '2011-03-05 01:00 JST', duration_minutes: 5, channels: ['日本テレビ41Ch', '日本テレビ42Ch'], planned_features: ['大島優子', '板野友美'], as_run: 'not verified by a broadcast log; later DVD page lists the two versions as extras' },
  },
  playability: 'research_only; a player may set a favourite-member data screen, collect only the stories they naturally watch, stay up or set a recording for the announced five-minute late-night programme, or skip it because of exams, shifts or sleep. Stamps and 480 name slots are historical media features, not guaranteed rewards; selection probability cannot be calculated from available evidence.',
  scope_note: 'A planned broadcast interaction path; do not infer the 480-person acceptance rate, all-area reception, completed stamps, actual name display, or player recognition.',
};
const dvdEvent = {
  id: ids.dvd, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2011-05-04', event_end_date: null, known_since: null,
  kind: '2011_sakura_drama_official_dvd_box_later_home_video_access',
  source_ids: [sourceIds[3]], claim_ids: [claimIds[4]],
  verification_status: 'Current official product archive confirms the deluxe DVD-BOX metadata and release date; local stock and player purchase/access unknown.',
  home_video_release: { date: '2011-05-04', deluxe_disc_count: 5, main_program_minutes: 183, listed_price_yen_ex_tax: 17048, photo_bonus: 'physical AKB48 SHOP stores only; not web shop', included: ['17 stories across 9 nights', 'advance PR programme', '大島優子 multi-channel version', '板野友美 multi-channel version', 'NG footage'] },
  playability: 'research_only; a player who missed the live window may later watch through a household DVD, borrow a copy, save toward the set, or leave it unseen. Price and shop bonus create an optional budget choice; no purchase is expected and stock is unknown.',
  scope_note: 'The product is an evidenced later viewing route, not an online streaming offer or proof that a fictional player owned the item.',
};
dramaEvent.member_ids = cast.map((name) => coverage.members.find((x) => x.name_ja === name)?.id);
arEvent.member_ids = arMembers.map((name) => coverage.members.find((x) => x.name_ja === name)?.id);
need(dramaEvent.member_ids.every(Boolean) && arEvent.member_ids.every(Boolean), 'Every official cast/AR name must resolve to an existing canonical identity.');
events.push(dramaEvent, arEvent, dataBroadcastEvent, dvdEvent);

// NTV's dated official cast archive plus the completed DVD metadata supply one public-work year for 奥真奈美; this does not extend her continuous membership interval.
const okuma = coverage.members.find((x) => x.name_ja === '奥真奈美');
let okuYear = coverage.member_years.find((x) => x.member_id === okuma.id && x.year === 2011);
if (!okuYear) {
  const template = coverage.member_years.find((x) => x.member_id === okuma.id && x.year === 2010);
  need(template, 'Cannot derive a source-supported 2011 year row from 奥真奈美’s existing chronology context.');
  okuYear = {
    member_id: okuma.id, name_ja: okuma.name_ja, year: 2011,
    interval_source_ids: [sourceIds[0], sourceIds[1], sourceIds[3]], cohort_label: '2期',
    counted_topic_count: 0, counted_topic_ids: [], generation: 2,
    assigned_priority_groups: ['generation_1_to_7_5_topics'],
    reference_topic_count: template.reference_topic_count ?? 5, required_topic_count: template.required_topic_count ?? 5,
    target_is_mandatory: false, coverage_status: 'source_supported_public_activity_year; continuous_membership_interval_not_established',
    assigned_target_status: 'below_assigned_target_no_forced_search', id: `${okuma.id}@2011`, cohort_labels: ['2期'],
  };
  coverage.member_years.push(okuYear);
  okuma.membership_years_verified = [...new Set([...(okuma.membership_years_verified ?? []), 2011])].sort((a, b) => a - b);
  const okuPath = okuma.cohort_memberships.find((x) => x.cohort_label === '2期');
  if (okuPath) {
    okuPath.membership_years_verified = [...new Set([...(okuPath.membership_years_verified ?? []), 2011])].sort((a, b) => a - b);
    okuPath.source_ids = [...new Set([...(okuPath.source_ids ?? []), sourceIds[0], sourceIds[1], sourceIds[3]])];
    okuPath.verification_status = `${okuPath.verification_status ?? ''}; H397 establishes a sourced 2011 public drama-work year only; continuous interval remains unverified.`;
  }
  const okumaCohort = coverage.cohorts.find((x) => x.cohort_label === '2期' && x.generation === 2);
  const okumaRegisterCohort = register.cohorts.find((x) => x.cohort_label === '2期' && x.generation === 2);
  okumaCohort.member_year_record_ids.push(okuYear.id);
  okumaCohort.known_verified_member_year_count += 1;
  okumaRegisterCohort.date_presence_member_year_records += 1;
  okumaRegisterCohort.year_only_presence_fact_count += 1;
  register.counts.known_date_presence_member_year_records += 1;
  register.counts.year_only_presence_fact_count = (register.counts.year_only_presence_fact_count ?? 0) + 1;
}

const candidateRows = [];
const castIdentityIds = new Set();
function cohortFor(identity, year) {
  return year?.cohort_labels?.[0] ?? year?.cohort_label ?? identity.cohort_labels?.[0] ?? identity.cohort_memberships?.[0]?.cohort_label;
}
function generationFor(identity, year, cohort) {
  return year?.generation ?? identity.cohort_memberships?.find((x) => x.cohort_label === cohort)?.generation;
}
function addCandidate(name, type) {
  const identity = coverage.members.find((x) => x.name_ja === name);
  need(identity, `Missing canonical identity for ${name}.`);
  const cohort = cohortFor(identity, coverage.member_years.find((x) => x.member_id === identity.id && x.year === 2011));
  const year = coverage.member_years.find((x) => x.member_id === identity.id && x.year === 2011);
  const generation = generationFor(identity, year, cohort);
  need(cohort && typeof generation === 'number', `Cannot resolve cohort/generation for ${name}.`);
  const cohortCoverage = coverage.cohorts.find((x) => x.cohort_label === cohort && x.generation === generation);
  const rosterCohort = register.cohorts.find((x) => x.cohort_label === cohort && x.generation === generation);
  need(cohortCoverage && rosterCohort, `Missing cohort indexes for ${name} (${cohort}).`);
  const suffix = identity.id.split(':')[1];
  const isDrama = type === 'drama';
  const rowId = `akb15-member-h397-${isDrama ? 'drama-cast' : 'ar-scheduled'}-${suffix}`;
  need(!memberEvents.some((x) => x.id === rowId), `Duplicate candidate ${rowId}.`);
  const priority = year?.assigned_priority_groups?.includes('historical_kami8') || identity.research_priority_groups?.includes('historical_kami8')
    ? 'historical_kami8_priority_8_topics'
    : generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'shared_public_work_research';
  const counted = isDrama && Boolean(year);
  const row = {
    id: rowId, generation, cohort, member_id: identity.id, member_name_ja: name,
    event_date: isDrama ? '2011-02-26' : '2011-02-20', event_end_date: '2011-03-06',
    announcement_date: isDrama ? '2011-02-26' : '2011-02-18', known_since: isDrama ? '2011-02-26' : '2011-02-18',
    kind: isDrama ? 'official_indexed_named_cast_member_in_2011_short_drama_series' : 'officially_scheduled_member_specific_phone_ar_microcontent',
    topic_group: isDrama ? topics.drama : topics.ar,
    related_event_id: isDrama ? ids.drama : ids.ar,
    related_event_ids: [isDrama ? ids.drama : ids.ar],
    source_ids: isDrama ? [sourceIds[0], sourceIds[1], sourceIds[3]] : [sourceIds[2]],
    claim_ids: isDrama ? [claimIds[0], claimIds[1], claimIds[4]] : [claimIds[2]],
    verification_status: isDrama
      ? 'Official NTV indexed cast list identifies this person in the series; contemporaneous press and later official DVD confirm the series format/product. Individual episode presence, exact role scene and audience access are not inferred.'
      : 'Vendor press release names this member in a dated AR marker schedule; this is scheduled-only evidence, not an as-run individual performance or player access.',
    content_sensitivity: 'public_drama_or_promotion_metadata_only; fictional roles are not member personality; no private member-to-player interaction inferred',
    member_year_counted: counted,
    research_target_tier: priority,
    participation_role: isDrama
      ? 'Named by the official NTV programme archive as a member of the drama cast; this is one shared series-work topic, not a per-episode attendance claim.'
      : 'Named in the vendor’s announced member-specific AR marker schedule; scheduled-only and not counted toward annual topic targets.',
    playability: 'research_only; any player response is fictional. The series can be met through scheduled TV, an optional phone feature or later home video; a player may skip, miss, or discover it years later. No real member speaks to or notices the player.',
    date_precision: isDrama
      ? 'Series range 2011-02-26 to 2011-03-06; this person is in the official cast index, but no per-episode date is asserted.'
      : 'Vendor-announced marker availability window 2011-02-20 to 2011-03-06; actual availability and individual retrieval are unknown.',
    scope_note: isDrama
      ? 'One shared 2011 drama-work candidate. Official cast listing does not prove this person appears in all 17 stories or that every household could watch the programme.'
      : 'One scheduled member microcontent candidate. Do not add as verified 2011 work/topic until as-run or completed-use evidence is found.',
  };
  candidateRows.push(row);
  identity.member_event_candidates ??= [];
  identity.member_event_candidates.push({
    id: row.id, event_date: row.event_date, event_end_date: row.event_end_date, event_year: 2011,
    kind: row.kind, topic_group: row.topic_group, source_ids: row.source_ids,
    verification_status: row.verification_status, counted_toward_member_year_target: counted,
  });
  identity.source_ids = [...new Set([...(identity.source_ids ?? []), ...row.source_ids])];
  identity.roster_source_status = `${identity.roster_source_status ?? ''}; H397 ${isDrama ? 'official NTV 2011 drama cast index' : 'scheduled Koozyt AR promotion'} records a public-work candidate only; no exact episode or continuous membership interval inferred.`;
  if (counted) {
    if (!year) throw new Error(`Counted drama candidate has no member-year for ${name}.`);
    year.counted_topic_ids = [...new Set([...year.counted_topic_ids, topics.drama])].sort();
    year.counted_topic_count = year.counted_topic_ids.length;
    year.assigned_target_status = year.counted_topic_count >= (year.reference_topic_count ?? year.required_topic_count)
      ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
    identity.event_count_by_verified_year ??= {};
    identity.event_count_by_verified_year['2011'] = year.counted_topic_count;
  }
  if (!castIdentityIds.has(identity.id)) {
    castIdentityIds.add(identity.id);
    if (!cohortCoverage.member_event_candidate_ids.includes(row.id)) cohortCoverage.member_event_candidate_ids.push(row.id);
  } else {
    cohortCoverage.member_event_candidate_ids.push(row.id);
  }
  cohortCoverage.member_event_candidate_record_count = cohortCoverage.member_event_candidate_ids.length;
  return row;
}

for (const name of cast) addCandidate(name, 'drama');
for (const name of arMembers) addCandidate(name, 'ar');
need(candidateRows.length === 33 && castIdentityIds.size === 29, 'H397 must add 29 official-cast rows plus four separate scheduled-only AR candidates.');
memberEvents.push(...candidateRows);

okuYear.interval_source_ids = [...new Set([...(okuYear.interval_source_ids ?? []), sourceIds[0], sourceIds[1], sourceIds[3]])];
okuYear.counted_topic_ids = [...new Set([...(okuYear.counted_topic_ids ?? []), topics.drama])];
okuYear.counted_topic_count = okuYear.counted_topic_ids.length;
okuYear.coverage_status = 'source_supported_2011_public_drama_work; continuous_membership_interval_not_established';
okuYear.assigned_target_status = okuYear.counted_topic_count >= (okuYear.reference_topic_count ?? okuYear.required_topic_count)
  ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
okuma.event_count_by_verified_year ??= {};
okuma.event_count_by_verified_year['2011'] = okuYear.counted_topic_count;

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.unique_member_identity_records = coverage.members.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-16';
register.counts.member_date_evidence_facts = register.date_evidence.length;
need(register.counts.member_date_evidence_facts === 2734, 'H397 must not manufacture point-presence date facts from a series range.');

matrix.rows.push({
  id: 'H397', subject: '《桜からの手紙》九夜短篇劇、手機AR、數據放送互動與DVD後看路線',
  year_range: '2011-02-20 announced AR start; 2011-02-26 to 2011-03-06 broadcast range; 2011-05-04 official DVD release.',
  claim_ids: claimIds, claim_source: `${base}claims.json`,
  research_status: 'Current NTV indexed programme page supplies the nine-night range, 17-story format and 29-name cast index; contemporaneous MANTANWEB previews the broadcast/data-screen features and 480-name lottery; the Koozyt 2011-02-18 primary vendor release lists the four named AR marker schedules; the official AKB48 discography confirms the 2011-05-04 DVD and Oshima/Itano multi-channel editions. Actual regional reception, as-run for all features, app downloads/scans, stamp completion, lottery denominator/results, and player contact remain unknown. The cast index creates one documented public-work year for 奥真奈美, but does not establish a continuous membership interval.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Build this only as optional historical access paths, not a forced nine-night script: television reception and household scheduling; phone compatibility and available paper/data markers; one selected member display or no preference; episode stamps and the announced 480-name lottery with unknown odds/results; an optional 01:00 five-minute multi-channel attempt; and a May 4 DVD catch-up path subject to price, stock, household device and budget. Keep exam, shift-work, family-TV, overseas/region and late-entry paths open, including missing every interaction. Provide a sensitive-content skip; never treat self-harm fiction as an achievement. Cast/role data is not member biography, member affection, complete roster, as-run proof or universal access. H397 is research-only; no runtime, save, replay or frozen 0.11 change.',
  evidence: [
    ...sourceIds.map((id) => `${base}sources.json#${id}`), ...claimIds.map((id) => `${base}claims.json#${id}`),
    ...Object.values(ids).map((id) => `${base}events.json#${id}`),
    ...candidateRows.map((x) => `${base}member-events.json#${x.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Four distinct entry modes are source-supported: scheduled television, a limited device-based AR campaign, reported data-screen stamps/late-night channels, and later DVD. Only the programme metadata and product release are archive-confirmed; individual access and user outcomes remain unverified. The row is not runtime implementation.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

// Historical validator assertions must allow later validated evidence to grow the corpus/year index.
validator = validator.replaceAll('coverage.counts.known_verified_member_year_records===1011', 'coverage.counts.known_verified_member_year_records>=1011');
validator = validator.replaceAll("['H395','H396'].includes(researchSummary.latest_research_batch)", "['H395','H396','H397'].includes(researchSummary.latest_research_batch)");
validator = validator.replace(/\[([^\[\]]*'H\d+'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g, (match, members) =>
  members.includes("'H397'") ? match : `[${members},'H397'].includes(researchSummary.latest_research_batch)`);
validator = validator.replace("row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===384&&historyMatrix.counts.checks===383&&historyMatrix.counts.gap===366&&sources.length===1548&&claims.length===1582&&groupEvents.length===1158&&memberEvents.length===4204&&memberRosterRegister.counts.member_date_evidence_facts===2734&&researchSummary.latest_research_batch==='H396'", "row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows>=384&&historyMatrix.counts.checks>=383&&historyMatrix.counts.gap>=366&&sources.length>=1548&&claims.length>=1582&&groupEvents.length>=1158&&memberEvents.length>=4204&&memberRosterRegister.counts.member_date_evidence_facts>=2734&&['H396','H397'].includes(researchSummary.latest_research_batch)");
need(validator.includes("check('H396 preserves the school SNS campaign launch") && validator.includes("check('H395 separates NHK schedule"), 'Earlier H395/H396 validation blocks must remain intact.');
const h397Check = `check('H397 preserves the official drama cast, planned AR/data-broadcast access, DVD catch-up, and unknown outcomes',()=>{
  const sourceIds=${JSON.stringify(sourceIds)}, claimIds=${JSON.stringify(claimIds)}, ids=${JSON.stringify(ids)}, topics=${JSON.stringify(topics)};
  const row=historyMatrix.rows.find(x=>x.id==='H397'), cast=${JSON.stringify(cast)}, arMembers=${JSON.stringify(arMembers)};
  const drama=groupEvents.find(x=>x.id===ids.drama), ar=groupEvents.find(x=>x.id===ids.ar), data=groupEvents.find(x=>x.id===ids.broadcast), dvd=groupEvents.find(x=>x.id===ids.dvd);
  const dramaRows=memberEvents.filter(x=>x.topic_group===topics.drama), arRows=memberEvents.filter(x=>x.topic_group===topics.ar);
  const oku=coverage.member_years.find(x=>x.name_ja==='奥真奈美'&&x.year===2011);
  requireValue(sourceIds.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id)),'H397 must retain four sources and five scoped claims.');
  requireValue(drama?.broadcast_schedule?.short_story_count===17&&drama?.broadcast_schedule?.scheduled_start==='2011-02-26'&&drama?.broadcast_schedule?.scheduled_end==='2011-03-06'&&drama?.cast_scope?.named_cast_total===29&&cast.every(n=>drama?.member_names_ja.includes(n)),'H397 must keep the official 29-name cast index and series dates without claiming an episode cast.');
  requireValue(ar?.app_access_plan?.marker_schedule.length===4&&ar?.app_access_plan?.actual_downloads_scans_and_playback==='unknown'&&data?.interaction_features?.planned_name_lottery?.displayed_name_slots===480&&data?.interaction_features?.planned_name_lottery?.winners==='unknown','H397 must preserve the four scheduled AR features and keep actual scans, lottery outcomes and odds unknown.');
  requireValue(dvd?.home_video_release?.date==='2011-05-04'&&dvd?.home_video_release?.listed_price_yen_ex_tax===17048&&data?.interaction_features?.late_night_multichannel?.as_run.includes('not verified'),'H397 must keep the later DVD route and distinguish planned broadcast from as-run.');
  requireValue(dramaRows.length===29&&arRows.length===4&&dramaRows.every(x=>x.member_year_counted===true)&&arRows.every(x=>x.member_year_counted===false)&&oku?.counted_topic_ids.includes(topics.drama)&&oku?.coverage_status.includes('continuous_membership_interval_not_established'),'H397 must count one shared sourced drama topic per cast member-year, leave AR candidates scheduled-only, and avoid extending 奥真奈美’s interval.');
  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===385&&historyMatrix.counts.checks===384&&historyMatrix.counts.gap===367&&sources.length===1552&&claims.length===1587&&groupEvents.length===1162&&memberEvents.length===4237&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2734&&researchSummary.latest_research_batch==='H397'&&researchSummary.latest_batch_runtime_changed===false,'H397 corpus totals must reconcile with research-only status and an unknown full member-year denominator.');
  requireValue(coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.unique_member_identity_records===421&&matrixCountsAreCoherent,'H397 roster candidate and matrix aggregates must reconcile without new identities.');
});
`;
need(!validator.includes("check('H397 preserves the official drama cast"), 'H397 validator check already exists.');
validator = validator.replace("check('H396 preserves the school SNS campaign launch", `${h397Check}\ncheck('H396 preserves the school SNS campaign launch`);

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = register.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.early_member_event_candidates = (summary.early_member_event_candidates ?? 0) + candidateRows.length;
summary.latest_research_batch = 'H397';
summary.latest_batch_sources_added = 4; summary.latest_batch_claims_added = 5;
summary.latest_batch_group_events_added = 4; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 33; summary.latest_batch_member_event_candidates_added = 33;
summary.latest_batch_member_years_added = 1; summary.latest_batch_new_member_years = 1;
summary.latest_batch_date_presence_facts_added = 0; summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 4, claims: 5, group_events_added: 4, group_events_updated: 0,
  member_event_candidates_added: 33, member_years_added: 1, identities_added: 0,
  date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h397_sources_added = 4; summary.h397_claims_added = 5; summary.h397_group_events_added = 4;
summary.h397_member_event_candidates_added = 33; summary.h397_member_years_added = 1;
summary.h397_scheduled_only_member_candidates = 4; summary.h397_date_presence_facts_added = 0; summary.h397_date_evidence_facts_added = 0;
summary.h397_runtime_changed = false;
summary.latest_research_batch_note = 'H397 indexes the 2011 drama 「桜からの手紙」, its 29-name official cast list, the scheduled GnG AR micro-content, data-broadcast stamp/late-night interaction reports, and the official DVD catch-up route. Adds 4 sources, 5 claims, 4 group records, 33 member candidates, one source-supported public-work year for 奥真奈美, and one research-only matrix row; no new identities, point-presence facts or runtime changes.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'Sources S1551–S1554 comprise the current NTV programme archive index, a directly opened contemporaneous MANTANWEB preview, Koozyt’s 2011-02-18 primary AR release, and the official AKB48 DVD product page. All-area TV reception, app scans, stamp completion, 480-name lottery pool/results and exact as-run details remain unknown.';
summary.latest_batch_member_names = cast; summary.latest_batch_member_year_pairs = cast.map((name) => `${name}@2011`);
summary.latest_batch_new_member_year_names = ['奥真奈美']; summary.latest_batch_new_member_years = 1;
summary.latest_batch_member_event_rows = candidateRows.length; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 4;
summary.latest_batch_topic_counts = { [topics.drama]: 29, [topics.ar]: 0 };
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events);
writeJson(paths.members, memberEvents); writeJson(paths.summary, summary); writeJson(paths.matrix, matrix);
writeJson(paths.coverage, coverage); writeJson(paths.register, register); write(paths.validator, validator);

console.log(JSON.stringify({ batch: 'H397', sourcesAdded: 4, claimsAdded: 5, groupEventsAdded: 4,
  memberCandidatesAdded: candidateRows.length, scheduledOnlyCandidates: 4, newMemberYears: 1, newIdentities: 0,
  datePresenceFactsAdded: 0, total: { sources: sources.length, claims: claims.length, groupEvents: events.length,
    memberCandidates: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records,
    dateEvidenceFacts: register.counts.member_date_evidence_facts, matrix: matrix.counts }, backup: backupDir }, null, 2));
