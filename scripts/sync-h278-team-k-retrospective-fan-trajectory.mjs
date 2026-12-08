import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: base + '/sources.json',
  claims: base + '/claims.json',
  events: base + '/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  report: 'docs/research/akb-2006-team-k-retrospective-delayed-fan-entry-h278.md',
};
const ids = {
  source: 'AKB15-S1298',
  claim: 'AKB15-C1309',
  event: 'akb-2006-team-k-retrospective-delayed-fan-entry',
  related: 'akb-2006-team-a-2nd-stage-first-visit-single-fan-witness',
};
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(readText(path));
const writeJson = (path, value) => writeText(path, JSON.stringify(value, null, 2) + '\n');
function addUnique(path, id, row) {
  const rows = readJson(path);
  const prior = rows.find((item) => item.id === id);
  if (prior) {
    if (JSON.stringify(prior) !== JSON.stringify(row)) throw new Error(path + ': existing ' + id + ' differs');
    return rows;
  }
  rows.push(row);
  writeJson(path, rows);
  return rows;
}
function replaceUniqueLine(path, prefix, replacement) {
  const lines = readText(path).replace(/\r\n/g, '\n').split('\n');
  const indexes = lines.map((line, i) => line.startsWith(prefix) ? i : -1).filter((i) => i >= 0);
  if (indexes.length !== 1) throw new Error(path + ': expected one line beginning ' + prefix + ', found ' + indexes.length);
  lines[indexes[0]] = replacement;
  writeText(path, lines.join('\n'));
}
function replaceOnce(path, before, after) {
  const text = readText(path);
  const parts = text.split(before);
  if (parts.length !== 2) throw new Error(path + ': expected one occurrence of ' + before + ', found ' + (parts.length - 1));
  writeText(path, parts[0] + after + parts[1]);
}
function insertBeforeUnique(path, predicate, marker, content) {
  const lines = readText(path).replace(/\r\n/g, '\n').split('\n');
  if (lines.some((line) => line.includes(marker))) return;
  const indexes = lines.map((line, i) => predicate(line) ? i : -1).filter((i) => i >= 0);
  if (indexes.length !== 1) throw new Error(path + ': expected one insertion anchor for ' + marker + ', found ' + indexes.length);
  lines.splice(indexes[0], 0, content, '');
  writeText(path, lines.join('\n'));
}

const sourcesPath = resolve(root, paths.sources);
const claimsPath = resolve(root, paths.claims);
const eventsPath = resolve(root, paths.events);
const sources = JSON.parse(readFileSync(sourcesPath, 'utf8'));
const claims = JSON.parse(readFileSync(claimsPath, 'utf8'));
const events = JSON.parse(readFileSync(eventsPath, 'utf8'));
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
if (sources.some((row) => row.id === ids.source) || claims.some((row) => row.id === ids.claim) || events.some((row) => row.id === ids.event)) {
  throw new Error('H278 identifiers already exist; inspect the current state before resuming.');
}
if (sources.length !== 1296 || claims.length !== 1308 || events.length !== 1040 ||
    matrix.counts.rows !== 266 || matrix.counts.checks !== 265 || matrix.counts.gap !== 249) {
  throw new Error('H278 expects the H277 checkpoint; no changes made.');
}

const backupRoot = resolve(root, 'output/r15/backups/h278-before-apply');
const backupFiles = [
  paths.sources, paths.claims, paths.events, paths.matrix, paths.summary,
  'scripts/validate-r15-research.mjs', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md',
  'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
];
for (const path of backupFiles) {
  const from = resolve(root, path);
  if (!existsSync(from)) throw new Error('H278 required file missing: ' + path);
  const to = resolve(backupRoot, path.replaceAll('/', '__'));
  if (!existsSync(to)) {
    mkdirSync(resolve(to, '..'), { recursive: true });
    copyFileSync(from, to);
  }
}

const source = {
  id: ids.source,
  title: 'ちろう note「初めてのＫチーム公演」—2006年の初回・再訪と後日の回顧',
  url: 'https://note.com/tirou/n/n420d784b590f',
  published_at: '2019-02-11',
  publication_date_status: 'The directly opened note page displays 2019-02-11 04:00; timezone is not independently confirmed.',
  retrieved_at: '2026-11-07',
  source_level: 'D_single_fan_first_person_retrospective',
  observed_via: 'Directly opened the complete retrospective on 2026-11-07. One author says he attended a Team K 1st Stage 「Partyが始まるよ」 performance in April 2006 and returned for another Team K show that month; he recalls not becoming an AKB fan at that point, then taking a roughly two-month break before returning in late July after seeing online information that K2nd 「青春ガールズ」 had begun. He says a July performance became his personal turning point, after which he visited often. He also recalls 大島優子 as leaving a strong first impression; this is one author’s subjective memory, not an objective member trait or fan consensus. Exact show dates, complete cast and ticket/access rules are not independently established. Broader claims in the article about fans or historical information channels are excluded.',
  content_sensitivity: 'Public single-fan retrospective; bounded personal trajectory and subjective impression only, with no private member-player relationship inferred.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full article or media mirrored',
  claims: [ids.claim],
  retrieval_status: 'directly_opened_complete_retrospective; single-author testimony; month-level event sequence; no independent attendance record',
};
const claim = {
  id: ids.claim,
  claim: '一篇2019-02-11直接可讀的第一人稱回顧稱，作者於2006年4月觀看Team K 1st Stage「Partyが始まるよ」，同月再看一次；他自述當時仍未成為AKB粉絲，之後約兩個月未再到場。作者稱自己在7月尾看到K2nd「青春ガールズ」已開始的網上資訊後回去，並把7月某場該公演視為其個人入坑轉折，之後頻繁到劇場。作者亦稱大島優子在其一次K公演觀演中留下深刻第一印象。以上均限於作者2019年回顧及個人感受；精確公演日期、完整cast、票務／抽選規則、其他粉絲的普遍反應與成員和作者間私人關係均未由本來源以外的資料證實。',
  source_ids: [ids.source],
  event_date: '2006-04/2006-07',
  known_since: '2019-02-11',
  valid_from: null,
  valid_to: null,
  date_precision: 'The author places two K1st visits in April 2006 and a later K2nd 青春ガールズ visit in July, but provides no exact show dates in this account. Retain a month-level sequence only; the linked stage chronology does not independently confirm this author’s attendance.',
  verification_status: 'directly_retrieved_retrospective_single_fan_testimony; month_level_multiple_show_sequence; no independent attendee verification',
  claim_type: 'SINGLE_FAN_RETROSPECTIVE_TEAM_K_AND_DELAYED_FANDOM_TRAJECTORY',
  module: 'GROUP_HISTORY_AND_FAN_LIFE',
  sensitivity: 'normal',
  content_sensitivity: 'One public retrospective and subjective first impression; no broad fanbase inference or private relationship.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Use only as one possible fictional route: an early encounter can remain low-intensity, pause, and later resume after a new public work appears. Preserve skipping, other interests and no-conversion outcomes. Do not use this account to define typical fans, official ticket policy, objective stage quality or a member’s true character.',
};
const event = {
  id: ids.event,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-04/2006-07',
  known_since: '2019-02-11',
  kind: 'single_fan_retrospective_team_k_delayed_entry_trajectory',
  source_ids: [ids.source],
  claim_ids: [ids.claim],
  group_relation: 'One retrospective account describes a single fan’s path across Team K K1st and K2nd performances; it is a fan-life trajectory, not an official event record or population description.',
  verification_status: 'Directly opened 2019 retrospective by one attendee; approximate month sequence and personal interpretation only; exact performances and attendance are not independently verified.',
  actual_attendance: 'The author says he attended two Team K shows in April and a K2nd 青春ガールズ performance in July. These are retrospective first-person claims, not independently confirmed attendance or a complete cast.',
  playability: 'research_only; future fictional lives may include a first show that creates little interest, a pause, a later return prompted by a new stage or a friend’s notice, or no return at all. Work, school, care, distance, budget and other interests can alter access and timing. This single author’s path is one inspiration, not a required arc; no runtime trigger or access rule is implemented.',
  scope_note: 'Keep the April-to-July sequence month-level. The author’s view of K1st versus A2 and his impression of 大島優子 remain personal perceptions; do not turn them into objective quality rankings, member personality claims, universal fan sentiment or a separate member-work topic. No complete Team K cast, exact ticket rule, lottery rate or player event is established.',
  related_event_ids: [ids.related],
};
addUnique(paths.sources, ids.source, source);
addUnique(paths.claims, ids.claim, claim);
addUnique(paths.events, ids.event, event);

const matrixRow = {
  id: 'H278',
  subject: '2006年Team K初看、暫停與再入坑：單一粉絲的K1／K2回憶',
  year_range: '2006-04/2006-07; month-level retrospective sequence',
  claim_ids: [ids.claim],
  claim_source: paths.claims,
  research_status: 'A directly opened 2019 first-person retrospective reports two April Team K shows, a pause, and a July return after the author learned K2nd 青春ガールズ had begun. This is one person’s memory; exact attendance dates and access details are unverified.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Preserve the story as one attributed retrospective and one optional design inspiration. A playable model must allow low initial interest, pause, delayed discovery, re-entry, no conversion, opt-out and other interests, conditioned on separately verified access and life resources. Keep the 大島優子 impression subjective. Do not infer typical fans, member-player affection, official ticket rules or objective stage rankings. No runtime implementation is verified.',
  evidence: [
    paths.sources + '#' + ids.source,
    paths.claims + '#' + ids.claim,
    paths.events + '#' + ids.event,
    'docs/research/akb-2006-a2-first-visit-witness-h258.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only; +1 source/claim/group event; 0 member event candidates, identities, member-years or date facts. H258 is a related earlier chapter by the same author, not independent corroboration.',
};
matrix.rows.push(matrixRow);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  checks: matrix.rows.length - matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
};
writeJson(paths.matrix, matrix);

const report = [
  '# H278 — 2006年Team K初看、暫停與再入坑的單一粉絲回憶', '',
  '## 研究問題', '',
  '早期粉絲故事不一定由「第一次看完就入坑」開始。這篇後來回憶提供一個可核來源的反例：一位觀眾先看Team K公演，仍覺得已經看過、沒有持續追；隔了約兩個月，因新公演資訊再回來，才把一次觀演視為自己投入AKB的轉折。這只是單一作者的生命軌跡，不是一般粉絲模式。', '',
  '## 來源與日期界線', '',
  'Note文章《初めてのＫチーム公演》頁面顯示2019年2月11日04:00刊出。作者回憶自己在2006年4月觀看Team K 1st Stage「Partyが始まるよ」，同月又看了一次；他說當時未成為AKB粉絲，之後6、7月約兩個月沒有到劇場。7月尾讀到K2nd「青春ガールズ」已開始的網上資訊後，他再次到場，並把7月某場演出看作個人轉折，之後常去劇場。具體演出日期沒有提供，因此資料庫只記2006年4月至7月的月份級序列。', '',
  '作者另提到自己平日獨自前往、如何消磨等待時間，以及一次抽選位置和觀演視野；這些細節只代表其回憶，不足以重建官方票務或每場觀眾經驗。本稿不採用文章對「新飯怎樣增加」、當年媒體渠道或整體飯圈的推論。', '',
  '## 成員印象與共享範圍', '',
  '作者說大島優子在其中一次Team K觀演中令他留下深刻印象。這是回憶者自己的主觀感受，不能改寫成成員客觀「壓過其他人」、代表粉絲共同記憶，或推論她的真實私下性格。此批沒有新增大島優子的成員工作候選：可用資料核心是這位觀眾如何形成、暫停、再建立興趣，而不是一項另有來源核實的個人工作或完整cast。這也避免為了年度題材參考線硬湊一筆。', '',
  '這篇文章與H258同出一位作者。H258記錄他先前的Team A 2nd Stage初次觀演；H278接續記錄K公演與延後投入。兩篇可作同一人的連續自述，但不是互相獨立的目擊證據。', '',
  '## 可供玩法研究的切面（未接runtime）', '',
  '- 玩家第一次看劇場、讀到新單曲或聽同學談AKB後，可以只覺得新鮮，未必立刻建立推し或固定追場習慣。',
  '- 新公演、電視片段、朋友邀請或後來的歷史回顧，可以在不同時間重新喚起興趣；玩家也可以繼續忙學業、輪班、照顧家人、遠距生活或其他興趣，從此不再接觸。',
  '- 一次相隔數月的再訪可以改變玩家自己的投入感，但消費、抽選結果或成員對玩家的私人好感都不是成功條件。',
  '- 現階段缺少可由本來源確定的具體演出日、每晚cast及官方售票規則；這些不得拿來設定抽選率或保證玩家入場。',
  '',
  '以上分支是原創遊戲設計提案，並非作者以外的真實玩家事例，也未接入觸發器、粉絲度參數、抉擇框或存檔。', '',
  '## 索引與驗收界線', '',
  '- 新增1篇可直接閱讀的單一粉絲回憶（S1298）、1項月份級主張（C1309）及1個group-only人生路徑事件。',
  '- 0成員候選／身份／人年／日期事實；大島優子的個人印象保留在來源歸屬敘述，不列為獨立工作候選。',
  '- 累計1,297來源／1,309主張／1,041團體事件／3,864成員候選／989已核人年／2,552日期事實；全期名冊與人年分母仍unknown。',
  '- History matrix 267列／266檢查／250 gap／16 partial／1 reference／0 complete；指定研究驗證器執行後更新實際結果。',
  '- Research-only；runtime、存檔、replay與0.11凍結線未改。',
  '',
  '## 來源', '',
  '- [ちろう：「〖連載〗ちろうのAKB体験記 第２回 ■ 初めてのＫチーム公演」](https://note.com/tirou/n/n420d784b590f)：2019年刊出的第一人稱回顧；以上只採其個人經歷與感受，不採作者對整體粉絲／媒體生態的概括。',
  '- [H258：同一作者較早的Team A初次觀演回憶](akb-2006-a2-first-visit-witness-h258.md)：相關前章，不作獨立交叉證實。',
].join('\n');
writeText(paths.report, report + '\n');

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
if (validator.includes("check('H278 preserves the single-fan delayed Team K entry account'")) throw new Error('H278 validator check already exists.');
const resultAnchor = 'const result = {';
const at = validator.lastIndexOf(resultAnchor);
if (at < 0) throw new Error('Could not locate final validator result anchor.');
const check = [
  "check('H278 preserves the single-fan delayed Team K entry account', () => {",
  "  const source = sources.find((row) => row.id === 'AKB15-S1298');",
  "  const claim = claims.find((row) => row.id === 'AKB15-C1309');",
  "  const event = groupEvents.find((row) => row.id === 'akb-2006-team-k-retrospective-delayed-fan-entry');",
  "  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H278');",
  "  requireValue(source?.retrieval_status.startsWith('directly_opened_complete_retrospective') && source?.source_level === 'D_single_fan_first_person_retrospective', 'H278 source must remain a directly opened single-author memoir');",
  "  requireValue(claim?.event_date === '2006-04/2006-07' && claim?.known_since === '2019-02-11' && claim?.verification_status.includes('single_fan_testimony') && claim?.claim.includes('大島優子'), 'H278 claim must preserve the month-level life sequence and attributed subjective impression');",
  "  requireValue(event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.related_event_ids.includes('akb-2006-team-a-2nd-stage-first-visit-single-fan-witness') && event?.playability.startsWith('research_only;') && !memberEvents.some((row) => row.source_ids.includes('AKB15-S1298')), 'H278 must stay group-only and avoid converting one subjective impression into a member work candidate');",
  "  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1309' && matrixRow.runtime_status === 'gap' && matrixRow.runtime_verified === false && report.includes('未接入觸發器') && report.includes('0成員候選'), 'H278 report and matrix must preserve research-only and no-forced-member-topic boundaries');",
  "  requireValue(sources.length === 1297 && claims.length === 1309 && groupEvents.length === 1041 && memberEvents.length === 3864 && coverage.counts.known_verified_member_year_records === 989 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2552 && historyMatrix.counts.rows === 267 && historyMatrix.counts.checks === 266 && historyMatrix.counts.gap === 250, 'H278 totals must add one source/claim/group event and preserve member, date and unknown denominator counts');",
  "});",
  '',
].join('\n');
validator = validator.slice(0, at) + check + validator.slice(at);
writeFileSync(validatorPath, validator, 'utf8');

const batch = '- [x] H278（2026-11-07）：直接閱讀一位粉絲2019年回顧其2006年兩次Team K初期公演、約兩個月暫停及因K2nd「青春ガールズ」再訪後的個人入坑轉折；月份級、單人回憶。文中對大島優子的印象只存作者主觀感受，不新增成員工作候選。新增1來源／主張／group-only人生路徑事件；0成員候選／身份／人年／日期事實。總數1,297／1,309／1,041／3,864／989／2,552；分母unknown；矩陣267／266／250 gap／16 partial／1 reference／0 complete；指定validator預期280項。research-only；runtime／存檔／replay／0.11未改。詳見[H278研究稿](docs/research/akb-2006-team-k-retrospective-delayed-fan-entry-h278.md)。';
insertBeforeUnique('PROGRESS.md', (line) => line.startsWith('- [x] H277（2026-11-07）'), '- [x] H278（2026-11-07）', batch);
const progressText = readText('PROGRESS.md').replace(/\r\n/g, '\n');
const progressStart = progressText.indexOf('## Latest working batch');
const progressEnd = progressText.indexOf('## Session handoff template', progressStart);
if (progressStart < 0 || progressEnd < 0) throw new Error('Could not locate PROGRESS latest working batch section.');
const latestBlock = [
  '## Latest working batch', '',
  '- Batch: H278 — 一位粉絲由Team K初看、暫停到K2nd再訪的個人回憶。',
  '- Evidence: directly opened a 2019 retrospective. It describes two April 2006 K1st visits, a pause, and a July return after the author learned of 「青春ガールズ」; exact shows and attendance are not independently verified.',
  '- Index delta: +1 source／+1 month-level claim／+1 group-only fan-life event; +0 member candidates, identities, member-years and date facts. Aggregate: 1,297 sources／1,309 claims／1,041 group events／3,864 member candidates／989 known member-years／2,552 date facts; full denominators unknown.',
  '- Acceptance: matrix 267 rows／266 checks／250 gaps／16 partial／1 reference／0 complete; specified research validator expected 280 checks.',
  '- Boundary: 大島優子 appears as one author’s subjective first impression only; no member work candidate, ticket rule, exact attendance date or universal fan route inferred. H258 is another chapter by the same author, not independent corroboration.',
  '- Runtime/save/replay/0.11: unchanged; content remains research-only.', '',
].join('\n');
writeText('PROGRESS.md', progressText.slice(0, progressStart) + latestBlock + progressText.slice(progressEnd));
insertBeforeUnique('TASKS.md', (line) => line.startsWith('- [x] H277（2026-11-07）'), '- [x] H278（2026-11-07）', batch);
replaceUniqueLine('TASKS.md', '> **目前R15／UI0.12.0、growth-0.12.0，', '> **目前R15／UI0.12.0、growth-0.12.0，2026-11-07**；當前狀態見PROGRESS.md與研究validator。R14及更早內容為歷史紀錄。');

replaceUniqueLine('CODEX_HANDOFF.md', '# CODEX_HANDOFF —', '# CODEX_HANDOFF — R15／v0.12.0（2026-11-07）');
replaceUniqueLine('CODEX_HANDOFF.md', '## 最新續做位置', '## 最新續做位置（2026-11-07）');
replaceUniqueLine('CODEX_HANDOFF.md', '- **最新批次：H277', '- **最新批次：H278**。Note原文可直讀，單一粉絲回憶其2006年4月兩次Team K K1st觀演、未入坑／暫停，7月因K2nd「青春ガールズ」再訪；只作月份級個人路徑。文中提及大島優子只屬作者主觀印象，不新增成員工作候選。新增1來源／主張／group-only事件；0成員候選／身份／人年／日期事實；總數1,297／1,309／1,041／3,864／989／2,552，完整分母unknown；矩陣267／266／250 gap／16 partial／1 reference／0 complete；指定validator預期280項。H258為同作者前章、非獨立印證。research-only，0.11／存檔／replay未改。詳見[H278稿](docs/research/akb-2006-team-k-retrospective-delayed-fan-entry-h278.md)。');
replaceUniqueLine('CODEX_HANDOFF.md', '- **目前索引總數：**', '- **目前索引總數：**1,297來源、1,309主張、1,041團體事件');
replaceUniqueLine('CODEX_HANDOFF.md', '- 研究驗證器 node scripts/validate-r15-research.mjs：', '- 研究驗證器 node scripts/validate-r15-research.mjs：H278目標280項；');
replaceUniqueLine('CODEX_HANDOFF.md', '- **下一步（依使用者優先次序）**：', '- **下一步（依使用者優先次序）**：追核2006年Team K K1st／K2nd階段的官方日期、同期媒體與成員公開工作，將「新公演消息令舊觀眾回來」與確切可得資訊時間分開；繼續尋找不同生活階段、地方與非現場入口，不把單一回憶當常態。');

insertBeforeUnique('DEBUG_HANDOFF.md', (line) => line.startsWith('- **H277研究驗收'), '- **H278研究驗收待跑', '- **H278研究驗收待跑**：Note原文直讀支持一名粉絲的2006年4月至7月Team K觀演／暫停／再訪回憶。日期只精確到月份；大島優子是作者個人印象，沒有新增成員候選或日期事實。新增1來源／主張／group event，目標280項；research-only，runtime／存檔／replay／0.11不變。');
const inv = [
  '### 2006年Team K初看、暫停與再入坑的單一粉絲回憶（H278；S1298／C1309）',
  '',
  '- 直接閱讀2019年Note回顧；作者稱2006年4月看兩次K1st，之後約兩個月未到場，7月因K2nd「青春ガールズ」資訊再訪，並把一次演出視為個人轉折。',
  '- 日期僅月份級，屬單一作者回憶。大島優子只作作者主觀第一印象；不當成客觀人設、集體粉絲評價或獨立成員工作。',
  '- 新增1來源／主張／group-only人生路徑，0成員候選／身份／人年／日期事實；runtime gap。詳見[H278研究稿](docs/research/akb-2006-team-k-retrospective-delayed-fan-entry-h278.md)。',
  '',
].join('\n');
insertBeforeUnique('SOURCE_INVENTORY.md', (line) => line.startsWith('### 2007年1月4日FCカラオケ'), '### 2006年Team K初看、暫停與再入坑的單一粉絲回憶（H278', inv);

replaceUniqueLine('README.md', '> 研究狀態（2026-11-07）：', '> 研究狀態（2026-11-07）：R15累積1,297來源、1,309主張、1,041團體事件、3,864成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,552筆日期事實。完整名冊及人年分母仍unknown。H239–H278續查2005–2007早期活動與地域／生活階段線索；H271–H273交叉核對Team A A1/A2/A3錄音範圍並補宇佐美友紀DVD入口；H274分開早期甄選／排練／典禮人數與具名快照；H275保存匿名成人式／劇場缺席回顧；H276記錄1月5日FC才藝昼場直讀見證；H277只保存1月4日FC卡拉OK頁的搜尋索引單人摘錄；H278記錄一名粉絲先看Team K、停追再因新公演回來的月份級回憶。History matrix 267列（266檢查／250缺口／16局部／1參考／0完整）；指定研究validator目標280項。H244–H278均research-only，runtime／存檔／replay／0.11未改。');
replaceOnce('README.md', 'H239–H277續查', 'H239–H278續查');
replaceOnce('README.md', 'H244–H277仍research-only', 'H244–H278仍research-only');
replaceOnce('README.md', '現有1,296來源、1,308主張、1,040團體事件', '現有1,297來源、1,309主張、1,041團體事件');
replaceOnce('README.md', 'History matrix 266列（265檢查／249缺口／16局部／1參考／0完整）；指定研究validator 279/279 PASS。', 'History matrix 267列（266檢查／250缺口／16局部／1參考／0完整）；指定研究驗證器預期280項。');
replaceOnce('README.md', '詳見[H277研究稿]', '詳見[H278研究稿](docs/research/akb-2006-team-k-retrospective-delayed-fan-entry-h278.md)、[H277研究稿]');

summary.sources = sources.length + 1;
summary.claims = claims.length + 1;
summary.group_event_research_rows = events.length + 1;
summary.member_event_candidates = summary.member_event_candidates;
summary.known_verified_member_year_records = 989;
summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.latest = 'H278 adds a directly opened 2019 single-fan retrospective about two April 2006 Team K K1st visits, a pause and a July return after learning about K2nd 青春ガールズ. It is a month-level group-only fan trajectory; 大島優子 is mentioned only as the author’s subjective impression. Adds 1 source, 1 claim and 1 group event; no member candidate, identity, member-year or date fact. Research-only; runtime/save/replay/frozen 0.11 unchanged.';
summary.latest_batch = summary.latest;
summary.latest_research_batch = 'H278';
summary.latest_research_batch_note = summary.latest;
summary.research_validation_passed = null;
summary.research_validation_failed = null;
summary.latest_batch_sources_added = 1;
summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_new_member_years = 0;
if (summary.implementation) Object.assign(summary.implementation, {
  source_count: summary.sources, claim_count: summary.claims,
  early_group_event_research_rows: summary.group_event_research_rows,
  early_member_event_candidates: summary.member_event_candidates,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks,
  history_matrix_gap: matrix.counts.gap, member_years_verified: 989,
});
writeJson(paths.summary, summary);

console.log('H278 synchronized: +1 source/claim/group event; no member, roster, member-year or runtime changes. Run node scripts/validate-r15-research.mjs.');
