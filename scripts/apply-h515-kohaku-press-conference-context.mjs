import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, data) => writeFileSync(resolve(root, path), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const claimPath = 'data/research/2026-10-25-akb-milestones/claims.json';
const eventPath = 'data/research/2026-10-25-akb-milestones/events.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const summaryPath = 'output/r15-summary.json';

const sources = read(sourcePath);
const claims = read(claimPath);
const events = read(eventPath);
const matrix = read(matrixPath);
const summary = read(summaryPath);
if (summary.latest_research_batch === 'H515' && summary.h515_validated === true && sources.some((row) => row.id === 'AKB15-S2082') && claims.some((row) => row.id === 'AKB15-C2201')) {
  console.log('H515 is already applied and validated; no changes made.');
  process.exit(0);
}
const unique = (items) => [...new Set(items)];
const source = {
  id: 'AKB15-S2082',
  title: 'ORICON NEWS：初次獲選紅白後的AKB48記者會表述',
  url: 'https://www.oricon.co.jp/news/50212/full/',
  published_at: '2007-12-05',
  publication_date_status: 'The article is timestamped December 5, 2007 at 06:00 JST; it reports the December 4 press conference.',
  retrieval_status: 'Contemporaneous ORICON NEWS full article directly opened; Dec 4 press event distinguished from publication date.',
  retrieved_at: '2026-11-19',
  source_level: 'B_contemporaneous_press_report_of_kohaku_selection_press_conference',
  observed_via: 'The Dec 5 ORICON article reports that AKB48 had aimed for Kohaku since the theater opened about two and a half years earlier and attributes to AKB48 as a group a wish to stage a performance only 48 people could create. It does not name the speaker. It also reports 66 people across the first-appearance press conference; this is not an AKB48 member count or the broadcast cast.',
  content_sensitivity: 'public_group_statement_and_press_context',
  rights_status: 'Metadata and concise paraphrase; no article text beyond a short attributed phrase reproduced.',
  claims: ['AKB15-C2201'],
};
const claim = {
  id: 'AKB15-C2201',
  claim: 'ORICON於2007-12-05報道前一日的第58回NHK紅白出場發表會，稱AKB48自劇場開幕約兩年半以來一直以紅白為目標，並把「想呈現只有48人才能做到的表演」歸於AKB48整體表述；報道沒有指出個別發言者。文中66人是跨多組初出場者的記者會列席數，不是AKB48成員人數或12月31日完整出演名單。',
  source_ids: ['AKB15-S2082'],
  event_date: '2007-12-04',
  known_since: '2007-12-05',
  date_precision: 'The press conference took place on Dec 4 according to the Dec 5 contemporaneous report; the exact statement time is unknown.',
  verification_status: 'Contemporaneous press report directly opened; group-level reported statement, unnamed speaker, no full broadcast cast.',
  claim_type: 'KOUHAKU_SELECTION_PRESS_CONFERENCE_GROUP_GOAL_AND_48_PERSON_FORMAT',
  module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'public_group_goal_statement',
  rights_status: 'Concise paraphrase only; no long quotation.',
  content_review_status: 'Attribute the statement to the newspaper’s report about AKB48 as a group. Do not assign it to a named member, treat 66 press attendees as AKB members, infer a complete broadcast roster, or universalize the press framing.',
};

const sourceIndex = sources.findIndex((row) => row.id === source.id);
if (sourceIndex === -1) sources.push(source); else sources[sourceIndex] = { ...sources[sourceIndex], ...source };
const claimIndex = claims.findIndex((row) => row.id === claim.id);
if (claimIndex === -1) claims.push(claim); else claims[claimIndex] = { ...claims[claimIndex], ...claim };
const event = events.find((row) => row.id === 'akb-2007-kohaku-first-selection-announcement');
if (!event) throw new Error('Existing 2007 Kohaku selection-announcement event is missing');
event.source_ids = unique([...event.source_ids, source.id]);
event.claim_ids = unique([...event.claim_ids, claim.id]);
event.verification_status = `${event.verification_status} A contemporaneous Dec 5 ORICON article also reports a group-level 48-person performance aspiration at the Dec 4 announcement press conference; no individual speaker is named.`;
event.scope_note = `${event.scope_note} The reported 66-person press conference count spans multiple debutants and is not AKB’s broadcast roster.`;

const matrixRow = matrix.rows.find((row) => row.id === 'H179');
if (!matrixRow) throw new Error('Existing H179 Kohaku-history acceptance row is missing');
matrixRow.claim_ids = unique([...matrixRow.claim_ids, claim.id]);
matrixRow.evidence = unique([...(matrixRow.evidence ?? []),
  `${sourcePath}#${source.id}`,
  `${claimPath}#${claim.id}`,
  `${eventPath}#${event.id}`,
  'docs/research/akb-2007-kohaku-selection-press-conference-h515.md',
]);
matrixRow.research_status = `${matrixRow.research_status} H515 adds a contemporaneous group-level press-conference aspiration; the speaker is unnamed and this is not a new event or individual topic.`;

summary.date = '2026-11-19';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.latest_research_batch = 'H515';
summary.latest_research_batch_runtime_changed = false;
Object.assign(summary, {
  h515_sources_added: 1,
  h515_claims_added: 1,
  h515_group_events_added: 0,
  h515_group_events_updated: 1,
  h515_member_event_candidates_added: 0,
  h515_identities_added: 0,
  h515_member_years_added: 0,
  h515_date_presence_facts_added: 0,
  h515_matrix_rows_added: 0,
  h515_matrix_rows_updated: 1,
  h515_runtime_changed: false,
  h515_validated: false,
  h515_validation_passed: null,
  h515_validation_failed: null,
  h515_validation_scope: 'R15 research-data integrity and frozen-version checks; not simulation tests or browser playthrough',
  history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap,
});
summary.latest_research_validation_check = 'H515 adds a source-bounded group aspiration from the 2007 Kohaku selection press conference to the existing year-end arc';

const validatorPath = 'scripts/validate-r15-research.mjs';
let validator = readFileSync(resolve(root, validatorPath), 'utf8');
const check = `
check('H515 records the 2007 Kohaku selection press-conference aspiration as group-attributed context',()=>{
  const s=sources.find(x=>x.id==='AKB15-S2082'),c=claims.find(x=>x.id==='AKB15-C2201'),event=groupEvents.find(x=>x.id==='akb-2007-kohaku-first-selection-announcement'),broadcast=groupEvents.find(x=>x.id==='akb-2007-kohaku-first-broadcast-appearance'),row=historyMatrix.rows.find(x=>x.id==='H179'),report=readFileSync(resolve(root,'docs/research/akb-2007-kohaku-selection-press-conference-h515.md'),'utf8');
  requireValue(s?.published_at==='2007-12-05'&&s?.url==='https://www.oricon.co.jp/news/50212/full/'&&s?.source_level==='B_contemporaneous_press_report_of_kohaku_selection_press_conference'&&s?.observed_via.includes('does not name the speaker')&&s?.observed_via.includes('not an AKB48 member count'),'H515 source must preserve publication/event dates and attribution limits.');
  requireValue(c?.event_date==='2007-12-04'&&c?.known_since==='2007-12-05'&&c?.claim.includes('兩年半')&&c?.claim.includes('只有48人')&&c?.claim.includes('66人')&&c?.content_review_status.includes('named member'),'H515 claim must separate group aspiration, press count and unnamed speaker.');
  requireValue(event?.event_date==='2007-12-04'&&event?.source_ids.includes('AKB15-S2082')&&event?.claim_ids.includes('AKB15-C2201')&&broadcast?.event_date==='2007-12-31'&&!broadcast?.source_ids.includes('AKB15-S2082'),'H515 adds press-conference evidence to the selection event, not to the broadcast as-run record.');
  requireValue(row?.claim_ids.includes('AKB15-C2201')&&row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.partial_mechanism_verified===false&&report.includes('報道沒有指出這句話由哪位成員親口說出')&&report.includes('沒有接入runtime'),'H515 updates H179 without a new matrix row or gameplay claim.');
  requireValue(sources.length>=2078&&claims.length>=2193&&groupEvents.length>=1557&&memberEvents.length>=5404&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612&&historyMatrix.counts.rows>=500&&historyMatrix.counts.checks>=499&&historyMatrix.counts.gap>=482,'H515 adds one source and claim but no event, member/year/date-presence or matrix row.');
  requireValue(researchSummary.latest_research_batch==='H515'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h515_runtime_changed===false&&researchSummary.h515_sources_added===1&&researchSummary.h515_claims_added===1&&researchSummary.h515_group_events_added===0&&researchSummary.h515_group_events_updated===1&&researchSummary.h515_member_event_candidates_added===0&&researchSummary.h515_matrix_rows_added===0&&researchSummary.h515_matrix_rows_updated===1&&historyMatrix.counts.runtime_verified_contracts===0,'H515 leaves runtime, save/replay and frozen v0.11 unchanged.');
});
`;
if (!validator.includes("check('H515 records the 2007 Kohaku")) validator = validator.replace('\nconst result = {', `${check}\nconst result = {`);
validator = validator.replace('summary.h514_validation_scope = result.scope;', 'summary.h514_validation_scope = result.scope;\nsummary.h515_validated = result.failed === 0;\nsummary.h515_validation_passed = result.passed;\nsummary.h515_validation_failed = result.failed;\nsummary.h515_validation_scope = result.scope;');

write(sourcePath, sources);
write(claimPath, claims);
write(eventPath, events);
write(matrixPath, matrix);
write(summaryPath, summary);
writeFileSync(resolve(root, validatorPath), validator, 'utf8');
console.log(JSON.stringify({ sources_added: 1, claims_added: 1, group_events_added: 0, matrix_rows_added: 0, totals: { sources: sources.length, claims: claims.length, group_events: events.length }, matrix: matrix.counts }, null, 2));
