import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backupDir = resolve(root, 'output/recovery/h240-pre-2026-11-06');
const paths = {
  source: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  rosterReview: 'data/research/2026-10-25-akb-milestones/roster-review.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  scopes: 'data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2005-team-a-first-stage-recording-crosswalk-h240.md',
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

if (!existsSync(backupDir)) mkdirSync(backupDir, { recursive: true });
for (const path of Object.values(paths)) {
  if (!existsSync(resolve(root, path))) {
    if (path === paths.report) continue;
    throw new Error(`Required H240 file is missing: ${path}`);
  }
  const backupPath = resolve(backupDir, path);
  if (!existsSync(backupPath)) {
    mkdirSync(resolve(backupPath, '..'), { recursive: true });
    copyFileSync(resolve(root, path), backupPath);
  }
}

const sources = read(paths.source);
const claims = read(paths.claims);
const rosterReviewData = read(paths.rosterReview);
const rosterReview = Array.isArray(rosterReviewData) ? rosterReviewData.find((row) => row.id === 'roster-review:g1') : rosterReviewData;
const coverage = read(paths.coverage);
const scopeEvidence = read(paths.scopes);
const matrix = read(paths.matrix);
const source = sources.find((row) => row.id === 'AKB15-S02');
const claim = claims.find((row) => row.id === 'AKB15-C03');
const h19 = matrix.rows.find((row) => row.id === 'H19');
const scopeId = 'akb-2005-team-a-first-stage-official-recording-cast-snapshot';
if (!source || !claim || !rosterReview || !h19) throw new Error('Missing Team A 1st Stage source, claim, roster review, or H19 matrix row.');
if (scopeEvidence.scopes.some((row) => row.id === scopeId)) throw new Error('H240 scope already exists; refusing to duplicate it.');

const names = rosterReview.official_stage_recording_cast.names_ja;
if (!Array.isArray(names) || names.length !== 20 || new Set(names).size !== 20) throw new Error('Expected 20 unique recording-member names from the already captured official archive list.');
const crosswalk = names.map((name) => {
  const matches = coverage.members.filter((member) => member.name_ja === name);
  if (matches.length !== 1) throw new Error(`Expected one canonical identity for ${name}, got ${matches.length}.`);
  return { name_ja: name, canonical_member_id: matches[0].id, canonical_cohort_labels: [...matches[0].cohort_labels] };
});
if (new Set(crosswalk.map((row) => row.canonical_member_id)).size !== 20) throw new Error('The 20 recording names must resolve to 20 distinct existing canonical identities.');
const shinoda = crosswalk.find((row) => row.name_ja === '篠田麻里子');
if (shinoda?.canonical_cohort_labels.join('|') !== '1.5期') throw new Error('Do not overwrite the existing 1.5期 classification for 篠田麻里子.');
if (crosswalk.filter((row) => row.canonical_cohort_labels.includes('1期')).length !== 19) throw new Error('Expected nineteen 1期 and one 1.5期 canonical cohort labels within this recording-cast list.');

source.current_retrieval_status = 'prior_direct_review_2026-10-25; both mobile and canonical desktop URLs returned 404 on 2026-11-06; official search index still exposes the 20-name cast excerpt';
source.last_retrieval_attempt_at = '2026-11-06';
source.alternate_official_indexed_url = 'https://www.akb48.co.jp/studio_recordings_collection/a1/index.php';
source.observed_via = 'Directly opened and reviewed the official Studio Recordings archive on 2026-10-25. On 2026-11-06 the stored mobile URL and the official desktop URL exposed by search (https://www.akb48.co.jp/studio_recordings_collection/a1/index.php) both returned 404 on direct open; the official search index snippet still displayed the 20 recorded members and 2005-12-08–2006-03-31 period. Preserve the earlier direct-review provenance and current search-index-only recheck separately. This is a recording-member list, not evidence of the 2005-12-07 rehearsal lineup, every performance-night cast, or a complete generation roster.';

rosterReview.official_stage_recording_cast.canonical_member_crosswalk = crosswalk;
rosterReview.official_stage_recording_cast.canonical_member_crosswalk_status = 'all_20_names_exactly_map_to_20_existing_shared_canonical_identities; 19 carry the 1期 label and 篠田麻里子 remains under the existing 1.5期 label; no reclassification or new identity created';
rosterReview.official_stage_recording_cast.current_access_status = source.current_retrieval_status;
rosterReview.official_stage_recording_cast.scope = 'Officially labeled recording members for Team A 1st Stage, based on prior direct review of the official archive and a current official search-index excerpt. The direct page now returns 404. This is not the 2005-12-07 public rehearsal lineup, a complete set of nightly performers, or a complete generation roster. One listed person remains canonically labeled 1.5期.';
if (Array.isArray(rosterReviewData)) {
  const index = rosterReviewData.findIndex((row) => row.id === rosterReview.id);
  rosterReviewData[index] = rosterReview;
} else {
  Object.assign(rosterReviewData, rosterReview);
}

scopeEvidence.scopes.push({
  id: scopeId,
  cohort_label: '1期',
  scope_type: 'official_team_a_first_stage_recording_member_list',
  scope_date: '2005-12-08/2006-03-31',
  official_scoped_count: 20,
  count_status: 'official_archive_recording_member_count_20; archive list is bounded to this stage recording',
  official_complete_name_list_available_to_this_review: true,
  name_list_capture_status: 'prior_direct_official_review_2026-10-25; current_official_search_index_excerpt_2026-11-06; both direct page paths return 404',
  canonical_member_id_crosswalk_status: 'all_20_names_exactly_mapped_to_20_existing_shared_canonical_ids; 19 labeled 1期 and one labeled 1.5期; no new identities',
  canonical_member_ids: crosswalk.map((row) => row.canonical_member_id),
  member_name_rows: crosswalk,
  source_ids: ['AKB15-S02'],
  claim_ids: ['AKB15-C03'],
  scope_note: 'This is the 20-name list labeled as recording members for Team A 1st Stage『PARTYが始まるよ』. It is a recording-cast scope, not the 24-person final-audition pass list, not the Chronicle’s 20 Team A members on stage at the 2005-12-07 public rehearsal (their names are not given there), not proof of each person’s attendance on the first night or every night, and not a complete historical 1期 denominator. The shared canonical table labels 19 listed identities 1期 and retains 篠田麻里子 as 1.5期; the stage list does not reclassify her. Do not infer the four-count difference between 24 audition passes and 20 recorded members as departures or absence.',
  full_historical_cohort_denominator: null,
});

const scopePath = `data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json#${scopeId}`;
const crosswalkPath = 'data/research/2026-10-25-akb-milestones/roster-review.json#roster-review:g1.official_stage_recording_cast.canonical_member_crosswalk';
if (!h19.evidence.includes(scopePath)) h19.evidence.push(scopePath);
if (!h19.evidence.includes(crosswalkPath)) h19.evidence.push(crosswalkPath);
const clause = 'H240 maps the official Team A 1st Stage recording-page 20-name list to 20 existing shared IDs (19 labeled 1期; 篠田麻里子 remains 1.5期). The direct archive URL now returns 404 and the current official search result is retained as search-index evidence; this list is not the 12/7 rehearsal cast, a nightly attendance roster, a complete cohort or a date interval.';
if (!h19.acceptance_contract.includes('H240 maps the official Team A')) h19.acceptance_contract += ` ${clause}`;

writeJson(paths.source, sources);
writeJson(paths.rosterReview, rosterReviewData);
writeJson(paths.scopes, scopeEvidence);
writeJson(paths.matrix, matrix);

let validator = readText(paths.validator);
validator = validator.replaceAll(
  'memberRosterRegister.counts.roster_scope_count_records === 5 && memberRosterRegister.counts.cohort_paths_with_scoped_count_evidence === 3 && memberRosterRegister.counts.scopes_with_complete_named_list === 3',
  'memberRosterRegister.counts.roster_scope_count_records === 6 && memberRosterRegister.counts.cohort_paths_with_scoped_count_evidence === 3 && memberRosterRegister.counts.scopes_with_complete_named_list === 4',
);
if (!validator.includes("check('H240 Team A first-stage recording list maps to shared identities without redefining the cohort'")) {
  const anchor = "check('H239 1期 final-audition count stays distinct from stage and ceremony counts', () => {";
  if (!validator.includes(anchor)) throw new Error('Could not find H239 validator block.');
  const h240Check = `check('H240 Team A first-stage recording list maps to shared identities without redefining the cohort', () => {
  const scope = cohortRosterScopeEvidence.scopes.find((row) => row.id === '${scopeId}');
  const reviewData = read('data/research/2026-10-25-akb-milestones/roster-review.json');
  const review = Array.isArray(reviewData) ? reviewData.find((row) => row.id === 'roster-review:g1') : reviewData;
  const source = sources.find((row) => row.id === 'AKB15-S02');
  const row = historyMatrix.rows.find((row) => row.id === 'H19');
  const report = readFileSync(resolve(root, 'docs/research/akb-2005-team-a-first-stage-recording-crosswalk-h240.md'), 'utf8');
  const list = review?.official_stage_recording_cast;
  const crosswalk = list?.canonical_member_crosswalk ?? [];
  requireValue(scope?.cohort_label === '1期' && scope.scope_type === 'official_team_a_first_stage_recording_member_list' && scope.official_scoped_count === 20 && scope.canonical_member_ids.length === 20 && scope.member_name_rows.length === 20 && scope.full_historical_cohort_denominator === null, 'H240 must keep this 20-name list bounded to the Team A stage recording');
  requireValue(new Set(crosswalk.map((item) => item.name_ja)).size === 20 && new Set(crosswalk.map((item) => item.canonical_member_id)).size === 20 && crosswalk.every((item) => coverageRaw.members.some((member) => member.id === item.canonical_member_id && member.name_ja === item.name_ja && member.cohort_labels.join('|') === item.canonical_cohort_labels.join('|'))), 'H240 must map each recorded name exactly to a unique shared canonical identity without cohort relabeling');
  requireValue(crosswalk.filter((item) => item.canonical_cohort_labels.includes('1期')).length === 19 && crosswalk.find((item) => item.name_ja === '篠田麻里子')?.canonical_cohort_labels.join('|') === '1.5期' && !scope.canonical_member_ids.includes('unknown'), 'H240 must preserve the 1.5期 classification within the shared identity table');
  requireValue(source?.current_retrieval_status.includes('both mobile and canonical desktop URLs returned 404') && source.current_retrieval_status.includes('official search index') && source.alternate_official_indexed_url === 'https://www.akb48.co.jp/studio_recordings_collection/a1/index.php', 'H240 must record the current official-page access failure and search-index provenance');
  requireValue(row?.evidence.includes('${scopePath}') && row.evidence.includes('${crosswalkPath}') && row.acceptance_contract.includes('not the 12/7 rehearsal cast') && row.runtime_status === 'partial_mechanism' && row.runtime_verified === false && report.includes('這不是12月7日公開排練的具名陣容') && report.includes('research-only'), 'H240 must link the crosswalk, keep event scopes distinct, and remain research-only');
  requireValue(memberRosterRegister.counts.roster_scope_count_records === 6 && memberRosterRegister.counts.cohort_paths_with_scoped_count_evidence === 3 && memberRosterRegister.counts.scopes_with_complete_named_list === 4 && memberRosterRegister.counts.cross_snapshot_unique_identity_lower_bound === 49 && coverage.counts.known_verified_member_year_records === 972 && coverage.counts.verified_member_year_denominator === null, 'H240 must update the scope index without creating member-years or changing unknown denominators');
  requireValue(sources.length === 1262 && claims.length === 1253 && groupEvents.length === 1010 && memberEvents.length === 3797, 'H240 must add no duplicate sources, claims, events, member candidates, or member-years');
});

`;
  validator = validator.replace(anchor, `${h240Check}${anchor}`);
}
writeText(paths.validator, validator);

const report = `# H240 — Team A 1st Stage錄音成員名單的canonical crosswalk\n\n## 官方名單與本輪可讀性\n\nAKB48官方 Studio Recordings 歷史頁把《PARTYが始まるよ》列為Team A 1st Stage，演出期間2005-12-08至2006-03-31，並標示20名「収録メンバー」。原資料曾於2026-10-25直讀。2026-11-06重查時，保存的舊mobile路徑及官方搜尋索引顯示的desktop路徑都返回404；官方搜尋索引摘要仍顯示同一20名名單及演出期間。[AKB48官方 Studio Recordings 頁](https://www.akb48.co.jp/studio_recordings_collection/a1/index.php)\n\n此輪把官方名單逐一對回既有canonical身份：20個姓名全都一對一對應20個既有ID，沒有新增身份或別名。主表中19人標為1期；篠田麻里子仍保留1.5期標籤。她列在這個Team A錄音成員名單，不會因此改寫她的期別。\n\n## 三個相近但不同的20人／24人範圍\n\n- 2005-10-30官方Chronicle：24人通過最終甄選，沒有列出姓名。\n- 2005-12-07官方Chronicle：Team A 20名成員在公開排練首次站上舞台，第一場面向媒體、第二場面向公眾；頁面沒有姓名。\n- Team A 1st Stage錄音頁：演出期間2005-12-08至2006-03-31的「錄音成員」共20名；這不是12月7日公開排練的具名陣容，也不證明每場出席。\n\n同為20人不證明第二、第三份名單相同；24與20的差數亦不能推論誰離隊或缺席。2025周年頁列出的17位OG又是周年來賓範圍，不是完整1期名冊。全期正式在籍分母仍unknown。\n\n## 索引／驗收結果\n\n- 新增1筆1期Team A Stage錄音成員範圍快照，20個canonical ID全由共用身份表交叉連結；其中含一位仍標為1.5期的成員。\n- 範圍證據共6筆、涵蓋3個cohort標籤，其中4筆是界定範圍內具名名單。\n- 來源、主張、團體事件、成員事件候選、人年均不增加；任何在籍年份或首晚出演均未由該錄音名單推算。\n- 這是research-only索引更新，未實作遊戲事件，未改runtime、存檔、replay或凍結的0.11。\n`;
writeText(paths.report, report);

let progress = readText(paths.progress);
const progressEntry = '- [x] H240 Team A 1st Stage錄音名單crosswalk：將官方「収録メンバー20名」逐一對回20個既有canonical身份，19個標籤為1期、篠田麻里子保留1.5期；官方頁現在直連404，當前官方搜尋索引仍見完整名單，已分別保存舊直接閱讀與本次索引證據。此名單不等同12月7日公開排練cast、每晚出演或完整期別名冊；0新增身份／來源／主張／事件／人年。詳見[H240](docs/research/akb-2005-team-a-first-stage-recording-crosswalk-h240.md)。\n';
if (!progress.includes('H240 Team A 1st Stage錄音名單crosswalk')) progress = progress.replace('### 名冊、日期與人年索引更新（2026-11-06）', `### 名冊、日期與人年索引更新（2026-11-06）\n\n${progressEntry.trimEnd()}`);
progress = progress.replace('範圍證據共5筆／涵蓋3條cohort路徑／3份活動範圍內具名名單；另有1期24人最終甄選通過數，沒有姓名，完整歷史名冊分母仍null。H239研究validator 241/241 PASS、0 FAIL；沒有改runtime、存檔／replay或0.11凍結。', '範圍證據共6筆／涵蓋3個cohort標籤／4份活動範圍內具名名單；其中Team A錄音名單含一名仍標為1.5期的既有身份。完整歷史名冊分母仍null。H240研究validator待本批重跑確認；沒有改runtime、存檔／replay或0.11凍結。');
progress = progress.replace('Batch: H239 — 1期 final-audition intake count and distinct early-stage scopes.', 'Batch: H240 — Team A 1st Stage recording-cast canonical crosswalk and access provenance.');
progress = progress.replace('see `docs/research/akb-2005-first-generation-final-audition-count-h239.md`, `docs/research/akb-2026-22nd-public-debut-snapshot-h238.md`', 'see `docs/research/akb-2005-team-a-first-stage-recording-crosswalk-h240.md`, `docs/research/akb-2005-first-generation-final-audition-count-h239.md`, `docs/research/akb-2026-22nd-public-debut-snapshot-h238.md`');
writeText(paths.progress, progress);

let tasks = readText(paths.tasks);
if (!tasks.includes('H240 Team A 1st Stage錄音名單crosswalk')) tasks = tasks.replace('- [x] H239（2026-11-06）', '- [x] H240（2026-11-06）：官方Team A 1st Stage錄音頁20名「収録メンバー」逐一映射到20個既有canonical身份；19人標為1期，篠田麻里子仍為1.5期。舊頁現直連404，本輪官方搜尋索引仍列全名，存取層級分開註明。錄音cast不是12月7日公開排練cast、每場出演或完整期別分母；0新增身份／來源／主張／事件／人年，完整分母unknown。研究稿：docs/research/akb-2005-team-a-first-stage-recording-crosswalk-h240.md。\n- [x] H239（2026-11-06）');
writeText(paths.tasks, tasks);

let readme = readText(paths.readme);
readme = readme.replace('名冊索引現有5個範圍證據、涵蓋3條路徑，其中3個是有界具名名單；另1期24人僅為甄選通過數、不是在籍分母；完整分母仍unknown。', '名冊索引現有6個範圍證據、涵蓋3個cohort標籤，其中4個是有界具名名單；另1期24人僅為甄選通過數、不是在籍分母；Team A錄音名單20人全映射至共用身份、含一名仍標1.5期；完整分母仍unknown。');
readme = readme.replace('研究validator 241/241 PASS，H234–H239均research-only', '研究validator 241/241 PASS，H234–H240均research-only');
writeText(paths.readme, readme);

let inventory = readText(paths.sourceInventory);
inventory = inventory.replace('名冊範圍證據5筆／3條路徑／3份活動限定具名名單', '名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單');
inventory = inventory.replace('### 1期最終甄選數與早期舞台範圍區分（H239；沿用S01／C01）', '### Team A 1st Stage錄音成員名單crosswalk（H240；沿用S02／C03）\n\n- AKB48官方Studio Recordings頁標示Team A 1st Stage《PARTYが始まるよ》期間2005-12-08至2006-03-31、「収録メンバー」20名。舊mobile與desktop官方頁於2026-11-06直連404，官方搜尋索引仍顯示20名；保留過往2026-10-25直接檢視與本次索引層級。\n- 20名均對回共用canonical身份：19人標1期，篠田麻里子保留1.5期。它不是12月7日排練的20人具名cast、每晚出席名單或完整一期分母；未補人年。詳見[H240研究稿](docs/research/akb-2005-team-a-first-stage-recording-crosswalk-h240.md)。\n\n### 1期最終甄選數與早期舞台範圍區分（H239；沿用S01／C01）');
writeText(paths.sourceInventory, inventory);

let handoff = readText(paths.codexHandoff);
const h240 = '- **最新批次：H240 Team A 1st Stage錄音名單crosswalk。**官方搜尋索引列錄音成員20人，全部映射至20個既有共享身份，其中19人標示1期、篠田麻里子保留1.5期。官方頁本次直連404；保留先前直接閱讀與本次搜尋索引層級差異。名單不是12月7日排練cast、完整期別名冊或人年證據；沒有新增成員／人年。研究稿：docs/research/akb-2005-team-a-first-stage-recording-crosswalk-h240.md。\n';
if (!handoff.includes('H240 Team A 1st Stage錄音名單crosswalk')) handoff = handoff.replace('- **最新批次：H239 1期最終甄選範圍計數。**', `${h240}- **H239 1期最終甄選範圍計數。**`);
handoff = handoff.replace('5個範圍名冊／甄選計數證據涵蓋3條路徑，其中3份為活動範圍具名快照。', '6個範圍名冊／甄選計數證據涵蓋3個cohort標籤，其中4份為活動範圍具名快照。');
handoff = handoff.replace('範圍計數證據5筆、涵蓋3條路徑，3份為有界具名名單；1期24人記錄只有最終甄選通過數，無姓名；', '範圍計數證據6筆、涵蓋3個cohort標籤，4份為有界具名名單；1期24人記錄只有最終甄選通過數，無姓名；Team A錄音名單20人已連到共用身份，篠田麻里子仍標為1.5期；');
handoff = handoff.replace('H239的24名甄選合格者沒有姓名；', 'H239的24名甄選合格者沒有姓名；H240的20名為官方錄音成員範圍，不能與12月7日公開排練名單合併；');
writeText(paths.codexHandoff, handoff);

let debug = readText(paths.debugHandoff);
const debugTop = '- H240：官方Team A 1st Stage錄音頁曾直讀、今次mobile與desktop路徑均404；官方搜尋索引仍列出20名收錄成員。20名全映射至既有canonical身份，19個cohort label為1期、篠田麻里子維持1.5期。這不是12/7排練cast／每晚名單／完整分母，不新增人年。\n- 範圍證據6筆／3個cohort標籤／4份有界具名名單；validator待H240重跑。\n';
if (!debug.includes('H240：官方Team A')) debug = debug.replace('- H239：AKB15-S01', `${debugTop}- H239：AKB15-S01`);
debug = debug.replace('範圍名冊4筆／2條路徑／3份有界具名快照。H238當時驗證器240/240 PASS', '範圍名冊4筆／2條路徑／3份有界具名快照。H238當時驗證器240/240 PASS');
writeText(paths.debugHandoff, debug);

console.log(JSON.stringify({ backupDir, recordingCastNames: names.length, mappedCanonicalIds: crosswalk.length, onePointFiveMembers: crosswalk.filter((row) => row.canonical_cohort_labels.includes('1.5期')).map((row) => row.name_ja), scope_records: scopeEvidence.scopes.length, cohort_labels: new Set(scopeEvidence.scopes.map((row) => row.cohort_label)).size, latest_batch: 'H240' }, null, 2));
