import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };

const validation = json('output/r15/research-validation.json');
const summary = json('output/r15-summary.json');
const check = validation.checks.find((row) => row.name.startsWith('H496 '));
must(summary.latest_research_batch === 'H496' && validation.passed === 503 && validation.failed === 0 && check?.status === 'PASS', 'H496 needs its 503/503 research validation pass before finalizing.');
must(summary.sources === 2054 && summary.claims === 2166 && summary.group_event_research_rows === 1543 && summary.member_event_candidates === 5399 && summary.history_matrix_rows === 483 && summary.history_matrix_gaps === 465, 'H496 summary counters do not match the validated batch.');

Object.assign(summary, {
  h496_validated: true,
  h496_validation_passed: validation.passed,
  h496_validation_failed: validation.failed,
  h496_validation_scope: validation.scope,
  h496_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '503/503 PASS after H496; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H496 adds one directly opened contemporaneous official December 2005 schedule notice: AKB48 Theater and cafe were scheduled to close Jan 1–3, 2006, with two Odaiba slots on Jan 3 and Odaiba as the only listed location that day. Exact post timestamp, as-run completion, cast and access remain unknown. Group-only; no member/year/date-presence or runtime changes.',
});
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope };
summary.research_validation_run_at = new Date().toISOString();
put('output/r15-summary.json', summary);

const status = `## H496｜2006年元旦劇場休館與お台場限定預定安排（研究驗收503/503 PASS）

- 新增1份AKB48 Official Blog同期年末安排、1項主張、1個group-only排程事件及1項研究矩陣缺口。公告在2005年12月文章檔可見，未顯示精確刊登日；只記錄2006年1月1–3日劇場／咖啡區休館，以及1月3日お台場1樓14:30–15:00、22樓16:00–16:30兩段預定時段，稱該日只有お台場安排。
- 時刻表不證明演出如期完成、成員出演、入場費／規則、到場數或玩家知悉與到場。新增0成員候選／身份／人年／日期presence；全索引2054來源／2166主張／1543群體事件／5399成員候選；421身份／1298來源支持人年（完整分母unknown）／3612日期事實；矩陣483列／482 checks／465 gap。
- [H496研究稿](docs/research/akb-2006-new-year-theater-closure-and-odaiba-schedule-h496.md)把住近郊、跨縣遠征、輪班、學校假期、家庭安排及日後讀回顧寫成可分流故事草案；不保證入場、免費、成員接觸或玩家自動加深興趣。仍為research-only，runtime、存檔、replay及凍結v0.11未改，未實玩。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：503/503 PASS、0 FAIL（研究資料與凍結v0.11完整性，不代表可玩）；未跑build／game／browser tests。
- 下一步：沿2006年早期的同期官方／媒體／粉絲材料找新題材；若來源只支持團體層，便維持group-only，不為5／8項參考線硬湊具名個人名場面。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  if (text.startsWith('## H495｜')) write(path, status + text);
  else must(text.startsWith('## H496｜') && text.includes('[H496研究稿]'), `${path} does not contain the H496 checkpoint.`);
}

const checkpoint = `## Latest checkpoint — H496 (research validator 503/503 PASS)

H496 adds one directly opened contemporary official blog notice. It schedules AKB48 Theater and cafe closure from Jan 1 through Jan 3, 2006, and lists two Jan 3 Odaiba slots (1F 14:30–15:00, 22F 16:00–16:30), describing Odaiba as the only location that day. The post appears in the Dec 2005 official archive but has no visible exact timestamp. This is planned schedule evidence, not proof of as-run performance, cast, cost, access, attendance or player awareness. The event is group-only. Totals: 2054 sources / 2166 claims / 1543 group events / 5399 member candidates; 421 identities / 1298 known source-backed person-years (complete denominator unknown) / 3612 date facts; history ledger 483 rows / 482 checks / 465 gaps.

- Report: docs/research/akb-2006-new-year-theater-closure-and-odaiba-schedule-h496.md
- Backup: output/r15/backups/H496-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 503/503 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged.
- Next: continue source-led early-2006 research. Keep the H494 first-handshake origin event at month precision unless a contemporary source resolves its exact day.

`;
for (const [path, heading, replacement] of [
  ['CODEX_HANDOFF.md', '## Latest checkpoint — H495', '## Latest checkpoint — H496'],
  ['DEBUG_HANDOFF.md', '## Current checkpoint — H495', '## Current checkpoint — H496'],
]) {
  const text = read(path);
  if (text.includes(replacement)) continue;
  const index = text.indexOf(heading);
  must(index >= 0, `${path} H495 checkpoint not found.`);
  const headingReplacement = checkpoint.replace('## Latest checkpoint — H496', replacement);
  write(path, text.slice(0, index) + headingReplacement + text.slice(index));
}

const readmeTop = `## Latest research checkpoint — H496 (validator 503/503 PASS)

H496 records an official December 2005 schedule notice: the AKB48 theater and cafe were scheduled to close Jan 1–3, 2006, with two Odaiba slots on Jan 3. The exact post date, as-run performance, cast, admission, cost, audience and player exposure remain unknown. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H496 report](docs/research/akb-2006-new-year-theater-closure-and-odaiba-schedule-h496.md).

`;
let readme = read('README.md');
if (!readme.includes('## Latest research checkpoint — H496')) {
  must(readme.includes('## Latest research checkpoint — H495'), 'README H495 checkpoint missing.');
  write('README.md', readme.replace('## Latest research checkpoint — H495', readmeTop + '## Latest research checkpoint — H495'));
}

const reportSummary = `# H496研究摘要｜2006年元旦劇場休館與お台場限定安排

新增1份官方同期公告來源、1項主張、1個group-only預定排程事件及1筆研究矩陣缺口；未新增成員候選、身份、人年或日期presence。2054來源／2166主張／1543群體事件／5399成員候選；421身份／1298個已知人年（完整分母unknown）／3612日期事實；矩陣483列／482 checks／465 gap。公告列出2006-01-01至01-03劇場及咖啡區休館，並預定1月3日お台場1樓14:30–15:00、22樓16:00–16:30兩段活動，稱該日只有お台場安排；文章本身只可定位至2005年12月官方存檔，精確刊登日unknown。完成情況、成員、入場條件／費用、到場人數與個別玩家接觸皆未核。指定研究驗收503/503 PASS、0 FAIL，只驗研究資料與凍結v0.11完整性，不代表可玩；runtime／存檔／replay／凍結v0.11未改。詳見[H496](docs/research/akb-2006-new-year-theater-closure-and-odaiba-schedule-h496.md)。

`;
let research = read('RESEARCH_REPORT.md');
if (!research.startsWith('# H496')) {
  must(research.startsWith('# H495'), 'Research report does not start with H495 as expected.');
  write('RESEARCH_REPORT.md', reportSummary + research);
}

let inventory = read('SOURCE_INVENTORY.md');
if (!inventory.startsWith('## H496新增來源')) {
  must(inventory.startsWith('## H495新增來源'), 'Source inventory does not start with H495 as expected.');
  const inventoryTop = `## H496新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2056 | AKB48 Official Blog，2005年12月「お知らせ」：年末年始休館及お台場出演予定 | https://ameblo.jp/akihabara48/entry-10007316423.html | A；同期官方預定時刻表，列2006-01-01至03劇場／咖啡區休館及1月3日兩段お台場活動；個別文章無精確刊登時間，非演出完成／票務／到場證據。 |

`;
  write('SOURCE_INVENTORY.md', inventoryTop + inventory);
}

const qaPath = 'docs/qa/history-interactions.md';
let qa = read(qaPath)
  .replace('482列／481項檢查／464項研究缺口', '483列／482項檢查／465項研究缺口')
  .replace('H487–H495增補', 'H487–H496增補');
if (!qa.includes('[H496元旦休館及お台場預定安排]')) {
  qa = qa.replace(/\[H495首次握手會20周年回顧補記\]\([^)]*\)/, '$&、[H496元旦休館及お台場預定安排](../research/akb-2006-new-year-theater-closure-and-odaiba-schedule-h496.md)');
}
must(qa.includes('483列／482項檢查／465項研究缺口') && qa.includes('[H496元旦休館及お台場預定安排]'), 'QA ledger failed to record H496 or the current counts.');
write(qaPath, qa);

console.log(JSON.stringify({ batch: 'H496', passed: validation.passed, failed: validation.failed, totals: validation.counts, matrix: json('config/qa/history-interaction-matrix.json').counts }, null, 2));
