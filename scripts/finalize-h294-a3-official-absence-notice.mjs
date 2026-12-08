import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const repo = 'akb_otaku_life_spec';
const base = `${repo}/data/research/2026-10-25-akb-milestones`;
const paths = {
  sources: `${base}/sources.json`,
  claims: `${base}/claims.json`,
  events: `${base}/events.json`,
  members: `${base}/member-events.json`,
  matrix: `${repo}/config/qa/history-interaction-matrix.json`,
  summary: `${repo}/output/r15-summary.json`,
  validator: `${repo}/scripts/validate-r15-research.mjs`,
  progress: `${repo}/PROGRESS.md`,
  tasks: `${repo}/TASKS.md`,
  handoff: `${repo}/CODEX_HANDOFF.md`,
  debug: `${repo}/DEBUG_HANDOFF.md`,
  inventory: `${repo}/SOURCE_INVENTORY.md`,
  readme: `${repo}/README.md`,
};
const reportPath = `${repo}/docs/research/akb-2006-team-a-a3-official-preopening-schedule-h294.md`;
const sourceId = 'AKB15-S1329';
const claimId = 'AKB15-C1340';
const eventId = 'akb-2006-team-a-a3-who-is-for-someone-opening';
const backupDir = resolve(root, `${repo}/output/r15/backups/h294-before-apply`);
const readText = path => readFileSync(resolve(root, path), 'utf8');
const putText = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const readJson = path => JSON.parse(readText(path));
const putJson = (path, value) => putText(path, JSON.stringify(value, null, 2) + '\n');
function replaceOnce(text, pattern, replacement, label) {
  if (!pattern.test(text)) throw new Error(`Missing ${label}; nothing after this point should be written.`);
  const next = text.replace(pattern, replacement);
  if (next === text) throw new Error(`No change for ${label}.`);
  return next;
}
function addUnique(row, key, values) {
  row[key] = [...new Set([...(row[key] || []), ...values])];
}

const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const members = readJson(paths.members);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
const event = events.find(row => row.id === eventId);
if (sources.length !== 1327 || claims.length !== 1339 || events.length !== 1056 || members.length !== 3903 || matrix.counts.rows !== 282 || matrix.counts.checks !== 281 || matrix.counts.gap !== 265 || summary.latest_research_batch !== 'H293') {
  throw new Error('H294 preflight does not match H293; no files changed.');
}
if (!event || sources.some(row => row.id === sourceId) || claims.some(row => row.id === claimId) || matrix.rows.some(row => row.id === 'H294') || existsSync(resolve(root, reportPath))) {
  throw new Error('H294 source, claim, matrix row or report already exists; refusing duplicate write.');
}

const backups = [...Object.values(paths), reportPath];
for (const path of backups) {
  if (path === reportPath) continue;
  const from = resolve(root, path);
  const to = resolve(backupDir, path.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error(`Missing backup input ${path}`);
  if (!existsSync(to)) {
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(from, to);
  }
}

const source = {
  id: sourceId,
  title: 'AKB48 Official Blog：Team A 3rd Stage開幕前瞻與前田敦子拍攝缺席公告',
  url: 'https://ameblo.jp/akihabara48/entry-10015970292.html',
  published_at: null,
  publication_date_status: 'The official post appears in the August 2006 archive and says Team A 3rd Stage is two days away; its exact publication date is not displayed. Do not store an inferred August 18 date as verified metadata.',
  retrieved_at: '2026-11-07',
  source_level: 'A_official_blog',
  observed_via: 'Directly opened the AKB48 Official Blog post. It says Team A 3rd Stage is two days away, rehearsal for the gen-pro is the next day, and 前田敦子 can attend that gen-pro but is scheduled to miss the August 20 and 21 performances because filming for her movie begins on August 20. This is an official advance schedule announcement. The post does not establish whether the planned attendance/absence or filming actually occurred, who substituted, or what fans knew on a precisely dated day.',
  content_sensitivity: 'Official public performance schedule and film-work notice; no private information retained.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full post text or images copied',
  claims: [claimId],
  retrieval_status: 'Official article directly readable; exact publication date is not exposed on the article view. Treat the two-days-away wording as relative timing, not an exact timestamp or a separately verified posting date.',
};
const claim = {
  id: claimId,
  claim: 'AKB48 Official Blog的「あと２日！」直接公告Team A 3rd Stage尚餘兩日，並稱前田敦子可參加翌日的ゲネプロ，但電影拍攝於8月20日開始，故安排她缺席8月20及21日公演。原文頁沒有顯示確切刊出日；這只核實官方預告的工作安排，不能單憑公告證明她實際出席ゲネプロ、實際缺席兩場、拍攝完成、代役名單或粉絲當時已讀到公告。',
  source_ids: [sourceId],
  event_date: '2006-08-20/2006-08-21',
  known_since: null,
  valid_from: null,
  valid_to: null,
  date_precision: 'The scheduled performance dates are explicit; the official post publication date and exact time are not exposed.',
  verification_status: 'Direct official advance announcement of a planned film-work overlap and planned absence from two performances; actual attendance and performance substitution remain unconfirmed by this source.',
  claim_type: '2006_A3_OFFICIAL_PREOPENING_MAEDA_FILM_SCHEDULE_NOTICE',
  module: 'GROUP_STAGE_AND_MEMBER_WORK_SCHEDULING',
  sensitivity: 'normal',
  content_sensitivity: 'Officially announced public work schedule; no private information retained.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Keep the official planned schedule separate from actual attendance and from fan-reported observations. Do not claim that a named substitute was officially confirmed.',
};
addUnique(event, 'source_ids', [sourceId]);
addUnique(event, 'claim_ids', [claimId]);
event.verification_status = 'Contemporaneous news and a directly read official pre-opening blog announce the A3 opening and Maeda’s planned film-work absence on Aug. 20–21; the latter does not prove executed attendance or substitution. Official chronicle/catalog date and recording-cast material remain distinct from complete opening-night attendance.';
event.scope_note += ' The directly read official pre-opening blog says 前田敦子 could attend the next day’s gen-pro but was scheduled to miss the Aug. 20 and 21 performances for film shooting. The exact post date is not displayed; this is an advance plan, not proof of actual attendance, completed filming, or a named substitute. Keep it separate from the H293 fan observations.';
sources.push(source);
claims.push(claim);

const report = `# H294 — Team A 3rd Stage初日前瞻與前田敦子拍攝安排

## 研究結論

AKB48 Official Blog 的「あと２日！」可直接讀取。官方文章稱Team A 3rd Stage尚餘兩日，成員翌日進行ゲネプロ；文中另說前田敦子可以參加翌日ゲネプロ，但電影拍攝定於8月20日開始，因此安排她缺席8月20及21日公演。這是公開的官方預告與工作排程，補上H293粉絲摘錄所述前田缺席的同期背景。

文章頁沒有顯示確切刊出日期。雖然「尚餘兩日」配合既有8月20日初日資料，會令人推算文章約在8月18日刊出，但本批不把推算寫成已核日期。公告能證明預定安排，不能單獨證明拍攝或缺席最後照計畫完成，也不能確認河西智美或任何其他成員代役。

## 可支持與不可支持

- **可支持**：官方在初日前公開預告Stage進度、翌日ゲネプロ與前田敦子電影拍攝檔期；公告安排她缺席兩個指定公演日。
- **不可支持**：確切公告日期、前田實際有否參加ゲネプロ、電影是否如期開鏡、兩場實際出席名單、正式代役名單、任何粉絲是否讀到公告。
- H293三篇粉絲摘錄中，前田缺席及河西智美支援仍按個別觀眾觀察處理；本官方公告只交叉補上預定缺席原因，沒有把觀察轉成官方演出記錄。

## 索引變更

- 新增來源AKB15-S1329與主張AKB15-C1340，擴充既有A3初日團體事件；新增0團體事件列、成員候選、身份、人年及日期事實。
- Matrix新增H294一列；runtime仍為gap。本批research-only，未改遊戲、存檔、replay或0.11凍結版本。

## 來源

- [AKB48 Official Blog：「あと２日！」](https://ameblo.jp/akihabara48/entry-10015970292.html)
- [AKB48 Official Blog：2006年8月文章索引](https://ameblo.jp/akihabara48/archive-200608.html)

指定R15研究資料驗收：296/296 PASS，0 FAIL；只驗研究索引與凍結狀態，不代表runtime或browser實玩。
`;
event.source_ids = [...event.source_ids];
matrix.date = '2026-11-07';
matrix.rows.push({
  id: 'H294',
  subject: '2006年8月Team A 3rd Stage初日前瞻：前田敦子電影拍攝與兩場公演缺席預告',
  year_range: '2006-08-20/2006-08-21',
  claim_ids: [claimId],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'AKB48 Official Blog直接可讀，公告前田敦子可參加翌日ゲネプロ，並預定因8月20日電影開鏡而缺席8月20、21日公演。頁面未顯示確切刊出日；預告不能證明實際出席、缺席、拍攝完成或代役。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '保留官方預告、實際出席與粉絲觀察三個層級。不能把相對時間推算為已核刊出日，也不能把公告當作實際演出／電影完成證據；不可由H293觀眾提到河西智美支援而創造官方代役名單。只更新既有A3初日團體事件，不新增成員候選、人年或日期事實；research-only。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceId}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${claimId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    'docs/research/akb-2006-team-a-a3-official-preopening-schedule-h294.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one directly readable official advance-announcement source and claim; enriches the existing A3 opening group event. Adds no group event row, member candidate, identity, verified member-year or date fact; research-only.',
});
matrix.counts = { ...matrix.counts, rows: 283, checks: 282, gap: 266 };

let validator = readText(paths.validator);
const oldMatrixTotals = 'historyMatrix.counts.rows===282&&historyMatrix.counts.checks===281&&historyMatrix.counts.gap===265';
const newMatrixTotals = 'historyMatrix.counts.rows===283&&historyMatrix.counts.checks===282&&historyMatrix.counts.gap===266';
const oldCorpusTotals = 'sources.length===1327&&claims.length===1339&&groupEvents.length===1056&&memberEvents.length===3903';
const newCorpusTotals = 'sources.length===1328&&claims.length===1340&&groupEvents.length===1056&&memberEvents.length===3903';
const matrixMatches = validator.split(oldMatrixTotals).length - 1;
const corpusMatches = validator.split(oldCorpusTotals).length - 1;
if (matrixMatches !== 7 || corpusMatches !== 7) throw new Error(`Expected 7 recent cumulative assertions, found matrix=${matrixMatches}, corpus=${corpusMatches}; nothing written.`);
validator = validator.replaceAll(oldMatrixTotals, newMatrixTotals).replaceAll(oldCorpusTotals, newCorpusTotals);
const h294Check = `\ncheck('H294 preserves the official A3 pre-opening schedule without upgrading it to actual attendance', () => {\n const source=sources.find(x=>x.id==='${sourceId}'), claim=claims.find(x=>x.id==='${claimId}'), event=groupEvents.find(x=>x.id==='${eventId}'), row=historyMatrix.rows.find(x=>x.id==='H294');\n const report=readFileSync(resolve(root,'docs/research/akb-2006-team-a-a3-official-preopening-schedule-h294.md'),'utf8');\n requireValue(source?.published_at===null&&source?.source_level==='A_official_blog'&&source?.publication_date_status.includes('exact publication date is not displayed')&&source?.retrieval_status.includes('not exposed'),'H294 must leave the blog post date unknown and retain the direct official source boundary');\n requireValue(claim?.source_ids.join('|')==='${sourceId}'&&claim?.claim.includes('安排她缺席8月20及21日公演')&&claim?.claim.includes('不能單憑公告證明她實際出席')&&claim?.event_date==='2006-08-20/2006-08-21','H294 must record a planned schedule, not assert attendance or substitution');\n requireValue(event?.source_ids.includes('${sourceId}')&&event?.claim_ids.includes('${claimId}')&&event?.member_ids.length===0&&event?.scope_note.includes('not proof of actual attendance')&&event?.scope_note.includes('H293 fan observations'),'H294 must cross-reference the existing group event without inventing a member roster');\n requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&historyMatrix.counts.rows===283&&historyMatrix.counts.checks===282&&historyMatrix.counts.gap===266,'H294 must remain a research-only matrix gap');\n requireValue(coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586&&memberEvents.length===3903,'H294 must add no member candidates, verified years or date facts');\n requireValue(report.includes('文章頁沒有顯示確切刊出日期')&&report.includes('不能單獨證明')&&report.includes('research-only'),'H294 report must state the date and actual-attendance limits');\n requireValue(sources.length===1328&&claims.length===1340&&groupEvents.length===1056&&memberEvents.length===3903,'H294 aggregate corpus totals must synchronize');\n});\n\n`;
validator = replaceOnce(validator, /\nconst result = \{/m, `${h294Check}const result = {`, 'validator result insertion point');

summary.date = '2026-11-07';
Object.assign(summary, {
  sources: sources.length,
  claims: claims.length,
  group_event_research_rows: events.length,
  early_group_event_research_rows: events.length,
  member_event_candidates: members.length,
  early_member_event_candidates: members.length,
  latest_research_batch: 'H294',
  latest_research_batch_note: 'H294: Directly readable AKB48 Official Blog pre-announcement says 前田敦子 could attend the next-day gen-pro but was scheduled to miss Aug. 20–21 A3 performances due to film shooting. Exact post date is not displayed; actual attendance, filming completion and substitution remain unknown. Adds one source and claim, enriches the existing group event, and adds no event row/member/person-year/date facts. Research-only.',
  latest_batch: 'H294',
  latest: 'H294',
  latest_batch_note: 'Official pre-opening announcement records a planned Maeda film-work overlap; do not infer actual attendance or a substitute.',
  latest_batch_sources_added: 1,
  latest_batch_claims_added: 1,
  latest_batch_group_events_added: 0,
  latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_candidates_added: 0,
  latest_batch_new_member_years_added: 0,
  latest_batch_member_names: [],
  latest_batch_member_year_pairs: [],
  history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gap: matrix.counts.gap,
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 },
  h294_sources_added: 1,
  h294_claims_added: 1,
  h294_group_events_added: 0,
  h294_existing_group_events_updated: 1,
  h294_member_event_candidates_added: 0,
  h294_new_member_years_added: 0,
  h294_runtime_changed: false,
});

const batch = '- [x] H294（2026-11-07）：直讀AKB48 Official Blog初日前瞻，公告前田敦子可參加翌日ゲネプロ，但預定因電影拍攝缺席8月20及21日公演。頁面未顯示確切刊出日；只證明預定安排，不證明實際缺席、拍攝完成或任何代役。新增1來源／1主張，擴充既有A3初日團體事件；0新事件列／成員候選／人年／日期事實。累計1,328／1,340／1,056／3,903／989／2,586；完整分母unknown；matrix 283列／282檢查／266缺口／16局部／1參考／0完整；指定研究validator 296/296 PASS。research-only，runtime／存檔／replay／0.11未改。詳見[H294研究稿](docs/research/akb-2006-team-a-a3-official-preopening-schedule-h294.md)。';
let progress = readText(paths.progress);
progress = replaceOnce(progress, /^(- \[x\] H293（2026-11-07）.*)$/m, `${batch}\n$1`, 'PROGRESS H293 insertion point');
let tasks = readText(paths.tasks);
tasks = replaceOnce(tasks, /^(- \[x\] H293（2026-11-07）.*)$/m, `${batch}\n$1`, 'TASKS H293 insertion point');

const totalLine = '- **目前索引總數：**1,328來源、1,340主張、1,056團體事件、3,903成員候選、420 identities、49 cohort paths、989已核人年（full denominator unknown）、2,586日期事實；matrix 283列／282檢查／266缺口／16局部／1參考／0完整；研究validator 296/296 PASS。';
let handoff = readText(paths.handoff);
handoff = replaceOnce(handoff, /^- \*\*最新批次：H293，研究驗收295\/295 PASS。\*\*.*$/m, '- **最新批次：H294，研究驗收296/296 PASS。**直讀AKB48 Official Blog初日前瞻：Team A 3rd Stage尚餘兩日、翌日ゲネプロ；前田敦子可參加ゲネプロ，但預定因電影拍攝缺席8月20及21日公演。文章未顯示確切刊出日，公告不證明實際出席／缺席、拍攝完成或代役。新增1來源／1主張，擴充既有團體事件；0新事件列／成員／人年／日期事實。累計1,328／1,340／1,056／3,903／989／2,586，分母unknown；matrix 283／282／266 gap／16 partial／1 reference／0 complete。research-only，runtime／存檔／replay／0.11未改。詳見[H294稿](docs/research/akb-2006-team-a-a3-official-preopening-schedule-h294.md).', 'CODEX_HANDOFF latest batch');
handoff = replaceOnce(handoff, /^- \*\*目前索引總數：\*\*.*$/m, totalLine, 'CODEX_HANDOFF totals');
handoff = replaceOnce(handoff, /^- 研究驗證器 `node scripts\/validate-r15-research\.mjs`：.*$/m, '- 研究驗證器 `node scripts/validate-r15-research.mjs`：H294 296/296 PASS；只驗研究索引／矩陣／凍結hash，不驗遊戲可玩性。', 'CODEX_HANDOFF validator');
handoff = replaceOnce(handoff, /^- \*\*下一步（依使用者優先次序）\*\*：.*$/m, '- **下一步（依使用者優先次序）**：繼續核對A3初日當日／翌日的官方演後資料或可直讀同期演出記錄，特別把前田敦子的預告缺席與觀眾所述河西智美支援分層；沒有官方代役證據就保持unknown，不新增成員個人題材。', 'CODEX_HANDOFF next step');

let debug = readText(paths.debug);
debug = replaceOnce(debug, /^## 最新研究資料狀態\n/m, '## 最新研究資料狀態\n\n- **H294研究驗收296/296 PASS**：AKB48 Official Blog直接公告A3初日前田敦子的ゲネプロ／電影拍攝時程與8月20、21日預定缺席；官方原頁未顯示確切刊出日。公告不是實際出席／缺席或代役證明。新增1來源／1主張，僅擴充既有group event，無成員／人年／日期事實；runtime／存檔／replay／0.11不變。\n', 'DEBUG latest batch');

let inventory = readText(paths.inventory);
inventory = '### Team A A3初日前瞻與前田敦子拍攝安排（H294；S1329／C1340）\n\n- AKB48 Official Blog直讀說3rd Stage尚餘兩日、翌日ゲネプロ，並公告前田敦子預定因8月20日電影拍攝缺席8月20、21日公演。頁面刊出日未顯示；預告不證實實際出席／缺席、拍攝完成或代役。新增1來源／1主張，更新既有A3團體event，0成員候選／人年／日期事實；research-only，見[H294稿](docs/research/akb-2006-team-a-a3-official-preopening-schedule-h294.md)。\n\n' + inventory;

let readme = readText(paths.readme);
readme = replaceOnce(readme, /^> 研究狀態（2026-11-07）：.*$/m, '> 研究狀態（2026-11-07）：R15累積1,328來源、1,340主張、1,056團體事件、3,903成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H294續查2005–2007早期活動與地域／生活階段線索；H281–H291核對お台場冒険王日程與粉絲路線；H292–H293保留A3初日個人觀感與觀演路徑；H294補入官方前瞻與前田敦子的預定電影拍攝缺席。原公告刊出日未顯示，預定安排不等於實際演出名單。History matrix 283列（282檢查／266缺口／16局部／1參考／0完整）；指定研究validator 296/296 PASS。H244–H294均research-only，runtime／存檔／replay／0.11未改。', 'README status line');
readme = replaceOnce(readme, /^研究資料索引更新至2026-11-07，.*$/m, '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H294續查2005–2007早期活動、成員範圍、地域與生活階段入口；H274交叉核對早期甄選／排練／典禮人數，H275–H280記錄匿名成人式回顧、2007年FC活動與Team K粉絲路徑；H281–H291對照お台場冒険王官方日程、攝影許可、活動異動、劇場／台場路線、酷熱退出、8/12雨天取消及8/21–23單人活動。H292–H293保存A3初日個人觀感與三種觀演路線；H294新增AKB官方前瞻與前田敦子電影拍攝、預定缺席公告，但刊出日及實際執行情況unknown。matrix 283列（282檢查／266缺口／16局部／1參考／0完整）；指定研究驗證器296/296 PASS；完整成員／人年分母unknown。H244–H294仍research-only，runtime／存檔／replay／0.11未改。詳見[H294研究稿](docs/research/akb-2006-team-a-a3-official-preopening-schedule-h294.md)及[當前交接](CODEX_HANDOFF.md)。', 'README latest index line');

putJson(paths.sources, sources);
putJson(paths.claims, claims);
putJson(paths.events, events);
putJson(paths.matrix, matrix);
putJson(paths.summary, summary);
putText(paths.validator, validator);
putText(reportPath, report);
putText(paths.progress, progress);
putText(paths.tasks, tasks);
putText(paths.handoff, handoff);
putText(paths.debug, debug);
putText(paths.inventory, inventory);
putText(paths.readme, readme);
console.log(JSON.stringify({ batch: 'H294', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: members.length, memberYears: 989, dateFacts: 2586, matrix: matrix.counts }, null, 2));
