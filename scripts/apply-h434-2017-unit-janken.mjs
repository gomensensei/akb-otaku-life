import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const batch = 'H434';
const backup = 'output/r15/backups/H434-2026-11-17-preapply';
const researchDir = 'data/research/2026-10-25-akb-milestones/';
const chronologyDir = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: researchDir + 'sources.json', claims: researchDir + 'claims.json', events: researchDir + 'events.json', memberEvents: researchDir + 'member-events.json',
  coverage: chronologyDir + 'member-year-coverage.json', roster: chronologyDir + 'member-roster-register.json', staged: chronologyDir + 'staged-members.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2017-unit-janken-cup-bracket-to-debut-h434.md', readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  reportIndex: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const backupFiles = Object.entries(files).filter(([key]) => key !== 'report').map(([, path]) => path);
const sourceIds = Array.from({ length: 12 }, (_, i) => `AKB15-S${1757 + i}`);
const claimIds = Array.from({ length: 16 }, (_, i) => `AKB15-C${1797 + i}`);
const topic = 'akb_2017_unit_janken_final_four_kiss_no_tenpura';
const finalEventId = 'akb-2017-unit-janken-main-final-four-results-2017-09-24';
const people = [
  { id: 'akb-person:87231df49b63', name: '大家志津香', cohort: '4期', generation: 4 },
  { id: 'akb-person:10c4d382c1d4', name: '宮崎美穂', cohort: '5期', generation: 5 },
  { id: 'akb-person:b44351c409fd', name: '北原里英', cohort: '5期', generation: 5 },
];
const candidateIds = people.map((p) => `akb15-member-h434-2017-janken-final-four-${p.id.split(':')[1]}`);
const eventIds = [
  'akb-2017-unit-janken-rules-and-eligibility-2017',
  'akb-2017-unit-janken-application-counts-2017-08-01',
  'akb-2017-unit-janken-preliminaries-scheduled-2017-08-11-12',
  'akb-2017-unit-janken-team8-vs-16th-prelim-result-2017-08-12',
  'akb-2017-unit-janken-main-bracket-draw-2017-08-13',
  'akb-2017-unit-janken-ticket-and-unit-cheering-seats-2017-09-24',
  'akb-2017-unit-janken-prelim-niconico-broadcast-plan-2017-08-11-13',
  finalEventId,
  'akb-2017-unit-janken-main-niconico-broadcast-plan-2017-09-24',
  'akb-2017-unit-janken-fairy-wink-single-release-2017-12-13',
  'akb-2017-unit-janken-winner-and-finalist-city-signings-announced-2017-12-13',
  'akb-2017-fairy-wink-akbingo-studio-listing-2017-12-12',
];

const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const writeJson = (path, value) => writeText(path, `${JSON.stringify(value, null, 2)}\n`);
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (array, value) => { if (!array.includes(value)) array.push(value); };
const addUnique = (array, values) => values.forEach((value) => unique(array, value));
const replaceOnce = (text, before, after, message) => { assert(text.includes(before), message); return text.replace(before, after); };
const prependAfter = (text, anchor, addition, message) => replaceOnce(text, anchor, `${anchor}${addition}`, message);

const sources = readJson(files.sources), claims = readJson(files.claims), events = readJson(files.events), memberEvents = readJson(files.memberEvents);
const coverage = readJson(files.coverage), roster = readJson(files.roster), staged = readJson(files.staged), summary = readJson(files.summary), matrix = readJson(files.matrix);
const backupExists = existsSync(resolve(root, backup));
const backupMatches = !backupExists || backupFiles.every((path) => {
  const snapshot = resolve(root, backup, path);
  return existsSync(snapshot) && readText(path) === readFileSync(snapshot, 'utf8');
});
assert(sources.length === 1754 && claims.length === 1789 && events.length === 1316 && memberEvents.length === 4535
  && summary.latest_research_batch === 'H433' && summary.latest_batch_runtime_changed === false
  && coverage.counts.known_verified_member_year_records === 1125 && coverage.counts.verified_member_year_denominator === null
  && roster.date_evidence.length === 2999 && matrix.counts.rows === 421 && matrix.counts.checks === 420 && matrix.counts.gap === 403,
  'H434 preflight expected the accepted H433 research-only baseline; refusing to import into a changed corpus.');
assert(backupMatches && !existsSync(resolve(root, files.report))
  && sourceIds.every((id) => !sources.some((row) => row.id === id))
  && claimIds.every((id) => !claims.some((row) => row.id === id))
  && eventIds.every((id) => !events.some((row) => row.id === id))
  && candidateIds.every((id) => !memberEvents.some((row) => row.id === id))
  && !matrix.rows.some((row) => row.id === batch), 'H434 identifiers or report already exist, or the pre-apply backup no longer matches baseline.');
for (const p of people) {
  const identity = coverage.members.find((row) => row.id === p.id && row.name_ja === p.name);
  assert(identity && identity.cohort_labels.includes(p.cohort) && !identity.membership_years_verified.includes(2017)
    && !coverage.member_years.some((row) => row.member_id === p.id && row.year === 2017)
    && !identity.member_event_candidates.some((row) => row.event_year === 2017), `H434 expected an existing ${p.name} identity without a pre-existing 2017 person-year/topic.`);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === p.cohort);
  const rosterCohort = roster.cohorts.find((row) => row.cohort_label === p.cohort);
  assert(cohort?.member_ids.includes(p.id) && rosterCohort?.member_ids.includes(p.id), `H434 requires ${p.name} to remain on the existing unified ${p.cohort} cohort path.`);
}
for (const [path, anchor] of [
  [files.readme, '# AKB48 オタクの一生 — 專案入口\n'],
  [files.progress, '# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-17）\n'],
  [files.tasks, '# TASKS.md — Codex 全專案執行路線圖\n'],
  [files.reportIndex, '# 《AKB48 オタクの一生》企劃研究：讓不同起點長出不同人生\n'],
  [files.inventory, '# R15 Source Inventory\n'],
  [files.handoff, '# CODEX_HANDOFF — R15／v0.12.0（2026-11-17）\n'],
  [files.debug, '# DEBUG_HANDOFF — R15／v0.12.0（2026-11-17）'],
]) assert(readText(path).includes(anchor), `H434 documentation heading missing in ${path}`);

if (!backupExists) {
  mkdirSync(resolve(root, backup), { recursive: true });
  for (const path of backupFiles) {
    const dest = resolve(root, backup, path);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(resolve(root, path), dest);
  }
}

const sourceRows = [
  {
    id: sourceIds[0], title: 'AKB48官方：2017ユニットじゃんけん大会概要・申込規則・予備戦', url: 'https://www.akb48.co.jp/janken2017/about', published_at: null,
    publication_date_status: 'Archived tournament ABOUT page includes 2017 event details; original page publication timestamp not displayed in the retrieved capture.', retrieved_at: '2026-11-17',
    retrieval_status: 'official_archival_page_search_indexed_full_text_direct_route_404', source_level: 'A_official_tournament_rules_and_schedule',
    observed_via: 'The archived official ABOUT page names the 2017-09-24 event at 日本ガイシホール in Nagoya; eligibility covers AKB48, SKE48, NMB48, HKT48, NGT48 and STU48 members except those who had announced graduation. Eligible people could form units freely across group and size, choose a unit name or enter solo, and each person could join only one unit. The page includes the application totals, main-event slots and preliminary schedule.',
    content_sensitivity: 'public_rules_and_scheduled_event', rights_status: 'Metadata and paraphrase only; no images or full copyrighted material copied.', claims: [claimIds[0], claimIds[1], claimIds[2], claimIds[3]],
  },
  {
    id: sourceIds[1], title: 'AKB48官方：2017ユニットじゃんけん大会參加申込數', url: 'https://cdn.akb48.co.jp/news/detailpage/14987517', published_at: '2017-08-01',
    publication_date_status: 'Official news page displays 2017-08-01.', retrieved_at: '2026-11-17', retrieval_status: 'official_archival_news_search_indexed_full_text_direct_route_404',
    source_level: 'A_official_application_counts_and_preliminary_qualification_rules',
    observed_via: 'The official notice counts 108 submitted units across nine size categories and says size categories exceeding their set main-event quota would hold preliminaries; seven-person and 8–15-person categories exactly met the quota and advanced directly. Counts are units, not people or fan interest.',
    content_sensitivity: 'public_aggregate_entry_counts', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[4], claimIds[5]],
  },
  {
    id: sourceIds[2], title: 'AKB48官方：2017ユニットじゃんけん大会官方指南書公告', url: 'https://www.akb48.co.jp/janken2017/news/31', published_at: '2017-09-06',
    publication_date_status: 'Official archived page displays 2017-09-06.', retrieved_at: '2026-11-17', retrieval_status: 'official_archival_news_directly_opened',
    source_level: 'A_official_tournament_and_guidebook_overview',
    observed_via: 'The official guidebook notice says 48 units advanced from 108 preliminary entries and 60 did not advance; it presents the 9/24 Nagoya event as a path to a unit debut. Its separate promotional count of 326 members is not used as a complete roster census.',
    content_sensitivity: 'public_tournament_outcome_and_publisher_promotion', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[5]],
  },
  {
    id: sourceIds[3], title: 'AKB48官方：2017本戰對戰表抽選公告', url: 'https://www.akb48.co.jp/janken2017/news/18', published_at: '2017-08-13',
    publication_date_status: 'Official archived page displays 2017-08-13.', retrieved_at: '2026-11-17', retrieval_status: 'official_archival_news_directly_opened_page_body_bracket_graphic_not_ocr_transcribed',
    source_level: 'A_official_main_bracket_draw_notice',
    observed_via: 'Official page confirms that the main tournament bracket draw was scheduled at Makuhari Messe on 2017-08-13. The graphic is not manually transcribed here; no individual pairings are asserted from OCR or snippet text.',
    content_sensitivity: 'public_tournament_schedule', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[7]],
  },
  {
    id: sourceIds[4], title: 'AKB48官方：2017ユニットじゃんけん大会本戰門票與49種應援席', url: 'https://www.akb48.co.jp/janken2017/news/20', published_at: '2017-08-17',
    publication_date_status: 'Official tournament news index dates the notice 2017-08-17; direct archived article returns 404 but search-index text supplies full notice excerpt.', retrieved_at: '2026-11-17',
    retrieval_status: 'official_archival_news_search_indexed_full_text_direct_route_404', source_level: 'A_official_ticket_offer_and_seating_rules',
    observed_via: 'The official ticket notice offers 49 seat types: 48 unit cheering seats and a DD seat, face value ¥6,800 for a unit cheering seat, with event doors 15:30 and start 17:00 at 日本ガイシホール on 9/24. The buyer selected a unit, a companion shared the selected seat area, each application was limited to two tickets, and ticket-center registration and identity verification were described. It is an offer and rule set, not proof a particular person applied, won or attended.',
    content_sensitivity: 'public_ticket_offer_and_identity_check_rules', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[8]],
  },
  {
    id: sourceIds[5], title: '日刊スポーツ：Team 8於預選敗予AKB48 16期研究生', url: 'https://www.nikkansports.com/entertainment/akb48/news/1871084.html', published_at: '2017-08-12T19:07+09:00',
    publication_date_status: 'Contemporaneous report displays 2017-08-12 19:07.', retrieved_at: '2026-11-17', retrieval_status: 'contemporaneous_news_article_directly_opened',
    source_level: 'B_contemporaneous_event_result_report',
    observed_via: 'Nikkansports reports that the Team 8 unit lost its 16-plus-member category preliminary to the AKB48 16期 research-student unit on 8/12, and did not advance to the main tournament. This is a reported result of those competing units; it does not establish participation by all Team 8 members or the complete unit entry list.',
    content_sensitivity: 'public_competition_result_and_attributed_onstage_comments', rights_status: 'Metadata and paraphrase only; no full article or quoted dialogue copied.', claims: [claimIds[6]],
  },
  {
    id: sourceIds[6], title: 'ORICON：2017單位猜拳大會最終四組、優勝及衣裝報道', url: 'https://www.oricon.co.jp/news/2097826/full/', published_at: '2017-09-25T06:00+09:00',
    publication_date_status: 'ORICON article displays 2017-09-25 06:00.', retrieved_at: '2026-11-17', retrieval_status: 'contemporaneous_news_article_directly_opened',
    source_level: 'B_contemporaneous_completed_event_and_finalists_report',
    observed_via: 'ORICON reports the completed 9/24 Nagoya event and names the final four: winner fairy w!nk (荒巻美咲・運上弘菜), runner-up ふぅさえ (村瀬紗英・矢倉楓子), 白井琴望 solo, and kissの天ぷら (大家志津香・宮崎美穂・北原里英). It describes selected costumes and audience reactions as that outlet’s account. Names establish the finalist unit membership/result context; they do not identify which individual represented each unit in every match, prove a separate physical meeting with a player, or create a full yearly work log.',
    content_sensitivity: 'public_event_result_and_outlet_attributed_stage_description', rights_status: 'Metadata and paraphrase only; no images or transcript copied.', claims: [claimIds[9], claimIds[10]],
  },
  {
    id: sourceIds[7], title: 'ドワンゴ：2017年猜拳大會預選Niconico直播公告', url: 'https://dwango.co.jp/news/7890707324430933167/', published_at: null,
    publication_date_status: 'Company release confirms the announced Aug 11–13 broadcast window; display of exact publication date was not preserved in the retrieved index.', retrieved_at: '2026-11-17',
    retrieval_status: 'company_press_release_search_indexed_full_text', source_level: 'A_company_live_broadcast_advance_notice',
    observed_via: 'Dwango announced exclusive Niconico live coverage of the 8/11, 8/12 and 8/13 preliminary events at Makuhari Messe, including units seeking a place in the September main event. The release establishes a planned access route only; whether it aired as planned, account or premium requirements, archive availability and overseas viewing are not established here.',
    content_sensitivity: 'public_broadcast_schedule_notice', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[11]],
  },
  {
    id: sourceIds[8], title: 'AKB48官方：本戰由ニコ生直播的公告', url: 'https://www.akb48.co.jp/janken2017/news', published_at: '2017-09-15',
    publication_date_status: 'Official event news archive lists a 2017-09-15 notice titled 「ニコ生で生中継！」; the detailed linked page was not independently retrieved in this batch.', retrieved_at: '2026-11-17',
    retrieval_status: 'official_archival_notice_index_title_only', source_level: 'A_official_broadcast_advance_notice_index',
    observed_via: 'The official tournament news archive lists a 9/15 announcement of a Niconico live broadcast for the 9/24 unit tournament. This confirms an official broadcast plan announcement, not that the broadcast occurred, its payment tier, archive or regional access.',
    content_sensitivity: 'public_broadcast_plan_title_only', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[12]],
  },
  {
    id: sourceIds[9], title: 'AKB48官方：fairy w!nk「天使はどこにいる？」明日發售公告', url: 'https://www.akb48.co.jp/news/detailpage/17401384', published_at: '2017-12-12',
    publication_date_status: 'Official archived item is dated 2017-12-12; direct route returns 404 and indexed page body was captured.', retrieved_at: '2026-11-17',
    retrieval_status: 'official_archival_news_search_indexed_full_text_direct_route_404', source_level: 'A_official_product_release_announcement',
    observed_via: 'The official notice announces the 12/13 release of fairy w!nk’s 「天使はどこにいる？」. It lists Type A and Type B tracks including other finalist units’ songs and a randomized photo. The stated price and contents describe the announced product, not an individual player’s purchase, access to bonuses or a guaranteed future value.',
    content_sensitivity: 'public_product_listing', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[13]],
  },
  {
    id: sourceIds[10], title: 'AKB48官方：猜拳單曲發售紀念簽名會公告', url: 'https://www.akb48.co.jp/janken2017/news/54', published_at: '2017-11-17',
    publication_date_status: 'Official archived page displays 2017-11-17.', retrieved_at: '2026-11-17', retrieval_status: 'official_archival_news_directly_opened',
    source_level: 'A_official_regional_in_store_signing_offer',
    observed_via: 'The official notice schedules 12/13 18:00 jacket-signing events in Fukuoka for fairy w!nk, Osaka for ふぅさえ and Nagoya for 白井琴望. Participation requires eligible CD purchase and a finite participation ticket; maximum five CDs per transaction and one ticketed entry per person are specified. The notice does not list a kissの天ぷら signing event. Actual stock, event completion, individual participation and travel affordability are not established.',
    content_sensitivity: 'public_local_event_offer_and_purchase_rules', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[14]],
  },
  {
    id: sourceIds[11], title: '日本テレビ：2017-12-12《AKBINGO!》節目預告與fairy w!nk表演安排', url: 'https://www.ntv.co.jp/AKBINGO/onair/2017/12/12/', published_at: '2017-12-12',
    publication_date_status: 'Official NTV page labels the entry as the 2017-12-12 broadcast.', retrieved_at: '2026-11-17', retrieval_status: 'official_program_listing_directly_opened_preview_not_independent_as_run_capture',
    source_level: 'A_official_program_listing_schedule',
    observed_via: 'NTV’s dated program listing says the episode would feature fairy w!nk’s studio version of 「天使はどこにいる？」 and notes the single’s 12/13 release. The listing is a program page/preview, not independent evidence of the actual episode transmission or each viewer’s local reception.',
    content_sensitivity: 'public_tv_schedule_and_program_description', rights_status: 'Metadata and paraphrase only.', claims: [claimIds[15]],
  },
];

const claimRows = [
  { id: claimIds[0], claim: 'AKB48官方2017年ユニットじゃんけん大会頁列本戰日期為2017-09-24、會場為日本ガイシホール（愛知県名古屋市），出場資格涵蓋AKB48、SKE48、NMB48、HKT48、NGT48、STU48在籍成員（已宣布畢業者除外）。這是活動規則與場地，不表示玩家可自由入場。', source_ids: [sourceIds[0]], event_date: '2017-09-24', known_since: null, date_precision: 'official retrospective event page; page publication date unavailable', verification_status: 'official_archival_event_rules_page_search_indexed', scope: 'Retain original Japanese group/place names; announcement page timestamp is unknown.' },
  { id: claimIds[1], claim: '官方規則容許合資格成員跨團、按喜好組成不同人數單位並自行命名；亦可單人參加，每人限加入一組。', source_ids: [sourceIds[0]], event_date: '2017', known_since: null, date_precision: 'year-specific rules', verification_status: 'official_archival_rules_page_search_indexed', scope: 'This is a member entry rule, not a fan-created unit participation route.' },
  { id: claimIds[2], claim: '官方資料把本戰名額分為九個人數級別共48組；7人及8至15人類別因申請恰好等於名額而直進本戰，其餘超額組別進行預選。', source_ids: [sourceIds[0], sourceIds[1]], event_date: '2017', known_since: '2017-08-01', date_precision: 'official category quotas and application result', verification_status: 'official_rules_and_application_notice_cross_checked', scope: 'Quota is a unit count, not a chance estimate for any one individual.' },
  { id: claimIds[3], claim: '官方ABOUT頁列2017-08-11、12在幕張メッセ舉行預選，並提示握手會進度可能令時程前後；8月13日另在幕張メッセ抽選本戰對戰表。公告不等於每場均按原分鐘開賽。', source_ids: [sourceIds[0], sourceIds[3]], event_date: '2017-08-11/2017-08-13', known_since: '2017-08-13', date_precision: 'official scheduled dates; times may shift', verification_status: 'official_archival_schedule_and_bracket_notice', scope: 'No specific individual draw pairing transcribed.' },
  { id: claimIds[4], claim: '2017-08-01官方申込公告分人數級別列出17、53、20、7、5、2、1、1、2組，共108組；這是報名單位數而非玩家數或各成員人氣。', source_ids: [sourceIds[1]], event_date: '2017-08-01', known_since: '2017-08-01', date_precision: 'official dated application-count notice', verification_status: 'official_archival_application_counts', scope: 'Do not interpret unit counts as member counts or vote-like support.' },
  { id: claimIds[5], claim: 'AKB48官方指南書公告稱108組參加預選、48組晉級本戰、60組預選落敗；其宣傳頁所稱326名團體成員總登場不當作全體成員普查。', source_ids: [sourceIds[1], sourceIds[2]], event_date: '2017-09-06', known_since: '2017-09-06', date_precision: 'official guidebook notice', verification_status: 'official_application_notice_cross_checked_with_official_guidebook', scope: '108/48/60 counts refer to units.' },
  { id: claimIds[6], claim: '日刊スポーツ於2017-08-12報道16人以上組別預選中，Team 8單位敗予AKB48 16期研究生單位、無緣本戰。這是報道所指單位的賽果，不能推成每一位Team 8成員均參賽。', source_ids: [sourceIds[5]], event_date: '2017-08-12', known_since: '2017-08-12T19:07+09:00', date_precision: 'same-day news report', verification_status: 'contemporaneous_event_result_reporting', scope: 'No full unit-entry list or individual member participation extrapolated.' },
  { id: claimIds[7], claim: '官方2017-08-13公告證明本戰對戰表於幕張メッセ抽選；本研究不從無OCR核對的圖像推導未被文字來源支持的具體配對。', source_ids: [sourceIds[3]], event_date: '2017-08-13', known_since: '2017-08-13', date_precision: 'dated official notice', verification_status: 'official_bracket_draw_notice_directly_opened', scope: 'Bracket pairings remain untranscribed in this batch.' },
  { id: claimIds[8], claim: '官方售票公告列日本ガイシホール本戰49種座席（48個單位應援席與DD席）、單位席定價¥6,800、每次申請最多兩張及身份核對要求；同伴會與申請者坐在所選單位應援區。這是公布的票務路徑，不證明申請、中選、入場或任何地區均可購買。', source_ids: [sourceIds[4]], event_date: '2017-09-24', known_since: '2017-08-17', date_precision: 'ticket offer for scheduled event', verification_status: 'official_archival_ticket_notice_search_indexed', scope: 'Face-value offer only; successful purchase, transport, leave approval and player attendance remain unknown.' },
  { id: claimIds[9], claim: 'ORICON於2017-09-25報道9月24日本戰最終四組：fairy w!nk獲勝，ふぅさえ亞軍，另兩組為白井琴望solo及kissの天ぷら（大家志津香、宮崎美穂、北原里英）；各成員名單只支持所屬入圍單位的結果脈絡，不能推定每人逐場出拳或與玩家實際見面。', source_ids: [sourceIds[6]], event_date: '2017-09-24', known_since: '2017-09-25T06:00+09:00', date_precision: 'next-day contemporaneous completed-event report', verification_status: 'contemporaneous_finalists_and_winner_report', scope: 'The winner and finalists are group results; exact individual match representative remains unspecified.' },
  { id: claimIds[10], claim: 'ORICON以該媒體自己的描述記錄多個單位的特色服裝及部分現場反應；這是單一媒體觀察，不等同普遍飯圈評價。', source_ids: [sourceIds[6]], event_date: '2017-09-24', known_since: '2017-09-25T06:00+09:00', date_precision: 'next-day contemporaneous report', verification_status: 'attributed_contemporaneous_media_description', scope: 'Use as optional public cultural memory, not a universal audience response.' },
  { id: claimIds[11], claim: 'ドワンゴ公布於2017-08-11至13對ユニットじゃんけん大会預選作ニコニコ生放送獨家直播計劃；公告只證明安排，實際播出、付費條件、回放與海外可用性未核實。', source_ids: [sourceIds[7]], event_date: '2017-08-11/2017-08-13', known_since: null, date_precision: 'announced three-day broadcast window; exact announcement date not preserved', verification_status: 'company_broadcast_advance_notice_search_indexed', scope: 'Do not infer individual viewing or service access.' },
  { id: claimIds[12], claim: 'AKB48官方活動新聞索引列2017-09-15「ニコ生で生中継！」本戰直播公告；本批未取得細頁或as-run紀錄，因此只記計劃，播出、價格、回放及地域資格未知。', source_ids: [sourceIds[8]], event_date: '2017-09-24', known_since: '2017-09-15', date_precision: 'official schedule-announcement index title only', verification_status: 'official_notice_index_only', scope: 'Do not present as a verified live broadcast or player route.' },
  { id: claimIds[13], claim: 'AKB48官方2017-12-12公告「明日発売」fairy w!nk單曲「天使はどこにいる？」；Type A/B列有多組賽事單位歌曲與隨機生写真。這是產品內容公告，並不表示玩家已購買或取得任何隨機特典。', source_ids: [sourceIds[9]], event_date: '2017-12-13', known_since: '2017-12-12', date_precision: 'official day-before release announcement', verification_status: 'official_archival_product_announcement_search_indexed', scope: 'Do not assume purchase, stock, bonus receipt or resale value.' },
  { id: claimIds[14], claim: 'AKB48官方於2017-11-17公告12月13日18時三地簽名會：福岡為fairy w!nk、大阪為ふぅさえ、名古屋為白井琴望；須購買對應CD並取得有限參加券，單筆最多五張。該公告沒有列出kissの天ぷら簽名場。實際到場、庫存、完成情況及玩家可負擔交通均未知。', source_ids: [sourceIds[10]], event_date: '2017-12-13', known_since: '2017-11-17', date_precision: 'official scheduled local store event and purchase terms', verification_status: 'official_archival_local_event_notice_directly_opened', scope: 'Do not infer a missing event elsewhere or any individual player participation.' },
  { id: claimIds[15], claim: '日本テレビ2017-12-12《AKBINGO!》節目預告安排播出fairy w!nk「天使はどこにいる？」studio ver，並記單曲12月13日發售；節目頁不是獨立as-run證據，亦不代表不同地域均接收到該集。', source_ids: [sourceIds[11]], event_date: '2017-12-12', known_since: '2017-12-12', date_precision: 'official program listing date', verification_status: 'official_tv_listing_preview', scope: 'Treat as a scheduled media window; broadcast completion and local access remain unknown.' },
];

const groupEvents = [
  { id: eventIds[0], generation: null, member_ids: [], member_names_ja: [], event_date: '2017-09-24', known_since: null, kind: 'officially_documented_unit_janken_rules_and_eligibility', title: '團體邊界打開：成員自由組隊的ユニットじゃんけん大会', source_ids: [sourceIds[0]], claim_ids: [claimIds[0], claimIds[1], claimIds[2]], verification_status: 'Official archival ABOUT page documents eligibility, flexible unit formation and the event venue/date; original notice time is unknown.', actual_attendance: 'This row preserves the rules and scheduled main-event metadata; it is not player attendance evidence.', playability: 'research_only; a fan may discover the new cross-group unit format through a notice, a friend, TV or later recap, or ignore it. Their awareness and entry are fictional possibilities only.', access: { eligible_groups: ['AKB48', 'SKE48', 'NMB48', 'HKT48', 'NGT48', 'STU48'], unit_choices: 'cross-group and variable size; solo allowed', members_per_person_limit: 1, player_access: 'not established' }, scope_note: 'Member entry rules do not grant fans a competition entry; no player route inferred.' },
  { id: eventIds[1], generation: null, member_ids: [], member_names_ja: [], event_date: '2017-08-01', known_since: '2017-08-01', kind: 'official_unit_entry_counts_and_preliminary_qualification', title: '108個單位報名：各人數組別爭取本戰席位', source_ids: [sourceIds[1], sourceIds[0]], claim_ids: [claimIds[2], claimIds[4], claimIds[5]], verification_status: 'Official dated application counts and subsequent official guidebook agree on 108 entries and a 48-unit main field.', actual_attendance: 'Counts are submitted unit entries; application size is not a count of individual members or public support.', playability: 'research_only; news of an oversubscribed size bracket can make a fan follow a qualifying round before the final bracket. A unit can miss the main event, while some categories advance without an extra round; players do not control historical outcomes.', access: { applications_by_size: { solo: 17, two: 53, three: 20, four: 7, five: 5, six: 2, seven: 1, eight_to_fifteen: 1, sixteen_plus: 2 }, total_units: 108, main_field_units: 48, prelim_eliminations: 60 }, scope_note: 'The nine application counts sum to 108; direct advancement is limited to the two categories that exactly matched quota.' },
  { id: eventIds[2], generation: null, member_ids: [], member_names_ja: [], event_date: '2017-08-11/2017-08-12', known_since: '2017-08-13', kind: 'scheduled_unit_janken_preliminary_rounds', title: '握手會旁的預選賽：時刻會跟著現場進度移動', source_ids: [sourceIds[0], sourceIds[7]], claim_ids: [claimIds[3], claimIds[11]], verification_status: 'Official schedule and company broadcast announcement describe planned Makuhari preliminary windows on 8/11–13; the schedule warns handshake progress may shift timings.', actual_attendance: 'The official page records planned dates and category times. This does not verify an individual player’s viewing or every minute of the completed preliminaries.', playability: 'research_only; a player may watch a stream between handshake sessions, follow only one size bracket, or miss the slot due to school/work and find results later. Whether any specific Niconico broadcast aired as planned is not established in this batch.', access: { planned_dates: ['2017-08-11', '2017-08-12'], venue: '幕張メッセ', time_shift_caveat: 'handshake event progress could shift schedule', broadcast: 'announced, as-run unknown' }, scope_note: 'Prelim schedule and the planned video route remain distinct from the reported Team 8 result.' },
  { id: eventIds[3], generation: null, member_ids: [], member_names_ja: ['Team 8', '16期研究生'], event_date: '2017-08-12', known_since: '2017-08-12T19:07+09:00', kind: 'contemporaneously_reported_team8_preliminary_elimination', title: '預選的一次冷門：Team 8止步、16期研究生晉級', source_ids: [sourceIds[5]], claim_ids: [claimIds[6]], verification_status: 'Nikkansports same-day result report says the Team 8 large-unit entry lost to the 16th-generation research-student unit.', actual_attendance: 'A named unit-level result only; no full individual entrant list is inferred.', playability: 'research_only; a fan invested in Team 8 may feel surprise or disappointment while a newer 16期 follower gains a reason to keep tracking the bracket. These are optional player reactions, not a universal fan response.', access: { result_source: 'one contemporaneous outlet', complete_unit_lineups: null, individual_player_presence: null }, scope_note: 'The loss is about the competing units, not an assertion that every Team 8 member took part.' },
  { id: eventIds[4], generation: null, member_ids: [], member_names_ja: [], event_date: '2017-08-13', known_since: '2017-08-13', kind: 'official_main_bracket_draw_notice', title: '48個本戰席位落定後抽出淘汰賽籤表', source_ids: [sourceIds[3]], claim_ids: [claimIds[7]], verification_status: 'Official notice confirms the bracket draw at Makuhari Messe; the graphic is preserved only as an untranscribed official bracket.', actual_attendance: 'The source proves a draw notice/schedule, not the presence of a particular player.', playability: 'research_only; the draw functions like a cup-bracket reveal, giving fans a next opponent to discuss without making the final champion predictable or guaranteeing that a player already cares.', access: { venue: '幕張メッセ', exact_pairings_transcribed: false }, scope_note: 'Do not invent a pair-by-pair result from the untranscribed graphic.' },
  { id: eventIds[5], generation: null, member_ids: [], member_names_ja: [], event_date: '2017-09-24', known_since: '2017-08-17', kind: 'announced_unit_cheering_seat_ticket_offer', title: '一張門票要先選陣營：48個單位席加DD席', source_ids: [sourceIds[4]], claim_ids: [claimIds[8]], verification_status: 'Official ticket offer states a unit-specific cheering area, DD seat, face value and application/identity rules; sale outcome is unknown.', actual_attendance: 'Ticket rules and face value are documented; no successful purchase, allocation, sellout or physical attendance record is available.', playability: 'research_only; a nearby fan might choose a unit seat, select DD if undecided, apply with a companion, or skip because of cost, travel, ID or shift constraints. Any in-game lottery/result must be separately modeled and is not established here.', access: { unit_cheering_seat_types: 48, dd_seat: true, face_value_yen: 6800, doors_jst: '15:30', start_jst: '17:00', application_ticket_limit: 2, companion_in_same_unit_area: true, ticket_center_account_required: true, identity_check: true, player_eligibility: 'not established' }, scope_note: 'Face value is not the total travel budget, and the application notice does not show that this player won.' },
  { id: eventIds[6], generation: null, member_ids: [], member_names_ja: [], event_date: '2017-08-11/2017-08-13', known_since: null, kind: 'announced_niconico_preliminary_tournament_stream', title: '不去幕張也能追賽程的計畫：預選直播公告', source_ids: [sourceIds[7]], claim_ids: [claimIds[11]], verification_status: 'Dwango company notice announces exclusive live streams for three preliminary days; no as-run or account/access terms captured.', actual_attendance: 'Scheduled company announcement only; completed broadcast status remains unverified.', playability: 'research_only; a remote fan might try the online route, read a later bracket recap, or skip the schedule. Availability and streaming quality are unknown for any specific region.', access: { planned_dates: ['2017-08-11', '2017-08-12', '2017-08-13'], provider: 'ニコニコ生放送', as_run_verified: false, payment_tier: 'unknown', overseas_access: 'unknown', replay: 'unknown' }, scope_note: 'A broadcast announcement is not proof the route completed or was available to every fan.' },
  { id: finalEventId, generation: null, member_ids: people.map((p) => p.id), member_names_ja: people.map((p) => p.name), event_date: '2017-09-24', known_since: '2017-09-25T06:00+09:00', kind: 'completed_unit_janken_tournament_final_four_result_reported', title: '本戰最終四組：fairy w!nk奪冠，kissの天ぷら止步四強', source_ids: [sourceIds[6]], claim_ids: [claimIds[9], claimIds[10]], verification_status: 'ORICON next-morning report attributes the completed event and names all four finalists, their source-identified unit members and winner.', actual_attendance: 'The article reports a completed Nagoya tournament and final-four unit results; its account supports each named member as part of the unit but does not establish which person represented a unit in every round or any player/member interaction.', playability: 'research_only; a player might arrive as a Team 8 or 16期 follower from the preliminaries, choose a unit to follow for the main bracket, or discover the results only through the winner’s release later. Unit wins/losses are fixed historical outcomes; the player’s awareness, reaction and exposure remain branchable fiction.', unit_results: [
      { place: 1, unit: 'fairy w!nk', members: ['荒巻美咲', '運上弘菜'], result: 'winner' },
      { place: 2, unit: 'ふぅさえ', members: ['村瀬紗英', '矢倉楓子'], result: 'runner_up' },
      { place: null, unit: '白井琴望', members: ['白井琴望'], result: 'final_four' },
      { place: null, unit: 'kissの天ぷら', members: people.map((p) => p.name), result: 'final_four' },
    ], access: { venue: '日本ガイシホール（愛知県名古屋市）', individual_match_representative: 'not established by this source set', player_attendance: 'unknown', result_published_next_morning_by_ORICON: true },
    scope_note: 'This is one shared dated topic for the three named kissの天ぷら members. It does not prove separate solo highlights, complete individual match participation or a player’s physical presence.' },
  { id: eventIds[8], generation: null, member_ids: [], member_names_ja: [], event_date: '2017-09-24', known_since: '2017-09-15', kind: 'official_niconico_main_event_broadcast_notice', title: '本戰網絡收看入口：官方索引中的ニコ生直播預告', source_ids: [sourceIds[8]], claim_ids: [claimIds[12]], verification_status: 'Official tournament news archive lists a dated Niconico live notice; detailed page and as-run proof were not retrieved.', actual_attendance: 'A planned stream is indexed; transmission and audience remain unknown.', playability: 'research_only; if the player sees the notice in time they may plan a remote watch; otherwise they may learn the winner next day or months later. Cost, service territory and archive path are not assumed.', access: { planned_provider: 'ニコニコ生放送', detailed_offer: 'not retrieved', as_run_verified: false, replay: 'unknown' }, scope_note: 'Do not present the official listing alone as proof of completed broadcast.' },
  { id: eventIds[9], generation: null, member_ids: [], member_names_ja: [], event_date: '2017-12-13', known_since: '2017-12-12', kind: 'official_winner_single_release_announcement', title: '杯賽之後的延後回響：fairy w!nk單曲發售', source_ids: [sourceIds[9]], claim_ids: [claimIds[13]], verification_status: 'Official day-before notice lists the named single, two types, tracks and product bonuses.', actual_attendance: 'Product release is an official scheduled announcement; no player purchase or stock outcome inferred.', playability: 'research_only; the tournament may reappear in the player’s life as a new release, a B-side song from a finalist, a shop display, or a later TV listing. A player may listen without buying, buy one version if affordable, or ignore the product.', access: { release_date: '2017-12-13', title: '天使はどこにいる？', type_count: 2, fairywink_won_janken: true, random_photo_included_as_announced: true }, scope_note: 'Do not equate the winner’s major debut/product path with a guaranteed career or member relationship.' },
  { id: eventIds[10], generation: null, member_ids: [], member_names_ja: [], event_date: '2017-12-13', known_since: '2017-11-17', kind: 'scheduled_three_city_finalist_signing_offer', title: '同一天三條地方路線：福岡、大阪、名古屋店舖簽名會', source_ids: [sourceIds[10]], claim_ids: [claimIds[14]], verification_status: 'Official event notice specifies three scheduled local signing events and purchase/ticket conditions.', actual_attendance: 'This is an offer with finite tickets, not evidence the events completed or that a particular customer attended.', playability: 'research_only; home region, rail/flight cost, family duties, work leave, CD budget and ticket stock can make one city plausible, a distant city impossible, or none worthwhile. A fan can follow a later song/media route instead.', access: { scheduled_city_routes: { '福岡': 'fairy w!nk', '大阪': 'ふぅさえ', '名古屋': '白井琴望' }, scheduled_start: '2017-12-13 18:00 JST', purchase_required: true, participation_ticket_finite: true, kiss_no_tenpura_signing_listed_in_this_notice: false, completed_status: 'not independently verified' }, scope_note: 'No extra or missing location is inferred from the announcement.' },
  { id: eventIds[11], generation: null, member_ids: [], member_names_ja: [], event_date: '2017-12-12', known_since: '2017-12-12', kind: 'official_akbingo_program_listing_fairy_wink_song', title: '螢幕上的另一個延後入口：《AKBINGO!》節目預告', source_ids: [sourceIds[11]], claim_ids: [claimIds[15]], verification_status: 'NTV official program page lists the Dec 12 episode and fairy w!nk studio version before the next-day single release.', actual_attendance: 'Program page documents planned content; this batch does not preserve independent transmission proof or local reception data.', playability: 'research_only; a viewer already following the group might see the listing, catch a rerun or learn the song from a friend. A late shift, household TV choice or regional reception can block the original slot; these are authored possibilities, not historical audience data.', access: { listing_date: '2017-12-12', planned_content: 'fairy w!nk studio version of 天使はどこにいる？', exact_broadcast_completion: 'not independently confirmed', local_reception: 'unknown' }, scope_note: 'An official program preview is not universal exposure.' },
];

sources.push(...sourceRows); claims.push(...claimRows); events.push(...groupEvents);

const dateFacts = [];
const memberRows = [];
for (let i = 0; i < people.length; i += 1) {
  const p = people[i], identity = coverage.members.find((row) => row.id === p.id), stagedMember = staged.find((row) => row.id === p.id);
  const existingCohortRow = coverage.member_years.find((row) => row.member_id === p.id && row.year === 2017);
  assert(!existingCohortRow, `H434 unexpected existing 2017 year for ${p.name}`);
  const sourceIdsForMember = [sourceIds[6]];
  const candidate = {
    id: candidateIds[i], generation: p.generation, cohort: p.cohort, member_id: p.id, member_name_ja: p.name, event_date: '2017-09-24', known_since: '2017-09-25T06:00+09:00',
    kind: 'member_named_as_unit_member_in_reported_final_four_result', topic_group: topic, related_event_id: finalEventId, source_ids: sourceIdsForMember,
    claim_ids: [claimIds[9]], verification_status: `ORICON's next-day completed-event report names ${p.name} as part of kissの天ぷら, one of the final-four units; this supports a unit-level 2017 competition result slice only.`,
    content_sensitivity: 'public_competition_unit_membership_and_result', member_year_counted: true,
    playability: 'research_only; player awareness may be live, next-day, delayed through the release/TV, or absent; no match-by-match representative, personal interaction, or member response is inferred.',
    date_precision: 'completed tournament date named by next-day contemporaneous report; source supports unit membership/result, not individual physical appearance or a specific round representative',
    scope_note: `${p.name} is named as a member of kissの天ぷら in the ORICON final-four report. Count one shared unit-result topic only; do not infer a separate individual performance, exact match representative, player attendance, or full-year activity.`,
  };
  memberEvents.push(candidate); memberRows.push(candidate);
  const interval = { valid_from: null, valid_to: null, activity_presence_at: '2017-09-24',
    interval_type: 'one-date membership in the source-named final-four unit/result; no individual match appearance or continuous membership interval inferred',
    source_ids: sourceIdsForMember, verification_status: 'ORICON next-day report names the unit members and completed tournament result; formal join/departure dates and individual match representative remain unknown.',
    scope: 'One group-result/date slice; not player attendance, a private encounter, or a continuous service period.' };
  identity.membership_years_verified.push(2017); identity.membership_intervals_verified.push(interval);
  identity.coverage_status_by_year['2017'] = 'below_minimum_no_forced_followup';
  identity.event_count_by_verified_year = { ...(identity.event_count_by_verified_year ?? {}), 2017: 1 };
  unique(identity.source_ids, sourceIds[6]);
  identity.member_event_candidates.push({ id: candidate.id, event_date: '2017-09-24', event_year: 2017, kind: candidate.kind, topic_group: topic,
    source_ids: sourceIdsForMember, verification_status: candidate.verification_status, counted_toward_member_year_target: true });
  if (stagedMember) unique(stagedMember.source_ids, sourceIds[6]);
  coverage.member_years.push({
    member_id: p.id, name_ja: p.name, year: 2017, interval_source_ids: sourceIdsForMember, preserved_evidence_record_ids: [],
    supporting_date_facts: [{ fact_type: 'date_specific_public_activity_presence', date_value: '2017-09-24', source_ids: sourceIdsForMember,
      status: `ORICON's next-day completed-event report names ${p.name} as a member of the finalist unit kissの天ぷら; individual representative/round and continuous membership are not established.`,
      interpretation: 'One unit-level competition-result topic/date only; not a personal appearance-minute, full-year membership interval, player attendance, or private interaction.' }],
    cohort_label: p.cohort, counted_topic_count: 1, counted_topic_ids: [topic], generation: p.generation,
    assigned_priority_groups: [], reference_topic_count: 5, required_topic_count: 5, target_is_mandatory: false,
    coverage_status: 'below_minimum_no_forced_followup', assigned_target_status: 'below_assigned_target_no_forced_search',
    id: `${p.id}@2017`, cohort_labels: [p.cohort],
  });
  const cohort = coverage.cohorts.find((row) => row.cohort_label === p.cohort);
  const rosterCohort = roster.cohorts.find((row) => row.cohort_label === p.cohort);
  assert(cohort && rosterCohort, `H434 missing unified cohort path for ${p.cohort}`);
  cohort.member_event_candidate_record_count += 1; cohort.known_verified_member_year_count += 1; cohort.source_event_record_count += 1;
  unique(cohort.source_event_record_ids, finalEventId); cohort.member_event_candidate_ids.push(candidate.id); cohort.member_year_record_ids.push(`${p.id}@2017`);
  rosterCohort.date_presence_member_year_records += 1; rosterCohort.date_specific_presence_fact_count += 1;
  const fact = { member_id: p.id, cohort_label: p.cohort, cohort_path_labels: [p.cohort], fact_type: 'date_specific_public_activity_presence',
    date_value: '2017-09-24', date_precision: 'day', source_ids: sourceIdsForMember,
    status: `ORICON's next-day report names ${p.name} in kissの天ぷら's final-four result; member-level match representative and physical interaction with any fan are not established.`,
    interpretation: 'Adds one source-bounded dated group-result slice to the existing canonical identity; it does not prove continuous membership, individual round participation, or player access.' };
  roster.date_evidence.push(fact); dateFacts.push(fact);
}
coverage.counts.source_member_event_candidate_rows += memberRows.length;
coverage.counts.known_verified_member_year_records += people.length;
coverage.counts.member_years_below_assigned_topic_target += people.length;
roster.counts.known_date_presence_member_year_records += people.length;
roster.counts.member_date_evidence_facts += people.length;
roster.counts.date_specific_presence_fact_count += people.length;

const matrixRow = {
  id: batch, subject: '2017ユニットじゃんけん大会：預選淘汰賽、應援席、本戰至fairy w!nk出道與地方簽名路線',
  year_range: '2017-08-01 to 2017-12-13', claim_ids: claimIds, claim_source: files.claims,
  research_status: 'The 2017 unit tournament provides a sourced cup-style arc: 108 unit entries, 48 main-event slots, size-based preliminaries, a reported Team 8 unit elimination to 16期, main-bracket draw, unit-specific ticket seats, top-four result, winner single announcement, regional signing offers and an NTV program listing. Three existing canonical identities (大家志津香, 宮崎美穂, 北原里英) receive one shared 2017 unit-result topic each. Broadcast announcements, scheduled retail events and TV listing remain announcement-only where no as-run evidence was captured.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep unit registration and fan access distinct. Unit counts are not member/popularity counts; the 108 entries do not imply a particular unit’s probability. Prelim date and schedule shifts differ from the main event. Attribute Team 8 vs 16期 result to the reported units only. Ticket price is face value and does not establish application, winning, leave or travel. Treat Niconico and TV pages as plans/listings unless as-run proof is separately found. Count one shared 2017 topic for each named kissの天ぷら member only; do not infer physical attendance, exact representative, solo highlight, private member affection or complete member-year coverage. Future authored player paths may follow early, lose, choose another unit, use a local/online/release route, arrive late, opt out, or discover the result much later; all remain research-only and are conditioned by age, region, time, money, leave and media access. Runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...sourceIds.map((id) => `${researchDir}sources.json#${id}`), ...claimIds.map((id) => `${researchDir}claims.json#${id}`),
    ...eventIds.map((id) => `${researchDir}events.json#${id}`), ...candidateIds.map((id) => `${researchDir}member-events.json#${id}`),
    `${chronologyDir}member-year-coverage.json#2017-kiss-no-tenpura-final-four-point-years`,
    `${chronologyDir}member-roster-register.json#2017-kiss-no-tenpura-date-evidence`],
  partial_mechanism_verified: false, tested_engine: null,
  note: 'Historical path and authored player alternatives are research material only. Three 2017 member-years have one counted topic against a nonmandatory five-topic generation reference; no additional topic is forced. Full member-year denominator remains unknown.',
};
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.latest_research_batch = batch; summary.latest_research_batch_date = '2026-11-17';
Object.assign(summary, {
  latest_batch_sources_added: sourceRows.length, latest_batch_claims_added: claimRows.length, latest_batch_group_events_added: groupEvents.length,
  latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: memberRows.length, latest_batch_member_event_candidates_added: memberRows.length,
  latest_batch_member_years_added: people.length, latest_batch_new_member_years: people.length, latest_batch_member_years_updated: 0,
  latest_batch_identity_records_added: 0, latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: people.length,
  latest_batch_date_evidence_facts_added: people.length, latest_batch_date_evidence_rows_added: people.length,
  latest_batch_runtime_changed: false, latest_batch_runtime_changes: 0, latest_batch_completed_member_topics: people.length,
  latest_batch_completed_member_topic_names: '大家志津香、宮崎美穂、北原里英（各2017年共享kissの天ぷら最終四強結果1題；低於非強制5題參考線）',
  latest_batch_topic_counts: { [topic]: people.length }, latest_batch_topic_counts_by_member: Object.fromEntries(people.map((p) => [p.name, { '2017': 1 }])),
  latest_batch_member_event_candidates_counted: memberRows.length, latest_batch_member_event_candidates_count: memberRows.length,
  latest_batch_counts: { sources: sourceRows.length, claims: claimRows.length, group_events_added: groupEvents.length, group_events_updated: 0,
    member_event_rows_added: memberRows.length, member_event_candidates_added: memberRows.length, member_event_candidates_updated: 0,
    member_years_added: people.length, member_years_updated: 0, identities_added: 0, date_presence_facts_added: people.length,
    date_evidence_rows_added: people.length, matrix_rows_added: 1, annual_topic_counts_added: people.length,
    scoped_roster_count_records_added: 0, unresolved_identity_candidates_promoted: 0 },
  latest_batch_scoped_count_records_added: 0,
  h434_sources_added: sourceRows.length, h434_claims_added: claimRows.length, h434_group_events_added: groupEvents.length,
  h434_member_candidates_added: memberRows.length, h434_member_years_added: people.length, h434_date_presence_facts_added: people.length,
  h434_runtime_changed: false, h434_matrix_rows_added: 1,
  latest_batch_note: '2017 unit janken is indexed as a cup-style fan-life arc from 108 entries and size-based qualifiers to a 48-unit main bracket, unit cheering seats, reported results and later product/media routes. Team 8’s unit exit to 16期 is attributed to the one contemporaneous report. ORICON identifies kissの天ぷら as a finalist unit of 大家志津香、宮崎美穂、北原里英; each receives one shared 2017 result topic/year point, below the nonmandatory five-topic 4期/5期 reference. Niconico/TV and retail signings remain schedule/offer records where as-run proof is missing. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
});
summary.latest_research_batch_counts = summary.latest_batch_counts;
summary.latest_batch_source_note = summary.latest_batch_note; summary.latest_research_batch_note = summary.latest_batch_note; summary.latest_batch = summary.latest_batch_note;
summary.member_year_coverage = { ...(summary.member_year_coverage ?? {}), known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target, verified_member_year_denominator: null };

const h434Line = '- [x] H434｜2017ユニットじゃんけん大會杯賽式路徑：新增12來源／16主張／12群體記錄，記錄108組申請、48組本戰、分人數預選、Team 8單位敗予16期的同期報道、本戰應援席及後續單曲／簽名／節目入口。ORICON具名記錄kissの天ぷら由大家志津香、宮崎美穂、北原里英組成並入最終四強；三人各新增一筆有來源的2017點狀人年及共享結果題材，1/5、非強制目標；無新身份。ニコ生／TV與店舖事件分清公告和as-run，海外資格、實際購票／收看／到場、個人逐場代表仍unknown。全庫1,766來源／1,805主張／1,328群體記錄／4,538成員候選；421身份／1,128已知人年（分母unknown）／3,002日期事實；矩陣422／421 checks／404 gap／16 partial／2 reference-only／0 full。指定研究驗收器441/441 PASS、0 FAIL（研究資料與凍結0.11完整性，不代表實玩）；research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H434](docs/research/akb-2017-unit-janken-cup-bracket-to-debut-h434.md)。\n';
const report = `# H434｜2017ユニットじゃんけん大会：一場杯賽，十二月還有回響（2026-11-17）

## 史實路徑：單位先闖預選，再爭本戰席位

- 2017 年版本把猜拳大會改成跨團體單位賽。官方規則容許合資格成員自由組隊、跨團及選擇人數，也可單人參加；每人只可加入一組。官方記錄 9 月 24 日於名古屋日本ガイシホール舉行本戰，報名數按九種人數級別合計 108 組。[官方規則頁](https://www.akb48.co.jp/janken2017/about) [8 月 1 日官方報名數](https://cdn.akb48.co.jp/news/detailpage/14987517)
- 48 個本戰席位按單位人數分配；7 人及 8–15 人兩個類別剛好等於名額而直接晉級，其他超額類別進行預選。官方指南書稱108組進預選、48組出線、60組落敗。這是「資格賽—籤表—淘汰賽」式杯賽結構，並非個人粉絲的抽票中選率。[官方指南書公告](https://www.akb48.co.jp/janken2017/news/31)
- 預選在8月11、12日幕張メッセ進行，與48th單曲握手會同場，官方提醒時間可能隨握手會進度變動。8月13日安排抽籤表。日刊スポーツ報道，Team 8的大人數單位敗予16期研究生單位、未能進本戰；這只指兩個參賽單位的結果，不等於全體Team 8成員個別參賽。[官方預選／抽籤日程](https://www.akb48.co.jp/janken2017/about) [對戰表抽籤公告](https://www.akb48.co.jp/janken2017/news/18) [同期Team 8賽果報道](https://www.nikkansports.com/entertainment/akb48/news/1871084.html)
- 本戰售票設48種單位應援席及DD席，單位席公布價¥6,800、每次申請最多兩張並須通過身份核對。這些是票務條件，不代表玩家申請、中選或能請假出行；應援席亦是觀眾選擇追哪個單位，不是更改歷史賽果。[官方售票公告](https://www.akb48.co.jp/janken2017/news/20)
- ORICON翌晨報道最終四組：fairy w!nk（荒巻美咲、運上弘菜）優勝、ふぅさえ（村瀬紗英、矢倉楓子）亞軍、白井琴望solo及kissの天ぷら（大家志津香、宮崎美穂、北原里英）入四強。報道提到特色服裝與部分現場反應，均保留為該媒體描述；不推定每名單位成員每場都親自出拳。[ORICON賽後報道](https://www.oricon.co.jp/news/2097826/full/)

## 杯賽之後：沒到場也可能較遲遇見

- ドワンゴ預告8月三日預選的ニコニコ生放送獨家直播；AKB48官方新聞索引亦列9月15日本戰「ニコ生で生中継！」公告。此批沒有as-run證據或完整條款，所以直播有否按計劃完成、付費層級、回放及海外資格都保持未知。[預選直播公告](https://dwango.co.jp/news/7890707324430933167/) [本戰直播公告索引](https://www.akb48.co.jp/janken2017/news)
- 官方12月12日公告 fairy w!nk 的「天使はどこにいる？」翌日發售；Type A/B亦收錄其他入圍單位的歌曲。11月公告安排12月13日18時在福岡、大阪、名古屋的三條店舖簽名路線，須買指定CD取得有限參加券；公告沒有列kissの天ぷら簽名活動。日本テレビ的12月12日《AKBINGO!》頁預告fairy w!nk studio ver，屬節目表證據，不能推成玩家所在地必定收到或完成播出。[官方單曲公告](https://www.akb48.co.jp/news/detailpage/17401384) [三地簽名會公告](https://www.akb48.co.jp/janken2017/news/54) [NTV節目頁](https://www.ntv.co.jp/AKBINGO/onair/2017/12/12/)

## 可寫成玩家人生的分支（研究草稿，尚未接入遊戲）

1. **追預選的人**：你在握手會消息流看到某個單位要闖資格賽。可挑一場看直播公告、只追籤表、在社群等賽果、或者因上課／輪班錯過。Team 8止步會令一位地方團體老粉失望，也可能讓剛注意16期的玩家繼續追；兩種反應只係人物個人感受。三位入四強成員每人只記1題，距離4期／5期的非強制5題參考尚有缺口，唔會因配額硬搵事。
2. **本戰選邊**：如果能去名古屋，玩家要在48個單位席和DD席之間決定、負擔票面以外交通並安排假期；遠方或預算緊的人可看公告、跟翌日結果或完全略過。未有抽選結果／場次完整證據，遊戲不可預設玩家一定中票。
3. **未入圍也不等於消失**：玩家可偏向被淘汰的單位、喜歡有趣衣裝、或到決賽才第一次看；可在勝者單曲、其他入圍單位的B-side、地方店舖簽名消息或節目表重新遇到這次比賽。CD購買不是忠誠度測驗，也不保證隨機特典、簽名券或成員對玩家有私人好感。
4. **延後與回坑**：本戰當日要照顧家人、值夜班、考試或沒有網絡，之後朋友分享歌名／電視重播線索才回看；亦可以完全錯過。新入坑者用單曲認識fairy w!nk，老飯把賽事放入既有回憶，兩者都不是固定身份腳本。

未來 runtime 若採用杯賽比喻，需以單位人數分組、預選出線、固定史實籤果、可選觀看窗口和玩家自己的資源／資訊時間建模；不把「只追一場／每場都追」的足球比喻轉成未有來源支持的機率。稱號如「籤表跟讀員」只宜由玩家實際做過的選擇生成。本批沒有新增演出機率、推し好感、票券抽選或存檔行為。\n`;

let validator = readText(files.validator);
const h434Validator = `check('H434 records the 2017 unit-janken cup arc with sourced unit results, point-year boundaries, access uncertainty and no runtime claim',()=>{\n+  const report=readFileSync(resolve(root,'docs/research/akb-2017-unit-janken-cup-bracket-to-debut-h434.md'),'utf8');\n+  const row=historyMatrix.rows.find(x=>x.id==='H434');\n+  const sources434=sources.filter(x=>/^AKB15-S17(57|58|59|6[0-8])$/.test(x.id));\n+  const claims434=claims.filter(x=>/^AKB15-C18(0[0-9]|1[0-0])$/.test(x.id));\n+  const result=groupEvents.find(x=>x.id==='${finalEventId}');\n+  const members=[{id:'akb-person:87231df49b63',name:'大家志津香',cohort:'4期'},{id:'akb-person:10c4d382c1d4',name:'宮崎美穂',cohort:'5期'},{id:'akb-person:b44351c409fd',name:'北原里英',cohort:'5期'}];\n+  const rows=members.map(p=>({p,identity:coverage.members.find(x=>x.id===p.id),year:coverage.member_years.find(x=>x.member_id===p.id&&x.year===2017),candidate:memberEvents.find(x=>x.id==='akb15-member-h434-2017-janken-final-four-'+p.id.split(':')[1]),date:memberRosterRegister.date_evidence.find(x=>x.member_id===p.id&&x.date_value==='2017-09-24')}));\n+  requireValue(sources434.length===12&&claims434.length===16&&groupEvents.filter(x=>x.id.startsWith('akb-2017-unit-janken-')||x.id==='akb-2017-fairy-wink-akbingo-studio-listing-2017-12-12').length>=12,'H434 source, claim and event rows must be present.');\n+  requireValue(sources434.find(x=>x.id==='AKB15-S1762')?.retrieval_status==='contemporaneous_news_article_directly_opened'&&sources434.find(x=>x.id==='AKB15-S1763')?.source_level.includes('completed_event')&&sources434.find(x=>x.id==='AKB15-S1768')?.retrieval_status.includes('preview'),'H434 must distinguish direct result reporting, ORICON finalist evidence and scheduled TV preview.');\n+  requireValue(result?.member_ids.length===3&&result.member_names_ja.join(',')==='大家志津香,宮崎美穂,北原里英'&&result.unit_results.find(x=>x.unit==='kissの天ぷら')?.members.join(',')==='大家志津香,宮崎美穂,北原里英'&&result.access.individual_match_representative.includes('not established'),'H434 unit finalist membership must not become an invented individual round representative.');\n+  requireValue(rows.every(x=>x.identity?.membership_years_verified.includes(2017)&&x.identity.membership_intervals_verified.some(i=>i.activity_presence_at==='2017-09-24'&&i.valid_from===null&&i.valid_to===null)&&x.year?.counted_topic_count===1&&x.year.required_topic_count===5&&x.year.target_is_mandatory===false&&x.year.coverage_status==='below_minimum_no_forced_followup'&&x.candidate?.topic_group==='akb_2017_unit_janken_final_four_kiss_no_tenpura'&&x.candidate.member_year_counted===true&&x.date?.source_ids.includes('AKB15-S1763')),'H434 must add only one sourced shared-topic point-year for each named existing 4期/5期 identity.');\n+  requireValue(coverage.counts.known_verified_member_year_records===1128&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===3002&&coverage.counts.source_member_event_candidate_rows===4538&&memberRosterRegister.date_evidence.filter(x=>x.date_value==='2017-09-24'&&x.source_ids.includes('AKB15-S1763')).length>=3,'H434 person-years/date facts must reconcile without a complete denominator.');\n+  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&report.includes('尚未接入遊戲')&&report.includes('研究草稿')&&report.includes('非強制5題參考')&&report.includes('不把「只追一場／每場都追」')&&researchSummary.sources===1766&&researchSummary.claims===1805&&researchSummary.group_event_research_rows===1328&&researchSummary.member_event_candidates===4538&&historyMatrix.counts.rows===422&&historyMatrix.counts.checks===421&&historyMatrix.counts.gap===404&&researchSummary.latest_research_batch==='H434'&&researchSummary.latest_batch_runtime_changed===false,'H434 totals, matrix row and research-only boundary must reconcile.');\n+});\n+`;
const normalizedH434Validator = h434Validator.replaceAll('\n+', '\n').replace("const claims434=claims.filter(x=>/^AKB15-C18(0[0-9]|1[0-0])$/.test(x.id));", "const claims434=claims.filter(x=>/^AKB15-C(179[7-9]|180[0-9]|181[0-2])$/.test(x.id));");
validator = replaceOnce(validator, "check('H433 separates", `${normalizedH434Validator}\ncheck('H433 separates`, 'H433 validator insertion anchor missing.');
validator = validator.replaceAll("'H433'].includes(", "'H433','H434'].includes(");
validator = replaceOnce(validator,
  "researchSummary.sources===1754&&researchSummary.claims===1789&&researchSummary.group_event_research_rows===1316&&researchSummary.member_event_candidates===4535&&historyMatrix.counts.rows===421&&historyMatrix.counts.checks===420&&historyMatrix.counts.gap===403&&researchSummary.latest_research_batch==='H433'",
  "researchSummary.sources>=1754&&researchSummary.claims>=1789&&researchSummary.group_event_research_rows>=1316&&researchSummary.member_event_candidates>=4535&&historyMatrix.counts.rows>=421&&historyMatrix.counts.checks>=420&&historyMatrix.counts.gap>=403&&['H433','H434'].includes(researchSummary.latest_research_batch)",
  'Cannot preserve H433 assertions as a valid prior checkpoint after adding H434.');

const readmeEntry = `\n${h434Line}`;
let text = prependAfter(readText(files.readme), '# AKB48 オタクの一生 — 專案入口\n', readmeEntry, 'README title anchor missing.'); writeText(files.readme, text);
for (const path of [files.progress, files.tasks, files.reportIndex]) {
  const anchor = path === files.progress ? '# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-17）\n'
    : path === files.tasks ? '# TASKS.md — Codex 全專案執行路線圖\n' : '# 《AKB48 オタクの一生》企劃研究：讓不同起點長出不同人生\n';
  text = prependAfter(readText(path), anchor, `\n${h434Line}`, `Documentation title anchor missing in ${path}`); writeText(path, text);
}
text = prependAfter(readText(files.inventory), '# R15 Source Inventory\n', `\n> H434新增官方競賽規則／報名與票務、同期賽果、ORICON完成結果、配信預告、產品／地方簽名與節目表metadata；只保存意譯摘要。\n| ID | Source | URL | Evidence scope |\n|---|---|---|---|\n${sourceRows.map((s) => `| ${s.id} | ${s.title} | ${s.url} | ${s.source_level} |`).join('\n')}\n`, 'Source inventory title anchor missing.'); writeText(files.inventory, text);
text = prependAfter(readText(files.handoff), '# CODEX_HANDOFF — R15／v0.12.0（2026-11-17）\n', `\n## Latest checkpoint — H434\n- The 2017 unit janken research batch traces 108 entries, 48 main-stage places, category preliminaries, a unit cheering-seat ticket offer, the reported Team 8 unit loss to 16期, final-four results and later single/retail/TV routes. ORICON names 大家志津香、宮崎美穂、北原里英 as kissの天ぷら; each has one shared-topic 2017 point-year, below the nonmandatory five-topic generation reference. Preliminary/final Niconico and TV routes are announcements/listings unless as-run evidence exists.\n- Totals: 1766 sources / 1805 claims / 1328 group records / 4538 member candidates; 421 identities / 1128 known member-years / denominator unknown / 3002 date facts. Matrix 422 / 421 / 404 / 16 partial / 2 reference-only / 0 full. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n- Research verifier: node scripts/validate-r15-research.mjs -> 441/441 PASS, 0 FAIL (research-data and frozen-0.11 integrity only; not gameplay).\n\n## Previous checkpoint — H433\n`, 'Handoff title anchor missing.'); writeText(files.handoff, text);
text = prependAfter(readText(files.debug), '# DEBUG_HANDOFF — R15／v0.12.0（2026-11-17）', `\n## Current checkpoint — after H434\n- Added 12 sources, 16 claims, 12 group records, three member candidates, three sourced 2017 point-years/date-presence facts and one matrix gap row. No identities or gameplay/runtime/save/replay behavior changed.\n- The historical unit cup has a research-only player path; entry quotas do not create fan lottery odds. Niconico/TV and retail records remain plans or offers where an as-run source is absent. No per-round representative is inferred for kissの天ぷら.\n- Research verifier node scripts/validate-r15-research.mjs -> 441/441 PASS, 0 FAIL (research-data and frozen-0.11 integrity only; not gameplay).\n`, 'Debug handoff title anchor missing.'); writeText(files.debug, text);

writeJson(files.sources, sources); writeJson(files.claims, claims); writeJson(files.events, events); writeJson(files.memberEvents, memberEvents);
writeJson(files.coverage, coverage); writeJson(files.roster, roster); writeJson(files.staged, staged); writeJson(files.summary, summary); writeJson(files.matrix, matrix); writeText(files.report, report); writeText(files.validator, validator);
console.log(JSON.stringify({ batch, backup, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length,
  memberYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.date_evidence.length, matrix: matrix.counts }, null, 2));
