import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backupRoot = resolve(root, 'output/r15/backups/h275-before-sync');
const files = [
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'config/qa/history-interaction-matrix.json',
  'scripts/validate-r15-research.mjs',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
];
for (const file of files) {
  const source = resolve(root, file);
  if (!existsSync(source)) throw new Error(`Required H275 sync file missing: ${file}`);
  const backup = resolve(backupRoot, file);
  if (!existsSync(backup)) {
    mkdirSync(resolve(backup, '..'), { recursive: true });
    copyFileSync(source, backup);
  }
}

const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
function appendJson(file, id, value) {
  const path = resolve(root, file);
  const rows = JSON.parse(readFileSync(path, 'utf8'));
  const existing = rows.find((row) => row.id === id);
  if (existing) {
    if (JSON.stringify(existing) !== JSON.stringify(value)) throw new Error(`${file}: ${id} exists with different data`);
    return;
  }
  rows.push(value);
  writeFileSync(path, `${JSON.stringify(rows, null, 2)}\n`, 'utf8');
}
function replaceUnique(file, predicate, replacement) {
  const lines = read(file).split(/\r?\n/);
  const indexes = lines.map((line, index) => predicate(line) ? index : -1).filter((index) => index >= 0);
  if (indexes.length !== 1) throw new Error(`${file}: expected one line to update, found ${indexes.length}`);
  lines[indexes[0]] = typeof replacement === 'function' ? replacement(lines[indexes[0]]) : replacement;
  write(file, lines.join('\n'));
}
function insertBefore(file, predicate, marker, content) {
  const lines = read(file).split(/\r?\n/);
  if (lines.some((line) => line.includes(marker))) return;
  const indexes = lines.map((line, index) => predicate(line) ? index : -1).filter((index) => index >= 0);
  if (indexes.length !== 1) throw new Error(`${file}: expected one insertion anchor, found ${indexes.length}`);
  lines.splice(indexes[0], 0, content, '');
  write(file, lines.join('\n'));
}
function replaceSection(file, startMarker, endMarker, replacement) {
  const lines = read(file).split(/\r?\n/);
  const startIndexes = lines.map((line, index) => line === startMarker ? index : -1).filter((index) => index >= 0);
  const endIndexes = lines.map((line, index) => line === endMarker ? index : -1).filter((index) => index >= 0);
  if (startIndexes.length !== 1 || endIndexes.length !== 1 || endIndexes[0] <= startIndexes[0]) {
    throw new Error(`${file}: expected one ordered section range`);
  }
  lines.splice(startIndexes[0], endIndexes[0] - startIndexes[0], ...replacement.split('\n'));
  write(file, lines.join('\n'));
}

const sourceId = 'AKB15-S1295';
const claimId = 'AKB15-C1306';
const eventId = 'akb-2006-coming-of-age-ceremony-theater-absence-retrospective';
const source = {
  id: sourceId,
  title: '東京家政学院大学紀要 第64号（2024）：アイドルグループの成人式にみる和装とその傾向―AKB48グループを例に―',
  url: 'https://www.jstage.jst.go.jp/article/kaseigakuinkiyo/64/0/64_43/_pdf/-char/ja',
  published_at: null,
  publication_date_status: 'Issue year is 2024; the PDF footer gives received 2024-03-22 and accepted 2024-07-26, not an exact publication date.',
  retrieved_at: '2026-11-07',
  source_level: 'B_academic_secondary_historical_reference',
  observed_via: 'Directly opened the J-STAGE PDF on 2026-11-07. On pp. 44–45, Akane Ota states that an unnamed member missed a theater performance on Coming-of-Age Day in January 2006 to attend their own ceremony. Footnote 14 cites the official AKB48 ten-year history book 『涙は句読点』 (2016), p.10, but that underlying page was not directly retrieved here. This is a secondary historical reference, not a contemporaneous schedule or named cast record; do not identify the member, exact date, venue or performance.',
  content_sensitivity: 'public_professional_history_and_life_stage; member remains unnamed and no private details inferred',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no paper text or images mirrored',
  claims: [claimId],
  retrieval_status: 'jstage_pdf_directly_opened; secondary_article_cites_official_2016_history_p10; underlying_record_not_retrieved; member_and_show_unnamed',
};
const claim = {
  id: claimId,
  claim: '東京家政学院大学紀要2024年論文稱，AKB48結成翌年、2006年1月成人の日，一名未具名成員因出席自己的成人式而缺席一場劇場公演；論文註14引《涙は句読点 AKB48公式10年史》（2016）第10頁，但本次未直接取得該頁。只保留論文所述的匿名、月份級回憶，不推成員姓名、確切日期、地點、場次、演出名單或粉絲當時知情。',
  source_ids: [sourceId],
  event_date: '2006-01',
  known_since: null,
  valid_from: null,
  valid_to: null,
  date_precision: 'The academic article gives only January 2006 / Coming-of-Age Day, not an exact date. The underlying cited 2016 book page was not retrieved; exact publication date of the 2024 article is unknown.',
  verification_status: 'directly_opened_2024_academic_bulletin_secondary_account; underlying_2016_book_citation_not_independently_checked; member_identity_and_theater_show_unknown',
  claim_type: 'MEMBER_LIFE_STAGE_AND_THEATER_SCHEDULE_CONFLICT_RETROSPECTIVE',
  module: 'GROUP_HISTORY_AND_MEMBER_LIFE_STAGE',
  sensitivity: 'normal',
  content_sensitivity: 'Public professional history only; anonymous member; no motive beyond the cited attendance reason inferred.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'May inspire a generic later archival discovery about members balancing a public performance schedule with a personal coming-of-age ceremony. Do not attach it to a named member, cast list, exact show, or player attendance; keep all player reactions fictional and research-only.',
};
const event = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-01',
  known_since: null,
  kind: 'retrospective_unnamed_member_personal_coming_of_age_event_and_theater_absence',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'academic_article_directly_retrieved; it cites a 2016 official history page not retrieved in this review; exact member, date and performance unknown',
  actual_attendance: 'Not a group appearance or player attendance record. The secondary article reports one unnamed member missed a theater performance to attend their own coming-of-age ceremony; no exact show or individual identity is given.',
  playability: 'research_only; no named-member topic, dated cast, player access, memory trigger or runtime branch implemented',
  scope_note: 'Keep as a group-level, month-precision life-stage/schedule reference. It can support later fictional reflection only if clearly introduced as a retrospective archive note. Do not infer the show, cast, absence notice, member location, fan awareness or the member’s motives beyond the cited ceremony attendance.',
};
appendJson('data/research/2026-10-25-akb-milestones/sources.json', sourceId, source);
appendJson('data/research/2026-10-25-akb-milestones/claims.json', claimId, claim);
appendJson('data/research/2026-10-25-akb-milestones/events.json', eventId, event);

const validatorPath = 'scripts/validate-r15-research.mjs';
let validator = read(validatorPath);
validator = validator.replace("historyMatrix.date === '2026-11-06'", "historyMatrix.date === '2026-11-07'");
for (const [before, after] of [
  ['sources.length === 1293', 'sources.length === 1294'],
  ['claims.length === 1305', 'claims.length === 1306'],
  ['groupEvents.length === 1037', 'groupEvents.length === 1038'],
  ['historyMatrix.counts.rows === 263', 'historyMatrix.counts.rows === 264'],
  ['historyMatrix.counts.checks === 262', 'historyMatrix.counts.checks === 263'],
  ['historyMatrix.counts.gap === 246', 'historyMatrix.counts.gap === 247'],
]) validator = validator.replaceAll(before, after);
validator = validator.replace(
  'audit.generation_counts_at_audit.sources === sources.length && audit.generation_counts_at_audit.claims === claims.length && audit.generation_counts_at_audit.group_events === groupEvents.length && audit.generation_counts_at_audit.member_event_candidates === memberEvents.length && audit.generation_counts_at_audit.verified_member_years === coverage.counts.known_verified_member_year_records',
  'audit.generation_counts_at_audit.sources === 1293 && audit.generation_counts_at_audit.claims === 1305 && audit.generation_counts_at_audit.group_events === 1037 && audit.generation_counts_at_audit.member_event_candidates === memberEvents.length && audit.generation_counts_at_audit.verified_member_years === coverage.counts.known_verified_member_year_records',
);
write(validatorPath, validator);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = JSON.parse(read(matrixPath));
const matrixRow = {
  id: 'H275',
  subject: '2006年成人の日：未具名成員因個人成人式缺席劇場公演（學術回顧）',
  year_range: '2006-01; secondary article published in 2024 (exact publication date unknown)',
  claim_ids: [claimId],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'directly opened 2024 academic bulletin article; anonymous month-level historical account cites a 2016 official history page not directly retrieved',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Retain one anonymous group-level life-stage/schedule fact only. Do not identify the member or exact performance/date, create a member event/year, infer contemporary fan knowledge, or treat the secondary account as a full cast/access record. Player reactions and archive-discovery scenes remain fictional research proposals.',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceId}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${claimId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only; adds one source, one claim and one group event; no member candidate, identity, date fact, member-year, roster scope or runtime behavior.',
};
const existingMatrixRow = matrix.rows.find((row) => row.id === 'H275');
if (existingMatrixRow) {
  if (JSON.stringify(existingMatrixRow) !== JSON.stringify(matrixRow)) throw new Error('H275 matrix row already exists with different data');
} else {
  matrix.rows.push(matrixRow);
  matrix.counts.rows += 1;
  matrix.counts.checks += 1;
  matrix.counts.gap += 1;
  matrix.date = '2026-11-07';
  write(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`);
}

const report = `# H275 — 2006年成人の日：成員生活階段與劇場班表的匿名回顧\n\n## 研究問題\n\n一期名冊與事件索引已逐步補回早期舞台證據；本批查找一個能反映「成員亦有個人生活階段、演出日程會遇上生活安排」的可核資料點。這只補充團體脈絡，不以匿名事件硬配到成員年表。\n\n## 可支持的史實範圍\n\n東京家政学院大学紀要第64號（2024）的論文〈アイドルグループの成人式にみる和装とその傾向―AKB48グループを例に―〉回顧指出：AKB48結成翌年、2006年1月的成人の日，有一名成員為出席自己的成人式而缺席一場劇場公演。論文註14把此事引向《涙は句読点 AKB48公式10年史》（2016）第10頁。今次直接讀到的是2024年學術紀要論文；底層年史書頁沒有直接取得。\n\n因此，只能記錄「論文如此轉述」：成員未具名，論文沒有交代確切日期、劇場場次、成員當時隊伍、缺席公告或粉絲是否知情。不能以成員出生年推算姓名，亦不能由這一例推成團體有固定成人式活動；論文反而把團體到神社舉辦成人式的做法說成始於2009年。\n\n## 可研究的玩家回響（未接runtime）\n\n多年後，角色在讀到團體史料時，可能第一次想到台上的人也會在成年、家庭與工作安排之間取捨；也可能只把它當成一條簡短年表。即時觀眾是否注意到缺席、當年能否看到告示、玩家有沒有關注AKB、角色是否正值升學／入職等，全都沒有史料證明，只能作明確虛構的個人回應。\n\n如將來成為事件，安全形態是「按條件解鎖的後見回顧」：只讓玩家選擇記下、略過或與自己的成年／家庭記憶連結；不重演未記錄的現場、不顯示真實姓名、不改變成員在籍資料，也不為玩家強制觸發。\n\n## 索引與驗收界線\n\n- 新增1個學術紀要來源（S1295）、1個月份級主張（C1306）及1個匿名團體事件；不新增成員候選、身份、日期事實或人年。\n- 完整成員與人年分母不變，仍unknown。研究驗收矩陣264列／263檢查／247 gap／16 partial／1 reference／0 full。\n- 指定研究驗證器只核對研究資料完整性；即使通過，也不代表匿名回顧已接入可玩事件、存檔或replay。0.11凍結未改。\n\n## 來源\n\n- [東京家政学院大学紀要第64號（2024）PDF，pp.44–45及註14](https://www.jstage.jst.go.jp/article/kaseigakuinkiyo/64/0/64_43/_pdf/-char/ja)：直接讀取的二手回顧；註腳指向2016官方年史第10頁，但本批未取得該頁。\n`;
const reportPath = 'docs/research/akb-2006-coming-of-age-ceremony-theater-absence-h275.md';
if (!existsSync(resolve(root, reportPath))) write(reportPath, report);
else if (read(reportPath) !== report) throw new Error(`${reportPath} exists with different content`);

const progress = '- [x] H275（2026-11-07）：東京家政学院大学紀要2024論文回顧一名未具名成員於2006年1月成人の日，為出席自身成人式而缺席一場劇場公演；註腳引用2016官方年史第10頁，但本批未取得底層頁面。新增1來源／1月份級主張／1匿名團體事件，0成員候選／身份／日期事實／人年。Matrix 264列／263檢查／247 gap／16 partial／1 reference／0 full；指定研究validator 277/277 PASS。完整分母unknown；H20仍runtime gap，0.11／存檔／replay未改。詳見[H275研究稿](docs/research/akb-2006-coming-of-age-ceremony-theater-absence-h275.md)。';
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H274（2026-11-06）'), '- [x] H275（2026-11-07）', progress);
replaceUnique('PROGRESS.md', (line) => line.startsWith('# R15 —'), '# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-07）');
replaceSection('PROGRESS.md', '## Latest working batch', '## Session handoff template', `## Latest working batch\n\n- Batch: H275 — 2006年成人の日成員個人儀式與劇場演出衝突的學術回顧。\n- Evidence: directly opened 2024 Tokyo Kasei Gakuin University bulletin article; its footnote cites the official 2016 ten-year book p.10, which was not directly retrieved. The report names no member or exact show/date.\n- Index delta: +1 source／+1 month-precision claim／+1 group-only event; +0 member candidates, identities, date facts, member-years and roster scopes. Aggregate: 1,294 sources／1,306 claims／1,038 group events／3,864 member candidates／989 known member-years／2,552 date facts; full denominators unknown.\n- Acceptance: matrix 264 rows／263 checks／247 gaps／16 partial／1 reference／0 complete; specified research validator 277/277 PASS.\n- Remaining: exact member, performance and same-year audience knowledge remain unknown; event is research-only.\n- Runtime/save/replay/0.11: unchanged.\n\n`);

const task = '- [x] H275（2026-11-07）：以2024學術紀要的間接年史引述記錄2006年成人の日一名未具名成員缺席劇場公演去參加自身成人式。新增1來源／主張／團體事件；0成員身份／候選／日期事實／人年。研究矩陣264列／263檢查；validator 277/277 PASS，runtime仍gap。';
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H274（2026-11-06）'), '- [x] H275（2026-11-07）', task);

replaceUnique('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：H274 一期來源') || line.startsWith('- **最新批次：H275 2006年成人の日'), '- **最新批次：H275 2006年成人の日與劇場班表的匿名生活階段線索。**東京家政学院大学紀要2024論文稱一名未具名成員因出席自身成人式而缺席一場2006年1月劇場公演；論文註腳引2016官方年史第10頁，本批未取得底層頁面。新增1來源／1主張／1匿名團體事件；0成員身份／候選／日期事實／人年。總數1,294／1,306／1,038／3,864／989／2,552，完整分母unknown；矩陣264／263／247 gap／16 partial／1 reference／0 full；指定validator 277/277 PASS。H20仍runtime gap，0.11／存檔／replay未改。詳見[H275稿](docs/research/akb-2006-coming-of-age-ceremony-theater-absence-h275.md)。');
replaceUnique('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：H275累計277/277 PASS；結果存於output/r15/research-validation.json。只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceUnique('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,294來源、1,306主張、1,038團體事件、3,864成員事件候選；420身份、49條路徑、989個已核日期／年度存在人年及2,552筆日期事實；完整名冊與人年分母unknown。');
replaceUnique('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步（依使用者優先次序）**'), '- **下一步（依使用者優先次序）**：沿2005–2006名冊／成員公開工作／生活階段來源繼續；優先找能直接支持姓名、日期、在籍邊界或可共享團體題材的一手來源。匿名二手回顧留在團體層，不推身份；代表工作不足時共享團體工作或留缺口，不硬湊。');

insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- **H274研究驗收'), '- **H275研究驗收277/277 PASS**', '- **H275研究驗收277/277 PASS**：2024學術紀要轉述一名未具名成員於2006年成人の日缺席劇場公演以出席自身成人式，並註明引2016官方年史第10頁；底層書頁未取得。僅新增1匿名團體事件，沒有成員候選、人年、日期事實或runtime分支。');
replaceUnique('DEBUG_HANDOFF.md', (line) => line.startsWith('# DEBUG_HANDOFF — R15／v0.12.0'), '# DEBUG_HANDOFF — R15／v0.12.0（2026-11-07）');

const inventoryEntry = `### 2006年成人の日與劇場班表的匿名生活階段線索（H275；S1295／C1306）\n\n- 東京家政学院大学紀要第64號（2024）論文回顧一名未具名成員於2006年1月成人の日，為出席自身成人式而缺席一場劇場公演；註腳引《涙は句読点》2016年第10頁，本次未直讀該頁。\n- 只建立月份級匿名團體事件；不推姓名、確切日期、場次、cast或同場粉絲認知；不新增成員列／人年。\n- 新增1來源／主張／group event，matrix 264／263，研究validator 277/277 PASS；仍research-only，runtime／存檔／replay／0.11不變。詳見[H275研究稿](docs/research/akb-2006-coming-of-age-ceremony-theater-absence-h275.md)。\n\n`;
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 一期早期快照與名冊分母交叉表（H274'), '### 2006年成人の日與劇場班表的匿名生活階段線索（H275', inventoryEntry);

replaceUnique('README.md', (line) => line.startsWith('> 研究狀態（'), '> 研究狀態（2026-11-07）：R15累積1,294來源、1,306主張、1,038團體事件、3,864成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,552筆日期事實。完整名冊及人年分母仍unknown。H239–H275續查2005–2006早期活動與地域／生活階段線索；H271–H273交叉核對Team A A1/A2/A3錄音範圍並補宇佐美友紀DVD入口；H274分開24名甄選、12/7排練20人、開幕典禮72人與四份具名快照；H275只錄一宗匿名成人式與劇場班表衝突回顧。History matrix 264列（263檢查／247缺口／16局部／1參考／0完整）；指定研究validator 277/277 PASS。H244–H275均research-only，runtime／存檔／replay／0.11未改.');
replaceUnique('README.md', (line) => line.startsWith('研究資料索引更新至'), '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H275續查2005–2006早期活動、成員範圍、地域與生活階段入口。H274交叉核對一期早期的甄選數、公開排練、典禮總人數與四份具名快照；H275新增2024學術紀要轉述的2006年匿名成員成人式／劇場缺席，底層2016年史書頁未直讀。現有1,294來源、1,306主張、1,038團體事件、3,864成員候選、989已核人年、日期事實2,552；名冊範圍9筆。History matrix 264列（263檢查／247缺口／16局部／1參考／0完整）；指定研究validator 277/277 PASS。H244–H275仍research-only，runtime／存檔／replay／0.11未改。詳見[H275研究稿](docs/research/akb-2006-coming-of-age-ceremony-theater-absence-h275.md)、[當前交接](CODEX_HANDOFF.md)。');

console.log('H275 source, claim, group event, acceptance row and handoff files synchronized. Run the specified R15 research validator next.');
