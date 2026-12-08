import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const validation = json('output/r15/research-validation.json');
const summary = json('output/r15-summary.json');
const check = validation.checks.find((row) => row.name.startsWith('H488 '));
if (summary.latest_research_batch !== 'H488' || validation.passed !== 495 || validation.failed !== 0 || check?.status !== 'PASS') {
  throw new Error('H488 cannot be finalized without its 495/495 research validation pass.');
}

Object.assign(summary, {
  h488_validated: true,
  h488_validation_passed: validation.passed,
  h488_validation_failed: validation.failed,
  h488_validation_scope: validation.scope,
  h488_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '495/495 PASS after H488; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H488 adds two contemporary personal archive excerpts for a Dec 21 theater PV-filming-extra performance, including one worker’s narrow timing account. Free entry is recorded only for extra participation; general access, selection, PV title, cast and outcome remain unknown. No member rows or runtime behavior are added.',
});
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope };
summary.research_validation_run_at = new Date().toISOString();
put('output/r15-summary.json', summary);

const status = `## H488｜2005劇場PV撮影エキストラ與工作時間（研究驗收495/495 PASS）

- 新增2份同期個人年檔摘錄來源、2項FAN_TESTIMONY主張及1個劇場group-only事件；兩個摘要均稱免費參與限於PV撮影エキストラ，其中一位作者記錄18:00集合與下班後趕路。新增0成員候選、具名出演、身份、人年及成員presence日期。索引共2047來源／2154主張／1535團體事件／5396成員候選；421身份／1298來源支持人年（完整分母unknown）／3610日期證據；矩陣475列／474 checks／457 gap。
- 原文單篇未取到，年檔有摘要但未交代消息來源、報名／選取規則、PV曲目、拍攝結果或成員名單。免費不是一般劇場入場；12月27日官方上映的PV曲名與本次拍攝不作連結。
- [H488研究稿](docs/research/akb-2005-hot-fantasy-pv-filming-route-h488.md)把工作時間、集合期限與趕不上／放棄路徑寫成設計提案，未接runtime。H21仍為gap；runtime、存檔、replay、凍結v0.11未改，未實玩。
- 僅執行 node scripts/validate-r15-research.mjs：495/495 PASS、0 FAIL（研究資料／凍結v0.11完整性，不代表玩法已實裝）。未跑build/game/browser tests。
- 下一步：沿2005末至2006早期活動繼續找有來源的團體工作與具名參與交叉點；具名不足便只留group-only。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  if (!text.startsWith('## H487｜')) throw new Error(`${path} does not start with H487 as expected.`);
  write(path, status + text);
}

const checkpoint = `## Latest checkpoint — H488 (research validator 495/495 PASS)

H488 stores two contemporaneous fan-archive excerpts about a Dec 21, 2005 theater PV-filming extra performance, including one writer’s after-work time constraint. The “free” admission is only reported for extra participation; there is no general entry rule, selection path, named cast, PV title, or completion result. The linked full posts returned cache-miss errors. No member facts, person-years or date-presence rows were added. Totals: 2047 sources / 2154 claims / 1535 group events / 5396 member candidates; 421 identities / 1298 known source-backed person-years (complete denominator unknown) / 3610 date facts; history ledger 475 rows / 474 checks / 457 gaps.

- Report: docs/research/akb-2005-hot-fantasy-pv-filming-route-h488.md
- Backup: output/r15/backups/H488-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 495/495 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged.
- Next: continue the early public-work archive; keep group work separate from named performer evidence.

`;
for (const [path, heading, replacement] of [
  ['CODEX_HANDOFF.md', '## Latest checkpoint — H487', '## Latest checkpoint — H488'],
  ['DEBUG_HANDOFF.md', '## Current checkpoint — H487', '## Current checkpoint — H488'],
]) {
  let text = read(path);
  const at = text.indexOf(heading);
  if (at < 0) throw new Error(`${path} H487 checkpoint not found.`);
  write(path, text.slice(0, at) + checkpoint.replace('## Latest checkpoint — H488', replacement) + text.slice(at));
}

const readmeTop = `## Latest research checkpoint — H488 (validator 495/495 PASS)

H488 adds two contemporary personal archive excerpts for a Dec 21 theater PV-filming-extra performance. One author describes a tight work-to-18:00-call schedule; “free” refers only to extra participation. No general admission, selection path, PV title, named cast or as-run outcome is established, and linked full posts were unavailable. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H488 report](docs/research/akb-2005-hot-fantasy-pv-filming-route-h488.md).

`;
let readme = read('README.md');
const readmeAnchor = '## Latest research checkpoint — H487';
if (!readme.includes(readmeAnchor)) throw new Error('README H487 checkpoint missing.');
write('README.md', readme.replace(readmeAnchor, readmeTop + readmeAnchor));

const summaryText = `# H488研究摘要｜2005年劇場PV拍攝エキストラ與時間門檻

新增2份同期個人年檔摘錄來源、2項FAN_TESTIMONY主張及1筆group-only事件。兩來源描述2005-12-21的劇場PV拍攝エキストラ，只有一位作者記錄18:00集合及下班後趕路；免費限於エキストラ描述，非一般入場。0新增成員候選／人年／identity／具名presence。2047來源／2154主張／1535團體事件／5396成員候選；421身份／1298來源支持人年（完整分母unknown）／3610日期證據；研究ledger 475列／474 checks／457 gap。PV曲目、成員cast、選取規則、拍攝結果及12月27日官方上映的PV是否同片均unknown。指定研究驗收495/495 PASS、0 FAIL，只驗研究資料及凍結v0.11完整性，不代表遊戲實玩；runtime／存檔／replay／凍結v0.11未改。詳見[H488](docs/research/akb-2005-hot-fantasy-pv-filming-route-h488.md)。

`;
const researchPath = 'RESEARCH_REPORT.md';
const researchOld = read(researchPath);
if (!researchOld.startsWith('# H487')) throw new Error('Research report does not start with H487 as expected.');
write(researchPath, summaryText + researchOld);

const inventory = `## H488新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2048 | tubokura Hatena 2005年年檔：12月21日劇場PV撮影エキストラ見證 | https://tubokura.hatenablog.com/archive/2005 | C；18:00集合、免費エキストラ及一位作者的下班後行程摘錄；單篇連結Cache miss。 |
| AKB15-S2049 | うみのひの日記 2005年年檔：劇場PV撮影ライブ摘要 | https://uminohi.hatenadiary.org/archive/2005 | C；免費エキストラ、日常公演形式與攝影機的個人摘要；單篇連結Cache miss。 |

## H488重用來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S01 | AKB48官方Chronicle | https://www.akb48.co.jp/about/chronicle/ | A；2005-12-27劇場上映「桜のはなびらたち」PV的回顧；本批不推同一攝影作品。 |

`;
const inventoryPath = 'SOURCE_INVENTORY.md';
const inventoryOld = read(inventoryPath);
if (!inventoryOld.startsWith('## H487')) throw new Error('Source inventory does not start with H487 as expected.');
write(inventoryPath, inventory + inventoryOld);

let report = read('docs/research/akb-2005-hot-fantasy-pv-filming-route-h488.md');
report = report.replace('- 研究驗收待執行；本稿未改runtime、存檔、replay或凍結v0.11，亦非遊戲實玩證據。', '- `node scripts/validate-r15-research.mjs`：495/495 PASS、0 FAIL；僅驗研究資料及凍結v0.11完整性，不代表玩法已接入或實玩。未改runtime、存檔、replay或凍結v0.11，未跑build／game／browser tests。');
write('docs/research/akb-2005-hot-fantasy-pv-filming-route-h488.md', report);

console.log(JSON.stringify({ batch: 'H488', passed: validation.passed, failed: validation.failed, latest: summary.latest_research_batch }, null, 2));
