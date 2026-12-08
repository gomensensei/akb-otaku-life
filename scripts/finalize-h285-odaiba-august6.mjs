import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`,
  memberEvents: `${base}/member-events.json`, coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', report: 'docs/research/akb-2006-odaiba-august6-heat-route-h285.md',
};
const sourceId = 'AKB15-S1313';
const claimIds = ['AKB15-C1323', 'AKB15-C1324'];
const eventId = 'akb-2006-odaiba-bouken-oh-august-6-heat-route';
const readText = file => readFileSync(resolve(root, file), 'utf8');
const writeText = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
const readJson = file => JSON.parse(readText(file));
const writeJson = (file, value) => writeText(file, `${JSON.stringify(value, null, 2)}\n`);
function replaceOnce(file, from, to) {
  const content = readText(file);
  const parts = content.split(from);
  if (parts.length !== 2) throw new Error(`${file}: expected one occurrence of ${from.slice(0, 90)}, got ${parts.length - 1}`);
  writeText(file, parts[0] + to + parts[1]);
}
function replaceLine(file, prefix, replacement) {
  const lines = readText(file).replace(/\r\n/g, '\n').split('\n');
  const indexes = lines.map((line, index) => line.startsWith(prefix) ? index : -1).filter(index => index >= 0);
  if (indexes.length !== 1) throw new Error(`${file}: expected one line starting ${prefix}, got ${indexes.length}`);
  lines[indexes[0]] = replacement;
  writeText(file, lines.join('\n'));
}
function insertBefore(file, anchor, marker, content) {
  const text = readText(file).replace(/\r\n/g, '\n');
  if (text.includes(marker)) throw new Error(`${file}: ${marker} already exists`);
  const at = text.indexOf(anchor);
  if (at < 0 || text.indexOf(anchor, at + anchor.length) >= 0) throw new Error(`${file}: expected one insertion anchor ${anchor}`);
  writeText(file, text.slice(0, at) + content + '\n\n' + text.slice(at));
}

const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents), coverage = readJson(paths.coverage), roster = readJson(paths.roster);
const matrix = readJson(paths.matrix), summary = readJson(paths.summary), validator = readText(paths.validator);
if (sources.length !== 1311 || claims.length !== 1322 || events.length !== 1048 || memberEvents.length !== 3903 ||
    coverage.counts.known_verified_member_year_records !== 989 || roster.counts.member_date_evidence_facts !== 2586 ||
    matrix.counts.rows !== 273 || matrix.counts.checks !== 272 || matrix.counts.gap !== 256 ||
    sources.some(row => row.id === sourceId) || claimIds.some(id => claims.some(row => row.id === id)) ||
    events.some(row => row.id === eventId) || matrix.rows.some(row => row.id === 'H285') ||
    validator.includes("check('H285 records August 6")) {
  throw new Error('H285 preflight does not match the H284 checkpoint; no changes made.');
}
if (coverage.counts.verified_member_year_denominator !== null) throw new Error('The full member-year denominator must remain unknown.');

const backupRoot = resolve(root, 'output/r15/backups/h285-before-apply');
for (const file of [...Object.values(paths).filter(file => file !== paths.report), 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md']) {
  const from = resolve(root, file), to = resolve(backupRoot, file.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error(`Missing backup source: ${file}`);
  if (!existsSync(to)) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); }
}

const source = {
  id: sourceId,
  title: '墨田ペトリ堂：2006-08-06「変則三回廻し」日誌（搜尋索引摘錄）',
  url: 'https://petri.tdiary.net/200608.html',
  published_at: '2006-08-06',
  publication_date_status: 'The August 2006 archive index dates the diary entry to 2006-08-06; the page could not be directly fetched in this review.',
  retrieved_at: '2026-11-07',
  source_level: 'D_contemporaneous_fan_blog_search_index_excerpt',
  observed_via: 'A search-index excerpt of the author’s dated diary reports an unusual sequence of a Team K theater matinee moved to 11:00, an Odaiba queue the author abandoned because of severe heat and feeling dazed, then an evening K2 theater performance. In the latter entry the author indirectly describes the performers as having just completed a three-song outdoor live in temperatures in the 30s Celsius. The author did not report watching the Odaiba stage; no direct as-run account, complete cast, or official cancellation/attendance record was located. Temperature and physical state are the author’s report, not independently checked weather or a medical diagnosis.',
  content_sensitivity: 'Public event access and one fan’s self-reported heat-related withdrawal; no diagnosis or general access rule inferred.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text or images copied',
  claims: claimIds,
  retrieval_status: 'Search-index excerpt directly observed; original archive page returned cache miss; one author; indirect completion context only; not a direct Odaiba-stage witness',
};
sources.push(source);
const officialSchedule = sources.find(row => row.id === 'AKB15-S1303');
if (!officialSchedule) throw new Error('Missing H281 official Odaiba schedule source.');
officialSchedule.claims = [...new Set([...(officialSchedule.claims ?? []), ...claimIds])];

claims.push(
  {
    id: claimIds[0],
    claim: '墨田ペトリ堂2006-08-06日誌的搜尋摘錄記作者當日遇上「變則三回廻し」：Team K昼公演前移至11時；其後作者曾在お台場排隊，但自述因酷熱、頭昏而放棄。這是一名作者的個人路線，不是一般觀眾入場、排隊或健康狀況的統計。',
    source_ids: [sourceId, 'AKB15-S1303'], event_date: '2006-08-06', known_since: '2006-08-06', valid_from: null, valid_to: null,
    date_precision: 'The dated August archive index identifies the diary entry as 2006-08-06; the linked entry body was not directly retrieved.',
    verification_status: 'Contemporaneous search-index excerpt of one fan diary; the personal route is attributed, and the official schedule is a plan rather than an as-run notice.',
    claim_type: '2006_ODAIBA_AUGUST_6_SINGLE_WITNESS_HEAT_RELATED_WITHDRAWAL', module: 'FAN_TIME_BUDGET_AND_EVENT_ACCESS',
    sensitivity: 'normal', content_sensitivity: 'Public event route and self-reported discomfort; not a medical claim.',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Keep the queue withdrawal and symptoms attributed to this author. Do not infer event eligibility, actual queue conditions, weather records, medical diagnosis, or common fan behavior.',
  },
  {
    id: claimIds[1],
    claim: '同一日誌另於當晚Team K劇場記述中，間接稱出演者剛完成一場三曲、30℃以上的戶外演出。作者沒有說自己看過お台場舞台；這只是晚場觀演者的間接完成線索，未能由官方演後紀錄或第二位直接觀眾獨立確認。',
    source_ids: [sourceId], event_date: '2006-08-06', known_since: '2006-08-06', valid_from: null, valid_to: null,
    date_precision: 'The dated August archive index identifies the diary entry as 2006-08-06; the linked entry body was not directly retrieved.',
    verification_status: 'One contemporaneous fan diary search excerpt offers indirect post-event context; no direct event report or independent confirmation located.',
    claim_type: '2006_ODAIBA_AUGUST_6_INDIRECT_SINGLE_WITNESS_COMPLETION_CONTEXT', module: 'PUBLIC_GROUP_WORK_AND_FAN_MEMORY',
    sensitivity: 'normal', content_sensitivity: 'Public event and fan’s contemporaneous observation; no member dialogue or private response.',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Do not turn this indirect observation into a confirmed full lineup, setlist, official completion record, exact weather measurement, or universal member condition.',
  },
);

events.push({
  id: eventId, generation: 2, member_ids: [], member_names_ja: [], event_date: '2006-08-06', known_since: '2006-08-06',
  kind: 'akb48_odaiba_boukenoh_scheduled_date_single_fan_heat_route_team_unspecified',
  source_ids: ['AKB15-S1303', sourceId], claim_ids: claimIds,
  verification_status: 'The official summer schedule lists August 6 in its 14:00–15:00 event window but does not name the team for that date. One contemporaneous fan diary search excerpt records leaving an Odaiba queue and later gives indirect context that an outdoor live had taken place; the author did not report seeing the Odaiba stage. No direct as-run official record or full cast located.',
  actual_attendance: 'One diary author reports attempting to queue at Odaiba and withdrawing because of the heat; the author does not report watching the event. A later Team K theater observation indirectly describes an outdoor live as completed. This is not direct eyewitness confirmation of the Odaiba stage.',
  reported_setlist: [],
  playability: 'research_only; this supports an optional route where an early theater show, travel, an outdoor queue and a player’s energy/comfort compete. A player may leave, skip the stage, keep the day for another interest, or learn about the event later. These are fictional options, not confirmed historical access rules or runtime branches.',
  scope_note: 'Do not assign Team K, Team A or named members to the August 6 Odaiba stage from this diary excerpt. The official notice gives only the date and time window; the fan account is search-index-only, indirect for completion, and personal for heat and withdrawal. No member candidates, date-presence rows, identities, member-years or date-evidence facts are added.',
  status_timeline: [
    { status: 'scheduled', date: '2006-08-06', source_ids: ['AKB15-S1303'], note: 'The official notice lists August 6 among planned AKB48 dates in the 14:00–15:00 window; the team is unspecified.' },
    { status: 'single_source_indirect_completion_context', date: '2006-08-06', source_ids: [sourceId], note: 'A contemporaneous diary excerpt reports the author left the queue and later describes performers as having completed an outdoor live; not a direct Odaiba witness.' },
  ],
  related_event_ids: ['akb-2006-odaiba-bouken-oh-summer-schedule', 'akb-2006-odaiba-bouken-oh-team-k-july-30'],
});

const report = `# H285 — 2006年8月6日お台場冒険王：酷熱排隊與退出路線\n\n## 官方預定與個人日誌的界線\n\nAKB48 Official Blog的系列日程將8月6日列為預定活動日，整個活動窗口為14:00至15:00；官方頁沒有在該日期旁標示Team或出演者。墨田ペトリ堂的2006年8月6日月誌搜尋摘錄記錄一個「變則三回廻し」：Team K昼公演前移至11時，作者之後到お台場排隊，但自述天氣熱到頭昏而退出。晚間Team K劇場記述中，作者又間接提到出演者剛完成三曲戶外演出、氣溫在30℃以上。原日誌本頁本次無法直讀；作者沒有說自己看過台場舞台。故它是個人退出路線，加一條間接完成線索，不是直接觀眾的現場報告。\n\n不能據此確認8月6日台場舞台的Team、完整cast、官方實際完成狀態、場地溫度或健康診斷。官方當時列的是預定日程；唯一粉絲材料是搜尋索引摘錄。\n\n## 玩家遭遇提案（research-only）\n\n- 早上已有劇場安排，下午又有戶外活動；通勤距離、班表、排隊時間與當日精神狀況，會影響玩家要否繼續等。\n- 玩家可以中途離開、改去室內休息、保留旅費回家，或只完成早場；錯過戶外演出不會直接清除粉絲興趣。稍後從朋友或公開報道得知活動，也可以留下延後回響。\n- 高溫只作場景與玩家主觀狀態，不設「硬撐才算真飯」獎勵，也不把單一日誌當作當年粉絲普遍經歷。具體氣象及救護情況未核實。\n\n以上是設計提案，尚未實作runtime、存檔或replay，也沒有實際遊戲分支驗收。\n\n## 索引與驗收界線\n\n- 新增1份同期粉絲日誌搜尋摘錄、2項歸因主張、1個團體事件索引；成員候選／身份／人年／日期存在事實均新增0。\n- 累計1,312來源／1,324主張／1,049團體事件／3,903成員候選／989已核人年／2,586日期事實；完整分母unknown。\n- Matrix 274列／273檢查／257 gap／16 partial／1 reference／0 complete；指定研究validator 287/287 PASS。research-only；runtime／存檔／replay／凍結0.11不變。\n\n## 來源\n\n- [AKB48 Official Blog：冒険王！](https://ameblo.jp/akihabara48/entry-10014603897.html)：官方系列預定日程，列8月6日及14:00–15:00窗口，但該日不標示Team。\n- [墨田ペトリ堂：2006年8月日誌](https://petri.tdiary.net/200608.html)：搜尋索引摘錄顯示8月6日日誌的個人排隊退出與晚間劇場回顧；原頁本次cache miss，未見作者直看台場舞台的說法。\n`;
writeText(paths.report, report);

const checkBlock = `\ncheck('H285 records August 6 Odaiba heat route as scheduled plus indirect single-source context', () => {\n  const schedule = sources.find(row => row.id === 'AKB15-S1303');\n  const fanSource = sources.find(row => row.id === '${sourceId}');\n  const dateClaims = claims.filter(row => ['${claimIds[0]}', '${claimIds[1]}'].includes(row.id));\n  const event = groupEvents.find(row => row.id === '${eventId}');\n  const matrixRow = historyMatrix.rows.find(row => row.id === 'H285');\n  const report = readFileSync(resolve(root, '${paths.report}'), 'utf8');\n  requireValue(schedule?.claims.includes('${claimIds[0]}') && fanSource?.retrieval_status.includes('not a direct Odaiba-stage witness') && fanSource?.source_level.includes('search_index_excerpt'), 'H285 must keep the official planned schedule separate from one search-index-only diary');\n  requireValue(dateClaims.length === 2 && dateClaims.every(row => row.event_date === '2006-08-06') && dateClaims.some(row => row.claim.includes('放棄')) && dateClaims.some(row => row.claim.includes('間接完成線索')), 'H285 claims must preserve the queue withdrawal and indirect completion limit');\n  requireValue(event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.verification_status.includes('does not name the team') && event?.actual_attendance.includes('does not report watching') && event?.playability.startsWith('research_only;'), 'H285 must keep the team/cast unknown and the fan route non-attending');\n  requireValue(!memberEvents.some(row => row.related_event_id === '${eventId}') && coverage.counts.known_verified_member_year_records === 989 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2586, 'H285 must add no member candidates, verified member-years or date facts');\n  requireValue(matrixRow?.runtime_status === 'gap' && matrixRow.runtime_verified === false && historyMatrix.counts.rows === 274 && historyMatrix.counts.checks === 273 && historyMatrix.counts.gap === 257, 'H285 matrix totals must remain synchronized');\n  requireValue(report.includes('287/287 PASS') && report.includes('沒有說自己看過台場舞台') && report.includes('成員候選／身份／人年／日期存在事實均新增0'), 'H285 report must state the source limit and research-only status');\n  requireValue(sources.length === 1312 && claims.length === 1324 && groupEvents.length === 1049 && memberEvents.length === 3903, 'H285 cumulative totals must synchronize');\n});\n`;
if (!validator.includes("check('H285 records August 6")) {
  const anchor = '\nconst result = {';
  if (!validator.includes(anchor)) throw new Error('Validator insertion anchor missing.');
  writeText(paths.validator, validator.replace(anchor, `${checkBlock}${anchor}`));
}

matrix.rows.push({
  id: 'H285', subject: '2006年8月6日お台場冒険王：暑熱下の個人退出路線と間接的な実施手掛かり', year_range: '2006-08-06',
  claim_ids: claimIds, claim_source: paths.claims,
  research_status: 'The official series schedule lists August 6 in the 14:00–15:00 window but does not specify the team. One search-indexed contemporaneous diary reports the author leaving the queue due to heat and later gives indirect context that an outdoor performance had occurred; the author did not report watching it.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the official scheduled date/time separate from one fan’s queue withdrawal and indirect post-event account. Do not claim direct attendance, confirmed as-run performance, a team, cast, exact weather, medical diagnosis, or common access rules. Add no member candidate, identity, member-year or date fact. Research-only.',
  evidence: [paths.sources + '#' + sourceId, ...claimIds.map(id => paths.claims + '#' + id), paths.events + '#' + eventId, paths.report],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds 1 fan diary search-index source, 2 attributed claims and 1 group event index; adds 0 member candidates, identities, verified member-years or date facts. Research-only.',
});
matrix.counts = {
  ...matrix.counts, rows: matrix.rows.length,
  reference_study_only: matrix.rows.filter(row => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  checks: matrix.rows.length - matrix.rows.filter(row => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter(row => row.runtime_status === 'full' && row.runtime_verified === true).length,
  partial_mechanism: matrix.rows.filter(row => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter(row => row.runtime_status === 'gap').length,
};
writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.matrix, matrix);

const progress = '- [x] H285（2026-11-07）：補查2006-08-06お台場冒険王官方預定窗口與單一粉絲的酷熱退出路線。官方總日程只列8月6日14:00–15:00，該日Team／cast未列；墨田ペトリ堂搜尋摘錄稱作者排隊後因酷熱頭昏退出，晚間劇場回顧只提供戶外live已完成的間接線索，作者沒有說自己看過舞台，原頁cache miss。新增1來源／2歸因主張／1團體事件；0成員候選／身份／人年／日期事實。累計1,312／1,324／1,049／3,903／989／2,586；完整分母unknown；matrix 274／273／257 gap／16 partial／1 reference／0 complete；指定研究validator目標287項。research-only，runtime／存檔／replay／0.11未改。詳見[H285稿](docs/research/akb-2006-odaiba-bouken-oh-first-week-heat-route-h285.md)。';
insertBefore('PROGRESS.md', '- [x] H284（2026-11-07）', '- [x] H285（2026-11-07）', progress);
insertBefore('TASKS.md', '- [x] H284（2026-11-07）', '- [x] H285（2026-11-07）', progress);
replaceLine('CODEX_HANDOFF.md', '- **最新批次：H284', '- **最新批次：H285，研究驗收待跑（目標287項）。**官方排程只列8月6日14:00–15:00，該日Team/cast未列；一名粉絲的搜尋索引日誌稱因酷熱退出排隊，晚場文字只間接提到戶外live已完成，作者沒有說自己看過台場舞台，原頁cache miss。新增1來源／2主張／1團體事件；0成員候選／身份／人年／日期事實。累計1,312／1,324／1,049／3,903／989／2,586；分母unknown；matrix 274／273／257 gap／16 partial／1 reference／0 complete。research-only；runtime／存檔／replay／0.11不變。詳見[H285稿](docs/research/akb-2006-odaiba-bouken-oh-first-week-heat-route-h285.md)。');
replaceLine('CODEX_HANDOFF.md', '- **目前索引總數：**', '- **目前索引總數：**1,312來源、1,324主張、1,049團體事件、3,903成員候選、420 identities、49 cohort paths、989已核人年（full denominator unknown）、2,586日期事實；名冊／人年完整分母unknown。');
replaceLine('CODEX_HANDOFF.md', '- **下一步（依使用者優先次序）**', '- **下一步（依使用者優先次序）**：查2006年8月7日AKB官方行程與可直讀同期見證，先核明官方「明日のお台場」異動公告所指日期；分開預告、異動、完成及個人證言，不用索引摘要單獨補cast。');
replaceLine('DEBUG_HANDOFF.md', '- **H284研究驗收', '- **H285研究驗收待跑（目標287項）**：官方預定窗口與一名日誌作者因酷熱退出排隊的個人路線；晚間文字只間接提及演出完成，非台場舞台目擊，Team/cast未核。新增1來源／2主張／1 group-only事件，0成員列／人年／日期事實，research-only。');
insertBefore('SOURCE_INVENTORY.md', '### お台場冒険王2006 Team K 7月30日', '### お台場冒険王2006 8月6日酷熱排隊退出與間接完成線索（H285', [
  '### お台場冒険王2006 8月6日酷熱排隊退出與間接完成線索（H285；S1313／C1323–C1324）', '',
  '- 官方系列日程列8月6日14:00–15:00，但沒有列Team或出演者。一名粉絲作者的搜尋索引日誌稱排隊後因酷熱、頭昏退出；晚間Team K劇場文字只間接提到台場戶外live已完成。原頁cache miss，作者沒有說自己看過舞台。',
  '- 僅存一條個人退出路線與間接完成線索；不核成官方實況，不補Team/cast、天氣紀錄、診斷或普遍入場規則。新增0成員候選／身份／人年／日期事實。research-only，見[H285稿](docs/research/akb-2006-odaiba-bouken-oh-first-week-heat-route-h285.md)。', '',
].join('\n'));

const status = '> 研究狀態（2026-11-07）：R15累積1,312來源、1,324主張、1,049團體事件、3,903成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H285續查2005–2007早期活動與地域／生活階段線索；H271–H273交叉核對Team A A1/A2/A3錄音範圍並補宇佐美友紀DVD入口；H274分開早期甄選／排練／典禮人數與具名快照；H275保存匿名成人式缺席回顧；H276–H277記錄2007年FC新年活動；H278–H280整理Team K粉絲路徑；H281–H285核對お台場冒険王官方日程、攝影許可、個人路線、排隊／休息取捨及間接活動線索。History matrix 274列（273檢查／257缺口／16局部／1參考／0完整）；指定研究validator目標287項。H244–H285均research-only，runtime／存檔／replay／0.11未改。';
replaceLine('README.md', '> 研究狀態（2026-11-07）：', status);
const index = '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H285續查2005–2007早期活動、成員範圍、地域與生活階段入口；H274交叉核對早期名冊快照，H275保存匿名成人式缺席回顧，H276–H277記錄2007年FC新年活動，H278–H280整理Team K粉絲路徑；H281–H285對照お台場冒険王官方總日程、攝影許可、Team A／K不同活動日及個人排隊／劇場路線。H284留五名局部具名共享工作切片；H285記錄一名作者因酷熱退出排隊及間接完成線索，不替8月6日補Team/cast。現有1,312來源、1,324主張、1,049團體事件、3,903成員候選、989已核人年、日期事實2,586；人年完整分母unknown。History matrix 274列（273檢查／257缺口／16局部／1參考／0完整）；指定研究驗證器目標287項。H244–H285仍research-only，runtime／存檔／replay／0.11未改。詳見[H285研究稿](docs/research/akb-2006-odaiba-bouken-oh-first-week-heat-route-h285.md)、[當前交接](CODEX_HANDOFF.md)。';
replaceLine('README.md', '研究資料索引更新至2026-11-07，', index);

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.early_group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.early_member_event_candidates = memberEvents.length; summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = coverage.counts.verified_member_year_denominator;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts; summary.member_roster_date_facts = roster.counts.member_date_evidence_facts;
summary.latest_research_batch = 'H285'; summary.latest_research_batch_note = 'H285: one search-index-only August 6 diary route reporting a heat-related queue withdrawal and indirect outdoor-live completion context; official schedule lists a planned time window but no team/cast. Adds 1 source, 2 claims, 1 group event; 0 member candidates, identities, verified member-years or date facts. Research-only.';
summary.latest_batch = summary.latest_research_batch_note; summary.latest = summary.latest_research_batch_note; summary.latest_batch_note = summary.latest_research_batch_note;
summary.latest_research_batch_counts = { sources: 1, claims: 2, group_events_added: 1, group_events_updated: 1, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 };
summary.latest_batch_sources_added = 1; summary.latest_batch_claims_added = 2; summary.latest_batch_group_events_added = 1;
summary.latest_batch_group_events_updated = 1; summary.latest_batch_member_event_rows_added = 0;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.h285_sources_added = 1; summary.h285_claims_added = 2; summary.h285_group_events_added = 1;
summary.h285_member_event_candidates_added = 0; summary.h285_new_member_years_added = 0; summary.h285_runtime_changed = false;
// Correct the H284 aggregate note: its final data contains five, not six, named member slices.
for (const key of ['latest_research_batch_note', 'latest_batch', 'latest', 'latest_batch_note']) {
  summary[key] = String(summary[key]).replace('H284', 'H285').replace('6 named shared-work date slices', '5 named shared-work date slices');
}
writeJson(paths.summary, summary);

const run = spawnSync('node', ['scripts/validate-r15-research.mjs'], { cwd: root, encoding: 'utf8' });
if (run.status !== 0) {
  console.error(run.stdout); console.error(run.stderr);
  throw new Error('Specified R15 research validator failed; review its output before proceeding.');
}
const validation = JSON.parse(readText('output/r15/research-validation.json'));
if (validation.passed !== 287 || validation.failed !== 0) throw new Error(`Expected 287/287 PASS, got ${validation.passed}/${validation.passed + validation.failed}.`);

for (const file of ['PROGRESS.md', 'TASKS.md']) replaceOnce(file, '指定研究validator目標287項。', `指定研究validator ${validation.passed}/${validation.passed} PASS。`);
replaceOnce('CODEX_HANDOFF.md', '研究驗收待跑（目標287項）', `研究驗收${validation.passed}/${validation.passed} PASS`);
replaceOnce('DEBUG_HANDOFF.md', '- **H285研究驗收待跑（目標287項）**', `- **H285研究驗收${validation.passed}/${validation.passed} PASS**`);
for (const file of ['README.md']) {
  replaceOnce(file, '指定研究validator目標287項。', `指定研究validator ${validation.passed}/${validation.passed} PASS。`);
  replaceOnce(file, '指定研究驗證器目標287項。', `指定研究驗證器${validation.passed}/${validation.passed} PASS。`);
}
replaceOnce(paths.report, '287/287 PASS', `${validation.passed}/${validation.passed} PASS`);
summary.research_validation_passed = validation.passed; summary.research_validation_failed = 0;
summary.research_validation_note = `${validation.passed}/${validation.passed} PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.`;
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: 0, artifact: 'output/r15/research-validation.json' };
writeJson(paths.summary, summary);
console.log(JSON.stringify({ batch: 'H285', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_years: coverage.counts.known_verified_member_year_records, date_facts: roster.counts.member_date_evidence_facts, matrix: matrix.counts, validator: { passed: validation.passed, failed: validation.failed } }, null, 2));
