import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs', report: 'docs/research/akb-2020-online-talk-asrun-and-access-h466.md',
};
const backup = 'output/r15/backups/H466-2026-11-17-preapply';
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const put = (p, value) => writeFileSync(resolve(root, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (test, message) => { if (!test) throw new Error(message); };
const add = (list, value) => { if (!list.includes(value)) list.push(value); };
const sid = (i) => `AKB15-S${1974 + i}`;
const cid = (i) => `AKB15-C${2065 + i}`;
const sources = json(files.sources), claims = json(files.claims), events = json(files.events), members = json(files.members);
const coverage = json(files.coverage), roster = json(files.roster), summary = json(files.summary), matrix = json(files.matrix);
must(summary.latest_research_batch === 'H465' && sources.length === 1971 && claims.length === 2057 &&
  events.length === 1502 && members.length === 5325 && coverage.members.length === 421 &&
  coverage.member_years.length === 1272 && roster.date_evidence.length === 3525 &&
  matrix.counts.rows === 453 && matrix.counts.checks === 452 && matrix.counts.gap === 435,
  'H466 expected validated H465 baseline; stop rather than overwrite a changed workspace.');
must(existsSync(resolve(root, backup, files.sources)) && existsSync(resolve(root, backup, files.validator)),
  'H466 pre-apply backup is missing or incomplete.');
must(!matrix.rows.some((x) => x.id === 'H466') && !sources.some((x) => x.id === sid(0)) &&
  !claims.some((x) => x.id === cid(0)) && !members.some((x) => x.id.startsWith('akb15-member-h466-')),
  'H466 is partly applied; inspect and recover instead of duplicating.');

const sourceDefs = [
  ['AKB48官方：2020-10-15オンラインお話し会第五部截止時刻及成員時段名單','https://www.akb48.co.jp/news/detailpage/43864769','2020-10-15','A_official_event_schedule_directly_opened','Directly opened official schedule notice: lists 17–18 October fifth-part cutoff times and named scheduled talk participants, warns that entry after each cutoff may prevent participation, says all talks end at 22:00, and notes schedules can change. A schedule is not proof each listed person or player completed a session.'],
  ['AKB48官方：2020-10-17オンラインお話し会 Q&A','https://www.akb48.co.jp/news/detailpage/43791911','2020-10-17','A_official_event_QA_directly_opened','Directly opened official same-day Q&A: identifies WithLIVE Meet&Greet, recommends a wired earphone microphone, requires entry by the individual cutoff and a user-pressed authentication step, says same-day live viewing requires entry to that day’s talk event, and confirms no old-style physical nationwide handshake event was planned for these tickets.'],
  ['ORICON：握手會替代線上お話し会與兩日配信Live實施報道','https://www.oricon.co.jp/news/2174536/full/','2020-10-18','B_contemporaneous_as_run_report_directly_opened','Directly opened report dated 2020-10-18: says the 17–18 October replacement online talk and streamed live were held for 56th 「サステナブル」 and 57th 「失恋、ありがとう」 purchase benefits; reports a 32-member live, ten songs on each day, a unit live, and separately attributed comments from 向井地美音, 岡田奈々 and 柏木由紀. Does not provide a full as-run member list, fan count, or an individual fan result.'],
  ['日刊スポーツ：千葉市內線上お話し會及配信Live報道','https://www.nikkansports.com/entertainment/akb48/news/202010180000369.html','2020-10-18','B_contemporaneous_as_run_report_directly_opened','Directly opened same-day report: confirms the two-day online talk/live event and reports the 18 October activity at a venue in Chiba city, a 32-member live and the online replacement format. Its “about 11 months” description concerns the prior handshake-event interval; ORICON’s “nine months” refers to the 32-member live interval, so the two measures are not combined. Neither report supplies a complete talk or live as-run roster.'],
];
const newSources = sourceDefs.map((x, i) => ({
  id: sid(i), title: x[0], url: x[1], published_at: x[2], publication_date_status: 'Date displayed by the official notice or contemporaneous report.',
  retrieved_at: '2026-11-17', retrieval_status: x[3], source_level: x[3], observed_via: x[4],
  content_sensitivity: 'public_online_event_rules_as_run_group_work_and_attributed_member_comments',
  rights_status: 'Factual metadata and paraphrase only; no photos, full interviews, broadcast video or lyrics copied.', claims: [],
}));
const newClaims = [
  { id: cid(0), claim: 'AKB48官方10月15日更新17、18日「オンラインお話し会」第五部的成員受付截止時刻，要求在各自時限內入室；活動全部交流最遲22:00結束，並提醒安排可能因當日狀況變更。此為當時排程而非逐人完成紀錄。', source_ids: [sid(0)], event_date: '2020-10-17/2020-10-18', known_since: '2020-10-15', date_precision: 'dated schedule update; session-specific cutoff times', verification_status: 'directly opened official schedule notice', scope: 'Do not treat the scheduled names or cutoff notice as proof of any individual talk being completed.' },
  { id: cid(1), claim: 'AKB48官方10月17日Q&A指定使用「WithLIVE Meet&Greet」，建議有線耳機麥克風；過了個人受付截止可能不能入室，接續前須由參加者按認證按鈕。配信Live需登記同一天的お話し会；官方同時答覆，這批券不會另辦傳統實體全國握手會。', source_ids: [sid(1)], event_date: '2020-10-17/2020-10-18', known_since: '2020-10-17', date_precision: 'same-day official Q&A covering event-day procedure', verification_status: 'directly opened official event Q&A', scope: 'Separate ticket possession, registration, app/device, network, schedule and authentication; do not infer overseas eligibility or success.' },
  { id: cid(2), claim: 'ORICON於2020-10-18報道，56th「サステナブル」與57th「失恋、ありがとう」購買特典的線上お話し会與配信Live已於10月17、18日舉行；兩日各有迷你Live，報道稱32名成員規模並有Unit Live。這是團體層級完成報道，並非32人的完整具名名單或粉絲出席統計。', source_ids: [sid(2), sid(3)], event_date: '2020-10-17/2020-10-18', known_since: '2020-10-18', date_precision: 'two-day event; contemporaneous as-run reports', verification_status: 'corroborated by ORICON and Nikkan Sports same-day reports', scope: 'Do not infer all scheduled talk participants performed, exact fan attendance, or that fans could enter the members’ Chiba venue.' },
  { id: cid(3), claim: 'ORICON報道轉述向井地美音與岡田奈々對線上交流方式的公開感想：畫面可能帶出參加者家中、遊戲或周邊；岡田提到有參加者在工作休息時間或外出地點加入。這是兩位成員在該篇報道中的觀察與評價，不是參與者普查、保證互動方式或全體粉絲的共同感受。', source_ids: [sid(2)], event_date: '2020-10-17/2020-10-18', known_since: '2020-10-18', date_precision: 'attributed comments in 2020-10-18 event report', verification_status: 'directly opened contemporaneous report; attributed and paraphrased', scope: 'Keep statements attached to the speakers and report; do not invent a player’s talk, member recognition or private affection.' },
  { id: cid(4), claim: 'ORICON報道轉述柏木由紀表示，希望AKB48珍惜與粉絲交流。這是具名成員在活動報道中的公開發言，不證明任一玩家已完成對話或得到成員私人好感。', source_ids: [sid(2)], event_date: '2020-10-17/2020-10-18', known_since: '2020-10-18', date_precision: 'attributed comment in 2020-10-18 event report', verification_status: 'directly opened contemporaneous report; attributed and paraphrased', scope: 'Treat as public statement only, not a private relationship or universal fan response.' },
];
for (const claim of newClaims) for (const sourceId of claim.source_ids) {
  const source = newSources.find((x) => x.id === sourceId); must(source, `${claim.id} points outside H466 sources.`); add(source.claims, claim.id);
}
sources.push(...newSources); claims.push(...newClaims);

const plan = events.find((x) => x.id === 'akb-2020-online-talk-replaces-handshake');
must(plan?.claim_ids.includes('AKB15-C164'), 'Existing 2020 planned event and original claim must be preserved.');
for (const x of [...newSources.slice(0, 2)]) add(plan.source_ids, x.id);
for (const x of newClaims.slice(0, 2)) add(plan.claim_ids, x.id);
plan.verification_status = 'official_schedule_and_event_day_QA_directly_opened; two contemporaneous reports later confirm the group event was held';
plan.actual_attendance = 'Two same-day reports confirm the online talk/live replacement event was held on 2020-10-17/18; no player code ownership, registration, connection or completed conversation is inferred.';
plan.playability = 'research_only; an eligible prior ticket code, registration, app/device, network, authentication and a matching shift/free-time window are separate gates; public reporting remains an option without a code.';
plan.access = {
  original_event_ticket_codes: ['サステナブル', '失恋、ありがとう'], eligible_ticket_required: true,
  live_entry_linked_to_same_day_talk_entry: true, talk_app: 'WithLIVE Meet&Greet', wired_mic_recommended: true,
  user_authentication_button_required: true, late_entry_may_miss_session: true, all_talks_end_by: '22:00 JST',
  archive_window_from_original_official_notice: '2020-10-19 15:00 to 2020-10-25 23:59 JST',
  archive_requires_entry_during_talk_registration_window: true, physical_handshake_event_for_these_codes: 'not planned',
  overseas_eligibility: 'unknown', individual_player_outcome: 'unknown',
};
const eventId = 'akb-2020-online-talk-and-stream-live-as-reported';
const asRun = {
  id: eventId, event_date: '2020-10-17/2020-10-18', known_since: '2020-10-18',
  title: '延期握手會轉為「オンラインお話し会＆配信ライブ」：兩日實施與成員公開回應',
  kind: 'two_day_online_talk_replacement_and_streamed_live_as_reported', member_ids: [], member_names_ja: ['AKB48'],
  member_names_scope: '32人規模的Live僅為同期媒體報道的總數；沒有完整具名as-run名單。成員個別公開回應另存為三筆來源連結候選。',
  source_ids: [sid(2), sid(3)], claim_ids: [cid(2), cid(3), cid(4)],
  verification_status: 'two contemporaneous reports confirm the event took place; exact fan access and complete individual cast remain unknown',
  actual_attendance: 'ORICON and Nikkan Sports report the two-day event was held; Nikkan places the reported 18 October activity at a venue in Chiba city. No personal fan attendance or completed talk is established.',
  playability: 'research_only; online format removes a fan travel requirement only for a code-holder who can register, connect and enter on time. Work shifts, study, caregiving, shared rooms, device/network access and location can still block or change participation. Free reporting and skipping remain valid alternatives.',
  scope_note: 'Do not describe this as a physical handshake, a fan-open Chiba concert, guaranteed video call or universal pandemic-era experience. The two reports use different comparison intervals (ORICON: 32-member live; Nikkan: handshake event).',
  access: {
    event_dates: ['2020-10-17', '2020-10-18'], source_reported_city: '千葉市', exact_venue: 'not established in this batch',
    eligible_ticket_serial_and_advance_entry: true, talk_app: 'WithLIVE Meet&Greet',
    talk_end_time: '22:00 JST', live_performance_size_reported: 32,
    daily_mini_live_song_count_reported: 10, full_individual_live_cast: 'unknown',
    actual_online_conversation_for_each_fan: 'unknown', oversea_service_eligibility: 'unknown',
    archival_window: '2020-10-19 15:00 to 2020-10-25 23:59 JST; registration during the event-entry period required per original official notice',
  },
};
must(!events.some((x) => x.id === eventId), 'H466 as-run event already exists.'); events.push(asRun);

const memberSpecs = [
  { name: '向井地美音', id: 'akb-person:9ae91ffcbfd6', claim: cid(3), role: 'ORICON對線上交流的報道引述其公開感想：成員可能從畫面看見參加者居家環境、遊戲或周邊；這是報道所記的成員觀察，不等於每一場或每位參加者都有該種互動。' },
  { name: '岡田奈々', id: 'akb-person:3f9643b6390a', claim: cid(3), role: 'ORICON對線上交流的報道引述其公開感想：她提到有參加者在工作休息時間或外出地點加入；這是成員轉述的例子，不是所有輪班者都能在休息時參加的證明。' },
  { name: '柏木由紀', id: 'akb-person:d05fc2cc24fd', claim: cid(4), role: 'ORICON報道轉述其公開表示團體希望珍惜與粉絲交流；不推作任一玩家得到私人回應或好感。' },
];
const topic = 'akb48_2020_online_talk_replacement_and_stream_live_public_reflections';
const memberRows = memberSpecs.map((spec, i) => {
  const person = coverage.members.find((x) => x.id === spec.id && x.name_ja === spec.name);
  const year = coverage.member_years.find((x) => x.member_id === spec.id && x.year === 2020);
  must(person && year && !year.counted_topic_ids.includes(topic), `H466 expected a distinct existing 2020 person-year for ${spec.name}.`);
  return {
    id: `akb15-member-h466-online-talk-${['mukaichi','okada','kashiwagi'][i]}`, generation: year.generation ?? null,
    cohort: person.cohort_labels?.[0] ?? year.cohort_label ?? null, member_id: spec.id, member_name_ja: spec.name,
    event_date: '2020-10-17/2020-10-18', event_year: 2020, announcement_date: '2020-10-18', known_since: '2020-10-18',
    kind: 'reported_public_member_comment_about_online_talk_event', topic_group: topic,
    related_event_id: eventId, related_event_ids: ['akb-2020-online-talk-replaces-handshake', eventId],
    source_ids: [sid(2)], claim_ids: [spec.claim],
    verification_status: 'Named and paraphrased in an opened contemporaneous ORICON report; individual fan interaction or live cast beyond the attributed statement is not inferred.',
    content_sensitivity: 'public_statement_only_no_private_relationship_inferred', member_year_counted: true,
    research_target_tier: 'dated public member statement; one topic in the existing active-year ledger', participation_role: spec.role,
    playability: 'research_only; this attributed media reflection may shape a player’s later memory of remote fan contact but does not promise a personal response.',
    date_precision: 'two-day event reported on 2020-10-18; statement is attributed in that report',
    scope_note: 'Do not turn the speaker’s published comment into a universal fan survey, an invented player conversation, or evidence of personal member affection.',
  };
});
members.push(...memberRows);
for (const [i, spec] of memberSpecs.entries()) {
  const year = coverage.member_years.find((x) => x.member_id === spec.id && x.year === 2020);
  year.counted_topic_ids.push(topic); year.counted_topic_count = year.counted_topic_ids.length;
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  year.supporting_date_facts ||= [];
  const fact = { member_id: spec.id, cohort_label: year.cohort_label, cohort_path_labels: year.cohort_labels ?? [year.cohort_label],
    fact_type: 'date_specific_public_member_comment_about_online_talk_event', date_value: '2020-10-18', date_precision: 'report publication date',
    source_ids: [sid(2)], status: 'named and paraphrased in the 2020-10-18 contemporaneous report',
    interpretation: 'Supports one dated public-comment topic in 2020 only; does not prove the member spoke to a specific player or provide a complete year record.' };
  must(!roster.date_evidence.some((x) => x.member_id === spec.id && x.date_value === fact.date_value && x.fact_type === fact.fact_type), 'H466 duplicate member date evidence.');
  year.supporting_date_facts.push({ fact_type: fact.fact_type, date_value: fact.date_value, date_precision: fact.date_precision,
    source_ids: fact.source_ids, status: fact.status, interpretation: fact.interpretation });
  roster.date_evidence.push(fact);
  const person = coverage.members.find((x) => x.id === spec.id); person.coverage_status_by_year ||= {};
  person.coverage_status_by_year['2020'] = year.coverage_status;
}
coverage.counts.source_member_event_candidate_rows = members.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((x) => x.counted_topic_count >= 2).length;
coverage.counts.verified_member_year_denominator = null; coverage.updated_at = '2026-11-17';
roster.counts.member_date_evidence_facts = roster.date_evidence.length; roster.counts.date_evidence_records = roster.date_evidence.length; roster.updated_at = '2026-11-17';

const matrixRow = {
  id: 'H466', subject: '2020延期握手會改為「オンラインお話し会」：登記門檻、工作時段與完成後報道',
  year_range: '2020-10-07 to 2020-10-25', claim_ids: newClaims.map((x) => x.id), claim_source: files.claims,
  research_status: 'Four direct-source records / five claims / one as-run group row and one enriched prior official plan. Three named public member comments link to existing 2020 point-years; no new identity or member-year. Research-only.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Separate an eligible pre-existing serial, advance registration, app/device, email/authentication, stable connection, timed entry and work/free-time window. Online removes a fan travel leg only after those gates; it does not guarantee a conversation or stream. Archive viewing was time-limited and required registration during the official entry window. A player without a code may read reporting, decline or miss the event; do not incentivize retroactive or second-hand purchase. Overseas eligibility, full cast and individual outcomes stay unknown. Keep the three attributed member comments scoped to their report and retain the 32-person live only as a group count. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...newSources.map((x) => files.sources + '#' + x.id), files.sources + '#AKB15-S160', files.events + '#akb-2020-online-talk-replaces-handshake', files.events + '#' + eventId, ...memberRows.map((x) => files.members + '#' + x.id)],
  note: 'Unknown: complete event-day talk/live cast, exact individual fan participation, connection failure frequency, local household/workplace privacy, overseas code eligibility and any extra ticket availability. Nikkan’s roughly 11-month handshake interval and ORICON’s nine-month 32-person-live interval use different reference events.',
};
matrix.rows.unshift(matrixRow); matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

let validator = read(files.validator);
must((validator.match(/'H465'\]/g) || []).length > 0, 'Cannot find H465 latest-batch allowlists to extend.');
validator = validator.replaceAll("'H465']", "'H465','H466']");
validator = validator.replace('coverageRaw.member_years.length===1272&&memberRosterRegister.date_evidence.length===3525&&historyMatrix.counts.rows===453&&historyMatrix.counts.checks===452&&historyMatrix.counts.gap===435',
  'coverageRaw.member_years.length>=1272&&memberRosterRegister.date_evidence.length>=3525&&historyMatrix.counts.rows>=453&&historyMatrix.counts.checks>=452&&historyMatrix.counts.gap>=435');
const h466Check = [
  "check('H466 separates online-talk registration gates from the two-day as-run report and attributed member comments',()=>{",
  ` const plan=groupEvents.find(x=>x.id==='akb-2020-online-talk-replaces-handshake'),live=groupEvents.find(x=>x.id==='${eventId}'),rows=memberEvents.filter(x=>x.id.startsWith('akb15-member-h466-online-talk-')),row=historyMatrix.rows.find(x=>x.id==='H466'),report=readFileSync(resolve(root,'${files.report}'),'utf8');`,
  ` requireValue(Array.from({length:4},(_,i)=>sourceIds.has('AKB15-S'+(1974+i))).every(Boolean)&&Array.from({length:5},(_,i)=>claimIds.has('AKB15-C'+(2065+i))).every(Boolean)&&plan&&live&&rows.length===3,'H466 sources, claims, plan/as-run event rows and three attributed public-comment candidates exist.');`,
  ` requireValue(plan.access.eligible_ticket_required===true&&plan.access.live_entry_linked_to_same_day_talk_entry===true&&plan.access.user_authentication_button_required===true&&plan.access.overseas_eligibility==='unknown'&&plan.actual_attendance.includes('no player code ownership'),'H466 preserves ticket, registration and authentication gates without asserting player attendance.');`,
  ` requireValue(live.access.live_performance_size_reported===32&&live.access.full_individual_live_cast==='unknown'&&live.access.actual_online_conversation_for_each_fan==='unknown'&&live.access.exact_venue==='not established in this batch'&&rows.every(x=>x.member_year_counted===true&&x.topic_group==='akb48_2020_online_talk_replacement_and_stream_live_public_reflections'),'H466 keeps only a reported group live count and three attributed member statements; it does not invent a full cast or fan outcomes.');`,
  ` requireValue(rows.every(x=>coverage.member_years.find(y=>y.member_id===x.member_id&&y.year===2020)?.counted_topic_ids.includes(x.topic_group))&&rows.every(x=>memberRosterRegister.date_evidence.some(d=>d.member_id===x.member_id&&d.date_value==='2020-10-18'&&d.source_ids.includes('AKB15-S1976')))&&row.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&researchSummary.h466_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1272&&memberRosterRegister.date_evidence.length===3528&&historyMatrix.counts.rows===454&&historyMatrix.counts.checks===453&&historyMatrix.counts.gap===436&&report.includes('research-only'),'H466 adds three dated public-comment topics while preserving unknown full denominator and research-only frozen-runtime boundary.');`,
  '});',
].join('\n');
const marker = '\nconst result = {';
must(validator.lastIndexOf(marker) >= 0, 'H466 validator insertion point missing.');
validator = validator.slice(0, validator.lastIndexOf(marker)) + '\n' + h466Check + '\n' + validator.slice(validator.lastIndexOf(marker) + 1);

const report = `# H466｜2020延期握手會轉型、オンラインお話し会實施與工作時段門檻\n\n## 史實層與來源邊界\n\n- AKB48官方10月7日公告（既有來源AKB15-S160）把「サステナブル」北海道／九州延期全國握手會與「失恋、ありがとう」活動改為10月17、18日「オンラインお話し会＆配信ライブ」。合資格的是既有初回限定盤活動券序號，須按指定期間預先登記；這些舊券沒有另外舉辦傳統實體握手會。海外資格仍未知。\n- 官方10月15日時段更新列出部分第五部成員及受付截止，並指所有お話し会於22:00結束。10月17日官方Q&A補充WithLIVE Meet&Greet、建議有線耳機麥克風、必須及時入室並自行按認證；要看某日配信Live亦須登記同日お話し會。這些規則證明入口和時間限制，不證明某位玩家能成功接通。\n- ORICON於10月18日報道兩日活動已舉行：56th「サステナブル」與57th「失恋、ありがとう」特典改用線上交流及配信；報道稱兩日各有10首迷你Live，並有32人規模演出與Unit Live。日刊スポーツ同日報道亦確認活動舉行，稱10月18日在千葉市內舉辦；本批沒有查清確切場館、完整演出名單、粉絲入場情況或任何玩家結果。\n- ORICON把公開回應分別歸於向井地美音、岡田奈々、柏木由紀。向井地談到居家畫面、遊戲或周邊等線上交流可能；岡田提及工作休息時間或外出地點參加者；柏木談到珍惜與粉絲溝通。這些是三位成員在該篇報道中的公開發言，不是全體粉絲統計、每一場實際互動清單或對玩家的私人回應。只將三人各自記為一項有來源的2020公開言論題材；不為其他預定名單成員湊數。\n- 日刊標題所述「約11個月」指向先前實體握手會的間隔；ORICON所述「9個月」則以32人規模Live作比較。兩個參照物不同，不應合併成一項「活動空白期」。\n\n## 可選玩家遭遇草稿（research-only，尚未接入runtime）\n\n### 螢幕亮起前，先看班表與序號\n\n角色翻到抽屜裡一張舊活動券。公告說北海道／九州延期握手場與「失恋、ありがとう」活動將改為線上形式。這條線不應從「立即買CD」開始：先確認角色是否已持有合資格序號、是否登記到所選時段、手機／平板與網絡是否可用，以及當日工作、上課、照顧家人或共享居住空間是否容許短時間接入。每一項是獨立條件。\n\n- **已持券，排到有空時段**：提早登記，預留充電與網絡時間；到時仍需按通知入室並完成認證。接上後可記下自己參加了線上交流；成員不會因消費或玩家設定而保證認得角色。\n- **輪班／臨時加班撞正受付**：玩家可先詢問能否調班或用合規休息時間，也可保住工作安排而放棄該節。官方規則顯示遲入可能失去該節；玩家是否能換班、休息多久及是否准用私人手機，都是模擬角色條件，不是史實概率。錯過不扣忠誠或快樂，不暗示可以離崗。\n- **人在家，但家中沒有私隱或網絡不穩**：可換到安全、安靜且連線可靠的地方，也可不參加。線上形式省下粉絲的交通行程，沒有消除裝置、接收認證郵件、充電、空間與時間門檻。\n- **有券但當天不合適**：若在官方登記期限內也登記同日Live，可按公告條件觀看該日的本編與Unit Live；官方原公告另列10月19日至25日限期回看，且要在お話し会登記期間先登記。未有登記不保證補看。\n- **沒有合資格券／身在日本以外且規則不明**：讀公開報道、與朋友聊歌、等日後其他合法公開內容，或略過。來源沒有證明海外資格、免費公開直播、任何補買途徑或可入場的千葉觀眾席；不把不確定性改寫成玩家一定看得到。\n\n### 延後的記憶與合理反例\n\n後來玩家可能把這次體驗記成「不用遠征也能接觸到活動」，也可能記成「原來在家都會被班表、認證與網絡卡住」，甚至只看過新聞而沒參與。三種都是可組合的虛構玩家回憶，不代表普遍疫情經歷。若故事以後再次出現線上お話し会，可以把2020記憶當成個人比較參照，但不能因此推定玩家熟悉2021年的規則或會自動投同一成員。\n\n沒有新消費、等候、取消、缺席或不追任何成員，均可作完整分支；不創造通話失敗率、抽中概率或成員好感數值。色彩／正負變化及數值效果仍待runtime設計與實玩驗收。\n\n## 本批資料與明確缺口\n\n- 4新來源／5新主張／1筆完成報道群體事件；既有公告事件補入官方日程、活動日Q&A及完成狀態。3筆具名成員公開回應均為可計題材，更新向井地美音、岡田奈々、柏木由紀@2020共3個既有人年；新增0身份、0人年、3筆日期證據。\n- 累計：來源${sources.length + newSources.length}／主張${claims.length + newClaims.length}／群體事件${events.length + 1}／成員候選${members.length + memberRows.length}；身份${coverage.members.length}／已知點狀人年${coverage.member_years.length}（完整分母unknown）／日期證據${roster.date_evidence.length + memberRows.length}；矩陣${matrix.counts.rows + 1}列／${matrix.counts.checks + 1} checks／${matrix.counts.gap + 1} gap。\n- 未知：完整話會及Live實演名單、個別粉絲參加／接通結果、連線故障率、確切場館、粉絲是否可入場、海外序號與服務資格、個人參加者的工作和居家條件。總體人年分母仍unknown。\n- 指定驗收器待跑；本批資料research-only，不代表事件已接入runtime或已完成遊戲實玩。\n\n## 來源\n\n- AKB15-S160（既有）：https://www.akb48.co.jp/news/detailpage/43744912\n${newSources.map((x) => `- ${x.id}：${x.url}`).join('\n')}\n`;
const reportTotalsLine = report.split('\n').find((line) => line.startsWith('- 累計：來源'));
must(reportTotalsLine, 'H466 report totals line is missing.');
const reportCorrected = report.replace(reportTotalsLine,
  `- 累計：來源${sources.length}／主張${claims.length}／群體事件${events.length}／成員候選${members.length}；身份${coverage.members.length}／已知點狀人年${coverage.member_years.length}（完整分母unknown）／日期證據${roster.date_evidence.length}；矩陣${matrix.counts.rows}列／${matrix.counts.checks} checks／${matrix.counts.gap} gap。`);
write(files.report, reportCorrected);

const matrixText = read('config/qa/history-interaction-matrix.json');
put(files.sources, sources); put(files.claims, claims); put(files.events, events); put(files.members, members);
put(files.coverage, coverage); put(files.roster, roster); put(files.summary, summary); put(files.matrix, matrix);
write(files.validator, validator);

const total = { sources: sources.length, claims: claims.length, groups: events.length, memberRows: members.length, years: coverage.member_years.length, dates: roster.date_evidence.length, matrix: matrix.counts };
Object.assign(summary, {
  latest_research_batch: 'H466', latest_batch: 'H466', latest_research_batch_date: '2026-11-17', latest_batch_runtime_changed: false, h466_runtime_changed: false,
  h466_sources_added: 4, h466_claims_added: 5, h466_group_events_added: 1, h466_group_events_updated: 1,
  h466_member_rows_added: 3, h466_member_rows_counted: 3, h466_identities_added: 0, h466_point_years_added: 0, h466_point_years_updated: 3, h466_date_facts_added: 3,
  sources: total.sources, claims: total.claims, group_event_research_rows: total.groups, member_event_candidates: total.memberRows,
  known_verified_member_year_records: total.years, member_date_evidence_facts: total.dates,
  latest_batch_sources_added: 4, latest_batch_claims_added: 5, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows: 3, latest_batch_member_event_rows_added: 3, latest_batch_member_event_candidates_added: 3,
  latest_batch_member_event_candidates_counted: 3, latest_batch_member_years_added: 0, latest_batch_member_years_updated: 3,
  latest_batch_member_names: memberSpecs.map((x) => x.name), latest_batch_new_member_year_names: [], latest_batch_member_year_names_updated: memberSpecs.map((x) => x.name),
  latest_batch_date_presence_facts_added: 3, latest_batch_date_evidence_rows_added: 3, latest_batch_identity_records_added: 0,
  latest_batch_member_event_rows_promoted: 0, latest_batch_scheduled_only_member_candidates: 0, latest_batch_identity_unresolved_name_only_candidates: 0,
  latest_batch_counts: { sources: 4, claims: 5, group_events_added: 1, group_events_updated: 1, member_event_rows_added: 3, member_event_candidates_added: 3, member_event_candidates_counted: 3, member_years_added: 0, member_years_updated: 3, identities_added: 0, date_presence_facts_added: 3, date_evidence_rows_added: 3, matrix_rows_added: 1, annual_topic_counts_added: 3 },
  latest_research_batch_counts: { sources: 4, claims: 5, group_events_added: 1, group_events_updated: 1, member_event_rows_added: 3, member_event_candidates_added: 3, member_event_candidates_counted: 3, member_years_added: 0, member_years_updated: 3, identities_added: 0, date_presence_facts_added: 3, date_evidence_rows_added: 3, matrix_rows_added: 1, annual_topic_counts_added: 3 },
  latest_batch_note: 'H466 upgrades the 2020 online-talk record from scheduled-only to two-report group as-run while keeping ticket, registration, app, timing and authentication gates distinct. Three named member comments are counted; no full cast or individual player result is inferred.',
  latest_research_batch_note: 'H466 adds research-only 2020 online-talk procedure, work/privacy counterexamples, and a documented two-day group event; overseas eligibility and full cast remain unknown.',
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  research_validation_passed: null, research_validation_failed: null, research_validation_note: 'Pending H466; research-data and frozen-v0.11 integrity only, not gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' },
});
put(files.summary, summary);

const insertTop = (path, block) => write(path, block + '\n' + read(path));
insertTop('PROGRESS.md', `## H466｜2020線上お話し会：從延期公告到兩日完成報道（研究已寫入，驗收待跑）\n\n- 4來源／5主張／1新增完成事件，補強既有官方計劃列；3筆具名公開回應題材，更新3個2020人年與3筆日期事實；0身份、0新人年。\n- 新累計：${total.sources}來源／${total.claims}主張／${total.groups}群體事件／${total.memberRows}成員候選；421身份／${total.years}點狀人年（分母unknown）／${total.dates}日期；矩陣${total.matrix.rows}/${total.matrix.checks}/${total.matrix.gap} gap。\n- 指定驗收器待跑；research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H466研究稿](${files.report})。\n`);
insertTop('TASKS.md', `## H466｜線上お話し會實施回報與玩家可及性（驗收待跑）\n\n- [x] 對照官方時段、當日Q&A及兩家同期完成報道；把排程／活動規則／group as-run分開。\n- [x] 新增三位成員公開回應題材；不將報道觀察泛化為普遍粉絲經驗。\n- [ ] 跑指定研究驗收器，驗證來源引用、人年／日期與v0.11凍結邊界；其後依結果更新交接。\n- [ ] runtime、存檔、replay與實玩仍未核，本批不得標成可玩。\n\n`);
insertTop('SOURCE_INVENTORY.md', `## H466來源｜2020線上お話し会的規則與完成報道（AKB15-S1974–S1977）\n\n| ID | 來源 | URL | 層級與限制 |\n|---|---|---|---|\n${newSources.map((x) => `| ${x.id} | ${x.title} | ${x.url} | ${x.source_level}；僅支持其公告／報道範圍，不證個別玩家結果。 |`).join('\n')}\n\n`);
insertTop('RESEARCH_REPORT.md', `# H466研究進度｜2020線上お話し會的受付門檻與完成報道\n\n4 sources / 5 claims / 1 as-run group row; 3 attributed member-comment rows; 0 new identities or point-years / 3 updated point-years / 3 date facts. ${total.sources} / ${total.claims} / ${total.groups} / ${total.memberRows}; 421 identities / ${total.years} point-years (denominator unknown) / ${total.dates} date facts; matrix ${total.matrix.rows} / ${total.matrix.checks} / ${total.matrix.gap} gap. Research-only; validator pending. See [H466 research report](${files.report}).\n\n`);
let readme = read('README.md'); const firstBreak = readme.indexOf('\n'); must(firstBreak >= 0, 'README has no title line.');
readme = readme.slice(0, firstBreak + 1) + `\n## Latest research checkpoint — H466 (validator pending)\n2020 online talk: official entry limits and two-day as-run report are separated; three attributed member comments, no complete cast or individual player outcome. Research-only.\n\n` + readme.slice(firstBreak + 1); write('README.md', readme);
insertTop('CODEX_HANDOFF.md', `## Latest checkpoint — H466 (research applied; validator pending)\n- Backup: ${backup}.\n- S1974–S1977 / C2065–C2069; one as-run event added, prior official plan enriched; three named comment rows; 0 identities/new point-years, 3 updated years and 3 date facts.\n- Totals: ${total.sources} sources / ${total.claims} claims / ${total.groups} group rows / ${total.memberRows} member candidates; 421 identities / ${total.years} point-years (denominator unknown) / ${total.dates} dates; matrix ${total.matrix.rows}/${total.matrix.checks}/${total.matrix.gap}.\n- Pending: node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n`);
insertTop('DEBUG_HANDOFF.md', `## Current checkpoint — H466 (research applied; validator pending)\n- Backup: ${backup}.\n- The original event is scheduled + now group-as-run corroborated; this still does not establish individual access. Full cast, exact venue, overseas eligibility and player outcomes remain unknown.\n- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n`);
console.log(JSON.stringify({ batch: 'H466', backup, totals: { ...total, identities: coverage.members.length }, newSources: newSources.map((x) => x.id), newClaims: newClaims.map((x) => x.id), memberRows: memberRows.map((x) => x.id), researchOnly: true }, null, 2));
