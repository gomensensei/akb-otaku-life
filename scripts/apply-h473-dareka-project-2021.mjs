import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const backup = 'output/r15/backups/H473-2026-11-17-preapply';
const reportPath = 'docs/research/akb-2021-dareka-project-tenth-anniversary-h473.md';
const docs = ['PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const touched = [...Object.values(P), ...docs, reportPath];
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const put = (p, value) => writeFileSync(resolve(root, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };

const sources = json(P.sources), claims = json(P.claims), events = json(P.events), memberEvents = json(P.members);
const coverage = json(P.coverage), roster = json(P.roster), summary = json(P.summary), matrix = json(P.matrix);
must(summary.latest_research_batch === 'H472', 'H473 requires the validated H472 baseline.');
must(sources.length === 1996 && claims.length === 2091 && events.length === 1516 && memberEvents.length === 5341, 'H473 source/event baseline changed; reconcile before applying.');
must(coverage.members.length === 421 && coverage.member_years.length === 1279 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3540, 'H473 member chronology baseline changed; reconcile before applying.');
must(matrix.counts.rows === 460 && matrix.counts.checks === 459 && matrix.counts.gap === 442, 'H473 history matrix baseline changed.');
must(!existsSync(resolve(root, backup)), 'H473 backup already exists; inspect it before retrying.');
must(!read(P.validator).includes("check('H473 records"), 'H473 validator block already exists.');
must(!existsSync(resolve(root, reportPath)), 'H473 report already exists; inspect it before retrying.');

const backupRoot = resolve(root, backup);
mkdirSync(backupRoot, { recursive: true });
for (const file of touched) {
  if (!existsSync(resolve(root, file))) continue;
  const target = resolve(backupRoot, file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, file), target);
}
writeFileSync(resolve(backupRoot, 'preexisting-report.txt'), reportPath + '\n', 'utf8');

const sourceDefs = [
  {
    id: 'AKB15-S1999', title: 'AKB48官方：2021年東日本大震災復興支援特別公演公告與申請條款',
    url: 'https://www.akb48.co.jp/news/detailpage/47220818', published_at: '2021-03-05',
    publication_date_status: 'Official AKB48 theater notice directly opened; page dated 2021-03-05.',
    retrieval_status: 'directly_opened_official_theater_notice', source_level: 'A_official_theater_schedule_and_ticket_terms',
    observed_via: 'Official notice announces the March 11 AKB48 Theater performance, 18:00 start, donation purpose, listed ticket categories, cash-only theater payment, 110-seat capacity, cancellation-wait route, planned member list capped at eight stage members, DMM live plus 30-day archive and VR SQUARE live/archive. The application period and result lines contain 2020 year typos despite the 2021 event; those dates are not used.',
    retrieved_at: '2026-11-17', content_sensitivity: 'disaster_memorial_public_event_and_ticket_access',
    rights_status: 'Factual event metadata and paraphrase only; no performance video, image, music, lyrics or choreography mirrored.',
    claims: ['AKB15-C2099', 'AKB15-C2100', 'AKB15-C2103'],
  },
  {
    id: 'AKB15-S2000', title: 'AKB48官方：東日本大震災復興支援配信「誰かのためにプロジェクト2021」公告',
    url: 'https://www.akb48.co.jp/news/detailpage/47454665', published_at: '2021-03-10',
    publication_date_status: 'Official AKB48 search-index excerpt is dated 2021-03-10; direct page fetch returned 404 on 2026-11-17.',
    retrieval_status: 'official_search_index_excerpt_direct_page_unavailable', source_level: 'A_official_group_stream_announcement_indexed',
    observed_via: 'The official AKB48 site search result preserves the 2021-03-10 notice: six domestic groups planned an online gathering at 13:20, a project-history film under one hour and member talks, with one minute of silence at 14:46. Direct page retrieval failed; the contemporaneous report and official chronology are stored separately as corroboration.',
    retrieved_at: '2026-11-17', content_sensitivity: 'disaster_memorial_public_announcement',
    rights_status: 'Factual event metadata and paraphrase only; announcement text not mirrored.',
    claims: ['AKB15-C2101', 'AKB15-C2102'],
  },
  {
    id: 'AKB15-S2001', title: 'AKB48官方Chronicle：2021年3月11日復興支援特別公演',
    url: 'https://www.akb48.co.jp/about/chronicle/', published_at: 'unknown',
    publication_date_status: 'Official Chronicle directly opened on 2026-11-17; undated evolving chronology lists the item under 2021-03-11.',
    retrieval_status: 'directly_opened_official_chronology', source_level: 'A_official_group_chronology',
    observed_via: 'The AKB48 official Chronicle lists 2021-03-11 as 東日本大震災復興支援特別公演. It confirms a group timeline entry, not event access, attendance or an individual as-run roster.',
    retrieved_at: '2026-11-17', content_sensitivity: 'disaster_memorial_group_chronology',
    rights_status: 'Factual chronology metadata and paraphrase only.',
    claims: ['AKB15-C2102', 'AKB15-C2103'],
  },
  {
    id: 'AKB15-S2002', title: 'AKB48官方「誰かのために」項目：計劃沿革與支援活動框架',
    url: 'https://org.akb48.co.jp/darekanotameni', published_at: 'unknown',
    publication_date_status: 'Official project page directly opened on 2026-11-17; page has no single publication date.',
    retrieval_status: 'directly_opened_official_project_history', source_level: 'A_official_project_history',
    observed_via: 'The official project page says the group established the project following the 2011 earthquake, describes ongoing recovery support, and lists selected activities and group-level participation. Historical group totals on this evolving page are not used to infer unique participants or any fan contribution.',
    retrieved_at: '2026-11-17', content_sensitivity: 'disaster_memorial_and_public_assistance_history',
    rights_status: 'Factual event metadata and paraphrase only; no image or project text mirrored.',
    claims: ['AKB15-C2105'],
  },
  {
    id: 'AKB15-S2003', title: 'WEBザテレビジョン：2021年3月11日復興支援配信與特別公演報道',
    url: 'https://thetv.jp/news/detail/1023991/', published_at: '2021-03-12',
    publication_date_status: 'The Television article directly opened on 2026-11-17; dated 2021-03-12 05:30; pages 1–3 were reviewed.',
    retrieval_status: 'directly_opened_contemporaneous_editorial_report_pages_1_to_3',
    source_level: 'B_contemporaneous_editorial_event_and_member_report',
    observed_via: 'The report says the 13:20 livestream took place with six domestic groups; gives reported group participation counts, describes the 14:46 silence and song, and separately reports the 18:00 AKB48 Theater show with 30 members and 15 songs. It attributes public recollections to named members. It does not list the complete theater as-run cast; reported public memories are not generalized to fans.',
    retrieved_at: '2026-11-17', content_sensitivity: 'disaster_memorial_public_member_recollections',
    rights_status: 'Paraphrased factual reporting only; no article text, photos, music or performance footage mirrored.',
    claims: ['AKB15-C2102', 'AKB15-C2103', 'AKB15-C2104'],
  },
];
must(sourceDefs.every((row) => !sources.some((existing) => existing.id === row.id)), 'H473 source IDs already exist.');

const claimDefs = [
  {
    id: 'AKB15-C2099',
    claim: 'AKB48官方2021-03-05公告預告3月11日18:00於AKB48劇場舉行「東日本大震災復興支援特別公演 ～誰かのためにプロジェクト2021～」。公告說收益一部分捐日本赤十字社並設募金箱；列出五隊共30名預定出演者，並註明舞台最多8人。此為公告／預定名單，不是完整實演名冊或捐款結果。',
    source_ids: ['AKB15-S1999'], event_date: '2021-03-11', known_since: '2021-03-05',
    date_precision: 'dated official advance notice; as-run details separately attributed to 2021-03-12 reporting',
    verification_status: 'directly opened official advance notice; planned names and conditions are not substituted for the reported as-run cast',
    scope: 'Keep the 30 planned names and maximum eight stage members separate from the contemporaneously reported 30-person performance. No ticket outcome, exact donations, player attendance or full as-run names are established.',
    content_sensitivity: 'disaster_memorial_public_group_event',
  },
  {
    id: 'AKB15-C2100',
    claim: '官方公告列一般男性3,400円、一般女性及小學生至高中生2,400円、未就學兒童免費（須成人陪同），劇場只收日圓現金；定員110席，設100發100中／98中、Mobile、二本柱、映像倉庫等申請枠，並有1–30號取消候補與未能購票者的lobby monitor路徑。公告稱DMM提供live及30日archive、VR SQUARE提供live與archive，但沒有同一時點可用性、海外資格或個人中選結果。頁面申請期間及當選公布行因2020年年份誤植而未作為有效日期使用。',
    source_ids: ['AKB15-S1999'], event_date: '2021-03-11', known_since: '2021-03-05',
    date_precision: 'official notice; malformed 2020 application/result dates excluded',
    verification_status: 'directly opened official ticket and distribution notice; no inferred results',
    scope: 'Advertised access options and fees only. Do not infer draw odds, actual sale, archive viewing, simultaneous access or overseas access.',
    content_sensitivity: 'ticketed_disaster_memorial_event_access',
  },
  {
    id: 'AKB15-C2101',
    claim: 'AKB48官方2021-03-10公告索引記錄：震災十周年當日，AKB48、SKE48、NMB48、HKT48、NGT48、STU48預定於13:20在AKB48官方YouTube頻道集合直播，內容包括約一小時的計劃活動回顧片與成員談話，並預告14:46一分鐘默哀。該舊公告直接頁現返回404，具體完成情況另由翌日報道佐證。',
    source_ids: ['AKB15-S2000'], event_date: '2021-03-11', known_since: '2021-03-10',
    date_precision: 'official indexed announcement; direct page unavailable at retrieval',
    verification_status: 'official search-index excerpt; not used alone as as-run proof',
    scope: 'Announcement content only; separate the planned online stream from the evening ticketed AKB48 Theater show. Overseas availability and individual viewing remain unknown.',
    content_sensitivity: 'disaster_memorial_public_stream_announcement',
  },
  {
    id: 'AKB15-C2102',
    claim: '官方Chronicle在2021年3月11日列出復興支援特別公演；翌日WEBザテレビジョン報道確認同日13:20線上配信已舉行，六個國內團體有成員參與，14:46一分鐘默哀，並演唱「掌が語ること」。報道所列各團參與數字是該報道口徑，不等於玩家收看、獨立fans數或完整成員名單。',
    source_ids: ['AKB15-S2001', 'AKB15-S2003'], event_date: '2021-03-11', known_since: '2021-03-12',
    date_precision: 'official chronology plus dated contemporaneous report',
    verification_status: 'official group timeline and contemporaneous report; individual attendance limited to named reporting',
    scope: 'The online broadcast and the AKB48 Theater performance are separate routes. Preserve the commemorative minute and group song without treating disaster as a reward or spectacle.',
    content_sensitivity: 'disaster_memorial_public_as_run_event',
  },
  {
    id: 'AKB15-C2103',
    claim: 'WEBザテレビジョン翌日報道稱AKB48劇場當晚18:00舉行特別公演、總計30名成員出演並表演15首歌，列舉「ヘビーローテーション」「会いたかった」「恋するフォーチュンクッキー」「大声ダイヤモンド」「風は吹いている」「掌が語ること」等。官方30人是預定名單；報道未列完整實演姓名，故兩份名單不能逐人互相套用。',
    source_ids: ['AKB15-S1999', 'AKB15-S2001', 'AKB15-S2003'], event_date: '2021-03-11', known_since: '2021-03-12',
    date_precision: 'official scheduled notice and next-day as-run report',
    verification_status: 'official event schedule/chronology and contemporaneous reported performance',
    scope: 'Setlist and total cast are reported by the media outlet; no complete member roster, fan response, ticket outcome or player attendance is available.',
    content_sensitivity: 'disaster_memorial_public_performance',
  },
  {
    id: 'AKB15-C2104',
    claim: '同一報道把公共回憶分別歸於AKB48成員：峯岸みなみ當時被報為參與支援訪問18次、横山由依17次；仙台出身的佐藤朱回憶早年作為學生看過AKB48訪問演出並因此受啟發報考Team 8；柏木由紀在當晚公演回憶2011年聖誕節訪問福島的經歷。這些是成員本人經報道轉述的個人回憶，不能推成粉絲共同記憶或玩家必經背景；佐藤朱相關內容需提供敏感事件略過。',
    source_ids: ['AKB15-S2003'], event_date: '2021-03-11', known_since: '2021-03-12',
    date_precision: 'next-day report attributes recollections to named members; the prior visit dates are not independently expanded in this batch',
    verification_status: 'contemporaneous editorial report; quotations paraphrased and attributed',
    scope: 'Five AKB48 public member roles share one 2021 group-work topic. Do not invent private dialogue, fan-member affinity or player trauma, and do not infer full-year membership from this event alone.',
    content_sensitivity: 'public_member_disaster_recollection_with_optional_sensitivity_skip',
  },
  {
    id: 'AKB15-C2105',
    claim: 'AKB48官方「誰かのために」項目將計劃定位為2011年東日本大震災後開始的持續支援活動，列出歷年被災地訪問、劇場公演、歌曲收益與募款等不同做法。此官方沿革提供2021十周年活動的團體背景，不提供任何個人粉絲的捐款、到訪或情緒結果。',
    source_ids: ['AKB15-S2002'], event_date: '2011-03-11/2021-03-11', known_since: '2021-03-11',
    date_precision: 'official ongoing project history; dated milestones are represented in their own event rows when supported',
    verification_status: 'official project history page directly opened',
    scope: 'Group history only; no user participation or fundraising amount is inferred for the 2021 event.',
    content_sensitivity: 'disaster_recovery_group_history',
  },
];
must(claimDefs.every((row) => !claims.some((existing) => existing.id === row.id)), 'H473 claim IDs already exist.');
sources.push(...sourceDefs);
claims.push(...claimDefs);

const topic = 'akb48_2021_dareka_project_10th_anniversary_and_memorial_stage';
const onlineEventId = 'akb-2021-dareka-project-tenth-anniversary-online-livestream';
const theaterEventId = 'akb-2021-dareka-project-special-theater-performance';
const announcedRoster = {
  TeamA: ['加藤玲奈', '篠崎彩奈', '千葉恵里', '宮崎美穂', '向井地美音', '横山由依'],
  TeamK: ['市川愛美', '込山榛香', '峯岸みなみ', '武藤十夢', '茂木忍', '湯本亜美'],
  TeamB: ['岩立沙穂', '大家志津香', '柏木由紀', '佐々木優佳里', '谷口めぐ', '中西智代梨'],
  Team4: ['浅井七海', '大森美優', '岡田奈々', '佐藤妃星', '村山彩希', '山内瑞葵'],
  Team8: ['小栗有以', '倉野尾成美', '佐藤朱', '永野芹佳', '長谷川百々花', '横山結衣'],
};
const eventOnline = {
  id: onlineEventId, generation: 1, member_ids: [], member_names_ja: ['AKB48グループ'],
  event_date: '2021-03-11', known_since: '2021-03-10',
  title: '東日本大震災から10年：「誰かのためにプロジェクト2021」六團線上配信',
  kind: 'disaster_memorial_tenth_anniversary_cross_group_livestream',
  source_ids: ['AKB15-S2000', 'AKB15-S2001', 'AKB15-S2003'],
  claim_ids: ['AKB15-C2101', 'AKB15-C2102', 'AKB15-C2104', 'AKB15-C2105'],
  verification_status: 'official notice currently indexed but direct news page unavailable; official chronology and 2021-03-12 report corroborate an as-run stream; member-level participation is counted only for named reporting',
  actual_attendance: 'WEBザテレビジョン reports the 13:20 stream took place and names six domestic groups. Its reported participation counts are AKB48 55 (28 at the theater plus 27 remote), SKE48 27, NMB48 32, HKT48 22, NGT48 20 and STU48 31. It reports a one-minute silence at 14:46 and the six-group performance of 「掌が語ること」. These are group-reported participation counts, not a complete named cast, unique fan count or player view.',
  playability: 'research_only; possible future route: encounter the weekday daytime announcement, watch a public stream segment if the platform/region allows, save a link for later, observe the 14:46 silence quietly, or opt out. No donation, disclosure of personal disaster experience, attendance or emotional response is required or rewarded. Current archive availability and overseas viewing are unknown.',
  scope_note: 'This online broadcast is separate from the 18:00 ticketed AKB48 Theater performance. The old official announcement page is currently unavailable; its indexed text is corroborated by next-day reporting. The reported member recollections remain attributed and are not generalized to fans.',
  access: {
    platform: 'AKB48公式YouTubeチャンネル', announced_start_jst: '13:20', reported_as_run: true,
    reported_program: ['計劃十年活動記錄影片（公告稱約一小時內）', '成員談話', '14:46一分鐘默哀', '「掌が語ること」'],
    reported_group_participant_counts: { AKB48: { total: 55, theater: 28, remote: 27 }, SKE48: 27, NMB48: 32, HKT48: 22, NGT48: 20, STU48: 31 },
    free_access: 'not established by the captured announcement', current_archive_availability: 'unknown',
    overseas_eligibility: 'unknown', complete_as_run_member_roster: 'unknown', individual_player_viewing: 'unknown',
  },
  content_sensitivity: 'disaster_memorial_and_personal_recollection; optional_skip_required_for_future_implementation',
};
const eventTheater = {
  id: theaterEventId, generation: 1, member_ids: [], member_names_ja: ['AKB48'],
  event_date: '2021-03-11', known_since: '2021-03-05',
  title: '「誰かのためにプロジェクト2021」AKB48劇場復興支援特別公演',
  kind: 'disaster_memorial_ticketed_theater_performance_and_streaming_routes',
  source_ids: ['AKB15-S1999', 'AKB15-S2001', 'AKB15-S2003'],
  claim_ids: ['AKB15-C2099', 'AKB15-C2100', 'AKB15-C2103', 'AKB15-C2104'],
  verification_status: 'official advance notice and chronology; next-day editorial report confirms the 18:00 performance, 30-person total and 15-song set; full named as-run cast is not available',
  actual_attendance: 'Contemporaneous report says the 18:00 AKB48 Theater performance took place with 30 members and a 15-song set. It names some public comments but does not provide the complete as-run cast. The official advance notice lists 30 planned members and says no more than eight would form the stage; do not assume those two lists are identical person by person.',
  playability: 'research_only; future player routes may include lottery application if distance/time/budget allow, live or limited-window archive through a listed service if eligible, the lobby monitor route after a cancellation-wait draw, or skipping/returning to a later official excerpt. Do not guarantee a ticket, service eligibility, streaming access, overseas access, donation outcome or as-run member choice.',
  scope_note: 'Ticket prices, lottery categories and listed channels are 2021 notice terms. The notice contains 2020 typos in application/result dates; those dates are excluded. A 30-day DMM archive was announced; VR SQUARE archive duration is not stated. Project sensitivity settings and no-pressure alternatives are mandatory before runtime use.',
  access: {
    venue: 'AKB48劇場, 秋葉原', scheduled_start_jst: '18:00',
    reported_as_run_member_total: 30, reported_setlist_length: 15, announced_stage_member_cap: 8,
    announced_member_roster_by_team: announcedRoster, planned_roster_count: 30, as_run_named_roster: 'unknown',
    announced_capacity: 110,
    ticket_prices_yen: { general_male: 3400, general_female: 2400, elementary_to_high_school: 2400, preschool_child: 0, preschool_requires_accompanying_adult: true },
    theater_payment: 'JPY cash only',
    application_routes: ['100発100中権利', '100発98中権利', 'AKB48 Mobile会員枠', '二本柱の会会員枠', 'AKB48グループ映像倉庫会員枠'],
    application_period_from_notice: 'invalid/ambiguous: official page includes 2020 year typos for this 2021 event; not used',
    cancellation_wait: { announced_numbers: '1–30', if_no_ticket: 'lobby monitor viewing was offered; no post-show send-off' },
    proceeds_and_donation: { part_of_proceeds_to: '日本赤十字社', in_venue_donation_box: true, actual_amount: 'unknown' },
    streaming: [
      { service: 'DMM AKB48 LIVE!! ON DEMAND', live: true, archive: true, announced_archive_period_days: 30, announced_start: 'each day 24:00' },
      { service: 'VR SQUARE', live: true, archive: true, announced_archive_period_days: 'unknown' },
    ],
    ticket_draw_outcome: 'unknown', individual_player_access: 'unknown', overseas_eligibility: 'unknown',
  },
  content_sensitivity: 'disaster_memorial_public_performance; optional_skip_required_for_future_implementation',
};
must(!events.some((row) => row.id === onlineEventId || row.id === theaterEventId), 'H473 event ID collision.');
events.push(eventOnline, eventTheater);

const memberSpecs = [
  { name: '向井地美音', slug: 'mukaichi-mion', role: 'WEBザテレビジョン報道記錄向井地美音以48グループ総監督身份在配信開場致意，並提示14:46默哀安排。這是公開團體工作，不代表個別觀眾收看或私下交流。', sensitivity: 'public_disaster_memorial_statement' },
  { name: '峯岸みなみ', slug: 'minegishi-minami', role: '報道當時列峯岸みなみ曾參與「誰かのために」支援訪問18次，並在十周年配信回望那些活動。18次是該報道口徑，不是唯一人物名冊或觀眾情緒統計。', sensitivity: 'public_disaster_recollection' },
  { name: '横山由依', slug: 'yokoyama-yui', role: '報道當時列横山由依曾參與支援訪問17次，並在配信分享一段以歌傳遞訊息的公開回憶。此處只作本人經報道歸屬的分享，不推成所有觀眾的共同記憶。', sensitivity: 'public_disaster_recollection' },
  { name: '佐藤朱', slug: 'sato-aka', role: 'WEBザテレビジョン報道記錄佐藤朱以仙台出身者身份回憶：學生時代看過AKB48的支援訪問演出，並表示那段經驗影響她報考Team 8。這是她本人回憶；將來遊戲須可略過，不模擬玩家災難創傷。', sensitivity: 'public_disaster_recollection_with_optional_skip' },
  { name: '柏木由紀', slug: 'kashiwagi-yuki', role: '報道記錄柏木由紀在當晚特別公演回憶2011年聖誕期間到福島訪問、與當地孩子唱歌及送禮。只保存其公開回顧，不把它演成成員對玩家的私人對話。', sensitivity: 'public_disaster_recollection' },
];
const memberRows = [], countedNames = [], newYears = [];
for (const spec of memberSpecs) {
  const person = coverage.members.find((row) => row.name_ja === spec.name);
  must(person, 'H473 canonical identity missing for ' + spec.name + '; do not add a duplicate identity.');
  const cohort = person.cohort_labels?.[0] ?? person.cohort_label ?? 'unknown';
  let year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2021);
  if (!year) {
    const numbered = /^([1-7])期$/.exec(cohort);
    const required = numbered || cohort === '1.5期' ? 5 : 2;
    year = {
      member_id: person.id, name_ja: spec.name, year: 2021, interval_source_ids: [], preserved_evidence_record_ids: [], supporting_date_facts: [],
      cohort_label: cohort, counted_topic_count: 0, counted_topic_ids: [], generation: numbered ? Number(numbered[1]) : null,
      assigned_priority_groups: [], reference_topic_count: required, required_topic_count: required, target_is_mandatory: false,
      coverage_status: 'below_minimum_no_forced_followup', assigned_target_status: 'below_assigned_target_no_forced_search',
      id: person.id + '@2021', cohort_labels: person.cohort_labels ?? [cohort],
    };
    must(!coverage.member_years.some((row) => row.id === year.id), 'H473 person-year ID collision for ' + spec.name + '.');
    coverage.member_years.push(year);
    newYears.push(spec.name);
  }
  const factType = 'date_specific_public_member_role_in_2021_dareka_project_tenth_anniversary';
  must(!year.counted_topic_ids.includes(topic), 'H473 topic already counted for ' + spec.name + '.');
  must(!roster.date_evidence.some((row) => row.member_id === person.id && row.date_value === '2021-03-11' && row.fact_type === factType), 'H473 duplicate date evidence for ' + spec.name + '.');
  const fact = {
    member_id: person.id, cohort_label: year.cohort_label, cohort_path_labels: year.cohort_labels ?? [year.cohort_label],
    fact_type: factType, date_value: '2021-03-11',
    date_precision: '2021-03-12 contemporaneous report describes the member’s publicly attributed role or recollection at the March 11 tenth-anniversary broadcast/performance',
    source_ids: ['AKB15-S2003'],
    status: 'Named individual public role is directly attributed by next-day reporting; this is one shared group-work topic, not a complete as-run cast or an individual fan experience.',
    interpretation: 'Count one shared 2021 group-work topic for this named AKB48 member; the full membership interval and any player awareness are not inferred from this row.',
  };
  year.counted_topic_ids.push(topic);
  year.counted_topic_count = year.counted_topic_ids.length;
  year.supporting_date_facts ||= [];
  year.supporting_date_facts.push({ fact_type: fact.fact_type, date_value: fact.date_value, date_precision: fact.date_precision, source_ids: fact.source_ids, status: fact.status, interpretation: fact.interpretation });
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  roster.date_evidence.push(fact);
  person.coverage_status_by_year ||= {};
  person.coverage_status_by_year['2021'] = year.coverage_status;
  countedNames.push(spec.name);
  memberRows.push({
    id: 'akb15-member-h473-dareka-2021-' + spec.slug,
    generation: year.generation ?? null, cohort, member_id: person.id, member_name_ja: spec.name,
    event_date: '2021-03-11', event_year: 2021, announcement_date: '2021-03-12', known_since: '2021-03-12',
    kind: 'member_named_in_contemporaneous_dareka_project_tenth_anniversary_reporting',
    topic_group: topic, related_event_id: spec.name === '柏木由紀' ? theaterEventId : onlineEventId,
    related_event_ids: [onlineEventId, theaterEventId],
    source_ids: ['AKB15-S2003'], claim_ids: ['AKB15-C2104'],
    verification_status: 'Next-day editorial report attributes this public role/recollection to the named member; no complete event roster or private fan interaction is inferred.',
    content_sensitivity: spec.sensitivity, member_year_counted: true,
    research_target_tier: 'one sourced shared group-work topic in a point-year; non-mandatory reference target',
    participation_role: spec.role,
    playability: 'research_only; a future event may be encountered live, found later in group history, or skipped. Do not invent a member-to-player response or award consumption, trauma disclosure, or donation.',
    date_precision: '2021-03-11 event reported on 2021-03-12; earlier memories mentioned in the article are not separately dated in this batch',
    scope_note: 'One shared 2021 anniversary-project topic; not an independent private encounter, complete cast claim, or proof the player watched.',
  });
}
must(memberRows.length === 5 && countedNames.length === 5 && newYears.length === 1 && newYears[0] === '佐藤朱', 'H473 expects five sourced member roles and one new 2021 point-year for 佐藤朱.');
must(memberRows.every((row) => row.topic_group === topic && row.member_year_counted), 'H473 member roles must share one counted group topic.');
must(!memberRows.some((row) => memberEvents.some((existing) => existing.id === row.id)), 'H473 member-event ID collision.');
memberEvents.push(...memberRows);

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.verified_member_year_denominator = null;
coverage.updated_at = '2026-11-17';
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_evidence_records = roster.date_evidence.length;
roster.updated_at = '2026-11-17';

const reportLines = [
  '# H473｜震災十周年「誰かのために」配信與劇場公演',
  '',
  '狀態：research-only；未接入runtime，未作實玩驗收。',
  '',
  '## 已核實來源與範圍',
  '',
  '- 5來源、7主張、2個分開的團體事件、5名AKB48成員的具名公開工作／回憶列；5人各計同一項共享2021題材，不拆成五個獨立名場面。',
  '- 新增1個來源支持的2021點狀人年（佐藤朱），更新4個既有人年與5筆日期證據；新增0身份。',
  '- 官方2021年3月5日公告列當晚18:00劇場活動、票價、110席及五隊30名預定名單，並說舞台最多8名；翌日媒體則報告實際表演有30名成員。沒有完整實演姓名名單，兩種名單不可逐人畫等號。',
  '- 官方3月10日線上配信公告現時直達頁404，僅保留官方搜尋索引摘要；下一日的WEBザテレビジョン報道交叉確認13:20直播曾舉行、六個國內團體參與、14:46一分鐘默哀及「掌が語ること」。',
  '- 官方Chronicle記錄3月11日特別公演；WEBザテレビジョン報道記錄當晚18:00、30人、15首歌曲，列出多首代表曲。它不是完整出演名單。',
  '- 劇場公告的申請期間與中選公布行把2021活動年份寫成2020；本批明確標為頁面誤植，不採作有效日期。DMM公告為30日archive；VR SQUARE未列回看期限。海外資格、抽選結果、實際捐款額、觀眾和玩家到場／收看均為unknown。',
  '',
  '## 成員軸：五人共用一個題材',
  '',
  '- 向井地美音：報道中的線上配信開場與默哀安排。',
  '- 峯岸みなみ：報道當時列出18次支援訪問，並回望長年活動。',
  '- 横山由依：報道當時列出17次支援訪問，並分享一段公開回憶。',
  '- 佐藤朱：報道記錄她作為仙台出身的學生，回憶曾看AKB48訪問演出並受其啟發報考Team 8。此為本人回憶，敏感內容必須可略過。',
  '- 柏木由紀：在當晚公演回望2011年聖誕期間的福島訪問。',
  '',
  '以上全部是報道中的公開成員工作／個人回憶，不是粉絲共同反應，也不表示成員認識或回應玩家。沒有擴寫為私下對話。',
  '',
  '## 可轉為玩法的事件草稿（尚未實作）',
  '',
  '玩家可能在平日13:20工作或上課時才看到六團連線公告；可即時看一段、留待下班後查找、在14:46安靜停留、只記下活動日期，或直接略過。晚間18:00的秋葉原劇場活動另有110席抽選與不同價格，亦公布DMM與VR SQUARE路徑；角色是否住得近、能否請假、收入、年齡與當年服務資格會改變可選項，但不保證中選。海外收看與當時YouTube地區權限未核實，不應替玩家保證可看。',
  '',
  '如角色多年後重聽「掌が語ること」或看到十周年時間線，可形成延後回想；這只應由玩家此前接觸及個人記憶觸發，不能必然獲得正面點數或把災難轉成消費／堅強獎勵。略過、靜默旁觀、稍後回看與不參與都應是完整路線。此為設計提案，並非runtime功能。',
  '',
  '## 驗收與缺口',
  '',
  '- 歷史矩陣：H473列標為runtime gap；來源與人物題材已保存，但仍未進入玩法。',
  '- 未知：劇場完整實演姓名、110席實際入場與抽選結果、申請日期誤植的正確值、實際募款／捐款數、YouTube海外與現時回看資格、觀眾收看行為。',
  '- 總分母未建立；成員年度題材目標是非強制研究參考線，不因本批五人而聲稱覆蓋完成率。',
];
const reportBody = reportLines.join('\n') + '\n';
write(reportPath, reportBody);

matrix.rows.unshift({
  id: 'H473', subject: '震災十周年「誰かのために」六團線上配信與AKB48劇場特別公演',
  year_range: '2011-03-11 to 2021-03-11', claim_ids: claimDefs.map((row) => row.id), claim_source: P.claims,
  research_status: 'Five sources / seven claims / two separated group events; five named AKB48 member roles share one 2021 topic; one new point-year for 佐藤朱, four updated years and five date facts. Official announced roster, next-day reported as-run total and actual named roster remain separate.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Separate the 13:20 cross-group online memorial stream from the 18:00 ticketed AKB48 Theater show. Preserve the 14:46 moment of silence, group song, ticketed 110-seat application routes, advertised prices, cancellation-wait/lobby option and distinct DMM/VR routes. Keep the 30-name official planned list separate from the reported 30-person as-run total; do not infer the full cast, ticket result, donations, overseas viewing or an individual fan response. Future play must allow work/school schedule conflict, regional/time eligibility uncertainty, quiet observation, delayed discovery, no participation and sensitivity skip without reward or penalty. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [
    ...sourceDefs.map((row) => P.sources + '#' + row.id),
    ...claimDefs.map((row) => P.claims + '#' + row.id),
    P.events + '#' + onlineEventId, P.events + '#' + theaterEventId,
    ...memberRows.map((row) => P.members + '#' + row.id),
  ],
  note: 'Unknown: complete as-run theater roster; correct application/result dates where 2020 is misprinted; individual ticket draw and lobby outcomes; actual donation total; contemporaneous stream territory and current archive availability; unique viewing audience; member-year denominator and player outcomes.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
matrix.counts.runtime_verified_contracts = 0;
matrix.counts.fully_verified_contracts = 0;

let validator = read(P.validator);
const oldAllowlist = "'H472'].includes(researchSummary.latest_research_batch)";
must(validator.includes(oldAllowlist), 'H473 cannot find the latest-batch validation allowlists.');
validator = validator.replaceAll(oldAllowlist, "'H472','H473'].includes(researchSummary.latest_research_batch)");
const h473Check = [
  "check('H473 records the 2021 ten-year memorial stream and separate theater access without inventing the cast',()=>{",
  " const ids=['AKB15-S1999','AKB15-S2000','AKB15-S2001','AKB15-S2002','AKB15-S2003'],cs=['AKB15-C2099','AKB15-C2100','AKB15-C2101','AKB15-C2102','AKB15-C2103','AKB15-C2104','AKB15-C2105'],online=groupEvents.find(x=>x.id==='akb-2021-dareka-project-tenth-anniversary-online-livestream'),theater=groupEvents.find(x=>x.id==='akb-2021-dareka-project-special-theater-performance'),rows=memberEvents.filter(x=>x.id.startsWith('akb15-member-h473-dareka-2021-')),row=historyMatrix.rows.find(x=>x.id==='H473'),report=readFileSync(resolve(root,'docs/research/akb-2021-dareka-project-tenth-anniversary-h473.md'),'utf8');",
  " requireValue(ids.every(id=>sourceIds.has(id))&&cs.every(id=>claimIds.has(id))&&online&&theater&&rows.length===5,'H473 sources, claims, two separate group events and five sourced member roles exist.');",
  " requireValue(online.access.announced_start_jst==='13:20'&&online.access.reported_as_run===true&&online.access.reported_group_participant_counts.AKB48.theater===28&&online.access.reported_group_participant_counts.AKB48.remote===27&&online.access.reported_group_participant_counts.STU48===31&&theater.access.scheduled_start_jst==='18:00','H473 preserves reported stream and theater timing and group counts.');",
  " requireValue(theater.access.planned_roster_count===30&&theater.access.announced_stage_member_cap===8&&theater.access.reported_as_run_member_total===30&&theater.access.as_run_named_roster==='unknown'&&theater.access.announced_capacity===110&&theater.access.ticket_prices_yen.general_male===3400&&theater.access.ticket_prices_yen.general_female===2400,'H473 keeps the planned 30-name list, stage cap, reported total and unknown named as-run roster distinct.');",
  " requireValue(theater.access.application_period_from_notice.startsWith('invalid/ambiguous')&&theater.access.streaming[0].announced_archive_period_days===30&&theater.access.streaming[1].announced_archive_period_days==='unknown'&&theater.access.proceeds_and_donation.actual_amount==='unknown'&&online.access.overseas_eligibility==='unknown','H473 records the official 2020 date typo and preserves archive, donation and overseas unknowns.');",
  " const counted=rows.filter(x=>x.member_year_counted); requireValue(counted.length===5&&new Set(rows.map(x=>x.topic_group)).size===1&&['向井地美音','峯岸みなみ','横山由依','佐藤朱','柏木由紀'].every(n=>rows.some(x=>x.member_name_ja===n))&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1280&&memberRosterRegister.date_evidence.length===3545,'H473 records five sourced member roles under one shared group topic and adds one point-year.');",
  " requireValue(row.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&historyMatrix.counts.rows>=461&&historyMatrix.counts.checks>=460&&historyMatrix.counts.gap>=443&&researchSummary.h473_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only')&&report.includes('unknown'),'H473 remains research-only and leaves cast/access gaps explicit.');",
  '});',
].join('\n');
must(validator.includes('const result = {'), 'H473 validator insertion point is missing.');
validator = validator.replace('const result = {', h473Check + '\nconst result = {');

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.member_years.length;
summary.member_date_evidence_facts = roster.date_evidence.length;
summary.latest_research_batch = 'H473';
summary.latest_research_batch_note = 'H473 separates the 2021 tenth-anniversary project livestream and ticketed theater performance; five named AKB48 member roles share one sensitive, optional research topic. Research-only.';
summary.latest_batch_sources_added = sourceDefs.length;
summary.latest_batch_claims_added = claimDefs.length;
summary.latest_batch_group_events_added = 2;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = memberRows.length;
summary.latest_batch_member_event_candidates_added = memberRows.length;
summary.latest_batch_member_event_candidates_counted = memberRows.length;
summary.latest_batch_member_years_added = newYears.length;
summary.latest_batch_member_years_updated = countedNames.length - newYears.length;
summary.latest_batch_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_date_evidence_rows_added = memberRows.length;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_member_year_names = countedNames;
summary.latest_batch_new_member_year_names = newYears;
summary.latest_batch_member_year_names_updated = countedNames.filter((name) => !newYears.includes(name));
summary.latest_research_batch_counts = {
  sources: sourceDefs.length, claims: claimDefs.length, group_events_added: 2, group_events_updated: 0,
  member_event_rows_added: memberRows.length, member_event_candidates_added: memberRows.length, member_event_candidates_counted: memberRows.length,
  member_years_added: newYears.length, member_years_updated: countedNames.length - newYears.length, identities_added: 0,
  date_presence_facts_added: 0, date_evidence_rows_added: memberRows.length, matrix_rows_added: 1, annual_topic_counts_added: memberRows.length,
};
summary.h473_sources_added = sourceDefs.length;
summary.h473_claims_added = claimDefs.length;
summary.h473_group_events_added = 2;
summary.h473_group_events_updated = 0;
summary.h473_member_rows_added = memberRows.length;
summary.h473_member_rows_counted = memberRows.length;
summary.h473_identities_added = 0;
summary.h473_point_years_added = newYears.length;
summary.h473_point_years_updated = countedNames.length - newYears.length;
summary.h473_date_facts_added = memberRows.length;
summary.h473_runtime_changed = false;
summary.h473_backup = backup;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.current_history_matrix = { ...matrix.counts };
summary.research_validation_passed = null;
summary.research_validation_failed = null;
summary.research_validation_note = 'Pending H473; research-data and frozen-v0.11 integrity only, not gameplay.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
summary.member_year_coverage.known_verified_member_year_records = coverage.member_years.length;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;
put(P.sources, sources);
put(P.claims, claims);
put(P.events, events);
put(P.members, memberEvents);
put(P.coverage, coverage);
put(P.roster, roster);
put(P.summary, summary);
put(P.matrix, matrix);
write(P.validator, validator);

const totalText = '2001來源／2098主張／1518群體事件／5346成員候選；421身份／1280點狀人年（完整分母unknown）／3545日期；矩陣461/460/443 gap。';
const introBlocks = {
  'PROGRESS.md': [
    '## H473｜震災十周年「誰かのために」直播與劇場公演（研究資料已寫入，驗收待跑）', '',
    '- 新增5來源／7主張／2個分開的團體事件；五名AKB48具名成員各共享一項2021題材；新增1點狀人年（佐藤朱）、更新4人年、5筆日期證據、0新身份。',
    '- 區分13:20六團線上直播與18:00秋葉原劇場售票公演；保留官方預定30名、舞台最多8名與媒體報道實際30名的名單界線。官方申請時間含2020誤植，不採用。',
    '- ' + totalText,
    '- H473仍為research-only；runtime／存檔／replay／凍結v0.11未改。驗收待跑。詳見[H473研究稿](' + reportPath + ')。', '',
  ].join('\n'),
  'TASKS.md': [
    '## H473｜震災十周年「誰かのために」配信與劇場公演：資料已入庫，驗收待跑', '',
    '- [x] 核對官方劇場公告、官方Chronicle及翌日當時報道；公告失效的線上新聞只保留索引狀態。',
    '- [x] 分開13:20六團線上配信與18:00票務劇場公演；保留默哀、歌曲、報道團體數與兩種出演名單範圍。',
    '- [x] 五名具名AKB成員共用同一敏感歷史題材；新增一點狀人年；佐藤朱個人回憶設計為可略過，不製作災難獎勵。',
    '- [ ] 跑指定研究驗收器並同步完成狀態；runtime／存檔／replay及實玩未驗，不得標示為可玩。', '',
  ].join('\n'),
  'README.md': [
    '## Latest research checkpoint — H473 (research applied; validator pending)', '',
    'The 2021 March 11 tenth-anniversary online broadcast and the evening ticketed AKB48 Theater show are separate. Five named AKB48 member roles share one sensitive group topic. Official planned names and reported as-run totals remain distinct; no complete as-run roster or player access is inferred. Research-only.', '',
  ].join('\n'),
  'SOURCE_INVENTORY.md': [
    '## H473來源｜震災十周年配信與劇場公演（AKB15-S1999–S2003）', '',
    '| ID | 來源 | URL | 層級與限制 |',
    '|---|---|---|---|',
    '| AKB15-S1999 | AKB48官方：2021劇場公演公告及票務／配信條款 | https://www.akb48.co.jp/news/detailpage/47220818 | A；直接開啟；申請期及當選公告有2020誤植，排除日期；預定名單不證實演名單。 |',
    '| AKB15-S2000 | AKB48官方：六團「誰かのためにプロジェクト2021」線上公告 | https://www.akb48.co.jp/news/detailpage/47454665 | A；官方索引保留，直頁404；只作公告證據，另用翌日報道核實完成。 |',
    '| AKB15-S2001 | AKB48官方Chronicle | https://www.akb48.co.jp/about/chronicle/ | A；直接開啟；日期級團體紀錄。 |',
    '| AKB15-S2002 | AKB48官方「誰かのために」項目沿革 | https://org.akb48.co.jp/darekanotameni | A；直接開啟；持續項目背景，不推玩家參與。 |',
    '| AKB15-S2003 | WEBザテレビジョン 2021-03-12報道，頁1–3 | https://thetv.jp/news/detail/1023991/ | B；當時報道；有實演總數與具名回憶，無完整劇場實演名冊。 |', '',
  ].join('\n'),
  'RESEARCH_REPORT.md': [
    '# H473研究摘要｜震災十周年「誰かのために」配信與劇場公演', '',
    '5 sources / 7 claims / 2 separated group events / 5 named member roles sharing one topic; one new point-year, four updated, five date facts, zero identities. ' + totalText + ' Research-only; validator pending. See [H473研究稿](' + reportPath + ').', '',
  ].join('\n'),
  'CODEX_HANDOFF.md': [
    '## Latest checkpoint — H473 (research applied; validator pending)',
    '- Backup: ' + backup + '.',
    '- Keep the 13:20 cross-group online memorial stream separate from the 18:00 ticketed AKB48 Theater show. Five named AKB48 roles share one topic; no private fan response is inferred.',
    '- The official 30-name planned list and the reported as-run total of 30 remain separate; the full actual named cast is unknown. The application page has 2020 year typos; do not use those dates.',
    '- Run only node scripts/validate-r15-research.mjs; no build, game or browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.', '',
  ].join('\n'),
  'DEBUG_HANDOFF.md': [
    '## Current checkpoint — H473 (research applied; validator pending)',
    '- Backup: ' + backup + '; no runtime changes.',
    '- Online stream and evening ticketed theater performance are separate. Preserve the official 2020 date typo, planned-versus-as-run cast boundary, optional sensitivity skip and all unknown access outcomes.',
    '- Run only node scripts/validate-r15-research.mjs; do not run build/game/browser tests.', '',
  ].join('\n'),
};
for (const [file, intro] of Object.entries(introBlocks)) {
  let old = read(file);
  if (file === 'PROGRESS.md' || file === 'TASKS.md') {
    old = old.replace('。詳見[H472研究稿](docs/research/akb-2021-white-day-thanks-live-and-later-archive-h472.md)。詳見[H472研究稿](docs/research/akb-2021-white-day-thanks-live-and-later-archive-h472.md)。', '。詳見[H472研究稿](docs/research/akb-2021-white-day-thanks-live-and-later-archive-h472.md)。');
  }
  write(file, intro + old);
}
console.log(JSON.stringify({
  batch: 'H473', sourcesAdded: sourceDefs.length, claimsAdded: claimDefs.length, groupEventsAdded: 2,
  memberRowsAdded: memberRows.length, memberRowsCounted: countedNames.length, newPointYears: newYears,
  updatedPointYears: countedNames.filter((name) => !newYears.includes(name)), identitiesAdded: 0, dateEvidenceAdded: memberRows.length,
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, identities: coverage.members.length, pointYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts },
  backup,
}, null, 2));
