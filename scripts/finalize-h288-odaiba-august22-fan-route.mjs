import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const base = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: base + '/sources.json',
  claims: base + '/claims.json',
  events: base + '/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2006-odaiba-august22-single-fan-route-h288.md',
};
const sourceId = 'AKB15-S1320';
const claimId = 'AKB15-C1331';
const eventId = 'akb-2006-odaiba-bouken-oh-august-22-team-k-single-fan-route';
const scheduleId = 'akb-2006-odaiba-bouken-oh-summer-schedule';
const backupDir = resolve(root, 'output/r15/backups/h288-before-apply');
const backupFiles = [...Object.values(paths).filter((path) => path !== paths.report), 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md'];

function readJson(path) { return JSON.parse(readFileSync(resolve(root, path), 'utf8')); }
function writeJson(path, value) { writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8'); }
function read(path) { return readFileSync(resolve(root, path), 'utf8'); }
function write(path, value) { writeFileSync(resolve(root, path), value, 'utf8'); }
function replaceExactlyOnce(text, oldText, newText, label) {
  const count = text.split(oldText).length - 1;
  if (count !== 1) throw new Error(label + ': expected one occurrence, got ' + count);
  return text.replace(oldText, newText);
}
function replaceLineOnce(path, pattern, replacement) {
  const original = read(path);
  const next = original.replace(pattern, replacement);
  if (next === original) throw new Error('Could not update ' + path);
  write(path, next);
}

const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
const validator = read(paths.validator);
if (sources.length !== 1318 || claims.length !== 1330 || events.length !== 1053 || matrix.counts.rows !== 276 || matrix.counts.checks !== 275 || matrix.counts.gap !== 259 || summary.research_validation?.passed !== 289 || summary.research_validation?.failed !== 0) {
  throw new Error('H288 preflight totals do not match completed H287; nothing changed.');
}
if (sources.some((row) => row.id === sourceId) || claims.some((row) => row.id === claimId) || events.some((row) => row.id === eventId) || matrix.rows.some((row) => row.id === 'H288') || validator.includes("check('H288 records")) {
  throw new Error('H288 identifiers already exist; refusing duplicate or overwrite.');
}
if (!events.some((row) => row.id === scheduleId) || !sources.some((row) => row.id === 'AKB15-S1303')) throw new Error('Official planned-series context is missing.');

for (const file of backupFiles) {
  const from = resolve(root, file);
  const to = resolve(backupDir, file.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error('Missing required file: ' + file);
  if (!existsSync(to)) {
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(from, to);
  }
}

const newSource = {
  id: sourceId,
  title: 'うみのひの日記：2006-08-22 お台場冒険王 Team Kミニライブ（月誌検索摘錄）',
  url: 'https://uminohi.hatenadiary.org/archive/2006/08',
  published_at: '2006-08-22',
  publication_date_status: 'The monthly archive search excerpt labels this entry 2006-08-22; the original archive body returned cache miss on direct opening.',
  retrieved_at: '2026-11-07',
  source_level: 'D_contemporaneous_fan_blog_search_index_excerpt',
  observed_via: 'Search-index excerpt for the August archive shows a dated entry titled AKB48 mini-live at Odaiba Bouken-oh, 1F special stage, 14:30. The entry labels the activity AKB48 Team K. The author reports watching from beyond the far lower-stage-side end of the front row without camera equipment, then accompanying a friend to Gatas Cafe and watching several futsal matches. This is one author’s personal route and is not an official cast list, access rule, or general fan pattern.',
  content_sensitivity: 'One public fan account of event attendance and a companion’s adjacent leisure activity; no sensitive personal details retained.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text, photographs or videos copied',
  claims: [claimId],
  retrieval_status: 'Search-indexed archive excerpt directly observed; original monthly archive returned cache miss. Treat as one attributed attendee account, not a directly opened full post.',
};

const newClaim = {
  id: claimId,
  claim: 'AKB48官方お台場冒険王系列公告（既有來源S1303）將2006-08-22列為預定活動日期，僅提供14:00–15:00一般時段且沒有列隊伍或出演者。うみのひの日記的同日archive搜尋摘錄則把一場14:30、1F特設ステージ的ミニライブ標作AKB48 Team K；作者自述在最前列舞台端以外、靠下手一側觀演，沒有帶攝影器材，結束後陪朋友去ガッタスカフェ並看了數場フットサル。這是單一觀眾的個人行程；原文未能直讀，沒有官方當日出演名單、入場規則、費用或一般觀眾行為證據。',
  source_ids: ['AKB15-S1303', sourceId],
  event_date: '2006-08-22',
  known_since: '2006-08-22',
  valid_from: null,
  valid_to: null,
  date_precision: 'The official source supplies a planned date and general time window; the dated fan archive excerpt supplies 14:30 and an observed Team K event. Original fan post was not directly retrieved.',
  verification_status: 'Official source confirms only that August 22 was a planned AKB48 series date in a 14:00–15:00 slot. One contemporaneous search-index excerpt reports a Team K mini-live at 14:30 and one author’s route. No official as-run cast or access rules located.',
  claim_type: '2006_ODAIBA_AUGUST_22_TEAM_K_SINGLE_FAN_ROUTE',
  module: 'PUBLIC_GROUP_WORK_AND_FAN_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'Public event schedule and one attendee’s route; no private data or audience statistic.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Keep official schedule and single fan report attributed separately. Do not infer cast, admission rules, fees, weather, camera policy, audience size, event completion beyond this source report, or typical fan preferences. Any future fictional branch is research inspiration only, not implemented runtime behavior.',
};

const newEvent = {
  id: eventId,
  generation: 2,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-08-22',
  known_since: '2006-08-22',
  kind: 'akb48_odaiba_boukenoh_team_k_single_fan_route_and_post_live_gatas_detour',
  source_ids: ['AKB15-S1303', sourceId],
  claim_ids: [claimId],
  verification_status: 'The official series schedule lists August 22 as planned but gives no team/cast. One same-day fan archive search excerpt reports a Team K mini-live at 14:30 and an individual viewing route; the original entry could not be directly opened. No official as-run roster, entry terms or attendance count located.',
  actual_attendance: 'One archive excerpt attributes to its writer a view from beyond the lower-stage-side edge of the front row, without camera equipment, followed by accompanying a friend to Gatas Cafe and watching several futsal matches. This is one person’s account only.',
  reported_setlist: [],
  playability: 'research_only; a future fictional event could let the player attend without a camera, spend the rest of the outing with a friend at another festival attraction, choose a different interest, or skip the trip. These are narrative design possibilities only; this batch does not establish admission, cost, venue rules or any playable branch.',
  scope_note: 'The official notice confirms only the date as planned and a general 14:00–15:00 window. Team K, 14:30, viewing position and the later Gatas/futsal route come from one search-index excerpt whose original article was unavailable. No member is named as attending; no member rows, identities, verified member-years or date-presence facts are added.',
  status_timeline: [
    { status: 'announced_as_planned', date: '2006-08-22', source_ids: ['AKB15-S1303'], note: 'The official series notice lists the date in a general 14:00–15:00 window; the notice does not name this date’s team or cast.' },
    { status: 'single_fan_account_reports_attendance', date: '2006-08-22', source_ids: [sourceId], note: 'One search-index excerpt labels the activity Team K and records one writer’s route; original body unavailable.' },
  ],
  related_event_ids: [scheduleId],
};

const report = [
  '# H288 — お台場冒険王 2006年8月22日：Team K單一觀眾的同行路線',
  '',
  '## 研究結論',
  '',
  'AKB48官方夏季系列日程（既有來源S1303）把8月22日列為預定日期，時間只概括為14:00–15:00，沒有列當日Team或出演者。同期「うみのひの日記」月誌搜尋摘錄標示一場14:30、1F特設ステージ的AKB48 Team K mini-live。作者自述站在最前列舞台端之外、靠下手的一側，沒有帶攝影器材；演出後陪朋友去ガッタスカフェ並看了幾場フットサル。',
  '',
  '月誌原文在本次直接開啟時回傳cache miss，因此只按搜尋索引摘錄保存為單一作者的個人證言。官方排程與單人回憶互相補充日期情境，不能視作官方實況名單或獨立互證。沒有成員被記為到場者。',
  '',
  '## 可供玩法研究的方向',
  '',
  '這條經歷顯示一趟追星行程可以同時容納同行者與其他興趣：作者先看mini-live，之後陪朋友去看足球。若未來編寫原創事件，可讓玩家在散場後繼續同伴的活動、改去另一個場地或提早回程；那是設計提案，不是史實玩家分支。此批沒有接入runtime，也不保證任何人能進場或帶攝影器材。',
  '',
  '## 未知與限制',
  '',
  '- 沒有直讀原日記，來源為同期月誌搜尋摘錄。',
  '- 官方系列公告沒有列8月22日Team、cast、演出實況、入場資格、票價或規則。',
  '- 不把作者的站位、無攝影器材、同行安排推廣到其他觀眾。',
  '- 不新增成員候選、身份、人年或日期存在事實；完整分母仍unknown。',
  '- runtime、存檔、replay及0.11凍結檔未改；本批research-only。',
  '',
  '## 來源',
  '',
  '- AKB48官方系列公告（既有S1303）：https://ameblo.jp/akihabara48/entry-10014603897.html',
  '- うみのひの日記 2006年8月月誌搜尋摘錄：https://uminohi.hatenadiary.org/archive/2006/08',
  '',
  '指定R15研究資料驗收尚待本批新增檢查後執行。',
  '',
].join('\n');

sources.push(newSource);
claims.push(newClaim);
events.push(newEvent);
const officialSchedule = events.find((row) => row.id === scheduleId);
officialSchedule.related_event_ids = [...new Set([...(officialSchedule.related_event_ids || []), eventId])];
matrix.rows.push({
  id: 'H288',
  subject: '2006年8月22日お台場冒険王：Team K單一觀眾路線及フットサル同行',
  year_range: '2006-08-22',
  claim_ids: [claimId],
  claim_source: paths.claims,
  research_status: '官方既有系列日程列8/22為預定日期及14:00–15:00一般窗口，沒有Team/cast。一位同期月誌搜尋摘錄報告14:30 Team K mini-live及個人觀演、散場後同行看フットサル；原文cache miss。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '分開官方預定日程和單一粉絲搜尋摘錄。不得推定完整cast、入場規則、費用、天氣、攝影政策、人數或普遍粉絲選擇。不新增成員候選、身份、人年或日期存在事實。研究玩法方向只作research-only，不標為可玩。',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1303', 'data/research/2026-10-25-akb-milestones/sources.json#' + sourceId, 'data/research/2026-10-25-akb-milestones/claims.json#' + claimId, 'data/research/2026-10-25-akb-milestones/events.json#' + eventId, paths.report],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one fan source, one claim and one group-only event, and links the existing planned-series event. Adds no member candidates, identities, verified member-years or date facts.',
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
writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.matrix, matrix);
write(paths.report, report);

let validatorText = read(paths.validator);
for (const [before, after] of [
  ['sources.length === 1318', 'sources.length === 1319'],
  ['claims.length === 1330', 'claims.length === 1331'],
  ['groupEvents.length === 1053', 'groupEvents.length === 1054'],
  ['historyMatrix.counts.rows === 276', 'historyMatrix.counts.rows === 277'],
  ['historyMatrix.counts.checks === 275', 'historyMatrix.counts.checks === 276'],
  ['historyMatrix.counts.gap === 259', 'historyMatrix.counts.gap === 260'],
  ['sources.length===1318', 'sources.length===1319'],
  ['claims.length===1330', 'claims.length===1331'],
  ['groupEvents.length===1053', 'groupEvents.length===1054'],
  ['historyMatrix.counts.rows===276', 'historyMatrix.counts.rows===277'],
  ['historyMatrix.counts.checks===275', 'historyMatrix.counts.checks===276'],
  ['historyMatrix.counts.gap===259', 'historyMatrix.counts.gap===260'],
]) validatorText = validatorText.replaceAll(before, after);
if (validatorText.includes('sources.length === 1318') || validatorText.includes('sources.length===1318') || validatorText.includes('historyMatrix.counts.rows === 276') || validatorText.includes('historyMatrix.counts.rows===276')) throw new Error('Some cumulative validator totals were not advanced.');
const newCheck = [
  "check('H288 records the August 22 Team K single-fan route without inferring cast or access rules', () => {",
  " const source=sources.find(x=>x.id==='AKB15-S1320'), claim=claims.find(x=>x.id==='AKB15-C1331'), event=groupEvents.find(x=>x.id==='akb-2006-odaiba-bouken-oh-august-22-team-k-single-fan-route'), row=historyMatrix.rows.find(x=>x.id==='H288');",
  " const plannedSeries=groupEvents.find(x=>x.id==='akb-2006-odaiba-bouken-oh-summer-schedule'), report=readFileSync(resolve(root,'docs/research/akb-2006-odaiba-august22-single-fan-route-h288.md'),'utf8');",
  " requireValue(source?.source_level==='D_contemporaneous_fan_blog_search_index_excerpt'&&source?.retrieval_status.includes('cache miss')&&source?.observed_via.includes('without camera equipment'),'H288 must preserve the search-excerpt source level and one-person route');",
  " requireValue(claim?.source_ids.join('|')==='AKB15-S1303|AKB15-S1320'&&claim?.claim.includes('2006-08-22')&&claim?.claim.includes('14:30')&&claim?.claim.includes('沒有官方當日出演名單'),'H288 must separate the official planned window from the fan-reported Team K time and roster unknown');",
  " requireValue(event?.event_date==='2006-08-22'&&event?.member_ids.length===0&&event?.status_timeline.length===2&&event?.playability.includes('research_only')&&plannedSeries?.related_event_ids.includes(event.id),'H288 must link the planned schedule while keeping the event group-only and research-only');",
  " requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&historyMatrix.counts.rows===277&&historyMatrix.counts.checks===276&&historyMatrix.counts.gap===260,'H288 matrix totals must stay synchronized and not imply runtime completion');",
  " requireValue(coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586&&!memberEvents.some(x=>x.related_event_id===event?.id),'H288 must leave member-year denominators and member rows unchanged');",
  " requireValue(report.includes('原文未能直讀')&&report.includes('research-only')&&report.includes('沒有成員被記為到場者'),'H288 report must state retrieval limits and avoid assigning attendees');",
  " requireValue(sources.length===1319&&claims.length===1331&&groupEvents.length===1054&&memberEvents.length===3903,'H288 aggregate corpus totals must synchronize');",
  '});',
].join('\n');
validatorText = replaceExactlyOnce(validatorText, '\nconst result = {', '\n' + newCheck + '\n\nconst result = {', 'validator check insertion point');
write(paths.validator, validatorText);

const progressText = '- [x] H288（2026-11-07）：官方お台場冒険王系列公告列8/22為預定日、14:00–15:00一般窗口但沒有Team/cast；同期うみのひの日記搜尋摘錄報告14:30 Team K mini-live，作者在舞台下手側邊觀演、未帶攝影器材，散場後陪友人看ガッタスカフェ與フットサル。原月誌cache miss，僅單人證言；沒有官方當日名單、規則或費用。新增1來源／1主張／1團體事件，連結既有系列event；0成員候選／身份／人年／日期事實。累計1,319／1,331／1,054／3,903／989／2,586；分母unknown；matrix 277／276／260 gap／16 partial／1 reference／0 complete；指定研究validator目標290項。研究方向research-only，runtime／存檔／replay／0.11未改。詳見[H288稿](' + paths.report + ').';
for (const file of ['PROGRESS.md', 'TASKS.md']) {
  const original = read(file);
  const next = original.replace(/(?=- \[x\] H287（2026-11-07）)/, progressText + '\n');
  if (next === original) throw new Error('Cannot insert H288 in ' + file);
  write(file, next);
}
replaceLineOnce('CODEX_HANDOFF.md', /^- \*\*最新批次：H287.*$/m, '- **最新批次：H288，研究驗收待跑（目標290項）。**8/22官方系列日程只支持預定日期及14:00–15:00通用時段；一則同期月誌搜尋摘錄報告14:30 Team K、個人站位及散場後陪友人看フットサル，原文cache miss。新增1來源／1主張／1團體事件；0成員候選／身份／人年／日期事實；累計1,319／1,331／1,054／3,903／989／2,586，完整分母unknown；matrix 277／276／260 gap／16 partial／1 reference／0 complete。research-only，runtime／存檔／replay／0.11未改。詳見[H288稿](' + paths.report + ').');
replaceLineOnce('CODEX_HANDOFF.md', /^- \*\*下一步（依使用者優先次序）\*\*.*$/m, '- **下一步（依使用者優先次序）**：追查8月23日お台場場次，分開同期單人觀演與8/22、8/27來源；核對官方預告、現場曲目及出席名單，來源不足就保留group-only。');
replaceLineOnce('DEBUG_HANDOFF.md', /^- \*\*H287研究驗收.*$/m, '- **H288研究驗收待跑（目標290項）**：8/22官方系列日程只證明預定日期及通用窗口；同期月誌搜尋摘錄報14:30 Team K與一人個人路線，原文cache miss。只建group-only研究事件，0成員候選／人年／日期事實；runtime／存檔／replay／0.11不變。');

const sourceInventoryBlock = [
  '### お台場冒険王2006 8月22日Team K單一觀眾與同行路線（H288；S1320／C1331）',
  '',
  '- 官方系列公告（既有S1303）僅列8/22預定日期與14:00–15:00一般窗口。うみのひの日記月誌搜尋摘錄標示14:30 Team K mini-live，一位作者稱自己在舞台下手側邊、未帶相機，散場後陪友人去ガッタスカフェ及看フットサル；月誌原文cache miss。',
  '- 僅記一人觀演路線，沒有當日官方名單、票務／攝影規則、費用或普遍觀眾取向。新增1來源／1主張／1group-only event，0成員候選／人年／日期事實，research-only；見[H288稿](' + paths.report + ').',
  '',
].join('\n');
replaceLineOnce('SOURCE_INVENTORY.md', /^### お台場冒険王2006 8月12日雨天取消與劇場手賣轉述（H287；.*$/m, sourceInventoryBlock + '\n### お台場冒険王2006 8月12日雨天取消與劇場手賣轉述（H287；S1318–S1319／C1329–C1330）');

const readmeStatus = '> 研究狀態（2026-11-07）：R15累積1,319來源、1,331主張、1,054團體事件、3,903成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H288續查2005–2007早期活動與地域／生活階段線索；H281–H288核對お台場冒険王日程、攝影許可、前日異動、劇場／台場路線、酷熱退出、雨天取消及不同興趣同行行程。History matrix 277列（276檢查／260缺口／16局部／1參考／0完整）；指定研究validator目標290項。H244–H288均research-only，runtime／存檔／replay／0.11未改。';
replaceLineOnce('README.md', /^> 研究狀態（2026-11-07）：.*$/m, readmeStatus);
const readmeIndex = '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H288續查2005–2007早期活動、成員範圍、地域與生活階段入口；H274交叉核對早期甄選／排練／典禮人數，H275–H280記錄匿名成人式回顧、2007年FC活動與Team K粉絲路徑；H281–H288對照お台場冒険王官方日程、攝影許可、活動日異動、劇場／台場路線、暑熱退出、8/12雨天取消及8/22同行看フットサル的單人記錄。H288僅新增一份同期搜尋摘錄、1主張、1團體事件，無成員／人年／日期事實；完整人年分母unknown。History matrix 277列（276檢查／260缺口／16局部／1參考／0完整）；指定研究驗證器目標290項。H244–H288仍research-only，runtime／存檔／replay／0.11未改。詳見[H288研究稿](' + paths.report + ')及[當前交接](CODEX_HANDOFF.md)。';
replaceLineOnce('README.md', /^研究資料索引更新至2026-11-07，.*$/m, readmeIndex);

const batchNote = 'H288: Official Odaiba summer notice lists August 22 as planned in a general 14:00–15:00 window, with no team/cast. One same-day monthly archive search excerpt reports a 14:30 Team K mini-live and one attendee’s stage-edge route, followed by Gatas Cafe/futsal with a friend; original page returned cache miss. Adds 1 source, 1 claim and 1 group-only event; 0 member candidates, identities, verified member-years or date facts. Research-only.';
Object.assign(summary, {
  sources: sources.length,
  claims: claims.length,
  group_event_research_rows: events.length,
  early_group_event_research_rows: events.length,
  member_event_candidates: 3903,
  early_member_event_candidates: 3903,
  latest_research_batch: 'H288',
  latest_research_batch_note: batchNote,
  latest_batch: batchNote,
  latest: batchNote,
  latest_batch_note: batchNote,
  latest_batch_sources_added: 1,
  latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years_added: 0,
  latest_batch_member_names: [],
  latest_batch_member_year_pairs: [],
  history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_reference_only: matrix.counts.reference_study_only,
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 1, group_events_updated: 1, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 },
  h288_sources_added: 1,
  h288_claims_added: 1,
  h288_group_events_added: 1,
  h288_member_event_candidates_added: 0,
  h288_new_member_years_added: 0,
  h288_runtime_changed: false,
});
writeJson(paths.summary, summary);

const validationRun = spawnSync('node', ['scripts/validate-r15-research.mjs'], { cwd: root, encoding: 'utf8' });
if (validationRun.status !== 0) {
  console.error(validationRun.stdout);
  console.error(validationRun.stderr);
  throw new Error('Specified R15 research validator failed.');
}
const validation = readJson('output/r15/research-validation.json');
if (validation.passed !== 290 || validation.failed !== 0) throw new Error('Expected 290/290 PASS, got ' + validation.passed + '/' + (validation.passed + validation.failed) + '.');

const finalReport = read(paths.report).replace('指定R15研究資料驗收尚待本批新增檢查後執行。', '指定R15研究資料驗收：290/290 PASS，0 FAIL；只驗研究索引與凍結狀態，不代表runtime或browser實玩。');
write(paths.report, finalReport);
for (const file of ['PROGRESS.md', 'TASKS.md']) replaceLineOnce(file, /^- \[x\] H288（2026-11-07）.*$/m, progressText.replace('指定研究validator目標290項', '指定研究validator 290/290 PASS'));
replaceLineOnce('CODEX_HANDOFF.md', /^- \*\*最新批次：H288.*$/m, '- **最新批次：H288，研究驗收290/290 PASS。**8/22官方系列日程只支持預定日期及14:00–15:00通用時段；一則同期月誌搜尋摘錄報告14:30 Team K、個人站位及散場後陪友人看フットサル，原文cache miss。新增1來源／1主張／1團體事件；0成員候選／身份／人年／日期事實；累計1,319／1,331／1,054／3,903／989／2,586，完整分母unknown；matrix 277／276／260 gap／16 partial／1 reference／0 complete。research-only，runtime／存檔／replay／0.11未改。詳見[H288稿](' + paths.report + ').');
replaceLineOnce('DEBUG_HANDOFF.md', /^- \*\*H288研究驗收.*$/m, '- **H288研究驗收290/290 PASS**：8/22官方系列日程只證明預定日期及通用窗口；同期月誌搜尋摘錄報14:30 Team K與一人個人路線，原文cache miss。只建group-only研究事件，0成員候選／人年／日期事實；runtime／存檔／replay／0.11不變。');
for (const file of ['README.md']) {
  const content = read(file).replaceAll('指定研究validator目標290項', '指定研究validator 290/290 PASS').replaceAll('指定研究驗證器目標290項', '指定研究驗證器290/290 PASS');
  write(file, content);
}
const finalizedSummary = readJson(paths.summary);
finalizedSummary.research_validation_passed = 290;
finalizedSummary.research_validation_failed = 0;
finalizedSummary.research_validation_note = '290/290 PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.';
finalizedSummary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 290, failed: 0, artifact: 'output/r15/research-validation.json' };
writeJson(paths.summary, finalizedSummary);
console.log(JSON.stringify({ batch: 'H288', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: 3903, known_member_years: 989, date_facts: 2586, matrix: matrix.counts, validator: '290/290 PASS', backup: 'output/r15/backups/h288-before-apply' }, null, 2));
