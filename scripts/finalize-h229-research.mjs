import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.passed !== 229 || validation.failed !== 0) throw new Error('H229 finalization requires 229 PASS and zero failures.');

const h229 = '- H229 (2026-11-03)：ORICON／ニホンモニター歷史電視索引列2007-12-31《紅白フラッシュ》08:50–09:00，與AKB48舊官方媒體頁S315的08:05–08:15重播相差45分鐘。兩者均為刊載日期不明的節目表，非NHK播出日誌；沒有NHK當日表可裁定，故保留差異、不以任一時間觸發遊戲。新增S1225／C1221、補強H228既有節目表事件／0新團體事件／0成員候選／0人年；總數1224來源、1221主張、993群體事件、3684成員候選、944已核人年（完整人年分母unknown）。矩陣230列（229檢查／213缺口／16局部／1參考／0完整），研究validator 229/229 PASS。research-only，runtime／存檔／replay／0.11凍結不變。詳見[H229研究稿](docs/research/akb-2007-kohaku-flash-listing-time-conflict-h229.md)。';
const h228 = '- H228 (2026-11-03)：重讀AKB48舊官方媒體頁S315，列出NHK《紅白フラッシュ》12月30日16:45–16:55前導及12月31日08:05–08:15重播；頁面刊載日期unknown，僅為節目表、未證實實際播出、地域接收或玩家觀看。與H179首次紅白事件連結；沿用S315並新增C1220／1筆群體節目表事件／0新來源／0成員候選／0人年。H229隨後發現重播時段與ORICON索引相差45分鐘並保留未解。全部research-only；詳見[H228研究稿](docs/research/akb-2007-kohaku-flash-preview-rerun-media-route-h228.md)。';
const next = '下一步：H230去重並研究另一個有可靠公開來源的2007–2008群體媒體／劇場入口；優先找能改變玩家接觸條件或延後回看路徑的資料，不硬補個人名場面，也不把schedule-only寫成實播。';

for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  let text = read(p);
  const lines = text.split(/\r?\n/);
  if (!lines.some((line) => line.startsWith('- H229 ('))) {
    const at = lines.findIndex((line) => line.startsWith('- H227 ('));
    if (at < 0) throw new Error(`H227 insertion point missing in ${p}`);
    lines.splice(at, 0, h229, h228, '');
  }
  text = lines.join('\n').replace(/下一步：H228[^\r\n]*/u, next);
  write(p, text);
}

{
  const p = 'TASKS.md';
  let text = read(p);
  const h228Task = `- [x] ${h228.slice(2)}`;
  if (!text.includes('（H228；')) {
    text = text.replace(/^- \[ \] H228[^\r\n]*/mu, h228Task);
  }
  if (!text.includes('- [x] H229 (')) text = text.replace('- [x] H228 (', `- [x] H228 (`); // retain the task line when it was promoted above
  if (!text.includes('- [x] H229 (')) text = text.replace(/^- \[x\] H228[^\r\n]*/mu, (line) => `${line}\n${h229}`);
  if (!text.includes('- [ ] H230 ')) text = text.replace(/^- \[x\] H229[^\r\n]*/mu, (line) => `${line}\n- [ ] H230 去重並研究另一個有可靠公開來源的2007–2008群體媒體／劇場入口；優先檢查實際完成、地方接觸及後來回看證據。`);
  text = text.replace(/^- \[x\] 最新總數：[0-9]+來源、[0-9]+主張、[0-9]+團體事件、[0-9]+成員事件候選[^\r\n]*/mu,
    '- [x] 最新總數：1224來源、1221主張、993團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整人年分母unknown。H229新增1來源／1主張、補強1既有群體節目表事件／0成員候選／0人年；矩陣230列（213缺口／16局部／1參考／0完整），research validator 229/229 PASS。');
  write(p, text);
}

{
  const p = 'README.md';
  let text = read(p);
  text = text.replace(/^> 研究狀態：[\s\S]*?(?=\r?\n)/mu,
    '> 研究狀態：R15累積1224來源、1221主張、993團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。H229記錄2007年《紅白フラッシュ》重播時間在兩個歷史節目表的45分鐘差異，尚無NHK當日表裁定；矩陣230列（213缺口／16局部／1參考／0完整），research validator 229/229 PASS。全部research-only，未接runtime／存檔。');
  text = text.replace(/^研究資料更新至2026-11-03[^\r\n]*/mu,
    '研究資料更新至2026-11-03，歷史事件資料截止2026-10-23；H229核對《紅白フラッシュ》翌晨重播時間：S315列08:05–08:15，ORICON／ニホンモニター回顧索引列08:50–09:00。兩者都是日期不明的節目表而非NHK播出紀錄，差異未解，不用來設玩家精準觸發。累積1224來源、1221主張、993團體事件、3684成員候選、944已核人年；完整名冊／人年分母unknown。History matrix 230列（16局部／213缺口／1參考／0完整；計數欄229），research validator 229/229 PASS。全部research-only，runtime／存檔／replay／0.11未改；詳見[H229研究稿](docs/research/akb-2007-kohaku-flash-listing-time-conflict-h229.md)、[H228研究稿](docs/research/akb-2007-kohaku-flash-preview-rerun-media-route-h228.md)及[當前交接](CODEX_HANDOFF.md)。');
  write(p, text);
}

{
  const p = 'SOURCE_INVENTORY.md';
  let text = read(p);
  text = text.replace(/^最新總數：[\s\S]*?(?=\r?\n)/mu,
    '最新總數：1224來源、1221主張、993團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。History matrix 230列（16局部／213缺口／1參考／0完整；計數欄229）；research validator 229/229 PASS。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster。');
  const section = `### 《紅白フラッシュ》翌晨重播時間的來源衝突（H229；新增S1225／C1221）\n\n- 舊官方媒體頁S315列08:05–08:15；ORICON／ニホンモニター索引S1225列08:50–09:00。兩者差45分鐘、均無刊載日期且不是NHK播出日誌；沒有當日NHK表裁定，保留unknown，不設精確玩家觸發。\n- H229新增1來源／1主張，補強H228既有群體事件；0新群體事件／成員題材／人年。詳見[H229研究稿](docs/research/akb-2007-kohaku-flash-listing-time-conflict-h229.md)。\n\n### 初登紅白前的《紅白フラッシュ》與翌晨重播表（H228；沿用S315／新增C1220）\n\n- 舊官方媒體頁列2007-12-30 16:45–16:55前導及12-31 08:05–08:15重播。頁面刊載日不明，schedule不證實播出完成、地域接收或玩家觀看。\n- 新增1群體節目表事件並連至H179；0新來源／成員題材／人年。詳見[H228研究稿](docs/research/akb-2007-kohaku-flash-preview-rerun-media-route-h228.md)。\n\n`;
  if (!text.includes('（H229；新增S1225／C1221）')) {
    const anchor = '### TBS限定免費邀請收錄：抽選與一位觀眾延誤路線（H227；';
    if (!text.includes(anchor)) throw new Error('H227 source-inventory insertion point missing.');
    text = text.replace(anchor, `${section}${anchor}`);
  }
  write(p, text);
}

{
  const p = 'output/r15-summary.json';
  const summary = JSON.parse(read(p));
  const note = 'H229 compares the legacy official AKB48 schedule (Dec 31 08:05–08:15) with ORICON/Nihon Monitor retrospective index (08:50–09:00). Neither is an NHK airing log; the 45-minute conflict remains unresolved. One source and claim added; existing group schedule enriched; no member rows/years, runtime, save, replay, or frozen 0.11 changes.';
  Object.assign(summary, {
    date: '2026-11-03', sources: 1224, claims: 1221, group_event_research_rows: 993,
    member_event_candidates: 3684, history_matrix_rows: 230, history_matrix_checks: 229,
    history_matrix_gaps: 213, history_matrix_partial: 16, history_matrix_partial_mechanism: 16,
    history_matrix_reference_only: 1, history_matrix_full: 0,
    research_validation_passed: 229, research_validation_failed: 0,
    latest_research_batch: 'H229', latest_research_batch_note: note, latest: note,
    latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 0,
    latest_batch_group_events_updated: 1, latest_batch_member_event_rows_added: 0, latest_batch_new_member_years: 0,
    latest_batch_runtime_changed: false,
    current_history_matrix: { rows: 230, checks: 229, fully_verified_contracts: 0, partial_mechanism: 16, gap: 213, reference_study_only: 1 },
    research_validation_note: 'node scripts/validate-r15-research.mjs: 229 passed, 0 failed; research-data integrity only, not a playthrough or simulation test.',
    research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 229, failed: 0, artifact: 'output/r15/research-validation.json' },
  });
  summary.implementation ??= {};
  if ('source_count' in summary.implementation) summary.implementation.source_count = 1224;
  if ('claim_count' in summary.implementation) summary.implementation.claim_count = 1221;
  write(p, `${JSON.stringify(summary, null, 2)}\n`);
}

console.log('H229 handoff, source inventory, progress and R15 summary synchronized to 229/229 PASS.');
