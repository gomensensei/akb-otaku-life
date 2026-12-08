import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };

const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  summary: 'output/r15-summary.json',
  report: 'docs/research/akb-2006-tokyo-greetings-festa-as-run-fan-account-h512.md',
};
const backupDir = 'output/r15/backups/H512-2026-11-19-preapply';
if (!existsSync(resolve(root, backupDir))) mkdirSync(resolve(root, backupDir), { recursive: true });
for (const path of Object.values(files)) {
  if (!existsSync(resolve(root, path))) continue;
  const destination = resolve(root, backupDir, path.replaceAll('/', '__'));
  if (!existsSync(destination)) {
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, path), destination);
  }
}

const sources = json(files.sources), claims = json(files.claims), events = json(files.events);
const matrix = json(files.matrix), summary = json(files.summary);
must(summary.latest_research_batch === 'H511' && summary.h511_validated === true, 'H512 must build on finalized H511.');
must(sources.at(-1)?.id === 'AKB15-S2076' && claims.at(-1)?.id === 'AKB15-C2196', 'Source/claim ID sequence changed; stop and reconcile before applying.');
must(matrix.rows.at(-1)?.id === 'H511' && matrix.counts.rows === 498 && matrix.counts.checks === 497 && matrix.counts.gap === 480, 'History matrix baseline changed; stop and reconcile before applying.');
const event = events.find((row) => row.id === 'akb-2006-tokyo-greetings-festa-pc-only-application');
must(event?.event_date === '2006-07-09' && event.member_ids.length === 0 && event.member_names_ja.length === 0, 'H512 must enrich the existing group event without adding an as-run cast.');

const newSources = [
  {
    id: 'AKB15-S2077',
    title: '福生市広報：福生市あいさつ運動ボランティア参加「東京あいさつフェスタ」報告',
    url: 'https://www.city.fussa.tokyo.jp/_res/projects/default_project/_page_/001/000/284/98.pdf',
    published_at: '2006-08-01',
    publication_date_status: 'The PDF is the August 1, 2006 issue of 広報ふっさ No.716; its page 8 reports on the July 9 festival after it took place.',
    retrieved_at: '2026-11-19',
    retrieval_status: 'direct official municipal PDF opened; issue date and event follow-up text visible',
    source_level: 'A_official_municipal_contemporaneous_event_report',
    observed_via: 'Directly opened the City of Fussa August 1, 2006 municipal newsletter PDF, page 8. It reports that the July 9 Tokyo Greetings Festa was held at Tokyo Metropolitan Gymnasium, describing the governor’s message, reports from local greeting initiatives, and greeting quizzes. This is an official local-government account of the event and its civic program; it does not mention AKB48, the mini-concert, access rules or audience totals.',
    content_sensitivity: 'public_civic_event_followup',
    rights_status: 'Metadata and concise factual paraphrase only; no PDF page image or full article reproduced.',
    claims: ['AKB15-C2197'],
  },
  {
    id: 'AKB15-S2078',
    title: 'ゆめのある子応援日記：第1回東京あいさつフェスタ＠東京体育館',
    url: 'https://rero9126.hatenablog.com/entry/20060709/asyoulike',
    published_at: '2006-07-09',
    publication_date_status: 'The permalink and search index date the entry July 9, 2006; no exact posting time was visible in the excerpt.',
    retrieval_status: 'search-index excerpt only; direct page fetch returned cache miss; full article not directly opened',
    retrieved_at: '2026-11-19',
    source_level: 'D_contemporaneous_personal_blog_search_index_excerpt',
    observed_via: 'A search result displayed the dated article title and a substantial body excerpt. The author says they attended and watched with three people, lists a two-song AKB48 mini-concert with 会いたかった followed by 未来の扉, describes watching from the third-floor area, and notes a companion who had travelled from Aichi. Direct retrieval returned a cache miss, so this remains one author’s indexed memory, not an official setlist or complete attendee/member roster. The remark about 増山加弥乃 is not used as individual attendance evidence.',
    content_sensitivity: 'public_single_fan_event_memory; no fan identity retained',
    rights_status: 'Concise attributed factual paraphrase only; no full blog text, images or comments copied.',
    claims: ['AKB15-C2198'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C2197',
    claim: '福生市2006年8月1日市報的活動後報告稱，第1回東京あいさつフェスタ已於2006-07-09在東京都体育館舉行；市報概述知事訊息、東京都內各地區問候運動成果報告與問候測驗。此份市政府材料沒有提AKB48，亦沒有列出音樂節目、出席名單或觀眾數。',
    source_ids: ['AKB15-S2077'],
    event_date: '2006-07-09',
    known_since: '2006-08-01',
    date_precision: 'The dated August 1 municipal issue is a next-month report of the completed July 9 event; it reports civic-program details only.',
    verification_status: 'direct_official_municipal_follow_up_report; event completion and civic program verified; AKB performance not covered by this source',
    scope: 'Use this report only to establish that the public festival took place and to summarize its civic program. It does not corroborate AKB48’s performance, planned-member list, access rules or audience size.',
    claim_type: 'OFFICIAL_MUNICIPAL_COMPLETED_EVENT_AND_CIVIC_PROGRAM_REPORT',
    module: 'GROUP_HISTORY_AND_EVENT_CONTEXT',
    sensitivity: 'public_civic_event',
    content_sensitivity: 'public_event_follow_up',
    rights_status: 'Concise factual paraphrase only.',
  },
  {
    id: 'AKB15-C2198',
    claim: '一篇網址及搜尋索引日期為2006-07-09的同期個人網誌，在原頁直接擷取失敗後仍可見其索引摘錄；作者自述到場觀看，記錄AKB48迷你演唱會為兩首歌，次序是《会いたかった》及《未来の扉》，並寫到自己從三樓觀看、同行者有從愛知縣遠征到場的人。這是單一作者的搜尋索引摘錄，不是官方歌單、完整陣容、座位／入場規則或代表性粉絲經驗；文中提及增山加彌乃不作個別出席證據。',
    source_ids: ['AKB15-S2078'],
    event_date: '2006-07-09',
    known_since: '2006-07-09',
    date_precision: 'The entry permalink and search index identify July 9, 2006; exact publication time is not visible and the original page returned a cache miss.',
    verification_status: 'one_contemporaneous_personal_account_search_index_excerpt_only; reported two-song setlist and travel viewpoint are attributed, not independently corroborated',
    scope: 'Attribute the two songs, third-floor viewpoint and Aichi travel companion to one search-index-only author. Do not infer the full cast, ticket access, transport route, audience response or other fans’ experience.',
    claim_type: 'SINGLE_FAN_AS_RUN_MINICONCERT_AND_REGIONAL_TRAVEL_MEMORY',
    module: 'GROUP_HISTORY_AND_FAN_REGIONAL_ACCESS',
    sensitivity: 'public_single_fan_account',
    content_sensitivity: 'single_author_event_memory_no_identity_retained',
    rights_status: 'Concise paraphrase only; no long quotation or images.',
  },
];

sources.push(...newSources);
claims.push(...newClaims);
for (const claim of newClaims) {
  for (const sourceId of claim.source_ids) {
    const source = sources.find((row) => row.id === sourceId);
    must(source && source.claims.includes(claim.id), `Broken source/claim backlink: ${sourceId} -> ${claim.id}`);
  }
}

event.source_ids = [...new Set([...event.source_ids, 'AKB15-S2077', 'AKB15-S2078'])];
event.claim_ids = [...new Set([...event.claim_ids, 'AKB15-C2197', 'AKB15-C2198'])];
event.actual_attendance = 'The official Chronicle confirms AKB48 group participation; one contemporaneous fan post visible only as a search-index excerpt reports a two-song mini-concert. The municipal report confirms the broader festival took place but does not mention AKB48. No individual as-run cast, total audience or any player’s outcome is verified.';
event.post_event_sources = [
  { source_id: 'AKB15-S2077', scope: 'Official City of Fussa August 2006 follow-up confirms the festival took place and describes civic-program elements; it does not mention AKB48 or a concert.' },
  { source_id: 'AKB15-S2078', scope: 'One search-index-only fan account reports two songs and one distant attendee viewpoint; original post unavailable, with no complete setlist or cast verified.' },
];
event.reported_setlist_accounts = [{
  source_id: 'AKB15-S2078',
  status: 'single_search_index_only_fan_report_not_officially_corroborated',
  songs_ja: ['会いたかった', '未来の扉'],
  reported_song_count: 2,
  scope: 'Attributed account only; not a complete program or official record.',
}];
event.regional_fan_memory = {
  source_id: 'AKB15-S2078',
  reported_viewpoint: 'author says they watched from the third-floor area',
  reported_companion_origin: 'Aichi Prefecture',
  status: 'single_search_index_only_personal_account',
  scope: 'No ticketing, transport, seat assignment, audience-representativeness or other-person identity inferred.',
};
event.scope_note += ' A City of Fussa follow-up confirms the civic festival occurred but says nothing about AKB48; a single search-index-only fan account reports a two-song mini-concert. Keep this setlist and regional viewpoint attributed, do not promote the fan excerpt to a verified full as-run program/cast, and keep all member attendance unassigned.';

const row = {
  id: 'H512',
  subject: '東京あいさつフェスタ的成行：地方政府活動後報告與一位觀眾所記兩曲Mini Live',
  year_range: '2006-07-09',
  claim_ids: ['AKB15-C2197', 'AKB15-C2198'],
  claim_source: files.claims,
  research_status: 'One directly opened City of Fussa follow-up confirms the civic festival occurred but does not mention AKB48; one contemporaneous attendee account is search-index-only after direct-page cache miss and supplies an attributed two-song setlist and regional viewpoint. Event H511 enriched; no complete as-run cast.',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Keep H511’s official announcement and official group-level Chronicle separate from the municipal follow-up and one fan’s search-index-only account. The municipal source confirms the festival and civic program, not the AKB mini-concert. Attribute 会いたかった／未来の扉, the third-floor viewpoint and an Aichi-origin companion only to the indexed author; the original post is unavailable. Do not infer a complete as-run cast/setlist, member attendance, access or ticket rules, a typical fan route, or player attendance. The Aichi detail may inspire a regional travel decision only as narrative design; it is not a measured regional fan base. No member/year/date-presence or runtime/save/replay/frozen v0.11 change; research-only.',
  evidence: [
    `${files.sources}#AKB15-S2077`,
    `${files.sources}#AKB15-S2078`,
    `${files.claims}#AKB15-C2197`,
    `${files.claims}#AKB15-C2198`,
    `${files.events}#akb-2006-tokyo-greetings-festa-pc-only-application`,
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S308',
    'docs/research/akb-2006-tokyo-greetings-festa-pc-application-h511.md',
    files.report,
  ],
  note: 'A civic event’s completed program and one fan’s small concert memory are different evidence layers. A far-away player can be offered a fictional travel or later-discovery route; this source does not establish that route’s availability, cost or representativeness.',
};
matrix.rows.push(row);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
matrix.date = '2026-11-19';

let validator = read(files.validator);
validator = validator.replaceAll("researchSummary.latest_research_batch==='H511'", "researchSummary.latest_research_batch==='H511'||researchSummary.latest_research_batch==='H512'");
validator = validator.replaceAll("'H511'].includes(researchSummary.latest_research_batch)", "'H511','H512'].includes(researchSummary.latest_research_batch)");
validator = validator.replace("'H510','H511','H512'].includes(researchSummary.latest_research_batch)?'2026-11-18'", "'H510','H511'].includes(researchSummary.latest_research_batch)?'2026-11-18'");
validator = validator.replace("requireValue(researchSummary.latest_research_batch==='H511'||researchSummary.latest_research_batch==='H512'&&researchSummary.latest_batch_runtime_changed", "requireValue((researchSummary.latest_research_batch==='H511'||researchSummary.latest_research_batch==='H512')&&researchSummary.latest_batch_runtime_changed");
const test = `\ncheck('H512 enriches the Tokyo Greetings Festa with a separate municipal follow-up and one attributed search-index-only attendee memory',()=>{\n const city=sources.find(x=>x.id==='AKB15-S2077'),fan=sources.find(x=>x.id==='AKB15-S2078'),c1=claims.find(x=>x.id==='AKB15-C2197'),c2=claims.find(x=>x.id==='AKB15-C2198'),event=groupEvents.find(x=>x.id==='akb-2006-tokyo-greetings-festa-pc-only-application'),r=historyMatrix.rows.find(x=>x.id==='H512'),report=readFileSync(resolve(root,'docs/research/akb-2006-tokyo-greetings-festa-as-run-fan-account-h512.md'),'utf8');\n requireValue(city?.source_level==='A_official_municipal_contemporaneous_event_report'&&city?.published_at==='2006-08-01'&&city?.url.includes('city.fussa.tokyo.jp')&&city?.retrieval_status.includes('direct official municipal PDF')&&fan?.source_level==='D_contemporaneous_personal_blog_search_index_excerpt'&&fan?.published_at==='2006-07-09'&&fan?.retrieval_status.includes('cache miss')&&fan?.observed_via.includes('not an official setlist'),'H512 must preserve the direct municipal source and the fan page’s search-index-only limitation.');\n requireValue(c1?.event_date==='2006-07-09'&&c1?.known_since==='2006-08-01'&&c1?.claim.includes('已於2006-07-09')&&c1?.claim.includes('沒有提AKB48')&&c2?.event_date==='2006-07-09'&&c2?.claim.includes('兩首歌')&&c2?.claim.includes('《会いたかった》')&&c2?.claim.includes('《未来の扉》')&&c2?.claim.includes('單一作者'),'H512 must keep municipal event completion distinct from the fan-attributed setlist.');\n requireValue(event?.source_ids.includes('AKB15-S2077')&&event.source_ids.includes('AKB15-S2078')&&event?.reported_setlist_accounts?.length===1&&event.reported_setlist_accounts[0].songs_ja.join('|')==='会いたかった|未来の扉'&&event.regional_fan_memory?.reported_companion_origin==='Aichi Prefecture'&&event?.member_ids.length===0&&event?.member_names_ja.length===0&&event?.planned_member_refs.length===20,'H512 must enrich the existing group event while leaving its named 20-person planned list distinct from unknown individual as-run attendance.');\n requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&r?.claim_ids.join('|')==='AKB15-C2197|AKB15-C2198'&&report.includes('原頁直接擷取失敗')&&report.includes('兩曲')&&report.includes('沒有把遠方粉絲')&&report.includes('未接入runtime'),'H512 remains research-only, with access and player outcomes unclaimed.');\n requireValue(sources.length>=2076&&claims.length>=2191&&groupEvents.length>=1557&&memberEvents.length>=5404&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows>=499&&historyMatrix.counts.checks>=498&&historyMatrix.counts.gap>=481,'H512 adds two sources/two claims and one research gap without adding an event or changing member/year/date denominators.');\n requireValue(researchSummary.latest_research_batch==='H512'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h512_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H512 leaves runtime, save/replay and frozen v0.11 unchanged.');\n});\n`;
must(validator.includes("check('H511 keeps the Tokyo Greetings Festa free-but-PC-only application, planned cast and group-only attendance separate'"), 'H511 validator insertion point missing.');
must(!validator.includes("check('H512 enriches the Tokyo Greetings Festa"), 'H512 validator block already exists.');
validator = validator.replace("\nconst result = {", `${test}\nconst result = {`);

const report = `# H512研究稿｜東京あいさつフェスタ的成行與一位遠方觀眾的兩曲記憶\n\n## 事件完成：地方政府同期報告\n\n福生市《広報ふっさ》2006年8月1日第716號第8頁，直接報告7月9日東京都体育館舉行的「東京あいさつフェスタ」。市報概述知事訊息、東京都內各地區問候運動成果報告、問候測驗等公民活動內容。這份活動後報告可補足H511的預告：公共活動確曾舉行；但它沒有提AKB48或演出歌單，不能單獨證明團體演出。AKB48團體參與仍依官方Chronicle，個別出席者依然不明。\n\n## 一位觀眾的同期記憶：兩首歌與遠征視角\n\n同日網址／搜尋索引所示的個人網誌標題為「第1回東京あいさつフェスタ＠東京体育館」。搜尋摘錄保留作者自述到場、從三樓觀看、同行者包括一位從愛知縣遠征而來的人，以及作者記下的AKB48迷你演唱會兩首歌：《会いたかった》與《未来の扉》。原頁直接擷取回傳cache miss；以上歌單、觀看位置與同行者出身均只作單一作者的索引摘錄，不是官方節目單或普遍觀眾情況。官方公告20名預定supporters仍不等於當日完整陣容；文中對增山加彌乃的評論不升格為個別出席證據。\n\n## 可供後續玩法研究的分岔（尚未實作）\n\n這組材料可支持「事前知道／當日參加／多年後讀到」三種不同入口：都內居民可比較免費入場與事前PC申請門檻；遠方角色可在旅行時間、收入、家庭責任或假期條件下考慮跨縣移動；沒去成的人可經朋友、地方新聞或後來的回顧才遇到這段歷史。愛知同行只屬該作者一例，不能當作遠征粉絲比例；也不知道玩家是否能成功登記、到場或看到任何特定成員。無消費、錯過或選擇其他生活都不設成失敗。\n\n以上仍是research-only場景設計，沒有接入事件排程、條件判斷、hidden粉絲度、稱號、存檔或runtime，也沒有完成遊戲內實玩。\n\n## H512增量與驗收界線\n\n新增2份來源、2項主張、1列矩陣缺口；更新H511既有團體活動事件，不新增第二個同場事件。成員候選、人年、日期presence及身份均新增0。索引預期2076來源／2191主張／1557群體事件／5404成員候選；421身份／1298已知人年（完整分母unknown）／3612日期presence；矩陣499列／498 checks／481 gaps。指定研究驗收器通過前，此稿不視為驗收完成。\n\n## 來源\n\n- [福生市《広報ふっさ》No.716（2006年8月1日）PDF](https://www.city.fussa.tokyo.jp/_res/projects/default_project/_page_/001/000/284/98.pdf)：第8頁活動後報告，直接開啟；確認節慶舉行及公民節目，不提AKB。\n- [AKB48 Official Blog：あいさつサポーター！](https://ameblo.jp/akihabara48/entry-10014137762.html)：H511直接開啟的預告與預定名單。\n- [AKB48 Official Chronicle](https://www.akb48.co.jp/about/chronicle/)：H511重開；確認團體層級參與，沒有完整個別名單。\n- [ゆめのある子応援日記：第1回東京あいさつフェスタ＠東京体育館](https://rero9126.hatenablog.com/entry/20060709/asyoulike)：同期個人網誌；只以2026-11-19搜尋索引摘錄查閱，原頁cache miss。\n`;

must(!existsSync(resolve(root, files.report)), 'H512 report already exists; stop before overwriting.');
write(files.report, report);
put(files.sources, sources); put(files.claims, claims); put(files.events, events); put(files.matrix, matrix); write(files.validator, validator);
summary.latest_research_batch = 'H512';
summary.latest_research_batch_date = '2026-11-19';
summary.latest_research_batch_note = 'H512 adds a direct City of Fussa post-event report confirming the civic festival occurred and one contemporaneous fan account available only as a search-index excerpt. The fan attributes a two-song AKB mini-concert (会いたかった / 未来の扉), third-floor viewpoint, and an Aichi-origin companion to their own visit; no official as-run cast or complete setlist is inferred. It enriches H511’s existing event; no member/year/date-presence rows or runtime changes.';
summary.latest_research_batch_counts = { sources: 2, sources_reused: 0, claims: 2, group_events_added: 0, group_events_updated: 1, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.sources = 2076;
summary.claims = 2191;
summary.group_event_research_rows = 1557;
summary.member_event_candidates = 5404;
summary.history_matrix_rows = 499;
summary.history_matrix_checks = 498;
summary.history_matrix_gaps = 481;
summary.history_matrix_gap = 481;
summary.current_history_matrix = { ...matrix.counts };
summary.h512_sources_added = 2;
summary.h512_claims_added = 2;
summary.h512_group_events_added = 0;
summary.h512_group_events_updated = 1;
summary.h512_member_rows_added = 0;
summary.h512_identities_added = 0;
summary.h512_member_years_added = 0;
summary.h512_date_presence_facts_added = 0;
summary.h512_runtime_changed = false;
summary.h512_validated = false;
summary.h512_backup = backupDir;
summary.latest_research_batch_runtime_changed = false;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = summary.latest_research_batch_counts;
put(files.summary, summary);
console.log(JSON.stringify({ batch: 'H512', sources: newSources.length, claims: newClaims.length, groupEventUpdated: event.id, newGroupEvents: 0, matrix: matrix.counts, backup: backupDir }, null, 2));
