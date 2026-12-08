import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const result = JSON.parse(read('output/r15/research-validation.json'));
if (result.passed !== 227 || result.failed !== 0) throw new Error('H227 finalization requires 227 PASS and zero failures.');

const h227 = '- H227 (2026-11-03)：AKB48官方Blog公布2007-05-26 TBS免費限定邀請收錄：1,000人名額抽選、最多兩人一份、5月23日截止、不設當日票；須中學生以上、交通費自付，申請要填個人及同行資料，公告另列手機／相機、拍攝影像權利等限制。一篇當日第一人稱記錄稱前段收錄延誤，約18:30開門、19:32開始、20:00結束；只是一位觀眾經驗，非普遍延誤或出席數。新增S1222–S1223／C1218–C1219／1筆群體見證事件／0成員候選／0人年；總數1223來源、1219主張、992群體事件、3684成員候選、944已核人年（分母unknown）；矩陣228列（227檢查／211缺口／16局部／1參考／0完整），research validator 227/227 PASS。全部research-only，runtime／存檔／replay／0.11凍結不變。詳見[H227研究稿](docs/research/akb-2007-tbs-1000-invitation-recording-fan-route-h227.md)。';
const h228 = '下一步：H228繼續去重2007年已完成活動與原始公告，查找新增的地方可及性、家庭／年齡條件或媒體回看路徑；若找到成員題材不足就沿用群體事件，不為湊覆蓋硬加人物。';

for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const lines = read(p).split(/\r?\n/);
  if (!lines.some((line) => line.startsWith('- H227 ('))) {
    const at = lines.findIndex((line) => line.startsWith('- H226 ('));
    if (at < 0) throw new Error(`H226 insertion point missing in ${p}`);
    lines.splice(at, 0, h227, '');
  }
  write(p, lines.join('\n'));
  write(p, read(p).replace(/下一步：H227[^\r\n]*/u, h228));
}

{
  const p = 'TASKS.md';
  let text = read(p);
  text = text.replace(/- \[ \] H227[^\r\n]*/u, `- [x] ${h227.slice(2)}`);
  if (!text.includes('H228')) text = text.replace('- [x] H227', `- [ ] ${h228.slice(5)}\n- [x] H227`);
  text = text.replace(/- \[x\] 最新總數：[0-9]+來源、[0-9]+主張、[0-9]+團體事件、[0-9]+成員事件候選[^\r\n]*/u,
    '- [x] 最新總數：1223來源、1219主張、992團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整人年分母unknown。H227新增2來源／2主張／1筆受限免費邀請收錄見證事件／0成員候選、0人年；矩陣228列（211缺口／16局部／1參考／0完整），research validator 227/227 PASS。');
  write(p, text);
}

{
  const p = 'README.md';
  let text = read(p);
  text = text.replace(/^> 研究狀態：[^\r\n]*/mu,
    '> 研究狀態：R15累積1223來源、1219主張、992團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。H227研究TBS免費限定邀請收錄的抽選、年齡／交通／個資與拍攝條件，以及一位觀眾所記的延誤；矩陣228列（211缺口／16局部／1參考／0完整），research validator 227/227 PASS。內容仍research-only，未接runtime／存檔。');
  text = text.replace(/^研究資料更新至2026-11-03[^\r\n]*/mu,
    '研究資料更新至2026-11-03，歷史事件資料截止2026-10-23；H227查核2007年TBS免費限定邀請收錄的公告規則及一位觀眾的候場記錄。1,000是邀請上限，非到場數；官方時程與個人報告的延誤分開，申請抽選率、完整cast、播出情況及一般觀眾體驗unknown。累積1223來源、1219主張、992團體事件、3684成員候選、944已核人年；完整名冊／人年分母unknown。History matrix 228列（16局部／211缺口／1參考／0完整；計數欄227），research validator 227/227 PASS。全部research-only，runtime／存檔／replay／0.11未改；詳見[H227研究稿](docs/research/akb-2007-tbs-1000-invitation-recording-fan-route-h227.md)、[H226研究稿](docs/research/akb-2007-women-only-show-fan-guide-second-life-h226.md)及[當前交接](CODEX_HANDOFF.md)。');
  write(p, text);
}

{
  const p = 'SOURCE_INVENTORY.md';
  let text = read(p);
  text = text.replace(/^最新總數：[^\r\n]*/mu,
    '最新總數：1223來源、1219主張、992團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。History matrix 228列（16局部／211缺口／1參考／0完整；計數欄227）；research validator 227/227 PASS。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster。');
  const section = `### TBS限定免費邀請收錄：抽選與一位觀眾延誤路線（H227；新增S1222–S1223／C1218–C1219）\n\n- 官方公告列5月23日17:00申請截止、免費抽選最多1,000人、不發當日票、中學生以上及交通費自付，並列個資欄、手機／相機和TBS拍攝限制。\n- 一位同日作者稱開場因前段收錄延遲，約18:30入場、19:32演出；不作一般規則，沒有申請母數／中選率／總到場數／後續播出資料。新增2來源／2主張／1群體見證事件，0成員題材／人年；詳見[H227研究稿](docs/research/akb-2007-tbs-1000-invitation-recording-fan-route-h227.md)。\n\n`;
  if (!text.includes('（H227；新增S1222–S1223／C1218–C1219）')) text = text.replace('### 女性限定公演的新觀眾摘要', `${section}### 女性限定公演的新觀眾摘要`);
  write(p, text);
}

{
  const p = 'docs/research/akb-2007-tbs-1000-invitation-recording-fan-route-h227.md';
  write(p, read(p).replace('History matrix 228列（227項檢查／211缺口／16局部／1參考／0完整）。全部research-only；', 'History matrix 228列（227項檢查／211缺口／16局部／1參考／0完整），research validator 227/227 PASS。全部research-only；'));
}

{
  const p = 'output/r15-summary.json';
  const s = JSON.parse(read(p));
  Object.assign(s, {
    date: '2026-11-03', sources: 1223, claims: 1219, group_event_research_rows: 992,
    member_event_candidates: 3684, history_matrix_rows: 228, history_matrix_checks: 227,
    history_matrix_gaps: 211, history_matrix_partial: 16, history_matrix_reference_only: 1,
    history_matrix_partial_mechanism: 16, research_validation_passed: 227, research_validation_failed: 0,
    latest_research_batch: 'H227', latest_research_batch_note: 'H227 adds the official TBS limited free-invitation recording rules and one same-day attendee report, keeping the 1,000-person invitation cap, travel/application/privacy/filming terms, planned times and single-account delay separate. No draw odds, total attendance, full cast, or broadcast outcome is inferred; no member topic/year, runtime, save/replay or frozen 0.11 changes.',
    latest_batch_sources_added: 2, latest_batch_claims_added: 2, latest_batch_group_events_added: 1,
    latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 0, latest_batch_new_member_years: 0,
    research_validation_note: 'node scripts/validate-r15-research.mjs: 227 passed, 0 failed; research-data integrity only, not a playthrough or simulation test.',
  });
  s.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 227, failed: 0, artifact: 'output/r15/research-validation.json' };
  write(p, `${JSON.stringify(s, null, 2)}\n`);
}

console.log('H227 progress, matrix notes, task list and summaries synchronized to 227/227 PASS.');
