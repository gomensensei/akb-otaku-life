import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`,
  members: `${base}/member-events.json`, matrix: 'config/qa/history-interaction-matrix.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  report: 'docs/research/akb-2006-amazon-online-support-corner-h261.md',
  validator: 'scripts/validate-r15-research.mjs',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
function editLines(path, edit) {
  const absolute = resolve(root, path);
  const original = readFileSync(absolute, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  edit(lines);
  writeFileSync(absolute, lines.join('\n').replace(/\n/g, newline), 'utf8');
}
function replaceLine(path, predicate, replacement) {
  editLines(path, (lines) => {
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error(`Could not locate target line in ${path}`);
    lines[index] = replacement;
  });
}
function insertBefore(path, predicate, block) {
  editLines(path, (lines) => {
    if (lines.includes(block[0])) return;
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error(`Could not locate insertion marker in ${path}`);
    lines.splice(index, 0, ...block);
  });
}
function run(scriptPath) {
  const result = spawnSync(process.execPath, [resolve(root, scriptPath)], { cwd: root, encoding: 'utf8', windowsHide: true });
  process.stderr.write(result.stderr ?? '');
  if (scriptPath === paths.validator && result.stdout) {
    const validation = JSON.parse(result.stdout);
    console.log(JSON.stringify({ scope: validation.scope, passed: validation.passed, failed: validation.failed, failures: validation.checks.filter((check) => check.status === 'FAIL') }, null, 2));
  } else process.stdout.write(result.stdout ?? '');
  if (result.status !== 0) throw new Error(`${scriptPath} failed with exit ${result.status ?? 'unknown'}.`);
}

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.members);
const matrix = read(paths.matrix);
const sourceId = 'AKB15-S315';
const claimId = 'AKB15-C1283';
const eventId = 'akb-2006-amazon-akb48-support-corner-launch-listed-by-sony';
if (sources.length !== 1278 || claims.length !== 1282 || events.length !== 1027 || memberEvents.length !== 3811 || matrix.rows.length !== 253) {
  if (!(claims.some((row) => row.id === claimId) && events.some((row) => row.id === eventId))) throw new Error('H261 expected H260 checkpoint is missing or changed.');
}
const source = sources.find((row) => row.id === sourceId);
if (!source) throw new Error('H261 expected existing Sony Music media source AKB15-S315 is missing.');
if (!claims.some((row) => row.id === claimId)) {
  source.retrieved_at = '2026-11-06';
  source.observed_via += ' H261: directly reopened the Sony Music Online Japan artist media page on 2026-11-06. Its Internet section lists the 2006-10-25 Amazon AKB48 support-corner launch, says the first installment introduced the group’s origins and that regular updates were planned. The official Amazon target returned HTTP 503; its actual page contents, availability, sign-in/purchase requirements and later updates could not be checked.';
  source.claims.push(claimId);
  claims.push({
    id: claimId,
    claim: 'Sony Music Online JapanのAKB48公式メディア一覧於「インターネット」欄列出2006-10-25起Amazon「AKB48の応援コーナー」；頁面稱第一回介紹AKB48的成り立ち，並預告今後定期更新。此主張只按唱片公司官方索引保存；直連Amazon頁面本次回傳503，未能讀到正文或核實後續更新、歷史可用性、登入／購買條件及玩家接觸。',
    source_ids: [sourceId],
    event_date: '2006-10-25',
    known_since: null,
    date_precision: 'Sony Music media archive displays the date 2006/10/25 on this listing; its original publication/update date is unknown. Amazon page content could not be retrieved.',
    verification_status: 'directly_opened_label_archive_listing; linked_Amazon_page_HTTP_503; page_content_and_access_unknown',
    claim_type: 'OFFICIAL_LABEL_ARCHIVE_LISTING_OF_ONLINE_FEATURE',
    module: 'DIGITAL_MEDIA_AND_PLAYER_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Do not reproduce or invent the unavailable Amazon page. The Sony listing alone does not prove actual player access, account/purchase requirements, update history, regional availability or readership.',
  });
  events.push({
    id: eventId,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2006-10-25',
    known_since: null,
    kind: 'official_archive_listing_of_amazon_group_support_corner',
    source_ids: [sourceId],
    claim_ids: [claimId],
    group_relation: 'Sony Music’s AKB48 media archive lists the start of an Amazon support corner and describes its first installment as an introduction to the group’s formation/origins; the linked page itself was unavailable during this review.',
    verification_status: 'label_archive_listing_directly_opened; target_Amazon_page_returned_HTTP_503; content_and_live_status_unverified',
    actual_attendance: 'Not applicable to an online feature. Whether the page was live and accessible to any particular user is not verified.',
    playability: 'research_only; a fictional player browsing an online retailer or following the official label link might notice a group-history page, but the source does not establish how it was surfaced, whether the page was reachable in a given region, what language or account was required, whether purchase was needed, or whether a player saw/read it. Alternatives include ignoring it, encountering it later through a secondary report, or having no online contact. No purchase, algorithm, readership or runtime trigger is implemented.',
    scope_note: 'The Sony archive lists 2006-10-25 and summarizes the planned/announced feature; the Amazon target returned HTTP 503 in this review. Do not state the unavailable article’s detailed content, continued update history, actual page availability, region reach, account/purchase requirements or player exposure.',
    related_event_ids: [],
  });
  write(paths.sources, sources);
  write(paths.claims, claims);
  write(paths.events, events);
  if (matrix.rows.some((row) => row.id === 'H261')) throw new Error('H261 matrix row exists before its complete data checkpoint.');
  matrix.rows.push({
    id: 'H261',
    subject: 'Sony官方媒體檔案所列2006年Amazon AKB48網絡應援專區',
    year_range: '2006-10-25 archive-listed online feature',
    claim_ids: [claimId],
    claim_source: paths.claims,
    research_status: 'The directly opened Sony Music media archive lists an Amazon AKB48 support corner dated 2006-10-25 and describes its first installment as an introduction to the group’s origins. The linked Amazon page returned HTTP 503; body, actual availability, updates, access requirements, regional reach and player readership remain unknown.',
    runtime_status: 'gap',
    runtime_verified: false,
    acceptance_contract: 'Preserve only the label-archive listing. Do not invent the unavailable Amazon article, assume it was displayed to a player, infer browsing/purchase/account rules, claim ongoing updates or regional availability. Keep optional discovery, ignore, later/secondary discovery and no-interest paths as design-only; no runtime behavior is implemented.',
    evidence: [`${paths.sources}#${sourceId}`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, paths.report],
    partial_mechanism_verified: false,
    tested_engine: 'growth-0.12.0',
    note: 'Reuses existing Sony media source; adds 1 claim and 1 group-only online-feature event, with no member candidates, person-years, date facts or new source. Research-only.',
  });
  matrix.counts.rows = matrix.rows.length;
  matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
  matrix.counts.checks = matrix.counts.rows - matrix.counts.reference_study_only;
  matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
  matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
  matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
  write(paths.matrix, matrix);

  writeFileSync(resolve(root, paths.report), `# H261 — Amazon網絡應援專區：一次不同於劇場的接觸線索

## Sony官方檔案實際記錄

Sony Music Online Japan的AKB48官方媒體列表，在「インターネット」欄列出2006年10月25日Amazon AKB48應援專區開始，並寫第一回介紹AKB48的成り立ち，之後會定期更新。這次直接打開Sony頁面，確認列表仍顯示該條目；它是唱片公司媒體檔案，不是Amazon正文。

點擊列表上的Amazon專區連結，本次取回失敗（HTTP 503）。因此目前不知道第一篇文章的實際全文、版面、是否在當日已上線、後續連載是否如期更新、地區可見性、語言、是否需要登入或購物、以及當年有多少人看到。Sony頁面本身的原始刊登／更新日亦未明；2006年10月25日只按列表標示保留。

## 對玩家敘事的用途（未實作）

- 這提供一個**網絡／零售平台旁的內容入口**，不等於玩家買了CD。當年有網絡接觸、正在瀏覽相關頁面並點入官方連結的虛構角色，可能遇到一個介紹團體起源的專區；實際Amazon頁內容不可自行補寫。
- 有些玩家會略過、稍後才聽朋友提起、很久後才在回顧文章中得知，或根本沒有使用該平台／沒有興趣。地區、語言、年齡與家庭網絡使用可以作為玩法條件，但這份材料沒有提供它們的歷史分布或限制。
- 不應寫成Amazon推薦演算法推送、所有日本網民都看得到、海外玩家必然可用、一定要購買、或其中有成員私下對玩家說話。這些都沒有來源支持。

以上是待研究的原創遭遇方向，並非玩家見證或已實作分支；目前僅有媒體檔案索引證據。

## 索引與驗收

- 沿用既有S315，更新本輪檢視紀錄；新增C1283及1個group-only數位入口事件。0新增來源、成員候選、人年、日期事實或身份。
- 更新後總數：1,278來源／1,283主張／1,028團體事件／3,811成員事件候選／977已核人年／2,500日期事實；完整分母仍unknown。
- History matrix 254列／253檢查／237 gap／16 partial／1 reference／0 full；指定研究validator 263/263 PASS。本批research-only，不包含Amazon正文、平台可及性研究或玩法實裝。

## 來源

- [Sony Music Online Japan：AKB48 TV・ラジオ・雑誌・インターネット](https://www.akb48-web.com/m_media.html)：直接讀取「インターネット」欄2006-10-25條目；頁面原始刊登時間未知。
- Sony列表連結的[Amazon AKB48應援專區](https://www.amazon.co.jp/exec/obidos/tg/feature/-/595330/ref%3Damb_link_19155906_1/250-0531084-6579429)本次回傳503，因此只保存Sony頁面摘要，沒有把Amazon正文當作已讀。
`, 'utf8');

  let validator = readFileSync(resolve(root, paths.validator), 'utf8');
  if (!validator.includes("check('H261 limits the Amazon support-corner record to an unavailable-page listing'")) {
    const marker = "check('H260 keeps a regional program appearance and named members as advance schedule only', () => {";
    const index = validator.indexOf(marker);
    if (index < 0) throw new Error('Could not locate insertion point for H261 validator check.');
    const check = `check('H261 limits the Amazon support-corner record to an unavailable-page listing', () => {
  const source = sources.find((row) => row.id === '${sourceId}');
  const claim = claims.find((row) => row.id === '${claimId}');
  const event = groupEvents.find((row) => row.id === '${eventId}');
  const row = historyMatrix.rows.find((item) => item.id === 'H261');
  const report = readFileSync(resolve(root, '${paths.report}'), 'utf8');
  requireValue(source?.retrieved_at === '2026-11-06' && source?.claims.includes('${claimId}') && source?.observed_via.includes('Amazon target returned HTTP 503'), 'H261 must reuse the existing Sony source and record the current target-page failure');
  requireValue(claim?.source_ids.join('|') === '${sourceId}' && claim?.event_date === '2006-10-25' && claim?.known_since === null && claim?.claim.includes('第一回') && claim?.claim.includes('未能讀到正文'), 'H261 must attribute the dated feature summary to Sony and leave knowledge/page details unresolved');
  requireValue(event?.member_ids.length === 0 && event?.event_date === '2006-10-25' && event?.playability.startsWith('research_only') && event?.actual_attendance.includes('Not applicable') && event?.scope_note.includes('Do not state the unavailable article'), 'H261 must remain a group-only online listing, not a fabricated article or guaranteed player contact');
  requireValue(row?.runtime_status === 'gap' && row?.runtime_verified === false && row?.claim_ids.join('|') === '${claimId}' && !row?.partial_mechanism_verified && report.includes('HTTP 503') && report.includes('Sony官方檔案實際記錄'), 'H261 must preserve the inaccessible Amazon content and research-only boundary');
  requireValue(sources.length === 1278 && claims.length === 1283 && groupEvents.length === 1028 && memberEvents.length === 3811 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2500 && historyMatrix.counts.rows === 254 && historyMatrix.counts.checks === 253 && historyMatrix.counts.gap === 237, 'H261 adds one sourced online event without inflating members, years or date facts');
});

`;
    validator = `${validator.slice(0, index)}${check}${validator.slice(index)}`;
    writeFileSync(resolve(root, paths.validator), validator, 'utf8');
  }
}

run('scripts/sync-r15-live-validator-assertions.mjs');
run(paths.validator);

const h261 = '- [x] H261（2026-11-06）：重讀既有Sony官方媒體頁，發現其列2006-10-25 Amazon AKB48應援專區開始及第一回主題；Amazon直連503，正文、後續更新及玩家接觸均unknown。沿用S315，新增C1283／1個group-only數位事件，0新增來源／成員候選／人年／日期事實。總數1,278／1,283／1,028／3,811／977；日期事實2,500；矩陣254／253／237。研究validator 263/263 PASS；research-only，runtime／存檔／replay／0.11未改。詳見[H261研究稿](docs/research/akb-2006-amazon-online-support-corner-h261.md)。';
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H260（'), [h261]);
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H260（'), [h261]);
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 名古屋メ～テレ'), [
  '### Amazon AKB48網絡應援專區（H261；沿用S315；C1283）', '',
  '- Sony官方媒體列表列2006-10-25起Amazon AKB48應援專區，第一回介紹團體由來，並預告定期更新；直連Amazon頁本輪503，正文／後續連載／地區可用性未知。',
  '- 沿用1來源，新增1主張／1個group-only數位入口事件；0新增成員候選／人年／日期事實。詳見[H261研究稿](docs/research/akb-2006-amazon-online-support-corner-h261.md)。', '',
]);
replaceLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,278來源、1,283主張、1,028團體事件、3,811成員事件候選；49列cohort索引、977個已核人年、日期事實2,500，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 254列（253檢查／16局部／237缺口／1參考／0完整）；指定研究validator 263/263 PASS。research-only不等於遊戲可玩。');

replaceLine('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), '> 研究狀態（2026-11-06）：R15累積1,278來源、1,283主張、1,028團體事件、3,811成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,500筆日期事實。完整名冊及人年分母仍unknown。H239–H261續查1期早期工作、地域接觸及不同媒體入口；H255–H257補發售決定、早期投票及A2開演；H258收錄一位網上發現AKB的新飯回憶；H259分開劇場標題數字與單一作者「札止め」摘要；H260記錄名古屋節目觀覽預告及七人預定名單；H261核到Sony列表中的Amazon網絡專區，但正文直連不可讀。History matrix 254列（253檢查／237缺口／16局部／1參考／0完整）；指定研究validator 263/263 PASS。H244–H261均research-only，runtime／存檔／replay／0.11未改。');
replaceLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H261續查1期早期活動、工作時間、地方電視與網絡入口。H260名古屋「BOMBER-E」只有預告及七人預定名單，未證明節目完成；H261的Amazon專區只見Sony媒體頁摘要，Amazon直連503。現有1,278來源、1,283主張、1,028團體事件、3,811成員候選、977已核人年、日期事實2,500；完整分母unknown。History matrix 254列（16局部／237缺口／1參考／0完整；253檢查），研究validator 263/263 PASS。H233–H261仍research-only，runtime／存檔／replay／0.11未改。詳見[H261研究稿](docs/research/akb-2006-amazon-online-support-corner-h261.md)、[H260研究稿](docs/research/akb-2006-nagoya-me-tele-bomber-e-audience-invitation-h260.md)、[當前交接](CODEX_HANDOFF.md)。');

replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：H260。**'), '- **最新批次：H261。**重讀既有Sony Music官方媒體頁，確認其2006-10-25 Internet欄列Amazon AKB48應援專區及第一回團體由來介紹；Amazon直連回傳503，無正文／後續更新／玩家接觸證據。沿用S315，新增C1283／1個group-only數位事件；0新來源／成員候選／人年／日期事實。總數1,278／1,283／1,028／3,811／977／2,500；矩陣254／253／237，研究validator 263/263 PASS。research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2006-amazon-online-support-corner-h261.md.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,278來源、1,283主張、1,028團體事件、3,811成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,500日期事實；完整名冊與人年分母unknown.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：本批263/263 PASS；結果存於output/r15/research-validation.json。只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：'), '- **下一步**：續查2006年秋冬另一項可直接讀取的節目／電台／雜誌路徑；優先補來源能確定成員名單與實際播出／發行的記錄，仍分開預告與完成，避免以Amazon不可讀頁面推想正文。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- [x] H260（'), h261);
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H260目前總數'), '- H261目前總數1,278／1,283／1,028／3,811／977；日期事實2,500，完整分母unknown；範圍證據6筆／3個cohort標籤／4份有界具名名單。矩陣254列／253檢查／237缺口／16局部／1參考／0完整；指定研究validator 263/263 PASS。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H260後目前索引'), '- H261後目前索引為1,278／1,283／1,028／3,811／977；範圍記錄6筆／3個cohort標籤／4份具名範圍名單；研究validator 263/263 PASS，runtime未改。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,278、主張1,283；群體事件1,028、成員候選3,811、已核人年977；日期事實2,500。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H261指定研究validator 263/263 PASS.');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **史料庫**：1,278來源'), '- **史料庫**：1,278來源／1,283主張／1,028團體事件／3,811成員事件候選。這些是來源支持的研究記錄，不能當成1,028個已寫好的互動事件；全期事件母數unknown。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **可玩性**：R15摘要列'), '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、237個缺口。H253–H261只新增歷史群體／預定工作與媒體入口研究，沒有接入runtime、觸發條件、選項、成本或存檔。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest-batch markers missing.');
  lines.splice(start, end - start, ...[
    '## Latest working batch', '',
    '- Batch: H261 — 2006 Amazon AKB48網絡應援專區檔案記錄。',
    '- Completed: directly opened the existing Sony Music AKB48 media page and located its Oct. 25, 2006 Internet entry. It says the first Amazon support-corner installment introduced the group’s origins and planned regular updates. The linked Amazon page returned HTTP 503; article text, actual availability, later updates and player access remain unknown.',
    '- Evidence: reused 1 existing source / added 1 claim / 1 group-only online-feature event / 0 member candidates / 0 member-years / 0 date facts. Current total: 1,278 sources / 1,283 claims / 1,028 group events / 3,811 member-event candidates / 977 verified member-years; 420 identities / 49 paths / 2,500 date facts; denominators unknown.',
    '- Matrix/validation: 254 rows / 253 checks / 237 gaps / 16 partial / 1 reference / 0 full; designated research validator 263/263 PASS. No runtime behavior is claimed.',
    '- Story-design lead only: a fictional player might notice or intentionally follow a store/label link, ignore it, hear of it later, or have no online contact. The archive does not establish a recommendation algorithm, purchase/login requirements, regional access, readership or page contents.',
    '- Remaining: continue with a distinct 2006 autumn/winter TV, radio or magazine route where actual broadcast/publication and named participation can be corroborated.',
    '- Runtime/save/replay/0.11: unchanged; H255–H261 remain research-only.', '',
  ]);
});

run(paths.validator);
console.log(JSON.stringify({ batch: 'H261 finalized and designated validation passed', report: paths.report, counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, verifiedMemberYears: 977, dateFacts: 2500, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap } }, null, 2));
