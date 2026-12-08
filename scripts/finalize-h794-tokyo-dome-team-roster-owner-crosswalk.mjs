import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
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

const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h794.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h794.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const priorPath = 'output/h793/r15-current-after-h793.json';
const currentPath = 'output/r15/research-validation.json';
const owner = read(ownerPath);
const budget = read(budgetPath);
const matrix = read(matrixPath);
const prior = read(priorPath);
const current = read(currentPath);
const before = new Map(prior.checks.map((x) => [x.name, JSON.stringify({ status: x.status, reason: x.reason || null })]));
const after = new Map(current.checks.map((x) => [x.name, JSON.stringify({ status: x.status, reason: x.reason || null })]));
const changed = [...before].filter(([name, tuple]) => after.get(name) !== tuple).map(([name]) => name);
const added = current.checks.filter((x) => !before.has(x.name));
const newFailures = current.checks.filter((x) => x.status === 'FAIL' && (!before.has(x.name) || after.get(x.name) !== JSON.stringify({ status: x.status, reason: x.reason || null })));
if (changed.length || added.length !== 1 || added[0].status !== 'PASS' || newFailures.length) throw new Error('H794 validator delta is not a clean additive pass.');

const delta = {
  id: 'H794-validation-delta', as_of: '2026-11-26', command: 'node scripts/validate-r15-research.mjs',
  scope: 'R15 research source/member-index integrity only; no gameplay or player exposure verification.',
  prior: { batch: 'H793', checks: prior.checks.length, passed: prior.passed, failed: prior.failed, exit_code: 1 },
  current: { batch: 'H794', checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: current.failed ? 1 : 0 },
  prior_tuples_changed: changed.length,
  new_checks: added.map((x) => ({ name: x.name, status: x.status, reason: x.reason || null })),
  new_or_changed_failures: newFailures.length,
  interpretation: 'All 670 prior H793 tuples are unchanged. The H794 official-roster crosswalk adds one PASS check. The 188 failures are inherited from the existing research corpus; exit 1 is not runtime or gameplay acceptance.',
};
owner.validation = { command: delta.command, checks: current.checks.length, passed: current.passed, inherited_failures: current.failed,
  prior_tuples_unchanged: prior.checks.length, h794_new_check: added[0].status, new_or_changed_failures: 0,
  exit_code: current.failed ? 1 : 0, runtime_verified: false };
budget.validation = owner.validation;
const checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === 'H794');
if (!checkpoint) throw new Error('H794 checkpoint missing.');
checkpoint.validation_result = 'R15 ' + current.passed + '/' + current.checks.length + ' PASS, ' + current.failed + ' inherited FAIL, exit ' + (current.failed ? 1 : 0) + '; all ' + prior.checks.length + ' prior tuples unchanged; H794 new check PASS; new/changed failures 0.';
write(ownerPath, owner); write(budgetPath, budget); write(matrixPath, matrix);

const report = [
  '# H794｜東京ドーム首日新Team A/K/B 68人名冊owner crosswalk',
  '',
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口',
  '',
  '既有中央事件已收錄東京ドーム首日宣布新組閣及完整名冊，但未有member-event owner連結。直接開啟AKB48官方公告和當日MANTANWEB記事，對照官方列出的Team A 22人、Team K 23人、Team B 23人；68個姓名全部唯一對回已知2012 member-year row。新增68條owner links，保留原有一個中央公告事件及一個shared roster topic。',
  '',
  '公告日與生效日分開：2012-08-24是新隊伍名冊公布日；AKB48官方2012-11-19公告回述新體制自2012-11-01施行，並採篠田Team A、大島Team K、梅田Team B稱呼。member rows記為「公布了哪隊」；不把8月24日當成已生效，也不將名冊當成東京ドーム演出當日的實際上台名單。',
  '',
  'H793最低／偏好owner-topic assignment gap 1,605／3,086 → H794 1,565／3,030；本輪68條owner links令最低格減40、偏好格減56，15列跨過最低線。68人不是68件個人事件；這是同一份團體名冊的共享題材。',
  '',
  '## 來源、範圍與日期',
  '',
  '[AKB48官方2012-08-24「組閣後新体制」](https://www.akb48.co.jp/news/detail.php?id=7929)直接列出三隊名額與姓名；Team A 22、Team K 23、Team B 23，合計68。公告另說每場只由隊中16人站上舞台，因此這份名冊本身不是所有演唱會的上台名單。[MANTANWEB同期報道](https://mantan-web.jp/article/20120824dog00m200045000c.html)報道東京ドーム首日Encore途中宣布重組，並說明隊4取消、恢復A/K/B三隊、部分兼任／移籍及升格變動。',
  '',
  '[AKB48官方2012-11-19新隊伍稱呼公告](https://www.akb48.co.jp/news/detail.php?id=8861)寫明新Team體制自11月1日起施行；它是後續生效日期與隊長命名的證據，不把公告日期和生效日期合併。五名移籍成員已在另一個同日轉籍事件內記錄；次日三名成員公開說明亦是另一題材，不塞進68人隊伍名單。',
  '',
  '68人逐名對回的人年列只支持「官方在8月24日公布其新隊伍去向」。沒有推定每名成員在Tokyo Dome台上露面、玩家到場、抽到門票、即時讀到公告、工作上可請假，或對新隊伍有固定情緒。未來可按玩家地區、新聞渠道、家庭／工作時間，分成即時看見、事後讀到、只追蹤其中一隊或略過；這些選項目前仍未接入runtime。',
  '',
  '## Owner與驗收',
  '',
  '- 新source 0、claim 0、central event 0；沿用既有AKB官方來源、MANTANWEB來源與AKB15-C658。新增68條member-event owner rows、0條人年列、0張runtime moments。',
  '- Tier分布：歷代神8新增7 links、最低／偏好格減4／4；1–7期／1.5期新增30、減24／24；general新增31、減12／28。共減40／56格、15列跨最低線。',
  '- `node scripts/validate-r15-research.mjs`：483/671 PASS、188 FAIL、exit 1。H793前670個check tuple逐項不變；本輪H794新增檢查PASS，new/changed FAIL 0。188項為繼承的既有失敗；不是玩法驗收。',
  '- 驗收矩陣row/check/full/partial/gap/reference/runtime統計不變；research budget checkpoint 51。完整人年分母、exact unique event-family gap與overall completion仍null。growth-0.90.0／moments v79／members v43／save schema1保持凍結，`runtime_verified=false`。',
  '',
  '機器檔：[owner crosswalk](../../data/research/2026-10-25-member-chronology/member-year-owner-credit-h794.json)、[budget](../../data/research/2026-10-25-member-chronology/member-year-priority-budget-h794.json)、[R15 delta](../../output/h794/validation-delta.json)、[prewrite SHA](../../output/h794/prewrite-2026-11-26/manifest.json)。',
].join('\n');
fs.mkdirSync(path.join(root, 'docs/research'), { recursive: true });
fs.mkdirSync(path.join(root, 'docs/qa'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/research/akb-2012-tokyo-dome-team-roster-owner-credit-h794.md'), report + '\n', 'utf8');
fs.writeFileSync(path.join(root, 'docs/qa/h794-report.md'), [
  '# H794 QA｜東京ドーム首日新Team A/K/B 68人名冊', '',
  '- 直接核對AKB48官方2012-08-24公告與MANTANWEB同期記事；官方名單為A22/K23/B23，68個唯一姓名全部對到2012 known member-year row。',
  '- 新增68條shared owner rows、0個新source／claim／central event／member-year row；復用一個已存在的公告事件與topic family。',
  '- 8/24公布與11/1生效分開；名冊不是每場舞台出演名單，也不推玩家出席或反應。',
  '- Known-row assignment gap最低1,605→1,565，偏好3,086→3,030；15列跨最低線。完整分母與overall completion仍unknown/null。',
  '- R15 483/671 PASS、188 inherited FAIL、exit1；前670 tuples不變，新H794 check PASS，new／changed FAIL 0。',
  '- Research-only；無runtime／save／replay／browser／gameplay驗收；growth0.90/v79/v43/schema1凍結。',
].join('\n') + '\n', 'utf8');

const progress = [
  '<!-- H794-STATUS-BEGIN -->',
  '# H794｜東京ドーム首日新Team A/K/B名冊：68條member-year owner links',
  '',
  '- **已完成：**直讀AKB48官方8/24新體制名冊及MANTANWEB當日報道；A/K/B 22/23/23共68名，全部唯一對到2012已知人年。既有Central event原有完整名單但0 owner rows；本輪沿用同一事件與topic group新增68條shared links。',
  '- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H793最低／偏好assignment gap 1,605／3,086 → 新owner links68，sources/claims/central events/member-years新增0 → gap 1,565／3,030，最低／偏好分別減40／56，15列跨最低線 → R15 483/671 PASS、188既有FAIL、exit1；舊670 tuples全不變，H794新check PASS，新／改FAIL0 → 繼續找下一個已有來源名冊而尚未對owner的2012事件，先核時間與話題去重。',
  '- **日期界線：**8/24係公布新隊名冊；官方後續公告記新體制11/1生效。所有row表達「被列入未來Team」，不表達8/24已生效、68人全都在當晚表演或玩家到場。五名移籍與次日公開說明留在已建的相鄰事件。',
  '- **差額讀法：**1,565／3,030仍是已知人年列的raw topic assignment gap，唔係事件數／完成率。官方完整分母、unique family need及overall completion維持null。',
  '- **凍結／矩陣：**history acceptance counts不變；research budget checkpoints 51。growth-0.90.0／moments v79／members v43／schema1；runtime_verified=false。',
  '- **產物：**H794 report/QA、owner及budget JSON、prewrite與postwrite SHA、R15 snapshot/delta。',
  '<!-- H794-STATUS-END -->',
].join('\n');
putBlock('PROGRESS.md', '<!-- H794-STATUS-BEGIN -->', '<!-- H794-STATUS-END -->', progress);

const tasks = [
  '<!-- H794-TASKS-BEGIN -->', '# H794｜2012東京ドーム新Team roster owner crosswalk', '',
  '- [x] 直讀AKB48官方8/24組閣名冊及MANTANWEB同期報道，核對Team A/K/B 22/23/23共68人。',
  '- [x] 68個姓名全部對回唯一2012 known member-year row；新增68條member-event、0個人年／source／claim／central event；為公告family建立共享topic group。',
  '- [x] 串聯11/1生效日期證據，保持8/24公告、11/1生效與東京ドーム實際演出名單之分界。',
  '- [x] `node scripts/validate-r15-research.mjs`：483/671 PASS、188 inherited FAIL、exit1；舊670 tuples不變，新H794 check PASS，新／改FAIL 0。',
  '- [x] 更新H794 report、QA、checkpoint、進度／handoff、source inventory與pre/postwrite SHA。',
  '- [ ] H795：沿下一個既有2012事件或單曲工作做有限source-to-owner比對；只把有直接名單的確定題材計入，不造個人場面。',
  '<!-- H794-TASKS-END -->',
].join('\n');
putBlock('TASKS.md', '<!-- H794-TASKS-BEGIN -->', '<!-- H794-TASKS-END -->', tasks);

const handoff = [
  '<!-- H794-HANDOFF-BEGIN -->', '## H794 handoff｜Tokyo Dome首日68人新Team名冊', '',
  '- Existing event `akb-2012-tokyo-dome-team-shuffle-announcement-and-rosters` reused. AKB official source S664 directly lists Team A 22, K 23, B 23; same-day MANTANWEB S665 covers the announcement. All 68 source names mapped uniquely to known 2012 member-years; 68 new member-event rows, no new year/source/claim/event rows.',
  '- Topic group `akb_2012_tokyo_dome_three_team_roster_announcement_shared_topic`. Treat as one shared public roster announcement, not 68 private stories. The same-day five outgoing transfers and next-day three public explanations remain separate already indexed topics.',
  '- Date accuracy: August 24 is announcement; official S669/C664 published Nov 19 says the new system was effective Nov 1. Do not backdate affiliation to Aug 24 or treat the announced roster as the as-run Tokyo Dome cast. Link each owner row to the effective-date event as a later beat.',
  '- H793→H794 raw known-row gap 1,605/3,086→1,565/3,030; 40/56 reduction, 15 rows cross minimum. The full member-year denominator, exact family need and overall completion remain null.',
  '- R15 `node scripts/validate-r15-research.mjs`: 483/671 PASS, 188 inherited FAIL, exit1; all 670 H793 tuples unchanged, H794 new check PASS, new/changed failures0. Research only, no runtime validation.',
  '- Files: `docs/research/akb-2012-tokyo-dome-team-roster-owner-credit-h794.md`, `docs/qa/h794-report.md`, H794 owner/budget JSON, `output/h794/r15-current-after-h794.json`, delta and prewrite/postwrite manifests. Frozen growth-0.90.0 / v79 / v43 / schema1; `runtime_verified=false`.',
  '- Next: locate another existing shared source roster or high-value public event that has no owner crosswalk; keep limited searches tied to measured unique family/owner gaps.',
  '<!-- H794-HANDOFF-END -->',
].join('\n');
putBlock('CODEX_HANDOFF.md', '<!-- H794-HANDOFF-BEGIN -->', '<!-- H794-HANDOFF-END -->', handoff);

const debug = [
  '<!-- H794-DEBUG-BEGIN -->', '## H794 debug｜68 roster owner credits; announcement and effective date separate', '',
  '- Generator `node scripts/research-h794-tokyo-dome-team-roster-owner-crosswalk.mjs`; validator `node scripts/validate-r15-research.mjs`; finalizer `node scripts/finalize-h794-tokyo-dome-team-roster-owner-crosswalk.mjs`.',
  '- The source event existed with 68 names and IDs but zero related owner rows and no topic_group. Added one shared topic and mapped each official source-order segment to A22/K23/B23. No source/claim/central event added.',
  '- 68 owner rows; 7 Kami8, 30 early (1–7/1.5), 31 general. Assignment minimum/preferred reductions are 40/56 and 15 rows cross minimum. H793 baseline 1,605/3,086; H794 1,565/3,030.',
  '- Every member row says announced future team; official S669 notice dated 2012-11-19 states effective 2012-11-01. No inference of August 24 stage attendance or all member performance.',
  '- R15 delta vs H793: 670 old tuples unchanged; one H794 PASS; no new/changed failures. 483/671 PASS and 188 inherited FAIL, exit1. Runtime and save remain frozen.',
  '<!-- H794-DEBUG-END -->',
].join('\n');
putBlock('DEBUG_HANDOFF.md', '<!-- H794-DEBUG-BEGIN -->', '<!-- H794-DEBUG-END -->', debug);

const sourceText = [
  '<!-- H794-SOURCE-BEGIN -->', '## H794 source crosswalk — 2012 Tokyo Dome Team A/K/B roster announcement', '',
  '- `AKB15-S664`, A official: [AKB48 roster notice, 2012-08-24](https://www.akb48.co.jp/news/detail.php?id=7929). Directly opened; lists 22 Team A, 23 Team K, 23 Team B names and says each stage uses 16 members from the team.',
  '- `AKB15-S665`, B contemporaneous press: [MANTANWEB, 2012-08-24](https://mantan-web.jp/article/20120824dog00m200045000c.html). Directly opened; reports Tokyo Dome first-day reorganization and movement/assignment context.',
  '- Effective-date link: existing official `AKB15-S669` / claim `AKB15-C664`; [AKB48 notice published 2012-11-19](https://www.akb48.co.jp/news/detail.php?id=8861) says the new Team A/K/B system was effective from 2012-11-01. Announcement and effective dates remain separate.',
  '- `AKB15-C658` supports one 68-name official roster-announcement family. Added no source/claim/event; added 68 member-year owner rows. No full article or images copied; no stage-cast or player-attendance inference. `runtime_verified=false`.',
  '<!-- H794-SOURCE-END -->',
].join('\n');
putBlock('SOURCE_INVENTORY.md', '<!-- H794-SOURCE-BEGIN -->', '<!-- H794-SOURCE-END -->', sourceText);

const readme = [
  '<!-- H794 README STATUS -->', '## H794研究進度｜東京ドーム首日68人新Team名冊', '',
  'AKB48官方與MANTANWEB同期名冊列Team A/K/B 22/23/23共68人；68人全部對回已知2012人年。本輪沿用已有中央事件／來源／主張，新增一個shared topic與68條member-event owners，無新增source、claim、central event或人年列。分開8/24公布與11/1生效，沒有把名冊當成舞台演出名單。最低／偏好known-row assignment gap 1,605／3,086降至1,565／3,030。R15 483/671 PASS、188 inherited FAIL、exit1；舊670 checks不變，新H794 PASS，新／改fail 0。完整分母、unique family need與整體完成率仍unknown；research-only。詳見[研究稿](docs/research/akb-2012-tokyo-dome-team-roster-owner-credit-h794.md)、[QA](docs/qa/h794-report.md)、[budget](data/research/2026-10-25-member-chronology/member-year-priority-budget-h794.json)。',
  '<!-- /H794 README STATUS -->',
].join('\n');
putBlock('README.md', '<!-- H794 README STATUS -->', '<!-- /H794 README STATUS -->', readme);

const snapshotPath = 'output/h794/r15-current-after-h794.json';
const deltaPath = 'output/h794/validation-delta.json';
const corePath = 'output/h794/core-apply-result.json';
fs.mkdirSync(path.join(root, 'output/h794'), { recursive: true });
write(snapshotPath, current); write(deltaPath, delta);
write(corePath, { id: 'H794', baseline: { sources: 2221, claims: 2343, central_events: 1661, member_event_rows: 6070, member_year_rows: 1376 },
  changed: { sources: 0, claims: 0, central_events: 0, member_event_rows: 68, member_year_rows: 0, unique_event_families_added: 0, reused_event_families: 1 },
  roster: { A: 22, K: 23, B: 23, total: 68 }, owner_links: owner.new_member_event_rows,
  min_gap: [owner.before_all_tier_minimum_assignment_slots, owner.after_all_tier_minimum_assignment_slots],
  preferred_gap: [owner.before_all_tier_preferred_assignment_slots, owner.after_all_tier_preferred_assignment_slots],
  rows_crossing_minimum: owner.rows_crossing_minimum_target, validation: delta.current, prior_tuples_unchanged: prior.checks.length,
  new_check: added[0], new_or_changed_failures: 0, runtime_verified: false });

const postFiles = [
  'scripts/research-h794-tokyo-dome-team-roster-owner-crosswalk.mjs','scripts/finalize-h794-tokyo-dome-team-roster-owner-crosswalk.mjs','scripts/validate-r15-research.mjs',
  'data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json','data/research/2026-10-25-member-chronology/member-year-coverage.json',
  ownerPath,budgetPath,matrixPath,'docs/research/akb-2012-tokyo-dome-team-roster-owner-credit-h794.md','docs/qa/h794-report.md',
  'PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md','README.md',snapshotPath,deltaPath,corePath,
  'output/r15/research-validation.json','output/r15-summary.json','output/h794/prewrite-2026-11-26/manifest.json',
];
const postRoot = 'output/h794/postwrite-2026-11-26';
fs.mkdirSync(path.join(root, postRoot), { recursive: true });
const files = postFiles.map((rel) => ({ path: rel, bytes: fs.statSync(path.join(root, rel)).size, sha256: sha(path.join(root, rel)) }));
write(postRoot + '/manifest.json', { id: 'H794-postwrite', created_at: '2026-11-26', file_count: files.length, files, validation_delta: delta });
console.log(JSON.stringify({ id: 'H794', validation: delta.current, prior_tuples_unchanged: prior.checks.length,
  new_check: added[0].name, new_or_changed_failures: 0, owner_links: owner.new_member_event_rows,
  roster: owner.source_team_roster_counts, min_gap: [owner.before_all_tier_minimum_assignment_slots, owner.after_all_tier_minimum_assignment_slots],
  preferred_gap: [owner.before_all_tier_preferred_assignment_slots, owner.after_all_tier_preferred_assignment_slots],
  postwrite_files: files.length, runtime_verified: false }, null, 2));
