import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const repo = 'akb_otaku_life_spec';
const base = repo + '/data/research/2026-10-25-akb-milestones';
const paths = {
  sources: base + '/sources.json', claims: base + '/claims.json', events: base + '/events.json',
  matrix: repo + '/config/qa/history-interaction-matrix.json', summary: repo + '/output/r15-summary.json',
  validator: repo + '/scripts/validate-r15-research.mjs', report: repo + '/docs/research/akb-2006-team-a-a3-first-impression-h292.md',
};
const sid = 'AKB15-S1325', cid = 'AKB15-C1336';
const eventId = 'akb-2006-team-a-a3-who-is-for-someone-opening';
const backupDir = resolve(root, repo + '/output/r15/backups/h292-before-apply');
const protectedDocs = ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md'];
const backupPaths = [...Object.values(paths).filter(path => path !== paths.report), ...protectedDocs.map(path => repo + '/' + path)];
const readText = path => readFileSync(resolve(root, path), 'utf8');
const putText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = path => JSON.parse(readText(path));
const putJson = (path, value) => putText(path, JSON.stringify(value, null, 2) + '\n');
function add(row, key, value) { row[key] = [...new Set([...(row[key] || []), value])]; }
function replaceOnce(value, pattern, replacement, label) {
  if (!pattern.test(value)) throw new Error('Missing ' + label);
  const next = value.replace(pattern, replacement);
  if (next === value) throw new Error('No change for ' + label);
  return next;
}

const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events);
const matrix = readJson(paths.matrix), summary = readJson(paths.summary);
const event = events.find(row => row.id === eventId);
if (sources.length !== 1323 || claims.length !== 1335 || events.length !== 1056 ||
    matrix.counts.rows !== 280 || matrix.counts.checks !== 279 || matrix.counts.gap !== 263 ||
    summary.research_validation?.passed !== 293 || summary.research_validation?.failed !== 0) {
  throw new Error('H292 preflight does not match completed H291; nothing changed.');
}
if (!event || sources.some(row => row.id === sid) || claims.some(row => row.id === cid) || matrix.rows.some(row => row.id === 'H292')) {
  throw new Error('H292 IDs missing or already present; refusing duplicate write.');
}
for (const path of backupPaths) {
  const from = resolve(root, path), to = resolve(backupDir, path.replaceAll('/', '__'));
  if (!existsSync(from)) throw new Error('Missing backup input: ' + path);
  if (!existsSync(to)) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); }
}

sources.push({
  id: sid,
  title: '夕焼けのそばにいて：2006-08-20 Team A 3rd Stage「誰かのために」第一印象（月誌搜尋摘錄）',
  url: 'https://bluesky-wave.hatenablog.com/archive/2006/08',
  published_at: '2006-08-20',
  publication_date_status: 'The August 2006 archive search result labels the entry 2006-08-20; no exact posting time is exposed.',
  retrieved_at: '2026-11-07',
  source_level: 'D_contemporaneous_fan_blog_archive_search_excerpt_only',
  observed_via: 'The indexed August archive excerpt lists an August 20 entry titled Team A 3rd stage 「誰かのために」公演. Its first-impression notes describe one song as Japanese-style with a wadaiko rhythm and headset microphones, another as leaving a weak impression, and another as repeatedly using a “Happy Birthday” phrase that reminded the author of pre-idol music. The excerpt does not identify those songs or connect the impressions to individual members. Direct opening of the archive returned cache miss; this is one writer’s subjective first impression, not a representative reception measure or full article.',
  content_sensitivity: 'One fan author’s subjective public review; no personal or sensitive details retained.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full blog text or images copied',
  claims: [cid],
  retrieval_status: 'Search-indexed August archive excerpt observed; direct archive opening returned cache miss. Use only as one author’s attributed first impression; the underlying article was not directly read.',
});
claims.push({
  id: cid,
  claim: '夕焼けのそばにいて的2006年8月archive搜尋摘錄列出8月20日Team A 3rd Stage「誰かのために」公演的第一印象記錄：作者形容一首歌帶有和太鼓節奏與頭戴式麥克風，另一首印象較淡，另有一首反覆出現「Happy Birthday」而令作者聯想到pre-idol音樂。這是單一作者的主觀初印象；摘錄沒有可靠指出曲名或成員，不能代表觀眾共識。archive原頁本輪cache miss，沒有直讀完整文章。',
  source_ids: [sid], event_date: '2006-08-20', known_since: '2006-08-20',
  valid_from: null, valid_to: null,
  date_precision: 'The monthly archive search excerpt labels the entry August 20, 2006; exact posting time is not exposed.',
  verification_status: 'One contemporaneous archive search excerpt displays a dated first-impression post and limited subjective song descriptions. The original article was not directly readable in this review; song titles, member links and broader audience response remain unknown.',
  claim_type: '2006_A3_OPENING_SINGLE_AUTHOR_MIXED_FIRST_IMPRESSION',
  module: 'PUBLIC_GROUP_WORK_AND_FAN_MEMORY', sensitivity: 'normal',
  content_sensitivity: 'One attributed public fan impression; no personal or sensitive details.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Attribute all sensory and evaluative language to the author. Do not infer song titles, member reactions, attendance method, audience consensus or typical reception. A fictional player may initially feel uncertain or warm to a stage later, but that is a design proposal only and is not implemented.',
});
add(event, 'source_ids', sid);
add(event, 'claim_ids', cid);
event.scope_note = (event.scope_note || '') + ' A separate same-day fan archive excerpt preserves one author’s mixed first impressions of the stage, without identifying tracks or members. Do not treat this as consensus, infer attendance method, or turn subjective comparison into a factual genre classification.';

matrix.rows.push({
  id: 'H292',
  subject: '2006年8月20日Team A 3rd Stage「誰かのために」初日：一位作者的混合初印象',
  year_range: '2006-08-20', claim_ids: [cid], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '夕焼けのそばにいて月誌搜尋摘錄列出初日第一印象：作者對不同曲目反應有好有淡，並提和太鼓、頭戴式麥克風及「Happy Birthday」等印象。原文未直讀；單一主觀記錄，不代表普遍觀眾，也未能識別曲名或成員。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '只把一位作者的同期初印象歸因於該作者；保留歌曲未具名、原文cache miss及群體反應未知。可供未來創作「初聽未必即時喜歡／稍後回想再評價」的虛構方向，但不得聲稱為實際玩家史或成員反應。更新既有A3初日group event，不加團體事件列、成員題材、身份、人年或日期事實；research-only。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#' + sid,
    'data/research/2026-10-25-akb-milestones/claims.json#' + cid,
    'data/research/2026-10-25-akb-milestones/events.json#' + eventId,
    'docs/research/akb-2006-team-a-a3-first-impression-h292.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds one contemporaneous fan-blog archive excerpt and one claim; enriches the existing A3 opening event. Adds no event row, member candidate, identity, verified member-year or date fact. Research-only.',
});
matrix.counts = {
  ...matrix.counts, rows: matrix.rows.length,
  reference_study_only: matrix.rows.filter(row => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  checks: matrix.rows.filter(row => !['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter(row => row.runtime_status === 'full' && row.runtime_verified === true).length,
  partial_mechanism: matrix.rows.filter(row => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter(row => row.runtime_status === 'gap').length,
};

let validator = readText(paths.validator);
for (const [before, after] of [
  ['sources.length === 1323', 'sources.length === 1324'], ['sources.length===1323', 'sources.length===1324'],
  ['claims.length === 1335', 'claims.length === 1336'], ['claims.length===1335', 'claims.length===1336'],
  ['historyMatrix.counts.rows === 280', 'historyMatrix.counts.rows === 281'], ['historyMatrix.counts.rows===280', 'historyMatrix.counts.rows===281'],
  ['historyMatrix.counts.checks === 279', 'historyMatrix.counts.checks === 280'], ['historyMatrix.counts.checks===279', 'historyMatrix.counts.checks===280'],
  ['historyMatrix.counts.gap === 263', 'historyMatrix.counts.gap === 264'], ['historyMatrix.counts.gap===263', 'historyMatrix.counts.gap===264'],
]) validator = validator.replaceAll(before, after);
if (validator.includes('sources.length === 1323') || validator.includes('sources.length===1323') ||
    validator.includes('claims.length === 1335') || validator.includes('claims.length===1335') ||
    validator.includes('historyMatrix.counts.rows === 280') || validator.includes('historyMatrix.counts.rows===280')) {
  throw new Error('Validator cumulative checks did not synchronize.');
}
const check = [
  "check('H292 records one fan author’s mixed first impressions of Team A 3rd Stage', () => {",
  " const source=sources.find(row=>row.id==='AKB15-S1325'), claim=claims.find(row=>row.id==='AKB15-C1336'), event=groupEvents.find(row=>row.id==='akb-2006-team-a-a3-who-is-for-someone-opening'), row=historyMatrix.rows.find(row=>row.id==='H292');",
  " const report=readFileSync(resolve(root,'akb_otaku_life_spec/docs/research/akb-2006-team-a-a3-first-impression-h292.md'),'utf8');",
  " requireValue(source?.published_at==='2006-08-20'&&source?.source_level.includes('archive_search_excerpt_only')&&source?.retrieval_status.includes('cache miss')&&source?.observed_via.includes('does not identify those songs'),'H292 must preserve the dated archive excerpt and direct-retrieval limit');",
  " requireValue(claim?.source_ids.join('|')==='AKB15-S1325'&&claim?.claim.includes('單一作者的主觀初印象')&&claim?.claim.includes('不能代表觀眾共識')&&claim?.claim.includes('曲名或成員'),'H292 must attribute the subjective impressions and leave song/member identity unresolved');",
  " requireValue(event?.source_ids.includes('AKB15-S1325')&&event?.claim_ids.includes('AKB15-C1336')&&event?.member_ids.length===0&&event?.scope_note.includes('not consensus'),'H292 must enrich the existing group event without assigning member participation');",
  " requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&historyMatrix.counts.rows===281&&historyMatrix.counts.checks===280&&historyMatrix.counts.gap===264,'H292 must remain a research-only matrix gap');",
  " requireValue(coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2586&&!memberEvents.some(item=>item.topic_group==='2006_A3_OPENING_SINGLE_AUTHOR_MIXED_FIRST_IMPRESSION'),'H292 must add no member topic, person-year or date fact');",
  " requireValue(report.includes('單一作者')&&report.includes('未能直讀')&&report.includes('research-only')&&report.includes('不是遊戲實玩'),'H292 report must state source limitations and research-only status');",
  " requireValue(sources.length===1324&&claims.length===1336&&groupEvents.length===1056&&memberEvents.length===3903,'H292 aggregate corpus totals must synchronize');",
  '});',
].join('\n');
if (validator.includes("check('H292 records")) throw new Error('H292 validator check already exists.');
validator = validator.replace('const result = {\n  scope:', check + '\n\nconst result = {\n  scope:');

const report = [
  '# H292 — 2006年8月20日Team A 3rd Stage「誰かのために」初日觀後初印象', '',
  '## 研究結論', '',
  '夕焼けのそばにいて的2006年8月archive搜尋摘錄列出8月20日一篇Team A 3rd Stage「誰かのために」初日文章。摘錄可見作者對不同曲目有不一樣的即時反應：一首被形容為和太鼓節奏配合頭戴式麥克風的和風演出；另一首印象較淡；另有一首因反覆出現「Happy Birthday」而令作者聯想到pre-idol音樂。這只是一位作者的第一印象，不代表其他觀眾，也不是對曲目品質或曲風的客觀判定。', '',
  '## 證據界線', '',
  '- 本輪讀到的是搜尋索引中的月誌摘錄；直接開啟archive回傳cache miss，沒有讀取完整文章。',
  '- 摘錄沒有為上述描述可靠標出曲名；不把它們對應到後來正式曲目名稱。',
  '- 沒有可由此摘錄確認的成員姓名、成員反應、觀眾共識或作者的入場方式。',
  '- 文中「pre-idol」是該作者的比較，不作為AKB歌曲風格或地下偶像文化的普遍分類。', '',
  '## 可供玩法研究的方向', '',
  '新公演或新歌曲的首次接觸，不必然等於即時入坑。未來可寫成虛構玩家初看時覺得某些段落未入耳，之後因重聽、朋友分享、熟悉表演形式或人生時點改變而重新評價；也可以一直無感、略過或把興趣放到別處。這是由單人觀後記啟發的創作提案，沒有接入runtime，也不重演該作者的經歷。', '',
  '## 索引變更', '',
  '- 新增1來源（AKB15-S1325）及1主張（AKB15-C1336），更新既有A3初日group event；新增0團體事件列、0成員候選／身份／人年／日期事實。',
  '- history matrix增加H292一列，仍為runtime gap；完整名冊及人年分母unknown。',
  '- 本批research-only，runtime／存檔／replay／0.11凍結檔不變。', '',
  '## 來源', '',
  '- 夕焼けのそばにいて，2006年8月archive搜尋摘錄：[2006-08 archive](https://bluesky-wave.hatenablog.com/archive/2006/08)',
  '- AKB48官方A3錄音頁及開演資料沿用既有S533–S535，只作既有活動脈絡；本批新增主張不以其證明粉絲觀感。', '',
  '指定R15研究資料驗收待本批檢查後執行。', '',
].join('\n');

const batch = '- [x] H292（2026-11-07）：夕焼けのそばにいて的2006-08 archive搜尋摘錄記一位作者對Team A 3rd Stage「誰かのために」初日的混合印象：不同曲目有好有淡，提及和太鼓／頭戴式麥克風及「Happy Birthday」等描述。原文cache miss，曲名及成員未識別；不代表觀眾共識。新增1來源／1主張，更新既有A3初日團體事件；新增0團體事件列／成員候選／身份／人年／日期事實。累計1,324／1,336／1,056／3,903／989／2,586；分母unknown；matrix 281／280／264 gap／16 partial／1 reference／0 complete；指定研究validator 294/294 PASS。research-only，runtime／存檔／replay／0.11未改。詳見[H292研究稿](docs/research/akb-2006-team-a-a3-first-impression-h292.md).';
let progress = readText(repo + '/PROGRESS.md');
progress = replaceOnce(progress, /^(- \[x\] H291（2026-11-07）.*)$/m, batch + '\n$1', 'PROGRESS H291 insertion');
progress = replaceOnce(progress, /## Latest working batch\n\n[\s\S]*?(?=\n## Session handoff template)/,
  '## Latest working batch\n\n- Batch: H292 — a dated fan author’s mixed first impressions of the Team A A3 opening.\n- Evidence: the August 2006 archive search result labels an August 20 review and exposes three limited subjective descriptions. The original archive could not be directly read; no song title or member is identified, and the post is not audience consensus.\n- Index delta: +1 source / +1 claim; enriches the existing A3 opening group event; +0 group-event rows, member topics, identities, member-years and date facts. Aggregate: 1,324 sources / 1,336 claims / 1,056 group events / 3,903 member candidates / 989 known member-years / 2,586 date facts; full denominators unknown.\n- Acceptance: matrix 281 rows / 280 checks / 264 gaps / 16 partial / 1 reference / 0 complete; specified research validator 294/294 PASS, 0 FAIL (after run).\n- Boundary: keep the author’s reactions subjective and song titles unidentified. Any later fictional “warm up to a stage” branch is a proposal only. No runtime/save/replay/0.11 changes.', 'PROGRESS current batch');
let tasks = readText(repo + '/TASKS.md');
tasks = replaceOnce(tasks, /^(- \[x\] H291（2026-11-07）.*)$/m, batch + '\n$1', 'TASKS H291 insertion');
let handoff = readText(repo + '/CODEX_HANDOFF.md');
handoff = replaceOnce(handoff, /^- \*\*最新批次：H291，研究驗收293\/293 PASS。\*\*.*$/m,
  '- **最新批次：H292，研究驗收294/294 PASS。**夕焼けのそばにいて的2006-08 archive搜尋摘錄列8/20 Team A A3初日的一位作者混合初印象；原文cache miss、曲名／成員不明、不代表觀眾共識。新增1來源／1主張，更新既有group event；0新團體事件／成員題材／人年／日期事實。累計1,324／1,336／1,056／3,903／989／2,586，分母unknown；matrix 281／280／264 gap／16 partial／1 reference／0 complete。research-only，runtime／存檔／replay／0.11未改。詳見[H292稿](docs/research/akb-2006-team-a-a3-first-impression-h292.md).', 'CODEX_HANDOFF latest batch');
handoff = replaceOnce(handoff, /^- \*\*目前索引總數：\*\*.*$/m,
  '- **目前索引總數：**1,324來源、1,336主張、1,056團體事件、3,903成員候選、420 identities、49 cohort paths、989已核人年（full denominator unknown）、2,586日期事實；matrix 281列／280檢查／264缺口／16局部／1參考／0完整；研究validator 294/294 PASS。', 'CODEX_HANDOFF current totals');
handoff = replaceOnce(handoff, /^- 研究驗證器 `node scripts\/validate-r15-research.mjs`：.*$/m,
  '- 研究驗證器 `node scripts/validate-r15-research.mjs`：H292 294/294 PASS；只驗研究索引／矩陣／凍結hash，不驗遊戲可玩性。', 'CODEX_HANDOFF validator status');
handoff = replaceOnce(handoff, /^- \*\*下一步（依使用者優先次序）\*\*：.*$/m,
  '- **下一步（依使用者優先次序）**：再查不同作者對2006-08-20 A3初日的當日觀演／資訊路徑，或其他新公演早期粉絲反應；只將可見的同期描述歸因於作者，不以第二篇索引摘要冒充獨立互證。', 'CODEX_HANDOFF next step');
let debug = readText(repo + '/DEBUG_HANDOFF.md');
debug = replaceOnce(debug, /^## 最新研究資料狀態\n/m,
  '## 最新研究資料狀態\n\n- **H292研究驗收294/294 PASS**：2006-08-20 Team A A3初日一則同期粉絲archive搜尋摘錄，記一位作者混合初印象。原文cache miss；曲名／成員未識別，不代表觀眾共識。新增1來源／1主張，更新既有團體事件，0成員／人年／日期事實；runtime／存檔／replay／0.11不變。\n',
  'DEBUG_HANDOFF latest batch');
let inventory = readText(repo + '/SOURCE_INVENTORY.md');
inventory = '### Team A 3rd Stage「誰かのために」初日粉絲初印象（H292；S1325／C1336）\n\n- 夕焼けのそばにいて的2006年8月月誌搜尋摘錄列出8月20日初日文章，摘錄顯示作者對不同歌曲反應有好有淡；原archive cache miss，曲名／成員無法識別。只記單人主觀感受，不當觀眾共識。新增1來源／1主張，更新既有A3開幕團體事件；0新團體事件／成員候選／人年／日期事實，research-only。詳見[H292稿](docs/research/akb-2006-team-a-a3-first-impression-h292.md)。\n\n' + inventory;
let readme = readText(repo + '/README.md');
readme = replaceOnce(readme, /^> 研究狀態（2026-11-07）：.*$/m,
  '> 研究狀態（2026-11-07）：R15累積1,324來源、1,336主張、1,056團體事件、3,903成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,586筆日期事實。完整名冊及人年分母仍unknown。H239–H292續查2005–2007早期活動與地域／生活階段線索；H281–H291核對お台場冒険王日程、攝影許可、活動異動、劇場／台場個人路線及天候分支；H292記錄A3初日一位作者的混合觀後初印象，不代表觀眾共識。History matrix 281列（280檢查／264缺口／16局部／1參考／0完整）；指定研究validator 294/294 PASS。H244–H292均research-only，runtime／存檔／replay／0.11未改。', 'README status');
readme = replaceOnce(readme, /^研究資料索引更新至2026-11-07，.*$/m,
  '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H292續查2005–2007早期活動、成員範圍、地域與生活階段入口；H274交叉核對早期甄選／排練／典禮人數，H275–H280記錄匿名成人式回顧、2007年FC活動與Team K粉絲路徑；H281–H291對照お台場冒険王官方日程、攝影許可、活動日異動、劇場／台場路線、酷熱退出、8/12雨天取消、8/21未定資訊、8/22フットサル同行及8/23三曲現場摘錄與回顧索引。H292新增1來源／1主張，記錄一位作者對A3初日的主觀混合印象並更新既有團體event；沒有新增事件列、成員／人年／日期事實；完整分母unknown。History matrix 281列（280檢查／264缺口／16局部／1參考／0完整）；指定研究驗證器294/294 PASS。H244–H292仍research-only，runtime／存檔／replay／0.11未改。詳見[H292研究稿](docs/research/akb-2006-team-a-a3-first-impression-h292.md)及[當前交接](CODEX_HANDOFF.md)。', 'README latest index');

Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, early_group_event_research_rows: events.length,
  member_event_candidates: 3903, early_member_event_candidates: 3903,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  latest_research_batch: 'H292', latest_research_batch_note: 'H292: One contemporaneous fan-blog archive excerpt records a single author’s mixed first impressions of the Team A A3 opening. The original article was not directly readable; songs/members are unidentified and this is not audience consensus. Adds 1 source and 1 claim, enriches the existing group event; adds no group-event row, member/person-year/date facts. Research-only.',
  latest_batch: 'H292', latest: 'H292', latest_batch_note: 'A3 opening first-impression archive excerpt; preserve one-author subjectivity and unknown song/member identity.',
  latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 0, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_new_member_years_added: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [],
  history_matrix_partial: 16, history_matrix_reference_only: 1,
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0 },
  h292_sources_added: 1, h292_claims_added: 1, h292_group_events_added: 0, h292_existing_group_events_updated: 1,
  h292_member_event_candidates_added: 0, h292_new_member_years_added: 0, h292_runtime_changed: false,
});

putJson(paths.sources, sources); putJson(paths.claims, claims); putJson(paths.events, events);
putJson(paths.matrix, matrix); putJson(paths.summary, summary); putText(paths.validator, validator); putText(paths.report, report);
putText(repo + '/PROGRESS.md', progress); putText(repo + '/TASKS.md', tasks); putText(repo + '/CODEX_HANDOFF.md', handoff);
putText(repo + '/DEBUG_HANDOFF.md', debug); putText(repo + '/SOURCE_INVENTORY.md', inventory); putText(repo + '/README.md', readme);
console.log(JSON.stringify({ batch: 'H292', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: 3903, known_member_years: 989, date_facts: 2586, matrix: matrix.counts }, null, 2));
