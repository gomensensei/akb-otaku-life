import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = p => readFileSync(resolve(root, p), 'utf8');
const write = (p, v) => writeFileSync(resolve(root, p), v, 'utf8');
const json = p => JSON.parse(read(p));
const put = (p, v) => write(p, JSON.stringify(v, null, 2) + '\n');
const assert = (condition, message) => { if (!condition) throw Error(message); };
const passed = Number(process.argv[2]), failed = Number(process.argv[3]);
assert(passed === 457 && failed === 0, 'Expected verified H449 result 457/457 PASS, 0 FAIL.');

const summary = json('output/r15-summary.json');
assert(summary.latest_research_batch === 'H449' && summary.sources === 1870 && summary.claims === 1931 &&
  summary.group_event_research_rows === 1420 && summary.member_event_candidates === 4778,
  'H449 summary baseline mismatch; refusing to record validation.');
summary.research_validation_passed = 457;
summary.research_validation_failed = 0;
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: 457, failed: 0,
  scope: 'R15 research-data integrity and frozen-v0.11 checks only; not simulation, save/replay, build or browser playthrough' };
put('output/r15-summary.json', summary);

const acceptance = '4來源／5主張／3個群體事件／21筆成員題材（16名共同出演、5筆單一觀眾轉述的舞台段落）；新增0人年、更新16年、16筆日期presence、0身份。總庫1870/1931/1420/4778；421身份／1197點狀人年（完整分母unknown）／3204日期；矩陣437/436/419 gap。指定研究驗收器457/457 PASS、0 FAIL（研究資料與凍結v0.11完整性，不代表實玩）；research-only，runtime／存檔／replay／凍結v0.11未改。';
const reportPath = 'docs/research/akb-2019-hiroshima-tour-two-shows-and-stream-route-h449.md';
let report = read(reportPath).replace('指定研究驗收器待跑', '`node scripts/validate-r15-research.mjs`：457/457 PASS、0 FAIL（研究資料與凍結v0.11完整性檢查，不代表實玩）');
assert(report.includes('457/457 PASS'), 'H449 report missing recorded validation result.');
write(reportPath, report);

const replaceTop = (content, start, end, replacement, name) => {
  const a = content.indexOf(start), b = content.indexOf(end, a + start.length);
  assert(a >= 0 && b > a, `${name} anchors missing.`);
  return content.slice(0, a) + replacement + content.slice(b);
};
let progress = read('PROGRESS.md');
progress = replaceTop(progress, '## H449研究批次', '## H448研究批次',
  `## H449研究批次\n\n- [x] ${acceptance}\n- 成員年度目標只計來源支持的不同公開工作；5筆舞台角色均屬一篇觀眾轉述，未知串流as-run與回看仍留空。\n- 下一步：沿時間線查2019-08-17埼玉場；保留官方預定、完成演出與玩家接觸的證據差異。\n\n`, 'PROGRESS');
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
tasks = replaceTop(tasks, '## H449完成／已驗收', '## H448完成／已驗收',
  `## H449完成／已驗收\n\n- [x] ${acceptance}\n- [x] 指定研究驗收器457/457 PASS、0 FAIL；僅研究資料與凍結v0.11檢查，不代表實玩。下一步沿2019-08-17埼玉巡演繼續。\n\n`, 'TASKS');
write('TASKS.md', tasks);

let readme = read('README.md');
readme = replaceTop(readme, '## 最新研究批次｜H449', '\n\n- [x] H442',
  `## 最新研究批次｜H449\n\n- [x] ${acceptance} 詳見[H449](docs/research/akb-2019-hiroshima-tour-two-shows-and-stream-route-h449.md)。\n\n> 研究驗收器只核對資料與凍結v0.11，不代表新事件已接入或實玩；runtime／存檔／replay／凍結v0.11未改。`, 'README');
write('README.md', readme);

let index = read('RESEARCH_REPORT.md');
const h449Start = index.indexOf('### H449｜');
assert(h449Start >= 0, 'RESEARCH_REPORT H449 heading missing.');
const h449FirstLineEnd = index.indexOf('\n', h449Start);
const h449NextLineEnd = index.indexOf('\n', h449FirstLineEnd + 1);
assert(h449FirstLineEnd >= 0 && h449NextLineEnd > h449FirstLineEnd, 'RESEARCH_REPORT H449 summary line missing.');
index = index.slice(0, h449NextLineEnd) + ` 指定研究驗收器457/457 PASS、0 FAIL（研究資料與凍結v0.11完整性，不代表實玩）。` + index.slice(h449NextLineEnd);
write('RESEARCH_REPORT.md', index);

let handoff = read('CODEX_HANDOFF.md');
handoff = replaceTop(handoff, '## Latest checkpoint — H449', '## Previous checkpoint — H446',
  `## Latest checkpoint — H449\n- ${acceptance}\n- Official Chronicle + prior official ticket notice establish the event date and scheduled lineup; one fan report supports their own double-show attendance, partial setlist, seat locations and changing participation. TIF demand impact is one fan’s speculation only.\n- Official Hiroshima goods notice lists a no-ticket 09:00–11:30 pre-sale and ticket-gated in-venue windows; 16×3 random photos and 37 announced prize slots do not provide odds or outcomes.\n- Official date index and Natalie/JOYSOUND describe a planned 18:30–21:00 Niconico stream with some premium-only sections. Actual broadcast, replay, full payment boundary and overseas access are unknown.\n- node scripts/validate-r15-research.mjs -> 457/457 PASS, 0 FAIL (research-data and frozen-v0.11 integrity only; not gameplay). Research-only; runtime/save/replay/frozen v0.11 unchanged.\n- Next: continue with the 2019-08-17 Saitama tour stop.\n\n`, 'CODEX_HANDOFF');
write('CODEX_HANDOFF.md', handoff);

let debug = read('DEBUG_HANDOFF.md');
debug = replaceTop(debug, '## Current checkpoint — after H449', '## Previous checkpoint — after H446',
  `## Current checkpoint — after H449\n- ${acceptance}\n- The designated validator passes 457/457, 0 FAIL (research-data/frozen-v0.11 integrity only; not gameplay). It checks sources, member/date counts, schedule vs actual, random-goods limits, planned stream vs replay, and frozen-runtime boundary.\n- No code/runtime implementation or gameplay/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n- Next: research 2019-08-17 Saitama.\n\n`, 'DEBUG_HANDOFF');
write('DEBUG_HANDOFF.md', debug);

console.log(JSON.stringify({ recorded: 'H449', passed, failed, research_only: true,
  runtime_save_replay_frozen_v011_changed: false }, null, 2));
