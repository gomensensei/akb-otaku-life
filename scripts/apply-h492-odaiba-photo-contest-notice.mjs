import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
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
const backupDir = 'output/r15/backups/H492-2026-11-18-preapply';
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
const eventId = 'akb-2005-odaiba-fan-photo-contest-proposal-and-submission-routes';
must(summary.latest_research_batch === 'H491' && summary.h491_validated === true, 'H492 requires finalized H491.');
must(sources.length === 2048 && claims.length === 2160 && events.length === 1538 && memberEvents.length === 5399, 'H492 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3612 && matrix.counts.rows === 478, 'H492 identity/year/date/matrix baseline changed.');
must(!sources.some((x) => x.id === 'AKB15-S2051') && !claims.some((x) => x.id === 'AKB15-C2168') && !events.some((x) => x.id === eventId) && !matrix.rows.some((x) => x.id === 'H492'), 'H492 records already exist.');
must(sources.some((x) => x.id === 'AKB15-S01') && events.some((x) => x.id === 'akb-2005-hot-fantasy-odaiba-two-mini-live-appearances'), 'H492 Odaiba context is missing.');

sources.push({
  id: 'AKB15-S2051',
  title: 'AKB48 Official Blog「AKB48劇場からお知らせ。」：お台場写真コンテスト投稿案',
  url: 'https://ameblo.jp/akihabara48/entry-10007555326.html',
  published_at: null,
  publication_date_status: 'The post is listed in the official blog’s December 2005 archive. The directly opened article page does not display its exact publication date or time; its relative “tomorrow” and “the 3rd” schedule cannot be anchored.',
  retrieval_status: 'directly_opened_official_contemporaneous_blog_post',
  retrieved_at: '2026-11-18',
  source_level: 'A_official_contemporaneous_blog_notice',
  observed_via: 'The blog says a photo book is being produced and proposes an Odaiba photo-contest page because stages are running daily and some customers appear to be taking photographs. It lists theater hand-in of prints or CD-R and postal submission, and asks submitters to include identifying/contact fields. It says there are only two remaining opportunities described relatively as “tomorrow” and “the 3rd”; because the article’s exact timestamp is not displayed, those dates are unresolved. The post does not document submissions received, a contest being held, selection, winners, publication or member attendance.',
  content_sensitivity: 'public_submission_notice_with_personal_information_fields',
  rights_status: 'Metadata and concise paraphrase only; no photographs, book pages, address or full text copied.',
  claims: ['AKB15-C2168'],
});

claims.push({
  id: 'AKB15-C2168',
  claim: 'AKB48 Official Blog中列於2005年12月的《AKB48劇場からお知らせ。》表示團體正在製作写真集，並提案在書中加入「お台場写真コンテスト」頁面；公告提到お台場每日有舞台，也有顧客正在拍照。投稿方式列為到劇場交紙本或CD-R，或郵寄，並要求提交者附姓名、地址及聯絡欄位。文中只以「明日」及「3日」描述尚餘的拍攝機會，但文章頁未顯示確切刊登日，故無法換算成絕對場次日期。這是官方的投稿構想與方法公告，不證明投稿、比賽、評選或写真集刊載結果。',
  source_ids: ['AKB15-S2051'], event_date: '2005-12', known_since: null,
  date_precision: 'Official blog archive month is December 2005; exact post timestamp and corresponding relative photo opportunities unknown.',
  verification_status: 'direct_official_contemporaneous_post; proposal_and_submission_routes_verified; relative_schedule_unanchored_and_outcomes_unknown',
  scope: 'Officially described a proposed fan-photo page and submission routes. Do not infer an event completion, a winner, full photography permissions, specific member appearance, exact shoot dates or a guaranteed publication.',
  claim_type: 'OFFICIAL_CONTEMPORANEOUS_NOTICE', module: 'FAN_CULTURE_AND_CREATIVE_PARTICIPATION', sensitivity: 'normal',
  content_sensitivity: 'public_submission_notice_and_contact_field_requirement',
  rights_status: 'Metadata and concise factual paraphrase only.',
  content_review_status: 'No participant identities, postal address, member replies, submissions, winning photos or publication results are stored.',
});

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2005-12', known_since: null, kind: 'official_photo_book_fan_contest_proposal_and_submission_routes',
  venue: 'お台場（official notice does not name the exact stage/photo location）',
  source_ids: ['AKB15-S2051'], claim_ids: ['AKB15-C2168'],
  related_event_ids: ['akb-2005-hot-fantasy-odaiba-two-mini-live-appearances'],
  verification_status: 'Official contemporary blog announces a photo-book submission proposal and two submission routes; exact relative shooting dates, contest completion, winners and publication are unverified.',
  access: {
    submission_routes: ['bring prints or CD-R when visiting the theater', 'postal submission'],
    announced_requirements: 'The notice asks entrants to provide name, address and contact details; the original postal address is not copied into the research record.',
    exact_shooting_dates: 'unknown; the post says “tomorrow” and “the 3rd” but its exact publication timestamp is not visible',
    submission_cutoff: 'The post refers to a postmark deadline on the 5th; absolute month/year and completion status are not independently established.',
  },
  actual_attendance: 'Not applicable to this submission proposal; no individual fan participation or group-member attendance is established.',
  playability: 'research_only; a fictional player may take and keep photos, attempt submission by a locally feasible route, check the deadline and decline because time, travel or personal-information sharing does not suit them. No selection, publication or member recognition is guaranteed.',
  scope_note: 'Group-only fan-creative participation topic. Do not treat the proposal as a completed contest, assert photography permission beyond the notice, attach it to exact members or dates, or create a real submission/PII collection flow.',
});

matrix.rows.push({
  id: 'H492', subject: '2005年お台場写真集投稿構想與粉絲創作路徑', year_range: '2005-12',
  claim_ids: ['AKB15-C2168'], claim_source: p.claims,
  research_status: 'one directly opened contemporaneous official blog notice; proposed photo-book page and print/CD-R/mail submission routes; relative schedule and outcome unknown; group-only; story synthesis research-only',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Record the official proposal for an Odaiba photo-contest page and its print/CD-R-at-theater and postal submission routes. Preserve the exact post day, relative shooting schedule, contest result and publication as unknown. Do not assert general photography permissions, named-member appearance or a completed contest. Player choices may include submit, keep photos privately, investigate, skip or stop because time, travel or contact-field sharing is unsuitable. No real personal information is collected; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2051', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2168', `data/research/2026-10-25-akb-milestones/events.json#${eventId}`, 'data/research/2026-10-25-akb-milestones/events.json#akb-2005-hot-fantasy-odaiba-two-mini-live-appearances', 'docs/research/akb-2005-odaiba-fan-photo-contest-notice-h492.md'],
  note: 'The article is located in the official December archive but its exact timestamp is not exposed. The proposal’s outcome and the exact timing of its two relative photo opportunities remain unknown.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const validator = read(p.validator);
const oldAllow = "'H491'].includes(researchSummary.latest_research_batch)";
const allowanceCount = validator.split(oldAllow).length - 1;
must(allowanceCount >= 70, `Expected at least 70 historical H491 allowlists; found ${allowanceCount}.`);
let nextValidator = validator.replaceAll(oldAllow, "'H491','H492'].includes(researchSummary.latest_research_batch)");
const oldH491Latest = "researchSummary.latest_research_batch==='H491'&&researchSummary.latest_batch_runtime_changed===false";
must(nextValidator.includes(oldH491Latest), 'H491 latest-batch acceptance condition changed.');
nextValidator = nextValidator.replace(oldH491Latest, "(researchSummary.latest_research_batch==='H491'||researchSummary.h491_validated===true)&&researchSummary.latest_batch_runtime_changed===false");
const footerAt = nextValidator.indexOf('const result = {');
must(footerAt >= 0 && !nextValidator.includes("check('H492 "), 'H492 validator insertion point missing or already present.');
const acceptance = `check('H492 preserves the official Odaiba photo-book proposal, access routes and unresolved timing/outcome',()=>{
 const s=sources.find(x=>x.id==='AKB15-S2051'),c=claims.find(x=>x.id==='AKB15-C2168'),ev=groupEvents.find(x=>x.id==='${eventId}'),anchor=groupEvents.find(x=>x.id==='akb-2005-hot-fantasy-odaiba-two-mini-live-appearances'),r=historyMatrix.rows.find(x=>x.id==='H492'),report=readFileSync(resolve(root,'docs/research/akb-2005-odaiba-fan-photo-contest-notice-h492.md'),'utf8');
 requireValue(s?.source_level==='A_official_contemporaneous_blog_notice'&&s?.published_at===null&&s?.url.includes('entry-10007555326.html')&&c?.source_ids.includes('AKB15-S2051')&&c?.event_date==='2005-12'&&c?.date_precision.includes('exact post timestamp'),'H492 uses the directly opened official notice without inventing a publication day.');
 requireValue(c?.claim.includes('紙本或CD-R')&&c?.claim.includes('姓名、地址')&&c?.claim.includes('無法換算')&&c?.scope.includes('event completion'),'The submission methods and personal-information requirement are preserved without claiming completion or exact relative dates.');
 requireValue(ev?.member_ids.length===0&&ev?.member_names_ja.length===0&&ev?.access?.submission_routes.length===2&&ev?.access?.exact_shooting_dates.includes('unknown')&&ev?.playability.startsWith('research_only')&&ev?.related_event_ids.includes('akb-2005-hot-fantasy-odaiba-two-mini-live-appearances')&&anchor?.event_date==='2005-12-17','H492 remains a group-only proposal linked to the official Odaiba context, not a named-member appearance.');
 requireValue(sources.length===2049&&claims.length===2161&&groupEvents.length===1539&&memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612,'H492 adds no member candidate, identity, person-year or date-presence fact.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&historyMatrix.counts.rows>=479&&historyMatrix.counts.checks>=478&&historyMatrix.counts.gap>=461&&researchSummary.latest_research_batch==='H492'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only')&&report.includes('沒有建立真實投稿流程'),'H492 remains a research-only proposal; runtime/save/replay/frozen v0.11 behavior is unchanged.');
});
`;
nextValidator = nextValidator.slice(0, footerAt) + acceptance + '\n' + nextValidator.slice(footerAt);

summary.latest_research_batch = 'H492'; summary.latest_research_batch_date = '2026-11-18';
summary.latest_research_batch_note = 'H492 adds one direct official 2005 December blog notice proposing a fan-photo page for a photo book and giving print/CD-R-at-theater or postal submission routes. Its absolute date, relative photo opportunities and contest/publication result are unknown. This is one group-only creative-participation seed with no member, year or date-fact addition.';
summary.latest_research_batch_counts = { sources: 1, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h492_runtime_changed = false;

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.matrix, matrix]]) put(path, value);
write(p.validator, nextValidator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H492', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicAllowListsExtended: allowanceCount, backup: backupDir }, null, 2));

