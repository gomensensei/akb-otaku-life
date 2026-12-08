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

const id = 'H798';
const date = '2026-11-26';
const outRoot = 'output/h798';
const preRoot = outRoot + '/prewrite-2026-11-26';
const ownerPath = 'data/research/2026-10-25-member-chronology/member-year-owner-credit-h798.json';
const budgetPath = 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h798.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const prior = read('output/h797/r15-current-after-h797.json');
const current = read('output/r15/research-validation.json');
const owner = read(ownerPath);
const budget = read(budgetPath);
const matrix = read(matrixPath);
const pre = read(preRoot + '/manifest.json');
const key = (x) => JSON.stringify({ status: x.status, reason: x.reason || null });
const before = new Map(prior.checks.map((x) => [x.name, key(x)]));
const after = new Map(current.checks.map((x) => [x.name, key(x)]));
const changed = [...before].filter(([name, value]) => after.get(name) !== value).map(([name]) => name);
const added = current.checks.filter((x) => !before.has(x.name));
const newFailures = current.checks.filter((x) => x.status === 'FAIL' && (!before.has(x.name) || after.get(x.name) !== key(x)));
assert(prior.checks.length === 674 && prior.passed === 486 && prior.failed === 188 && current.checks.length === 675 && current.passed === 487 && current.failed === 188 &&
  changed.length === 0 && added.length === 1 && added[0].name.startsWith('H798 ') && added[0].status === 'PASS' && newFailures.length === 0,
  'H798 must preserve all 674 H797 tuples and add exactly one passing research check.');
assert(pre.id === 'H798-prewrite' && pre.files.length === pre.file_count, 'H798 prewrite manifest is missing or malformed.');
for (const item of pre.files) {
  const archived = path.join(root, preRoot, item.path.replaceAll('/', '__'));
  assert(fs.existsSync(archived) && sha(archived) === item.sha256, 'H798 prewrite SHA mismatch: ' + item.path);
}
assert(matrix.counts.rows === 619 && matrix.counts.checks === 618 && matrix.counts.fully_verified_contracts === 0 &&
  matrix.counts.partial_mechanism === 71 && matrix.counts.gap === 525 && matrix.counts.reference_study_only === 26 &&
  matrix.counts.runtime_verified_contracts === 0 && matrix.research_budget_checkpoints.length === 55,
  'H798 must add only its 55th research checkpoint and preserve gameplay acceptance counts.');
assert(owner.id === 'H798-2012-uza-chart-sales-milestone-owner-credit' && owner.new_member_event_rows === 12 && owner.new_member_year_rows === 0 &&
  owner.unmapped?.[0]?.name_ja === '渡辺麻友' && owner.minimum_assignment_slot_reduction === 0 && owner.preferred_assignment_slot_reduction === 0,
  'H798 owner crosswalk or measured budget changed.');

const validation = {
  command: 'node scripts/validate-r15-research.mjs', checks: current.checks.length, passed: current.passed,
  inherited_failures: current.failed, prior_tuples_unchanged: prior.checks.length, h798_new_check: added[0].status,
  new_or_changed_failures: 0, exit_code: 1, runtime_verified: false,
};
owner.validation = validation;
budget.validation = validation;
const checkpoint = matrix.research_budget_checkpoints.find((x) => x.id === id);
assert(checkpoint, 'H798 checkpoint missing.');
checkpoint.validation_result = 'R15 487/675 PASS, 188 inherited FAIL, exit 1; all 674 H797 tuples unchanged; H798 check PASS; new/changed failures 0.';
checkpoint.validation_scope = 'Research-index and frozen-version validation only; no runtime, event trigger, save/replay or playthrough verification.';
write(ownerPath, owner);
write(budgetPath, budget);
write(matrixPath, matrix);

const summary = read('output/r15-summary.json');
summary.date = date;
summary.latest_research_batch = id;
summary.latest_research_batch_date = date;
summary.latest_batch_member_event_rows_added = 12;
summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_counts = {
  sources_added: 0, claims_added: 1, group_event_records_updated: 1, group_events_added: 0,
  member_event_rows_added: 12, member_year_rows_added: 0, minimum_slots_reduced: 0,
  preferred_slots_reduced: 0, runtime_moments_added: 0, playable_events_added: 0,
};
summary.latest_research_batch_note = 'H798 reopens the contemporaneous Nikkan Sports report for the existing 2012 UZA chart-result family. It reports a first-week 112.9万枚 and weekly No.1 learned Nov 5; separately it attributes the 20.30 million combined singles/albums chart total and female-group milestones to that report. Adds one claim and 12 canonical known-2012 owner links from the existing 13-name AKB-specific selection subset; 渡辺麻友 remains unresolved. No source/event family, year row, runtime moment or playable event added; no individual sales or fan purchase inferred.';
summary.h798 = {
  reported_roster_count: 16, akb_specific_selection_subset: 13, canonical_known_year_owner_links: 12, unresolved_candidate_names: ['渡辺麻友'],
  reported_first_week_sales_units: 1129000, reported_first_week_sales_text: '112.9万枚', reported_combined_catalogue_sales_units: 20300000,
  reported_catalogue_composition: { singles_count: 29, singles_units: 17597000, albums_count: 11, albums_units: 2703000 },
  reported_sister_group_comparison: { group: 'SPEED', reported_units: 19546000 },
  member_event_rows_added: 12, member_year_rows_added: 0, sources_added: 0, claims_added: 1, central_events_added: 0,
  reused_existing_chart_event_family: 1, runtime_moments_added: 0, playable_events_added: 0,
  minimum_assignment_gap_before_after: [1561, 1561], preferred_assignment_gap_before_after: [3021, 3021],
  rows_crossing_minimum: 0, runtime_changed: false, runtime_verified: false, complete_member_year_denominator: null,
  unique_event_family_need: null, overall_completion_percent: null, validation,
};
write('output/r15-summary.json', summary);

const report = [
  '# H798｜「UZA」首週榜與AKB48團體銷量里程碑', '',
  '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
  'H797結束時，已知人年最低／偏好owner-topic assignment gap為1,561／3,021。日刊スポーツ於2012-11-06直接報道，稱「UZA」在11月5日登上Oricon週間榜首，發售初週112.9萬枚；同一報道另列截至當時AKB48的29張入榜單曲合計1,759.7萬枚、11張入榜專輯合計270.3萬枚，合計2,030萬枚，並與SPEED的1,954.6萬枚比較。以上均保留為新聞所轉述的榜單統計及歷代紀錄說法。',
  '',
  '本輪重用已存在的「UZA」首週榜單事件，新增1 claim、更新既有事件的來源與榜單欄位，新增12條canonical known-2012 member-event owner links；不新增source、中央事件、event family或member-year row。既有13人AKB選拔子集中的渡辺麻友仍是未解candidate，因此不新增canonical owner。完整16人作品／表演名單與AKB子集仍按原事件記錄分開，不把榜單結果解讀成每位成員到場或個別銷量。',
  '',
  '報道所述單曲榜銷、專輯榜銷與合計數字不是出貨量、審計過的終身累計或個人購買數。新聞亦稱「桜の木になろう」起連續9作百萬、累計第10作，並以「女性團體首次」描述合計超過2,000萬等歷史地位；這些表述保留為報道歸屬，不擴寫成無來源的全社會共識。',
  '',
  '12條連結沒有降低目前gap，因為相關人年列原已達其目標：最低／偏好1,561／3,021 → 1,561／3,021，0列跨最低線。這是把一個已知群體作品榜單題材連到有來源的成員名單，並非新增12個獨立事件。完整正式member-year分母、去重後unique event-family需求與整體完成率仍為null。',
  '',
  '## 日期與來源邊界', '',
  '[日刊スポーツ同期報道（2012-11-06）](https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20121106-1042968.html)寫明「UZA」於11月5日登上週間第一，首週112.9萬枚，並列出單曲／專輯總銷及SPEED比較。榜單得知日、報道日與既有資料所記錄的2012-10-31發售日分開保存；本文不補推未直接見於來源的榜單issue日期。',
  '',
  '完整16人UZA選拔資料來自既有作品／選拔紀錄；本輪只使用其中13人AKB-specific子集做known-year owner crosswalk。報道本身點名雙center，沒有列出全體表演名單。12個canonical身份可唯一對到已知2012 member-year，渡辺麻友保留candidate狀態。',
  '',
  '## 玩家遭遇設計備忘（未接入遊戲）', '',
  '這類榜單可以成為「在新聞／唱片店／同學或同事談話中得知」的群體事件入口。玩家的年齡、地域、媒體取得、零用錢、工作班表和當時是否已關注AKB，會影響消息何時抵達；可選擇聽歌、記下榜單、稍後再看、免費分享討論、略過或完全錯過。之後重看回顧時，才把《UZA》發售、首週結果與團體累計里程碑串起來也合理。這些是待設計的虛構玩家分支，不是史實中每位粉絲的共同經歷；購買與否不改變榜單史實，也不代表成員私人回應。本批仍是research-only，沒有runtime trigger。',
  '',
  '## 驗收與整體進度口徑', '',
  '- H798：新增0 source、1 claim、0 central event、12 member-event owner rows、0 member-year rows、0 runtime moments／playable events；重用1個既有chart-result event family。',
  '- node scripts/validate-r15-research.mjs：487/675 PASS、188 inherited FAIL、exit 1。與H797 snapshot相比，674個舊name/status/reason tuple全不變；H798新增檢查PASS；新增／改變FAIL為0。',
  '- H783歷史來源／claim帳本檢查及H798專項檢查均PASS。驗證器exit 1是因沿襲的188項既有檢查仍FAIL；本輪沒有新增或改變失敗。',
  '- 歷史互動acceptance matrix維持619 rows／618 checks／0 fully verified／71 partial／525 gap／26 reference-only／0 runtime verified；research budget checkpoints 54→55，沒有新acceptance row。',
  '- 已知1,376條member-year row的最低／偏好assignment gap仍為1,561／3,021。此為題材分配格缺口，不是事件缺口／完成率；完整member-year分母、unique event-family need和整體完成率仍unknown/null。',
  '- 凍結growth-0.90.0／moments v79／members v43／save schema 1；未改runtime或存檔，未跑build、遊戲、瀏覽器或存檔實玩。',
  '',
  '機器產物：owner crosswalk data/research/2026-10-25-member-chronology/member-year-owner-credit-h798.json、priority budget data/research/2026-10-25-member-chronology/member-year-priority-budget-h798.json、R15 delta output/h798/validation-delta.json、prewrite manifest output/h798/prewrite-2026-11-26/manifest.json。',
].join('\n');
fs.mkdirSync(path.join(root, 'docs/research'), { recursive: true });
fs.mkdirSync(path.join(root, 'docs/qa'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/research/akb-2012-uza-chart-sales-milestone-h798.md'), report + '\n', 'utf8');
fs.writeFileSync(path.join(root, 'docs/qa/h798-report.md'), [
  '# H798 QA｜「UZA」首週榜單與累計紀錄', '',
  '- 直接重開日刊スポーツ2012-11-06同期報道；其報導口徑為11/5週榜第一、初週112.9萬枚，以及29張單曲／11張專輯合計2,030萬枚等團體榜單里程碑。',
  '- 新增1 claim、0 source、0 central event、12 canonical owner links；重用既有UZA chart family。13人AKB子集中的渡辺麻友維持未解candidate；member-year rows +0。',
  '- 已知最低／偏好assignment gap維持1,561／3,021；所有新增連結所在人年列原已達標，0列跨線。',
  '- node scripts/validate-r15-research.mjs：487/675 PASS、188 inherited FAIL、exit1；674個H797舊tuples不變，H798新check PASS，新／改FAIL 0；H783帳本check亦PASS。',
  '- Research-only；matrix acceptance維持619/618，checkpoint 54→55；0 runtime/playable additions；frozen growth0.90/v79/v43/schema1。',
].join('\n') + '\n', 'utf8');

putBlock('PROGRESS.md', '<!-- H798-STATUS-BEGIN -->', '<!-- H798-STATUS-END -->', [
  '<!-- H798-STATUS-BEGIN -->', '# H798｜「UZA」首週榜與AKB48團體銷量里程碑', '',
  '- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H797最低／偏好known-year gap 1,561／3,021 → 重用既有UZA chart event，新增1 claim、12條canonical owner links，0 source／中央event／人年／runtime → R15 487/675 PASS、188 inherited FAIL、exit1；H797全部674個tuple不變，H798新check PASS，new/changed FAIL 0 → 先整理已有官方單曲目錄與已收首週榜單的年度去重索引，量清每年必納作品中已有release、選拔、chart或表演題材者，不按assignment slots直接乘成事件數。',
  '- **已核實範圍：**日刊スポーツ2012-11-06報道「UZA」11/5週榜第一、初週112.9萬枚；同文報道29張單曲／11張專輯合計2,030萬枚、超過SPEED 1,954.6萬枚等榜單里程碑。數字與女性團體歷史描述均明確歸屬該同期報道。',
  '- **名單與新增量：**既有13人AKB選拔子集有12位canonical identity映射到known 2012 member-year；渡辺麻友仍是unresolved candidate。新增1 claim和12條共享owner links；不造個別銷量、成員到場或玩家購買／知情。',
  '- **整體進度：**matrix 619／618／0 full／71 partial／525 gap／26 reference-only／0 runtime verified；research checkpoint 55。已知1,376人年row最低／偏好assignment gap 1,561／3,021。完整正式分母、unique family need及overall completion仍null。',
  '- **限制／凍結：**H798為research-only，0個可玩/runtime事件。growth-0.90.0／moments v79／members v43／schema1凍結；沒有跑build、game、browser或存檔實玩。',
  '- **產物：**H798報告／QA、owner與budget JSON、finalizer、validation delta與snapshot、prewrite/postwrite SHA、summary與handoffs已更新。',
  '<!-- H798-STATUS-END -->',
].join('\n'));
putBlock('TASKS.md', '<!-- H798-TASKS-BEGIN -->', '<!-- H798-TASKS-END -->', [
  '<!-- H798-TASKS-BEGIN -->', '# H798｜「UZA」chart milestone owner crosswalk', '',
  '- [x] 重開日刊スポーツ同期報道並將初週、週榜、群體累計與SPEED比較保持為報道歸屬的榜單數據。',
  '- [x] 沿用既有chart-result event與selection；新增1 claim、12 canonical member-year owner links，不複製事件或補造渡辺麻友身份。',
  '- [x] 指定R15驗證：487/675 PASS、188既有FAIL；674個H797 tuple全不變，H798與H783 check PASS，新／改FAIL 0。',
  '- [x] 更新H798研究／QA、matrix research checkpoint、summary、progress/handoffs/source inventory及pre/postwrite SHA。',
  '- [ ] 下一步：按年度比對必納單曲目錄、榜單、選拔／演出與現有member-year owner題材，產生deduplicated annual catalogue ledger；以實際未覆蓋家族需求設2–3倍候選池上限，不繼續堆同一作品的快訊。',
  '<!-- H798-TASKS-END -->',
].join('\n'));
putBlock('CODEX_HANDOFF.md', '<!-- H798-HANDOFF-BEGIN -->', '<!-- H798-HANDOFF-END -->', [
  '<!-- H798-HANDOFF-BEGIN -->', '## H798 handoff｜2012「UZA」chart里程碑及成員crosswalk', '',
  '- Directly reopened [Nikkan Sports, 2012-11-06](https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20121106-1042968.html). It reports the Nov 5 weekly No.1, first-week 112.9万枚, 29 charting singles/17.597m plus 11 albums/2.703m = 20.30m, and a SPEED comparison at 19.546m. Attribute all metrics and “first” language to the contemporaneous report; do not relabel these as shipments, individual units or fan purchases.',
  '- Existing chart event reused; one claim and 12 canonical known-2012 owner rows added. Existing 13-name AKB-specific UZA selection subset retains unresolved 渡辺麻友. Zero new central events/event families/year rows/runtime moments/playable events; minimum/preferred owner slots stay 1,561/3,021.',
  '- node scripts/validate-r15-research.mjs: 487/675 PASS, 188 inherited FAIL, exit1. Compared with H797, all 674 prior name/status/reason tuples unchanged; H798 adds one PASS, no new/changed failure. H783 historical ledger and H798 checks PASS.',
  '- Matrix acceptance remains 619/618/0 full/71 partial/525 gap/26 reference-only/0 runtime; research checkpoints 55. Full member-year denominator, unique event-family need and overall completion remain null. Frozen growth-0.90.0 / moments v79 / members v43 / schema1.',
  '- Files: report docs/research/akb-2012-uza-chart-sales-milestone-h798.md, QA docs/qa/h798-report.md, owner/budget JSON, generator/finalizer, R15 snapshot/delta and prewrite/postwrite manifests. Next: deduplicated annual catalogue ledger, mandatory known releases first, with a candidate cap tied to measured unique-family need.',
  '<!-- H798-HANDOFF-END -->',
].join('\n'));
putBlock('DEBUG_HANDOFF.md', '<!-- H798-DEBUG-BEGIN -->', '<!-- H798-DEBUG-END -->', [
  '<!-- H798-DEBUG-BEGIN -->', '## H798 debug｜年度chart事件沿用與帳本差異', '',
  '- Generator: node scripts/research-h798-uza-sales-milestone-owner-crosswalk.mjs; sole permitted validator: node scripts/validate-r15-research.mjs; finalizer: node scripts/finalize-h798-uza-sales-milestone-owner-crosswalk.mjs.',
  '- H798-specific assertion initially used an overly specific translated phrase for the reported sales string; it now checks the stable 112.9萬枚 value while the claim retains the attributed report language. The cumulative H783 source/claim ledger and H798 check both pass on the final run.',
  '- Final validator: 487/675 PASS, 188 inherited FAIL, exit1. H797 snapshot 674 prior name/status/reason tuples changed=0; exactly one new H798 PASS; new/changed failures=0. Preserve all inherited failures.',
  '- Added 1 claim and 12 owner rows to an existing chart-result event; no sources, central events, years or runtime content. Source roster subset 13, canonical owners12, unresolved candidate 渡辺麻友. Reported sales figures remain group/chart attribution.',
  '- Matrix research checkpoints 54→55; gameplay acceptance unchanged. No runtime/save/replay/browser/build/gameplay validation; frozen growth0.90/v79/v43/schema1.',
  '<!-- H798-DEBUG-END -->',
].join('\n'));
putBlock('SOURCE_INVENTORY.md', '<!-- H798-SOURCE-BEGIN -->', '<!-- H798-SOURCE-END -->', [
  '<!-- H798-SOURCE-BEGIN -->', '## H798 source crosswalk｜2012「UZA」首週及團體chart milestones', '',
  '- Existing source AKB15-S681, directly reopened: [日刊スポーツ, 2012-11-06](https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20121106-1042968.html). The report attributes a Nov 5 weekly No.1, 112.9万枚 first-week figure, a 20.30m combined chart total (29 singles/17.597m; 11 albums/2.703m), a 19.546m SPEED comparison and related female-group milestone wording to its Oricon chart account.',
  '- Existing supporting claims/sources AKB15-S673, S2356, S2357, C675, C667, C2351 preserve chart/release/selection context. The article names the double centers, not the entire lineup. The existing 13-name AKB-specific selection subset maps 12 canonical identities to known 2012 rows; 渡辺麻友 stays an unresolved candidate.',
  '- New claim AKB15-C2355; one shared chart-result topic linked to 12 member-event rows, no new central event or event family. All reported numbers remain attributed chart metrics rather than shipments, individual sales or player purchases. No article text, images, music, lyrics or video copied.',
  '<!-- H798-SOURCE-END -->',
].join('\n'));
putBlock('README.md', '<!-- H798 README STATUS -->', '<!-- /H798 README STATUS -->', [
  '<!-- H798 README STATUS -->', '## H798研究進度｜「UZA」首週與團體銷量里程碑', '',
  '重開日刊スポーツ2012-11-06同期報道：其稱「UZA」於11/5登上週榜第一、初週112.9萬枚，並列出當時29張單曲及11張專輯合計2,030萬枚等團體chart milestones。本輪沿用既有chart event，新增1 claim及12條canonical 2012 owner links；13人AKB選拔子集中的渡辺麻友維持未解candidate；不新增source、中央event或人年。R15為487/675 PASS、188 inherited FAIL，674個舊tuple不變，新H798 check PASS。Research-only，0 runtime/playable addition；matrix 619/618，checkpoint55。完整分母及完成率仍unknown；見研究稿docs/research/akb-2012-uza-chart-sales-milestone-h798.md、QA docs/qa/h798-report.md、owner budget data/research/2026-10-25-member-chronology/member-year-priority-budget-h798.json。',
  '<!-- /H798 README STATUS -->',
].join('\n'));

write(outRoot + '/r15-current-after-h798.json', current);
write(outRoot + '/validation-delta.json', {
  id: 'H798-validation-delta', as_of: date, command: 'node scripts/validate-r15-research.mjs',
  scope: 'R15 research-index and frozen-version integrity; not gameplay, runtime triggers, save/replay or player-exposure verification.',
  prior: { batch: 'H797', checks: prior.checks.length, passed: prior.passed, failed: prior.failed, exit_code: 1 },
  current: { batch: 'H798', checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: 1 },
  prior_tuples_changed: changed.length, new_checks: added.map((x) => ({ name: x.name, status: x.status, reason: x.reason || null })),
  new_or_changed_failures: newFailures.length,
  interpretation: 'All 674 H797 name/status/reason tuples are unchanged. H798 adds one passing research-specific check. The same 188 inherited corpus checks remain failing; exit 1 is inherited and does not certify gameplay.',
});
write(outRoot + '/core-apply-result.json', {
  id, baseline: { sources: 2224, claims: 2346, central_event_records: 1664, member_event_rows: 6185, member_year_rows: 1376 },
  added: { sources: 0, claims: 1, central_event_records: 0, owner_rows: 12, member_year_rows: 0, event_families: 0, reused_families: 1, runtime_moments: 0, playable_events: 0 },
  roster: { full_prior_uza_context: 16, akb_specific_subset: 13, mapped_to_known_2012_member_year: 12, unmapped_names: ['渡辺麻友'] },
  sales: { unit: 'Nikkan Sports reported Oricon chart sales', first_week_units: 1129000, combined_catalogue_units: 20300000,
    composition: { singles: [29, 17597000], albums: [11, 2703000] }, speed_comparison_units: 19546000, not_shipments_or_individual: true },
  gap: { minimum: [1561, 1561], preferred: [3021, 3021], rows_crossing_minimum: 0 },
  validation: { prior_checks: prior.checks.length, prior_tuples_unchanged: changed.length, current_checks: current.checks.length,
    passed: current.passed, inherited_failures: current.failed, new_check: added[0], new_or_changed_failures: newFailures.length, exit_code: 1 },
  runtime_verified: false, full_denominator: null, unique_family_need: null, overall_completion_percent: null,
});

const files = [
  'scripts/research-h798-uza-sales-milestone-owner-crosswalk.mjs', 'scripts/finalize-h798-uza-sales-milestone-owner-crosswalk.mjs', 'scripts/validate-r15-research.mjs',
  ownerPath, budgetPath, 'data/research/2026-10-25-akb-milestones/sources.json', 'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json', 'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json', matrixPath, 'output/r15-summary.json', 'output/r15/research-validation.json',
  'docs/research/akb-2012-uza-chart-sales-milestone-h798.md', 'docs/qa/h798-report.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
  outRoot + '/core-apply-result.json', outRoot + '/r15-current-after-h798.json', outRoot + '/validation-delta.json', preRoot + '/manifest.json',
];
const post = { id: 'H798-postwrite', created_at: date, file_count: files.length,
  files: files.map((rel) => ({ path: rel, bytes: fs.statSync(path.join(root, rel)).size, sha256: sha(path.join(root, rel)) })) };
fs.mkdirSync(path.join(root, outRoot, 'postwrite-2026-11-26'), { recursive: true });
write(outRoot + '/postwrite-2026-11-26/manifest.json', post);
console.log(JSON.stringify({ id, validation: { checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, exit_code: 1 },
  prior_tuples_unchanged: changed.length, new_check: added[0].status, new_or_changed_failures: newFailures.length,
  owner_rows: 12, minimum_gap: [1561, 1561], preferred_gap: [3021, 3021], matrix: matrix.counts,
  research_checkpoints: matrix.research_budget_checkpoints.length, prewrite_files: pre.file_count, postwrite_files: post.file_count,
  runtime_verified: false }, null, 2));
