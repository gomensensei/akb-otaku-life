import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
function editLines(path, edit) {
  const absolute = resolve(root, path);
  const original = readFileSync(absolute, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  edit(lines);
  writeFileSync(absolute, lines.join('\n').replace(/\n/g, newline), 'utf8');
}
function replaceLine(path, predicate, replacement) {
  editLines(path, (lines) => {
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error(`Could not locate target line in ${path}`);
    lines[index] = replacement;
  });
}
function insertBefore(path, predicate, block) {
  editLines(path, (lines) => {
    if (lines.includes(block[0])) return;
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error(`Could not locate insertion marker in ${path}`);
    lines.splice(index, 0, ...block);
  });
}

const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const coverage = read(paths.coverage);
const roster = read(paths.roster);
const matrix = read(paths.matrix);
const reportPath = 'docs/research/akb-2005-sakura-no-hanabiratachi-pv-screening-h253.md';
if (sources.length !== 1272 || claims.length !== 1271 || events.length !== 1020 || memberEvents.length !== 3804 || coverage.counts.known_verified_member_year_records !== 977 || roster.counts.member_date_evidence_facts !== 2500 || ![245, 246].includes(matrix.rows.length)) {
  throw new Error('H253 data or derived indexes are not at the expected checkpoint.');
}
const claim = claims.find((row) => row.id === 'AKB15-C1271');
const event = events.find((row) => row.id === 'akb-2005-post-performance-sakura-no-hanabiratachi-pv-screening');
if (!claim || !event || !claim.source_ids.includes('AKB15-S01') || event.member_ids.length !== 0) throw new Error('H253 claim/event provenance is incomplete.');
const existing = matrix.rows.find((row) => row.id === 'H253');
if (existing && existing.claim_ids.join('|') !== 'AKB15-C1271') throw new Error('Existing H253 matrix row conflicts with this evidence.');

const report = `# H253 — 2005年12月27日「桜のはなびらたち」PV上映

## 核對結果

AKB48現行官方Chronicle的2005-12-27條目記錄「劇場公演終了後に『桜のはなびらたち』のPVを上映」。本批搜尋結果仍顯示這條官方年表文字；打開舊式按年份網址時已轉到AKB48官方首頁，因此沒有把搜尋結果說成當年原始公告，也沒有新增一份重複來源。現有來源索引保留了官方Chronicle先前直接檢視資料；本批新增主張只限於年表明載內容。

這條目提供的是團體層級、精確到日的回顧記錄，沒有列出是哪一場、當日公演場次、出演名單、入場／觀看條件、觀眾數或PV向公眾發布時間。它不證每位觀眾都看過，更不能推定玩家到場。歌曲首張CD於2006年2月1日發行是另一個既有時間點，不能把12月27日場內上映等同唱片公開發行。

## 後續玩法研究（尚未實作）

- 這類早期劇場影像可成為「表演後的團體回顧」素材，但歷史玩家觸發仍缺原始票務、觀眾／入場範圍、當年影像公開渠道與可得日期。當前只能列入歷史回顧，不做玩家必經或免費可看事件。
- 日後若找到來源，可按角色在秋葉原的距離、家庭／學校／工作安排與可用金錢，分出親歷、稍後接觸、聽朋友提及、完全錯過或略過等人生路徑；這些是遊戲設計方向，不是本條官方史料所證明的結果。
- 未核到的上映版本、完整影片內容、鏡頭、台詞或觀眾情緒不補寫；不載入／重製PV本身。

## 索引與驗收狀態

- 沿用AKB15-S01並新增C1271及一個不具名、無成員列的團體事件；0個成員題材、0個人年。事件仍為research-only，沒有接入runtime、存檔或replay。
- 更新後索引：1,272來源／1,271主張／1,020團體事件／3,804成員候選／977已核日期或年度人年／2,500日期事實；名冊與人年完整分母unknown。
- History matrix 246列／245檢查／229 gap／16 partial／1 reference／0 complete。指定研究validator 255/255 PASS；本稿不是遊戲實玩或存檔驗收。

## 來源

- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)：現行官方年表中的2005-12-27條目。舊式年度URL本輪轉址；以官方年表檢索文字及既有同頁來源紀錄為依據。原始2005通知／發行渠道／個人到場均unknown。
- [AKB48官方唱片目錄](https://www.akb48.co.jp/about/discography)：既有「桜の花びらたち」發行研究可佐證2006-02-01唱片日期，但不替代本條PV上映紀錄；本輪未據此推定PV公開日。
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const matrixRow = {
  id: 'H253',
  subject: '劇場公演後上映「桜のはなびらたち」PV的早期團體回顧',
  year_range: '2005-12-27 retrospective entry; original publication and access dates unknown',
  claim_ids: ['AKB15-C1271'],
  claim_source: paths.claims,
  research_status: 'Adds one anonymous group-only event from the current official Chronicle retrospective. The dated URL now redirects; the current official search result exposed the entry. No contemporaneous 2005 source, cast, audience or player access is established.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Preserve the dated post-performance PV screening only as a current official retrospective entry. Do not infer the show, cast, audience, admission rule, PV public release date or individual player exposure. Keep any future trigger conditional on a sourced access route; support delayed discovery, missed access and opt-out. Research-only until runtime and save/replay are implemented and exercised.',
  evidence: [
    `${paths.sources}#AKB15-S01`,
    `${paths.claims}#AKB15-C1271`,
    `${paths.events}#akb-2005-post-performance-sakura-no-hanabiratachi-pv-screening`,
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'One group-only retrospective record; no member topics or member-year additions. Screening is not an implementation claim or proof that all theater guests saw it.',
};
if (!existing) matrix.rows.push(matrixRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.checks = matrix.rows.length - matrix.counts.reference_study_only;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
write(paths.matrix, matrix);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
for (const [pattern, replacement] of [
  [/claims\.length === 1270/g, 'claims.length === 1271'],
  [/groupEvents\.length === 1019/g, 'groupEvents.length === 1020'],
  [/historyMatrix\.counts\.rows === 245/g, 'historyMatrix.counts.rows === 246'],
  [/historyMatrix\.counts\.checks === 244/g, 'historyMatrix.counts.checks === 245'],
  [/historyMatrix\.counts\.gap === 228/g, 'historyMatrix.counts.gap === 229'],
]) validator = validator.replace(pattern, replacement);
writeFileSync(validatorPath, validator, 'utf8');

const h253Line = '- [x] H253（2026-11-06）：AKB48現行官方Chronicle記2005-12-27劇場公演後上映「桜のはなびらたち」PV。舊式年份網址本輪轉址，新增主張僅按官方年表回顧保存；場次、cast、觀眾、入場途徑、PV公開日及玩家是否觀看均unknown。沿用S01，新增C1271／1 group-only事件／0成員列／0人年。總數1,272／1,271／1,020／3,804／977；日期事實2,500；矩陣246／245／229；指定研究validator 255/255 PASS。research-only，runtime／存檔／replay／0.11未改。詳見[H253研究稿](' + reportPath + ')。';
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H252（'), [h253Line]);
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H252（'), [h253Line]);
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 劇場MVP百場制度'), [
  '### 「桜のはなびらたち」PV劇場放映（H253；S01／C1271）', '',
  '- 現行官方Chronicle列2005-12-27劇場公演後上映PV。舊年份網址本輪轉址，官方索引仍顯示條目；保留官方回顧層級，不當成2005原始公告。',
  '- 場次、出演者、觀眾、入場條件、PV對外發布日及玩家接觸均unknown；沿用S01新增1主張／1團體事件，無成員候選／人年，research-only。詳見[H253研究稿](docs/research/akb-2005-sakura-no-hanabiratachi-pv-screening-h253.md)。', '',
]);
replaceLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,272來源、1,271主張、1,020團體事件、3,804成員事件候選；49列cohort索引、977個已核人年、日期事實2,500，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 246列（245檢查／16局部／229缺口／1參考／0完整）；指定研究validator 255/255 PASS。research-only不等於遊戲可玩。');

replaceLine('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), '> 研究狀態（2026-11-06）：R15累積1,272來源、1,271主張、1,020團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,500筆日期事實。完整名冊及人年分母仍unknown。H239–H253續查1期劇場初期、具名成員公開工作及早期舞台／媒體回顧；H253加入2005-12-27劇場公演後PV上映的官方回顧，不推玩家到場。History matrix 246列（245檢查／229缺口／16局部／1參考／0完整）；研究validator 255/255 PASS。H244–H253均research-only，runtime／存檔／replay／0.11未改。');
replaceLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H253續查1期早期活動及成員公開紀錄；H253補2005-12-27劇場公演後PV上映年表項目，接觸路徑未知。現有1,272來源、1,271主張、1,020團體事件、3,804成員候選、977已核人年、日期事實2,500；完整分母unknown。History matrix 246列（16局部／229缺口／1參考／0完整；245檢查），研究validator 255/255 PASS。H233–H253仍research-only，runtime／存檔／replay／0.11未改。詳見[H253研究稿](' + reportPath + ')、[H252研究稿](docs/research/akb-theater-mvp-milestone-history-and-current-rules-h252.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');

replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：'), '- **最新批次：H253。**現行官方Chronicle記2005-12-27劇場公演後上映「桜のはなびらたち」PV；本輪官方年表搜尋索引可見條目，舊年份網址已轉到官方首頁。新增C1271／1 group-only事件，0成員列／人年。場次、cast、觀眾、入場方法、PV公開日與玩家接觸unknown。現為1,272來源／1,271主張／1,020團體事件／3,804成員候選／977已核人年；日期事實2,500；矩陣246／245／229，validator 255/255 PASS。research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2005-sakura-no-hanabiratachi-pv-screening-h253.md.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,272來源、1,271主張、1,020團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,500日期事實；完整名冊與人年分母unknown.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：本批255/255 PASS；結果存於output/r15/research-validation.json。只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：'), '- **下一步**：依官方Chronicle接續核對2006-01-04「Dear My Teacher」PV劇場披露；分清年表回顧與當年可知／可看的時間，不推玩家接觸。');

insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- H252：'), [h253Line]);
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H252目前總數') || line.startsWith('- H253目前總數'), '- H253目前總數1,272／1,271／1,020／3,804／977；日期事實2,500，完整分母unknown；範圍證據6筆／3個cohort標籤／4份有界具名名單。矩陣246列／245檢查／229缺口／16局部／1參考／0完整；指定研究validator 255/255 PASS。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H252後目前索引') || line.startsWith('- H253後目前索引'), '- H253後目前索引為1,272／1,271／1,020／3,804／977；範圍記錄6筆／3個cohort標籤／4份具名範圍名單；研究validator 255/255 PASS，runtime未改。');

replaceLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,272、主張1,271；群體事件1,020、成員候選3,804、已核人年977；日期事實2,500。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H253指定研究validator 255/255 PASS。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **史料庫**：1,272來源'), '- **史料庫**：1,272來源／1,271主張／1,020團體事件／3,804成員事件候選。這些是來源支持的研究記錄，不能當成1,020個已寫好的互動事件；全期事件母數unknown。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **可玩性**：R15摘要列'), '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、229個缺口。靜態盤點仍有通用史實選項及抽象資源路徑；H253只增添一項劇場PV回顧研究，沒有接入runtime、觸發條件、選項、成本或存檔。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest-batch markers missing.');
  lines.splice(start, end - start, ...[
    '## Latest working batch', '',
    '- Batch: H253 — 2005-12-27 「桜のはなびらたち」 post-performance PV screening retrospective.',
    '- Completed: added one group-only claim/event from the current official Chronicle entry. The official search result surfaced the dated text; this pass found that the old year-specific page redirects to the official homepage. No contemporary 2005 source or new source record was added; existing S01 provenance was extended with the retrieval limitation.',
    '- Evidence: 0 new sources / 1 claim / 1 group-only event / 0 member topics / 0 member-years. Current total: 1,272 sources / 1,271 claims / 1,020 group events / 3,804 member-event candidates / 977 dated or year-level member records; 420 identities / 49 paths / 2,500 date facts; denominators unknown.',
    '- Matrix/validation: 246 rows / 245 checks / 229 gaps / 16 partial / 1 reference / 0 full; the designated research validator completed with 255/255 PASS. Earlier H252 failures came from literal checks that did not match the saved wording; those assertions are now aligned with the record and the reproducible H252 finalizer.',
    '- Story-design lead only: event cannot trigger from attendance until the show, access and player route are sourced; delayed discovery, missed access and opt-out remain future design possibilities, not facts.',
    '- Remaining: research 2006-01-04 「Dear My Teacher」 PV theater screening while preserving differences between the retrospective date and contemporaneous availability.',
    '- Runtime/save/replay/0.11: unchanged; H253 remains research-only.', '',
  ]);
});

console.log(JSON.stringify({ batch: 'H253 finalized', report: reportPath, counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, verifiedMemberYears: coverage.counts.known_verified_member_year_records, dateEvidenceFacts: roster.counts.member_date_evidence_facts, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap, researchValidatorExpected: 255 } }, null, 2));
