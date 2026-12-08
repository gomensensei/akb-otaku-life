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
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const backupFiles = [...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md'];
const backupDir = 'output/r15/backups/H496-2026-11-18-preapply';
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
const eventId = 'akb-2006-new-year-theater-closure-and-odaiba-only-schedule';
must(summary.latest_research_batch === 'H495' && summary.h495_validated === true, 'H496 requires finalized H495.');
must(sources.length === 2053 && claims.length === 2165 && events.length === 1542 && memberEvents.length === 5399, 'H496 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3612 && matrix.counts.rows === 482, 'H496 identity/year/date/matrix baseline changed.');
must(!sources.some((x) => x.id === 'AKB15-S2056') && !claims.some((x) => x.id === 'AKB15-C2173') && !events.some((x) => x.id === eventId) && !matrix.rows.some((x) => x.id === 'H496'), 'H496 records already exist.');

sources.push({
  id: 'AKB15-S2056',
  title: 'AKB48 Official Blog 2005年12月「お知らせ」：年末年始劇場休館及びお台場出演予定',
  url: 'https://ameblo.jp/akihabara48/entry-10007316423.html',
  archive_url: 'https://ameblo.jp/akihabara48/archive-200512.html',
  published_at: null,
  publication_date_status: 'Direct post is listed in the official December 2005 monthly archive, but the individual post does not display a publication timestamp. Do not infer an exact announcement date from the relative wording.',
  retrieval_status: 'directly_opened_official_contemporaneous_blog_schedule_notice', retrieved_at: '2026-11-18', source_level: 'A_official_contemporaneous_schedule_notice',
  observed_via: 'The official post states that the AKB48 theater and cafe would be closed Jan 1–3, 2006; it lists two Odaiba stage slots on Jan 3 at 14:30–15:00 and 16:00–16:30 and says Jan 3 would be Odaiba only. The post is an announced schedule, not proof either slot took place, of member attendance, venue admission terms, or any fan’s access. The archive provides month-level context only.',
  content_sensitivity: 'public_official_schedule_and_holiday_closure_notice', rights_status: 'Metadata and concise factual paraphrase only; no full post text copied.', claims: ['AKB15-C2173'],
});

claims.push({
  id: 'AKB15-C2173',
  claim: 'AKB48 Official Blog的一篇2005年12月公告預告AKB48劇場及咖啡區於2006年1月1日至3日休館，並列出1月3日お台場1樓特設舞台14:30–15:00及22樓舞台16:00–16:30兩段安排，稱當日只有お台場活動。公告頁未顯示精確刊登時間；上述內容是預定時刻表，不證明兩場實際完成、成員到場、入場方式、活動是否免費或玩家知悉／到場。',
  source_ids: ['AKB15-S2056'], event_date: '2006-01-01/2006-01-03', known_since: '2005-12',
  date_precision: 'The announced closure and Odaiba schedule are exact calendar dates; the official blog source itself is only located in the December 2005 archive, with no exact post timestamp.',
  verification_status: 'direct_official_contemporaneous_schedule_notice; completion_and_access_unknown',
  scope: 'Record the Jan 1–3 theater/cafe closure and the announced Jan 3 Odaiba slots as a planned access calendar. Do not treat the schedule as an as-run cast, admission guarantee, free entry policy, audience count, or the player’s awareness or attendance.',
  claim_type: 'OFFICIAL_HOLIDAY_CLOSURE_AND_SCHEDULED_ALTERNATE_VENUE', module: 'THEATER_MEMBER_AND_FAN_CULTURE', sensitivity: 'normal',
  content_sensitivity: 'public_group_schedule_notice', rights_status: 'Concise factual paraphrase only.',
  content_review_status: 'No member names, completed performance, admission rule, or player action is inferred.',
});

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2006-01-01/2006-01-03', known_since: '2005-12',
  kind: 'official_theater_holiday_closure_with_announced_odaiba_only_performances',
  venue: 'AKB48劇場・カフェ休館；2006-01-03 お台場1F特設ステージ及び22Fステージ予定',
  source_ids: ['AKB15-S2056'], claim_ids: ['AKB15-C2173'],
  verification_status: 'The official contemporaneous blog gives the Jan 1–3 closure and Jan 3 schedule; as-run completion, performers and access are not established.',
  actual_attendance: 'No attendance or performance-completion record is provided by this schedule notice.',
  schedule: {
    theater_and_cafe_closed: { start: '2006-01-01', end: '2006-01-03' },
    jan_3_odaiba_slots: [
      { venue: 'お台場1F特設ステージ', start: '14:30', end: '15:00' },
      { venue: 'お台場22Fステージ', start: '16:00', end: '16:30' },
    ],
    jan_3_theater_performance: false,
    jan_3_only_listed_location: 'お台場',
    access_terms: 'unknown', admission_cost: 'unknown', as_run: 'unknown', performers: 'unknown',
  },
  playability: 'research_only; a fictional player who learns the schedule can weigh a short Tokyo-area trip, a longer regional journey, a work shift, school or family plans, or simply skip and read a later report. The simulation must not guarantee either performance occurred, entry was possible, the event was free, or the player knew about it. Runtime eligibility and memory behavior are not implemented.',
  scope_note: 'This is a group-only scheduled access constraint. The Dec 2005 archive gives no exact announcement timestamp; the post does not provide ticket or admission terms, full cast, completion evidence, attendance count or an individual fan route. A planned Odaiba slot is not a substitute guarantee for the closed theater.',
});

matrix.rows.push({
  id: 'H496', subject: '2006年元旦劇場休館與1月3日お台場限定預定安排', year_range: '2005-12–2006-01',
  claim_ids: ['AKB15-C2173'], claim_source: p.claims,
  research_status: 'one directly opened contemporaneous official schedule notice; exact post timestamp, event completion, performers, admission and player exposure remain unknown',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Store the Jan 1–3 theater/cafe closure and Jan 3 Odaiba 1F 14:30–15:00 plus 22F 16:00–16:30 slots as an announced schedule only. Preserve exact activity dates while keeping source publication time at month precision. Do not infer completion, named cast, admission terms, free access, attendance or player awareness. The story-design proposal may branch by distance, work/school/family schedules or later reading, but stays research-only and disconnected from runtime, save and replay.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2056', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2173', `data/research/2026-10-25-akb-milestones/events.json#${eventId}`, 'docs/research/akb-2006-new-year-theater-closure-and-odaiba-schedule-h496.md'],
  note: 'Official schedule notice lists Jan 3 as Odaiba-only while the theater and cafe are closed. Event as-run, access cost, participants and individual player route are unknown.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

let validator = read(p.validator);
const historicalAllow = "'H495'].includes(researchSummary.latest_research_batch)";
const allowCount = validator.split(historicalAllow).length - 1;
must(allowCount >= 70, `Expected at least 70 historical H495 allowlists; found ${allowCount}.`);
validator = validator.replaceAll("'H495']", "'H495','H496']");
const oldH495Latest = "researchSummary.latest_research_batch==='H495'&&researchSummary.latest_batch_runtime_changed===false";
must(validator.includes(oldH495Latest), 'H495 latest-batch assertion changed.');
validator = validator.replaceAll(oldH495Latest, "(researchSummary.latest_research_batch==='H495'||researchSummary.latest_research_batch==='H496')&&researchSummary.latest_batch_runtime_changed===false");
const oldH495Totals = 'sources.length===2053&&claims.length===2165&&groupEvents.length===1542&&memberEvents.length===5399';
must(validator.includes(oldH495Totals), 'H495 exact corpus assertion changed.');
validator = validator.replace(oldH495Totals, 'sources.length>=2053&&claims.length>=2165&&groupEvents.length>=1542&&memberEvents.length===5399');
const footerAt = validator.indexOf('const result = {');
must(footerAt >= 0 && !validator.includes("check('H496 "), 'H496 validator insertion point missing or already present.');
const acceptance = `check('H496 records only the announced New Year closure and Odaiba schedule',()=>{
 const s=sources.find(x=>x.id==='AKB15-S2056'),c=claims.find(x=>x.id==='AKB15-C2173'),ev=groupEvents.find(x=>x.id==='${eventId}'),r=historyMatrix.rows.find(x=>x.id==='H496'),report=readFileSync(resolve(root,'docs/research/akb-2006-new-year-theater-closure-and-odaiba-schedule-h496.md'),'utf8');
 requireValue(s?.source_level==='A_official_contemporaneous_schedule_notice'&&s?.published_at===null&&s?.url.includes('entry-10007316423.html')&&s?.archive_url.includes('archive-200512.html')&&c?.known_since==='2005-12'&&c?.source_ids.join('|')==='AKB15-S2056','H496 source remains an official December archive item with no invented exact publication timestamp.');
 requireValue(ev?.event_date==='2006-01-01/2006-01-03'&&ev?.member_ids.length===0&&ev?.schedule?.theater_and_cafe_closed?.start==='2006-01-01'&&ev?.schedule?.theater_and_cafe_closed?.end==='2006-01-03'&&ev?.schedule?.jan_3_odaiba_slots?.length===2&&ev?.schedule?.jan_3_odaiba_slots?.[0]?.start==='14:30'&&ev?.schedule?.jan_3_odaiba_slots?.[1]?.end==='16:30'&&ev?.schedule?.as_run==='unknown'&&ev?.schedule?.access_terms==='unknown'&&ev?.playability.startsWith('research_only'),'H496 group-only schedule keeps exact planned times separate from performance completion and access.');
 requireValue(sources.length===2054&&claims.length===2166&&groupEvents.length===1543&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows>=483&&historyMatrix.counts.checks>=482&&historyMatrix.counts.gap>=465,'H496 adds one source, claim, group event and gap without member/year/date-presence changes.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&researchSummary.latest_research_batch==='H496'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('14:30–15:00')&&report.includes('16:00–16:30')&&report.includes('未實玩')&&report.includes('不可保證'),'H496 remains a source-grounded research design note, not playable or runtime-verified content.');
});
`;
validator = validator.slice(0, footerAt) + acceptance + '\n' + validator.slice(footerAt);

summary.latest_research_batch = 'H496'; summary.latest_research_batch_date = '2026-11-18'; summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_note = 'H496 adds one directly opened contemporaneous official December 2005 schedule notice: the theater and cafe were scheduled to close Jan 1–3, 2006, with two Odaiba slots on Jan 3 and Odaiba as the only listed location that day. The exact post timestamp, performance completion, cast and access remain unknown. Group-only; no member/year/date-presence or runtime changes.';
summary.latest_research_batch_counts = { sources: 1, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h496_runtime_changed = false;

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.matrix, matrix]]) put(path, value);
write(p.validator, validator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H496', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicalAllowListsExtended: allowCount, backup: backupDir }, null, 2));
