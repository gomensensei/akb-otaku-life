import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };
const p = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json', claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json', memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json', roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
};
const backupFiles = [...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md'];
const backupDir = 'output/r15/backups/H503-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const file of backupFiles) { const destination = resolve(root, backupDir, file.replaceAll('/', '__')); mkdirSync(dirname(destination), { recursive: true }); copyFileSync(resolve(root, file), destination); }
}
const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.memberEvents);
const coverage = json(p.coverage), roster = json(p.roster), matrix = json(p.matrix), summary = json(p.summary);
must(summary.latest_research_batch === 'H502' && summary.h502_validated === true, 'H503 requires finalized H502.');
must(sources.length === 2063 && claims.length === 2176 && events.length === 1550 && memberEvents.length === 5399, 'H503 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3612 && matrix.counts.rows === 489 && matrix.counts.checks === 488 && matrix.counts.gap === 471, 'H503 identity/year/date/matrix baseline changed.');
must(!sources.some((x) => x.id === 'AKB15-S2066') && !claims.some((x) => x.id === 'AKB15-C2184') && !matrix.rows.some((x) => x.id === 'H503'), 'H503 records already exist.');

sources.push({
  id: 'AKB15-S2066', title: 'AKB48 Official Blog：「応援方法」',
  url: 'https://ameblo.jp/akihabara48/entry-10012234309.html',
  archive_url: 'https://ameblo.jp/akihabara48/archive-200605.html', published_at: null,
  publication_date_status: 'Direct article body has no visible posting date; the AKB48 official archive lists it in May 2006. Preserve month precision.',
  retrieval_status: 'direct_official_post_and_month_archive_opened', retrieved_at: '2026-11-18',
  source_level: 'A_official_contemporaneous_theater_conduct_notice',
  observed_via: 'Directly opened the official AKB48 post and May 2006 archive. The writer says the theater rules were posted to the official site and identifies moshing/pushing, diving onto people, and abusive or defamatory heckling as prohibited. The post describes receiving complaints about disruptive behavior and quotes the view of at least one person who said they might not return because of audience manners; these are management-reported complaints, not a survey or representative audience count. It clarifies that ordinary cheering and movement were not forbidden, asks fans to consider others, and says the theater could remove people whose conduct centers only on their own enjoyment. No incident log, counts, enforcement record or exact posting day is provided.',
  content_sensitivity: 'public_official_theater_conduct_and_audience_safety_notice',
  rights_status: 'Metadata and concise factual paraphrase only; no images or full article text copied.', claims: ['AKB15-C2184'],
});
claims.push({
  id: 'AKB15-C2184',
  claim: 'AKB48 Official Blog〈応援方法〉於2006年5月官方檔案中說明劇場禁止mosh（推擠）、dive（跳到觀眾身上）及誹謗／中傷式野次；同文同時澄清並非要求觀眾完全不出聲或入場後一動不動，並呼籲顧及其他觀眾。官方作者稱近期收到很多有關觀演秩序的電郵，並轉述至少一名可能因此不再入場者；這是管理方對投訴的敘述與單一轉述，沒有比例、調查或執法紀錄，不能推為全體粉絲情況。',
  source_ids: ['AKB15-S2066'], event_date: '2006-05', known_since: '2006-05',
  date_precision: 'Month only: official archive confirms May 2006; article body has no visible publication timestamp.',
  verification_status: 'official_contemporaneous_theater_conduct_notice_directly_opened; complaint_frequency_and_enforcement_outcomes_not_independently_measured',
  scope: 'Record the three explicitly prohibited behavior categories and the author’s distinction between disruptive conduct and ordinary cheering/movement. Attribute audience complaints and the possible non-return statement to the official author. Do not infer the prevalence of misconduct, all fan opinions, specific incidents, penalties actually applied or a causal link to other theater policies.',
  claim_type: 'OFFICIAL_THEATER_AUDIENCE_CONDUCT_AND_SAFETY_NOTICE', module: 'THEATER_MEMBER_AND_FAN_CULTURE',
  sensitivity: 'normal', content_sensitivity: 'public_group_audience_safety_policy', rights_status: 'Concise paraphrase only.',
});
const eventId = 'akb-2006-theater-cheering-manners-and-safety-reminder';
events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2006-05', known_since: '2006-05',
  kind: 'theater_cheering_conduct_boundary_and_audience_safety_reminder',
  title: '劇場應援界線：可以歡呼，但不能以推擠與傷害他人換取氣氛', venue: 'AKB48劇場', source_ids: ['AKB15-S2066'], claim_ids: ['AKB15-C2184'],
  verification_status: 'Official May 2006 post lists prohibited moshing/pushing, diving and abusive heckling; it says ordinary cheering/movement are not banned. Complaints and possible non-return are author-reported, not surveyed.',
  actual_attendance: 'No attendance or incident count; no named fan, member or enforcement case is recorded.',
  conduct: {
    explicitly_prohibited: ['moshing or pushing', 'diving onto other audience members', 'abusive or defamatory heckling'],
    ordinary_cheering: 'The post says it is not asking fans to stay silent.',
    ordinary_movement: 'The post says it is not asking fans to remain motionless after entry.',
    management_message: 'consider how other audience members feel; disruptive conduct may lead to removal',
    reported_complaints: 'management says it received many emails; no denominator, survey or incident log is supplied',
    enforcement_outcome: 'unknown',
  },
  playability: 'research_only; a fictional first-time audience member can choose a loud but non-injurious cheer, keep space around them, correct course after bumping someone, seek staff help if uncomfortable, or leave/skip the next visit. A composite scene may contrast excitement with the comfort of neighboring viewers, but must not assert the documented room was generally dangerous or that a particular player was pushed. Fans can disagree about style without all being represented by the official complaint summary. No branch is implemented in runtime.',
  scope_note: 'The official post contains venue rules and a management-side account of complaints. It is not an independent audience survey, detailed incident record or proof of a specific fan’s conduct. Link to the H500 seat trial only as neighboring theater-safety context, not as a causal consequence; no member voice, named fan, expulsion or actual incident is invented.',
  related_event_ids: ['akb-2006-theater-women-children-seat-trial'],
});
matrix.rows.push({
  id: 'H503', subject: '2006年劇場應援規則、推擠／dive禁令與觀眾秩序投訴', year_range: '2006-05',
  claim_ids: ['AKB15-C2184'], claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'one directly opened official May blog notice / one claim / one group-only conduct event; three named prohibited behaviors and ordinary cheer/movement distinction; complaint prevalence and enforcement unknown',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Preserve the source’s three prohibited categories (moshing/pushing, diving onto people and abusive heckling) and its clarification that ordinary cheering/movement are allowed. Attribute complaints and the cited possible non-return to management’s post, not a survey or universal fan opinion. Do not invent a named incident, player injury, expulsion, event-day or causal link to the H500 seat trial. Story choices may protect neighboring audience comfort, seek help, leave or skip, but are fictional and research-only; no runtime/save/replay/frozen v0.11 behavior is claimed.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2066', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2184', `data/research/2026-10-25-akb-milestones/events.json#${eventId}`, 'docs/research/akb-2006-theater-cheering-manners-h503.md'],
  note: 'The official article is direct-opened and appears in the May 2006 monthly archive; exact date and complaint denominator are absent. The story material remains an original possibility, not historical audience testimony.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const report = `# H503研究稿｜2006年劇場應援界線與觀眾秩序提醒

## 史料與可確認範圍

AKB48 Official Blog〈応援方法〉刊於官方2006年5月檔案。文章說劇場網站已發布公演守則，並直接點出禁止事項為mosh（推擠）、dive（跳到其他觀眾身上）及帶誹謗／中傷的野次。管理方又特別說明，不是要求大家完全不出聲，也不是入場後完全不能動；核心要求是考慮旁邊觀眾，持續不顧他人的行為可能被要求離場。

文章稱近期收到很多關於公演中應援的電郵，並舉出笑聲、只讓熟人明白的玩笑及碰撞他人等投訴內容。這些是官方作者對來信與投訴的概述，不是獨立調查或現場事件統計。文章轉述一位不願再入場者的意見，也不代表所有觀眾都因秩序離開。原文只在2006年5月官方檔案中定位到月份，沒有精確發文日、事件數或實際處分名單。

來源A：<https://ameblo.jp/akihabara48/entry-10012234309.html>；官方月份檔案：<https://ameblo.jp/akihabara48/archive-200605.html>。兩頁已直接開啟；文章正文沒有timestamp。

## 群體事件與成員範圍

新增AKB15-S2066、AKB15-C2184、1個group-only劇場秩序事件及H503矩陣列；新增0成員候選、身份、人年或日期presence。記事沒有具名成員發言，也沒有任何獨立處分個案。

## 遊戲敘事研究稿（research-only）

- 初次抽中劇場票的虛構玩家可以在熱烈應援與留出安全空間之間找自己的方式；唱call、鼓掌或歡呼並未被公告全面禁止。
- 如果旁邊發生推擠、玩家可以主動留距離、提醒自己不跟推、尋求工作人員協助、提早離場，或下次選擇只讀活動回顧。這些是未來可設計的情境路線，不是有來源記錄的個別歷史事件。
- 玩家亦可認為自己更喜歡安靜觀演，或只是沒有留意這項公告；不出席、略過與不認同同一種應援風格都能自然合流。
- H500的10席試行可作劇場觀眾安全主題旁的另一項政策記錄，但沒有證據說它因本篇投訴而建立，兩事件不寫成因果。

玩法文案不可宣稱所有粉絲都喧鬧、每場都危險、玩家受傷，或某成員反感玩家；不得把可被要求離場寫成必然發生。事件仍未接入runtime，也沒有實玩。

## 未知與邊界

- 文章確切日期、電郵數、投訴人數、代表性、涉及公演／場次、具體紀律處分與政策執行unknown。
- 「最近女性較多」等其他帖子觀察不與本篇合併成群體比例或安全因果。
- 官方明列三種禁行行為；道歉、一般歡呼與一般移動不應被擴大成禁令。
- 粉絲可能不再入場是文章轉述的一人意見，不可寫成流失率或大眾結論。

## H503驗收界線

新增1份官方來源、1項主張、1個group-only事件與1筆矩陣研究缺口；沒有成員、人年或日期presence新增。未改runtime、存檔、replay或凍結v0.11，驗收器PASS亦不代表玩法實裝。`;
write('docs/research/akb-2006-theater-cheering-manners-h503.md', report);

let validator = read(p.validator);
const allowToken = "'H502']"; const allowCount = validator.split(allowToken).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H502 allowlists; found ${allowCount}.`);
validator = validator.replaceAll(allowToken, "'H502','H503']");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H502')", "researchSummary.latest_research_batch==='H502'||researchSummary.latest_research_batch==='H503')");
validator = validator.replaceAll("researchSummary.latest_research_batch==='H502'&&", "(researchSummary.latest_research_batch==='H502'||researchSummary.latest_research_batch==='H503')&&");
validator = validator.replace("sources.length===2063&&claims.length===2176&&groupEvents.length===1550&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===489&&historyMatrix.counts.checks===488&&historyMatrix.counts.gap===471", "sources.length>=2063&&claims.length>=2176&&groupEvents.length>=1550&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length>=1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows>=489&&historyMatrix.counts.checks>=488&&historyMatrix.counts.gap>=471");
const insertAt = validator.indexOf('const result = {');
must(insertAt >= 0 && !validator.includes("check('H503 "), 'H503 validator insertion point missing or already present.');
const acceptance = `check('H503 preserves the three official theater conduct prohibitions without treating ordinary cheering as prohibited or complaints as a survey',()=>{
 const s=sources.find(x=>x.id==='AKB15-S2066'),c=claims.find(x=>x.id==='AKB15-C2184'),e=groupEvents.find(x=>x.id==='${eventId}'),r=historyMatrix.rows.find(x=>x.id==='H503'),report=readFileSync(resolve(root,'docs/research/akb-2006-theater-cheering-manners-h503.md'),'utf8');
 requireValue(s?.source_level==='A_official_contemporaneous_theater_conduct_notice'&&s?.retrieval_status==='direct_official_post_and_month_archive_opened'&&s?.published_at===null&&s?.url.includes('entry-10012234309.html')&&s?.archive_url.includes('archive-200605.html'),'H503 uses the directly opened official May post and archive with hidden timestamp preserved.');
 requireValue(c?.event_date==='2006-05'&&c?.claim.includes('mosh（推擠）')&&c?.claim.includes('dive（跳到觀眾身上）')&&c?.claim.includes('並非要求觀眾完全不出聲')&&c?.claim.includes('沒有比例、調查或執法紀錄'),'H503 keeps exact prohibitions, the ordinary-cheer distinction and limited complaint evidence.');
 requireValue(e?.member_ids.length===0&&e?.conduct?.explicitly_prohibited.length===3&&e?.conduct?.ordinary_cheering.includes('not asking fans to stay silent')&&e?.conduct?.reported_complaints.includes('no denominator')&&e?.related_event_ids?.includes('akb-2006-theater-women-children-seat-trial'),'H503 remains group-level with no count, named incident or causal claim about the H500 seating trial.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&report.includes('未接入runtime')&&report.includes('沒有證據說它因本篇投訴而建立'),'H503 is an attributed research proposal, not implemented gameplay or a causal historical claim.');
 requireValue(sources.length===2064&&claims.length===2177&&groupEvents.length===1551&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows===490&&historyMatrix.counts.checks===489&&historyMatrix.counts.gap===472,'H503 adds one source/claim/group event/matrix gap without member/year/date-presence additions.');
 requireValue(researchSummary.latest_research_batch==='H503'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h503_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H503 leaves runtime, save/replay and frozen-v0.11 behavior unchanged.');
});
`;
validator = validator.slice(0, insertAt) + acceptance + '\n' + validator.slice(insertAt);

summary.latest_research_batch = 'H503'; summary.latest_research_batch_date = '2026-11-18'; summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_note = 'H503 adds the official May 2006 theater cheering/manners notice: moshing/pushing, diving onto other audience members and abusive heckling were prohibited; ordinary cheering/movement were not. Complaint prevalence and enforcement remain unmeasured. Group-only research; no runtime changes.';
summary.latest_research_batch_counts = { sources: 1, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h503_runtime_changed = false;
for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H503', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicalAllowListsExtended: allowCount, backup: backupDir }, null, 2));
