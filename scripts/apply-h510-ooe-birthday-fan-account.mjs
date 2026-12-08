import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };
const p = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const eventId = 'akb-2006-team-a-ooe-birthday-show-and-one-fan-ticket-memory';
const memberEventId = 'akb15-member-2006-大江朝美-ooe-birthday-fan-report-candidate';
const personId = 'akb-person:fe8a8fca4ed9';
const backupDir = 'output/r15/backups/H510-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const path of [...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md']) {
    const destination = resolve(root, backupDir, path.replaceAll('/', '__'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, path), destination);
  }
}

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.memberEvents);
const coverage = json(p.coverage), staged = json(p.staged), matrix = json(p.matrix), summary = json(p.summary);
const memberRosterRegister = json('data/research/2026-10-25-member-chronology/member-roster-register.json');
const reportPath = 'docs/research/akb-2006-ooe-birthday-stage-and-fan-ticket-memory-h510.md';
must(summary.latest_research_batch === 'H509' && summary.h509_validated === true, 'H510 requires finalized H509.');
must(sources.length === 2071 && claims.length === 2185 && events.length === 1555 && memberEvents.length === 5403 && matrix.counts.rows === 496 && matrix.counts.checks === 495 && matrix.counts.gap === 478, 'H510 corpus baseline changed.');
must(!sources.some((x) => ['AKB15-S2074', 'AKB15-S2075'].includes(x.id)) && !claims.some((x) => ['AKB15-C2193', 'AKB15-C2194'].includes(x.id)) && !events.some((x) => x.id === eventId) && !memberEvents.some((x) => x.id === memberEventId) && !matrix.rows.some((x) => x.id === 'H510') && !existsSync(resolve(root, reportPath)), 'H510 records already exist.');

const ooe = coverage.members.find((x) => x.id === personId);
const stagedOoe = staged.find((x) => x.id === personId);
must(ooe && stagedOoe && ooe.member_event_candidates && !ooe.member_event_candidates.some((x) => x.id === memberEventId), 'H510 requires 大江朝美’s existing canonical 1期 path.');

sources.push({
  id: 'AKB15-S2074',
  title: 'AKB48＠メモリスト：おーぃえ誕生祭（6/16 Aチーム公演）',
  url: 'https://akb48.blog.fc2.com/blog-entry-163.html',
  archive_index_url: 'https://akb48.blog.fc2.com/blog-entry-617.html',
  published_at: '2006-06-16T23:44:00+09:00',
  publication_date_status: 'The search index displayed 2006/06/16 23:44; its timezone was not independently audited.',
  retrieval_status: 'search result displayed the article title, publication time and body excerpt on 2026-11-18; direct page fetch returned cache miss; full article not directly opened',
  retrieved_at: '2026-11-18',
  source_level: 'C_contemporaneous_individual_fan_report_search_excerpt_direct_page_cache_miss',
  observed_via: 'A direct search result for the named 2006 article displayed the same-day timestamp, the Team A birthday-performance title, the author’s report that tickets sold out at 11:52, an intended monitor-viewing plan, an acquaintance unexpectedly offering a ticket, and the author’s entry/seat description. The original page could not be fetched directly (cache miss), so only concise indexed details are retained. This is one fan’s route, not an official ticketing record or an audience survey.',
  content_sensitivity: 'anonymized_single_fan_theater_access_route; no author identity retained',
  rights_status: 'Metadata and concise factual paraphrase only; no images or long passages copied.',
  claims: ['AKB15-C2193'],
});
sources.push({
  id: 'AKB15-S2075',
  title: 'AKB48＠メモリスト：2006年メンバー生誕祭一覧（2007 retrospective）',
  url: 'https://akb48.blog.fc2.com/blog-entry-617.html',
  published_at: '2007-06-30T20:39:00+09:00',
  publication_date_status: 'The directly opened article displays 2007/06/30 20:39; timezone not independently audited.',
  retrieval_status: 'direct full text opened 2026-11-18; the author says the original report is linked and summarizes the same event',
  retrieved_at: '2026-11-18',
  source_level: 'C_retrospective_fan_archive_summary_not_independently_corroborated',
  observed_via: 'Directly reopened the fan author’s June 2007 retrospective list. It records the June 16 Team A birthday performance for 大江朝美 and says illustrated boards were raised together, surprising her; it links the author’s same-day 2006 report. Because both pages are the same author, this is a retrospective elaboration, not independent corroboration.',
  content_sensitivity: 'public_member_event_and_single_author_retrospective; no fan identity retained',
  rights_status: 'Concise factual paraphrase only; no images or long passages copied.',
  claims: ['AKB15-C2194'],
});

claims.push({
  id: 'AKB15-C2193',
  claim: '一篇2006-06-16刊出的Team A公演粉絲報告，其搜尋索引摘錄稱大江朝美生日公演門票在11:52售罄；作者原本打算觀看螢幕轉播，後來由熟人意外提供一張票，並記錄自己抽到的入場順序與座位。原文未能直接開啟，因此細節只保留為單一作者的索引摘錄與個人經歷，不視為官方售票規則、一般觀眾的機會或已審核的轉票安排。',
  source_ids: ['AKB15-S2074'], event_date: '2006-06-16', known_since: '2006-06-16',
  date_precision: 'The search index displays a same-day post timestamp of 2006/06/16 23:44 and identifies the event in the title; original article direct fetch returned cache miss.',
  verification_status: 'single contemporaneous fan report visible as a search-index excerpt; original page not directly retrieved; personal access route only',
  scope: 'FAN_TESTIMONY. Keep 11:52, the monitor plan, acquaintance’s ticket offer and entry/seat details attributed to one author. Do not infer event-wide sellout procedures, lottery odds, legal transfer terms, other fans’ access or official monitor access.',
  claim_type: 'FAN_TESTIMONY', module: 'GROUP_EVENTS_AND_PLAYER_TIME_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'one_anonymized_fan_route; no identity or employer retained',
  rights_status: 'Concise paraphrase only; search result wording and full article not copied.',
});
claims.push({
  id: 'AKB15-C2194',
  claim: '同一位粉絲作者在2007-06-30回顧其2006年生日公演清單，將2006-06-16列作大江朝美的Team A公演生日祭，並回憶觀眾同時舉起圖畫板、令她顯得驚訝。回顧文連到作者的同期報告，兩者不是獨立見證；不把作者對表情的描述推成成員自述、私人性格或所有粉絲共同反應。',
  source_ids: ['AKB15-S2075', 'AKB15-S2074'], event_date: '2006-06-16', known_since: '2007-06-30',
  date_precision: 'The directly opened 2007 retrospective dates the Team A birthday event to June 16, 2006 and links the same author’s report published that day.',
  verification_status: 'same-author retrospective directly opened; its birthday/board description is not independent of the linked same-day report; no official event confirmation located in this batch',
  scope: 'One fan’s public-stage recollection. Attribute the surprise to the fan observer; do not present a verbatim member quote or inner emotion.',
  claim_type: 'SINGLE_FAN_RETROSPECTIVE', module: 'GROUP_EVENTS_AND_MEMBER_PUBLIC_APPEARANCE', sensitivity: 'normal',
  content_sensitivity: 'public_fan_memory_of_member_stage_scene',
  rights_status: 'Concise factual paraphrase only; no images or long passages copied.',
});

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2006-06-16', known_since: '2006-06-16',
  kind: 'single_fan_reported_team_a_birthday_performance_ticket_near_miss_and_fan_board_memory',
  title: 'Team A公演與大江朝美生日應援：一位粉絲的售票與入場記憶',
  venue: 'AKB48劇場', source_ids: ['AKB15-S2074', 'AKB15-S2075'], claim_ids: ['AKB15-C2193', 'AKB15-C2194'],
  verification_status: 'One same-day fan report is available only as a search-index excerpt; the author’s 2007 retrospective is directly opened and links that report. Both are one author, not independent evidence; no official ticketing rule or complete audience account is established.',
  actual_attendance: 'One author reports tickets sold out at 11:52, initially planning monitor viewing, then entering after an acquaintance unexpectedly offered a ticket. This is not an official count, generalized access route or verified transfer policy.',
  group_relation: 'A same-day fan report titles the event as 大江朝美’s Team A birthday performance. The same author’s 2007 retrospective recalls illustrated boards being raised together and says she was surprised. These are one fan’s account and interpretation, not a member statement or consensus.',
  fan_route: 'One anonymized writer’s search-indexed account: a planned monitor-view route changed after an acquaintance offered a ticket, and the writer describes entering. Exact ticketing eligibility, how the acquaintance obtained the ticket, and the audience’s full access pattern are unknown.',
  access: { reported_sellout_time: '11:52, one fan report only', official_sale_deadline: 'unknown', monitor_viewing_availability: 'not established by official source', ticket_transfer_policy: 'unknown', player_ticket_or_entry: 'not established' },
  reported_member_candidate_ids: [memberEventId],
  playability: 'research_only; a fictional player may try an eligible ticket route if one is established for that life run, be constrained by a shift or commute, keep their planned day after failing to obtain entry, or learn later about the boards. The one report’s 11:52 sellout and acquaintance offer do not establish a universal rule, transfer permission, odds, or monitor access. Missing the scene carries no fan-status penalty; no member reaction to the player is invented.',
  scope_note: 'Group-event record with one linked, uncounted member-specific candidate for 大江朝美. Original same-day report page returned cache miss and only its search-index excerpt was available; the directly opened retrospective is by the same author. Do not promote either to official status, a complete cast, full audience memory or verified access procedure. No exact member date-presence or counted member-year topic is added.',
});

const member = coverage.members.find((x) => x.id === personId);
const stagedMember = staged.find((x) => x.id === personId);
member.source_ids = [...new Set([...member.source_ids, 'AKB15-S2074', 'AKB15-S2075'])];
member.member_event_candidates.push({
  id: memberEventId, event_date: '2006-06-16', event_year: 2006,
  kind: 'member_named_in_single_fan_birthday_stage_report_and_same_author_retrospective', topic_group: null,
  source_ids: ['AKB15-S2074', 'AKB15-S2075'], verification_status: 'one same-day search-index excerpt plus same-author retrospective; original report direct fetch unavailable; no official confirmation',
  counted_toward_member_year_target: false,
});
stagedMember.source_ids = [...new Set([...stagedMember.source_ids, 'AKB15-S2074', 'AKB15-S2075'])];
memberEvents.push({
  id: memberEventId, generation: 1, cohort: '1期', member_id: personId, member_name_ja: '大江朝美',
  event_date: '2006-06-16', event_year: 2006, known_since: '2006-06-16',
  kind: 'member_named_in_single_fan_birthday_stage_report_and_same_author_retrospective', topic_group: null,
  related_event_id: eventId, related_event_ids: [eventId], source_ids: ['AKB15-S2074', 'AKB15-S2075'], claim_ids: ['AKB15-C2193', 'AKB15-C2194'],
  verification_status: 'one contemporaneous report is search-index-only and not directly retrievable; same author’s retrospective confirms the reported birthday-show and board memory but is not an independent source',
  content_sensitivity: 'public_fan_recollection_of_member_birthday_stage; member inner state not inferred',
  member_year_counted: false,
  research_target_tier: 'uncounted candidate only; no official confirmation or independently retrieved contemporaneous page; 大江朝美 already has separate sourced 2006 topics, so no count is needed to meet her reference target',
  participation_role: '一位粉絲的同期搜尋索引報告把公演列為大江朝美生日祭；同一作者後來回憶觀眾舉起圖畫板並稱她驚訝。未取得官方或獨立來源確認。',
  playability: 'research_only; possible public fan-memory material, not implemented as a member interaction or personal reaction to a player.',
  date_precision: 'The original article’s indexed title/timestamp plus the same author’s directly opened 2007 retrospective identify June 16, 2006; no official event/date record found in this batch.',
  scope_note: 'Not counted as a distinct member-year topic or exact-date membership fact. Do not infer continuous membership, inner feelings, complete lineup, or general fan behavior. Source limitations are preserved.',
});
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
const firstCoverage = coverage.cohorts.find((x) => x.cohort_label === '1期');
firstCoverage.member_event_candidate_record_count += 1;
firstCoverage.member_event_candidate_ids.push(memberEventId);
firstCoverage.source_event_record_count += 1;
firstCoverage.source_event_record_ids.push(eventId);
firstCoverage.source_event_record_ids.sort();

matrix.rows.push({
  id: 'H510', subject: '大江朝美生日公演的一位觀眾售票／入場個人記憶與圖畫板回憶', year_range: '2006-06-16',
  claim_ids: ['AKB15-C2193', 'AKB15-C2194'], claim_source: p.claims,
  research_status: 'one same-day fan report retained as search-index excerpt after direct fetch cache miss; one directly opened same-author retrospective; one uncounted Ooe member candidate; no official ticketing/event source in this batch',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep 11:52, the monitor plan, acquaintance ticket offer, entry/seat and illustrated boards attributed to one fan author; the retrospective is the same author and not independent. Do not infer ticket rules, odds, transfer permission, player access, monitor availability, member statement or universal fan reaction. Keep 大江朝美’s row as one uncounted candidate and add no topic, identity, member-year or date-presence fact. Preserve research-only status; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2074', 'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2075', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2193', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2194', `data/research/2026-10-25-akb-milestones/events.json#${eventId}`, `data/research/2026-10-25-akb-milestones/member-events.json#${memberEventId}`, reportPath],
  note: 'An attendee’s time/access memory can inspire differentiated player routes, but one author does not establish official ticket mechanics or shared audience experience.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

let validator = read(p.validator);
const oldAllow = "'H509']";
const allowCount = validator.split(oldAllow).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H509 allowlists; found ${allowCount}.`);
validator = validator.replaceAll(oldAllow, "'H509','H510']");
const h508RuntimeTail = "researchSummary.latest_research_batch==='H509')&&researchSummary.latest_batch_runtime_changed";
must(validator.includes(h508RuntimeTail), 'H508/H509 historical runtime acceptance insertion point changed.');
validator = validator.replace(h508RuntimeTail, "researchSummary.latest_research_batch==='H509'||researchSummary.latest_research_batch==='H510')&&researchSummary.latest_batch_runtime_changed");
const h509Runtime = "researchSummary.latest_research_batch==='H509'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h509_runtime_changed===false";
must(validator.includes(h509Runtime), 'H509 latest runtime assertion changed unexpectedly.');
validator = validator.replace(h509Runtime, "(researchSummary.latest_research_batch==='H509'||researchSummary.latest_research_batch==='H510')&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h509_runtime_changed===false");
const h509ExactCounts = 'sources.length===2071&&claims.length===2185&&groupEvents.length===1555&&memberEvents.length===5403';
must(validator.includes(h509ExactCounts), 'H509 exact corpus assertion changed unexpectedly.');
validator = validator.replace(h509ExactCounts, 'sources.length>=2071&&claims.length>=2185&&groupEvents.length>=1555&&memberEvents.length>=5403');
const h509MatrixExact = 'historyMatrix.counts.rows===496&&historyMatrix.counts.checks===495&&historyMatrix.counts.gap===478';
must(validator.includes(h509MatrixExact), 'H509 exact matrix assertion changed unexpectedly.');
validator = validator.replace(h509MatrixExact, 'historyMatrix.counts.rows>=496&&historyMatrix.counts.checks>=495&&historyMatrix.counts.gap>=478');
const h510Acceptance = `check('H510 keeps Ooe’s birthday performance fan report, sellout time, access route and same-author board memory as attributed research',()=>{
 const s1=sources.find(x=>x.id==='AKB15-S2074'),s2=sources.find(x=>x.id==='AKB15-S2075'),c1=claims.find(x=>x.id==='AKB15-C2193'),c2=claims.find(x=>x.id==='AKB15-C2194'),e=groupEvents.find(x=>x.id==='${eventId}'),me=memberEvents.find(x=>x.id==='${memberEventId}'),member=coverageRaw.members.find(x=>x.id==='${personId}'),year=coverageRaw.member_years.find(x=>x.member_id==='${personId}'&&x.year===2006),r=historyMatrix.rows.find(x=>x.id==='H510'),report=readFileSync(resolve(root,'${reportPath}'),'utf8');
 requireValue(s1?.source_level==='C_contemporaneous_individual_fan_report_search_excerpt_direct_page_cache_miss'&&s1?.retrieval_status.includes('direct page fetch returned cache miss')&&s1?.published_at==='2006-06-16T23:44:00+09:00'&&s2?.source_level==='C_retrospective_fan_archive_summary_not_independently_corroborated'&&s2?.published_at==='2007-06-30T20:39:00+09:00'&&s2?.retrieval_status.includes('direct full text opened'),'H510 must preserve the original page access limitation and same-author retrospective relationship.');
 requireValue(c1?.event_date==='2006-06-16'&&c1?.claim.includes('11:52')&&c1?.claim.includes('搜尋索引摘錄')&&c2?.event_date==='2006-06-16'&&c2?.claim.includes('同一位粉絲作者')&&c2?.claim.includes('圖畫板'),'H510 claims must keep the reported sellout and fan-board memory attributed.');
 requireValue(e?.member_ids.length===0&&e?.member_names_ja.length===0&&e?.source_ids.includes('AKB15-S2074')&&e?.source_ids.includes('AKB15-S2075')&&e?.access?.official_sale_deadline==='unknown'&&e?.access?.ticket_transfer_policy==='unknown'&&e?.playability.startsWith('research_only')&&e?.playability.includes('no fan-status penalty')&&r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&report.includes('不把原文未能直讀')&&report.includes('未接入runtime'),'H510 must not turn one author’s route into official access rules or implemented play.');
 requireValue(me?.member_id==='${personId}'&&me?.member_year_counted===false&&me?.topic_group===null&&me?.source_ids.includes('AKB15-S2074')&&member?.member_event_candidates.some(x=>x.id==='${memberEventId}'&&x.counted_toward_member_year_target===false)&&year?.counted_topic_count===6&&coverageRaw.counts.source_member_event_candidate_rows===5404,'H510 retains one uncounted 1期 member candidate and does not inflate Ooe’s topic count.');
 requireValue(sources.length===2073&&claims.length===2187&&groupEvents.length===1556&&memberEvents.length===5404&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===497&&historyMatrix.counts.checks===496&&historyMatrix.counts.gap===479,'H510 adds two sources, two claims, one group event, one uncounted member candidate and one gap, with no identity/year/date-presence additions.');
 requireValue(researchSummary.latest_research_batch==='H510'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h510_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H510 leaves runtime, save/replay and frozen-v0.11 behavior unchanged.');
});
`;
must(!validator.includes("check('H510 "), 'H510 validator already exists.');
const h509Start = validator.indexOf("check('H509 separates the official Team K CAFE/SHOP surprise");
must(h509Start >= 0, 'H509 check insertion point not found.');
validator = validator.slice(0, h509Start) + h510Acceptance + '\n' + validator.slice(h509Start);

summary.latest_research_batch = 'H510'; summary.latest_research_batch_date = '2026-11-18';
summary.latest_research_batch_runtime_changed = false; summary.latest_batch_runtime_changed = false; summary.h510_runtime_changed = false;
summary.latest_research_batch_note = 'H510 stores one same-day fan report of 大江朝美’s Team A birthday performance, available only as a search-index excerpt after the original page returned cache miss, plus the same author’s directly opened retrospective. 11:52 sellout, the author’s monitor plan/acquaintance ticket offer and the illustrated-board surprise remain one-person attributed details. Adds one uncounted member candidate; no counted topic, identity, member-year or date-presence fact.';
summary.latest_research_batch_counts = { sources: 2, sources_reused: 0, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 1, member_event_rows_updated: 0, member_event_candidates_added: 1, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h510_runtime_changed = false;
const report = `# H510研究稿｜大江朝美生日公演的一位觀眾售票與圖畫板記憶\n\n## 一位觀眾的售票／入場路徑\n\nAKB48＠メモリスト的同期文章標題為「おーぃえ誕生祭（6/16 Aチーム公演）」，搜尋索引顯示發文時間2006-06-16 23:44。2026-11-18直接開啟該舊頁回傳cache miss；索引摘錄另顯示作者稱當日11:52門票售罄、原本準備看螢幕轉播，其後熟人意外給票，作者才進入公演並記下自己抽到的順序與座位。這些只是一人的文章摘要；沒有官方售票截止規則、抽選機率、螢幕觀賞開放條件、熟人如何取得票、轉票政策或其他觀眾的完整資料。\n\n## 後來的同作者回憶\n\n作者於2007-06-30直接可讀的「2006年メンバー生誕祭一覧」再次列出6月16日大江朝美的Team A生日公演，並回憶客席圖畫板一同舉起、令她感到驚訝。該回顧連回2006年同期文章，兩份文字屬同一作者，不能當成獨立交叉證實；「驚訝」是觀眾對公開表情的描述，不是成員本人引言或私人性格判斷。此批沒有找到官方年表或官方公告確認該生誕祭安排。\n\n## 可轉成玩家遭遇的研究草案（research-only）\n\n- 生活在劇場附近、能在早上安排時間的人，可能較早嘗試一個當時可行的正規購票途徑；若玩家在當日工作、上學、照顧家人或交通距離較遠，便可能錯過同一時間窗口。作者報告的11:52只是一個案，不是通用截止時間或購票規則。\n- 沒有入場資格的玩家可以留在原行程、離開劇場，或多年後由這篇個人記憶才知道圖畫板場面；螢幕觀賞是否可行須由該局已核實規則決定，不能憑一人原定計劃推成人人可看。\n- 即使有玩家持有效門票，也不保證抽到好位置或看見同一細節；不把熟人臨時提供門票設成可預期的通關選項，不推定當時轉讓是否合法。錯過生誕祭不扣粉絲度、不減角色成就，也沒有成員對玩家個人的回應。\n\n此為單一粉絲的現場路線與同作者後來整理，不代表當年全體飯圈或官方制度。大江朝美已有其他獨立來源支持的2006公開題材；本候選不增加她的年度topic數，只保留作未核實的特殊觀演記憶。此批新增0個身份／人年／日期presence，也不把粉絲對表情的形容推成內心感受。事件未接入runtime、存檔、replay或UI。\n\n## H510增量與驗收界線\n\n新增2份來源、2項來源分層主張、1個group-only事件、1列未計數成員候選與1項矩陣缺口。索引2073來源／2187主張／1556群體事件／5404成員候選；421身份／1298已知人年（完整分母unknown）／3612日期presence；矩陣497列／496 checks／479 gaps。研究驗收預期517/517；研究資料驗收不代表玩法已實作。\n\n## 來源\n\n- [同期粉絲報告：おーぃえ誕生祭（6/16 Aチーム公演）](https://akb48.blog.fc2.com/blog-entry-163.html)：索引顯示原文題名、23:44時間與文摘；舊頁直接開啟cache miss，故限用摘要細節。\n- [2006年生誕祭回顧](https://akb48.blog.fc2.com/blog-entry-617.html)：2007-06-30直接開啟；同作者整理，並連至同期文章，非獨立見證。`;
write(reportPath, report);

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.memberEvents, memberEvents], [p.coverage, coverage], [p.staged, staged], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H510', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYearDenominator: coverage.counts.verified_member_year_denominator, dateFacts: memberRosterRegister.date_evidence.length, matrix: matrix.counts, historicalAllowlistsExtended: allowCount, backup: backupDir }, null, 2));
