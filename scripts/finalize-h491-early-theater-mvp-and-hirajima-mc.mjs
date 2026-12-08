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
const check = validation.checks.find((row) => row.name.startsWith('H491 '));
must(summary.latest_research_batch === 'H491' && validation.passed === 498 && validation.failed === 0 && check?.status === 'PASS', 'H491 needs its 498/498 research validation pass before finalizing.');
Object.assign(summary, {
  h491_validated: true,
  h491_validation_passed: validation.passed,
  h491_validation_failed: validation.failed,
  h491_validation_scope: validation.scope,
  h491_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '498/498 PASS after H491; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H491 separates one attendee archive’s partial 平嶋夏海 MC/MVP excerpt, another same-night writer’s non-attending secondhand MVP report and personal opinion, and the current official Chronicle’s Dec 31 retrospective system notice. One sourced MC topic and a point-date presence are added to an existing 2005 person-year; no identity or year is added, and the MVP recipient/rule remains unknown.',
});
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope };
summary.research_validation_run_at = new Date().toISOString();
put('output/r15-summary.json', summary);

const status = `## H491｜2005-12-29劇場MC、平嶋夏海與觀眾MVP同期記憶（研究驗收498/498 PASS）

- 新增1份同期粉絲評論來源，重用到場者年檔與官方Chronicle；新增2項主張、1個團體事件、1列具名成員事件、1筆單日presence。新增0身份／人年；更新平嶋夏海既有2005人年，題材由1項增至2項，仍低於非強制5項參考線。全索引2048來源／2160主張／1538團體事件／5399成員候選；421身份／1298來源支持人年（完整分母unknown）／3612日期事實；矩陣478列／477 checks／460 gap。
- 到場者年檔只稱MC談年目標並把一項目標歸於平嶋夏海，MVP句子截斷；同日晚間另一位明言未到場的作者轉述首位觀眾可能站起應援，並作個人評論。兩者不是完整規則或共識。官方Chronicle將100次公演制度公告列為12月31日；它是現行回顧，與12月29日片段的關係unknown。
- [H491研究稿](docs/research/akb-2005-theater-dec29-hirajima-mc-and-mvp-h491.md)將專注MC、按自身方式應援、對MVP保留、略過或多年後回看的情境留作研究草案。未知選法／獲選者不會變成玩家保證；沒有假造成員對玩家回應。runtime、存檔、replay、凍結v0.11未改；未實玩。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：498/498 PASS、0 FAIL（研究資料及凍結v0.11完整性，不代表玩法接入或實玩）。未跑build／game／browser tests。
- 待查：29日MVP句子的完整原文、第一位獲選者及制度在12月29日至31日之間的實際開始時間。下一步沿2005末至2006早期找另一個有不同內容、可追來源的公開團體題材；若成員來源不足，保留group-only。

`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  must(text.startsWith('## H490｜'), `${path} no longer starts with H490.`);
  write(path, status + text);
}

const checkpoint = `## Latest checkpoint — H491 (research validator 498/498 PASS)

H491 separates a Dec 29 attendee archive’s partial public MC/MVP excerpt, a same-night blogger who explicitly did not attend and offers only secondhand MVP information plus personal criticism, and the current official Chronicle’s separate Dec 31 retrospective announcement of the 100-performance MVP system. The Dec 29 recipient, selection method and relationship to the Dec 31 notice remain unknown. 平嶋夏海 gains one attendee-attributed public-MC topic and one date-specific presence in an existing 2005 year; her count moves from one to two, below the non-mandatory five-topic reference. No identity or year is added. Totals: 2048 sources / 2160 claims / 1538 group events / 5399 member candidates; 421 identities / 1298 known source-backed person-years (complete denominator unknown) / 3612 date facts; history ledger 478 rows / 477 checks / 460 gaps.

- Report: docs/research/akb-2005-theater-dec29-hirajima-mc-and-mvp-h491.md
- Backup: output/r15/backups/H491-2026-11-18-preapply
- node scripts/validate-r15-research.mjs: 498/498 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged.
- Next: continue with a distinct sourced early-history topic; sparse member years remain open rather than padded with duplicate events.

`;
for (const [path, heading, replacement] of [
  ['CODEX_HANDOFF.md', '## Latest checkpoint — H490', '## Latest checkpoint — H491'],
  ['DEBUG_HANDOFF.md', '## Current checkpoint — H490', '## Current checkpoint — H491'],
]) {
  const text = read(path);
  const index = text.indexOf(heading);
  must(index >= 0, `${path} H490 checkpoint not found.`);
  write(path, text.slice(0, index) + checkpoint.replace('## Latest checkpoint — H491', replacement) + text.slice(index));
}

const readmeTop = `## Latest research checkpoint — H491 (validator 498/498 PASS)

H491 adds one attendee-attributed 平嶋夏海 public-MC topic, but its audience-MVP sentence is incomplete. A same-night non-attendee’s selection story is hearsay and the accompanying audience analysis is one person’s opinion. Keep both separate from the current official Chronicle’s Dec 31 retrospective 100-performance MVP notice. The recipient, selection method and relationship between the records are unknown. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H491 report](docs/research/akb-2005-theater-dec29-hirajima-mc-and-mvp-h491.md).

`;
let readme = read('README.md');
must(readme.includes('## Latest research checkpoint — H490'), 'README H490 checkpoint missing.');
write('README.md', readme.replace('## Latest research checkpoint — H490', readmeTop + '## Latest research checkpoint — H490'));

const reportSummary = `# H491研究摘要｜2005-12-29劇場年目標MC與觀眾MVP的同期記憶

1份新同期粉絲評論來源，重用1份到場者年檔及1份官方Chronicle；新增2項主張、1個團體事件、1列具名成員候選、1項單日日期presence。新增0身份／人年，更新平嶋夏海2005既有人年，題材數由1增至2。2048來源／2160主張／1538團體事件／5399成員候選；421身份／1298個已知人年（完整分母unknown）／3612日期事實；矩陣478列／477 checks／460 gap。到場者年檔的MC歸因與MVP句子不完整；明言未到場的同期作者只轉述MVP人選並表達個人意見。現行官方Chronicle把100次公演制度公告列於12月31日，但與29日片段的關係unknown。研究驗收498/498 PASS、0 FAIL，只驗研究資料與凍結v0.11完整性，不代表可玩；runtime／存檔／replay／凍結v0.11未改。詳見[H491](docs/research/akb-2005-theater-dec29-hirajima-mc-and-mvp-h491.md)。

`;
let research = read('RESEARCH_REPORT.md');
must(research.startsWith('# H490'), 'Research report does not start with H490 as expected.');
write('RESEARCH_REPORT.md', reportSummary + research);

let inventory = read('SOURCE_INVENTORY.md');
must(inventory.startsWith('## H490重用來源'), 'Source inventory does not start with H490 as expected.');
const inventoryTop = `## H491新增與重用來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2050 | AKB48をめぐる妄想，2005-12-29同期粉絲評論 | https://blog.goo.ne.jp/akb48fan/e/19d5779e2067b5b27c1672cb17425db0 | C；作者明言未到場；MVP獲選者資訊為二手轉述，對觀眾取向的評論為個人觀點。本輪重開工具暫不可取回，沿用前次直接讀取筆記。 |
| AKB15-S2049 | うみのひの日記，2005年年檔 | https://uminohi.hatenadiary.org/archive/2005 | C；重用12月29日劇場年目標MC及被截斷的MVP句子；個別文章不可用。 |
| AKB15-S01 | AKB48官方Chronicle | https://www.akb48.co.jp/about/chronicle/ | A；重用現行官方回顧中的12月31日100次公演MVP制度公告；非同期原始公告，與12月29日記錄的關係unknown。 |

`;
write('SOURCE_INVENTORY.md', inventoryTop + inventory);

const qaPath = 'docs/qa/history-interactions.md';
const qa = read(qaPath);
const updatedQa = qa
  .replace('475列／474項檢查／457項研究缺口', '478列／477項檢查／460項研究缺口')
  .replace('H487–H490增補單人現場、具名部分觀察及工作請假情境材料', 'H487–H491增補單人現場、具名部分觀察、工作請假及同期觀眾MVP記憶材料')
  .replace('[H490平嶋夏海排程候選](../research/akb-2005-hot-fantasy-odaiba-work-leave-h490.md)；母數unknown', '[H490平嶋夏海排程候選](../research/akb-2005-hot-fantasy-odaiba-work-leave-h490.md)、[H491平嶋夏海劇場MC單日題材](../research/akb-2005-theater-dec29-hirajima-mc-and-mvp-h491.md)；母數unknown')
  .replace('[H490早退申請及排程候選](../research/akb-2005-hot-fantasy-odaiba-work-leave-h490.md)屬研究／創作草案', '[H490早退申請及排程候選](../research/akb-2005-hot-fantasy-odaiba-work-leave-h490.md)、[H491劇場MC及MVP同期記憶](../research/akb-2005-theater-dec29-hirajima-mc-and-mvp-h491.md)屬研究／創作草案');
must(updatedQa.includes('478列／477項檢查／460項研究缺口') && updatedQa.includes('[H491平嶋夏海劇場MC單日題材]'), 'QA ledger failed to record H491 or the current counts.');
write(qaPath, updatedQa);

console.log(JSON.stringify({ batch: 'H491', passed: validation.passed, failed: validation.failed, totals: validation.counts, matrix: json('config/qa/history-interaction-matrix.json').counts }, null, 2));

