import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataDir = 'data/research/2026-10-25-akb-milestones';
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const readJson = (p) => JSON.parse(read(p));
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const writeJson = (p, value) => write(p, `${JSON.stringify(value, null, 2)}\n`);

const sources = readJson(`${dataDir}/sources.json`);
const claims = readJson(`${dataDir}/claims.json`);
const events = readJson(`${dataDir}/events.json`);
const members = readJson(`${dataDir}/member-events.json`);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const before = { sources: 1218, claims: 1212, events: 988, members: 3684, rows: 224, checks: 223, gaps: 207 };
const actual = {
  sources: sources.length,
  claims: claims.length,
  events: events.length,
  members: members.length,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length,
  gaps: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
};
if (JSON.stringify(actual) !== JSON.stringify(before)) throw new Error(`Unexpected H224 base: ${JSON.stringify(actual)}`);

const url = 'https://www.akb48-web.com/DFBL-7086/index.html';
if (sources.some((row) => row.url === url)) throw new Error('H224 product catalog URL already exists; inspect and enrich instead.');
const concert = events.find((row) => row.id === 'akb-2006-first-nippon-seinenkan-concert-night1');
if (!concert) throw new Error('Expected sourced first-night Nippon Seinenkan event is missing.');
const ids = ['AKB15-S1219', 'AKB15-C1213', 'akb-2007-first-concert-dvd-release', 'H224'];
if ([...sources, ...claims, ...events, ...matrix.rows].some((row) => ids.includes(row.id))) throw new Error('H224 ID collision; inspect before applying.');

const recovery = 'output/recovery/pre-h224-2026-11-03';
if (existsSync(resolve(root, recovery))) throw new Error(`Recovery snapshot already exists: ${recovery}`);
const recoveryFiles = [
  `${dataDir}/sources.json`, `${dataDir}/claims.json`, `${dataDir}/events.json`,
  'config/qa/history-interaction-matrix.json', 'scripts/validate-r15-research.mjs',
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md',
  'output/r15-summary.json', 'output/r15/research-validation.json',
  'docs/research/akb-2006-hashira-no-kai-autumn-festival-fan-route-h223.md',
];
for (const p of recoveryFiles) {
  const dest = resolve(root, recovery, p);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(resolve(root, p), dest);
}

const source = {
  id: 'AKB15-S1219',
  title: 'Sony Music Online Japan：AKB48首次青年館演唱會DVD商品目錄',
  url,
  published_at: null,
  publication_date_status: 'The catalog identifies the DVD release date as 2007-01-31; the page’s original publication/update date is not displayed.',
  retrieved_at: '2026-11-03',
  source_level: 'A_label_official_product_catalog_publication_date_unknown',
  observed_via: 'Directly opened the Sony Music Online Japan AKB48 product catalog. It lists DFBL-7086, DVD, release 2007-01-31, tax-included price ¥6,090. Its product copy describes the November 3–4, 2006 Nippon Seinenkan concerts and says the general ticket release sold out immediately. The latter is attributed promotional wording, not a ticket-office ledger or independent sales audit. The catalog does not prove a particular player bought, could afford, or could access the DVD.',
  content_sensitivity: 'official_product_metadata_and_attributed_label_promotional_copy',
  claims: ['AKB15-C1213'],
};
const claim = {
  id: 'AKB15-C1213',
  claim: 'Sony Music Online Japan的AKB48商品目錄列「ファーストコンサート『会いたかった～柱はないぜ！～』in 日本青年館 ノーマルVer.」為DVD、產品編號DFBL-7086，發售日2007-01-31，標價6,090円（含稅）。頁面宣傳文案稱2006-11-03、04兩日公演的一般售票「即完売」；此為唱片公司產品文案所述，不是票房結算或獨立售票紀錄。',
  source_ids: ['AKB15-S1219'],
  event_date: '2007-01-31',
  known_since: null,
  date_precision: 'The label catalog lists the product release date as January 31, 2007; the catalog page’s original publication date is not displayed. The November 3–4 live dates and sellout characterization appear as retrospective product copy.',
  verification_status: 'direct_label_product_catalog_for_title_catalog_number_release_date_and_tax_included_price; sellout_statement_is_attributed_promotional_copy_only',
  scope: 'Supports a dated later video-product route, not player ownership, device access, local stock, viewing or present-day availability. Do not turn the label’s sellout wording into an audited attendance or sales number. Link back to the live concert without assuming that anyone who missed it later bought or saw the DVD.',
};
const dvdEvent = {
  id: 'akb-2007-first-concert-dvd-release',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-01-31',
  known_since: null,
  kind: 'first_nippon_seinenkan_concert_video_product_release',
  source_ids: ['AKB15-S1219'],
  claim_ids: ['AKB15-C1213'],
  verification_status: 'Sony Music Online Japan catalog directly lists product number, format, release date and tax-included catalog price; sellout wording is attributed to the label’s promotional copy.',
  actual_attendance: 'This is a later video-product catalog entry; no individual purchase, ownership, viewing, device or regional availability is established.',
  playability: 'research_only; a future fictional route may contrast a costly live trip with a later home-video option, while supporting borrowing, waiting, learning through conversation, never obtaining the disc and opting out. The listed historical price is not current pricing and no DVD/access mechanic has been implemented or playtested.',
  scope_note: 'Related live group events: akb-2006-first-nippon-seinenkan-concert-night1 and akb-2006-nippon-seinenkan-and-unit-announcement. “Sold out” is the label’s product-copy claim, not an independently audited result.',
  related_event_ids: ['akb-2006-first-nippon-seinenkan-concert-night1', 'akb-2006-nippon-seinenkan-and-unit-announcement'],
};
const dayRow = {
  id: 'H224',
  subject: '青年館首演的延後觀看：官方DVD商品目錄、發售日與標價',
  year_range: '2007',
  claim_ids: ['AKB15-C1213'],
  claim_source: `${dataDir}/claims.json`,
  research_status: 'Directly opened the Sony Music Online Japan product catalog and confirmed the listed product number, DVD format, 2007 release date and tax-included catalog price. Its ticket sellout wording is retained as promotional copy only.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the 2006 live concert, the 2007 product release, the catalog price, and label promotional sellout language distinct. Do not infer individual purchase or viewing, device ownership, local stock or current price. Future fiction may allow a later video route, borrowing/waiting, never watching, hearing about the show later or opting out; no mechanic is implemented. Research only; runtime/save/replay unchanged.',
  evidence: [
    `${dataDir}/sources.json#AKB15-S1219`, `${dataDir}/claims.json#AKB15-C1213`,
    `${dataDir}/events.json#akb-2007-first-concert-dvd-release`,
    `${dataDir}/events.json#akb-2006-first-nippon-seinenkan-concert-night1`,
    'docs/research/akb-2007-first-concert-dvd-delayed-viewing-h224.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one label product source, one later-access claim and one DVD release group event; enriches the linked first-night event and adds no member topic/year.',
};

concert.source_ids = [...new Set([...concert.source_ids, 'AKB15-S1219'])];
concert.claim_ids = [...new Set([...concert.claim_ids, 'AKB15-C1213'])];
concert.scope_note = `${concert.scope_note} Sony Music Online Japan later listed the concert DVD as released 2007-01-31 at ¥6,090 tax included; its “sold out” phrase is promotional product copy, not an audited ticket report. See H224.`;
concert.playability = `${concert.playability}; later DVD product route researched in H224, but individual access remains unknown and runtime is unchanged`;

sources.push(source);
claims.push(claim);
events.push(dvdEvent);
matrix.rows.push(dayRow);
matrix.date = '2026-11-03';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;

const report = [
  '# H224｜現場之外仍有後來：日本青年館首演的DVD回看路徑',
  '',
  '**查核日：2026-11-03｜歷史資料截止：2026-10-23｜狀態：research-only**',
  '',
  '## 同一演唱會的兩種時間',
  '',
  '現有官方Chronicle及2006年11月3日的同期觀眾記錄已涵蓋「会いたかった～柱はないぜ！～」日本青年館首夜。這批不重複添加演出或觀眾情節，改補一個較晚出現的媒體入口：Sony Music Online Japan商品目錄列出DVD編號DFBL-7086，發售日2007年1月31日，含稅標價6,090円。',
  '',
  '同一商品頁形容2006年11月3、4日演唱會的一般售票「即完売」。這是唱片公司商品頁的宣傳文字；本研究沒有取得售票方結算或獨立售票紀錄，因此只保留為「唱片公司如此介紹」，不作為已審計的售票結果或入場總數。DVD目錄也不能證明玩家買到、買得起、擁有播放設備、在居住地買得到或真的看過。',
  '',
  '## 粉絲人生的分支草稿（未實裝）',
  '',
  '- 2006年能請假赴東京的學生或上班族，可以嘗試安排現場旅程；遠方、家庭照顧或工作班表可能令演出只能成為新聞。標價之外還有未知交通及票務成本，不補造完整預算。',
  '- 2007年商品目錄提供另一個日後接觸點：人物可以選擇把DVD列入儲蓄計劃、等朋友借看、先聽別人描述、暫時不買，或從未接觸影像。6,090円是當時目錄價格，不能顯示每個家庭的可負擔程度。',
  '- 看過DVD仍不等於當年到場；錯過現場不會抹掉粉絲身份，回看亦不必成為必經路線。',
  '',
  '這些人物路徑是原創條件提案，不是玩家參與史實，也尚未接入遊戲。沒有製作機率、消費獎勵或「買了就更愛AKB」的關係；借看、延後、只聽說、錯過和略過均保留。',
  '',
  '## 數據與驗收',
  '',
  '新增S1219／C1213／一筆2007年官方商品目錄群體事件，連到既有青年館首夜；新增成員候選與已核人年均為0。累計1219來源／1213主張／989群體事件／3684成員候選／944已核人年，人年完整分母unknown。History matrix 225列（224項檢查／208缺口／16局部／1參考／0完整）。本批research-only；未改runtime、存檔、replay或凍結0.11。',
  '',
  '## 來源',
  '',
  '- [Sony Music Online Japan：日本青年館首場演唱會DVD商品目錄](https://www.akb48-web.com/DFBL-7086/index.html)',
  '- [AKB48官方Chronicle：2006年演唱會及後續組別公告](https://www.akb48.co.jp/about/chronicle/index.php?year=2009)（既有S308，官方回顧頁原刊日unknown）',
  '- [2006-11-03同期觀眾報告](https://akb48.blog.fc2.com/blog-entry-302.html)（既有S524，供演出關聯；個人記錄不作票房統計）',
].join('\n');

writeJson(`${dataDir}/sources.json`, sources);
writeJson(`${dataDir}/claims.json`, claims);
writeJson(`${dataDir}/events.json`, events);
writeJson('config/qa/history-interaction-matrix.json', matrix);
write('docs/research/akb-2007-first-concert-dvd-delayed-viewing-h224.md', report);

const validatorPath = 'scripts/validate-r15-research.mjs';
let validator = read(validatorPath);
validator = validator.replaceAll('historyMatrix.counts.rows === 224 && historyMatrix.counts.checks === 223 && historyMatrix.counts.gap === 207', 'historyMatrix.counts.rows === 225 && historyMatrix.counts.checks === 224 && historyMatrix.counts.gap === 208');
validator = validator.replaceAll('sources.length === 1218 && claims.length === 1212 && groupEvents.length === 988', 'sources.length === 1219 && claims.length === 1213 && groupEvents.length === 989');
const h224Check = [
  "check('H224 concert DVD route separates catalog facts, promotional wording, and individual access', () => {",
  "  const row = historyMatrix.rows.find((entry) => entry.id === 'H224');",
  "  const source = sources.find((entry) => entry.id === 'AKB15-S1219');",
  "  const claim = claims.find((entry) => entry.id === 'AKB15-C1213');",
  "  const dvd = groupEvents.find((entry) => entry.id === 'akb-2007-first-concert-dvd-release');",
  "  const concert = groupEvents.find((entry) => entry.id === 'akb-2006-first-nippon-seinenkan-concert-night1');",
  "  const report = readFileSync(resolve(root, 'docs/research/akb-2007-first-concert-dvd-delayed-viewing-h224.md'), 'utf8');",
  "  requireValue(row?.claim_ids.join('|') === 'AKB15-C1213' && row.runtime_status === 'gap' && row.runtime_verified === false && !row.partial_mechanism_verified, 'H224 must remain a research-only matrix gap');",
  "  requireValue(source?.source_level.includes('label_official_product') && claim?.claim.includes('2007-01-31') && claim.claim.includes('6,090円') && claim.scope.includes('player ownership'), 'H224 must source the historical DVD release and price without inferring ownership');",
  "  requireValue(claim?.claim.includes('宣傳文案') && claim.scope.includes('audited') && dvd?.related_event_ids.includes('akb-2006-first-nippon-seinenkan-concert-night1'), 'H224 must keep the sold-out wording attributed and connect later viewing to the live event');",
  "  requireValue(concert?.claim_ids.includes('AKB15-C1213') && memberEvents.filter((entry) => entry.source_ids.includes('AKB15-S1219')).length === 0 && historyMatrix.counts.rows === 225 && historyMatrix.counts.checks === 224 && historyMatrix.counts.gap === 208, 'H224 must link the live event, add no member topic/year, and synchronize matrix totals');",
  "  requireValue(report.includes('6,090円') && report.includes('不等於') && report.includes('未實裝') && report.includes('即完売'), 'H224 report must distinguish later product access from live attendance and keep its runtime boundary');",
  '});',
].join('\n');
if (!validator.includes("check('H223 autumn festival")) throw new Error('H223 validator checkpoint is missing.');
if (validator.includes("check('H224 concert DVD")) throw new Error('H224 validator checkpoint already exists.');
validator = validator.replace("check('H223 autumn festival", `${h224Check}\n\ncheck('H223 autumn festival`);
write(validatorPath, validator);

const h224Line = '- H224 (2026-11-03)：新增Sony Music Online Japan官方商品目錄的2007年回看路徑：青年館初演DVD編號DFBL-7086、2007-01-31發售、含稅6,090円；「即完売」只作唱片公司宣傳文案，非票房核數。補強既有2006首夜演出／新增1來源、1主張、1 DVD發售群體事件／0成員候選／0人年；累計1219來源、1213主張、989群體事件、3684成員候選、944已核人年（分母unknown）；矩陣225列（224檢查／208缺口／16局部／1參考／0完整），研究validator待執行。research-only，runtime／存檔／replay／0.11凍結不變。詳見[H224研究稿](docs/research/akb-2007-first-concert-dvd-delayed-viewing-h224.md)。';
const nextLine = '下一步：H225轉入2007年，優先找同期官方／媒體來源中尚未形成可追溯遊戲遭遇的日常媒體、劇場制度、地方接觸或工作者路徑；先對照既有事件及成員矩陣，避免重做已有題材。';
for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const lines = read(p).split(/\r?\n/);
  const latest = lines.findIndex((line) => line.startsWith('- H223 (2026-11-03)'));
  if (latest < 0) throw new Error(`Missing H223 marker in ${p}`);
  lines.splice(latest, 0, h224Line, '');
  const next = lines.findIndex((line) => line.startsWith('下一步：H224'));
  if (next >= 0) lines[next] = nextLine;
  write(p, lines.join('\n'));
}
{
  const p = 'TASKS.md';
  const lines = read(p).split(/\r?\n/);
  const pending = lines.findIndex((line) => line.startsWith('- [ ] H224：'));
  if (pending < 0) throw new Error('Missing pending H224 task.');
  lines.splice(pending, 1, '- [x] ' + h224Line.slice(2), '- [ ] H225：轉入2007年，先對照既有劇場／媒體／地方事件，選一條有直接或同期可追溯來源的新增玩家路徑。');
  const latest = lines.findIndex((line) => line.startsWith('- [x] 最新總數：'));
  if (latest < 0) throw new Error('Missing latest totals in TASKS.md.');
  lines[latest] = '- [x] 最新總數：1219來源、1213主張、989團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H224新增1來源／1主張／1筆DVD發售事件，補強既有首夜演出／0成員候選／0人年；矩陣225列（208缺口／16局部／1參考／0完整），研究validator待執行。';
  write(p, lines.join('\n'));
}
{
  const p = 'SOURCE_INVENTORY.md';
  const lines = read(p).split(/\r?\n/);
  lines[2] = '最新總數：1219來源、1213主張、989團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。History matrix 225列（16局部／208缺口／1參考／0完整；計數欄224）；研究validator待執行。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster。';
  const marker = lines.findIndex((line) => line.startsWith('### 「柱の会」第1回秋祭り的一位參加者'));
  if (marker < 0) throw new Error('Missing H223 inventory section.');
  lines.splice(marker, 0,
    '### 青年館初演DVD的延後觀看路徑（H224；新增S1219／C1213）', '',
    '- Sony Music Online Japan列DFBL-7086 DVD於2007-01-31發售、含稅6,090円。頁面「一般售票即完售」是唱片公司宣傳文案，不是票房核數。',
    '- 新增一筆DVD商品事件並連回首夜現場；未推個人購買、播放、地區存貨或現今價格，不增成員題材／人年。詳見[H224研究稿](docs/research/akb-2007-first-concert-dvd-delayed-viewing-h224.md)。', '');
  write(p, lines.join('\n'));
}
{
  const p = 'README.md';
  let text = read(p);
  text = text.replace(/> 研究狀態：[^\r\n]*/mu, '> 研究狀態：R15累積1219來源、1213主張、989團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。H224補查青年館初演DVD延後回看路徑；矩陣225列（208缺口／16局部／1參考／0完整），研究validator待執行。內容仍research-only，未接runtime／存檔。');
  text = text.replace(/研究資料更新至2026-11-03，歷史事件資料截止2026-10-23；H223核對[^\r\n]*/mu, '研究資料更新至2026-11-03，歷史事件資料截止2026-10-23；H224核對Sony Music Online Japan的青年館首演DVD商品目錄：編號DFBL-7086、2007-01-31發售、含稅6,090円。頁面稱一般票即完售只按唱片公司宣傳文案記錄，不當作售票核數；個人購買、回看和地區存貨未知。累積1219來源、1213主張、989團體事件、3684成員候選、944已核人年；完整名冊／人年分母unknown。History matrix 225列（16局部／208缺口／1參考／0完整；計數欄224），研究validator待執行。全部research-only，runtime／存檔／replay／0.11未改；詳見[H224研究稿](docs/research/akb-2007-first-concert-dvd-delayed-viewing-h224.md)、[H223秋祭研究稿](docs/research/akb-2006-hashira-no-kai-autumn-festival-fan-route-h223.md)及[當前交接](CODEX_HANDOFF.md)。');
  write(p, text);
}
{
  const p = 'output/r15-summary.json';
  const summary = readJson(p);
  summary.sources = 1219;
  summary.claims = 1213;
  summary.group_event_research_rows = 989;
  summary.member_event_candidates = 3684;
  summary.history_matrix_rows = 225;
  summary.history_matrix_checks = 224;
  summary.history_matrix_gaps = 208;
  summary.history_matrix_partial = 16;
  summary.history_matrix_reference_only = 1;
  summary.history_matrix_full = 0;
  summary.research_validation_passed = null;
  summary.research_validation_failed = null;
  summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
  summary.latest_research_batch = 'H224';
  summary.latest_research_batch_note = 'H224 adds the official Sony Music Online Japan first-concert DVD catalog release date and tax-included price, treating its sellout wording as attributed promotional copy, and links a later viewing path to the 2006 live event; no member/year/runtime/save/replay/frozen 0.11 change.';
  summary.latest_batch_runtime_changed = false;
  summary.latest_batch_sources_added = 1;
  summary.latest_batch_claims_added = 1;
  summary.latest_batch_group_events_added = 1;
  summary.latest_batch_group_events_updated = 1;
  summary.latest_batch_member_event_rows_added = 0;
  summary.latest_batch_new_member_years = 0;
  summary.current_history_matrix = { rows: 225, checks: 224, fully_verified_contracts: 0, partial_mechanism: 16, gap: 208, reference_study_only: 1 };
  writeJson(p, summary);
}

console.log(JSON.stringify({ batch: 'H224', recovery, sourcesAdded: 1, claimsAdded: 1, groupEventsAdded: 1, groupEventsUpdated: 1, membersAdded: 0, totals: { sources: sources.length, claims: claims.length, events: events.length, members: members.length, matrix: matrix.counts } }, null, 2));
