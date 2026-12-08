import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const paths = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`,
  memberEvents: `${base}/member-events.json`, coverage: `${chronology}/member-year-coverage.json`,
  roster: `${chronology}/member-roster-register.json`, matrix: 'config/qa/history-interaction-matrix.json',
  report: 'docs/research/akb-2006-first-gong-show-and-sapporo-split-h264.md',
  validator: 'scripts/validate-r15-research.mjs', summary: 'output/r15-summary.json',
};
const ids = {
  officialPost: 'AKB15-S1282', archive: 'AKB15-S1283', fanWitness: 'AKB15-S1284', sapporoNotice: 'AKB15-S1285',
  officialClaim: 'AKB15-C1287', witnessClaim: 'AKB15-C1288', sapporoClaim: 'AKB15-C1289',
  gongEvent: 'akb-2006-first-gong-show-two-sessions', sapporoEvent: 'akb-2006-aitakatta-sapporo-promotion-announced',
  topic: 'akb_2006_first_gong_show_shared_theater_event',
};
const names = ['高田彩奈','平嶋夏海','折井あゆみ','佐藤由加理','増田有華','奥真奈美','川崎希','増山加弥乃','駒谷仁美','大堀恵','佐藤夏希','今井優','星野みちる','渡邊志穂','早野薫','浦野一美'];
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const backupRoot = resolve(root, 'output/r15/backups/h264-before-apply');
const targetFiles = [paths.sources, paths.claims, paths.events, paths.memberEvents, paths.coverage, paths.roster, paths.matrix, paths.validator, paths.summary, 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'README.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
if (!existsSync(resolve(root, paths.report))) {
  mkdirSync(backupRoot, { recursive: true });
  for (const path of targetFiles) if (existsSync(resolve(root, path))) copyFileSync(resolve(root, path), resolve(backupRoot, path.replaceAll('/', '__')));
}

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const coverage = read(paths.coverage);
const roster = read(paths.roster);
const matrix = read(paths.matrix);
const summary = read(paths.summary);
const source0 = sources.length === 1284;
if (sources.some((row) => row.id === ids.officialPost)) throw new Error('H264 records already exist; inspect the current state before re-running.');
if (sources.length !== 1280 || claims.length !== 1286 || events.length !== 1029 || memberEvents.length !== 3811 || coverage.counts.known_verified_member_year_records !== 977 || roster.counts.member_date_evidence_facts !== 2500 || matrix.counts.rows !== 256 || matrix.counts.gap !== 239) {
  throw new Error(`H264 expected the H263 checkpoint; found ${sources.length}/${claims.length}/${events.length}/${memberEvents.length}, ${coverage.counts.known_verified_member_year_records} years, ${roster.counts.member_date_evidence_facts} date facts, matrix ${matrix.counts.rows}/${matrix.counts.gap}.`);
}

const sourceRows = [
  {
    id: ids.officialPost, title: 'AKB48 Official Blog「AKB48第一回ゴングショー」',
    url: 'https://ameblo.jp/akihabara48/entry-10020148519.html', published_at: '2006-11-18T12:32:35+09:00',
    publication_date_status: 'The search result exposes this timestamp; the individual official post itself returned a cache miss. The directly opened official November archive confirms the title is listed in the 2006-11 archive.',
    retrieved_at: '2026-11-06', source_level: 'A_official_blog_post_content_visible_in_search_index_not_directly_opened',
    observed_via: 'The exact official-post search result exposes its title, timestamp and full relevant text excerpt. It describes a first trial special 「ゴングショー」 in place of the usual performance, member skill acts, a prize for winners, a costume-and-audition-song penalty, entrance sweets, judges and two rounds. Direct opening of the post returned Cache miss. The official monthly archive was directly opened and lists this title, but not its body. Use the indexed excerpt as an official-source index view, not as a directly opened article.',
    content_sensitivity: 'public group-level stage activity; no private interaction inferred', rights_status: 'metadata_and_limited_paraphrase_only',
    claims: [ids.officialClaim], retrieval_status: 'official_post_index_excerpt_available; official_month_archive_directly_opened; individual_post_cache_miss',
  },
  {
    id: ids.archive, title: 'AKB48 Official Blog 2006年11月月別アーカイブ',
    url: 'https://ameblo.jp/akihabara48/archive-200611.html', published_at: null,
    publication_date_status: 'The directly opened monthly archive displays the month and article list, not an original capture or per-entry publication date.',
    retrieved_at: '2026-11-06', source_level: 'A_official_blog_month_archive_directly_opened',
    observed_via: 'Directly opened the official November 2006 archive. It lists 「AKB48第一回ゴングショー」 among 37 November articles. The archive confirms the article title and month only; the post body and exact event details were not retrievable from this archive page.',
    content_sensitivity: 'public archive metadata', rights_status: 'title_and_metadata_only', claims: [ids.officialClaim],
    retrieval_status: 'archive_opened; individual_post_body_not_present',
  },
  {
    id: ids.fanWitness, title: '墨田ペトリ堂の身辺雜記：2006-11-18「ＡＫＢ４８ゴングショー」現場日記',
    url: 'https://petri.tdiary.net/200611.html', published_at: '2006-11-18',
    publication_date_status: 'The directly opened monthly diary labels the entry 2006-11-18; no exact publication time is shown.',
    retrieved_at: '2026-11-06', source_level: 'C_contemporary_personal_fan_testimony_directly_opened',
    observed_via: 'Directly opened a contemporary fan’s 2006-11-18 diary entry reporting first-person attendance at the afternoon and evening theater shows. The author describes their own lottery/seat, snacks, acts, session difference, a radio commitment affecting one performer’s arrival, and their own response. This is one person’s testimony, not an official ticket rule, full audience record, or population-level fan reaction.',
    content_sensitivity: 'public fan testimony; attribute all opinions and access details to the author',
    rights_status: 'metadata_and_limited_paraphrase_only; no diary text mirrored', claims: [ids.witnessClaim],
    retrieval_status: 'contemporary_monthly_diary_directly_opened; single_witness_scope',
  },
  {
    id: ids.sapporoNotice, title: 'AKB48 Official Blog「札幌イベント」',
    url: 'https://ameblo.jp/akihabara48/entry-10018148250.html', published_at: null,
    publication_date_status: 'The directly opened article gives the event date but no original publication timestamp.',
    retrieved_at: '2026-11-06', source_level: 'A_official_regional_event_schedule_directly_opened',
    observed_via: 'Directly opened the official notice. It scheduled a 「会いたかった」 mini-live plus handshake at サッポロファクトリーアトリウム特設ステージ on 2006-11-18 at 15:00, and described advance purchase at listed CD shops followed by first-come distribution of handshake tickets. The page gives no participant roster, on-site stock or ticket count, application odds, after-event result, or evidence of an individual fan’s attendance.',
    content_sensitivity: 'public event schedule and purchase-linked access conditions',
    rights_status: 'metadata_and_limited_paraphrase_only', claims: [ids.sapporoClaim],
    retrieval_status: 'official_schedule_directly_opened; scheduled_only; event_completion_and_roster_unknown',
  },
];
sources.push(...sourceRows);

claims.push(
  {
    id: ids.officialClaim,
    claim: 'AKB48 Official Blog的「AKB48第一回ゴングショー」文章列在2006年11月官方月檔；文章內容目前只可由官方文章搜尋索引摘錄讀取，單篇直連本次回傳Cache miss。索引內容稱當日不是通常公演，而是首次嘗試的ゴングショー：成員展示個人技能，優勝者可得獎品，受罰者須公開甄選歌唱審查影像、穿三款服裝之一並唱甄選歌曲；入場前另有成員派發點心。索引只支持官方文章所述安排與回顧，不提供完整節目表、票務規則、全場名單或觀眾反應。',
    source_ids: [ids.officialPost, ids.archive], event_date: '2006-11-18', known_since: '2006-11-18',
    date_precision: 'The search result exposes a timestamp on 2006-11-18; the official archive directly confirms the title in the November archive. The content details remain search-index-only for this review.',
    verification_status: 'official_month_archive_title_directly_opened; official_article_content_visible_in_search_index; article_body_direct_fetch_cache_miss',
    claim_type: 'OFFICIAL_POST_INDEXED_SPECIAL_THEATER_EVENT_RECAP', module: 'THEATER_SPECIAL_FORMAT_AND_MEMBER_PUBLIC_WORK',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Do not present the search excerpt as a directly opened article body; preserve the fan diary as separately attributed testimony and do not generalize audience response.',
  },
  {
    id: ids.witnessClaim,
    claim: '一名2006-11-18現場觀眾於同日網誌記錄自己看了AKB48劇場ゴングショー昼場及夜場：選拔成員當日赴札幌宣傳的背景下，劇場安排留守成員技能表演。作者只報告自己以抽選方式入場及其座位；其文稱昼場有15名成員，夜場在浦野一美完成廣播工作後增至16名，並分別列出演出者及多項個人／小組才藝。這支持有來源點名者在一個公開團體活動的日期限定工作切片，不代表官方票務規則、完整觀眾人數、所有成員或粉絲的共同感受。',
    source_ids: [ids.fanWitness], event_date: '2006-11-18', known_since: '2006-11-18',
    date_precision: 'The diary is dated 2006-11-18 and narrates both same-day sessions; no exact session start times are stated in this testimony.',
    verification_status: 'single_contemporary_attendee_testimony_directly_opened; named_public_performance_presence_source_limited',
    claim_type: 'CONTEMPORARY_FAN_WITNESS_THEATER_EVENT_AND_NAMED_ACTS', module: 'THEATER_ACCESS_AND_SHARED_MEMBER_TOPICS',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Attribute seat, lottery and evaluative comments to one witness; do not infer universal access or opinion. Names are credited only where the diary names the performer.',
  },
  {
    id: ids.sapporoClaim,
    claim: 'AKB48官方公告安排2006-11-18 15:00於サッポロファクトリーアトリウム特設ステージ舉行《会いたかった》mini-live及握手會，並列出可購買CD以取得先着順握手券的販售店。公告沒有刊登日期、出演者名單、現場實績、各店票數、實際取得者或中選率；同日劇場活動與札幌場的逐人成員分配仍未核實。',
    source_ids: [ids.sapporoNotice], event_date: '2006-11-18', known_since: null,
    date_precision: 'The event date/time are explicit in the official schedule; the announcement publication date is not displayed.',
    verification_status: 'official_schedule_directly_opened; planned_time_location_and_first_come_rule_verified; completion_roster_and_outcomes_unknown',
    claim_type: 'OFFICIAL_SINGLE_PROMOTION_SCHEDULE_AND_ACCESS_RULE', module: 'REGIONAL_PROMOTION_AND_HANDSHAKE_ACCESS',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Do not treat a scheduled event as proof it occurred or infer named attendees, nationwide availability, equal shop stock, or ticket odds.',
  },
);

const membersByName = new Map(coverage.members.map((row) => [row.name_ja, row]));
const memberYearByName = new Map(coverage.member_years.filter((row) => row.year === 2006).map((row) => [row.name_ja, row]));
const participantRows = names.map((name) => {
  const person = membersByName.get(name);
  const year = memberYearByName.get(name);
  if (!person || !year || !person.cohort_labels.some((label) => ['1期', '2期'].includes(label))) throw new Error(`Missing sourced 2006 canonical year/cohort row for ${name}.`);
  const cohort = year.cohort_label;
  const candidate = {
    id: `akb15-member-h264-gong-${person.id.slice(-12)}`,
    generation: year.generation,
    cohort,
    member_id: person.id,
    member_name_ja: name,
    event_date: '2006-11-18',
    announcement_date: null,
    known_since: null,
    kind: 'contemporary_attendee_reported_named_gong_show_performance',
    topic_group: ids.topic,
    related_event_id: ids.gongEvent,
    source_ids: [ids.fanWitness],
    claim_ids: [ids.witnessClaim],
    verification_status: 'One contemporary attendee diary reports this named performer in the public 2006-11-18 Gong Show program; source-limited dated activity only, not a complete cast, formal accession or continuous membership interval.',
    content_sensitivity: 'public stage work and attributed fan testimony; no private interaction inferred',
    member_year_counted: true,
    research_target_tier: 'one shared group topic; research reference only, no forced individual-highlight quota',
    playability: 'research_only; player access, prior knowledge, interest and response vary; no runtime branch implemented',
    date_precision: 'Exact event day from the contemporary diary; the witness describes the matinee and evening sessions without exact start times.',
    scope_note: 'This is one shared topic for the Gong Show, not a separate individual fame event. The witness names the performer in the activity list. It adds a topic to the already verified 2006 member-year and does not add another member-year.',
  };
  return { person, year, cohort, candidate };
});

const matineeNames = ['高田彩奈','平嶋夏海','折井あゆみ','佐藤由加理','増田有華','奥真奈美','川崎希','増山加弥乃','駒谷仁美','大堀恵','佐藤夏希','今井優','星野みちる','渡邊志穂','早野薫'];
const eveningNames = [...names];
const memberIds = participantRows.map(({ person }) => person.id);
events.push({
  generation: [1, 2], member_ids: memberIds,
  id: ids.gongEvent, member_names_ja: names, event_date: '2006-11-18', known_since: null,
  kind: 'official_indexed_recap_and_contemporary_witnessed_two_session_theater_special',
  source_ids: [ids.officialPost, ids.archive, ids.fanWitness], claim_ids: [ids.officialClaim, ids.witnessClaim],
  verification_status: 'Official archive confirms the post title; official post details are visible in its search index, while a same-day attendee diary directly reports both sessions and named performers. At least one attendee witness is evidenced; total attendance and complete audience/cast remain unknown.',
  actual_attendance: 'A contemporaneous first-person diary reports the author attended the matinee and evening sessions. This does not establish total attendance or any other individual fan’s presence.',
  scope_note: 'One public group event with two sessions. The witness reports 15 named members in the matinee and 16 in the evening after 浦野一美 returned from radio work. Attach one shared topic to each explicitly named performer; do not convert the witness’s seat or opinion into official rules or population-wide response. A same-day official Sapporo schedule exists separately; the complete member allocation between locations is unknown.',
  event_sessions: [
    { session: 'matinee', member_count_reported_by_witness: 15, member_names_ja: matineeNames, reported_content: 'The witness lists individual skills and group acts, including a named comic duo; program details are paraphrased from one attendee diary.' },
    { session: 'evening', member_count_reported_by_witness: 16, member_names_ja: eveningNames, reported_content: 'The witness says 浦野一美 joined after radio work and lists individual skills and group acts; exact start time and complete official cast list are unavailable.' },
  ],
  related_event_ids: [ids.sapporoEvent],
  playability: 'research_only; a character might expect a usual stage then encounter a special skill show, choose a same-day regional CD event, skip, learn later, or value an act differently. Location, available time, interest, budget and prior knowledge can shape the route; all player scenes and outcomes remain unimplemented fiction.',
});
events.push({
  generation: null, member_ids: [], id: ids.sapporoEvent, member_names_ja: [], event_date: '2006-11-18', known_since: null,
  kind: 'official_scheduled_aitakatta_regional_minilive_and_handshake_event',
  source_ids: [ids.sapporoNotice], claim_ids: [ids.sapporoClaim],
  verification_status: 'Official schedule directly opened; date, location, planned time, mini-live/handshake format and listed-store first-come ticket rule are documented. Event completion, final roster, stock and individual attendance are unknown.',
  actual_attendance: 'No post-event report or attendee list was added in this batch. The official notice is a schedule, not completion evidence.',
  scope_note: 'This Sapporo schedule is a separate same-day event from the Tokyo theater Gong Show. One witness said selected members were away in Sapporo, but the official notice supplies no roster; do not infer who traveled or assign members to this event.',
  related_event_ids: [ids.gongEvent],
  playability: 'research_only; this scheduled route can frame regional access and first-come ticket constraints, but player knowledge, eligibility, a ticket, travel and event completion are not assumed.',
});
memberEvents.push(...participantRows.map(({ candidate }) => candidate));

for (const { person, year, cohort, candidate } of participantRows) {
  const slice = {
    valid_from: null, valid_to: null, activity_presence_at: '2006-11-18',
    interval_type: 'contemporary fan eyewitness report of named public Gong Show performance; date-specific activity presence only',
    source_ids: [ids.fanWitness],
    verification_status: 'One contemporaneous attendee diary names this person in the 2006-11-18 public theater program; no formal accession date or continuous membership inferred.',
    scope: 'This source supports one public activity date only; it does not establish complete cast, attendance at every session, formal joining/departure dates, or continuous service.',
  };
  person.source_ids = [...new Set([...(person.source_ids ?? []), ids.fanWitness])];
  person.roster_source_status = `${person.roster_source_status ?? ''}; H264 contemporary attendee diary names a 2006-11-18 Gong Show performance by this member; date-specific presence only`.replace(/^; /, '');
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2006])].sort((a, b) => a - b);
  person.membership_intervals_verified ??= [];
  if (!person.membership_intervals_verified.some((row) => row.activity_presence_at === slice.activity_presence_at && row.source_ids?.includes(ids.fanWitness))) person.membership_intervals_verified.push(slice);
  const cohortPath = person.cohort_memberships?.find((row) => row.cohort_label === cohort);
  if (!cohortPath) throw new Error(`Missing canonical cohort path ${cohort} for ${person.name_ja}.`);
  cohortPath.source_ids = [...new Set([...(cohortPath.source_ids ?? []), ids.fanWitness])];
  cohortPath.membership_years_verified = [...new Set([...(cohortPath.membership_years_verified ?? []), 2006])].sort((a, b) => a - b);
  cohortPath.membership_intervals_verified ??= [];
  if (!cohortPath.membership_intervals_verified.some((row) => row.activity_presence_at === slice.activity_presence_at && row.source_ids?.includes(ids.fanWitness))) cohortPath.membership_intervals_verified.push(slice);
  person.member_event_candidates ??= [];
  if (!person.member_event_candidates.some((row) => row.id === candidate.id)) person.member_event_candidates.push({
    id: candidate.id, event_date: candidate.event_date, event_year: 2006, kind: candidate.kind,
    topic_group: candidate.topic_group, source_ids: candidate.source_ids,
    verification_status: candidate.verification_status, counted_toward_member_year_target: true,
  });
  if (!year.counted_topic_ids.includes(ids.topic)) year.counted_topic_ids.push(ids.topic);
  year.counted_topic_count = year.counted_topic_ids.length;
  const minTopicTarget = coverage.counts.per_verified_member_year_event_target?.minimum_target ?? 2;
  year.coverage_status = year.counted_topic_count >= minTopicTarget ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_reference_target' : 'below_assigned_target_no_forced_search';
  year.target_is_mandatory = false;
  year.assignment_note = 'Reference topic targets describe research coverage only; no forced follow-up or player popup quota.';
  const cohortPaths = [...new Set([cohort])];
  if (!roster.date_evidence.some((fact) => fact.member_id === person.id && fact.fact_type === 'date_specific_public_activity_presence' && fact.date_value === '2006-11-18' && fact.source_ids.includes(ids.fanWitness))) {
    roster.date_evidence.push({
      member_id: person.id, cohort_label: cohort, cohort_path_labels: cohortPaths,
      fact_type: 'date_specific_public_activity_presence', date_value: '2006-11-18', date_precision: 'day',
      source_ids: [ids.fanWitness],
      status: 'One contemporaneous attendee diary names this member in the public Gong Show activity; date-specific activity only.',
      interpretation: 'One date only; does not establish formal accession, continuous membership, full event cast, or attendance at any other activity.',
    });
  }
}

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.counted_topic_count >= row.reference_topic_count).length;
coverage.counts.member_years_below_assigned_topic_target = coverage.counts.known_verified_member_year_records - coverage.counts.member_years_meeting_assigned_topic_target;
if (coverage.counts.verified_member_year_denominator !== null || coverage.counts.known_verified_member_year_records !== 977) throw new Error('H264 must preserve the known 977 person-year lower bound and unknown full denominator.');
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_facts_with_unresolved_provenance_refs = roster.date_evidence.filter((row) => row.unresolved_provenance_refs?.length).length;
roster.counts.unresolved_provenance_reference_count = roster.date_evidence.reduce((sum, row) => sum + (row.unresolved_provenance_refs?.length ?? 0), 0);
for (const label of ['1期', '2期']) {
  const cohortRow = roster.cohorts.find((row) => row.cohort_label === label);
  const added = participantRows.filter((row) => row.cohort === label).length;
  if (!cohortRow) throw new Error(`H264 cannot locate shared member-table path ${label}.`);
  cohortRow.date_specific_presence_fact_count += added;
}
matrix.rows.push({
  id: 'H264', subject: '2006年第一回ゴングショー與同日札幌《会いたかった》宣傳：劇場特別場、成員公開工作及地域分流',
  year_range: '2006-11-18', claim_ids: [ids.officialClaim, ids.witnessClaim, ids.sapporoClaim],
  claim_source: paths.claims,
  research_status: 'The official monthly archive directly confirms the Gong Show article title; its official post body is accessible only through a search-index excerpt after a direct cache miss. One same-day attendee diary directly records the two theater sessions and names performers. A separate official page directly lists the Sapporo mini-live/handshake schedule and first-come ticket distribution. The complete Sapporo roster, final attendance, theater ticket terms, odds and player access remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the official indexed excerpt distinct from the directly opened archive and the fan witness. Record one shared Gong Show topic, with performer/date slices only for the 16 names the diary explicitly lists. Keep the afternoon 15 / evening 16 count as that witness’s account; attribute seat, lottery and evaluations to that author. Keep the Sapporo schedule as scheduled-only: no completion, member roster, shop stock, ticket odds or player attendance inferred. No private member interaction, runtime branch, or additional person-year is established.',
  evidence: [
    `${paths.sources}#${ids.officialPost}`, `${paths.sources}#${ids.archive}`, `${paths.sources}#${ids.fanWitness}`, `${paths.sources}#${ids.sapporoNotice}`,
    `${paths.claims}#${ids.officialClaim}`, `${paths.claims}#${ids.witnessClaim}`, `${paths.claims}#${ids.sapporoClaim}`,
    `${paths.events}#${ids.gongEvent}`, `${paths.events}#${ids.sapporoEvent}`, paths.report,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds four sources, three claims, two group event rows and 16 sourced shared-topic member rows; adds 16 date-specific presence facts to already-known 2006 member-years; adds zero person-years. Research-only.',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.checks = matrix.counts.rows - matrix.counts.reference_study_only;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;

const report = [
  '# H264 — 2006年第一回ゴングショー與同日札幌宣傳分流', '',
  '## 查證結果', '',
  'AKB48 Official Blog 的2006年11月月檔直接列出文章〈AKB48第一回ゴングショー〉。單篇官方文章直連本次回傳 Cache miss；搜尋索引仍顯示文章標題、2006-11-18 12:32:35 時間戳及正文摘錄，故活動規則細節標為「官方索引可讀、原文未直讀」，不假裝已打開全文。索引摘錄說當日不是通常公演，而是首次舉辦的ゴングショー；有個人技能表演、優勝獎品、輸家公開甄選歌唱審查片段並穿指定服裝唱甄選歌曲，以及入場前派點心。',
  '',
  '一名當日觀眾的網誌直接寫出昼場與夜場兩篇現場記錄。作者自述以抽選入場、坐在下手柱外側第六列附近，並指出自己視線會受柱位遮擋；這只能說明一位觀眾的座位與視角。作者說昼場有15名留守成員，夜場在浦野一美完成廣播工作後增至16名，並點名列出表演者及才藝。這提供16位成員的同一個共享團體topic；不把技能展示拆成每人多個「名場面」，也不把作者的評價擴寫成全場反應。',
  '',
  '官方另一篇直接開啟的「札幌イベント」公告列出同日15:00在サッポロファクトリーアトリウム特設ステージ舉行《会いたかった》mini-live及握手會；公告說可在列出的唱片店購買CD，再按先着次序派握手券。它是事前安排，沒有刊出出演者、店舖庫存、活動完成報告或實際持券者。同期觀眾把劇場「留守組」與札幌宣傳聯繫起來，但不能據此補出完整出差成員名單。',
  '',
  '這兩條同日路線可研究日本國內距離、事前得知資訊、可用時段、CD購買點和劇場興趣如何影響玩家選擇。資料只支持：公告中的札幌活動安排、官方月檔中的劇場文章、以及一位觀眾的劇場親歷。兩場的官方票務與中選率、札幌名單、總觀眾數、玩家所在地與實際接觸仍未知。',
  '',
  '## 可發展的玩家遭遇（研究草稿，尚未實作）', '',
  '- **期待通常公演的人**：角色抵達劇場才發現今天換成技能秀。可留下來看、因偏好stage songs而離開，或之後從朋友／網誌才知道這場；不預設人人喜歡綜藝式才藝。',
  '- **同日地域分流**：札幌生活圈角色可能先得知同一首單曲的mini-live與握手安排；東京附近角色可能關注劇場特別場。工作、課堂、照顧時間、交通和可支配收入可改變可行性；選CD店不等於一定拿到券，現場觀眾亦不等於熟悉所有成員。',
  '- **低投入及晚入坑**：在電視／CD／朋友談話中零碎聽到新形式，當日不去、不能去或不感興趣；多年後讀到現場記錄亦可形成個人記憶，但不能把後來得知寫成當日即時選擇。',
  '- **成員軸**：16名有具名日記來源的成員各新增一筆同一 `topic_group`，用於該人2006年度題材覆蓋；不主張每人有獨立代表作或私人回應。浦野一美廣播工作及夜場加入只按作者記述標示。',
  '',
  '以上是遭遇設計提案。無隨機抽票、費用扣減、事件觸發、玩家成就或成員互動接入runtime；存檔／replay與凍結0.11均未修改。',
  '',
  '## 索引與驗收', '',
  '- 新增S1282–S1285／C1287–C1289／2個團體事件／16個共享成員題材；0新增canonical身份、0人年；已知2006成員年分母仍unknown。',
  '- 對16人各新增一筆有日期的活動存在證據，因此日期事實2,500→2,516；這只增加資料證據，沒有延伸正式加入／離隊區間。',
  '- 累計1,284來源／1,289主張／1,031團體事件／3,827成員候選／977已核人年／2,516日期事實；完整名冊與人年分母仍unknown。',
  '- History matrix 257列／256檢查／240 gap／16 partial／1 reference／0 full；指定研究validator將於本稿完成後執行。H264為research-only。',
  '',
  '## 來源', '',
  '- [AKB48 Official Blog「2006年11月月檔」](https://ameblo.jp/akihabara48/archive-200611.html)：直接確認ゴングショー文章標題及月檔位置；未包含文章正文。',
  '- [AKB48 Official Blog「AKB48第一回ゴングショー」](https://ameblo.jp/akihabara48/entry-10020148519.html)：單篇直連本次 Cache miss；官方搜尋索引可讀到正文摘錄，按索引證據層級使用。',
  '- [墨田ペトリ堂の身辺雜記（2006年11月）](https://petri.tdiary.net/200611.html)：2006-11-18當日觀眾對昼／夜場、本人座位及具名表演的第一人稱記錄。',
  '- [AKB48 Official Blog「札幌イベント」](https://ameblo.jp/akihabara48/entry-10018148250.html)：2006-11-18 15:00札幌mini-live／握手會的公告安排及先着派券規則；沒有演後實績或成員名單。',
].join('\n');
write(paths.report, report + '\n');

function replaceFirst(path, predicate, replacement) {
  const absolute = resolve(root, path);
  const original = readFileSync(absolute, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  const index = lines.findIndex(predicate);
  if (index < 0) throw new Error(`Could not find update marker in ${path}.`);
  lines[index] = replacement;
  writeFileSync(absolute, lines.join('\n').replace(/\n/g, newline), 'utf8');
}
function insertBefore(path, predicate, block) {
  const absolute = resolve(root, path);
  const original = readFileSync(absolute, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  if (lines.includes(block[0])) return;
  const index = lines.findIndex(predicate);
  if (index < 0) throw new Error(`Could not find insertion marker in ${path}.`);
  lines.splice(index, 0, ...block);
  writeFileSync(absolute, lines.join('\n').replace(/\n/g, newline), 'utf8');
}

write(paths.sources, sources); write(paths.claims, claims); write(paths.events, events);
write(paths.memberEvents, memberEvents); write(paths.coverage, coverage); write(paths.roster, roster); write(paths.matrix, matrix);

const h264 = '- [x] H264（2026-11-06）：官方月檔確認〈第一回ゴングショー〉標題，官方單篇直連Cache miss、正文僅由搜尋索引可讀；一名同期觀眾直接記下昼／夜場及16位具名表演者。另以AKB官方公告核對同日札幌15:00《会いたかった》mini-live／握手及先着派券，名單與完成未知。新增4來源／3主張／2團體事件／16共享成員題材，0人年；16筆日期存在證據令日期事實2,500→2,516。總數1,284／1,289／1,031／3,827／977；矩陣257／256／240；指定validator待執行。research-only，runtime／存檔／replay／0.11未改。詳見[H264研究稿](docs/research/akb-2006-first-gong-show-and-sapporo-split-h264.md)。';
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H263（'), [h264]);
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H263（'), [h264]);
insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- [x] H263（'), [h264]);
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 《会いたかった》年末獎項與地域成本（H263'), [
  '### 第一回ゴングショー與同日札幌宣傳分流（H264；S1282–S1285／C1287–C1289）', '',
  '- 官方11月月檔直接列〈AKB48第一回ゴングショー〉標題；單篇直連Cache miss，內容只由搜尋索引摘錄讀取。一名2006-11-18觀眾日記直接記錄昼／夜場與16位具名表演者，屬單一觀眾證言。',
  '- 官方札幌公告直讀：同日15:00於サッポロファクトリーアトリウム特設ステージ預定mini-live／握手，列購CD先着派券店舖；活動完成與成員名單unknown。',
  '- 新增4來源／3主張／2團體事件／16共享成員題材／16日期存在事實；0新人年。累計1,284來源／1,289主張／1,031團體事件／3,827成員候選／977已核人年／2,516日期事實；詳見[H264研究稿](docs/research/akb-2006-first-gong-show-and-sapporo-split-h264.md)。', '',
]);
replaceFirst('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), `最新總數：${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；49列cohort索引、${coverage.counts.known_verified_member_year_records}個已核人年、日期事實${roster.counts.member_date_evidence_facts}，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix ${matrix.counts.rows}列（${matrix.counts.checks}檢查／${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整）；research-only不等於遊戲可玩。`);
replaceFirst('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), `> 研究狀態（2026-11-06）：R15累積${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；420身份、49條路徑、${coverage.counts.known_verified_member_year_records}個已核日期／年度人年、${roster.counts.member_date_evidence_facts}筆日期事實。完整名冊及人年分母仍unknown。H239–H264續查2005–2006早期活動、地域接觸、網絡、媒體與粉絲活動入口；H264記錄首回ゴングショー及同日札幌宣傳分流。History matrix ${matrix.counts.rows}列（${matrix.counts.checks}檢查／${matrix.counts.gap}缺口／${matrix.counts.partial_mechanism}局部／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整）；指定研究validator待本批執行。H244–H264均research-only，runtime／存檔／replay／0.11未改。`);
replaceFirst('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。'), `研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H264續查早期活動、生活地域、媒體入口及參加成本；H264以官方月檔、搜尋索引、同期觀眾日記及官方札幌安排分開記錄劇場特別場與同日地方宣傳。現有${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員候選、${coverage.counts.known_verified_member_year_records}已核人年、日期事實${roster.counts.member_date_evidence_facts}；完整分母unknown。History matrix ${matrix.counts.rows}列（${matrix.counts.checks}檢查／${matrix.counts.gap}缺口／${matrix.counts.partial_mechanism}局部／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整）；H264指定研究validator待執行。H233–H264仍research-only，runtime／存檔／replay／0.11未改。詳見[H264研究稿](docs/research/akb-2006-first-gong-show-and-sapporo-split-h264.md)、[當前交接](CODEX_HANDOFF.md)。`);
replaceFirst('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：H263。**'), `- **最新批次：H264。**官方月檔確認〈第一回ゴングショー〉標題；單篇直連Cache miss、正文只由搜尋索引可讀。一名同期觀眾日記記下昼／夜場與16位具名表演者；官方札幌公告列同日15:00《会いたかった》mini-live／握手及先着派券。新增4來源／3主張／2群體事件／16共享成員題材／16日期事實／0人年。總數${sources.length}／${claims.length}／${events.length}／${memberEvents.length}／${coverage.counts.known_verified_member_year_records}／${roster.counts.member_date_evidence_facts}；矩陣${matrix.counts.rows}／${matrix.counts.checks}／${matrix.counts.gap}。research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2006-first-gong-show-and-sapporo-split-h264.md.`);
replaceFirst('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), `- **目前索引總數：**${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；420身份、49條路徑、${coverage.counts.known_verified_member_year_records}個已核日期／年度存在人年及${roster.counts.member_date_evidence_facts}筆日期事實；完整名冊與人年分母unknown.`);
replaceFirst('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：'), '- **下一步**：繼續查2006年秋冬粉絲接觸與成員公開工作，優先找原始活動規則／演後完成證據／具名公開內容；將官方公告、索引可讀內容、現場觀眾記憶和玩家可及性分開。對同日多地行程先查官方完成名單，名單未知時不要猜分流。');
replaceFirst('DEBUG_HANDOFF.md', (line) => line.startsWith('- H263目前總數'), `- H264目前總數${sources.length}／${claims.length}／${events.length}／${memberEvents.length}／${coverage.counts.known_verified_member_year_records}；日期事實${roster.counts.member_date_evidence_facts}，完整分母unknown；矩陣${matrix.counts.rows}列／${matrix.counts.checks}檢查／${matrix.counts.gap}缺口／${matrix.counts.partial_mechanism}局部／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整。指定研究validator待執行；runtime未改.`);
replaceFirst('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), `- 目前來源累計${sources.length}、主張${claims.length}；群體事件${events.length}、成員候選${memberEvents.length}、已核人年${coverage.counts.known_verified_member_year_records}；日期事實${roster.counts.member_date_evidence_facts}。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H264指定研究validator待執行。`);
replaceFirst('PROGRESS.md', (line) => line.startsWith('- **史料庫**：'), `- **史料庫**：${sources.length}來源／${claims.length}主張／${events.length}團體事件／${memberEvents.length}成員事件候選。這些是來源支持的研究記錄，不能當成${events.length}個已寫好的互動事件；全期事件母數unknown。`);
replaceFirst('PROGRESS.md', (line) => line.startsWith('- **可玩性**：R15摘要列'), `- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為${matrix.counts.fully_verified_contracts}個完整、${matrix.counts.partial_mechanism}個局部、${matrix.counts.gap}個缺口。H260–H264新增史料／入口研究，沒有接入runtime、觸發條件、選項、成本或存檔。`);
const h264Start = '## Latest working batch';
const h264End = '## Session handoff template';
const progressLines = readFileSync(resolve(root, 'PROGRESS.md'), 'utf8').replace(/\r\n/g, '\n').split('\n');
const latestStart = progressLines.findIndex((line) => line === h264Start);
const latestEnd = progressLines.findIndex((line, index) => index > latestStart && line === h264End);
if (latestStart < 0 || latestEnd < 0) throw new Error('Could not locate PROGRESS latest-batch section.');
progressLines.splice(latestStart, latestEnd - latestStart, ...[
  h264Start, '',
  '- Batch: H264 — 2006年第一回ゴングショー與同日札幌宣傳分流。',
  '- 已核實：官方月檔直接確認劇場文章標題；單篇官方正文直連Cache miss，內容只以搜尋索引摘要使用。一名同期觀眾網誌直讀記錄兩場與具名表演。官方札幌公告直讀，列11月18日15:00場地、mini-live／握手格式及購CD先着派券條件；未證活動完成或成員名單。',
  '- 索引：新增4來源／3主張／2群體事件／16共享成員題材／16日期存在事實，0新人年；總數1,284／1,289／1,031／3,827／977／2,516，完整分母unknown。',
  '- 驗收：矩陣257列／256檢查／240缺口／16局部／1參考／0完整。只執行指定R15 research validator；research-only，無runtime／存檔／replay／0.11變更。',
  '- 缺漏：ゴングショー完整cast與正式票務／中選率、札幌公告刊登日及演後報告／成員名單／各店派券量、玩家實際接觸均unknown。',
  '- Runtime/save/replay/0.11：不變。', '',
]);
writeFileSync(resolve(root, 'PROGRESS.md'), progressLines.join('\n'), 'utf8');

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null; summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest = 'H264 adds the 2006 first Gong Show as one shared theater topic based on an official archive title, an official search-index excerpt, and one same-day attendee diary; a separately opened official Sapporo notice documents a same-day scheduled mini-live/handshake and first-come ticket rule. Adds 4 sources, 3 claims, 2 group rows, 16 sourced member-topic rows and 16 date-specific presence facts; adds 0 member-years. Direct post body, complete casts, ticket odds, Sapporo completion/roster and player access remain unknown. Research-only; runtime/save/replay/frozen 0.11 unchanged.';
summary.latest_batch = summary.latest;
summary.research_validation_passed = null; summary.research_validation_failed = null;
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: memberEvents.length, history_matrix_checks: matrix.counts.checks,
  history_matrix_gap: matrix.counts.gap, member_years_verified: coverage.counts.known_verified_member_year_records,
});
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null, latest_batch_member_event_rows: 16, latest_batch_new_member_years: 0,
  latest_batch_sources_added: 4, latest_batch_claims_added: 3, latest_batch_group_events_added: 2,
  latest_batch_member_event_rows_promoted: 16, latest_batch_completed_member_topics: 1,
  latest_batch_member_names: names, latest_batch_member_year_pairs: names.map((name) => `${name}@2006`),
});
write(paths.summary, summary);

const validatorPath = resolve(root, paths.validator);
let validator = readFileSync(validatorPath, 'utf8');
if (validator.includes("check('H264 preserves the official-index, witness and regional-schedule boundaries'")) throw new Error('H264 validator check already exists; inspect before re-running.');
const marker = "check('H263 preserves year-end award capacities and regional-cost limits', () => {";
const at = validator.indexOf(marker);
if (at < 0) throw new Error('Could not locate H263 validator insertion marker.');
const block = [
  "check('H264 preserves the official-index, witness and regional-schedule boundaries', () => {",
  "  const official = sources.find((row) => row.id === 'AKB15-S1282');",
  "  const archive = sources.find((row) => row.id === 'AKB15-S1283');",
  "  const witness = sources.find((row) => row.id === 'AKB15-S1284');",
  "  const sapporoSource = sources.find((row) => row.id === 'AKB15-S1285');",
  "  const officialClaim = claims.find((row) => row.id === 'AKB15-C1287');",
  "  const witnessClaim = claims.find((row) => row.id === 'AKB15-C1288');",
  "  const sapporoClaim = claims.find((row) => row.id === 'AKB15-C1289');",
  "  const gong = groupEvents.find((row) => row.id === 'akb-2006-first-gong-show-two-sessions');",
  "  const sapporoEvent = groupEvents.find((row) => row.id === 'akb-2006-aitakatta-sapporo-promotion-announced');",
  "  const names = ['高田彩奈','平嶋夏海','折井あゆみ','佐藤由加理','増田有華','奥真奈美','川崎希','増山加弥乃','駒谷仁美','大堀恵','佐藤夏希','今井優','星野みちる','渡邊志穂','早野薫','浦野一美'];",
  "  const rows = memberEvents.filter((row) => row.topic_group === 'akb_2006_first_gong_show_shared_theater_event');",
  "  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H264');",
  "  const report = readFileSync(resolve(root, 'docs/research/akb-2006-first-gong-show-and-sapporo-split-h264.md'), 'utf8');",
  "  const dateFacts = memberRosterRegister.date_evidence.filter((row) => row.date_value === '2006-11-18' && row.source_ids.includes('AKB15-S1284') && names.includes(coverageRaw.members.find((member) => member.id === row.member_id)?.name_ja));",
  "  requireValue(official?.retrieval_status.includes('cache_miss') && official?.observed_via.includes('search result') && archive?.observed_via.includes('title and month only'), 'H264 must not present the official search excerpt as a directly opened article body');",
  "  requireValue(witness?.source_level.includes('fan_testimony') && witness?.observed_via.includes('one person') && officialClaim?.event_date === '2006-11-18' && officialClaim.verification_status.includes('cache_miss'), 'H264 must keep official-index content and a single eyewitness in distinct evidence classes');",
  "  requireValue(witnessClaim?.source_ids.join('|') === 'AKB15-S1284' && witnessClaim.claim.includes('15名') && witnessClaim.claim.includes('16名') && witnessClaim.claim.includes('不代表官方票務規則'), 'H264 must preserve the attendee scope and session distinction');",
  "  requireValue(sapporoSource?.retrieval_status.includes('scheduled_only') && sapporoClaim?.event_date === '2006-11-18' && sapporoClaim.claim.includes('先着順') && sapporoClaim.claim.includes('出演者名單'), 'H264 must keep the official Sapporo notice as schedule-only and roster-limited');",
  "  requireValue(gong?.member_ids.length === 16 && gong?.event_sessions[0].member_count_reported_by_witness === 15 && gong?.event_sessions[1].member_count_reported_by_witness === 16 && gong?.playability.startsWith('research_only'), 'H264 must keep two sessions, witness-attributed counts and research-only status');",
  "  requireValue(sapporoEvent?.member_ids.length === 0 && sapporoEvent?.actual_attendance.includes('No post-event report') && sapporoEvent?.related_event_ids.includes('akb-2006-first-gong-show-two-sessions'), 'H264 must keep Sapporo member roster and event completion unknown');",
  "  requireValue(rows.length === 16 && names.every((name) => rows.some((row) => row.member_name_ja === name && row.member_year_counted === true && row.source_ids.includes('AKB15-S1284'))) && dateFacts.length === 16, 'H264 must create one sourced shared topic/date slice per named witness performer');",
  "  requireValue(rows.every((row) => coverageRaw.member_years.some((year) => year.member_id === row.member_id && year.year === 2006 && year.counted_topic_ids.includes('akb_2006_first_gong_show_shared_theater_event'))), 'H264 must attach topics to existing 2006 member-years, not create duplicate years');",
  "  requireValue(matrixRow?.runtime_status === 'gap' && matrixRow.runtime_verified === false && !matrixRow.partial_mechanism_verified && report.includes('尚未實作') && report.includes('Cache miss'), 'H264 matrix and report must preserve unimplemented and retrieval limitations');",
  "  requireValue(sources.length === 1284 && claims.length === 1289 && groupEvents.length === 1031 && memberEvents.length === 3827 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2516 && historyMatrix.counts.rows === 257 && historyMatrix.counts.checks === 256 && historyMatrix.counts.gap === 240, 'H264 totals must add shared topics and date evidence without closing the member-year denominator');",
  "});",
  "",
].join('\n');
validator = validator.slice(0, at) + block + validator.slice(at);
writeFileSync(validatorPath, validator, 'utf8');

const sync = spawnSync(process.execPath, [resolve(root, 'scripts/sync-r15-live-validator-assertions.mjs')], { cwd: root, encoding: 'utf8', windowsHide: true });
process.stdout.write(sync.stdout || ''); process.stderr.write(sync.stderr || '');
if (sync.status !== 0) throw new Error('R15 live validator assertion synchronization failed.');
const validation = spawnSync(process.execPath, [validatorPath], { cwd: root, encoding: 'utf8', windowsHide: true, maxBuffer: 20 * 1024 * 1024 });
process.stderr.write(validation.stderr || '');
if (validation.stdout) {
  const result = JSON.parse(validation.stdout);
  summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: result.failed === 0 ? 'PASS' : 'FAIL', passed: result.passed, failed: result.failed, artifact: 'output/r15/research-validation.json' };
  summary.research_validation_passed = result.passed; summary.research_validation_failed = result.failed;
  write(paths.summary, summary);
  console.log(JSON.stringify({ batch: 'H264 finalized', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_years_added: 0, date_facts: roster.counts.member_date_evidence_facts, matrix: matrix.counts, validation: `${result.passed}/${result.passed + result.failed}`, failures: result.checks.filter((row) => row.status === 'FAIL') }, null, 2));
}
if (validation.status !== 0) throw new Error('R15 research validator failed. Inspect output/r15/research-validation.json.');
if (source0) throw new Error('Unexpected H264 source checkpoint state.');
