import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const summary = JSON.parse(read('output/r15-summary.json'));
const validation = JSON.parse(read('output/r15/research-validation.json'));
need(summary.latest_research_batch === 'H396' && summary.sources === 1548 && summary.claims === 1582
  && summary.group_event_research_rows === 1158 && summary.member_event_candidates === 4204
  && summary.member_date_evidence_facts === 2734 && summary.history_matrix_rows === 384
  && summary.history_matrix_checks === 383 && summary.history_matrix_gaps === 366
  && summary.verified_member_year_denominator === null,
  'H396 source/member/matrix totals or unknown denominator do not reconcile.');
need(validation.passed === 402 && validation.failed === 0
  && validation.scope.includes('not simulation tests or browser playthrough'),
  'The approved research validator must pass 402/402 before finalization.');

summary.research_validation_passed = 402;
summary.research_validation_failed = 0;
summary.research_validation_run_at = '2026-11-16';
summary.research_validation_note = '402/402 PASS after H396; research-data integrity and frozen-0.11 checks only, not simulation or browser playthrough.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 402, failed: 0, artifact: 'output/r15/research-validation.json' };
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);

const replacement = '指定研究validator **402/402 PASS**；僅研究資料一致性及凍結v0.11檢查，不是runtime／存檔／replay／瀏覽器實玩驗收。';
let report = read('docs/research/akb-2011-tsunagare-maboko-school-campaign-cancellation-h396.md');
report = report.replace('指定驗證器待本批資料完成後重跑；即使通過仍只代表研究資料一致性，並非runtime／存檔／replay／實玩。', replacement);
write('docs/research/akb-2011-tsunagare-maboko-school-campaign-cancellation-h396.md', report);

const compact = '- [x] H396新增S1548–S1550／C1579–C1582、2筆group event、13筆member-topic候選、7筆日期presence與1列研究矩陣。MANTANWEB記競賽規則與20,571校報道口徑；WEBザテレビジョン詳述2月10日成員校園回憶，MANTANWEB區分六名會見參加者與篠田麻里子僅攝影。AKB48官方5月16日公告取消競賽、稱原Live預算改作復興支援，並計劃5月31日後寄出各學校類別最高參與校的影片信；實際登錄、排名、演出、支援活動執行與影片信送達均unknown。成員軸6人各新增2個分享topic、篠田新增1個攝影topic；0新身份／人年，完整人年分母unknown。總庫1,548來源／1,582主張／1,158群體記錄／4,204成員候選；421身份／1,011已知來源人年／2,734日期presence；矩陣384／383 checks／366 gap／16 partial／2 reference-only／0 full；指定研究validator **402/402 PASS**。research-only，runtime／存檔／replay／0.11不變。見[H396研究稿](docs/research/akb-2011-tsunagare-maboko-school-campaign-cancellation-h396.md)。';
for (const file of ['README.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'TASKS.md']) {
  let text = read(file);
  text = text.replace(/- \[x\] H396新增S1548[\s\S]*?見\[H396研究稿\]\(docs\/research\/akb-2011-tsunagare-maboko-school-campaign-cancellation-h396\.md\)\./, compact);
  text = text.replace('矩陣384／383 checks／366 gap／16 partial／2 reference-only／0 full。research-only', '矩陣384／383 checks／366 gap／16 partial／2 reference-only／0 full；指定研究validator **402/402 PASS**。research-only');
  write(file, text);
}

let progress = read('PROGRESS.md');
progress = progress.replace('指定研究validator待執行。', '指定研究validator `node scripts/validate-r15-research.mjs`：**402 PASS、0 FAIL**；只檢查研究資料與凍結v0.11，不代表實玩。');
progress = progress.replace('指定研究validator **401/401 PASS**', '指定研究validator **402/402 PASS**');
progress = progress.replace('矩陣383列／382 checks／365 gap／16 partial／2 reference-only／0 full；指定研究validator **402/402 PASS**', '矩陣383列／382 checks／365 gap／16 partial／2 reference-only／0 full；指定研究validator **401/401 PASS**');
progress = progress.replace('：**402 PASS、0 FAIL**', '：**402/402 PASS、0 FAIL**');
write('PROGRESS.md', progress);

let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace('H396 remains research-only. Approved validator must be run after content is finalized; do not run build, game, browser or playthrough tests. Runtime/save/replay/frozen-0.11 unchanged.', 'H396 remains research-only. Approved validator node scripts/validate-r15-research.mjs passed 402/402; this covers research integrity and frozen-0.11 checks only, not build/game/browser/playthrough. Runtime/save/replay/frozen-0.11 unchanged.');
write('DEBUG_HANDOFF.md', debug);

let inventory = read('SOURCE_INVENTORY.md');
inventory = inventory.replace('H396維持research-only，runtime／存檔／replay未驗。', 'H396維持research-only；指定研究validator 402/402 PASS，runtime／存檔／replay未驗。');
write('SOURCE_INVENTORY.md', inventory);

let tasks = read('TASKS.md');
if (!tasks.includes('- [ ] H397')) {
  const marker = '### H396｜「つながれ母校選手権」校友SNS競賽與取消後回響（2026-11-16）';
  const at = tasks.indexOf(marker);
  need(at >= 0, 'Cannot locate H396 at the top of TASKS.md.');
  const nextTask = '\n- [ ] H397：檢索2011年校園活動以外的AKB48成員個人／團體話題；優先找有同期來源的電視節目、單曲與地方接觸路線，按工作／地域／人生階段設計選擇，將未核結果及玩家接觸保留為unknown。\n';
  const nextHeading = tasks.indexOf('\n### H395｜', at);
  need(nextHeading > at, 'Cannot locate H395 boundary after H396 in TASKS.md.');
  tasks = `${tasks.slice(0, nextHeading)}${nextTask}${tasks.slice(nextHeading)}`;
}
write('TASKS.md', tasks);

console.log(JSON.stringify({ batch: 'H396', validator: '402/402 PASS', totals: {
  sources: summary.sources, claims: summary.claims, groupEvents: summary.group_event_research_rows,
  memberCandidates: summary.member_event_candidates, dateFacts: summary.member_date_evidence_facts,
  historyMatrixRows: summary.history_matrix_rows, historyMatrixChecks: summary.history_matrix_checks,
  historyMatrixGaps: summary.history_matrix_gaps, memberYearDenominator: summary.verified_member_year_denominator,
}, filesUpdated: ['PROGRESS.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'docs/research/akb-2011-tsunagare-maboko-school-campaign-cancellation-h396.md'] }, null, 2));
