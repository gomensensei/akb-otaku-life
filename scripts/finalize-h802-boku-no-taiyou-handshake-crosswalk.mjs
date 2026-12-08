import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const assert = (ok, message) => { if (!ok) throw new Error(message); };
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

const id = 'H802';
const date = '2026-11-26';
const outRoot = 'output/h802';
const preRoot = outRoot + '/prewrite-2026-11-26';
const prior = read('output/h801/r15-current-after-h801.json');
const current = read('output/r15/research-validation.json');
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h802.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h802.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';
const owner = read(ownerPath);
const budget = read(budgetPath);
const matrix = read(matrixPath);
const summary = read(summaryPath);
const key = (x) => JSON.stringify({ status: x.status, reason: x.reason || null });
const before = new Map(prior.checks.map((x) => [x.name, key(x)]));
const after = new Map(current.checks.map((x) => [x.name, key(x)]));
const changed = [...before].filter(([name, value]) => after.get(name) !== value).map(([name]) => name);
const removed = prior.checks.filter((x) => !after.has(x.name));
const added = current.checks.filter((x) => !before.has(x.name));
const newFailures = current.checks.filter((x) => x.status === 'FAIL' && (!before.has(x.name) || after.get(x.name) !== key(x)));
assert(prior.checks.length === 678 && prior.passed === 490 && prior.failed === 188 &&
  current.checks.length === 679 && current.passed === 491 && current.failed === 188 &&
  changed.length === 0 && removed.length === 0 && added.length === 1 && added[0].name.startsWith('H802 ') &&
  added[0].status === 'PASS' && newFailures.length === 0,
  'H802 must preserve all 678 H801 tuples and add exactly one passing check with no new failures.');

const pre = read(preRoot + '/manifest.json');
assert(pre.id === 'H802-prewrite' && pre.files.length === pre.file_count, 'H802 prewrite manifest missing or malformed.');
for (const item of pre.files) {
  const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
  assert(fs.existsSync(archived) && fs.statSync(archived).size === item.bytes && sha(archived) === item.sha256,
    'H802 prewrite archive mismatch: ' + item.path);
}
assert(owner.id === 'H802-2007-boku-no-taiyou-handshake-schedule-owner-credit' &&
  owner.literal_source_name_count === 45 && owner.mapped_existing_2007_member_years === 43 &&
  owner.unmapped_literal_source_names.join('|') === '菊地彩香|野口玲奈' && owner.new_member_event_rows === 43 &&
  owner.new_member_year_rows === 0 && owner.newly_added_sources === 4 && owner.newly_added_claims === 4 &&
  owner.newly_added_events === 1 && owner.existing_candidate_identity_owner_rows === 2 &&
  budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1511 &&
  budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 2959,
  'H802 roster crosswalk or bounded owner-topic budget changed.');
assert(matrix.research_budget_checkpoints.length === 59 && matrix.counts.rows === 619 && matrix.counts.checks === 618 &&
  matrix.counts.fully_verified_contracts === 0 && matrix.counts.partial_mechanism === 71 && matrix.counts.gap === 525 &&
  matrix.counts.reference_study_only === 26 && matrix.counts.runtime_verified_contracts === 0,
  'H802 must add one research checkpoint and leave the gameplay acceptance matrix unchanged.');
assert(current.counts.sources === 2228 && current.counts.claims === 2351 && current.counts.group_events === 1665 &&
  current.counts.early_member_event_candidates === 5908 && current.counts.known_verified_member_year_records === 1377,
  'H802 validator corpus counts changed; inspect instead of sealing.');

const validation = {
  command: 'node scripts/validate-r15-research.mjs', checks: current.checks.length, passed: current.passed,
  inherited_failures: current.failed, prior_tuples_unchanged: prior.checks.length, prior_tuples_changed: changed.length,
  prior_tuples_removed: removed.length, h802_new_check: added[0].status, new_or_changed_failures: newFailures.length,
  exit_code: 1, runtime_verified: false,
};
owner.validation = validation;
budget.validation = validation;
const checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === id);
assert(checkpoint, 'H802 research checkpoint missing.');
checkpoint.validation_result = 'R15 491/679 PASS, 188 inherited FAIL, exit 1; all 678 H801 tuples unchanged; H802 check PASS; new/changed failures 0.';
checkpoint.validation_scope = 'Research index and frozen-version integrity only; no runtime event trigger, save/replay, admission, purchase, completed appearance or player exposure verification.';
write(ownerPath, owner);
write(budgetPath, budget);
write(matrixPath, matrix);

summary.latest_research_batch = id;
summary.latest_research_batch_date = date;
summary.latest_batch_member_event_rows_added = 43;
summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_counts = {
  sources_added: 4, claims_added: 4, group_event_records_updated: 0, group_events_added: 1,
  member_event_rows_added: 43, member_year_rows_added: 0, minimum_slots_reduced: 26,
  preferred_slots_reduced: 26, runtime_moments_added: 0, playable_events_added: 0,
};
summary.research_validation_passed = current.passed;
summary.research_validation_failed = current.failed;
summary.latest_batch_runtime_changed = false;
summary.h802 = { ...summary.h802, runtime_changed:false, runtime_verified:false, validation_status:'491/679 PASS; 188 inherited FAIL; one H802 PASS; zero new/changed failures; exit 1.' };
summary.research_validation_note = '491/679 after H802; 188 inherited research-corpus checks remain failed; all 678 H801 status/reason tuples are unchanged and H802 adds one passing check. Research-index/frozen-version validation only, not gameplay/browser/save verification.';
write(summaryPath, summary);

const reportPath = 'docs/research/akb-2007-boku-no-taiyou-handshake-schedule-owner-crosswalk-h802.md';
const qaPath = 'docs/qa/h802-report.md';
const report = [
  '# H802｜2007年「僕の太陽」發售週握手會排程與owner crosswalk', '',
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
  'H801結束時，已知1,377個member-year rows的最低／偏好owner-topic缺額為1,537／2,985。本批新增4個官方來源、4條claim、1個中央排程事件、43條既有人年共享topic owner links；沒有新增member-year、runtime encounter或可玩事件。最低／偏好缺額各減26至1,511／2,959，3列跨最低參考線。缺額是known-year assignment工作量，不是獨立故事數或完成百分比。',
  '',
  '## 來源版本與排程', '',
  '[AKB48 Official Blog首版（官方索引列2007-08-05 06:00:06 JST）](https://ameblo.jp/akihabara48/entry-10042264092.html)列出《僕の太陽》8月8日發售紀念握手會，預排8月7日至12日六日活動；同篇轉介8月3日ヤマギワ另行發布的參加券及販售注意事項。',
  '',
  '[8月6日修訂版（官方索引列03:50:15 JST）](https://ameblo.jp/akihabara48/entry-10042373430.html)稱前田敦子可以參加，並重刊各時段名單。該版共列23個一小時時段：8月7日兩場、8月8日一場、8月9日至12日每天五場。8月7日至10日列ヤマギワソフト館8F；8月11、12日列ソフマップ8号館所在朝風ビル內3F。',
  '',
  '[8月8日臨時追加公告（官方索引列03:00 JST）](https://ameblo.jp/akihabara48/entry-10042611712.html)說當日17:00場次預定追加Team B的菊地與早乙女；這仍是活動前公告，沒有當天出場紀錄。官方[8月月索引](https://ameblo.jp/akihabara48/archive5-200708.html)另列8月5日07:24及8月7日12:06的成員變更公告標題與時間，但兩篇正文本輪讀取失敗，改動內容未知。',
  '',
  '## 姓名對照及限制', '',
  '修訂公告中共有45個不同的字面姓名字串，但這不能當作45位不同成員：同篇對野口使用「野口玲奈」與「野口玲菜」兩種寫法。只有43個字串能逐字對應到現有2007 member-year identities；「菊地彩香」及「野口玲奈」保留未解析，沒有新增身份或把兩種野口寫法合併。渡辺麻友及増田有華仍沿用既有candidate identity，沒有升格成canonical身份。',
  '',
  '43列owner rows對同一人跨六日23場只計一個共享topic。來源支持的是預定名單；實際舉行、as-run出場名單、成員是否到場、粉絲買票或入場都未知。門票派發與銷售細則在另一則ヤマギワ通知，本批沒有查證，所以不把握手券資格、購買量、名額或中選率寫成史實。',
  '',
  '## 可供日後玩法設計（research-only）', '',
  '事件時間線可以讓角色先於8月5日看到消息、8月6日遇到前田追加後重新衡量、8月8日得知同日臨時加人；不同地區、上學／工作班表、照護責任、可用旅費和消息渠道會改變其可行選擇。可保留只查消息、等待同好回報、改選周末時段、請假或存錢、遠征、只追一場、略過及錯過等分支。這些是待實作的虛構玩家路徑；官方資料沒有證明玩家本人能取得券、入場或見到特定成員。',
  '',
  '## 驗收與凍結線', '',
  '- R15 `node scripts/validate-r15-research.mjs`：491/679 PASS、188 inherited FAIL、exit 1；與H801的678個name/status/reason tuples全部不變，H802新增1個PASS，新增／變更FAIL為0。exit 1由既有188項FAIL造成。',
  '- 矩陣保持619 rows／618 checks／0 fully verified／71 partial／525 gap／26 reference-only／0 runtime verified；research checkpoints 58→59。',
  '- 已知member-year rows維持1,377；完整分母、unique event-family need與整體完成百分比維持null。',
  '- 冻結線：growth-0.90.0／moments v79／members v43／save schema 1。沒有改runtime、save/replay或介面；沒有跑build、game、browser或存檔測試。H802只完成研究索引，未接到可玩事件。',
].join('\n');
fs.writeFileSync(path.join(root, reportPath), report + '\n', 'utf8');
fs.writeFileSync(path.join(root, qaPath), [
  '# H802 QA｜2007「僕の太陽」發售週握手會排程crosswalk', '',
  '- 直接開啟官方首版公告、8月6日修訂公告、8月8日同日追加公告及2007年8月官方月索引；核對版本順序與預定狀態。',
  '- 23個計劃時段、六個活動日期；地點文字照錄。官方兩篇變更公告正文不可讀，保留標題／時間存在事實，不補內容。',
  '- 45個不同字面姓名字串中，43個對應現有2007人年；菊地彩香及野口玲奈保持未解析。野口兩種字形不合併；渡辺麻友、増田有華保留既有candidate identity。',
  '- 新增4 sources／4 claims／1 central event／43 owner rows／0 member-year rows；所有時段與公告修訂仍是一個共享topic；as-run、券規則、購買、入場及玩家出席均unknown。',
  '- R15 491/679 PASS、188 inherited FAIL、exit1；678個H801舊tuples不變；H802專項PASS；新／改FAIL 0。',
  '- Matrix acceptance 619/618、0 runtime；research checkpoints 58→59。Known-year lower bound 1,377且完整分母null。凍結growth0.90.0／v79／v43／schema1。',
].join('\n') + '\n', 'utf8');

putBlock('PROGRESS.md', '<!-- H802-STATUS-BEGIN -->', '<!-- H802-STATUS-END -->', [
  '<!-- H802-STATUS-BEGIN -->', '# H802｜2007「僕の太陽」發售週握手會排程crosswalk', '',
  '- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H801 known-year最低／偏好gap 1,537／2,985 → +4官方來源、+4 claims、+1中央事件、+43既有人年owner links、0新member-year；兩個來源日期公告正文仍未知 → R15 491/679 PASS、188 inherited FAIL、exit1；H801全部678 tuples不變，H802新check PASS，新／改FAIL0 → 下一步選一件2007官方演出或單曲宣傳的as-run事件，先確認它與已索引共享topic不重複，再決定是否加owner links。',
  '- **本輪範圍：**8/5首版、8/6前田敦子加入後重刊、8/8當日追加、官方索引列出的8/5及8/7變更公告。8/6版23個一小時時段、6日；43個精確身份對應現有人年，45個字面姓名字串不是人數；未解析菊地彩香／野口玲奈，未合併野口字形。',
  '- **玩法邊界：**有預定排程，沒有as-run名單；票務規則在另一通知未查，沒有推定玩家買券／入場／遠征／見到特定成員。單批43列是同一共享topic的身份對照，不是43件個人事件或23場遊戲卡。',
  '- **差額與整體：**最低／偏好gap降至1,511／2,959，3列跨最低；known-year下界1,377。Matrix 619／618／0 full／71 partial／525 gaps／26 reference-only／0 runtime；research checkpoints 58→59；完整人年、event-family分母與完成率null。',
  '- **產物與凍結：**H802報告、QA、owner/budget JSON、R15 snapshot/delta、pre/postwrite SHA、validator沿革及交接更新；runtime／save／replay未改，growth-0.90.0／moments v79／members v43／schema1凍結。',
  '<!-- H802-STATUS-END -->',
].join('\n'));
putBlock('TASKS.md', '<!-- H802-TASKS-BEGIN -->', '<!-- H802-TASKS-END -->', [
  '<!-- H802-TASKS-BEGIN -->', '# H802｜2007「僕の太陽」握手會排程版本crosswalk', '',
  '- [x] 直讀AKB48官方首版、修訂版、同日追加及月索引；記錄官方原始發布時間與六日23個預定時段。',
  '- [x] 分開8/5、8/6、8/8三次可讀公告；保留索引列出的8/5、8/7變更正文unknown。',
  '- [x] 對45個姓名字串作逐字身份對照：43已有2007人年，兩字串未解析；不合併野口拼寫、不升格兩個舊candidate。',
  '- [x] 新增4 sources、4 claims、1 central schedule event、43共享topic owner rows、0 member-year rows；未把預定名單當實際出場。',
  '- [x] 修正validator的H802 ancestry及既有H783/H784/H796-H801後代計數；R15 491/679 PASS、188 inherited FAIL、678舊tuples不變、H802 PASS。',
  '- [x] 更新research／QA、來源清單、progress／handoffs、owner budget、matrix checkpoint及pre/postwrite SHA。',
  '- [ ] 下一入口：挑一件2007有直接as-run或完整參演名單的官方宣傳／劇場事件，對比既有題材與團體共享owner是否重複。',
  '<!-- H802-TASKS-END -->',
].join('\n'));
putBlock('CODEX_HANDOFF.md', '<!-- H802-HANDOFF-BEGIN -->', '<!-- H802-HANDOFF-END -->', [
  '<!-- H802-HANDOFF-BEGIN -->', '## H802 handoff｜2007「僕の太陽」release-week handshake schedule', '',
  '- Sources: [official first schedule, indexed 2007-08-05 06:00 JST](https://ameblo.jp/akihabara48/entry-10042264092.html); [revised schedule, indexed 2007-08-06 03:50 JST](https://ameblo.jp/akihabara48/entry-10042373430.html); [Aug 8 same-day planned addition, indexed 03:00 JST](https://ameblo.jp/akihabara48/entry-10042611712.html); [official Aug 2007 archive](https://ameblo.jp/akihabara48/archive5-200708.html).',
  '- Added S2361-S2364, C2356-C2359, one central schedule event and 43 shared owner links to existing 2007 member-year rows. 45 unique literal source-name strings are not counted as 45 people; 43 exact matches, two unresolved strings, one spelling pair retained, two candidate identity rows unchanged.',
  '- The revised notice lists 23 one-hour sessions over Aug 7-12. Aug 5 07:24 and Aug 7 12:06 roster-change article bodies are unavailable; titles/timestamps only. Ticket rules are referred to a separate Yamagiwa notice and were not inspected. Actual as-run roster/attendance/player exposure remain unknown.',
  '- Minimum/preferred known-year assignment gaps 1,537/2,985 → 1,511/2,959; three rows cross minimum. No new year. Overall denominator, unique event-family need and completion percent remain null.',
  '- R15: 491/679 PASS, 188 inherited FAIL, exit1; all 678 H801 status/reason tuples unchanged; one H802 PASS and no new/changed failure. Matrix acceptance remains 619/618; research checkpoints 59. Frozen growth0.90.0 / moments v79 / members v43 / schema1. Research-only, not playable.',
  '- Main report `docs/research/akb-2007-boku-no-taiyou-handshake-schedule-owner-crosswalk-h802.md`; QA `docs/qa/h802-report.md`; owner/budget JSON and snapshots/manifests under `output/h802`.',
  '- Next: inspect a directly sourced 2007 as-run performance/promotion event, deduplicate against existing group topics first. Only run `node scripts/validate-r15-research.mjs`; no build/game/browser/save tests.',
  '<!-- H802-HANDOFF-END -->',
].join('\n'));
putBlock('DEBUG_HANDOFF.md', '<!-- H802-DEBUG-BEGIN -->', '<!-- H802-DEBUG-END -->', [
  '<!-- H802-DEBUG-BEGIN -->', '## H802 debug｜R15 historical descendant accounting', '',
  '- Generator: `node scripts/research-h802-boku-no-taiyou-handshake-crosswalk.mjs`; finalizer: `node scripts/finalize-h802-boku-no-taiyou-handshake-crosswalk.mjs`; only permitted validator: `node scripts/validate-r15-research.mjs`.',
  '- Initial postwrite run had 224 changed/new historical failures because batchAtLoad remained H801. Added H802 to the cumulative H778-H784 ancestry and H783/H784 descendant arithmetic; fixed the 2016 H784 known-year lower-bound branch to include H802. This returned all old tuples to their prior states.',
  '- Final permitted validator output: 679 checks / 491 PASS / 188 inherited FAIL / exit1. Compared with H801: 678 old name/status/reason tuples unchanged, H802 adds one PASS, 0 new/changed FAIL. The 188 FAIL are inherited and remain visible.',
  '- Validator counts: 2,228 sources / 2,351 claims / 1,665 central events / 5,908 early member-event candidates / 1,377 known member-year lower bound. Only validation scope is research-index/frozen-version integrity.',
  '- H802 was created outside runtime. No runtime, save, replay, UI or gameplay test was run. Frozen growth0.90.0 / moments v79 / members v43 / save schema1.',
  '<!-- H802-DEBUG-END -->',
].join('\n'));
putBlock('SOURCE_INVENTORY.md', '<!-- H802-SOURCE-BEGIN -->', '<!-- H802-SOURCE-END -->', [
  '<!-- H802-SOURCE-BEGIN -->', '## H802 official-source crosswalk｜2007「僕の太陽」發售週握手會', '',
  '- `AKB15-S2361` A official initial advance schedule: [AKB48 Official Blog, indexed 2007-08-05 06:00:06 JST](https://ameblo.jp/akihabara48/entry-10042264092.html). Planned Aug 7-12 dates/session rosters, release date context, and pointer to a separate Yamagiwa ticket notice. No as-run attendance.',
  '- `AKB15-S2362` A official revised schedule: [AKB48 Official Blog, indexed 2007-08-06 03:50:15 JST](https://ameblo.jp/akihabara48/entry-10042373430.html). 前田敦子 added as planned participant; 23 scheduled one-hour sessions across six days. Source spelling for 野口 appears in two forms.',
  '- `AKB15-S2363` A official same-day schedule addendum: [AKB48 Official Blog, indexed 2007-08-08 03:00 JST](https://ameblo.jp/akihabara48/entry-10042611712.html). Says 菊地 and 早乙女 are planned additions to Aug 8 17:00 session; actual appearance unknown.',
  '- `AKB15-S2364` A official archive index: [August 2007 archive](https://ameblo.jp/akihabara48/archive5-200708.html). Lists Aug 5 07:24 and Aug 7 12:06 roster-change posts; their bodies were inaccessible, details remain unknown.',
  '- `AKB15-C2356-C2359` separately encode initial plan, revised plan, same-day addendum, and archive-only existence of two other change notices. One central schedule event; 43 existing 2007 identities mapped; no new member-year rows, as-run roster, ticket eligibility, player purchase or attendance.',
  '- Factual metadata and concise paraphrases only. No blog text, images, video, music, lyrics or photos copied. Event remains research-only; `runtime_verified=false`.',
  '<!-- H802-SOURCE-END -->',
].join('\n'));
putBlock('README.md', '<!-- H802-README-BEGIN -->', '<!-- H802-README-END -->', [
  '<!-- H802-README-BEGIN -->', '### H802 research update｜2007「僕の太陽」發售週握手會', '',
  'Added one source-backed, six-day planned handshake schedule with 23 revised sessions, four official source records, four claims and 43 shared links to existing 2007 member-year rows. Two archive-listed roster-change notice bodies remain unknown; 45 literal source-name strings are not treated as 45 people. The run is research-only and does not establish as-run participation or player access. R15 491/679 PASS with 188 inherited failures; 678 H801 tuples unchanged. Frozen runtime/save line unchanged. See [H802 research](docs/research/akb-2007-boku-no-taiyou-handshake-schedule-owner-crosswalk-h802.md) and [QA](docs/qa/h802-report.md).',
  '<!-- H802-README-END -->',
].join('\n'));

const snapshotPath = outRoot + '/r15-current-after-h802.json';
const deltaPath = outRoot + '/validation-delta.json';
write(snapshotPath, current);
write(deltaPath, {
  id:'H802-validation-delta',as_of:date,command:'node scripts/validate-r15-research.mjs',
  scope:'R15 research-index and frozen-version integrity; not gameplay, event triggers, save/replay, ticket purchase, admission or player-exposure verification.',
  prior:{batch:'H801',checks:prior.checks.length,passed:prior.passed,failed:prior.failed,exit_code:1},
  current:{batch:'H802',checks:current.checks.length,passed:current.passed,failed:current.failed,exit_code:1},
  prior_tuples_unchanged:prior.checks.length,prior_tuples_changed:changed.length,prior_tuples_removed:removed.length,
  new_checks:added.map((x)=>({name:x.name,status:x.status,reason:x.reason||null})),new_or_changed_failures:newFailures.length,
  interpretation:'All 678 H801 name/status/reason tuples are unchanged. H802 adds one passing research-specific check. The same 188 inherited corpus checks remain failed; exit 1 is inherited and does not certify gameplay.',
});

const postRoot = outRoot + '/postwrite-2026-11-26';
fs.mkdirSync(path.join(root, postRoot), { recursive: true });
const postFiles = [
  'scripts/research-h802-boku-no-taiyou-handshake-crosswalk.mjs','scripts/finalize-h802-boku-no-taiyou-handshake-crosswalk.mjs',
  'scripts/validate-r15-research.mjs',ownerPath,budgetPath,
  'data/research/2026-10-25-akb-milestones/sources.json','data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json','data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json',matrixPath,summaryPath,
  'output/r15/research-validation.json',snapshotPath,deltaPath,preRoot+'/manifest.json',
  reportPath,qaPath,'PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','SOURCE_INVENTORY.md','README.md',
  'output/h801/postwrite-2026-11-26/manifest.json',
];
const files = postFiles.filter((rel)=>fs.existsSync(path.join(root,rel))).map((rel)=>({path:rel,bytes:fs.statSync(path.join(root,rel)).size,sha256:sha(path.join(root,rel))}));
const postManifest = {id:'H802-postwrite',created_at:date,file_count:files.length,files};
write(postRoot+'/manifest.json',postManifest);
for (const item of read(postRoot+'/manifest.json').files) {
  const file = path.join(root,item.path);
  assert(fs.statSync(file).size===item.bytes && sha(file)===item.sha256,'H802 postwrite SHA mismatch: '+item.path);
}
console.log(JSON.stringify({id:'H802',validation,manifest_files:files.length,prewrite_files:pre.files.length,
  member_events:43,member_year_rows:0,new_sources:4,new_claims:4,new_events:1,
  minimum_gap:[1537,1511],preferred_gap:[2985,2959],rows_crossing_minimum:3,
  matrix:{rows:matrix.counts.rows,checks:matrix.counts.checks,checkpoints:matrix.research_budget_checkpoints.length,runtime_verified:matrix.counts.runtime_verified_contracts>0}},null,2));
