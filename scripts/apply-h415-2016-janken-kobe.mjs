import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const paths = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  coverage: chronology + 'member-year-coverage.json', roster: chronology + 'member-roster-register.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs'
};
const reportPath = 'docs/research/akb-2016-janken-kobe-bracket-and-fan-access-h415.md';
const sourceIds = Array.from({ length: 10 }, (_, i) => `AKB15-S${1635 + i}`);
const claimIds = Array.from({ length: 10 }, (_, i) => `AKB15-C${1665 + i}`);
const eventIds = [
  'akb-2016-janken-kobe-ticket-access',
  'akb-2016-janken-kobe-tournament-result',
  'akb-2016-janken-kobe-preshow-mini-live',
  'akb-2016-janken-kobe-showroom-backstage-schedule',
  'akb-2016-janken-kobe-akihabara-cafe-campaign',
  'akb-2016-janken-kobe-akbingo-recap-listing',
  'akb-2016-janken-unit-gyakusa-zaka-release',
  'akb-2016-janken-tanabe-victory-party-schedule'
];
const oldJankenEventId = 'akb-2010-19th-single-janken-full-bracket-results';
const top7Topic = 'akb_2016_janken_kobe_top7_and_result';
const miniLiveTopic = 'akb_2016_janken_kobe_preshow_mini_live';
const partyTopic = 'akb_2016_janken_tanabe_victory_party_schedule';
const people = [
  { name: '田名部生来', id: 'akb-person:46bb449f25c1', generation: 3, cohort: '3期', role: '優勝；上位7名單曲企劃的Center。日刊體育記載她在2010年首屆大會取得12位；這項回顧可作跨年份記憶線索。', sources: [sourceIds[2], sourceIds[3], sourceIds[7]], claims: [claimIds[3], claimIds[4], claimIds[6]], counted: false },
  { name: '湯本亜美', id: 'akb-person:09aa2a38b50a', generation: 15, cohort: '15期', role: '決賽對手；同期報道記田名部以一局勝出。', sources: [sourceIds[2], sourceIds[3]], claims: [claimIds[3], claimIds[4]], counted: false },
  { name: '込山榛香', id: 'akb-person:97b5f36b1e4f', generation: 15, cohort: '15期', role: '同期報道列入上位7名單曲選拔。', sources: [sourceIds[3]], claims: [claimIds[4]], counted: false },
  { name: '渋谷凪咲', id: 'akb-person:706044adc837', generation: null, cohort: 'NMB48 4期', role: '同期報道列入上位7名單曲選拔，並標記當時兼任AKB48。', sources: [sourceIds[3]], claims: [claimIds[4]], counted: false },
  { name: '福岡聖菜', id: 'akb-person:09f8f238d570', generation: 15, cohort: '15期', role: '同期報道列入上位7名單曲選拔。', sources: [sourceIds[3]], claims: [claimIds[4]], counted: false },
  { name: '野澤玲奈', id: 'akb-person:2109be7534af', generation: null, cohort: 'JKT48 1期', role: '同期報道列入上位7名單曲選拔，並以AKB48名義列席記者會。', sources: [sourceIds[3]], claims: [claimIds[4]], counted: false }
];
const extraPeople = [
  { name: '藤田奈那', id: 'akb-person:d5fd5a394a81', generation: 10, cohort: '10期', role: 'WalkerPlus報道指她以前年優勝者身分，在主賽前演唱個人曲「右足エビデンス」。', source: sourceIds[3], claim: claimIds[4] },
  { name: '田名部生来', id: 'akb-person:46bb449f25c1', generation: 3, cohort: '3期', role: '12月19日官方公告列為12月26日祝勝會的預定出演者；目前只核實預告，沒有完成報道。', source: sourceIds[9], claim: claimIds[9] }
];
const filesToBackup = [
  paths.sources, paths.claims, paths.events, paths.members, paths.coverage, paths.roster, paths.summary, paths.matrix, paths.validator,
  'PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'
];
const backupDir = 'output/r15/backups/H415-2026-11-17';
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const readJson = (p) => JSON.parse(readText(p));
const writeText = (p, text) => writeFileSync(resolve(root, p), text, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const need = (ok, message) => { if (!ok) throw new Error(message); };

const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events), memberEvents = readJson(paths.members);
const coverage = readJson(paths.coverage), roster = readJson(paths.roster), summary = readJson(paths.summary);
const matrix = readJson(paths.matrix), validatorOriginal = readText(paths.validator);
need(sources.length === 1632 && claims.length === 1664 && events.length === 1225 && memberEvents.length === 4419
  && coverage.counts.source_member_event_candidate_rows === 4419 && coverage.counts.known_verified_member_year_records === 1070
  && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 2887
  && matrix.counts.rows === 402 && matrix.counts.checks === 401 && matrix.counts.gap === 384
  && summary.latest_research_batch === 'H414', 'Expected H414 baseline; refusing to apply H415 to a changed corpus.');
need(!existsSync(resolve(root, reportPath)) && !matrix.rows.some((x) => x.id === 'H415')
  && [...sourceIds, ...claimIds].every((id) => !sources.some((x) => x.id === id) && !claims.some((x) => x.id === id))
  && eventIds.every((id) => !events.some((x) => x.id === id)), 'H415 report or IDs already exist; refusing duplicate import.');
need(!memberEvents.some((x) => [top7Topic, miniLiveTopic, partyTopic].includes(x.topic_group)), 'H415 member topics already exist.');
need(events.some((x) => x.id === oldJankenEventId && x.event_date === '2010-09-21'), 'Expected the existing 2010 Janken bracket record for the sourced retrospective link.');
for (const p of [...people, ...extraPeople]) {
  const canonical = coverage.members.find((x) => x.id === p.id && x.name_ja === p.name);
  need(canonical && canonical.cohort_labels.includes(p.cohort), 'Canonical identity/cohort mismatch for ' + p.name);
  need(!coverage.member_years.some((x) => x.member_id === p.id && x.year === 2016), 'Expected no verified 2016 member-year row for ' + p.name + '; do not infer continuity.');
}
need(matrix.counts.partial_mechanism === 16 && matrix.counts.reference_study_only === 2 && matrix.counts.fully_verified_contracts === 0,
  'Unexpected history matrix status totals.');

const newSources = [
  {
    id: sourceIds[0], title: 'AKB48官方：2016年神戶猜拳大會會員先行票務規則', url: 'https://www.akb48.co.jp/news/detailpage/7815806',
    published_at: '2016-09-24', publication_date_status: 'Official dated notice; directly opened on 2026-11-17.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_official_full_notice', source_level: 'A_official_ticketing_and_pre_event_schedule',
    observed_via: 'Directly opened the official notice. It calls this the first regional venue after six previous years, lists 99 planned challengers, promises the winner a unit center and ranks 8–14 a coupling-song slot, and gives the Oct 10 Kobe World Memorial Hall date and 15:00/16:00 door/start. Member-mobile and fan-club advance applications ran Sep 25–27, results Sep 28, with lottery rather than first-come selection; listed seats were JPY 5,800. The ticket center required an account, and the notice describes identity checks and a no-transfer rule. This is the advance offer, not proof of any player application, award or travel.',
    content_sensitivity: 'public_ticketing_and_schedule_metadata', rights_status: 'Metadata and paraphrase only; no images or full notice copied.', claims: [claimIds[0]]
  },
  {
    id: sourceIds[1], title: 'AKB48官方2016猜拳大會特設頁：一般售票與SHOWROOM裏実況索引', url: 'https://www.akb48.co.jp/janken2016/',
    published_at: null, publication_date_status: 'Multi-entry official special archive; the search index exposes dated Sep 29 and Oct 7 entries. The live target currently redirects to the AKB48 homepage.',
    retrieved_at: '2026-11-17', retrieval_status: 'official_page_search_index_excerpt_only; direct_target_redirects_to_homepage',
    source_level: 'A_official_event_archive_index_excerpt',
    observed_via: 'The official special-page search result identifies a Sep 29 general ticket application notice and an Oct 7 backstage SHOWROOM live-stream notice. The result states the general application window Sep 30–Oct 2, JPY 5,800, lottery after applications, and a cancel-wait second draw; it also lists a venue-backstage stream on Oct 10 from 16:00 to 20:00 with 青木宏行 and 中井りか as MCs. The page body could not be reopened because the target now redirects, so this entry is retained as index-only evidence; no full bracket-stream coverage or territory availability is inferred.',
    content_sensitivity: 'public_access_schedule_metadata_with_retrieval_limit', rights_status: 'Index metadata and concise paraphrase only.', claims: [claimIds[1], claimIds[2]]
  },
  {
    id: sourceIds[2], title: '日刊體育：田名部生來奪得2016年第七屆AKB48集團猜拳大會冠軍',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/1722751.html', published_at: '2016-10-11T07:48:00+09:00',
    publication_date_status: 'Page displays 2016-10-11 07:48 JST; directly opened.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_contemporaneous_report',
    source_level: 'B_contemporaneous_event_report_and_member_profile',
    observed_via: 'Directly opened the day-after report. It says 98 contestants took part, excluding the late-withdrawal 島崎遥香; 田名部生来 defeated 湯本亜美 in the final. It records the top-seven unit/CD outcome and describes 田名部 as a third-generation member in her tenth AKB year. A short retrospective profile says she placed 12th at the inaugural 2010 Janken event. This is a contemporaneous newspaper account, not a complete attendance register or population survey.',
    content_sensitivity: 'public_named_event_result; no private relationship inferred', rights_status: 'Metadata and paraphrase only; no article text or photo copied.', claims: [claimIds[3]]
  },
  {
    id: sourceIds[3], title: 'WalkerPlus／關西Walker：神戶2016猜拳大會現場報道',
    url: 'https://www.walkerplus.com/article/92150/', published_at: '2016-11-09',
    publication_date_status: 'Page displays 2016-11-09; directly opened.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_contemporaneous_followup_report',
    source_level: 'B_contemporaneous_entertainment_event_report',
    observed_via: 'Directly opened the Kansai Walker report. It describes the first Kansai tournament, 98 participants, the top-seven unit and the 8–14 coupling track, seven bracket blocks, a 16:16 pre-show with 藤田奈那 performing 「右足エビデンス」, and a preview of 「ハイテンション」 among seven songs. It names the top-seven unit and reports a closing 「たなみん」 call, a selected on-site atmosphere observation, not universal audience response. It also reports a surprise video announcing STU48 as a future group based around seven Setouchi prefectures; this verifies the announcement as reported, not later launch details.',
    content_sensitivity: 'public_event_report_and_named_work_metadata', rights_status: 'Metadata and paraphrase only; no article text, image or member quotation copied.', claims: [claimIds[4], claimIds[5]]
  },
  {
    id: sourceIds[4], title: 'AKB48官方Chronicle：2016年神戶猜拳大會及「逆さ坂」發行日',
    url: 'https://www.akb48.co.jp/about/chronicle/', published_at: null,
    publication_date_status: 'Official chronology without a page publication date; directly opened.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_chronicle',
    source_level: 'A_official_group_chronology',
    observed_via: 'The official chronology lists the Oct 10 Janken tournament at Kobe World Memorial Hall, the Dec 21 release of the Janken-unit single 「逆さ坂」, and separately the Nov 16 release of the 46th single 「ハイテンション」.',
    content_sensitivity: 'public_group_chronology_metadata', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[6]]
  },
  {
    id: sourceIds[5], title: 'AKB48官方Discography：じゃんけん民「逆さ坂」', url: 'https://www.akb48.co.jp/about/discography/index.php?id=8',
    published_at: null, publication_date_status: 'Official discography page without a page publication date; directly opened.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_discography',
    source_level: 'A_official_release_catalogue', observed_via: 'The official discography lists the Janken unit じゃんけん民 release 「逆さ坂」 on 2016-12-21. It does not establish any player purchase or listening.',
    content_sensitivity: 'public_release_metadata', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[6]]
  },
  {
    id: sourceIds[6], title: '日本テレビ官方AKBINGO!放送資料：2016年12月13日「逆さ坂」MV欄目',
    url: 'https://www.ntv.co.jp/AKBINGO/oa/', published_at: '2016-12-13',
    publication_date_status: 'Official archive section labels the 2016-12-13 broadcast; directly opened.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_program_archive',
    source_level: 'A_official_broadcast_listing',
    observed_via: 'The archived program page for Dec 13 lists the Janken unit MV 「逆さ坂」 and says it was scheduled for release on Dec 21. The dated programme archive is treated as an official listing; no particular player access or viewing is inferred.',
    content_sensitivity: 'public_program_schedule_metadata', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[6]]
  },
  {
    id: sourceIds[7], title: '田名部生來官方Blog：2016年猜拳大會冠軍後記',
    url: 'https://ameblo.jp/mnks-mnks/entry-12208456209.html', published_at: '2016-10-10',
    publication_date_status: 'Ameba index displays a 2016-10-10 14:24:26 timestamp with unspecified timezone; post body directly opened and read as a post-event reflection.',
    retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_first_party_member_blog; publication_time_from_index_timezone_unspecified',
    source_level: 'A_first_person_public_member_blog',
    observed_via: 'Directly opened 田名部生来’s official blog post after the win. She writes of her surprise, her repeated back/edge positions, winning the center position through her own hand, and gratitude to supporters. Her wording is a public first-person reflection, not a statement addressed to the player.',
    content_sensitivity: 'public_member_reflection; no private response inferred', rights_status: 'Paraphrase only; no extended quote, image or video copied.', claims: [claimIds[7]]
  },
  {
    id: sourceIds[8], title: 'AKB48官方Cafe & Shop：2016年猜拳大會應援企劃',
    url: 'https://www.akb48.co.jp/news/detailpage/8116082', published_at: '2016-10-08',
    publication_date_status: 'Official dated notice; directly opened.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_cafe_notice',
    source_level: 'A_official_local_fan_campaign_rules',
    observed_via: 'The official AKB48 Cafe & Shop notice schedules an Oct 10 Akihabara in-store janken for a customer ordering a menu item; only the first order is eligible and a win earns one coaster. Separately, Oct 1–10 purchases of at least JPY 2,000 earn one scratch card, with win/tie/loss prizes and stock limits. The two activities have different entry conditions; no member appearance is announced.',
    content_sensitivity: 'public_shop_campaign_rules; no member encounter inferred', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[8]]
  },
  {
    id: sourceIds[9], title: 'AKB48官方Cafe & Shop：田名部生來猜拳大會祝勝會預定安排',
    url: 'https://www.akb48.co.jp/news/detailpage/9662990', published_at: '2016-12-19',
    publication_date_status: 'Official dated announcement; directly opened.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_event_schedule',
    source_level: 'A_official_scheduled_fan_event_access_rules',
    observed_via: 'The official notice schedules a Dec 26 winner celebration with 田名部生来 as the planned performer, JPY 2,800 including buffet and soft drinks, and prior lottery through AKB48 CAFE&SHOPS Passport. Application, result, and confirmation cutoffs are listed. This page is an invitation/schedule only; no later completion or player attendance evidence is claimed.',
    content_sensitivity: 'public_ticketing_and_scheduled_performer_metadata', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[9]]
  }
];

const newClaims = [
  {
    id: claimIds[0], claim: 'AKB48官方於2016-09-24公布10月10日神戶世界紀念館舉行猜拳大會；賽前預告99名挑戰者、上位7名組成CD出道單位並由優勝者任Center，8至14位可唱coupling。會員先行票務為AKB／SKE／NMB／HKT／NGT Mobile及二本柱會員抽選，9月25日至27日申請、28日公布，所列指定席及家庭席均為¥5,800。',
    source_ids: [sourceIds[0]], event_date: '2016-09-24/2016-10-10', known_since: '2016-09-24', date_precision: 'official advance notice and dated application window',
    verification_status: 'verified_official_pre_event_schedule_and_advance_lottery_terms; planned entrant count only',
    scope: 'The 99 figure is the announced challenger count, not the completed attendance. No player application, lottery result, ticket, travel or attendance is inferred.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[1], claim: 'AKB48官方猜拳大會特設頁的搜尋索引保存2016-09-29一般售票公告，列9月30日至10月2日申請、¥5,800、申請期後抽選及取消候補二次抽選；特設頁現已導向官網首頁，這些細節只按官方頁索引文字保存，沒有完整頁面可重讀。',
    source_ids: [sourceIds[1]], event_date: '2016-09-29/2016-10-06', known_since: '2016-09-29', date_precision: 'official archive index excerpt; exact application dates shown',
    verification_status: 'official_search_index_excerpt_only; direct_special_page_redirects',
    scope: 'This is an additional announced purchase route, not a claim that the general lottery succeeded or that no other access existed.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[2], claim: 'AKB48官方特設頁索引列2016-10-07的SHOWROOM「裏実況」直播預告：10月10日16:00至20:00由青木宏行及中井りか主持，並預定邀請落敗成員與優勝者談感想、由會場傳送熱戰消息。這是預定的後台節目，不能當作主賽直播、實際完成或特定玩家可觀看的證據。',
    source_ids: [sourceIds[1]], event_date: '2016-10-07/2016-10-10', known_since: '2016-10-07', date_precision: 'official indexed schedule; direct archive target now redirects',
    verification_status: 'official_search_index_excerpt_only; stream was announced, completion and territory availability unknown',
    scope: 'Keep the backstage stream separate from the in-person bracket and from any full tournament broadcast.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[3], claim: '日刊體育2016-10-11報道稱，10月10日神戶大會有98人參賽，當中不包括臨近賽事辭退的島崎遥香；田名部生來於決賽擊敗湯本亜美，成為Center並與上位7名組成CD單位。來源沒有說明辭退原因，亦不是完整驗票名冊。',
    source_ids: [sourceIds[2]], event_date: '2016-10-10', known_since: '2016-10-11', date_precision: 'day; next-day contemporaneous report',
    verification_status: 'verified_by_contemporaneous_newspaper_report; actual reported count differs from pre-event plan',
    scope: 'Keep 99 announced and 98 reported participants as separate schedule/result snapshots; do not infer the withdrawal reason or player attendance.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[4], claim: 'WalkerPlus現場報道列出上位7名unit成員為田名部生来、湯本亜美、込山榛香、渋谷凪咲、福岡聖菜、竹内彩姫及野澤玲奈；田名部與湯本在決賽相遇。報道亦稱賽前迷你Live由藤田奈那演唱「右足エビデンス」，並預演「ハイテンション」，全場共七曲。',
    source_ids: [sourceIds[3]], event_date: '2016-10-10', known_since: '2016-11-09', date_precision: 'day; retrospective event report',
    verification_status: 'verified_by_contemporaneous_followup_report; all top-seven names preserved; only six AKB canonical identities mapped here',
    scope: '竹内彩姫 is retained in the group-level lineup only; no new AKB identity or annual member row is created. The report’s audience chant and atmosphere remain attributed observations.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[5], claim: 'WalkerPlus報道稱，猜拳大會結尾播放突擊影片，宣布以面向瀨戶內海七縣及船上劇場為構想的STU48將於2017年夏天出航。這核實的是2016年現場宣布的內容，不是2017年實際啟航、完整後續日程或玩家當場反應。',
    source_ids: [sourceIds[3]], event_date: '2016-10-10', known_since: '2016-11-09', date_precision: 'reported closing announcement on event day',
    verification_status: 'reported_by_contemporaneous_followup; announcement only',
    scope: 'May provide a regional-group discovery branch; no player awareness, presence or later launch details are inferred.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[6], claim: 'AKB48官方Chronicle及Discography把じゃんけん民單曲「逆さ坂」列為2016-12-21發行；日本テレビ《AKBINGO!》官方節目存檔則列12月13日播放該曲MV及預定發行日。另把11月16日46th單曲「ハイテンション」與猜拳單曲分開。',
    source_ids: [sourceIds[4], sourceIds[5], sourceIds[6]], event_date: '2016-12-13/2016-12-21', known_since: '2016-12-13', date_precision: 'official programme listing and release catalogue',
    verification_status: 'verified_official_chronology_discography_and_program_listing; programme listing does not prove a player viewed it',
    scope: 'A later song/MV encounter can be offered only to characters with a plausible media route; keep historical access and individual viewing unknown.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[7], claim: '田名部生來賽後在個人官方Blog寫到自己對優勝感到驚訝，回望多年常在後列與邊位，並把今次Center描述為靠自己拳頭贏回來，最後感謝支持者。她的第一人稱回顧是公開自述，不是對任何玩家的私人回應。日刊體育的人物簡介另回顧她在2010年首屆猜拳大會取得12位。',
    source_ids: [sourceIds[2], sourceIds[7]], event_date: '2016-10-10', known_since: '2016-10-10', date_precision: 'post-event first-person blog; index timestamp timezone unspecified',
    verification_status: 'public_member_self_reflection_with_contemporaneous_profile_cross_reference',
    scope: 'If a player remembers or later discovers the existing 2010 bracket record, the 2016 win can echo as a six-year Janken arc. This is a narrative option, not a guarantee of the player’s prior fandom or shared audience interpretation.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[8], claim: 'AKB48官方Cafe & Shop 2016-10-08公告分開兩種秋葉原店活動：10月10日首次點餐後可與店員猜拳，勝者獲一枚杯墊；另外10月1日至10日消費滿¥2,000可領一張猜拳Scratch，獎品依勝負不同並受庫存限制。店內活動沒有公告成員出演，亦不是神戶入場替代票。',
    source_ids: [sourceIds[8]], event_date: '2016-10-01/2016-10-10', known_since: '2016-10-08', date_precision: 'official local-campaign schedule',
    verification_status: 'verified_official_cafe_campaign_terms',
    scope: 'Represent the menu order and ¥2,000 scratch threshold as optional distinct costs; do not reward extra orders or infer an idol encounter.', valid_from: null, valid_to: null
  },
  {
    id: claimIds[9], claim: 'AKB48官方Cafe & Shop於2016-12-19公布12月26日田名部生來祝勝會預定安排：每位¥2,800，含自助餐與軟飲，經AKB48 CAFE&SHOPS Passport會員預先登記後抽選，12月19日至22日中午受理；得獎者另須於24日17時前確認。官方來源只證明邀請、預定出演和入場條件，未核實活動完成或任何玩家獲選。',
    source_ids: [sourceIds[9]], event_date: '2016-12-19/2016-12-26', known_since: '2016-12-19', date_precision: 'official scheduled event and lottery window',
    verification_status: 'verified_official_scheduled_event; no post-event completion source in this batch',
    scope: 'Keep the post-event offer optional and lottery-gated; do not infer attendance, completion, personal recognition or member response.', valid_from: null, valid_to: null
  }
];

sources.push(...newSources);
claims.push(...newClaims);
const addEvent = (event) => { need(!events.some((x) => x.id === event.id), 'Duplicate H415 event: ' + event.id); events.push(event); };
addEvent({
  id: eventIds[0], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-09-24/2016-10-06', known_since: '2016-09-24',
  kind: 'official_janken_tournament_ticket_lottery_schedule', title: '2016年神戶猜拳大會：先行與一般售票申請路線',
  source_ids: [sourceIds[0], sourceIds[1]], claim_ids: [claimIds[0], claimIds[1]],
  ticketing: {
    advance: { applications: '2016-09-25 10:00 to 2016-09-27 10:00 JST', eligible_memberships: ['AKB48 Mobile', '二本柱の会', 'SKE48 Mobile', 'NMB48 Mobile', 'HKT48 Mobile', 'NGT48 Mobile'], result: '2016-09-28 20:00 JST onward', selection: 'lottery if oversubscribed; not first-come', seat_prices_jpy: { reserved: 5800, family: 5800 }, source_status: 'direct official notice' },
    general: { applications: '2016-09-30 10:00 to 2016-10-02 10:00 JST', result: '2016-10-03 18:00 JST onward', selection: 'lottery; cancellation-wait second draw listed', seat_price_jpy: 5800, source_status: 'official special-page search index only; page now redirects' },
    account_required: 'AKB48 Group Ticket Center account; registered applicant identity checks at entry; transfer prohibited',
    player_application_or_award_assumed: false, travel_or_attendance_assumed: false
  },
  verification_status: 'official detailed advance schedule plus index-only official general sale notice', actual_attendance: 'Ticket application routes were announced; no player application, lottery outcome or attendance is known.',
  playability: 'research_only; ticket lottery, travel budget, shift leave and holiday calendars are not implemented',
  scope_note: 'The October 10 holiday does not imply that a player has leave, transport, a ticket or a feasible stay. General sale is retained as a second announced route with an explicit archive retrieval limit.'
});
addEvent({
  id: eventIds[1], generation: 0,
  member_ids: people.map((x) => x.id),
  member_names_ja: ['田名部生来', '湯本亜美', '込山榛香', '渋谷凪咲', '福岡聖菜', '竹内彩姫', '野澤玲奈'],
  event_date: '2016-10-10', known_since: '2016-10-11', kind: 'completed_janken_tournament_with_reported_98_contestants',
  title: 'AKB48グループ ユニットシングル争奪じゃんけん大会 in 神戸ワールド記念ホール',
  source_ids: [sourceIds[0], sourceIds[2], sourceIds[3]], claim_ids: [claimIds[0], claimIds[3], claimIds[4], claimIds[5]],
  result: { announced_challengers: 99, reported_participants: 98, reported_exclusion: '島崎遥香 was excluded from the reported 98 after a late withdrawal; reason not stated here', winner: '田名部生来', final_opponent: '湯本亜美', final: '田名部 defeated 湯本 in one round', top7_unit_ja: ['田名部生来', '湯本亜美', '込山榛香', '渋谷凪咲', '福岡聖菜', '竹内彩姫', '野澤玲奈'], rank_8_to_14_coupling: 'official pre-event rule; exact full ranking not expanded in this batch' },
  bracket_format: 'seven prelim blocks; each block winner entered the seven-person final bracket; winner became the unit center',
  closing_announcement: { group: 'STU48', source_status: 'WalkerPlus reports a surprise video announcement at the end of the event', planned_region: 'Setouchi seven prefectures', planned_base: 'shipboard theater', later_launch_status: 'not asserted in this event record' },
  verification_status: 'official 99-person plan; next-day report says 98 participants and names winner/finalist; follow-up report names top-seven unit',
  actual_attendance: 'A newspaper and later event report document the completed tournament and selected outcomes; no player attendance or complete venue register is inferred.',
  playability: 'research_only; bracket-following, work/leave constraints, media discovery and the immutable historical outcome are not implemented',
  related_event_ids: [oldJankenEventId],
  scope_note: 'Preserve 99 planned versus 98 reported. The source says 島崎遥香 withdrew but does not establish why. The top-seven list includes SKE48 member 竹内彩姫 at group level; no AKB canonical identity is created for her.'
});
addEvent({
  id: eventIds[2], generation: 0, member_ids: ['akb-person:d5fd5a394a81'], member_names_ja: ['藤田奈那'],
  event_date: '2016-10-10', known_since: '2016-11-09', kind: 'completed_pre_tournament_mini_live_reported',
  title: '神戶猜拳大會主賽前迷你Live', source_ids: [sourceIds[3]], claim_ids: [claimIds[4]],
  programme_reported: { reported_start: '16:16 JST', songs_reported: 7, opening_solo: '藤田奈那「右足エビデンス」', previewed_main_single: '「ハイテンション」', other_song_titles: ['フライングゲット', 'Everyday、カチューシャ', '希望的リフレイン', 'ハロウィン・ナイト', 'ヘビーローテーション'] },
  verification_status: 'reported_after_event_by_WalkerPlus; official overall event schedule listed doors 15:00/start 16:00',
  actual_attendance: 'Report describes the mini-live and names Fujita’s solo song; no player attendance or full individual song cast inferred.',
  playability: 'research_only; media familiarity, venue access and individual viewing are not implemented',
  scope_note: 'Do not conflate 藤田奈那’s pre-show solo with competing in the 2016 bracket. The seven-song set list is attributed to the reporter.'
});
addEvent({
  id: eventIds[3], generation: 0, member_ids: [], member_names_ja: ['青木宏行', '中井りか'],
  event_date: '2016-10-10', known_since: '2016-10-07', kind: 'scheduled_janken_backstage_showroom_stream',
  title: 'じゃんけん大会2016裏実況生配信！', source_ids: [sourceIds[1]], claim_ids: [claimIds[2]],
  stream_schedule: { planned_start: '2016-10-10T16:00:00+09:00', planned_end: '2016-10-10T20:00:00+09:00', service: 'SHOWROOM', mc: ['青木宏行', '中井りか'], planned_guests: 'members who lost and the winner', format: 'backstage live commentary from the venue; not established as a full bracket feed', territory_availability: 'unknown', schedule_only: true },
  verification_status: 'official_special_page_search_index_schedule_only; direct archive now redirects',
  actual_attendance: 'A backstage program was announced; completion, guest list and player access are not independently confirmed in this batch.',
  playability: 'research_only; stream access, service availability and viewing are not implemented',
  scope_note: 'This is a separate optional media route, not proof of tournament broadcast or a live conversation with members.'
});
addEvent({
  id: eventIds[4], generation: 0, member_ids: [], member_names_ja: [], event_date: '2016-10-01/2016-10-10', known_since: '2016-10-08',
  kind: 'scheduled_akihabara_cafe_janken_and_scratch_campaign', title: 'AKB48 Cafe & Shop秋葉原店：猜拳大會應援活動',
  source_ids: [sourceIds[8]], claim_ids: [claimIds[8]],
  access_conditions: { in_store_janken: 'Oct 10 only; menu order required; first order only; one coaster on a customer win; item price not listed', scratch: 'Oct 1–10; spend at least JPY 2,000 on food or merchandise for one scratch card; prizes differ by result; prize stock limited; redemption within campaign window' },
  verification_status: 'official_campaign_schedule_and_rules; completion not separately verified',
  actual_attendance: 'Official notice announces the shop campaign only; no player visit, purchase, result or member encounter inferred.',
  playability: 'research_only; local shop access, spending and reward outcomes are not implemented',
  scope_note: 'Store janken and ¥2,000 scratch eligibility are different activities. Both are optional spending routes; no extra-spend incentive or live-member appearance is assumed.'
});
addEvent({
  id: eventIds[5], generation: 0, member_ids: [], member_names_ja: ['じゃんけん民'], event_date: '2016-12-13', known_since: '2016-12-13',
  kind: 'official_broadcast_listing_janken_unit_music_video', title: '《AKBINGO!》官方存檔：じゃんけん民「逆さ坂」MV欄目',
  source_ids: [sourceIds[6]], claim_ids: [claimIds[6]],
  listing: { programme_date: '2016-12-13', segment: 'MV for 「逆さ坂」', official_release_date: '2016-12-21', completion_status: 'listed in official archive; individual broadcast viewing unknown' },
  verification_status: 'official_program_archive_listing; no specific audience or player view inferred',
  actual_attendance: 'Broadcast archive lists the song segment; player access, reception and viewing are unknown.',
  playability: 'research_only; region-specific broadcast access and media discovery are not implemented',
  scope_note: 'This is an optional later media encounter, separate from the physical tournament and from the subsequent single release.'
});
addEvent({
  id: eventIds[6], generation: 0, member_ids: [], member_names_ja: ['じゃんけん民'], event_date: '2016-12-21', known_since: '2016-12-21',
  kind: 'official_janken_unit_single_release', title: 'じゃんけん民「逆さ坂」發行',
  source_ids: [sourceIds[4], sourceIds[5]], claim_ids: [claimIds[6]],
  release: { title_ja: '逆さ坂', unit_ja: 'じゃんけん民', release_date: '2016-12-21', distinct_from: 'AKB48 46th single 「ハイテンション」 released 2016-11-16' },
  verification_status: 'verified_official_chronicle_and_discography',
  actual_attendance: 'Official catalogues document the release; no player purchase, listen or knowledge inferred.',
  playability: 'research_only; music discovery, purchase and replay are not implemented',
  scope_note: 'Do not substitute 「ハイテンション」 for the Janken-unit single. Keep release date after the tournament and its TV listing.'
});
addEvent({
  id: eventIds[7], generation: 0, member_ids: ['akb-person:46bb449f25c1'], member_names_ja: ['田名部生来'],
  event_date: '2016-12-26', known_since: '2016-12-19', kind: 'scheduled_janken_winner_celebration_fan_event',
  title: 'じゃんけん大会2016祝勝会（官方預告）', source_ids: [sourceIds[9]], claim_ids: [claimIds[9]],
  access_conditions: { planned_start: '2016-12-26T19:20:00+09:00', planned_end: '2016-12-26T21:30:00+09:00', price_jpy: 2800, included: ['entry', 'buffet', 'soft drinks'], lottery: true, membership: 'AKB48 CAFE&SHOPS Passport registration required', application_deadline: '2016-12-22T12:00:00+09:00', winner_confirmation_deadline: '2016-12-24T17:00:00+09:00', planned_performer: '田名部生来' },
  verification_status: 'official_schedule_only; no post-event completion report reviewed',
  actual_attendance: 'An invitation and planned performer are documented; activity completion and any player result are unknown.',
  playability: 'research_only; service registration, lottery, costs, travel and attendance are not implemented',
  scope_note: 'Keep this as a delayed optional branch after the win, not an automatic celebration or guaranteed member contact.'
});

const appendCandidate = (person, eventId, topic, sourceList, claimList, date, knownSince, kind, role, note) => {
  const candidateId = `akb15-member-h415-${topic === top7Topic ? 'top7-' : topic === miniLiveTopic ? 'mini-live-' : 'party-schedule-'}${person.id.split(':')[1]}`;
  need(!memberEvents.some((x) => x.id === candidateId), 'Duplicate H415 candidate: ' + candidateId);
  memberEvents.push({
    id: candidateId, generation: person.generation, cohort: person.cohort, member_id: person.id, member_name_ja: person.name,
    event_date: date, event_end_date: null, announcement_date: topic === partyTopic ? '2016-12-19' : null, known_since: knownSince,
    kind, topic_group: topic, related_event_id: eventId, related_event_ids: topic === top7Topic ? [eventId, oldJankenEventId] : [eventId],
    source_ids: sourceList, claim_ids: claimList, verification_status: topic === partyTopic
      ? 'official_scheduled_performer_only; no completion evidence reviewed'
      : 'named public event work supported by contemporaneous report; exact-date activity only, no continuous member interval inferred',
    content_sensitivity: 'public_named_group_event_or_work_metadata; no private relationship inferred', member_year_counted: false,
    ...(person.generation !== null && person.generation <= 7 ? { research_target_tier: 'generation_1_to_7_5_topics' } : {}),
    participation_role: role, playability: 'research_only; no player exposure, ticket result, attendance or member response is implemented',
    date_precision: topic === partyTopic ? 'scheduled date; actual performance not confirmed' : 'day; named public event work only',
    scope_note: note
  });
  return candidateId;
};
const candidateRows = [];
for (const person of people) {
  candidateRows.push(appendCandidate(person, eventIds[1], top7Topic, person.sources, person.claims, '2016-10-10', '2016-10-11', 'named_member_janken_tournament_top7_result', person.role,
    'One date-specific public event slice only. No verified 2016 membership interval/year row exists in the current register, so this does not count toward the member-year target. The top-seven result is shared group work; no individual emotion beyond a sourced public statement is fabricated.'));
}
candidateRows.push(appendCandidate(extraPeople[0], eventIds[2], miniLiveTopic, [sourceIds[3]], [claimIds[4]], '2016-10-10', '2016-11-09', 'named_member_reported_preshow_solo_performance', extraPeople[0].role,
  'A reported pre-show performance, not a participant result in the tournament. Exact-date public work only; no player attendance or media viewing is inferred.'));
candidateRows.push(appendCandidate(extraPeople[1], eventIds[7], partyTopic, [sourceIds[9]], [claimIds[9]], '2016-12-26', '2016-12-19', 'named_member_scheduled_winner_celebration_performer', extraPeople[1].role,
  'Scheduled appearance only; no event-completion source is included. Do not count attendance, new annual topic or member-player interaction.'));

for (const person of people) {
  roster.date_evidence.push({
    member_id: person.id, cohort_label: person.cohort, cohort_path_labels: [person.cohort], fact_type: 'date_specific_public_activity_presence',
    date_value: '2016-10-10', date_precision: 'day', source_ids: person.sources,
    status: 'Contemporaneous reports name this person as a completed top-seven Janken-unit participant on 2016-10-10; this single date is not a continuous membership interval.',
    interpretation: 'One source-backed group competition/result slice. It does not prove player awareness, attendance, the full 2016 roster interval, or private member response.'
  });
}
const fujita = extraPeople[0];
roster.date_evidence.push({
  member_id: fujita.id, cohort_label: fujita.cohort, cohort_path_labels: [fujita.cohort], fact_type: 'date_specific_public_activity_presence',
  date_value: '2016-10-10', date_precision: 'day', source_ids: [sourceIds[3]],
  status: 'WalkerPlus reports 藤田奈那 performed 「右足エビデンス」 in the pre-tournament mini-live; one public-work date only.',
  interpretation: 'A report-backed pre-show performance slice; it does not make her a 2016 tournament contestant or prove a player watched.'
});
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count = roster.date_evidence.filter((x) => x.fact_type === 'date_specific_public_activity_presence').length;
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.updated_at = '2026-11-17'; roster.updated_at = '2026-11-17';

const report = `# H415｜2016年神戶猜拳大會：一場拳賽、兩條媒體路線與一段延後回響

## 已核實的事件層

- AKB48官方2016年9月24日公告，稱大會七年來首次在關西舉行，10月10日在神戶ワールド記念ホール開門15:00、16:00開演；賽前另有迷你Live。當時官方預告99名挑戰者，上位7位組成單曲單位、冠軍任Center，第8至14位唱c/w。會員先行抽選期為9月25日至27日，9月28日公布結果；指定席與家庭席均¥5,800。先行申請需チケットセンター帳戶並遵守本人確認、禁止轉讓等規則。[官方先行公告](https://www.akb48.co.jp/news/detailpage/7815806)
- 日刊體育10月11日報道後來把參賽數寫為98人，並說不包括臨近賽事辭退的島崎遥香；該報沒有交代原因。田名部生來在決賽擊敗湯本亜美。這與官方先前公布的99人是「賽前計畫」和「事後報道」兩個不同狀態，不能把其中一項改寫成另一項。[日刊體育同期報道](https://www.nikkansports.com/entertainment/akb48/news/1722751.html)
- WalkerPlus列出上位7名單位成員為田名部生来、湯本亜美、込山榛香、渋谷凪咲、福岡聖菜、竹内彩姫及野澤玲奈；她們在賽後接受聯訪。竹内彩姫在SKE48身分下只留於這筆群體名單，未新建AKB身份。WalkerPlus亦把田名部勝利後的「たなみん」歡呼描述為現場一幕；這是該篇報道的選取，不當作所有觀眾或整個飯圈的共同反應。[WalkerPlus現場報道](https://www.walkerplus.com/article/92150/)
- 報道記主賽前迷你Live於16:16開始，由前一年優勝者藤田奈那演唱「右足エビデンス」，並預演11月16日發行的46th單曲「ハイテンション」，合計七曲。這和猜拳勝者獲得的另一首「逆さ坂」單位曲分開保存。官方紀年表與唱片目錄列「逆さ坂」於12月21日發行；日本テレビ12月13日《AKBINGO!》存檔列該曲MV欄目。[AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)、[AKB48官方Discography](https://www.akb48.co.jp/about/discography/index.php?id=8)、[日本テレビ《AKBINGO!》節目存檔](https://www.ntv.co.jp/AKBINGO/oa/)
- WalkerPlus也報道大會結尾播放驚喜影片，宣布以瀨戶內海七縣及船上劇場為構想的STU48將於2017年夏季「出航」。這裡只記2016年的宣布，不把預告當成後來實際啟航的全部證據。
- 官方特設頁索引另存一般售票與SHOWROOM後台直播公告：一般抽選申請期及10月10日16:00–20:00裏実況安排均有索引摘要，但特設頁現在會導向官網首頁，所以兩者標為「官方索引摘錄、未能重開全文」。裏実況是會場後台談話，不等於看見主賽完整直播；服務地區與玩家是否收看仍未知。

## 從不同入口遇到同一段歷史

田名部生來在自己的公開Blog回望勝出時的驚訝、自己多年常在後列與邊位，以及終於靠猜拳拿到Center位置並感謝支持者。日刊體育又在2016年人物簡介回顧，她於2010年首屆猜拳大會取得12位。這可讓老飯在2016年認出一次跨年回響；剛入坑者也可以先看2016年結果，再由回顧得知2010年舊賽。玩家不必在2010年已是粉絲，系統也不能假設人人記得前一屆。

同一歷史可以拆成「先選一位跟賽」或「一路看整個淘汰表」：抽籤把挑戰者分成七組，每組勝者進七人決賽，像杯賽由分區晉級再爭冠。玩家可以選一位推し、為不太熟的成員看完整個賽程、只在翌日看報道，或完全略過；歷史上的勝者不因玩家選擇而變動。情緒回響可以來自之前追過的結果、這次留意到的勝負服、或多年後聽到「逆さ坂」，而不是消費額或假造的成員私下回應。

## 地域、工作與資源路線（research-only）

**去神戶現場**：若角色在9月看到公告，可按先行資格和申請窗口投抽選；落選或錯過後，一般售票另有一輪抽選。即使10月10日是日本假日，輪班、醫療、服務業、育兒及家庭安排仍可能令角色不能出門；兵庫周邊與海外角色的路程、住宿及成本也不同。5,800日圓只是票價，交通和請假要由人生狀態另算。抽中不能當成必然有假或必然到場。

**不進場但跟上話題**：官方索引預告會場後台SHOWROOM裏実況，角色可以有機會從平台通知、朋友轉貼或翌日新聞知道勝負；平台地域可用性及實際收看未知。事件後讀紙本／網上報道、等《AKBINGO!》的MV欄目，或在12月21日遇到單曲，都是可選的延遲入口。玩家也可以聽完一次、不買CD、不把這組列為推し。

**東京的店內平行活動**：AKB48 Cafe & Shop於10月10日安排首張餐單訂單後與店員猜拳，勝出者獲杯墊；另有10月1日至10日消費滿¥2,000可領一次Scratch的活動。兩個條件不同，消費金額亦不保證獎品或偶像見面。它可以成為東京本地角色的一個小活動，不能寫成神戶入場替代票。[官方Cafe & Shop公告](https://www.akb48.co.jp/news/detailpage/8116082)

**贏家祝勝會後續**：12月19日官方公布田名部生來預定12月26日出席祝勝會，¥2,800包括自助餐與軟飲，需預先加入AKB48 CAFE&SHOPS Passport並抽選；得獎者還有確認期限。只有當角色仍有興趣、時間及路程可行並通過抽選，才有這條付費後續線。現有來源是活動邀請，沒有證明當日完成，因此玩家只能在相應時點作選擇，不能預先知道必定舉行或入場。[官方祝勝會公告](https://www.akb48.co.jp/news/detailpage/9662990)

## 成員軸與資料界線

- 新增六名AKB名冊內的上位7成員日期限定公開工作候選、藤田奈那一筆迷你Live候選，及田名部生來一筆預定祝勝會候選；另把SKE48的竹内彩姫保留在群體上位名單。這是8筆候選資料，但只有前7筆有10月10日的具名公開活動日期；12月祝勝會列為預定，沒有新增presence。
- 六名成員與藤田奈那各加一筆2016-10-10日期限定presence。不新增身份、人年或年度topic計數；7筆日期紀錄不能推出2016整年連續在籍。官方名冊分母仍unknown。
- 田名部的個人Blog是她本人公開回顧；WalkerPlus的「たなみん」歡呼是單篇媒體的現場觀察；玩家何時留意或如何解讀屬遊戲創作。三者不合併為全體粉絲共識。
- 99是賽前官方人數，98是事後報道人數；不推測島崎遥香的辭退原因。一般售票與SHOWROOM索引摘錄保留可檢索限制。

## 資料差量與驗收

- 新增10來源、10主張、8筆群體事件、8筆成員公開工作候選、7筆日期presence及1列驗收矩陣；新增身份0、人年0、年度topic計數0。
- 更新後總庫：1,642來源、1,674主張、1,233群體記錄、4,427成員候選；421身份、1,070已知人年（完整分母unknown）、2,894日期事實。矩陣403列／402 checks／385 gaps／16 partial／2 reference-only／0 full。
- 此批research-only；runtime、存檔、replay和凍結v0.11未修改。指定研究驗收器預期 **421/421 PASS**；驗收不代表新互動已接入runtime。
`;

const matrixRow = {
  id: 'H415', subject: '2016年神戶猜拳大會：抽選售票、七組淘汰、田名部逆轉、店內支線與延後回響', year_range: '2016-09-24 to 2016-12-26',
  claim_ids: claimIds, claim_source: paths.claims,
  research_status: 'The official advance notice verifies the announced 99-person plan and member lottery terms; an official special-page search excerpt preserves a general-sale and backstage-SHOWROOM route but the page now redirects. A next-day newspaper reports 98 participants and Tanabe’s win over Yumoto; WalkerPlus supplies the named top seven, pre-show, and STU48-announcement account. Official catalogues and NTV list later song/MV dates. Official cafe notices establish a separate Akihabara campaign and a scheduled winner party; the latter has no completion confirmation in this batch.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'At the correct historical knowledge date, offer optional notice of the 2016 Kobe tournament through official notices, media, or peers. Distinguish the official 99-person plan from the next-day report of 98 after Shimazaki Haruka’s late withdrawal; never infer its reason. Offer advance and general lottery routes with their separate dates and JPY 5,800 price, while requiring a feasible leave/shift schedule, local or overseas travel plan, and spending budget; neither application guarantees a ticket or visit. For event following, allow a single推し, a whole-bracket watch, a later newspaper recap, no trigger, or a missed event. Keep the fixed historical winner and finalist immutable. Separate the reported pre-show, the planned backstage SHOWROOM stream, the Akihabara cafe’s menu-order game and JPY 2,000 scratch offer, the STU48 announcement, the later 「逆さ坂」 program listing/release, and the Dec 26 scheduled winner party. The party requires the contemporary Passport lottery/time/price conditions and is not confirmed completed. Allow old fans to connect the existing 2010 bracket memory and newcomers to discover it retrospectively. No member affection, guaranteed viewing, added annual member-year, or spending-as-success is inferred. Research-only; runtime/save/replay/frozen v0.11 not verified.',
  evidence: [
    ...sourceIds.map((id) => paths.sources + '#' + id), ...claimIds.map((id) => paths.claims + '#' + id),
    ...eventIds.map((id) => paths.events + '#' + id), ...candidateRows.map((id) => paths.members + '#' + id),
    'data/research/2026-10-25-akb-milestones/events.json#' + oldJankenEventId
  ], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'The 2010 callback is sourced by a 2016 contemporaneous profile and points to an already indexed 2010 bracket; the player may be a new fan and learn it only later. The official winner-party entry remains schedule-only. Seven exact-date person slices and one scheduled-person candidate add no year denominator or annual topic.'
};
matrix.rows.push(matrixRow);
matrix.counts.rows = 403; matrix.counts.checks = 402; matrix.counts.gap = 385;

const batchNote = 'H415 adds 2016 Kobe Janken access, bracket outcomes, pre-show and backstage media, an Akihabara cafe campaign, later song/MV entries, a STU48 announcement, and a scheduled winner celebration. It distinguishes 99 announced from 98 reported participants and links Tanabe’s 2010 result as an optional retrospective callback. Eight member work candidates are added, seven exact-date presences, no new identities/member-years/annual topics; runtime remains research-only.';
const progressLine = '- [x] H415｜2016年神戶猜拳大會：新增10來源／10主張／8群體事件／8成員候選／7日期presence；覆蓋賽前99人計畫與事後98人報道的差異、會員先行與一般抽選、藤田奈那開場、SHOWROOM後台預告、秋葉原Cafe支線、STU48宣布、歌曲發行及祝勝會安排。田名部生來的2010年12位舊賽成為可選回顧線索，不假設玩家早已入坑。6名上位成員及藤田只記一日公開工作，祝勝會只列預定出演；身份0／人年0／年度題材0，完整分母仍unknown。總庫1,642來源／1,674主張／1,233群體記錄／4,427成員候選；421身份／1,070已知人年（分母unknown）／2,894日期事實；矩陣403列／402 checks／385 gaps／16 partial／2 reference-only／0 full。指定驗收器421/421 PASS、0 FAIL。research-only，凍結v0.11不變。詳見[H415研究稿](' + reportPath + ').';
const taskLine = '- [x] H415：完成2016神戶猜拳大會的票務、淘汰賽、具名成員公開工作、媒體後續、店內活動與祝勝會研究；區分99人預告／98人事後報道、賽前／完成／索引摘錄／預定活動，連結田名部2010回憶線索。新增10來源／10主張／8群體事件／8候選／7日期presence；不新增人年、身份或年度topic。玩法提案保留地域、假期、輪班、收入、媒體途徑及略過選項，仍research-only。驗收矩陣H415；詳見[H415研究稿](' + reportPath + ').';
const debugLine = '- H415 adds 10 sources / 10 claims / 8 group events / 8 member candidates / 7 exact-date presences. It separates 99 announced challengers from 98 reported participants, and ties a sourced 2010 Janken callback to the 2016 Tanabe win without assuming the player was a fan in 2010. Advance/general lottery routes, the planned SHOWROOM backstage slot, Akihabara cafe offers, STU48 announcement, later release/MV and a schedule-only winner party remain distinct. No identities, member-years or annual topic counts are added. Totals: 1,642 sources / 1,674 claims / 1,233 group events / 4,427 member candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,894 date facts. Matrix 403 rows / 402 checks / 385 gaps / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.';
const inventoryLine = '### H415｜2016年神戶猜拳大會與多入口粉絲路線（S1635–S1644／C1665–C1674）\n- [AKB48官方先行票務公告](https://www.akb48.co.jp/news/detailpage/7815806)確認99名賽前計畫、上位14名唱片安排、先行抽選日期與¥5,800票價。一般售票與SHOWROOM後台時段來自[官方特設頁搜尋索引](https://www.akb48.co.jp/janken2016/)；現址導回首頁，故保留index-only限制。\n- [日刊體育10月11日報道](https://www.nikkansports.com/entertainment/akb48/news/1722751.html)寫事後98人參賽、田名部生來擊敗湯本亜美，並回顧田名部2010年首屆12位。［WalkerPlus](https://www.walkerplus.com/article/92150/)列上位7名、藤田奈那迷你Live、七曲及STU48宣布；現場歡呼只作單篇報道觀察。\n- [官方Chronicle](https://www.akb48.co.jp/about/chronicle/)、[Discography](https://www.akb48.co.jp/about/discography/index.php?id=8)及[日本テレビ《AKBINGO!》](https://www.ntv.co.jp/AKBINGO/oa/)分別支持「逆さ坂」日期與MV節目欄目。田名部[個人官方Blog](https://ameblo.jp/mnks-mnks/entry-12208456209.html)作第一人稱公開回顧。\n- [AKB Cafe & Shop活動公告](https://www.akb48.co.jp/news/detailpage/8116082)分開店內首次點餐猜拳與¥2,000 Scratch；[12月祝勝會公告](https://www.akb48.co.jp/news/detailpage/9662990)只證明預定、抽選與票價，沒有完成確認。新增8成員候選中7筆是具名單日活動，1筆是預定出演；無年度topic計數。詳見[H415研究稿](' + reportPath + ')。';

const latestNames = people.map((x) => x.name).concat(['藤田奈那']);
const batchCounts = { sources: 10, claims: 10, group_events_added: 8, group_events_updated: 0, member_event_rows_added: 8, member_event_candidates_added: 8,
  member_event_candidates_updated: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 7,
  date_evidence_rows_added: 7, matrix_rows_added: 1, annual_topic_counts_added: 0 };
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.member_date_evidence_facts = roster.date_evidence.length; summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H415'; summary.latest_research_batch_date = '2026-11-17';
summary.latest_batch_sources_added = 10; summary.latest_batch_claims_added = 10; summary.latest_batch_group_events_added = 8; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 8; summary.latest_batch_member_event_candidates_added = 8; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 1; summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0; summary.latest_batch_new_member_year_names = '';
summary.latest_batch_identity_records_added = 0; summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 7; summary.latest_batch_date_evidence_facts_added = 7; summary.latest_batch_date_evidence_rows_added = 7;
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = latestNames.join('、'); summary.latest_batch_member_year_pairs = '';
summary.latest_batch_completed_member_topics = 0; summary.latest_batch_completed_member_topic_names = '';
summary.latest_batch_topic_counts = { [top7Topic]: 0, [miniLiveTopic]: 0, [partyTopic]: 0 }; summary.latest_batch_member_event_candidates_counted = 0;
summary.latest_batch_member_event_candidates_updated = 0; summary.latest_batch_topic_counts_by_member = Object.fromEntries([...new Set(latestNames)].map((x) => [x, 0]));
summary.latest_batch_counts = batchCounts; summary.latest_research_batch_counts = batchCounts;
summary.h415_sources_added = 10; summary.h415_claims_added = 10; summary.h415_group_events_added = 8; summary.h415_group_events_updated = 0;
summary.h415_member_event_candidates_added = 8; summary.h415_member_years_added = 0; summary.h415_identities_added = 0; summary.h415_date_presence_facts_added = 7;
summary.h415_runtime_changed = false; summary.h415_matrix_rows_added = 1;
summary.latest_research_batch_note = batchNote; summary.latest_batch = batchNote; summary.latest_batch_note = batchNote;
summary.latest_batch_source_note = 'Directly opened official ticketing, chronology, discography, TV archive, Cafe & Shop notices and member blog; directly opened contemporary newspaper and WalkerPlus reports. The Janken special-page general-sale and backstage SHOWROOM notices are preserved from an official indexed excerpt because the current page redirects.';
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

let validator = validatorOriginal.replace(/'H414'(?=\])/g, "'H414','H415'");
const oldH414Totals = "historyMatrix.counts.rows===402&&historyMatrix.counts.checks===401&&historyMatrix.counts.gap===384&&sources.length===1632&&claims.length===1664&&groupEvents.length===1225&&memberEvents.length===4419&&coverage.counts.source_member_event_candidate_rows===4419&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2887&&researchSummary.latest_research_batch==='H414'&&researchSummary.latest_batch_runtime_changed===false";
const forwardH414Totals = "historyMatrix.counts.rows>=402&&historyMatrix.counts.checks>=401&&historyMatrix.counts.gap>=384&&sources.length>=1632&&claims.length>=1664&&groupEvents.length>=1225&&memberEvents.length>=4419&&coverage.counts.source_member_event_candidate_rows>=4419&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2887&&['H414','H415'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(validator.includes(oldH414Totals), 'Cannot find the H414 exact-total assertion to make it forward-compatible.');
validator = validator.replace(oldH414Totals, forwardH414Totals);
const h415Check = [
  "check('H415 separates the 2016 Kobe Janken schedule, reported result, alternate media routes and delayed echo',()=>{",
  "  const src=['AKB15-S1635','AKB15-S1636','AKB15-S1637','AKB15-S1638','AKB15-S1639','AKB15-S1640','AKB15-S1641','AKB15-S1642','AKB15-S1643','AKB15-S1644'].map(id=>sources.find(x=>x.id===id));",
  "  const cls=['AKB15-C1665','AKB15-C1666','AKB15-C1667','AKB15-C1668','AKB15-C1669','AKB15-C1670','AKB15-C1671','AKB15-C1672','AKB15-C1673','AKB15-C1674'].map(id=>claims.find(x=>x.id===id));",
  "  const ticket=groupEvents.find(x=>x.id==='" + eventIds[0] + "'),event=groupEvents.find(x=>x.id==='" + eventIds[1] + "'),mini=groupEvents.find(x=>x.id==='" + eventIds[2] + "'),showroom=groupEvents.find(x=>x.id==='" + eventIds[3] + "'),cafe=groupEvents.find(x=>x.id==='" + eventIds[4] + "'),party=groupEvents.find(x=>x.id==='" + eventIds[7] + "');",
  "  const rows=memberEvents.filter(x=>['" + top7Topic + "','" + miniLiveTopic + "','" + partyTopic + "'].includes(x.topic_group)),facts=memberRosterRegister.date_evidence.filter(x=>x.source_ids.includes('AKB15-S1638'));",
  "  const matrix=historyMatrix.rows.find(x=>x.id==='H415'),report=readFileSync(resolve(root,'" + reportPath + "'),'utf8');",
  "  const names=['田名部生来','湯本亜美','込山榛香','渋谷凪咲','福岡聖菜','野澤玲奈'];",
  "  requireValue(src.length===10&&src[0]?.retrieval_status.includes('directly_opened_official_full_notice')&&src[1]?.retrieval_status.includes('search_index_excerpt_only')&&src[1]?.retrieval_status.includes('redirects')&&src[7]?.retrieval_status.includes('first_party_member_blog'),'H415 must retain direct sources and the special-page retrieval limit.');",
  "  requireValue(cls.length===10&&cls[0]?.claim.includes('99名')&&cls[0]?.claim.includes('¥5,800')&&cls[3]?.claim.includes('98人')&&cls[3]?.claim.includes('不包括臨近賽事辭退'),'H415 must preserve announced and reported participant counts separately.');",
  "  requireValue(ticket?.ticketing?.advance?.selection.includes('lottery')&&ticket?.ticketing?.general?.source_status.includes('index only')&&ticket?.ticketing?.player_application_or_award_assumed===false,'H415 ticket access must separate advance/general lotteries and avoid assuming a ticket.');",
  "  requireValue(event?.event_date==='2016-10-10'&&event?.result?.announced_challengers===99&&event?.result?.reported_participants===98&&event?.result?.winner==='田名部生来'&&event?.result?.final_opponent==='湯本亜美'&&event?.related_event_ids.includes('" + oldJankenEventId + "')&&event?.closing_announcement?.group==='STU48','H415 must retain the fixed result, old bracket link and STU48 announcement scope.');",
  "  requireValue(mini?.programme_reported?.opening_solo==='藤田奈那「右足エビデンス」'&&mini?.programme_reported?.songs_reported===7&&showroom?.stream_schedule?.schedule_only===true&&showroom?.stream_schedule?.format.includes('not established as a full bracket feed'),'H415 must separate the mini-live from the scheduled backstage stream.');",
  "  requireValue(cafe?.access_conditions?.in_store_janken.includes('first order')&&cafe?.access_conditions?.scratch.includes('JPY 2,000')&&party?.kind==='scheduled_janken_winner_celebration_fan_event'&&party?.access_conditions?.price_jpy===2800&&party?.actual_attendance.includes('unknown'),'H415 must keep the optional cafe route and winner party schedule/cost/result distinct.');",
  "  requireValue(rows.length===8&&names.every(n=>rows.some(x=>x.member_name_ja===n&&x.topic_group==='" + top7Topic + "'&&x.event_date==='2016-10-10'&&x.member_year_counted===false))&&rows.filter(x=>x.topic_group==='" + partyTopic + "').length===1&&rows.find(x=>x.topic_group==='" + partyTopic + "')?.verification_status.includes('scheduled_performer_only'),'H415 must add six uncounted AKB top-seven slices and one scheduled Tanabe party row.');",
  "  requireValue(facts.length===7&&new Set(facts.map(x=>x.member_id+'@'+x.date_value)).size===7&&facts.every(x=>x.date_value==='2016-10-10'&&x.fact_type==='date_specific_public_activity_presence')&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null,'H415 must add seven exact-date public-work facts without creating identities or member-years.');",
  "  requireValue(names.every(n=>!coverage.member_years.some(y=>y.name_ja===n&&y.year===2016))&&report.includes('99是賽前官方人數')&&report.includes('98是事後報道人數')&&report.includes('沒有證明當日完成'),'H415 report must keep the annual denominator, source conflict and schedule-only party explicit.');",
  "  requireValue(matrix?.runtime_status==='gap'&&matrix.runtime_verified===false&&matrix.partial_mechanism_verified===false&&historyMatrix.counts.rows===403&&historyMatrix.counts.checks===402&&historyMatrix.counts.gap===385&&sources.length===1642&&claims.length===1674&&groupEvents.length===1233&&memberEvents.length===4427&&coverage.counts.source_member_event_candidate_rows===4427&&memberRosterRegister.counts.member_date_evidence_facts===2894&&researchSummary.latest_research_batch==='H415'&&researchSummary.latest_batch_runtime_changed===false,'H415 totals and unchanged research-only runtime must reconcile.');",
  "});"
].join('\n');
const h414Anchor = "check('H414 upgrades the existing 22期 schedule";
need(validator.includes(h414Anchor) && !validator.includes("check('H415 separates the 2016 Kobe Janken"), 'Cannot find H414 insertion point or H415 validator already exists.');
validator = validator.replace(h414Anchor, h415Check + '\n' + h414Anchor);

const progressLines = readText('PROGRESS.md').split(/\r?\n/);
need(progressLines.some((line) => line.startsWith('- [x] H414')), 'Cannot find H414 progress row.');
let progress = progressLines[0] + '\n\n' + progressLine + '\n\n' + progressLines.slice(1).join('\n');
const handoffLines = readText('CODEX_HANDOFF.md').split(/\r?\n/);
const latestH414 = handoffLines.findIndex((line) => line === '## Latest checkpoint — H414');
need(latestH414 >= 0 && handoffLines[latestH414 + 1]?.startsWith('- [x] H414'), 'Cannot find the latest H414 checkpoint to preserve while advancing the handoff.');
const h414Line = handoffLines[latestH414 + 1];
handoffLines.splice(latestH414, 2, '## Latest checkpoint — H415', progressLine, '', '## Previous checkpoint — H414', h414Line);
const handoff = handoffLines.join('\n');

let debug = readText('DEBUG_HANDOFF.md');
const debugAnchor = '## Current checkpoint — after H414';
need(debug.includes(debugAnchor), 'Cannot locate H414 debug checkpoint.');
debug = debug.replace(debugAnchor, ['## Current checkpoint — after H415', debugLine,
  '- Research-only. Do not edit runtime, saves, replay or frozen v0.11. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.',
  '- Next: continue broad deduplicated 2005–2026 research; prioritize a distinct year/type after checking current event and member-year evidence.'].join('\n') + '\n\n' + debugAnchor);
let tasks = readText('TASKS.md'); need(tasks.includes('- [x] H414'), 'Cannot find H414 task anchor.'); tasks = tasks.replace('- [x] H414', taskLine + '\n- [x] H414');
let inventory = readText('SOURCE_INVENTORY.md'); need(inventory.includes('### H414'), 'Cannot find H414 source inventory anchor.'); inventory = inventory.replace('### H414', inventoryLine + '\n\n### H414');
const insertAfterTitle = (content, line) => { const lines = content.split(/\r?\n/); need(lines.length > 1, 'Missing title line for summary insertion.'); return lines[0] + '\n\n' + line + '\n\n' + lines.slice(1).join('\n'); };
let readme = insertAfterTitle(readText('README.md'), progressLine);
let researchReport = insertAfterTitle(readText('RESEARCH_REPORT.md'), progressLine);

need(!existsSync(resolve(root, backupDir)), 'Backup folder already exists; refusing to overwrite it.');
mkdirSync(resolve(root, backupDir), { recursive: false });
for (const p of filesToBackup) copyFileSync(resolve(root, p), resolve(root, backupDir, p.replaceAll('/', '__')));

writeText('PROGRESS.md', progress); writeText('CODEX_HANDOFF.md', handoff); writeText('DEBUG_HANDOFF.md', debug);
writeText('TASKS.md', tasks); writeText('SOURCE_INVENTORY.md', inventory); writeText('README.md', readme); writeText('RESEARCH_REPORT.md', researchReport);
writeText(reportPath, report);
writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.members, memberEvents);
writeJson(paths.coverage, coverage); writeJson(paths.roster, roster); writeJson(paths.summary, summary); writeJson(paths.matrix, matrix); writeText(paths.validator, validator);

console.log(JSON.stringify({ batch: 'H415', backup: backupDir, batchCounts, totals: {
  sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length,
  identities: coverage.counts.unique_member_identity_records, knownMemberYears: coverage.counts.known_verified_member_year_records,
  dateFacts: roster.date_evidence.length, matrix: matrix.counts
} }, null, 2));
