import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const summary = JSON.parse(read('output/r15-summary.json'));
const matrix = JSON.parse(read('config/qa/history-interaction-matrix.json'));
const sources = JSON.parse(read('data/research/2026-10-25-akb-milestones/sources.json'));
const claims = JSON.parse(read('data/research/2026-10-25-akb-milestones/claims.json'));
const events = JSON.parse(read('data/research/2026-10-25-akb-milestones/events.json'));
need(summary.latest_research_batch === 'H390' && summary.sources === 1530 && summary.claims === 1563
  && summary.group_event_research_rows === 1151 && summary.member_event_candidates === 4164
  && matrix.counts.rows === 378 && matrix.counts.checks === 377 && matrix.counts.gap === 360
  && sources.some((x) => x.id === 'AKB15-S1532') && claims.some((x) => x.id === 'AKB15-C1563')
  && events.some((x) => x.id === 'akb-2009-river-national-handshake-tour-schedule'),
  'H390 data totals or primary records do not reconcile.');
summary.research_validation_run_at = '2026-11-16T09:41:41.781Z';
summary.research_validation_passed = 396;
summary.research_validation_failed = 0;
summary.latest_batch = 'H390 adds a directly opened same-day official notice changing the planned RIVER Hiroshima roster from 板野友美 to 小原春香. It is an announcement, not an as-run report; actual appearance, event completion and player access remain unknown.';
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);

const heading = '### H390｜《RIVER》広島握手會同日名單更改公告（2026-11-16）';
const compact = '- [x] H390新增S1532／C1563及矩陣列，更新既有H313六站預定巡迴記錄；官方2009-11-07同日公告將広島站原列板野友美改為小原春香。公告不是as-run報告，沒有核實代役實到、活動完成、最終名單或玩家到場；不延伸健康細節。新增0群體事件／成員候選／身份／人年／日期presence。總庫1,530來源／1,563主張／1,151群體研究記錄／4,164成員候選；421身份／1,011已知人年（完整分母unknown）／2,706日期證據；矩陣378列／377 checks／360 gap／16 partial／2 reference-only／0 full；指定研究validator **396/396 PASS**。research-only，runtime／存檔／replay／凍結v0.11不變。見[H390研究稿](docs/research/akb-2009-river-hiroshima-dayof-roster-update-h390.md)。';
const nextTodo = '- [ ] H391：選取另一條可由同期或官方來源核實的2009年媒體、地方活動、作品或粉絲接觸材料；查到一項具體來源再開新紀錄，缺乏個人材料時沿用可證實的團體題材或留白。';
const staleTodo = '- [ ] H390：轉查另一項有同期／官方來源的2009年團體或媒體接觸題材；逐項分清公告、播出／活動結果、地方可及與玩家個人接觸，不重複計同一topic。';
const report = read('docs/research/akb-2009-river-hiroshima-dayof-roster-update-h390.md');
need(report.includes('396/396 PASS') && report.includes('不得把公告改寫'), 'H390 report is incomplete.');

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
  const section = `${heading}\n- **已完成**：入庫1個官方同日公告來源S1532及主張C1563，更新既有H313巡迴事件的證據與狀態時間線，新增H390研究矩陣列。沒有把公告當作代役出席或活動完成紀錄，也未推玩家看見通知。\n- **證據／測試**：AKB48官方2009-11-07公告直接列出広島站原訂板野友美缺席、小原春香代替；指定研究驗證器 node scripts/validate-r15-research.mjs：396 passed、0 failed。這只驗研究資料一致性及凍結檔，不是遊戲實玩。\n- **未完成／缺漏**：小原實際出席、握手會完成、最終名單、觀眾及玩家是否到場均unknown；同日公告的可接收渠道、退票或退款規則亦未核。H390仍research-only。\n- **風險／待決策**：不把健康原因戲劇化，不虛構成員對玩家的私人反應；無需負責人決策。\n- **下一步**：H391選取另一條有同期或官方來源的2009媒體、地方活動、作品或粉絲接觸材料；依證據決定是否建立成員題材，材料不足就留白。\n`;
  progress = `${lines[0]}\n\n${section}${compact}\n\n${lines.slice(1).join('\n')}`;
}
progress = progress.replace(staleTodo, nextTodo);
if (!progress.includes(nextTodo)) progress = `${progress.trimEnd()}\n${nextTodo}\n`;
write('PROGRESS.md', progress);

let inventory = read('SOURCE_INVENTORY.md');
const inventoryBlock = `## H390｜《RIVER》広島握手會同日名單更改（S1532／C1563）\n- [AKB48官方同日公告](https://www.akb48.co.jp/news/detailpage/6101)直接開啟，頁面日期2009-11-07；通知原列板野友美缺席，由小原春香代替。這是預定名單更改，不是會後報告。\n- 公告不證明小原實際出席、活動完成、最終名單、觀眾或玩家到場；不延伸健康細節。新增1來源／1主張／1矩陣列，更新既有H313事件；0新群體事件／成員候選／人年／日期presence。指定validator 396/396 PASS，research-only。詳見[H390研究稿](docs/research/akb-2009-river-hiroshima-dayof-roster-update-h390.md)。\n\n`;
if (!inventory.includes('## H390｜')) inventory = inventory.replace(/^# R15 Source Inventory\s*\n/, (title) => `${title}\n${inventoryBlock}`);
write('SOURCE_INVENTORY.md', inventory);

let h313 = read('docs/research/akb-2009-river-national-handshake-tour-h313.md');
const h313Addendum = `\n\n## H390補充：広島站同日名單更改公告\n\nAKB48官方於2009-11-07發布同日通知，將広島站原列板野友美更改為小原春香。[官方公告](https://www.akb48.co.jp/news/detailpage/6101)只證明公告內容，不證明小原實際出席或活動完成。原預定名單與同日更新分別保留；健康原因不作故事素材。詳見[H390研究稿](akb-2009-river-hiroshima-dayof-roster-update-h390.md)。\n`;
if (!h313.includes('## H390補充')) h313 = `${h313.trimEnd()}${h313Addendum}`;
write('docs/research/akb-2009-river-national-handshake-tour-h313.md', h313);

let debug = read('DEBUG_HANDOFF.md');
const marker = '## Current checkpoint — after H389';
const oldEnd = '## Current checkpoint — after H376';
const checkpoint = `## Current checkpoint — after H390\n- H390 adds the directly opened official 2009-11-07 same-day notice that the planned RIVER Hiroshima roster changed from 板野友美 to 小原春香. It is not an as-run report; actual appearance, completion, final attendance and player attendance remain unknown.\n- The existing H313 event keeps its six planned stops and sixteen-name unique scheduled union; H390 adds no group event, member candidate, identity, member-year or date-presence fact. The publicly stated health reason is not expanded.\n- Counts: 1,530 sources / 1,563 claims / 1,151 group records / 4,164 member candidates; 421 identities / 1,011 known member-year rows (denominator unknown) / 2,706 date facts. Matrix 378 rows / 377 checks / 360 gaps / 16 partial / 2 reference-only / 0 full.\n- Approved validator: node scripts/validate-r15-research.mjs — 396 passed, 0 failed. Research-data integrity and frozen-version checks only; not gameplay. Runtime, old saves, replay and frozen v0.11 remain unchanged.\n- Next H391: select a separate source-backed 2009 media, regional event, release or fan-contact topic; count member work only when the source supports it, otherwise preserve group-only or unknown status.\n\n`;
if (!debug.includes('## Current checkpoint — after H390')) {
  const start = debug.indexOf(marker), end = debug.indexOf(oldEnd);
  need(start >= 0 && end > start, 'Cannot locate DEBUG_HANDOFF current checkpoint.');
  debug = `${debug.slice(0, start)}${checkpoint}${debug.slice(end)}`;
  write('DEBUG_HANDOFF.md', debug);
}

console.log(JSON.stringify({ batch: 'H390', validator: '396/396 PASS', totals: {
  sources: summary.sources, claims: summary.claims, groupRecords: summary.group_event_research_rows,
  memberCandidates: summary.member_event_candidates, matrixRows: matrix.counts.rows,
  matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap,
}, runtimeChanged: false, next: 'H391 source-backed 2009 topic' }, null, 2));
