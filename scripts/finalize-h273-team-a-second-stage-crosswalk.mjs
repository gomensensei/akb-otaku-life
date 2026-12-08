import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backupDir = resolve(root, 'output/r15/backups/h273-before-apply');
const files = [
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/roster-review.json',
  'data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json',
  'config/qa/history-interaction-matrix.json',
  'scripts/validate-r15-research.mjs',
  'PROGRESS.md', 'TASKS.md', 'README.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md',
];
mkdirSync(backupDir, { recursive: true });
for (const file of files) {
  const target = resolve(root, file);
  if (!existsSync(target)) throw new Error(`Required H273 file is missing: ${file}`);
  const backup = resolve(backupDir, file);
  if (!existsSync(backup)) {
    mkdirSync(resolve(backup, '..'), { recursive: true });
    copyFileSync(target, backup);
  }
}

const readJson = (file) => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const writeJson = (file, data) => writeFileSync(resolve(root, file), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
const readText = (file) => readFileSync(resolve(root, file), 'utf8');
const writeText = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const reviewPath = 'data/research/2026-10-25-akb-milestones/roster-review.json';
const scopesPath = 'data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const validatorPath = 'scripts/validate-r15-research.mjs';
const sources = readJson(sourcePath);
const reviews = readJson(reviewPath);
const scopeData = readJson(scopesPath);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson(matrixPath);
const review = reviews.find((row) => row.id === 'roster-review:g1');
const h20 = matrix.rows.find((row) => row.id === 'H20');
const a2Source = sources.find((row) => row.id === 'AKB15-S309');
const a2Claim = readJson('data/research/2026-10-25-akb-milestones/claims.json').find((row) => row.id === 'AKB15-C286');
const a2Event = readJson('data/research/2026-10-25-akb-milestones/events.json').find((row) => row.id === 'akb-2006-team-a-2nd-stage-recording-cast');
const a1Scope = scopeData.scopes.find((row) => row.id === 'akb-2005-team-a-first-stage-official-recording-cast-snapshot');
const a3Scope = scopeData.scopes.find((row) => row.id === 'akb-2006-team-a-a3-official-recording-cast-search-index-snapshot');
const openingScope = scopeData.scopes.find((row) => row.id === 'akb-2005-12-08-former-member-retrospective-opening-stage-named-snapshot');
const scopeId = 'akb-2006-team-a-a2-official-recording-cast-search-index-snapshot';
const checkName = "check('H273 crosswalks Team A 2nd Stage recording credits as a bounded 1期/1.5期 snapshot'";
if (!review || !h20 || !a2Source || !a2Claim || !a2Event || !a1Scope || !a3Scope || !openingScope) throw new Error('H273 source, claim, event, review, matrix or prior snapshot missing.');
if (sources.length !== 1293 || scopeData.scopes.length !== 8 || coverage.counts.known_verified_member_year_records !== 989 || scopeData.scopes.some((row) => row.id === scopeId) || readText(validatorPath).includes(checkName)) {
  throw new Error('H273 baseline differs from the verified H272 handoff; inspect before applying.');
}
const names = [...a2Event.member_names_ja];
if (names.length !== 20 || new Set(names).size !== 20 || !a2Claim.claim.includes('20名')) throw new Error('Expected the existing source-bounded A2 twenty-name list.');
const crosswalk = names.map((name_ja) => {
  const matches = coverage.members.filter((member) => member.name_ja === name_ja);
  if (matches.length !== 1) throw new Error(`Expected one canonical identity for ${name_ja}, found ${matches.length}.`);
  return { name_ja, canonical_member_id: matches[0].id, canonical_cohort_labels: [...matches[0].cohort_labels] };
});
if (new Set(crosswalk.map((row) => row.canonical_member_id)).size !== 20 || crosswalk.filter((row) => row.canonical_cohort_labels.includes('1期')).length !== 19 || crosswalk.find((row) => row.name_ja === '篠田麻里子')?.canonical_cohort_labels.join('|') !== '1.5期') {
  throw new Error('A2 must crosswalk to nineteen 1期 identities and 篠田麻里子 as 1.5期.');
}

a2Source.current_retrieval_status = 'Previous direct official page capture retained; on 2026-11-06 the collection entry page returned 404 and the linked official discography detail returned 503; the official search-index excerpt still listed the twenty names, while the collection overview remained directly readable for the stage period';
a2Source.last_retrieval_attempt_at = '2026-11-06';
a2Source.observed_via += ' Reopened on 2026-11-06: the current collection overview directly supports the period 2006-04-15 through 2006-08-11; the A2 stage-detail route returned 503 and its linked collection entry returned 404. The official search-index excerpt still lists the twenty recording-credit names. Keep the prior direct capture and current search-index-only access separately visible; do not treat recording credits as a nightly cast or membership interval.';
a2Source.retrieval_status = 'prior_official_page_direct_capture_preserved; current_detail_503_and_collection_entry_404; current_official_search_index_excerpt_lists_names; period_directly_supported_by_collection_overview';

const scope = structuredClone(a3Scope);
scope.id = scopeId;
scope.scope_type = 'official_search_index_team_a_second_stage_recording_credit_snapshot';
scope.scope_date = '2006-04-15/2006-08-11';
scope.count_status = 'official_detail_recording_list_has_twenty_names_in_prior_direct_capture_and_current_search_excerpt; current direct detail unavailable; not an official first-generation cohort count';
scope.name_list_capture_status = 'prior_official_detail_direct_capture_preserved; current detail returned 503 and linked collection entry returned 404; current search-index excerpt lists all twenty recording credits; period directly supported by the collection overview';
scope.canonical_member_id_crosswalk_status = 'all_twenty_A2_recording_names_map_to_existing_canonical_identities; nineteen carry 1期 and 篠田麻里子 remains labeled 1.5期; exact same identity set as A1 and A3 recording-credit snapshots; no reclassification or person-year inference';
scope.source_ids = ['AKB15-S309'];
scope.claim_ids = ['AKB15-C286'];
scope.scope_note = 'This official A2 recording-credit list contains the same twenty canonical identities as the bounded A1 and A3 recording-credit snapshots. It is a crosswalk for the official recording product, not a complete 1期 roster, first-night cast or nightly attendance list. Its nineteen 1期 and one 1.5期 identities must retain their canonical labels. The official period is 2006-04-15 through 2006-08-11; formal join/departure dates, continuous intervals and the identity of any unnamed 2005 audition-pass candidates are not inferred. Keep the full denominator null and the material research-only.';
scopeData.scopes.push(scope);

review.official_stage_a2_recording_cast_search_index_excerpt = {
  url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=3',
  collection_entry_url: 'https://www.akb48.co.jp/studio_recordings_collection/a2/index.php',
  collection_index_url: 'https://www.akb48.co.jp/studio_recordings_collection/index.php',
  performance_period: ['2006-04-15', '2006-08-11'],
  names_ja: names,
  scope: 'The prior official page capture lists twenty recording members; on 2026-11-06 the detail route returned 503 and the collection entry returned 404, while the official search-index excerpt continued to display the names. The directly opened collection overview supports the stage period. This remains a recording-credit snapshot, not a first-night cast or complete roster denominator.',
  canonical_member_crosswalk: crosswalk,
  canonical_member_crosswalk_status: 'all_twenty_names_map_to_existing_identities; nineteen are labeled 1期 and 篠田麻里子 remains 1.5期; exactly the same canonical set as A1 and A3 recording-credit snapshots',
  current_access_status: a2Source.current_retrieval_status,
};
review.source_ids = [...new Set([...review.source_ids, 'AKB15-S309'])];
const scopeEvidencePath = `${scopesPath}#${scopeId}`;
const reviewEvidencePath = `${reviewPath}#roster-review:g1.official_stage_a2_recording_cast_search_index_excerpt`;
if (!h20.evidence.includes(scopeEvidencePath)) h20.evidence.push(scopeEvidencePath);
if (!h20.evidence.includes(reviewEvidencePath)) h20.evidence.push(reviewEvidencePath);
const matrixClause = 'H273 indexes Team A 2nd Stage recording-credit names against the 1期/1.5期 canonical member table. Its twenty identities exactly match the bounded A1 and A3 recording-credit snapshots; together with the 2005 opening-stage witness, this yields a 21-name union, not a full cohort denominator or nightly cast.';
if (!h20.acceptance_contract.includes('H273 indexes Team A 2nd Stage')) h20.acceptance_contract += ` ${matrixClause}`;

let validator = readText(validatorPath).replaceAll('roster_scope_count_records === 8', 'roster_scope_count_records === 9');
const h273Check = `check('H273 crosswalks Team A 2nd Stage recording credits as a bounded 1期/1.5期 snapshot', () => {
  const scope = cohortRosterScopeEvidence.scopes.find((row) => row.id === '${scopeId}');
  const review = rosterReviews.find((row) => row.id === 'roster-review:g1')?.official_stage_a2_recording_cast_search_index_excerpt;
  const source = sources.find((row) => row.id === 'AKB15-S309');
  const claim = claims.find((row) => row.id === 'AKB15-C286');
  const h20 = historyMatrix.rows.find((row) => row.id === 'H20');
  const a1 = cohortRosterScopeEvidence.scopes.find((row) => row.id === 'akb-2005-team-a-first-stage-official-recording-cast-snapshot');
  const a3 = cohortRosterScopeEvidence.scopes.find((row) => row.id === 'akb-2006-team-a-a3-official-recording-cast-search-index-snapshot');
  const opening = cohortRosterScopeEvidence.scopes.find((row) => row.id === 'akb-2005-12-08-former-member-retrospective-opening-stage-named-snapshot');
  const names = ${JSON.stringify(names)};
  const set = (row) => new Set(row.member_name_rows.map((member) => member.name_ja));
  requireValue(scope?.source_reported_member_count === 20 && scope.official_scoped_count === null && scope.official_complete_name_list_available_to_this_review === false && scope.member_name_rows.length === 20 && new Set(scope.canonical_member_ids).size === 20 && scope.full_historical_cohort_denominator === null, 'H273 must preserve a bounded twenty-name A2 recording-credit scope with unknown cohort denominator');
  requireValue(names.every((name) => scope.member_name_rows.some((row) => row.name_ja === name && coverage.members.some((member) => member.id === row.canonical_member_id && member.name_ja === name))) && scope.member_name_rows.filter((row) => row.canonical_cohort_labels.includes('1期')).length === 19 && scope.member_name_rows.find((row) => row.name_ja === '篠田麻里子')?.canonical_cohort_labels.join('|') === '1.5期', 'H273 must map all names to existing identities and retain 篠田麻里子 as 1.5期');
  requireValue(set(scope).size === 20 && [...set(scope)].every((name) => set(a1).has(name) && set(a3).has(name)) && [...set(opening)].filter((name) => set(scope).has(name)).length === 19 && new Set([...set(opening), ...set(scope)]).size === 21, 'H273 must record the exact A1/A2/A3 identity match and the 19-person opening-list intersection without inferring unnamed applicants');
  requireValue(source?.retrieval_status.includes('detail_503') && source?.retrieval_status.includes('entry_404') && source?.retrieval_status.includes('search_index_excerpt') && source?.claims.includes('AKB15-C286') && claim?.event_date === '2006-04-15/2006-08-11', 'H273 must preserve earlier direct-capture provenance and the current page-access/search-index distinction');
  requireValue(review?.canonical_member_crosswalk.length === 20 && review?.performance_period.join('|') === '2006-04-15|2006-08-11' && h20?.evidence.includes('${scopeEvidencePath}') && h20?.evidence.includes('${reviewEvidencePath}') && h20.runtime_status === 'gap' && h20.runtime_verified === false, 'H273 must link the crosswalk into H20 without marking the evidence playable');
  requireValue(memberRosterRegister.counts.roster_scope_count_records === 9 && memberRosterRegister.counts.scopes_with_complete_named_list === 4 && memberRosterRegister.counts.member_date_evidence_facts === 2552 && coverage.counts.known_verified_member_year_records === 989 && coverage.counts.verified_member_year_denominator === null, 'H273 must rebuild the bounded-scope index while adding no member-year or date fact');
  requireValue(sources.length === 1293 && claims.length === 1305 && groupEvents.length === 1037 && memberEvents.length === 3864, 'H273 must add no duplicate source, claim, event, candidate or person-year');
});

`;
if (!validator.includes("check('H272 adds the scheduled DVD archive route")) throw new Error('H272 validator insertion anchor is missing.');
validator = validator.replace("check('H272 adds the scheduled DVD archive route", `${h273Check}check('H272 adds the scheduled DVD archive route`);

writeJson(sourcePath, sources);
writeJson(reviewPath, reviews);
writeJson(scopesPath, scopeData);
writeJson(matrixPath, matrix);
writeText(validatorPath, validator);

const report = `# H273 — Team A 2nd Stage「会いたかった」名單交叉索引與一期範圍核對\n\n## 官方資料與目前可讀狀態\n\nAKB48官方「studio recordings コレクション」總覽可直接讀取，將Team A 2nd Stage「会いたかった」期間列為2006年4月15日至8月11日；該頁把它列為2013年元旦發售的錄音產品。[官方collection總覽](https://www.akb48.co.jp/studio_recordings_collection/index.php) 官方搜尋索引仍顯示20名「収録メンバー」；官方詳細頁本輪直連回傳503，舊的collection單篇入口回傳404。資料庫保留早前直接讀取的S309快照，並另記本次頁面存取與搜尋摘要層級，沒有把搜尋摘要冒充本次直接讀取。[官方詳細頁](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=3)\n\n20個名字與A1及A3既有錄音credit快照完全相同：板野友美、浦野一美、大江朝美、大島麻衣、折井あゆみ、川崎希、小嶋陽菜、駒谷仁美、佐藤由加理、篠田麻里子、高橋みなみ、戸島花、中西里菜、成田梨紗、平嶋夏海、星野みちる、前田敦子、増山加弥乃、峯岸みなみ、渡邊志穂。全數映射到既有canonical身份，其中19人標為1期，篠田麻里子仍按1.5期保存。錄音credit不等於2006-04-15初日cast或任何一場的完整出席表。\n\n## 一期範圍快照的交集及限制\n\n| 來源範圍 | 可核對內容 | 證據限制 |\n|---|---|---|\n| 2005-10-30最終甄選 | 官方回顧記24人合格 | 未列姓名；不能把24直接等同完整一期在籍分母 |\n| 2005-12-08開幕舞台 | 前成員回憶二手轉載列20人 | 具名回憶，非官方場記或完整甄選名單 |\n| Team A A1／A2／A3錄音名單 | 三份有界產品名單均列相同20個canonical身份 | 19名1期加篠田1.5期；錄音credit不是逐場cast |\n| 開幕回憶20人＋A1/A2/A3錄音20人 | 交集19個名字、聯集21個身份 | 集合差異不指出另外3名一期身份、缺席原因或退籍日期 |\n\n因此，這批資料只能回答「哪些名字出現在這些特定來源列出的舞台／錄音範圍」。官方24人通過最終甄選、前成員回憶列出的20人、以及20名錄音credit不是同一母數；不能用24減20、或開幕與後續錄音差異，推認未具名四人、甄選淘汰、正式加入日、持續在籍或中途離隊。1期完整名冊分母及人年分母仍為unknown。\n\n## 索引與驗收\n\n- 新增1份來源限定A2錄音credit snapshot及20對既有canonical身份的交叉表；來源、主張、團體事件、成員候選、人年、日期事實皆不增加。全體範圍快照由8筆增至9筆；本輪可直接取得的完整有界具名名單仍4份。\n- H20矩陣加入交集核對與A2範圍證據，runtime仍是gap；沒有把研究資料接入玩法。研究資料索引更新後仍為420身份、49條路徑、989個已核人年、2,552筆日期事實；49條路徑的完整名冊及人年分母仍unknown。\n- 指定研究驗收：\`node scripts/validate-r15-research.mjs\`；執行結果由H273狀態同步文件記錄。\n- 0.11凍結、runtime、存檔與replay未改。\n`;
writeText('docs/research/akb-2006-team-a-second-stage-roster-crosswalk-h273.md', report);

function insertAfterHeading(file, heading, marker, entry) {
  let text = readText(file);
  if (text.includes(marker)) throw new Error(`${file} already contains ${marker}`);
  const index = text.indexOf(heading);
  if (index < 0) throw new Error(`${file} missing heading ${heading}`);
  const lineEnd = text.indexOf('\n', index) + 1;
  if (!lineEnd) throw new Error(`${file} heading has no following line`);
  writeText(file, `${text.slice(0, lineEnd)}\n${entry}\n${text.slice(lineEnd)}`);
}
const progressEntry = '- [ ] H273（2026-11-06）：把既有Team A 2nd Stage官方20名錄音credit逐一對到canonical身份；資料頁初讀紀錄保留，今次詳細頁503／collection入口404，搜尋摘要可見姓名，官方總覽直讀支持期間。20名（19個1期、篠田1.5期）與A1／A3名單完全一致；對開幕回憶20人交集19、聯集21，不推未具名甄選者或完整分母。新增1範圍快照；0來源／主張／事件／候選／人年／日期列；總快照9筆。指定驗收待執行。詳見[H273研究稿](docs/research/akb-2006-team-a-second-stage-roster-crosswalk-h273.md)。';
insertAfterHeading('PROGRESS.md', '### 名冊、日期與人年索引更新（2026-11-06）', 'H273（2026-11-06）', progressEntry);
insertAfterHeading('TASKS.md', '## R15實際執行子項', 'H273（2026-11-06）', progressEntry);
insertAfterHeading('DEBUG_HANDOFF.md', '## 最新研究資料狀態', 'H273 A2 roster crosswalk', '- **H273資料已套入、驗收待跑**：Team A A2的官方20名錄音credit與A1／A3名單相同，映射19個1期及1個1.5期身份；對開幕回憶名單交集19、聯集21。現詳細頁503、舊入口404，保留先前直接讀取與本次索引狀態。範圍快照8→9；0新增來源／claim／事件／成員候選／人年／日期事實。');

let readme = readText('README.md');
readme = readme.replace('H239–H272續查2005–2006早期活動與地域接觸', 'H239–H273續查2005–2006早期活動與地域接觸');
readme = readme.replace('H244–H272均research-only', 'H244–H273均research-only');
writeText('README.md', readme);

let handoff = readText('CODEX_HANDOFF.md');
const handoffEntry = '- **最新批次：H273 Team A 2nd Stage名單交叉索引。**既有官方A2錄音頁快照列20人，本輪直接頁面503／舊入口404、搜尋摘要仍顯示名單；官方總覽直讀支持2006-04-15至08-11期間。20人全映射既有身份（19×1期、篠田1.5期），與A1及A3錄音名單完全相同；與2005開幕回憶名單交集19、聯集21。新增範圍快照1筆（全體9），0新增來源／主張／事件／成員候選／人年／日期行；H20仍runtime gap，驗收待跑。詳見[H273稿](docs/research/akb-2006-team-a-second-stage-roster-crosswalk-h273.md)。\n';
if (handoff.includes('最新批次：H273')) throw new Error('CODEX_HANDOFF already contains H273.');
handoff = handoff.replace('## 最新續做位置（2026-11-06）\n\n', `## 最新續做位置（2026-11-06）\n\n${handoffEntry}`);
handoff = handoff.replace('名冊範圍8筆、4份可直接讀取的有界具名名單', '名冊範圍9筆、4份可直接讀取的有界具名名單');
handoff = handoff.replace('範圍計數證據8筆，涵蓋', '範圍計數證據9筆，涵蓋');
handoff = handoff.replace('範圍計數證據8筆、涵蓋', '範圍計數證據9筆、涵蓋');
handoff = handoff.replace('H272累計274/274 PASS；結果存於', 'H272累計274/274 PASS；H273驗收待跑；結果存於');
writeText('CODEX_HANDOFF.md', handoff);

let inventory = readText('SOURCE_INVENTORY.md');
const inventoryEntry = `### Team A 2nd Stage「会いたかった」錄音credit交叉索引（H273；沿用S309／C286）\n\n- 官方collection overview直讀支持2006-04-15至2006-08-11期間。舊官方A2詳細頁曾直接讀取，今次直連503；舊入口404；搜尋摘要仍列20個錄音credit。\n- 20名映射到既有canonical身份，19個1期、篠田麻里子1.5期；與A1、A3同一20人。對開幕回憶列的20人交集19、聯集21。名單不等於首日／逐場cast，不補24名最終甄選者的姓名或完整分母。\n- 範圍索引8→9；新增0來源／主張／事件／成員候選／人年／日期事實；H20仍runtime gap。詳見[H273研究稿](docs/research/akb-2006-team-a-second-stage-roster-crosswalk-h273.md)。\n\n`;
if (inventory.includes('（H273；沿用S309／C286）')) throw new Error('SOURCE_INVENTORY already contains H273.');
inventory = inventory.replace('# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-11-06）\n', `# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-11-06）\n\n${inventoryEntry}`);
writeText('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({ batch: 'H273', sourceId: 'AKB15-S309', claimId: 'AKB15-C286', scopeId, names: names.length, firstGeneration: 19, onePointFive: 1, rosterScopeRecords: scopeData.scopes.length, newSources: 0, newClaims: 0, newGroupEvents: 0, newMemberCandidates: 0, personYears: coverage.counts.known_verified_member_year_records }, null, 2));
