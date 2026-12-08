import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const check = (ok, message) => { if (!ok) throw new Error(message); };

const task = '- [x] H231 (2026-11-03)：以同期賽後報道及Sony Music官方人物頁核實第2回全日本アニソングランプリ得主為カトリーヌ・セント・オンジュ／HIMEKA、應募數3,186；另記錄報道所述J:COM社區頻道及免費VOD預定路徑，與尚未核實的實際覆蓋／播出分開。同期報道把Animax時段寫成「21時から11時まで」，保留原文歧義；2009年3月索引列四小時特番名稱，但精確日期、播出完成與AKB片段內容未知。新增S1229–S1231／C1225–C1227／1筆月索引團體事件，補強既有2008活動／0 AKB成員候選／0人年；總數1230來源、1227主張、994團體事件、3684成員候選、944已核人年（完整分母unknown）。矩陣232列（231檢查／215缺口／16局部／1參考／0完整），research validator 231/231 PASS。全部research-only，runtime／存檔／replay／0.11凍結不變。詳見[H231研究稿](docs/research/akb-2008-anison-grand-prix-broadcast-routes-h231.md)。';
const nextTask = '- [ ] H232 查證2009年《10年桜》的榜單口徑、可追溯的累計／出貨紀錄，以及「十万桜」是否為同期粉絲或媒體用語；將發售事實、統計口徑、粉絲記憶分層，不以搜尋不到當成未發生，也不只圍繞銷量設計玩法。';
const next = '下一步：H232查證2009年《10年桜》的榜單口徑、可追溯的累計／出貨紀錄，以及「十万桜」是否為同期粉絲或媒體用語；將發售事實、統計口徑、粉絲記憶分層，並繼續並行盤點其他非銷量事件題材，不把單一梗當成年表主線。';

for (const path of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  let text = read(path);
  const h230 = /^- H230 \(2026-11-03\)：[^\r\n]*/mu;
  check(h230.test(text), `H230 entry missing in ${path}`);
  if (!text.includes('- H231 (2026-11-03)：')) text = text.replace(h230, `${task}\n$&`);
  text = text.replace(/^下一步：H231[^\r\n]*/mu, next);
  write(path, text);
}

{
  let text = read('TASKS.md');
  const h231 = /^- \[ \] H231[^\r\n]*/mu;
  check(h231.test(text), 'Pending H231 task missing.');
  text = text.replace(h231, `${task}\n${nextTask}`);
  text = text.replace(/^- \[x\] 最新總數：[0-9]+來源、[0-9]+主張、[0-9]+團體事件、[0-9]+成員事件候選[^\r\n]*/mu,
    '- [x] 最新總數：1230來源、1227主張、994團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整人年分母unknown。H231新增3來源／3主張／1月索引群體事件、補強1既有活動／0 AKB成員候選／0人年；矩陣232列（215缺口／16局部／1參考／0完整），research validator 231/231 PASS。');
  write('TASKS.md', text);
}

{
  let text = read('README.md');
  text = text.replace(/^> 研究狀態：[\s\S]*?(?=\r?\n)/mu,
    '> 研究狀態：R15累積1230來源、1227主張、994團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。H231補入第2回全日本アニソングランプリ得主、報道所述J:COM預定媒體路徑及2009年3月特番月索引；實際播出／地方接收／AKB影像內容仍有缺口。矩陣232列（215缺口／16局部／1參考／0完整），research validator 231/231 PASS。全部research-only，未接runtime／存檔。');
  text = text.replace(/^研究資料更新至2026-11-03[^\r\n]*/mu,
    '研究資料更新至2026-11-03，歷史事件資料截止2026-10-23。H231補充2008年第2回全日本アニソングランプリ得主、J:COM社區頻道／免費VOD的報道預定路徑，以及2009年3月四小時特番月索引。Animax報道的「21時から11時まで」保留歧義，月索引不證明實播或AKB片段。累積1230來源、1227主張、994團體事件、3684成員候選、944已核人年；完整成員年度分母unknown。History matrix 232列（16局部／215缺口／1參考／0完整；計數欄231），research validator 231/231 PASS。全部research-only，runtime／存檔／replay／0.11未改；詳見[H231研究稿](docs/research/akb-2008-anison-grand-prix-broadcast-routes-h231.md)、[當前交接](CODEX_HANDOFF.md)。');
  write('README.md', text);
}

{
  let text = read('SOURCE_INVENTORY.md');
  text = text.replace(/^最新總數：[\s\S]*?(?=\r?\n)/mu,
    '最新總數：1230來源、1227主張、994團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。History matrix 232列（16局部／215缺口／1參考／0完整；計數欄231）；research validator 231/231 PASS。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster。');
  write('SOURCE_INVENTORY.md', text);
}

{
  const path = 'output/r15-summary.json';
  const summary = JSON.parse(read(path));
  const note = 'H231 adds the official HIMEKA biography, a contemporaneous competition report, and a March 2009 Animax monthly-index entry. It records the reported J:COM free-VOD/community-channel plan, preserves the ambiguous Animax time as printed, and does not infer actual airing, regional access, or AKB footage in the later index. Three sources and three claims added; one month-level index event added and the existing 2008 contest event enriched; no AKB member rows/years or runtime, saves, replay, or frozen 0.11 changes.';
  Object.assign(summary, {
    date: '2026-11-03', sources: 1230, claims: 1227, group_event_research_rows: 994,
    member_event_candidates: 3684, history_matrix_rows: 232, history_matrix_checks: 231,
    history_matrix_gaps: 215, history_matrix_partial: 16, history_matrix_partial_mechanism: 16,
    history_matrix_reference_only: 1, history_matrix_full: 0,
    research_validation_passed: 231, research_validation_failed: 0,
    latest_research_batch: 'H231', latest_research_batch_note: note, latest: note,
    latest_batch_sources_added: 3, latest_batch_claims_added: 3, latest_batch_group_events_added: 1,
    latest_batch_group_events_updated: 1, latest_batch_member_event_rows_added: 0,
    latest_batch_new_member_years: 0, latest_batch_runtime_changed: false,
    current_history_matrix: { rows: 232, checks: 231, fully_verified_contracts: 0, partial_mechanism: 16, gap: 215, reference_study_only: 1 },
    research_validation_note: 'node scripts/validate-r15-research.mjs: 231 passed, 0 failed; research-data integrity only, not a playthrough or simulation test.',
    research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 231, failed: 0, artifact: 'output/r15/research-validation.json' },
    h231_sources_added: 3, h231_claims_added: 3, h231_group_events_added: 1,
    h231_existing_group_events_updated: 1, h231_member_event_rows_added: 0,
    h231_new_member_years: 0, h231_runtime_changed: false,
  });
  if ('source_count' in summary.implementation) summary.implementation.source_count = 1230;
  if ('claim_count' in summary.implementation) summary.implementation.claim_count = 1227;
  write(path, `${JSON.stringify(summary, null, 2)}\n`);
}

console.log('H231 progress, task ledger, source inventory, README and R15 summary synchronized to 231/231 PASS.');
