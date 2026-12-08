import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backup = 'output/r15/backups/H484-2026-11-18-preapply';
const reportPath = 'docs/research/akb-2026-22nd-public-debut-identity-reconciliation-h484.md';
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json',
  validation: 'output/r15/research-validation.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docPaths = ['PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', reportPath];
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };

const sources = json(P.sources), claims = json(P.claims), events = json(P.events), memberEvents = json(P.members);
const coverage = json(P.coverage), roster = json(P.roster), summary = json(P.summary), matrix = json(P.matrix);
const names = ['大西ゆな', '長谷川百々花', '前田衣澄', '山内利乃明'];
const ids = Object.fromEntries(names.map((name) => [name, coverage.members.find((row) => row.name_ja === name)?.id]));
const sourceId = 'AKB15-S2041', claimId = 'AKB15-C2151', eventId = 'akb-2026-22nd-public-debut';
const milestone = 'data/research/2026-10-25-akb-milestones/';
const mustSourceIds = ['AKB15-S2004', 'AKB15-S2007', 'AKB15-S302', 'AKB15-S303', 'AKB15-S305'];

must(summary.latest_research_batch === 'H483' && summary.h483_validated === true && summary.h483_validation_failed === 0, 'H484 requires finalized H483.');
must(sources.length === 2038 && claims.length === 2143 && events.length === 1531 && memberEvents.length === 5396, 'H484 baseline counts changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1298 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3606, 'H484 member/date baseline changed.');
must(matrix.date === '2026-11-18' && matrix.counts.rows === 471 && matrix.counts.checks === 470 && matrix.counts.gap === 453, 'H484 matrix baseline changed.');
must(names.every((name) => ids[name]) && new Set(Object.values(ids)).size === 4, 'H484 named member identities are missing or duplicated.');
must(mustSourceIds.every((id) => sources.some((row) => row.id === id)), 'H484 historical source bridge is incomplete.');
must(!sources.some((row) => row.id === sourceId) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId), 'H484 new source, claim, or event already exists.');
must(!matrix.rows.some((row) => row.id === 'H484') && !existsSync(resolve(root, reportPath)), 'H484 artifacts already exist; inspect before applying.');

const source303 = sources.find((row) => row.id === 'AKB15-S303');
const parentEvent = events.find((row) => row.id === 'akb-2026-three-concepts');
const debutRows = names.map((name) => memberEvents.find((row) => row.member_name_ja === name && row.topic_group === 'akb_2026_22nd_public_debut'));
must(source303 && parentEvent && debutRows.every(Boolean), 'H484 expected source and existing member/event rows are missing.');
must(debutRows.every((row) => row.related_event_ids?.includes(eventId)), 'H484 expected existing dangling debut-event links are missing.');

const touch = [...Object.values(P), ...docPaths];
const backupPath = resolve(root, backup);
mkdirSync(backupPath, { recursive: true });
for (const path of touch) {
  if (!existsSync(resolve(root, path))) continue;
  const target = resolve(backupPath, path);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, path), target);
}

sources.push({
  id: sourceId,
  title: '日刊スポーツ：22期生お披露目と長谷川百々花の「5年ぶり」復帰という報道枠',
  url: 'https://www.nikkansports.com/entertainment/akb48/news/202609260002424.html?mode=all',
  published_at: '2026-09-27',
  publication_date_status: 'Article page date line states 2026-09-27 06:55 JST.',
  retrieval_status: 'directly_opened_contemporaneous_secondary_report',
  retrieved_at: '2026-11-18',
  source_level: 'B_contemporaneous_news_report',
  observed_via: 'Direct article open. Names 大西ゆな、長谷川百々花、前田衣澄、山内利乃明 at the Sep 26 K-Arena Yokohama unveiling and calls Hasegawa an unusual return after five years. The wording is retained as the newspaper’s framing, not used to establish formal accession dates or a continuous membership interval.',
  content_sensitivity: 'public_member_career_history',
  rights_status: 'Factual metadata and paraphrases only; no photographs, full article text, or member statements copied.',
  claims: [claimId],
});
claims.push({
  id: claimId,
  claim: '日刊スポーツ於2026-09-27報道22期研究生四人公開亮相，並以「5年ぶり異例復帰」形容長谷川百々花。現有來源分別記錄長谷川於2019-10-13以Team 8成員公開活動、2021-03-26官方公告Team 8活動結束，以及2026-09-26作為22期研究生亮相；在統一成員資料中沿用同一canonical identity。報道用語不等於正式再加入日期，也不構成2019至2026連續在籍證明。',
  source_ids: [sourceId, 'AKB15-S2004', 'AKB15-S2007', 'AKB15-S303', 'AKB15-S305'],
  event_date: '2019-10-13/2021-03-26/2026-09-26',
  known_since: '2026-09-27',
  date_precision: 'Three separated source-dated public activity/status facts; no formal accession or continuous interval inferred.',
  verification_status: 'Attributed secondary description is cross-linked to two earlier official Team 8 records and the official 22nd reveal; identity continuity is retained without inferring re-accession date.',
  scope: '老Team 8粉絲可能先認出長谷川；2026新飯可先以22期新人認識四人；較晚看到媒體回顧亦可形成不同接觸順序。這是玩家接觸方式提案，不代表全體粉絲反應或成員對玩家的私人回應。',
});

source303.retrieval_status = 'directly_opened_official_named_debut_and_social_account_notice';
source303.retrieved_at = '2026-11-18';
source303.observed_via = 'Directly opened official notice dated 2026-09-26. It names 大西ゆな、長谷川百々花、前田衣澄 and 山内利乃明, states that the four were unveiled that day at AKB48 THREE CONCEPTS LIVE in K-Arena Yokohama, and lists their personal X accounts. The separate Sep 5 schedule proves the planned first-show slot; neither notice proves player attendance or fan following.';

const debutEvent = {
  id: eventId,
  generation: 22,
  member_ids: names.map((name) => ids[name]),
  member_names_ja: names,
  event_date: '2026-09-26',
  known_since: '2026-09-26',
  kind: '22nd_research_students_public_debut_at_first_show',
  source_ids: ['AKB15-S303', 'AKB15-S305'],
  claim_ids: ['AKB15-C280', claimId],
  verification_status: 'Official dated notice directly confirms the four named 22期 research students were publicly unveiled on this date; official Sep 5 schedule limits their appearance to the first 12:30 show.',
  actual_attendance: 'The public unveiling is confirmed. No viewer-specific access, attendance, or reception is inferred.',
  playability: 'research_only; a dated member reveal is not implemented as a runtime encounter.',
  related_event_ids: ['akb-2026-three-concepts'],
  scope_note: 'This is the 2026-09-26 12:30 first-show debut component only. AKB48 official notice says 22期 appeared in this one of the three concerts; do not attribute them to the two later shows. The reveal date is not a formal accession date or complete activity interval.',
};
events.push(debutEvent);
parentEvent.related_event_ids = [...new Set([...(parentEvent.related_event_ids ?? []), eventId])];

for (const row of debutRows) {
  row.related_event_ids = [eventId];
  row.related_event_id = eventId;
  row.source_ids = [...new Set([...(row.source_ids ?? []), 'AKB15-S303', 'AKB15-S305'])];
  if (row.member_name_ja === '長谷川百々花') {
    row.source_ids = [...new Set([...row.source_ids, sourceId])];
    row.claim_ids = [...new Set([...(row.claim_ids ?? []), claimId])];
    row.scope_note = '同一canonical identity亦保留2019年Team 8公開活動及2021年Team 8活動終了記錄。日刊スポーツ的「5年ぶり」為媒體描述；不推正式再加入日或2019–2026連續在籍。四人只在9月26日首場亮相；無玩家到場、追蹤或成員私下回覆推論。';
  }
  row.verification_status = 'official Sep 26 public presentation directly opened; the separate personal X account notice is also listed in that official page; membership interval and player access not inferred';
}

const numericSourceMap = new Map([[302, 'AKB15-S302'], [303, 'AKB15-S303'], [304, 'AKB15-S304'], [305, 'AKB15-S305'], [1633, 'AKB15-S1633']]);
const pointYearUpdates = [];
const newFacts = [];
for (const name of names) {
  const person = coverage.members.find((row) => row.name_ja === name);
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2026);
  must(person && year, 'H484 source-backed 2026 point-year missing for ' + name);

  person.source_ids = [...new Set((person.source_ids ?? []).map((id) => numericSourceMap.get(id) ?? id).concat(['AKB15-S303', 'AKB15-S305', ...(name === '長谷川百々花' ? [sourceId] : [])]))];
  const yearOnly = (person.membership_intervals_verified ?? []).filter((row) => row.year_presence_only === 2026);
  const intervalSources = [...new Set(yearOnly.flatMap((row) => row.source_ids ?? []).map((id) => numericSourceMap.get(id) ?? id).concat(['AKB15-S303', 'AKB15-S305', 'AKB15-S1633']))];
  person.membership_intervals_verified = (person.membership_intervals_verified ?? []).filter((row) => row.year_presence_only !== 2026);
  person.membership_intervals_verified.push({
    year_presence_only: 2026,
    valid_from: null,
    valid_to: null,
    source_ids: intervalSources,
    scope: 'Named public activity on 2026-09-26 and 2026-10-04 proves activity presence during 2026 only; it does not establish formal accession, departure, or uninterrupted membership interval.',
  });
  person.membership_intervals_verified.sort((a, b) => String(a.valid_from ?? a.activity_presence_at ?? a.year_presence_only ?? '').localeCompare(String(b.valid_from ?? b.activity_presence_at ?? b.year_presence_only ?? '')));
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2026])].sort((a, b) => a - b);

  const path = (person.cohort_memberships ?? []).find((row) => row.cohort_label === '22期');
  if (path) {
    path.source_ids = [...new Set([...(path.source_ids ?? []), 'AKB15-S303', 'AKB15-S305'])];
    path.verification_status = ['officially named and publicly introduced as a 22期 research student on 2026-09-26; public introduction is not treated as a formal accession date'];
  }

  const oldYearFact = roster.date_evidence.find((fact) => fact.member_id === person.id && fact.fact_type === 'year_specific_presence_only' && fact.date_value === '2026');
  must(oldYearFact, 'H484 year-only date evidence missing for ' + name);
  oldYearFact.source_ids = [...new Set([...(oldYearFact.source_ids ?? []), 'AKB15-S303', 'AKB15-S305'])];
  oldYearFact.claim_ids = [...new Set([...(oldYearFact.claim_ids ?? []), 'AKB15-C280'])];
  oldYearFact.provenance_resolution_note = 'H484 replaced legacy numeric import references with source IDs linked to the directly opened Sep 26 official debut, Sep 26 official photo notice, and Oct 4 contemporaneous attendance report.';
  delete oldYearFact.unresolved_provenance_refs;

  const pointYearFact = {
    member_id: person.id,
    cohort_label: '22期',
    cohort_path_labels: ['22期'],
    fact_type: 'date_specific_public_member_debut_activity_in_22nd_research_students',
    date_value: '2026-09-26',
    date_precision: 'day; directly dated official notice and event date',
    source_ids: ['AKB15-S303', 'AKB15-S305'],
    claim_ids: ['AKB15-C280'],
    status: 'Official notice names this member among the four 22期 research students publicly unveiled at the K-Arena Yokohama first show on this date; this is one public activity only, not a formal accession boundary or continuous interval.',
    interpretation: 'A dated public debut-presence fact. Does not establish the fictional player’s ticket, attendance, line of sight, or personal recognition.',
  };
  must(!roster.date_evidence.some((fact) => fact.member_id === person.id && fact.date_value === pointYearFact.date_value && fact.fact_type === pointYearFact.fact_type), 'Duplicate H484 Sep 26 fact for ' + name);
  roster.date_evidence.push(pointYearFact);
  newFacts.push(pointYearFact);

  year.interval_source_ids = [...new Set((year.interval_source_ids ?? []).map((id) => numericSourceMap.get(id) ?? id).concat(intervalSources))];
  year.supporting_date_facts = (year.supporting_date_facts ?? []).filter((fact, index, all) => !(fact.fact_type === 'year_specific_presence_only' && fact.date_value === '2026' && all.findIndex((other) => other.fact_type === fact.fact_type && other.date_value === fact.date_value) !== index));
  const yearSupport = year.supporting_date_facts.find((fact) => fact.fact_type === 'year_specific_presence_only' && fact.date_value === '2026');
  if (yearSupport) {
    yearSupport.source_ids = [...new Set([...(yearSupport.source_ids ?? []), 'AKB15-S303', 'AKB15-S305'])];
    yearSupport.claim_ids = [...new Set([...(yearSupport.claim_ids ?? []), 'AKB15-C280'])];
    delete yearSupport.unresolved_provenance_refs;
  } else {
    year.supporting_date_facts.push({ fact_type: 'year_specific_presence_only', date_value: '2026', source_ids: ['AKB15-S303', 'AKB15-S305'], claim_ids: ['AKB15-C280'], status: 'Source-dated public activity in 2026; no formal accession/departure dates or continuous interval inferred.', interpretation: 'Year presence only.' });
  }
  year.supporting_date_facts.push({ fact_type: pointYearFact.fact_type, date_value: pointYearFact.date_value, source_ids: pointYearFact.source_ids, claim_ids: pointYearFact.claim_ids, status: pointYearFact.status, interpretation: pointYearFact.interpretation });
  year.interval_source_ids = [...new Set(year.interval_source_ids)];
  pointYearUpdates.push(name);
}

coverage.counts.member_years = coverage.member_years.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.verified_member_year_denominator = null;
roster.date_evidence.sort((a, b) => String(a.date_value).localeCompare(String(b.date_value)) || String(a.member_id).localeCompare(String(b.member_id)));
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.date_specific_presence_fact_count += newFacts.length;
roster.counts.date_facts_with_unresolved_provenance_refs = roster.date_evidence.filter((fact) => fact.unresolved_provenance_refs?.length).length;
roster.counts.unresolved_provenance_reference_count = roster.date_evidence.reduce((sum, fact) => sum + (fact.unresolved_provenance_refs?.length ?? 0), 0);
roster.updated_at = '2026-11-18';

must(newFacts.length === 4 && pointYearUpdates.length === 4 && memberEvents.filter((row) => row.topic_group === 'akb_2026_22nd_public_debut').length === 4, 'H484 member/date repair counts do not reconcile.');

const validator = read(P.validator);
const previousLatestToken = "'H483'].includes(researchSummary.latest_research_batch)";
const allowlistCount = validator.split(previousLatestToken).length - 1;
must(allowlistCount >= 70, 'Expected H483 historical allowlists before H484; found ' + allowlistCount);
let nextValidator = validator.replaceAll(previousLatestToken, "'H483','H484'].includes(researchSummary.latest_research_batch)");
const footer = 'const result = {';
const footerAt = nextValidator.indexOf(footer);
must(footerAt >= 0 && !nextValidator.includes("check('H484 "), 'Validator result footer missing or H484 acceptance already exists.');
const acceptance = `check('H484 reconciles the 22期 debut date, source links, and one returning Team 8 identity',()=>{
 const names=${JSON.stringify(names)},people=names.map(n=>coverageRaw.members.find(p=>p.name_ja===n)),ids=new Set(people.map(p=>p?.id)),rows=memberEvents.filter(x=>x.topic_group==='akb_2026_22nd_public_debut'),ev=groupEvents.find(x=>x.id==='${eventId}'),parent=groupEvents.find(x=>x.id==='akb-2026-three-concepts'),hase=coverageRaw.members.find(p=>p.name_ja==='長谷川百々花'),facts=memberRosterRegister.date_evidence.filter(x=>x.fact_type==='date_specific_public_member_debut_activity_in_22nd_research_students'&&x.date_value==='2026-09-26'),r=historyMatrix.rows.find(x=>x.id==='H484'),report=readFileSync(resolve(root,'${reportPath}'),'utf8');
 requireValue(sourceIds.has('AKB15-S2041')&&claimIds.has('AKB15-C2151')&&ids.size===4&&people.every(Boolean),'H484 source/claim and four unique canonical 22期 identities resolve.');
 requireValue(ev?.event_date==='2026-09-26'&&ev.member_ids.length===4&&ev.member_names_ja.length===4&&ev.claim_ids.includes('AKB15-C280')&&ev.source_ids.includes('AKB15-S303')&&parent?.related_event_ids.includes('${eventId}'),'The named debut is a distinct first-show subevent linked to the three-concepts schedule.');
 requireValue(rows.length===4&&rows.every(x=>x.related_event_ids?.includes('${eventId}'))&&facts.length===4&&facts.every(x=>x.source_ids.includes('AKB15-S303')&&x.claim_ids.includes('AKB15-C280')),'Existing four member topics use the now-resolved debut event ID and have exact-day sourced facts.');
 requireValue(hase?.cohort_labels?.includes('チーム8')&&hase?.cohort_labels?.includes('22期')&&hase?.membership_years_verified.includes(2019)&&hase?.membership_years_verified.includes(2021)&&hase?.membership_years_verified.includes(2026)&&hase.membership_intervals_verified.filter(x=>x.year_presence_only===2026).length===1,'長谷川百々花 remains one Team 8 / 22期 identity with separated activity dates and one year-only interval record.');
 requireValue(memberRosterRegister.date_evidence.filter(x=>x.fact_type==='year_specific_presence_only'&&x.date_value==='2026'&&people.some(p=>p?.id===x.member_id)).every(x=>x.source_ids.length>0&&!x.unresolved_provenance_refs?.length)&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1298&&coverageRaw.counts.verified_member_year_denominator===null&&memberEvents.length>=5396&&memberRosterRegister.date_evidence.length>=3610,'Four legacy numeric references are resolved without changing member/year denominators.');
 requireValue(r?.runtime_status==='gap'&&r.runtime_verified===false&&r.partial_mechanism_verified===false&&r.tested_engine===null&&historyMatrix.counts.rows>=472&&historyMatrix.counts.checks>=471&&historyMatrix.counts.gap>=454&&(researchSummary.latest_research_batch==='H484'||researchSummary.h484_validated===true)&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.h484_runtime_changed===false&&report.toLowerCase().includes('research-only')&&report.includes('unknown'),'H484 remains research-only with the frozen runtime unchanged.');
});
`;
nextValidator = nextValidator.slice(0, footerAt) + acceptance + '\n' + nextValidator.slice(footerAt);

const summaryText = `${sources.length}來源／${claims.length}主張／${events.length}團體事件／${memberEvents.length}成員候選；${coverage.members.length}身份／${coverage.member_years.length}個已來源支持人年（完整分母unknown）／${roster.date_evidence.length}日期證據；矩陣${matrix.counts.rows + 1}列／${matrix.counts.checks + 1} checks／${matrix.counts.gap + 1} gap。`;
const matrixRow = {
  id: 'H484',
  subject: '22期首場公開亮相：修正出道日期證據與Team 8舊身份連接',
  year_range: '2019-10-13/2021-03-26/2026-09-26',
  claim_ids: [claimId],
  claim_source: P.claims,
  research_status: 'one new contemporaneous report and claim; one new public-debut subevent; existing three-concepts event linked; four existing member rows updated; four point-years updated without adding year records; four exact-day facts added and four legacy numeric provenance records resolved; zero new member candidates and identities.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the four 22期 names on their existing canonical IDs; resolve the 2026-09-26 first-show public debut as a separate group subevent linked to the larger THREE CONCEPTS schedule; keep planned presence at the 12:30 show scoped to that single performance. Add one exact-day fact for each named member, resolve the four year-only imported source references, and merge duplicate year-only membership evidence. 長谷川百々花’s 2019 Team 8 public activity, 2021 Team 8 activity end, and 2026 22期 public debut remain separated facts on one identity. Attribute “5年ぶり異例復帰” to Nikkan Sports; do not infer a formal re-entry date, continuous enrollment, universal fan reaction, or player access. Research-only; frozen v0.11/runtime/save/replay unchanged.',
  evidence: [P.claims + '#' + claimId, P.sources + '#' + sourceId, P.events + '#' + eventId, P.events + '#akb-2026-three-concepts', P.members + '#four 22期 public-debut member rows', P.coverage + '#four 2026 point-years and unified identity', P.roster + '#four Sep 26 and corrected year-presence facts'],
  note: 'AKB48 official notices dated Sep 26 were directly opened. Nikkan Sports is a secondary report; the “five years” phrase is attributed to that outlet. The player-story routes are proposals and are not implemented or playtested.',
};
matrix.rows.push(matrixRow);
matrix.counts.rows++;
matrix.counts.checks++;
matrix.counts.gap++;
matrix.date = '2026-11-18';

Object.assign(summary, {
  date: '2026-11-18',
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.member_years.length, member_date_evidence_facts: roster.date_evidence.length,
  latest_research_batch: 'H484', latest_research_batch_note: 'H484 repairs 22期 debut event links and date evidence, resolves legacy numeric provenance references, and preserves 長谷川百々花’s 2019 Team 8 / 2026 22期 path on one identity; research-only.',
  latest_batch_sources_added: 1, latest_batch_sources_reused: 5, latest_batch_claims_added: 1, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_rows_updated: 4, latest_batch_member_event_candidates_added: 0, latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0, latest_batch_member_years_updated: 4, latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: 4, latest_batch_date_evidence_rows_added: 4,
  latest_batch_runtime_changed: false, latest_batch_member_year_names: names, latest_batch_new_member_year_names: [], latest_batch_member_year_names_updated: names,
  latest_research_batch_counts: { sources: 1, sources_reused: 5, claims: 1, group_events_added: 1, group_events_updated: 1, member_event_rows_added: 0, member_event_rows_updated: 4, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 4, identities_added: 0, date_presence_facts_added: 4, date_evidence_rows_added: 4, date_evidence_rows_reconciled: 4, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  h484_sources_added: 1, h484_sources_reused: 5, h484_claims_added: 1, h484_group_events_added: 1, h484_group_events_updated: 1,
  h484_member_rows_added: 0, h484_member_rows_updated: 4, h484_point_years_added: 0, h484_point_years_updated: 4,
  h484_date_facts_added: 4, h484_date_facts_reconciled: 4, h484_identities_added: 0, h484_runtime_changed: false, h484_backup: backup, h484_validated: false,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap, history_matrix_gap: matrix.counts.gap,
  current_history_matrix: { ...matrix.counts }, research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'Pending H484; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' },
});
summary.member_year_coverage.known_verified_member_year_records = coverage.member_years.length;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;

const report = `# H484｜22期首場公開亮相與Team 8回歸身份連接\n\nResearch-only，驗收待跑；runtime、存檔、replay、凍結v0.11未改。\n\n## 來源核實與資料修正\n\nAKB48於2026-09-05預告，22期研究生只會在9月26日12:30的首場登台，並非三場全出演。9月26日官方後續公告直接列出大西ゆな、長谷川百々花、前田衣澄、山内利乃明，確認四人當日在Kアリーナ横浜的活動中公開亮相，也列出個人X帳號；同日另一官方公告再次列四人，並說明她們加入之後才追加指定專輯照片會。日刊スポーツ於9月27日報道四人亮相，使用「5年ぶり異例復帰」形容長谷川百々花。這句是媒體標籤，資料中歸因於該報道。\n\nH474已以官方資料記錄長谷川2019-10-13在Team 8公開活動，以及2021-03-26官方公告Team 8活動結束。H484把三個分開的公開日期連回同一個canonical identity，並在22期 cohort path上加來源；不推正式再加入日期、完整空檔、2019至2026連續在籍或私人原因。四位成員的正式加入日期仍為unknown。\n\n本批亦修復四個2026年年分presence記錄：原本日期索引留有沒有正規化的數字來源代碼，且每人重複一筆year-only interval。現將來源換成可追溯ID、合併相同年分記錄，為四人新增9月26日精確日期事實。全年人年與成員候選母數沒有增加，完整成員／人年分母仍unknown。\n\n## 遊戲故事草案（未接runtime）\n\n- **老Team 8飯**：先前有看過相關公開介紹的人，可能在新人亮相或其後報道看到熟悉名字；也可能只記得舊舞台，未能即時接上新期別。\n- **2026新飯**：玩家可以在這場亮相後才開始認識AKB，先把四人視為22期研究生；遊戲不要求玩家知道歷代Team 8。\n- **遠方或當日有事的粉絲**：可能錯過首場、透過其後官方介紹／報道接觸，或完全跳過。首場出演範圍是史實，玩家是否看到仍由生活時間、地域及可及性決定；沒有來源時不設定票價、抽中率或收看權限。\n- **選推的節奏**：可以看完整名單後選人、先觀望、選其他成員、暫不推任何人，亦可以日後重新認識。媒體的「復帰」一詞可以成為玩家回憶觸點，但不預設粉絲都認出或有相同感受。\n- **回響與稱號**：只有玩家真的經歷兩個年代的公開事件，才可在生涯回顧中形成「Team 8時代から見ていた」類紀錄；只在2026入坑者不會被塞入回歸情節。此標籤只是設計提案，不代表runtime已寫入。\n\n上述情境沒有成員對玩家的虛構私人對話、好感或收禮回報；研究資料尚未接入遊戲，沒有實玩驗收。\n\n## 來源\n\n- [AKB48官方：THREE CONCEPTS LIVE及22期首場限定亮相預告（9月5日）](https://www.akb48.co.jp/news/detailpage/479775888)\n- [AKB48官方：22期四人公開亮相及個人X帳號（9月26日）](https://www.akb48.co.jp/news/detailpage/484586649)\n- [AKB48官方：22期加入後追加專輯照片會（9月26日）](https://cdn.akb48.co.jp/news/detailpage/484587463)\n- [日刊スポーツ：22期亮相與長谷川百々花的媒體回顧框架（9月27日）](https://www.nikkansports.com/entertainment/akb48/news/202609260002424.html?mode=all)\n\n## 邊界與未知\n\n來源支持四人於9月26日公開亮相及預告的首場範圍；不支持玩家本人是否買票、到場、看見、記住或追蹤成員。日刊スポーツ的「5年ぶり」只作署名媒體用語，正式加入／再加入日、完整活動區間與私下生活原因仍unknown。遊戲觸發條件、地域／排班因果及回憶稱號均未接runtime。\n\n${summaryText} H484驗收只檢查資料來源關聯、身份路徑、日期證據與凍結v0.11完整性，不等於玩法已實作或實玩。\n`;
write(reportPath, report);

const invBlock = `## H484新增來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| ${sourceId} | 日刊スポーツ：22期公開亮相與長谷川百々花回歸的媒體描述 | https://www.nikkansports.com/entertainment/akb48/news/202609260002424.html?mode=all | B；2026-09-27同期報道；將「5年ぶり異例復帰」明確歸於媒體，不作正式在籍日期。 |\n\n## H484重用來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| AKB15-S2004 | AKB48官方：Team 8長谷川百々花公開活動（2019） | 既有來源列 | A；已存來源；分開記錄2019公開活動日期。 |\n| AKB15-S2007 | AKB48官方：長谷川百々花Team 8活動結束公告（2021） | 既有來源列 | A；已存來源；不推完整在籍區間或私下原因。 |\n| AKB15-S302 | AKB48官方：THREE CONCEPTS LIVE及22期首場安排 | https://www.akb48.co.jp/news/detailpage/479775888 | A；9月5日預告只在首場亮相。 |\n| AKB15-S303 | AKB48官方：22期四人公開亮相及個人X帳號 | https://www.akb48.co.jp/news/detailpage/484586649 | A；本次重新直開成功，更新取證方式；支持9月26日亮相。 |\n| AKB15-S305 | AKB48官方：22期追加參與照片會 | https://cdn.akb48.co.jp/news/detailpage/484587463 | A；同日列出四人並回述公開亮相。 |\n\n`;
let inventory = read('SOURCE_INVENTORY.md');
must(inventory.startsWith('## H483新增來源'), 'SOURCE_INVENTORY H483 header moved; inspect before prepending H484.');
inventory = invBlock + inventory;

const summaryDoc = `## H484｜22期公開亮相與Team 8舊身份連接（驗收待跑）\n\n- 1新來源／1新主張／1公開出道子事件；連接既有THREE CONCEPTS事件；4筆既有成員列及4個2026人年更新，新增4筆9月26日精確日期事實，新增0成員候選／人年／身份。${summaryText}\n- 直接開啟AKB48官方9月26日公告確認四位22期研究生首場公開亮相。日刊スポーツ「5年ぶり異例復帰」明確作為媒體用語；長谷川百々花2019 Team 8活動、2021活動結束、2026 22期亮相沿用同一身份，正式再加入日及連續在籍不推。\n- 修正四人的舊數字來源代碼、合併重複year-only interval；母數仍unknown。新飯、老Team 8飯、遠距與錯過後再接觸等只作情境草案；runtime／存檔／replay／凍結v0.11未改，未實玩。\n- 驗收待跑；只跑` + '`node scripts/validate-r15-research.mjs`' + `，不跑build/game/browser tests。詳見[H484研究稿](${reportPath.replaceAll('\\', '/')})。\n\n`;
for (const path of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(path);
  write(path, summaryDoc + text);
}

let readme = read('README.md');
const readmeMarker = '## Latest research checkpoint — H483';
must(readme.startsWith(readmeMarker), 'README H483 checkpoint moved; inspect before prepending H484.');
readme = `## Latest research checkpoint — H484 (research applied; validator pending)\n\nH484 repairs the 22期 debut path: one new Nikkan Sports source/claim, a dated first-show public-debut event linked to the existing THREE CONCEPTS schedule, four corrected member rows, four reconciled year records and four exact-day facts. 長谷川百々花’s 2019 Team 8 activity, 2021 activity end and 2026 22期 reveal remain one canonical identity with no inferred continuous membership. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n` + readme;

let researchReport = read('RESEARCH_REPORT.md');
must(researchReport.startsWith('# H483研究摘要'), 'RESEARCH_REPORT H483 header moved; inspect before prepending H484.');
researchReport = `# H484研究摘要｜22期首場公開亮相與Team 8身份路徑\n\n1 new source / 5 reused / 1 claim / 1 debut subevent added / 1 schedule event linked / 4 existing member rows and 4 year records updated / 4 exact-day facts added / 4 year-only source references normalized / zero new member candidates, point-years, or identities. ${summaryText} Research-only; runtime/save/replay/frozen v0.11 unchanged. The official Sep 26 debut notice was directly opened; Nikkan Sports' “5年ぶり異例復帰” is attributed as media framing. See [H484](docs/research/akb-2026-22nd-public-debut-identity-reconciliation-h484.md).\n\n` + researchReport;

const replaceLatest = (path, before, after) => {
  let text = read(path);
  must(text.includes(before), `${path} missing latest H483 checkpoint.`);
  text = text.replace(before, after);
  write(path, text);
};
replaceLatest('CODEX_HANDOFF.md', '## Latest checkpoint — H483 (research validator 491/491 PASS)', '## Latest checkpoint — H484 (research applied; validator pending)');
let handoff = read('CODEX_HANDOFF.md');
const oldHandoff = handoff.slice(0, handoff.indexOf('\n## Latest checkpoint — H482'));
const newHandoff = `## Latest checkpoint — H484 (research applied; validator pending)\n- Backup: ${backup}; runtime/save/replay/frozen v0.11 unchanged.\n- Four 22期 first-show debut rows now link to a dedicated 2026-09-26 event; four year-only records have normalized provenance and one merged record per person; four exact-day facts added.\n- 長谷川百々花’s prior Team 8 public activity and activity-end and the 2026 22期 reveal remain one identity; no formal re-entry date or continuous interval inferred.\n- New secondary report uses “5年ぶり異例復帰”; attribute that wording to Nikkan Sports.\n- Pending: run only \`node scripts/validate-r15-research.mjs\`, inspect every failure, then finalize H484 documentation. Do not run build/game/browser tests. Research-only.\n`;
handoff = newHandoff + handoff.slice(oldHandoff.length);
write('CODEX_HANDOFF.md', handoff);

let debug = read('DEBUG_HANDOFF.md');
must(debug.startsWith('## Current checkpoint — H483'), 'DEBUG_HANDOFF H483 checkpoint moved; inspect before prepending H484.');
debug = `## Current checkpoint — H484 (research applied; validator pending)\n- Backup: ${backup}; runtime/save/replay/frozen v0.11 unchanged.\n- One new secondary source/claim, a separate first-show public-debut event linked to the concert schedule, four corrected existing member rows/year facts and four added exact-day facts; no new identity or person-year.\n- Four malformed numeric provenance refs and duplicated 2026 year-only records have been normalized; historical presence dates remain separate.\n- Longtime Team 8 recognition and 2026 newcomer routes are proposals only; no player access or member reaction assumed.\n- Run only \`node scripts/validate-r15-research.mjs\`; then inspect output before finalizing.\n\n` + debug;
write('DEBUG_HANDOFF.md', debug);

put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.members, memberEvents);
put(P.coverage, coverage); put(P.roster, roster); put(P.matrix, matrix); put(P.summary, summary);
write(P.validator, nextValidator);
write('SOURCE_INVENTORY.md', inventory);
write('PROGRESS.md', summaryDoc + read('PROGRESS.md').slice(summaryDoc.length));
write('TASKS.md', summaryDoc + read('TASKS.md').slice(summaryDoc.length));
write('README.md', readme);
write('RESEARCH_REPORT.md', researchReport);
console.log(JSON.stringify({ batch: 'H484', backup, source: sourceId, claim: claimId, group_event: eventId, members_updated: names, exact_date_facts_added: newFacts.length, member_years_updated: pointYearUpdates.length, matrix: matrix.counts }, null, 2));
