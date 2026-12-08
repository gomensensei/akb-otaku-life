import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const files = {
  sources: `${base}sources.json`, claims: `${base}claims.json`, events: `${base}events.json`,
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const backupDir = resolve(root, 'output/r15/backups/H390-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) {
  const from = resolve(root, file), to = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(from), `Required H390 input missing: ${file}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const sources = JSON.parse(read(files.sources));
const claims = JSON.parse(read(files.claims));
const events = JSON.parse(read(files.events));
const summary = JSON.parse(read(files.summary));
const matrix = JSON.parse(read(files.matrix));
let validator = read(files.validator);
need(summary.latest_research_batch === 'H389' && sources.length === 1529 && claims.length === 1562
  && events.length === 1151 && matrix.counts.rows === 377 && matrix.counts.checks === 376
  && matrix.counts.gap === 359,
  'Expected validated H389 baseline before H390.');
need(!matrix.rows.some((row) => row.id === 'H390'), 'H390 matrix row already exists.');
const sourceId = 'AKB15-S1532', claimId = 'AKB15-C1563';
const eventId = 'akb-2009-river-national-handshake-tour-schedule';
const url = 'https://www.akb48.co.jp/news/detailpage/6101';
need(!sources.some((row) => row.id === sourceId || row.url === url)
  && !claims.some((row) => row.id === claimId),
  'H390 source or claim already exists; inspect before reusing.');
const event = events.find((row) => row.id === eventId);
need(event && !event.source_ids.includes(sourceId) && !event.claim_ids.includes(claimId),
  'Expected the existing six-stop schedule without the day-of Hiroshima update.');
const hiroshima = event.scheduled_stops.find((stop) => stop.city === '広島');
need(hiroshima?.scheduled_member_names_ja.includes('板野友美'),
  'The original planned Hiroshima roster must include 板野友美 before applying the day-of update.');

sources.push({
  id: sourceId,
  title: 'AKB48官方：RIVER全国握手会広島站當日成員變更通知',
  url, published_at: '2009-11-07',
  publication_date_status: 'The directly opened official news page is dated 2009-11-07.',
  retrieved_at: '2026-11-16',
  source_level: 'A_contemporaneous_official_same_day_event_roster_change_notice_directly_opened',
  observed_via: 'Directly opened AKB48 official news item. It refers to the Hiroshima RIVER handshake event scheduled for that day at Marina Hop and announces that previously listed 板野友美 would be absent and 小原春香 would replace her. The notice is a same-day schedule update, not a post-event report; it does not establish that the replacement appeared, that the event finished, or any attendee’s experience. The source also gives a brief health-related reason, which is not developed into a player story.',
  content_sensitivity: 'public_same_day_work_schedule_change_with_health_reason_not_expanded',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [claimId],
  retrieval_status: 'directly_opened_official_akb48_same_day_notice',
});
claims.push({
  id: claimId,
  claim: 'AKB48於2009-11-07的官方同日通知，指《RIVER》広島握手會原定參加者板野友美將缺席，並由小原春香代替。這是當日名單更改公告；沒有會後報告核實小原實際登台、握手會完成情形、最終名單、觀眾出席或任何玩家到場。',
  source_ids: [sourceId], event_date: '2009-11-07', known_since: '2009-11-07',
  date_precision: 'The official notice is dated 2009-11-07, the same date as the planned Hiroshima stop. It is not an as-run event report.',
  verification_status: 'direct_official_same_day_roster_change_notice;_announcement_only_actual_appearance_and_event_outcome_unknown',
  valid_from: null, valid_to: null,
  claim_type: 'RIVER_HIROSHIMA_SAME_DAY_SCHEDULED_MEMBER_CHANGE',
  module: 'GROUP_EVENT_SCHEDULE_REVISIONS_AND_REGIONAL_FAN_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'public_work_schedule_update;_health_reason_not_used_as_story_material',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'The notice amends the scheduled participant list on the day of the Hiroshima stop. It does not prove 小原春香 appeared, the event completed, or any attendee arrived. Do not turn the brief public health-related notice into spectacle or infer further private details.',
  content_review_status: 'May inspire a research-only last-minute notice route: a player can receive, miss, or act on an official roster update while weighing travel and work/school schedules. Do not claim that the replacement performed, and keep the player free to attend, defer, skip, or learn later.',
});

event.source_ids.push(sourceId);
event.claim_ids.push(claimId);
event.verification_status += ' A directly opened same-day official Hiroshima notice later announced a planned change from 板野友美 to 小原春香; it is not an as-run report and does not verify the substitute’s actual appearance.';
event.actual_attendance = 'No post-event report body was reviewed. The 2009-11-07 same-day notice changes the planned Hiroshima roster from 板野友美 to 小原春香, but actual appearance, event completion, final attendance and player attendance remain unverified.';
event.status_timeline.push({
  status: 'hiroshima_same_day_roster_change_announced', date: '2009-11-07', source_ids: [sourceId],
  note: 'Official same-day notice says 小原春香 replaces originally listed 板野友美. This updates the plan; it does not verify actual appearance or event completion. The reported health reason is not used as playable drama.',
});

matrix.rows.push({
  id: 'H390', subject: '《RIVER》広島站同日名單更新與臨時行程判斷',
  year_range: '2009-11-02 six-stop announcement; 2009-11-07 same-day Hiroshima roster-change notice',
  claim_ids: [claimId], claim_source: `${base}claims.json`,
  research_status: 'The official six-stop route remains scheduled-only. A directly opened official notice on the date of the Hiroshima stop announces a planned participant change from 板野友美 to 小原春香. No post-event record verifies appearance or completion. The source’s health-related wording is not expanded into player drama.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Retain the original Hiroshima planned roster and the same-day amendment as separate states. Do not count the replacement as completed member work, assert a final lineup or event outcome, or assume any player received the notice. Player stories may include an update reaching them before travel, arrival after the update, missed notice, work/school conflict, delay, cancellation, or no interest. Avoid dramatizing the publicly stated health reason. Research-only; no runtime, save/replay or frozen-v0.11 changes.',
  evidence: [
    `${base}sources.json#AKB15-S1360`, `${base}sources.json#${sourceId}`,
    `${base}claims.json#AKB15-C1370`, `${base}claims.json#${claimId}`,
    `${base}events.json#${eventId}`,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H390 adds 1 same-day official notice and 1 claim, updates one existing six-stop scheduled event and adds one matrix row; adds no new group event, member candidate, identity, member-year or date-presence fact. Research-only.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources += 1; summary.claims += 1;
summary.group_event_research_rows = events.length;
summary.history_matrix_rows += 1; summary.history_matrix_checks += 1; summary.history_matrix_gaps += 1;
summary.current_history_matrix = { rows: matrix.counts.rows, checks: matrix.counts.checks,
  fully_verified_contracts: matrix.counts.fully_verified_contracts,
  partial_mechanism: matrix.counts.partial_mechanism, gap: matrix.counts.gap,
  reference_study_only: matrix.counts.reference_study_only };
summary.latest_research_batch = 'H390';
summary.latest_batch = 'H390 adds a directly opened same-day official update to the 2009 RIVER Hiroshima stop: the planned list changed from 板野友美 to 小原春香. This is a schedule revision only, not evidence that the substitute appeared or the event completed; the health-related reason is not turned into playable drama.';
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 1; summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 0; summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_date_evidence_rows_added = 0; summary.latest_batch_identities_added = 0;
summary.h390_sources_added = 1; summary.h390_claims_added = 1; summary.h390_group_events_added = 0;
summary.h390_group_events_updated = 1; summary.h390_member_event_candidates_added = 0;
summary.h390_member_years_added = 0; summary.h390_date_presence_facts_added = 0;
summary.h390_date_evidence_facts_added = 0; summary.h390_runtime_changed = false;
summary.h390_matrix_rows_added = 1;
summary.latest_batch_counts = { sources: 1, claims: 1, group_events_added: 0,
  group_events_updated: 1, member_event_candidates_added: 0, member_years_added: 0,
  identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1 };

// Keep historical validator checks active after the additive H390 research batch.
need(validator.includes("researchSummary.latest_research_batch==='H389'"), 'H389 latest-batch guard was not found.');
validator = validator.replace("researchSummary.latest_research_batch==='H389'", "['H389','H390'].includes(researchSummary.latest_research_batch)");
validator = validator.replaceAll("'H389'].includes(researchSummary.latest_research_batch)", "'H389','H390'].includes(researchSummary.latest_research_batch)");

const h390Check = `\ncheck('H390 preserves the RIVER Hiroshima same-day roster update as an announcement, not actual appearance',()=>{\n  const source=sources.find(x=>x.id==='${sourceId}'), claim=claims.find(x=>x.id==='${claimId}');\n  const event=groupEvents.find(x=>x.id==='${eventId}'), hiroshima=event?.scheduled_stops.find(x=>x.city==='広島');\n  const row=historyMatrix.rows.find(x=>x.id==='H390'), h313=historyMatrix.rows.find(x=>x.id==='H313');\n  requireValue(source?.url==='${url}'&&source?.published_at==='2009-11-07'&&source?.retrieval_status.includes('directly_opened_official'),'H390 must retain the direct official same-day source');\n  requireValue(claim?.claim.includes('板野友美')&&claim?.claim.includes('小原春香')&&claim?.scope.includes('does not prove 小原春香 appeared'),'H390 must bound the named replacement to an announcement');\n  requireValue(event?.source_ids.includes('${sourceId}')&&event?.claim_ids.includes('${claimId}')&&hiroshima?.scheduled_member_names_ja.includes('板野友美')&&event?.status_timeline.some(x=>x.status==='hiroshima_same_day_roster_change_announced'&&x.source_ids.includes('${sourceId}')),'H390 must preserve the original schedule plus the later same-day update');\n  requireValue(event?.actual_attendance.includes('actual appearance, event completion')&&row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&h313?.runtime_status==='gap','H390 must not infer appearance, outcome, or runtime behavior');\n  requireValue(!memberEvents.some(x=>x.source_ids?.includes('${sourceId}'))&&sources.length>=1530&&claims.length>=1563&&groupEvents.length===1151&&memberEvents.length>=4164&&historyMatrix.counts.rows>=378&&historyMatrix.counts.checks>=377&&historyMatrix.counts.gap>=360&&historyMatrix.counts.fully_verified_contracts===0&&researchSummary.latest_research_batch==='H390'&&researchSummary.latest_batch_runtime_changed===false,'H390 totals and unchanged runtime must reconcile without new member rows');\n});\n`;
need(!validator.includes("check('H390 preserves the RIVER Hiroshima"), 'H390 validator check already exists.');
const anchor = "check('H389 separates SKE48 recruitment";
need(validator.includes(anchor), 'Could not locate H389 validator anchor.');
validator = validator.replace(anchor, `${h390Check}${anchor}`);

write(files.sources, `${JSON.stringify(sources, null, 2)}\n`);
write(files.claims, `${JSON.stringify(claims, null, 2)}\n`);
write(files.events, `${JSON.stringify(events, null, 2)}\n`);
write(files.summary, `${JSON.stringify(summary, null, 2)}\n`);
write(files.matrix, `${JSON.stringify(matrix, null, 2)}\n`);
write(files.validator, validator);
console.log(JSON.stringify({ batch: 'H390', source: sourceId, claim: claimId,
  sources: sources.length, claims: claims.length, groupEvents: events.length,
  memberEvents: JSON.parse(read(`${base}member-events.json`)).length, matrix: matrix.counts,
  updatedEvent: eventId, runtimeChanged: false,
}, null, 2));
