import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd(), repo = 'akb_otaku_life_spec';
const base = `${repo}/data/research/2026-10-25-akb-milestones`;
const ids = { s1: 'AKB15-S1331', s2: 'AKB15-S1332', c1: 'AKB15-C1343', c2: 'AKB15-C1344' };
const eventId = 'akb-2006-team-a-a3-who-is-for-someone-opening';
const reportPath = `${repo}/docs/research/akb-2006-team-a-a3-opening-cafe-fallback-h297.md`;
const files = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`,
  matrix: `${repo}/config/qa/history-interaction-matrix.json`, summary: `${repo}/output/r15-summary.json`,
  validator: `${repo}/scripts/validate-r15-research.mjs`, progress: `${repo}/PROGRESS.md`,
  tasks: `${repo}/TASKS.md`, handoff: `${repo}/CODEX_HANDOFF.md`, debug: `${repo}/DEBUG_HANDOFF.md`,
  inventory: `${repo}/SOURCE_INVENTORY.md`, readme: `${repo}/README.md`,
};
const backupDir = resolve(root, `${repo}/output/r15/backups/h297-before-apply`);
const readText = p => readFileSync(resolve(root, p), 'utf8');
const readJson = p => JSON.parse(readText(p));
const putText = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const putJson = (p, value) => putText(p, JSON.stringify(value, null, 2) + '\n');
function replaceOnce(text, pattern, value, label) {
  if (!pattern.test(text)) throw new Error(`Missing ${label}; no writes made.`);
  return text.replace(pattern, value);
}
function addUnique(row, key, values) { row[key] = [...new Set([...(row[key] || []), ...values])]; }

const sources = readJson(files.sources), claims = readJson(files.claims), events = readJson(files.events);
const matrix = readJson(files.matrix), summary = readJson(files.summary);
const event = events.find(row => row.id === eventId);
if (sources.length !== 1329 || claims.length !== 1342 || events.length !== 1056 || matrix.counts.rows !== 285 || matrix.counts.checks !== 284 || matrix.counts.gap !== 268 || summary.latest_research_batch !== 'H296') {
  throw new Error('H297 preflight must match the validated H296 corpus; no writes made.');
}
if (!event || sources.some(row => [ids.s1, ids.s2].includes(row.id)) || claims.some(row => [ids.c1, ids.c2].includes(row.id)) || matrix.rows.some(row => row.id === 'H297') || existsSync(resolve(root, reportPath))) {
  throw new Error('H297 artifact already exists or event is missing; refusing duplicate write.');
}

for (const p of [...Object.values(files), reportPath]) {
  if (p === reportPath) continue;
  const from = resolve(root, p), to = resolve(backupDir, p.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error(`Missing backup input ${p}`);
  if (!existsSync(to)) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); }
}

const archiveUrl = 'https://kitakogane-aoi.hatenadiary.org/archive/2006/08';
const sourceBase = {
  published_at: '2006-08-20', publication_date_status: 'The author’s directly readable August 2006 monthly archive shows this entry dated August 20; the individual entry URL returned cache miss.',
  retrieved_at: '2026-11-15', source_level: 'D_contemporaneous_fan_blog_monthly_archive_excerpt',
  content_sensitivity: 'One author’s public diary and personal viewing route; no population or audience inference.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text or images copied',
  archive_index_url: archiveUrl,
};
sources.push({
  id: ids.s1,
  title: '北小金 葵：2006-08-20「チケ争奪戦」Team A A3初日夜公演抽選前的個人路線（月誌條目摘錄）',
  url: 'https://kitakogane-aoi.hatenadiary.org/entry/20060820/p1',
  ...sourceBase,
  observed_via: 'Directly opened the author’s August 2006 monthly archive, where the dated entry excerpt says the author joined the evening-show line at 09:50 to obtain a lottery ticket, the line dispersed before 10:30, and the author checked a losing result on Togablog after 11:00. The writer then considered café viewing because a surprise seemed likely. The individual entry page returned cache miss; this is one author’s account, not a general ticketing rule or probability.',
  claims: [ids.c1],
  retrieval_status: 'Monthly archive index directly readable; individual dated entry returned cache miss. Preserve only the displayed excerpt and attribute all times and the outcome to this author.',
});
sources.push({
  id: ids.s2,
  title: '北小金 葵：2006-08-20 Team A A3初日夜公演「モニター観覧22回目」個人觀演記錄（月誌條目摘錄）',
  url: 'https://kitakogane-aoi.hatenadiary.org/entry/20060820/p4',
  ...sourceBase,
  observed_via: 'Directly opened the author’s August 2006 monthly archive, where the dated entry titled as the 18:00–20:00 Team A 3rd Stage opening-night performance reports 11 email-cancellation places advanced for a lottery and 40 additional admission opportunities for people outside that initial selection; the author says another draw occurred, they did not win, and they watched from the café monitor. The individual entry page returned cache miss. These are one author’s event-day figures and outcome, not total capacity, success odds, or an official access policy.',
  claims: [ids.c2],
  retrieval_status: 'Monthly archive index directly readable; individual dated entry returned cache miss. The excerpt reports a single author’s unsuccessful entry attempts and café monitor viewing; it is not an official attendance or access record.',
});

claims.push({
  id: ids.c1,
  claim: '北小金 葵的2006-08-20「チケ争奪戦」月誌條目摘錄記錄作者約09:50排隊取得夜場抽選券、約10:30前隊伍解散，11時後在トガブロ查看結果並落選；作者因預想有驚喜而考慮改看カフェ。這些只屬同一作者當日路線，不代表票務規則、排隊時段或中選機率。',
  source_ids: [ids.s1], event_date: '2006-08-20', known_since: '2006-08-20', valid_from: null, valid_to: null,
  date_precision: 'The monthly archive labels the diary entry 2006-08-20; clock times are attributed to the author’s excerpt.',
  verification_status: 'Directly readable monthly archive excerpt; individual entry returned cache miss. Single-author report only.',
  claim_type: '2006_A3_OPENING_NIGHT_FAN_LOTTERY_LOSS_AND_CAFE_FALLBACK',
  module: 'FAN_TIME_BUDGET_AND_EVENT_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'One public diary route and personal choice; no population inference.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Keep 09:50 line timing, result-check timing, loss and contemplated café viewing attributed to this author. Do not infer official distribution times, eligibility, ticket odds or typical fan behavior.',
});
claims.push({
  id: ids.c2,
  claim: '同一作者另一篇2006-08-20夜場日記摘錄說，電子郵件取消名額有11人進入抽選，另有40個追加入場名額，再經抽選；作者落選後決定在カフェ看モニター。這不是總入場人數、座位容量、抽選勝率或官方最終名單。',
  source_ids: [ids.s2], event_date: '2006-08-20', known_since: '2006-08-20', valid_from: null, valid_to: null,
  date_precision: 'The monthly archive labels the opening-night diary entry 2006-08-20 and titles it as the 18:00–20:00 performance; the numeric route is the author’s account.',
  verification_status: 'Directly readable monthly archive excerpt; individual entry returned cache miss. Reported counts and outcome remain one author’s observation.',
  claim_type: '2006_A3_OPENING_NIGHT_SINGLE_FAN_ADDITIONAL_DRAW_AND_CAFE_MONITOR',
  module: 'FAN_TIME_BUDGET_AND_EVENT_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'One public diary route and reported event-day figures; no population or odds inference.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Attribute the 11 and 40 figures and unsuccessful draw to this author. Do not sum them as capacity, infer probabilities, or treat the route as an official rule.',
});
addUnique(event, 'source_ids', [ids.s1, ids.s2]);
addUnique(event, 'claim_ids', [ids.c1, ids.c2]);
event.scope_note += ' H297 adds two separately dated post excerpts by the same author: the pre-show losing lottery route and the later café-monitor fallback. They are linked parts of one person’s day, not two independent witnesses. The 09:50 in this diary is the author’s reported time joining a line; keep it distinct from the official advance post’s location-announcement schedule, and infer no odds, final capacity, eligibility or universal access.';

const row = {
  id: 'H297', subject: '2006年8月20日Team A A3初日夜場：抽選落選後轉往カフェモニター的同作者路線', year_range: '2006-08-20',
  claim_ids: [ids.c1, ids.c2], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '北小金 葵的2006年8月月誌可直接讀到兩篇同日條目摘錄：夜場抽選券路線與落選後カフェモニター觀看。個別文章cache miss；09:50、11人、40人等均是該作者報告，不是官方票務規則、總容量或機率。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '將兩篇文章保留為同一作者同一天的前後路線，分開引用，不能當成兩名獨立觀眾。09:50排隊與官方公告的派券地點公布時間須按各自語義記錄；不得從單一報告推出票務規則、資格、中選率、容量或完整cast。可作未來「落選後選擇咖啡區monitor、離場或改日再試」的研究線索，但未實作、不保證仍可觀看。更新既有group event，不增事件列、成員候選、人年或日期事實。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${ids.s1}`,
    `data/research/2026-10-25-akb-milestones/sources.json#${ids.s2}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${ids.c1}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${ids.c2}`,
    'data/research/2026-10-25-akb-milestones/events.json#akb-2006-team-a-a3-who-is-for-someone-opening', 'docs/research/akb-2006-team-a-a3-opening-cafe-fallback-h297.md',
  ], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds two article-specific sources and claims from one author, enriching the A3 opening event; no new event/member/year/date row. Research-only.',
};
matrix.rows.push(row);
matrix.date = '2026-11-15';
matrix.counts.rows = 286; matrix.counts.checks = 285; matrix.counts.gap = 269;

let validator = readText(files.validator);
validator = validator.replaceAll('sources.length === 1329', 'sources.length === 1331').replaceAll('sources.length===1329', 'sources.length===1331');
validator = validator.replaceAll('claims.length === 1342', 'claims.length === 1344').replaceAll('claims.length===1342', 'claims.length===1344');
validator = validator.replaceAll('historyMatrix.counts.rows === 285', 'historyMatrix.counts.rows === 286').replaceAll('historyMatrix.counts.rows===285', 'historyMatrix.counts.rows===286');
validator = validator.replaceAll('historyMatrix.counts.checks === 284', 'historyMatrix.counts.checks === 285').replaceAll('historyMatrix.counts.checks===284', 'historyMatrix.counts.checks===285');
validator = validator.replaceAll('historyMatrix.counts.gap === 268', 'historyMatrix.counts.gap === 269').replaceAll('historyMatrix.counts.gap===268', 'historyMatrix.counts.gap===269');
const check = `\ncheck('H297 preserves one author’s A3 opening-night lottery loss and café-monitor fallback', () => {\n const pre=sources.find(x=>x.id==='${ids.s1}'), night=sources.find(x=>x.id==='${ids.s2}'), preClaim=claims.find(x=>x.id==='${ids.c1}'), nightClaim=claims.find(x=>x.id==='${ids.c2}'), event=groupEvents.find(x=>x.id==='${eventId}'), row=historyMatrix.rows.find(x=>x.id==='H297');\n const report=readFileSync(resolve(root,'docs/research/akb-2006-team-a-a3-opening-cafe-fallback-h297.md'),'utf8');\n requireValue(pre?.published_at==='2006-08-20'&&pre?.archive_index_url?.endsWith('/archive/2006/08')&&pre?.retrieval_status.includes('cache miss')&&pre?.observed_via.includes('09:50')&&pre?.observed_via.includes('Togablog'),'H297 pre-show route must remain attributed to the monthly archive excerpt');\n requireValue(night?.published_at==='2006-08-20'&&night?.retrieval_status.includes('cache miss')&&night?.observed_via.includes('11 email-cancellation places')&&night?.observed_via.includes('40 additional admission opportunities')&&night?.observed_via.includes('café monitor'),'H297 night route must preserve its author-reported counts and fallback');\n requireValue(preClaim?.source_ids.join('|')==='${ids.s1}'&&preClaim?.claim.includes('落選')&&nightClaim?.source_ids.join('|')==='${ids.s2}'&&nightClaim?.claim.includes('不是總入場人數'),'H297 claims must remain separately sourced and avoid odds/capacity inference');\n requireValue(event?.source_ids.includes('${ids.s1}')&&event?.source_ids.includes('${ids.s2}')&&event?.member_ids.length===0&&event?.scope_note.includes('same author'),'H297 must enrich the group event without inventing a cast');\n requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&historyMatrix.counts.rows===286&&historyMatrix.counts.checks===285&&historyMatrix.counts.gap===269,'H297 remains research-only and matrix totals synchronize');\n requireValue(coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586&&memberEvents.length===3904,'H297 adds no member candidate, verified year or date fact');\n requireValue(report.includes('同一作者')&&report.includes('09:50')&&report.includes('中選率')&&report.includes('research-only'),'H297 report must state source limits and no-runtime status');\n requireValue(sources.length===1331&&claims.length===1344&&groupEvents.length===1056&&memberEvents.length===3904,'H297 aggregate corpus totals must synchronize');\n});\n`;
validator = replaceOnce(validator, /\nconst result = \{/m, `${check}const result = {`, 'validator insertion point');

Object.assign(summary, {
  date: '2026-11-15', sources: sources.length, claims: claims.length,
  group_event_research_rows: events.length, early_group_event_research_rows: events.length,
  member_event_candidates: 3904, early_member_event_candidates: 3904,
  latest_research_batch: 'H297', latest: 'H297', latest_batch: 'H297',
  latest_research_batch_note: 'H297: One author’s directly readable 2006-08 monthly archive exposes two Aug. 20 diary excerpts: the nighttime lottery attempt and café-monitor fallback after losing. The individual entries return cache miss. Author-reported 09:50, 11 and 40 details are not official rules or odds. Adds 2 source records and 2 claims; no new group-event row, member candidate, verified year or date fact. Research-only.',
  latest_batch_note: 'One author’s opening-night entry sequence: lost draw, then café monitor; no ticket odds inferred.',
  latest_batch_sources_added: 2, latest_batch_claims_added: 2,
  latest_batch_group_events_added: 0, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0,
  latest_batch_new_member_years_added: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [],
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gap: matrix.counts.gap,
  latest_research_batch_counts: { sources: 2, claims: 2, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 },
  h297_sources_added: 2, h297_claims_added: 2, h297_group_events_added: 0, h297_existing_group_events_updated: 1,
  h297_member_event_candidates_added: 0, h297_new_member_years_added: 0, h297_runtime_changed: false,
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: 0, failed: 0, artifact: 'output/r15/research-validation.json' },
});

const report = `# H297 — A3初日夜場抽選落選後的カフェモニター路線\n\n## 研究結論\n\n北小金 葵2006年8月月誌的直接可讀archive頁，列出兩篇2006年8月20日條目摘錄。第一篇「チケ争奪戦」記作者約09:50排隊取得夜場抽選券，約10:30前隊伍散去，11時後看トガブロ結果落選；作者因預想有驚喜而考慮轉看カフェ。第二篇是18:00–20:00 Team A 3rd Stage「誰かのために」初日夜公演，作者記錄11個メール取消名額進入抽選，另有40個追加入場機會，自己再抽仍落選，最後在カフェ看モニター。\n\n這兩篇是同一人的前後日記，不是兩位觀眾互證。月誌archive本文可讀，個別文章頁本次仍cache miss；數字與時間均保留為作者個人報告，不能推出票務規則、總容量、資格、中選率或所有觀眾都能看monitor。H295官方預告中的09:50是派券地點公布時間；本作者把09:50寫成排隊時間，兩個來源的語義分開保存。\n\n可供未來互動研究的情緒節點是「早起守候、抽選落空、仍決定留在現場看monitor」：玩家可依住處、上學／工作安排、同行者與可用時間選擇再排、留在カフェ、離場或日後回看。這些是玩法提案，未接runtime，也不保證當年任何玩家都有該選項。\n\n## 索引變更\n\n- 新增S1331–S1332兩篇文章級來源紀錄及C1343–C1344兩條主張；同一作者、同一日期，明確不是獨立樣本。\n- 更新既有Team A A3初日group event；新增0團體event row、0成員候選、0身份、0人年、0日期事實。\n- matrix新增H297研究缺口列；不改runtime、存檔、replay或0.11 frozen snapshot。\n\n## 來源與限制\n\n- [北小金 葵：2006年8月月誌archive](https://kitakogane-aoi.hatenadiary.org/archive/2006/08)（本次直接讀到8月20日兩篇條目及摘錄）\n- [「チケ争奪戦」個別文章](https://kitakogane-aoi.hatenadiary.org/entry/20060820/p1)（個別頁cache miss；透過月誌摘錄）\n- [Team A A3初日夜公演個別文章](https://kitakogane-aoi.hatenadiary.org/entry/20060820/p4)（個別頁cache miss；透過月誌摘錄）\n- [H295官方票務預告整理](akb-2006-team-a-a3-official-ticketing-plan-h295.md)（官方09:50地點公布安排，不等於此作者排隊記錄）\n\n驗收：research-only；研究索引驗證器在本批完成後執行，研究資料不等於已實玩。\n`;

let progress = readText(files.progress);
const batch = '- [x] H297（2026-11-15）：直接讀取北小金 葵2006年8月月誌中的兩篇8/20條目摘錄：夜場抽選券排隊與落選後轉看カフェモニター；個別文章cache miss。兩篇同一作者，不當獨立互證；09:50、11、40等只屬個人報告，與H295官方09:50地點公布時間分開理解。新增2文章級來源／2主張，更新既有A3初日group event；0新event row／成員候選／人年／日期事實。累計1,331／1,344／1,056／3,904／989／2,586；分母unknown；matrix 286／285／269 gap／16 partial／1 reference／0 complete；研究validator待執行。research-only，runtime／存檔／replay／0.11未改。詳見[H297稿](docs/research/akb-2006-team-a-a3-opening-cafe-fallback-h297.md)。';
progress = replaceOnce(progress, /^(- \[x\] H296（2026-11-15）.*)$/m, `${batch}\n$1`, 'PROGRESS H296 line');
let tasks = readText(files.tasks);
tasks = replaceOnce(tasks, /^(- \[x\] H296（2026-11-15）.*)$/m, `${batch}\n$1`, 'TASKS H296 line');
let handoff = readText(files.handoff);
handoff = replaceOnce(handoff, /^- \*\*最新批次：H296，研究驗收298\/298 PASS。\*\*.*$/m,
  '- **最新批次：H297，研究驗收待跑。**北小金 葵的2006年8月月誌直接可讀兩篇8/20條目摘錄：夜場抽選排隊、落選後轉往カフェmonitor。個別文章cache miss；兩篇同一作者，09:50／11／40為單一報告，非官方規則或機率。新增2文章級來源／2主張，更新A3初日群體事件；0新event／成員／人年／日期事實。總數1,331／1,344／1,056／3,904／989／2,586，matrix 286／285／269 gap／16局部／1參考／0完整，分母unknown。research-only；詳見[H297稿](docs/research/akb-2006-team-a-a3-opening-cafe-fallback-h297.md)。', 'handoff latest batch');
handoff = replaceOnce(handoff, /^- \*\*目前索引總數：\*\*.*$/m,
  '- **目前索引總數：**1,331來源、1,344主張、1,056團體事件、3,904成員候選、420 identities、49 cohort paths、989已核人年（full denominator unknown）、2,586日期事實；matrix 286列／285檢查／269缺口／16局部／1參考／0完整；研究驗證待跑。', 'handoff current totals');
handoff = replaceOnce(handoff, /^- 研究驗證器 `node scripts\/validate-r15-research\.mjs`：.*$/m,
  '- 研究驗證器 `node scripts/validate-r15-research.mjs`：H297後待執行；此器只驗研究索引／矩陣／凍結hash，不驗遊戲可玩性。', 'handoff validator line');
handoff = replaceOnce(handoff, /^- \*\*下一步（依使用者優先次序）\*\*：.*$/m,
  '- **下一步（依使用者優先次序）**：執行指定研究驗證器，然後續查其他日期／作者的A3演後記錄；保持日場與夜場、官方公告與個人路線分開，沒有完整cast就留unknown。', 'handoff next step');
let debug = readText(files.debug);
debug = replaceOnce(debug, /^## 最新研究資料狀態\n/m,
  '## 最新研究資料狀態\n\n- **H297已寫入、驗收待跑**：同一作者月誌的兩篇8/20摘錄保存夜場抽選落選及カフェmonitor後續。個別文章cache miss，無官方票務規則／機率推論。新增2來源／2主張，0成員／人年／日期事實；runtime／存檔／replay／0.11不變。\n', 'DEBUG latest section');
let inventory = readText(files.inventory);
inventory = '### Team A A3初日夜場抽選落選與カフェmonitor路線（H297；S1331–S1332／C1343–C1344）\n\n- 北小金 葵的2006年8月月誌直接可讀兩篇8/20條目摘錄：先排夜場抽選，落選後仍在カフェ看monitor。個別文章cache miss；同一作者的兩篇文章不作獨立互證。09:50／11／11個取消名額／40個追加入場機會均屬作者報告，不是正式規則、容量或機率。新增2文章級來源／2主張，更新A3初日既有group event，0成員／人年／日期事實；research-only，見[H297稿](docs/research/akb-2006-team-a-a3-opening-cafe-fallback-h297.md)。\n\n' + inventory;
let readme = readText(files.readme);
readme = replaceOnce(readme, /^> 研究狀態（2026-11-15）：.*$/m,
  '> 研究狀態（2026-11-15）：R15累積1,331來源、1,344主張、1,056團體事件、3,904成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H297續查2005–2007早期活動與地域／生活階段線索；H281–H291核對お台場冒険王日程與粉絲路線；H292–H296分層保存A3初日觀感、官方預定缺席與票務預告、河西智美單一夜場支援報告。H297新增同一作者兩篇同日月誌摘錄，記夜場抽選落選後轉往カフェmonitor；個別文章cache miss，不推出票務規則或勝率。History matrix 286列（285檢查／269缺口／16局部／1參考／0完整）；指定研究validator待跑。H244–H297均research-only，runtime／存檔／replay／0.11未改。', 'README status line');
readme = replaceOnce(readme, /^研究資料索引更新至2026-11-15，.*$/m,
  '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H239–H297續查2005–2007早期活動、成員範圍、地域與生活階段入口；H281–H291對照お台場冒険王日程與個人路線。H292–H296分層保存A3初日觀感、官方前瞻／票務公告及河西智美的單一夜場支援報告；H297直接讀到同一作者兩篇8/20月誌摘錄：抽選落選後改在カフェ看monitor。個別文章頁cache miss，數字只屬作者單次報告，無勝率／容量推論。累計1,331來源、1,344主張、1,056團體事件、3,904成員候選；989已核人年、2,586日期事實；完整分母unknown。matrix 286列（285檢查／269缺口／16局部／1參考／0完整）；研究驗證待跑。H244–H297仍research-only，runtime／存檔／replay／0.11未改。詳見[H297研究稿](docs/research/akb-2006-team-a-a3-opening-cafe-fallback-h297.md)及[當前交接](CODEX_HANDOFF.md)。', 'README latest-index line');

putJson(files.sources, sources); putJson(files.claims, claims); putJson(files.events, events);
putJson(files.matrix, matrix); putJson(files.summary, summary); putText(files.validator, validator);
putText(reportPath, report); putText(files.progress, progress); putText(files.tasks, tasks);
putText(files.handoff, handoff); putText(files.debug, debug); putText(files.inventory, inventory); putText(files.readme, readme);
console.log(JSON.stringify({ batch: 'H297', sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: 3904, matrix: matrix.counts }, null, 2));
