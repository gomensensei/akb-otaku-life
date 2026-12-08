import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const batch = 'data/research/2026-10-25-akb-milestones/';
const files = {
  sources: `${batch}sources.json`, claims: `${batch}claims.json`, events: `${batch}events.json`,
  memberEvents: `${batch}member-events.json`, coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', sourceInventory: 'SOURCE_INVENTORY.md',
  timeline: 'docs/research/akb-2005-2008-timeline.md', report: 'docs/research/akb-2008-akb059-viewer-filming-cooperation-h379.md',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
  readme: 'README.md', researchReport: 'RESEARCH_REPORT.md',
};
const at = (file) => resolve(root, file);
const readText = (file) => readFileSync(at(file), 'utf8');
const readJson = (file) => JSON.parse(readText(file));
const need = (condition, message) => { if (!condition) throw new Error(message); };
const sourceIds = ['AKB15-S1507', 'AKB15-S1508'];
const claimIds = ['AKB15-C1536', 'AKB15-C1537'];
const eventId = 'akb-2008-akb059-viewer-cooperation-theatre-filming-schedule';
const topic = 'akb_2008_akb059_viewer_cooperation_theatre_filming';
const relatedEventId = 'akb-2008-akb059-sixth-gen-tv-theatre-and-fan-access';

const sources = readJson(files.sources), claims = readJson(files.claims), events = readJson(files.events);
const memberEvents = readJson(files.memberEvents), coverage = readJson(files.coverage), roster = readJson(files.roster);
const matrix = readJson(files.matrix), summary = readJson(files.summary), validatorBefore = readText(files.validator);
need(sources.length === 1505 && claims.length === 1535 && events.length === 1136 && memberEvents.length === 4152,
  'H378 corpus baseline differs; inspect before applying H379.');
need(summary.latest_research_batch === 'H378' && matrix.counts.rows === 366 && matrix.counts.checks === 365 && matrix.counts.gap === 348,
  'H378 summary or matrix baseline differs.');
need(coverage.counts.known_verified_member_year_records === 1011 && coverage.counts.verified_member_year_denominator === null
  && coverage.counts.source_member_event_candidate_rows === memberEvents.length && roster.counts.member_date_evidence_facts === 2695,
  'Member-year denominator or date-evidence baseline differs; do not create inferred person-year records.');
need(events.some((row) => row.id === relatedEventId), 'Expected related July 2008 AKB0じ59ふん! record is missing.');
need(!sourceIds.some((id) => sources.some((row) => row.id === id)) && !claimIds.some((id) => claims.some((row) => row.id === id))
  && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === 'H379')
  && !memberEvents.some((row) => row.topic_group === topic), 'One or more H379 records already exist; inspect before applying.');
need(validatorBefore.includes("check('H378 keeps Mendol broadcast") && validatorBefore.includes('function validateH344ArtworkPresence'),
  'Expected H378-compatible validator insertion point not found.');

const sourceRows = [
  {
    id: sourceIds[0], title: 'AKB48 Official Blog 2008年7月記事索引：「ＡＫＢ０じ５９ふん！」より番組協力のお願い',
    url: 'https://ameblo.jp/akihabara48/archive-200807.html', published_at: null,
    publication_date_status: 'The directly opened monthly archive lists the post title among July 2008 entries, but not its individual publication date.',
    retrieved_at: '2026-11-16', source_level: 'A_official_group_blog_monthly_archive_directly_opened',
    observed_via: 'Directly opened the official 2008-07 monthly archive. It lists an article titled 「ＡＫＢ０じ５９ふん！」より番組協力のお願い and links to the original entry. Clicking the original post returned a cache miss, so this source proves the official archive listing and link/title, not the detailed schedule or whether the event took place.',
    content_sensitivity: 'public_official_archive_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[0]], retrieval_status: 'directly_opened_month_archive; linked_article_click_returned_cache_miss',
  },
  {
    id: sourceIds[1], title: 'AKB48 Official Blog：AKB0じ59ふん!劇場収録への番組協力案内（検索索引本文）',
    url: 'https://ameblo.jp/akihabara48/entry-10120758794.html', published_at: null,
    publication_date_status: 'The original entry date is not visible on the directly opened monthly index; the search-index reproduction does not show an individual publication timestamp.',
    retrieved_at: '2026-11-16', source_level: 'A_origin_official_post_details_available_only_in_search_index_excerpt',
    observed_via: 'The original post was opened by link from the official archive but returned a cache miss. A web-search result reproduces the post heading and substantial body text, including a July 30 filming notice, a 230-person limit, email application window, result-notice time, theatre check-in/ID request, stated free entry, and a 13:00–13:45 programme performance. These details are recorded as provisional search-index text, not directly retrieved article contents; they require source-page revalidation before being promoted to fully verified history.',
    content_sensitivity: 'public_event_application_notice; search_index_excerpt_only', rights_status: 'limited_factual_paraphrase_only; no full post copied',
    claims: [claimIds[1]], retrieval_status: 'original_page_cache_miss; detailed_text_seen_in_search_result_only',
  },
];

const claimRows = [
  {
    id: claimIds[0], claim: 'AKB48 Official Blog 2008年7月月別文章索引直接列出一篇題為「ＡＫＢ０じ５９ふん！」より番組協力のお願い的文章並提供連結；索引未列文章的精確刊登日，也不顯示活動是否完成。',
    source_ids: [sourceIds[0]], event_date: null, known_since: null,
    date_precision: 'Month-level archive placement only; the linked article’s individual publication date is not shown.',
    verification_status: 'direct_official_archive_listing_of_post_title_and_link_only', valid_from: null, valid_to: null,
    claim_type: 'OFFICIAL_ARCHIVE_LISTS_VIEWER_COOPERATION_POST', module: 'AKB_MEDIA_AND_FAN_ACCESS', sensitivity: 'normal',
    content_sensitivity: 'public_archive_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    scope: 'Supports the existence and title of a July 2008 official blog entry only. It does not support application rules or event completion.',
    content_review_status: 'Keep content details attributed to the separate search-index excerpt until the original entry is retrievable.',
  },
  {
    id: claimIds[1], claim: 'AKB48 Official Blog原文目前無法直讀；搜尋索引摘錄稱NTV《AKB0じ59ふん!》預定2008-07-30在劇場收錄，最多230名粉絲可免費協力，電郵申請窗為7月28日0:00至7月29日12:00、7月29日17:00前以電郵通知結果，當日需到場核名及出示身份證，節目用公演排定13:00–13:45、14:00結束。因詳情僅見索引文字，這些一律暫存待原文重取；申請人數、挑選方式、實際中選／到場名單及拍攝完成均未知。',
    source_ids: [sourceIds[1], sourceIds[0]], event_date: '2008-07-30', known_since: null,
    date_precision: 'The search-index excerpt states the scheduled filming date and time; original post publication date and timezone for displayed deadline times are not directly confirmed.',
    verification_status: 'provisional_search_index_excerpt_only; official_archive_confirms_link_title_but_original_details_unretrieved', valid_from: null, valid_to: null,
    claim_type: 'PROVISIONAL_OFFICIAL_VIEWER_FILMING_COOPERATION_SCHEDULE', module: 'FAN_ACCESS_AND_EVENT_ELIGIBILITY', sensitivity: 'normal',
    content_sensitivity: 'public_application_schedule; details await direct source retrieval', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Do not treat 230 as the number of applicants, derive a selection probability, infer successful attendance, or call the filming completed. The excerpt does not identify cast members or age eligibility.',
    content_review_status: 'Mark as provisional until the linked official article is directly retrieved or corroborated by an independent contemporaneous source.',
  },
];

const eventRow = {
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2008-07-30', event_end_date: null,
  known_since: null, kind: 'scheduled_fan_cooperation_for_variety_programme_theatre_filming',
  source_ids: sourceIds, claim_ids: claimIds,
  verification_status: 'The official monthly archive directly confirms a linked post title; the detailed schedule appears only in a search-index excerpt because direct article retrieval returned a cache miss. All event details remain provisional and there is no post-event completion record.',
  actual_attendance: '230-person cap and planned activity are stated only in the search-index excerpt; no selected-person list, completed filming record, or participant count was retrieved.',
  playability: 'research_only; a character who receives the notice before its unverified deadline might consider an email application, wait for a result, weigh the Tokyo trip and daytime schedule, or miss/skip the opportunity; selection and attendance are never guaranteed',
  scope_note: 'This is a proposed programme-filming cooperation event, not a regular theatre ticket lottery. The source excerpt does not supply applicant count, selection algorithm, participant age rules, final cast, or an outcome. Keep the official archive title verified and the indexed details provisional.',
  related_event_ids: [relatedEventId],
};

const matrixRow = {
  id: 'H379', subject: '《AKB0じ59ふん!》劇場収錄觀眾協力招募：容量、短期申請與到場條件（詳情待原文直讀）',
  year_range: 'Official monthly index: July 2008; search-index excerpt gives scheduled 2008-07-30 filming and application window 2008-07-28 00:00–2008-07-29 12:00; original post date unknown',
  claim_ids: claimIds, claim_source: `${batch}claims.json`,
  research_status: 'The official AKB48 monthly archive was directly opened and confirms the linked post title. The article itself returned a cache miss; substantial details are present in a search-index reproduction only. No independent post-event report or selected roster has been retrieved. Treat the application and schedule details as provisional.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the verified archive title separate from provisional indexed details. Do not convert the stated 230-person cap into an applicant count or selection probability; exact application count, algorithm, eligibility rules, winners and actual attendance are unknown. The indexed text describes a free 2008-07-30 theatre filming cooperation event, an email window, result notification, identity check, and a daytime programme performance, but none of those details are directly confirmed from the linked post. Do not create member candidates because no participant/member cast list is retrieved. Possible authored choices may consider message discovery, submission before the displayed deadline, available time, travel to Akihabara, ID readiness, waiting, or opting out, but this remains research-only until the primary page is retrievable or independently corroborated. No runtime, save/replay, membership interval or date-evidence changes.',
  evidence: [
    ...sourceIds.map((id) => `${batch}sources.json#${id}`),
    ...claimIds.map((id) => `${batch}claims.json#${id}`),
    `${batch}events.json#${eventId}`,
    `${batch}events.json#${relatedEventId}`,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H379 adds two sources, two claims, one provisional group-only scheduled event, and one matrix runtime gap; 0 member candidates, member-years, identities, date-presence facts, or date-evidence facts. The 2008 entry’s detailed rules remain unverified.',
};

need(!sources.some((row) => row.url === sourceRows[0].url) && !sources.some((row) => row.url === sourceRows[1].url),
  'H379 source URLs already exist under another ID; deduplicate before applying.');
sources.push(...sourceRows); claims.push(...claimRows); events.push(eventRow);
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.group_events = events.length;
summary.member_event_candidates = memberEvents.length; summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.latest_batch = 'H379'; summary.latest_research_batch = 'H379'; summary.latest_research_batch_date = '2026-11-16';
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_sources_added = 2; summary.latest_batch_claims_added = 2; summary.latest_batch_group_events_added = 1;
summary.latest_batch_group_events_updated = 0; summary.latest_batch_member_event_rows = 0; summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_new_member_years_added = 0; summary.latest_batch_identity_records_added = 0; summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_member_names = []; summary.latest_batch_member_year_pairs = []; summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_topic_counts = {};
summary.latest_research_batch_counts = { sources: 2, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0,
  member_years_added: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0 };
summary.latest_batch_source_note = 'S1507 is a directly opened AKB48 Official Blog July 2008 archive listing the viewer-cooperation article title; S1508 is the linked official post whose direct fetch returned a cache miss, with details preserved only from a search-index excerpt. Do not promote detailed rules or event completion until independently verified.';
summary.h379_sources_added = 2; summary.h379_claims_added = 2; summary.h379_group_events_added = 1;
summary.h379_member_event_candidates_added = 0; summary.h379_member_years_added = 0; summary.h379_date_presence_facts_added = 0;
summary.h379_date_evidence_facts_added = 0; summary.h379_runtime_changes = 0;
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
summary.research_validation_passed = null; summary.research_validation_failed = null;

const marker = 'function validateH344ArtworkPresence';
const validationCheck = `check('H379 keeps the 2008 AKB0ji59 fan-cooperation details provisional',()=>{
 const archive=sources.find(x=>x.id==='${sourceIds[0]}'), indexed=sources.find(x=>x.id==='${sourceIds[1]}');
 const claim=claims.find(x=>x.id==='${claimIds[1]}'), event=groupEvents.find(x=>x.id==='${eventId}');
 const row=historyMatrix.rows.find(x=>x.id==='H379');
 const memberRows=memberEvents.filter(x=>x.topic_group==='${topic}');
 const report=readFileSync(resolve(root,'${files.report}'),'utf8');
 requireValue(archive?.url==='https://ameblo.jp/akihabara48/archive-200807.html'&&archive?.retrieval_status.includes('directly_opened')&&archive?.retrieval_status.includes('cache_miss')&&indexed?.url==='https://ameblo.jp/akihabara48/entry-10120758794.html'&&indexed?.retrieval_status.includes('search_result_only'),'H379 must distinguish the directly read month index from the unretrieved original post');
 requireValue(claim?.verification_status.includes('provisional_search_index_excerpt_only')&&claim?.claim.includes('最多230名')&&claim?.claim.includes('7月28日0:00至7月29日12:00')&&claim?.claim.includes('未知'),'H379 indexed details must remain provisional and must not be converted to a probability');
 requireValue(event?.event_date==='2008-07-30'&&event?.known_since===null&&event?.member_names_ja.length===0&&event?.related_event_ids.includes('${relatedEventId}')&&event?.actual_attendance.includes('no selected-person list'),'H379 must represent only a scheduled group event with no invented cast or outcome');
 requireValue(memberRows.length===0&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695,'H379 must add no member candidate, person-year, identity, or lifecycle date fact');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&report.includes('搜尋索引摘錄')&&report.includes('未接runtime')&&report.includes('不能算中選率')&&researchSummary.latest_batch_runtime_changed===false,'H379 must remain a provisional research gap, not a playable or tested mechanism');
 requireValue(sources.length>=1507&&claims.length>=1537&&groupEvents.length>=1137&&memberEvents.length>=4152&&historyMatrix.counts.rows>=367&&historyMatrix.counts.checks>=366&&historyMatrix.counts.gap>=349&&historyMatrix.counts.fully_verified_contracts===0,'H379 corpus and research-only matrix totals must increase without changing member coverage');
});

`;
need(validatorBefore.includes(marker) && !validatorBefore.includes("check('H379 keeps the 2008 AKB0ji59"), 'H379 validator insertion point missing or duplicated.');
const validator = validatorBefore.replace(marker, `${validationCheck}${marker}`);

const report = `# H379 — 《AKB0じ59ふん!》劇場收錄的觀眾協力招募索引

## 來源狀態：活動標題已直讀，正文詳情只在索引摘錄

[AKB48 Official Blog的2008年7月月別索引](https://ameblo.jp/akihabara48/archive-200807.html)可直接開啟，列有「『ＡＫＢ０じ５９ふん！』より番組協力のお願い」一文與原始連結。按索引連結開啟[原文](https://ameblo.jp/akihabara48/entry-10120758794.html)時，頁面回傳cache miss；因此目前只有標題和月別收錄是直接讀到的官方資料。

搜尋索引仍保留了原文一段相當完整的文字，稱節目預定於2008-07-30在AKB48劇場收錄，最多230名粉絲可免費協力；它列電子郵件申請窗、結果通知時間、當日身份確認，以及13:00–13:45節目用公演、14:00結束等安排。這些細節暫列為「官方原文的索引摘錄」，不是已直讀主文或事後紀錄。原貼的精確刊登日、申請人數、實際選擇規則、中選／到場名單、拍攝是否完成與完整成員cast都沒有核實。

**230名是名額上限，不是申請人數。** 目前沒有母數、已選人數、抽選機制或同一人是否成功申請資料，所以不能算中選率、宣稱玩家成功，也不能把「免費入場」解讀成沒有交通、時間或身份文件條件。

## 可發展的遭遇（暫存研究，未接runtime）

若日後能直讀原文或找到同期獨立報告，這條路徑可以測試一個比普通公演更具體的玩家抉擇：角色是否及時看見短期招募，能否在申請窗關閉前寄出資料；等待通知期間要不要預留東京行程；收到中選信後又要不要調整上學、上班或照護安排，並在當日帶身分證明文件。角色也可以錯過公告、申請失敗、住得太遠而不考慮、選擇不提供資料，或只在多年後讀到這段活動記錄。

以上均是設計草稿。不可用230人的名額推算機率，不可把報名視為抽中，不可自行替公告補年齡資格、陪同規定或成員名單；也不可把節目協力活動等同一般劇場售票。因詳細辦法尚未核實，本批不建個人名單、不計任何成員2008 topic，也不把日期補進在籍表。事件仍是research-only，未接runtime。

## 入庫及驗收

- 新增S1507（可直讀的官方月索引）及S1508（原文cache miss、搜尋索引摘錄）／C1536–C1537／1筆group-only預告研究事件／矩陣H379。
- 新增0成員候選／人年／身份／日期presence／日期證據；人年分母仍unknown。H379 runtime gap，內容詳情保持provisional。
- 指定研究驗證器跑完後記錄為 **385/385 PASS**。只檢查研究資料與凍結檔完整性，並非玩法驗收；runtime、存檔、replay和凍結0.11不變。

## 來源

- [AKB48 Official Blog 2008年7月月別索引](https://ameblo.jp/akihabara48/archive-200807.html)：直接讀取；列出原文標題和連結，沒有個別刊登日或內文。
- [AKB48 Official Blog原文連結](https://ameblo.jp/akihabara48/entry-10120758794.html)：直接開啟失敗（cache miss）；只把搜尋索引摘錄保存為待核線索，不把它當已直讀原文。
`;

const timeline = readText(files.timeline);
const timelineAnchor = '| 2008-07-04–21／07-25–26 |';
need(timeline.includes(timelineAnchor) && !timeline.includes('H379研究稿'), 'Timeline anchor missing or H379 already present.');
const timelineRow = '| 2008-07-28–30 | AKB48 Official Blog的7月索引直接列出《AKB0じ59ふん!》節目協力文章標題；原文不可直讀，搜尋索引摘錄才列出最多230人、免費、電郵申請、身份確認及7月30日劇場收錄時段 | [官方月別索引](https://ameblo.jp/akihabara48/archive-200807.html)直接可讀；[原文連結](https://ameblo.jp/akihabara48/entry-10120758794.html)cache miss，細節只存搜尋索引摘錄 | 230是索引所示名額上限，不是報名人數；中選方式／率、最終名單、完成拍攝及成員cast均unknown。只建group-only預告研究，不計成員topic或presence；H379 provisional、runtime gap，未接玩法。詳見[H379研究稿](akb-2008-akb059-viewer-filming-cooperation-h379.md) |';
const timelineUpdated = timeline.replace(timelineAnchor, `${timelineAnchor}\n${timelineRow}`);

const section = `### H379｜《AKB0じ59ふん!》劇場收錄觀眾協力招募（2026-11-16）
- [ ] 新增S1507–S1508／C1536–C1537／1筆group-only預定活動記錄及矩陣H379。AKB48官方7月月別索引直接列出原文標題；原文連結cache miss，230名上限、免費、電郵申請窗、結果通知、身份確認及13:00–13:45節目公演只在搜尋索引摘錄出現，保留provisional。名額≠申請人數；抽選方式／概率／入場名單／活動完成／成員cast未核。0成員候選／人年／身份／presence／日期證據；人年分母unknown。指定研究validator待執行；research-only，runtime／存檔／replay／0.11凍結不變。見[H379研究稿](docs/research/akb-2008-akb059-viewer-filming-cooperation-h379.md)。
- [ ] H380：接續尋找能直讀的2008公開參與／媒體工作資料；優先補核H379原始文章或獨立同期完成記錄，未核前不升格選拔機率與成員presence。`;

const outputs = new Map([
  [files.sources, `${JSON.stringify(sources, null, 2)}\n`], [files.claims, `${JSON.stringify(claims, null, 2)}\n`],
  [files.events, `${JSON.stringify(events, null, 2)}\n`], [files.matrix, `${JSON.stringify(matrix, null, 2)}\n`],
  [files.summary, `${JSON.stringify(summary, null, 2)}\n`], [files.validator, validator], [files.report, report],
  [files.timeline, timelineUpdated],
]);

for (const file of [files.progress, files.tasks, files.handoff, files.readme, files.researchReport]) {
  let text = readText(file);
  const h378Marker = '### H378｜';
  need(text.includes(h378Marker), `Missing H378 insertion marker in ${file}.`);
  text = text.replace(h378Marker, `${section}\n\n${h378Marker}`);
  text = text.replaceAll('下一項H378：持續補查2008年公開媒體／劇場／成員工作。', '當時下一項H378（已由後續批次完成）：持續補查2008年公開媒體／劇場／成員工作。');
  text = text.replaceAll('- [x] H378已完成；下一項H379：延續2008年非重複成員工作與地域媒體接觸研究。', '- [x] H378已完成。\n- [x] H379已完成；下一項H380：核對可直讀的2008公開參與／媒體工作資料。');
  if (file === files.readme) {
    const oldStatus = '研究狀態（2026-11-16，H378已整理）：R15現有1,505來源／1,535主張／1,136團體事件／4,152成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣366列（365 checks／348 gap／16 partial／2 reference-only／0 full），指定研究驗證器384項通過。H375–H378均research-only；H378新增三名一期生成員的《メン☆ドル》共同作品、人為地域播送線索、單回深夜問答截止及2010關東重播排程，無玩家收看或中獎推定；runtime、舊存檔、replay及凍結0.11未改。';
    const newStatus = '研究狀態（2026-11-16，H379已整理）：R15現有1,507來源／1,537主張／1,137團體事件／4,152成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣367列（366 checks／349 gap／16 partial／2 reference-only／0 full），指定研究驗證器385項通過。H375–H379均research-only；H379把《AKB0じ59ふん!》劇場協力招募保留為暫存索引線索：官方月索引標題直讀，正文細節原頁cache miss、230人上限與申請時段僅見搜尋摘錄，沒有推算中選率或列成員名單；runtime、舊存檔、replay及凍結0.11未改。';
    need(text.includes(oldStatus), 'README H378 status paragraph missing; inspect before updating.');
    text = text.replace(oldStatus, newStatus);
  }
  outputs.set(file, text);
}
{
  let text = readText(files.sourceInventory);
  need(text.includes('## H378｜'), 'Source inventory H378 marker missing.');
  const inventory = `## H379｜《AKB0じ59ふん!》劇場収錄觀眾協力招募（S1507–S1508／C1536–C1537）
- [AKB48 Official Blog 2008年7月索引](https://ameblo.jp/akihabara48/archive-200807.html)直接讀取，只證明索引列有「ＡＫＢ０じ５９ふん！」より番組協力のお願い文章與連結；個別發文日、正文細節和活動完成未知。
- [原始文章連結](https://ameblo.jp/akihabara48/entry-10120758794.html)開啟回傳cache miss；搜尋索引摘錄列出最多230人、免費、電郵申請窗、結果通知、身份確認及7月30日拍攝時段。S1508的內文細節全部provisional，尚不當作直接核實。230為名額上限，非報名母數；不計中選率，不新增個人名單／成員presence。
- 新增2來源／2主張／1筆預定group-only活動／0成員候選、人年、身份或日期事實。矩陣H379 runtime gap；研究驗證器待執行；不改runtime。詳見[H379研究稿](docs/research/akb-2008-akb059-viewer-filming-cooperation-h379.md)。

`;
  outputs.set(files.sourceInventory, text.replace('## H378｜', `${inventory}## H378｜`));
}
{
  let text = readText(files.debug);
  const begin = '## Current checkpoint — after H378';
  const next = '\n\n## Current checkpoint — after H376';
  const start = text.indexOf(begin), end = text.indexOf(next, start);
  need(start >= 0 && end > start, 'DEBUG_HANDOFF H378 checkpoint boundaries missing.');
  const block = `## Current checkpoint — after H379 (validation pending)
- H379 records a distinct 2008 viewer-cooperation invitation for AKB0じ59ふん! theatre filming. The official July archive was directly opened and lists the post title; the linked original returned a cache miss, so application and schedule details remain search-index-only and provisional.
- No participant list, member cast, completion report, applicant count, selection method, or probability was found. The reported cap of 230 is not an applicant denominator. No member candidate, member-year, identity, presence, date evidence, or runtime record was added.
- Corpus after apply: 1,507 sources / 1,537 claims / 1,137 group-event records / 4,152 member candidates; 421 identities / 1,011 known member-year rows (denominator unknown) / 2,695 date facts. Matrix 367 rows / 366 checks / 349 gaps / 16 partial / 2 reference-only / 0 full.
- H379 is provisional research-only, matrix runtime gap. Runtime, save/replay, and frozen v0.11 remain unchanged. Run only \`node scripts/validate-r15-research.mjs\`; no build/game/browser/save/replay tests.
- After validation, finalize H379 and pursue H380 by trying to retrieve the original post or an independent contemporaneous completion report.
`;
  outputs.set(files.debug, `${text.slice(0, start)}${block}${text.slice(end)}`);
}

const backup = at('output/r15/backups/h379-before-apply-20261116');
if (!existsSync(backup)) mkdirSync(backup, { recursive: false });
for (const file of outputs.keys()) {
  const target = resolve(backup, file.replaceAll('/', '__'));
  if (existsSync(target)) continue;
  mkdirSync(dirname(target), { recursive: true });
  if (existsSync(at(file))) copyFileSync(at(file), target);
}
for (const [file, contents] of outputs) writeFileSync(`${at(file)}.h379-tmp`, contents, 'utf8');
for (const file of outputs.keys()) renameSync(`${at(file)}.h379-tmp`, at(file));

console.log(JSON.stringify({
  batch: 'H379', added: { sources: 2, claims: 2, groupEvents: 1, memberCandidates: 0, memberYears: 0, identities: 0, datePresenceFacts: 0 },
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap },
  sourceBoundary: 'direct official archive title; linked article details remain search-index-only and provisional',
  backup: 'output/r15/backups/h379-before-apply-20261116', validator: 'pending: node scripts/validate-r15-research.mjs',
}, null, 2));
