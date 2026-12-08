import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const summary = JSON.parse(read('output/r15-summary.json'));
const matrix = JSON.parse(read('config/qa/history-interaction-matrix.json'));
const validation = JSON.parse(read('output/r15/research-validation.json'));
need(summary.latest_research_batch === 'H394' && summary.sources === 1540 && summary.claims === 1573
  && summary.group_event_research_rows === 1155 && summary.member_event_candidates === 4176
  && summary.member_date_evidence_facts === 2712 && summary.history_matrix_rows === 382
  && summary.history_matrix_checks === 381 && summary.history_matrix_gaps === 364
  && summary.known_verified_member_year_records === 1011 && summary.verified_member_year_denominator === null
  && matrix.counts.fully_verified_contracts === 0,
  'H394 corpus, matrix, or unknown-denominator totals do not reconcile.');
need(validation.passed === 400 && validation.failed === 0
  && validation.scope.includes('not simulation tests or browser playthrough'),
  'The approved H394 research validator must pass 400/400 before finalization.');
summary.research_validation_passed = 400; summary.research_validation_failed = 0;
summary.research_validation_run_at = '2026-11-16';
summary.research_validation_note = '400/400 PASS after H394; research-data and frozen-0.11 integrity only, not simulation or browser playthrough.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 400, failed: 0, artifact: 'output/r15/research-validation.json' };
summary.latest_research_batch_counts = { sources: 3, claims: 3, group_events_added: 1, group_events_updated: 0,
  member_event_candidates_added: 0, member_event_candidates_updated: 0, member_years_added: 0,
  identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);

const heading = '### H394｜首部紀錄片「DOCUMENTARY of AKB48 to be continued」：特報、日更照片與預售入口（2026-11-16）';
const compact = '- [x] H394新增S1540–S1542／C1571–C1573、1筆團體紀錄片宣傳事件及1列矩陣。AKB48官方11月24日公告：預售票於11月25日起在上映影院櫃檯發售、1,500日圓、限定數量隨機私服生写真不可自選，部分影院可能不經手；同期ORICON描述首部紀錄片回顧2010年活動、素材為「超過1,000本」攝影帶（報道口徑，未獨立清點），ナビコン報告11月19日特報及「2010年の記録」日更照片。1月22日上映是公告計劃，不是本批as-run確認。新增0成員候選／identity／人年／日期presence。總庫1,540來源／1,573主張／1,155群體記錄／4,176成員候選；421身份／1,011已知來源人年（完整分母unknown）／2,712日期事實；矩陣382列／381 checks／364 gap／16 partial／2 reference-only／0 full；指定validator **400/400 PASS**。research-only，runtime／存檔／replay／凍結v0.11不變。見[H394研究稿](docs/research/akb-2010-first-documentary-trailer-photo-diary-and-presale-h394.md)。';
const staleTodo = '- [ ] H394：繼續查一條不重複的2010年成員公開工作、地方媒體／活動或晚入坑接觸路線；先比對既有事件與來源，按有名單／無名單分流，只為來源支持的個人參與建成員題材。';
const nextTodo = '- [ ] H395：檢視2011年既有事件索引，挑一項未重複、能呈現不同生活條件下接觸／錯過／延後回看路線的官方或同期題材；史實與後續實際結果分開，敏感事件保留跳過及非遊戲化處理。';
const report = [
  '# H394｜首部紀錄片「DOCUMENTARY of AKB48 to be continued」：宣傳、照片回顧與影院預售',
  '',
  '## 2010年的宣傳如何延伸到翌年觀影',
  '',
  'ナビコン於2010年11月19日17:27報道「DOCUMENTARY of AKB48 to be continued」特報已在AKB48官方YouTube頻道公開，並稱官方電影網站「AKB48/2010年の記録」每天更新照片。這是同期媒體對當日特報和日更宣傳內容的記錄；本批沒有逐日存檔，因此不推定所有日更都如期完成、照片中出現哪些成員，或玩家實際看過。[ナビコン同期報道](https://navicon.jp/news/9958/)',
  '',
  'ORICON於11月20日稱這是AKB48首部紀錄片，預定2011年1月22日上映，內容定位為追蹤團體2010年活動，並以「超過1,000本」攝影帶描述製作素材；報道列製作總指揮岩井俊二、導演寒竹ゆり及企劃秋元康。此處保留為同期報道口徑，沒有把帶數當成獨立審計，也沒有由片名或製作介紹推算完整片中場景／個人成員出演名單。[ORICON同期報道](https://www.oricon.co.jp/news/82235/full/)',
  '',
  'AKB48官方11月24日再公告，電影預定2011年1月22日在日本全國上映，預售票自11月25日起在上映影院櫃檯發售，票價1,500日圓。每張票原可附一張數量有限、不可自選的私服生写真；部分影院可能不經手該票／特典，特典售罄後則只售票，庫存需向各影院查詢。這是預售規則與未來上映安排，不是實際售票、庫存、入場或上映完成證明。[AKB48官方預售公告](https://www.akb48.co.jp/news/detailpage/5226)',
  '',
  '## 玩家遭遇草稿（尚未接入遊戲）',
  '',
  '- 看到官方特報或每日照片的人，可以停下來看、只收藏連結、等週末再回來，或當作普通宣傳略過；實際接觸取決於玩家的網絡、裝置、地區與作息，均屬遊戲分支，不是史實觀眾資料。',
  '- 預售出現時，角色可先查附近影院是否有售／有庫存，再按交通、手頭預算、學業／輪班和家庭安排決定購票、等正片、稍後從新聞認識、或放棄。隨機生写真不提供選成員，購票也不保證特典仍在。',
  '- 在日本以外，來源沒有證明當地上映、字幕、串流或可買到預售票；角色可以只看消息、問朋友、晚些時候另找合法入口，或不再追蹤。此處不把「日本全國上映」擴寫成全球發行。',
  '- 回看紀錄片可能讓不同年代才入坑的玩家補上2010群體記憶，但不能讓角色在上映前預知片中內容；喜歡、無感、被觸動或只記得一張照片都可成立，且不能代替全體粉絲反應。',
  '',
  '## 入庫、驗收與缺口',
  '',
  '- 新增3來源、3主張、1筆group-only宣傳事件及H394矩陣列；來源沒有具名成員出演／場景分工，故新增0成員候選、identity、人年、日期presence或個人情節。',
  '- 日本影院逐間售票／特典庫存、個人購票與觀影、片中逐場景／具名成員、每日照片完整更新、2011上映是否按計劃、海外上映／字幕／串流均unknown。',
  '- 總庫1,540來源／1,573主張／1,155群體研究記錄／4,176成員候選；421身份／1,011已知來源人年（完整分母unknown）／2,712日期證據；矩陣382列／381 checks／364 gap／16 partial／2 reference-only／0 full。',
  '- 指定驗證器 `node scripts/validate-r15-research.mjs`：**400 passed、0 failed**。只驗研究資料及凍結v0.11，不是遊戲實玩；H394仍research-only，沒有改runtime、舊存檔或replay。',
].join('\n');
write('docs/research/akb-2010-first-documentary-trailer-photo-diary-and-presale-h394.md', `${report}\n`);

for (const file of ['CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'TASKS.md']) {
  let text = read(file);
  if (!text.includes(heading)) {
    const lines = text.split(/\r?\n/);
    need(lines[0]?.startsWith('#'), `Cannot locate document title in ${file}.`);
    text = `${lines[0]}\n\n${heading}\n${compact}\n\n${lines.slice(1).join('\n')}`;
  }
  text = text.replace(staleTodo, nextTodo);
  if (!text.includes(nextTodo)) text = `${text.trimEnd()}\n${nextTodo}\n`;
  write(file, text);
}

let progress = read('PROGRESS.md');
if (!progress.includes(heading)) {
  const lines = progress.split(/\r?\n/);
  need(lines[0]?.startsWith('#'), 'Cannot locate PROGRESS.md title.');
  const section = `${heading}\n- **已完成**：核查首部紀錄片特報、2010年每日照片宣傳與影院預售條款，新增3來源、3主張、1群體事件及H394矩陣列。\n- **證據／測試**：ナビコン11月19日同期報道、ORICON 11月20日同期報道、AKB48官方11月24日票務公告；指定研究驗證器400 passed、0 failed，只驗研究資料及凍結v0.11。\n- **未完成／缺漏**：個別影院庫存、觀眾、每日圖片完整更新、實際上映與海外版本未知；來源沒有具名成員出演名單，0成員資料新增。尚未接入runtime。\n- **風險／待決策**：超過1,000本是同期報道口徑；日本全國上映與海外可及性分開。預售條款不等於購入／抽中／取得特典。無需負責人決策。\n- **下一步**：H395檢視2011索引，選取未重複的官方／同期事件，按有來源的地域、工作／學業時間和可延後接觸分支繼續擴寫。\n`;
  progress = `${lines[0]}\n\n${section}${compact}\n\n${lines.slice(1).join('\n')}`;
}
progress = progress.replace(staleTodo, nextTodo);
if (!progress.includes(nextTodo)) progress = `${progress.trimEnd()}\n${nextTodo}\n`;
write('PROGRESS.md', progress);

let inventory = read('SOURCE_INVENTORY.md');
const inventoryBlock = `## H394｜首部AKB48紀錄片預告、照片回顧及預售（S1540–S1542／C1571–C1573）\n- [AKB48官方預售公告2010-11-24](https://www.akb48.co.jp/news/detailpage/5226)直讀：11月25日起影院櫃檯發售、1,500日圓、限定不可自選私服生写真；部分影院可能不經手，庫存待各院查詢。2011-01-22日本全國上映為公告計劃。\n- [ORICON同期報道2010-11-20](https://www.oricon.co.jp/news/82235/full/)描述首部紀錄片涵蓋2010團體活動並以「超過1,000本」攝影帶描述素材；保留媒體口徑，不當審計數字。\n- [ナビコン同期報道2010-11-19](https://navicon.jp/news/9958/)報道YouTube特報及「2010年の記録」日更照片頁；未核逐日上架、地域可及或個別觀看。\n- 新增1筆group-only宣傳事件與H394矩陣列；0成員候選／identity／人年／date presence。指定validator 400/400 PASS；research-only。詳見[H394研究稿](docs/research/akb-2010-first-documentary-trailer-photo-diary-and-presale-h394.md)。\n\n`;
if (!inventory.includes('## H394｜')) inventory = inventory.replace(/^# R15 Source Inventory\s*\n/, (title) => `${title}\n${inventoryBlock}`);
write('SOURCE_INVENTORY.md', inventory);

let debug = read('DEBUG_HANDOFF.md');
const currentStart = debug.indexOf('## Current checkpoint — after H393');
const olderStart = debug.indexOf('## Current checkpoint — after H376');
const checkpoint = `## Current checkpoint — after H394\n- H394 records the first AKB48 documentary's 2010 campaign: Navicon's dated 11/19 report of the YouTube teaser and 「AKB48/2010年の記録」 daily-photo feature; ORICON's 11/20 account of the planned film's 2010 coverage, production credits and “more than 1,000 tapes” phrasing; and the 11/24 official advance-ticket notice.\n- The announced ticket sale begins 11/25 at screening-theater counters for 1,500 yen with a limited non-selectable private-clothes photo; some theaters may not handle it. The 2011-01-22 nationwide Japanese release is scheduled, not as-run evidence. No theater-level stock, named film cast, full photo run, player exposure or overseas screening is known.\n- Added 3 sources / 3 claims / 1 group campaign / 1 matrix row; 0 member candidates, identities, member-years or date-presence facts. Totals: 1,540 sources / 1,573 claims / 1,155 group records / 4,176 member candidates; 421 identities / 1,011 known member-years (full denominator unknown) / 2,712 date facts. Matrix 382 rows / 381 checks / 364 gaps / 16 partial / 2 reference-only / 0 full.\n- Approved validator: node scripts/validate-r15-research.mjs — 400 passed, 0 failed. Research-data integrity and frozen-v0.11 checks only; not gameplay, film release or theater-stock validation. Runtime, saves, replay and frozen v0.11 unchanged.\n- Next H395: inspect 2011 index for a distinct sourced group/member public event and conditional access path. Treat sensitive real-world events carefully; no spectacle or forced player exposure.\n\n`;
if (!debug.includes('## Current checkpoint — after H394')) {
  need(currentStart >= 0 && olderStart > currentStart, 'Cannot locate the active DEBUG_HANDOFF checkpoint boundaries.');
  debug = `${debug.slice(0, currentStart)}${checkpoint}${debug.slice(olderStart)}`;
  write('DEBUG_HANDOFF.md', debug);
}

console.log(JSON.stringify({ batch: 'H394', validator: '400/400 PASS', corpus: {
  sources: summary.sources, claims: summary.claims, groupEvents: summary.group_event_research_rows,
  memberCandidates: summary.member_event_candidates, identities: summary.unique_member_identity_records,
  knownMemberYears: summary.known_verified_member_year_records,
  memberYearDenominator: summary.verified_member_year_denominator,
  dateFacts: summary.member_date_evidence_facts, matrix: matrix.counts,
}, runtimeChanged: false, memberRowsAdded: 0,
report: 'docs/research/akb-2010-first-documentary-trailer-photo-diary-and-presale-h394.md', next: 'H395 inspect distinct 2011 source' }, null, 2));
