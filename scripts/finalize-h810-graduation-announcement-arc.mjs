import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const today = '2026-11-26';
const readJson = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const writeJson = (p, v) => { const target = resolve(root, p); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, JSON.stringify(v, null, 2) + '\n', 'utf8'); };
const replaceOnce = (p, before, after) => { const target = resolve(root, p); const text = readFileSync(target, 'utf8'); if (text.split(before).length !== 2) throw new Error(p + ': expected one anchor: ' + before); writeFileSync(target, text.replace(before, after), 'utf8'); };

const baseline = readJson('output/h809/r15-current-after-h809.json');
const current = readJson('output/r15/research-validation.json');
const tuple = (row) => JSON.stringify([row.name, row.status, row.reason ?? null]);
const before = new Map(baseline.checks.map((x) => [x.name, tuple(x)]));
const after = new Map(current.checks.map((x) => [x.name, tuple(x)]));
const missing = [...before.keys()].filter((name) => !after.has(name));
const changed = [...before.keys()].filter((name) => after.has(name) && before.get(name) !== after.get(name)).map((name) => ({ name, before: baseline.checks.find((x) => x.name === name), after: current.checks.find((x) => x.name === name) }));
const additions = current.checks.filter((x) => !before.has(x.name));
const h810 = additions.find((x) => x.name === 'H810 links the five-member graduation announcement to the existing shared arc without duplicate topic credit');
const newOrChangedFailures = additions.filter((x) => x.status === 'FAIL').length + changed.filter((x) => x.after.status === 'FAIL').length;
if (missing.length || changed.length || additions.length !== 1 || h810?.status !== 'PASS' || newOrChangedFailures !== 0 || current.checks.length !== 687 || current.passed !== 499 || current.failed !== 188) throw new Error('H810 must preserve all 686 H809 tuples, add one PASS, and retain 188 inherited failures.');
const delta = {
  id: 'H810-R15-validation-delta', created_at: today,
  before: { checks: baseline.checks.length, passed: baseline.passed, failed: baseline.failed },
  after: { checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: 1 },
  old_checks_missing: missing, old_status_or_reason_changes: changed, new_checks: additions, new_or_changed_failures: newOrChangedFailures,
  conclusion: 'All 686 H809 name/status/reason tuples are unchanged. H810 adds one PASS. The 188 inherited failures remain and cause exit code 1; no new or changed failure was introduced.',
};
writeJson('output/h810/r15-current-after-h810.json', current);
writeJson('output/h810/validation-delta.json', delta);

replaceOnce('docs/research/akb-2008-graduation-announcement-arc-design-h810.md', '# H810｜五位一期生宣布畢業：公告與告別舞台之間\n', '# H810｜五位一期生宣布畢業：公告與告別舞台之間\n\nR15：687 checks／499 PASS／188 inherited FAIL／exit 1；H809原有686個name/status/reason tuples全不變，H810新check PASS，新／改FAIL 0。研究設計稿，未接入runtime。\n');
replaceOnce('docs/qa/h810-report.md', '- 唯一允許驗證：node scripts/validate-r15-research.mjs。預期新增H810一項PASS，祖先H809 tuples不變；既有失敗保持原狀。', '- R15實際結果：687 checks／499 PASS／188 inherited FAIL／exit 1；H809原有686個name/status/reason tuples全不變，H810新check PASS，新／改FAIL 0。');

const progressBlock = [
'<!-- H810-STATUS-BEGIN -->',
'# H810｜五位一期生畢業公告到告別場的連鎖遭遇',
'',
'- **基線 → 本輪新增 → 實際驗證 → 下一入口：**H809基線6,319 member-event rows／1,377 known member-years／最低與偏好gap 1,509／2,956 → 直接重開官方公告S338，新增五名成員公告階段關聯列（同topic、member_year_counted=false），寫9節點公告／延後接觸／生活限制／記憶設計；新來源／claim／event／member-year／topic credit／playable event皆0 → R15 687 checks／499 PASS／188 inherited FAIL／exit 1；H809全部686 tuples不變，H810新增PASS，新／改FAIL 0 → 下一步找能增加獨立topic credit的高確定性必納事件；不把同一畢業弧重複算量。',
'- **事件界線：**官方2008-10-06公告明列五人，將10-11列為預定最後劇場公演、11-23列為NHK Hall畢業場；不得把10-11預定日期當作已核實as-run，也不把玩家能否出席當史實。',
'- **覆蓋結果：**owner rows總數6,324（其中H810補5條關聯）；年度topic信用新增0，已知member-years與gap未變。Matrix acceptance仍619／618／0 full／71 partial／525 gap／26 reference-only／0 runtime；分母及整體百分比仍unknown。',
'- **凍結：**growth-0.90.0／moments v79／members v43／schema1；研究設計稿，runtime/save/replay/UI未改。',
'<!-- H810-STATUS-END -->',''
].join('\n');
replaceOnce('PROGRESS.md', '<!-- H809-STATUS-BEGIN -->', progressBlock + '<!-- H809-STATUS-BEGIN -->');

const taskBlock = [
'<!-- H810-TASKS-BEGIN -->',
'# H810｜公告與最終舞台之間的五人畢業弧',
'',
'- [x] 直接重開AKB官方博客，核對五人、公開訊息與10-11預定／11-23畢業日期的不同語義。',
'- [x] 把五條公告owner link連到同一既有畢業topic_group，標記member_year_counted=false；避免重複題材信用。',
'- [x] 寫9節點設計圖、研究說明及QA；保留新飯、未接觸、延後、略過、生活衝突和非消費路徑。',
'- [x] R15 687 checks：499 PASS／188 inherited FAIL／exit 1；H809原有686 tuples全不變，H810新check PASS，新／改FAIL 0。',
'- [x] 更新來源重查、Matrix research note、PROGRESS、README、handoffs及pre/postwrite hash。',
'- [ ] 下一步：挑一件能補獨立topic信用的來源確定事件，依已知缺額評估其新增量，不再用同一事件弧湊年目標。',
'<!-- H810-TASKS-END -->',''
].join('\n');
replaceOnce('TASKS.md', '<!-- H809-TASKS-BEGIN -->', taskBlock + '<!-- H809-TASKS-BEGIN -->');

const handoffBlock = [
'<!-- H810-HANDOFF-BEGIN -->',
'## H810 handoff｜2008五位一期生畢業公告到告別舞台',
'',
'- H809基線：6,319 member-event rows／1,377 known member-years／gap 1,509／2,956；matrix 619／618，0 full／71 partial／525 gap／26 reference-only／0 runtime；凍結growth0.90.0／moments v79／members v43／schema1。',
'- AKB官方公告S338於2026-11-26直接重開，正文與頁面元資料支持2008-10-06公告、五位成員公開訊息、10-11預定劇場千秋樂、11-23 NHK Hall畢業場；只把個人健康措辭作公開自述歸屬。',
'- 新增五條announcement-stage owner links，共用既有graduation topic_group且member_year_counted=false；owner rows總數6,324，unique topic credit／member-year／source／claim／event均不變。9節點互動設計僅research-only。',
'- R15 687 checks／499 PASS／188 inherited FAIL／exit 1；H809原有686 tuples完全不變，H810新check PASS，新／改FAIL 0。證據：output/h810/r15-current-after-h810.json、output/h810/validation-delta.json。',
'- 因H810補充列使歷史檢查需排除非信用links，已調整H783/H784 ancestry row counts；另修正H809 QA status assertion可接受待驗／已驗兩種狀態。H783/H784/H809及其餘舊tuples均恢復PASS。',
'- 不可宣稱10-11已按原計劃完成、玩家入場、票務機率或成員私下反應。Runtime/save/replay/UI/build/game/browser tests未改、未執行；只允許node scripts/validate-r15-research.mjs。',
'<!-- H810-HANDOFF-END -->',''
].join('\n');
replaceOnce('CODEX_HANDOFF.md', '<!-- H809-HANDOFF-BEGIN -->', handoffBlock + '<!-- H809-HANDOFF-BEGIN -->');

const debugBlock = [
'<!-- H810-DEBUG-BEGIN -->',
'## H810 debug｜畢業公告與最終舞台去重',
'',
'- AKB15-S338於2026-11-26直接重開。10-11是公告所述預定千秋樂，不是已核實as-run；11-23畢業場及成員名單由既有分層來源支持。',
'- 五條新增列均連到同一2008畢業arc，且member_year_counted=false；不縮小topic gap，不把公開自述升級成私人動機或醫療結論。',
'- R15 687／499 PASS／188 inherited FAIL；686個舊H809 tuples不變，H810 PASS。唯一驗證器：node scripts/validate-r15-research.mjs；exit 1來自原有188項。',
'<!-- H810-DEBUG-END -->',''
].join('\n');
replaceOnce('DEBUG_HANDOFF.md', '<!-- H809-DEBUG-BEGIN -->', debugBlock + '<!-- H809-DEBUG-BEGIN -->');

const readmeBlock = [
'<!-- H810-README-BEGIN -->',
'### H810研究設計｜五位一期生畢業公告與告別舞台',
'',
'將官方10月6日公告、10月11日預定劇場千秋樂及11月23日畢業場分開處理；五條公告階段成員連結沿用同一畢業topic，不另計年度信用。R15 687 checks／499 PASS／188既有FAIL，H809原686 tuples不變；仍屬research-only，未接入runtime。',
'<!-- H810-README-END -->',''
].join('\n');
replaceOnce('README.md', '<!-- H809-README-BEGIN -->', readmeBlock + '<!-- H809-README-BEGIN -->');

const sourceBlock = [
'<!-- H810-SOURCE-BEGIN -->',
'## H810 official source reuse｜2008五位一期生畢業公告',
'',
'- AKB15-S338 [AKB48 Official Blog「卒業発表」](https://ameblo.jp/akihabara48/entry-10148058474.html): directly reopened 2026-11-26; names five members, records member-attributed public messages, planned last theater performance 10-11 and AKB graduation 11-23 at NHK Hall.',
'- Existing announcement event and claims C327/C329 are reused. Five supplementary owner links connect the Oct 6 announcement to the same graduation topic already credited via the Nov 23 final-stage event; all five have member_year_counted=false. No new source, claim, group event, topic credit or member-year.',
'- The Oct 11 performance remains planned-only in this source; no player awareness or attendance inferred.',
'<!-- H810-SOURCE-END -->',''
].join('\n');
replaceOnce('SOURCE_INVENTORY.md', '<!-- H809-SOURCE-BEGIN -->', sourceBlock + '<!-- H809-SOURCE-BEGIN -->');

const summary = readJson('output/r15-summary.json');
summary.h810_design = {
  status: 'validated_research_only', artifact: 'docs/research/akb-2008-graduation-announcement-arc-design-h810.md',
  machine_graph: 'data/research/2026-10-25-akb-milestones/akb-2008-graduation-announcement-arc-design-h810.json',
  announcement_owner_links_added: 5, topic_credit_rows_added: 0, member_year_rows_added: 0,
  playable_events_added: 0, acceptance_rows_added: 0, runtime_verified: false,
  r15_validation: { checks: current.checks.length, passed: current.passed, inherited_failed: current.failed, exit_code: 1, h810_check: 'PASS', old_h809_tuples_unchanged: baseline.checks.length, new_or_changed_failures: newOrChangedFailures, evidence: 'output/h810/validation-delta.json' },
};
writeJson('output/r15-summary.json', summary);

const paths = [
  'scripts/research-h810-graduation-announcement-arc.mjs', 'scripts/finalize-h810-graduation-announcement-arc.mjs',
  'scripts/validate-r15-research.mjs', 'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-akb-milestones/akb-2008-graduation-announcement-arc-design-h810.json',
  'config/qa/history-interaction-matrix.json', 'docs/research/akb-2008-graduation-announcement-arc-design-h810.md',
  'docs/qa/h810-report.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json', 'output/r15/research-validation.json',
  'output/h810-validator-console.json', 'output/h809/r15-current-after-h809.json',
  'output/h810/r15-current-after-h810.json', 'output/h810/validation-delta.json',
  'output/h810/prewrite-2026-11-26/manifest.json',
];
const files = paths.map((path) => {
  const target = resolve(root, path);
  if (!existsSync(target)) throw new Error('Missing postwrite input: ' + path);
  const bytes = readFileSync(target);
  return { path, bytes: statSync(target).size, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() };
});
writeJson('output/h810/postwrite-2026-11-26/manifest.json', { id: 'H810-postwrite-manifest', created_at: today, file_count: files.length, files });
console.log(JSON.stringify({ id: 'H810', status: 'finalized_research_design_not_playable', checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, h810_check: h810.status, old_h809_tuples_unchanged: baseline.checks.length, new_or_changed_failures: newOrChangedFailures, announcement_owner_links_added: 5, topic_credit_rows_added: 0, manifest_files: files.length }, null, 2));
