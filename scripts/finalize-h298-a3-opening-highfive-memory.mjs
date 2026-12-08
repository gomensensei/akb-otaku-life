import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd(), repo = 'akb_otaku_life_spec';
const base = `${repo}/data/research/2026-10-25-akb-milestones`;
const sourceId = 'AKB15-S1333', claimId = 'AKB15-C1345';
const eventId = 'akb-2006-team-a-a3-who-is-for-someone-opening';
const reportPath = `${repo}/docs/research/akb-2006-a3-opening-highfive-fan-memory-h298.md`;
const files = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`,
  matrix: `${repo}/config/qa/history-interaction-matrix.json`, summary: `${repo}/output/r15-summary.json`,
  validator: `${repo}/scripts/validate-r15-research.mjs`, progress: `${repo}/PROGRESS.md`,
  tasks: `${repo}/TASKS.md`, handoff: `${repo}/CODEX_HANDOFF.md`, debug: `${repo}/DEBUG_HANDOFF.md`,
  inventory: `${repo}/SOURCE_INVENTORY.md`, readme: `${repo}/README.md`,
};
const backupDir = resolve(root, `${repo}/output/r15/backups/h298-before-apply`);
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
const event = events.find(row => row.id === eventId), official = sources.find(row => row.id === 'AKB15-S533');
if (sources.length !== 1331 || claims.length !== 1344 || events.length !== 1056 || matrix.counts.rows !== 286 || matrix.counts.checks !== 285 || matrix.counts.gap !== 269 || summary.latest_research_batch !== 'H297') {
  throw new Error('H298 preflight must match the validated H297 corpus; no writes made.');
}
if (!event || !official || sources.some(row => row.id === sourceId) || claims.some(row => row.id === claimId) || matrix.rows.some(row => row.id === 'H298') || existsSync(resolve(root, reportPath))) {
  throw new Error('H298 artifact already exists or source/event is missing; refusing duplicate write.');
}
for (const p of [...Object.values(files), reportPath]) {
  if (p === reportPath) continue;
  const from = resolve(root, p), to = resolve(backupDir, p.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error(`Missing backup input ${p}`);
  if (!existsSync(to)) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); }
}

official.current_official_url = 'https://www.akb48.co.jp/about/chronicle/';
official.current_retrieval_status = 'The canonical official chronicle was directly opened on 2026-11-15 and displays the 2006-08-20 A3 opening, post-show 13:00 high-five, 18:00 finger-stamp event, and major-debut announcement. The earlier year-query URL recorded below returned 404; original publication/update date remains unknown.';
official.retrieval_history = [
  ...(official.retrieval_history || []),
  { retrieved_at: '2026-11-15', url: official.current_official_url, status: 'directly_opened', observed: 'Official chronicle directly lists the Aug. 20 A3 opening and the two distinct post-show formats.' },
];
official.observed_via += ' On 2026-11-15, the current canonical official chronicle page was directly opened and displayed the same Aug. 20 entry; the older year-query URL remains a 404 retrieval record. Publication/update date is still unknown.';
official.source_level = 'A_official_group_chronicle_direct_and_prior_index_excerpt_only';

sources.push({
  id: sourceId,
  title: 'AKB48とパティシエ見習い日記：2006-08-20 Team A A3初日と全員ハイタッチの個人感想（月誌搜尋摘錄）',
  url: 'https://plaza.rakuten.co.jp/todasan/backnumber/200608/',
  published_at: '2006-08-20',
  publication_date_status: 'The indexed monthly archive dates the personal entry Aug. 20, 2006; the individual entry could not be directly opened.',
  retrieved_at: '2026-11-15', source_level: 'D_contemporaneous_fan_blog_archive_search_excerpt',
  observed_via: 'A search-indexed excerpt of the author’s Aug. 20 entry says an unexpected post-performance high-five with Team A made the close live encounter feel moving to the writer; the same excerpt notes 前田敦子 was absent. The snippet does not identify a complete as-run cast, establish that every attendee joined, or represent other fans. Direct page/archive retrieval in this review returned cache miss; retain as one attributed fan memory.',
  content_sensitivity: 'One public personal reaction; no universal fan response inferred.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text or images copied',
  claims: [claimId],
  retrieval_status: 'Search result exposes the dated archive excerpt; direct opening of the monthly archive and individual post returned cache miss. Index excerpt only; no full article retrieved.',
});

claims.push({
  id: claimId,
  claim: 'AKB48とパティシエ見習い日記的2006-08-20搜尋索引摘錄記錄作者在Team A A3初日遇到預料之外的全員ハイタッチ，並表示近距離見到成員令其感動，也為前田敦子不在場而感到可惜。AKB官方クロニクル現行頁另直接確認當日13時公演後安排全員ハイタッチ；官方資料能核對活動形式，不會把作者的20人描述升格為完整當日cast或把個人感受推廣至所有觀眾。',
  source_ids: [sourceId, 'AKB15-S533'], event_date: '2006-08-20', known_since: '2006-08-20', valid_from: null, valid_to: null,
  date_precision: 'The fan archive index dates the entry Aug. 20, 2006; the official chronicle places the high-five after the 13:00 performance.',
  verification_status: 'The official chronicle directly confirms the event format and schedule; the emotional reaction and Maeda-absence observation remain one fan-index excerpt. Original fan article unavailable.',
  claim_type: '2006_A3_DAY_OPENING_SINGLE_FAN_HIGHFIVE_MEMORY',
  module: 'PUBLIC_GROUP_WORK_AND_FAN_MEMORY', sensitivity: 'normal',
  content_sensitivity: 'Attributed public fan memory and official event-format record; no member speech or consensus inferred.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Keep the fan’s surprise, emotion and Maeda-absence observation attributed to one author. Distinguish the official post-show high-five from a handshake; do not infer a complete lineup, individual member interaction, or universal fan response.',
});
addUnique(event, 'source_ids', [sourceId]);
addUnique(event, 'claim_ids', [claimId]);
event.scope_note += ' H298 adds a single archive-index fan memory of the 13:00 post-show high-five and the writer’s personal reaction to 前田敦子 being absent. The current official chronicle page directly confirms the high-five format, but not the fan’s feelings, every attendee’s participation, or an as-run named cast. Treat high-five and handshake as different formats.';

const row = {
  id: 'H298', subject: '2006年8月20日Team A A3初日：一位粉絲對全員ハイタッチ與前田缺席的回憶', year_range: '2006-08-20',
  claim_ids: [claimId], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '一則2006-08-20粉絲月誌搜尋摘錄記作者對近距離ハイタッチ感到感動，並惋惜前田敦子不在場；原文cache miss。現行AKB官方クロニクル可直接核對13時公演後的全員ハイタッチ安排，但不能核實個人反應或完整演出名單。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '官方當日記錄將13時公演後ハイタッチ與18時公演後指スタンプ分開；不得寫成握手會。粉絲的感動、前田缺席觀察和「20人」描述均維持為單一作者的索引摘錄，不代表全體觀眾或完整cast。玩法可呈現「事前未知的活動形式、近距離相遇、推不在場的遺憾」等原創玩家感受，並保留缺席／略過／事後才得知路線；未接runtime。本批新增一個fan source與claim、更新一筆官方來源的現行直讀狀態，無新group event row、member candidate、人年或日期事實。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceId}`,
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S533',
    `data/research/2026-10-25-akb-milestones/claims.json#${claimId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    'docs/research/akb-2006-a3-opening-highfive-fan-memory-h298.md',
  ], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds one attributable fan-memory claim and one source; refreshes an existing official source retrieval record. No new group-event or member/year/date rows; research-only.',
};
matrix.rows.push(row); matrix.date = '2026-11-15';
matrix.counts.rows = 287; matrix.counts.checks = 286; matrix.counts.gap = 270;

let validator = readText(files.validator);
validator = validator.replaceAll('sources.length === 1331', 'sources.length === 1332').replaceAll('sources.length===1331', 'sources.length===1332');
validator = validator.replaceAll('claims.length === 1344', 'claims.length === 1345').replaceAll('claims.length===1344', 'claims.length===1345');
validator = validator.replaceAll('historyMatrix.counts.rows === 286', 'historyMatrix.counts.rows === 287').replaceAll('historyMatrix.counts.rows===286', 'historyMatrix.counts.rows===287');
validator = validator.replaceAll('historyMatrix.counts.checks === 285', 'historyMatrix.counts.checks === 286').replaceAll('historyMatrix.counts.checks===285', 'historyMatrix.counts.checks===286');
validator = validator.replaceAll('historyMatrix.counts.gap === 269', 'historyMatrix.counts.gap === 270').replaceAll('historyMatrix.counts.gap===269', 'historyMatrix.counts.gap===270');
const check = `\ncheck('H298 separates the official A3 high-five format from one fan’s memory', () => {\n const fan=sources.find(x=>x.id==='${sourceId}'), official=sources.find(x=>x.id==='AKB15-S533'), claim=claims.find(x=>x.id==='${claimId}'), event=groupEvents.find(x=>x.id==='${eventId}'), highfive=groupEvents.find(x=>x.id==='akb-2006-a3-opening-show-high-five'), row=historyMatrix.rows.find(x=>x.id==='H298');\n const report=readFileSync(resolve(root,'docs/research/akb-2006-a3-opening-highfive-fan-memory-h298.md'),'utf8');\n requireValue(fan?.published_at==='2006-08-20'&&fan?.source_level.includes('search_excerpt')&&fan?.retrieval_status.includes('cache miss')&&fan?.observed_via.includes('前田敦子'),'H298 fan memory must remain a dated, blocked-original excerpt');\n requireValue(official?.current_official_url==='https://www.akb48.co.jp/about/chronicle/'&&official?.current_retrieval_status.includes('directly opened')&&official?.observed_via.includes('404'),'H298 must preserve both the current direct read and older index URL limitation');\n requireValue(claim?.source_ids.includes('${sourceId}')&&claim?.source_ids.includes('AKB15-S533')&&claim?.claim.includes('不會把作者的20人描述升格為完整當日cast')&&claim?.content_review_status.includes('Distinguish the official post-show high-five from a handshake'),'H298 must separate verified event format from personal reaction and lineup');\n requireValue(event?.source_ids.includes('${sourceId}')&&event?.member_ids.length===0&&highfive?.event_date.includes('13:00')&&row?.runtime_status==='gap'&&row?.runtime_verified===false,'H298 remains group-only and research-only');\n requireValue(historyMatrix.counts.rows===287&&historyMatrix.counts.checks===286&&historyMatrix.counts.gap===270&&sources.length===1332&&claims.length===1345&&groupEvents.length===1056&&memberEvents.length===3904,'H298 aggregate corpus and matrix totals must synchronize');\n requireValue(coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H298 adds no member-year or date fact');\n requireValue(report.includes('handshake')&&report.includes('一位作者')&&report.includes('research-only'),'H298 report must distinguish high-five and mark research-only status');\n});\n`;
validator = replaceOnce(validator, /\nconst result = \{/m, `${check}const result = {`, 'validator insertion point');

Object.assign(summary, {
  date: '2026-11-15', sources: sources.length, claims: claims.length,
  group_event_research_rows: events.length, early_group_event_research_rows: events.length,
  member_event_candidates: 3904, early_member_event_candidates: 3904,
  latest_research_batch: 'H298', latest: 'H298', latest_batch: 'H298',
  latest_research_batch_note: 'H298: A 2006-08-20 fan archive excerpt recalls one author’s surprise and personal reaction to the A3 opening high-five, including regret that 前田敦子 was absent. The fan page remains unavailable; the current official chronicle directly confirms the 13:00 post-show high-five format. Adds one fan source/claim and refreshes the retrieval record for an existing official source; no cast, member, year or date fact added. Research-only.',
  latest_batch_note: 'One fan’s surprise at the post-show high-five; their feelings and Maeda absence remain attributed.',
  latest_batch_sources_added: 1, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 0, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0,
  latest_batch_new_member_years_added: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [],
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gap: matrix.counts.gap,
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 },
  h298_sources_added: 1, h298_claims_added: 1, h298_group_events_added: 0, h298_existing_group_events_updated: 1,
  h298_member_event_candidates_added: 0, h298_new_member_years_added: 0, h298_runtime_changed: false,
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: 0, failed: 0, artifact: 'output/r15/research-validation.json' },
});

const report = `# H298 — A3初日13時公演後ハイタッチ的一位粉絲回憶\n\n## 研究結論\n\nAKB48公式クロニクル現行頁直接列出2006年8月20日Team A 3rd Stage「誰かのために」初日、13時公演後全員ハイタッチ、18時公演後指スタンプ，以及メジャーデビュー公告。8月20日條目原始發表／更新日期未知；之前保存的舊year-query網址曾404，本次另直接開啟官方現行chronicle頁核對。\n\n楽天ブログ「AKB48とパティシエ見習い日記」的搜尋索引摘錄標示同日，作者回憶預料之外的ハイタッチ，說近距離看見Team A令自己感動，並惋惜前田敦子不在場。原文頁與archive今次cache miss，所以只有一位作者的搜尋摘錄；作者提及的「Team A 20名」不作完整當日cast或所有人實際參加證明。\n\n活動形式要保持準確：官方記錄是ハイタッチ，唔係握手會；晚上另有指スタンプ。個人驚喜、感動或推不在場的遺憾，都是作者主觀記憶，不代表粉絲共識。H294預告與本篇觀察可分層並列，但只依目前來源不建立完整演出名單。\n\n玩法研究方向：若玩家實際選中13時公演，可以寫「演出完結後才發現還有近距離ハイタッチ」；未能到場者可先得知官方公告、收到友人描述、錯過或多年後回看。玩家對推未出席的感受屬虛構個人反應，沒有必然憤怒／消費／告白路線。本批research-only，未實作事件流程。\n\n## 索引變更\n\n- 新增S1333及C1345；官方chronicle來源S533新增2026-11-15現行頁直讀紀錄，不另建重複官方身份。\n- 更新既有A3 opening group event；新增0團體event row、成員候選、身份、人年或日期事實。\n- matrix新增H298研究缺口；runtime／存檔／replay／0.11 frozen snapshot不變。\n\n## 來源與限制\n\n- [AKB48 Official Chronicle](https://www.akb48.co.jp/about/chronicle/)（直接確認13時high-five、18時finger-stamp；原始刊出時間unknown）\n- [AKB48とパティシエ見習い日記：2006年8月archive](https://plaza.rakuten.co.jp/todasan/backnumber/200608/)（索引摘錄；文章與月誌今次直讀cache miss）\n- [H294：前田敦子初日前缺席預告](akb-2006-team-a-a3-official-preopening-schedule-h294.md)（官方預定安排，不等於本人的演後名單）\n\n驗收：research-only；指定R15研究驗證器在本批完成後執行，研究資料不等於已實玩。high-five與handshake不混用。\n`;

let progress = readText(files.progress);
const batch = '- [x] H298（2026-11-15）：楽天ブログ索引摘錄保存一位粉絲對A3初日近距離ハイタッチ的驚喜／感動，以及前田敦子不在場的惋惜；原文與月誌今次cache miss。官方クロニクル現行頁直讀核對13時後全員ハイタッチ、18時另有指スタンプ；官方高觸不是握手會，個人情緒不代表粉絲共識。新增1粉絲來源／1主張，並更新S533現行直讀紀錄；更新既有group event，0新event row／成員候選／人年／日期事實。總數1,332／1,345／1,056／3,904／989／2,586；分母unknown；matrix 287／286／270 gap／16 partial／1 reference／0 complete；研究validator待執行。research-only，runtime／存檔／replay／0.11未改。詳見[H298稿](docs/research/akb-2006-a3-opening-highfive-fan-memory-h298.md)。';
progress = replaceOnce(progress, /^(- \[x\] H297（2026-11-15）.*)$/m, `${batch}\n$1`, 'PROGRESS H297 line');
let tasks = readText(files.tasks);
tasks = replaceOnce(tasks, /^(- \[x\] H297（2026-11-15）.*)$/m, `${batch}\n$1`, 'TASKS H297 line');
let handoff = readText(files.handoff);
handoff = replaceOnce(handoff, /^- \*\*最新批次：H297，研究驗收299\/299 PASS。\*\*.*$/m,
  '- **最新批次：H298，研究驗收待跑。**官方現行chronicle直讀核對A3初日13時後全員ハイタッチ、18時另有指スタンプ；楽天博客索引另保存一位作者的驚喜／感動與前田缺席惋惜，原文cache miss。ハイタッチ不是握手會；作者個人反應不代表共識。新增1粉絲來源／1主張，刷新S533官方來源直讀狀態；0新事件列／成員／人年／日期事實。總數1,332／1,345／1,056／3,904／989／2,586，matrix 287／286／270 gap／16局部／1參考／0完整，分母unknown。research-only；詳見[H298稿](docs/research/akb-2006-a3-opening-highfive-fan-memory-h298.md)。', 'handoff latest batch');
handoff = replaceOnce(handoff, /^- \*\*目前索引總數：\*\*.*$/m,
  '- **目前索引總數：**1,332來源、1,345主張、1,056團體事件、3,904成員候選、420 identities、49 cohort paths、989已核人年（full denominator unknown）、2,586日期事實；matrix 287列／286檢查／270缺口／16局部／1參考／0完整；研究驗證待跑。', 'handoff totals');
handoff = replaceOnce(handoff, /^- 研究驗證器 `node scripts\/validate-r15-research\.mjs`：.*$/m,
  '- 研究驗證器 `node scripts/validate-r15-research.mjs`：H298後待執行；只驗研究索引／矩陣／凍結hash，不驗遊戲可玩性。', 'handoff validator');
handoff = replaceOnce(handoff, /^- \*\*下一步（依使用者優先次序）\*\*：.*$/m,
  '- **下一步（依使用者優先次序）**：執行指定研究驗證器，然後轉查下一個2006–2007可追溯活動或成員公開工作；不以單一作者記憶作群體共識或完整cast。', 'handoff next step');
let debug = readText(files.debug);
debug = replaceOnce(debug, /^## 最新研究資料狀態\n/m,
  '## 最新研究資料狀態\n\n- **H298已寫入、驗收待跑**：官方現行chronicle已直讀；另保存一位粉絲對13時A3初日ハイタッチ的索引回憶。原文cache miss，個人感受不作群體共識。新增1粉絲source／claim，官方S533新增現行頁retrieval record，0成員／人年／日期事實；runtime／存檔／replay／0.11不變。\n', 'DEBUG latest section');
let inventory = readText(files.inventory);
inventory = '### A3初日13時後ハイタッチ的一位粉絲回憶（H298；S1333／C1345，官方S533更新直讀）\n\n- 官方chronicle現行頁可直接讀到13時演出後全員ハイタッチ、18時演出後指スタンプ；原始刊出日期unknown。楽天博客搜尋摘錄記一位作者感到驚喜／感動及惋惜前田敦子不在場，原文與archive cache miss。官方高觸不是握手會；單一記憶不代表觀眾共識。新增1粉絲來源／claim，更新S533 official source retrieval history及既有group event；0新增event/member/year/date rows，research-only。見[H298稿](docs/research/akb-2006-a3-opening-highfive-fan-memory-h298.md)。\n\n' + inventory;
let readme = readText(files.readme);
readme = replaceOnce(readme, /^> 研究狀態（2026-11-15）：.*$/m,
  '> 研究狀態（2026-11-15）：R15累積1,332來源、1,345主張、1,056團體事件、3,904成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H298續查2005–2007早期活動與地域／生活階段線索；H281–H291核對お台場冒険王日程與粉絲路線；H292–H297分層保存A3初日觀感、票務預告、河西支援與抽選落選後的カフェ路線；H298由官方現行chronicle確認13時後ハイタッチ、另存一位粉絲的感受與前田缺席惋惜（原文cache miss）。ハイタッチ與握手會分開；個人情緒不代表共識。History matrix 287列（286檢查／270缺口／16局部／1參考／0完整）；指定研究validator待跑。H244–H298均research-only，runtime／存檔／replay／0.11未改。', 'README status line');
readme = replaceOnce(readme, /^研究資料索引更新至2026-11-15，.*$/m,
  '研究資料索引更新至2026-11-15，歷史事件資料截止2026-10-23。H239–H298續查2005–2007早期活動、成員範圍、地域與生活階段入口；H281–H291對照お台場冒険王日程與個人路線；H292–H297分層保存A3初日觀感、官方預告與不同粉絲路線。H298直接讀取現行官方chronicle，核對13時演後ハイタッチ及18時指スタンプ；一位楽天博客作者的驚喜／感動與前田缺席惋惜僅為搜尋摘錄，原文cache miss。ハイタッチ非握手會，主觀反應不推廣至所有人。累計1,332來源、1,345主張、1,056團體事件、3,904成員候選；989已核人年、2,586日期事實；完整分母unknown。matrix 287列（286檢查／270缺口／16局部／1參考／0完整）；研究驗證待跑。H244–H298仍research-only，runtime／存檔／replay／0.11未改。詳見[H298研究稿](docs/research/akb-2006-a3-opening-highfive-fan-memory-h298.md)及[當前交接](CODEX_HANDOFF.md)。', 'README latest index line');

putJson(files.sources, sources); putJson(files.claims, claims); putJson(files.events, events);
putJson(files.matrix, matrix); putJson(files.summary, summary); putText(files.validator, validator);
putText(reportPath, report); putText(files.progress, progress); putText(files.tasks, tasks);
putText(files.handoff, handoff); putText(files.debug, debug); putText(files.inventory, inventory); putText(files.readme, readme);
console.log(JSON.stringify({ batch: 'H298', sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: 3904, matrix: matrix.counts }, null, 2));
