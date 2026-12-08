import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const base = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: base + '/sources.json', claims: base + '/claims.json', events: base + '/events.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', report: 'docs/research/akb-2006-odaiba-august23-retrospective-crosscheck-h290.md',
};
const sid = 'AKB15-S1322', cid = 'AKB15-C1333';
const eid = 'akb-2006-odaiba-bouken-oh-august-23-team-k-three-song-fan-route';
const officialId = 'AKB15-S1303';
const backupDir = resolve(root, 'output/r15/backups/h290-before-apply');
const backupFiles = [...Object.values(paths).filter((path) => path !== paths.report), 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md'];
function text(path) { return readFileSync(resolve(root, path), 'utf8'); }
function put(path, value) { writeFileSync(resolve(root, path), value, 'utf8'); }
function json(path) { return JSON.parse(text(path)); }
function putJson(path, value) { put(path, JSON.stringify(value, null, 2) + '\n'); }
function replaceOnce(value, pattern, replacement, label) {
  if (!pattern.test(value)) throw new Error('Missing ' + label);
  const next = value.replace(pattern, replacement);
  if (next === value) throw new Error('No update for ' + label);
  return next;
}

const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), matrix = json(paths.matrix), summary = json(paths.summary);
const event = events.find((row) => row.id === eid);
if (sources.length !== 1320 || claims.length !== 1332 || events.length !== 1055 || matrix.counts.rows !== 278 || matrix.counts.checks !== 277 || matrix.counts.gap !== 261 || summary.research_validation?.passed !== 291 || summary.research_validation?.failed !== 0) throw new Error('H290 preflight does not match completed H289; nothing changed.');
if (!event || sources.some((row) => row.id === sid) || claims.some((row) => row.id === cid) || matrix.rows.some((row) => row.id === 'H290') || text(paths.validator).includes("check('H290 cross-checks")) throw new Error('H290 IDs missing or already present; refusing duplicate write.');

for (const path of backupFiles) {
  const from = resolve(root, path), to = resolve(backupDir, path.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error('Missing ' + path);
  if (!existsSync(to)) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); }
}

const source = {
  id: sid,
  title: 'AKB48＠メモリスト：2011-08-23 日別回顧（2006-08-23 お台場冒険王）',
  url: 'https://akb48.blog.fc2.com/blog-entry-5278.html',
  published_at: '2011-08-23 09:36',
  publication_date_status: 'The indexed retrospective page displays publication time 2011-08-23 09:36 JST and an internal heading for 2006-08-23; original page was blocked during direct retrieval.',
  retrieved_at: '2026-11-07',
  source_level: 'C_retrospective_fan_archive_summary_not_independently_corroborated',
  observed_via: 'The indexed text of the 2011 daily recap titled AKB48の8月23日 labels a subsection 2006年8月23日(水), lists Team A theater performances, then a separate Odaiba event described as Team K / ふしだらな夏 members. The original page returned HTTP 403 during direct opening. This is a later calendar-style recap, not an eyewitness statement or a complete as-run roster.',
  content_sensitivity: 'Public event chronology summary; no personal or sensitive details retained.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text or images copied',
  claims: [cid],
  retrieval_status: 'Search-indexed retrospective excerpt observed; original page returned HTTP 403. Use only as attributed date/team listing; does not prove the author attended or independently describe event completion.',
};
const claim = {
  id: cid,
  claim: 'AKB48官方系列日程S1303把2006-08-23列為お台場冒険王預定日，但沒有指定隊伍。AKB48＠メモリスト於2011-08-23刊出的「8月23日」回顧，在內文標示「2006年8月23日(水)」，並另列お台場冒険王活動為Team K／「ふしだらな夏」成員。原頁直開回傳403；這是事後日期索引，不是作者到場證言，也沒有證明實際完整cast或三首歌。它只作獨立的隊伍／日期回顧性旁證，與2006同期現場摘錄S1321分層保存。',
  source_ids: [officialId, sid],
  event_date: '2006-08-23',
  known_since: '2011-08-23',
  valid_from: null,
  valid_to: null,
  date_precision: 'The retrospective publication date is 2011-08-23; its embedded heading names 2006-08-23. It cannot establish when the original event notice was first known.',
  verification_status: 'One 2011 fan archive index independently lists the date and Team K/ふしだらな夏 label, but the underlying article was inaccessible and the entry is retrospective rather than eyewitness evidence. No complete official as-run roster located.',
  claim_type: '2011_RETROSPECTIVE_INDEX_LISTS_2006_AUGUST_23_ODAIBA_TEAM_K',
  module: 'PUBLIC_GROUP_WORK_AND_FAN_MEMORY',
  sensitivity: 'normal',
  content_sensitivity: 'Public retrospective event index; no audience statistic or private information.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Use only to cross-check that a later event index associates August 23 with Team K/ふしだらな夏. Do not count it as a witness, as-run lineup, proof of attendance/completion, confirmation of the three-song set, or a second personal route.',
};
sources.push(source); claims.push(claim);
const official = sources.find((row) => row.id === officialId);
official.claims = [...new Set([...(official.claims || []), cid])];
event.source_ids = [...new Set([...event.source_ids, sid])];
event.claim_ids = [...new Set([...event.claim_ids, cid])];
event.verification_status = 'The official series schedule lists August 23 as planned. One contemporaneous fan archive excerpt reports a Team K mini-live, three songs and a single attendee route; a separate 2011 retrospective index also labels an August 23 Odaiba event as Team K/ふしだらな夏, but does not claim attendance. The retrospective page was inaccessible, and no official as-run cast is located.';
event.scope_note = 'This is a separate August 23 event from the August 22 single-fan entry H288. Songs and route come only from the 2006 contemporaneous excerpt S1321; S1322 is a 2011 retrospective date/team index, not a second witness. Do not infer a full member lineup, personal attendance from the retrospective, formal admission rules, fees or objective weather/crowd totals. Adds no member candidates, identities, verified member-years or date-presence facts.';
for (const status of event.status_timeline || []) if (status.status === 'single_fan_archive_reports_live_and_route') {
  status.source_ids = [...new Set([...status.source_ids, sid])];
  status.note = 'One contemporaneous diary excerpt reports the live and the author’s route; a 2011 retrospective index separately lists the event under Team K but is not attendance evidence. Original pages were unavailable for direct retrieval.';
}

matrix.rows.push({
  id: 'H290',
  subject: '2006年8月23日お台場冒険王：2011年日別回顧對Team K／「ふしだらな夏」標示的交叉核對',
  year_range: '2006-08-23',
  claim_ids: [cid],
  claim_source: paths.claims,
  research_status: '沿用H289的同期單人現場摘錄，新增一筆2011年日別回顧搜尋摘要，另列2006-08-23お台場活動並標為Team K／「ふしだらな夏」成員。原頁403；屬日期／隊伍索引，不是目擊證言或完整實況名單。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '把同期現場摘錄與2011事後回顧分層；後者只作日期／隊伍標示旁證，不作出席或演出完成互證，也不確認三曲、完整cast、票務、費用、觀眾或玩家可達性。只更新H289既有group event，不新增事件或成員／人年資料；research-only。',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#' + officialId, 'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1321', 'data/research/2026-10-25-akb-milestones/sources.json#' + sid, 'data/research/2026-10-25-akb-milestones/claims.json#' + cid, 'data/research/2026-10-25-akb-milestones/events.json#' + eid, paths.report],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one retrospective source and claim; enriches one existing August 23 event; adds no group-event row beyond the existing event, member row, identity, verified year or date fact.',
});
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  checks: matrix.rows.length - matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
};

let validator = text(paths.validator);
for (const [before, after] of [
  ['sources.length === 1320', 'sources.length === 1321'], ['claims.length === 1332', 'claims.length === 1333'],
  ['historyMatrix.counts.rows === 278', 'historyMatrix.counts.rows === 279'], ['historyMatrix.counts.checks === 277', 'historyMatrix.counts.checks === 278'], ['historyMatrix.counts.gap === 261', 'historyMatrix.counts.gap === 262'],
  ['sources.length===1320', 'sources.length===1321'], ['claims.length===1332', 'claims.length===1333'],
  ['historyMatrix.counts.rows===278', 'historyMatrix.counts.rows===279'], ['historyMatrix.counts.checks===277', 'historyMatrix.counts.checks===278'], ['historyMatrix.counts.gap===261', 'historyMatrix.counts.gap===262'],
]) validator = validator.replaceAll(before, after);
if (validator.includes('sources.length === 1320') || validator.includes('sources.length===1320') || validator.includes('historyMatrix.counts.rows === 278') || validator.includes('historyMatrix.counts.rows===278')) throw new Error('Cumulative checks still refer to H289 totals.');
const newCheck = [
  "check('H290 cross-checks the August 23 Team K date label without upgrading a retrospective to eyewitness evidence', () => {",
  " const source=sources.find(x=>x.id==='AKB15-S1322'), claim=claims.find(x=>x.id==='AKB15-C1333'), event=groupEvents.find(x=>x.id==='akb-2006-odaiba-bouken-oh-august-23-team-k-three-song-fan-route'), row=historyMatrix.rows.find(x=>x.id==='H290');",
  " const report=readFileSync(resolve(root,'docs/research/akb-2006-odaiba-august23-retrospective-crosscheck-h290.md'),'utf8');",
  " requireValue(source?.source_level==='C_retrospective_fan_archive_summary_not_independently_corroborated'&&source?.published_at==='2011-08-23 09:36'&&source?.retrieval_status.includes('403'),'H290 must keep the retrospective source date and access limit');",
  " requireValue(claim?.source_ids.join('|')==='AKB15-S1303|AKB15-S1322'&&claim?.claim.includes('2011-08-23')&&claim?.claim.includes('不是作者到場證言'),'H290 must bound the retrospective to its date/team listing');",
  " requireValue(event?.source_ids.includes('AKB15-S1322')&&event?.claim_ids.includes('AKB15-C1333')&&event?.member_ids.length===0&&event?.scope_note.includes('not a second witness'),'H290 must enrich the August 23 event without adding an attendee roster');",
  " requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&historyMatrix.counts.rows===279&&historyMatrix.counts.checks===278&&historyMatrix.counts.gap===262,'H290 matrix totals must remain synchronized and research-only');",
  " requireValue(coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586&&!memberEvents.some(x=>x.related_event_id===event?.id),'H290 must not add member attendance or person-year evidence');",
  " requireValue(report.includes('不是現場觀眾證言')&&report.includes('原頁直開回傳403')&&report.includes('research-only'),'H290 report must state the retrospective source limits');",
  " requireValue(sources.length===1321&&claims.length===1333&&groupEvents.length===1055&&memberEvents.length===3903,'H290 aggregate corpus totals must synchronize');",
].join('\n') + '\n});';
validator = replaceOnce(validator, /\nconst result = \{/, '\n' + newCheck + '\n\nconst result = {', 'validator insertion point');

const progressRow = '- [x] H290（2026-11-07）：為H289的2006-08-23お台場Team K事件加入一份獨立2011日別回顧索引。該頁標示「2006年8月23日」及Team K／「ふしだらな夏」活動；2011文章原頁403，故只作日期／隊伍事後旁證，不算第二位現場觀眾，也不驗證三曲或完整cast。新增1來源／1主張，更新既有1團體事件；0新團體事件／成員候選／身份／人年／日期事實。累計1,321／1,333／1,055／3,903／989／2,586；分母unknown；matrix 279／278／262 gap／16 partial／1 reference／0 complete；指定研究validator目標292項。research-only，runtime／存檔／replay／0.11未改。詳見[H290稿](' + paths.report + ').';
let progress = replaceOnce(text('PROGRESS.md'), /(?=- \[x\] H289（2026-11-07）)/, progressRow + '\n', 'PROGRESS insertion point');
let tasks = replaceOnce(text('TASKS.md'), /(?=- \[x\] H289（2026-11-07）)/, progressRow + '\n', 'TASKS insertion point');
let handoff = replaceOnce(text('CODEX_HANDOFF.md'), /^- \*\*最新批次：H289.*$/m, '- **最新批次：H290，研究驗收待跑（目標292項）。**為H289的8/23 Team K事件加一份2011日別回顧索引作日期／隊伍旁證；原頁403，不是現場目擊，沒有改成第二份實況證據。新增1來源／1主張、更新1既有團體事件；0成員／人年／日期事實；累計1,321／1,333／1,055／3,903／989／2,586，完整分母unknown；matrix 279／278／262 gap／16 partial／1 reference／0 complete。research-only，runtime／存檔／replay／0.11未改。詳見[H290稿](' + paths.report + ').', 'CODEX handoff latest');
handoff = replaceOnce(handoff, /^- \*\*下一步（依使用者優先次序）\*\*.*$/m, '- **下一步（依使用者優先次序）**：回查8月21日預定場次；目前未找到足以確認現場的同期來源，繼續搜尋但不把排程當成完成證據。', 'CODEX next step');
let debug = replaceOnce(text('DEBUG_HANDOFF.md'), /(?=- \*\*H289研究驗收)/, '- **H290研究驗收待跑（目標292項）**：2011日別回顧搜尋摘要也列8/23 Team K／「ふしだらな夏」，原頁403，僅日期／隊伍索引旁證，不是第二名觀眾。更新H289既有團體事件；0成員候選／人年／日期事實；runtime／存檔／replay／0.11不變。\n\n', 'DEBUG insertion point');
const inventoryBlock = '### お台場冒険王2006 8月23日回顧性隊伍索引交叉核對（H290；S1322／C1333）\n\n- AKB48＠メモリスト 2011年8月23日「8月23日」回顧搜尋摘要，內文列「2006年8月23日」與お台場冒険王Team K／「ふしだらな夏」成員活動。原頁403；屬日期／隊伍回顧索引，不是作者現場目擊，不確認三曲、完整cast或演出完成。\n- 只更新H289既有group event，新增1來源／1主張、0新事件／成員候選／人年／日期事實，research-only；詳見[H290稿](' + paths.report + ')。\n\n';
let inventory = replaceOnce(text('SOURCE_INVENTORY.md'), /(?=^### お台場冒険王2006 8月23日Team K三曲演出與劇場往返（H289)/m, inventoryBlock, 'SOURCE_INVENTORY insertion');
const readmeStatus = '> 研究狀態（2026-11-07）：R15累積1,321來源、1,333主張、1,055團體事件、3,903成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H290續查2005–2007早期活動與地域／生活階段線索；H281–H290核對お台場冒険王日程、攝影許可、前日異動、劇場／台場路線、酷熱退出、雨天取消、8/22與8/23單人行程及回顧索引交叉核對。History matrix 279列（278檢查／262缺口／16局部／1參考／0完整）；指定研究validator目標292項。H244–H290均research-only，runtime／存檔／replay／0.11未改。';
let readme = replaceOnce(text('README.md'), /^> 研究狀態（2026-11-07）：.*$/m, readmeStatus, 'README status');
const readmeIndex = '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H290續查2005–2007早期活動、成員範圍、地域與生活階段入口；H274交叉核對早期甄選／排練／典禮人數，H275–H280記錄匿名成人式回顧、2007年FC活動與Team K粉絲路徑；H281–H290對照お台場冒険王官方日程、攝影許可、活動日異動、劇場／台場路線、酷熱退出、8/12雨天取消、8/22同行看フットサル、8/23三曲現場摘錄及2011回顧隊伍索引。H290新增1來源／1主張並更新1既有團體事件，沒有新成員／人年／日期事實；完整分母unknown。History matrix 279列（278檢查／262缺口／16局部／1參考／0完整）；指定研究驗證器目標292項。H244–H290仍research-only，runtime／存檔／replay／0.11未改。詳見[H290研究稿](' + paths.report + ')及[當前交接](CODEX_HANDOFF.md)。';
readme = replaceOnce(readme, /^研究資料索引更新至2026-11-07，.*$/m, readmeIndex, 'README index');
const note = 'H290: A 2011 date-index search excerpt separately lists a 2006-08-23 Odaiba event as Team K/ふしだらな夏. Direct page returned 403; this is retrospective date/team context, not eyewitness evidence and does not confirm as-run cast or attendance. Adds 1 source and 1 claim, updates 1 existing group event; adds no new group event or member/person-year/date fact. Research-only.';
Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, early_group_event_research_rows: events.length,
  member_event_candidates: 3903, early_member_event_candidates: 3903,
  latest_research_batch: 'H290', latest_research_batch_note: note, latest_batch: note, latest: note, latest_batch_note: note,
  latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 0, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_new_member_years_added: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [],
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_reference_only: matrix.counts.reference_study_only,
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 },
  h290_sources_added: 1, h290_claims_added: 1, h290_group_events_added: 0, h290_existing_group_events_updated: 1,
  h290_member_event_candidates_added: 0, h290_new_member_years_added: 0, h290_runtime_changed: false,
});

const report = [
  '# H290 — お台場冒険王 2006年8月23日：2011年回顧索引交叉核對', '',
  '## 研究結論', '',
  'H289已保存一篇2006年8月23日同期日記搜尋摘錄，記錄作者觀賞Team K三曲及個人交通路線。今次新增AKB48＠メモリスト於2011年8月23日發表的「8月23日」日別回顧摘錄；內文標出「2006年8月23日(水)」，並列一項お台場冒険王活動為Team K／「ふしだらな夏」成員。這提供另一個日期／隊伍標示來源，可與當日摘錄對照。', '',
  '這份回顧不是現場觀眾證言。原頁直開回傳403，只有搜尋索引可見。因此它不證明實際出席、演出完成、完整cast或曲目；《ふしだらな夏》《Virgin love》《転がる石になれ》三曲仍只出自S1321。H289既有事件已更新來源與主張關聯，沒有重複新增一場活動。', '',
  '## 可供玩法研究的方向', '',
  '同一事件可以在多年後被日期回顧重新整理。遊戲未來可區分「當時收到預告」「玩家或同伴親歷」「多年後讀到回顧」三種知情時間；本批只整理資料，沒有加入runtime，也沒有把回顧寫成玩家當年已知。', '',
  '## 未知與限制', '',
  '- 2011年回顧原頁403，只能使用搜尋索引摘錄。',
  '- 摘錄只列日期與Team K／「ふしだらな夏」活動，未提供完整出席名單或演出紀錄。',
  '- 它不是第二位現場觀眾；不能作兩份 eyewitness cross-check。',
  '- 不新增團體事件、成員候選、身份、人年或日期存在事實；完整分母仍unknown。',
  '- runtime、存檔、replay及0.11凍結檔未改；本批research-only。', '',
  '## 來源', '',
  '- AKB48官方系列公告（既有S1303）：https://ameblo.jp/akihabara48/entry-10014603897.html',
  '- AKB48＠メモリスト 2011-08-23日期回顧搜尋摘錄：https://akb48.blog.fc2.com/blog-entry-5278.html',
  '- 2006同期觀演摘錄S1321：[墨田ペトリ堂](https://petri.tdiary.net/20060823.html)', '',
  '指定R15研究資料驗收尚待本批新增檢查後執行。', '',
].join('\n');

putJson(paths.sources, sources); putJson(paths.claims, claims); putJson(paths.events, events); putJson(paths.matrix, matrix); putJson(paths.summary, summary); put(paths.validator, validator); put(paths.report, report);
put('PROGRESS.md', progress); put('TASKS.md', tasks); put('CODEX_HANDOFF.md', handoff); put('DEBUG_HANDOFF.md', debug); put('SOURCE_INVENTORY.md', inventory); put('README.md', readme);

function validate() {
  const run = spawnSync('node', ['scripts/validate-r15-research.mjs'], { cwd: root, encoding: 'utf8' });
  if (run.status !== 0) { console.error(run.stdout); console.error(run.stderr); throw new Error('Specified R15 research validator failed.'); }
  const result = json('output/r15/research-validation.json');
  if (result.passed !== 292 || result.failed !== 0) throw new Error('Expected 292/292 PASS, got ' + result.passed + '/' + (result.passed + result.failed) + '.');
  return result;
}
let result = validate();
put(paths.report, text(paths.report).replace('指定R15研究資料驗收尚待本批新增檢查後執行。', '指定R15研究資料驗收：292/292 PASS，0 FAIL；只驗研究索引與凍結狀態，不代表runtime或browser實玩。'));
for (const path of ['PROGRESS.md', 'TASKS.md']) put(path, text(path).replace(/(^- \[x\] H290（2026-11-07）.*)指定研究validator目標292項(.*$)/m, '$1指定研究validator 292/292 PASS$2'));
put('CODEX_HANDOFF.md', text('CODEX_HANDOFF.md').replace(/^- \*\*最新批次：H290，研究驗收待跑（目標292項）。\*\*.*$/m, '- **最新批次：H290，研究驗收292/292 PASS。**為H289的8/23 Team K事件加入2011日別回顧索引作日期／隊伍旁證；原頁403，不是現場目擊，沒有改成第二份實況證據。新增1來源／1主張、更新1既有團體事件；0成員／人年／日期事實；累計1,321／1,333／1,055／3,903／989／2,586，完整分母unknown；matrix 279／278／262 gap／16 partial／1 reference／0 complete。research-only，runtime／存檔／replay／0.11未改。詳見[H290稿](docs/research/akb-2006-odaiba-august23-retrospective-crosscheck-h290.md).'));
put('DEBUG_HANDOFF.md', text('DEBUG_HANDOFF.md').replace(/^- \*\*H290研究驗收待跑（目標292項）\*\*.*$/m, '- **H290研究驗收292/292 PASS**：2011日別回顧搜尋摘要列8/23 Team K／「ふしだらな夏」，原頁403；僅日期／隊伍索引旁證，不是第二位觀眾。更新H289既有團體事件；0成員候選／人年／日期事實；runtime／存檔／replay／0.11不變。'));
put('README.md', text('README.md').replaceAll('指定研究validator目標292項', '指定研究validator 292/292 PASS').replaceAll('指定研究驗證器目標292項', '指定研究驗證器292/292 PASS'));
result = validate();
const finalSummary = json(paths.summary);
finalSummary.research_validation_passed = result.passed;
finalSummary.research_validation_failed = 0;
finalSummary.research_validation_note = '292/292 PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.';
finalSummary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 292, failed: 0, artifact: 'output/r15/research-validation.json' };
putJson(paths.summary, finalSummary);
console.log(JSON.stringify({ batch: 'H290', sources: sources.length, claims: claims.length, group_events: events.length, latest_event_sources: event.source_ids, member_event_candidates: 3903, known_member_years: 989, date_facts: 2586, matrix: matrix.counts, validator: '292/292 PASS' }, null, 2));
