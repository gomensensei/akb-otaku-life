import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const matrixPath = resolve('config/qa/history-interaction-matrix.json');
const budgetPath = resolve('config/qa/content-budget-matrix.json');
const matrix = JSON.parse(await readFile(matrixPath, 'utf8'));
const budget = JSON.parse(await readFile(budgetPath, 'utf8'));
const row = matrix.rows.find(item => item.id === 'H822');
const entry = budget.latest_2016_yukirin_tour_dated_waitlist_h822;
if (!row || !entry || matrix.runtime !== 'growth-0.93.0' || matrix.counts.rows !== 623 || matrix.counts.checks !== 621) {
  throw new Error('H822 state mismatch; refusing to edit a different matrix version.');
}

row.acceptance_contract = '單場申請後，月度advance在2016-04-05結果日期暫停，先呈現一次遊戲初回抽選。玩家在原申請時可選只參加初回或一併登記候補；只有初回遊戲未中且曾登記候補，才於2016-04-08再呈現一個獨立遊戲抽選，初回中選者不得再抽。兩個日期節點必須保留被打斷月份原始開始日／月界，最後只結算一次原定月份並保留年齡轉換判斷。每次8%為遊戲假設，個人結果是虛構模擬，不是史實；保留免費閱讀、在宅、略過與拒絕保留分支，並把結果日期與玩家選中的同一場次保留下來。';
row.tested_engine = 'growth-0.93.0 code-wired; static branch review includes repeated dated interruptions and single monthly settlement; no build, gameplay, browser, save or replay verification';
row.runtime_note = 'H822 adds date-aware initial and cancellation-waitlist game draws plus retained month-window state. It remains statically wired and unverified; the simulation does not claim a historical player result or official odds.';
for (const evidence of ['src/world/akb-concert-schedules-v05.ts', 'static-review:src/sim/engine.ts:month-window-preserved']) {
  if (!row.evidence.includes(evidence)) row.evidence.push(evidence);
}
entry.static_review_findings = [
  'Found and corrected month-boundary drift across the April 5 / April 8 interrupts: preserve the original start and end, then settle that calendar month once.',
  'Choice / waitlist sequence, selected session retention, primary-win exclusion, and declined or home outcomes traced statically; not runtime verified.',
];
entry.verification = 'static source trace only; no build, gameplay, browser, save or replay verification';
entry.unresolved = [...new Set([...entry.unresolved, 'two dated ticket interrupts do not settle daily work, care or health between official result hours'])];

await writeFile(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
await writeFile(budgetPath, `${JSON.stringify(budget, null, 2)}\n`, 'utf8');
console.log('Updated H822 acceptance contract with retained month window; counts unchanged.');
