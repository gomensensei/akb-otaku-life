import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H383' || summary.sources !== 1516 || summary.claims !== 1547 || summary.group_event_research_rows !== 1141 || summary.member_event_candidates !== 4154 || summary.history_matrix_rows !== 371 || summary.history_matrix_checks !== 370 || summary.history_matrix_gaps !== 353 || summary.research_validation?.passed !== 389 || summary.research_validation?.failed !== 0) {
  throw new Error('H383 counts or validator result are not finalized.');
}

const section = `### H383｜大阪OBP「わくわく宝島2008」與Summer Lips地方舞台（2026-11-16）
- [x] 新增S1515–S1518／C1544–C1547、2筆group-only活動記錄、2筆共享成員工作候選及矩陣H383。同期地方報道預告讀売テレビ主辦活動免費入場、10:30開場；日立合作新聞稿列11:00並公告會場限定One-Seg試驗，兩種時間保留為來源差異。兩篇個人博客中，一人明確回憶8月24日到場但未稱親眼看見Summer Lips；另一篇2008-08-25發布的家庭記錄直接說遇上板野友美與河西智美演出並聽數曲，卻沒寫出演日。故只建立活動期範圍內的一筆共享工作題材，不把發文日當出演日、不新增日期presence／身份／人年列。板野@2008由11增至12題材，河西由7增至8。總庫1,516來源／1,547主張／1,141團體事件／4,154成員候選；421身份／1,011已知來源人年（分母unknown）／2,695日期事實；矩陣371列／370 checks／353 gap／16 partial／2 reference-only／0 full；指定研究驗證器 **389/389 PASS**。research-only，runtime／存檔／replay／凍結v0.11不變。見[H383研究稿](docs/research/akb-2008-wakuwaku-takarajima-and-summer-lips-h383.md)。
- [ ] H384：追查Summer Lips在「わくわく宝島2008」的確切演出日與節目表；只採可直接核對的同期／官方材料，若仍無法定位就保留日期區間並轉查另一個相鄰2008入口。

`;

for (const file of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  let text = read(file);
  if (!text.includes('### H383｜大阪OBP')) {
    if (!/^- \[ \] H383：.*$/m.test(text)) throw new Error(`H383 insertion point missing in ${file}.`);
    text = text.replace(/^- \[ \] H383：.*$/m, section.trimEnd());
  }
  if (file === 'README.md') {
    const status = `> 研究狀態（2026-11-16，H383已整理）：R15現有1,516來源／1,547主張／1,141團體事件／4,154成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣371列（370 checks／353 gap／16 partial／2 reference-only／0 full），指定研究驗證器389項通過。H383記錄大阪「わくわく宝島2008」及Summer Lips的單篇家庭觀眾見證；地方報道與日立新聞稿開場時間有差異，演出確切日期仍未知。板野友美與河西智美共用一個題材；沒有新增人年、presence或runtime玩法。舊存檔、replay及凍結v0.11未改。`;
    text = text.replace(/^> 研究狀態（2026-11-16，H382已整理）：.*$/m, status);
  }
  write(file, text);
}

{
  let text = read('SOURCE_INVENTORY.md');
  if (!text.includes('## H383｜')) {
    const index = text.indexOf('## H382｜');
    if (index < 0) throw new Error('H382 source inventory marker missing.');
    const entry = `## H383｜大阪「わくわく宝島2008」與Summer Lips（S1515–S1518／C1544–C1547）
- [京橋経済新聞](https://kyobashi.keizai.biz/headline/300/)的2008-08-08預告列8月23–31日、免費入場及10:30–19:00；[日立新聞稿](https://www.hitachi.co.jp/New/cnews/month/2008/08/0818.html)列11:00–19:00並確認會場限定One-Seg試驗。時間差異保留，技術試驗不作家中收訊證據。
- [大阪LOVER個人日記](https://ameblo.jp/roserose190731/entry-12500026184.html)正文記作者8月24日到場、前一日因雨改期，但沒有明確目擊Summer Lips；[こと寿司家庭日記](https://plaza.rakuten.co.jp/kotozusi/diary/200808250000/)直接記錄看見板野友美、河西智美以Summer Lips演出並聽數曲，未標出演日期。只共用一個工作題材，不將發文日轉成出演日。
- 新增4來源／4主張／2團體活動記錄／2成員候選；0新人年／身份／日期presence。矩陣H383 runtime gap，指定研究驗證器389/389 PASS。詳見[H383研究稿](docs/research/akb-2008-wakuwaku-takarajima-and-summer-lips-h383.md)。

`;
    text = `${text.slice(0, index)}${entry}${text.slice(index)}`;
  }
  write('SOURCE_INVENTORY.md', text);
}

{
  let text = read('DEBUG_HANDOFF.md');
  const start = text.indexOf('## Current checkpoint — after H382');
  const end = text.indexOf('\n\n## Current checkpoint — after H376', start);
  if (start < 0 || end < 0) throw new Error('H382 DEBUG_HANDOFF block missing.');
  const checkpoint = `## Current checkpoint — after H383
- H383 added four sources/four claims, two group-event records, two shared member-work candidates, and matrix row H383. Official/contemporary regional sources differ on opening time (10:30 vs 11:00); Hitachi documents a venue-local One-Seg trial, not household reception.
- One migrated fan account dates its own festival visit to 2008-08-24 but does not clearly witness Summer Lips. A separate 2008-08-25 family blog directly reports seeing 板野友美 and 河西智美 perform and hearing several songs, but does not state the performance date. Keep the stage within the 2008-08-23–31 festival window; do not turn the post date into stage presence.
- Counts: 1,516 sources / 1,547 claims / 1,141 group records / 4,154 member candidates; 421 identities / 1,011 known member-year rows (denominator unknown) / 2,695 date facts. Matrix 371 rows / 370 checks / 353 gaps / 16 partial / 2 reference-only / 0 full. 板野@2008 12 counted topics; 河西@2008 8.
- Approved research validator: node scripts/validate-r15-research.mjs — 389 passed, 0 failed. Research-data integrity and frozen-version checks only; not gameplay. No build/game/browser/save/replay tests. H383 is research-only; runtime and frozen 0.11 unchanged.
- Next H384: seek a directly verifiable source for Summer Lips’ exact festival stage date; if unavailable, preserve the date range and pivot to another adjacent 2008 topic.
`;
  text = `${text.slice(0, start)}${checkpoint}${text.slice(end)}`;
  write('DEBUG_HANDOFF.md', text);
}

{
  const file = 'docs/research/akb-2008-wakuwaku-takarajima-and-summer-lips-h383.md';
  let text = read(file);
  text = text.replace('指定研究驗證器執行結果待記錄。', '指定研究驗證器 `node scripts/validate-r15-research.mjs` **389/389 PASS**；這是研究資料與凍結版本完整性檢查，不是玩法驗收。');
  if (!text.includes('389/389 PASS') || !text.includes('未接入runtime')) throw new Error('H383 report final validation/runtime markers missing.');
  write(file, text);
}

console.log('H383 progress, inventory, README, timeline-linked report and handoff finalized.');
