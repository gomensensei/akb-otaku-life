import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const hash = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const putBlock = (rel, begin, end, body) => {
  const file = path.join(root, rel);
  let text = fs.readFileSync(file, 'utf8');
  const start = text.indexOf(begin);
  if (start >= 0) {
    const stop = text.indexOf(end, start);
    if (stop < 0) throw new Error('Unclosed block in ' + rel + ': ' + begin);
    text = text.slice(0, start) + text.slice(stop + end.length).replace(/^\r?\n/, '');
  }
  fs.writeFileSync(file, body + '\n\n' + text, 'utf8');
};

const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h793.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h793.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const currentPath = 'output/r15/research-validation.json';
const priorPath = 'output/h792/r15-current-after-h792.json';
const owner = read(ownerPath);
const budget = read(budgetPath);
const matrix = read(matrixPath);
const current = read(currentPath);
const prior = read(priorPath);
const priorTuples = new Map(prior.checks.map((x) => [x.name, JSON.stringify({ status: x.status, reason: x.reason || null })]));
const currentTuples = new Map(current.checks.map((x) => [x.name, JSON.stringify({ status: x.status, reason: x.reason || null })]));
const changedPrior = [];
for (const [name, tuple] of priorTuples) if (currentTuples.get(name) !== tuple) changedPrior.push(name);
const addedChecks = current.checks.filter((x) => !priorTuples.has(x.name));
const newFailures = current.checks.filter((x) => x.status === 'FAIL' && (!priorTuples.has(x.name) || currentTuples.get(x.name) !== JSON.stringify({ status: x.status, reason: x.reason || null })));
if (changedPrior.length !== 0 || addedChecks.length !== 1 || addedChecks[0].status !== 'PASS' || newFailures.length !== 0) throw new Error('H793 R15 result differs from the expected additive research-only change.');

const delta = {
  id: 'H793-validation-delta', as_of: '2026-11-26', command: 'node scripts/validate-r15-research.mjs',
  scope: 'R15 source/member research integrity only; not gameplay, simulation or browser verification.',
  prior: { batch: 'H792', checks: prior.checks.length, passed: prior.passed, failed: prior.failed, exit_code: 1 },
  current: { batch: 'H793', checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: current.failed ? 1 : 0 },
  prior_tuples_changed: changedPrior.length,
  new_checks: addedChecks.map((x) => ({ name: x.name, status: x.status, reason: x.reason || null })),
  new_or_changed_failures: newFailures.length,
  interpretation: 'All prior H792 check tuples are unchanged. H793 adds one passing owner-crosswalk integrity check. The 188 prior failures remain inherited; this validator exit is not gameplay acceptance.',
};
owner.validation = { command: delta.command, checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, prior_tuples_unchanged: prior.checks.length, h793_new_check: addedChecks[0].status, new_or_changed_failures: 0, exit_code: current.failed ? 1 : 0, runtime_verified: false };
budget.validation = owner.validation;
const checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === 'H793');
if (!checkpoint) throw new Error('H793 checkpoint disappeared.');
checkpoint.validation_result = 'R15 ' + current.passed + '/' + current.checks.length + ' PASS, ' + current.failed + ' inherited FAIL, exit ' + (current.failed ? 1 : 0) + '; all ' + prior.checks.length + ' prior tuples unchanged; H793 check PASS; new/changed failures 0.';
write(ownerPath, owner); write(budgetPath, budget); write(matrixPath, matrix);

const report = [
  '# H793｜2012年「UZA」初披露：補齊16人名單並沿用既有事件',
  '',
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口',
  '',
  'H792之後，2012年已有UZA初披露事件只列出雙中心大島優子與松井珠理奈。這輪直接開啟MANTANWEB與デイリースポーツ同期報道：一篇列出另外14名選拔成員並提到兩位雙中心；另一篇確認16人於9月18日日本武道館的第3回じゃんけん大会舞台初披露。沿用同一個UZA first performance事件及topic group，不另造事件。',
  '',
  '完成跨來源名單16人；其中13人可唯一對回已知2012 member-year row，既有兩條雙中心owner保留，新增11條owner links、0條人年列。其餘三名「山本彩、松井玲奈、宮脇咲良」仍保留在16人團體名單；目前編年索引沒有找到可用的2012 AKB member-year row，因此本輪不虛構人年owner。這不代表三人沒有參與，也不等於已證明不存在相關成員列。',
  '',
  '最低／偏好owner-topic assignment gap由1,611／3,093降至1,605／3,086；本輪新增11格，最低差額減6、偏好差額減7，兩列跨過最低線。這是已知人年列與tier目標的原始差額，不是故事事件數或整體完成百分比。',
  '',
  '## 來源、名單與史實界線',
  '',
  '[MANTANWEB同期報道](https://mantan-web.jp/article/20120918dog00m200042000c.html)顯示發稿時間為2012-09-18 18:04，提及AKB48第28張單曲「UZA」於日本武道館第3回じゃんけん大会初披露，列出14名選拔成員；文中另以雙中心脈絡點名大島優子及松井珠理奈，並稱宮脇咲良自HKT48首次入選。[デイリースポーツ同期報道](https://www.daily.co.jp/gossip/2012/09/19/0005389527.shtml)發於9月19日，說16名新選拔成員在9月18日舞台與Beat Buddy Boi一同表演「UZA」。把「14名其他選拔成員」與兩位中心合併為同一個16人名單；記事中的「最高難度」是當時宣傳／報道措辭，不當成客觀舞蹈難度測量。',
  '',
  '已對回的13人為：大島優子、松井珠理奈、島崎遥香、渡辺美優紀、横山由依、峯岸みなみ、指原莉乃、小嶋陽菜、篠田麻里子、柏木由紀、板野友美、高橋みなみ、渡辺麻友。團體名單另保留山本彩、松井玲奈、宮脇咲良三名，但不把缺少本輪人年列解讀成未出演。',
  '',
  '這是公開選拔與團體舞台演出的新聞資料，不表示任何玩家曾在場、買票、收看直播或有機會出席。亦不將猜拳大會結果寫成「UZA」站位的決定因素；29th單曲猜拳選拔與28th「UZA」是同一活動前後出現的不同事實。玩家接觸方式、地域媒體、工作請假及記憶回響仍未接入runtime。',
  '',
  '## 數據、驗收與凍結',
  '',
  '- 新增source 2、claim 1、central event 0、member-event owner rows 11、member-year rows 0、runtime moments 0；沿用1個既有事件family，不把16名出演者拆成16件事。',
  '- Known-row budget：最低1,611→1,605、偏好3,093→3,086；1–7期／1.5期1格最低與偏好差額減少；歷代神8各減5格；general偏好格減1。兩列跨最低線。',
  '- `node scripts/validate-r15-research.mjs`：482/670 PASS、188 FAIL、exit 1。相對H792，669個舊check tuple全數不變；新增H793 PASS 1、new/changed FAIL 0。188項是已存在失敗，並非本輪造成；R15不是遊戲實玩驗收。',
  '- Matrix列數／runtime acceptance不變；research budget checkpoints 49→50。growth-0.90.0、moments v79、members v43、save schema 1維持凍結；`runtime_verified=false`。完整人年分母、unique family need及overall completion仍null。',
  '',
  '機器產物：[owner crosswalk](../../data/research/2026-10-25-member-chronology/member-year-owner-credit-h793.json)、[H793 budget](../../data/research/2026-10-25-member-chronology/member-year-priority-budget-h793.json)、[R15差異](../../output/h793/validation-delta.json)、[prewrite SHA](../../output/h793/prewrite-2026-11-26/manifest.json)。',
].join('\n');
fs.mkdirSync(path.join(root, 'docs/research'), { recursive: true });
fs.mkdirSync(path.join(root, 'docs/qa'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/research/akb-2012-uza-first-performance-owner-credit-h793.md'), report + '\n', 'utf8');
fs.writeFileSync(path.join(root, 'docs/qa/h793-report.md'), [
  '# H793 QA｜「UZA」既有初披露事件名單補證', '',
  '- MANTANWEB與デイリースポーツ兩篇同期報道支持14名名單＋兩位雙中心＝16人，以及16人於2012-09-18舞台初披露。',
  '- 沿用同一central event/topic family；新增2 sources、1 claim、11 member-event rows、0 member-year rows、0 runtime moments。',
  '- 13名唯一對應已知2012人年；另外3名留在group roster，不把missing owner-year row寫成無參與。',
  '- Owner assignment gap最低1,611→1,605、偏好3,093→3,086；完整分母、獨立family需求及完成率仍unknown/null。',
  '- R15 482/670 PASS、188 inherited FAIL、exit 1；H792舊669 tuples不變，新增H793 PASS一項、新／改FAIL 0。',
  '- Research-only；無runtime、save schema、replay、browser或gameplay驗收；growth-0.90.0／v79／v43／schema1凍結。',
].join('\n') + '\n', 'utf8');

const progress = [
  '<!-- H793-STATUS-BEGIN -->',
  '# H793｜2012「UZA」既有初披露事件：16人名單補證與11條owner links',
  '',
  '- **已完成：**直讀MANTANWEB及デイリースポーツ兩篇同期報道；合併核對雙中心＋14人名單和16人共同初披露。沿用原UZA event/topic，既有2名中心owner保留，新增11條source-backed member-event owner links；三個沒有已知2012 AKB member-year row的名字留在完整團體名單，不硬造人年事件。',
  '- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H792最低／偏好assignment gap 1,611／3,093 → 補2 sources、1 claim、0 central event、11 owner rows、0 member-year rows；known roster 13/16 → gap 1,605／3,086，6／7格減少、2列跨最低線 → R15 482/670 PASS、188既有FAIL、exit1；舊669 tuples全不變，新增H793 check PASS，new／changed FAIL 0 → 再查一個2012高產值既有單曲／舞台題材，先做source roster與已有family去重。',
  '- **證據與界線：**MANTANWEB 2012-09-18列出14人並提及兩名中心；デイリースポーツ2012-09-19報道確認16人於前一日舞台演出。三名未對回2012 AKB人年的成員仍列於group roster；不推玩家出席、購買或收看。Research-only，未接runtime。',
  '- **缺口：**known-row gap是人年題材指派格，不是事件數；完整人年分母、unique event-family need及整體完成率仍unknown/null。188 R15 failures為H792既有項。',
  '- **凍結：**矩陣驗收row/check/full/partial/gap/reference/runtime數不變；research budget checkpoints 49→50。growth-0.90.0／moments v79／members v43／schema1不變。',
  '- **產物：**H793 research/QA稿、兩個machine JSON、prewrite及postwrite SHA、R15 snapshot與validation delta。',
  '<!-- H793-STATUS-END -->',
].join('\n');
putBlock('PROGRESS.md', '<!-- H793-STATUS-BEGIN -->', '<!-- H793-STATUS-END -->', progress);

const tasks = [
  '<!-- H793-TASKS-BEGIN -->', '# H793｜2012「UZA」既有事件名單crosswalk', '',
  '- [x] 直讀MANTANWEB及デイリースポーツ同期報道，以「14名名單＋兩位雙中心」核對16人並分開發稿日期與表演日期。',
  '- [x] 沿用既有UZA first-performance topic；保持兩名center owner，新增11個unique已知2012 member-year owner links及兩名來源；central event/member-year rows新增均為0。',
  '- [x] 三個無可用2012 AKB member-year row姓名明示於完整roster，不推定未出演、不造owner id。',
  '- [x] `node scripts/validate-r15-research.mjs`：482/670 PASS、188 inherited FAIL、exit1；H792舊669 tuples不變，H793新check PASS，新／改FAIL0。',
  '- [x] 更新來源索引、QA、矩陣checkpoint、進度、handoff與R15差異；runtime及存檔維持凍結。',
  '- [ ] H794：對照下一個2012單曲／團體工作既有topic與來源，先去重再補可唯一映射的owner links；無來源名單者保留unknown。',
  '<!-- H793-TASKS-END -->',
].join('\n');
putBlock('TASKS.md', '<!-- H793-TASKS-BEGIN -->', '<!-- H793-TASKS-END -->', tasks);

const handoff = [
  '<!-- H793-HANDOFF-BEGIN -->', '## H793 handoff｜2012「UZA」初披露名單crosswalk', '',
  '- Reused event `akb-2012-uza-first-live-performance-and-double-center`; do not duplicate it. Existing center owner rows for 大島優子 and 松井珠理奈 remain. MANTANWEB (2012-09-18 18:04) names 14 other selection members and the two centers in context; Daily Sports published 2012-09-19 and reports that all 16 selected members performed at the Sep 18 janken-tournament stage with Beat Buddy Boi.',
  '- Full reported roster=16; 13 map to known 2012 member-year rows; this batch adds 11 owner rows, 2 sources, 1 claim, 0 central event, 0 year rows. 山本彩／松井玲奈／宮脇咲良 remain on the event roster but were not assigned an AKB 2012 owner row because the chronology has no usable row for them. Do not interpret this as nonparticipation.',
  '- Raw known-owner assignment gap 1,611/3,093 → 1,605/3,086; reduction 6/7; 2 rows cross minimum. Not event count or completion percentage. Full denominator, unique family need and overall completion remain null.',
  '- R15 command `node scripts/validate-r15-research.mjs`: 482/670 PASS, 188 inherited FAIL, exit 1; H792’s 669 old tuples unchanged, new H793 check PASS, new/changed failures 0. Research integrity only; no gameplay verification.',
  '- Files: `docs/research/akb-2012-uza-first-performance-owner-credit-h793.md`, `docs/qa/h793-report.md`, owner/budget JSON, `output/h793/r15-current-after-h793.json`, delta, prewrite/postwrite manifests. Frozen growth-0.90.0 / moments v79 / members v43 / schema1; `runtime_verified=false`.',
  '- Next: inspect another existing 2012 single/performance topic only after source and duplicate-family review. Avoid forcing member-specific facts where one shared group event is the available evidence.',
  '<!-- H793-HANDOFF-END -->',
].join('\n');
putBlock('CODEX_HANDOFF.md', '<!-- H793-HANDOFF-BEGIN -->', '<!-- H793-HANDOFF-END -->', handoff);

const debug = [
  '<!-- H793-DEBUG-BEGIN -->', '## H793 debug｜16人UZA名單、13條已知人年映射', '',
  '- Generator: `node scripts/research-h793-uza-existing-event-owner-crosswalk.mjs`; validator: `node scripts/validate-r15-research.mjs`; finalization: `node scripts/finalize-h793-uza-existing-event-owner-crosswalk.mjs`.',
  '- Full roster reconciles as 14 MANTANWEB-listed names plus the two separately named centers. Daily Sports supplies the performed 16-person context. Existing UZA event family reused; no duplicate event row.',
  '- 11 new owner rows, 2 sources, 1 claim; existing 2 center rows enriched with source/claim references. Of 13 known 2012 year owners, 6 Kami8, 2 early, 3 general; minimum/preferred reductions 6/7; two rows cross minimum.',
  '- R15 delta vs H792: 669 prior tuples unchanged; one H793 PASS; no new/changed failures; 482/670 PASS and 188 inherited FAIL, exit1. The 188 are existing corpus findings, not H793 regressions.',
  '- No runtime/save/replay/game/browser/build work. Growth0.90/v79/v43/schema1 frozen; `runtime_verified=false`.',
  '<!-- H793-DEBUG-END -->',
].join('\n');
putBlock('DEBUG_HANDOFF.md', '<!-- H793-DEBUG-BEGIN -->', '<!-- H793-DEBUG-END -->', debug);

const sourcesText = [
  '<!-- H793-SOURCE-BEGIN -->', '## H793 source addition — 2012「UZA」first performance roster', '',
  '- `AKB15-S2356`, B contemporaneous press: [MANTANWEB 2012-09-18](https://mantan-web.jp/article/20120918dog00m200042000c.html). Directly inspected timestamp, 14 other selection names, both centers and Miyawaki’s first selection from HKT48.',
  '- `AKB15-S2357`, B contemporaneous press: [Daily Sports 2012-09-19](https://www.daily.co.jp/gossip/2012/09/19/0005389527.shtml). Directly inspected report of all 16 selection members performing on Sep 18 with Beat Buddy Boi.',
  '- `AKB15-C2351` joins the two records to the already indexed UZA first-performance event. Thirteen names map to known 2012 member-year rows; three stay on the group roster without inferred owner-year rows. Rights: concise paraphrase/factual metadata only; no article text, photo, video, audio or lyrics copied. `runtime_verified=false`.',
  '<!-- H793-SOURCE-END -->',
].join('\n');
putBlock('SOURCE_INVENTORY.md', '<!-- H793-SOURCE-BEGIN -->', '<!-- H793-SOURCE-END -->', sourcesText);

const readme = [
  '<!-- H793 README STATUS -->', '## H793研究進度｜2012「UZA」16人初披露名單', '',
  'MANTANWEB與デイリースポーツ同期報道補齊既有UZA初披露事件的16人團體名單。13人對回已知2012 member-year；沿用雙中心原有兩條owner links，新增11條owner rows、2 sources、1 claim，沒有新增central event。其餘3人留在group roster，未造AKB人年row。最低／偏好known-row assignment gap 1,611／3,093降至1,605／3,086。R15 482/670 PASS、188 inherited FAIL、exit1；舊669 checks不變，新H793 PASS，new／changed fail 0。分母、unique family need與完成率仍unknown；research-only。詳見[研究稿](docs/research/akb-2012-uza-first-performance-owner-credit-h793.md)、[QA](docs/qa/h793-report.md)、[budget](data/research/2026-10-25-member-chronology/member-year-priority-budget-h793.json)。',
  '<!-- /H793 README STATUS -->',
].join('\n');
putBlock('README.md', '<!-- H793 README STATUS -->', '<!-- /H793 README STATUS -->', readme);

const snapshotPath = 'output/h793/r15-current-after-h793.json';
const deltaPath = 'output/h793/validation-delta.json';
const resultPath = 'output/h793/core-apply-result.json';
fs.mkdirSync(path.join(root, 'output/h793'), { recursive: true });
write(snapshotPath, current); write(deltaPath, delta);
write(resultPath, { id: 'H793', baseline_counts: { sources: 2219, claims: 2342, central_events: 1661, member_event_rows: 6059, member_year_rows: 1376 },
  changes: { sources: 2, claims: 1, central_events: 0, member_event_rows: 11, member_year_rows: 0, event_families_added: 0, event_families_reused: 1 },
  full_roster: 16, identified_2012_member_year_rows: 13, owner_links_added: 11, min_gap: [1611, 1605], preferred_gap: [3093, 3086], rows_crossing_minimum: 2,
  validation: delta.current, prior_tuples_unchanged: prior.checks.length, new_check: addedChecks[0], new_or_changed_failures: 0, runtime_verified: false });

const postFiles = [
  'scripts/research-h793-uza-existing-event-owner-crosswalk.mjs','scripts/finalize-h793-uza-existing-event-owner-crosswalk.mjs','scripts/validate-r15-research.mjs',
  'data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json','data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json',ownerPath,budgetPath,matrixPath,
  'docs/research/akb-2012-uza-first-performance-owner-credit-h793.md','docs/qa/h793-report.md','PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md','README.md',
  snapshotPath,deltaPath,resultPath,'output/r15/research-validation.json','output/r15-summary.json','output/h793/prewrite-2026-11-26/manifest.json',
];
const postRoot = 'output/h793/postwrite-2026-11-26';
fs.mkdirSync(path.join(root, postRoot), { recursive: true });
const fileEntries = postFiles.map((rel) => ({ path: rel, bytes: fs.statSync(path.join(root, rel)).size, sha256: hash(path.join(root, rel)) }));
write(postRoot + '/manifest.json', { id: 'H793-postwrite', created_at: '2026-11-26', file_count: fileEntries.length, files: fileEntries, validation_delta: delta });

console.log(JSON.stringify({ id: 'H793', validation: delta.current, prior_tuples_unchanged: prior.checks.length,
  new_check: addedChecks[0].name, new_or_changed_failures: 0, owner_links: owner.new_member_event_rows,
  full_roster: owner.full_reported_roster_count, mapped_year_rows: owner.known_2012_member_year_rows,
  min_gap: [owner.before_all_tier_minimum_assignment_slots, owner.after_all_tier_minimum_assignment_slots],
  preferred_gap: [owner.before_all_tier_preferred_assignment_slots, owner.after_all_tier_preferred_assignment_slots],
  postwrite_files: fileEntries.length, runtime_verified: false }, null, 2));
