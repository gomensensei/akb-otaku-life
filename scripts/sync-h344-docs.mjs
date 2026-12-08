import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const read = (p) => readFileSync(path.resolve(root, p), 'utf8');
const write = (p, s) => writeFileSync(path.resolve(root, p), s, 'utf8');
const between = (s, a, b, r) => { const i=s.indexOf(a); if(i<0) throw new Error('Missing '+a); const j=s.indexOf(b,i); if(j<0) throw new Error('Missing '+b); return s.slice(0,i)+r+s.slice(j); };
const v = JSON.parse(read('output/r15/research-validation.json'));
if (v.passed !== 348 || v.failed !== 0) throw new Error('Expected research validation 348/348 PASS.');
const bt = String.fromCharCode(96);
let report = read('docs/research/akb-2010-seven-eleven-food-collaboration-fan-routes-h344.md');
const reportLineStart = report.indexOf('- 指定研究validator');
if (reportLineStart < 0) throw new Error('Missing H344 validator line in research report.');
const reportLineEnd = report.indexOf('\n', reportLineStart);
report = report.slice(0, reportLineStart) + '- 指定研究validator ' + bt + 'node scripts/validate-r15-research.mjs' + bt + '：**348/348 PASS**。它只核研究資料、索引與凍結0.11，不代表玩法已接入或實玩。runtime／存檔／replay／凍結0.11未改。' + report.slice(reportLineEnd);
write('docs/research/akb-2010-seven-eleven-food-collaboration-fan-routes-h344.md', report);

let p = read('PROGRESS.md').replace('指定validator待跑；', '指定validator 348/348 PASS；');
write('PROGRESS.md', p);
let t = read('TASKS.md').replace('驗收結果以指定validator實際輸出為準。', '指定研究validator 348/348 PASS。');
t = t.replace('- [ ] 下一批進入H344：查重後選另一條不同於劇集、門店／握手及大場的2010粉絲生活／媒體入口，優先找同期可核材料；沒有具名工作時只保留群體題材，不硬湊成員事件。', '- [ ] 下一批進入H345：查重後找2010年另一條可核生活／媒體／成員公開工作入口；來源不足時保留unknown，不硬湊成員題材。');
write('TASKS.md', t);
let si = read('SOURCE_INVENTORY.md').replace('指定validator待跑；', '指定研究validator 348/348 PASS；');
write('SOURCE_INVENTORY.md', si);

const codexLatest = [
  '- **最新批次：H344；指定研究validator 348/348 PASS。**セブン-イレブン與AKB官方資料核實2010年首波食品發售、收據待受與700円抽獎條件；官方目錄確認「ラッキーセブン」是《ヘビーローテーション》劇場盤曲目及Fair CM song。新增3來源／3主張／2群體事件／渡辺麻友與板野友美各一個宣傳素材題材及出版日點狀證據；0身份／人年。總數1,435／1,442／1,097／4,090；421身份、991已核人年（分母unknown）、2,635日期事實；matrix 332／331／315 gap／16 partial／1 reference／0 full。後兩波發售、逐店庫存、抽獎結果及玩家接觸未知。資料驗收不等於runtime已實裝或實玩；所有故事research-only，存檔／replay／凍結0.11未改。詳見[H344研究稿](docs/research/akb-2010-seven-eleven-food-collaboration-fan-routes-h344.md)。',
  '',
  '- **立即續做：**進入H345，查重後選2010年另一種生活、媒體或成員公開工作入口；保留官方公布／完成、預定／出席及玩家接觸界線。只執行指定R15研究validator，不跑build／game／browser測試。runtime／存檔／replay／凍結0.11保持不變。',
].join('\n');
let c = read('CODEX_HANDOFF.md');
c = between(c, '- **最新批次：H343；', '\n\n- **前批H329；', codexLatest + '\n');
write('CODEX_HANDOFF.md', c);

const debugLatest = '- H344新增3來源／3主張／2零售事件／2名成員宣傳素材題材與2個出版日點狀證據；總數1,435來源／1,442主張／1,097群體事件／4,090候選、421身份、991已核人年（分母unknown）、2,635日期事實；matrix 332／331／315 gap／16 partial／1 reference／0 full。指定研究validator 348/348 PASS。runtime／存檔／replay／凍結0.11未改；不跑build、simulation、save/replay或browser測試。立即續做H345另一條2010年可核的生活／媒體／公開工作入口。';
let d = read('DEBUG_HANDOFF.md');
d = between(d, '- H342已新增香港官方店', '\n\n- H341已新增', debugLatest + '\n');
write('DEBUG_HANDOFF.md', d);
let debug = read('DEBUG_HANDOFF.md').replace('下一步H344查另一類2010粉絲生活／媒體入口；不跑build／simulation／save/replay／browser測試。', 'H344已接續該研究線；最新交接在本檔首段，下一項為H345。');
write('DEBUG_HANDOFF.md', debug);

const status = '> 研究狀態（2026-11-16）：R15累積1,435來源／1,442主張／1,097團體事件／4,090成員事件候選；421身份、49條路徑、991個已核來源人年、2,635筆日期事實，完整名冊與人年分母仍unknown。matrix 332列（331檢查／315 gap／16 partial／1 reference／0 full）；指定研究validator 348/348 PASS。H344新增AKB48×セブン-イレブン食品、待受與Fair抽獎的原始公告，並連接「ラッキーセブン」目錄資料；兩名成員只計宣傳圖題材。玩家故事research-only，沒有接runtime／存檔／replay，凍結0.11未改。';
const idx = '研究資料索引更新至2026-11-16，歷史事件資料截止2026-10-23。H344新增零售商與AKB官方原始公告，核實首兩款商品7月1日發售、分開收據待受與700円抽獎窗口；現行官方目錄將「ラッキーセブン」標為Fair CM song。3來源／3主張／2群體促銷事件／兩名成員宣傳素材題材與出版日點狀證據，沒有新身份或人年。後續兩波、逐店庫存、抽獎結果與個人接觸未知。累計1,435來源、1,442主張、1,097團體事件、4,090成員候選；421身份、991已核人年、2,635日期事實，完整分母unknown。History matrix 332列（331檢查／315 gap／16 partial／1 reference／0 full）；指定研究validator 348/348 PASS。玩家故事research-only，runtime／存檔／replay／凍結0.11未改。詳見[H344研究稿](docs/research/akb-2010-seven-eleven-food-collaboration-fan-routes-h344.md)。';
let r = read('README.md');
r = between(r, '> 研究狀態（2026-11-16）：', '\n', status);
r = between(r, '研究資料索引更新至2026-11-16', '\n\n共用矩陣執行規則：', idx);
write('README.md', r);

const summary = JSON.parse(read('output/r15-summary.json'));
summary.research_validation_passed = v.passed;
summary.research_validation_failed = v.failed;
summary.research_validation_note = 'Specified R15 research validator passed after H344 source/event/member indexes and matrix were updated; this is not runtime or gameplay verification.';
summary.research_validation_run_at = '2026-11-16';
write('output/r15-summary.json', JSON.stringify(summary, null, 2) + '\n');
console.log('H344 documents synchronized with 348/348 PASS.');
