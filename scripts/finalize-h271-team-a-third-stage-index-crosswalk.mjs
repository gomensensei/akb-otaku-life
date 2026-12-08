import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backupDir = resolve(root, 'output/r15/backups/h271-before-apply');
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
  if (!existsSync(target)) throw new Error(`Required H271 file is missing: ${file}`);
  const backup = resolve(backupDir, file);
  if (!existsSync(backup)) {
    mkdirSync(resolve(backup, '..'), { recursive: true });
    copyFileSync(target, backup);
  }
}

const read = (file) => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const writeJson = (file, value) => writeFileSync(resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const readText = (file) => readFileSync(resolve(root, file), 'utf8');
const writeText = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
const names = [
  '板野友美', '浦野一美', '大江朝美', '大島麻衣', '折井あゆみ',
  '川崎希', '小嶋陽菜', '駒谷仁美', '佐藤由加理', '篠田麻里子',
  '高橋みなみ', '戸島花', '中西里菜', '成田梨紗', '平嶋夏海',
  '星野みちる', '前田敦子', '増山加弥乃', '峯岸みなみ', '渡邊志穂',
];
const scopeId = 'akb-2006-team-a-a3-official-recording-cast-search-index-snapshot';
const scopeEvidencePath = `data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json#${scopeId}`;
const reviewPath = 'data/research/2026-10-25-akb-milestones/roster-review.json#roster-review:g1.official_stage_a3_recording_cast_search_index_excerpt';

const sources = read('data/research/2026-10-25-akb-milestones/sources.json');
const source = sources.find((row) => row.id === 'AKB15-S534');
const reviewRows = read('data/research/2026-10-25-akb-milestones/roster-review.json');
const review = reviewRows.find((row) => row.id === 'roster-review:g1');
const scopesData = read('data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validatorPath = 'scripts/validate-r15-research.mjs';
const validator = readText(validatorPath);
const h20 = matrix.rows.find((row) => row.id === 'H20');
if (!source || !review || !h20) throw new Error('H271 requires existing S534, 1期 review, and H20 acceptance row.');
if (scopesData.scopes.some((row) => row.id === scopeId)) throw new Error('H271 scope already exists; refusing duplicate insertion.');
if (validator.includes("check('H271 crosswalks")) throw new Error('H271 validator already exists; refusing duplicate insertion.');
if (scopesData.scopes.length !== 7 || coverage.counts.known_verified_member_year_records !== 989) throw new Error('Unexpected H271 baseline; inspect current data before applying.');

const crosswalk = names.map((name_ja) => {
  const matches = coverage.members.filter((member) => member.name_ja === name_ja);
  if (matches.length !== 1) throw new Error(`Expected one canonical identity for ${name_ja}, got ${matches.length}.`);
  return { name_ja, canonical_member_id: matches[0].id, canonical_cohort_labels: [...matches[0].cohort_labels] };
});
if (new Set(crosswalk.map((row) => row.canonical_member_id)).size !== 20) throw new Error('Expected twenty unique pre-existing canonical identities.');
if (crosswalk.filter((row) => row.canonical_cohort_labels.includes('1期')).length !== 19 || crosswalk.find((row) => row.name_ja === '篠田麻里子')?.canonical_cohort_labels.join('|') !== '1.5期') {
  throw new Error('Unexpected 1期/1.5期 identity labels in the bounded recording-credit list.');
}

source.current_retrieval_status = 'official collection index directly opened on 2026-11-06 for stage period; linked stage detail returned 404; official search-index excerpt displayed the 20 recording credits, which remain search-index-only evidence';
source.last_retrieval_attempt_at = '2026-11-06';
source.alternate_official_indexed_url = 'https://www.akb48.co.jp/studio_recordings_collection/index.php';
source.observed_via = 'On 2026-11-06, the official Studio Recordings collection index was directly opened and listed Team A 3rd Stage「誰かのために」as running 2006-08-20 through 2007-01-25. The linked detail page returned 404 on direct open. The official search-index excerpt for the detail URL displayed twenty recording credits; the names were not directly retrievable from the page in this review. Retain the roster as an attributed search-index excerpt, not a verified nightly lineup or complete 1期 roster.';

const scope = {
  id: scopeId,
  cohort_label: '1期',
  scope_type: 'official_search_index_team_a_third_stage_recording_credit_snapshot',
  scope_date: '2006-08-20/2007-01-25',
  source_reported_member_count: 20,
  official_scoped_count: null,
  count_status: 'official_detail_search_excerpt_displays_twenty_recording_credits; direct roster content unavailable in this review; not promoted to an official cohort count',
  official_complete_name_list_available_to_this_review: false,
  name_list_capture_status: 'official_search_index_excerpt_retrieved_2026-11-06; official collection index directly opened for period; linked detail returned 404; names remain index-only',
  canonical_member_id_crosswalk_status: 'all_twenty_search_excerpt_names_map_to_existing_canonical_identities; nineteen carry 1期 and 篠田麻里子 remains labeled 1.5期; no reclassification or person-year inference',
  canonical_member_ids: crosswalk.map((row) => row.canonical_member_id),
  member_name_rows: crosswalk,
  source_ids: ['AKB15-S534'],
  claim_ids: ['AKB15-C521'],
  scope_note: 'The official search-index excerpt names twenty recording credits associated with Team A 3rd Stage「誰かのために」. This is only a roster-index lead because the linked detail page could not be opened directly in this review. The directly opened collection index supports the stage period, not these names. Recording credits do not prove first-night or nightly attendance, continuous membership, formal join/departure dates, or a complete 1期 denominator. Keep the complete denominator null and this evidence research-only.',
  full_historical_cohort_denominator: null,
};
scopesData.scopes.push(scope);

review.official_stage_a3_recording_cast_search_index_excerpt = {
  url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=2',
  collection_index_url: 'https://www.akb48.co.jp/studio_recordings_collection/index.php',
  performance_period: ['2006-08-20', '2007-01-25'],
  names_ja: names,
  scope: 'Twenty recording-credit names shown only in the official search-index excerpt during this review. The directly opened official collection index supports the stage title and period, while the linked detail page returned 404. Do not treat the excerpt as a nightly cast, actual first-night attendance, formal membership interval, or complete 1期 roster.',
  canonical_member_crosswalk: crosswalk,
  canonical_member_crosswalk_status: 'all_twenty_search_excerpt_names_map_to_existing_shared_identities; 19 labeled 1期 and 篠田麻里子 remains 1.5期; no identities added or relabeled',
  current_access_status: source.current_retrieval_status,
};
review.source_ids = [...new Set([...review.source_ids, 'AKB15-S534'])];

if (!h20.evidence.includes(scopeEvidencePath)) h20.evidence.push(scopeEvidencePath);
if (!h20.evidence.includes(reviewPath)) h20.evidence.push(reviewPath);
const clause = 'H271 crosswalks the official search-index excerpt for Team A 3rd Stage recording credits to twenty existing identities (nineteen 1期; 篠田麻里子 remains 1.5期). The official collection index directly supports only the stage period; the roster detail is unavailable and remains search-index-only, not a nightly cast or cohort denominator.';
if (!h20.acceptance_contract.includes('H271 crosswalks the official search-index excerpt')) h20.acceptance_contract += ` ${clause}`;

let updatedValidator = validator.replaceAll('roster_scope_count_records === 7', 'roster_scope_count_records === 8');
const anchor = "check('H270 crosswalks the former-member opening-stage list and keeps date evidence reproducible', () => {";
if (!updatedValidator.includes(anchor)) throw new Error('Could not locate H270 validator insertion point.');
const h271Check = `check('H271 indexes Team A 3rd Stage recording credits without promoting a search excerpt to attendance or membership dates', () => {
  const scope = cohortRosterScopeEvidence.scopes.find((row) => row.id === '${scopeId}');
  const review = rosterReviews.find((row) => row.id === 'roster-review:g1')?.official_stage_a3_recording_cast_search_index_excerpt;
  const source = sources.find((row) => row.id === 'AKB15-S534');
  const claim = claims.find((row) => row.id === 'AKB15-C521');
  const h20 = historyMatrix.rows.find((row) => row.id === 'H20');
  const names = ['板野友美','浦野一美','大江朝美','大島麻衣','折井あゆみ','川崎希','小嶋陽菜','駒谷仁美','佐藤由加理','篠田麻里子','高橋みなみ','戸島花','中西里菜','成田梨紗','平嶋夏海','星野みちる','前田敦子','増山加弥乃','峯岸みなみ','渡邊志穂'];
  requireValue(scope?.source_reported_member_count === 20 && scope.official_scoped_count === null && scope.official_complete_name_list_available_to_this_review === false && scope.member_name_rows.length === 20 && new Set(scope.canonical_member_ids).size === 20 && scope.full_historical_cohort_denominator === null, 'H271 must retain a bounded search-index-only twenty-name scope with unknown denominator');
  requireValue(names.every((name) => scope.member_name_rows.some((row) => row.name_ja === name && coverage.members.some((member) => member.id === row.canonical_member_id && member.name_ja === name))) && scope.member_name_rows.filter((row) => row.canonical_cohort_labels.includes('1期')).length === 19 && scope.member_name_rows.find((row) => row.name_ja === '篠田麻里子')?.canonical_cohort_labels.join('|') === '1.5期', 'H271 must map all names to existing identities while retaining the 1.5期 classification');
  requireValue(source?.current_retrieval_status.includes('detail returned 404') && source?.observed_via.includes('names were not directly retrievable') && claim?.claim.includes('錄音成員') && h20?.evidence.includes('data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json#${scopeId}'), 'H271 must preserve retrieval limits and connect the bounded scope to H20');
  requireValue(!memberEvents.some((row) => row.source_ids.includes('AKB15-S534')) && coverage.counts.known_verified_member_year_records === 989 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2552 && memberRosterRegister.counts.roster_scope_count_records === 8 && memberRosterRegister.counts.scopes_with_complete_named_list === 4 && h20.runtime_status === 'gap' && h20.runtime_verified === false, 'H271 must add no member event, person-year or date fact and must leave playability unimplemented');
});

`;
updatedValidator = updatedValidator.replace(anchor, `${h271Check}${anchor}`);

writeJson('data/research/2026-10-25-akb-milestones/sources.json', sources);
writeJson('data/research/2026-10-25-akb-milestones/roster-review.json', reviewRows);
writeJson('data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json', scopesData);
writeJson('config/qa/history-interaction-matrix.json', matrix);
writeText(validatorPath, updatedValidator);

const report = `# H271 — Team A 3rd Stage「誰かのために」錄音名單索引交叉核對

## 可直接讀取與搜尋索引證據

AKB48官方 Studio Recordings collection index 可直接讀取，列出Team A「誰かのために」3rd Stage的演出期間為2006-08-20至2007-01-25。[官方collection index](https://www.akb48.co.jp/studio_recordings_collection/index.php)

官方詳細頁的搜尋索引摘要列出20名「収録メンバー」；本次直接開啟該詳細頁時回傳404，因此名單本身只保存為官方網域搜尋索引摘錄，沒有標成直接讀取的官方cast表。[官方詳細頁（本次直連404）](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=2)

索引摘錄名單為：${names.join('、')}。

## 共用身份交叉索引與限制

20個姓名全都對應現有共用canonical身份，當中19個身份標籤含1期，篠田麻里子維持1.5期。這個交叉核對沒有新增身份，也沒有把錄音credits當成首日或每晚出席證據。

名單依附於2006-08-20至2007-01-25的公演錄音資料範圍，不代表連續在籍區間、正式加入／離隊日、一期完整名冊或每名成員實際參與所有場次。劇場音源與舞台工作可作歷史回顧入口，但索引文字尚未接入遊戲互動。

## 索引與驗收

- 新增1筆來源限定名冊範圍快照，來源報告20個錄音名單姓名；因名單正文未能直讀，official_scoped_count保持null，且不計為本次可直接取得的完整官方名單。
- 20名均映射至既有canonical身份；新增0來源／主張／團體事件／成員事件候選／人年／日期事實。
- 1期完整名冊與人年分母仍unknown；H20驗收矩陣仍為runtime gap。研究資料仍為research-only，runtime、存檔、replay及凍結0.11均未改。
`;
writeText('docs/research/akb-2006-team-a-third-stage-recording-index-crosswalk-h271.md', report);

const insertAfterHeading = (file, heading, marker, entry) => {
  const text = readText(file);
  if (text.includes(marker)) throw new Error(`${file} already contains ${marker}`);
  const at = text.indexOf(heading);
  if (at < 0) throw new Error(`${file} is missing heading ${heading}`);
  const afterHeading = text.indexOf('\n', at) + 1;
  if (afterHeading === 0) throw new Error(`${file} heading has no following newline: ${heading}`);
  writeText(file, `${text.slice(0, afterHeading)}\n${entry}\n${text.slice(afterHeading)}`);
};
const progressEntry = '- [x] H271（2026-11-06）：以可直讀AKB48官方Studio Recordings collection index核Team A 3rd Stage「誰かのために」期間為2006-08-20至2007-01-25；詳細頁直連404，官方搜尋摘要列出20名錄音credits，故只建立來源限定名冊範圍快照、official scoped count保留null。20名全映射既有身份（19個1期、篠田麻里子仍為1.5期），不推首日／每晚出席或正式在籍日期；新增0來源／主張／事件／成員題材／人年／日期事實。H20增加交叉索引證據，仍是runtime gap。詳見[H271研究稿](docs/research/akb-2006-team-a-third-stage-recording-index-crosswalk-h271.md)。';
const tasksEntry = '- [x] H271（2026-11-06）：官方collection index直讀支持Team A 3rd Stage「誰かのために」演出期間；20人名單僅見於官方搜尋摘要、詳細頁404，故只作來源報告20名快照、不填官方count或出席／加入日期。20名全映射至既有canonical身份，19個1期、篠田仍為1.5期；0新增來源／主張／事件／人年／日期事實。H20仍runtime gap；見[H271研究稿](docs/research/akb-2006-team-a-third-stage-recording-index-crosswalk-h271.md)。';
const debugEntry = '- **H271範圍索引：**官方collection index直讀支持A3期間；20名「収録メンバー」只有詳細頁搜尋摘要、直連404。全數對應既有身份（19×1期、篠田1.5期），存來源限定snapshot、official count null；0新增事件／人年／日期切片，H20仍runtime gap。研究驗收結果待本批指定validator執行確認。';
insertAfterHeading('PROGRESS.md', '### 名冊、日期與人年索引更新（2026-11-06）', 'H271（2026-11-06）', progressEntry);
insertAfterHeading('TASKS.md', '## R15實際執行子項', 'H271（2026-11-06）', tasksEntry);
insertAfterHeading('DEBUG_HANDOFF.md', '## 最新研究資料狀態', 'H271範圍索引', debugEntry);

let readme = readText('README.md');
readme = readme.replace('H239–H270續查2005–2006早期活動與地域接觸；H270將前成員回憶轉載的開幕舞台20人逐一交叉到canonical身份，並把H264／H268日期事實補回可重建的身份來源記錄。', 'H239–H271續查2005–2006早期活動與地域接觸；H271把Team A 3rd Stage搜尋摘要中的20名錄音credit交叉至既有身份，名單保留為search-index-only。');
readme = readme.replace('H244–H270均research-only', 'H244–H271均research-only');
writeText('README.md', readme);

let codex = readText('CODEX_HANDOFF.md');
const codexEntry = `- **最新批次：H271 Team A 3rd Stage名單範圍交叉索引。**官方collection index直讀支持2006-08-20至2007-01-25公演期間；20人錄音名單來自官方詳細頁搜尋摘要，直連404，故只記source-reported count 20，官方count null。全數映射既有canonical身份（19個1期、篠田1.5期），不推出席、在籍期間或完整分母；新增0來源／主張／事件／人年／日期事實，H20仍runtime gap。詳見[H271稿](docs/research/akb-2006-team-a-third-stage-recording-index-crosswalk-h271.md)。\n`;
if (codex.includes('最新批次：H271')) throw new Error('CODEX_HANDOFF already contains H271');
codex = codex.replace('## 最新續做位置（2026-11-06）\n\n', `## 最新續做位置（2026-11-06）\n\n${codexEntry}`);
writeText('CODEX_HANDOFF.md', codex);

let inventory = readText('SOURCE_INVENTORY.md');
const inventoryEntry = `### Team A 3rd Stage「誰かのために」錄音credits索引範圍（H271；沿用S534／C521）\n\n- 官方collection index直讀列出公演期2006-08-20至2007-01-25；詳細頁直接開啟回傳404，搜尋索引摘要仍顯示20名錄音credits。姓名名單只保留為官方搜尋索引證據，不宣稱直接讀取、首日cast或每晚出席。\n- 20人映射至既有canonical身份，19人標1期、篠田麻里子保留1.5期；新增一個來源限定範圍snapshot，未新增人年、日期事實或成員事件。完整1期分母仍unknown。見[H271研究稿](docs/research/akb-2006-team-a-third-stage-recording-index-crosswalk-h271.md)。\n\n`;
if (inventory.includes('（H271；沿用S534／C521）')) throw new Error('SOURCE_INVENTORY already contains H271');
inventory = inventory.replace('# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-11-06）\n', `# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-11-06）\n\n${inventoryEntry}`);
writeText('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({ batch: 'H271', names: names.length, canonicalIdentities: crosswalk.length, firstGenLabels: crosswalk.filter((row) => row.canonical_cohort_labels.includes('1期')).length, onePointFive: crosswalk.filter((row) => row.canonical_cohort_labels.includes('1.5期')).map((row) => row.name_ja), sourceReportedCount: 20, officialScopedCount: null, memberEventsAdded: 0, personYearsAdded: 0, dateFactsAdded: 0, scopeRecords: scopesData.scopes.length }, null, 2));
