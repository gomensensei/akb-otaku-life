import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: base + 'sources.json', claims: base + 'claims.json', events: base + 'events.json',
  members: base + 'member-events.json', summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  coverage: chronology + 'member-year-coverage.json', register: chronology + 'member-roster-register.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const read = (path) => JSON.parse(readText(path));
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path, value) => write(path, JSON.stringify(value, null, 2) + '\n');
const need = (ok, message) => { if (!ok) throw new Error(message); };
const unique = (arr) => [...new Set(arr)];

const backup = resolve(root, 'output/r15/backups/H406-2026-11-16');
mkdirSync(backup, { recursive: true });
for (const path of [...Object.values(files), ...docs]) {
  const src = resolve(root, path), dst = resolve(backup, path.replaceAll('/', '__'));
  need(existsSync(src), 'Missing H406 input: ' + path);
  if (!existsSync(dst)) copyFileSync(src, dst);
}

const sources = read(files.sources), claims = read(files.claims), events = read(files.events), memberEvents = read(files.members);
const summary = read(files.summary), matrix = read(files.matrix), coverage = read(files.coverage), roster = read(files.register);
let validator = readText(files.validator);
need(summary.latest_research_batch === 'H405' && sources.length === 1589 && claims.length === 1620
  && events.length === 1192 && memberEvents.length === 4313
  && coverage.counts.known_verified_member_year_records === 1012 && coverage.counts.verified_member_year_denominator === null
  && roster.counts.member_date_evidence_facts === 2789
  && matrix.counts.rows === 393 && matrix.counts.checks === 392 && matrix.counts.gap === 375,
  'Expected the validated H405 baseline; do not apply H406 over another batch.');

const sourceIds = Array.from({ length: 8 }, (_, i) => 'AKB15-S' + (1592 + i));
const claimIds = Array.from({ length: 8 }, (_, i) => 'AKB15-C' + (1621 + i));
const eventIds = {
  aprilNotice: 'akb-2012-nonaka-tour-april-route-and-ticket-notice',
  septemberNotice: 'akb-2012-nonaka-tour-september-scheduled-stops',
  dvdCatchup: 'akb-2013-nonaka-tour-2012-dvd-catchup-release',
  restart2013: 'akb-2013-nonaka-tour-resumption-sixteen-of-forty-seven',
  restart2014: 'akb-2014-nonaka-tour-resumption-twenty-seven-remaining',
  progress2014: 'akb-2014-nonaka-tour-twenty-three-remaining-schedule',
  completion: 'akb-2014-nonaka-tour-miyagi-final-performance',
};
const topics = {
  nonaka: 'akb_2013_nonaka_tour_navigator_dvd_release',
  iwata: 'akb_2014_iwata_karen_home_prefecture_final_tour_stage',
  takahashi: 'akb_2014_takahashi_national_tour_final_public_promise',
};
const urls = [
  'https://www.akb48.co.jp/news/detailpage/3774',
  'https://www.akb48.co.jp/news/detailpage/7897',
  'https://cdn.akb48.co.jp/about/discography/detail_dvd/?media_id=63&po=1',
  'https://www.akb48.co.jp/news/detailpage/10142',
  'https://www.akb48.co.jp/news/detailpage/16501',
  'https://www.oricon.co.jp/news/2041096/full/',
  'https://www.akb48.co.jp/tour/2014/',
  'https://www.oricon.co.jp/news/2046570/full/',
];
need(!sourceIds.some((id) => sources.some((row) => row.id === id))
  && !urls.some((url) => sources.some((row) => row.url === url))
  && !claimIds.some((id) => claims.some((row) => row.id === id))
  && !Object.values(eventIds).some((id) => events.some((row) => row.id === id))
  && !Object.values(topics).some((topic) => memberEvents.some((row) => row.topic_group === topic))
  && !matrix.rows.some((row) => row.id === 'H406'), 'H406 batch identifiers or source URLs already exist.');

const sourceRows = [
  {
    id: sourceIds[0], title: 'AKB48官方：2012年4月巡演首批日程、票價與地方優先抽選', url: urls[0],
    published_at: '2012-03-15', publication_date_status: 'Official AKB48 news page is dated 2012.03.15.',
    retrieved_at: '2026-11-16', source_level: 'A_official_contemporaneous_schedule_and_ticket_notice_directly_opened',
    observed_via: 'Directly opened official AKB48 notice. Lists five April stops: Fukuoka Team A (4/6), Hiroshima and Hyogo Team B (4/11–12), Gifu Team 4 (4/20), and Yamanashi Team K (4/24). Lists ¥4,800 general/seated-observation tickets, local-priority lottery, random ID checks and says May onward was still undecided. Schedule is not attendance evidence.',
    content_sensitivity: 'official advance concert and ticket information', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[0]], retrieval_status: 'directly_opened_official_page',
  },
  {
    id: sourceIds[1], title: 'AKB48官方：2012年9月福井、石川、靜岡巡演預定與候補抽選', url: urls[1],
    published_at: '2012-08-22', publication_date_status: 'Official AKB48 news page is dated 2012.08.22.',
    retrieved_at: '2026-11-16', source_level: 'A_official_contemporaneous_schedule_and_ticket_notice_directly_opened',
    observed_via: 'Directly opened official notice. Schedules Fukui Team K on 9/15, Ishikawa Team 4 on 9/16 and Shizuoka Team 4 on 9/17, two performances per day, at ¥4,800. It describes a separately applied-for cancellation-wait lottery; advance roster changes were possible. These are scheduled stops, not proof of each show completing.',
    content_sensitivity: 'official advance concert and ticket information', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[1]], retrieval_status: 'directly_opened_official_page',
  },
  {
    id: sourceIds[2], title: 'AKB48官方DVD目錄：2012巡演影像、野中美郷導航與2013補看入口', url: urls[2],
    published_at: '2013-03-16', publication_date_status: 'Official discography page gives release date 2013.03.16.',
    retrieved_at: '2026-11-16', source_level: 'A_official_discography_and_home_video_metadata_directly_opened',
    observed_via: 'Directly opened official discography record. Defines the aim as moving from an idol fans can visit to one that visits them, with Teams A/K/B/4 covering all 47 prefectures; says the tour was still ongoing at release. Lists completed filmed stops on 2012-04-06 Fukuoka, 2012-06-08 Tochigi, 2012-07-10 Osaka and 2012-10-17 Ibaraki, and identifies 野中美郷 as the making-of navigator. This does not establish the unlisted stops or every cast member.',
    content_sensitivity: 'official group history and member public-work role', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[2]], retrieval_status: 'directly_opened_official_page',
  },
  {
    id: sourceIds[3], title: 'AKB48官方：2013年全國巡演五個月後重開及31處未訪地區', url: urls[3],
    published_at: '2013-03-14', publication_date_status: 'Official AKB48 news page is dated 2013.03.14.',
    retrieved_at: '2026-11-16', source_level: 'A_official_contemporaneous_resumption_and_ticket_notice_directly_opened',
    observed_via: 'Directly opened official notice. Says the tour will resume on March 25, five months after Team 4 Ibaraki on 2012-10-17; reports 16 prefecture locations visited in 2012, leaving 31. Announces Kagawa Team A on 3/25 and Yamaguchi Team B on 3/26, both ¥4,800. It describes a local-priority lottery, random ID checks, and says later dates were undecided at publication.',
    content_sensitivity: 'official tour-progress and ticket information', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[3]], retrieval_status: 'directly_opened_official_page',
  },
  {
    id: sourceIds[4], title: 'AKB48官方：2014年「殘り27都道府県」巡演重開公告', url: urls[4],
    published_at: '2014-06-11', publication_date_status: 'Official AKB48 news page is dated 2014.06.11.',
    retrieved_at: '2026-11-16', source_level: 'A_official_contemporaneous_resumption_and_ticket_notice_directly_opened',
    observed_via: 'Directly opened official notice. Announces the 2014 tour title and first four planned prefecture stops: Shimane 6/22 (Team A), Nara 7/19 (Team K), Shiga 7/20 (Team B), Wakayama 7/21 (Team 4). Lists ¥5,000 tickets and presale lottery. The 27 remaining prefectures are a contemporaneous progress figure; announced stops remain scheduled, not individually verified as completed by this notice.',
    content_sensitivity: 'official tour-progress and ticket information', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[4]], retrieval_status: 'directly_opened_official_page',
  },
  {
    id: sourceIds[5], title: 'ORICON同期報道：2014年8月東京ドームで殘り23處、32場及年內完成計劃', url: urls[5],
    published_at: '2014-08-18T22:04:00+09:00', publication_date_status: 'ORICON article is dated 2014-08-18 22:04.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_national_entertainment_press_report_directly_opened',
    observed_via: 'Directly opened ORICON report. It says 23 venues and 32 performances remained and gives the announced schedule through December; the event announcement targeted completion within 2014. It reports the tour had paused after Akita in April 2013 and restarted in June 2014 after 1 year 2 months. It attributes “thought it would never finish” and “3–4 more years” comments to Kojima Haruna and Takahashi Minami respectively; these are individual remarks, not general fan opinion.',
    content_sensitivity: 'public tour progress and attributed member statements', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[5]], retrieval_status: 'directly_opened_contemporaneous_report',
  },
  {
    id: sourceIds[6], title: 'AKB48官方：2014年巡演日程與抽選／本人確認規則', url: urls[6],
    published_at: '2014', publication_date_status: 'Official archive page has a 2014 tour title; individual timetable is dated per entry.',
    retrieved_at: '2026-11-16', source_level: 'A_official_tour_schedule_and_ticket_terms_directly_opened',
    observed_via: 'Directly opened official 2014 tour schedule. Lists late-year scheduled performances including the December 27 Sendai Sun Plaza Team A pair, tickets at ¥5,000 and non-first-come lottery application; it also states ID checks, transfer restrictions and security screening. This is a published schedule and ticket rule, not proof of each stop’s actual completion or the player’s access.',
    content_sensitivity: 'official advance schedule and ticket/security rules', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[6]], retrieval_status: 'directly_opened_official_page',
  },
  {
    id: sourceIds[7], title: 'ORICON同期報道：2014年12月27日宮城最終公演與47都道府縣巡演完成', url: urls[7],
    published_at: '2014-12-28T00:02:00+09:00', publication_date_status: 'ORICON article is dated 2014-12-28 00:02 and reports the prior day’s final show.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_national_entertainment_press_report_directly_opened',
    observed_via: 'Directly opened ORICON completion report. It confirms the final performance on 2014-12-27 at Sendai Sun Plaza, reports 2 years 8 months / 1,060 days / 42,273 km, and names Team A members including local member 岩田華怜. It reports her hometown catchphrase exchange and Takahashi Minami’s public “see you again” promise. These are attributed public moments, not invented player interactions.',
    content_sensitivity: 'public completed performance and attributed member remarks', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[7]], retrieval_status: 'directly_opened_contemporaneous_report',
  },
];
sources.push(...sourceRows);

const claimRows = [
  {
    id: claimIds[0], claim: 'AKB48官方於2012年3月15日公布4月首批五個預定巡演站，涵蓋福岡、廣島、兵庫、岐阜、山梨及Team A/B/4/K；列出¥4,800門票、地方優先抽選和隨機本人確認，並明言5月以後日程未定。這是公告與售票條件，不代表玩家或任何特定觀眾到場。',
    source_ids: [sourceIds[0]], event_date: '2012-03-15', known_since: '2012-03-15', valid_from: '2012-03-15', valid_to: null,
    date_precision: 'Official notice publication date; the five April stops are advance schedules.',
    verification_status: 'Directly opened official AKB48 announcement and ticket details.',
    content_sensitivity: 'public schedule and application rules', scope: 'No attendee count, lottery odds, exact local-priority eligibility or player access is established.',
  },
  {
    id: claimIds[1], claim: 'AKB48官方於2012年8月22日公布福井、石川、靜岡三站的9月預定行程，每站兩場、標價¥4,800，並設需另行申請的取消候補抽選；公告容許演出成員變更。公告不能證明每場實際演出、全部演出者或玩家中選。',
    source_ids: [sourceIds[1]], event_date: '2012-08-22', known_since: '2012-08-22', valid_from: '2012-08-22', valid_to: null,
    date_precision: 'Official schedule announcement date; individual performances are planned dates.',
    verification_status: 'Directly opened official AKB48 schedule and ticket notice.',
    content_sensitivity: 'public schedule and application rules', scope: 'Keep announcement, scheduled dates, actual completion and player attendance separate.',
  },
  {
    id: claimIds[2], claim: 'AKB48官方DVD目錄把「野中美郷、動く。」描述為Team A/K/B/4分擔走訪47都道府縣的巡演，稱DVD於2013年3月16日發售而巡演當時仍持續中；目錄列出福岡、栃木、大阪、茨城四場影像及野中美郷擔任making-of導航。這些是四個明確影像節點，不能補成完整47站表。',
    source_ids: [sourceIds[2]], event_date: '2013-03-16', known_since: '2013-03-16', valid_from: '2013-03-16', valid_to: null,
    date_precision: 'Official product release date; footage is explicitly dated by the catalogue.',
    verification_status: 'Directly opened official AKB48 discography page.',
    content_sensitivity: 'official group history and public member work', scope: 'The release is a later catch-up route, not evidence every fan could afford, buy or access it.',
  },
  {
    id: claimIds[3], claim: 'AKB48官方於2013年3月14日宣布巡演將於3月25日重開；公告稱距離2012年10月17日Team 4茨城後五個月，2012年走訪16處、尚餘31處，並公布香川及山口兩場預定安排。標價仍為¥4,800，採地方優先抽選及隨機本人確認。',
    source_ids: [sourceIds[3]], event_date: '2013-03-14', known_since: '2013-03-14', valid_from: '2013-03-14', valid_to: null,
    date_precision: 'Official restart announcement date; March 25 and 26 entries are upcoming schedules in this notice.',
    verification_status: 'Directly opened official AKB48 resumption and ticket announcement.',
    content_sensitivity: 'public progress and ticket information', scope: 'Sixteen and thirty-one are the official announcement’s 2012 progress count; do not infer which unlisted prefectures were or were not visited outside that snapshot.',
  },
  {
    id: claimIds[4], claim: 'AKB48官方於2014年6月11日公布以「殘り27都道府県」為題的全國巡演重開，首先售票的四處預定站為島根、奈良、滋賀、和歌山，標價¥5,000並採先行抽選。27處是當時進度口徑；此公告只支持列出的預定行程。',
    source_ids: [sourceIds[4]], event_date: '2014-06-11', known_since: '2014-06-11', valid_from: '2014-06-11', valid_to: null,
    date_precision: 'Official announcement date; four listed shows are scheduled.',
    verification_status: 'Directly opened official AKB48 announcement and ticket details.',
    content_sensitivity: 'public progress and ticket information', scope: 'No guarantee of leave, lottery success, transport affordability or attendance.',
  },
  {
    id: claimIds[5], claim: 'ORICON於2014年8月18日報道東京ドーム公布餘下23處、32場的具體日程，並以「年內完結」作當時目標；報道稱巡演在2013年4月秋田之後中斷、2014年6月相隔一年兩個月重開，當時進度只剛過一半。小嶋陽菜及高橋みなみ的感想是被歸屬到個人的公開發言，不是全體粉絲反應。',
    source_ids: [sourceIds[5]], event_date: '2014-08-18', known_since: '2014-08-18', valid_from: '2014-08-18', valid_to: null,
    date_precision: 'Contemporaneous ORICON publication date for the remaining-tour schedule announcement.',
    verification_status: 'Directly opened ORICON report; progress and quotes are attributed to that report.',
    content_sensitivity: 'public tour progress and attributed member remarks', scope: 'The year-end finish is a plan announced in August; completion is separately confirmed by the December 28 report.',
  },
  {
    id: claimIds[6], claim: 'AKB48官方2014巡演頁列出年末各站預定資料，包含12月27日仙台サンプラザホールTeam A兩場、¥5,000票價、非先到先得的抽選、本人確認及轉讓限制。官方預定表不單獨證明每場已完成；最終完成由另一篇12月28日同期報道確認。',
    source_ids: [sourceIds[6]], event_date: '2014-12-27', known_since: '2014-10', valid_from: '2014-10', valid_to: null,
    date_precision: 'Official late-year route listing; the page gives planned dates, while exact page publication date is not stated here.',
    verification_status: 'Directly opened official tour page; actual final performance independently reported by ORICON.',
    content_sensitivity: 'official scheduled access and ticket terms', scope: 'No individual lottery odds, player registration, residence eligibility or travel is inferred.',
  },
  {
    id: claimIds[7], claim: 'ORICON於2014年12月28日報道47都道府縣巡演已於前一日宮城・仙台サンプラザホール最終公演完成，並報為期2年8個月、1060日、總移動距離42,273公里。報道具名描述岩田華怜的家鄉公演及高橋みなみ公開約定再見；這只證明相關公開演出／發言，不推成她們對個別玩家的私人互動。',
    source_ids: [sourceIds[7]], event_date: '2014-12-27', known_since: '2014-12-28', valid_from: '2014-12-27', valid_to: '2014-12-27',
    date_precision: 'The article is dated December 28 and explicitly says the final performance occurred December 27.',
    verification_status: 'Directly opened contemporaneous ORICON completion report.',
    content_sensitivity: 'public completed performance and attributed statements', scope: 'Distance and duration are outlet-reported; member remarks are public, attributed moments.',
  },
];
claims.push(...claimRows);

const eventRows = [
  {
    id: eventIds.aprilNotice, generation: null, member_ids: [], member_names_ja: [],
    event_date: '2012-03-15', event_end_date: null, known_since: '2012-03-15', kind: 'national_tour_first_route_and_ticket_notice',
    source_ids: [sourceIds[0]], claim_ids: [claimIds[0]],
    verification_status: 'Official advance schedule and ticket terms directly opened; listed stops are not individual completion records.',
    actual_attendance: 'Unknown; no player or audience attendance is inferred.',
    announced_stops: [
      { prefecture: '福岡県', team: 'Team A', date: '2012-04-06', venue: '福岡サンパレス ホテル＆ホール' },
      { prefecture: '広島県', team: 'Team B', date: '2012-04-11', venue: '広島市文化交流会館' },
      { prefecture: '兵庫県', team: 'Team B', date: '2012-04-12', venue: '神戸国際会館 こくさいホール' },
      { prefecture: '岐阜県', team: 'Team 4', date: '2012-04-20', venue: '長良川国際会議場 メインホール' },
      { prefecture: '山梨県', team: 'Team K', date: '2012-04-24', venue: 'コラニー文化ホール' },
    ],
    ticket_access: { listed_price_yen: 4800, local_priority_lottery: true, random_id_check: true, later_dates_known_at_notice: false },
    playability: 'research_only; a nearby announcement can become a planning prompt: check a work or school calendar, estimate transport beyond the ¥4,800 ticket, apply if eligible, follow free news, or let the date pass. Local-priority details and lottery odds are not stated here; a plan does not guarantee leave, selection or travel.',
    scope_note: 'This is a notice, not a claim that all five scheduled shows occurred or that a player lived locally.',
  },
  {
    id: eventIds.septemberNotice, generation: null, member_ids: [], member_names_ja: [],
    event_date: '2012-08-22', event_end_date: null, known_since: '2012-08-22', kind: 'national_tour_september_scheduled_route_update',
    source_ids: [sourceIds[1]], claim_ids: [claimIds[1]],
    verification_status: 'Official advance notice names three prefectures, teams, dates and double-show schedule; actual as-run status is not established by this announcement.',
    actual_attendance: 'Unknown.',
    announced_stops: [
      { prefecture: '福井県', team: 'Team K', date: '2012-09-15', venue: '福井フェニックス・プラザ', shows: 2 },
      { prefecture: '石川県', team: 'Team 4', date: '2012-09-16', venue: '本多の森ホール', shows: 2 },
      { prefecture: '静岡県', team: 'Team 4', date: '2012-09-17', venue: '静岡市民文化会館', shows: 2 },
    ],
    ticket_access: { listed_price_yen: 4800, separately_applied_cancellation_wait_lottery: true },
    playability: 'research_only; a fan with money and two free days can consider one or both performances; another can save the notice for later or miss it. The page supplies an optional cancellation-wait application route, not odds or a guaranteed seat.',
    scope_note: 'Scheduled-only route update. The tour is not treated as 47 completed prefecture stops in 2012.',
  },
  {
    id: eventIds.dvdCatchup, generation: null, member_ids: ['akb-person:25421e751160'], member_names_ja: ['野中美郷'],
    event_date: '2013-03-16', event_end_date: null, known_since: '2013-03-16', kind: 'official_dvd_release_as_delayed_tour_catchup',
    source_ids: [sourceIds[2]], claim_ids: [claimIds[2]],
    verification_status: 'Official product metadata lists the release date, four filmed completed shows and 野中美郷’s navigator role; the tour is described as ongoing.',
    actual_attendance: 'Not applicable to the home-video release; an individual player purchase or viewing is unknown.',
    documented_show_dates: ['2012-04-06', '2012-06-08', '2012-07-10', '2012-10-17'],
    listed_disc_count: 5, listed_price_yen_ex_tax: 15048,
    playability: 'research_only; a player who missed an earlier regional show can later hear about the DVD, save for it, borrow it, watch a shared copy or leave it unseen. The official catalogue says 野中美郷 follows the tour as making-of navigator; it does not establish each player’s access.',
    scope_note: 'Four named recorded dates are examples selected for this DVD, not an exhaustive tour itinerary or complete 47-prefecture status.',
  },
  {
    id: eventIds.restart2013, generation: null, member_ids: [], member_names_ja: [],
    event_date: '2013-03-14', event_end_date: null, known_since: '2013-03-14', kind: 'national_tour_resumption_announcement_with_thirty_one_remaining',
    source_ids: [sourceIds[3]], claim_ids: [claimIds[3]],
    verification_status: 'Official announcement says resumption is planned for March 25 and reports sixteen prefecture locations visited in 2012, with thirty-one remaining.',
    actual_attendance: 'The announcement does not establish an individual player’s access or attendance.',
    planned_resumption_date: '2013-03-25',
    announced_stops: [
      { prefecture: '香川県', team: '篠田チームA', date: '2013-03-25', venue: 'アルファあなぶきホール' },
      { prefecture: '山口県', team: '梅田チームB', date: '2013-03-26', venue: '周南市文化会館' },
    ],
    reported_2012_visited_location_count: 16, reported_remaining_prefecture_count: 31,
    ticket_access: { listed_price_yen: 4800, local_priority_lottery: true, random_id_check: true },
    playability: 'research_only; the five-month quiet period can make a saved ticket page feel stale, then the restart can reopen a choice to apply, wait for later routes, or keep the group in one’s life through free news. The player is not assumed to be in either prefecture.',
    scope_note: 'Sixteen is the official progress count in this notice; this batch does not reconstruct a complete list of those sixteen.',
  },
  {
    id: eventIds.restart2014, generation: null, member_ids: [], member_names_ja: [],
    event_date: '2014-06-11', event_end_date: null, known_since: '2014-06-11', kind: 'national_tour_relaunch_announcement_with_twenty_seven_remaining',
    source_ids: [sourceIds[4]], claim_ids: [claimIds[4]],
    verification_status: 'Official notice announces the 2014 title, progress figure, four upcoming prefectures and presale terms.',
    actual_attendance: 'Unknown.',
    reported_remaining_prefecture_count: 27,
    announced_stops: [
      { prefecture: '島根県', team: 'Team A', date: '2014-06-22', venue: '島根県芸術文化センター グラントワ' },
      { prefecture: '奈良県', team: 'Team K', date: '2014-07-19', venue: 'なら100年会館' },
      { prefecture: '滋賀県', team: 'Team B', date: '2014-07-20', venue: '滋賀県立芸術劇場 びわ湖ホール' },
      { prefecture: '和歌山県', team: 'Team 4', date: '2014-07-21', venue: '和歌山市民会館' },
    ],
    ticket_access: { listed_price_yen: 5000, advance_lottery: true },
    playability: 'research_only; an adult fan may weigh a one-day trip against paid leave and household plans, while a student might follow the next news update without spending. Neither route assumes the application succeeded or the date stayed open.',
    scope_note: 'The title’s remaining-prefecture figure is the published progress snapshot, not a schedule of all remaining stops.',
  },
  {
    id: eventIds.progress2014, generation: null, member_ids: [], member_names_ja: [],
    event_date: '2014-08-18', event_end_date: null, known_since: '2014-08-18', kind: 'remaining_tour_route_revealed_after_long_pause',
    source_ids: [sourceIds[5], sourceIds[6]], claim_ids: [claimIds[5], claimIds[6]],
    verification_status: 'ORICON directly reports the announcement and attributed remarks; official itinerary supplies later scheduled stops. Future schedule is not as-run evidence.',
    actual_attendance: 'About 42,000 at the Tokyo Dome show is the outlet’s report; it is not audited and is not the number of tour attendees.',
    remaining_venue_count: 23, remaining_performance_count: 32, announced_year_end_goal: true,
    reported_pause: { after: '2013-04-Akita', resumed: '2014-06', duration: 'one year and two months' },
    official_public_statements: [
      { member: '小嶋陽菜', paraphrase: 'ORICON reports she remarked that she had thought the tour would never finish.' },
      { member: '高橋みなみ', paraphrase: 'ORICON attributes to her the thought that completion might take another three or four years.' },
    ],
    playability: 'research_only; an unexpected “年内完結” schedule can revive interest after a long gap. The player may compare a nearby date with work leave, save for transport, read recaps for free, or stay away; neither the 23 venues nor 32 shows is an application success rate.',
    scope_note: 'The August “year-end” wording is a plan, and the two remarks belong to named members, not the whole fandom. Completion is a separate December fact.',
    related_event_ids: [eventIds.restart2014, eventIds.completion],
  },
  {
    id: eventIds.completion, generation: null, member_ids: ['akb-person:b74d55ad9b06', 'akb-person:0dcd1d4cc548'],
    member_names_ja: ['高橋みなみ', '岩田華怜'],
    event_date: '2014-12-27', event_end_date: null, known_since: '2014-12-28', kind: 'completed_final_miyagi_performance_and_tour_completion',
    source_ids: [sourceIds[7], sourceIds[6]], claim_ids: [claimIds[6], claimIds[7]],
    verification_status: 'ORICON directly reports the completed December 27 Sendai final show, names members in the ending account, and attributes the public lines; the official page is only the planned schedule source.',
    actual_attendance: 'Player attendance is unknown.',
    reported_duration: '2 years 8 months / 1,060 days', reported_travel_distance_km: 42273,
    playability: 'research_only; a nearby fan may remember a missed local date, a remote fan may follow the final report later, or someone who drifted away may encounter it in a retrospective. The ending can reframe earlier missed or attended stops without claiming the player travelled.',
    scope_note: 'ORICON reports 岩田華怜’s hometown moment and 高橋みなみ’s public closing promise. These are attributable public scenes, not private member-to-player affection.',
    related_event_ids: [eventIds.aprilNotice, eventIds.septemberNotice, eventIds.dvdCatchup, eventIds.restart2013, eventIds.restart2014, eventIds.progress2014],
  },
];
events.push(...eventRows);

const memberByName = new Map(coverage.members.map((person) => [person.name_ja, person]));
const yearFor = (name, year) => coverage.member_years.find((row) => row.member_id === memberByName.get(name)?.id && row.year === year);
const nonaka = memberByName.get('野中美郷'), iwata = memberByName.get('岩田華怜'), takahashi = memberByName.get('高橋みなみ');
const kojima = memberByName.get('小嶋陽菜');
need(nonaka && iwata && takahashi && kojima, 'H406 named members must resolve to canonical identities.');
const progress2014 = events.find((row) => row.id === eventIds.progress2014);
need(progress2014, 'H406 requires the 2014 progress event before linking its attributed member remarks.');
progress2014.member_ids = [kojima.id, takahashi.id];
progress2014.member_names_ja = [kojima.name_ja, takahashi.name_ja];
const cohortFor = (person, yearRow) => yearRow?.cohort_labels?.[0] ?? yearRow?.cohort_label ?? person.cohort_labels?.[0] ?? person.cohort_memberships?.[0]?.cohort_label;
const yearRows = new Map([
  ['野中美郷', yearFor('野中美郷', 2013)],
  ['高橋みなみ', yearFor('高橋みなみ', 2014)],
]);
need(yearRows.get('野中美郷') && yearRows.get('高橋みなみ'), 'H406 requires source-backed 2013/2014 member-year rows for the existing member topics.');

let iwata2014 = yearFor('岩田華怜', 2014);
const newIwataYear = !iwata2014;
if (newIwataYear) {
  const template = yearFor('岩田華怜', 2013);
  need(template, 'Cannot create a date-specific 2014 member-year without the existing 2013 cohort baseline.');
  iwata2014 = {
    member_id: iwata.id, name_ja: iwata.name_ja, year: 2014, interval_source_ids: [sourceIds[7]],
    cohort_label: '12期', counted_topic_count: 0, counted_topic_ids: [], generation: 12,
    assigned_priority_groups: [], reference_topic_count: template.reference_topic_count ?? 2, required_topic_count: template.required_topic_count ?? 2,
    target_is_mandatory: false, coverage_status: 'source_supported_date_specific_public_activity_year; continuous_membership_interval_not_established',
    assigned_target_status: 'below_assigned_target_no_forced_search', id: iwata.id + '@2014', cohort_labels: ['12期'],
  };
  coverage.member_years.push(iwata2014);
  iwata.membership_years_verified = unique([...(iwata.membership_years_verified ?? []), 2014]).sort((a, b) => a - b);
  iwata.membership_intervals_verified ??= [];
  iwata.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: '2014-12-27',
    interval_type: 'date-specific named public performance only; continuous membership interval not inferred',
    source_ids: [sourceIds[7]],
    verification_status: 'ORICON contemporaneous report names 岩田華怜 at the completed 2014-12-27 Miyagi final tour show; this one event does not establish continuous membership.',
    scope: 'This date-specific activity evidence does not set a formal join date, departure date or activity on surrounding dates.',
  });
  iwata.source_ids = unique([...(iwata.source_ids ?? []), sourceIds[7]]);
  iwata.roster_source_status = (iwata.roster_source_status ?? '') + '; H406 verifies 岩田華怜 in one completed 2014-12-27 Miyagi public performance only; no continuous 2014 interval inferred.';
  for (const path of iwata.cohort_memberships ?? []) {
    if (path.cohort_label === '12期') {
      path.membership_years_verified = unique([...(path.membership_years_verified ?? []), 2014]).sort((a, b) => a - b);
      path.source_ids = unique([...(path.source_ids ?? []), sourceIds[7]]);
      path.verification_status = (path.verification_status ?? '') + '; H406 adds only a dated 2014 final-show activity slice; continuous service remains unknown.';
    }
  }
  const covCohort = coverage.cohorts.find((row) => row.cohort_label === '12期' && row.generation === 12);
  const regCohort = roster.cohorts.find((row) => row.cohort_label === '12期' && row.generation === 12);
  need(covCohort && regCohort, 'H406 cannot resolve the canonical 12期 cohort indexes.');
  covCohort.member_year_record_ids.push(iwata2014.id);
  covCohort.known_verified_member_year_count += 1;
  regCohort.date_presence_member_year_records += 1;
  coverage.counts.known_verified_member_year_records += 1;
  roster.counts.known_date_presence_member_year_records += 1;
}

function addMemberCandidate({ name, year, date, topic, eventId, candidateId, sourceIdsForCandidate, claimIdsForCandidate, kind, role, dateFactType, status, scope }) {
  const person = memberByName.get(name), yearRow = yearFor(name, year) ?? (name === '岩田華怜' && year === 2014 ? iwata2014 : null);
  need(person && yearRow, 'H406 candidate lacks canonical identity/member-year: ' + name + '@' + year);
  need(!memberEvents.some((row) => row.id === candidateId), 'H406 member candidate already exists: ' + candidateId);
  const cohort = cohortFor(person, yearRow), generation = yearRow.generation;
  const cohortCoverage = coverage.cohorts.find((row) => row.cohort_label === cohort && row.generation === generation);
  const cohortRegister = roster.cohorts.find((row) => row.cohort_label === cohort && row.generation === generation);
  need(cohortCoverage && cohortRegister, 'H406 cohort register missing for ' + name);
  const candidate = {
    id: candidateId, generation, cohort, member_id: person.id, member_name_ja: name,
    event_date: date, event_end_date: null, announcement_date: null, known_since: date,
    kind, topic_group: topic, related_event_id: eventId, related_event_ids: [eventId],
    source_ids: sourceIdsForCandidate, claim_ids: claimIdsForCandidate,
    verification_status: status, content_sensitivity: 'sourced_public_career_or_performance_information; no invented private reaction or member-to-player interaction',
    member_year_counted: true, research_target_tier: yearRow.assigned_priority_groups?.[0] ?? 'shared_group_topic; no forced member quota',
    participation_role: role,
    playability: 'research_only; the player may see, hear about, later revisit or miss this public AKB event. A personal response is fictional and no real member notices the player.',
    date_precision: 'Directly dated public release or completed performance in the cited official catalogue/contemporaneous report.',
    scope_note: scope,
  };
  memberEvents.push(candidate);
  person.member_event_candidates ??= [];
  person.member_event_candidates.push({ id: candidateId, event_date: date, event_year: year, kind, topic_group: topic,
    source_ids: sourceIdsForCandidate, verification_status: status, counted_toward_member_year_target: true });
  person.source_ids = unique([...(person.source_ids ?? []), ...sourceIdsForCandidate]);
  person.roster_source_status = (person.roster_source_status ?? '') + '; H406 adds one source-bounded public tour/DVD topic; no private player contact inferred.';
  yearRow.counted_topic_ids = unique([...(yearRow.counted_topic_ids ?? []), topic]).sort();
  yearRow.counted_topic_count = yearRow.counted_topic_ids.length;
  yearRow.assigned_target_status = yearRow.counted_topic_count >= (yearRow.reference_topic_count ?? yearRow.required_topic_count)
    ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  if (yearRow.coverage_status?.includes('source_supported_date_specific_public_activity_year')) {
    yearRow.coverage_status = 'source_supported_date_specific_public_activity_year; one shared public tour topic; continuous_membership_interval_not_established';
  }
  person.event_count_by_verified_year ??= {};
  person.event_count_by_verified_year[String(year)] = yearRow.counted_topic_count;
  cohortCoverage.member_event_candidate_ids.push(candidateId);
  cohortCoverage.member_event_candidate_record_count = cohortCoverage.member_event_candidate_ids.length;
  roster.date_evidence.push({
    member_id: person.id, cohort_label: cohortRegister.cohort_label, cohort_path_labels: [cohortRegister.cohort_label],
    fact_type: dateFactType, date_value: date, date_precision: 'day', source_ids: sourceIdsForCandidate,
    status, interpretation: scope,
  });
  cohortRegister.date_specific_presence_fact_count += 1;
}

const candidateIds = {
  nonaka: 'akb15-member-h406-nonaka-tour-dvd-navigator-25421e751160',
  iwata: 'akb15-member-h406-iwata-miyagi-tour-finale-0dcd1d4cc548',
  takahashi: 'akb15-member-h406-takahashi-tour-finale-promise-b74d55ad9b06',
};
addMemberCandidate({
  name: '野中美郷', year: 2013, date: '2013-03-16', topic: topics.nonaka, eventId: eventIds.dvdCatchup,
  candidateId: candidateIds.nonaka, sourceIdsForCandidate: [sourceIds[2]], claimIdsForCandidate: [claimIds[2]],
  kind: 'official_dvd_making_of_tour_navigator_public_work',
  role: 'Official DVD catalogue identifies 野中美郷 as navigator of the tour-following making-of segment; this is one media-work topic.',
  dateFactType: 'date_specific_member_public_media_work_release',
  status: 'Official AKB48 discography dates the DVD release and identifies 野中美郷 as navigator; no claim that she appeared at every tour stop.',
  scope: 'The dated evidence is the 2013 home-video release and her credited navigator role, not 47 separate member appearances or a claim every viewer owned/watched it.',
});
addMemberCandidate({
  name: '岩田華怜', year: 2014, date: '2014-12-27', topic: topics.iwata, eventId: eventIds.completion,
  candidateId: candidateIds.iwata, sourceIdsForCandidate: [sourceIds[7]], claimIdsForCandidate: [claimIds[7]],
  kind: 'named_local_member_in_completed_miyagi_tour_finale',
  role: 'ORICON names 岩田華怜 at the completed Sendai final show and reports a hometown-stage moment.',
  dateFactType: 'date_specific_member_completed_group_performance',
  status: 'ORICON’s contemporaneous final-show report directly names 岩田華怜; only this one day is added to the verified public-activity chronology.',
  scope: 'Do not infer an exact formal joining/departure date, continuous 2014 service, every fan’s reaction, or a private member response.',
});
addMemberCandidate({
  name: '高橋みなみ', year: 2014, date: '2014-12-27', topic: topics.takahashi, eventId: eventIds.completion,
  candidateId: candidateIds.takahashi, sourceIdsForCandidate: [sourceIds[7]], claimIdsForCandidate: [claimIds[7]],
  kind: 'takahashi_minami_attributed_public_reunion_promise_at_tour_finale',
  role: 'ORICON attributes a public “また会いましょう！約束！” closing call to 高橋みなみ at the finale.',
  dateFactType: 'date_specific_member_public_statement_at_completed_group_event',
  status: 'Directly opened ORICON completion report attributes the public closing statement to 高橋みなみ.',
  scope: 'This is a sourced public stage statement, not dialogue or a promise to an individual player.',
});

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-16';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
need(roster.counts.member_date_evidence_facts === 2792, 'H406 should add three date-evidence facts.');

matrix.rows.push({
  id: 'H406', subject: '「野中美郷、動く。」的三年路線：地方行程、長停頓、重開與宮城完走',
  year_range: '2012-03-15 to 2014-12-27; planned routes, selected dated footage, resumption announcements and final completed show are separate records.',
  claim_ids: claimIds, claim_source: base + 'claims.json',
  research_status: 'Eight directly opened sources map official 2012 schedule/ticket notices, the 2013 DVD’s four selected filmed shows and 野中美郷 navigator credit, official 2013 progress of 16 locations visited/31 remaining, the June 2014 27-remaining relaunch, the August 2014 report of 23 locations/32 shows after a long pause, the official late-year itinerary, and ORICON’s December 27 Miyagi completion report. Announced or listed dates are not automatically treated as completed shows.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'A fictional fan may encounter a nearby tour announcement, check work/school leave and transport cost against the listed 2012 ¥4,800 or 2014 ¥5,000 ticket, apply through the documented lottery route, follow free coverage, miss the date, or catch up through a later DVD/report. Model local-priority rules only as announced, without inventing eligibility or odds. Let the five-month and later one-year-two-month gaps affect memory and plans; the 2014 final report can reframe earlier attendance or missed chances. Do not guarantee leave, ticket, travel or attendance. 野中美郷’s DVD navigator credit, 岩田華怜’s hometown finale and 高橋みなみ’s attributed closing line are sourced public moments, not private player interactions. Research only; no runtime/save/replay/frozen 0.11 behavior is claimed.',
  evidence: [...sourceIds.map((id) => base + 'sources.json#' + id), ...claimIds.map((id) => base + 'claims.json#' + id),
    ...Object.values(eventIds).map((id) => base + 'events.json#' + id),
    ...Object.values(candidateIds).map((id) => base + 'member-events.json#' + id)],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'The “47都道府県” title is not an as-run itinerary. The DVD identifies only four recorded stops and explicitly says the tour was ongoing in March 2013. Official notices document schedules and access terms, while ORICON supplies progress and completed-finale reporting. Lottery odds, player location, leave, fare, full stop-by-stop completion evidence and individual event access remain unknown.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const h405Totals = "historyMatrix.counts.rows===393&&historyMatrix.counts.checks===392&&historyMatrix.counts.gap===375&&sources.length===1589&&claims.length===1620&&groupEvents.length===1192&&memberEvents.length===4313&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2789&&researchSummary.latest_research_batch==='H405'&&researchSummary.latest_batch_runtime_changed===false";
const newH405Latest = "historyMatrix.counts.rows===394&&historyMatrix.counts.checks===393&&historyMatrix.counts.gap===376&&sources.length===1597&&claims.length===1628&&groupEvents.length===1199&&memberEvents.length===4316&&coverage.counts.known_verified_member_year_records===1013&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2792&&researchSummary.latest_research_batch==='H406'";
need(validator.includes(h405Totals), 'Cannot widen H405 cumulative assertion safely.');
validator = validator.replace(h405Totals, newH405Latest + '&&researchSummary.latest_batch_runtime_changed===false');
validator = validator.replace(/\[([^\[\]]*'H405'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g,
  (match, namesList) => namesList.includes("'H406'") ? match : '[' + namesList + ",'H406'].includes(researchSummary.latest_research_batch)");
const oldAnnualTakahashi = "row.counted_topic_count === 5 && row.coverage_status === 'meets_minimum_topic_target' && row.counted_topic_ids.includes('2014_38th_kibouteki_refrain_title_track_and_video') && row.counted_topic_ids.includes('2014_takahashi_graduation_target_public_announcement')";
const newAnnualTakahashi = "row.counted_topic_count === 6 && row.coverage_status === 'meets_minimum_topic_target' && row.counted_topic_ids.includes('2014_38th_kibouteki_refrain_title_track_and_video') && row.counted_topic_ids.includes('2014_takahashi_graduation_target_public_announcement') && row.counted_topic_ids.includes('" + topics.takahashi + "')";
need(validator.includes(oldAnnualTakahashi), 'Cannot update the 2014 Takahashi member-year assertion.');
validator = validator.replace(oldAnnualTakahashi, newAnnualTakahashi);
const oldH199Takahashi = "changed2014.get('高橋みなみ')?.counted_topic_count === 5 && changed2014.get('高橋みなみ')?.counted_topic_ids.includes('2014_takahashi_graduation_target_public_announcement')";
const newH199Takahashi = "changed2014.get('高橋みなみ')?.counted_topic_count === 6 && changed2014.get('高橋みなみ')?.counted_topic_ids.includes('2014_takahashi_graduation_target_public_announcement') && changed2014.get('高橋みなみ')?.counted_topic_ids.includes('" + topics.takahashi + "')";
need(validator.includes(oldH199Takahashi), 'Cannot update the H199 2014 Takahashi coverage assertion.');
validator = validator.replace(oldH199Takahashi, newH199Takahashi);
const h406Check = [
  "check('H406 preserves the 2012-2014 tour announcement, pause, resumed route and completed finale as distinct evidence',()=>{",
  '  const sourcesAdded=' + JSON.stringify(sourceIds) + ', claimsAdded=' + JSON.stringify(claimIds) + ', ids=' + JSON.stringify(eventIds) +
    ', topics=' + JSON.stringify(topics) + ', candidateIds=' + JSON.stringify(candidateIds) + ';',
  "  const row=historyMatrix.rows.find(x=>x.id==='H406'), start=groupEvents.find(x=>x.id===ids.aprilNotice), sep=groupEvents.find(x=>x.id===ids.septemberNotice), dvd=groupEvents.find(x=>x.id===ids.dvdCatchup), restart=groupEvents.find(x=>x.id===ids.restart2013), relaunch=groupEvents.find(x=>x.id===ids.restart2014), progress=groupEvents.find(x=>x.id===ids.progress2014), finale=groupEvents.find(x=>x.id===ids.completion);",
  "  const memberRows=memberEvents.filter(x=>Object.values(candidateIds).includes(x.id)), iwataYear=coverage.member_years.find(x=>x.member_id==='akb-person:0dcd1d4cc548'&&x.year===2014), iwata=coverage.members.find(x=>x.name_ja==='岩田華怜'), iwataDates=memberRosterRegister.date_evidence.filter(x=>x.member_id==='akb-person:0dcd1d4cc548'&&x.date_value==='2014-12-27');",
  "  requireValue(sourcesAdded.every(id=>sources.some(x=>x.id===id))&&claimsAdded.every(id=>claims.some(x=>x.id===id))&&Object.values(ids).every(id=>groupEvents.some(x=>x.id===id)),'H406 must retain eight sources, eight claims and seven distinct group records.');",
  "  requireValue(start?.announced_stops?.length===5&&start.ticket_access?.listed_price_yen===4800&&start.ticket_access?.local_priority_lottery===true&&sep?.announced_stops?.length===3&&sep.announced_stops.every(x=>x.shows===2),'H406 must preserve dated 2012 schedules and ticket terms as advance notices.');",
  "  requireValue(dvd?.documented_show_dates?.join(',')==='2012-04-06,2012-06-08,2012-07-10,2012-10-17'&&dvd?.member_ids?.includes('akb-person:25421e751160')&&restart?.reported_2012_visited_location_count===16&&restart?.reported_remaining_prefecture_count===31&&relaunch?.reported_remaining_prefecture_count===27,'H406 must keep the DVD sample, progress snapshot and later relaunch distinct.');",
  "  requireValue(progress?.remaining_venue_count===23&&progress?.remaining_performance_count===32&&finale?.event_date==='2014-12-27'&&finale?.reported_duration==='2 years 8 months / 1,060 days'&&finale?.reported_travel_distance_km===42273,'H406 must distinguish the August plan from the reported completed finale.');",
  "  requireValue(memberRows.length===3&&memberRows.every(x=>x.member_year_counted===true)&&iwataYear?.counted_topic_ids.includes(topics.iwata)&&iwataYear?.coverage_status.includes('continuous_membership_interval_not_established')&&iwata?.membership_intervals_verified.some(x=>x.activity_presence_at==='2014-12-27'&&x.valid_from===null&&x.valid_to===null)&&iwataDates.length===1,'H406 must add only sourced member topics and a date-limited 岩田華怜 year, without inferring continuous service.');",
  "  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===394&&historyMatrix.counts.checks===393&&historyMatrix.counts.gap===376&&sources.length===1597&&claims.length===1628&&groupEvents.length===1199&&memberEvents.length===4316&&coverage.counts.known_verified_member_year_records===1013&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2792&&researchSummary.latest_research_batch==='H406'&&researchSummary.latest_batch_runtime_changed===false,'H406 corpus and matrix totals must reconcile while remaining research-only.');",
  "  requireValue(coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.unique_member_identity_records===421&&matrixCountsAreCoherent,'H406 must preserve canonical member counts and coherent matrix aggregates.');",
  '});',
].join('\n') + '\n\n';
need(!validator.includes("check('H406 preserves the 2012-2014 tour"), 'H406 validator check already exists.');
const h405Marker = "check('H405 traces the Tokyo Dome announcement";
need(validator.includes(h405Marker), 'Cannot locate the H405 validator insertion point.');
validator = validator.replace(h405Marker, h406Check + h405Marker);

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.early_member_event_candidates = (summary.early_member_event_candidates ?? 0) + 3;
summary.latest_research_batch = 'H406'; summary.latest_batch_sources_added = 8; summary.latest_batch_claims_added = 8;
summary.latest_batch_group_events_added = 7; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 3; summary.latest_batch_member_event_candidates_added = 3;
summary.latest_batch_member_years_added = newIwataYear ? 1 : 0; summary.latest_batch_new_member_years = newIwataYear ? 1 : 0;
summary.latest_batch_date_presence_facts_added = newIwataYear ? 1 : 0; summary.latest_batch_date_evidence_facts_added = 3;
summary.latest_batch_date_evidence_rows_added = 3; summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 8, claims: 8, group_events_added: 7, group_events_updated: 0,
  member_event_candidates_added: 3, member_years_added: newIwataYear ? 1 : 0, identities_added: 0,
  date_presence_facts_added: newIwataYear ? 1 : 0, date_evidence_rows_added: 3, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h406_sources_added = 8; summary.h406_claims_added = 8; summary.h406_group_events_added = 7;
summary.h406_group_events_updated = 0; summary.h406_member_event_candidates_added = 3;
summary.h406_member_years_added = newIwataYear ? 1 : 0; summary.h406_identities_added = 0;
summary.h406_date_presence_facts_added = newIwataYear ? 1 : 0; summary.h406_runtime_changed = false;
summary.latest_research_batch_note = 'H406 maps the 2012 「野中美郷、動く。」 route, selected 2012 recorded stops and 2013 DVD navigator credit, official 2013 16-of-47 progress/restart, the 2014 27-remaining relaunch and August 23-venue/32-show plan, and ORICON’s report of the December 27 Miyagi completion. Adds 8 sources, 8 claims, 7 group records, 3 shared public member topics/date facts, one date-specific 岩田華怜 activity year, and one research-only matrix row; no identities or runtime changed.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'Directly opened official AKB48 2012 April and September notices, official DVD metadata, official 2013 resumption notice, official 2014 relaunch and tour schedule, plus directly opened ORICON August progress and December completion reports. Scheduled stops, completed recordings and final performance are stored separately; full stop-by-stop as-run history, ticket odds and player access remain unknown.';
summary.latest_batch_member_names = ['野中美郷', '岩田華怜', '高橋みなみ'];
summary.latest_batch_member_year_pairs = ['野中美郷@2013', '岩田華怜@2014', '高橋みなみ@2014'];
summary.latest_batch_new_member_year_names = newIwataYear ? ['岩田華怜'] : [];
summary.latest_batch_new_member_years = newIwataYear ? 1 : 0;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.latest_batch_member_event_rows = 3; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_topic_counts = { [topics.nonaka]: 1, [topics.iwata]: 1, [topics.takahashi]: 1 };
const progressLine = '- [x] H406新增S1592–S1599／C1621–C1628、7筆群體事件、3筆成員共享題材、3筆日期證據及1個日期限定人年。官方首批巡演公告列5站與¥4,800、地方優先抽選及隨機本人確認；9月另公告福井／石川／靜岡三站預定行程。官方DVD記2012四個已收錄場次、2013年發售時巡演仍進行中，並由野中美郷擔任making-of導航；官方2013稱已訪16處、餘31處，2014年6月稱餘27處，ORICON 8月報餘23處／32場及中斷後重開；12月27日宮城最終場完成由ORICON同期報道確認。岩田華怜只新增當日活動切片、不推連續在籍。總庫1,597來源／1,628主張／1,199群體記錄／4,316成員候選；421身份／1,013已知人年（完整分母unknown）／2,792日期證據；矩陣394列／393 checks／376 gap／16 partial／2 reference-only／0 full。research-only，runtime／存檔／replay／凍結v0.11不變。驗收器待執行。詳見[H406研究稿](docs/research/akb-2012-nonaka-47-prefecture-tour-arc-h406.md)。';
for (const path of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  const lines = readText(path).split(/\r?\n/);
  need(lines.length > 1, 'Cannot prepend H406 to ' + path);
  write(path, lines[0] + '\n\n' + progressLine + '\n\n' + lines.slice(1).join('\n'));
}
const debug = readText('DEBUG_HANDOFF.md');
const debugHeader = '# DEBUG_HANDOFF — R15／v0.12.0（2026-11-16）';
need(debug.startsWith(debugHeader), 'Unexpected DEBUG_HANDOFF header.');
const debugBlock = [
  '',
  '## Current checkpoint — after H406',
  '- H406 covers the 2012 「野中美郷、動く。」 tour arc without treating its 47-prefecture title as proof of a completed 47-stop itinerary.',
  '- Added 8 sources / 8 claims / 7 group records / 3 sourced member topics and date facts / one date-specific 2014 member-year for 岩田華怜 / 1 matrix row. 2012 advance dates, the four DVD-selected completed recordings, restart snapshots and the final Miyagi show remain separate.',
  '- Totals: 1,597 sources / 1,628 claims / 1,199 group records / 4,316 member candidates; 421 identities / 1,013 known member-years (full denominator unknown) / 2,792 date-evidence facts. Matrix 394 rows / 393 checks / 376 gaps / 16 partial / 2 reference-only / 0 full. Run the approved research validator after import; the report remains research-only until it passes.',
  '- Research only; no runtime/save/replay or frozen v0.11 changes. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.',
  '- Next: distinguish AKB48 Team 8’s separate 「47の素敵な街へ」 tour from Nonaka’s 2012-2014 A/K/B/4 route; preserve separate dates, cohort, sponsorship and access rules.',
  '',
].join('\n');
write('DEBUG_HANDOFF.md', debug.replace(debugHeader, debugHeader + debugBlock));
const taskLine = '- [x] H406：已完成2012–2014「野中美郷、動く。」巡演史實鏈；公告、排程、DVD所選已錄場次、2013／2014進度、停頓與2014-12-27宮城完走分開記錄。詳見[H406研究稿](docs/research/akb-2012-nonaka-47-prefecture-tour-arc-h406.md)。';
let tasks = readText('TASKS.md');
need(/^- \[ \] H406：.*$/m.test(tasks), 'Cannot find the pending H406 task entry.');
tasks = tasks.replace(/^- \[ \] H406：.*$/m, taskLine);
write('TASKS.md', tasks);
const inventory = [
  '## H406｜「野中美郷、動く。」2012–2014巡演進度、地方抽選與宮城完走（S1592–S1599／C1621–C1628）',
  '- [AKB48官方2012年4月公告](https://www.akb48.co.jp/news/detailpage/3774)列5站、¥4,800、地方優先抽選和隨機本人確認；[官方9月公告](https://www.akb48.co.jp/news/detailpage/7897)列三個預定站、每站兩場及另行申請候補。',
  '- [官方DVD目錄](https://cdn.akb48.co.jp/about/discography/detail_dvd/?media_id=63&po=1)記2013-03-16發售時巡演仍進行中，僅列四個已錄製場次並確認野中美郷為making-of導航；[官方2013重開公告](https://www.akb48.co.jp/news/detailpage/10142)稱已走訪16處、餘31處。',
  '- [官方2014公告](https://www.akb48.co.jp/news/detailpage/16501)稱餘27處；[ORICON 2014-08-18報道](https://www.oricon.co.jp/news/2041096/full/)稱餘23處／32場並回顧中斷；[官方行程頁](https://www.akb48.co.jp/tour/2014/)只作排程證據；[ORICON 2014-12-28報道](https://www.oricon.co.jp/news/2046570/full/)確認12月27日仙台最終公演與宮城完走。',
  '- 新增8來源／8主張／7群體記錄／3共享成員題材與日期事實／1個日期限定岩田華怜人年／0新身份／1矩陣列；總量1,597／1,628／1,199／4,316；421身份、1,013已知人年（分母unknown）、2,792日期證據；矩陣394／393 checks／376 gap。research-only，驗收器結果見[H406研究稿](docs/research/akb-2012-nonaka-47-prefecture-tour-arc-h406.md)。',
  '',
].join('\n');
let inventoryText = readText('SOURCE_INVENTORY.md');
need(inventoryText.includes('## H405｜'), 'Cannot locate H405 source inventory insertion point.');
write('SOURCE_INVENTORY.md', inventoryText.replace('## H405｜', inventory + '## H405｜'));

const report = [
  '# H406｜「野中美郷、動く。」2012–2014巡演弧：地方日程、停頓與宮城完走',
  '',
  '日期：2026-11-16',
  '',
  '## 研究結果',
  '',
  'H406以官方2012年4月與9月巡演公告、AKB48官方DVD目錄、官方2013年重開公告、官方2014年重開公告及巡演行程頁，加上ORICON同期的2014年8月進度與12月完成報道，建立一條從地方活動承諾到實際完走的時間線。',
  '',
  '### 史實與來源層級',
  '',
  '- **2012-03-15：首批公告。** 官方列出福岡（Team A，4/6）、廣島／兵庫（Team B，4/11–12）、岐阜（Team 4，4/20）、山梨（Team K，4/24），一般席與着席觀覧席¥4,800。票務包括地方優先抽選與入場隨機本人確認；公告明言5月後行程尚未決定。公告不代表演出完成或觀眾到場。[官方公告](https://www.akb48.co.jp/news/detailpage/3774)',
  '- **2012-08-22：9月預定行程。** 福井、石川、靜岡各有兩場，公告票價¥4,800及另行申請的取消候補抽選。這是售票／預告資料，不用來補成六場均完成。[官方公告](https://www.akb48.co.jp/news/detailpage/7897)',
  '- **2013-03-16：延後回看入口。** 官方DVD目錄記四個收錄演出：福岡4/6、栃木6/8、大阪7/10、茨城10/17；明言當時巡演仍在進行，並列野中美郷為making-of導航。DVD是回看路線，不是每名玩家都購買或觀看的證據。[官方目錄](https://cdn.akb48.co.jp/about/discography/detail_dvd/?media_id=63&po=1)',
  '- **2013-03-14：五個月後宣布重開。** 官方回顧2012已訪16處、尚餘31處，公布香川與山口預定行程。這是當時官方進度數字，不足以重建未列出的完整16站。[官方公告](https://www.akb48.co.jp/news/detailpage/10142)',
  '- **2014-06至08月：第二次重開與完成計劃。** 6月官方公告稱餘27處，並公布首四個預定站的售票安排；8月ORICON報道東京ドーム公布餘23處、32場，且在年內完成的計劃，並回顧2013年秋田後中斷至2014年6月。小嶋陽菜與高橋みなみ的感想按人名歸屬，不擴大成飯圈共識。[官方6月公告](https://www.akb48.co.jp/news/detailpage/16501)／[ORICON 8月報道](https://www.oricon.co.jp/news/2041096/full/)',
  '- **2014-12-27：宮城最終公演。** ORICON於翌日報道巡演於仙台サンプラザホール完成，並報2年8個月、1060日、42,273公里。岩田華怜的家鄉時刻與高橋みなみ公開再會約定為可追溯的成員公共題材，不是對玩家的私人回應。[ORICON完成報道](https://www.oricon.co.jp/news/2046570/full)',
  '',
  '## 可轉為玩家內容的寫法（目前research-only）',
  '',
  '- 把「近縣有場」寫成時間／金錢／交通的抉擇：玩家可查看班表、估算交通、申請抽選、只追免費新聞或直接略過。¥4,800／¥5,000只是票價，車費、酒店、請假成本及中選率未有來源，不虛構數字。',
  '- 把地方優先抽選和本人確認呈現為申請限制，不保證住在當地就中選；精確居住資格與各場中選率保留unknown。',
  '- 讓公告可能被遺忘：2012十月之後的空窗，到2013三月重開時，玩家可以轉淡、保留舊計劃或重新查看；再由2013年秋田後的長停頓把「等下一站」變成不確定。',
  '- 延遲回響可來自DVD或最終報道：玩家可以沒有現場經歷仍在多年後認識野中美郷的導航工作、岩田華怜的故鄉公演，或高橋みなみ收尾發言；可看、借看、收藏、略過都成立。',
  '- 以完走讓先前分支合流：早年去過一站、抽選落空、因工作錯過，或一直遠距關注的人，都可以在2014年完成報道中重新理解這段巡演；任何路線都不需要消費或傷身才算「好結局」。',
  '',
  '## 成員軸更新',
  '',
  '- 野中美郷@2013：新增官方DVD導航工作題材1項；不把她推定成每站演出者。',
  '- 岩田華怜@2014：ORICON具名宮城最終場，因此新增一個2014日期限定人年與1項共享題材。只記2014-12-27活動presence，正式加入／離隊日及連續在籍區間不因此改寫。',
  '- 高橋みなみ@2014：新增最終場公開收尾發言1項；不寫成對玩家的約定。',
  '',
  '## 未知與驗收',
  '',
  '- 官方公告的地方優先定義、中選率、每站實際完整陣容／完成清單、各玩家地域與跨區可達性、交通／請假成本及玩家實際觀看仍unknown。',
  '- 不把「47都道府縣」宣傳目標等同2012年全部完成；官方DVD明載2013年3月巡演仍進行，2013／2014公布的剩餘數亦分開保存。',
  '- 本批尚未完成runtime、存檔、replay或凍結v0.11的實玩驗收；只會執行AGENTS.md指定的 node scripts/validate-r15-research.mjs。',
  '- 匯入後預期：1,597 sources／1,628 claims／1,199 group events／4,316 member candidates；421 identities／1,013 known member-years（完整母數unknown）／2,792 date facts；matrix 394 rows／393 checks／376 gap／16 partial／2 reference-only／0 full。',
  '',
  '下一步：獨立研究Team 8的「47の素敵な街へ」路線，與本批A/K/B/4巡演分開建立團體、地域代表、行程與來源。',
  '',
].join('\n');
write('docs/research/akb-2012-nonaka-47-prefecture-tour-arc-h406.md', report);

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
json(files.sources, sources); json(files.claims, claims); json(files.events, events);
json(files.members, memberEvents); json(files.summary, summary); json(files.matrix, matrix);
json(files.coverage, coverage); json(files.register, roster); write(files.validator, validator);

console.log(JSON.stringify({
  batch: 'H406', sourcesAdded: 8, claimsAdded: 8, groupEventsAdded: 7, memberCandidatesAdded: 3,
  newMemberYears: newIwataYear ? 1 : 0, newIdentities: 0, dateEvidenceFactsAdded: 3,
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length,
    memberYears: coverage.counts.known_verified_member_year_records, dateEvidenceFacts: roster.counts.member_date_evidence_facts,
    matrix: matrix.counts }, backup: backup,
}, null, 2));
