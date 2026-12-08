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
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const backupFiles = [
  ...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md',
];
const backupDir = 'output/r15/backups/H489-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const file of backupFiles) {
    const destination = resolve(root, backupDir, file.replaceAll('/', '__'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, file), destination);
  }
}

const sources = json(p.sources), claims = json(p.claims), events = json(p.events);
const memberEvents = json(p.memberEvents), coverage = json(p.coverage), roster = json(p.roster);
const staged = json(p.staged), matrix = json(p.matrix), summary = json(p.summary);
const eventId = 'akb-2005-hot-fantasy-odaiba-dec30-stages-fan-reported';
const memberEventId = 'akb15-member-2005-h489-odaiba-stage-watanabe-076ca1ab0705';
const personId = 'akb-person:076ca1ab0705';
must(summary.latest_research_batch === 'H488' && summary.h488_validated === true, 'H489 requires finalized H488.');
must(sources.length === 2047 && claims.length === 2154 && events.length === 1535 && memberEvents.length === 5396, 'H489 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null, 'H489 member/year baseline changed.');
must(roster.date_evidence.length === 3610 && matrix.counts.rows === 475 && matrix.counts.checks === 474 && matrix.counts.gap === 457, 'H489 index baseline changed.');
must(!claims.some((x) => ['AKB15-C2162', 'AKB15-C2163', 'AKB15-C2164'].includes(x.id)) && !events.some((x) => x.id === eventId) && !memberEvents.some((x) => x.id === memberEventId) && !matrix.rows.some((x) => x.id === 'H489'), 'H489 records already exist.');

const tubokura = sources.find((x) => x.id === 'AKB15-S2047');
const uminohi = sources.find((x) => x.id === 'AKB15-S2049');
must(tubokura && uminohi, 'H489 requires the directly opened 2005 archive sources.');
tubokura.claims.push('AKB15-C2162');
uminohi.claims.push('AKB15-C2163', 'AKB15-C2164');
uminohi.title = 'うみのひの日記 2005年年檔：12月21日PV撮影與12月30日お台場現場摘錄';
uminohi.publication_date_status = 'The opened year archive shows entries dated 2005-12-21 and 2005-12-30; linked individual posts were not retrievable in this pass.';
uminohi.observed_via += ' The same opened archive also shows Dec 30 entries: one author describes leaving work early for a 14:30 first-floor pond-plaza performance and borrowing camera equipment from a friend; a separate 16:00 CX22F mini-stage excerpt names 渡邊志穂 and describes her stand microphone repeatedly turning sideways despite adjustment. The author’s interpretation of the member’s choreography is not retained as fact. These remain one person’s dated reports, not an official schedule or complete cast.';

claims.push(
  {
    id: 'AKB15-C2162',
    claim: '一則2005年12月30日的個人年檔「本日の予定」列出作者預計依次前往14:00 CX1F池廣場、16:00 CX22F及19:00秋葉原48劇場。這是單一作者的預定行程，不證明官方時刻表、三場均已舉行、作者全部到場或一般觀眾的入場條件。',
    source_ids: ['AKB15-S2047'], event_date: '2005-12-30', known_since: null,
    date_precision: 'The directly opened year archive dates the personal plan to Dec 30; no linked full post was retrieved.',
    verification_status: 'single contemporaneous personal archive plan excerpt; not an official schedule or completed attendance record',
    scope: 'FAN_TESTIMONY. Preserve the planned route separately from reported performances and player access; exact travel time, ticketing and whether the writer completed the route are unknown.',
    claim_type: 'FAN_TESTIMONY', module: 'GROUP_EVENTS_AND_PLAYER_TIME_ACCESS', sensitivity: 'normal',
    content_sensitivity: 'single_fan_personal_schedule', rights_status: 'limited factual paraphrase only',
    content_review_status: 'No fan identity, universal access, attendance result or member interaction inferred.',
  },
  {
    id: 'AKB15-C2163',
    claim: '一則2005年12月30日的個人年檔現場摘錄，作者稱當日提早下班後前往お台場，在CX1F池廣場看14:30演出，並記錄朋友借出攝影器材。此為單一作者的個人經歷；不代表一般工作者都可提早離開、借到器材或能在兩個場地間移動，票務與入場規則未見於摘要。',
    source_ids: ['AKB15-S2049'], event_date: '2005-12-30', known_since: null,
    date_precision: 'The open year archive labels the entry Dec 30 and its excerpt gives a 14:30 start; the linked individual post was unavailable.',
    verification_status: 'single contemporaneous personal report excerpt; exact work and travel details remain author-specific',
    scope: 'FAN_TESTIMONY. Keep the reported 14:30 observation separate from another author’s planned 14:00 slot; do not resolve the difference into an official start time.',
    claim_type: 'FAN_TESTIMONY', module: 'GROUP_EVENTS_AND_PLAYER_TIME_ACCESS', sensitivity: 'normal',
    content_sensitivity: 'single_fan_workday_route_and_camera_equipment', rights_status: 'limited factual paraphrase only',
    content_review_status: 'No employer, departure point, equipment ownership, admission rule or travel duration inferred.',
  },
  {
    id: 'AKB15-C2164',
    claim: '同一個2005年12月30日個人年檔的另一段摘錄，標示為AKB48＠フジテレビ22F「電車男ワールド」16:00 mini stage，並點名渡邊志穂，描述其stand microphone多次轉向、工作人員反覆調整的現場狀況。作者對舞蹈是否受影響的觀察不作客觀事實；年檔不是官方出演者名單，完整演出陣容及入場規則未知。',
    source_ids: ['AKB15-S2049'], event_date: '2005-12-30', known_since: null,
    date_precision: 'The directly opened archive labels the entry Dec 30 and the event excerpt gives a 16:00 CX22F mini-stage.',
    verification_status: 'one contemporaneous fan archive excerpt names 渡邊志穂 at a reported public mini-stage; not an official as-run cast record',
    scope: 'FAN_TESTIMONY for one named stage observation only. The microphone issue is an observer report; no performer reaction, personality, private interaction, full cast or continuous membership interval is inferred.',
    claim_type: 'FAN_TESTIMONY', module: 'NAMED_MEMBER_PUBLIC_WORK', sensitivity: 'normal',
    content_sensitivity: 'public_member_stage_observation_single_fan_report', rights_status: 'limited factual paraphrase only',
    content_review_status: 'No quotation, speculative reaction or fan-member relationship is added.',
  },
);

events.push({
  id: eventId, generation: 1, member_ids: [personId], member_names_ja: ['渡邊志穂'],
  event_date: '2005-12-30', known_since: null, kind: 'fan_reported_odaiba_stages_and_partial_named_member_observation',
  venue: 'フジテレビ周邊：CX1F池広場、CX22F「電車男ワールド」 as named by personal archive excerpts; no official venue crosswalk added',
  source_ids: ['AKB15-S2047', 'AKB15-S2049'], claim_ids: ['AKB15-C2162', 'AKB15-C2163', 'AKB15-C2164'],
  verification_status: 'Two individual year-archive excerpts give a planned route and a separate author’s reported stage visits. One 16:00 excerpt names 渡邊志穂; neither account is an official schedule or complete cast list.',
  actual_attendance: 'One author reports a 14:30 first-floor show and a separate 16:00 CX22F stage with a microphone-stand incident involving named member 渡邊志穂. A second author lists 14:00, 16:00 and 19:00 as a planned route only. The 14:00/14:30 difference is unresolved; no universal attendance or complete lineup inferred.',
  schedule_evidence: {
    planned_route_claim_id: 'AKB15-C2162', planned_slots: ['14:00 CX1F池広場', '16:00 CX22F', '19:00 秋葉原48劇場'],
    single_author_reported_attendance_claim_ids: ['AKB15-C2163', 'AKB15-C2164'],
    time_difference_note: 'One author’s plan says 14:00 at CX1F; another excerpt reports 14:30. Neither establishes an official slot; preserve both.',
  },
  partial_named_observation: { member_id: personId, member_name_ja: '渡邊志穂', reported_slot: '16:00 CX22F', claim_id: 'AKB15-C2164', cast_completeness: 'unknown' },
  access: { ticket_or_entry_rule: 'unknown', travel_time: 'unknown', work_leave: 'one author says they left work early; personal report only', camera_access: 'one author says a friend lent equipment; no general access inferred' },
  related_event_ids: [],
  playability: 'research_only; a fictional player may choose one Odaiba slot, try to make multiple stops if work hours and travel allow, keep a shift and miss the daytime shows, or encounter the account later. No official slot, admission path, successful route, named member response or runtime behavior is established.',
  scope_note: 'Use only as two attributed fan accounts. The planned 19:00 theater stop is not proof it occurred. A named member observation is not a full roster. Do not turn the reported microphone problem or the observer’s interpretation into the member’s own reaction.',
});

memberEvents.push({
  id: memberEventId, generation: 1, cohort: '1期', member_id: personId, member_name_ja: '渡邊志穂',
  event_date: '2005-12-30', event_year: 2005, known_since: null,
  kind: 'single_contemporary_fan_archive_named_public_stage_observation',
  topic_group: 'akb_2005_hot_fantasy_odaiba_dec30_shared_as_run_report', related_event_id: eventId,
  related_event_ids: [eventId], source_ids: ['AKB15-S2049'], claim_ids: ['AKB15-C2164'],
  verification_status: 'one contemporaneous personal archive excerpt names 渡邊志穂 at a reported 16:00 stage; no official complete cast, formal accession date or continuous interval inferred',
  content_sensitivity: 'public_member_metadata_from_single_fan_observation; no private motive or reaction inferred',
  member_year_counted: true, research_target_tier: 'generation_1_to_7_5_topics; non-mandatory',
  participation_role: '一則個人現場年檔把渡邊志穂列為16:00 CX22F mini stage上的成員，並記錄stand microphone被反覆調整；觀察者對舞蹈的主觀解讀不轉寫為成員反應。',
  playability: 'research_only; a later player may encounter this as an early-career live-performance anecdote; no backstage access or personal member interaction is inferred.',
  date_precision: '2005-12-30 as labeled by the directly opened year archive; the linked post was unavailable.',
  scope_note: 'One dated public-stage observation only. This does not prove full-stage cast, formal membership start, adjacent-date activity or an official as-run record.',
});

const member = coverage.members.find((x) => x.id === personId);
const year = coverage.member_years.find((x) => x.id === `${personId}@2005`);
const stagedMember = staged.find((x) => x.id === personId);
must(member && year && stagedMember, 'H489 canonical member/year rows were not found.');
const presence = {
  valid_from: null, valid_to: null, activity_presence_at: '2005-12-30',
  interval_type: 'date-specific named public mini-stage observation from one contemporaneous fan archive excerpt; confirms the reported date only, not formal accession or continuous membership',
  source_ids: ['AKB15-S2049'],
  verification_status: 'one fan archive excerpt names 渡邊志穂 at a reported 2005-12-30 16:00 CX22F mini-stage; no official cast ledger or full membership interval',
  scope: 'One dated observation only; no complete cast, formal join date or activity on surrounding dates inferred.',
};
const candidate = {
  id: memberEventId, event_date: '2005-12-30', event_year: 2005,
  kind: 'single_contemporary_fan_archive_named_public_stage_observation',
  topic_group: 'akb_2005_hot_fantasy_odaiba_dec30_shared_as_run_report',
  source_ids: ['AKB15-S2049'], verification_status: 'one dated named observation; not official cast or continuous membership evidence',
  counted_toward_member_year_target: true,
};
member.source_ids = [...new Set([...member.source_ids, 'AKB15-S2049'])];
member.roster_source_status += '; H489 adds one contemporaneous year-archive-reported 2005-12-30 stage-presence slice only; publication instant and continuous interval remain unknown';
member.membership_intervals_verified.push(presence);
member.member_event_candidates.push(candidate);
member.event_count_by_verified_year['2005'] += 1;
member.cohort_memberships.find((x) => x.cohort_label === '1期').source_ids.push('AKB15-S2049');
member.cohort_memberships.find((x) => x.cohort_label === '1期').membership_intervals_verified.push(presence);
year.interval_source_ids = [...new Set([...year.interval_source_ids, 'AKB15-S2049'])];
year.supporting_date_facts.push({
  fact_type: 'date_specific_public_activity_presence', date_value: '2005-12-30', source_ids: ['AKB15-S2049'],
  status: 'single contemporaneous fan archive excerpt reports named member at 16:00 CX22F mini-stage; official complete cast and continuous interval not established',
  interpretation: 'One reported date only; does not imply formal membership start or surrounding activity.',
});
year.counted_topic_count += 1;
year.counted_topic_ids.push('akb_2005_hot_fantasy_odaiba_dec30_shared_as_run_report');
year.coverage_status = 'below_minimum_no_forced_followup';
year.assigned_target_status = 'below_assigned_target_no_forced_search';
stagedMember.source_ids = [...new Set([...stagedMember.source_ids, 'AKB15-S2049'])];
stagedMember.verification_status += '; H489 adds one 2005-12-30 fan-reported stage-presence slice only; no formal accession or continuous interval inferred';
stagedMember.membership_intervals_verified.push(presence);

roster.date_evidence.push({
  member_id: personId, cohort_label: '1期', cohort_path_labels: ['1期'],
  fact_type: 'date_specific_public_activity_presence', date_value: '2005-12-30', date_precision: 'day',
  source_ids: ['AKB15-S2049'],
  status: 'one contemporaneous fan archive excerpt names 渡邊志穂 at a 16:00 CX22F mini-stage and reports a microphone-stand incident; not an official complete cast or continuous membership interval',
  interpretation: 'One reported public-stage date only; does not establish formal accession or surrounding activity.',
});
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_evidence_records = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count += 1;
const firstRoster = roster.cohorts.find((x) => x.cohort_label === '1期');
firstRoster.date_specific_presence_fact_count += 1;

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline += 1;
const firstCoverage = coverage.cohorts.find((x) => x.cohort_label === '1期');
firstCoverage.member_event_candidate_record_count += 1;
firstCoverage.member_event_candidate_ids.push(memberEventId);
firstCoverage.source_event_record_count += 1;
firstCoverage.source_event_record_ids.push(eventId);
firstCoverage.source_event_record_ids.sort();

matrix.rows.push({
  id: 'H489', subject: '2005-12-30 HOT☆FANTASY ODAIBA：上班後趕場與渡邊志穂具名舞台觀察',
  year_range: '2005-12-30', claim_ids: ['AKB15-C2162', 'AKB15-C2163', 'AKB15-C2164'], claim_source: p.claims,
  research_status: 'two contemporaneous personal archive excerpts / one planned multi-stop route / one author-reported 14:30 and 16:00 stage visit / one partial named member observation / one added member-event candidate and one date-specific presence fact; no new identity or person-year',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the Tubokura author’s 14:00→16:00→19:00 itinerary as a plan, separate from Uminohi’s 14:30 first-floor and 16:00 CX22F personal observations. Preserve the 14:00/14:30 discrepancy as unresolved and the single named 渡邊志穂 observation as partial, not a full cast. A fictional player may attend one slot, attempt multiple stops subject to work and travel, remain on shift, skip, miss or read about the day later. Ticket rules, exact travel, completed three-stop route, official time, full cast and any member reaction remain unknown. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2047',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2049',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2162',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2163',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2164',
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    `data/research/2026-10-25-akb-milestones/member-events.json#${memberEventId}`,
    'docs/research/akb-2005-hot-fantasy-odaiba-dec30-fan-route-h489.md',
  ],
  note: 'Both full individual posts were unavailable. The single directly opened year archive excerpt is the basis for the named 16:00 observation; exact as-run schedule and roster remain unknown.',
});
matrix.date = '2026-11-18';
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const validator = read(p.validator);
const oldAllow = "'H488'].includes(researchSummary.latest_research_batch)";
const allowanceCount = validator.split(oldAllow).length - 1;
must(allowanceCount >= 70, `Expected at least 70 historic H488 allowlists; found ${allowanceCount}.`);
let nextValidator = validator.replaceAll(oldAllow, "'H488','H489'].includes(researchSummary.latest_research_batch)");
nextValidator = nextValidator.replace("['H482','H483','H484','H485','H487','H488'].includes(researchSummary.latest_research_batch)", "['H482','H483','H484','H485','H487','H488','H489'].includes(researchSummary.latest_research_batch)");
const h488Latest = "researchSummary.latest_research_batch==='H488'&&researchSummary.latest_batch_runtime_changed===false";
must(nextValidator.includes(h488Latest), 'H488 latest-batch acceptance condition changed.');
nextValidator = nextValidator.replace(h488Latest, "(researchSummary.latest_research_batch==='H488'||researchSummary.h488_validated===true)&&researchSummary.latest_batch_runtime_changed===false");
const h488Exact = "requireValue(coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberEvents.length===5396&&memberRosterRegister.date_evidence.length===3610,'H488 adds no member identity, candidate, year or member-presence date fact.');";
must(nextValidator.includes(h488Exact), 'H488 historical index assertion changed.');
nextValidator = nextValidator.replace(h488Exact, "requireValue(coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberEvents.length>=5396&&memberRosterRegister.date_evidence.length>=3610,'H488 historical baseline remains present; later batches may add separately sourced member rows and dates.');");
const footer = 'const result = {';
const footerAt = nextValidator.indexOf(footer);
must(footerAt >= 0 && !nextValidator.includes("check('H489 "), 'H489 validator insertion point missing or duplicate exists.');
const acceptance = `check('H489 preserves the Dec 30 planned route, two personal observations, and one partial named member slice',()=>{
 const s1=sources.find(x=>x.id==='AKB15-S2047'),s2=sources.find(x=>x.id==='AKB15-S2049'),ids=['AKB15-C2162','AKB15-C2163','AKB15-C2164'],cs=ids.map(id=>claims.find(x=>x.id===id)),ev=groupEvents.find(x=>x.id==='${eventId}'),me=memberEvents.find(x=>x.id==='${memberEventId}'),person=coverageRaw.members.find(x=>x.id==='${personId}'),yr=coverageRaw.member_years.find(x=>x.id==='${personId}@2005'),fact=memberRosterRegister.date_evidence.find(x=>x.member_id==='${personId}'&&x.date_value==='2005-12-30'),r=historyMatrix.rows.find(x=>x.id==='H489'),report=readFileSync(resolve(root,'docs/research/akb-2005-hot-fantasy-odaiba-dec30-fan-route-h489.md'),'utf8');
 requireValue(s1?.source_level==='C_contemporaneous_fan_archive_excerpt'&&s2?.source_level==='C_contemporaneous_fan_archive_excerpt'&&ids.every(id=>claimIds.has(id))&&cs.every(x=>x?.claim_type==='FAN_TESTIMONY'),'H489 uses two bounded personal archive sources and attributed claims.');
 requireValue(cs[0]?.scope.includes('plan')&&cs[1]?.claim.includes('14:30')&&cs[2]?.claim.includes('渡邊志穂')&&cs[2]?.scope.includes('complete cast'),'The plan, reported workday visit and partial named stage observation remain distinct.');
 requireValue(ev?.schedule_evidence?.planned_route_claim_id==='AKB15-C2162'&&ev?.schedule_evidence?.time_difference_note.includes('14:00/14:30')&&ev?.member_ids.join('|')==='${personId}'&&ev?.partial_named_observation?.cast_completeness==='unknown'&&ev?.access?.ticket_or_entry_rule==='unknown'&&ev?.playability.startsWith('research_only'),'H489 preserves the unresolved time difference, partial roster, unknown access and non-runtime status.');
 requireValue(me?.member_year_counted===true&&me?.source_ids.includes('AKB15-S2049')&&me?.claim_ids.includes('AKB15-C2164')&&yr?.counted_topic_ids.includes('akb_2005_hot_fantasy_odaiba_dec30_shared_as_run_report')&&yr?.counted_topic_count===2&&yr?.coverage_status==='below_minimum_no_forced_followup'&&person?.membership_intervals_verified.some(x=>x.activity_presence_at==='2005-12-30'&&x.valid_from===null&&x.valid_to===null),'H489 adds one dated topic only; it does not create an accession or continuous interval.');
 requireValue(fact?.source_ids.includes('AKB15-S2049')&&fact?.date_precision==='day'&&memberRosterRegister.counts.member_date_evidence_facts===memberRosterRegister.date_evidence.length&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberEvents.length===5397&&memberRosterRegister.date_evidence.length===3611,'Canonical member/date indexes reconcile while identity and year denominators remain unchanged.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&historyMatrix.counts.rows>=476&&historyMatrix.counts.checks>=475&&historyMatrix.counts.gap>=458&&researchSummary.latest_research_batch==='H489'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only')&&report.includes('玩家可以只看一場'),'H489 remains research-only; no runtime, save/replay or frozen v0.11 behavior is claimed.');
});
`;
nextValidator = nextValidator.slice(0, footerAt) + acceptance + '\n' + nextValidator.slice(footerAt);

summary.latest_research_batch = 'H489';
summary.latest_research_batch_date = '2026-11-18';
summary.latest_research_batch_note = 'H489 adds two Dec 30 Odaiba personal archive excerpts: one planned three-stop route and another author’s reported 14:30/16:00 visits, with a partial named 渡邊志穂 stage observation. The 14:00/14:30 difference remains unresolved; one member-year and one point-date fact are updated, with no new identity or continuous interval.';
summary.latest_research_batch_counts = {
  sources: 0, sources_reused: 2, claims: 3, group_events_added: 1, group_events_updated: 0,
  member_event_rows_added: 1, member_event_rows_updated: 0, member_event_candidates_added: 1, member_event_candidates_counted: 1,
  member_years_added: 0, member_years_updated: 1, identities_added: 0, date_presence_facts_added: 1,
  date_evidence_rows_added: 1, matrix_rows_added: 1, annual_topic_counts_added: 1,
};
summary.h489_runtime_changed = false;

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.memberEvents, memberEvents], [p.coverage, coverage], [p.roster, roster], [p.staged, staged], [p.matrix, matrix]]) put(path, value);
write(p.validator, nextValidator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null; summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap; summary.history_matrix_partial = matrix.counts.partial_mechanism;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H489', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicAllowListsExtended: allowanceCount, backup: backupDir }, null, 2));
