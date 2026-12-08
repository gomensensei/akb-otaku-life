import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const addExact = (rows, row, label) => {
  const existing = rows.find((candidate) => candidate.id === row.id);
  if (existing) {
    if (JSON.stringify(existing) !== JSON.stringify(row)) throw new Error(label + ' ' + row.id + ' exists but differs; review before changing it');
    return false;
  }
  rows.push(row);
  return true;
};

const sources = read(dataRoot + '/sources.json');
const claims = read(dataRoot + '/claims.json');
const events = read(dataRoot + '/events.json');
const matrix = read('config/qa/history-interaction-matrix.json');

const batchSources = [
  {
    id: 'AKB15-S630',
    title: 'ORICON：NMB48、2011年元日劇場デビューとbaseよしもと跡地の専用劇場を発表',
    url: 'https://www.oricon.co.jp/news/82684/full/',
    published_at: '2010-12-04T12:00:00+09:00',
    publication_date_status: 'The directly opened ORICON report is dated 2010-12-04 12:00 JST.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_major_entertainment_press_directly_accessed',
    observed_via: 'Directly opened the contemporaneous report. It says a December 4 press conference announced a January 1 first show at a new NMB48 Theater in the former base yoshimoto venue in Namba, and describes 25 first-generation research students. It is an announcement and does not prove the later performance, ticket result, or the reason for the difference from October 9 reports of 26 publicly introduced trainees.',
    content_sensitivity: 'Public group and venue history; keep the 25/26 source-and-date difference visible and do not infer an individual departure',
    claims: ['AKB15-C621'],
  },
  {
    id: 'AKB15-S631',
    title: 'Mynavi News：NMB48元日劇場公演、初日の公演内容與抽選受付公告',
    url: 'https://news.mynavi.jp/article/20101204-a035/',
    published_at: '2010-12-04T21:00:00+09:00',
    publication_date_status: 'The directly opened Mynavi News report is dated 2010-12-04 21:00 JST.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_japanese_news_report_directly_accessed',
    observed_via: 'Directly opened the full report. It describes 25 research students at the December 4 press conference; a planned 16-member Team N; the first show as 「誰かのために」, previously AKB48 Team A 3rd Stage; the former base yoshimoto room in YES-NAMBA building being renovated as NMB48 Theater; an announced daily-show plan; and a first-day lottery via the official site with entry December 6 at 18:00 through December 24 and winner email on December 25. These are contemporaneous reported announcement terms, not an official page capture or proof of ticket eligibility, application count, selection odds, or outcome.',
    content_sensitivity: 'Contemporaneous report of public schedule and ticket process; do not infer the full rules or lottery probability',
    claims: ['AKB15-C621', 'AKB15-C622'],
  },
  {
    id: 'AKB15-S632',
    title: '日刊スポーツ：第61回NHK紅白排練報道與SKE48／NMB48友情出演預告',
    url: 'https://www.nikkansports.com/entertainment/news/p-et-tp0-20101230-719281.html',
    published_at: '2010-12-30T11:45:00+09:00',
    publication_date_status: 'The directly opened article identifies the December 30, 2010 report time and December 29 rehearsal.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_japanese_sports_news_rehearsal_report_directly_accessed',
    observed_via: 'Directly opened the contemporaneous rehearsal report. It says 高橋みなみ described SKE48 and NMB48 as friendship guests for the upcoming December 31 AKB48 medley; it is a preview, not proof of the broadcast result, exact group breakdown, or a 130-person lineup.',
    content_sensitivity: 'Pre-broadcast announcement attributed to a public rehearsal report; do not treat as completed performance evidence',
    claims: ['AKB15-C623'],
  },
  {
    id: 'AKB15-S633',
    title: 'tokyohive：AKB48第61回紅白特別組曲中SKE48／NMB48客演的同日報道',
    url: 'https://www.tokyohive.com/article/2010/12/akb48ske48nmb48-perform-special-medley-at-61st-kohaku-uta-gassen-collab-with-mizuki-nana/',
    published_at: '2010-12-31',
    publication_date_status: 'The directly opened page is dated Friday, December 31, 2010; it says the broadcast had just begun, but gives no posting time.',
    retrieved_at: '2026-10-27',
    source_level: 'B_same_day_english_language_entertainment_report_directly_accessed',
    observed_via: 'Directly opened the same-day report posted during the 61st NHK Kōhaku broadcast. It reports that SKE48 and NMB48 made cameo appearances in the AKB48 medley, specifically mentioning 「ヘビーローテーション」 and 「ポニーテールとシュシュ」. Its 130-person stage phrase is not used as a cast count; no named NMB lineup or official NHK transmission log was retrieved.',
    content_sensitivity: 'Same-day secondary report of a group-level appearance; exact cast and official broadcast record remain unverified',
    claims: ['AKB15-C624'],
  },
  {
    id: 'AKB15-S634',
    title: 'WalkerPlus／関西ウォーカー：NMB48劇場初公演回顧與難波場址／票務資料',
    url: 'https://www.walkerplus.com/article/19666/',
    published_at: '2011-01-06',
    publication_date_status: 'The directly opened article is dated 2011-01-06 and retrospectively reports the January 1 opening performance.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporaneous_local_kansai_event_report_directly_accessed',
    observed_via: 'Directly opened the local Kansai Walker article. It reports that the January 1 first performance of 「誰かのために」 took place at the NMB48 Theater in Namba; 16 selected performers appeared; the theater had 240 seats and a 50-person cancellation-wait list, with applications reported above those capacities and a full house; the listed ticket price was 980 yen through January 13; and it gives the YES-NAMBA building address. These are the report’s account, not independently audited ticket counts or a player access record.',
    content_sensitivity: 'Local retrospective with attributed venue and ticket figures; do not infer exact demand, lottery odds, or a player winning a ticket',
    claims: ['AKB15-C622', 'AKB15-C625'],
  },
];

const batchClaims = [
  {
    id: 'AKB15-C621',
    claim: 'ORICON及Mynavi於2010-12-04報道，NMB48公布2011-01-01在大阪・難波新設專用劇場舉行首公演；劇場由前一日結束營業的baseよしもと場地改裝，初日演出「誰かのために」，原為AKB48 Team A 3rd Stage曾演出的作品。兩篇當時報道把一期研究生寫為25名；10月9日東京秋祭り的同期報道列26名（既有AKB15-C446），目前沒有來源交代人數變動，故按各報道日期／狀態保存，不推定退出者或原因。這是NMB48大阪據點及初日公布，不把NMB48成員編入AKB48期別。',
    source_ids: ['AKB15-S630', 'AKB15-S631', 'AKB15-S460', 'AKB15-S461'],
    event_date: '2010-12-04/2011-01-01',
    known_since: '2010-12-04',
    date_precision: 'The press-conference announcement is dated December 4; the opening was scheduled for January 1 and separately confirmed by a local post-event report.',
    verification_status: 'two_contemporaneous_reports_confirm_the_announcement; October_26_and_December_25_group_counts_are_date_specific_and_unreconciled',
    valid_from: '2010-12-04',
    valid_to: null,
    content_sensitivity: 'Public group and venue facts; the 26/25 count difference is unresolved and no unnamed member status is inferred',
    scope: 'Do not call December 4 the first public reveal (that is the October 9 Tokyo Aki Matsuri topic AKB15-C446). The team and theater details are NMB48 history, not an AKB generation assignment. Preserve the reported 26-versus-25 counts without inventing a departure or cause.',
  },
  {
    id: 'AKB15-C622',
    claim: 'Mynavi於2010-12-04報道，2011-01-01 NMB48劇場初日票券透過NMB48官方網站抽選，登記期為12月6日18:00至12月24日，當選者於12月25日收到電郵。関西ウォーカー其後報道劇場有240個座位及50個キャンセル待ち名額、申請超過兩者容量，並列票價980日圓、適用至1月13日。後者是地域媒體事後口徑，沒有申請人數、中選率、完整報名資格或個人中選／入場證據。',
    source_ids: ['AKB15-S631', 'AKB15-S634'],
    event_date: '2010-12-06/2011-01-13',
    known_since: '2010-12-04',
    date_precision: 'The December 4 report gives the January 1 application window and December 25 notification; a January 6 local recap supplies the ticket price and reported capacity/demand context.',
    verification_status: 'contemporaneous_report_of_official_site_lottery_window_plus_local_post_event_ticket_and_capacity_report',
    valid_from: '2010-12-04',
    valid_to: null,
    content_sensitivity: 'Reported ticket terms and local-reporter capacity/demand; exact application counts and winning odds unknown',
    scope: 'Do not calculate or invent a lottery probability, assume online access or travel was available, treat 980 yen as total trip cost, or say a player got in. Later performance dates and their ticket terms are not established by this claim.',
  },
  {
    id: 'AKB15-C623',
    claim: '日刊スポーツ於2010-12-30報道第61回NHK紅白歌合戦綵排，記錄高橋みなみ表示SKE48與NMB48將友情出演AKB48特別組曲；此為預告／綵排階段的計劃，不單獨證明實際播出。',
    source_ids: ['AKB15-S632'],
    event_date: '2010-12-31',
    known_since: '2010-12-30',
    date_precision: 'The source is a December 30 rehearsal report about the planned December 31 broadcast.',
    verification_status: 'contemporaneous_rehearsal_preview_attributed_to_takahashi; completion_not_established_by_this_claim',
    valid_from: '2010-12-30',
    valid_to: null,
    content_sensitivity: 'Attributed public rehearsal statement; not a complete group lineup or broadcast result',
    scope: 'Keep the announced guest plan separate from the same-day secondary report of the broadcast. Do not infer a 130-person group breakdown, the exact NMB cast, or that a particular player watched.',
  },
  {
    id: 'AKB15-C624',
    claim: 'tokyohive於2010-12-31、節目開始後的同日報道記錄SKE48與NMB48在第61回NHK紅白歌合戦的AKB48組曲中客演，並把「ヘビーローテーション」及「ポニーテールとシュシュ」列在相關客演段落。此為一篇同日英文娛樂報道的團體層級紀錄；本批沒有獨立NHK播出檔案、NMB個人出演名冊或人數分拆。',
    source_ids: ['AKB15-S633', 'AKB15-S632'],
    event_date: '2010-12-31',
    known_since: '2010-12-31',
    date_precision: 'The same-day report was posted during the live broadcast; posting time is not given. The preceding-day rehearsal report independently establishes that the sister-group appearance was planned.',
    verification_status: 'same_day_secondary_report_of_group_cameo_with_pre_event_plan_crosscheck; official_broadcast_record_and_named_cast_not_retrieved',
    valid_from: '2010-12-31',
    valid_to: null,
    content_sensitivity: 'Group appearance only; no unnamed performer is added to the AKB member-year table',
    scope: 'Do not reuse the report’s 130-person wording as a verified headcount or group split. The source supports an NMB group cameo report, not every NMB member’s appearance, a named member highlight, or the player’s viewing.',
  },
  {
    id: 'AKB15-C625',
    claim: '関西ウォーカー於2011-01-06回顧1月1日首公演已在大阪・難波NMB48劇場舉行，演出為「誰かのために」，由選出的16名成員演出，並列場址為大阪市中央区難波千日前12-7 YES NAMBAビルB1。報道確認團體初日演出發生，但沒有獨立驗票或全場具名名冊；本批不將NMB成員新增至AKB48期別成員事件表。',
    source_ids: ['AKB15-S634', 'AKB15-S630', 'AKB15-S631'],
    event_date: '2011-01-01',
    known_since: '2011-01-06',
    date_precision: 'The event occurred January 1; the local article confirming it was published January 6.',
    verification_status: 'directly_accessed_contemporaneous_local_post_event_report; 16_performers_reported_but_no_named_cast_in_this_source',
    valid_from: '2011-01-01',
    valid_to: null,
    content_sensitivity: 'Group-level completed performance and venue; named members and player attendance are not inferred',
    scope: 'The 16 is the local report’s selected performing group, not a claim that all first-generation trainees were on stage. No ticket holder, attendance count or full membership history is added.',
  },
];

const announcementId = 'nmb48-2010-new-year-theater-opening-announcement';
const kohakuId = 'nmb48-2010-kohaku-sister-group-cameo-report';
const theaterId = 'nmb48-2011-new-year-first-theater-performance-dareka-no-tameni';
const batchEvents = [
  {
    id: announcementId,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2010-12-04',
    known_since: '2010-12-04',
    kind: 'nmb48_namba_theater_opening_and_new_year_stage_announcement',
    source_ids: ['AKB15-S630', 'AKB15-S631'],
    claim_ids: ['AKB15-C621', 'AKB15-C622'],
    verification_status: 'two directly accessed contemporaneous reports confirm the press conference announcement; application terms are press-reported and later ticket outcome is separate',
    actual_attendance: 'A dated press conference and planned first show are documented; no player awareness, application, or attendance is inferred.',
    playability: 'research_only; region, media access, household plans, school/work schedule, transport, budget, website access and lottery outcome may condition a player route; no odds or runtime behavior implemented.',
    related_event_ids: ['akb-2010-tokyo-aki-matsuri-day-one-live-and-nmb-debut'],
    scope_note: 'This is the December 4 theater-opening announcement, not the October 9 group reveal. The former base yoshimoto venue, 2011-01-01 date, Team A 3rd Stage reuse, 25/26 source-count discrepancy, and 16-person future Team N announcement remain separate from player access.',
  },
  {
    id: kohakuId,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2010-12-31',
    known_since: '2010-12-30',
    kind: 'nmb48_reported_sister_group_cameo_in_61st_kohaku_akb48_medley',
    source_ids: ['AKB15-S632', 'AKB15-S633'],
    claim_ids: ['AKB15-C623', 'AKB15-C624'],
    verification_status: 'December 30 rehearsal preview plus same-day English-language report of completed group cameo; no official broadcast log or named NMB roster retrieved',
    actual_attendance: 'A contemporaneous secondary report describes an NMB48 group cameo; it does not identify the fictional player or all performers.',
    playability: 'research_only; the player may notice the planned or reported sister-group segment through a locally available broadcast/news path, miss it, or learn about it later; viewing is not assumed.',
    related_event_ids: [announcementId, theaterId],
    scope_note: 'A preview and same-day report support only the group-level arc. Do not adopt the 130-person wording as a verified cast or count; exact NMB members and the player’s household signal/access remain unknown.',
  },
  {
    id: theaterId,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2011-01-01',
    known_since: '2010-12-04',
    kind: 'nmb48_theater_first_performance_dareka_no_tameni',
    source_ids: ['AKB15-S630', 'AKB15-S631', 'AKB15-S634'],
    claim_ids: ['AKB15-C621', 'AKB15-C625'],
    verification_status: 'December announcement plus January 6 local post-event report establish the scheduled and completed first performance; ticket outcome is reported but not individually verified',
    actual_attendance: 'The first performance is confirmed by a local report; no fictional player attendance or complete named lineup is implied.',
    playability: 'research_only; the player can apply within the reported lottery window, attend only if their circumstances and result permit, follow a local report afterward, or keep family/work plans and skip without a fandom penalty.',
    related_event_ids: [announcementId, kohakuId],
    scope_note: 'The first NMB48 Theater performance used 「誰かのために」, previously AKB48 Team A 3rd Stage. The 16-person selection and 980-yen listed price are contemporaneous local-report details; no exact odds, individual attendance, or regional/outbound access is established.',
  },
];

const matrixRow = {
  id: 'H113',
  subject: '2010年NMB48大阪劇場公布、紅白客演報道與元日初公演',
  year_range: '2010-2011',
  claim_ids: batchClaims.map((row) => row.id),
  claim_source: dataRoot + '/claims.json',
  research_status: 'ORICON and Mynavi directly report the December 4 announcement of a Namba theater opening and January 1 first performance, including the first-stage title and a press-reported online lottery window. Nikkansports records the planned sister-group guest slot before the 61st Kōhaku broadcast; a same-day tokyohive report describes the group cameo, but an official transmission record and named NMB cast were not retrieved. A directly accessed January 6 Kansai Walker report confirms the January 1 theater performance, a selected 16-person stage, and attributed venue/ticket details. October reports in the linked earlier NMB reveal say 26; December reports say 25, and the difference is unresolved. No member-event rows are added to the AKB cohort axis.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the October 9 Tokyo public reveal (existing C446), December 4 Namba-theater announcement, the reported December 6–24 online lottery window, December 31 Kōhaku plan/result report, and January 1 completed theater performance in separate time states. Let Osaka locals, other Japanese regions and overseas players differ through evidenced media reach, actual schedule, family New Year plans, transport, budget and interest. Preserve 26-versus-25 report counts, leave ticket odds and exact cast unknown, and allow no contact, missed access, delayed news, and a decision to remain with AKB/other interests. The work is research-only; no runtime, save/replay, or browser claim.',
  evidence: [
    ...batchSources.map((row) => dataRoot + '/sources.json#' + row.id),
    ...batchClaims.map((row) => dataRoot + '/claims.json#' + row.id),
    ...batchEvents.map((row) => dataRoot + '/events.json#' + row.id),
    dataRoot + '/claims.json#AKB15-C446',
    'docs/research/akb-2010-nmb-namba-theater-launch-h113.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds five source records, five claims, three NMB48 group event records, and zero AKB member-event rows or member-years. NMB48 is retained as a separate group; no stage event is mapped to AKB cohort membership. The Kōhaku appearance is an attributed contemporary report, not an official cast or broadcast capture. All narrative routes are research-only.',
};

for (const row of batchSources) addExact(sources, row, 'source');
for (const row of batchClaims) addExact(claims, row, 'claim');
for (const row of batchEvents) addExact(events, row, 'event');
for (const sourceId of ['AKB15-S460', 'AKB15-S461']) {
  const source = sources.find((row) => row.id === sourceId);
  if (!source) throw new Error('Missing linked October 9 NMB reveal source ' + sourceId);
  if (!source.claims.includes('AKB15-C621')) source.claims.push('AKB15-C621');
}
addExact(matrix.rows, matrixRow, 'history matrix row');
matrix.date = '2026-10-27';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;

write(dataRoot + '/sources.json', sources);
write(dataRoot + '/claims.json', claims);
write(dataRoot + '/events.json', events);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({
  added_sources: batchSources.length,
  added_claims: batchClaims.length,
  added_group_events: batchEvents.length,
  added_member_events: 0,
  matrix: matrix.counts,
}, null, 2));
