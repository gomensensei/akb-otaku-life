import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.passed !== 230 || validation.failed !== 0) throw new Error('H230 finalization requires 230 PASS and zero failures.');

const h230 = '- H230 (2026-11-03)：AKB48 Official Blog預告《AKB1じ59ふん！》1月24日（星期四）25:59播出，並明言「関東地区のみ」；資料庫既有放送ライブラリー第1回目錄（ID 200655）列1月24日01:59–02:29，日曆日期／時間標記相差一日，未找到日本テレビ原始播出日誌裁定，故分開保存、不作精準觸發。新增S1226–S1228／C1222–C1224，補強既有首回群體事件，並記錄橫濱館內免費回看入口及2026-10-26起館外公共設施視聽暫停（館內照常）；0新團體事件／成員候選／人年。總數1227來源、1224主張、993團體事件、3684成員候選、944已核人年（完整人年分母unknown）；矩陣231列（230檢查／214缺口／16局部／1參考／0完整），研究validator 230/230 PASS。research-only，runtime／存檔／replay／0.11凍結不變。詳見[H230研究稿](docs/research/akb-2008-akb1ji59-kanto-and-archive-route-h230.md)。';
const h229 = '- [x] H229 (2026-11-03)：ORICON／ニホンモニター歷史電視索引列2007-12-31《紅白フラッシュ》08:50–09:00，與AKB48舊官方媒體頁S315的08:05–08:15重播相差45分鐘。兩者均為刊載日期不明的節目表，非NHK播出日誌；沒有NHK當日表可裁定，故保留差異、不以任一時間觸發遊戲。新增S1225／C1221、補強H228既有節目表事件／0新團體事件／0成員候選／0人年；總數1224來源、1221主張、993團體事件、3684成員候選、944已核人年（完整人年分母unknown）。矩陣230列（229檢查／213缺口／16局部／1參考／0完整），研究validator 229/229 PASS。research-only，runtime／存檔／replay／0.11凍結不變。詳見[H229研究稿](docs/research/akb-2007-kohaku-flash-listing-time-conflict-h229.md)。';
const h230Task = `- [x] ${h230.slice(2)}`;
const next = '下一步：H231去重研究另一條2008年粉絲接觸路徑，優先核官方節目／發售／公開活動的地域與實際完成資料；先查現有來源與事件，能補證據才更新，避免重複事件及硬造個人成員題材。';

for (const file of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  let text = read(file);
  const lines = text.split(/\r?\n/);
  if (!lines.some((line) => line.startsWith('- H230 ('))) {
    const at = lines.findIndex((line) => line.startsWith('- H229 ('));
    if (at < 0) throw new Error(`H229 insertion point missing from ${file}`);
    lines.splice(at, 0, h230);
  }
  text = lines.join('\n').replace(/下一步：H230[^\r\n]*/u, next);
  write(file, text);
}

{
  let text = read('TASKS.md');
  if (!text.includes('- [x] H229 (')) text = text.replace(/^- H229 \(2026-11-03\)：[^\r\n]*/mu, h229);
  else text = text.replace(/^- \[ \] H229 \(2026-11-03\)：[^\r\n]*/mu, h229);
  if (!text.includes('- [x] H230 (')) text = text.replace(/^- \[x\] H229 \(2026-11-03\)：[^\r\n]*/mu, (line) => `${line}\n${h230Task}`);
  if (!text.includes('- [ ] H231 ')) text = text.replace(/^- \[x\] H230 \(2026-11-03\)：[^\r\n]*/mu, (line) => `${line}\n- [ ] H231 去重研究另一條2008年粉絲接觸路徑，核對地域、來源日期、實際播出／發售／公開完成與後來回看；只補可證明的新條件，不重複事件、不硬造個人題材。`);
  text = text.replace(/^- \[x\] 最新總數：[0-9]+來源、[0-9]+主張、[0-9]+團體事件、[0-9]+成員事件候選[^\r\n]*/mu,
    '- [x] 最新總數：1227來源、1224主張、993團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整人年分母unknown。H230新增3來源／3主張、補強1既有首回群體事件／0新團體事件／0成員候選／0人年；矩陣231列（214缺口／16局部／1參考／0完整），research validator 230/230 PASS。');
  write('TASKS.md', text);
}

{
  let text = read('README.md');
  text = text.replace(/^> 研究狀態：[\s\S]*?(?=\r?\n)/mu,
    '> 研究狀態：R15累積1227來源、1224主張、993團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。H230核實《AKB1じ59ふん！》官方公告的關東限定與深夜檔期，並連結館內回看；官方預告與館藏目錄的首回日期／時間標記相差一日，保留未解。矩陣231列（214缺口／16局部／1參考／0完整），research validator 230/230 PASS。全部research-only，未接runtime／存檔。');
  text = text.replace(/^研究資料更新至2026-11-03[^\r\n]*/mu,
    '研究資料更新至2026-11-03，歷史事件資料截止2026-10-23。H230核對《AKB1じ59ふん！》：AKB48 Official Blog明列「関東地区のみ」及1月24日25:59預告；既有放送ライブラリー目錄列1月24日01:59–02:29，日曆日期／時間標記差一日，未找到日本テレビ原始播出日誌裁定。橫濱館內提供免費節目回看；館外公共設施視聽自2026-10-26起暫停，館內照常，復常日期unknown。累積1227來源、1224主張、993團體事件、3684成員候選、944已核人年；完整名冊／人年分母unknown。History matrix 231列（16局部／214缺口／1參考／0完整；計數欄230），research validator 230/230 PASS。全部research-only，runtime／存檔／replay／0.11未改；詳見[H230研究稿](docs/research/akb-2008-akb1ji59-kanto-and-archive-route-h230.md)、[H229研究稿](docs/research/akb-2007-kohaku-flash-listing-time-conflict-h229.md)、[當前交接](CODEX_HANDOFF.md)。');
  write('README.md', text);
}

{
  let text = read('SOURCE_INVENTORY.md');
  text = text.replace(/^最新總數：[\s\S]*?(?=\r?\n)/mu,
    '最新總數：1227來源、1224主張、993團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。History matrix 231列（16局部／214缺口／1參考／0完整；計數欄230）；research validator 230/230 PASS。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster。');
  const section = `### 《AKB1じ59ふん！》地域限定首播與橫濱館藏回看路徑（H230；新增S1226–S1228／C1222–C1224）\n\n- AKB48 Official Blog預告1月24日（星期四）25:59開播，明言「関東地区のみ」。既有BPCJ首回目錄列1月24日01:59–02:29；兩者日曆日期／時刻標記相差一日，未找到日本テレビ原始播出日誌裁定，保留兩個來源表述。\n- BPCJ館內橫濱視聽席可用節目ID 200655選片，免費、10:00–17:00、星期一休館；2026-10-26通知館外公共設施視聽暫停，館內照常。這是可變的後來回看條件，不是2008年事實或玩家到訪證據。\n- H230補強既有首回事件並納入後來接觸證據；0新團體事件／成員題材／人年，全部research-only。詳見[H230研究稿](docs/research/akb-2008-akb1ji59-kanto-and-archive-route-h230.md)。\n\n`;
  if (!text.includes('（H230；新增S1226–S1228／C1222–C1224）')) {
    const anchor = '### 《紅白フラッシュ》翌晨重播時間的來源衝突（H229；';
    if (!text.includes(anchor)) throw new Error('H229 source-inventory insertion point missing.');
    text = text.replace(anchor, `${section}${anchor}`);
  }
  write('SOURCE_INVENTORY.md', text);
}

{
  const path = 'output/r15-summary.json';
  const summary = JSON.parse(read(path));
  const note = 'H230 adds the official Kanto-only AKB1じ59ふん! advance notice and current BPCJ archive-access constraints to the existing first-episode record. The official blog’s Jan 24 25:59 and BPCJ’s Jan 24 01:59–02:29 notations differ by one civil day; no NTV as-run log resolved them. Three sources and three claims added; no new group/member event rows or member-years; runtime, saves, replay and frozen 0.11 unchanged.';
  Object.assign(summary, {
    date: '2026-11-03', sources: 1227, claims: 1224, group_event_research_rows: 993,
    member_event_candidates: 3684, history_matrix_rows: 231, history_matrix_checks: 230,
    history_matrix_gaps: 214, history_matrix_partial: 16, history_matrix_partial_mechanism: 16,
    history_matrix_reference_only: 1, history_matrix_full: 0,
    research_validation_passed: 230, research_validation_failed: 0,
    latest_research_batch: 'H230', latest_research_batch_note: note, latest: note,
    latest_batch_sources_added: 3, latest_batch_claims_added: 3, latest_batch_group_events_added: 0,
    latest_batch_group_events_updated: 1, latest_batch_member_event_rows_added: 0,
    latest_batch_new_member_years: 0, latest_batch_runtime_changed: false,
    current_history_matrix: { rows: 231, checks: 230, fully_verified_contracts: 0, partial_mechanism: 16, gap: 214, reference_study_only: 1 },
    research_validation_note: 'node scripts/validate-r15-research.mjs: 230 passed, 0 failed; research-data integrity only, not a playthrough or simulation test.',
    research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 230, failed: 0, artifact: 'output/r15/research-validation.json' },
    h230_sources_added: 3, h230_claims_added: 3, h230_group_events_added: 0,
    h230_existing_group_events_updated: 1, h230_member_event_rows_added: 0,
    h230_new_member_years: 0, h230_runtime_changed: false,
  });
  if ('source_count' in summary.implementation) summary.implementation.source_count = 1227;
  if ('claim_count' in summary.implementation) summary.implementation.claim_count = 1224;
  write(path, `${JSON.stringify(summary, null, 2)}\n`);
}

console.log('H230 handoff, source inventory, task ledger and R15 summary synchronized to 230/230 PASS.');
