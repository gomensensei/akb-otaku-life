import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const today = '2026-11-26';
const readJson = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const writeJson = (p, v) => { const target = resolve(root, p); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, JSON.stringify(v, null, 2) + '\n', 'utf8'); };
const writeText = (p, v) => { const target = resolve(root, p); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, v, 'utf8'); };
const replaceOnce = (p, before, after) => { const target = resolve(root, p); const text = readFileSync(target, 'utf8'); if (text.split(before).length !== 2) throw new Error(p + ': expected one anchor: ' + before); writeFileSync(target, text.replace(before, after), 'utf8'); };

const baseline = readJson('output/h810/r15-current-after-h810.json');
const current = readJson('output/r15/research-validation.json');
const tuple = (row) => JSON.stringify([row.name, row.status, row.reason ?? null]);
const before = new Map(baseline.checks.map((x) => [x.name, tuple(x)]));
const after = new Map(current.checks.map((x) => [x.name, tuple(x)]));
const missing = [...before.keys()].filter((name) => !after.has(name));
const changed = [...before.keys()].filter((name) => after.has(name) && before.get(name) !== after.get(name)).map((name) => ({ name, before: baseline.checks.find((x) => x.name === name), after: current.checks.find((x) => x.name === name) }));
const additions = current.checks.filter((x) => !before.has(x.name));
const h811 = additions.find((x) => x.name === 'H811 preserves the ten-site roster through an explicit name-to-identity crosswalk without changing coverage');
const newOrChangedFailures = additions.filter((x) => x.status === 'FAIL').length + changed.filter((x) => x.after.status === 'FAIL').length;
if (missing.length || changed.length || additions.length !== 1 || h811?.status !== 'PASS' || newOrChangedFailures !== 0 || current.checks.length !== 688 || current.passed !== 500 || current.failed !== 188) throw new Error('H811 must preserve all H810 tuples and add one PASS without changing the 188 inherited failures.');

const delta = {
  id: 'H811-R15-validation-delta', created_at: today,
  before: { checks: baseline.checks.length, passed: baseline.passed, failed: baseline.failed },
  after: { checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: 1 },
  old_checks_missing: missing, old_status_or_reason_changes: changed, new_checks: additions,
  new_or_changed_failures: newOrChangedFailures,
  conclusion: 'All 687 H810 name/status/reason tuples are unchanged. H811 adds one PASS. The 188 inherited failures remain and cause exit code 1; no new or changed failure was introduced.',
};
writeJson('output/h811/r15-current-after-h811.json', current);
writeJson('output/h811/validation-delta.json', delta);

const report = `# H811 QA｜「誰かのために」十地訪問姓名／身份交叉表

- 資料來源：AKB48官方報告與2013-03-11 ORICON同期報道均直接重開；兩者都列出十個地點、每地六名，共60個來源姓名。官方報告並記錄四個劇場的特別公演；這批只修身份索引，不把場館出席變成玩家經歷。
- 交叉表：parent＋十個地點事件共11列，120個姓名參照；59個可唯一對應的身份在兩層各列一次，共118個ID參照。松井玲奈在parent及山田町子表保持name-only，表示一個未解身份，不是兩個不同的人。
- 保留範圍：60個來源姓名與原有59個parent IDs／各地ID sets未改；61條既有owner links全部逐條符合所屬地點名單與身份登記。兩個重複link group（大島優子／大槌町、横山由依／山田町）原樣保留，不推測原因。
- 新增：11個明確crosswalk、1份machine audit、2來源重查時間戳與1個matrix research note。新增來源／claim／event／owner row／member-year／topic credit／playable event／acceptance row均為0。
- R15：688 checks／500 PASS／188 inherited FAIL／exit 1；H810舊687 tuples全不變，H811新check PASS，新／改FAIL 0。這是資料索引完整性檢查，不是玩法驗收。
- Runtime/save/replay/UI未改；history acceptance matrix仍619 rows／618 checks／0 fully verified／71 partial／525 gaps／26 reference-only／0 runtime-verified。`;
writeText('docs/qa/h811-report.md', report + '\n');

const research = `# H811｜2013「誰かのために」十地訪問姓名／身份交叉表

## 目的與邊界

修正閱讀者容易將來源姓名陣列與壓縮後的member ID陣列逐格配對的風險。這是現有資料的身份crosswalk與檢核改善，不新增史實事件、成員經歷、人年信用或可玩內容。

## 核對結果

- 2013-03-11十個地點，每地六名，來源合計60個姓名；十地名單內60個字面姓名各自唯一。ORICON同期報道及AKB48官方專案報告均列名單與地點。
- 現有身份登記可為59個姓名找到唯一exact-name ID；「松井玲奈」在本專案現有chronology登記沒有唯一exact-name對應，因此只保留source name，不猜測或新建身份。
- parent event與十個地點子event各加入具名crosswalk；讀取時以source_name_ja查找，不可將compact member_ids按索引位置配給全部姓名。
- 原有61條地點owner links逐條符合子表姓名及identity ID；對照後有59個unique owner IDs及兩組重複link：大島優子／大槌町、横山由依／山田町。這兩組保持原樣，未推定重複的來源或含意。
- 新crosswalk總共120個姓名參照、118個resolved identity references及2個name-only references；兩個name-only參照對應同一位來源姓名松井玲奈在parent及山田町兩個層級的重複記錄。

## 來源及引用層級

- AKB48官方「誰かのために」專案報告，原始發布日期未顯示；重查日期2026-11-26。支持十地、每地六人、地點／會場、現場歌單、四劇場特別公演及免費入場／期間限定免費配信。它不證明任何玩家能到場或收看。
- ORICON同期報道，2013-03-11 20:00；重查日期2026-11-26。列出十地成員名單，並將14:46默哀的264人描述為全國14處合計；不可將264錯寫為十地訪問人數。

## 玩法界線

十地名單本身只支持成員公開團體行程。不得推成玩家曾到校園／社區場地、看過現場、個別居民或粉絲參與、或某成員和玩家有私人互動。若日後另做粉絲遭遇，必須依當時可得的媒體／免費劇場／配信資訊另建玩家接觸條件與source-backed內容。

## 驗證及變更

- 只執行 node scripts/validate-r15-research.mjs：688 checks／500 PASS／188 inherited FAIL／exit 1；H810原有687個name/status/reason tuples全不變，H811新check PASS，新／改FAIL 0。
- 事件姓名、ID陣列，member-event rows及member-year coverage均與prewrite snapshot相同。只刷新S986/S987重查metadata、加入crosswalk、audit與matrix研究註記。
- history interaction matrix維持619 rows／618 checks；無acceptance row、無playable event、runtime_verified=false。
`;
writeText('docs/research/akb-2013-dareka-name-identity-crosswalk-h811.md', research + '\n');

const progressBlock = [
  '<!-- H811-STATUS-BEGIN -->',
  '# H811｜「誰かのために」十地訪問姓名／身份交叉表',
  '',
  '- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H810基線6,324 member-event rows／1,377 known member-years／最低與偏好gap 1,509／2,956；matrix 619 rows／618 checks → 直接重開ORICON同期報道及AKB48官方報告，修補parent＋十地共11個event的120個姓名參照crosswalk；來源／claim／event／owner row／member-year／topic credit／playable event新增0 → R15 688 checks／500 PASS／188 inherited FAIL／exit 1；H810舊687 tuples不變，H811新PASS，新／改FAIL 0 → 下一步由已知年度缺額和mandatory事件索引挑一個source-backed高覆蓋題材，計算去重後新增量。',
  '- **對照結果：**60個來源姓名各自唯一；59個已有唯一ID，松井玲奈保持name-only。parent及十地共120次姓名參照中118可映射，2次是同一未解姓名於兩層的重複表示。',
  '- **既有owner保留：**61條地點連結全部符合對應子表和登記身份；59個unique ID，兩組重複link（大島優子／大槌町、横山由依／山田町）未刪除、未推測原因。事件的name及ID陣列未改。',
  '- **矩陣／凍結：**僅加1項research_design_note，acceptance rows仍619／618／0 full／71 partial／525 gap／26 reference-only／0 runtime；member-year分母與全局完成率仍unknown。runtime/save/replay/UI未改。',
  '<!-- H811-STATUS-END -->', ''
].join('\n');
replaceOnce('PROGRESS.md', '<!-- H810-STATUS-BEGIN -->', progressBlock + '<!-- H810-STATUS-BEGIN -->');

const taskBlock = [
  '<!-- H811-TASKS-BEGIN -->',
  '# H811｜2013十地訪問名單identity crosswalk',
  '',
  '- [x] 直接重開ORICON同期報道及官方專案報告；核對十地、每地六人、四劇場事件的來源範圍。',
  '- [x] 為parent及十個地點event建立source-name → exact identity／name-only crosswalk；明示compact member_ids不可與完整姓名陣列按位配對。',
  '- [x] 對照61條既有owner links：全數吻合；保留大島優子／大槌町與横山由依／山田町兩組重複link，不新增人年信用。',
  '- [x] 新增研究audit、QA及R15 assertion；688 checks／500 PASS／188 inherited FAIL，祖先687 tuples不變，新／改FAIL 0。',
  '- [x] 更新來源重查、history matrix research note、PROGRESS、README、source inventory及交接。',
  '- [ ] 下一批：先用mandatory年度事件與現有member-year/topic索引算出候選事件去重後的新增覆蓋，再決定是否納入；禁止按原始姓名或links數直接當topic信用。',
  '<!-- H811-TASKS-END -->', ''
].join('\n');
replaceOnce('TASKS.md', '<!-- H810-TASKS-BEGIN -->', taskBlock + '<!-- H810-TASKS-BEGIN -->');

const handoffBlock = [
  '<!-- H811-HANDOFF-BEGIN -->',
  '## H811 handoff｜2013「誰かのために」十地訪問交叉表修復',
  '',
  '- H810基線：6,324 member-event rows／1,377 known member-years／raw minimum/preferred gap 1,509／2,956；history acceptance matrix 619／618、0 full／71 partial／525 gap／26 reference-only／0 runtime。完整member-year分母、unique event-family need及overall百分比仍unknown。',
  '- Sources S986 ORICON同期報道及S987 AKB48官方報告於2026-11-26直接重開。兩者支持十地、每地6人；ORICON說14處共264人於14:46默哀，官方報告另記四個劇場的特別公演。官方頁原發布日期unknown。',
  '- Parent＋十地共11個event新增crosswalk、120個姓名參照；59個unique resolved IDs，松井玲奈仍name-only（parent／山田町各一個參照）。既有60名單／member ID set、61條owner rows及coverage未改。兩組重複owner rows明確保留。',
  '- R15 688／500 PASS／188 inherited FAIL／exit 1；687個H810舊tuples不變，H811新增PASS，新／改FAIL 0。證據：output/h811/r15-current-after-h811.json、output/h811/validation-delta.json。',
  '- 僅research identity repair；沒有event/topic/member-year/playable/acceptance/runtime增量。不要宣稱玩家到訪場地、出席劇場或收看免費配信。',
  '- 唯一指定驗證器：node scripts/validate-r15-research.mjs。勿跑build/game/browser/UI/save/replay tests；runtime baseline與0.11 frozen boundary保持。',
  '<!-- H811-HANDOFF-END -->', ''
].join('\n');
replaceOnce('CODEX_HANDOFF.md', '<!-- H810-HANDOFF-BEGIN -->', handoffBlock + '<!-- H810-HANDOFF-BEGIN -->');

const debugBlock = [
  '<!-- H811-DEBUG-BEGIN -->',
  '## H811 debug｜60人姓名與59個resolved IDs不可zip',
  '',
  '- 官方／同期名單共60個source names，各地各6；松井玲奈目前無唯一exact-name chronology identity，保留name-only。compact IDs與source names不作index-wise mapping。',
  '- 61條owner links只有59個unique IDs，兩組重複links為大島優子／大槌町、横山由依／山田町；全數符合事件source roster，保留不刪。',
  '- R15 688／500 PASS／188 inherited FAIL；H810舊687 tuples unchanged；H811 PASS，new/changed failures 0。H811不是playable或acceptance工作。',
  '<!-- H811-DEBUG-END -->', ''
].join('\n');
replaceOnce('DEBUG_HANDOFF.md', '<!-- H810-DEBUG-BEGIN -->', debugBlock + '<!-- H810-DEBUG-BEGIN -->');

const readmeBlock = [
  '<!-- H811-README-BEGIN -->',
  '### H811研究稽核｜2013十地訪問名單crosswalk',
  '',
  '為官方與同期十地名單補parent及十個地點event的明確姓名／身份對照。60個來源姓名中59個可用現有登記唯一映射；松井玲奈保持name-only。原有61條owner links全部吻合並保留兩組重複列。R15 688／500 PASS／188既有FAIL，H810舊687 tuples不變；純索引修補，未形成新事件或玩法。',
  '<!-- H811-README-END -->', ''
].join('\n');
replaceOnce('README.md', '<!-- H810-README-BEGIN -->', readmeBlock + '<!-- H810-README-BEGIN -->');

const sourceBlock = [
  '<!-- H811-SOURCE-BEGIN -->',
  '## H811 source recheck｜2013年「誰かのために」十地訪問',
  '',
  '- AKB15-S986 [ORICON同期報道](https://www.oricon.co.jp/news/2022484/full/), 2013-03-11 20:00 JST; directly reopened 2026-11-26. Lists 60 names across ten locations; describes the 264-person 14:46 silence across all fourteen locations, not the ten visits alone.',
  '- AKB15-S987 [AKB48官方專案報告](https://www.akb48.co.jp/darekanotameni/report.php); directly reopened 2026-11-26. Supports six visitors per location, names/venues, the separate four-theater special performance and the historical free access terms. Original page publication timestamp remains unknown.',
  '- Reused source and event IDs. No source, claim, event, owner link, member-year or topic credit added; metadata only records this direct re-open and the event records now contain explicit crosswalks.',
  '<!-- H811-SOURCE-END -->', ''
].join('\n');
replaceOnce('SOURCE_INVENTORY.md', '<!-- H810-SOURCE-BEGIN -->', sourceBlock + '<!-- H810-SOURCE-BEGIN -->');

const summary = readJson('output/r15-summary.json');
summary.h811_name_identity_crosswalk = {
  status: 'validated_research_integrity_only',
  artifact: 'docs/research/akb-2013-dareka-name-identity-crosswalk-h811.md',
  machine_audit: 'data/research/2026-10-25-akb-milestones/akb-2013-dareka-name-identity-crosswalk-audit-h811.json',
  event_records_with_crosswalk: 11, source_name_references: 120, resolved_identity_references: 118,
  name_only_references: 2, unique_source_names: 60, unique_resolved_visitors: 59,
  existing_owner_rows_preserved: 61, owner_rows_added: 0, topic_credits_added: 0, member_year_rows_added: 0,
  playable_events_added: 0, acceptance_rows_added: 0, runtime_verified: false,
  r15_validation: { checks: current.checks.length, passed: current.passed, inherited_failed: current.failed, exit_code: 1, h811_check: 'PASS', old_h810_tuples_unchanged: baseline.checks.length, new_or_changed_failures: newOrChangedFailures, evidence: 'output/h811/validation-delta.json' },
};
writeJson('output/r15-summary.json', summary);

const paths = [
  'scripts/research-h811-dareka-name-crosswalk.mjs', 'scripts/finalize-h811-dareka-name-crosswalk.mjs', 'scripts/validate-r15-research.mjs',
  'data/research/2026-10-25-akb-milestones/events.json', 'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/akb-2013-dareka-name-identity-crosswalk-audit-h811.json',
  'config/qa/history-interaction-matrix.json', 'docs/research/akb-2013-dareka-name-identity-crosswalk-h811.md', 'docs/qa/h811-report.md',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md',
  'output/r15-summary.json', 'output/r15/research-validation.json', 'output/h810/r15-current-after-h810.json',
  'output/h811/r15-current-after-h811.json', 'output/h811/validation-delta.json', 'output/h811/prewrite-2026-11-26/manifest.json',
  'output/h811/prewrite-2026-11-26/data__research__2026-10-25-akb-milestones__member-events.json',
];
const files = paths.map((path) => {
  const target = resolve(root, path);
  if (!existsSync(target)) throw new Error('Missing postwrite input: ' + path);
  const bytes = readFileSync(target);
  return { path, bytes: statSync(target).size, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() };
});
writeJson('output/h811/postwrite-2026-11-26/manifest.json', { id: 'H811-postwrite-manifest', created_at: today, file_count: files.length, files });
console.log(JSON.stringify({ id: 'H811', status: 'finalized_research_integrity_not_playable', checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, h811_check: h811.status, old_h810_tuples_unchanged: baseline.checks.length, new_or_changed_failures: newOrChangedFailures, crosswalk_records: 11, source_name_references: 120, owner_rows_preserved: 61, topic_credits_added: 0, manifest_files: files.length }, null, 2));
