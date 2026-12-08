import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const p = {
  sources: `${base}/sources.json`,
  claims: `${base}/claims.json`,
  events: `${base}/events.json`,
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2006-k2-opening-fan-access-adjustment-h280.md',
  inventory: 'SOURCE_INVENTORY.md',
  timeline: 'docs/research/akb-2005-2008-timeline.md',
  progress: 'PROGRESS.md',
  tasks: 'TASKS.md',
  codex: 'CODEX_HANDOFF.md',
  debug: 'DEBUG_HANDOFF.md',
  readme: 'README.md',
};
const ids = {
  sources: ['AKB15-S1300', 'AKB15-S1301'],
  claims: ['AKB15-C1312', 'AKB15-C1313'],
  event: 'akb-2006-k2-opening-fan-access-and-adjustment',
  officialOpening: 'akb-2006-team-k-seishun-girls-opening-day-seat-layout',
  nextDay: 'akb-2006-team-k-k2-second-day-and-cafe-window',
};
const readText = (file) => readFileSync(resolve(root, file), 'utf8');
const writeText = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
const readJson = (file) => JSON.parse(readText(file));
const writeJson = (file, value) => writeText(file, `${JSON.stringify(value, null, 2)}\n`);
function replaceOnce(file, before, after) {
  const text = readText(file);
  const bits = text.split(before);
  if (bits.length !== 2) throw new Error(`${file}: expected one copy of anchor, found ${bits.length - 1}`);
  writeText(file, bits[0] + after + bits[1]);
}
function insertBeforeUnique(file, predicate, marker, content) {
  const lines = readText(file).replace(/\r\n/g, '\n').split('\n');
  if (lines.some((line) => line.includes(marker))) return;
  const indexes = lines.map((line, i) => predicate(line) ? i : -1).filter((i) => i >= 0);
  if (indexes.length !== 1) throw new Error(`${file}: expected one insertion point for ${marker}, found ${indexes.length}`);
  lines.splice(indexes[0], 0, content, '');
  writeText(file, lines.join('\n'));
}

const sources = readJson(p.sources);
const claims = readJson(p.claims);
const events = readJson(p.events);
const matrix = readJson(p.matrix);
const summary = readJson(p.summary);
if (sources.length !== 1298 || claims.length !== 1311 || events.length !== 1042 ||
    matrix.counts.rows !== 268 || matrix.counts.checks !== 267 || matrix.counts.gap !== 251 ||
    ids.sources.some((id) => sources.some((row) => row.id === id)) ||
    ids.claims.some((id) => claims.some((row) => row.id === id)) ||
    events.some((row) => row.id === ids.event)) {
  throw new Error('H280 requires the verified H279 checkpoint; no files changed.');
}
const officialOpening = events.find((row) => row.id === ids.officialOpening);
if (!officialOpening || !readText(p.validator).includes("check('H279 separates the K2nd second-day witness from official access rules'")) {
  throw new Error('H280 anchors are missing; no files changed.');
}

const backup = resolve(root, 'output/r15/backups/h280-before-apply-retry3');
if (existsSync(backup)) throw new Error('H280 backup directory already exists; inspect it before proceeding.');
mkdirSync(backup, { recursive: true });
for (const file of [...Object.values(p)]) {
  const from = resolve(root, file);
  if (existsSync(from)) copyFileSync(from, resolve(backup, file.replaceAll('/', '__')));
}

const archiveJuly = {
  id: ids.sources[0],
  title: '河西報知器 Hatena 2006年7月 archive：7/8公演搜尋摘錄',
  url: 'https://kasaihouchiki.hateblo.jp/archive/2006/07',
  published_at: '2006-07-08',
  publication_date_status: 'The archive search excerpt labels the entry 2006-07-08「7/8公演」; no exact post timestamp or full entry was retrieved.',
  retrieved_at: '2026-11-07',
  source_level: 'D_contemporaneous_fan_blog_archive_search_excerpt_only',
  observed_via: 'Search-index excerpt of the author-maintained July 2006 archive. It displays a dated first-person entry about the Team K new-stage opening, a cancellation-wait number, a ticket number, an entry-order result and a seat. Directly opening the archive timed out/cache-missed; the individual post was not available. Treat all details as one author’s self-report, not ticket records or general rules.',
  content_sensitivity: 'Public fan diary excerpt about theater access; no private member-player relationship or broad fanbase claim.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full post or media mirrored',
  claims: [ids.claims[0]],
  retrieval_status: 'search_result_excerpt_only; archive fetch timed out; individual post not directly opened; one-author self-report',
};
const archiveNovember = {
  id: ids.sources[1],
  title: '河西報知器 Hatena 2006年11月 archive：K2回顧搜尋摘錄',
  url: 'https://kasaihouchiki.hateblo.jp/archive/2006/11',
  published_at: '2006-11-06',
  publication_date_status: 'The archive search excerpt labels the entry 2006-11-06「11/6公演」; no exact post timestamp or full entry was retrieved.',
  retrieved_at: '2026-11-07',
  source_level: 'D_contemporaneous_fan_blog_archive_search_excerpt_only',
  observed_via: 'Search-index excerpt of the author-maintained November 2006 archive. It displays a first-person entry titled 11/6公演; the author says this was their fiftieth K2 participation and retrospectively describes an initially unfamiliar feeling at the July 8 opening that became familiar through later viewings. Directly opening the archive timed out/cache-missed; use only the indexed wording as attributed personal reflection.',
  content_sensitivity: 'Public fan diary excerpt and subjective stage impression; no member personality, fan consensus or private interaction inferred.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full post or media mirrored',
  claims: [ids.claims[1]],
  retrieval_status: 'search_result_excerpt_only; archive fetch timed out; individual post not directly opened; one-author retrospective diary statement',
};
const claimJuly = {
  id: ids.claims[0],
  claim: '作者維護的2006年7月日記索引把一則內容標為7月8日公演。可見搜尋摘錄以第一人稱稱，作者原以為候補順序靠前也未必進得去，最後候補5番仍買到票；所得票號為250，抽選入場為第3巡，並坐到上手柱內最前排。這只記錄該作者對單日結果的回憶；不能推成候補5番的通用入場結果、售票數、抽選率、座位容量或保證中籤規則。',
  source_ids: [ids.sources[0]],
  event_date: '2006-07-08',
  known_since: '2006-07-08',
  valid_from: null,
  valid_to: null,
  date_precision: 'The archive index labels the entry 7/8公演. The original article and exact publication timestamp were not retrieved.',
  verification_status: 'search_index_excerpt_only_single_author_self_report; no direct article retrieval or independent attendance confirmation',
  claim_type: 'SINGLE_FAN_K2_OPENING_DAY_ACCESS_ACCOUNT',
  module: 'GROUP_HISTORY_AND_FAN_LIFE',
  sensitivity: 'normal',
  content_sensitivity: 'Public access anecdote; no named member interaction or general fan pattern claimed.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Use only as a low-confidence, attributed single-outcome story seed. A playable model would need separate historically valid access rules and must allow no ticket, a different seat, remote discovery or opting out; never derive probability or policy from this excerpt.',
};
const claimNovember = {
  id: ids.claims[1],
  claim: '作者維護的2006年11月日記索引把一則內容標為11月6日公演；可見摘錄稱作者累計參加Team K第二公演50場，回想7月8日初日最初覺得陌生／不習慣，其後隨觀看逐漸熟悉，並稱自己仍未看厭。這只表示同一位粉絲的主觀回顧及自述次數，並非舞台品質評價、全體觀眾共識或官方出席統計。',
  source_ids: [ids.sources[1]],
  event_date: '2006-07-08/2006-11-06',
  known_since: '2006-11-06',
  valid_from: null,
  valid_to: null,
  date_precision: 'The archive excerpt labels the retrospective entry 11/6公演 and refers back to the 7/8 K2 opening. Exact post timestamp and the article body were not retrieved.',
  verification_status: 'search_index_excerpt_only_single_author_retrospective; subjective stage impression and self-reported attendance count',
  claim_type: 'SINGLE_FAN_RETROSPECTIVE_STAGE_FAMILIARITY_TRAJECTORY',
  module: 'GROUP_HISTORY_AND_FAN_LIFE',
  sensitivity: 'normal',
  content_sensitivity: 'Public subjective fan reflection; not a member-character claim or consensus.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'May inspire a fictional route in which a new stage initially feels unfamiliar and later becomes meaningful, or never does. Do not make repeated attendance, loyalty, spending or stage approval a success condition. This archive excerpt is not a measured satisfaction trend.',
};
const fanEvent = {
  id: ids.event,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-07-08/2006-11-06',
  known_since: '2006-11-06',
  kind: 'single_fan_k2_opening_day_access_and_adjustment_trajectory',
  source_ids: ids.sources,
  claim_ids: ids.claims,
  group_relation: 'A single fan archive excerpt describes one reported route into the K2 opening day and the same author’s later adjustment to the new stage; it supplements the group opening-day record without establishing official ticket practice or audience response.',
  verification_status: 'Two search-index excerpts from one author-maintained blog archive; original entries unavailable; access and stage impressions remain attributed and low-confidence.',
  actual_attendance: 'The indexed July excerpt says the author got a ticket on the K2 opening day; the November excerpt says they had attended fifty K2 shows by then. Neither is independently confirmed and neither gives a complete cast.',
  playability: 'research_only; a future fictional player might fail to get a ticket, arrive too late, watch remotely, attend but initially find a new stage unfamiliar, grow familiar over later visits, or move on without returning. Work, school, location, transport, budget, caregiving and competing interests can shape access; this one excerpt supplies no odds or official access rules, and no runtime trigger is implemented.',
  scope_note: 'The source passages contain no verified member-specific work and create no member candidate. Keep all event details as one author’s indexed account; do not infer general admission rules, selection rates, exact capacity, a fan consensus, a member’s true personality or a private relationship. Relate the story to the separately sourced official K2 opening-day seating notice and H279’s next-day witness, but do not merge their authors or evidence.',
  related_event_ids: [ids.officialOpening, ids.nextDay],
};

sources.push(archiveJuly, archiveNovember);
claims.push(claimJuly, claimNovember);
events.push(fanEvent);
writeJson(p.sources, sources);
writeJson(p.claims, claims);
writeJson(p.events, events);

const matrixRow = {
  id: 'H280',
  subject: 'K2初日的候補票到場與其後對新公演漸熟：單一粉絲日記摘錄',
  year_range: '2006-07-08 to 2006-11-06; archive excerpts only',
  claim_ids: ids.claims,
  claim_source: p.claims,
  research_status: 'Two dated archive search excerpts by one fan report a ticket outcome on the K2 opening day and a later retrospective of becoming familiar with the stage. The original pages were not retrieved; all details remain low-confidence single-author testimony.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep this as one author-attributed, search-index-only fan trajectory connected to the official opening-day notice. Do not derive odds, capacity, ticket policy, typical attendance or group sentiment. A player path must preserve missed entry, remote discovery, non-conversion, later familiarity and moving on. Do not create a named-member topic from passages without a sourced member work. Runtime is not implemented.',
  evidence: [
    `${p.sources}#${ids.sources[0]}`,
    `${p.sources}#${ids.sources[1]}`,
    `${p.claims}#${ids.claims[0]}`,
    `${p.claims}#${ids.claims[1]}`,
    `${p.events}#${ids.event}`,
    'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=9',
    'https://ameblo.jp/akihabara48/entry-10014465169.html',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only; +2 archive-index source records/+2 claims/+1 group-only fan event; 0 member-event candidates, identities, member-years or date facts. The two excerpts are from the same author and are not independent corroboration.',
};
matrix.rows.push(matrixRow);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  checks: matrix.rows.length - matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
};
writeJson(p.matrix, matrix);

const report = `# H280 — K2初日進場與「慢慢看熟」的單一粉絲路徑\n\n## 資料取得與信度\n\n本批找到同一作者維護的「河西報知器」2006年7月與11月Hatena月索引。搜尋索引可見7月8日公演條目片段，以及11月6日公演條目的回顧片段；兩個索引頁在本次直接開啟時逾時／cache miss，個別原文未能直讀。因此只保存搜尋結果實際露出的短摘要，兩筆均標為低信度、同一作者的第一人稱自述；不視為獨立互證。\n\nAKB48官方Blog另於2006-07-08稱「青春ガールズ」當日為初日並說明劇場座席安排變動；官方目錄列公演期間2006-07-08至11-06及16名錄音成員。這兩條官方資料只界定舞台／座席背景，不核實該粉絲是否入場、座位結果或抽選規則。\n\n## 索引可見的個人經歷\n\n7月索引把條目標成「7/8公演」。作者稱自己排在候補第5位仍買到票，拿到250番，抽選入場第3巡，最後坐在上手柱內側最前排。這是一次自述結果，不可推成候補第5位通常可入場、當日容量、票數、抽選機率或未來玩家保證。原始文章未取得，故不把這些細節提升為已直讀的同期記事。\n\n11月索引顯示同一作者回顧自己到當時已參加K2公演50場，7月8日初看時曾覺得陌生／不習慣，後來逐漸熟悉，並說自己仍未看厭。這是單人觀感和自我計數；不代表舞台客觀品質、整體觀眾反應，也不能直接推論作者每天的追場頻率或所有成員同場。\n\n## 可用於人生模擬的關係（未接runtime）\n\n- 初日新聞與公演本身可吸引玩家，但到場會受周末工作、家庭安排、交通、所在地及候補結果影響；不應由這位作者的一次成功反推出入場機率。\n- 入場後也可能不立即喜歡新公演；日後重看、聽朋友談起或透過錄音／回顧再接觸，可能逐步熟悉，也可能一直無感或轉看別的團體。\n- 事件可以讓玩家只讀到一段網誌、沒買到票、只在咖啡區／後來資料庫得知，或完全錯過；這些路徑可合流至其他興趣，不要求成為固定劇場飯。\n- 不設強制連看、消費門檻、成功率或成員對玩家好感。本文沒有可引用的成員個人公開工作，故不建立個人名場面或成員候選。\n\n以上是研究提案，不是已實作的事件／機率／活動時間表／存檔記憶。\n\n## 索引與驗收\n\n- 新增2筆同作者月索引來源紀錄（S1300–S1301）、2項歸屬明確的主張（C1312–C1313）及1個group-only粉絲路徑事件。\n- 0成員候選、canonical身份、人年、日期存在事實；完整團體名冊與人年分母維持unknown。\n- 累計1,300來源／1,313主張／1,043團體事件／3,880成員候選／989已核人年／2,568日期事實。History matrix 269列／268檢查／252 gap／16 partial／1 reference／0 complete。\n- Research-only；runtime、存檔、replay與0.11凍結檔未改。\n\n## 來源\n\n- [河西報知器：2006年7月 archive](https://kasaihouchiki.hateblo.jp/archive/2006/07)：搜尋索引可見7/8公演的第一人稱進場摘要；原頁及個別文章未能直讀。\n- [河西報知器：2006年11月 archive](https://kasaihouchiki.hateblo.jp/archive/2006/11)：搜尋索引可見11/6作者對K2初日與累計觀看次數的回顧；同作者、非獨立佐證。\n- [AKB48官方Blog：K2「青春ガールズ」初日與座席調整](https://ameblo.jp/akihabara48/entry-10014465169.html)：官方當日公告；座席目的與配置描述不代表實際容量或個人觀演結果。\n- [AKB48官方目錄：Team K 2nd Stage「青春ガールズ」](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=9)：公演期間及錄音成員名單，非逐場出席證明。\n`;
writeText(p.report, report);

let validator = readText(p.validator);
for (const [before, after] of [
  ['sources.length === 1298', 'sources.length === 1300'],
  ['claims.length === 1311', 'claims.length === 1313'],
  ['groupEvents.length === 1042', 'groupEvents.length === 1043'],
  ['member_date_evidence_facts === 2568', 'member_date_evidence_facts === 2568'],
  ['memberEvents.length === 3880', 'memberEvents.length === 3880'],
  ['historyMatrix.counts.rows === 268', 'historyMatrix.counts.rows === 269'],
  ['historyMatrix.counts.checks === 267', 'historyMatrix.counts.checks === 268'],
  ['historyMatrix.counts.gap === 251', 'historyMatrix.counts.gap === 252'],
]) validator = validator.replaceAll(before, after);
if (validator.includes("check('H280 records the K2 opening fan path as archive-excerpt testimony'")) throw new Error('H280 validator check already exists; stop before adding it again.');
const h279Anchor = "check('H279 separates the K2nd second-day witness from official access rules', () => {";
const h279At = validator.indexOf(h279Anchor);
const resultAt = validator.lastIndexOf('const result = {');
if (h279At < 0 || resultAt < 0) throw new Error('H280 validator insertion anchors are missing.');
const h280Check = `check('H280 records the K2 opening fan path as archive-excerpt testimony', () => {\n  const july = sources.find((row) => row.id === 'AKB15-S1300');\n  const november = sources.find((row) => row.id === 'AKB15-S1301');\n  const access = claims.find((row) => row.id === 'AKB15-C1312');\n  const adjustment = claims.find((row) => row.id === 'AKB15-C1313');\n  const event = groupEvents.find((row) => row.id === 'akb-2006-k2-opening-fan-access-and-adjustment');\n  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H280');\n  const report = readFileSync(resolve(root, 'docs/research/akb-2006-k2-opening-fan-access-adjustment-h280.md'), 'utf8');\n  requireValue(july?.retrieval_status.includes('search_result_excerpt_only') && november?.retrieval_status.includes('search_result_excerpt_only') && july?.url.includes('/archive/2006/07') && november?.url.includes('/archive/2006/11'), 'H280 sources must remain two unavailable individual posts represented only by same-author archive excerpts');\n  requireValue(access?.event_date === '2006-07-08' && access?.verification_status.includes('search_index_excerpt_only') && access?.claim.includes('候補5番') && access?.claim.includes('不能推成'), 'H280 ticket outcome must stay dated, attributed, low-confidence and non-generalizable');\n  requireValue(adjustment?.event_date === '2006-07-08/2006-11-06' && adjustment?.verification_status.includes('search_index_excerpt_only') && adjustment?.claim.includes('主觀回顧') && adjustment?.claim.includes('非官方出席統計'), 'H280 stage familiarity must remain one fan’s retrospective, not a measured audience trend');\n  requireValue(event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.related_event_ids.includes('akb-2006-team-k-seishun-girls-opening-day-seat-layout') && event?.related_event_ids.includes('akb-2006-team-k-k2-second-day-and-cafe-window') && event?.playability.startsWith('research_only;') && !memberEvents.some((row) => row.source_ids.some((id) => id === 'AKB15-S1300' || id === 'AKB15-S1301')), 'H280 must add no member work or attendance candidate and must remain research-only');\n  requireValue(matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && report.includes('低信度') && report.includes('不建立個人名場面') && report.includes('未接runtime'), 'H280 report and matrix must preserve excerpt confidence, no forced member topic and no-runtime status');\n  requireValue(sources.length === 1300 && claims.length === 1313 && groupEvents.length === 1043 && memberEvents.length === 3880 && coverage.counts.known_verified_member_year_records === 989 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2568 && historyMatrix.counts.rows === 269 && historyMatrix.counts.checks === 268 && historyMatrix.counts.gap === 252, 'H280 totals must add two sources, two claims and one group-only event without member/date/person-year additions');\n});\n\n`;
validator = validator.slice(0, resultAt) + h280Check + validator.slice(resultAt);
writeText(p.validator, validator);

summary.sources = 1300;
summary.claims = 1313;
summary.group_event_research_rows = 1043;
summary.member_event_candidates = 3880;
summary.history_matrix_rows = 269;
summary.history_matrix_checks = 268;
summary.history_matrix_gaps = 252;
summary.research_validation_passed = null;
summary.research_validation_failed = null;
summary.research_validation_note = 'H280 validation pending; run node scripts/validate-r15-research.mjs. Research-data integrity only, not simulation/browser playability.';
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs',
  result: 'PENDING',
  passed: null,
  failed: null,
  artifact: 'output/r15/research-validation.json',
};
summary.latest_research_batch = 'H280';
summary.latest_research_batch_note = 'H280: two search-index excerpts from one fan author’s 2006 July and November archives describe a K2 opening-day ticket outcome and later stage familiarity. +2 source records, +2 claims, +1 group-only fan trajectory; 0 member topics, identities, member-years or date facts. Research-only.';
summary.latest_batch_sources_added = 2;
summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_event_rows = 0;
summary.latest_batch_runtime_changed = false;
summary.latest_batch = summary.latest_research_batch_note;
summary.latest = summary.latest_research_batch_note;
writeJson(p.summary, summary);

const entry = `### K2初日候補票與其後漸熟的單一粉絲路徑（H280；S1300–S1301／C1312–C1313）\n\n- 同一作者維護的2006年7月及11月Hatena archive搜尋摘錄，分別記其K2初日候補票經歷，以及到11月自述已看50場、最初覺得陌生而後來熟悉的主觀回顧。\n- 兩個月索引可見、個別原文未能直讀；單人自述、非獨立互證。票號／候補結果／座位及觀看次數不當作官方規則、機率或觀眾統計。\n- 新增2來源／2主張／1 group-only人生路徑；0成員候選／身份／人年／日期事實。research-only，見[H280研究稿](docs/research/akb-2006-k2-opening-fan-access-adjustment-h280.md)。\n\n`;
writeText(p.inventory, entry + readText(p.inventory));
insertBeforeUnique(p.timeline, (line) => line.startsWith('| 2006-07-08 | AKB官方Blog稱Team K'), 'H280 timeline row', '| 2006-07-08／2006-11-06 | 一名粉絲的K2初日候補票經歷及其後逐漸熟悉公演的回顧，只能由同作者月索引搜尋摘錄讀到 | [2006年7月索引](https://kasaihouchiki.hateblo.jp/archive/2006/07)、[11月索引](https://kasaihouchiki.hateblo.jp/archive/2006/11) | 個別原文未直讀、單人自述、非獨立互證；不推抽選率、入場政策、座席普遍結果或觀眾共識。H280 research-only，見[研究稿](akb-2006-k2-opening-fan-access-adjustment-h280.md) |');

const h280Progress = '- [x] H280（2026-11-07）：新增同一粉絲作者2006年7月、11月Hatena archive搜尋摘錄，分開記錄K2初日候補票一次成功的個人敘述，以及數月後稱累計看50場、由陌生感轉為熟悉的主觀回顧。個別文章未能直讀、不可作獨立互證；0成員題材／身份／人年／日期事實。新增2來源／2主張／1 group-only事件；總數1,300／1,313／1,043／3,880／989／2,568；完整分母unknown；矩陣269／268／252 gap／16 partial／1 reference／0 complete；validator待跑282項。research-only，runtime／存檔／replay／0.11未改。詳見[H280研究稿](docs/research/akb-2006-k2-opening-fan-access-adjustment-h280.md)。';
insertBeforeUnique(p.progress, (line) => line.startsWith('- [x] H279（2026-11-07）'), 'H280 PROGRESS item', h280Progress);
insertBeforeUnique(p.tasks, (line) => line.startsWith('- [x] H279（2026-11-07）'), 'H280 TASKS item', h280Progress);
replaceOnce(p.progress, '### 名冊、日期與人年索引更新（2026-11-06）', '### 名冊、日期與人年索引更新（2026-11-07）');
replaceOnce(p.progress, '- Batch: H279 — Team K「青春ガールズ」第二天的同期觀眾記錄與短時活動窗口。\n- Evidence: directly opened the 2006-07-09 report. One author lists sixteen performers, recounts an early ticket route, a missed short cafe activity and a later activity; estimates, prices and personal interactions remain attributed.\n- Index delta: +1 source／+2 claims／+1 group event／+16 shared member topics／+16 date-specific presence facts; +0 identities and member-years. Aggregate: 1,298 sources／1,311 claims／1,042 group events／3,880 member candidates／989 known member-years／2,568 date facts; complete denominators unknown.\n- Acceptance: matrix 268 rows／267 checks／251 gaps／16 partial／1 reference／0 complete; specified research validator 281/281 PASS, 0 FAIL (research integrity/frozen checks only).\n- Boundary: the official catalog supports stage-period/recording context, not exact-night attendance. The witness’s ticket, cutoff, cafe timing and prices are not official rules; dialogue was not copied. H278 remains a separate later fan-life retrospective.\n- Runtime/save/replay/0.11: unchanged; H279 remains research-only.', '- Batch: H280 — K2 opening-day single-fan access and adjustment trajectory, from archive excerpts only.\n- Evidence: two 2006 monthly archive search excerpts by the same author describe one self-reported cancellation-wait/ticket result on 7/8 and a 11/6 reflection on initially unfamiliar stage material becoming familiar. Individual posts were not retrieved; no independent corroboration.\n- Index delta: +2 archive source records／+2 claims／+1 group-only fan event; +0 member topics, identities, member-years and date facts. Aggregate: 1,300 sources／1,313 claims／1,043 group events／3,880 member candidates／989 known member-years／2,568 date facts; full denominators unknown.\n- Acceptance: matrix 269 rows／268 checks／252 gaps／16 partial／1 reference／0 complete; validator expected 282 checks pending run.\n- Boundary: these are one fan’s indexed account and subjective review, not official ticket rules, odds, capacity or audience sentiment. Official stage opening and seating sources remain separate. No named-member work was inferred.\n- Runtime/save/replay/0.11: unchanged; H280 is research-only.');

replaceOnce(p.codex, '- **最新批次：H279，研究驗收281/281 PASS。**同期單人報告直讀支持2006-07-09 Team K「青春ガールズ」第二天、16名該晚演出者及作者的早到／錯過短咖啡窗口／稍後遇見另一窗口回憶；票號、時間、取消候補、價格與互動均不作官方規則或普遍經驗。新增1來源／2主張／1團體事件／16共享成員題材與存在日期；0新身份／人年。總數1,298／1,311／1,042／3,880／989／2,568；分母unknown；matrix 268／267／251 gap／16 partial／1 reference／0 complete。官方錄音catalog只是stage期間背景，不證明逐場名單；runtime／存檔／replay／0.11不變。詳見[H279稿](docs/research/akb-2006-team-k-k2-second-day-and-cafe-window-h279.md)。', '- **最新批次：H280，指定研究validator待跑（282項）。**同一作者2006年7月、11月Hatena月索引搜尋摘錄，呈現K2初日一次候補票成功與數月後逐漸熟悉新公演的個人路徑；個別原文未直讀、非獨立互證。新增2來源紀錄／2主張／1 group-only事件；0成員候選、身份、人年或日期事實。總數1,300／1,313／1,043／3,880／989／2,568；分母unknown；matrix 269／268／252 gap／16 partial／1 reference／0 complete。不得把單人票務結果推成規則或機率；runtime／存檔／replay／0.11不變。詳見[H280稿](docs/research/akb-2006-k2-opening-fan-access-adjustment-h280.md)。');
replaceOnce(p.codex, '- 研究驗證器 `node scripts/validate-r15-research.mjs`：H279 281/281 PASS；只驗研究索引／矩陣／凍結hash，不驗遊戲可玩性。', '- 研究驗證器 `node scripts/validate-r15-research.mjs`：H280目標282項，待跑；只驗研究索引／矩陣／凍結hash，不驗遊戲可玩性。');
replaceOnce(p.codex, '- **下一步（依使用者優先次序）**：續查2006年K2公演期間其他可直讀的逐場回憶與官方公告，分開舞台名單、臨時咖啡活動、公共互動和粉絲個人感受；再拓展同年度外地宣傳、媒體／CD接觸及不同工作／家庭時間條件，不以同場名單灌成個人名場面。', '- **下一步（依使用者優先次序）**：先跑指定研究validator驗收H280。其後繼續找可直讀的K2逐場回憶、官方公告及2006年地域宣傳／媒體／CD接觸；search-index-only材料維持低信度，不硬湊個人名場面或把單人票務結果改成機率。');
replaceOnce(p.debug, '## 最新研究資料狀態\n\n- **H279研究驗收281/281 PASS**', '## 最新研究資料狀態\n\n- **H280研究驗收待跑（282項）**：兩個同作者2006年7月／11月Hatena月索引搜尋摘錄記一則K2初日候補票結果及後來逐漸熟悉新公演的主觀回顧。原文未直讀、非獨立互證；新增2來源／2主張／1 group-only人生路徑，0成員題材／身份／人年／日期事實。runtime／存檔／replay／0.11不變。\n\n- **H279研究驗收281/281 PASS**');
replaceOnce(p.readme, 'H239–H279續查2005–2007早期活動與地域／生活階段線索；', 'H239–H280續查2005–2007早期活動與地域／生活階段線索；');
replaceOnce(p.readme, 'H279新增K2第二天同期見證及16名出演者共享題材。現有1,298來源、1,311主張、1,042團體事件、3,880成員候選、989已核人年、日期事實2,568；名冊範圍9筆。History matrix 268列（267檢查／251缺口／16局部／1參考／0完整）；指定研究驗證器281/281 PASS。H244–H279仍research-only', 'H279新增K2第二天同期見證及16名出演者共享題材；H280另收同一粉絲作者的K2初日進場與適應回顧索引摘錄。現有1,300來源、1,313主張、1,043團體事件、3,880成員候選、989已核人年、日期事實2,568；名冊範圍9筆。History matrix 269列（268檢查／252缺口／16局部／1參考／0完整）；H280指定研究驗證器待跑282項。H244–H280仍research-only');
writeJson(p.summary, summary);

console.log(JSON.stringify({
  batch: 'H280', backup: 'output/r15/backups/h280-before-apply-retry3',
  sources: sources.length, claims: claims.length, group_events: events.length,
  member_event_candidates: summary.member_event_candidates,
  matrix: matrix.counts,
  validation: 'pending; run node scripts/validate-r15-research.mjs only',
}, null, 2));
