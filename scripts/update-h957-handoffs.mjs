import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MATRIX = path.join(ROOT, 'config', 'qa', 'playable-slice-matrix.json');
const PREWRITE = path.join(ROOT, 'output', 'h957', 'prewrite', 'playable-slice-matrix.json');
const REPORT = path.join(ROOT, 'output', 'h957', 'v11-choice-reason-reachability-h957.json');
const EVIDENCE = [
  'scripts/audit-h957-v11-choice-reachability.mjs',
  'docs/research/v11-choice-reason-reachability-h957.md',
  'docs/qa/h957-v11-choice-reason-reachability-acceptance.md',
  'output/h957/v11-choice-reason-reachability-h957.json',
  'output/h956/accessor-dependency-versions-h956.json',
  'output/h954/save-dispatch-version-coverage-h954-r4.json',
];
const CRITERION = 'Statically inventory generated v11 AKB action tags and plan-pool IDs, intersect with active/v11 choiceReason branches, and report limits. This is not runtime compatibility proof; member_focus event-scope parity remains unknown.';
const sep = /\r?\n---\r?\n/;
function assert(ok, message) { if (!ok) throw new Error(message); }
function replaceTop(name, heading, body) {
  const file = path.join(ROOT, name), original = fs.readFileSync(file, 'utf8');
  assert(original.startsWith(heading), `${name}: unexpected current heading`);
  const boundary = sep.exec(original);
  assert(boundary, `${name}: historical boundary missing`);
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(file, body.trimEnd().replace(/\r?\n/g, eol) + eol + eol + original.slice(boundary.index).replace(/^\r?\n/, ''), 'utf8');
}
try {
  const report = JSON.parse(fs.readFileSync(REPORT, 'utf8'));
  assert(report.batch === 'H957' && report.checks.length === 8, 'H957 report incomplete');
  assert(report.result === 'PASS_STATIC_V11_CHOICE_REASON_REACHABILITY_INVENTORY', 'H957 inventory did not pass its bounded static checks');
  const raw = fs.readFileSync(MATRIX), matrix = JSON.parse(raw.toString('utf8'));
  assert(matrix.features?.length === 187, 'feature count changed; refusing H957 update');
  const feature = matrix.features.find((row) => row.acceptance?.some((item) => item.id === 'H877-AF'));
  assert(feature && !feature.acceptance.some((item) => item.id === 'H877-AG'), 'H877-AF missing or H877-AG already exists');
  assert(feature.acceptance.length === 32, `unexpected H877 acceptance count ${feature.acceptance.length}`);
  assert(!fs.existsSync(PREWRITE), 'H957 prewrite matrix already exists');
  const targets = [
    ['README.md', '# 最新進度｜H956'], ['PROGRESS.md', '# 最新進度｜H956'],
    ['TASKS.md', '# 最新任務｜H956｜accessor dependency versions'],
    ['CODEX_HANDOFF.md', '# Latest handoff｜H956 accessor helper and import dependency crosswalk'],
    ['DEBUG_HANDOFF.md', '# 最新DEBUG／驗收交接｜H956 accessor dependencies'],
  ];
  for (const [name, heading] of targets) {
    const text = fs.readFileSync(path.join(ROOT, name), 'utf8');
    assert(text.startsWith(heading) && sep.test(text), `${name}: header/boundary validation failed`);
    sep.lastIndex = 0;
  }
  fs.mkdirSync(path.dirname(PREWRITE), { recursive: true });
  fs.writeFileSync(PREWRITE, raw, { flag: 'wx' });
  feature.acceptance.push({ id: 'H877-AG', criterion: CRITERION, implemented: true, runtime_verified: false, evidence: EVIDENCE });
  matrix.updated_at = '2026-12-01';
  const eol = raw.toString('utf8').includes('\r\n') ? '\r\n' : '\n';
  fs.writeFileSync(MATRIX, (JSON.stringify(matrix, null, 2) + '\n').replace(/\n/g, eol), 'utf8');
  const count = feature.acceptance.length;
  const top = {
    'README.md': [
      '# 最新進度｜H957（2026-12-01：v11 AKB choice reason 可達性）', '',
      '- H957 靜態盤點 v11 AKB action union 及 producer：11種 action type；reason helper交集為`member_focus`／`apply`。v11兩個plan pool ID是`dome-2012`、`budokan-20`；active新增的候補／日期欄位及指定巡演年齡例外不在這批舊choice形狀內。',
      '- `member_focus`仍有未核完的資料面：active改用event-scoped member eligibility／event roster；未做舊moment與member scope逐項join，未確認具體舊choice會否被禁用。',
      `- H957 8/8靜態inventory PASS；新增H877-AG；matrix187／acceptance${count}。runtime_verified=false；沒有engine、save/schema或RNG改動。`,
      '- **下一入口H958：**逐項join v11產生member_focus的歷史moment/member ID與active eventScopes，量化可比較項、差異及真正缺資料項；仍不改route。',
      '- 未跑compiler/build/tests/browser/gameplay/save-load/replay/R15；成員／事件整體母數及完成率unknown。',
      '', '## H956 已完成', '',
      '- accessor dependency crosswalk已記錄五個engine的helpers／JOBS／AKB life imports；工作資源讀取欄位無差異，但reason helper版本不同。',
    ].join('\n'),
    'PROGRESS.md': [
      '# 最新進度｜H957（2026-12-01：v11 AKB choice reason 可達性）', '',
      '## 基線 → 本輪新增 → 實際驗證 → 下一入口', '',
      '- **基線：**H954確認`.11`沒有active `resources`／`choiceReason`直接route；H956確認`.11`載入versioned `akb-life-v11.ts`，reason helper不同於active。',
      '- **本輪新增：**比對 v11 `AkbAction` union、life producers、v11 plan moments、active/v11 reason branch，以及 `memberIsEligible`／`poolCapacity` helper shape。',
      `- **實際驗證：**node --check scripts/audit-h957-v11-choice-reachability.mjs及靜態runner ${report.checks.filter((x) => x.passed).length}/${report.checks.length} PASS；11 action types、${report.counts.planMoments}個plan moments、reason交集兩類。`,
      '- **結果：**舊apply只帶count；v11 plan pool IDs為`dome-2012`及`budokan-20`，不含active的柏木由紀2016巡演特殊年齡池。舊reserve沒有`eventDate`。新增active waitlist/date/reserve-date guards對舊型別不可達。',
      '- **未決：**active member_focus使用event roster及event-scoped eligibility；舊producer使用v11 `moment.memberIds`及日期型eligibility。尚未逐位join來源名單，不能聲稱個案必然一致或有錯。',
      `- **範圍／完整度：**matrix${matrix.features.length} features、H877 acceptance${count}；runtime_verified=false；完整成員年度資料分母與overall completion仍unknown。`,
      '- **下一入口：**H958只讀join舊版實際生成member_focus候選與active member/moment資料，分出相同、範圍差異、身份缺失、未研究；不改engine。',
      '- 未跑compiler/build/tests/browser/gameplay/save-load/replay/R15；無source/schema/save/RNG/player-data變更。',
    ].join('\n'),
    'TASKS.md': [
      '# 最新任務｜H957｜v11 choice reason reachability', '',
      '- [x] 列舉v11 AKB action types與literal producers，交叉比對active／v11 reason branches。',
      '- [x] 核對v11 plan pool IDs、apply/reserve欄位及active新guard可達性。',
      '- [x] 寫入H957研究／QA、H877-AG、matrix187／acceptance' + count + '與handoffs。',
      '- [ ] H958：逐項join舊member_focus moment/member候選與active event-scope資料；未知與缺資料分開。',
      '', '---', '', '# 歷史任務｜H956｜accessor dependency versions', '',
      '- [x] 核對active及舊版JOBS、life imports與resources/reason helpers；差異以來源scope記錄。',
    ].join('\n'),
    'CODEX_HANDOFF.md': [
      '# Latest handoff｜H957 v11 AKB choice reason reachability', '',
      '- Artifacts: `scripts/audit-h957-v11-choice-reachability.mjs`, `output/h957/v11-choice-reason-reachability-h957.json`, H957 research/QA docs.',
      '- 8/8 bounded static inventory checks pass. v11 action type set has 11 tags; reason-branch intersection is `member_focus` and `apply`. The v11 plan catalog maps to `dome-2012` and `budokan-20`; no active Kashiwagi first-tour pool ID. Old apply has no dates/waitlist, old reserve no eventDate.',
      '- Active member_focus checks event roster and may use per-event `eventScopes`; v11 producer uses versioned `moment.memberIds` and date-only eligibility. Specific mismatches remain unknown until H958 joins all generated candidates and active data.',
      `- H877-AG static-only; matrix187, acceptance${count}, runtime_verified=false. No engine/save/schema/RNG/player changes; no compiler/build/tests/browser/gameplay/save-load/replay/R15.`,
      '- Next H958: cross-join v11 generated member_focus candidates against active moment/member scope sources and report equal/different/unknown rows without changing routing.',
      '', '## Historical handoff｜H956 accessor helper and import dependency crosswalk',
    ].join('\n'),
    'DEBUG_HANDOFF.md': [
      '# 最新DEBUG／驗收交接｜H957 choice reachability', '',
      '- H957 8/8 `PASS_STATIC_V11_CHOICE_REASON_REACHABILITY_INVENTORY`；v11 action tags 11；reason交集`member_focus`／`apply`。',
      '- v11 apply shape無dates/waitlist，reserve無eventDate；plan IDs `dome-2012`、`budokan-20`。新增active條件不會因這些欄位被舊choice觸發；巡演年齡特例池不在舊plan catalog。',
      '- member_focus資料語義尚未逐成員join；不可宣稱runtime相容，`runtime_verified=false`。',
      `- H877-AG已加入；matrix187／acceptance${count}。沒有compiler/build/tests/browser/gameplay/save-load/replay/R15。`,
      '- 下一入口H958：靜態逐項比對old member_focus candidate IDs與active eventScopes。',
    ].join('\n'),
  };
  for (const [name, heading] of targets) replaceTop(name, heading, top[name]);
  process.stdout.write(`H957 handoffs updated; H877 acceptance=${count}; features=${matrix.features.length}.\n`);
} catch (error) {
  process.stderr.write(`H957 handoff update failed: ${error.message}\n`);
  process.exitCode = 1;
}
