import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const replace = (text, before, after, label) => {
  if (!text.includes(before)) throw new Error(`Missing ${label} anchor`);
  return text.replace(before, after);
};
const batch = json('output/r15-summary.json');
if (batch.latest_research_batch !== 'H456' || batch.sources !== 1913 || batch.claims !== 1992 || batch.group_event_research_rows !== 1470 || batch.member_event_candidates !== 5158) {
  throw new Error('H456 summary is not the expected batch; refusing to record validation.');
}
const result = { command: 'node scripts/validate-r15-research.mjs', passed: 464, failed: 0,
  scope: 'R15 research-data integrity and frozen-version checks; not simulation tests or browser playthrough' };
batch.latest_research_validator_result = result;
batch.research_validation_passed = 464;
batch.research_validation_failed = 0;
batch.research_validation_note = '464/464 PASS, 0 FAIL; R15 research-data/frozen-v0.11 integrity only, not simulation or browser playthrough.';
put('output/r15-summary.json', batch);

const eventPath = 'data/research/2026-10-25-akb-milestones/events.json';
const eventRows = json(eventPath);
const setAttendance = (id, value) => {
  const row = eventRows.find((item) => item.id === id);
  if (!row) throw new Error(`Missing event ${id}`);
  row.actual_attendance = value;
};
setAttendance('akb-2019-hokkaido-tomakomai-tour-schedule-and-ticket-lottery', 'unknown; the direct official source is a plan/ticket notice, not an attendance result.');
setAttendance('akb-2019-hokkaido-tour-as-reported-performance', 'One indexed media report gives an attributed estimate of 3,400; measurement method and show denominator are unknown. One attendee separately reports attending both shows; no individual player attendance is inferred.');
for (const id of [
  'akb-2019-hokkaido-tour-repertoire-and-team8-unit','akb-2019-hokkaido-tour-sakaguchi-local-media-framing',
  'akb-2019-hokkaido-tour-oguri-postshow-reflection','akb-2019-hokkaido-tour-paid-game-access-windows',
  'akb-2019-hokkaido-tour-goods-access','akb-2019-hokkaido-tour-photo-buyer-bonus',
  'akb-2019-hokkaido-tour-hakataza-preorder','akb-2019-hokkaido-tour-theater-photo-resale',
]) setAttendance(id, 'Not a distinct attendance record; any attendee/player access remains conditional and unknown.');
setAttendance('akb-2019-asahikawa-tourism-ambassador-appointment-and-planned-ceremony', 'Ceremony was listed as planned for 2019-10-24; as-run status and Sakaguchi’s attendance are unknown in this batch.');
setAttendance('akb-2020-sakaguchi-hokkaido-tourism-ambassador-announcement', 'Not an in-person tour attendance record; individual player exposure to the announcement is unknown.');
put(eventPath, eventRows);

const reportPath = 'docs/research/akb-2019-hokkaido-tomakomai-tour-and-asahikawa-echo-h456.md';
let report = read(reportPath);
report = replace(report, '球場外的昼場遊戲窗口', '會場場外的昼場遊戲窗口', 'venue wording');
report = replace(report, '1,244個已知點狀人年', '1,245個已知點狀人年', 'cumulative point-year total');
report = replace(report, '- 指定驗收器：待執行。只執行 `node scripts/validate-r15-research.mjs`；不執行build、遊戲、browser測試。', '- `node scripts/validate-r15-research.mjs`：**464/464 PASS、0 FAIL**（研究資料索引與凍結v0.11完整性，不代表模擬或瀏覽器實玩）。未跑build、遊戲或browser測試。', 'research report validation');
write(reportPath, report);

const progressPath = 'PROGRESS.md';
let progress = read(progressPath);
progress = replace(progress, '## H456研究批次（待驗收）', '## H456研究批次（已驗收）', 'progress status');
progress = replace(progress, '- H456待指定研究驗收器；research-only，runtime／存檔／replay／凍結v0.11未改。', '- `node scripts/validate-r15-research.mjs`：464/464 PASS、0 FAIL（只驗研究資料與凍結v0.11完整性，不代表實玩）；research-only，runtime／存檔／replay／凍結v0.11未改。', 'progress validation result');
write(progressPath, progress);

const tasksPath = 'TASKS.md';
let tasks = read(tasksPath);
const taskStart = tasks.indexOf('## H456完成後待指定驗收');
if (taskStart < 0) throw new Error('H456 tasks section missing');
const taskEnd = tasks.indexOf('\n## H455', taskStart);
if (taskEnd < 0) throw new Error('H455 tasks boundary missing');
const taskBlock = `## H456完成／已驗收（2026-11-17）\n\n- [x] 12個來源／14項主張／12筆群體事件／39筆成員候選（16官方預定、23計入）；新增1人年、更新16人年、18日期事實、0新身份。\n- [x] 官方預定名單與同期索引所報演出者分開；旭川委嘱年月、預定儀式與2020年北海道觀光大使公告分開；unknown保留。\n- [x] \`node scripts/validate-r15-research.mjs\`：**464/464 PASS、0 FAIL**（研究資料與凍結v0.11檢查，不代表實玩）。\n- [x] H456 remains research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n`;
tasks = `${tasks.slice(0, taskStart)}${taskBlock}${tasks.slice(taskEnd + 1)}`;
write(tasksPath, tasks);

const indexPath = 'RESEARCH_REPORT.md';
let index = read(indexPath);
index = replace(index, '## H456｜2019苫小牧全國巡演與旭川地域回響（待驗收）', '## H456｜2019苫小牧全國巡演與旭川地域回響（已驗收）', 'research index heading');
index = replace(index, '- 12個來源／14項主張／12筆群體事件／39筆成員候選（16 official scheduled-only、23計入）；1新增人年／16更新人年／18日期事實／0新身份。', '- 12個來源／14項主張／12筆群體事件／39筆成員候選（16 official scheduled-only、23計入）；1新增人年／16更新人年／18日期事實／0新身份。驗收器 **464/464 PASS、0 FAIL**（研究資料與凍結v0.11檢查，不代表實玩）。', 'research index count line');
index = replace(index, '- H456待指定研究驗收器；research-only，runtime／存檔／replay／凍結v0.11未改。', '- research-only；runtime／存檔／replay／凍結v0.11未改。', 'research index pending status');
write(indexPath, index);

const readmePath = 'README.md';
let readme = read(readmePath);
const readmeLabel = 'H456 research checkpoint';
const rStart = readme.indexOf(`## ${readmeLabel}`);
if (rStart < 0) throw new Error('README H456 checkpoint missing');
const rEnd = readme.indexOf('\n## ', rStart + 4);
const readmeBlock = `## H456 research checkpoint\n\n12 sources / 14 claims / 12 group events / 39 member rows (16 scheduled-only; 23 counted); 1 new point-year / 16 updated / 18 date facts / 0 identities. Totals: 1,913 sources / 1,992 claims / 1,470 group events / 5,158 member candidates; 421 identities / 1,245 known point-years (denominator unknown) / 3,416 date facts; matrix 444 / 443 / 426 gap.\n\n\`node scripts/validate-r15-research.mjs\` -> **464/464 PASS, 0 FAIL** (research-data and frozen-v0.11 integrity only; not gameplay). H456 is research-only; runtime/save/replay/frozen v0.11 unchanged. See [H456 research report](docs/research/akb-2019-hokkaido-tomakomai-tour-and-asahikawa-echo-h456.md).`;
readme = `${readme.slice(0, rStart)}${readmeBlock}${rEnd >= 0 ? readme.slice(rEnd) : ''}`;
write(readmePath, readme);

const handoffPath = 'CODEX_HANDOFF.md';
let handoff = read(handoffPath);
const handoffStart = handoff.indexOf('## Latest checkpoint — H456');
const handoffEnd = handoff.indexOf('\n## ', handoffStart + 5);
if (handoffStart < 0) throw new Error('CODEX_HANDOFF H456 section missing');
const handoffBlock = `## Latest checkpoint — H456\n- 12新來源／14主張／12群體事件／39成員列（16官方預定不計、23計入）；新增1點狀人年、更新16、18日期事實、0新身份。累積1913／1992／1470／5158；421身份／1245已知人年（完整分母unknown）／3416日期；矩陣444／443／426 gap。\n- \`node scripts/validate-r15-research.mjs\`：464/464 PASS、0 FAIL（研究資料與凍結v0.11完整性，不代表實玩）。\n- 官方預定名單與同期媒體索引分開；官方遊戲／物販公告索引、單一觀眾回憶與3,400媒體估計各保留來源層。旭川2019-09委嘱年月、10/24予定儀式、2020-05-14北海道觀光大使公告分開。\n- research-only；runtime／存檔／replay／凍結v0.11未改。下一步：查SOURCE_INVENTORY尚未覆蓋的可獨立研究項目，延續2019巡演／同期史實，不把索引缺文補成完整名冊。`;
handoff = `${handoff.slice(0, handoffStart)}${handoffBlock}${handoffEnd >= 0 ? handoff.slice(handoffEnd) : '\n'}`;
write(handoffPath, handoff);

const debugPath = 'DEBUG_HANDOFF.md';
let debug = read(debugPath);
const debugStart = debug.indexOf('## Current checkpoint — after H456 apply, validation pending');
const debugEnd = debug.indexOf('\n## ', debugStart + 5);
if (debugStart < 0) throw new Error('DEBUG_HANDOFF H456 section missing');
const debugBlock = `## Current checkpoint — after H456 validation\n- 464/464 PASS、0 FAIL；R15研究資料索引與凍結v0.11檢查，不代表模擬或瀏覽器實玩。\n- H456：12來源／14主張／12事件／39成員列；1新增人年／16更新／18日期事實；總量1913來源、1992主張、1470事件、5158成員候選、1245已知人年（分母unknown）、3416日期；矩陣444／443／426。\n- H455歷史檢查已改為容許後續新增年度／日期資料；H455與H456兩批專屬資料檢查均PASS。\n- Pre-apply backup: output/r15/backups/H456-2026-11-17-preapply. Runtime/save/replay/frozen v0.11 unchanged; no build/game/browser tests.`;
debug = `${debug.slice(0, debugStart)}${debugBlock}${debugEnd >= 0 ? debug.slice(debugEnd) : '\n'}`;
write(debugPath, debug);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = json(matrixPath);
const row = matrix.rows.find((item) => item.id === 'H456');
if (!row) throw new Error('H456 matrix row missing');
row.research_status = `${row.research_status} Designated validator: 464/464 PASS, 0 FAIL; research-data/frozen-v0.11 integrity only.`;
put(matrixPath, matrix);
console.log(JSON.stringify({ recorded: 'H456', passed: 464, failed: 0, point_years: 1245, date_facts: 3416, matrix: matrix.counts }, null, 2));
