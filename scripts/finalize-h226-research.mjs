import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.passed !== 226 || validation.failed !== 0) throw new Error('H226 finalization requires 226 PASS and zero failures.');

const h226 = '- H226 (2026-11-03)：AKB48官方Blog記錄2007-06-03首次女性限定公演；官方作者稱活動執行委員預先派發螢光棒／mix指引，演後問卷有不少首次或未滿十場觀劇者，但問卷分母不明。另記6月4日正午開放Second Life「Chocolove house」、免費註冊使用及顯示卡門檻；所展示演出、直播／存檔形式、觀眾數及玩家實際接觸均unknown。新增C1216–C1217／1個數位入口群體事件、補強既有女性限定公演／0新來源／0成員候選／0人年；總數1221來源、1217主張、991群體事件、3684成員候選、944已核人年（分母unknown）；矩陣227列（226檢查／210缺口／16局部／1參考／0完整），research validator 226/226 PASS。全部research-only，runtime／存檔／replay／0.11凍結不變。詳見[H226研究稿](docs/research/akb-2007-women-only-show-fan-guide-second-life-h226.md)。';
const h227 = '下一步：H227繼續沿2007年官方編年與原始公告去重，優先查找能提供地域、媒體或生活時間限制新角度的已完成群體事件；預告、後來回憶與玩家接觸仍分層，沒有獨立成員題材就只用團體資料。';

for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const lines = read(p).split(/\r?\n/);
  if (!lines.some((line) => line.startsWith('- H226 ('))) {
    const at = lines.findIndex((line) => line.startsWith('- H225 ('));
    if (at < 0) throw new Error(`H225 insertion point missing in ${p}`);
    lines.splice(at, 0, h226, '');
  }
  const i = lines.findIndex((line) => line.startsWith('- H225 ('));
  if (i >= 0) lines[i] = lines[i].replace('研究validator待執行', 'research validator 225/225 PASS');
  write(p, lines.join('\n'));
}
for (const p of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'PROGRESS.md']) {
  write(p, read(p).replace(/下一步：H226轉查[^\r\n]*/u, h227));
}

{
  const p = 'TASKS.md';
  let text = read(p);
  text = text.replace(/- \[ \] H226：[^\r\n]*/u, `- [x] ${h226.slice(2)}`);
  if (!text.includes('H227')) text = text.replace('- [x] H226', `- [ ] ${h227.slice(5)}\n- [x] H226`);
  text = text.replace(/- \[x\] 最新總數：[0-9]+來源、[0-9]+主張、[0-9]+團體事件、[0-9]+成員事件候選[^\r\n]*/u,
    '- [x] 最新總數：1221來源、1217主張、991團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整人年分母unknown。H226新增2主張／1數位入口事件並補強女性限定公演／0新來源、0成員候選、0人年；矩陣227列（210缺口／16局部／1參考／0完整），research validator 226/226 PASS。');
  write(p, text);
}

{
  const p = 'README.md';
  let text = read(p);
  text = text.replace(/^> 研究狀態：[^\r\n]*/mu,
    '> 研究狀態：R15累積1221來源、1217主張、991團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。H226補查女性限定公演的新觀眾問卷摘要及Second Life虛擬入口；矩陣227列（210缺口／16局部／1參考／0完整），research validator 226/226 PASS。內容仍research-only，未接runtime／存檔。');
  text = text.replace(/^研究資料更新至2026-11-03[^\r\n]*/mu,
    '研究資料更新至2026-11-03，歷史事件資料截止2026-10-23；H226補查2007年女性限定公演、官方問卷中新手印象及Second Life虛擬場景入口。問卷分母、虛擬場景實際展示內容／格式及玩家接觸均unknown。累積1221來源、1217主張、991團體事件、3684成員候選、944已核人年；完整名冊／人年分母unknown。History matrix 227列（16局部／210缺口／1參考／0完整；計數欄226），research validator 226/226 PASS。全部research-only，runtime／存檔／replay／0.11未改；詳見[H226研究稿](docs/research/akb-2007-women-only-show-fan-guide-second-life-h226.md)、[H225研究稿](docs/research/akb-2006-nippon-seinenkan-day2-shuffle-fan-route-h225.md)及[當前交接](CODEX_HANDOFF.md)。');
  write(p, text);
}

{
  const p = 'SOURCE_INVENTORY.md';
  let text = read(p);
  text = text.replace(/^最新總數：[^\r\n]*/mu,
    '最新總數：1221來源、1217主張、991團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。History matrix 227列（16局部／210缺口／1參考／0完整；計數欄226）；research validator 226/226 PASS。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster.');
  const section = `### 女性限定公演的新觀眾摘要與Second Life入口（H226；新增C1216–C1217）\n\n- 2007-06-04官方Blog回顧前日女性限定公演，稱演後問卷有不少首看／少於十場觀劇者，但未載分母；螢光棒及mix指引歸於活動執行委員。\n- 同文列Second Life「Chocolove house」6月4日正午開放、免費註冊／使用及顯示卡門檻；所指演出與直播／存檔格式、實際觀眾均unknown。新增1個數位入口群體事件、補強既有公演，0新增來源／成員題材／人年；詳見[H226研究稿](docs/research/akb-2007-women-only-show-fan-guide-second-life-h226.md)。\n\n`;
  if (!text.includes('（H226；新增C1216–C1217）')) text = text.replace('### 日本青年館第二日shuffle午場', `${section}### 日本青年館第二日shuffle午場`);
  write(p, text);
}

{
  const p = 'docs/research/akb-2007-women-only-show-fan-guide-second-life-h226.md';
  write(p, read(p).replace('History matrix 227列（226項檢查／210缺口／16局部／1參考／0完整）。全部research-only；', 'History matrix 227列（226項檢查／210缺口／16局部／1參考／0完整），research validator 226/226 PASS。全部research-only；'));
}

{
  const p = 'output/r15-summary.json';
  const s = JSON.parse(read(p));
  Object.assign(s, {
    date: '2026-11-03', sources: 1221, claims: 1217, group_event_research_rows: 991,
    member_event_candidates: 3684, history_matrix_rows: 227, history_matrix_checks: 226,
    history_matrix_gaps: 210, history_matrix_partial: 16, history_matrix_reference_only: 1,
    history_matrix_partial_mechanism: 16, research_validation_passed: 226, research_validation_failed: 0,
    latest_research_batch: 'H226', latest_research_batch_note: 'H226 adds two claims from the dated official women-only performance/Second Life post and one separate virtual-access group event, enriching the existing June 3 performance. Survey denominator, displayed-program correspondence, format, actual views and access remain unknown; no new source, member topic/year, runtime, save/replay or frozen 0.11 changes.',
    latest_batch_sources_added: 0, latest_batch_claims_added: 2, latest_batch_group_events_added: 1,
    latest_batch_group_events_updated: 1, latest_batch_member_event_rows_added: 0, latest_batch_new_member_years: 0,
    research_validation_note: 'node scripts/validate-r15-research.mjs: 226 passed, 0 failed; research-data integrity only, not a playthrough or simulation test.',
  });
  s.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 226, failed: 0, artifact: 'output/r15/research-validation.json' };
  write(p, `${JSON.stringify(s, null, 2)}\n`);
}

console.log('H226 progress, task list, handoffs, source inventory, README and summary synchronized to 226/226 PASS.');
