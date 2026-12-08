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

const id = 'H800';
const date = '2026-11-26';
const outRoot = 'output/h800';
const preRoot = outRoot + '/prewrite-2026-11-26';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h800.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h800.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const prior = read('output/h799/r15-current-after-h799.json');
const current = read('output/r15/research-validation.json');
const owner = read(ownerPath);
const budget = read(budgetPath);
const matrix = read(matrixPath);
const summary = read('output/r15-summary.json');
const pre = read(preRoot + '/manifest.json');
const key = (x) => JSON.stringify({ status: x.status, reason: x.reason || null });
const before = new Map(prior.checks.map((x) => [x.name, key(x)]));
const after = new Map(current.checks.map((x) => [x.name, key(x)]));
const changed = [...before].filter(([name, value]) => after.get(name) !== value).map(([name]) => name);
const removed = prior.checks.filter((x) => !after.has(x.name));
const added = current.checks.filter((x) => !before.has(x.name));
const newFailures = current.checks.filter((x) => x.status === 'FAIL' && (!before.has(x.name) || after.get(x.name) !== key(x)));
assert(prior.checks.length === 676 && prior.passed === 488 && prior.failed === 188 && current.checks.length === 677 && current.passed === 489 && current.failed === 188 &&
  changed.length === 0 && removed.length === 0 && added.length === 1 && added[0].name.startsWith('H800 ') && added[0].status === 'PASS' && newFailures.length === 0,
  'H800 must preserve all 676 H799 tuples and add exactly one passing research check.');
assert(pre.id === 'H800-prewrite' && pre.files.length === pre.file_count, 'H800 prewrite manifest is missing or malformed.');
for (const item of pre.files) {
  const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
  assert(fs.existsSync(archived) && sha(archived) === item.sha256, 'H800 prewrite SHA mismatch: ' + item.path);
}
const preSummary = JSON.parse(fs.readFileSync(path.join(root, preRoot, 'output__r15-summary.json'), 'utf8'));
assert(preSummary.latest_research_batch === 'H799', 'H800 prewrite summary must retain the H799 baseline.');
assert(matrix.counts.rows === 619 && matrix.counts.checks === 618 && matrix.counts.fully_verified_contracts === 0 &&
  matrix.counts.partial_mechanism === 71 && matrix.counts.gap === 525 && matrix.counts.reference_study_only === 26 &&
  matrix.counts.runtime_verified_contracts === 0 && matrix.research_budget_checkpoints.length === 57,
  'H800 must add only its research checkpoint and preserve gameplay acceptance counts.');
assert(owner.id === 'H800-2019-jiwaru-days-release-owner-credit' && owner.full_official_selection_roster_count === 22 &&
  owner.new_member_event_rows === 16 && owner.new_member_year_rows === 0 && owner.canonical_identity_owner_rows === 16 &&
  owner.existing_candidate_identity_owner_rows === 0 && owner.minimum_assignment_slot_reduction === 5 &&
  owner.preferred_assignment_slot_reduction === 7 && owner.rows_crossing_minimum_target === 4 &&
  budget.known_member_year_rows.minimum_topic_assignment_slots_remaining === 1538 &&
  budget.known_member_year_rows.preferred_topic_assignment_slots_remaining === 2996,
  'H800 owner crosswalk or measured budget changed.');

const validation = {
  command: 'node scripts/validate-r15-research.mjs', checks: current.checks.length, passed: current.passed,
  inherited_failures: current.failed, prior_tuples_unchanged: prior.checks.length, h800_new_check: added[0].status,
  new_or_changed_failures: 0, exit_code: 1, runtime_verified: false,
};
owner.validation = validation;
budget.validation = validation;
const checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === id);
assert(checkpoint, 'H800 research checkpoint missing.');
checkpoint.validation_result = 'R15 489/677 PASS, 188 inherited FAIL, exit 1; all 676 H799 tuples unchanged; H800 check PASS; new/changed failures 0.';
checkpoint.validation_scope = 'Research-index and frozen-version validation only; no runtime, event trigger, save/replay, purchase or player exposure verification.';
write(ownerPath, owner);
write(budgetPath, budget);
write(matrixPath, matrix);

summary.date = date;
summary.latest_research_batch = id;
summary.latest_research_batch_date = date;
summary.latest_batch_member_event_rows_added = 16;
summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_counts = {
  sources_added: 0, claims_added: 0, group_event_records_updated: 1, group_events_added: 0,
  member_event_rows_added: 16, member_year_rows_added: 0, minimum_slots_reduced: 5,
  preferred_slots_reduced: 7, runtime_moments_added: 0, playable_events_added: 0,
};
summary.h800 = {
  ...summary.h800, member_event_rows_added: 16, member_year_rows_added: 0, sources_added: 0, claims_added: 0,
  central_events_added: 0, event_families_reused: 1, minimum_assignment_slots_reduced: 5,
  preferred_assignment_slots_reduced: 7, rows_crossing_minimum: 4,
  minimum_assignment_gap_before_after: [1543, 1538], preferred_assignment_gap_before_after: [3003, 2996],
  runtime_moments_added: 0, playable_events_added: 0, runtime_changed: false, runtime_verified: false,
  complete_member_year_denominator: null, unique_event_family_need: null, overall_completion_percent: null, validation,
};
summary.research_validation_note = '489/677 after H800; 188 inherited research-corpus checks remain failed; H799 prior tuples unchanged. Research index/frozen-version validation only, not gameplay or browser verification.';
write('output/r15-summary.json', summary);

const reportPath = 'docs/research/akb-2019-jiwaru-days-release-owner-crosswalk-h800.md';
const qaPath = 'docs/qa/h800-report.md';
const report = [
  '# H800｜「ジワるDAYS」發售日與22人選拔名單owner crosswalk', '',
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
  'H799結束時，已知人年最低／偏好owner-topic assignment gap為1,543／3,003。本批重用既有2019-03-13「ジワるDAYS」55th single發售事件，以及AKB48官方唱片目錄和官方Team 8通知，將22人官方選拔名單中的16個既有AKB member-year identity連到發售日共享topic。新增16條owner rows、0 member-year／source／claim／中央event／event family；最低／偏好gap分別減5／7至1,538／2,996，4列跨過最低線。',
  '',
  '## 官方名單、日期與分群範圍', '',
  '[AKB48 Team 8官方2019-02-26通知](https://www.akb48team8.jp/news/list/20190226-334635534974792.php)明列「ジワるDAYS」MV公開、3月13日發售、22名選拔名單，並指出坂口渚沙、岡部麟、小栗有以、下尾みう四名Team 8成員入選；通知亦說明這是指原莉乃參加AKB48的最後一張單曲。既有官方目錄AKB15-S134支持55th單曲及指原卒業楽曲「私だってアイドル！」的目錄資料。本批使用既有來源與claims，沒有複製歌曲、MV、照片或完整歌詞。',
  '',
  '中央事件保留完整22名官方選拔名單。現有member-year資料中只有16個身份能唯一映射到2019 AKB member-year，故本批只為這16人增加共享owner links；另外六個沒有既有AKB人年ID的名字仍保留在官方名單，不補造AKB身份或人年。16人全部是已存在canonical identity，且已各自連到2月26日較早的選拔／MV公開topic。',
  '',
  '## 日期分離與遊戲遭遇備忘（research-only）', '',
  '本批的發售日topic是2019-03-13；2月26日選拔／MV公開及6月17日上半期榜單是不同日期、不同玩家接觸機會，沿用各自已有topic，不把三件事壓成一個無差別新聞。發售日可以作「在地媒體、唱片店、朋友談話或其他可取得來源得知新單曲」的玩家遭遇；零用錢、家庭支出、通勤地域、學生／工作班表、當時是否已入坑和聽歌管道，影響會不會注意、延後、只聽不買、把預算留給生活、或略過。以上分支是虛構玩家遭遇，不是史實中的共同粉絲反應。',
  '',
  '官方目錄與公告不證明任何一位玩家買了CD、看過MV或知道選拔消息，也不證明所有地區同時有相同實體供貨。沒有把購買額當成好感、成員私人回應或成功條件。本批仍是research-only，沒有新增runtime trigger或可玩事件。',
  '',
  '## 驗收與整體進度口徑', '',
  '- H800：新增0 source、0 claim、0 central event、16 member-event owner rows、0 member-year rows；重用既有發售事件。官方完整selection roster 22，已知2019 AKB member-year映射16。',
  '- `node scripts/validate-r15-research.mjs`：489/677 PASS、188 inherited FAIL、exit 1。與H799快照相比，676個舊name/status/reason tuple全部不變；唯一新H800專項check PASS；新增／變更FAIL為0。exit 1來自既有188項FAIL。',
  '- Matrix維持619 rows／618 checks／0 fully verified／71 partial／525 gap／26 reference-only／0 runtime verified；research checkpoints 56→57，沒有新增acceptance row。',
  '- 已知1,376條member-year row的最低／偏好assignment gap現為1,538／2,996。這是owner-topic assignment缺額，不是distinct event數或全遊戲完成率；完整member-year分母、unique event-family need和overall completion仍null。',
  '- 凍結growth-0.90.0／moments v79／members v43／save schema 1；未改runtime、存檔、replay或可玩事件，未跑build／game／browser驗收。',
].join('\n');
fs.writeFileSync(path.join(root, reportPath), report + '\n', 'utf8');
fs.writeFileSync(path.join(root, qaPath), [
  '# H800 QA｜「ジワるDAYS」發售日owner crosswalk', '',
  '- 直接重開AKB48 Team 8官方2019-02-26通知；確認3/13發售、22名選拔名單、四名Team 8入選者及指原莉乃最後單曲參與資訊。',
  '- 22名官方roster保留於中央事件；16個已存在AKB canonical identity映射到已知2019人年。所有16人已連到較早的選拔／MV公開topic；新topic只代表不同日期的發售日。',
  '- 新增16條shared owner rows；source／claim／central event／member-year／new event family新增均0；官方來源和claims均重用。',
  '- 最低／偏好assignment gap：1,543／3,003→1,538／2,996；4列跨最低線。',
  '- `node scripts/validate-r15-research.mjs`：489/677 PASS、188 inherited FAIL、exit1；676個H799舊tuples不變；新增H800 check PASS，新／改FAIL 0。',
  '- Matrix acceptance維持619/618，checkpoint 56→57；0 runtime/playable additions。Frozen growth0.90/v79/v43/schema1。',
].join('\n') + '\n', 'utf8');

putBlock('PROGRESS.md', '<!-- H800-STATUS-BEGIN -->', '<!-- H800-STATUS-END -->', [
  '<!-- H800-STATUS-BEGIN -->', '# H800｜「ジワるDAYS」2019發售日owner crosswalk', '',
  '- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H799最低／偏好known-year gap 1,543／3,003 → 重用既有發售event，新增16條owner links，source／claim／中央event／人年／runtime皆0 → R15 489/677 PASS、188 inherited FAIL、exit1；H799全部676個tuple不變，H800新check PASS，新／改FAIL0 → 下一步按全年mandatory catalogue對照重複topic，不把單曲公告、MV、發售、榜單重複視為同一個或四個必然獨立故事；每個玩家可接觸的具體選擇才決定event family。',
  '- **已核實範圍：**AKB48 Team 8官方通知列「ジワるDAYS」3/13發售、22名選拔及四名Team 8成員；16名對到既有AKB canonical 2019人年。其餘六名仍留在中央來源名單，沒有造AKB人年。',
  '- **差額：**最低／偏好assignment gap 1,543／3,003→1,538／2,996；4列跨最低線。已知1,376人年列；完整分母、unique family need及overall completion仍null。',
  '- **整體口徑／凍結：**matrix 619／618／0 full／71 partial／525 gap／26 reference-only／0 runtime；checkpoint 56→57。H800 research-only；growth-0.90.0／moments v79／members v43／schema1凍結。',
  '- **產物：**H800研究稿／QA／owner及budget JSON／generator與finalizer／R15 snapshot與delta／prewrite及postwrite SHA已更新。',
  '<!-- H800-STATUS-END -->',
].join('\n'));
putBlock('TASKS.md', '<!-- H800-TASKS-BEGIN -->', '<!-- H800-TASKS-END -->', [
  '<!-- H800-TASKS-BEGIN -->', '# H800｜「ジワるDAYS」2019發售日crosswalk', '',
  '- [x] 直讀AKB48 Team 8官方2019-02-26通知；核對3/13發售、完整22人選拔名單及四名Team 8成員。',
  '- [x] 將16個既有AKB canonical identity對到已知2019人年；保留其他六個來源姓名於中央名單但不造AKB身份。',
  '- [x] 新增16條發售日共享topic owner links，與2/26選拔／MV公告和6/17榜單分開；新增source／claim／中央event／人年／family均0。',
  '- [x] 最低／偏好gap 1,543／3,003→1,538／2,996，4列跨最低線；R15 489/677 PASS、188 inherited FAIL、676舊tuple不變、新check PASS。',
  '- [x] 更新H800研究／QA、matrix checkpoint、summary、progress/handoffs/source inventory及pre/postwrite SHA。',
  '- [ ] 下一步：用來源關係與已存在topic group去重必納作品事件，優先可以形成不同接觸路徑的日期，不按每首歌的發布／MV／榜單機械倍增事件數。',
  '<!-- H800-TASKS-END -->',
].join('\n'));
putBlock('CODEX_HANDOFF.md', '<!-- H800-HANDOFF-BEGIN -->', '<!-- H800-HANDOFF-END -->', [
  '<!-- H800-HANDOFF-BEGIN -->', '## H800 handoff｜「ジワるDAYS」3月13日發售日與owner links', '',
  '- Reopened the [AKB48 Team 8 official notice, 2019-02-26](https://www.akb48team8.jp/news/list/20190226-334635534974792.php). It states the 55th single was due for 2019-03-13, names all 22 selected members, identifies four Team 8 selections, and describes this as 指原莉乃’s last AKB48 single participation. Existing AKB15-S134 official discography record and claims are reused.',
  '- The central event keeps its full 22-name roster. Sixteen existing AKB member-year IDs uniquely map to source names and have 2019 year rows; six names without existing AKB year IDs remain unassigned. Add 16 shared release-day owner rows to `akb-2019-55th-jiwaru-days-release`; no sources, claims, central events, years, or event families added. Earlier Feb 26 MV/selection and June 17 chart topics remain separately dated.',
  '- Known minimum/preferred owner gaps: 1,543/3,003 → 1,538/2,996; four rows cross minimum. R15: 489/677 PASS, 188 inherited FAIL, exit1; all 676 H799 tuples unchanged; H800 adds one PASS, no new/changed failures.',
  '- Matrix acceptance remains 619/618/0 full/71 partial/525 gap/26 reference-only/0 runtime; research checkpoints 57. Full member-year denominator, unique event-family need and overall completion remain null. Frozen growth-0.90.0 / moments v79 / members v43 / schema1.',
  '- Files: report `docs/research/akb-2019-jiwaru-days-release-owner-crosswalk-h800.md`, QA `docs/qa/h800-report.md`, owner/budget JSON, generator/finalizer, validation delta/snapshot, and prewrite/postwrite manifests. Research-only; no runtime purchase trigger.',
  '<!-- H800-HANDOFF-END -->',
].join('\n'));
putBlock('DEBUG_HANDOFF.md', '<!-- H800-DEBUG-BEGIN -->', '<!-- H800-DEBUG-END -->', [
  '<!-- H800-DEBUG-BEGIN -->', '## H800 debug｜「ジワるDAYS」 release-owner delta', '',
  '- Generator: `node scripts/research-h800-jiwaru-days-release-owner-crosswalk.mjs`; permitted validator: `node scripts/validate-r15-research.mjs`; finalizer: `node scripts/finalize-h800-jiwaru-days-release-owner-crosswalk.mjs`.',
  '- The central event preserves 22 official selection names but only 16 existing AKB member IDs. IDs were mapped by existing identity names, not array position; all 16 have 2019 year rows and prior H444 MV/selection topic owners. The release-day topic is separately dated 2019-03-13.',
  '- Final R15: 489/677 PASS, 188 inherited FAIL, exit1. Versus H799, all 676 prior name/status/reason tuples unchanged; H800 adds one PASS, new/changed failures0. Keep the 188 inherited failures visible.',
  '- Added 16 owner rows; zero new sources/claims/events/years/runtime. Minimum/preferred gap reductions5/7, four rows cross the minimum. Matrix checkpoints 56→57 only; no gameplay/save/replay/browser/build tests.',
  '<!-- H800-DEBUG-END -->',
].join('\n'));
putBlock('SOURCE_INVENTORY.md', '<!-- H800-SOURCE-BEGIN -->', '<!-- H800-SOURCE-END -->', [
  '<!-- H800-SOURCE-BEGIN -->', '## H800 source crosswalk｜2019「ジワるDAYS」發售及選拔名單', '',
  '- Existing official source AKB15-S1831, directly reopened: [AKB48 Team 8 official notice, 2019-02-26](https://www.akb48team8.jp/news/list/20190226-334635534974792.php). It gives 2019-03-13 as the 55th single release date, lists 22 selection members and identifies four Team 8 members; it describes the single as 指原莉乃’s last AKB48 participation.',
  '- Existing official discography source AKB15-S134 and claims AKB15-C139/C1894 are reused. Official central roster remains 22 names; owner crosswalk limited to 16 source-named identities with existing 2019 AKB member-year rows.',
  '- H800 adds one separate 2019-03-13 release-day topic for those 16 identities. The Feb 26 MV/selection topic and June 17 chart publication remain separate; no new sources/claims/event or copied music/video/photo/text.',
  '<!-- H800-SOURCE-END -->',
].join('\n'));
putBlock('README.md', '<!-- H800 README STATUS -->', '<!-- /H800 README STATUS -->', [
  '<!-- H800 README STATUS -->', '## H800研究進度｜「ジワるDAYS」發售日', '',
  '重開AKB48 Team 8官方2019-02-26通知：列出「ジワるDAYS」3/13發售及22名選拔名單；本輪沿用既有事件及來源，16個既有AKB canonical人年新增發售日shared owner topic。最低／偏好known-row gap 1,543／3,003→1,538／2,996；R15 489/677 PASS，188 inherited FAIL，H799舊676 tuples全不變。Research-only，0 runtime/playable additions；matrix 619/618，checkpoint57。完整分母與整體完成率仍unknown；見docs/research/akb-2019-jiwaru-days-release-owner-crosswalk-h800.md及docs/qa/h800-report.md。',
  '<!-- /H800 README STATUS -->',
].join('\n'));

write(outRoot + '/r15-current-after-h800.json', current);
write(outRoot + '/validation-delta.json', {
  id: 'H800-validation-delta', as_of: date, command: 'node scripts/validate-r15-research.mjs',
  scope: 'R15 research-index and frozen-version integrity; not gameplay, event triggers, save/replay, purchase or player-exposure verification.',
  prior: { batch: 'H799', checks: prior.checks.length, passed: prior.passed, failed: prior.failed, exit_code: 1 },
  current: { batch: 'H800', checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: 1 },
  prior_tuples_unchanged: prior.checks.length - changed.length, prior_tuples_changed: changed.length, prior_tuples_removed: removed.length,
  new_checks: added.map((x) => ({ name: x.name, status: x.status, reason: x.reason || null })), new_or_changed_failures: newFailures.length,
  interpretation: 'All 676 H799 name/status/reason tuples are unchanged. H800 adds one passing research-specific check. The same 188 inherited corpus checks remain failing; exit 1 is inherited and does not certify gameplay.',
});
const researchEvents = read('data/research/2026-10-25-akb-milestones/events.json');
const researchMemberEvents = read('data/research/2026-10-25-akb-milestones/member-events.json');
write(outRoot + '/core-apply-result.json', {
  id, counts_after: { events: researchEvents.length, member_event_rows: researchMemberEvents.length, member_year_rows: read('data/research/2026-10-25-member-chronology/member-year-coverage.json').member_years.length },
  added: { sources: 0, claims: 0, central_events: 0, owner_rows: 16, member_year_rows: 0, event_families: 0, reused_families: 1, runtime_moments: 0, playable_events: 0 },
  roster: { official_selection: 22, known_akb_member_years: 16, canonical_owner_rows: 16 },
  gap: { minimum: [1543, 1538], preferred: [3003, 2996], rows_crossing_minimum: 4 },
  validation: { prior_checks: prior.checks.length, prior_tuples_unchanged: prior.checks.length - changed.length, prior_tuples_changed: changed.length, current_checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, new_check: added[0], new_or_changed_failures: newFailures.length, exit_code: 1 },
  runtime_verified: false, full_denominator: null, unique_family_need: null, overall_completion_percent: null,
});

const files = [
  'scripts/research-h800-jiwaru-days-release-owner-crosswalk.mjs', 'scripts/finalize-h800-jiwaru-days-release-owner-crosswalk.mjs', 'scripts/validate-r15-research.mjs',
  ownerPath, budgetPath, 'data/research/2026-10-25-akb-milestones/events.json', 'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json', matrixPath, 'output/r15-summary.json', 'output/r15/research-validation.json',
  reportPath, qaPath, 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
  outRoot + '/core-apply-result.json', outRoot + '/r15-current-after-h800.json', outRoot + '/validation-delta.json', preRoot + '/manifest.json',
];
fs.mkdirSync(path.join(root, outRoot + '/postwrite-2026-11-26'), { recursive: true });
const post = { id: 'H800-postwrite', created_at: date, file_count: files.length,
  files: files.map((rel) => ({ path: rel, bytes: fs.statSync(path.join(root, rel)).size, sha256: sha(path.join(root, rel)) })) };
write(outRoot + '/postwrite-2026-11-26/manifest.json', post);
console.log(JSON.stringify({ id, validation: { checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, exit_code: 1 },
  prior_tuples_unchanged: prior.checks.length - changed.length, prior_tuples_removed: removed.length, new_check: added[0].status, new_or_changed_failures: newFailures.length,
  owner_rows: 16, minimum_gap: [1543, 1538], preferred_gap: [3003, 2996], matrix: matrix.counts,
  research_checkpoints: matrix.research_budget_checkpoints.length, prewrite_files: pre.file_count, postwrite_files: post.file_count,
  runtime_verified: false }, null, 2));
