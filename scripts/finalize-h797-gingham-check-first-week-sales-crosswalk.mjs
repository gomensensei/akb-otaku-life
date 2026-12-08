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

const id = 'H797';
const date = '2026-11-26';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h797.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h797.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const priorPath = 'output/h796/r15-current-after-h796.json';
const currentPath = 'output/r15/research-validation.json';
const preRoot = 'output/h797/prewrite-2026-11-26';
const outRoot = 'output/h797';
const owner = read(ownerPath);
const budget = read(budgetPath);
const matrix = read(matrixPath);
const prior = read(priorPath);
const current = read(currentPath);
const key = (x) => JSON.stringify({ status: x.status, reason: x.reason || null });
const before = new Map(prior.checks.map((x) => [x.name, key(x)]));
const after = new Map(current.checks.map((x) => [x.name, key(x)]));
const changed = [...before].filter(([name, value]) => after.get(name) !== value).map(([name]) => name);
const added = current.checks.filter((x) => !before.has(x.name));
const newFailures = current.checks.filter((x) => x.status === 'FAIL' && (!before.has(x.name) || after.get(x.name) !== key(x)));
assert(prior.checks.length === 673 && prior.passed === 485 && prior.failed === 188 && current.checks.length === 674 && current.passed === 486 && current.failed === 188 && changed.length === 0 && added.length === 1 && added[0].status === 'PASS' && newFailures.length === 0,
  'H797 delta must preserve the 673 H796 tuples and add exactly one passing research check.');
const pre = read(preRoot + '/manifest.json');
assert(pre.id === 'H797-prewrite' && pre.files.length === pre.file_count, 'H797 prewrite manifest is missing or malformed.');
for (const item of pre.files) {
  const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
  assert(fs.existsSync(archived) && sha(archived) === item.sha256, 'H797 prewrite copy hash mismatch: ' + item.path);
}
assert(matrix.research_budget_checkpoints.length === 54 && matrix.counts.rows === 619 && matrix.counts.checks === 618 && matrix.counts.gap === 525 && matrix.counts.partial_mechanism === 71 && matrix.counts.reference_study_only === 26 && matrix.counts.runtime_verified_contracts === 0,
  'H797 must preserve the acceptance matrix and add only one research checkpoint.');

const validation = {
  command: 'node scripts/validate-r15-research.mjs',
  checks: current.checks.length,
  passed: current.passed,
  inherited_failures: current.failed,
  prior_tuples_unchanged: prior.checks.length,
  h797_new_check: added[0].status,
  new_or_changed_failures: 0,
  exit_code: 1,
  runtime_verified: false,
};
owner.validation = validation;
budget.validation = validation;
const checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === id);
assert(checkpoint, 'H797 research checkpoint is missing.');
checkpoint.validation_result = 'R15 486/674 PASS, 188 inherited FAIL, exit 1; all 673 H796 tuples unchanged; H797 check PASS; new/changed failures 0.';
checkpoint.validation_scope = 'Research-index and frozen-version validation only; no runtime, event trigger, save/replay or playthrough verification.';
write(ownerPath, owner);
write(budgetPath, budget);
write(matrixPath, matrix);

const summary = read('output/r15-summary.json');
summary.date = date;
summary.latest_research_batch = id;
summary.latest_research_batch_date = date;
summary.latest_batch_member_event_rows_added = 15;
summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_counts = {
  sources_added: 1, claims_added: 1, group_event_records_updated: 1, group_events_added: 1,
  member_event_rows_added: 15, member_year_rows_added: 0, minimum_slots_reduced: 0,
  preferred_slots_reduced: 0, runtime_moments_added: 0, playable_events_added: 0,
};
summary.latest_research_batch_note = 'H797 adds ORICON’s 2012-09-04 first-week chart result for the 2012-08-29 27th single 「ギンガムチェック」. The report gives 118.2万枚 and No.1 on the 9/10 weekly issue; the full source roster is the 16-person fourth-election selection, of whom 15 map to known canonical 2012 AKB member-years while 渡辺麻友 remains an unresolved candidate. Adds one source, claim, central event and 15 shared owner links; no year rows or playable/runtime moments. All 673 H796 checks are unchanged; H797 adds one PASS and the same 188 inherited failures remain.';
summary.h797 = {
  reported_selection_members: 16, canonical_known_year_owner_links: 15, unresolved_candidate_names: ['渡辺麻友'],
  reported_first_week_sales_units: 1182000, reported_first_week_sales_text: '118.2万枚', chart_issue_date: '2012-09-10',
  member_event_rows_added: 15, member_year_rows_added: 0, sources_added: 1, claims_added: 1,
  group_events_added: 1, reused_existing_release_and_election_families: 2, runtime_moments_added: 0, playable_events_added: 0,
  minimum_assignment_gap_before_after: [1561, 1561], preferred_assignment_gap_before_after: [3021, 3021],
  rows_crossing_minimum: 0, runtime_changed: false, runtime_verified: false,
  complete_member_year_denominator: null, unique_event_family_need: null, overall_completion_percent: null,
  validation,
};
write('output/r15-summary.json', summary);

const report = [
  '# H797｜「ギンガムチェック」初週チャート與選拔成員crosswalk', '',
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
  'H796結束時，最低／偏好known member-year owner-topic指派差額為1,561／3,021。ORICON於2012-09-04報道第27張單曲「ギンガムチェック」以首週118.2萬枚登上9月10日付週間榜首，並把該作列為AKB48連續第8作、累計第9作百萬銷量紀錄。官方唱片目錄記錄單曲於2012-08-29發售；同日ORICON選舉結果表提供原有的16人選拔名單。新增1 source、1 claim、1個chart-result event及15條canonical member-year owner links，member-year rows +0。',
  '',
  '16人完整報道名單中，15人能唯一映射至canonical AKB身份及已知2012人年；渡辺麻友仍使用資料庫既有未解candidate ID，因此保留於作品完整名單，不新增正式owner link。這個事件的銷量數字只屬ORICON首週榜單口徑，並非唱片出貨量、最終累計銷量或個別成員銷量。',
  '',
  '本輪15條連結不降低差額，因相關人年列原已達目前minimum／preferred目標：最低／偏好1,561／3,021 → 1,561／3,021，0列跨線。這是新增一個已確認必納的作品／榜單事件家族，並校正其具名owner連結；raw assignment slots不是獨立事件缺口或完成率。完整member-year分母、unique event-family need與整體完成百分比仍為null。',
  '',
  '## 日期與來源界線', '',
  '[ORICON同期報道（2012-09-04 04:00 JST）](https://www.oricon.co.jp/news/2016454/)直接提供首週118.2萬枚、週間第一與該作在AKB百萬單曲紀錄序列中的位置；文章標示榜單為2012-09-10付。它沒有在本文列出16名全部人名，名單以同日第四屆選拔總選舉結果表AKB15-S65交叉對應。',
  '',
  '[AKB48官方唱片目錄](https://www.akb48.co.jp/about/discography/?category=1)列出第27張單曲「ギンガムチェック」及2012-08-29發售日。選舉結果、發售日、首週統計報道與榜單期別是四個不同時間點，不合併成同一事件日期。',
  '',
  '## 可改寫成玩家遭遇的方式（尚未實作）', '',
  '可以把「偶然在新聞看到初週銷量」與「早前是否注意選拔成員／單曲發售」拆成先後相連的玩家記憶：住在日本、海外或鄉郊的玩家，因媒體取得、零用錢、學業、輪班和通勤時間不同，可能即時看到榜單、只在朋友談話中聽到、日後回顧才補上，或完全錯過。玩家可免費聽／借／看新聞、購買、稍後再查或略過；榜單數字不表示玩家本人買過、知情、投票或有能力應援，也不代表個別成員對玩家有私人情感。本段是創作設計備忘，H797仍為research-only，未加入runtime。',
  '',
  '## 驗收與整體進度口徑', '',
  '- H797新增1 source、1 claim、1 central event、15 member-event owner rows、0 member-year rows、0 runtime moments及0 playable events；保留16人來源名單及1個未解candidate身份。',
  '- `node scripts/validate-r15-research.mjs`：486/674 PASS、188既有FAIL、exit 1。相對H796的673項檢查，舊tuple改變0；H797新增檢查PASS；新增／改變FAIL 0。這是研究索引／凍結檔一致性結果，不是整體遊戲完成率。',
  '- 歷史互動acceptance matrix維持619 rows／618 checks／0 fully verified／71 partial／525 gap／26 reference-only／0 runtime verified；research budget checkpoints 53→54，沒有新acceptance row。',
  '- 目前已知1,376條member-year記錄的最低／偏好owner-topic差額維持1,561／3,021。完整正式成員人年分母、去重後可用事件family需求與整體完成率未知，故不能換算可信的整體百分比。',
  '- 冻結growth-0.90.0／moments v79／members v43／save schema 1；沒有改runtime或存檔，未做build、遊戲、瀏覽器或存檔實玩驗收。',
  '',
  '機器檔：[owner crosswalk](../../data/research/2026-10-25-member-chronology/member-year-owner-credit-h797.json)、[priority budget](../../data/research/2026-10-25-member-chronology/member-year-priority-budget-h797.json)、[R15 delta](../../output/h797/validation-delta.json)、[prewrite manifest](../../output/h797/prewrite-2026-11-26/manifest.json)。',
].join('\n');
fs.mkdirSync(path.join(root, 'docs/research'), { recursive: true });
fs.mkdirSync(path.join(root, 'docs/qa'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/research/akb-2012-gingham-check-first-week-sales-h797.md'), report + '\n', 'utf8');
fs.writeFileSync(path.join(root, 'docs/qa/h797-report.md'), [
  '# H797 QA｜「ギンガムチェック」首週榜單', '',
  '- ORICON同期報道直接支持2012-09-04首週118.2萬枚及9/10付週間第一；官方目錄確認2012-08-29發售；ORICON同日選舉結果表提供16人順序名單。',
  '- 新增1 source／1 claim／1 chart-result event／15 canonical owner links；完整來源名單16人，渡辺麻友保持未解candidate；member-year rows +0。',
  '- 已知最低／偏好owner gap維持1,561／3,021；15列均原先已達目標，0列跨線。',
  '- `node scripts/validate-r15-research.mjs`：486/674 PASS、188 inherited FAIL、exit1；673個H796 tuples不變，新H797檢查PASS，new/changed failure 0。',
  '- Research-only；matrix acceptance counts 619/618不變；0 runtime/playable additions；frozen growth0.90/v79/v43/schema1。',
].join('\n') + '\n', 'utf8');

putBlock('PROGRESS.md', '<!-- H797-STATUS-BEGIN -->', '<!-- H797-STATUS-END -->', [
  '<!-- H797-STATUS-BEGIN -->', '# H797｜「ギンガムチェック」首週榜單與選拔名單owner crosswalk', '',
  '- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H796已知最低／偏好gap 1,561／3,021 → H797 +1 source／+1 claim／+1 chart-result event／+15 canonical owner links／member-year +0，因15列原已達標所以gap不變 → R15 486/674 PASS、188 inherited FAIL、exit1；H796全部673個tuple不變，H797新check PASS，new/changed FAIL 0 → 先對2012既有官方單曲／首週報道／現有release-event family作有限去重索引，下一批只選來源可直接開啟、日期與榜單口徑清楚且尚未有獨立family的必納作品記錄。',
  '- **史實與名單：**ORICON 2012-09-04報首週118.2萬枚、9/10付週間1位及連續第8／合計第9百萬單曲；官方目錄記錄8/29發售。16人來源名單中15人唯一映射到已知2012 canonical人年；渡辺麻友留在未解candidate，沒有造owner。',
  '- **整體進度：**matrix 619 rows／618 checks／0 fully verified／71 partial／525 gap／26 reference-only／0 runtime verified；research checkpoint 54。1,376 known member-year rows目前最低／偏好owner-topic gap 1,561／3,021。完整member-year、unique event-family分母及整體完成率unknown/null，不能據此報整體百分比。',
  '- **限制：**H797係research-only；新添0個runtime moment／playable event。sales為ORICON首週榜單數值，不是出貨或終身累計；玩家購入、知情、投票或到場均未推定。growth-0.90.0／moments v79／members v43／save schema1凍結。',
  '- **產物：**H797研究稿／QA／owner與budget JSON／驗證delta與snapshot／prewrite及postwrite SHA／generator與finalizer；未改runtime或存檔。',
  '<!-- H797-STATUS-END -->',
].join('\n'));

putBlock('TASKS.md', '<!-- H797-TASKS-BEGIN -->', '<!-- H797-TASKS-END -->', [
  '<!-- H797-TASKS-BEGIN -->', '# H797｜2012「ギンガムチェック」首週榜單owner crosswalk', '',
  '- [x] 核對ORICON同期榜單報道、AKB官方目錄發售日及同日總選結果名單；分開8/29發售、9/4報道與9/10 chart issue。',
  '- [x] 保留16名報道選拔陣容；15名對到canonical 2012 member-year，渡辺麻友保持未解candidate，不人工補身份。',
  '- [x] 新增1 source／1 claim／1 chart event／15 shared owner links；不新增member-year、runtime或playable rows；owner gap不變。',
  '- [x] 指定R15驗證：486/674 PASS、188既有FAIL、exit1；H796舊673 tuples不變，H797 check PASS，新／改FAIL 0。',
  '- [x] 更新H797研究／QA、summary、54個研究checkpoint、progress/handoffs/source inventory及pre/postwrite SHA。',
  '- [ ] 下一步：以2012作品目錄和已存首週榜單來源建立bounded dedupe ledger；對照已存在release、選拔、chart與member-year family，只補明確未覆蓋的必納作品結果；不按slot差額等比例擴搜。',
  '<!-- H797-TASKS-END -->',
].join('\n'));

putBlock('CODEX_HANDOFF.md', '<!-- H797-HANDOFF-BEGIN -->', '<!-- H797-HANDOFF-END -->', [
  '<!-- H797-HANDOFF-BEGIN -->', '## H797 handoff｜2012「ギンガムチェック」首週chart結果', '',
  '- Directly inspected [ORICON report, 2012-09-04 04:00 JST](https://www.oricon.co.jp/news/2016454/): reports 118.2万枚 in the first week, No.1 on the 2012-09-10 weekly issue, and calls it AKB48’s eighth consecutive/ninth overall million-selling single. The [official discography](https://www.akb48.co.jp/about/discography/?category=1) lists the 27th single and 2012-08-29 release date. The same-day fourth-election result table supplies the 16 source names/order; keep release, election and chart result on separate dates.',
  '- Adds S2360/C2354, one chart-result event family, 15 canonical known-2012 owner rows; full 16-person source roster retained, 渡辺麻友 remains unresolved candidate. Adds no member-year rows, runtime moments, playable events or individual sales claims.',
  '- H796→H797 minimum/preferred owner gap remains 1,561/3,021 because all 15 receiving year rows already meet their current tier targets. Full member-year denominator, unique family need and overall completion remain null.',
  '- `node scripts/validate-r15-research.mjs`: 486/674 PASS, 188 inherited FAIL, exit1; all 673 H796 name/status/reason tuples unchanged; one H797-specific PASS and no new/changed failures. Research validation only.',
  '- Matrix remains 619/618/0 full/71 partial/525 gap/26 reference-only/0 runtime; 54 research checkpoints. Frozen growth-0.90.0 / moments v79 / members v43 / save schema1.',
  '- Files: H797 report/QA, owner and budget JSON, R15 snapshot/delta, prewrite/postwrite manifests, generator/finalizer. Next: a bounded 2012 mandatory single/chart dedupe crosswalk; do not multiply topic-slot deficits into event search counts or force individual stories.',
  '<!-- H797-HANDOFF-END -->',
].join('\n'));

putBlock('DEBUG_HANDOFF.md', '<!-- H797-DEBUG-BEGIN -->', '<!-- H797-DEBUG-END -->', [
  '<!-- H797-DEBUG-BEGIN -->', '## H797 debug｜歷史tuple相容與chart checkpoint欄位', '',
  '- Generator: `node scripts/research-h797-gingham-check-first-week-sales-crosswalk.mjs`; permitted validator: `node scripts/validate-r15-research.mjs`; finalizer: `node scripts/finalize-h797-gingham-check-first-week-sales-crosswalk.mjs`.',
  '- Validator initially produced 485/674 PASS, 189 FAIL. The sole new H797 failure was a checker reading `new_playable_events` while this batch schema uses `playable_events_added`; corrected the H797-specific assertion. Final permitted run: 486/674 PASS, 188 inherited FAIL, exit1.',
  '- Compared to H796 snapshot: 673 prior name/status/reason tuples changed=0; exactly one new H797 check, PASS; new/changed failures=0. Keep all 188 inherited corpus failures visible.',
  '- H797 data: 1 source/claim/chart event, 15 owner rows, 0 new year rows; reported source roster 16 with one unresolved candidate. Known minimum/preferred gap unchanged 1,561/3,021.',
  '- Matrix adds one research checkpoint 53→54 only. Runtime/save/replay/browser/build/gameplay were not run; frozen growth0.90/v79/v43/schema1.',
  '<!-- H797-DEBUG-END -->',
].join('\n'));

putBlock('SOURCE_INVENTORY.md', '<!-- H797-SOURCE-BEGIN -->', '<!-- H797-SOURCE-END -->', [
  '<!-- H797-SOURCE-BEGIN -->', '## H797 source crosswalk｜2012「ギンガムチェック」first-week chart', '',
  '- `AKB15-S2360`, B contemporaneous chart press: [ORICON, 2012-09-04 04:00 JST](https://www.oricon.co.jp/news/2016454/). Directly opened; reports the 27th single’s 1.182 million first-week chart units, weekly No.1 on the 2012-09-10 issue, consecutive/total million-single count (8/9), and first million for center 大島優子. Figure is reported first-week chart sales, not shipments or lifetime sales.',
  '- Existing official catalogue source `AKB15-S2178`: [AKB48 discography](https://www.akb48.co.jp/about/discography/?category=1). Supports single number/title and 2012-08-29 release date. Existing same-day fourth-election result source `AKB15-S65` supplies the ordered selection roster; ORICON chart article itself does not name the full 16.',
  '- `AKB15-C2354` supports one shared chart-result family. Fifteen of the full sixteen source names map to known canonical 2012 member-year rows; 渡辺麻友 stays on the existing unresolved candidate ID and gets no canonical owner credit. Adds 15 member-event rows; no year rows, no player purchase/exposure, and no private member response inferred. Concise factual metadata only; no article text, images, lyrics, audio or video copied.',
  '<!-- H797-SOURCE-END -->',
].join('\n'));

putBlock('README.md', '<!-- H797 README STATUS -->', '<!-- /H797 README STATUS -->', [
  '<!-- H797 README STATUS -->', '## H797研究進度｜「ギンガムチェック」首週榜單', '',
  'ORICON 2012-09-04同期報道核實首週118.2萬枚及9/10付週間1位；官方目錄記錄2012-08-29發售。同日選舉來源保留完整16人名單，其中15人映射到known 2012 canonical人年，渡辺麻友維持未解candidate。本輪新增1 source／1 claim／1 chart event／15 owner links，member-year +0，最低／偏好gap維持1,561／3,021。R15 486/674 PASS、188 inherited FAIL；673個舊tuple不變，新H797檢查PASS。Research-only，0 runtime／playable addition；matrix 619/618，research checkpoints 54。整體完成率及正式分母仍unknown；詳見[研究稿](docs/research/akb-2012-gingham-check-first-week-sales-h797.md)、[QA](docs/qa/h797-report.md)、[owner budget](data/research/2026-10-25-member-chronology/member-year-priority-budget-h797.json)。',
  '<!-- /H797 README STATUS -->',
].join('\n'));

fs.mkdirSync(path.join(root, outRoot), { recursive: true });
write(outRoot + '/r15-current-after-h797.json', current);
write(outRoot + '/validation-delta.json', {
  id: 'H797-validation-delta', as_of: date, command: 'node scripts/validate-r15-research.mjs',
  scope: 'R15 research-index and frozen-version integrity; not gameplay, runtime triggers, save/replay or player-exposure verification.',
  prior: { batch: 'H796', checks: prior.checks.length, passed: prior.passed, failed: prior.failed, exit_code: 1 },
  current: { batch: 'H797', checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: 1 },
  prior_tuples_changed: changed.length,
  new_checks: added.map((x) => ({ name: x.name, status: x.status, reason: x.reason || null })),
  new_or_changed_failures: newFailures.length,
  interpretation: 'All 673 H796 name/status/reason tuples are unchanged. H797 adds one passing research-specific check. The same 188 inherited corpus checks remain failing; validator exit 1 is inherited and does not certify gameplay.',
});
write(outRoot + '/core-apply-result.json', {
  id, baseline: { sources: 2223, claims: 2345, central_events: 1663, member_event_rows: 6170, member_year_rows: 1376 },
  added: { sources: 1, claims: 1, central_events: 1, owner_rows: 15, member_year_rows: 0, event_families: 1, reused_families: 2, runtime_moments: 0, playable_events: 0 },
  roster: { reported: 16, mapped_to_known_2012_member_year: 15, unmapped_names: ['渡辺麻友'] },
  sales: { unit: 'ORICON first-week chart sales', units: 1182000, display: '118.2万枚', chart_issue: '2012-09-10付', not_shipments_or_lifetime: true },
  gap: { minimum: [1561, 1561], preferred: [3021, 3021], rows_crossing_minimum: 0 },
  validation: { prior_checks: prior.checks.length, prior_tuples_unchanged: changed.length, current_checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, new_check: added[0], new_or_changed_failures: newFailures.length, exit_code: 1 },
  runtime_verified: false, full_denominator: null, unique_family_need: null, overall_completion_percent: null,
});

const files = [
  'scripts/research-h797-gingham-check-first-week-sales-crosswalk.mjs', 'scripts/finalize-h797-gingham-check-first-week-sales-crosswalk.mjs', 'scripts/validate-r15-research.mjs',
  ownerPath, budgetPath, 'data/research/2026-10-25-akb-milestones/sources.json', 'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json', 'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json', matrixPath, 'output/r15-summary.json', 'output/r15/research-validation.json',
  'docs/research/akb-2012-gingham-check-first-week-sales-h797.md', 'docs/qa/h797-report.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
  outRoot + '/core-apply-result.json', outRoot + '/r15-current-after-h797.json', outRoot + '/validation-delta.json', preRoot + '/manifest.json',
];
const post = { id: 'H797-postwrite', created_at: date, file_count: files.length, files: files.map((rel) => ({ path: rel, bytes: fs.statSync(path.join(root, rel)).size, sha256: sha(path.join(root, rel)) })) };
fs.mkdirSync(path.join(root, outRoot, 'postwrite-2026-11-26'), { recursive: true });
write(outRoot + '/postwrite-2026-11-26/manifest.json', post);
console.log(JSON.stringify({ id, validator: { checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, exit_code: 1 }, prior_tuples_unchanged: changed.length,
  new_check: added[0].status, new_or_changed_failures: newFailures.length, gap_minimum: [1561, 1561], gap_preferred: [3021, 3021],
  member_event_rows: 15, unresolved_roster_name: '渡辺麻友', matrix: matrix.counts, budget_checkpoints: matrix.research_budget_checkpoints.length,
  prewrite_files: pre.file_count, postwrite_files: post.file_count, runtime_verified: false }, null, 2));
