import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const summary = JSON.parse(read('output/r15-summary.json'));
const matrix = JSON.parse(read('config/qa/history-interaction-matrix.json'));
need(summary.latest_research_batch === 'H391' && summary.sources === 1532 && summary.claims === 1565
  && summary.group_event_research_rows === 1152 && summary.member_event_candidates === 4172
  && summary.history_matrix_rows === 379 && summary.history_matrix_checks === 378
  && summary.history_matrix_gaps === 361 && matrix.counts.fully_verified_contracts === 0
  && summary.known_verified_member_year_records === 1011 && summary.verified_member_year_denominator === null,
  'H391 corpus totals or known/unknown member-year indexes do not reconcile.');
need(summary.early_member_event_candidates === 3904, 'Expected the pre-H391 early-topic counter before updating it.');
summary.early_member_event_candidates += 8;
summary.research_validation_passed = 397;
summary.research_validation_failed = 0;
summary.research_validation_note = '397/397 PASS after H391; research-data and frozen-0.11 integrity only, not simulation or browser playthrough.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS',
  passed: 397, failed: 0, artifact: 'output/r15/research-validation.json' };
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);

const heading = '### H391｜《AKB48 ネ申テレビ シーズン2》Team B八人共同製作動畫（2026-11-16）';
const compact = '- [x] H391新增S1533–S1534／C1564–C1565、1筆group project及矩陣列；2009同期發布資料預告Vol.4／5於7月31日、8月7日播出，現行官方回顧頁記Team B八人共同製作短篇動畫並列分工。預告非as-run紀錄，回顧頁不代表2009玩家當時可讀；未核實確切製作／試映日、實際播出、地區CS接收或玩家觀看。八人各新增1筆共用2009題材；原有8個人年更新題材索引，新增0人年／精確日期presence／日期證據。總庫1,532來源／1,565主張／1,152群體研究記錄／4,172成員候選；421身份／1,011已知來源人年（分母unknown）／2,706日期證據；矩陣379列／378 checks／361 gap／16 partial／2 reference-only／0 full；指定研究validator **397/397 PASS**。research-only，runtime／存檔／replay／凍結v0.11不變。見[H391研究稿](docs/research/akb-2009-nemousu-team-b-animation-project-h391.md)。';
const nextTodo = '- [ ] H392：繼續拓展2009年前後具體作品／媒體／地域接觸／成員共同工作來源；先查來源是否為新題材或既有活動細節，再決定新增記錄、共用成員題材或保留缺口。';
const staleTodo = '- [ ] H391：選取另一條可由同期或官方來源核實的2009年媒體、地方活動、作品或粉絲接觸材料；查到一項具體來源再開新紀錄，缺乏個人材料時沿用可證實的團體題材或留白。';
const report = read('docs/research/akb-2009-nemousu-team-b-animation-project-h391.md');
need(report.includes('397/397 PASS') && report.includes('新增0人年') && report.includes('不是播出紀錄'), 'H391 research report is incomplete.');

for (const file of ['CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'TASKS.md']) {
  let text = read(file);
  if (!text.includes(heading)) {
    const lines = text.split(/\r?\n/);
    need(lines[0]?.startsWith('#'), `Cannot locate document title in ${file}.`);
    text = `${lines[0]}\n\n${heading}\n${compact}\n\n${lines.slice(1).join('\n')}`;
  }
  text = text.replace(staleTodo, nextTodo);
  if (!text.includes(nextTodo)) text = `${text.trimEnd()}\n${nextTodo}\n`;
  write(file, text);
}

let progress = read('PROGRESS.md');
if (!progress.includes(heading)) {
  const lines = progress.split(/\r?\n/);
  need(lines[0]?.startsWith('#'), 'Cannot locate PROGRESS.md title.');
  const section = `${heading}\n- **已完成**：新增同期ファミリー劇場發布資料與官方節目回顧頁各1份、2項主張、1筆Team B共同製作群體記錄、8筆來源具名成員共用題材和H391矩陣列。八人原有2009人年索引各增1個共用題材；沒有新增人年、精確日期presence或日期證據。\n- **證據／測試**：同期發布資料列7月31日及8月7日兩個預定播出時段與八名參與者；現行官方回顧頁描述短篇動畫製作與工作組別，未給製作／試映日。指定研究驗證器 node scripts/validate-r15-research.mjs：397 passed、0 failed；只驗研究索引與凍結版。\n- **未完成／缺漏**：實際播出、地區CS接收、玩家觀看、精確製作與試映日unknown；玩家遭遇仍research-only，未接runtime。\n- **風險／待決策**：不將回顧頁當作2009玩家即時資訊，不把分組指派寫成每人個人完成成果，或聲稱玩家投過票；無需負責人決策。\n- **下一步**：H392繼續查找另一個有來源的新題材，先排除既有活動重複，再按來源支持程度新增團體事件／共用成員題材或保留缺口。\n`;
  progress = `${lines[0]}\n\n${section}${compact}\n\n${lines.slice(1).join('\n')}`;
}
progress = progress.replace(staleTodo, nextTodo);
if (!progress.includes(nextTodo)) progress = `${progress.trimEnd()}\n${nextTodo}\n`;
write('PROGRESS.md', progress);

let inventory = read('SOURCE_INVENTORY.md');
const inventoryBlock = `## H391｜《ネ申テレビ シーズン2》Team B共同動畫製作（S1533–S1534／C1564–C1565）\n- [ファミリー劇場2009-07-28發布資料](https://prtimes.jp/a/?c=1542&f=70b908b3ec96ef65fbe3bb40b10a7b6d.pdf&r=4)直讀，列Vol.4於7月31日、Vol.5於8月7日23:00–23:30預定播出及八名Team B成員；是預告，無as-run／收視證據。\n- [ファミリー劇場現行官方節目回顧頁](https://www.fami-geki.com/nemousu/season/index.html?nemousu_season_id=3)直讀，描述八人共同製作短篇動畫並分列組別，提到在某場Team B公演試映；日期未載。這是回顧，不可回填成2009年玩家即時資訊。\n- 新增1群體記錄及8筆共用成員題材；八個2009 member-year均已存在，沒有新增年表或日期presence。指定validator 397/397 PASS；research-only。詳見[H391研究稿](docs/research/akb-2009-nemousu-team-b-animation-project-h391.md)。\n\n`;
if (!inventory.includes('## H391｜')) inventory = inventory.replace(/^# R15 Source Inventory\s*\n/, (title) => `${title}\n${inventoryBlock}`);
write('SOURCE_INVENTORY.md', inventory);

let debug = read('DEBUG_HANDOFF.md');
const marker = '## Current checkpoint — after H390';
const oldEnd = '## Current checkpoint — after H376';
const checkpoint = `## Current checkpoint — after H391\n- H391 adds the directly opened 2009-07-28 Family Gekijo schedule notice for Season 2 Vol.4/5 and the current official episode archive’s retrospective on the eight-person Team B short-animation project. It adds one shared 2009 topic for each named participant; the retrospective’s work-group assignments are not treated as personal completion or exact-date presence.\n- The press release is a schedule, not an as-aired log. Exact production/preview date, both transmissions, local CS reach, individual reception and player viewing remain unknown. No source proves the player voted for 「初日」.\n- Added 2 sources / 2 claims / 1 group record / 8 member-topic rows / 1 matrix row; 0 new member-years, identity records, date-presence facts or date evidence. Counts: 1,532 sources / 1,565 claims / 1,152 group records / 4,172 member candidates; 421 identities / 1,011 known member-year rows (denominator unknown) / 2,706 date facts. Matrix 379 rows / 378 checks / 361 gaps / 16 partial / 2 reference-only / 0 full.\n- Approved validator: node scripts/validate-r15-research.mjs — 397 passed, 0 failed. Research-data integrity and frozen-version checks only; not gameplay. Runtime, old saves, replay and frozen v0.11 remain unchanged.\n- Next H392: select a distinct, sourced 2009-era work/media/regional-access topic; check for duplicates before adding an event or shared member topics.\n\n`;
if (!debug.includes('## Current checkpoint — after H391')) {
  const start = debug.indexOf(marker), end = debug.indexOf(oldEnd);
  need(start >= 0 && end > start, 'Cannot locate DEBUG_HANDOFF current checkpoint.');
  debug = `${debug.slice(0, start)}${checkpoint}${debug.slice(end)}`;
  write('DEBUG_HANDOFF.md', debug);
}

console.log(JSON.stringify({ batch: 'H391', validator: '397/397 PASS', corpus: {
  sources: summary.sources, claims: summary.claims, groups: summary.group_event_research_rows,
  memberCandidates: summary.member_event_candidates, knownMemberYears: summary.known_verified_member_year_records,
  matrix: matrix.counts,
}, runtimeChanged: false, next: 'H392 source-backed distinct topic' }, null, 2));
