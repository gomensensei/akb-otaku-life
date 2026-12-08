import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(path.resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(path.resolve(root, file), text, 'utf8');
const v = JSON.parse(read('output/r15/research-validation.json'));
if (v.passed !== 349 || v.failed !== 0) throw new Error('Expected H345 research validation 349/349 PASS.');
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H345' || summary.member_date_evidence_facts !== 2638) throw new Error('H345 summary is not synchronized with the canonical date-evidence register.');

const batch = '- **H345｜AKB1/48 PSP家用遊戲與在家入坑路線**（2026-11-16）：BANDAI NAMCO 2010發表資料、BANDAI NAMCO NEWS 22、マイナビ同期報道及2012官方出貨回顧；AKB官方頁只取得索引摘錄、直接讀取503。新增5來源／5主張／4團體事件／大島優子、板野友美、河西智美各1個共享發表會題材與日期presence；三人期別按名冊為2期／1期／2期。無新身份／人年。總數1,440／1,447／1,101／4,093；421身份、991已核人年（完整分母unknown）、2,638日期presence；matrix 333／332／316 gap／16 partial／1 reference／0 full；指定研究validator 349/349 PASS。2010概念明確標作遊戲虛構，不是成員私人感情；12月23日由12月25日同期報道核實，秋葉原零售展示只限一位記者所見的一間店。2012各作40萬出貨與系列百萬出貨只按出版商口徑，非零售售出或飯圈人數。修正summary過時的日期presence欄：canonical register為2,638，非新增52項；本批實際只新增3項。研究內容未接runtime，存檔／replay／凍結0.11未改。詳見[H345研究稿](docs/research/akb-2010-akb1-48-psp-game-and-home-fan-route-h345.md)。';
const next = '- **立即續做：**進入H346，查重後選2010年另一個可追溯的成員公開工作、地域文化或生活媒體入口；延續公告／完成、預定／出席、局部地點／普遍可及的證據分層。只有來源支持時才加成員題材，缺資料留unknown。只跑指定R15研究validator，不跑build／game／browser測試；runtime／存檔／replay／凍結0.11保持不變。';

function replaceLine(file, startsWith, replacement) {
  const text = read(file), eol = text.includes('\r\n') ? '\r\n' : '\n', lines = text.split(/\r?\n/);
  const i = lines.findIndex((line) => line.startsWith(startsWith));
  if (i < 0) throw new Error(`Missing line starting ${startsWith} in ${file}.`);
  lines[i] = replacement; write(file, lines.join(eol));
}
function insertAfterTitle(file, title, block) {
  let text = read(file); if (text.includes('H345｜AKB1/48 PSP家用遊戲')) return;
  const eol = text.includes('\r\n') ? '\r\n' : '\n'; const lines = text.split(/\r?\n/);
  if (lines[0] !== title) throw new Error(`Unexpected title in ${file}.`);
  lines.splice(1, 0, '', block, ''); write(file, lines.join(eol));
}
function between(text, start, end, replacement) {
  const i = text.indexOf(start); if (i < 0) throw new Error(`Missing ${start}`);
  const j = text.indexOf(end, i); if (j < 0) throw new Error(`Missing ${end}`);
  return text.slice(0, i) + replacement + text.slice(j);
}

insertAfterTitle('PROGRESS.md', '# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-16）',
  `### PSP遊戲把粉絲活動帶回家中（H345；S1437–S1441／C1443–C1447）\n\n- [x] 直讀BANDAI NAMCO 2010公告、公司NEWS 22、マイナビ同期發售週觀察與2012官方系列回顧；AKB官方頁直接讀取503，只保留其索引摘錄，不補其餘16名發表會出席者。核實9月14日發表會、12月23日實際發售及ソフマップ アミューズメント館一店展示；區分宣布、完成與單店觀察。\n- [x] 新增5來源／5主張／4團體事件；大島優子（2期）、板野友美（1期）、河西智美（2期）各計一次共享出席題材與日期presence；0身份／人年，新增3日期facts。官方的「48人都愛玩家、拒絕47人選1人」只記作虛構遊戲設定。2012各作40萬與系列逾100萬全是官方出貨口徑。\n- [x] 總數1,440來源／1,447主張／1,101群體事件／4,093成員候選；421身份、991已核來源人年（分母unknown）、2,638日期presence；matrix 333列（332 checks／316 gap／16 partial／1 reference／0 full）；指定研究validator 349/349 PASS。將summary的日期presence metadata由過時2,586同步為register實際2,638；本批只增加3項，沒有補造52筆。全部玩家路線research-only；runtime／存檔／replay／凍結0.11未改。詳見[H345研究稿](docs/research/akb-2010-akb1-48-psp-game-and-home-fan-route-h345.md)。`);

insertAfterTitle('TASKS.md', '# TASKS.md — Codex 全專案執行路線圖',
  `### PSP遊戲作為在家入坑路線（H345；S1437–S1441／C1443–C1447）\n\n- [x] 核實發表會與官方設定，將「戀愛」前提標為遊戲虛構；不把真實成員私情、購買、好感或真人互動放進事件結果。\n- [x] 以同期報道分開確認2010-12-23發售及一間秋葉原ソフマップ展示；2012出貨里程碑按出版商口徑保存。新增5來源／5主張／4事件／3名成員共享題材與日期presence，無新身份／人年。\n- [x] 總數1,440／1,447／1,101／4,093；421身份、991已核人年（分母unknown）、2,638日期presence；matrix 333／332／316 gap／16 partial／1 reference／0 full；指定研究validator 349/349 PASS。summary日期欄由2,586更正同步為register實際2,638；沒有新增52筆資料。故事research-only，凍結0.11未改。詳見[H345研究稿](docs/research/akb-2010-akb1-48-psp-game-and-home-fan-route-h345.md)。`);
replaceLine('TASKS.md', '- [ ] 下一批進入H345：', '- [ ] 下一批進入H346：查重後找2010另一條來源可追的生活／媒體／成員公開工作入口；來源不足保留unknown，不硬湊。');

const inventoryText = read('SOURCE_INVENTORY.md');
if (!inventoryText.includes('### 「AKB1/48 アイドルと恋したら…」與PSP在家粉絲路線（H345）')) {
  const eol = inventoryText.includes('\r\n') ? '\r\n' : '\n';
  const block = [
    '### 「AKB1/48 アイドルと恋したら…」與PSP在家粉絲路線（H345）', '',
    '- S1437 [BANDAI NAMCO GAMES 2010-09-14發表PDF](https://www.bandainamco.co.jp/files/56-024EFBC88AKB48EFBC89.pdf)：直讀確認PSP作品、虛構遊戲設定、四個版本建議價及預定發售日；「初の公式グッズ認定家庭用ゲームソフト」保留為發行方界定。',
    '- S1438 [AKB48官方新聞索引摘錄](https://www.akb48.co.jp/news/detailpage/5365)：索引顯示9/14發表會及大島優子、板野友美、河西智美等19人；原頁本輪直接讀取503，只使用可見摘錄，未補其餘16人。',
    '- S1439 [BANDAI NAMCO NEWS 22](https://www.bandainamco.co.jp/files/ir/newsletter/pdf/bn_news22.pdf)：第8頁直讀發表會回顧，稱19名AKB成員出席，明列大島優子、板野友美；篇章未顯示刊期日。',
    '- S1440 [マイナビニュース 2010-12-25](https://news.mynavi.jp/article/20101225-akibahobby/)：同期報道確認軟件23日已發售，記者描述ソフマップ アミューズメント館同梱物展示與成員畫面螢幕；限一家店，無排隊、售出或全國庫存證據。',
    '- S1441 [BANDAI NAMCO 2012-12-20官方回顧](https://www.bandainamco.co.jp/files/58E383BC30E38090EFBCA1EFBCA2E38080100E4B887E.pdf)：2010首作與2011二作各出貨40萬；第三作推出日首日25萬出貨後系列累計逾100萬。是出貨數，非零售售出或玩家人數。',
    '- 新增C1443–C1447、4個群體事件、3位具名成員同一場發表會共享topic；無身份／人年。遊戲前提為官方虛構、成員私人感情不作玩家回報。研究validator 349/349 PASS；[H345研究稿](docs/research/akb-2010-akb1-48-psp-game-and-home-fan-route-h345.md)。', '',
  ].join(eol);
  write('SOURCE_INVENTORY.md', block + inventoryText);
}

replaceLine('README.md', '> 研究狀態（2026-11-16）：',
  '> 研究狀態（2026-11-16）：R15累積1,440來源／1,447主張／1,101團體事件／4,093成員事件候選；421身份、49條路徑、991個已核來源人年、2,638筆日期事實，完整名冊與人年分母仍unknown。matrix 333列（332檢查／316 gap／16 partial／1 reference／0 full）；指定研究validator 349/349 PASS。H345新增PSP遊戲發表、19人發表會報道、秋葉原單店展示及2012官方出貨回顧；三位成員共享出席題材。官方浪漫設定是遊戲虛構。玩家故事research-only，runtime／存檔／replay與凍結0.11未改。');
replaceLine('README.md', '研究資料索引更新至2026-11-16',
  '研究資料索引更新至2026-11-16，歷史事件資料截止2026-10-23。H345新增BANDAI NAMCO官方PSP作品公告、公司NEWS 22發表會回顧、マイナビ同期發售週觀察及2012系列出貨回顧；AKB官方頁本輪僅取搜尋索引摘錄，直讀503。2010-12-23發售由同期報道確認；秋葉原展示只限ソフマップ アミューズメント館一店觀察。新增5來源／5主張／4團體事件／3名成員共享發表會topic與日期presence；0身份／人年。2012各作40萬出貨、系列逾百萬均非零售售出或粉絲人數。現累計1,440來源、1,447主張、1,101團體事件、4,093成員候選；421身份、991已核人年、2,638日期presence，完整分母unknown。matrix 333列（332 checks／316 gap／16 partial／1 reference／0 full）；validator 349/349 PASS。summary舊日期presence欄2,586已同步canonical register 2,638，此差額不是新增資料；H345新增3筆。玩家故事research-only，runtime／存檔／replay／凍結0.11未改。詳見[H345研究稿](docs/research/akb-2010-akb1-48-psp-game-and-home-fan-route-h345.md)。');

const handoffLatest = [batch, '', next].join('\n');
let codex = read('CODEX_HANDOFF.md');
codex = between(codex, '- **最新批次：H344；', '\n\n- **前批H329；', handoffLatest + '\n');
write('CODEX_HANDOFF.md', codex);
replaceLine('DEBUG_HANDOFF.md', '- H344新增', '- H345新增5來源／5主張／4群體事件／3成員共享發表會題材與日期presence；總數1,440來源／1,447主張／1,101群體事件／4,093候選、421身份、991已核人年（分母unknown）、2,638日期presence；matrix 333／332／316 gap／16 partial／1 reference／0 full。指定研究validator 349/349 PASS。summary舊日期presence欄2,586已同步canonical register 2,638，本批實際新增3項。AKB官方頁全文503，索引摘錄限列3名；PSP設定是虛構戀愛遊戲，不能投射成真實成員私人感情；單店展示不推全國。runtime／存檔／replay／凍結0.11未改；不跑build、simulation、save/replay或browser測試。立即續做H346來源可追的2010生活／媒體／公開工作入口。詳見H345研究稿。');
let debug = read('DEBUG_HANDOFF.md').replace('下一步H344查另一類2010粉絲生活／媒體入口；不跑build／simulation／save/replay／browser測試。', '當時所列H344已完成；最新續做H346見本檔首段。');
write('DEBUG_HANDOFF.md', debug);

summary.research_validation_passed = v.passed; summary.research_validation_failed = v.failed;
summary.research_validation_note = 'Specified R15 research validator passed after H345 source/event/member indexes, matrix and handoffs were updated; this is not runtime or gameplay verification.';
summary.research_validation_run_at = '2026-11-16'; summary.member_date_evidence_facts = 2638;
write('output/r15-summary.json', JSON.stringify(summary, null, 2) + '\n');
const reportPath = 'docs/research/akb-2010-akb1-48-psp-game-and-home-fan-route-h345.md';
let report = read(reportPath);
if (!report.includes('指定研究validator')) report = report.trimEnd() + '\n- 指定研究validator `node scripts/validate-r15-research.mjs`：**349/349 PASS**。只核研究索引／矩陣，不代表遊戲已實裝或實玩；runtime／存檔／replay／凍結0.11未改。\n';
write(reportPath, report);
console.log('H345 handoffs synchronized with 349/349 PASS.');
