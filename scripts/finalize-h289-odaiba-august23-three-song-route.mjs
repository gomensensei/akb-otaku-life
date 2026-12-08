import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const base = 'data/research/2026-10-25-akb-milestones';
const files = {
  sources: base + '/sources.json', claims: base + '/claims.json', events: base + '/events.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', report: 'docs/research/akb-2006-odaiba-august23-three-song-route-h289.md',
};
const sid = 'AKB15-S1321';
const cid = 'AKB15-C1332';
const eid = 'akb-2006-odaiba-bouken-oh-august-23-team-k-three-song-fan-route';
const seriesId = 'akb-2006-odaiba-bouken-oh-summer-schedule';
const backupDir = resolve(root, 'output/r15/backups/h289-before-apply');
const backupPaths = [...Object.values(files).filter((path) => path !== files.report), 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md'];

function get(path) { return readFileSync(resolve(root, path), 'utf8'); }
function put(path, value) { writeFileSync(resolve(root, path), value, 'utf8'); }
function getJson(path) { return JSON.parse(get(path)); }
function putJson(path, value) { put(path, JSON.stringify(value, null, 2) + '\n'); }
function replaceOnce(text, pattern, replacement, label) {
  const match = text.match(pattern);
  if (!match) throw new Error('Missing replacement target: ' + label);
  const next = text.replace(pattern, replacement);
  if (next === text) throw new Error('No change for: ' + label);
  return next;
}

const sources = getJson(files.sources), claims = getJson(files.claims), events = getJson(files.events);
const matrix = getJson(files.matrix), summary = getJson(files.summary);
if (sources.length !== 1319 || claims.length !== 1331 || events.length !== 1054 || matrix.counts.rows !== 277 || matrix.counts.checks !== 276 || matrix.counts.gap !== 260 || summary.research_validation?.passed !== 290 || summary.research_validation?.failed !== 0) throw new Error('H289 preflight does not match H288; nothing changed.');
if (sources.some((x) => x.id === sid) || claims.some((x) => x.id === cid) || events.some((x) => x.id === eid) || matrix.rows.some((x) => x.id === 'H289') || get(files.validator).includes("check('H289 records")) throw new Error('H289 identifiers already exist; refusing duplicate write.');
if (!events.some((x) => x.id === seriesId)) throw new Error('Missing Odaiba planned-series event.');

for (const path of backupPaths) {
  const from = resolve(root, path), to = resolve(backupDir, path.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error('Missing file: ' + path);
  if (!existsSync(to)) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); }
}

const newSource = {
  id: sid,
  title: '墨田ペトリ堂：2006-08-23 お台場冒険王Team K觀演與秋葉原往返（月誌搜尋摘錄）',
  url: 'https://petri.tdiary.net/20060823.html',
  published_at: '2006-08-23',
  publication_date_status: 'The archive result and dated post title identify August 23, 2006; the direct page returned cache miss.',
  retrieved_at: '2026-11-07',
  source_level: 'D_contemporaneous_fan_blog_search_index_excerpt',
  observed_via: 'Search result exposes the relevant sections of the dated 2006-08-23 diary. The writer reports carpooling to Odaiba with friends, subjective heat and crowd observations, a Team K mini-live with the three-song sequence ふしだらな夏, Virgin love, 転がる石になれ, then a rock-paper-scissors segment hosted by former member 宇佐美友紀. The writer next returned to Akihabara and obtained a ticket for the Team A evening performance. Direct opening of the original page returned cache miss. This is one attendee’s account, not a complete official cast, weather record or audience measure.',
  content_sensitivity: 'Public event and one fan’s travel/day itinerary; no private personal data retained.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text, photographs or videos copied',
  claims: [cid],
  retrieval_status: 'Search-indexed excerpt contains the dated article and relevant event sections; original article returned cache miss on direct opening. Keep route, crowd and weather descriptions attributed to the author.',
};

const newClaim = {
  id: cid,
  claim: 'AKB48官方お台場冒険王系列公告（既有S1303）把2006-08-23列為預定日期，僅提供14:00–15:00一般窗口，沒有列隊伍或cast。墨田ペトリ堂8月23日同期文章的搜尋摘錄記作者與友人乘車赴お台場，觀看Team K mini-live；作者列出《ふしだらな夏》→《Virgin love》→《転がる石になれ》三曲，之後有宇佐美友紀主持的ジャンケン活動，再回秋葉原購買Team A夜場門票。現場炎熱、觀眾多少及交通安排只屬作者個人記錄；原文未能直讀，沒有官方當日完整名單、票務規則或普遍粉絲路線證據。',
  source_ids: ['AKB15-S1303', sid],
  event_date: '2006-08-23',
  known_since: '2006-08-23',
  valid_from: null,
  valid_to: null,
  date_precision: 'The official notice marks August 23 as a planned series date; the contemporaneous fan archive excerpt is dated August 23 and reports the witnessed performance and its route.',
  verification_status: 'Official series notice confirms only a planned general slot. One dated contemporaneous fan archive excerpt reports the Team K event, three-song sequence, host activity and one author’s itinerary; the original page could not be directly opened. No official as-run roster or full attendance record located.',
  claim_type: '2006_ODAIBA_AUGUST_23_TEAM_K_THREE_SONGS_AND_SINGLE_FAN_DAY_ROUTE',
  module: 'PUBLIC_GROUP_WORK_AND_FAN_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'Public group activity and one attendee’s route; no crowd statistic or private information.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Keep the official planned window distinct from the fan-reported performance. Attribute the three songs, carpool, heat, crowd impression, post-live activity and return trip to this author. Do not infer full cast, weather measurement, entry rules, ticket availability, costs or typical fan behavior. Narrative route ideas remain research-only.',
};

const newEvent = {
  id: eid,
  generation: 2,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-08-23',
  known_since: '2006-08-23',
  kind: 'akb48_odaiba_boukenoh_team_k_three_song_live_single_fan_carpool_and_theater_return',
  source_ids: ['AKB15-S1303', sid],
  claim_ids: [cid],
  verification_status: 'The official series schedule lists August 23 as planned in the general 14:00–15:00 window. One contemporaneous search-index excerpt reports a Team K performance, three songs, a post-live rock-paper-scissors activity and one fan’s route. The original article was unavailable for direct retrieval; no official as-run cast located.',
  actual_attendance: 'One writer reports traveling by carpool with friends, watching the Team K mini-live, then returning to Akihabara and obtaining a Team A evening ticket. Crowd and heat descriptions are personal impressions, not measured conditions.',
  reported_setlist: ['ふしだらな夏', 'Virgin love', '転がる石になれ'],
  playability: 'research_only; a future fictional encounter could make an outdoor live, a friend’s ride and a later theater performance compete for a full free day. A player with work, school, care duties, limited transit or no leave could choose one stop, another interest, or no trip; this is a causal design proposal, not a runtime branch or historical claim about access.',
  scope_note: 'This is a separate August 23 event from the August 22 single-fan entry H288. Songs and the carpool/theater route come from one contemporaneous archive search excerpt whose original post returned cache miss. Do not infer a full member lineup, individual attendance, formal admission rules, fees or objective weather/crowd totals. Adds no member candidates, identities, verified member-years or date-presence facts.',
  status_timeline: [
    { status: 'announced_as_planned', date: '2006-08-23', source_ids: ['AKB15-S1303'], note: 'The official series schedule lists the date in a general 14:00–15:00 window but no date-specific Team or cast.' },
    { status: 'single_fan_archive_reports_live_and_route', date: '2006-08-23', source_ids: [sid], note: 'One same-day diary excerpt reports the live and the author’s round trip; original body unavailable.' },
  ],
  related_event_ids: [seriesId],
};

sources.push(newSource); claims.push(newClaim); events.push(newEvent);
const series = events.find((x) => x.id === seriesId);
series.related_event_ids = [...new Set([...(series.related_event_ids || []), eid])];
matrix.rows.push({
  id: 'H289',
  subject: '2006年8月23日お台場冒険王：Team K三曲公演、同行乘車及劇場往返',
  year_range: '2006-08-23',
  claim_ids: [cid],
  claim_source: files.claims,
  research_status: '官方系列日程列8/23預定日及14:00–15:00一般窗口。同期文章搜尋摘錄報告Team K三曲演出、散場活動及一名作者乘車往返秋葉原；原文cache miss。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '把8/23與8/22分開。官方只證明預定時段；曲目、ジャンケン活動、同行乘車、個人觀演與回劇場皆歸因單一摘錄。不得推定完整cast、成員個人到場、票務規則、費用、客觀天氣／人數或普遍行程。玩法想法research-only，不新增成員／人年資料。',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1303', 'data/research/2026-10-25-akb-milestones/sources.json#' + sid, 'data/research/2026-10-25-akb-milestones/claims.json#' + cid, 'data/research/2026-10-25-akb-milestones/events.json#' + eid, files.report],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds 1 source, 1 claim and 1 group-only event and links the planned series; adds no member candidate, identity, verified member-year or date fact.',
});
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  reference_study_only: matrix.rows.filter((x) => ['not_applicable_reference_study', 'reference_study_only'].includes(x.runtime_status)).length,
  checks: matrix.rows.length - matrix.rows.filter((x) => ['not_applicable_reference_study', 'reference_study_only'].includes(x.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((x) => x.runtime_status === 'full' && x.runtime_verified === true).length,
  partial_mechanism: matrix.rows.filter((x) => x.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((x) => x.runtime_status === 'gap').length,
};

let validatorText = get(files.validator);
for (const [before, after] of [
  ['sources.length === 1319', 'sources.length === 1320'], ['claims.length === 1331', 'claims.length === 1332'], ['groupEvents.length === 1054', 'groupEvents.length === 1055'],
  ['historyMatrix.counts.rows === 277', 'historyMatrix.counts.rows === 278'], ['historyMatrix.counts.checks === 276', 'historyMatrix.counts.checks === 277'], ['historyMatrix.counts.gap === 260', 'historyMatrix.counts.gap === 261'],
  ['sources.length===1319', 'sources.length===1320'], ['claims.length===1331', 'claims.length===1332'], ['groupEvents.length===1054', 'groupEvents.length===1055'],
  ['historyMatrix.counts.rows===277', 'historyMatrix.counts.rows===278'], ['historyMatrix.counts.checks===276', 'historyMatrix.counts.checks===277'], ['historyMatrix.counts.gap===260', 'historyMatrix.counts.gap===261'],
]) validatorText = validatorText.replaceAll(before, after);
if (validatorText.includes('sources.length === 1319') || validatorText.includes('sources.length===1319') || validatorText.includes('historyMatrix.counts.rows === 277') || validatorText.includes('historyMatrix.counts.rows===277')) throw new Error('Cumulative validator totals were not fully advanced.');
const check = [
  "check('H289 keeps the August 23 Team K set and one attendee route separate from the August 22 report', () => {",
  " const source=sources.find(x=>x.id==='AKB15-S1321'), claim=claims.find(x=>x.id==='AKB15-C1332'), event=groupEvents.find(x=>x.id==='akb-2006-odaiba-bouken-oh-august-23-team-k-three-song-fan-route'), row=historyMatrix.rows.find(x=>x.id==='H289');",
  " const series=groupEvents.find(x=>x.id==='akb-2006-odaiba-bouken-oh-summer-schedule'), report=readFileSync(resolve(root,'docs/research/akb-2006-odaiba-august23-three-song-route-h289.md'),'utf8');",
  " requireValue(source?.published_at==='2006-08-23'&&source?.source_level==='D_contemporaneous_fan_blog_search_index_excerpt'&&source?.retrieval_status.includes('cache miss'),'H289 must keep the dated fan source excerpt-only');",
  " requireValue(claim?.source_ids.join('|')==='AKB15-S1303|AKB15-S1321'&&claim?.claim.includes('ふしだらな夏')&&claim?.claim.includes('Virgin love')&&claim?.claim.includes('転がる石になれ'),'H289 must retain the three attributed songs and official schedule boundary');",
  " requireValue(event?.event_date==='2006-08-23'&&event?.member_ids.length===0&&event?.reported_setlist.join('|')==='ふしだらな夏|Virgin love|転がる石になれ'&&event?.status_timeline.length===2&&event?.playability.includes('research_only')&&series?.related_event_ids.includes(event.id),'H289 must separate the event date, one reported route and research-only playability');",
  " requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&historyMatrix.counts.rows===278&&historyMatrix.counts.checks===277&&historyMatrix.counts.gap===261,'H289 must keep matrix totals synchronized and runtime status as gap');",
  " requireValue(coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586&&!memberEvents.some(x=>x.related_event_id===event?.id),'H289 must add no member rows, verified years or date facts');",
  " requireValue(report.includes('原文未能直讀')&&report.includes('一名作者')&&report.includes('research-only')&&report.includes('8月22日'),'H289 report must state source limits, single-author scope and date separation');",
  " requireValue(sources.length===1320&&claims.length===1332&&groupEvents.length===1055&&memberEvents.length===3903,'H289 aggregate corpus totals must synchronize');",
  '});',
].join('\n');
validatorText = replaceOnce(validatorText, /\nconst result = \{/, '\n' + check + '\n\nconst result = {', 'validator insertion point');

const researchRow = '- [x] H289（2026-11-07）：官方お台場冒険王系列公告列8/23為預定日、14:00–15:00一般窗口；墨田ペトリ堂同期文章搜尋摘錄報一名作者與友人乘車赴場，記錄Team K演出《ふしだらな夏》《Virgin love》《転がる石になれ》三曲、宇佐美友紀主持的ジャンケン活動，再返秋葉原買Team A夜場票。原頁cache miss，熱度與人潮只屬作者印象；不推cast／規則／費用。新增1來源／1主張／1團體事件；0成員候選／身份／人年／日期事實。累計1,320／1,332／1,055／3,903／989／2,586；分母unknown；matrix 278／277／261 gap／16 partial／1 reference／0 complete；指定研究validator目標291項。research-only，runtime／存檔／replay／0.11未改。詳見[H289稿](' + files.report + ').';
let progress = get('PROGRESS.md'), tasks = get('TASKS.md');
progress = replaceOnce(progress, /(?=- \[x\] H288（2026-11-07）)/, researchRow + '\n', 'PROGRESS insertion point');
tasks = replaceOnce(tasks, /(?=- \[x\] H288（2026-11-07）)/, researchRow + '\n', 'TASKS insertion point');
let handoff = get('CODEX_HANDOFF.md');
handoff = replaceOnce(handoff, /^- \*\*最新批次：H288.*$/m, '- **最新批次：H289，研究驗收待跑（目標291項）。**8/23官方系列日程只有一般預定時段；同期墨田ペトリ堂搜尋摘錄記Team K三曲演出及一人乘車往返劇場，原文cache miss。H288的8/22日記另存，沒有合併日期；新增1來源／1主張／1團體事件，0成員／身份／人年／日期事實。累計1,320／1,332／1,055／3,903／989／2,586，分母unknown；matrix 278／277／261 gap／16 partial／1 reference／0 complete。research-only，runtime／存檔／replay／0.11不變。詳見[H289稿](' + files.report + ').');
handoff = replaceOnce(handoff, /^- \*\*下一步（依使用者優先次序）\*\*.*$/m, '- **下一步（依使用者優先次序）**：核對8月21日お台場冒険王預定場次是否有同期實況；保留劇場與戶外活動分開，沒有來源時不補Team或cast。');
let debug = get('DEBUG_HANDOFF.md');
debug = replaceOnce(debug, /(?=- \*\*H288研究驗收)/, '- **H289研究驗收待跑（目標291項）**：8/23官方系列公告只列一般預定窗口；單一同期搜尋摘錄報Team K三曲、同伴乘車與秋葉原夜場回程，原文cache miss。group-only／research-only，無成員或人年新增。\n\n', 'DEBUG insertion point');
let inventory = get('SOURCE_INVENTORY.md');
const inventorySection = '### お台場冒険王2006 8月23日Team K三曲演出與劇場往返（H289；S1321／C1332）\n\n- 官方系列日程（既有S1303）列8/23預定14:00–15:00一般窗口；墨田ペトリ堂同期文章搜尋摘錄報一位作者與友人乘車赴場，Team K演出三曲，之後有ジャンケン活動、返秋葉原買Team A夜場票。原文cache miss，熱度／人潮皆為個人印象。\n- 與H288的8/22單人觀演分日保存；不補完整cast、票務、費用或普遍參與路線。新增1來源／1主張／1group-only事件，0成員候選／人年／日期事實，research-only；見[H289稿](' + files.report + ').\n\n';
inventory = replaceOnce(inventory, /(?=^### お台場冒険王2006 8月22日Team K單一觀眾與同行路線（H288)/m, inventorySection, 'SOURCE_INVENTORY insertion point');

const statusLine = '> 研究狀態（2026-11-07）：R15累積1,320來源、1,332主張、1,055團體事件、3,903成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H289續查2005–2007早期活動與地域／生活階段線索；H281–H289核對お台場冒険王日程、攝影許可、前日異動、劇場／台場路線、酷熱退出、雨天取消及8/22、8/23兩種同行／交通路線。History matrix 278列（277檢查／261缺口／16局部／1參考／0完整）；指定研究validator目標291項。H244–H289均research-only，runtime／存檔／replay／0.11未改。';
let readme = get('README.md');
readme = replaceOnce(readme, /^> 研究狀態（2026-11-07）：.*$/m, statusLine, 'README status');
const indexLine = '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H289續查2005–2007早期活動、成員範圍、地域與生活階段入口；H274交叉核對早期甄選／排練／典禮人數，H275–H280記錄匿名成人式回顧、2007年FC活動與Team K粉絲路徑；H281–H289對照お台場冒険王官方日程、攝影許可、活動日異動、劇場／台場路線、酷熱退出、8/12雨天取消、8/22同行看フットサル及8/23三曲場次往返。H289新增一份同期搜尋摘錄、1主張、1團體事件，無成員／人年／日期事實；完整人年分母unknown。History matrix 278列（277檢查／261缺口／16局部／1參考／0完整）；指定研究驗證器目標291項。H244–H289仍research-only，runtime／存檔／replay／0.11未改。詳見[H289研究稿](' + files.report + ')及[當前交接](CODEX_HANDOFF.md)。';
readme = replaceOnce(readme, /^研究資料索引更新至2026-11-07，.*$/m, indexLine, 'README index');

const batchNote = 'H289: Official Odaiba series notice lists August 23 as planned in a general 14:00–15:00 window. One contemporaneous archive excerpt reports a Team K three-song live, a post-live activity and one fan’s carpool/return-to-Akihabara route; original article returned cache miss. Adds 1 source, 1 claim and 1 group-only event; no member candidates, identities, verified member-years or date facts. Research-only.';
Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, early_group_event_research_rows: events.length,
  member_event_candidates: 3903, early_member_event_candidates: 3903,
  latest_research_batch: 'H289', latest_research_batch_note: batchNote, latest_batch: batchNote, latest: batchNote, latest_batch_note: batchNote,
  latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_new_member_years_added: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [],
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_reference_only: matrix.counts.reference_study_only,
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 1, group_events_updated: 1, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 },
  h289_sources_added: 1, h289_claims_added: 1, h289_group_events_added: 1, h289_member_event_candidates_added: 0, h289_new_member_years_added: 0, h289_runtime_changed: false,
});

putJson(files.sources, sources); putJson(files.claims, claims); putJson(files.events, events); putJson(files.matrix, matrix); putJson(files.summary, summary);
put(files.validator, validatorText); put(files.report, [
  '# H289 — お台場冒険王 2006年8月23日：Team K三曲演出與秋葉原往返', '',
  '## 研究結論', '',
  'AKB48官方系列公告（既有S1303）將8月23日列為預定日，只有14:00–15:00的一般窗口，沒有列當日Team或cast。墨田ペトリ堂的同期8月23日日記搜尋摘錄記錄一名作者與友人乘車赴お台場，報Team K演出《ふしだらな夏》→《Virgin love》→《転がる石になれ》三曲，散場後有宇佐美友紀主持的ジャンケン活動；作者之後返回秋葉原並購買Team A夜場門票。', '',
  '原文未能直讀（直接開啟回傳cache miss），因此以上只作一名作者的個人記錄。其對炎熱和現場人數的描述是主觀印象，不是氣象資料或觀眾統計。沒有建立完整出演名單或成員個人到場資料。', '',
  '## 可供玩法研究的方向', '',
  '這名作者的一日行程把友人交通安排、戶外舞台、散場後活動和秋葉原劇場串在同一天。未來原創遭遇可以讓玩家在工作／上學／照顧責任、交通方式與休息時間之間取捨：可能只去其中一站、與朋友同行、選擇其他興趣或不出門。這些只是因果設計提案，不是已接入runtime的玩法，也不表示歷史參加者都走同一路線。', '',
  '## 未知與限制', '',
  '- 官方日程不列8月23日Team或出演名單；現有Team K與三曲資料來自一篇同期搜尋摘錄。',
  '- 沒有可用的完整原文、正式票務規則、入場費、交通成本或天氣測量。',
  '- 8月23日與H288的8月22日個人記錄分開保存。',
  '- 不新增成員候選、身份、人年或日期存在事實；完整分母仍unknown。',
  '- runtime、存檔、replay及0.11凍結檔未改；本批research-only。', '',
  '## 來源', '',
  '- AKB48官方系列公告（既有S1303）：https://ameblo.jp/akihabara48/entry-10014603897.html',
  '- 墨田ペトリ堂 2006-08-23 月誌條目搜尋摘錄：https://petri.tdiary.net/20060823.html', '',
  '指定R15研究資料驗收尚待本批新增檢查後執行。', '',
].join('\n'));
put('PROGRESS.md', progress); put('TASKS.md', tasks); put('CODEX_HANDOFF.md', handoff); put('DEBUG_HANDOFF.md', debug); put('SOURCE_INVENTORY.md', inventory); put('README.md', readme);

function runValidator() {
  const run = spawnSync('node', ['scripts/validate-r15-research.mjs'], { cwd: root, encoding: 'utf8' });
  if (run.status !== 0) { console.error(run.stdout); console.error(run.stderr); throw new Error('Specified R15 research validator failed.'); }
  const result = getJson('output/r15/research-validation.json');
  if (result.passed !== 291 || result.failed !== 0) throw new Error('Expected 291/291 PASS; got ' + result.passed + '/' + (result.passed + result.failed) + '.');
  return result;
}
let validation = runValidator();
const finalReport = get(files.report).replace('指定R15研究資料驗收尚待本批新增檢查後執行。', '指定R15研究資料驗收：291/291 PASS，0 FAIL；只驗研究索引與凍結狀態，不代表runtime或browser實玩。');
put(files.report, finalReport);
for (const path of ['PROGRESS.md', 'TASKS.md']) put(path, get(path).replace(/(^- \[x\] H289（2026-11-07）.*)指定研究validator目標291項(.*$)/m, '$1指定研究validator 291/291 PASS$2'));
put('CODEX_HANDOFF.md', get('CODEX_HANDOFF.md').replace(/^- \*\*最新批次：H289，研究驗收待跑（目標291項）。\*\*.*$/m, '- **最新批次：H289，研究驗收291/291 PASS。**8/23官方系列日程只有一般預定時段；同期墨田ペトリ堂搜尋摘錄記Team K三曲演出及一人乘車往返劇場，原文cache miss。H288的8/22日記另存，沒有合併日期；新增1來源／1主張／1團體事件，0成員／身份／人年／日期事實。累計1,320／1,332／1,055／3,903／989／2,586，分母unknown；matrix 278／277／261 gap／16 partial／1 reference／0 complete。research-only，runtime／存檔／replay／0.11不變。詳見[H289稿](docs/research/akb-2006-odaiba-august23-three-song-route-h289.md).'));
put('DEBUG_HANDOFF.md', get('DEBUG_HANDOFF.md').replace(/^- \*\*H289研究驗收待跑（目標291項）\*\*.*$/m, '- **H289研究驗收291/291 PASS**：8/23官方系列公告只有一般預定窗口；單一同期搜尋摘錄報Team K三曲、同伴乘車與秋葉原夜場回程，原文cache miss。group-only／research-only，無成員或人年新增；runtime／存檔／replay／0.11不變。'));
put('README.md', get('README.md').replaceAll('指定研究validator目標291項', '指定研究validator 291/291 PASS').replaceAll('指定研究驗證器目標291項', '指定研究驗證器291/291 PASS'));
validation = runValidator();
const finalSummary = getJson(files.summary);
finalSummary.research_validation_passed = validation.passed;
finalSummary.research_validation_failed = 0;
finalSummary.research_validation_note = '291/291 PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.';
finalSummary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 291, failed: 0, artifact: 'output/r15/research-validation.json' };
putJson(files.summary, finalSummary);
console.log(JSON.stringify({ batch: 'H289', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: 3903, known_member_years: 989, date_facts: 2586, matrix: matrix.counts, validator: '291/291 PASS' }, null, 2));
