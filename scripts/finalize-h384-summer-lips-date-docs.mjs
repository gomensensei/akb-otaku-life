import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H384' || summary.sources !== 1517 || summary.claims !== 1548
  || summary.group_event_research_rows !== 1141 || summary.member_event_candidates !== 4154
  || summary.member_date_evidence_facts !== 2697 || summary.history_matrix_rows !== 372
  || summary.history_matrix_checks !== 371 || summary.history_matrix_gaps !== 354
  || summary.research_validation?.passed !== 390 || summary.research_validation?.failed !== 0) {
  throw new Error('H384 corpus or validation result is not finalized.');
}

const section = `### H384｜「わくわく宝島2008」Summer Lips Live日期精化（2026-11-16）
- [x] 新增S1519／C1548；讀売テレビ主播本野大輔的官方月誌直列2008-08-24（星期日）為活動第二日，並記當日下午由作者主持舞台、節目包括Summer Lips Live。H383家庭目擊日記另指名板野友美與河西智美為Summer Lips演者，因此把同一共享題材日期精化到8月24日，並為兩人各添一筆date-specific public-work evidence。新增0演出topic／成員候選／身份／人年列；時間、完整setlist及完整演者名單未知。總庫1,517來源／1,548主張／1,141團體事件／4,154成員候選；421身份／1,011已知來源人年（分母unknown）／2,697日期事實；矩陣372列／371 checks／354 gap／16 partial／2 reference-only／0 full；指定研究驗證器 **390/390 PASS**。research-only，runtime／存檔／replay／凍結v0.11不變。見[H384研究稿](docs/research/akb-2008-summer-lips-exact-stage-date-h384.md)。
- [ ] H385：接續2008年地方粉絲接觸與媒體入口研究；選擇有同期／官方來源且能補足不同玩家生活限制的一條，沿用source-first及research-only驗收。

`;

for (const file of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  let text = read(file);
  if (!text.includes('### H384｜「わくわく宝島2008」')) {
    if (!/^- \[ \] H384：.*$/m.test(text)) throw new Error(`H384 insertion point missing in ${file}.`);
    text = text.replace(/^- \[ \] H384：.*$/m, section.trimEnd());
  }
  if (file === 'README.md') {
    const status = `> 研究狀態（2026-11-16，H384已整理）：R15現有1,517來源／1,548主張／1,141團體事件／4,154成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,697筆日期證據。歷史互動矩陣372列（371 checks／354 gap／16 partial／2 reference-only／0 full），指定研究驗證器390項通過。H384以読売テレビ主播的同日官方記錄，將Summer Lips於「わくわく宝島2008」的共同演出日期精化至8月24日，並連結板野友美與河西智美的既有共享題材；未新增事件topic、人年列或runtime玩法。舊存檔、replay及凍結v0.11未改。`;
    text = text.replace(/^> 研究狀態（2026-11-16，H383已整理）：.*$/m, status);
  }
  write(file, text);
}

{
  let text = read('SOURCE_INVENTORY.md');
  if (!text.includes('## H384｜')) {
    const index = text.indexOf('## H383｜');
    if (index < 0) throw new Error('H383 source inventory marker missing.');
    const entry = `## H384｜Summer Lips在「わくわく宝島2008」的確切演出日（S1519／C1548）
- [読売テレビ主播本野大輔官方博客月誌](https://www.ytv.co.jp/blog/announcers/motono/2008/08/)直讀：2008-08-24（星期日）條目稱活動進入第二日，作者當日下午主持舞台並列出Summer Lips Live；月誌另列8月23日的開幕記錄。[こと寿司家庭現場記錄](https://plaza.rakuten.co.jp/kotozusi/diary/200808250000/)指名板野友美與河西智美為演出者，兩層證據合併精化為8月24日共享工作日期。
- 新增1來源／1主張／0新增事件或成員候選；更新既有團體事件及兩筆成員候選日期，增加2筆日期證據。時間及完整setlist未知；矩陣H384 runtime gap，指定研究validator **390/390 PASS**。見[H384研究稿](docs/research/akb-2008-summer-lips-exact-stage-date-h384.md)。

`;
    text = `${text.slice(0, index)}${entry}${text.slice(index)}`;
  }
  write('SOURCE_INVENTORY.md', text);
}

{
  let text = read('DEBUG_HANDOFF.md');
  const start = text.indexOf('## Current checkpoint — after H383');
  const end = text.indexOf('\n\n## Current checkpoint — after H376', start);
  if (start < 0 || end < 0) throw new Error('H383 DEBUG_HANDOFF checkpoint missing.');
  const checkpoint = `## Current checkpoint — after H384
- H384 directly read the official ytv announcer blog monthly archive. Its 2008-08-24 Sunday entry identifies the festival’s second day, says the author hosted the stage that afternoon, and lists Summer Lips live. The same archive labels 8/23 as opening day. Combined with the H383 family eyewitness naming 板野友美 and 河西智美, this refines the shared unit-work date to 8/24.
- Updated one existing group event and the two existing member candidates; added two date-specific public-work evidence facts. No extra topic/candidate, identity, or member-year row. Exact time, full setlist and complete stage cast remain unknown.
- Counts: 1,517 sources / 1,548 claims / 1,141 group records / 4,154 member candidates; 421 identities / 1,011 known member-year rows (denominator unknown) / 2,697 date facts. Matrix 372 rows / 371 checks / 354 gaps / 16 partial / 2 reference-only / 0 full.
- Approved validator: node scripts/validate-r15-research.mjs — 390 passed, 0 failed. Research-data integrity and frozen-version checks only; not gameplay. No build/game/browser/save/replay tests. Runtime, old saves, replay and frozen 0.11 remain unchanged.
- Next H385: continue source-backed 2008 regional/media/fan-access research with a different encounter angle; preserve scheduled/completed and player-access boundaries.
`;
  text = `${text.slice(0, start)}${checkpoint}${text.slice(end)}`;
  write('DEBUG_HANDOFF.md', text);
}

{
  const file = 'docs/research/akb-2008-summer-lips-exact-stage-date-h384.md';
  let text = read(file);
  text = text.replace('指定研究驗證器結果待記錄。', '指定研究驗證器 `node scripts/validate-r15-research.mjs` **390/390 PASS**；此為研究資料與凍結版本完整性檢查，不是玩法驗收。');
  if (!text.includes('390/390 PASS') || !text.includes('未接入runtime')) throw new Error('H384 report validation/runtime markers missing.');
  write(file, text);
}

console.log('H384 progress, source inventory, README, timeline-linked report and handoff finalized.');
