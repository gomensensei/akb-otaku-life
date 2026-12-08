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
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const backupFiles = [...Object.values(p), 'output/r15/research-validation.json', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'docs/qa/history-interactions.md'];
const backupDir = 'output/r15/backups/H491-2026-11-18-preapply';
if (!existsSync(resolve(root, backupDir))) {
  mkdirSync(resolve(root, backupDir), { recursive: true });
  for (const file of backupFiles) {
    const destination = resolve(root, backupDir, file.replaceAll('/', '__'));
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, file), destination);
  }
}

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.memberEvents);
const coverage = json(p.coverage), roster = json(p.roster), staged = json(p.staged), matrix = json(p.matrix), summary = json(p.summary);
const eventId = 'akb-2005-12-29-theater-mc-and-audience-mvp-fan-reports';
const memberEventId = 'akb15-member-2005-h491-hirajima-year-goal-mc-4d0591b9bcdb';
const memberId = 'akb-person:4d0591b9bcdb';
must(summary.latest_research_batch === 'H490' && summary.h490_validated === true, 'H491 requires finalized H490.');
must(sources.length === 2047 && claims.length === 2158 && events.length === 1537 && memberEvents.length === 5398, 'H491 corpus baseline changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3611 && matrix.counts.rows === 477, 'H491 identity/year/date/matrix baseline changed.');
must(!sources.some((x) => x.id === 'AKB15-S2050') && !claims.some((x) => ['AKB15-C2166', 'AKB15-C2167'].includes(x.id)) && !events.some((x) => x.id === eventId) && !memberEvents.some((x) => x.id === memberEventId) && !matrix.rows.some((x) => x.id === 'H491'), 'H491 records already exist.');

const archive = sources.find((x) => x.id === 'AKB15-S2049');
must(archive && sources.some((x) => x.id === 'AKB15-S01'), 'H491 requires the previously opened eyewitness archive and official Chronicle.');
archive.claims.push('AKB15-C2166');
archive.title = 'うみのひの日記 2005年年檔：12月21日PV撮影、28日お台場勤務調整、29日劇場MC、30日現場';
archive.publication_date_status = 'The directly opened year archive displays entries dated 2005-12-21, 12-28, 12-29 and 12-30; exact timestamps and linked original posts are unavailable.';
archive.observed_via += ' A Dec 29 theater excerpt says the author obtained a second-row seat despite a late number, describes the MC as year-goal reflections, attributes a room-cleaning goal to 平嶋夏海, and begins a sentence about selecting an audience MVP before the visible excerpt cuts off. The complete individual post could not be retrieved, so the exact selection rule is unknown.';

sources.push({
  id: 'AKB15-S2050', title: 'AKB48をめぐる妄想 2005-12-29「どういうファン層を獲得したいのか」',
  url: 'https://blog.goo.ne.jp/akb48fan/e/19d5779e2067b5b27c1672cb17425db0',
  published_at: '2005-12-29T23:21:53+09:00',
  publication_date_status: 'The directly opened full page shows the timestamp 2005-12-29 23:21:53; the writer explicitly says they did not attend that day’s performance.',
  retrieval_status: 'directly_opened_full_contemporaneous_fan_blog_post', retrieved_at: '2026-11-18',
  source_level: 'C_contemporaneous_fan_commentary_with_explicit_secondhand_attendance_limit',
  observed_via: 'The writer says there had been no MVP on Dec 28 and infers the practice probably began on Dec 29; they say they did not attend the show, report secondhand that the first recipient was someone who stood up to cheer, and criticize that choice through their own view of the audience they believed AKB48 was seeking. The factual attendance claim is hearsay; the criticism is one author’s opinion, not a fan consensus or official policy.',
  content_sensitivity: 'single_fan_secondhand_report_and_personal_opinion',
  rights_status: 'Metadata and concise factual paraphrase only; no full prose, usernames or comments copied.',
  claims: ['AKB15-C2167'],
});

claims.push(
  {
    id: 'AKB15-C2166',
    claim: '一則2005年12月29日的個人劇場年檔摘要稱，作者抽到較後的整理番号但坐到第二排；MC主題是年初目標與結果，作者把「打掃房間」的目標歸於平嶋夏海。作者亦寫到當日公演開始從觀眾中選MVP，但可見摘錄在句子中途截斷。這只是一名到場者的摘要，沒有完整說明選拔方法、獲選者、客觀座位／入場規則或成員全名單。',
    source_ids: ['AKB15-S2049'], event_date: '2005-12-29', known_since: null,
    date_precision: 'The directly opened year archive labels the entry Dec 29; its linked individual post was unavailable and visible excerpt is incomplete.',
    verification_status: 'single contemporaneous attendee archive excerpt; member MC and MVP description remain author-attributed and partial',
    scope: 'FAN_TESTIMONY. Paraphrase the public MC as the observer’s account, not a member quotation or private-home fact. Preserve the MVP sentence as incomplete and do not infer rules or recipient.',
    claim_type: 'FAN_TESTIMONY', module: 'THEATER_MEMBER_AND_FAN_CULTURE', sensitivity: 'normal',
    content_sensitivity: 'public_mc_and_single_fan_seat_report', rights_status: 'limited factual paraphrase only',
    content_review_status: 'No full cast, member quote, fan identity, MVP recipient or general ticket guarantee inferred.',
  },
  {
    id: 'AKB15-C2167',
    claim: '一篇於2005年12月29日23:21發表的同期粉絲評論明言作者沒有到當日公演。作者說12月28日尚未出現MVP，因而推測制度大概於29日開始；又稱聽聞第一位獲選者是站起來應援的觀眾。作者接着批評這個選擇，並以自己對AKB48當時想吸引哪類粉絲的理解作評論。獲選者資訊屬作者轉述，評論只代表一人觀點，不能當作出席者共識、官方標準或當日選擇結果的獨立確認。',
    source_ids: ['AKB15-S2050'], event_date: '2005-12-29', known_since: '2005-12-29T23:21:53+09:00',
    date_precision: 'Full blog page displays a 23:21:53 timestamp; writer explicitly says they did not attend the show.',
    verification_status: 'directly retrieved same-day fan commentary; show-level MVP detail is explicitly secondhand and audience analysis is personal opinion',
    scope: 'Separate the author’s reported hearsay from the author’s judgment. No fan population estimate, official eligibility rule, recipient identity or majority response is established.',
    claim_type: 'FAN_TESTIMONY', module: 'THEATER_MEMBER_AND_FAN_CULTURE', sensitivity: 'normal',
    content_sensitivity: 'contemporaneous_single_fan_opinion_and_secondhand_event_report',
    rights_status: 'limited factual paraphrase only',
    content_review_status: 'Author and commenters not used as game characters; no consensus is inferred.',
  },
);

events.push({
  id: eventId, generation: 1, member_ids: [memberId], member_names_ja: ['平嶋夏海'],
  event_date: '2005-12-29', known_since: null, kind: 'fan_reported_theater_mc_and_audience_mvp_discussion',
  venue: '秋葉原48劇場（AKB48劇場；個人年檔標題）',
  source_ids: ['AKB15-S2049', 'AKB15-S2050'], claim_ids: ['AKB15-C2166', 'AKB15-C2167'],
  verification_status: 'One attendee excerpt reports the theater MC and an incomplete MVP sentence; an independent same-night blogger who did not attend repeats a secondhand selection story and offers personal criticism. No official 2005-12-29 rule or recipient confirmation.',
  actual_attendance: 'One archive author reports attending and reaching the second row. The Goo blogger explicitly did not attend and labels the MVP detail as secondhand. Neither account supplies a complete show cast or audience count.',
  member_observation: { member_id: memberId, member_name_ja: '平嶋夏海', role: 'attendee-attributed public MC about a year goal', claim_id: 'AKB15-C2166', cast_completeness: 'unknown' },
  reported_mvp: {
    witness_claim_id: 'AKB15-C2166', secondary_commentary_claim_id: 'AKB15-C2167',
    recipient_identity: 'unknown', selection_method: 'unknown',
    status: 'one attendee excerpt begins a sentence about selecting an audience MVP; a non-attending same-night blogger speculates it began that day and relays one unverified selection story',
  },
  related_event_ids: ['akb-2005-mvp-system-announcement'],
  official_later_context: { event_id: 'akb-2005-mvp-system-announcement', event_date: '2005-12-31', claim_id: 'AKB15-C1268', relation: 'official current Chronicle retrospective lists the formal 100-performance MVP system announcement on Dec 31; equivalence to the Dec 29 reports is unknown' },
  playability: 'research_only; if a player reaches the theater, they may focus on 平嶋夏海’s public MC, cheer in their own style, stay seated, disagree with an MVP decision, or only read two conflicting reports later. No one is promised selection or recognition; ticket access, complete rules, recipient and shared fan reaction are unknown.',
  scope_note: 'Keep eyewitness, secondhand report, personal opinion and later official retrospective separate. Do not turn the room-cleaning MC into a real private-home profile, the blogger’s analysis into fan consensus, or the Dec 29 account into the full official 100-show MVP rules.',
});

memberEvents.push({
  id: memberEventId, generation: 1, cohort: '1期', member_id: memberId, member_name_ja: '平嶋夏海',
  event_date: '2005-12-29', event_year: 2005, known_since: null,
  kind: 'single_attendee_reported_public_theater_mc_member_topic',
  topic_group: 'akb_2005_12_29_theater_year_goal_mc', related_event_id: eventId, related_event_ids: [eventId],
  source_ids: ['AKB15-S2049'], claim_ids: ['AKB15-C2166'],
  verification_status: 'one incomplete contemporaneous attendee year-archive excerpt attributes the year-goal MC to 平嶋夏海; original post unavailable, no official transcript or full cast',
  content_sensitivity: 'public_mc_metadata_from_single_attendee_report; no private home or member reaction inferred',
  member_year_counted: true, research_target_tier: 'generation_1_to_7_5_topics; non-mandatory',
  participation_role: '一名到場者年檔把年度目標MC中的房間整理目標歸於平嶋夏海；沒有存作逐字引言或私人居所狀況。',
  playability: 'research_only; a player may hear a public MC in person or only encounter it later through an attributed report; no member-to-player reply is invented.',
  date_precision: '2005-12-29 as labeled by the year archive; individual publication time unavailable.',
  scope_note: 'This is one attendee-attributed public MC topic only; it does not establish the member’s personality, private room, complete stage cast, or formal accession/continuous interval.',
});

const member = coverage.members.find((x) => x.id === memberId);
const year = coverage.member_years.find((x) => x.id === `${memberId}@2005`);
const stagedMember = staged.find((x) => x.id === memberId);
must(member && year && stagedMember, 'H491 1期 canonical member/year row was not found.');
const presence = {
  valid_from: null, valid_to: null, activity_presence_at: '2005-12-29',
  interval_type: 'date-specific public theater MC presence attributed by one contemporaneous attendee archive excerpt; no formal accession or continuous membership interval inferred',
  source_ids: ['AKB15-S2049'],
  verification_status: 'one attendee archive excerpt attributes a public year-goal MC to 平嶋夏海 on the Dec 29 theater entry; not an official stage log or full cast',
  scope: 'One dated public performance observation only. Does not establish formal accession, surrounding dates or full cast.',
};
member.source_ids = [...new Set([...member.source_ids, 'AKB15-S2049'])];
member.membership_intervals_verified.push(presence);
member.member_event_candidates.push({ id: memberEventId, event_date: '2005-12-29', event_year: 2005, kind: 'single_attendee_reported_public_theater_mc_member_topic', topic_group: 'akb_2005_12_29_theater_year_goal_mc', source_ids: ['AKB15-S2049'], verification_status: 'one attributed public MC topic; not an official transcript or complete cast', counted_toward_member_year_target: true });
member.event_count_by_verified_year['2005'] += 1;
const cohortMember = member.cohort_memberships.find((x) => x.cohort_label === '1期');
cohortMember.source_ids.push('AKB15-S2049'); cohortMember.membership_intervals_verified.push(presence);
year.interval_source_ids = [...new Set([...year.interval_source_ids, 'AKB15-S2049'])];
year.supporting_date_facts.push({ fact_type: 'date_specific_public_activity_presence', date_value: '2005-12-29', source_ids: ['AKB15-S2049'], status: 'single attendee archive excerpt attributes a public MC to member; incomplete post, no official transcript', interpretation: 'One date only; does not imply continuous membership or surrounding activity.' });
year.counted_topic_count += 1; year.counted_topic_ids.push('akb_2005_12_29_theater_year_goal_mc');
year.coverage_status = 'below_minimum_no_forced_followup'; year.assigned_target_status = 'below_assigned_target_no_forced_search';
stagedMember.source_ids = [...new Set([...stagedMember.source_ids, 'AKB15-S2049'])]; stagedMember.membership_intervals_verified.push(presence);

roster.date_evidence.push({ member_id: memberId, cohort_label: '1期', cohort_path_labels: ['1期'], fact_type: 'date_specific_public_activity_presence', date_value: '2005-12-29', date_precision: 'day', source_ids: ['AKB15-S2049'], status: 'one contemporary attendee archive excerpt attributes public MC to 平嶋夏海; incomplete source, not official cast', interpretation: 'One reported date only; does not establish formal accession, continuous interval or other nearby performances.' });
roster.counts.member_date_evidence_facts = roster.date_evidence.length; roster.counts.date_evidence_records = roster.date_evidence.length; roster.counts.date_specific_presence_fact_count += 1;
roster.cohorts.find((x) => x.cohort_label === '1期').date_specific_presence_fact_count += 1;

coverage.counts.source_member_event_candidate_rows = memberEvents.length; coverage.counts.member_years_with_at_least_two_topics_legacy_baseline += 1;
const firstCoverage = coverage.cohorts.find((x) => x.cohort_label === '1期');
firstCoverage.member_event_candidate_record_count += 1; firstCoverage.member_event_candidate_ids.push(memberEventId);
firstCoverage.source_event_record_count += 1; firstCoverage.source_event_record_ids.push(eventId); firstCoverage.source_event_record_ids.sort();

matrix.rows.push({
  id: 'H491', subject: '2005-12-29劇場MC、平嶋夏海的公開目標與觀眾MVP傳聞', year_range: '2005-12-29',
  claim_ids: ['AKB15-C2166', 'AKB15-C2167'], claim_source: p.claims,
  research_status: 'one contemporaneous attendee excerpt / one full same-night non-attendee commentary / one attributed 平嶋夏海 MC topic / incomplete MVP report and secondhand fan reaction / one updated existing person-year and one point-date fact',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Preserve the attendee’s 2005-12-29 theater and public MC report separately from the non-attending blogger’s same-night hearsay and criticism. Count the named public MC as one shared-source-limited member topic; do not infer a private home, personality, official transcript, complete cast or general admission rule. The audience MVP report is partial; recipient and selection rules remain unknown. Link but do not equate it with the current official Chronicle’s Dec 31 retrospective 100-performance system announcement, whose contemporaneous publication and relation to Dec 29 are unknown. A fictional player may cheer, stay seated, focus on the MC, disagree, skip, miss or read later; no guaranteed MVP, member recognition or fan consensus. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2049', 'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S2050', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2166', 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2167', `data/research/2026-10-25-akb-milestones/events.json#${eventId}`, 'data/research/2026-10-25-akb-milestones/events.json#akb-2005-mvp-system-announcement', 'docs/research/akb-2005-theater-dec29-hirajima-mc-and-mvp-h491.md'],
  note: 'The year-archive post is incomplete; the independent blogger explicitly did not attend and labels the selection account as secondhand. The exact relationship to the Dec 31 official retrospective is unknown.',
});
matrix.date = '2026-11-18'; matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const validator = read(p.validator);
const oldAllow = "'H490'].includes(researchSummary.latest_research_batch)";
const allowanceCount = validator.split(oldAllow).length - 1;
must(allowanceCount >= 70, `Expected at least 70 historical H490 allowlists; found ${allowanceCount}.`);
let nextValidator = validator.replaceAll(oldAllow, "'H490','H491'].includes(researchSummary.latest_research_batch)");
const h490Latest = "researchSummary.latest_research_batch==='H490'&&researchSummary.latest_batch_runtime_changed===false";
must(nextValidator.includes(h490Latest), 'H490 latest-batch acceptance condition changed.');
nextValidator = nextValidator.replace(h490Latest, "(researchSummary.latest_research_batch==='H490'||researchSummary.h490_validated===true)&&researchSummary.latest_batch_runtime_changed===false");
const oldH490Counts = "memberEvents.length===5398&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3611";
must(nextValidator.includes(oldH490Counts), 'H490 historical candidate/date assertion changed.');
nextValidator = nextValidator.replace(oldH490Counts, "memberEvents.length>=5398&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length>=3611");
const oldH490Year = "year?.counted_topic_count===1&&year?.counted_topic_ids.length===1";
must(nextValidator.includes(oldH490Year), 'H490 non-counted member candidate assertion changed.');
nextValidator = nextValidator.replace(oldH490Year, "year?.counted_topic_count>=1&&year?.counted_topic_ids.includes('2005_first_year_theater_stage_presence')");
const footerAt = nextValidator.indexOf('const result = {');
must(footerAt >= 0 && !nextValidator.includes("check('H491 "), 'H491 validator insertion point missing or duplicate exists.');
const acceptance = `check('H491 separates the attendee MC, secondhand MVP story, personal opinion and official later MVP retrospective',()=>{
 const s1=sources.find(x=>x.id==='AKB15-S2049'),s2=sources.find(x=>x.id==='AKB15-S2050'),c1=claims.find(x=>x.id==='AKB15-C2166'),c2=claims.find(x=>x.id==='AKB15-C2167'),official=groupEvents.find(x=>x.id==='akb-2005-mvp-system-announcement'),ev=groupEvents.find(x=>x.id==='${eventId}'),me=memberEvents.find(x=>x.id==='${memberEventId}'),member=coverageRaw.members.find(x=>x.id==='${memberId}'),year=coverageRaw.member_years.find(x=>x.id==='${memberId}@2005'),fact=memberRosterRegister.date_evidence.find(x=>x.member_id==='${memberId}'&&x.date_value==='2005-12-29'),r=historyMatrix.rows.find(x=>x.id==='H491'),report=readFileSync(resolve(root,'docs/research/akb-2005-theater-dec29-hirajima-mc-and-mvp-h491.md'),'utf8');
 requireValue(s1?.source_level==='C_contemporaneous_fan_archive_excerpt'&&s2?.source_level==='C_contemporaneous_fan_commentary_with_explicit_secondhand_attendance_limit'&&c1?.source_ids.includes('AKB15-S2049')&&c2?.source_ids.includes('AKB15-S2050'),'H491 uses the eyewitness and non-attending same-night commentary as separate source layers.');
 requireValue(c1?.claim.includes('平嶋夏海')&&c1?.scope.includes('incomplete')&&c2?.claim.includes('沒有到當日公演')&&c2?.scope.includes('population estimate'),'The member MC is attributed, while the MVP recipient story and fan reaction remain hearsay/opinion.');
 requireValue(ev?.member_ids.join('|')==='${memberId}'&&ev?.member_observation?.cast_completeness==='unknown'&&ev?.reported_mvp?.recipient_identity==='unknown'&&ev?.reported_mvp?.selection_method==='unknown'&&ev?.official_later_context?.claim_id==='AKB15-C1268'&&ev?.official_later_context?.relation.includes('unknown')&&official?.event_date==='2005-12-31','The partial Dec 29 reports do not overwrite the separate Dec 31 official retrospective system milestone.');
 requireValue(me?.member_year_counted===true&&year?.counted_topic_ids.includes('akb_2005_12_29_theater_year_goal_mc')&&year?.counted_topic_count===2&&year?.coverage_status==='below_minimum_no_forced_followup'&&fact?.date_precision==='day'&&member?.membership_intervals_verified.some(x=>x.activity_presence_at==='2005-12-29'&&x.valid_from===null&&x.valid_to===null),'H491 adds one point-date public topic to an existing member-year without formal accession or continuous interval.');
 requireValue(memberEvents.length===5399&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3612,'Member identity and year denominators remain unchanged while the point-fact indexes reconcile.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&historyMatrix.counts.rows>=478&&historyMatrix.counts.checks>=477&&historyMatrix.counts.gap>=460&&researchSummary.latest_research_batch==='H491'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only'),'H491 remains research-only; no runtime, save/replay or frozen v0.11 behavior is claimed.');
});
`;
nextValidator = nextValidator.slice(0, footerAt) + acceptance + '\n' + nextValidator.slice(footerAt);

summary.latest_research_batch = 'H491'; summary.latest_research_batch_date = '2026-11-18';
summary.latest_research_batch_note = 'H491 adds an independent same-night non-attendee commentary on a reported Dec 29 audience MVP selection and one attributed 平嶋夏海 MC report. The hearsay, attendee account, personal opinion and Dec 31 official retrospective are kept separate. It adds one member event and a date fact to an existing 2005 person-year; no identity or year is added.';
summary.latest_research_batch_counts = { sources: 1, sources_reused: 2, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 1, member_event_rows_updated: 0, member_event_candidates_added: 1, member_event_candidates_counted: 1, member_years_added: 0, member_years_updated: 1, identities_added: 0, date_presence_facts_added: 1, date_evidence_rows_added: 1, matrix_rows_added: 1, annual_topic_counts_added: 1 };
summary.h491_runtime_changed = false;

for (const [path, value] of [[p.sources, sources], [p.claims, claims], [p.events, events], [p.memberEvents, memberEvents], [p.coverage, coverage], [p.roster, roster], [p.staged, staged], [p.matrix, matrix]]) put(path, value);
write(p.validator, nextValidator);
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism; summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism; summary.history_matrix_reference_only = matrix.counts.reference_study_only; summary.history_matrix_reference_study_only = matrix.counts.reference_study_only; summary.history_matrix_full = matrix.counts.fully_verified_contracts; summary.current_history_matrix = { ...matrix.counts };
put(p.summary, summary);
console.log(JSON.stringify({ batch: 'H491', sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.member_years.length, dateFacts: roster.date_evidence.length, matrix: matrix.counts, historicAllowListsExtended: allowanceCount, backup: backupDir }, null, 2));
