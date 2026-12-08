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
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
};
const backupFiles = [...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md'];
const backupDir = 'output/r15/backups/H495-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const file of backupFiles) {
    const destination = resolve(root, backupDir, file.replaceAll('/', '__'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, file), destination);
  }
}

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.memberEvents);
const coverage = json(p.coverage), roster = json(p.roster), matrix = json(p.matrix), summary = json(p.summary);
const eventId = 'akb-2005-theater-reported-first-handshake-origin-date-conflict';
must(summary.latest_research_batch === 'H494' && summary.h494_validated === true, 'H495 requires finalized H494.');
must(sources.length === 2052 && claims.length === 2164 && events.length === 1542 && memberEvents.length === 5399, 'H495 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3612 && matrix.counts.rows === 481, 'H495 identity/year/date/matrix baseline changed.');
must(!sources.some((x) => x.id === 'AKB15-S2055') && !claims.some((x) => x.id === 'AKB15-C2172') && !matrix.rows.some((x) => x.id === 'H495'), 'H495 records already exist.');

sources.push({
  id: 'AKB15-S2055', title: '日刊ゲンダイDIGITAL〈「会えるアイドル」から「触れ合えるアイドルへ」…偶発的に始まった握手会が広げた可能性〉',
  url: 'https://www.nikkan-gendai.com/articles/view/geino/393394', published_at: '2026-09-26T06:00:00+09:00',
  publication_date_status: 'The page displays publication and update time as 2026-09-26 06:00.',
  retrieval_status: 'directly_opened_anniversary_media_retrospective', retrieved_at: '2026-11-18', source_level: 'B_contemporary_retrospective_media_report',
  observed_via: 'The feature dates the theater equipment incident and improvised handshake to Dec 16, 2005 and says about 50 people had already arrived. It does not identify the basis for that Dec 16 date or the approximate count. A separately quoted anonymous production company executive discusses the Dec 8 debut; that quotation does not establish the executive witnessed the Dec 16 event.',
  content_sensitivity: 'public_20th_anniversary_historical_media_account', rights_status: 'Metadata and concise paraphrase only; no full article text copied.', claims: ['AKB15-C2172'],
});

claims.push({
  id: 'AKB15-C2172', claim: '《日刊ゲンダイDIGITAL》2026年9月26日的AKB48 20周年回顧把劇場設備故障及臨時握手活動記為2005年12月16日，並稱當時已約有50人到場。可見文章未說明12月16日及人數估算的資料來源；其匿名製作公司幹部對12月8日首演的引述不等於該人目擊12月16日活動。故只記作該篇事後報導的版本，不作同期官方紀錄或核實出席人數。',
  source_ids: ['AKB15-S2055'], event_date: '2005-12-16', known_since: '2026-09-26',
  date_precision: 'A 2026 anniversary feature reports Dec 16; the evidence basis is not specified in the visible article text.',
  verification_status: 'retrospective_media_report; approximate_attendance_and_exact_day_not_primary_verified',
  scope: 'Adds one later report to an existing month-level event with conflicting Dec 15/Dec 16 accounts. The reported approximately 50 visitors are not an audited count or complete attendee list.',
  claim_type: 'ANNIVERSARY_RETROSPECTIVE_DATE_AND_ESTIMATED_ATTENDANCE', module: 'THEATER_MEMBER_AND_FAN_CULTURE', sensitivity: 'normal',
  content_sensitivity: 'public_historical_secondary_source', rights_status: 'Concise factual paraphrase only.',
  content_review_status: 'No unverified source provenance is inferred; the anonymous quote about Dec 8 is not converted into a Dec 16 witness statement.',
});

const event = events.find((x) => x.id === eventId);
must(event && event.event_date === '2005-12' && event.member_ids.length === 0, 'H494 month-level group event changed unexpectedly.');
event.source_ids.push('AKB15-S2055'); event.claim_ids.push('AKB15-C2172');
event.verification_status = 'Two later sources report Dec 16 and one later interview-based source reports Dec 15; a 2026 media feature says about 50 people attended. Exact day, equipment cause and estimated attendance remain without contemporary primary confirmation.';
event.actual_attendance = 'A 2026 retrospective media feature reports approximately 50 people at the theater; no primary count, named attendee list or complete attendance record was located.';
event.date_precision = 'Month only in the event index: the 2015 study and 2026 retrospective say Dec 16, while the 2020 interview-based report says Dec 15. The approximate attendance is one 2026 media account.';
event.scope_note = 'Retain the 12/15 versus 12/16 conflict and label the reported ~50 as one media estimate. Do not treat the article’s anonymous source about the Dec 8 debut as a witness to this event. No full as-run form, named cast, ticket access or later CD-handshake policy is established.';

const h494 = matrix.rows.find((x) => x.id === 'H494');
must(h494 && h494.runtime_status === 'gap', 'H494 matrix row not found.');
if (!h494.claim_ids.includes('AKB15-C2172')) h494.claim_ids.push('AKB15-C2172');
h494.research_status = 'three later secondary accounts now describe the early handshake origin; two date it Dec 16, one dates it Dec 15; the 2026 report estimates about 50 attendees without exposing its basis; primary event details remain unverified';
h494.evidence.push('data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2055', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2172', 'docs/research/akb-2005-first-handshake-anniversary-account-h495.md');
h494.acceptance_contract += ' Add the 2026 feature only as one retrospective report of Dec 16 and approximately 50 visitors; do not infer a verified attendance count or attribute the Dec 8 executive quote to Dec 16.';
h494.note = 'Two reports say Dec 16, one says Dec 15; the source accounts may not be independent. The 2026 article provides only an approximate attendance estimate without visible provenance. A contemporaneous primary record remains missing.';

matrix.rows.push({
  id: 'H495', subject: '20周年媒體回顧對首次握手會日期及約50人到場的記述', year_range: '2005-12',
  claim_ids: ['AKB15-C2172'], claim_source: p.claims,
  research_status: 'one 2026 anniversary feature reports Dec 16 and approximately 50 visitors; it does not identify the source of either detail; updates H494 without adding another event or member row',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Attach this feature to the existing month-level H494 group event. Preserve it as one later media report, not a contemporaneous record or audited count. The anonymous executive quotation concerns the Dec 8 debut and must not be treated as a Dec 16 eyewitness statement. Retain the conflicting Dec 15 report. No new member, year, date-presence, player attendance, runtime or save/replay behavior.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2055', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2172', `data/research/2026-10-25-akb-milestones/events.json#${eventId}`, 'docs/research/akb-2005-first-handshake-anniversary-account-h495.md'],
  note: 'This source modestly favors Dec 16 over Dec 15 among later accounts, but does not settle the date or attendance with primary evidence.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const validator = read(p.validator);
const oldAllow = "'H493','H494'].includes(researchSummary.latest_research_batch)";
const allowanceCount = validator.split(oldAllow).length - 1;
must(allowanceCount >= 70, `Expected at least 70 historical H494 allowlists; found ${allowanceCount}.`);
let nextValidator = validator.replaceAll(oldAllow, "'H493','H494','H495'].includes(researchSummary.latest_research_batch)");
const oldH494Latest = "researchSummary.latest_research_batch==='H494'&&researchSummary.latest_batch_runtime_changed===false";
must(nextValidator.includes(oldH494Latest), 'H494 latest-batch acceptance condition changed.');
nextValidator = nextValidator.replace(oldH494Latest, "(researchSummary.latest_research_batch==='H494'||researchSummary.h494_validated===true)&&researchSummary.latest_batch_runtime_changed===false");
const oldH494Totals = 'sources.length===2052&&claims.length===2164&&groupEvents.length===1542&&memberEvents.length===5399';
must(nextValidator.includes(oldH494Totals), 'H494 exact group/source baseline assertion changed.');
nextValidator = nextValidator.replace(oldH494Totals, 'sources.length>=2052&&claims.length>=2164&&groupEvents.length>=1542&&memberEvents.length===5399');
const footerAt = nextValidator.indexOf('const result = {');
must(footerAt >= 0 && !nextValidator.includes("check('H495 "), 'H495 validator insertion point missing or already present.');
const acceptance = `check('H495 adds the 2026 anniversary article as an attributed estimate to H494 without creating a second event',()=>{
 const s=sources.find(x=>x.id==='AKB15-S2055'),c=claims.find(x=>x.id==='AKB15-C2172'),ev=groupEvents.find(x=>x.id==='${eventId}'),old=historyMatrix.rows.find(x=>x.id==='H494'),r=historyMatrix.rows.find(x=>x.id==='H495'),report=readFileSync(resolve(root,'docs/research/akb-2005-first-handshake-anniversary-account-h495.md'),'utf8');
 requireValue(s?.source_level==='B_contemporary_retrospective_media_report'&&s?.published_at==='2026-09-26T06:00:00+09:00'&&s?.url.includes('nikkan-gendai.com/articles/view/geino/393394')&&s?.observed_via.includes('about 50 people')&&c?.event_date==='2005-12-16'&&c?.source_ids.includes('AKB15-S2055'),'H495 must retain the article date, source level and attributed attendance estimate.');
 requireValue(ev?.event_date==='2005-12'&&ev?.source_ids.includes('AKB15-S2053')&&ev?.source_ids.includes('AKB15-S2054')&&ev?.source_ids.includes('AKB15-S2055')&&ev?.claim_ids.includes('AKB15-C2172')&&ev?.actual_attendance.includes('approximately 50')&&ev?.member_ids.length===0,'H495 updates one month-level group event and keeps the count attributed rather than audited.');
 requireValue(sources.length===2053&&claims.length===2165&&groupEvents.length===1542&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612,'H495 adds one source and claim without adding events or changing member/year/date counts.');
 requireValue(old?.claim_ids.includes('AKB15-C2172')&&old?.runtime_status==='gap'&&r?.runtime_status==='gap'&&r.runtime_verified===false&&historyMatrix.counts.rows>=482&&historyMatrix.counts.checks>=481&&historyMatrix.counts.gap>=464&&researchSummary.latest_research_batch==='H495'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('約50人')&&report.includes('12月15日')&&report.includes('12月16日')&&report.includes('未實玩'),'H495 preserves H494 provenance, matrix gaps and research-only status with runtime/save/replay/frozen v0.11 unchanged.');
});
`;
nextValidator = nextValidator.slice(0, footerAt) + acceptance + '\n' + nextValidator.slice(footerAt);

summary.latest_research_batch = 'H495'; summary.latest_research_batch_date = '2026-11-18'; summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_note = 'H495 adds a 2026 Nikkan Gendai anniversary feature to the existing month-level first-handshake origin event. It says Dec 16 and approximately 50 visitors, without showing the basis for date/count; the 2020 interview-based Dec 15 account remains. No second event, member/year/date facts or runtime behavior added.';
summary.latest_research_batch_counts = { sources: 1, sources_reused: 0, claims: 1, group_events_added: 0, group_events_updated: 1, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h495_runtime_changed = false;

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.matrix, matrix]]) put(path, value);
write(p.validator, nextValidator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H495', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicAllowListsExtended: allowanceCount, backup: backupDir }, null, 2));
