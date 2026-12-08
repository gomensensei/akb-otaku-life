import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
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
const backupFiles = [...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md'];
const backupDir = 'output/r15/backups/H490-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const file of backupFiles) {
    const destination = resolve(root, backupDir, file.replaceAll('/', '__'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, file), destination);
  }
}

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.memberEvents);
const coverage = json(p.coverage), staged = json(p.staged), matrix = json(p.matrix), summary = json(p.summary);
const eventId = 'akb-2005-hot-fantasy-odaiba-dec28-return-work-leave-plan';
const memberEventId = 'akb15-member-2005-h490-hirajima-odaiba-return-schedule-candidate';
const personId = 'akb-person:4d0591b9bcdb';
must(summary.latest_research_batch === 'H489' && summary.h489_validated === true, 'H490 requires finalized H489.');
must(sources.length === 2047 && claims.length === 2157 && events.length === 1536 && memberEvents.length === 5397, 'H490 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && matrix.counts.rows === 476, 'H490 identity/year/matrix baseline changed.');
must(!claims.some((x) => x.id === 'AKB15-C2165') && !events.some((x) => x.id === eventId) && !memberEvents.some((x) => x.id === memberEventId) && !matrix.rows.some((x) => x.id === 'H490'), 'H490 records already exist.');

const archive = sources.find((x) => x.id === 'AKB15-S2049');
must(archive, 'H490 requires the directly opened 2005 Uminohi year archive.');
archive.claims.push('AKB15-C2165');
archive.title = 'うみのひの日記 2005年年檔：12月21日PV撮影、12月28日お台場勤務調整、12月30日現場摘錄';
archive.publication_date_status = 'The directly opened year archive shows entries dated 2005-12-21, 12-28 and 12-30; exact publication timestamps and linked original posts were unavailable.';
archive.observed_via += ' A Dec 28 excerpt places 平嶋夏海’s reported return to the Odaiba events alongside one fan’s work constraint: the writer says paid leave was unavailable and that they filed an early-leave request, with an expected wage effect. Approval and actual attendance are unknown. No exact wage amount, employer, fan identity, member health detail or full cast is stored.';

claims.push({
  id: 'AKB15-C2165',
  claim: '一則日期標示為2005年12月28日的個人年檔條目，把平嶋夏海「今日起亦回到お台場活動」的描述，與作者無法使用有給休暇、提交提早離開工作申請並預期工資受影響的個人安排放在同一段。這只是年檔作者的說法與計劃；沒有證明申請獲批、作者最終到場、平嶋夏海實際出演該13:30場或普遍工資扣減規則。原文未取用；不記作者名稱或具體金額。',
  source_ids: ['AKB15-S2049'], event_date: '2005-12-28', known_since: null,
  date_precision: 'The open year archive labels the entry Dec 28 and the title lists a 13:30 first-floor stage; linked individual post unavailable.',
  verification_status: 'single personal year-archive excerpt combining an attributed member-return statement and one worker’s intended early leave; no official schedule or completed attendance record',
  scope: 'FAN_TESTIMONY. Keep the member return as the author’s reported schedule context and the early-leave request as personal intent. Do not promote either to confirmed as-run attendance, salary formula, paid-leave policy or an official member notice.',
  claim_type: 'FAN_TESTIMONY', module: 'GROUP_EVENTS_AND_PLAYER_TIME_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'anonymized_single_fan_work_schedule_and_member_schedule_context',
  rights_status: 'limited factual paraphrase only; no fan name, exact wage amount or full post copied',
  content_review_status: 'Individual author and employer omitted; leave approval, attendance, exact earnings and member as-run participation remain unknown.',
});

events.push({
  id: eventId, generation: 1, member_ids: [], member_names_ja: [], event_date: '2005-12-28', known_since: null,
  kind: 'fan_reported_member_return_schedule_and_work_leave_intention',
  venue: 'フジテレビ 池広場メインステージ（年檔標題所列；個人年檔摘錄）',
  source_ids: ['AKB15-S2049'], claim_ids: ['AKB15-C2165'],
  verification_status: 'One personal archive excerpt reports a scheduled return context and the author’s early-leave request; no official schedule, leave approval, event attendance or as-run member lineup established.',
  actual_attendance: 'Author’s attendance unknown. The excerpt says they intended to request early departure; 平嶋夏海’s actual participation in the listed 13:30 event is not independently confirmed here.',
  scheduled_member_candidates: [{ member_id: personId, member_name_ja: '平嶋夏海', claim_id: 'AKB15-C2165', evidence_status: 'fan-reported return context; as-run presence unknown' }],
  access: { paid_leave: 'the author says unavailable to them; not a general workplace rule', early_leave_request: 'the author says they filed a request; approval unknown', wage_effect: 'the author anticipated an effect; no amount or general formula stored', event_entry: 'unknown' },
  related_event_ids: ['akb-2005-hot-fantasy-odaiba-dec30-stages-fan-reported'],
  playability: 'research_only; a fictional player may ask for a shorter shift, be refused, accept a lower-income month, remain at work, miss the event, or learn of the reported plan later. Outcomes depend on the player’s own work contract and schedule; this fan account does not define a universal wage or attendance rule.',
  scope_note: 'Scheduled-context candidate only. member_ids is empty because the excerpt does not independently establish the named member’s as-run appearance at this exact slot. No health observation, fan identity, employer, exact wage amount or member interaction is included.',
});

const member = coverage.members.find((x) => x.id === personId);
const stagedMember = staged.find((x) => x.id === personId);
must(member && stagedMember, 'H490 canonical Hirajima member profile was not found.');
member.source_ids = [...new Set([...member.source_ids, 'AKB15-S2049'])];
member.member_event_candidates.push({
  id: memberEventId, event_date: '2005-12-28', event_year: 2005,
  kind: 'member_named_in_single_fan_reported_return_schedule_candidate', topic_group: null,
  source_ids: ['AKB15-S2049'], verification_status: 'reported scheduled return context only; exact 13:30 as-run presence unconfirmed',
  counted_toward_member_year_target: false,
});
stagedMember.source_ids = [...new Set([...stagedMember.source_ids, 'AKB15-S2049'])];
memberEvents.push({
  id: memberEventId, generation: 1, cohort: '1期', member_id: personId, member_name_ja: '平嶋夏海',
  event_date: '2005-12-28', event_year: 2005, known_since: null,
  kind: 'member_named_in_single_fan_reported_return_schedule_candidate', topic_group: null,
  related_event_id: eventId, related_event_ids: [eventId], source_ids: ['AKB15-S2049'], claim_ids: ['AKB15-C2165'],
  verification_status: 'single fan archive excerpt says the member returned to Odaiba events from this day; no independent 13:30 as-run evidence or full cast',
  content_sensitivity: 'public_schedule_context_from_single_fan_archive; no health or private reaction stored',
  member_year_counted: false, research_target_tier: 'candidate only; excluded from distinct topic count until as-run member presence is sourced',
  participation_role: '一則粉絲年檔提及平嶋夏海由當日起回到お台場活動；作者希望前往但需申請提早離開工作。當日實際出演及作者到場皆未知。',
  playability: 'research_only; use only as a reported schedule possibility, with work-leave and later-information choices; no confirmed member performance or fan access claim.',
  date_precision: '2005-12-28 archive entry; exact post publication time unavailable.',
  scope_note: 'This is not an as-run member performance record and does not count as a member-year topic or exact-date member-presence fact.',
});

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
const firstCoverage = coverage.cohorts.find((x) => x.cohort_label === '1期');
firstCoverage.member_event_candidate_record_count += 1;
firstCoverage.member_event_candidate_ids.push(memberEventId);
firstCoverage.source_event_record_count += 1;
firstCoverage.source_event_record_ids.push(eventId);
firstCoverage.source_event_record_ids.sort();

matrix.rows.push({
  id: 'H490', subject: '2005-12-28お台場復帰予定の個人報告と早退申請の仕事制約', year_range: '2005-12-28',
  claim_ids: ['AKB15-C2165'], claim_source: p.claims,
  research_status: 'one contemporaneous personal archive excerpt / one reported member-return schedule context / one work-leave intention / one uncounted member-event candidate; no new identity, person-year, as-run member presence or date fact',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the member return as one fan archive report, not an official notice or verified as-run appearance. Keep the worker’s paid-leave unavailability, early-leave request and expected wage effect as one anonymized individual account; omit exact amount, identity and employer. The request’s approval, attendance, 13:30 cast, admission and a general wage rule remain unknown. A fictional player can ask for time, be refused, accept their own modeled wage tradeoff, stay at work, miss, skip or learn later. Do not count this schedule-only member candidate as a distinct topic or member date-presence fact. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2049', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2165', `data/research/2026-10-25-akb-milestones/events.json#${eventId}`, `data/research/2026-10-25-akb-milestones/member-events.json#${memberEventId}`, 'docs/research/akb-2005-hot-fantasy-odaiba-work-leave-h490.md'],
  note: 'Original entry unavailable; archive label supplies the date but not the post’s exact publication instant. No unique member attendance, fan identity or wage amount is preserved.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const validator = read(p.validator);
const oldAllow = "'H489'].includes(researchSummary.latest_research_batch)";
const allowanceCount = validator.split(oldAllow).length - 1;
must(allowanceCount >= 70, `Expected at least 70 historic H489 allowlists; found ${allowanceCount}.`);
let nextValidator = validator.replaceAll(oldAllow, "'H489','H490'].includes(researchSummary.latest_research_batch)");
const h489Latest = "researchSummary.latest_research_batch==='H489'&&researchSummary.latest_batch_runtime_changed===false";
must(nextValidator.includes(h489Latest), 'H489 latest-batch acceptance condition changed.');
nextValidator = nextValidator.replace(h489Latest, "(researchSummary.latest_research_batch==='H489'||researchSummary.h489_validated===true)&&researchSummary.latest_batch_runtime_changed===false");
const oldH489Counts = "memberEvents.length===5397&&memberRosterRegister.date_evidence.length===3611";
must(nextValidator.includes(oldH489Counts), 'H489 member/date count assertion changed.');
nextValidator = nextValidator.replace(oldH489Counts, "memberEvents.length>=5397&&memberRosterRegister.date_evidence.length>=3611");
const footerAt = nextValidator.indexOf('const result = {');
must(footerAt >= 0 && !nextValidator.includes("check('H490 "), 'H490 validator insertion point missing or duplicate exists.');
const acceptance = `check('H490 keeps Hirajima’s reported return schedule separate from attendance and preserves the personal work constraint',()=>{
 const source=sources.find(x=>x.id==='AKB15-S2049'),claim=claims.find(x=>x.id==='AKB15-C2165'),ev=groupEvents.find(x=>x.id==='${eventId}'),me=memberEvents.find(x=>x.id==='${memberEventId}'),member=coverageRaw.members.find(x=>x.id==='${personId}'),year=coverageRaw.member_years.find(x=>x.id==='${personId}@2005'),r=historyMatrix.rows.find(x=>x.id==='H490'),report=readFileSync(resolve(root,'docs/research/akb-2005-hot-fantasy-odaiba-work-leave-h490.md'),'utf8');
 requireValue(source?.source_level==='C_contemporaneous_fan_archive_excerpt'&&source?.retrieval_status.includes('individual_post_link_cache_miss')&&claim?.claim_type==='FAN_TESTIMONY'&&claim?.known_since===null&&claim?.claim.includes('平嶋夏海')&&claim?.claim.includes('提早離開'),'H490 uses one attributed archive excerpt and does not invent its publication timestamp.');
 requireValue(ev?.member_ids.length===0&&ev?.scheduled_member_candidates?.[0]?.member_id==='${personId}'&&ev?.actual_attendance.includes('unknown')&&ev?.access?.early_leave_request.includes('approval unknown')&&ev?.access?.wage_effect.includes('no amount'),'A fan-reported schedule and individual work request remain unconfirmed, anonymized and separate from actual attendance.');
 requireValue(me?.member_year_counted===false&&me?.topic_group===null&&me?.scope_note.includes('not an as-run')&&member?.member_event_candidates.some(x=>x.id==='${memberEventId}'&&x.counted_toward_member_year_target===false)&&year?.counted_topic_count===1&&year?.counted_topic_ids.length===1,'The scheduled-only member candidate does not become a counted topic or date-presence fact.');
 requireValue(memberEvents.length===5398&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3611,'H490 adds no identity, person-year or date-presence fact.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&historyMatrix.counts.rows>=477&&historyMatrix.counts.checks>=476&&historyMatrix.counts.gap>=459&&researchSummary.latest_research_batch==='H490'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only'),'H490 stays research-only, with runtime/save/replay/frozen v0.11 unchanged.');
});
`;
nextValidator = nextValidator.slice(0, footerAt) + acceptance + '\n' + nextValidator.slice(footerAt);

summary.latest_research_batch = 'H490'; summary.latest_research_batch_date = '2026-11-18';
summary.latest_research_batch_note = 'H490 stores one author’s Dec 28 report that 平嶋夏海 was returning to Odaiba events and the author’s early-leave request. Approval, attendance and exact member as-run presence are unknown. One non-counted member-event candidate is added; no identity, year or date-presence fact is added.';
summary.latest_research_batch_counts = { sources: 0, sources_reused: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 1, member_event_rows_updated: 0, member_event_candidates_added: 1, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.h490_runtime_changed = false;

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.memberEvents, memberEvents], [p.coverage, coverage], [p.staged, staged], [p.matrix, matrix]]) put(path, value);
write(p.validator, nextValidator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H490', sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length, personYears: coverage.member_years.length, dateFacts: json('data/research/2026-10-25-member-chronology/member-roster-register.json').date_evidence.length, matrix: matrix.counts, historicAllowListsExtended: allowanceCount, backup: backupDir }, null, 2));
