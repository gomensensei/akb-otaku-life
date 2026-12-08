import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const replaceOnceOrAlready = (text, before, after, label) => {
  if (text.includes(after)) return text;
  if (!text.includes(before)) throw new Error(`Cannot finalize ${label}: expected text is missing.`);
  return text.replace(before, after);
};

const result = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
if (result.passed !== 482 || result.failed !== 0 || summary.latest_research_batch !== 'H474') {
  throw new Error('H474 finalization requires the current 482/482 research validator pass.');
}

summary.research_validation_passed = result.passed;
summary.research_validation_failed = result.failed;
summary.research_validation_note = 'H474 research-data integrity and frozen-v0.11 checks passed; this is not simulation, save/replay, build, or browser-play evidence.';
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs', result: 'PASS',
  passed: result.passed, failed: result.failed, artifact: 'output/r15/research-validation.json',
};
write('output/r15-summary.json', JSON.stringify(summary, null, 2) + '\n');

let progress = read('PROGRESS.md');
progress = replaceOnceOrAlready(progress,
  '## H474｜《フライングゲット》新Center與短時段歷史回響（資料已寫入，驗收待跑）',
  '## H474｜《フライングゲット》新Center與短時段歷史回響（研究驗收482/482 PASS）', 'PROGRESS heading');
progress = replaceOnceOrAlready(progress,
  'H474為research-only，validator待跑。詳見[H474研究稿]',
  'H474為research-only；指定研究驗收器482/482 PASS、0 FAIL（資料索引與凍結v0.11完整性，不代表遊戲實玩）。詳見[H474研究稿]', 'PROGRESS result');
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
tasks = replaceOnceOrAlready(tasks,
  '## H474｜熟悉歌曲的新Center與兩日後活動公告（資料已寫入，驗收待跑）',
  '## H474｜熟悉歌曲的新Center與兩日後活動公告（研究驗收482/482 PASS）', 'TASKS heading');
tasks = replaceOnceOrAlready(tasks,
  '- [ ] 只跑指定研究驗收器並同步完成報告；無runtime／存檔／replay／實玩改動。',
  '- [x] `node scripts/validate-r15-research.mjs`：482/482 PASS、0 FAIL；只驗資料索引與凍結v0.11完整性，並非實玩驗證。runtime／存檔／replay未改。', 'TASKS validator');
write('TASKS.md', tasks);

let readme = read('README.md');
readme = replaceOnceOrAlready(readme,
  '## Latest research checkpoint — H474 (research applied; validator pending)',
  '## Latest research checkpoint — H474 (research validator 482/482 PASS)', 'README heading');
readme = replaceOnceOrAlready(readme,
  'Research-only; no runtime or save/replay changes.',
  'Research-only; validator 482/482 PASS for research-data and frozen v0.11 integrity. No runtime or save/replay changes; this does not establish gameplay.', 'README result');
write('README.md', readme);

let researchReport = read('RESEARCH_REPORT.md');
researchReport = replaceOnceOrAlready(researchReport,
  'Research-only; validator pending.',
  'Research-only; `node scripts/validate-r15-research.mjs` 482/482 PASS, 0 FAIL (research-data and frozen-v0.11 integrity only, not gameplay).', 'RESEARCH_REPORT result');
write('RESEARCH_REPORT.md', researchReport);

let handoff = read('CODEX_HANDOFF.md');
handoff = replaceOnceOrAlready(handoff,
  '## Latest checkpoint — H474 (research applied; validator pending)',
  '## Latest checkpoint — H474 (research validator 482/482 PASS)', 'CODEX_HANDOFF heading');
handoff = replaceOnceOrAlready(handoff,
  'Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  'Completed `node scripts/validate-r15-research.mjs`: 482/482 PASS, 0 FAIL. This validates research-data and frozen-v0.11 integrity only. Research-only; runtime/save/replay/frozen v0.11 unchanged.', 'CODEX_HANDOFF result');
write('CODEX_HANDOFF.md', handoff);

let debug = read('DEBUG_HANDOFF.md');
debug = replaceOnceOrAlready(debug,
  '## Current checkpoint — H474 (research applied; validator pending)',
  '## Current checkpoint — H474 (research validator 482/482 PASS)', 'DEBUG_HANDOFF heading');
debug = replaceOnceOrAlready(debug,
  'Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.',
  '`node scripts/validate-r15-research.mjs`: 482/482 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only); no build/game/browser tests.', 'DEBUG_HANDOFF result');
write('DEBUG_HANDOFF.md', debug);

let report = read('docs/research/akb-2021-premium-music-flying-get-new-center-h474.md');
report = replaceOnceOrAlready(report,
  '研究驗收：待跑指定研究驗收器；目前只保存史料及研究草稿，不代表遊戲實玩。',
  '指定研究驗收器：482/482 PASS、0 FAIL（資料索引與凍結v0.11完整性；不代表遊戲實玩）。本批仍是research-only。', 'H474 research report result');
report = replaceOnceOrAlready(report,
  '## 驗收與缺口',
  '## 來源連結\n\n- [Team 8官方：ABA番組祭披露長谷川百々花（2019-10-13）](https://www.akb48team8.jp/news/hokkaido_tohoku/20191013-768957761203956.php)\n- [AKB48官方Chronicle：2021-03-24年表](https://www.akb48.co.jp/about/chronicle/)\n- [Team 8官方：Premium Music 2021預告（2021-03-22）](https://www.akb48team8.jp/news/list/20210322-448596371623840.php)\n- [ENCOUNT同日報道：長谷川百々花擔任「フライングゲット」Center](https://encount.press/archives/153707/)\n- [Team 8官方：長谷川百々花活動終了公告（2021-03-26）](https://www.akb48team8.jp/news/hokkaido_tohoku/20210326-107803016160181.php)\n\n## 驗收與缺口', 'H474 source links');
write('docs/research/akb-2021-premium-music-flying-get-new-center-h474.md', report);

console.log(JSON.stringify({ batch: 'H474', validator: `${result.passed}/${result.passed + result.failed} PASS`, researchOnly: true, runtimeChanged: false }, null, 2));
