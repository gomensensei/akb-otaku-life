import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json', validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const read = (p) => JSON.parse(readText(p));
const writeText = (p, text) => writeFileSync(resolve(root, p), text, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (items) => [...new Set(items)];
const sourceId = 'AKB15-S1614';
const claimIds = ['AKB15-C1645', 'AKB15-C1646'];
const eventId = 'akb-2023-team8-nine-year-documentary-review-panel';
const documentaryId = 'akb-2023-team8-nine-year-documentary-announced';
const sources = read(paths.sources), claims = read(paths.claims), events = read(paths.events), memberEvents = read(paths.members);
const summary = read(paths.summary), matrix = read(paths.matrix), coverage = read(paths.coverage), roster = read(paths.roster);
const validatorText = readText(paths.validator);
need(sources.length === 1611 && claims.length === 1644 && events.length === 1213 && memberEvents.length === 4401
  && coverage.counts.known_verified_member_year_records === 1070 && coverage.counts.verified_member_year_denominator === null
  && roster.date_evidence.length === 2875 && matrix.counts.rows === 396 && matrix.counts.checks === 395 && matrix.counts.gap === 378
  && summary.latest_research_batch === 'H408', 'Expected validated H408 corpus; refusing to apply H409 over a different batch.');
need(!sources.some((row) => row.id === sourceId) && claimIds.every((id) => !claims.some((row) => row.id === id))
  && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === 'H409'), 'H409 identifiers already exist; refusing duplicate import.');
const existingDocumentary = events.find((row) => row.id === documentaryId);
need(existingDocumentary, 'H409 should enrich the existing scheduled documentary event.');

const backup = resolve(root, 'output/r15/backups/H409-2026-11-16');
mkdirSync(backup, { recursive: true });
for (const p of [...Object.values(paths), ...docs, 'docs/research/akb-2023-team8-nine-year-finale-and-service-transition-h408.md']) {
  const from = resolve(root, p), to = resolve(backup, p.replaceAll('/', '__'));
  need(existsSync(from), 'Missing H409 input before backup: ' + p);
  if (!existsSync(to)) copyFileSync(from, to);
}

const source = {
  id: sourceId, title: 'CSテレ朝チャンネル／テレビ朝日官方：Team 8紀錄片節目審議會議事錄',
  url: 'https://www.tv-asahi.co.jp/ch/proceedings/pdf/202310_banshin.pdf', published_at: '2023-10',
  publication_date_status: 'Official October 2023 program-review minutes; the documented committee meeting took place in September 2023.',
  retrieved_at: '2026-11-16', source_level: 'A_official_broadcaster_program_review_minutes',
  observed_via: 'Directly opened the official CS One-Ten/TV Asahi 33rd program-review PDF. It identifies the Team 8 documentary as a deliberated programme, describes its 27-member roundtable filmed the day after the April 30 concert after two members had graduated, and records reviewer and producer comments. This proves the programme had been produced and presented for review by September; the minutes do not independently record its exact June 10 broadcast as-run.',
  content_sensitivity: 'public_broadcast_program_history_and_editorial_feedback', rights_status: 'limited_factual_paraphrase_only',
  claims: claimIds, retrieval_status: 'directly_opened_official_primary_document',
};
sources.push(source);
const claimRows = [
  {
    id: claimIds[0], claim: 'テレ朝チャンネル／CS-One Ten於2023年10月公開的第33回放送番組審議会議事錄，把《AKB48 Team8 9年間のキセキ》列為審議節目；記錄稱紀錄片以4月30日演唱會後翌日錄製的27名成員座談會為軸，將座談關鍵詞連接過去影像、按時間回顧Team 8九年。議事錄說兩名在最後演唱會當日畢業的成員沒有參與此座談。呢個支持「節目已製作並於2023年9月交審議」；文件本身未核實6月10日實際播出日期。',
    source_ids: [sourceId], event_date: '2023-09', known_since: '2023-10',
    date_precision: 'The official minutes give only the month of committee review and their October publication month.',
    verification_status: 'verified_official_program_review_and_production_content; exact_airdate_unconfirmed_by_this_source',
    scope: 'The 27-person roundtable count is the committee report’s programme description, not a full interview transcript or a fresh 2023 AKB membership roster. Do not infer individual participants or the precise June broadcast completion from these minutes.',
  },
  {
    id: claimIds[1], claim: '同一官方審議會議事錄逐條記錄委員對節目的意見：有人希望加入較廣泛／非核心飯的聲音、離隊成員及其理由，也有人建議補充總選舉制度及學業兼顧背景；節目負責人回應承認加入粉絲聲音及深談離隊者可能令呈現更立體。以上只是節目審議委員及製作方的公開評語，不是粉絲民意調查、離隊理由資料或成員本人發言。',
    source_ids: [sourceId], event_date: '2023-09', known_since: '2023-10',
    date_precision: 'Official minutes published in October record a September review; no exact session day is provided.',
    verification_status: 'verified_attributed_review_panel_feedback_and_producer_response',
    scope: 'Attribute each view to the review committee or programme representative; never generalize as audience consensus or fabricate personal reasons for departure.',
  },
];
claims.push(...claimRows);

const documentary = existingDocumentary;
documentary.source_ids = unique([...documentary.source_ids, sourceId]);
documentary.related_event_ids = unique([...(documentary.related_event_ids ?? []), eventId]);
documentary.official_program_review = {
  event_id: eventId, reviewed_in: '2023-09', published_in: '2023-10',
  review_minutes_source_id: sourceId, production_confirmed_by_review: true,
  june_10_broadcast_actual_completion_confirmed_by_minutes: false,
  scope: 'Program content was presented to the official broadcaster review committee; the minutes do not explicitly verify the announced June 10 transmission.',
};
documentary.actual_attendance = 'not confirmed: the April 30 notice announced the programme; official September program-review minutes later confirm a produced programme was deliberated. Those minutes do not explicitly verify the scheduled June 10 transmission or a player’s access/viewing.';
documentary.scope_note += ' H409 adds later official review minutes as production/content evidence only; exact June airing and individual reception remain unconfirmed by that source.';
const reviewEvent = {
  id: eventId, generation: 8, member_ids: [], member_names_ja: ['AKB48 Team 8'], event_date: '2023-09', known_since: '2023-10',
  kind: 'official_broadcaster_program_review_of_team8_documentary', source_ids: [sourceId], claim_ids: claimIds,
  verification_status: 'verified_official_review_minutes; committee_month_known_exact_day_unknown',
  actual_attendance: 'The official review minutes confirm the programme was presented for committee deliberation; exact June 10 broadcast completion is not established by these minutes.',
  playability: 'research_only; a player may encounter the announced documentary, later coverage of its review, another retrospective, or none of these routes.',
  scope_note: 'The committee’s criticism and the producer response are attributed institutional opinions, not universal fan sentiment. No named 27-person roundtable cast is inferred.',
  reviewed_program: 'AKB48 Team8 9年間のキセキ', reviewed_month: '2023-09', minutes_publication_month: '2023-10',
  reported_roundtable_member_count: 27, reported_roundtable_recording_relative_time: 'day after the 2023-04-30 final concert',
  reported_exclusions: 'two members who graduated on 2023-04-30 were not part of the next-day roundtable',
  review_panel_topics: ['requested broader and non-core fan perspectives', 'requested deeper context on departing members', 'suggested explaining election mechanics and balancing school commitments'],
  review_opinion_scope: 'Specific committee comments only; not a fan survey or proof of the former members’ reasons for leaving.',
  related_event_ids: [documentaryId, 'akb-2023-team8-last-concert-and-pause'],
};
events.push(reviewEvent);

matrix.rows.push({
  id: 'H409', subject: '《9年間のキセキ》延後回看：製作內容審議、缺席的粉絲視角與播出日期界線', year_range: '2023-04-30 to 2023-10',
  claim_ids: ['AKB15-C1644', ...claimIds], claim_source: akb + 'claims.json',
  research_status: 'An official broadcaster review record confirms that the Team 8 retrospective documentary was produced and presented to a September 2023 program-review committee, describes a 27-member post-concert roundtable and its archive-based structure, and records attributed reviewer feedback and the producer response. The minutes are not an as-run log for the announced June 10 broadcast, and they do not name the 27 interviewees.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the April 30 scheduled/announced TV route, later review of the produced documentary, and exact broadcast completion as separate evidence states. The player may have paid-TV access, later discover the documentary, see only a review summary, miss all routes, or prefer the actual fan memories that the review panel said were absent. Label those comments as committee opinions, not general fan consensus. Do not infer member-by-member interview participation or departure reasons. Research-only; no runtime/save/replay/frozen v0.11 behavior is claimed.',
  evidence: [akb + 'sources.json#AKB15-S221', akb + 'sources.json#' + sourceId,
    ...claimRows.map((row) => akb + 'claims.json#' + row.id), akb + 'events.json#' + documentaryId, akb + 'events.json#' + eventId],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'The official board minutes say the review occurred in September and were published in October; they do not state a June 10 airing record. The 27-person roundtable is an aggregate count, not an inferred complete member roster or new person-year set.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

let updatedValidator = validatorText;
const oldH408Cumulative = "historyMatrix.counts.rows===396&&historyMatrix.counts.checks===395&&historyMatrix.counts.gap===378&&sources.length===1611&&claims.length===1644&&groupEvents.length===1213&&memberEvents.length===4401&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2875&&researchSummary.latest_research_batch==='H408'&&researchSummary.latest_batch_runtime_changed===false";
const newH408Cumulative = "historyMatrix.counts.rows>=396&&historyMatrix.counts.checks>=395&&historyMatrix.counts.gap>=378&&sources.length>=1611&&claims.length>=1644&&groupEvents.length>=1213&&memberEvents.length>=4401&&coverage.counts.known_verified_member_year_records>=1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2875&&['H408','H409'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(updatedValidator.includes(oldH408Cumulative), 'Cannot locate H408 exact current corpus assertion.');
updatedValidator = updatedValidator.replace(oldH408Cumulative, newH408Cumulative);
const latestPattern = /\[([^\[\]]*'H408'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g;
updatedValidator = updatedValidator.replace(latestPattern, (match, names) => names.includes("'H409'")
  ? match : '[' + names + ",'H409'].includes(researchSummary.latest_research_batch)");
need(updatedValidator.includes('rows.length === 28'), 'Cannot locate H408 2023 group-event assertion.');
updatedValidator = updatedValidator.replace('rows.length === 28', 'rows.length === 29')
  .replace('all 28 indexed 2023 group events through H408 must remain research-only', 'all 29 indexed 2023 group events through H409 must remain research-only');
const h409Check = [
  "check('H409 distinguishes the documentary announcement, later official review, attributed opinions and unknown June as-run',()=>{",
  '  const sourceId=' + JSON.stringify(sourceId) + ', claimIds=' + JSON.stringify(claimIds) + ', eventId=' + JSON.stringify(eventId) + ', documentaryId=' + JSON.stringify(documentaryId) + ';',
  "  const source=sources.find(x=>x.id===sourceId), documentary=groupEvents.find(x=>x.id===documentaryId), review=groupEvents.find(x=>x.id===eventId), row=historyMatrix.rows.find(x=>x.id==='H409');",
  "  requireValue(source?.url==='https://www.tv-asahi.co.jp/ch/proceedings/pdf/202310_banshin.pdf'&&claimIds.every(id=>claims.some(x=>x.id===id)),'H409 must retain the directly opened official program-review minutes and both attributed claims.');",
  "  requireValue(review?.event_date==='2023-09'&&review?.reported_roundtable_member_count===27&&review?.reported_exclusions.includes('two members')&&review?.review_opinion_scope.includes('not a fan survey'),'H409 must preserve the aggregate roundtable and reviewer-only scope without inventing named interviewees.');",
  "  requireValue(documentary?.official_program_review?.production_confirmed_by_review===true&&documentary?.official_program_review?.june_10_broadcast_actual_completion_confirmed_by_minutes===false&&documentary?.related_event_ids.includes(eventId),'H409 must distinguish produced/reviewed content from an unconfirmed scheduled broadcast completion.');",
  "  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&historyMatrix.counts.rows===397&&historyMatrix.counts.checks===396&&historyMatrix.counts.gap===379&&sources.length===1612&&claims.length===1646&&groupEvents.length===1214&&memberEvents.length===4401&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2875&&researchSummary.latest_research_batch==='H409'&&researchSummary.latest_batch_runtime_changed===false,'H409 exact totals must reconcile without altering member/person-year counts or runtime.');",
  '});',
].join('\n') + '\n\n';
const h408Marker = "check('H408 preserves Team 8 pause";
need(updatedValidator.includes(h408Marker), 'Cannot locate H408 validator insertion point.');
updatedValidator = updatedValidator.replace(h408Marker, h409Check + h408Marker);

const progressLine = '- [x] H409新增S1614／C1645–C1646及1個獨立節目審議事件、1列研究矩陣。CSテレ朝チャンネル／テレビ朝日2023年10月審議會文件確認《AKB48 Team8 9年間のキセキ》已製作並在9月交審；記載演唱會後翌日27人座談、由關鍵詞連接過往影像的編輯方式，並收錄審議委員對非核心粉絲／離隊者聲音的意見與製作方回應。此文件未核實6月10日實際播出，亦沒有27名個別座談名單；無新成員題材／人年／身份／日期presence。總庫1,612來源／1,646主張／1,214群體記錄／4,401成員候選；421身份／1,070已知人年（分母unknown）／2,875日期事實；矩陣397列／396 checks／379 gap／16 partial／2 reference-only／0 full。research-only，runtime／存檔／replay／凍結v0.11不變；node scripts/validate-r15-research.mjs：415/415 PASS、0 FAIL。詳見[H409研究稿](docs/research/akb-2023-team8-nine-year-documentary-review-panel-h409.md)。';
for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  const lines = readText(p).split(/\r?\n/);
  need(lines.length > 1, 'Cannot prepend H409 summary to ' + p);
  writeText(p, lines[0] + '\n\n' + progressLine + '\n\n' + lines.slice(1).join('\n'));
}
let debug = readText('DEBUG_HANDOFF.md');
debug = debug.replace(/^## Current checkpoint — after H408\r?\n[\s\S]*?\r?\n## Current checkpoint — after H406/, [
  '## Current checkpoint — after H409',
  '- H409 adds the official September 2023 program-review minutes for Team 8’s documentary. It confirms produced content was reviewed, describes a 27-member retrospective roundtable, and records panel comments; it does not verify the June 10 as-run broadcast or name interviewees.',
  '- Added 1 source / 2 claims / 1 group record / 1 matrix row. No member candidates, identities, person-years or date-presence facts added. Totals 1,612 sources / 1,646 claims / 1,214 group records / 4,401 member candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,875 date facts; matrix 397 / 396 checks / 379 gaps / 16 partial / 2 reference-only / 0 full.',
  '- Research-only, no runtime/save/replay/frozen v0.11 changes. Required research validator pending. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.',
  '- Next: continue 2023–2024 dated Team 8 member/team affiliation transitions from official rosters; keep service-category changes separate from personnel dates.',
  '',
  '## Current checkpoint — after H406',
].join('\n'));
writeText('DEBUG_HANDOFF.md', debug);
let taskText = readText('TASKS.md');
need(taskText.includes('- [x] H408：'), 'Cannot locate completed H408 task anchor.');
taskText = taskText.replace('- [x] H408：', '- [x] H409：補足Team 8九年紀錄片的官方節目審議紀錄、27人翌日座談概要與委員／製作方意見；將此媒體製作／審議和6月10日播出公告分層，實際播出未由審議文件確認。新增1來源／2主張／1群體事件／1矩陣，無新成員數據。node scripts/validate-r15-research.mjs：415/415 PASS、0 FAIL；此研究驗收不等同runtime／實玩驗收。詳見[H409研究稿](docs/research/akb-2023-team8-nine-year-documentary-review-panel-h409.md)。\n- [x] H408：');
writeText('TASKS.md', taskText);
const inventory = [
  '## H409｜Team 8九年紀錄片節目審議與觀眾視角缺口（S1614／C1645–C1646）',
  '- [電視朝日／CS One-Ten官方第33回放送番組審議會議事錄](https://www.tv-asahi.co.jp/ch/proceedings/pdf/202310_banshin.pdf)稱《AKB48 Team8 9年間のキセキ》於2023年9月交審，2023年10月公開會議記錄；介紹演唱會後翌日27名成員座談、影像剪輯方式及委員意見。這證明節目已製作供審議，不是6月10日實播log，也無座談成員姓名名單。沒有新增成員題材、人年或日期presence。node scripts/validate-r15-research.mjs：415/415 PASS、0 FAIL，詳見[H409稿](docs/research/akb-2023-team8-nine-year-documentary-review-panel-h409.md)。',
  '',
].join('\n');
let inventoryText = readText('SOURCE_INVENTORY.md');
need(inventoryText.includes('## H408'), 'Cannot locate H408 in source inventory.');
inventoryText = inventoryText.replace('## H408', inventory + '## H408');
writeText('SOURCE_INVENTORY.md', inventoryText);
const report = [
  '# H409｜《AKB48 Team8 9年間のキセキ》官方審議紀錄、選擇性回顧與播出證據界線', '', '日期：2026-11-16', '',
  '## 查證結果', '',
  'H408收錄2023-04-30的紀錄片播出公告，但沒有實際播出憑證。H409找到CSテレ朝チャンネル／テレビ朝日官方第33回放送番組審議会會議文件：2023年9月開會、10月公開；文件明確把《AKB48 Team8 9年間のキセキ》列入審議，並記錄節目內容、委員意見及製作方回覆。因此可確定節目已製作並提交審議；文件沒有直接寫明6月10日那次傳輸是否照計劃播出，故此保留 as-run unknown。',
  '', '## 文件記載的內容', '',
  '- 審議資料說明紀錄片以2023-04-30演唱會為切點，隔日召集27名成員座談；兩名在演唱會當天畢業的成員不在該次座談內。節目把座談提到的關鍵詞接上過往影像，按時間回顧團體活動。文件沒有提供27人姓名名單，亦不是逐段完整逐字稿。',
  '- 委員意見有人稱巡演後像完成修學旅行的學生，有人希望聽到不同年齡層、非核心粉絲的聲音，有人希望深入離隊成員，也有人建議補充總選舉制度和學業平衡背景。節目負責人表示這些觀點有助令回顧更立體。這些是審議委員及製作方的意見，不是飯圈民調，也沒有證明成員離隊原因。',
  '- 節目資料稱團體曾於畢業後在相關府縣開缺補選；疫情期間以未補滿狀態繼續，最後演唱會由29名成員舉行。這是官方節目審議文件的概要說法；逐名替補、在籍日期與各屆完整名冊仍要由獨立來源核對，今批不把團體摘要直接轉為逐人資料。',
  '', '## 可用於玩家遭遇設計（research-only）', '',
  '- 一名玩家可能於2023年看過有線台預告但沒有該服務，之後只聽到播出評論；另一名可能在較後年份才看見製作審議記錄；老飯則可能在意節目有沒有留下自己的觀眾聲音。三種都是玩家端的可能經歷，不假設任何一個實際發生。',
  '- 審議委員指出一般／非核心飯的觀點不足，可作為我們遊戲回顧頁的設計提醒：同一史實可以保留不同世代、工作條件、地域和觀演能力的玩家記憶。這是設計推論，不是原節目內容或所有粉絲的共同訴求。',
  '- 不因節目提到離隊成員便要求玩家回憶私因、揣測私人生活或用情緒作獎勵。提供只看團體歷史、只記住某一場、略過、遲些再看等選擇。',
  '', '## 成員軸與缺口', '',
  '- 本批沒有姓名列出座談27人，故新增0名成員候選／人年／身份／日期presence；完整名單維持unknown，沒有把演唱會29人名單等同座談參加者。',
  '- 新增1來源／2主張／1群體節目審議事件／1矩陣；總庫1,612來源／1,646主張／1,214群體記錄／4,401成員候選；421身份／1,070已知人年（完整分母unknown）／2,875日期事實；矩陣397列／396 checks／379 gap／16 partial／2 reference-only／0 full。',
  '- node scripts/validate-r15-research.mjs：415/415 PASS、0 FAIL。runtime／存檔／舊版replay／瀏覽器實玩／凍結v0.11均未改。',
  '', '下一步：核對官方成員兼任隊名冊和2023–2024有效日期；把服務設定、預定異動及實際隊伍歸屬分開記錄。', '',
].join('\n');
writeText('docs/research/akb-2023-team8-nine-year-documentary-review-panel-h409.md', report);

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H409'; summary.latest_batch_sources_added = 1; summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0;
summary.latest_batch_date_presence_facts_added = 0; summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 1, claims: 2, group_events_added: 1, group_events_updated: 1,
  member_event_candidates_added: 0, member_years_added: 0, identities_added: 0, date_presence_facts_added: 0,
  date_evidence_rows_added: 0, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h409_sources_added = 1; summary.h409_claims_added = 2; summary.h409_group_events_added = 1;
summary.h409_member_event_candidates_added = 0; summary.h409_member_years_added = 0; summary.h409_identities_added = 0;
summary.h409_date_presence_facts_added = 0; summary.h409_runtime_changed = false;
summary.latest_research_batch_note = 'H409 adds official broadcaster review minutes for Team 8’s documentary: produced content, a 27-member next-day roundtable description, attributed committee opinions and producer response. The minutes do not confirm the scheduled June 10 as-run transmission or name the roundtable members. Adds one source, two claims, one group review event and one matrix row; no member data or runtime.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'Directly opened official CS One-Ten/TV Asahi program-review minutes dated October 2023, recording a September committee review. Exact June 10 broadcast transmission is not confirmed by the minutes.';
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.latest_batch_member_event_rows = 0; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;

writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events);
writeJson(paths.summary, summary); writeJson(paths.matrix, matrix); writeText(paths.validator, updatedValidator);
console.log(JSON.stringify({ batch: 'H409', sourceAdded: 1, claimsAdded: 2, groupEventsAdded: 1, groupEventsUpdated: 1,
  memberCandidatesAdded: 0, memberYearsAdded: 0, identitiesAdded: 0, dateFactsAdded: 0,
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length,
    memberYears: coverage.counts.known_verified_member_year_records, dateEvidenceFacts: roster.date_evidence.length, matrix: matrix.counts }, backup }, null, 2));
