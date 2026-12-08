import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: base + 'sources.json', claims: base + 'claims.json', events: base + 'events.json',
  members: base + 'member-events.json', summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  coverage: chronology + 'member-year-coverage.json', register: chronology + 'member-roster-register.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
const text = (path) => readFileSync(resolve(root, path), 'utf8');
const read = (path) => JSON.parse(text(path));
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path, value) => write(path, JSON.stringify(value, null, 2) + '\n');
const need = (ok, message) => { if (!ok) throw new Error(message); };

const backup = resolve(root, 'output/r15/backups/H404-2026-11-16');
mkdirSync(backup, { recursive: true });
for (const path of [...Object.values(files), ...docs]) {
  const src = resolve(root, path), dst = resolve(backup, path.replaceAll('/', '__'));
  need(existsSync(src), 'Missing H404 input: ' + path);
  if (!existsSync(dst)) copyFileSync(src, dst);
}

const sources = read(files.sources), claims = read(files.claims), events = read(files.events), memberEvents = read(files.members);
const summary = read(files.summary), matrix = read(files.matrix), coverage = read(files.coverage), roster = read(files.register);
let validator = text(files.validator);
need(summary.latest_research_batch === 'H403' && sources.length === 1583 && claims.length === 1615
  && events.length === 1189 && memberEvents.length === 4294
  && coverage.counts.known_verified_member_year_records === 1012 && coverage.counts.verified_member_year_denominator === null
  && roster.counts.member_date_evidence_facts === 2770
  && matrix.counts.rows === 391 && matrix.counts.checks === 390 && matrix.counts.gap === 373,
'Expected the validated H403 baseline; do not apply H404 over another batch.');

const sourceId = 'AKB15-S1586', claimId = 'AKB15-C1616';
const eventId = 'akb-2012-google-plus-stream-timeline-site-publication';
const topic = 'akb_2012_google_plus_member_posts_timeline_site';
const names = ['松井咲子', '高城亜樹', '片山陽加', '仲俣汐里', '石田晴香', '鈴木紫帆里', '田名部生来', '倉持明日香', '仲川遥香', '北原里英', '横山由依', '藤江れいな'];
const peopleByName = new Map(coverage.members.map((person) => [person.name_ja, person]));
const people = names.map((name) => peopleByName.get(name));
need(people.every(Boolean), 'H404 AKB members must resolve through the shared identity table.');
const peopleById = new Map(people.map((person) => [person.name_ja, person]));
const yearRows = new Map(names.map((name) => {
  const person = peopleById.get(name), year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2012);
  need(Boolean(year), 'H404 member lacks a sourced 2012 member-year: ' + name);
  return [name, year];
}));
const candidateIds = names.map((name) => 'akb15-member-h404-google-plus-timeline-' + peopleById.get(name).id.split(':')[1]);
need(!sources.some((row) => row.id === sourceId || row.url === 'https://www.kayac.com/service/client/902')
  && !claims.some((row) => row.id === claimId)
  && !events.some((row) => row.id === eventId)
  && !memberEvents.some((row) => row.topic_group === topic)
  && !matrix.rows.some((row) => row.id === 'H404'), 'H404 source, event, topic or matrix ID already exists.');

const source = {
  id: sourceId, title: '面白法人カヤック：AKB48 STREAM「ぐぐたす選抜」年表サイト製作實績',
  url: 'https://www.kayac.com/service/client/902', published_at: '2012-03-14',
  publication_date_status: 'Kayac project case page lists public service date 2012-03-14; exact hour not stated.',
  retrieved_at: '2026-11-16', source_level: 'A_project_developer_case_study_directly_opened',
  observed_via: 'Directly opened case page from the company that implemented and designed AKB48 STREAM. It says the special site presented the Google+ project from beginning to end, with the first series following 「ぐぐたす選抜」 from member announcement until the commercial aired in late March. It used the Google+ API to extract AKB members’ previous posts chronologically and display the comments attached to them; the 16-member unit’s stories were presented as a sequence. The page lists March 14, 2012 as service publication date. It does not specify the special site’s shutdown date, current archive availability, geographic access, or exact post-to-member mappings.',
  content_sensitivity: 'public promotional microsite structure and public-post metadata; no post text copied',
  rights_status: 'limited_factual_paraphrase_only', claims: [claimId], retrieval_status: 'directly_opened_project_developer_case_page',
};
sources.push(source);

const claim = {
  id: claimId,
  claim: 'AKB48 STREAM「ぐぐたす選抜プロジェクト」特設サイトは製作会社カヤックの實績頁で2012-03-14公開と記載される。カヤックはGoogle+ APIを用いてAKBメンバーの過去投稿を抽出し、投稿と各投稿へのコメントを時系列で並べ、16人の選抜過程から3月下旬のCM放送までを順に追える構成を担当したと説明する。これは当時の特設サイトの設計・公開記録であり、現在までの継続公開、各地域の接続可否、個別の投稿IDとメンバー名の対応、プレイヤーが実際に閲覧したことは証明しない。',
  source_ids: [sourceId, 'AKB15-S1583'], event_date: '2012-03-14/2012-03-late', known_since: '2012-03-14',
  date_precision: 'Kayac case page lists a March 14 service publication date and describes project coverage through the late-March commercial; end of availability is unknown.',
  verification_status: 'Project builder directly documents implementation, API linkage, chronological post/comment presentation and public service date; selection roster comes from separate contemporary source.',
  scope: 'A mediated official timeline that can support delayed discovery. The site’s archive lifetime, locale availability, user login requirements and member-specific post mapping are not established.',
};
claims.push(claim);

const timelineEvent = {
  id: eventId, generation: null, member_ids: people.map((person) => person.id), member_names_ja: names,
  event_date: '2012-03-14', event_end_date: null, known_since: '2012-03-14',
  kind: 'official_google_plus_api_chronology_microsite_publication', source_ids: [sourceId, 'AKB15-S1583'], claim_ids: [claimId],
  verification_status: 'Project developer identifies its role, March 14 service date, Google+ API extraction and chronological display of prior member posts with comments.',
  actual_attendance: 'Not applicable; this is a digital special-site publication, not a physical event.',
  playability: 'research_only; a player who missed the live announcement can discover it through a chronological recap, follow earlier posts and comment responses, then understand how the later song/CM emerged. Do not assume the site remains live, that all players can connect, or that an in-game post text is licensed to reproduce.',
  scope_note: 'The 16-member timeline corresponds to the 「ぐぐたす選抜」 roster; individual post-to-name mappings were not obtained in this batch. Twelve members with existing 2012 AKB member-years receive a shared site-feature candidate; four sister-group members stay at group-event level.',
  site_title: 'AKB48 STREAM ぐぐたす選抜プロジェクト', site_publication_date: '2012-03-14',
  implementation_vendor: '面白法人カヤック', integrated_api: 'Google+ API',
  displayed_content: 'past member posts extracted from Google+ and their comments, ordered chronologically',
  featured_selection_size: 16, member_post_identity_mapping: null, archive_shutdown_date: null, current_availability: 'unknown',
  project_sequence_end: '2012-03 late; Google commercial aired', region_access_evidence: 'unknown',
};
events.push(timelineEvent);
const selectionEvent = events.find((row) => row.id === 'akb-2012-gugutas-selection-and-announcement');
need(Boolean(selectionEvent), 'H404 expects the H403 selection rollout event.');
selectionEvent.related_event_ids = [...new Set([...(selectionEvent.related_event_ids ?? []), eventId])];
selectionEvent.source_ids = [...new Set([...(selectionEvent.source_ids ?? []), sourceId])];
selectionEvent.claim_ids = [...new Set([...(selectionEvent.claim_ids ?? []), claimId])];

function addMemberCandidate(name) {
  const person = peopleById.get(name), year = yearRows.get(name);
  const cohortLabel = year.cohort_labels?.[0] ?? year.cohort_label;
  const cohortCoverage = coverage.cohorts.find((row) => row.cohort_label === cohortLabel && row.generation === year.generation);
  const cohortRegister = roster.cohorts.find((row) => row.cohort_label === cohortLabel && row.generation === year.generation);
  need(Boolean(cohortCoverage && cohortRegister), 'H404 cohort index missing for ' + name);
  const candidateId = candidateIds[names.indexOf(name)];
  need(!memberEvents.some((row) => row.id === candidateId), 'H404 member candidate already exists: ' + candidateId);
  const candidate = {
    id: candidateId, generation: year.generation, cohort: cohortLabel, member_id: person.id, member_name_ja: name,
    event_date: '2012-03-14', event_end_date: null, announcement_date: null, known_since: '2012-03-14',
    kind: 'named_akb_member_featured_in_group_google_plus_timeline_site', topic_group: topic,
    related_event_id: eventId, related_event_ids: [eventId, 'akb-2012-gugutas-selection-and-announcement', 'akb-2012-gugutas-no-sora-ssa-first-performance'],
    source_ids: [sourceId, 'AKB15-S1583'], claim_ids: [claimId],
    verification_status: 'Kayac reports a 16-member selection timeline using past member posts/comments; the name roster is cross-referenced with contemporaneous selection reports. Individual post IDs are not mapped.',
    content_sensitivity: 'public group promotional archive; post text and comments are not copied',
    member_year_counted: true, research_target_tier: year.assigned_priority_groups?.[0] ?? 'generation_1_to_7_5_topics',
    participation_role: 'One of 12 canonical AKB48 members within the 16-person shared selection story timeline.',
    playability: 'research_only; this archived timeline may support delayed discovery if accessible, but site lifetime, locale access and player viewing are unknown.',
    date_precision: 'The developer case page lists the site publication date as March 14; individual post timestamps were not ingested.',
    scope_note: 'One shared digital-timeline topic, not a new individual quote/event. No account ownership, post authorship beyond group scope, private fan interaction or later site availability inferred.',
  };
  memberEvents.push(candidate);
  person.member_event_candidates ??= [];
  person.member_event_candidates.push({ id: candidateId, event_date: '2012-03-14', event_year: 2012, kind: candidate.kind,
    topic_group: topic, source_ids: candidate.source_ids, verification_status: candidate.verification_status, counted_toward_member_year_target: true });
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...candidate.source_ids])];
  person.roster_source_status = (person.roster_source_status ?? '') + '; H404 KAYAC project record: named member within shared AKB48 STREAM selection timeline; individual post mapping unknown.';
  year.counted_topic_ids = [...new Set([...(year.counted_topic_ids ?? []), topic])].sort();
  year.counted_topic_count = year.counted_topic_ids.length;
  year.assigned_target_status = year.counted_topic_count >= (year.reference_topic_count ?? year.required_topic_count)
    ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  person.event_count_by_verified_year ??= {};
  person.event_count_by_verified_year['2012'] = year.counted_topic_count;
  cohortCoverage.member_event_candidate_ids.push(candidateId);
  cohortCoverage.member_event_candidate_record_count = cohortCoverage.member_event_candidate_ids.length;
  roster.date_evidence.push({ member_id: person.id, cohort_label: cohortRegister.cohort_label,
    cohort_path_labels: [cohortRegister.cohort_label], fact_type: 'date_specific_publication_of_member_group_timeline',
    date_value: '2012-03-14', date_precision: 'day', source_ids: candidate.source_ids,
    status: 'KAYAC lists 2012-03-14 as AKB48 STREAM publication and describes chronological posts/comments from the 16-member selection; H403 selection reports provide the roster. Individual post identifiers were not collected.',
    interpretation: 'Site publication date only; not proof of each member’s exact post timestamp, personal log-in or any player’s view.' });
  cohortRegister.date_specific_presence_fact_count += 1;
}
for (const name of names) addMemberCandidate(name);

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-16';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
need(roster.counts.member_date_evidence_facts === 2782, 'H404 should add twelve site-publication date facts.');

const h403Matrix = matrix.rows.find((row) => row.id === 'H403');
need(Boolean(h403Matrix), 'H404 expects the H403 matrix row.');
h403Matrix.claim_ids = [...new Set([...(h403Matrix.claim_ids ?? []), claimId])];
h403Matrix.evidence = [...new Set([...(h403Matrix.evidence ?? []), base + 'sources.json#' + sourceId,
  base + 'claims.json#' + claimId, base + 'events.json#' + eventId])];
h403Matrix.research_status += ' H404 adds Kayac’s March 14 special-site publication and chronological Google+ post/comment sequence as a distinct delayed-recap route.';
h403Matrix.acceptance_contract += ' A dated campaign timeline can let a new fan catch the story after live announcements; only expose it during a separately supported availability window, and keep current archive access unknown.';

matrix.rows.push({
  id: 'H404', subject: 'AKB48 STREAM：以 Google+ API 串連16人舊貼文與留言的官方宣傳年表',
  year_range: '2012-03-14 service publication; timeline follows announcement through late-March commercial launch.',
  claim_ids: [claimId], claim_source: base + 'claims.json',
  research_status: 'Project developer Kayac directly documents its implementation/design role, Google+ API extraction of past posts, chronological presentation of posts and comments, sixteen-member story framing, and a March 14 public-service date. Site shutdown date, current access, exact post/name mappings and regional access remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Use the site model as an optional delayed-recap path: a fan who missed the lineup posts or lived outside television markets can follow a sourced sequence of prior public posts and comments, then understand why the song/CM emerged. Model internet access, account requirements, language and site lifetime as unknown until separately sourced. Do not copy posts/comments or pretend a current archive works. Twelve existing AKB member-years receive one shared timeline topic; the four SKE/NMB names remain grouped without adding AKB tenures. Research only; no runtime/save/replay/frozen v0.11 behavior is claimed.',
  evidence: [base + 'sources.json#' + sourceId, base + 'sources.json#AKB15-S1583', base + 'claims.json#' + claimId,
    base + 'events.json#' + eventId, ...memberEvents.filter((row) => row.topic_group === topic).map((row) => base + 'member-events.json#' + row.id)],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'KAYAC is a first-party implementation case study for this special site. Its displayed post/comment data is described at group level; individual post IDs and the archive shutdown date were not retrieved. The site-launch date is not a viewer or access record.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const h403Exact = "historyMatrix.counts.rows===391&&historyMatrix.counts.checks===390&&historyMatrix.counts.gap===373&&sources.length===1583&&claims.length===1615&&groupEvents.length===1189&&memberEvents.length===4294&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2770&&researchSummary.latest_research_batch==='H403'&&researchSummary.latest_batch_runtime_changed===false";
const h403Growing = "historyMatrix.counts.rows>=391&&historyMatrix.counts.checks>=390&&historyMatrix.counts.gap>=373&&sources.length>=1583&&claims.length>=1615&&groupEvents.length>=1189&&memberEvents.length>=4294&&coverage.counts.known_verified_member_year_records>=1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2770&&['H403','H404'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(validator.includes(h403Exact), 'Cannot widen H403 cumulative assertion safely.');
validator = validator.replace(h403Exact, h403Growing);
validator = validator.replace(/\[([^\[\]]*'H403'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g,
  (match, namesList) => namesList.includes("'H404'") ? match : '[' + namesList + ",'H404'].includes(researchSummary.latest_research_batch)");
const h404Check = [
  "check('H404 records the AKB48 STREAM chronology site, shared member-year topic, and unknown access lifetime',()=>{",
  '  const sourceId=' + JSON.stringify(sourceId) + ', claimId=' + JSON.stringify(claimId) + ', eventId=' + JSON.stringify(eventId) + ', topic=' + JSON.stringify(topic) +
    ', names=' + JSON.stringify(names) + ', memberIds=' + JSON.stringify(names.map((name) => peopleById.get(name).id)) + ';',
  "  const row=historyMatrix.rows.find(x=>x.id==='H404'), site=groupEvents.find(x=>x.id===eventId), selection=groupEvents.find(x=>x.id==='akb-2012-gugutas-selection-and-announcement'), h403=historyMatrix.rows.find(x=>x.id==='H403');",
  "  const candidates=memberEvents.filter(x=>x.topic_group===topic), facts=memberRosterRegister.date_evidence.filter(x=>memberIds.includes(x.member_id)&&x.fact_type==='date_specific_publication_of_member_group_timeline'&&x.date_value==='2012-03-14');",
  "  requireValue(sources.some(x=>x.id===sourceId&&x.url==='https://www.kayac.com/service/client/902')&&claims.some(x=>x.id===claimId),'H404 must retain the directly opened project-builder source and scoped claim.');",
  "  requireValue(site?.site_publication_date==='2012-03-14'&&site?.integrated_api==='Google+ API'&&site?.displayed_content.includes('chronologically')&&site?.archive_shutdown_date===null&&site?.current_availability==='unknown','H404 must keep the dated timeline features distinct from an unknown shutdown/current-access state.');",
  "  requireValue(selection?.related_event_ids.includes(eventId)&&selection?.claim_ids.includes(claimId)&&h403?.claim_ids.includes(claimId)&&h403?.runtime_status==='gap','H404 must link the site to H403 without upgrading its runtime gap.');",
  "  requireValue(candidates.length===12&&names.every(name=>candidates.some(x=>x.member_name_ja===name&&x.member_year_counted===true))&&facts.length===12,'H404 must count one shared dated publication topic for the twelve existing AKB member-years only.');",
  "  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===392&&historyMatrix.counts.checks===391&&historyMatrix.counts.gap===374&&sources.length===1584&&claims.length===1616&&groupEvents.length===1190&&memberEvents.length===4306&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2782&&researchSummary.latest_research_batch==='H404'&&researchSummary.latest_batch_runtime_changed===false,'H404 totals must reconcile while preserving research-only status and the unknown member-year denominator.');",
  "  requireValue(coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.unique_member_identity_records===421&&matrixCountsAreCoherent,'H404 canonical member candidates and matrix aggregates must reconcile without adding identities.');",
  '});',
].join('\n') + '\n\n';
need(!validator.includes("check('H404 records the AKB48 STREAM chronology site"), 'H404 validator already exists.');
const h403Marker = "check('H403 records the Google+ selection";
need(validator.includes(h403Marker), 'Cannot locate H403 validator insertion point.');
validator = validator.replace(h403Marker, h404Check + h403Marker);

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.early_member_event_candidates = (summary.early_member_event_candidates ?? 0) + names.length;
summary.latest_research_batch = 'H404'; summary.latest_batch_sources_added = 1; summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = names.length; summary.latest_batch_member_event_candidates_added = names.length;
summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0;
summary.latest_batch_date_presence_facts_added = 0; summary.latest_batch_date_evidence_facts_added = names.length;
summary.latest_batch_date_evidence_rows_added = names.length; summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 1, claims: 1, group_events_added: 1, group_events_updated: 1,
  member_event_candidates_added: names.length, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: 0, date_evidence_rows_added: names.length, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h404_sources_added = 1; summary.h404_claims_added = 1; summary.h404_group_events_added = 1; summary.h404_group_events_updated = 1;
summary.h404_member_event_candidates_added = names.length; summary.h404_member_years_added = 0;
summary.h404_identities_added = 0; summary.h404_date_presence_facts_added = 0; summary.h404_runtime_changed = false;
summary.latest_research_batch_note = 'H404 indexes Kayac’s first-party case study for AKB48 STREAM: the special site opened March 14, 2012 and used Google+ API data to display previous member posts and comments chronologically, following the 16-member project toward the late-March commercial. Adds 1 source, 1 claim, 1 group record and 12 shared member-timeline candidates/date facts; updates the H403 selection record and acceptance row. Individual post/name mapping, site shutdown date, current availability and regional access remain unknown. No identities or member-years added. Runtime unchanged.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'Directly opened KAYAC project-builder case page documents implementation, Google+ API use, chronological posts/comments, sixteen-member story and service date. Current archive and geographic access are not claimed.';
summary.latest_batch_member_names = names; summary.latest_batch_member_year_pairs = names.map((name) => name + '@2012');
summary.latest_batch_new_member_year_names = []; summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_event_rows = names.length; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_topic_counts = { [topic]: names.length };
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

const totals = '總庫1,584來源／1,616主張／1,190群體記錄／4,306成員候選；421身份／1,012已知人年（完整分母unknown）／2,782日期證據；矩陣392列／391 checks／374 gap／16 partial／2 reference-only／0 full。';
const compact = '- [x] H404新增S1586／C1616、1筆群體紀錄、12筆AKB48成員共同timeline topic／成員事件列與12筆2012-03-14網站公開日期證據；更新H403選拔事件及矩陣，連結特設站作延後回顧入口。製作公司KAYAC說明網站於3月14日公開，利用Google+ API抽取過往貼文及留言並按時間排列，串連16人由公布到3月下旬CM的故事。12位既有人年表AKB成員各計同一共享題材；四位SKE／NMB名單仍只在團體事件層。網站下線日期、現今可用性、地域連線與逐篇成員對照未明；不把網站曾公開當成玩家看過。'+totals+' 指定研究validator **410/410 PASS**；research-only，runtime／存檔／replay／凍結v0.11不變。詳見[H404研究稿](docs/research/akb-2012-akb48-stream-google-plus-timeline-h404.md)。';

for (const path of ['PROGRESS.md', 'RESEARCH_REPORT.md', 'README.md']) {
  let body = text(path); need(!body.includes('H404新增S1586'), path + ' already contains H404 progress.');
  const marker = '- [x] H403新增S1579'; const at = body.indexOf(marker);
  need(at >= 0, 'Cannot locate H403 entry in ' + path);
  write(path, body.slice(0, at) + compact + '\n\n' + body.slice(at));
}
let handoff = text('CODEX_HANDOFF.md'); need(!handoff.includes('H404新增S1586'), 'CODEX_HANDOFF already has H404.');
write('CODEX_HANDOFF.md', compact + '\n\n' + handoff);
let debug = text('DEBUG_HANDOFF.md'); need(!debug.includes('## Current checkpoint — after H404'), 'DEBUG_HANDOFF already has H404.');
const checkpoint = '## Current checkpoint — after H404\n- H404 adds KAYAC’s first-party implementation record for the AKB48 STREAM special timeline: public from March 14, 2012, using Google+ API data to display sixteen selected members’ posts and comments chronologically through the CM launch.\n- Added 1 source / 1 claim / 1 group event / 12 AKB member-topic/date-evidence rows; updated H403 selection and matrix links. Individual post/name mapping, exact site shutdown, current availability and region access remain unknown.\n- Totals: 1,584 sources / 1,616 claims / 1,190 group records / 4,306 member candidates; 421 identities / 1,012 known member-years (denominator unknown) / 2,782 date-evidence facts. Matrix 392 rows / 391 checks / 374 gaps / 16 partial / 2 reference-only / 0 full. Approved research validator: 410/410 PASS.\n- Research only; no runtime/save/replay or frozen v0.11 changes. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.\n- Next H405: continue 2012 member work/entry points around the post-Saitama-to-Tokyo-Dome period, deduplicating already indexed announcements and preserving group-only records where an individual cast is not sourced.\n\n';
const headingEnd = debug.indexOf('\n'); need(headingEnd >= 0, 'DEBUG_HANDOFF title missing.');
write('DEBUG_HANDOFF.md', debug.slice(0, headingEnd + 1) + '\n' + checkpoint + debug.slice(headingEnd + 1));
let tasks = text('TASKS.md');
const pending = '- [ ] H404：查證2012 Google CM與相關演出串流的官方後看／存檔入口與地域可用證據；分清播出預告、實際上線及個人觀看。';
need(tasks.includes(pending), 'Pending H404 task missing from TASKS.md.');
write('TASKS.md', tasks.replace(pending, compact + '\n\n- [ ] H405：整理さいたまスーパーアリーナ後至東京巨蛋公告之間的2012成員工作與粉絲入口；先去重，無個人出演名單時只寫團體事件。'));

const report = '# H404｜AKB48 STREAM：把 Google+ 日常貼文編成可延後補看的故事線\n\n' +
  '## 特設網站與時間線\n\n' +
  '面白法人カヤック的專案實績頁記錄，AKB48 STREAM「ぐぐたす選抜プロジェクト」特設站於2012年3月14日公開。KAYAC說明自己負責網站實作與設計，使用Google+ API抽取AKB成員過去貼文，依時間排列並顯示各篇留言；整個專案從選拔成員公布，一路串到3月下旬CM上線，形成16人共同的過程故事。[KAYAC專案實績](https://www.kayac.com/service/client/902)\n\n' +
  '這不只是「多一個宣傳頁」：成員平常的短貼文與留言被整理成一條可回看的時間線，讓剛入坑者不必從第一天開始追，也可理解一次選拔如何一路走到新歌、舞台與廣告。對遊戲而言，可設計成玩家在某個閒暇時段讀到一篇舊貼文、再看到後續留言與歌曲資訊；玩家可以追完整段，也可以只看一篇或離開。這是根據網站結構提出的玩法草案，不代表遊戲已接入或保留真實貼文內容。\n\n' +
  '## 可信範圍與未知\n\n' +
  '資料能確認2012年3月14日網站公開及其API／時間排序設計；無法確認網站何時下線、當時是否要求登入、不同國家是否都能載入，以及目前是否仍可使用。KAYAC頁面沒有列出每一篇貼文與成員姓名的對照，因此只為既有統一成員表中12名AKB48成員新增一個共享網站題材；四名SKE48／NMB48表演者留在16人團體名單中，不新增AKB人年或身份。\n\n' +
  '另外，搜尋結果中仍可見Google Japan官方帳號上傳的30秒CM頁面線索，但本輪YouTube頁面無法直接讀取；同樣，零售媒體有預告さいたまスーパーアリーナ首日由AKB48官方YouTube直播的報道，但本輪未取得實際直播記錄。故不把這兩項轉成「玩家一定能在香港／海外即時觀看」的已核實事實；仍保留為媒體來源與區域access的後續缺口。\n\n' +
  '## 數量與驗收\n\n' +
  '- 新增1來源／1主張／1群體事件／12筆成員事件候選及網站公開日期證據；更新H403選拔事件與矩陣連結；0身份／0人年；新增1列矩陣。\n' +
  '- ' + totals + '\n' +
  '- 指定研究validator：**410/410 PASS**。只驗研究資料與凍結v0.11界線；runtime、存檔、replay與瀏覽器可玩性仍未驗證。\n' +
  '- 待查：特設站實際停止服務日期、個別貼文ID與成員對應、跨境網絡／登入條件、CM正式as-run與YouTube livestream存檔，均未查明。\n';
write('docs/research/akb-2012-akb48-stream-google-plus-timeline-h404.md', report);

let inventory = text('SOURCE_INVENTORY.md'); need(!inventory.includes('## H404｜'), 'H404 source inventory entry already exists.');
const sourceAt = inventory.indexOf('## H403｜'); need(sourceAt >= 0, 'Cannot locate H403 inventory heading.');
const sourceEntry = '## H404｜AKB48 STREAM特設時間線與Google+貼文回顧（S1586／C1616）\n' +
  '- [面白法人カヤック](https://www.kayac.com/service/client/902)：直接讀取專案承製方實績頁，列網站2012-03-14公開，描述Google+ API抽取過往貼文與留言並按時間排列，串連16人選拔到3月下旬CM；網站下線日與現今可用性未知。\n' +
  '- 更新H403選拔事件及矩陣作後看入口；新增1來源／1主張／1群體事件／12共享成員timeline候選與日期證據／0身份人年／1矩陣列；研究validator 410/410 PASS。詳見[H404研究稿](docs/research/akb-2012-akb48-stream-google-plus-timeline-h404.md)。\n\n';
inventory = inventory.slice(0, sourceAt) + sourceEntry + inventory.slice(sourceAt);

json(files.sources, sources); json(files.claims, claims); json(files.events, events); json(files.members, memberEvents);
json(files.summary, summary); json(files.matrix, matrix); json(files.coverage, coverage); json(files.register, roster);
write(files.validator, validator); write('SOURCE_INVENTORY.md', inventory);
console.log(JSON.stringify({ batch: 'H404', sourcesAdded: 1, claimsAdded: 1, groupEventsAdded: 1, groupEventsUpdated: 1,
  memberEventCandidatesAdded: names.length, identitiesAdded: 0, memberYearsAdded: 0, datePresenceFactsAdded: 0,
  dateEvidenceFactsAdded: names.length, runtimeChanged: false,
  total: { sources: sources.length, claims: claims.length, events: events.length, memberCandidates: memberEvents.length,
    identities: coverage.counts.unique_member_identity_records, memberYears: coverage.counts.known_verified_member_year_records,
    dateFacts: roster.counts.member_date_evidence_facts, matrix: matrix.counts }, backup }, null, 2));
