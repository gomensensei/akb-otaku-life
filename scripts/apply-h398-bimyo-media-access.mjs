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
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
const need = (condition, message) => { if (!condition) throw new Error(message); };

const backupDir = resolve(root, 'output/r15/backups/H398-2026-11-16');
mkdirSync(backupDir, { recursive: true });
const mutableDocs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
for (const path of [...Object.values(paths), ...mutableDocs]) {
  const from = resolve(root, path), to = resolve(backupDir, path.replaceAll('/', '__'));
  need(existsSync(from), `Required H398 input missing: ${path}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events);
const memberEvents = readJson(paths.members), summary = readJson(paths.summary), matrix = readJson(paths.matrix);
const coverage = readJson(paths.coverage), register = readJson(paths.register);
let validator = readText(paths.validator);
need(summary.latest_research_batch === 'H397' && sources.length === 1552 && claims.length === 1587
  && events.length === 1162 && memberEvents.length === 4237 && coverage.counts.known_verified_member_year_records === 1012
  && coverage.counts.verified_member_year_denominator === null && register.counts.member_date_evidence_facts === 2734
  && matrix.counts.rows === 385 && matrix.counts.checks === 384 && matrix.counts.gap === 367,
  'Expected validated H397 baseline and unknown complete member-year denominator.');

const sourceIds = ['AKB15-S1555', 'AKB15-S1556', 'AKB15-S1557', 'AKB15-S1558', 'AKB15-S1559', 'AKB15-S1560'];
const claimIds = ['AKB15-C1588', 'AKB15-C1589', 'AKB15-C1590', 'AKB15-C1591', 'AKB15-C1592', 'AKB15-C1593', 'AKB15-C1594'];
const urls = [
  'https://prtimes.jp/main/html/rd/p/000000007.000003432.html',
  'https://prtimes.jp/main/html/rd/p/000000009.000003432.html',
  'https://www.hikaritv.net/info/2011/1025/',
  'https://prtimes.jp/main/html/rd/p/000000010.000003432.html',
  'https://www.akb48.co.jp/news/detailpage/7461',
  'https://www.itmedia.co.jp/news/article/1112/05/1111205117/',
];
const ids = {
  web: 'akb-2011-bimyo-free-web-member-campaign',
  janken: 'akb-2011-bimyo-premiere-ticket-web-janken-queue',
  broadcast: 'akb-2011-bimyo-hikaritv-exclusive-variety-and-vod',
  schedule: 'akb-2011-bimyo-hikaritv-schedule-change',
  cm: 'akb-2011-bimyo-hikaritv-cm-campaign',
  mobile: 'akb-2011-bimyo-mobile-vod-launch',
  dvd: 'akb-2012-bimyo-complete-dvd-box-catch-up',
};
const topics = {
  cast: '2011_bimyo_officially_announced_member_lineup_scheduled_only',
  cm: '2011_bimyo_hikaritv_tv_commercial_scheduled_cast',
};
const plannedCast = ['前田敦子', '大島優子', '柏木由紀', '篠田麻里子', '渡辺麻友', '板野友美', '小嶋陽菜', '高橋みなみ', '指原莉乃', '宮澤佐江', '高城亜樹', '北原里英', '峯岸みなみ', '河西智美', '横山由依', '梅田彩佳', '仁藤萌乃'];
const cmCast = ['篠田麻里子', '小嶋陽菜', '指原莉乃', '峯岸みなみ'];
need(!sources.some((x) => sourceIds.includes(x.id) || urls.includes(x.url))
  && !claims.some((x) => claimIds.includes(x.id))
  && !events.some((x) => Object.values(ids).includes(x.id))
  && !matrix.rows.some((x) => x.id === 'H398')
  && !memberEvents.some((x) => Object.values(topics).includes(x.topic_group)),
  'H398 sources, claims, events, topics, or matrix row already exist; inspect before reuse.');

const sourceRecords = [
  {
    id: sourceIds[0], title: 'NTTぷらら官方新聞稿：《びみょ～》獨占放送預告與手機觀看服務', url: urls[0], published_at: '2011-08-19',
    publication_date_status: 'The press release is dated 2011-08-19.', retrieved_at: '2026-11-16',
    source_level: 'A_contemporaneous_provider_primary_press_release',
    observed_via: 'Directly opened the NTTぷらら release. It announces the weekly 2011-09-29 Thursday 23:30–24:00 start, with an initial expanded edition planned for 19:15; calls the format AKB48’s first full-fledged conte programme; says Hikari TV Dokodemo already lets smartphone/tablet users view video, describes a planned nationwide TV commercial, and names 13 members who commented on the planned show. These are announcements and scheduled plans, not a broadcast log or proof that a named person appeared in a particular sketch.',
    content_sensitivity: 'official programme and device-service announcement; no member personality inference', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[0], claimIds[3]], retrieval_status: 'directly_opened_contemporaneous_provider_release',
  },
  {
    id: sourceIds[1], title: 'NTTぷらら官方首播日新聞稿：網上猜拳排隊、免費網站與首播詳情', url: urls[1], published_at: '2011-09-29',
    publication_date_status: 'The press release is dated 2011-09-29 11:16 JST.', retrieved_at: '2026-11-16',
    source_level: 'A_contemporaneous_provider_primary_press_release_and_campaign_report',
    observed_via: 'Directly opened the provider’s release on the scheduled premiere day. It revises the first live programme to 19:00 and says the regular Thursday slot starts at 23:30; after broadcast it would also be offered on VOD and Hikari TV Dokodemo. It reports that its 2011-09-24 to 2011-09-28 web event had about 80,000 participants, with a virtual website queue averaging 2–3 hours and a maximum of 14 hours; users chose a preferred member and played web janken for serial-code tickets to a Nico Nico live premium preview. Participant total, waits and campaign success are company-reported; ticket supply, wins, unique-person counting and actual preview as-run are not provided. It lists 17 planned members followed by “and others”, not a full cast or per-episode list. It also describes free Hikari TV web membership content and paid subscriber campaigns.',
    content_sensitivity: 'provider_campaign_metrics_and_planned_cast; no odds, audience reach, or private member interaction inferred',
    rights_status: 'limited_factual_paraphrase_only', claims: [claimIds[0], claimIds[1], claimIds[2], claimIds[3]],
    retrieval_status: 'directly_opened_contemporaneous_provider_release',
  },
  {
    id: sourceIds[2], title: 'ひかりＴＶ官方：びみょ～與劇場公演播出時段調整', url: urls[2], published_at: '2011-10-25',
    publication_date_status: 'Official Hikari TV notice is listed under 2011-10-25.', retrieved_at: '2026-11-16',
    source_level: 'A_official_distributor_schedule_notice',
    observed_via: 'Directly opened the official schedule notice. Effective 2011-11-09, first-run 「びみょ～」 moves from Thursday 23:30 to Thursday 21:00, with several reruns on Saturday, Sunday and following weekdays. The same notice changes AKB48 theatre-performance broadcast times. It states Hikari TV Channel 1 was available to customers on four named plans. This is a provider schedule and plan notice, not proof of a fictional household subscription, regional receipt or actual viewing.',
    content_sensitivity: 'official_schedule_and_subscription_access_metadata', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[4]], retrieval_status: 'directly_opened_official_provider_notice',
  },
  {
    id: sourceIds[3], title: 'NTTぷらら官方：全國電視廣告與手機專用方案預告', url: urls[3], published_at: '2011-11-28',
    publication_date_status: 'The press release is dated 2011-11-28.', retrieved_at: '2026-11-16',
    source_level: 'A_contemporaneous_provider_primary_press_release',
    observed_via: 'Directly opened the provider release. It schedules a national Hikari TV TV commercial from 2011-11-28 to 2011-12-11 and names 篠田麻里子, 小嶋陽菜, 指原莉乃 and 峯岸みなみ as CM cast. It says a mobile-only service is planned soon, gives proposed ¥350 and ¥1,000 monthly plans, and states 「びみょ～」 would be viewable on either plan; the launch date was not yet announced in this release. Separately, it reiterates the existing Hikari TV Dokodemo option. The scheduled commercial and future service announcement are not an as-run report or evidence that a particular user subscribed.',
    content_sensitivity: 'commercial and subscription offer metadata; spending is optional', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[3], claimIds[5], claimIds[6]], retrieval_status: 'directly_opened_contemporaneous_provider_release',
  },
  {
    id: sourceIds[4], title: 'AKB48官方商品公告：《びみょ～》完整DVD BOX及發售路線', url: urls[4], published_at: '2012-07-13',
    publication_date_status: 'Official AKB48 notice is dated 2012-07-13.', retrieved_at: '2026-11-16',
    source_level: 'A_official_group_product_archive_and_release_notice',
    observed_via: 'Directly opened the official AKB48 product announcement. It says the programme broadcast from 2011-09-29 through 2012-02-23 and lists four main discs with 31, 32, 33 and 32 sketches, plus an NG/unreleased bonus disc; the complete box was priced at ¥16,800 tax included. Web/Mobile sales opened 2012-07-13 at 21:00 and 31 AKB48 SHOP locations from 2012-07-14. This establishes a later home-video access route, not stock, a household purchase or the exact cast in each sketch.',
    content_sensitivity: 'official_product_metadata_and_optional_home_video_access', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[0], claimIds[6]], retrieval_status: 'directly_opened_official_group_product_notice',
  },
  {
    id: sourceIds[5], title: 'ITmedia同期報道：ひかりＴＶもばいる開通與《びみょ～》手機觀看條件', url: urls[5], published_at: '2011-12-05',
    publication_date_status: 'ITmedia displays 2011-12-05 23:16 JST.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporaneous_technology_press_directly_opened',
    observed_via: 'Directly opened ITmedia NEWS. It reports that the mobile-only service started on 2011-12-05; at launch the programme was available on both ¥350 and ¥1,000 plans, but users needed a supported NTT DoCoMo Android handset and an sp-mode contract. The article lists 17 supported phone models as of launch and says iOS/tablet support was planned. It is a contemporaneous technology report, not an official subscriber or viewing log.',
    content_sensitivity: 'historical_device_compatibility_and_paid_plan_metadata', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[5]], retrieval_status: 'directly_opened_contemporaneous_technology_report',
  },
];
sources.push(...sourceRecords);

const claimRecords = [
  {
    id: claimIds[0], claim: 'NTTぷらら於2011-08-19宣布AKB48綜藝短劇《びみょ～》由2011-09-29起逢星期四在ひかりＴＶ獨家播放，原定23:30至24:00；首回最初預告19:15，其後首播日新聞稿改列19:00。2012年官方商品公告回述節目播放至2012-02-23，並提供後來補看的DVD入口。首發排程、修訂和官方回顧分開記錄；不據此推定每話地區播出、每名成員出演或玩家收看。',
    source_ids: [sourceIds[0], sourceIds[1], sourceIds[4]], event_date: '2011-09-29/2012-02-23', known_since: '2011-08-19',
    date_precision: 'Contemporaneous provider announcements give the planned start and weekly slot; the official 2012 product notice states the programme broadcast date range.',
    verification_status: 'Direct provider announcements and later official product archive; individual episode as-run, local reception, and viewing remain unknown.',
    valid_from: null, valid_to: null, claim_type: '2011_BIMYO_PROGRAM_LAUNCH_AND_BROADCAST_WINDOW', module: 'AKB48_MEDIA_ACCESS_AND_FAN_HISTORY',
    sensitivity: 'normal', content_sensitivity: 'Historical programme and optional viewing route.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'A group variety programme and publication schedule; not a per-member scene list or guaranteed regional access.',
    content_review_status: 'Model one-time preview, recurring TV, VOD, later mobile and home-video access as optional routes; allow missed, partial, delayed and never-seen outcomes.',
  },
  {
    id: claimIds[1], claim: 'NTTぷらら的2011-09-29新聞稿報稱「プレミアチケット争奪戦」於9月24日至28日舉行，約8萬名粉絲參與；參加者選一名推し後在網頁虛擬隊伍排隊猜拳，爭取觀看Nico Nico首回網上試映的序號票。新聞稿稱平均排隊2–3小時、最長14小時。這些是服務商報告口徑；未提供票數、獨立人數計算方式、中選結果或中選率，不能計算勝率或當作實體會場排隊。',
    source_ids: [sourceIds[1]], event_date: '2011-09-24/2011-09-28', known_since: '2011-09-29',
    date_precision: 'Provider release gives a five-day campaign window and reports approximate participation/wait statistics after the event.',
    verification_status: 'Direct contemporaneous provider report; promotional aggregate and virtual queue only; prize supply/results unknown.',
    valid_from: null, valid_to: null, claim_type: '2011_BIMYO_WEB_JANKEN_PREMIERE_TICKET_CAMPAIGN', module: 'AKB48_INTERACTIVE_FAN_ACCESS',
    sensitivity: 'normal', content_sensitivity: 'time-consuming online participation; no gambling odds or private contact inferred.',
    rights_status: 'limited_factual_paraphrase_only', scope: 'A web campaign; do not convert website waiting hours into real-world travel or ticket-win odds.',
    content_review_status: 'Allow player to try once, leave queue, miss campaign, or skip; no guaranteed serial code or oshi affection.',
  },
  {
    id: claimIds[2], claim: '首播日提供方公布《びみょ～》17名預定登場成員名單，並註明「ほか続々登場予定」；沒有完整節目cast、逐話cast或已播出名單。只將17人保存為預定名單候選，不把其餘成員視為沒有參與，也不把預定出演等同已驗證的成員年度工作題材。',
    source_ids: [sourceIds[1]], event_date: '2011-09-29', known_since: '2011-09-29',
    date_precision: 'Premiere-day provider press release, planned lineup only.',
    verification_status: 'Contemporaneous provider release names 17 scheduled members and says additional people would appear; completed individual appearances are not independently established.',
    valid_from: null, valid_to: null, claim_type: '2011_BIMYO_SCHEDULED_MEMBER_LINEUP_ONLY', module: 'AKB48_MEMBER_PUBLIC_WORK_CANDIDATES',
    sensitivity: 'normal', content_sensitivity: 'public work schedule; no personality or per-sketch role inference.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The named list is expressly a scheduled lineup with additional people anticipated, not a complete roster or as-run record.',
    content_review_status: 'Candidate rows stay uncounted until direct completed-work evidence exists.',
  },
  {
    id: claimIds[3], claim: '節目宣傳同時提供不同成本入口：NTTぷらら列有免費註冊的Hikari TV Web會員壁紙、訪問及收錄花絮；《びみょ～》播後安排VOD，並可透過既有ひかりＴＶどこでも在手機／平板觀看。2011-11-28另預告手機專用月費方案「近日推出」，而同期科技報道確認該方案於12月5日開始。免費網站內容不等於免費看完整節目；串流與手機方案受帳戶、相容裝置、網絡及費用限制。',
    source_ids: [sourceIds[0], sourceIds[1], sourceIds[3], sourceIds[5]], event_date: '2011-08-19/2011-12-05', known_since: '2011-08-19',
    date_precision: 'Campaign site and TV/mobile routes announced in dated provider releases; mobile-only start confirmed by contemporaneous technology report.',
    verification_status: 'Provider announcements and contemporaneous launch coverage; free web content, paid programme access and mobile plan are distinct routes.',
    valid_from: null, valid_to: null, claim_type: '2011_BIMYO_WEB_VOD_AND_MOBILE_ACCESS_PATHS', module: 'AKB48_MEDIA_ACCESS_AND_FAN_HISTORY',
    sensitivity: 'normal', content_sensitivity: 'Subscription costs and internet/device constraints; spending is optional.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The initial NTT notice states Hikari TV Dokodemo was already active; the later mobile-only plan had separate requirements and service terms.',
    content_review_status: 'Offer a free web-content route, paid VOD/mobile routes, household-device sharing, delayed access, and no-view route without assuming a subscription.',
  },
  {
    id: claimIds[4], claim: 'ひかりＴＶ官方公告稱2011-11-09起《びみょ～》首播時段由星期四23:30改為21:00，並增加／調整星期六、日及翌星期的重播時段；同一公告亦調整AKB48劇場公演播時，並列出可看該頻道的四個方案。這是全服務排程，不能視為每名觀眾有線電視／IPTV收訊、錄影成功或必定看回。',
    source_ids: [sourceIds[2]], event_date: '2011-11-09', known_since: '2011-10-25',
    date_precision: 'Official provider notice names the effective date and prior/new schedule.',
    verification_status: 'Direct official schedule notice; subscriber-level access and actual reception unknown.',
    valid_from: null, valid_to: null, claim_type: '2011_BIMYO_AND_THEATRE_BROADCAST_SCHEDULE_CHANGE', module: 'AKB48_MEDIA_ACCESS_AND_FAN_HISTORY',
    sensitivity: 'normal', content_sensitivity: 'Viewing schedule and subscription access.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Broadcast time changed for channel subscribers; no territorial audience map or individual viewing record.',
    content_review_status: 'Allow the time change to help, remain inconvenient, or go unnoticed; missed episodes can stay missed.',
  },
  {
    id: claimIds[5], claim: 'NTTぷらら於2011-11-28先行宣布手機專用「ひかりＴＶもばいる」將推出，含350及1,000日圓月費方案，尚未列確定開始日；ITmedia於12月5日報道服務當日開始、《びみょ～》兩個方案均可看、需支援的NTT DoCoMo Android手機及spモード合約，當時列出17款手機。此入口並非一般手機自動可用，且資料不證明用戶實際訂閱或觀看。',
    source_ids: [sourceIds[3], sourceIds[5]], event_date: '2011-12-05', known_since: '2011-11-28',
    date_precision: 'Launch date and contemporary price/device conditions are from ITmedia reporting on service launch day; provider notice before launch only said “soon”.',
    verification_status: 'Provider preannouncement plus directly opened contemporaneous technology coverage; individual account and playback unknown.',
    valid_from: null, valid_to: null, claim_type: '2011_HIKARITV_MOBILE_LAUNCH_AND_COMPATIBILITY', module: 'AKB48_MEDIA_ACCESS_AND_FAN_HISTORY',
    sensitivity: 'normal', content_sensitivity: 'Historical mobile device/contract and subscription details.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Launch-time Android and DoCoMo conditions are date-specific; no future iOS or overseas compatibility is inferred.',
    content_review_status: 'Treat price and handset compatibility as optional constraints, not required spending or a guarantee of programme access.',
  },
  {
    id: claimIds[6], claim: 'AKB48官方於2012-07-13公布《びみょ～》完整DVD BOX：四張正片碟列31、32、33、32段コント，另有NG／未公開特典碟，含稅定價16,800日圓；官方Web/Mobile店於7月13日21時開始，31間AKB48 SHOP自7月14日起發售。商品公告回顧節目播放期間為2011-09-29至2012-02-23。此後看路線不證明庫存、實際購買或每一段出演名單。',
    source_ids: [sourceIds[4]], event_date: '2012-07-13/2012-07-14', known_since: '2012-07-13',
    date_precision: 'Official product announcement specifies web/mobile time and physical-shop start date.',
    verification_status: 'Direct official AKB48 product notice; local availability, stock, purchase and individual sketch cast unknown.',
    valid_from: null, valid_to: null, claim_type: '2012_BIMYO_DVD_COMPLETE_BOX_AND_CATCH_UP', module: 'AKB48_HOME_VIDEO_AND_LATE_FAN_ACCESS',
    sensitivity: 'normal', content_sensitivity: 'Optional physical media with listed price.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'This is a 2012 follow-up route attached to a 2011 programme; no subscription, purchase or content completion is assumed.',
    content_review_status: 'Permit borrow, save, web/shop availability, no purchase, and late/non-viewing paths.',
  },
];
claims.push(...claimRecords);

const baseEvent = (id, kind, eventDate, endDate, sourceList, claimList, verificationStatus, playability, scopeNote, extra = {}) => ({
  id, generation: null, member_ids: [], member_names_ja: [], event_date: eventDate, event_end_date: endDate,
  known_since: null, kind, source_ids: sourceList, claim_ids: claimList, verification_status: verificationStatus,
  playability, scope_note: scopeNote, ...extra,
});
const eventsToAdd = [
  baseEvent(ids.web, 'official_free_web_member_campaign_for_bimyo_wallpapers_interviews_and_making', '2011-08-19', null,
    [sourceIds[0], sourceIds[1]], [claimIds[3]],
    'Provider press releases announce free registered web-membership content: wallpapers, member interviews and recording behind-the-scenes. The end date and individual user access are not given.',
    'research_only; a player may register for the free web-member materials if the campaign is visible and accessible, use only wallpapers, watch an interview, avoid registration, or discover references later. These items are separate from the paid exclusive programme.',
    'Free promotional material does not establish that full episodes were free or that any player registered or received content.',
    { web_access: { registration: 'Hikari TV web membership described as free', announced_from: '2011-08-19', material: ['PC/mobile wallpaper', 'member interview', 'conte recording making footage'], end_date: 'unknown' } }),
  baseEvent(ids.janken, 'web_janken_queue_for_serial_code_to_premium_preview', '2011-09-24', '2011-09-28',
    [sourceIds[1]], [claimIds[1]],
    'The provider’s 2011-09-29 release retrospectively reports the five-day campaign and approximate participation/queue statistics; ticket supply and results are unknown.',
    'research_only; the player can choose an oshi on the site and enter a virtual web queue, wait briefly then leave, return later, or skip to avoid spending the reported hours. A serial code is not guaranteed; no win probability, personal contact or affection is inferred.',
    'The reported queue is virtual, not a physical venue line. Approximate provider-reported 80,000 participants are not a prize denominator.',
    { web_janken_campaign: { dates: '2011-09-24/2011-09-28', mechanic: 'choose a preferred member and play web janken for a serial-code ticket to the Nico Nico live premium preview', reported_participants_approx: 80000, reported_average_queue_hours: '2–3', reported_max_queue_hours: 14, ticket_supply: 'unknown', winners: 'unknown', odds: 'not calculable', physical_queue: false } }),
  baseEvent(ids.broadcast, 'exclusive_weekly_akb48_conte_programme_with_vod_catch_up', '2011-09-29', '2012-02-23',
    [sourceIds[0], sourceIds[1], sourceIds[4]], [claimIds[0], claimIds[2]],
    'Provider announcements specify a planned weekly exclusive broadcast and later official product notice confirms the programme’s overall broadcast period and four-volume sketch counts; no complete per-episode as-run or member list is available.',
    'research_only; a Japanese player with eligible Hikari TV service may try the scheduled premiere, later VOD or Hikari TV Dokodemo, while a non-subscriber may use free web campaign materials, hear about it from friends, wait for later media, or never watch. School, work shifts, household television availability, service/device access and time of broadcast shape opportunity. No subscription or complete viewing is assumed.',
    'The 17 premiere-day names are a planned list followed by “and others”; not a full cast. Keep all scheduled-member rows uncounted until an as-run source is found.',
    { broadcast_schedule: { first_announcement: '2011-08-19', regular_slot_initial: 'Thursday 23:30–24:00 JST', initial_expanded_premiere_announced: '2011-09-29 19:15 JST', premiere_day_revision: '2011-09-29 19:00 JST', regular_slot_from_2011_11_09: 'Thursday 21:00 JST', actual_overall_programme_period_cited_by_2012_official_product_notice: '2011-09-29/2012-02-23', sketch_segments_by_box_volume: [31, 32, 33, 32], total_sketch_segments: 128, episode_by_episode_as_run: 'unknown' },
      planned_lineup_as_published_ja: plannedCast, additional_scheduled_cast_wording: 'ほか続々登場予定', actual_full_cast: 'unknown' }),
  baseEvent(ids.schedule, 'official_hikaritv_first_run_and_rerun_schedule_revision', '2011-11-09', null,
    [sourceIds[2]], [claimIds[4]],
    'Official Hikari TV notice gives the effective schedule revision and plan names; no subscriber or reception data.',
    'research_only; a player whose Thursday 23:30 slot conflicts with school, shift work or family routines may find 21:00 or a listed rerun more convenient, still miss it, or switch to VOD if accessible. A schedule change does not guarantee a recording or catch-up window.',
    'Schedule data covers the provider channel, not local broadcast carriage or audience reach.',
    { previous_schedule: { first_run: 'Thursday 23:30 JST', reruns: ['Saturday 21:30', 'Sunday 10:00', 'following Monday 23:30', 'following Thursday 24:00'] },
      revised_schedule: { effective: '2011-11-09', first_run: 'Thursday 21:00 JST', reruns: ['Saturday 20:30', 'Sunday 10:00', 'following Monday 21:30', 'following Thursday 21:30', 'second following Monday 21:00'] },
      channel_plans_listed: ['お値うちプラン', 'テレビおすすめプラン', 'ビデオざんまいプラン', '基本放送プラン'] }),
  baseEvent(ids.cm, 'scheduled_nationwide_hikaritv_tv_commercial_for_bimyo', '2011-11-28', '2011-12-11',
    [sourceIds[3]], [claimIds[6]],
    'Provider release announces nationwide commercial dates and names four scheduled AKB48 cast members; no broadcast logs or audience data.',
    'research_only; a player outside Japan may not encounter a Japan-only TV campaign, while a Japan-based player might see it on television or later online coverage. The ad can introduce the show without creating an obligation to subscribe or watch.',
    'A national Japanese TV-CM schedule is not a global campaign or proof that any one player saw it.',
    { announced_cm_cast_ja: cmCast, planned_song: '上からマリコ', scheduled_broadcast_area: 'Japan-wide TV CM; individual stations/as-run unknown' }),
  baseEvent(ids.mobile, 'mobile_only_hikaritv_vod_service_launch_and_bimyo_catalogue', '2011-12-05', null,
    [sourceIds[3], sourceIds[5]], [claimIds[3], claimIds[5]],
    'ITmedia directly reports the service launch day, supported handset set, DoCoMo sp-mode requirement, plan prices and that the programme was available on both plans; individual subscriptions and playback unknown.',
    'research_only; an owner of a supported DoCoMo Android phone and sp-mode may compare the ¥350 or ¥1,000 plan and data cost, borrow/share a household viewing device with permission, choose the free web extras, wait for DVD, or skip. People with other phones, no contract, weak data access or an overseas residence may have no supported mobile route then.',
    'This is launch-time compatibility, not a timeless device list or proof of universal mobile/overseas service.',
    { mobile_service: { launch_date: '2011-12-05', programme_available_on_both_plans: true, plans: [{ name: 'すまほエントリープラン', monthly_yen: 350 }, { name: 'すまほバリュープラン', monthly_yen: 1000 }], launch_compatible_handsets: 17, required_provider: 'NTT DoCoMo', required_contract: 'spモード', ios_support_at_launch: 'planned, not available in the cited launch report', viewing_data_charge: 'plan-specific; mobile data charges separate/unknown in this source' } }),
  baseEvent(ids.dvd, 'official_complete_dvd_box_as_late_catch_up_route', '2012-07-13', '2012-07-14',
    [sourceIds[4]], [claimIds[6]],
    'Official AKB48 notice provides Web/Mobile and 31 shop release dates, contents and list price; stock and individual purchase unknown.',
    'research_only; a player who entered after the broadcast can watch later if a household copy or available shop/Web purchase is within reach, save money, borrow where appropriate, or leave the show unseen. The box is optional; no spending or full completion is rewarded by default.',
    'A product release is an access possibility, not proof of local stock, affordability, ownership or viewing.',
    { home_video_release: { web_mobile_open: '2012-07-13 21:00 JST', physical_shops_from: '2012-07-14', listed_shop_count: 31, disc_count: 5, sketch_segments: [31, 32, 33, 32], bonus_disc: 'NG clips and three unreleased sketches', listed_price_yen_tax_included: 16800, purchase_and_stock: 'unknown' } }),
];
events.push(...eventsToAdd);

const candidateRows = [];
function cohortFor(identity, year) { return year?.cohort_labels?.[0] ?? year?.cohort_label ?? identity.cohort_labels?.[0] ?? identity.cohort_memberships?.[0]?.cohort_label; }
function generationFor(identity, year, cohort) { return year?.generation ?? identity.cohort_memberships?.find((x) => x.cohort_label === cohort)?.generation; }
function addScheduledCandidate(name, type) {
  const identity = coverage.members.find((x) => x.name_ja === name);
  need(identity, `Missing canonical identity for scheduled candidate ${name}.`);
  const year = coverage.member_years.find((x) => x.member_id === identity.id && x.year === 2011);
  const cohort = cohortFor(identity, year), generation = generationFor(identity, year, cohort);
  need(cohort && typeof generation === 'number', `Cannot resolve cohort/generation for ${name}.`);
  const cohortCoverage = coverage.cohorts.find((x) => x.cohort_label === cohort && x.generation === generation);
  need(cohortCoverage, `Missing cohort index for ${name} (${cohort}).`);
  const isCM = type === 'cm';
  const topic = isCM ? topics.cm : topics.cast, parent = isCM ? ids.cm : ids.broadcast;
  const suffix = identity.id.split(':')[1];
  const rowId = `akb15-member-h398-${isCM ? 'cm-scheduled' : 'conte-lineup-scheduled'}-${suffix}`;
  need(!memberEvents.some((x) => x.id === rowId), `Candidate row already exists: ${rowId}`);
  const row = {
    id: rowId, generation, cohort, member_id: identity.id, member_name_ja: name,
    event_date: isCM ? '2011-11-28' : '2011-09-29', event_end_date: isCM ? '2011-12-11' : '2012-02-23',
    announcement_date: isCM ? '2011-11-28' : '2011-09-29', known_since: isCM ? '2011-11-28' : '2011-09-29',
    kind: isCM ? 'officially_scheduled_member_in_nationwide_bimyo_tv_commercial' : 'provider_announced_member_in_bimyo_planned_lineup',
    topic_group: topic, related_event_id: parent, related_event_ids: [parent],
    source_ids: isCM ? [sourceIds[3]] : [sourceIds[1], sourceIds[4]],
    claim_ids: isCM ? [claimIds[6]] : [claimIds[2], claimIds[0]],
    verification_status: isCM
      ? 'Provider press release names this person in a nationwide TV commercial schedule; as-run by station and individual exposure are not verified.'
      : 'Provider premiere-day release names this person in a planned programme lineup and says more would appear; a complete cast/as-run record or individual sketch presence is not established.',
    content_sensitivity: 'public_schedule_candidate_only; no personal dialogue, member-to-player reaction, or private personality inferred',
    member_year_counted: false,
    research_target_tier: ['1期', '2期', '3期', '4期', '5期', '6期', '7期'].includes(cohort) ? 'generation_1_to_7_5_topics' : 'shared_group_work_candidates',
    participation_role: isCM ? 'Named in the provider’s planned TV-CM cast list; scheduled-only.' : 'Named in the premiere-day planned programme lineup; not a verified individual broadcast appearance.',
    playability: 'research_only; this person is a public-work candidate only. A fictional fan may see the programme/ad, hear about it later, or miss it; no direct member conversation or attention is represented.',
    date_precision: isCM ? 'Provider scheduled the campaign 2011-11-28 to 2011-12-11; individual station as-run not verified.' : 'Premiere-day release published a planned lineup for a programme whose later official product notice spans 2011-09-29 to 2012-02-23; individual sketch dates not established.',
    scope_note: isCM ? 'Candidate row supports planned group advertising only; do not count as completed individual work without an as-run record.' : 'Candidate row supports a scheduled group lineup only; no sketch-by-sketch attribution and no annual topic count.' ,
  };
  candidateRows.push(row);
  memberEvents.push(row);
  identity.member_event_candidates ??= [];
  identity.member_event_candidates.push({ id: row.id, event_date: row.event_date, event_end_date: row.event_end_date, event_year: 2011,
    kind: row.kind, topic_group: row.topic_group, source_ids: row.source_ids, verification_status: row.verification_status,
    counted_toward_member_year_target: false });
  identity.source_ids = [...new Set([...(identity.source_ids ?? []), ...row.source_ids])];
  identity.roster_source_status = `${identity.roster_source_status ?? ''}; H398 ${isCM ? 'scheduled Hikari TV commercial' : 'premiere-day planned conte lineup'} is a public-work candidate only; no individual as-run or additional active membership interval inferred.`;
  if (!cohortCoverage.member_event_candidate_ids.includes(row.id)) cohortCoverage.member_event_candidate_ids.push(row.id);
  cohortCoverage.member_event_candidate_record_count = cohortCoverage.member_event_candidate_ids.length;
}
for (const name of plannedCast) addScheduledCandidate(name, 'cast');
for (const name of cmCast) addScheduledCandidate(name, 'cm');
need(candidateRows.length === 21, 'H398 should record 17 planned lineup names and four separately scheduled CM names, all uncounted.');

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.unique_member_identity_records = coverage.members.length;
coverage.updated_at = '2026-11-16';
need(coverage.counts.known_verified_member_year_records === 1012 && coverage.members.length === 421
  && register.counts.member_date_evidence_facts === 2734,
  'H398 must add no identities, member-years or date-presence facts.');

matrix.rows.push({
  id: 'H398', subject: '《びみょ～》網上猜拳排隊、ひかりＴＶ限定短劇與手機／DVD後補看',
  year_range: '2011-08-19 campaign announcement; 2011-09-24 to 2011-09-28 web event; 2011-09-29 to 2012-02-23 programme; 2011-11-09 schedule move; 2011-12-05 mobile service launch; 2012-07-13/14 DVD.',
  claim_ids: claimIds, claim_source: `${base}claims.json`,
  research_status: 'NTTぷらら primary releases document the exclusive weekly programme, a preferred-member web-janken queue, company-reported approximately 80,000 participants and waits, free web extras, and commercial plans; official Hikari TV documents the Nov 9 time change; ITmedia verifies the Dec 5 mobile-only plan and launch-device/contract constraints; the AKB48 official product notice documents the later DVD route. The 17 first-release names and four CM names remain schedule candidates; no complete per-episode cast, audience receipt or individual viewing record is available.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Treat the virtual web queue and in-person event as different: the player may pick one oshi, wait online, leave, miss the serial-code draw, or never register; the provider-reported 80,000 total does not supply ticket odds. Offer free web-member extras separately from paid episodes. A Japan-based player may have a Hikari TV channel/VOD route; the first-run 23:30 slot later moved to 21:00 with reruns, which may or may not fit school, shifts or household TV use. From Dec 5 a mobile-only route required one of the supported DoCoMo Android devices and an sp-mode contract; the 2012 DVD is an optional delayed route. Include overseas/no-service, unsupported-device, data-cost, shared-device, borrow, skip and never-watch outcomes. Do not reward spending, queue duration, sleep loss or claimed member affection. Keep the 17 programme names and four CM names scheduled-only and uncounted; no runtime, save, replay or frozen v0.11 changes.',
  evidence: [
    ...sourceIds.map((id) => `${base}sources.json#${id}`), ...claimIds.map((id) => `${base}claims.json#${id}`),
    ...Object.values(ids).map((id) => `${base}events.json#${id}`),
    ...candidateRows.map((x) => `${base}member-events.json#${x.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'This is research-only. The web-event participation and waits are provider-reported; ticket supply and outcomes are unknown. Scheduled member/CM candidates are not counted as completed individual work. Service requirements are historically dated; no geographic reach beyond the named provider routes is assumed.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

// Allow the historical checks to coexist with later additive research batches.
validator = validator.replace(/\[([^\[\]]*'H\d+'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g, (match, names) =>
  names.includes("'H398'") ? match : `[${names},'H398'].includes(researchSummary.latest_research_batch)`);
const h397Exact = "row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===385&&historyMatrix.counts.checks===384&&historyMatrix.counts.gap===367&&sources.length===1552&&claims.length===1587&&groupEvents.length===1162&&memberEvents.length===4237&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2734&&researchSummary.latest_research_batch==='H397'&&researchSummary.latest_batch_runtime_changed===false";
const h397Growing = "row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows>=385&&historyMatrix.counts.checks>=384&&historyMatrix.counts.gap>=367&&sources.length>=1552&&claims.length>=1587&&groupEvents.length>=1162&&memberEvents.length>=4237&&coverage.counts.known_verified_member_year_records>=1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2734&&['H397','H398'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(validator.includes(h397Exact), 'Cannot find the exact H397 corpus assertion to widen safely.');
validator = validator.replace(h397Exact, h397Growing);
const h398Check = `check('H398 records the びみょ～ web janken queue and dated TV/mobile/home-video routes without inventing access',()=>{
  const sourceIds=${JSON.stringify(sourceIds)}, claimIds=${JSON.stringify(claimIds)}, ids=${JSON.stringify(ids)}, topics=${JSON.stringify(topics)};
  const row=historyMatrix.rows.find(x=>x.id==='H398'), web=groupEvents.find(x=>x.id===ids.janken), show=groupEvents.find(x=>x.id===ids.broadcast), schedule=groupEvents.find(x=>x.id===ids.schedule), mobile=groupEvents.find(x=>x.id===ids.mobile), dvd=groupEvents.find(x=>x.id===ids.dvd);
  const planned=memberEvents.filter(x=>x.topic_group===topics.cast), cm=memberEvents.filter(x=>x.topic_group===topics.cm);
  requireValue(sourceIds.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id)),'H398 must retain six sources and seven scoped claims.');
  requireValue(web?.web_janken_campaign?.reported_participants_approx===80000&&web.web_janken_campaign.reported_average_queue_hours==='2–3'&&web.web_janken_campaign.reported_max_queue_hours===14&&web.web_janken_campaign.physical_queue===false&&web.web_janken_campaign.odds==='not calculable','H398 must preserve the company-reported virtual queue and keep ticket odds/results unknown.');
  requireValue(show?.broadcast_schedule?.regular_slot_initial==='Thursday 23:30–24:00 JST'&&schedule?.revised_schedule?.effective==='2011-11-09'&&mobile?.mobile_service?.launch_date==='2011-12-05'&&dvd?.home_video_release?.listed_price_yen_tax_included===16800,'H398 must distinguish first-run time, later schedule, mobile launch and optional 2012 DVD route.');
  requireValue(planned.length===17&&cm.length===4&&[...planned,...cm].every(x=>x.member_year_counted===false)&&planned.every(x=>x.verification_status.includes('planned'))&&cm.every(x=>x.verification_status.includes('names this person')),'H398 must keep scheduled lineup and CM candidates uncounted absent individual as-run proof.');
  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===386&&historyMatrix.counts.checks===385&&historyMatrix.counts.gap===368&&sources.length===1558&&claims.length===1594&&groupEvents.length===1169&&memberEvents.length===4258&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2734&&researchSummary.latest_research_batch==='H398'&&researchSummary.latest_batch_runtime_changed===false,'H398 corpus totals must reconcile with research-only status and unchanged member/date denominators.');
  requireValue(coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.unique_member_identity_records===421&&matrixCountsAreCoherent,'H398 roster candidates and matrix aggregates must reconcile without adding identities.');
});
`;
need(validator.includes("check('H397 preserves the official drama cast"), 'H397 validator anchor missing.');
need(!validator.includes("check('H398 records the びみょ～"), 'H398 validator check already exists.');
validator = validator.replace("check('H397 preserves the official drama cast", `${h398Check}\ncheck('H397 preserves the official drama cast`);

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = register.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.early_member_event_candidates = (summary.early_member_event_candidates ?? 0) + candidateRows.length;
summary.latest_research_batch = 'H398';
summary.latest_batch_sources_added = 6; summary.latest_batch_claims_added = 7;
summary.latest_batch_group_events_added = eventsToAdd.length; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = candidateRows.length; summary.latest_batch_member_event_candidates_added = candidateRows.length;
summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0;
summary.latest_batch_date_presence_facts_added = 0; summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 6, claims: 7, group_events_added: eventsToAdd.length, group_events_updated: 0,
  member_event_candidates_added: candidateRows.length, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h398_sources_added = 6; summary.h398_claims_added = 7; summary.h398_group_events_added = eventsToAdd.length;
summary.h398_member_event_candidates_added = candidateRows.length; summary.h398_member_years_added = 0;
summary.h398_scheduled_only_member_candidates = candidateRows.length; summary.h398_date_presence_facts_added = 0; summary.h398_date_evidence_facts_added = 0;
summary.h398_runtime_changed = false;
summary.latest_research_batch_note = 'H398 adds the 2011 びみょ～ launch, the provider-reported preferred-member web-janken virtual queue, schedule revisions, free web extras, Japan-specific mobile VOD and a 2012 DVD catch-up route. Adds 6 sources, 7 claims, 7 group records, 21 scheduled member/CM candidates and one research-only matrix row; no member-year, identity, point-presence or runtime change.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'Sources S1555–S1558 are NTTぷらら / Hikari TV primary announcements and schedule notice; S1559 is the official AKB48 product notice; S1560 is a directly opened contemporaneous ITmedia report. The approximately 80,000 participation and wait figures are provider-reported, without ticket supply or outcomes. Individual as-run cast, user access and viewing remain unknown.';
summary.latest_batch_member_names = [...new Set([...plannedCast, ...cmCast])];
summary.latest_batch_member_year_pairs = summary.latest_batch_member_names.map((name) => `${name}@2011 (candidate only)`);
summary.latest_batch_new_member_year_names = []; summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_event_rows = candidateRows.length; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = candidateRows.length;
summary.latest_batch_topic_counts = { [topics.cast]: 0, [topics.cm]: 0 };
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
writeJson(paths.coverage, coverage); writeText(paths.validator, validator);

const compact = '- [x] H398新增S1555–S1560／C1588–C1594、7筆群體記錄、21筆scheduled-only成員候選及1列研究矩陣。NTTぷらら報稱《びみょ～》首播網上猜拳活動約8萬人參與、平均等候2–3小時、最長14小時；數字是提供方報告，序號票總量、勝負與勝率未知。新增2011年8月免費Web會員花絮、9月24–28日推し猜拳虛擬隊伍、9月29日ひかりＴＶ獨家首播、11月9日時段改動、12月5日需DoCoMo Android／spモード的手機VOD、以及2012 DVD補看。首播日17名預定出演及4名CM預定cast均不當成個人已播出作品，不計成員年度topic；0新身份／人年／精確日期presence。總庫1,558來源／1,594主張／1,169群體記錄／4,258成員候選；421身份／1,012已知人年（完整分母unknown）／2,734日期證據；矩陣386／385 checks／368 gap／16 partial／2 reference-only／0 full。指定研究validator將更新後驗收結果另記；research-only，runtime／存檔／replay／凍結v0.11不變。詳見[H398研究稿](docs/research/akb-2011-bimyo-web-queue-hikaritv-and-mobile-access-h398.md)。';
for (const path of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  let text = readText(path);
  if (!text.includes('- [x] H398新增S1555')) {
    const marker = '### H397｜'; const at = text.indexOf(marker);
    need(at >= 0, `Cannot locate H397 header in ${path}.`);
    text = `${text.slice(0, at)}### H398｜《びみょ～》網上猜拳、獨家短劇與延後觀看路線（2026-11-16）\n${compact}\n\n\n${text.slice(at)}`;
  }
  writeText(path, text);
}

const report = `# H398｜《びみょ～》：網上猜拳、獨家短劇與延後觀看路線\n\n## 首播以外，還有參與門檻\n\n《ひかりＴＶ presents AKB48コント「びみょ～」》是AKB48首次「本格コント番組」，此定位依製作服務商NTTぷらら的新聞稿措辭。服務商於2011年8月19日預告節目9月29日開始逢星期四23:30播出，首回最初預告19:15；首播日新聞稿改列19:00特別擴大版。其後ひかりＴＶ公告，11月9日起每週首播改到21:00並列出多個重播時間。AKB48官方商品公告回述節目由2011年9月29日播放至2012年2月23日。排程、修改通知和後來官方商品記錄屬不同證據，不能推成某人某集一定收看或某地一定收到訊號。[NTTぷらら 8月預告](https://prtimes.jp/main/html/rd/p/000000007.000003432.html)／[首播日新聞稿](https://prtimes.jp/main/html/rd/p/000000009.000003432.html)／[ひかりＴＶ時段調整](https://www.hikaritv.net/info/2011/1025/)／[AKB48官方DVD公告](https://www.akb48.co.jp/news/detailpage/7461)\n\n## 選推し、網上排隊、猜拳\n\n首播日前的9月24日至28日，NTTぷらら舉辦「プレミアチケット争奪戦」：參加者在活動網站挑選推し，進入虛擬隊伍並與成員猜拳，爭取觀看Nico Nico首回網上試映的序號票。提供方事後宣稱約8萬名粉絲參加、平均等候2至3小時、最長14小時。這不是實體排隊；公司新聞稿沒有說明序號票總量、唯一人數計算、勝者名單或可算的中選率，所以遊戲不應呈現勝率，也不可保證拿到序號。[NTTぷらら首播日新聞稿](https://prtimes.jp/main/html/rd/p/000000009.000003432.html)\n\n可把抉擇寫成不同玩家故事：學生放學後先做功課，朋友傳來活動網址；他可以挑一個已經喜歡的成員試一次，排了一陣離開，或者不參加而只看免費壁紙與幕後花絮。輪班者可能由手機開頁，工作叫號後中斷，後來才聽到同事提起首播。海外玩家看見日本限定服務宣傳，可能只能先記住節目名，等將來買到或借到DVD。這些是虛構遭遇，不是當年群體統計；等待時間不換成成員好感，也不因退出而扣忠誠。\n\n## 免費網站、電視VOD、手機方案不是同一入口\n\nNTTぷらら列出免費註冊的Web會員壁紙、成員訪問及收錄花絮；但免費網站內容與付費節目播放要分開。播出後節目計劃提供VOD，既有「ひかりＴＶどこでも」亦可讓合資格用戶透過手機／平板觀看。11月28日服務商先公告手機專用「ひかりＴＶもばいる」及兩個月費方案；ITmedia在12月5日報道其開始提供，並指出《びみょ～》兩方案均可看、當日限支援的NTT DoCoMo Android手機及spモード合約。即使在日本，手機型號、合約、網絡與月費都會改變入口；不能泛化成所有智能手機或海外均可看。[NTTぷらら手機服務新聞稿](https://prtimes.jp/main/html/rd/p/000000010.000003432.html)／[ITmedia 服務開始報道](https://www.itmedia.co.jp/news/article/1112/05/1111205117/)\n\n11月28日至12月11日的ひかりＴＶ電視廣告安排為全國播出，點名篠田麻里子、小嶋陽菜、指原莉乃、峯岸みなみ四人。這是廣告播映計劃，不是每名玩家看過，也不提供全日本每個台的播出紀錄。地域差異要按居住地、當時可用的IPTV／手機路線與生活條件判定，不以「全國」自動推成所有家庭都有該服務。\n\n## 成員資料保持候選狀態\n\n首播日新聞稿列出17位預定出演成員，並寫「ほか続々登場予定」；此名單不是完整cast。官方資料未提供逐段コント名單或每位成員的完成出演證據。本批將17人和另4名CM名單保存為**scheduled-only**候選，全部標記為 member_year_counted=false，不計1–7期每人5題或神8每人8題的已完成覆蓋。若之後找到官方DVD逐段演出表、播出頁或同期逐集資料，再逐人核實；沒有獨立名場面就保留團體題材或來源缺口，不為湊數而猜。[NTTぷらら首播日名單](https://prtimes.jp/main/html/rd/p/000000009.000003432.html)／[CM名單與播期](https://prtimes.jp/main/html/rd/p/000000010.000003432.html)\n\n## DVD讓新飯、回坑者和錯過者晚些遇到\n\n2012年7月13日官方Web／Mobile開賣、7月14日起31間AKB48 SHOP發售完整DVD BOX；官方列四張正片碟共128段コント、另加NG與未公開內容的特典碟，含稅價16,800日圓。這可成為延後入坑者、忙碌工作者或當年沒有相容手機者的後來入口；是否買、借、看部分或完全不看，取決於個人的預算、設備、存貨與興趣。商品資料不代表每間店有貨或每位粉絲擁有。[AKB48官方發售資料](https://www.akb48.co.jp/news/detailpage/7461)\n\n## 研究庫、驗收與缺口\n\n- 新增6個來源、7個主張、7筆group event、21筆scheduled-only成員候選及1列矩陣；17名首播日預定出演名單與4名CM安排分成兩個候選topic。新增0 member-year、0 identity、0日期presence。\n- 總庫1,558來源／1,594主張／1,169群體記錄／4,258成員候選；421身份／1,012已知來源人年（完整母數unknown）／2,734日期證據；矩陣386列／385 checks／368 gap／16 partial／2 reference-only／0 full。\n- 未知：虛擬票序號數、實際得票者及率、Nico Nico試映as-run、各集成員表、廣告個別電視台as-run、不同地區／住戶實際收訊、每位玩家觀看、VOD各地期限、產品庫存與購買。\n- research-only；未改runtime、存檔或replay，凍結v0.11不變。指定validator只驗資料一致性與凍結界線，不等於遊戲實玩。\n`;
writeText('docs/research/akb-2011-bimyo-web-queue-hikaritv-and-mobile-access-h398.md', report);

let inventory = readText('SOURCE_INVENTORY.md');
if (!inventory.includes('## H398｜')) {
  const marker = '## H397｜'; const at = inventory.indexOf(marker);
  need(at >= 0, 'Cannot locate H397 source inventory header.');
  const item = `## H398｜《びみょ～》網上猜拳、ひかりＴＶ與手機後看路線（S1555–S1560／C1588–C1594）\n- [NTTぷらら 2011-08-19預告](https://prtimes.jp/main/html/rd/p/000000007.000003432.html)：直接讀取；記錄獨家首播公告、預定時段、ひかりＴＶどこでも入口及成員節目意向；預告非逐集as-run。\n- [NTTぷらら 2011-09-29首播日稿](https://prtimes.jp/main/html/rd/p/000000009.000003432.html)：直接讀取；公司報告約8萬人參與推し猜拳網站活動、平均虛擬排隊2–3小時、最長14小時。序號票供應／勝者／中選率未知；列17名預定成員，不是完整cast。\n- [ひかりＴＶ 2011-10-25時段公告](https://www.hikaritv.net/info/2011/1025/)：直接讀取；11月9日起《びみょ～》首播由23:30改21:00，並列多個重播時間及方案入口。\n- [NTTぷらら 2011-11-28公告](https://prtimes.jp/main/html/rd/p/000000010.000003432.html)：直接讀取；列全國電視廣告預定期與四名CM cast，亦先行公告手機專用方案但尚未給開通日。\n- [ITmedia 2011-12-05報道](https://www.itmedia.co.jp/news/article/1112/05/1111205117/)：直接讀取；確認當日開通、月費、17款支援的DoCoMo Android手機、spモード條件及《びみょ～》兩方案皆可看。\n- [AKB48官方2012-07-13 DVD公告](https://www.akb48.co.jp/news/detailpage/7461)：直接讀取；確認節目期間、128段コント、五碟盒裝、價錢與Web／實體店後看入口。\n- 新增6來源／7主張／7群體記錄／21 scheduled-only成員候選／0 member-year／0日期presence／1矩陣列；候選未計年度題材。H398 research-only。詳見[H398研究稿](docs/research/akb-2011-bimyo-web-queue-hikaritv-and-mobile-access-h398.md)。\n\n`;
  inventory = `${inventory.slice(0, at)}${item}${inventory.slice(at)}`;
}
writeText('SOURCE_INVENTORY.md', inventory);

let tasks = readText('TASKS.md');
if (!tasks.includes('- [x] H398新增S1555')) {
  const h398Pattern = /- \[ \] H398：[\s\S]*?(?=\r?\n- \[|$)/;
  need(h398Pattern.test(tasks), 'Cannot locate pending H398 task description.');
  tasks = tasks.replace(h398Pattern, `${compact}\n\n- [ ] H399：續查2011年另一種未重複的音樂番組／綜藝／劇場公開工作或地域接觸。先核事件索引；分開節目預告、個別成員出演與as-run，依可用來源再決定是否建立成員年度topic。`);
}
writeText('TASKS.md', tasks);

let debug = readText('DEBUG_HANDOFF.md');
const checkpoint = `## Current checkpoint — after H398\n- H398 adds the 2011 AKB48 conte programme 「びみょ～」, prelaunch free web extras, the preferred-member web-janken virtual queue, exclusive weekly broadcast, Nov 9 time change, Dec 5 mobile-only VOD and 2012 DVD catch-up. Six sources / seven claims / seven group records / 21 scheduled-only member candidates.\n- NTTぷらら reports approximately 80,000 campaign participants and average 2–3 / maximum 14 hour virtual waits; ticket supply, outcome and odds are unknown. Do not call this a physical queue or verified participant census.\n- The 17 premiere-day planned members and four CM cast candidates remain uncounted; no member-years, identities, date-presence facts or exact membership intervals added.\n- Totals: 1,558 sources / 1,594 claims / 1,169 group records / 4,258 candidates; 421 identities / 1,012 known member-years (denominator unknown) / 2,734 date facts. Matrix 386 rows / 385 checks / 368 gaps / 16 partial / 2 reference-only / 0 full.\n- Runtime/save/replay/frozen v0.11 unchanged. Run only node scripts/validate-r15-research.mjs; no build, game, browser or general tests.\n- Next H399: search a distinct 2011 music-show, variety or theatre access/work topic; de-duplicate and keep planned cast separate from as-run.\n\n`;
if (!debug.includes('## Current checkpoint — after H398')) {
  const marker = '## Current checkpoint — after H397'; const at = debug.indexOf(marker);
  need(at >= 0, 'Cannot locate H397 DEBUG checkpoint.');
  debug = `${debug.slice(0, at)}${checkpoint}${debug.slice(at)}`;
}
debug = debug.replace('Next H398: find a distinct 2011 music-show', 'Next H399: find a distinct 2011 music-show');
writeText('DEBUG_HANDOFF.md', debug);

let progress = readText('PROGRESS.md');
progress = progress.replace('### H397｜《桜からの手紙》', '### H397｜《桜からの手紙》');
writeText('PROGRESS.md', progress);

console.log(JSON.stringify({ batch: 'H398', sourcesAdded: sourceRecords.length, claimsAdded: claimRecords.length,
  groupEventsAdded: eventsToAdd.length, scheduledOnlyMemberCandidatesAdded: candidateRows.length,
  memberYearsAdded: 0, newIdentities: 0, datePresenceFactsAdded: 0, runtimeChanged: false,
  total: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length,
    memberYears: coverage.counts.known_verified_member_year_records, dateFacts: register.counts.member_date_evidence_facts,
    matrix: matrix.counts, latest: summary.latest_research_batch }, backup: backupDir }, null, 2));
