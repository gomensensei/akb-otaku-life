import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
const putBlock = (rel, begin, end, body) => {
  const file = path.join(root, rel);
  let text = fs.readFileSync(file, 'utf8');
  const start = text.indexOf(begin);
  if (start >= 0) {
    const stop = text.indexOf(end, start);
    assert(stop >= 0, 'Unclosed block in ' + rel + ': ' + begin);
    text = text.slice(0, start) + text.slice(stop + end.length).replace(/^\r?\n/, '');
  }
  fs.writeFileSync(file, body + '\n\n' + text, 'utf8');
};

const id = 'H796';
const date = '2026-11-26';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h796.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h796.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const priorPath = 'output/h795/r15-current-after-h795.json';
const currentPath = 'output/r15/research-validation.json';
const preRoot = 'output/h796/prewrite-2026-11-26';
const outRoot = 'output/h796';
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
assert(changed.length === 0 && prior.checks.length === 672 && added.length === 1 && added[0].status === 'PASS' && newFailures.length === 0,
  'H796 delta must preserve all 672 H795 tuples and add exactly one passing research check.');
assert(current.passed === 485 && current.failed === 188 && current.checks.length === 673, 'Unexpected H796 validation totals.');

const pre = read(preRoot + '/manifest.json');
assert(pre.id === 'H796-prewrite' && pre.files.length === pre.file_count, 'H796 prewrite manifest is missing or malformed.');
for (const item of pre.files) {
  const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
  assert(fs.existsSync(archived) && sha(archived) === item.sha256, 'H796 prewrite copy hash mismatch: ' + item.path);
}

const delta = {
  id: 'H796-validation-delta', as_of: date, command: 'node scripts/validate-r15-research.mjs',
  scope: 'R15 research-index and frozen-version integrity; not gameplay, runtime triggers, save/replay or player-exposure verification.',
  prior: { batch: 'H795', checks: prior.checks.length, passed: prior.passed, failed: prior.failed, exit_code: 1 },
  current: { batch: 'H796', checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: current.failed ? 1 : 0 },
  prior_tuples_changed: 0,
  new_checks: added.map((x) => ({ name: x.name, status: x.status, reason: x.reason || null })),
  new_or_changed_failures: 0,
  interpretation: 'All 672 H795 name/status/reason tuples are unchanged. H796 adds one passing research-specific check. The same 188 corpus checks remain failing; validator exit 1 is inherited and does not certify gameplay.',
};
owner.validation = { command: delta.command, checks: current.checks.length, passed: current.passed, inherited_failures: current.failed,
  prior_tuples_unchanged: prior.checks.length, h796_new_check: added[0].status, new_or_changed_failures: 0,
  exit_code: 1, runtime_verified: false };
budget.validation = owner.validation;
const checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === id);
assert(checkpoint && matrix.research_budget_checkpoints.length === 53 && !matrix.rows.some((x) => x.id === id),
  'H796 must add a research checkpoint without an acceptance-matrix row.');
assert(matrix.counts.rows === 619 && matrix.counts.checks === 618 && matrix.counts.gap === 525 && matrix.counts.reference_study_only === 26 && matrix.counts.runtime_verified_contracts === 0,
  'H796 must preserve history acceptance counts.');
checkpoint.validation_result = 'R15 485/673 PASS, 188 inherited FAIL, exit 1; all 672 H795 tuples unchanged; H796 check PASS; new/changed failures 0.';
checkpoint.validation_scope = 'Research-index and frozen-version validation only; no runtime, event trigger, save/replay or playthrough verification.';
write(ownerPath, owner);
write(budgetPath, budget);
write(matrixPath, matrix);

const minBefore = owner.before_all_tier_minimum_assignment_slots;
const minAfter = owner.after_all_tier_minimum_assignment_slots;
const prefBefore = owner.before_all_tier_preferred_assignment_slots;
const prefAfter = owner.after_all_tier_preferred_assignment_slots;
const summaryPath = 'output/r15-summary.json';
const summary = read(summaryPath);
summary.date = date;
summary.latest_research_batch = id;
summary.latest_research_batch_date = date;
summary.latest_batch_member_event_rows_added = 16;
summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_counts = {
  sources_added: 1, claims_added: 1, group_event_records_updated: 1, group_events_added: 1,
  member_event_rows_added: 16, member_year_rows_added: 0, minimum_slots_reduced: minBefore - minAfter,
  preferred_slots_reduced: prefBefore - prefAfter, runtime_moments_added: 0, playable_events_added: 0,
};
summary.latest_research_batch_note = 'H796 verifies the completed 2012-11-03 Team B Waiting Stage opening against the November 4 ORICON report and keeps the October 21 official schedule separate. One source, one claim, one event and 16 shared member-owner rows were added; no year rows or playable/runtime moments. R15 preserves 672 prior tuples and adds one passing check; 188 inherited failures remain.';
summary.h796 = {
  reported_performers: 16, reported_song_count: 18, member_event_rows_added: 16, member_year_rows_added: 0,
  sources_added: 1, claims_added: 1, group_events_added: 1, runtime_moments_added: 0, playable_events_added: 0,
  minimum_assignment_gap_before_after: [minBefore, minAfter], preferred_assignment_gap_before_after: [prefBefore, prefAfter],
  rows_crossing_minimum: owner.rows_crossing_minimum_target, runtime_changed: false, runtime_verified: false,
  complete_member_year_denominator: null, unique_event_family_need: null, overall_completion_percent: null,
  validation: owner.validation,
};
write(summaryPath, summary);

const report = [
  '# H796｜梅田チームB「ウェイティング公演」初日：as-run名單crosswalk', '',
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
  'H795結束時已知member-year owner-topic差額為最低1,564格／偏好3,029格。ORICON於2012-11-04 04:00刊載同期報道，證實前一日2012-11-03梅田チームB在AKB48劇場舉行ウェイティング公演初日，列出16名出演者及18首歌。AKB官方2012-10-21公告是事前排程與預定名單，不代替實際演出證據。本輪新增1個來源、1項主張、1個中央事件及16條已知2012人年owner links，沒有新增人年列。',
  '',
  `16條owner links中，最低差額減${minBefore - minAfter}格、偏好差額減${prefBefore - prefAfter}格，${owner.rows_crossing_minimum_target}列跨過最低線：${minBefore}／${prefBefore} → ${minAfter}／${prefAfter}。一場公演只算一個共享事件，不拆成16個個人故事。完整member-year分母、獨立event-family need及全項完成率仍unknown/null。`,
  '',
  '## 來源與日期界線', '',
  '[ORICON同期報道（2012-11-04 04:00）](https://www.oricon.co.jp/news/2018374/full/)直接記錄11月3日演出及完整16人初日名單，並列出18首曲目，包括NMB48的「ナギイチ」。當中的成員公開發言可另作有來源的公開話題；本資料只存簡短事實摘要，不推成員對玩家有私人回應或感情。',
  '',
  '[AKB48官方公告（2012-10-21）](https://www.akb48.co.jp/news/detailpage/8557)先列出預定初日與16名起始陣容。公告代表當時公布的計劃；ORICON次日報道才是演出完成及當日名單的同期證據。報道證明這場公演發生，不證明虛構玩家曾中選、到場、收看、知情或有票務機會。',
  '',
  '## 參演者與曲目索引', '',
  owner.owner_crosswalk.map((x) => x.member_name_ja).join('、') + '。',
  '',
  'ORICON所列曲目依演出順序為：「初日」「君のことが好きだから」「Virgin love」「正義の味方じゃないヒーロー」「君のc/w」「抱きしめられたら」「思い出以上」「ごめんねジュエル」「涙に沈む太陽」「フライングゲット」「キスして損しちゃった」「ナギイチ」「呼び捨てファンタジー」「夕陽を見ているか」、Encore「チームB推し」「ギンガムチェック」「タンポポの決心」、double encore「UZA」。曲目只作事件metadata，不複製歌詞、音源或影像。',
  '',
  '## 轉成遊戲遭遇時的安全寫法（尚未實作）', '',
  '可讓玩家先在公告看到Team B改組後的新公演計劃，再因地域、年齡、課業或輪班，只在某個較後時間從新聞、朋友談話、節目片段或回顧認識實際首演。選擇可包括追看曲目報道、先記住自己熟悉的成員、等有空再補、只看公演曲目清單、或略過。這些是玩家處境設計例子，不是對所有玩家的歷史曝光、抽票成功率或成員反應主張；本批沒有runtime trigger或可玩分支。',
  '',
  '## 驗收與缺口', '',
  '- 新增：1 source、1 claim、1 central event family、16 member-event owner rows、0 member-year rows、0 runtime moments、0 playable events。',
  `- 指定研究驗證器：${current.passed}/${current.checks.length} PASS、${current.failed} inherited FAIL、exit 1；相對H795的${prior.checks.length}個舊check tuples差0，新增H796檢查1項PASS，新增／改變FAIL 0。研究索引驗證，不是遊戲實玩或存檔驗收。`,
  '- H796新增research budget checkpoint；history acceptance matrix維持619 rows／618 checks／0 full／71 partial／525 gaps／26 reference-only／0 runtime-verified；checkpoint共53，不新增acceptance row。',
  `- H795最低／偏好assignment gap ${minBefore}／${prefBefore} → H796 ${minAfter}／${prefAfter}。此數是目前已知人年列的raw owner-topic差額，不是獨立事件量或完成率。`,
  '- 凍結growth-0.90.0／moments v79／members v43／save schema 1維持；存檔、replay、遊戲流程及實玩未驗。',
  '',
  '機器檔：[owner crosswalk](../../data/research/2026-10-25-member-chronology/member-year-owner-credit-h796.json)、[priority budget](../../data/research/2026-10-25-member-chronology/member-year-priority-budget-h796.json)、[R15 delta](../../output/h796/validation-delta.json)、[prewrite archive](../../output/h796/prewrite-2026-11-26/manifest.json)。',
].join('\n');
fs.mkdirSync(path.join(root, 'docs/research'), { recursive: true });
fs.mkdirSync(path.join(root, 'docs/qa'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/research/akb-2012-team-b-waiting-opening-as-run-h796.md'), report + '\n', 'utf8');
fs.writeFileSync(path.join(root, 'docs/qa/h796-report.md'), [
  '# H796 QA｜梅田チームB「ウェイティング公演」初日', '',
  '- ORICON 2012-11-04同期報道核實前一日演出、完整16人as-run名單及18首曲目；AKB官方2012-10-21來源只證明預定排程。',
  '- 新增1 source／1 claim／1 central event／16 owner rows；member-year rows +0。單一公演保留為共享topic，不拆成16個私人事件。',
  `- 最低／偏好known-row assignment gap ${minBefore}/${prefBefore} → ${minAfter}/${prefAfter}；差額減${minBefore - minAfter}/${prefBefore - prefAfter}，${owner.rows_crossing_minimum_target}列跨最低線。`,
  `- ` + '`node scripts/validate-r15-research.mjs`' + `：${current.passed}/${current.checks.length} PASS、${current.failed} inherited FAIL、exit1；H795既有${prior.checks.length} tuples不變，新H796檢查PASS，new/changed failure 0。`,
  '- Research-only；history matrix acceptance counts維持619/618，playable/runtime additions 0；frozen growth0.90/v79/v43/schema1。',
].join('\n') + '\n', 'utf8');

putBlock('PROGRESS.md', '<!-- H796-STATUS-BEGIN -->', '<!-- H796-STATUS-END -->', [
  '<!-- H796-STATUS-BEGIN -->', '# H796｜Team Bウェイティング公演初日：16人as-run名單、18曲', '',
  '- **已完成：**ORICON同期報道直接核實2012-11-03實際演出、16名初日出演者及18曲；官方2012-10-21公告保留為先前預定名單。新增1 source、1 claim、1 central event、16條known-year owner links；member-year rows +0。',
  `- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H795最低／偏好assignment gap 1,564／3,029 → +16 shared owner links，減3／8格、2列跨最低線 → H796 1,561／3,021 → R15 485/673 PASS、188 inherited FAIL、exit1；672個舊tuple全不變，新H796檢查PASS、新／改FAIL 0 → 先按2012已知活動與單曲索引對照尚未映射的具名人年，不重複建event family，並以實際unique family缺口限制候選量。`,
  '- **證據界線：**ORICON證明演出完成和as-run名單；官方公告只證明計劃。未推玩家到場、看見消息、抽票、成員私下反應。research-only，沒有runtime trigger。',
  '- **差額與凍結：**raw owner-topic slots不是事件數／完成率；完整member-year分母、unique event-family need及overall completion仍null。矩陣acceptance維持619／618／0 full／71 partial／525 gap／26 reference-only／0 runtime；research checkpoints 53。growth-0.90.0／moments v79／members v43／schema1不變。',
  '- **產物：**H796研究稿、QA、owner/budget JSON、validator delta/snapshot、prewrite/postwrite SHA、generator/finalizer；未改runtime或存檔流程。',
  '<!-- H796-STATUS-END -->',
].join('\n'));

putBlock('TASKS.md', '<!-- H796-TASKS-BEGIN -->', '<!-- H796-TASKS-END -->', [
  '<!-- H796-TASKS-BEGIN -->', '# H796｜2012 Team Bウェイティング公演初日owner crosswalk', '',
  '- [x] 直讀ORICON同期報道與AKB官方預告，分開11/3完成演出、11/4報道及10/21預定名單。',
  '- [x] 核對完整16名as-run陣容及18曲；只將16人映射至已知2012 member-year，不推玩家出席。',
  '- [x] 新增1 source／1 claim／1 central event／16 owner links；不新增member-year、runtime或playable rows。',
  '- [x] 修正H796 validator相容分支與known-denominator欄位；指定R15驗證顯示485/673 PASS、188 inherited FAIL，672舊tuples不變，新H796 check PASS。',
  '- [x] 更新研究稿、QA、summary、矩陣checkpoint、progress/handoffs、source inventory及pre/postwrite SHA。',
  '- [ ] 下一步：用既有2012 sources／events／member-year index做限定crosswalk，先量重複後的uncovered owner families，再按必納作品及實際缺額建約2–3倍候選池；不硬湊單人名場面。',
  '<!-- H796-TASKS-END -->',
].join('\n'));

putBlock('CODEX_HANDOFF.md', '<!-- H796-HANDOFF-BEGIN -->', '<!-- H796-HANDOFF-END -->', [
  '<!-- H796-HANDOFF-BEGIN -->', '## H796 handoff｜2012梅田チームB「ウェイティング公演」初日', '',
  '- ORICON directly opened: [2012-11-04 report](https://www.oricon.co.jp/news/2018374/full/) says the new Team B performed its first Waiting Stage show on Nov 3 at AKB48 Theater, names all 16 as-run performers and lists 18 songs including NMB48 「ナギイチ」. AKB official [2012-10-21 schedule](https://www.akb48.co.jp/news/detailpage/8557) is advance-plan evidence only; keep it separate.',
  '- H796 adds source S2359, claim C2353, one central completed-performance event and 16 owner rows; no new member-year rows. One shared show, not 16 separate anecdotes. No player ticket/access/viewing/knowledge or member-private response inferred.',
  `- H795→H796 known-row owner gap 1,564/3,029→1,561/3,021; 16 links reduce 3/8 slots and 2 rows cross minimum. Full denominator, unique family need and overall completion remain null.`,
  '- `node scripts/validate-r15-research.mjs`: 485/673 PASS, 188 inherited FAIL, exit1; all 672 H795 name/status/reason tuples unchanged; one H796-specific PASS, new/changed failures 0. Research validation only.',
  '- Research-only. Matrix remains 619/618/0 full/71 partial/525 gaps/26 reference-only/0 runtime; 53 research checkpoints. Frozen growth-0.90.0 / moments v79 / members v43 / save schema1.',
  '- Files: H796 report/QA, owner and budget JSON, R15 snapshot/delta, prewrite/postwrite manifests, generator/finalizer. Next: bounded 2012 existing-source→event-family→known-member-year crosswalk, prioritize mandatory single/performance/selection records, dedupe before multiplying candidate leads; do not force solo stories.',
  '<!-- H796-HANDOFF-END -->',
].join('\n'));

putBlock('DEBUG_HANDOFF.md', '<!-- H796-DEBUG-BEGIN -->', '<!-- H796-DEBUG-END -->', [
  '<!-- H796-DEBUG-BEGIN -->', '## H796 debug｜validator baseline branch and summary-field correction', '',
  '- Generator: `node scripts/research-h796-team-b-waiting-opening-crosswalk.mjs`; only permitted validator: `node scripts/validate-r15-research.mjs`; finalizer: `node scripts/finalize-h796-team-b-waiting-opening-crosswalk.mjs`.',
  '- H796 prewrite baseline: 2,222 sources / 2,344 claims / 1,662 central events / 6,154 member-event rows / 1,376 known member-year rows. Added 1/1/1/16; year rows +0. Minimum/preferred owner slots 1,564/3,029 to 1,561/3,021; 2 rows cross minimum.',
  '- Initial validator run exposed that descendant switches stopped at H795, so 219 historical tuples changed. Added H796 to the existing descendant/baseline gates and included H796 source/claim/event/owner deltas in H783 cumulative assertions. H796 owner ledger now exposes the validator’s explicit null full-denominator alias.',
  '- Final authorized run: 673 total, 485 PASS, 188 inherited FAIL, exit1. Diff against H795: 672 old tuples changed=0; one new H796 check PASS; new/changed failures=0. Keep the 188 inherited failures visible.',
  '- Matrix acceptance is unchanged; only H796 research checkpoint count increases 52→53. Runtime/save/replay/browser/build/gameplay checks were not run; frozen growth0.90/v79/v43/schema1.',
  '<!-- H796-DEBUG-END -->',
].join('\n'));

putBlock('SOURCE_INVENTORY.md', '<!-- H796-SOURCE-BEGIN -->', '<!-- H796-SOURCE-END -->', [
  '<!-- H796-SOURCE-BEGIN -->', '## H796 source crosswalk｜2012 Team B Waiting Stage opening', '',
  '- `AKB15-S2359`, B contemporaneous press: [ORICON, 2012-11-04 04:00 JST](https://www.oricon.co.jp/news/2018374/full/). Directly opened; reports the completed 2012-11-03 show, exact 16-person opening roster and 18-song setlist. Includes publicly attributed remarks by several members; no private member-player response inferred.',
  '- Existing official schedule `AKB15-S668` / claim `AKB15-C663`: [AKB48 notice, 2012-10-21](https://www.akb48.co.jp/news/detailpage/8557). Supports the prior scheduled date and starting lineup only; ORICON supports as-run completion.',
  '- `AKB15-C2353` supports one shared completed-performance family. All 16 reported performers map to known 2012 AKB member-year rows; 16 member-event owner links added, no new member-year. Research-only; concise metadata/paraphrase only; no article text, photo, lyrics, audio or video copied; `runtime_verified=false`.',
  '<!-- H796-SOURCE-END -->',
].join('\n'));

putBlock('README.md', '<!-- H796 README STATUS -->', '<!-- /H796 README STATUS -->', [
  '<!-- H796 README STATUS -->', '## H796研究進度｜Team Bウェイティング公演初日', '',
  'ORICON 2012-11-04同期報道核實11-03實際公演、16名出演者及18曲；AKB官方10-21公告只作先前預定名單。本輪新增1 source／1 claim／1 central event／16 owner links，member-year +0；最低／偏好known-row assignment gap由1,564／3,029降至1,561／3,021。R15 485/673 PASS、188 inherited FAIL、exit1；672項舊tuple不變，新H796檢查PASS，new／changed failure 0。Research-only，無playable/runtime addition。完整分母、unique family need及整體完成率仍unknown；詳見[研究稿](docs/research/akb-2012-team-b-waiting-opening-as-run-h796.md)、[QA](docs/qa/h796-report.md)、[owner budget](data/research/2026-10-25-member-chronology/member-year-priority-budget-h796.json)。',
  '<!-- /H796 README STATUS -->',
].join('\n'));

fs.mkdirSync(path.join(root, outRoot), { recursive: true });
write(outRoot + '/r15-current-after-h796.json', current);
write(outRoot + '/validation-delta.json', delta);
write(outRoot + '/core-apply-result.json', {
  id, baseline: { sources: 2222, claims: 2344, central_events: 1662, member_event_rows: 6154, member_year_rows: 1376 },
  added: { sources: 1, claims: 1, central_events: 1, owner_rows: 16, member_year_rows: 0, event_families: 1, runtime_moments: 0, playable_events: 0 },
  roster: { reported: 16, mapped_to_known_2012_member_year: 16, unmapped_names: [] },
  gap: { minimum: [minBefore, minAfter], preferred: [prefBefore, prefAfter], rows_crossing_minimum: owner.rows_crossing_minimum_target },
  validation: delta.current, prior_tuples_unchanged: prior.checks.length, new_check: added[0], new_or_changed_failures: 0,
  runtime_verified: false, full_denominator: null, unique_family_need: null, overall_completion_percent: null,
});

const files = [
  'scripts/research-h796-team-b-waiting-opening-crosswalk.mjs','scripts/finalize-h796-team-b-waiting-opening-crosswalk.mjs','scripts/validate-r15-research.mjs',
  ownerPath,budgetPath,'data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json',matrixPath,summaryPath,
  'docs/research/akb-2012-team-b-waiting-opening-as-run-h796.md','docs/qa/h796-report.md',
  'PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md','README.md',
  outRoot + '/core-apply-result.json',outRoot + '/r15-current-after-h796.json',outRoot + '/validation-delta.json',preRoot + '/manifest.json',
];
const post = { id: 'H796-postwrite', created_at: date, file_count: files.length, files: files.map((rel) => ({ path: rel, bytes: fs.statSync(path.join(root, rel)).size, sha256: sha(path.join(root, rel)) })) };
fs.mkdirSync(path.join(root, outRoot, 'postwrite-2026-11-26'), { recursive: true });
write(outRoot + '/postwrite-2026-11-26/manifest.json', post);
console.log(JSON.stringify({ id, validator: delta.current, prior_tuples_unchanged: prior.checks.length, new_check: added[0].status,
  new_or_changed_failures: 0, gap_minimum: [minBefore, minAfter], gap_preferred: [prefBefore, prefAfter], rows_crossing_minimum: owner.rows_crossing_minimum_target,
  matrix: matrix.counts, budget_checkpoints: matrix.research_budget_checkpoints.length, prewrite_files: pre.file_count, postwrite_files: post.file_count, runtime_verified: false }, null, 2));
