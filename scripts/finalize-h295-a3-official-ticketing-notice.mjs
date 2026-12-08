import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd(), repo = 'akb_otaku_life_spec';
const base = `${repo}/data/research/2026-10-25-akb-milestones`;
const paths = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`,
  members: `${base}/member-events.json`, matrix: `${repo}/config/qa/history-interaction-matrix.json`,
  summary: `${repo}/output/r15-summary.json`, validator: `${repo}/scripts/validate-r15-research.mjs`,
  progress: `${repo}/PROGRESS.md`, tasks: `${repo}/TASKS.md`, handoff: `${repo}/CODEX_HANDOFF.md`,
  debug: `${repo}/DEBUG_HANDOFF.md`, inventory: `${repo}/SOURCE_INVENTORY.md`, readme: `${repo}/README.md`,
};
const reportPath = `${repo}/docs/research/akb-2006-team-a-a3-official-ticketing-plan-h295.md`;
const sourceId = 'AKB15-S1330', claimId = 'AKB15-C1341';
const eventId = 'akb-2006-team-a-a3-who-is-for-someone-opening';
const backupDir = resolve(root, `${repo}/output/r15/backups/h295-before-apply`);
const readText = path => readFileSync(resolve(root, path), 'utf8');
const putText = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const readJson = path => JSON.parse(readText(path));
const putJson = (path, value) => putText(path, JSON.stringify(value, null, 2) + '\n');
function replaceOnce(text, pattern, replacement, label) {
  if (!pattern.test(text)) throw new Error(`Missing ${label}; no changes have been written.`);
  const next = text.replace(pattern, replacement);
  if (next === text) throw new Error(`No change for ${label}.`);
  return next;
}
function addUnique(row, key, values) { row[key] = [...new Set([...(row[key] || []), ...values])]; }

const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events);
const members = readJson(paths.members), matrix = readJson(paths.matrix), summary = readJson(paths.summary);
const event = events.find(row => row.id === eventId);
if (sources.length !== 1328 || claims.length !== 1340 || events.length !== 1056 || members.length !== 3903 || matrix.counts.rows !== 283 || matrix.counts.checks !== 282 || matrix.counts.gap !== 266 || summary.latest_research_batch !== 'H294') {
  throw new Error('H295 preflight does not match validated H294; no files changed.');
}
if (!event || sources.some(row => row.id === sourceId) || claims.some(row => row.id === claimId) || matrix.rows.some(row => row.id === 'H295') || existsSync(resolve(root, reportPath))) {
  throw new Error('H295 source, claim, matrix row or report already exists; refusing duplicate write.');
}

for (const path of [...Object.values(paths), reportPath]) {
  if (path === reportPath) continue;
  const from = resolve(root, path), to = resolve(backupDir, path.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error(`Missing backup input ${path}`);
  if (!existsSync(to)) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); }
}

const source = {
  id: sourceId,
  title: 'AKB48 Official Blog：「初日！」Team A 3rd Stage初日票務安排',
  url: 'https://ameblo.jp/akihabara48/entry-10015940202.html',
  published_at: null,
  publication_date_status: 'The official article discusses the upcoming August 20 opening and member text says the first day is four days away, but the exact post date is not displayed on the article view. Keep publication date unknown.',
  retrieved_at: '2026-11-07',
  source_level: 'A_official_blog',
  observed_via: 'Directly opened the AKB48 Official Blog article. It states that the August 20 opening has 13:00 and 18:00 performances; after considering divided fan opinions, the organizers will retain both the usual queue and email lottery for this opening. It says no queue-cutting-prevention ticket will be distributed at the usual Don Quijote first-floor point; the location for 13:00 ticket buyers will be announced at 09:50, and the location for 18:00 ticket buyers at 13:20. Those are announced location times, not stated ticket-distribution times. The article cites possible trouble for neighboring tenants and the police if fans queue from the previous day. These are planned procedures, not evidence of completed distribution, entry or odds.',
  content_sensitivity: 'Official public ticket-procedure notice and consideration of neighboring tenants; no private information retained.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full post text or images copied',
  claims: [claimId],
  retrieval_status: 'Official article and its relevant ticketing paragraphs directly readable; exact publication date is not exposed. Preserve the announcement as a plan, not an event-result report.',
};
const claim = {
  id: claimId,
  claim: 'AKB48 Official Blog「初日！」公告Team A 3rd Stage初日預定於8月20日舉行13時及18時兩場；考慮粉絲對純抽選或純排隊意見分歧後，當日沿用排隊與メール抽選並行。官方說初日不在ドン・キホーテ一樓派發割り込み防止券，13時場購票用地點於9:50公布、18時場用地點於13:20公布；這兩個時刻是公布地點，不是售票或派券時間。公告提到避免前一晚排隊可能對鄰近店舖與警察造成困擾。原文未顯示確切刊出日；這是預定安排，不能推出實際執行、任何一種方式的中選率、入場資格或完整觀眾路線。',
  source_ids: [sourceId], event_date: '2006-08-20', known_since: null,
  valid_from: null, valid_to: null,
  date_precision: 'The scheduled opening date and announcement-day procedures are specified; exact blog publication date is not exposed.',
  verification_status: 'Direct official advance notice of planned ticketing and location-announcement procedure; no ticket allocation outcome or probability is stated.',
  claim_type: '2006_A3_OFFICIAL_OPENING_TICKET_QUEUE_AND_EMAIL_DRAW_PLAN',
  module: 'THEATER_TICKET_ACCESS_AND_FAN_FEEDBACK', sensitivity: 'normal',
  content_sensitivity: 'Official public ticket-procedure notice; no private information retained.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Do not mistake location-announcement times for ticket distribution. Preserve both queue and email lottery as the announced plan, not proof of actual use, eligibility or odds.',
};
addUnique(event, 'source_ids', [sourceId]);
addUnique(event, 'claim_ids', [claimId]);
event.verification_status = 'Contemporaneous official blog directly confirms the planned 13:00/18:00 opening schedule and queue-plus-email-lottery procedure; it gives location-announcement times, not ticket distribution times. Separate this plan from later individual fan reports and from the retrospective official event listing.';
event.scope_note += ' A second directly readable official advance post records mixed fan views on queue-only versus draw-only, the planned use of both queue and email lottery, and location-announcement times of 09:50 for the 13:00 show and 13:20 for the 18:00 show. These are not ticket-distribution times or success odds; the post does not confirm final execution or individual eligibility. Exact post date is not displayed.';
sources.push(source); claims.push(claim);

const report = `# H295 — Team A 3rd Stage初日官方票務預告

## 研究結論

AKB48 Official Blog 的「初日！」可直接讀取。文章公告2006年8月20日預定舉行13時及18時兩場，並回應粉絲對「完全抽選」和「完全排隊」兩種方案的意見分歧：初日會沿用排隊與メール抽選並行。官方提到如前一晚開始排隊，可能對鄰近租戶和警方造成困擾；因此通常在ドン・キホーテ一樓發放的割り込み防止券，初日改為在當日公布發放地點：13時場於9:50公布，18時場於13:20公布。

9:50和13:20是公布「發放地點」的時間，不是正式派券或售票時間。公告沒有提供各方式的名額、申請資格、個人中選率、完整入場流程或實際結果。頁面沒有顯示確切刊出日期；文內的「四日後」相對時間不能作為已核發文日。

## 對遊戲研究的用途

這份官方材料可支援一個群體層的歷史情境：粉絲意見可能影響官方票務安排；排隊、電郵抽選和公告時間令不同班表、交通距離與可否臨時赴場的玩家有不同選項。這些玩家分支仍是虛構設計，不代表任何人的實際經歷；不可編造抽選率，亦不能假設海外玩家可申請或每人可同時走兩條路。

## 索引變更

- 新增來源AKB15-S1330與主張AKB15-C1341，擴充既有A3初日團體事件；新增0團體事件列、成員候選、身份、人年及日期事實。
- Matrix新增H295一列；runtime仍為gap。本批research-only，未改遊戲、存檔、replay或0.11凍結版本。

## 來源

- [AKB48 Official Blog：「初日！」](https://ameblo.jp/akihabara48/entry-10015940202.html)
- [AKB48 Official Blog：2006年8月文章索引](https://ameblo.jp/akihabara48/archive2-200608.html)

指定R15研究資料驗收：297/297 PASS，0 FAIL；只驗研究索引與凍結狀態，不代表runtime或browser實玩。
`;

matrix.date = '2026-11-07';
matrix.rows.push({
  id: 'H295', subject: '2006年8月20日Team A A3初日：排隊／メール抽選並行與派券地點公布時程',
  year_range: '2006-08-20', claim_ids: [claimId], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'AKB48 Official Blog直讀兩場預定、粉絲意見分歧後沿用排隊與メール抽選，以及13時／18時場派券地點公布時間。原文刊出日未顯示；公布時間不是派券時間，沒有名額、資格、中選率或實際結果。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '只把官方票務文章保存為初日預定安排。9:50／13:20是公布派券地點，不是售票或派券時間；不可推中選率、申請資格、最終執行或所有玩家可走的路線。保留排隊與メール抽選、鄰近店舖／警方顧慮及粉絲意見分歧，不泛化為普遍程序。新增一個研究矩陣列，不新增團體event row、成員候選、人年或日期事實；research-only。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceId}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${claimId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    'docs/research/akb-2006-team-a-a3-official-ticketing-plan-h295.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds one directly readable official ticketing-plan source and claim; enriches the existing A3 opening group event. Adds no group event row, member candidate, identity, verified member-year or date fact; research-only.',
});
matrix.counts = { ...matrix.counts, rows: 284, checks: 283, gap: 267 };

let validator = readText(paths.validator);
const oldTotals = [
  ['sources', 'sources\\.length\\s*===\\s*1328\\b', '1328', '1329'],
  ['claims', 'claims\\.length\\s*===\\s*1340\\b', '1340', '1341'],
  ['rows', 'historyMatrix\\.counts\\.rows\\s*===\\s*283\\b', '283', '284'],
  ['checks', 'historyMatrix\\.counts\\.checks\\s*===\\s*282\\b', '282', '283'],
  ['gaps', 'historyMatrix\\.counts\\.gap\\s*===\\s*266\\b', '266', '267'],
];
const updated = {};
for (const [name, pattern, oldValue, newValue] of oldTotals) {
  const re = new RegExp(pattern, 'g'); updated[name] = [...validator.matchAll(re)].length;
  if (updated[name] < 10) throw new Error(`Unexpected ${name} cumulative assertions: ${updated[name]}; no files written.`);
  validator = validator.replace(re, match => match.replace(oldValue, newValue));
}
const newCheck = `\ncheck('H295 keeps the official A3 ticket process as an advance plan, not ticket results or odds', () => {\n const source=sources.find(x=>x.id==='${sourceId}'), claim=claims.find(x=>x.id==='${claimId}'), event=groupEvents.find(x=>x.id==='${eventId}'), row=historyMatrix.rows.find(x=>x.id==='H295');\n const report=readFileSync(resolve(root,'docs/research/akb-2006-team-a-a3-official-ticketing-plan-h295.md'),'utf8');\n requireValue(source?.published_at===null&&source?.source_level==='A_official_blog'&&source?.publication_date_status.includes('exact post date is not displayed')&&source?.retrieval_status.includes('not exposed'),'H295 must leave the exact blog publication date unknown');\n requireValue(claim?.source_ids.join('|')==='${sourceId}'&&claim?.claim.includes('排隊與メール抽選並行')&&claim?.claim.includes('9:50公布')&&claim?.claim.includes('13:20公布')&&claim?.claim.includes('不是售票或派券時間')&&claim?.claim.includes('中選率'),'H295 must preserve the announced methods and distinguish location notice from ticket distribution and odds');\n requireValue(event?.source_ids.includes('${sourceId}')&&event?.claim_ids.includes('${claimId}')&&event?.member_ids.length===0&&event?.scope_note.includes('not ticket-distribution times or success odds'),'H295 must enrich the existing group event without adding attendance or a member roster');\n requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&historyMatrix.counts.rows===284&&historyMatrix.counts.checks===283&&historyMatrix.counts.gap===267,'H295 must remain a research-only matrix gap');\n requireValue(coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586&&memberEvents.length===3903,'H295 must add no member candidates, verified years or date facts');\n requireValue(report.includes('9:50和13:20是公布「發放地點」的時間')&&report.includes('沒有提供各方式的名額')&&report.includes('research-only'),'H295 report must distinguish the scheduled locations from actual outcomes');\n requireValue(sources.length===1329&&claims.length===1341&&groupEvents.length===1056&&memberEvents.length===3903,'H295 aggregate corpus totals must synchronize');\n});\n\n`;
validator = replaceOnce(validator, /\nconst result = \{/m, `${newCheck}const result = {`, 'validator result insertion point');

Object.assign(summary, {
  date: '2026-11-07', sources: sources.length, claims: claims.length,
  group_event_research_rows: events.length, early_group_event_research_rows: events.length,
  member_event_candidates: members.length, early_member_event_candidates: members.length,
  latest_research_batch: 'H295',
  latest_research_batch_note: 'H295: Directly readable AKB48 Official Blog notice says the A3 opening was planned for 13:00 and 18:00, retaining queue and email lottery after divided fan feedback. It gives 09:50 and 13:20 as times to announce ticket-slip locations, not distribution times. Exact post date and actual outcomes remain unknown. Adds one source/claim to the existing group event; no new event/member/year/date rows. Research-only.',
  latest_batch: 'H295', latest: 'H295',
  latest_batch_note: 'Official A3 first-day queue/email lottery plan and location-announcement times; no ticket odds or results inferred.',
  latest_batch_sources_added: 1, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 0, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0,
  latest_batch_new_member_years_added: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [],
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gap: matrix.counts.gap,
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 },
  h295_sources_added: 1, h295_claims_added: 1, h295_group_events_added: 0, h295_existing_group_events_updated: 1,
  h295_member_event_candidates_added: 0, h295_new_member_years_added: 0, h295_runtime_changed: false,
});

const batch = '- [x] H295（2026-11-07）：直讀AKB48 Official Blog「初日！」票務預告，記錄8月20日13時／18時兩場、排隊與メール抽選並行，以及初日派券地點公布安排。9:50／13:20是公布地點時間，不是派券時間；公告沒有名額、中選率、資格或實際結果，刊出日未顯示。新增1來源／1主張，擴充既有A3初日團體事件；0新事件列／成員候選／人年／日期事實。累計1,329／1,341／1,056／3,903／989／2,586；完整分母unknown；matrix 284列／283檢查／267缺口／16局部／1參考／0完整；指定研究validator 297/297 PASS。research-only，runtime／存檔／replay／0.11未改。詳見[H295研究稿](docs/research/akb-2006-team-a-a3-official-ticketing-plan-h295.md)。';
let progress = readText(paths.progress);
progress = replaceOnce(progress, /^(- \[x\] H294（2026-11-07）.*)$/m, `${batch}\n$1`, 'PROGRESS H294 insertion point');
let tasks = readText(paths.tasks);
tasks = replaceOnce(readText(paths.tasks), /^(- \[x\] H294（2026-11-07）.*)$/m, `${batch}\n$1`, 'TASKS H294 insertion point');

let handoff = readText(paths.handoff);
handoff = replaceOnce(handoff, /^- \*\*最新批次：H294，研究驗收296\/296 PASS。\*\*.*$/m,
  '- **最新批次：H295，研究驗收297/297 PASS。**直讀AKB48 Official Blog「初日！」票務預告：8月20日預定13時／18時兩場，沿用排隊與メール抽選並行；9:50／13:20公布派券地點，不是派券時間。原文刊出日未顯示；沒有名額、中選率、資格或實際結果。新增1來源／1主張，擴充既有group event；0新事件列／成員／人年／日期事實。累計1,329／1,341／1,056／3,903／989／2,586，分母unknown；matrix 284／283／267 gap／16 partial／1 reference／0 complete。research-only，runtime／存檔／replay／0.11未改。詳見[H295稿](docs/research/akb-2006-team-a-a3-official-ticketing-plan-h295.md).', 'CODEX_HANDOFF latest batch');
handoff = replaceOnce(handoff, /^- \*\*目前索引總數：\*\*.*$/m,
  '- **目前索引總數：**1,329來源、1,341主張、1,056團體事件、3,903成員候選、420 identities、49 cohort paths、989已核人年（full denominator unknown）、2,586日期事實；matrix 284列／283檢查／267缺口／16局部／1參考／0完整；研究validator 297/297 PASS。', 'CODEX_HANDOFF totals');
handoff = replaceOnce(handoff, /^- 研究驗證器 `node scripts\/validate-r15-research\.mjs`：.*$/m,
  '- 研究驗證器 `node scripts/validate-r15-research.mjs`：H295 297/297 PASS；只驗研究索引／矩陣／凍結hash，不驗遊戲可玩性。', 'CODEX_HANDOFF validator');
handoff = replaceOnce(handoff, /^- \*\*下一步（依使用者優先次序）\*\*：.*$/m,
  '- **下一步（依使用者優先次序）**：找2006-08-20初日可直讀的同期實際觀演記錄，分開保存官方預定票務、活動完成、單一觀眾取票／入場結果與官方事後摘要；不推算中選率或完整cast。', 'CODEX_HANDOFF next step');

let debug = readText(paths.debug);
debug = replaceOnce(debug, /^## 最新研究資料狀態\n/m,
  '## 最新研究資料狀態\n\n- **H295研究驗收297/297 PASS**：AKB48 Official Blog直讀初日票務預告，確認13時／18時預定場次、排隊與メール抽選並行、9:50／13:20公布派券地點。兩個時間不是派券時間；原文日期未顯示，實際結果／資格／中選率未知。新增1來源／1主張，只擴充既有group event，無成員／人年／日期事實；runtime／存檔／replay／0.11不變。\n', 'DEBUG latest batch');

let inventory = readText(paths.inventory);
inventory = '### Team A A3初日官方票務預告（H295；S1330／C1341）\n\n- AKB48 Official Blog直讀8月20日13時／18時預定場次及排隊、メール抽選並行安排；9:50與13:20只公布派券地點。沒有名額、資格、中選率或實際結果，原文刊出日未顯示。新增1來源／1主張，更新既有A3初日group event，0成員候選／人年／日期事實；research-only，見[H295稿](docs/research/akb-2006-team-a-a3-official-ticketing-plan-h295.md)。\n\n' + inventory;

let readme = readText(paths.readme);
readme = replaceOnce(readme, /^> 研究狀態（2026-11-07）：.*$/m,
  '> 研究狀態（2026-11-07）：R15累積1,329來源、1,341主張、1,056團體事件、3,903成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H295續查2005–2007早期活動與地域／生活階段線索；H281–H291核對お台場冒険王日程與粉絲路線；H292–H294保存A3初日個人觀感、官方預定缺席與演後路線背景；H295補入官方排隊／メール抽選票務預告。地點公布時間不等於派券時間，票務結果與機率未知。History matrix 284列（283檢查／267缺口／16局部／1參考／0完整）；指定研究validator 297/297 PASS。H244–H295均research-only，runtime／存檔／replay／0.11未改。', 'README status line');
readme = replaceOnce(readme, /^研究資料索引更新至2026-11-07，.*$/m,
  '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H295續查2005–2007早期活動、成員範圍、地域與生活階段入口；H274交叉核對早期甄選／排練／典禮人數，H275–H280記錄匿名成人式回顧、2007年FC活動與Team K粉絲路徑；H281–H291對照お台場冒険王官方日程、攝影許可、活動異動、劇場／台場路線、酷熱退出、8/12雨天取消及8/21–23單人活動。H292–H294分層保存A3初日觀感與缺席預告；H295新增官方票務預告，排隊與メール抽選並行，但派券地點公布時間不是派券時間，資格及實際中選結果unknown。matrix 284列（283檢查／267缺口／16局部／1參考／0完整）；指定研究驗證器297/297 PASS；完整成員／人年分母unknown。H244–H295仍research-only，runtime／存檔／replay／0.11未改。詳見[H295研究稿](docs/research/akb-2006-team-a-a3-official-ticketing-plan-h295.md)及[當前交接](CODEX_HANDOFF.md)。', 'README latest index line');

putJson(paths.sources, sources); putJson(paths.claims, claims); putJson(paths.events, events);
putJson(paths.matrix, matrix); putJson(paths.summary, summary); putText(paths.validator, validator);
putText(reportPath, report); putText(paths.progress, progress); putText(paths.tasks, tasks);
putText(paths.handoff, handoff); putText(paths.debug, debug); putText(paths.inventory, inventory); putText(paths.readme, readme);
console.log(JSON.stringify({ batch: 'H295', sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: members.length, memberYears: 989, dateFacts: 2586, matrix: matrix.counts, cumulativeAssertionsUpdated: updated }, null, 2));
