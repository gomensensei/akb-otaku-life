import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backupDir = resolve(root, 'output/recovery/h239-pre-2026-11-06');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  scopes: 'data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  registerBuilder: 'scripts/build-member-roster-register.mjs',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2005-first-generation-final-audition-count-h239.md',
  progress: 'PROGRESS.md',
  tasks: 'TASKS.md',
  codexHandoff: 'CODEX_HANDOFF.md',
  debugHandoff: 'DEBUG_HANDOFF.md',
  readme: 'README.md',
  sourceInventory: 'SOURCE_INVENTORY.md',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const replaceOnce = (text, from, to, label) => {
  if (!text.includes(from)) throw new Error(`Could not find expected text for ${label}`);
  return text.replace(from, to);
};

if (!existsSync(backupDir)) mkdirSync(backupDir, { recursive: true });
for (const path of Object.values(paths)) {
  if (!existsSync(resolve(root, path))) {
    if (path === paths.report) continue;
    throw new Error(`Required H239 file is missing: ${path}`);
  }
  const backupPath = resolve(backupDir, path);
  if (!existsSync(backupPath)) {
    mkdirSync(resolve(backupPath, '..'), { recursive: true });
    copyFileSync(resolve(root, path), backupPath);
  }
}

const sources = read(paths.sources);
const claims = read(paths.claims);
const scopes = read(paths.scopes);
const matrix = read(paths.matrix);
const source = sources.find((row) => row.id === 'AKB15-S01');
const claim = claims.find((row) => row.id === 'AKB15-C01');
const h19 = matrix.rows.find((row) => row.id === 'H19');
if (!source || !claim || !h19) throw new Error('Missing official Chronicle source, 1期 recruitment claim, or H19 matrix row.');
if (source.url !== 'https://www.akb48.co.jp/about/chronicle/') throw new Error('Unexpected AKB15-S01 URL.');
const scopeId = 'akb-2005-10-30-first-generation-final-audition-pass-count';
if (scopes.scopes.some((row) => row.id === scopeId)) throw new Error('H239 scope record already exists; refusing to duplicate it.');

source.retrieved_at = '2026-11-06';
source.retrieval_status = 'directly_opened';
source.observed_via = 'Directly opened the current official AKB48 Chronicle on 2026-11-06. The 2006年4月25日 entry records 「第1回AKB劇場MTG」; the 2005-10-30 entry states 7,924 applicants, 45 selected for final screening, and 24 passing the final audition. The separate 2005-12-07 entry says 20 Team A members first stood on stage at a public rehearsal (first performance for media and second for the public); the 2005-12-08 entry gives 72 attendees at the theater opening ceremony, including involved parties and fans. These are differently scoped historical details, not a complete or mutually crosswalked 1期 membership list. The timeline is a current retrospective with publication date unknown.';
claim.claim = 'AKB48第一期招募於2005年7月開始；官方Chronicle記載10月30日最終甄選有24人合格。這是甄選通過數，不提供24人姓名，也不等同12月7日公開排練首次登台的Team A 20人或12月8日劇場開幕典禮出席數，更非完整歷史在籍名冊。';
claim.event_date = '2005-10-30';
claim.date_precision = 'Recruitment start: 2005-07 (month only); final audition count: 2005-10-30 per official retrospective chronology.';
claim.scope = 'Group recruitment; 24 final-audition passes are not a named roster, a count of active stage members, or the complete historical 1期 denominator.';

scopes.scopes.push({
  id: scopeId,
  cohort_label: '1期',
  scope_type: 'official_final_audition_pass_count',
  scope_date: '2005-10-30',
  official_scoped_count: 24,
  count_status: 'official_retrospective_count_of_final_audition_passes_only',
  official_complete_name_list_available_to_this_review: false,
  name_list_capture_status: 'official_chronicle_says_24_passed_final_audition_but_does_not_name_them',
  canonical_member_id_crosswalk_status: 'not_possible_from_this_bounded_source_because_no_names_are_given',
  canonical_member_ids: [],
  member_name_rows: [],
  source_ids: ['AKB15-S01'],
  claim_ids: ['AKB15-C01'],
  scope_note: 'This is only the 24-person count that the official retrospective says passed the 2005-10-30 final audition. The entry does not name those 24 people. It is distinct from the same Chronicle’s 20 Team A members who first stood on stage at the 2005-12-07 public rehearsal, and from the 72 people (including stakeholders and fans) at the 2005-12-08 theater opening ceremony. None of these counts is a complete historical 1期 active-member roster or a full member-year denominator; do not infer that the four-count difference between 24 and 20 represents departures or absence.',
  full_historical_cohort_denominator: null,
});

const scopeEvidencePath = `data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json#${scopeId}`;
if (!h19.evidence.includes(scopeEvidencePath)) h19.evidence.push(scopeEvidencePath);
const h19Clause = 'H239 uses the official Chronicle’s 24 final-audition passes on 2005-10-30 only as an unnamed intake count; the separate 20 Team A members at the 2005-12-07 public rehearsal and 72 opening-ceremony attendees are not a roster crosswalk, and all full 1期 membership and member-year denominators remain unknown.';
if (!h19.acceptance_contract.includes('H239 uses the official Chronicle')) h19.acceptance_contract += ` ${h19Clause}`;

writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.scopes, scopes);
writeJson(paths.matrix, matrix);

let builder = readText(paths.registerBuilder);
builder = replaceOnce(builder,
  "if (!Number.isInteger(scope.official_announced_member_count) || scope.official_announced_member_count < 1) throw new Error(`Invalid scoped count in ${scope.id}`);",
  "const scopedCount = scope.official_scoped_count ?? scope.official_announced_member_count;\n  if (!Number.isInteger(scopedCount) || scopedCount < 1) throw new Error(`Invalid scoped count in ${scope.id}`);",
  'generic bounded count validation');
builder = replaceOnce(builder,
  '下列數字只描述公告中清楚界定的隊伍席位／公開招募範圍。它們不代表歷年不重複身份數，也不取代逐人姓名映射與在籍區間核對。',
  '下列數字只描述來源清楚界定的局部範圍，例如隊伍席位、甄選通過數或單次公開名單。不同範圍不可互相當作同一批人交叉推算；它們不代表完整歷史身份數，也不取代逐人姓名映射與在籍區間核對。',
  'register report scope note');
builder = replaceOnce(builder,
  '| 路徑 | 日期 | 範圍 | 官方人數 | 可支持的結論 | 未解部分 |',
  '| 路徑 | 日期 | 範圍 | 來源明示數目 | 可支持的結論 | 未解部分 |',
  'register report count header');
builder = replaceOnce(builder,
  '${scope.official_announced_member_count} | ${scope.count_status}',
  '${scope.official_scoped_count ?? scope.official_announced_member_count} | ${scope.count_status}',
  'register report count value');
writeText(paths.registerBuilder, builder);

let validator = readText(paths.validator);
validator = validator.replaceAll(
  'memberRosterRegister.counts.roster_scope_count_records === 4 && memberRosterRegister.counts.cohort_paths_with_scoped_count_evidence === 2 && memberRosterRegister.counts.scopes_with_complete_named_list === 3',
  'memberRosterRegister.counts.roster_scope_count_records === 5 && memberRosterRegister.counts.cohort_paths_with_scoped_count_evidence === 3 && memberRosterRegister.counts.scopes_with_complete_named_list === 3',
);
if (!validator.includes("check('H239 1期 final-audition count stays distinct from stage and ceremony counts'")) {
  const anchor = "check('H238 22nd public debut snapshot remains event-scoped and separates its handshake schedule from attendance', () => {";
  if (!validator.includes(anchor)) throw new Error('Could not find validator insertion point after H238.');
  const h239Check = `check('H239 1期 final-audition count stays distinct from stage and ceremony counts', () => {
  const scope = rosterScopeEvidence.scopes.find((row) => row.id === '${scopeId}');
  const source = sources.find((row) => row.id === 'AKB15-S01');
  const claim = claims.find((row) => row.id === 'AKB15-C01');
  const row = historyMatrix.rows.find((row) => row.id === 'H19');
  const report = readFileSync(resolve(root, 'docs/research/akb-2005-first-generation-final-audition-count-h239.md'), 'utf8');
  requireValue(scope?.cohort_label === '1期' && scope.scope_type === 'official_final_audition_pass_count' && scope.scope_date === '2005-10-30' && scope.official_scoped_count === 24 && scope.canonical_member_ids.length === 0 && scope.member_name_rows.length === 0 && scope.full_historical_cohort_denominator === null, 'H239 must record only the unnamed 24-person final-audition pass count and keep the historical denominator unknown');
  requireValue(source?.retrieval_status === 'directly_opened' && source.retrieved_at === '2026-11-06' && source.observed_via.includes('7,924 applicants') && source.observed_via.includes('20 Team A members') && source.observed_via.includes('72 attendees'), 'H239 must capture the directly opened official Chronicle and its three separately scoped 2005 counts');
  requireValue(claim?.event_date === '2005-10-30' && claim.claim.includes('24人合格') && claim.claim.includes('20人') && claim.claim.includes('72名出席者') && scope.source_ids.includes('AKB15-S01') && scope.claim_ids.includes('AKB15-C01'), 'H239 must link the 24 audition passes while explicitly separating the 20-person rehearsal and 72-person ceremony counts');
  requireValue(row?.claim_ids.includes('AKB15-C01') && row.evidence.includes('data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json#${scopeId}') && row.runtime_status === 'partial_mechanism' && row.runtime_verified === false && report.includes('不嘗試用24減20推定') && report.includes('research-only'), 'H239 must enter H19 evidence without inventing member identities, transitions or playable status');
  requireValue(memberRosterRegister.counts.roster_scope_count_records === 5 && memberRosterRegister.counts.cohort_paths_with_scoped_count_evidence === 3 && memberRosterRegister.counts.scopes_with_complete_named_list === 3 && memberRosterRegister.cohorts.find((row) => row.cohort_label === '1期')?.verified_roster_denominator === null && coverage.counts.known_verified_member_year_records === 972 && coverage.counts.verified_member_year_denominator === null, 'H239 must update the bounded-count index while retaining unknown 1期 and member-year denominators');
  requireValue(sources.length === 1262 && claims.length === 1253 && groupEvents.length === 1010 && memberEvents.length === 3797, 'H239 must add no duplicate sources, claims, events, member candidates or member-years');
});

`;
  validator = validator.replace(anchor, `${h239Check}${anchor}`);
}
writeText(paths.validator, validator);

const report = `# H239 — 1期最終甄選數與早期舞台人數的範圍區分\n\n## 已核實的官方年表資料\n\nAKB48官方現行Chronicle的2005年10月30日條目記載：7,924人報名、45人進入最終甄選、24人通過最終甄選。該回顧頁沒有在這條目列出24人的姓名。[AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)\n\n同一頁另將2005年12月7日列為公開排練，寫明20名Team A成員首次站上舞台，第一場面向媒體、第二場面向公眾；12月8日的劇場開幕典禮則記有72名出席者，並包括相關人士與粉絲。三個數目分別是招募甄選、公開排練演出者及開幕典禮出席者，不能視為同一名冊口徑。官方Chronicle屬現行回顧年表，原始發布日期未建立。\n\n## 名冊索引處理\n\n新增的範圍證據只記「2005-10-30最終甄選24人合格」，不建立姓名列或canonical身份連結。20人公開排練數與72名典禮出席者只記作分開的上下文人數，不嘗試用24減20推定四人離隊、缺席或未登台。\n\n這筆證據不提供完整1期歷史成員名冊、正式加入日、活動起始日、個別離隊日期或人年分母。1期完整名冊及人年分母仍為unknown；不以單場演出名單、初期招募數或週年來賓名單代替完整分母。\n\n## 驗收與界線\n\n- 新增1筆有界甄選人數證據；來源、主張、團體事件、成員事件候選及已核人年均不增加。\n- 範圍證據現為5筆、涵蓋3條路徑，其中3筆有完整具名的範圍名單；完整期別分母仍unknown。\n- H19已連結這筆證據；沒有把官方歷史資料轉成玩家必經遭遇。\n- 本批research-only；未改runtime、存檔、replay或凍結的0.11版本。\n- 專案指定研究驗證器結果記於本批進度與交接；不代表模擬、建置或瀏覽器驗收。\n`;
writeText(paths.report, report);

let progress = readText(paths.progress);
const progressEntry = '- [x] H239 1期甄選範圍計數：直讀AKB48官方Chronicle，確認2005-10-30有7,924人報名、45人進入最終甄選、24人合格；另將12月7日公開排練首登台20名Team A與12月8日開幕典禮72名出席者分開，三者不能互作名冊或推算缺席／離隊。新增1筆匿名範圍人數證據、0新增來源／主張／活動候選／人年；完整1期名冊與人年分母仍unknown。詳見[H239](docs/research/akb-2005-first-generation-final-audition-count-h239.md)。\n';
if (!progress.includes('H239 1期甄選範圍計數')) progress = progress.replace('### 名冊、日期與人年索引更新（2026-11-06）\n\n', `### 名冊、日期與人年索引更新（2026-11-06）\n\n${progressEntry}`);
progress = progress.replace('範圍證據共4筆／涵蓋2條cohort路徑／3份活動範圍內具名名單', '範圍證據共5筆／涵蓋3條cohort路徑／3份活動範圍內具名名單');
progress = progress.replace('Batch: H238 — 22期 public-presentation snapshot and direct handshake schedule audit.', 'Batch: H239 — 1期 final-audition intake count and distinct early-stage scopes.');
progress = progress.replace('see `docs/research/akb-2026-22nd-public-debut-snapshot-h238.md`', 'see `docs/research/akb-2005-first-generation-final-audition-count-h239.md`, `docs/research/akb-2026-22nd-public-debut-snapshot-h238.md`');
writeText(paths.progress, progress);

let tasks = readText(paths.tasks);
if (!tasks.includes('H239 1期甄選範圍計數')) tasks = tasks.replace('## R15實際執行子項\n\n', `## R15實際執行子項\n\n- [x] H239（2026-11-06）：直讀官方Chronicle，記錄2005-10-30最終甄選24人合格；與12月7日公開排練Team A 20人及12月8日開幕典禮72名出席者分開。建立1筆匿名甄選人數範圍證據，不建立人物或人年；1期完整分母unknown。研究稿：docs/research/akb-2005-first-generation-final-audition-count-h239.md。\n`);
writeText(paths.tasks, tasks);

let readme = readText(paths.readme);
readme = readme.replace('名冊索引現有4個範圍證據、涵蓋2條路徑，其中3個是有界具名名單；完整分母仍unknown。', '名冊索引現有5個範圍證據、涵蓋3條路徑，其中3個是有界具名名單；另1期24人僅為甄選通過數、不是在籍分母；完整分母仍unknown。');
writeText(paths.readme, readme);

let inventory = readText(paths.sourceInventory);
inventory = inventory.replace('名冊範圍證據4筆／2條路徑／3份活動限定名單', '名冊範圍證據5筆／3條路徑／3份活動限定具名名單');
inventory = inventory.replace('### 22期公開亮相四人快照與10月4日首次握手安排', '### 1期最終甄選數與早期舞台範圍區分（H239；沿用S01／C01）\n\n- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)直讀回顧年表：2005-10-30列7,924人報名、45人進入最終甄選、24人合格；未列24人姓名。另列12月7日公開排練首次登台的Team A 20人，及12月8日劇場開幕典禮72名出席者（含相關人士及粉絲）；不能把不同範圍數目交叉推成在籍名單或離隊／缺席。新增1筆匿名甄選人數範圍記錄，0新增來源／主張／事件／人年；完整1期分母unknown。詳見[H239研究稿](docs/research/akb-2005-first-generation-final-audition-count-h239.md)。\n\n### 22期公開亮相四人快照與10月4日首次握手安排');
writeText(paths.sourceInventory, inventory);

let handoff = readText(paths.codexHandoff);
const h239Handoff = '- **最新批次：H239 1期最終甄選範圍計數。**官方Chronicle直讀確認2005-10-30有24人通過最終甄選，名單未列；12月7日公開排練Team A 20人首次登台、12月8日開幕典禮72名出席者另屬不同範圍。新增1筆匿名計數證據，未補人物、人年或離隊；完整分母unknown。研究稿：docs/research/akb-2005-first-generation-final-audition-count-h239.md。\n';
if (!handoff.includes('H239 1期最終甄選範圍計數')) handoff = handoff.replace('## 最新續做位置（2026-11-06）\n\n', `## 最新續做位置（2026-11-06）\n\n${h239Handoff}`);
handoff = handoff.replace('**目前索引總數：**1,262來源、1,253主張、1,010團體事件、3,797成員事件候選；420身份、49條路徑、972個已核日期／年度存在人年；4個範圍名冊證據涵蓋2條路徑，其中3份為活動範圍具名快照。', '**目前索引總數：**1,262來源、1,253主張、1,010團體事件、3,797成員事件候選；420身份、49條路徑、972個已核日期／年度存在人年；5個範圍名冊／甄選計數證據涵蓋3條路徑，其中3份為活動範圍具名快照。');
handoff = handoff.replace('研究驗證器 node scripts/validate-r15-research.mjs：240/240 PASS、0 FAIL;', '研究驗證器 node scripts/validate-r15-research.mjs：待H239重跑確認;');
handoff = handoff.replace('**下一步**：按使用者「1–4一口氣完成」要求持續推進共用索引、分類、名冊及人年分母核對。H238已核22期四人公開亮相的活動範圍快照，不能升格完整期別名冊。下一批由1期成員來源／日期語義盤點開始；先核來源和在籍事件，再更新統一索引，不以單日名單補全年。', '**下一步**：按使用者「1–4一口氣完成」要求繼續1期成員身份、公開披露、首場活動、Team A編成及離隊日期語義盤點。H239的24名甄選合格者沒有姓名；不可用12月7日20人演出記錄或12月8日72名典禮出席者代替或推算1期名冊。先找具名來源及日期邊界，未有來源便保留缺口。');
writeText(paths.codexHandoff, handoff);

let debug = readText(paths.debugHandoff);
const debugTop = `- H239：AKB15-S01官方Chronicle於2026-11-06直讀，2005-10-30記24名最終甄選合格者但不列姓名；另列12月7日公開排練Team A 20人首次登台、12月8日開幕典禮72名出席者，三個口徑互不替代。新增一筆匿名1期甄選數範圍記錄，無新增身份、人年或runtime。完整分母unknown。\n- 當前來源／主張／團體事件／成員候選／已核人年：1,262／1,253／1,010／3,797／972；範圍計數記錄5筆／3條路徑／3份完整具名範圍名單。指定validator待H239重跑。\n`;
if (!debug.includes('H239：AKB15-S01')) debug = debug.replace('## 最新研究資料狀態\n\n', `## 最新研究資料狀態\n\n${debugTop}`);
writeText(paths.debugHandoff, debug);

console.log(JSON.stringify({ backupDir, scope_records: scopes.scopes.length, latest_batch: 'H239', changed: Object.values(paths) }, null, 2));
