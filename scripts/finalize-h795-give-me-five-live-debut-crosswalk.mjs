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

const id = 'H795';
const date = '2026-11-26';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h795.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h795.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const priorPath = 'output/h794/r15-current-after-h794.json';
const currentPath = 'output/r15/research-validation.json';
const preRoot = 'output/h795/prewrite-2026-11-26';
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
assert(changed.length === 0 && prior.checks.length === 671 && added.length === 1 && added[0].status === 'PASS' && newFailures.length === 0,
  'H795 validator delta must preserve all 671 H794 tuples and add exactly one passing check.');
assert(current.passed === 484 && current.failed === 188 && current.checks.length === 672, 'Unexpected H795 validation totals.');

const pre = read(preRoot + '/manifest.json');
assert(pre.id === 'H795-prewrite', 'H795 prewrite manifest is missing or unexpected.');
for (const item of pre.files) {
  const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
  assert(sha(archived) === item.sha256, 'H795 prewrite copy hash mismatch: ' + item.path);
}

const delta = {
  id: 'H795-validation-delta', as_of: date, command: 'node scripts/validate-r15-research.mjs',
  scope: 'R15 source, claim, event, member-year index and frozen-version integrity; not gameplay or player-exposure verification.',
  prior: { batch: 'H794', checks: prior.checks.length, passed: prior.passed, failed: prior.failed, exit_code: 1 },
  current: { batch: 'H795', checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: current.failed ? 1 : 0 },
  prior_tuples_changed: 0,
  new_checks: added.map((x) => ({ name: x.name, status: x.status, reason: x.reason || null })),
  new_or_changed_failures: 0,
  interpretation: 'All 671 prior H794 check tuples are unchanged. H795 adds one passing research-specific check. The 188 corpus failures were already present; the validator exits 1 and does not certify runtime playability.',
};
owner.newly_added_sources = 1;
owner.newly_added_claims = 1;
owner.newly_added_events = 1;
owner.validation = { command: delta.command, checks: current.checks.length, passed: current.passed, inherited_failures: current.failed,
  prior_tuples_unchanged: prior.checks.length, h795_new_check: added[0].status, new_or_changed_failures: 0,
  exit_code: 1, runtime_verified: false };
budget.validation = owner.validation;
const checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === id);
assert(checkpoint, 'H795 checkpoint is missing.');
assert(matrix.research_budget_checkpoints.length === 52 && !matrix.rows.some((x) => x.id === id), 'H795 should add one research checkpoint without creating an acceptance row.');
assert(matrix.counts.rows === 619 && matrix.counts.checks === 618 && matrix.counts.gap === 525 && matrix.counts.reference_study_only === 26 && matrix.counts.runtime_verified_contracts === 0,
  'H795 must preserve the existing history acceptance counts.');
checkpoint.validation_result = 'R15 484/672 PASS, 188 inherited FAIL, exit 1; all 671 H794 tuples unchanged; H795-specific check PASS; new/changed failures 0.';
checkpoint.validation_scope = 'Research-index and frozen-version validation only; no runtime, event-trigger, save/replay or playthrough verification.';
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
summary.latest_research_batch_note = 'H795 directly verifies the 2012-01-22 Request Hour encore live debut of the 18-member Baby Blossom, maps 16 names to existing 2012 AKB member-years, and links the later February 15 official single release separately. Adds one source, one claim, one group event, and 16 shared owner links; no new year rows or playable/runtime moments. R15 484/672 PASS with 188 inherited failures; research-only.';
summary.h795 = {
  roster_count: 18, known_2012_member_year_rows: 16, member_event_rows_added: 16, member_year_rows_added: 0,
  sources_added: 1, claims_added: 1, group_events_added: 1, runtime_moments_added: 0, playable_events_added: 0,
  minimum_assignment_gap_before_after: [minBefore, minAfter], preferred_assignment_gap_before_after: [prefBefore, prefAfter],
  rows_crossing_minimum: owner.rows_crossing_minimum_target, runtime_changed: false, runtime_verified: false,
  complete_member_year_denominator: null, unique_event_family_need: null, overall_completion_percent: null,
  validation: owner.validation,
};
write(summaryPath, summary);

const report = [
  '# H795｜「GIVE ME FIVE!」Baby Blossom 18人編成の初ライブ crosswalk', '',
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
  'H794結束時已知member-year owner-topic差額為最低1,565格／偏好3,030格。ORICON 2012-01-23同期報道直接記錄前一日Request Hour Encore首次現場演出，並列出Baby Blossom 18名成員及演奏／合唱分工；AKB48官方唱片目錄將「GIVE ME FIVE!」列為第25張單曲、2012-02-15發售。本輪新增1個來源、1項主張、1個中央團體事件及16條已知2012人年owner links，沒有新建人年列。',
  '',
  `本輪有16條owner links，但按分層目標重算後最低及偏好差額都只各減1格：${minBefore}／${prefBefore} → ${minAfter}／${prefAfter}；1列跨過最低線。當中歷代神8 8條、1–7期／1.5期6條、一般層2條。其餘連結補強同一共享團體題材，不能當成新增16件事件。完整member-year分母、獨立event-family need及全項完成率仍unknown/null。`,
  '',
  '## 來源與日期界線', '',
  '[ORICON同期報道（2012-01-23 04:00）](https://www.oricon.co.jp/news/2006060/full/)寫明Baby Blossom於2012-01-22在『リクエストアワーセットリストベスト100』Encore中首次現場演奏「GIVE ME FIVE!」，18名成員經約五個月練習後在約2,000名觀眾前作live debut，並逐名列出演奏／合唱分工。文章只寫「都内」，所以此紀錄不補具體會場。練習期是事後報道內容，不表示每位玩家事前知道，也不推成員每日練習細節。',
  '',
  '[AKB48官方唱片目錄](https://cdn.akb48.co.jp/about/discography/category-1/)列出2012-02-15第25張單曲「GIVE ME FIVE!」。這個發售日與1月22日的首次現場演出是兩個日期／接觸時點；單曲發售不是演出名單的替代證據。',
  '',
  'ORICON的完整18人名單為：前田敦子、高橋みなみ、大島優子、柏木由紀、渡辺麻友、小嶋陽菜、指原莉乃、峯岸みなみ、松井玲奈、横山由依、篠田麻里子、板野友美、松井珠理奈、宮澤佐江、北原里英、高城亜樹、河西智美、山本彩。當前AKB chronology中16位可對回2012 member-year；松井玲奈與山本彩保留於全體報道名單，但不建立AKB人年owner link。未映射不代表她們沒有參與。',
  '',
  '## 轉成遊戲遭遇時的安全寫法（尚未實作）', '',
  '可把「新歌不是通常編舞，而是成員拿起樂器」作成玩家偶遇的公開媒體話題：住在日本的玩家可能先從音樂節目或朋友談話得知，海外玩家可能在單曲發售後看見報道或日後回顧；輪班、課業、家庭責任會決定當時能否看節目／跟進消息，但不改變歷史事件。選擇可以是停下來聽、稍後補看、只記得某位成員的樂器分工、或略過。玩家是否購買、到場、聽見成員私下對話、或對每個人的情緒皆不由本史料推定。這段只是內容設計備忘，目前沒有runtime trigger、數值回響或可玩抉擇。',
  '',
  '## 驗收與缺口', '',
  '- 新增：1 source、1 claim、1 central event family、16 member-event owner rows、0 member-year rows、0 runtime moments、0 playable events。',
  `- R15指定研究驗證器：${current.passed}/${current.checks.length} PASS、${current.failed} inherited FAIL、exit 1。相對H794的671個舊check tuples全部不變；新增H795專屬檢查1項PASS；new／changed failure 0。`,
  '- H795只新增research budget checkpoint，history acceptance matrix統計維持619 rows／618 checks／0 full／71 partial／525 gaps／26 reference-only／0 runtime-verified；研究checkpoint共52。',
  `- H794最低／偏好assignment gap ${minBefore}／${prefBefore} → H795 ${minAfter}／${prefAfter}。此差額是目前已知人年列的raw topic assignment，不是全體事件量或完成率。`,
  '- 冻結growth-0.90.0／moments v79／members v43／save schema 1維持；存檔/replay、遊戲流程與實玩未驗。',
  '',
  '機器檔：[owner crosswalk](../../data/research/2026-10-25-member-chronology/member-year-owner-credit-h795.json)、[priority budget](../../data/research/2026-10-25-member-chronology/member-year-priority-budget-h795.json)、[R15 delta](../../output/h795/validation-delta.json)、[prewrite archive](../../output/h795/prewrite-2026-11-26/manifest.json)。',
].join('\n');
fs.mkdirSync(path.join(root, 'docs/research'), { recursive: true });
fs.mkdirSync(path.join(root, 'docs/qa'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/research/akb-2012-give-me-five-baby-blossom-live-debut-h795.md'), report + '\n', 'utf8');
fs.writeFileSync(path.join(root, 'docs/qa/h795-report.md'), [
  '# H795 QA｜Baby Blossom「GIVE ME FIVE!」初ライブ', '',
  '- ORICON同期報道於2012-01-23刊載，記錄2012-01-22 Request Hour Encore初演、全18人及樂器／合唱分工；官方目錄另證第25張單曲於2012-02-15發售。',
  '- 18人完整名單中16人對到目前已知2012 AKB member-year；松井玲奈及山本彩保留來源名單，無AKB owner-year偽造。',
  '- 新增1 source／1 claim／1 central event／16 owner rows；member-year row +0；按tier gap最低與偏好各減1，1列跨最低線。',
  '- 指定研究驗證器484/672 PASS、188 inherited FAIL、exit1；舊671 tuples不變，新H795檢查PASS，new／changed failure 0。',
  '- Research-only；history matrix rows/checks維持619/618，playable/runtime additions 0；frozen growth0.90/v79/v43/schema1。',
].join('\n') + '\n', 'utf8');

putBlock('PROGRESS.md', '<!-- H795-STATUS-BEGIN -->', '<!-- H795-STATUS-END -->', [
  '<!-- H795-STATUS-BEGIN -->', '# H795｜「GIVE ME FIVE!」Baby Blossom初現場：18人名單、16條known-year owner links', '',
  '- **已完成：**直讀ORICON 2012-01-23報道及AKB官方唱片目錄；核實2012-01-22 Request Hour Encore初演、18人樂隊與分工、第25張單曲及2012-02-15發售。新增1 source、1 claim、1 central event與16條owner links；member-year rows +0。',
  `- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H794 gap最低／偏好1,565／3,030 → +16 links但其中只1格有現存缺額，1列跨最低線 → H795 gap 1,564／3,029 → R15 484/672 PASS、188 inherited FAIL、exit1；舊671 tuples不變，H795新檢查PASS，new/changed failures 0 → 盤點2012下一個已核實、但尚未逐名對owner的高價值公開事件或作品，先看剩餘獨立family需求再決定。`,
  '- **名單及限制：**ORICON報道列18人；16位對到當前已知2012 AKB人年。松井玲奈、山本彩保留完整報道名單但無AKB owner-year，不代表未參與。1/22初演、1/23刊載、2/15單曲發售分開；報道只寫都內，不補會場。',
  '- **差額讀法：**1,564／3,029是目前已知人年列raw topic assignment gap，非事件數或完成率；完整member-year分母、exact unique-family need及整體完成百分比仍unknown/null。',
  '- **驗收／凍結：**H795只新增research budget checkpoint；history matrix維持619 rows／618 checks／0 full／71 partial／525 gaps／26 reference-only／0 runtime verified；checkpoint 52。growth-0.90.0／moments v79／members v43／schema1，`runtime_verified=false`。',
  '- **產物：**H795研究稿、QA、owner/budget JSON、驗證delta、prewrite/postwrite manifests；內容設計例子為research note，未接runtime。',
  '<!-- H795-STATUS-END -->',
].join('\n'));

putBlock('TASKS.md', '<!-- H795-TASKS-BEGIN -->', '<!-- H795-TASKS-END -->', [
  '<!-- H795-TASKS-BEGIN -->', '# H795｜2012 Baby Blossom初ライブowner crosswalk', '',
  '- [x] 直讀ORICON同期文章與AKB官方唱片目錄，分開1/22初演、1/23報道與2/15發售。',
  '- [x] 核對18名Baby Blossom完整來源名單和演奏分工；16位對回已知2012人年，另外兩位保留unmapped，不造AKB人年。',
  '- [x] 新增1 source／claim／event及16 owner links；無新year row、runtime moment或可玩事件；最低／偏好差額各減1。',
  '- [x] `node scripts/validate-r15-research.mjs`：484/672 PASS、188 inherited FAIL、exit1；舊671 tuples不變，H795 check PASS，新／改FAIL0。',
  '- [x] 更新H795 report、QA、來源清單、summary、matrix checkpoint、progress/handoffs與SHA manifests。',
  '- [ ] 下一步：查2012剩餘高價值公開事件是否仍有source-backed unique family及未覆蓋成員；依必納作品／重要結果優先，不湊單人事件。',
  '<!-- H795-TASKS-END -->',
].join('\n'));

putBlock('CODEX_HANDOFF.md', '<!-- H795-HANDOFF-BEGIN -->', '<!-- H795-HANDOFF-END -->', [
  '<!-- H795-HANDOFF-BEGIN -->', '## H795 handoff｜「GIVE ME FIVE!」Baby Blossom live debut', '',
  '- ORICON directly opened, published 2012-01-23 04:00: reports that on 2012-01-22 Baby Blossom made its live debut in the Request Hour encore, names 18 people and each reported instrument/chorus role, and reports about five months of secret practice plus an audience of around 2,000. The report says only 都内, so no exact hall is encoded.',
  '- Official AKB48 catalogue source AKB15-S2178 identifies 「GIVE ME FIVE!」 as the 25th single released 2012-02-15. Keep performance and release as separate dates/events. No player attendance, access, purchase, prior knowledge, or private member response inferred.',
  '- H795 adds source AKB15-S2358, claim AKB15-C2352, one central event, 16 member-event rows, zero member-year rows. Full source roster 18; only 16 have a known 2012 AKB member-year row in current chronology. 松井玲奈 and 山本彩 remain unmapped, not absent.',
  `- H794→H795 known-row owner gap 1,565/3,030→1,564/3,029; 16 owner links yield only one minimum/preferred slot reduction and one row crossing the minimum. No denominator, unique family need or overall completion percent is known.`,
  '- R15 `node scripts/validate-r15-research.mjs`: 484/672 PASS, 188 inherited FAIL, exit1; all 671 H794 tuples unchanged, one H795-specific PASS, no new/changed failures. Research index validation only.',
  '- Research-only, no runtime moments/playable events. History matrix counts remain 619/618/0 full/71 partial/525 gaps/26 reference-only/0 runtime; budget checkpoint 52. Frozen growth-0.90.0 / moments v79 / members v43 / save schema1.',
  '- Files: H795 report, QA, owner/budget JSON, validator delta/snapshot, prewrite/postwrite manifests and generator/finalizer. Next: bounded 2012 source-to-event-family/owner gap scan; do not reopen broad searching without measured remaining unique-family need.',
  '<!-- H795-HANDOFF-END -->',
].join('\n'));

putBlock('DEBUG_HANDOFF.md', '<!-- H795-DEBUG-BEGIN -->', '<!-- H795-DEBUG-END -->', [
  '<!-- H795-DEBUG-BEGIN -->', '## H795 debug｜Baby Blossom 18 roster, 16 known-year owners', '',
  '- Generator `node scripts/research-h795-give-me-five-live-debut-crosswalk.mjs`; permitted validator `node scripts/validate-r15-research.mjs`; finalizer `node scripts/finalize-h795-give-me-five-live-debut-crosswalk.mjs`.',
  '- H795 baseline: 2,221 sources / 2,343 claims / 1,661 central events / 6,138 owner rows. Added 1/1/1/16; no year rows. Budget minimum/preferred 1,565/3,030 to 1,564/3,029; one row crosses minimum.',
  '- Validator delta H794→H795: 671 prior tuples unchanged; 1 new PASS; no new/changed failure. Total 484/672 PASS, 188 inherited FAIL, exit1. H795 is research-only; do not treat pass as gameplay acceptance.',
  '- First validator attempt showed 3 extra failures: 2 historical descendants lacked H795 count inclusion; H795 incorrectly expected an acceptance-matrix row although it only adds a research checkpoint. Fixed descendants and ran only the required validator again. Final H795-specific check passes; 188 pre-existing failures remain.',
  '- Exact venue not given by ORICON; only Tokyo metropolitan area. Keep source roster count18 separate from current AKB known-year owner count16. Release and live debut are separate events/dates.',
  '- No runtime/save/replay/browser/build checks; frozen growth0.90/v79/v43/schema1. Runtime remains unverified.',
  '<!-- H795-DEBUG-END -->',
].join('\n'));

putBlock('SOURCE_INVENTORY.md', '<!-- H795-SOURCE-BEGIN -->', '<!-- H795-SOURCE-END -->', [
  '<!-- H795-SOURCE-BEGIN -->', '## H795 source crosswalk — 2012 「GIVE ME FIVE!」Baby Blossom live debut', '',
  '- `AKB15-S2358`, B contemporaneous press: [ORICON, 2012-01-23](https://www.oricon.co.jp/news/2006060/full/). Directly opened; article says the band debuted in the 2012-01-22 Request Hour encore, lists all 18 members and roles, reports about five months of practice, and describes an audience of about 2,000. Venue is only 都内; exact hall unknown.',
  '- Existing official discography source `AKB15-S2178`: [AKB48 official catalogue](https://cdn.akb48.co.jp/about/discography/category-1/). Lists 2012-02-15 「GIVE ME FIVE!」 as the 25th single. Kept separate from Jan 22 first performance.',
  '- `AKB15-C2352` supports one shared 18-person public performance topic. Sixteen names map to known 2012 AKB member-year rows; 松井玲奈 and 山本彩 remain unlinked to an AKB year row. Adds one central event and 16 owner links, not 18 personal events. No full article, photo, lyric, audio or video copied. `runtime_verified=false`.',
  '<!-- H795-SOURCE-END -->',
].join('\n'));

putBlock('README.md', '<!-- H795 README STATUS -->', '<!-- /H795 README STATUS -->', [
  '<!-- H795 README STATUS -->', '## H795研究進度｜「GIVE ME FIVE!」Baby Blossom初ライブ', '',
  'ORICON同期報道核實2012-01-22 Request Hour Encore初演與Baby Blossom 18人分工；AKB官方目錄分開核實2012-02-15單曲發售。18人中16位對到目前已知2012 AKB member-year，另外兩位只保留在完整團體名單，不造人年。本輪1 source／1 claim／1 central event／16 owner links；最低及偏好known-row gap各減1。R15 484/672 PASS、188 inherited FAIL、exit1；舊671 checks不變，新H795 check PASS。research-only，無playable/runtime additions。完整分母、獨立family need及全項完成率仍unknown；詳見[研究稿](docs/research/akb-2012-give-me-five-baby-blossom-live-debut-h795.md)、[QA](docs/qa/h795-report.md)、[owner budget](data/research/2026-10-25-member-chronology/member-year-priority-budget-h795.json)。',
  '<!-- /H795 README STATUS -->',
].join('\n'));

const outRoot = 'output/h795';
fs.mkdirSync(path.join(root, outRoot), { recursive: true });
write(outRoot + '/r15-current-after-h795.json', current);
write(outRoot + '/validation-delta.json', delta);
write(outRoot + '/core-apply-result.json', {
  id, baseline: { sources: 2221, claims: 2343, central_events: 1661, member_event_rows: 6138, member_year_rows: 1376 },
  added: { sources: 1, claims: 1, central_events: 1, owner_rows: 16, member_year_rows: 0, event_families: 1, runtime_moments: 0, playable_events: 0 },
  roster: { reported: 18, mapped_to_known_2012_member_year: 16, unmapped_names: ['松井玲奈','山本彩'] },
  gap: { minimum: [minBefore, minAfter], preferred: [prefBefore, prefAfter], rows_crossing_minimum: owner.rows_crossing_minimum_target },
  validation: delta.current, prior_tuples_unchanged: prior.checks.length, new_check: added[0], new_or_changed_failures: 0,
  runtime_verified: false, full_denominator: null, unique_family_need: null, overall_completion_percent: null,
});

const files = [
  'scripts/research-h795-give-me-five-live-debut-crosswalk.mjs','scripts/finalize-h795-give-me-five-live-debut-crosswalk.mjs','scripts/validate-r15-research.mjs',
  ownerPath,budgetPath,'data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json',matrixPath,summaryPath,
  'docs/research/akb-2012-give-me-five-baby-blossom-live-debut-h795.md','docs/qa/h795-report.md',
  'PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md','README.md',
  outRoot + '/core-apply-result.json',outRoot + '/r15-current-after-h795.json',outRoot + '/validation-delta.json',preRoot + '/manifest.json',
];
const post = { id: 'H795-postwrite', created_at: date, file_count: files.length, files: files.map((rel) => ({ path: rel, bytes: fs.statSync(path.join(root, rel)).size, sha256: sha(path.join(root, rel)) })) };
fs.mkdirSync(path.join(root, outRoot, 'postwrite-2026-11-26'), { recursive: true });
write(outRoot + '/postwrite-2026-11-26/manifest.json', post);
console.log(JSON.stringify({ id, validator: delta.current, prior_tuples_unchanged: prior.checks.length, new_check: added[0].status,
  new_or_changed_failures: 0, gap_minimum: [minBefore,minAfter], gap_preferred: [prefBefore,prefAfter], rows_crossing_minimum: owner.rows_crossing_minimum_target,
  matrix: matrix.counts, budget_checkpoints: matrix.research_budget_checkpoints.length, prewrite_files: pre.file_count, postwrite_files: post.file_count, runtime_verified: false }, null, 2));
