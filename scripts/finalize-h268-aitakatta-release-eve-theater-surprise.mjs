import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const paths = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`, memberEvents: `${base}/member-events.json`,
  coverage: `${chronology}/member-year-coverage.json`, roster: `${chronology}/member-roster-register.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  report: 'docs/research/akb-2006-aitakatta-release-eve-theater-surprise-h268.md',
};
const ids = {
  source: 'AKB15-S1292', cafeClaim: 'AKB15-C1297', ticketClaim: 'AKB15-C1298', afterShowClaim: 'AKB15-C1299', takadaClaim: 'AKB15-C1300',
  event: 'akb-2006-aitakatta-release-eve-team-k-performance-and-cd-handshake',
  sharedTopic: 'akb_2006_aitakatta_release_eve_team_k_show_and_cd_handshake',
  takadaTopic: 'akb_2006_takada_ayana_36_64_wordplay_mc',
};
const names = ['秋元才加','今井優','梅田彩佳','大島優子','大堀恵','奥真奈美','小野恵令奈','河西智美','小林香菜','佐藤夏希','高田彩奈','野呂佳代','早野薫','増田有華','松原夏海','宮澤佐江'];
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = readJson(paths.sources); const claims = readJson(paths.claims); const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents); const coverage = readJson(paths.coverage); const roster = readJson(paths.roster);
const matrix = readJson(paths.matrix); const summary = readJson(paths.summary);
if (sources.some((row) => row.id === ids.source) || events.some((row) => row.id === ids.event)) throw new Error('H268 already exists; inspect current state before rerunning.');
if (sources.length !== 1290 || claims.length !== 1296 || events.length !== 1034 || memberEvents.length !== 3827 || coverage.counts.known_verified_member_year_records !== 977 || roster.counts.member_date_evidence_facts !== 2516 || matrix.counts.rows !== 260 || matrix.counts.gap !== 243) throw new Error('H268 expected the H267 checkpoint; current counts differ.');

const backup = resolve(root, 'output/r15/backups/h268-before-apply'); mkdirSync(backup, { recursive: true });
const targetFiles = [paths.sources, paths.claims, paths.events, paths.memberEvents, paths.coverage, paths.roster, paths.matrix, paths.summary, paths.report, 'scripts/validate-r15-research.mjs', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'README.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
for (const path of targetFiles) if (existsSync(resolve(root, path))) copyFileSync(resolve(root, path), resolve(backup, path.replaceAll('/', '__')));

sources.push({
  id: ids.source, title: 'AKB48＠メモリスト「会いたかった発売日前日サプライズ（10/24 チームＫ公演）」',
  url: 'https://akb48.blog.fc2.com/blog-entry-294.html', published_at: '2006-10-24T23:42:00+09:00',
  publication_date_status: 'The directly opened post is timestamped 2006/10/24 23:42 and gives a same-night first-person account.',
  retrieved_at: '2026-11-06', source_level: 'C_contemporary_attendee_diary_directly_opened',
  observed_via: 'Directly opened the contemporaneous diary. The author reports hearing at 17:20 about a cafe-side CD-sale/handshake surprise, going to the theater, obtaining ticket 160 which the author says was the last general ticket, seeing an announced correction after a 230-number ball was missing, and attending a 16-member Team K performance. The author describes a post-show CD sale at which staff handled sales and members shook hands; the report says middle-school members left at 21:00. The author also describes one MC by 高田彩奈 involving a 36/64 crying/laughing wordplay. These are one attendee’s account, not official rules, a verbatim transcript, a complete population record, or evidence of private member feelings.',
  content_sensitivity: 'Public group performance and attributed attendee testimony; no private interaction inferred.',
  rights_status: 'Metadata_and_limited_factual_paraphrase_only_no_diary_text_mirrored',
  claims: [ids.cafeClaim, ids.ticketClaim, ids.afterShowClaim, ids.takadaClaim],
  retrieval_status: 'contemporary_attendee_diary_directly_opened; single_witness; public_member_MC_paraphrased_not_quoted',
});

claims.push(
  {
    id: ids.cafeClaim,
    claim: '一名2006-10-24現場觀眾在當晚日記寫道，自己約17:20收到消息後趕往劇場咖啡區，見到發售日前夕的CD即賣及購買者握手；作者記錄現場成員輪換。這是作者當日所見及其入場路線，不推定每位粉絲都收到消息、各時段完整成員或普遍參加規則。',
    source_ids: [ids.source], event_date: '2006-10-24', known_since: '2006-10-24', valid_from: '2006-10-24', valid_to: '2006-10-24',
    date_precision: 'Directly opened same-night diary; 17:20 is when the author says they received a message, not a verified start time.',
    verification_status: 'single_contemporary_attendee_diary_directly_opened_personal_cafe_route',
    claim_type: '2006_AITAKATTA_RELEASE_EVE_CAFE_CD_SALE_HANDSHAKE_WITNESS', module: 'THEATER_CAFE_AND_RELEASE_EVE_FAN_ACCESS',
    sensitivity: 'normal', content_sensitivity: 'Public personal event account.', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep the 17:20 notification and member rotation attributed to one author; do not invent an official announcement or complete roster for the cafe surprise.',
  },
  {
    id: ids.ticketClaim,
    claim: '同一現場觀眾報告自己參加Team K公演並取得一般票160號，作者稱這是當日最後一張一般票；作者另記錄抽選球曾缺少230號段，公演前工作人員向觀眾說明補救座位安排。文章列出當晚16名出演者。票號、售罄時點、抽選事故和補救方式均限於單一作者的當日記錄，不能推成每場售票或抽選規則。',
    source_ids: [ids.source], event_date: '2006-10-24', known_since: '2006-10-24', valid_from: '2006-10-24', valid_to: '2006-10-24',
    date_precision: 'Directly opened same-day diary dated 2006-10-24; no additional independent ticketing record found in this batch.',
    verification_status: 'single_contemporary_attendee_diary_names_16_cast_and_personal_ticket_outcome',
    claim_type: '2006_TEAM_K_RELEASE_EVE_PUBLIC_PERFORMANCE_AND_SINGLE_TICKET_OUTCOME', module: 'TEAM_STAGE_AND_THEATER_TICKET_ACCESS',
    sensitivity: 'normal', content_sensitivity: 'Public performance and ticketing anecdote.', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Treat the sixteen names as the witness’s reported cast for this night; attribute ticket 160, the missing number range, and the seat response to the same author.',
  },
  {
    id: ids.afterShowClaim,
    claim: '觀眾當晚報告公演後有《会いたかった》CD即賣與握手：由工作人員負責出售，作者稱參加者可與當時在場成員逐一握手；文章亦稱中學生年齡的成員於21:00離開，之後改由較年長成員繼續。此為該晚一位觀眾的具體紀錄，不當成後續活動的固定規則或官方法定時限說明。',
    source_ids: [ids.source], event_date: '2006-10-24', known_since: '2006-10-24', valid_from: '2006-10-24', valid_to: '2006-10-24',
    date_precision: 'Same-night attendee report; the 21:00 transition is stated by the witness, not an official policy document.',
    verification_status: 'single_contemporary_attendee_report_of_post_show_sale_and_handshake',
    claim_type: '2006_POST_SHOW_CD_SALE_HANDSHAKE_AND_REPORTED_MEMBER_TIME_WINDOW', module: 'FAN_ACCESS_AND_EVENT_TIME_WINDOWS',
    sensitivity: 'normal', content_sensitivity: 'Public event operations; no private member response inferred.', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not generalize this event’s post-show availability or age-based member rotation to other dates or venues.',
  },
  {
    id: ids.takadaClaim,
    claim: '該晚觀眾把高田彩奈的一段公開MC記為一個以「哭」與「笑」的擬聲詞拆解36與64、合計100的文字遊戲；作者稱高田在講述時數度重說。這是單一現場觀眾的同日轉述和反應，不是官方逐字稿或普遍評價；遊戲內容只保留經轉述的梗概，不冒充逐字名言。',
    source_ids: [ids.source], event_date: '2006-10-24', known_since: '2006-10-24', valid_from: '2006-10-24', valid_to: '2006-10-24',
    date_precision: 'Contemporary attendee entry dated 2006-10-24; exact spoken wording is not independently transcribed.',
    verification_status: 'single_contemporary_attendee_paraphrase_of_public_member_MC_no_official_transcript',
    claim_type: '2006_TAKADA_AYANA_PUBLIC_MC_WORDPLAY_SINGLE_WITNESS', module: 'MEMBER_PUBLIC_STAGE_WORK_AND_FAN_MEMORY',
    sensitivity: 'normal', content_sensitivity: 'Public stage anecdote; paraphrased, not presented as a verified quote.', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Retain as one attendee’s paraphrase of a public MC; do not attribute a private relationship, audience-wide reaction or exact authenticated quotation.',
  },
);

const membersByName = new Map(coverage.members.map((row) => [row.name_ja, row]));
const memberYearByName = new Map(coverage.member_years.filter((row) => row.year === 2006).map((row) => [row.name_ja, row]));
const participants = names.map((name) => {
  const person = membersByName.get(name); const year = memberYearByName.get(name);
  if (!person || !year || year.cohort_label !== '2期' || !person.cohort_labels.includes('2期')) throw new Error(`Missing verified 2006/2期 identity-year for ${name}.`);
  const candidate = {
    id: `akb15-member-h268-team-k-release-eve-${person.id.slice(-12)}`,
    generation: year.generation, cohort: year.cohort_label, member_id: person.id, member_name_ja: name,
    event_date: '2006-10-24', announcement_date: null, known_since: '2006-10-24',
    kind: 'contemporary_attendee_reported_named_team_k_performer_release_eve', topic_group: ids.sharedTopic,
    related_event_id: ids.event, source_ids: [ids.source], claim_ids: [ids.ticketClaim],
    verification_status: 'One contemporary attendee’s directly opened report lists this person among the 16 Team K performers that night; date-specific public activity only.',
    content_sensitivity: 'public stage work and attributed fan testimony; no private interaction inferred',
    member_year_counted: true, research_target_tier: 'one shared group topic; research reference only, no forced individual-highlight quota',
    playability: 'research_only; player access, prior knowledge, time, interest and response vary; no runtime branch implemented',
    date_precision: 'The attendee diary is dated 2006-10-24 and lists the same-night performers.',
    scope_note: 'One shared release-eve group topic for the 16 named Team K performers. The source does not establish an individual relationship, separate personal fame event or formal membership interval.',
  };
  return { person, year, cohort: year.cohort_label, candidate };
});
const takada = participants.find((row) => row.person.name_ja === '高田彩奈');
const takadaCandidate = {
  id: 'akb15-member-h268-takada-36-64-mc', generation: takada.year.generation, cohort: takada.cohort,
  member_id: takada.person.id, member_name_ja: '高田彩奈', event_date: '2006-10-24', announcement_date: null, known_since: '2006-10-24',
  kind: 'single_attendee_paraphrased_named_member_public_MC', topic_group: ids.takadaTopic, related_event_id: ids.event,
  source_ids: [ids.source], claim_ids: [ids.takadaClaim],
  verification_status: 'A same-night attendee diary attributes a 36/64 crying/laughing wordplay to 高田彩奈; the anecdote is paraphrased and no official transcript was located.',
  content_sensitivity: 'public stage anecdote; attributed to one witness and not an exact quote', member_year_counted: true,
  research_target_tier: 'one independently sourced public MC topic; research reference only',
  playability: 'research_only; a player could hear the joke in person or encounter it later in a fan report; neither access nor reaction is fixed.',
  date_precision: 'Same-night diary dated 2006-10-24.',
  scope_note: 'This is one source-limited member topic attached to the group event, separate from the shared attendance topic. The wording is paraphrased; no exact quotation or private interaction is asserted.',
};

const memberIds = participants.map(({ person }) => person.id);
events.push({
  generation: [2], member_ids: memberIds, id: ids.event, member_names_ja: names, event_date: '2006-10-24', known_since: '2006-10-24',
  kind: 'contemporary_witnessed_team_k_release_eve_performance_cafe_sale_and_post_show_handshake',
  source_ids: [ids.source], claim_ids: [ids.cafeClaim, ids.ticketClaim, ids.afterShowClaim, ids.takadaClaim],
  verification_status: 'One directly opened same-night attendee diary reports the release-eve cafe surprise, the Team K theater performance, sixteen named performers, the author’s ticket outcome and a post-show CD sale/handshake. It is a single witness, not an official event transcript, attendance count or universal access rule.',
  actual_attendance: 'One author reports attending the Team K performance and both the pre-show and post-show CD/handshake moments. No total crowd or other fan’s participation is inferred.',
  scope_note: 'The diary gives a layered release-eve route: the author heard about the cafe surprise at 17:20, saw CD sales/handshakes with changing member availability, attended a performance reported as sixteen-person, and describes a staff-run CD table with member handshakes after the show. Ticket 160, the missing 230-number ball range and seating remedy, and the 21:00 member rotation are the author’s account. The same source paraphrases one public MC by 高田彩奈. Do not generalize ticket odds, event rules, lineup beyond the list, member feelings or the exact quote.',
  status_timeline: [
    { date: '2006-10-24', status: 'pre_show_cafe_surprise_reported', detail: 'One attendee says a 17:20 message led them to a cafe-side CD sale and handshake area before the Team K show; member availability rotated.', source_ids: [ids.source] },
    { date: '2006-10-24', status: 'team_k_performance_and_ticket_anecdote', detail: 'The witness reports a 16-member performance, a personal ticket 160 and a correction after a number range was missing.', source_ids: [ids.source] },
    { date: '2006-10-24', status: 'post_show_cd_sale_and_handshake_reported', detail: 'The witness says staff sold CDs after the show and members shook hands; the report describes a 21:00 age-based change in who remained.', source_ids: [ids.source] },
  ],
  related_event_ids: ['akb-major-debut-aitakatta', 'akb-2006-first-gong-show-two-sessions'],
  playability: 'research_only; a fictional fan might miss the late cafe message while studying or working, catch only the regular Team K performance, or stay after the show for the staff-run CD table and group handshake if the actual event rules allow. Ticket availability, travel, time, budget, school/work, age-appropriate venue conditions and prior knowledge can shape the route. A player may also decline the purchase, skip, or hear the MC later from a report. These are design possibilities, not implemented triggers, guaranteed access, member affection or outcomes.',
});

memberEvents.push(...participants.map(({ candidate }) => candidate), takadaCandidate);
for (const { person, year, cohort, candidate } of participants) {
  const slice = {
    valid_from: null, valid_to: null, activity_presence_at: '2006-10-24',
    interval_type: 'contemporary attendee diary naming this member in the Team K performance; date-specific public activity presence only',
    source_ids: [ids.source],
    verification_status: 'The same-night diary lists this person among the sixteen performers; no formal join date or continuous interval is inferred.',
    scope: 'One public activity date only; does not establish every-stage attendance, formal accession/departure or any separate private interaction.',
  };
  person.source_ids = [...new Set([...(person.source_ids ?? []), ids.source])];
  person.roster_source_status = `${person.roster_source_status ?? ''}; H268 same-night attendee diary names a 2006-10-24 Team K performer; date-specific presence only`.replace(/^; /, '');
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2006])].sort((a, b) => a - b);
  person.membership_intervals_verified ??= [];
  if (!person.membership_intervals_verified.some((row) => row.activity_presence_at === '2006-10-24' && row.source_ids?.includes(ids.source))) person.membership_intervals_verified.push(slice);
  const cohortPath = person.cohort_memberships?.find((row) => row.cohort_label === cohort);
  if (!cohortPath) throw new Error(`Missing 2期 cohort path for ${person.name_ja}.`);
  cohortPath.source_ids = [...new Set([...(cohortPath.source_ids ?? []), ids.source])];
  cohortPath.membership_years_verified = [...new Set([...(cohortPath.membership_years_verified ?? []), 2006])].sort((a, b) => a - b);
  cohortPath.membership_intervals_verified ??= [];
  if (!cohortPath.membership_intervals_verified.some((row) => row.activity_presence_at === '2006-10-24' && row.source_ids?.includes(ids.source))) cohortPath.membership_intervals_verified.push(slice);
  person.member_event_candidates ??= [];
  if (!person.member_event_candidates.some((row) => row.id === candidate.id)) person.member_event_candidates.push({
    id: candidate.id, event_date: candidate.event_date, event_year: 2006, kind: candidate.kind, topic_group: candidate.topic_group,
    source_ids: candidate.source_ids, verification_status: candidate.verification_status, counted_toward_member_year_target: true,
  });
  if (!year.counted_topic_ids.includes(ids.sharedTopic)) year.counted_topic_ids.push(ids.sharedTopic);
  if (person.id === takada.person.id && !year.counted_topic_ids.includes(ids.takadaTopic)) year.counted_topic_ids.push(ids.takadaTopic);
  year.counted_topic_count = year.counted_topic_ids.length;
  const minimum = coverage.counts.per_verified_member_year_event_target?.minimum_target ?? 2;
  year.coverage_status = year.counted_topic_count >= minimum ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.reference_topic_count ? 'meets_reference_target' : 'below_assigned_target_no_forced_search';
  year.target_is_mandatory = false; year.assignment_note = 'Reference topic targets describe research coverage only; no forced follow-up or player popup quota.';
  const cohortPathLabels = [...new Set([cohort])];
  if (!roster.date_evidence.some((fact) => fact.member_id === person.id && fact.fact_type === 'date_specific_public_activity_presence' && fact.date_value === '2006-10-24' && fact.source_ids.includes(ids.source))) {
    roster.date_evidence.push({
      member_id: person.id, cohort_label: cohort, cohort_path_labels: cohortPathLabels,
      fact_type: 'date_specific_public_activity_presence', date_value: '2006-10-24', date_precision: 'day', source_ids: [ids.source],
      status: 'One same-night attendee diary names the person as a Team K performer on 2006-10-24; date-specific public activity only.',
      interpretation: 'One date only; no formal accession, complete membership interval or private interaction is inferred.',
    });
  }
}
takada.person.member_event_candidates ??= [];
if (!takada.person.member_event_candidates.some((row) => row.id === takadaCandidate.id)) takada.person.member_event_candidates.push({
  id: takadaCandidate.id, event_date: takadaCandidate.event_date, event_year: 2006, kind: takadaCandidate.kind,
  topic_group: takadaCandidate.topic_group, source_ids: takadaCandidate.source_ids,
  verification_status: takadaCandidate.verification_status, counted_toward_member_year_target: true,
});

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.counted_topic_count >= row.reference_topic_count).length;
coverage.counts.member_years_below_assigned_topic_target = coverage.counts.known_verified_member_year_records - coverage.counts.member_years_meeting_assigned_topic_target;
if (coverage.counts.verified_member_year_denominator !== null || coverage.counts.known_verified_member_year_records !== 977) throw new Error('H268 must preserve the 977 verified presence-year lower bound and unknown denominator.');
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_facts_with_unresolved_provenance_refs = roster.date_evidence.filter((row) => row.unresolved_provenance_refs?.length).length;
roster.counts.unresolved_provenance_reference_count = roster.date_evidence.reduce((sum, row) => sum + (row.unresolved_provenance_refs?.length ?? 0), 0);
const cohort = roster.cohorts.find((row) => row.cohort_label === '2期');
if (!cohort) throw new Error('H268 cannot locate shared member-table path 2期.');
cohort.date_specific_presence_fact_count += names.length;

matrix.rows.push({
  id: 'H268', subject: '2006年《会いたかった》發售前夕Team K劇場：咖啡區即興握手、抽票與公演後CD即賣',
  year_range: '2006-10-24', claim_ids: [ids.cafeClaim, ids.ticketClaim, ids.afterShowClaim, ids.takadaClaim], claim_source: paths.claims,
  research_status: 'A directly opened same-night attendee diary describes the pre-show cafe-side CD/handshake surprise, a Team K performance listing sixteen named performers, the author’s ticket outcome, a staff-run post-show CD sale/handshake and one paraphrased MC by 高田彩奈. All access, timing, crowd and reaction details are single-witness evidence; no official event transcript or universal rule is available.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Add one shared 2006-10-24 public-work topic to each of the sixteen named 2期 performers and one separately sourced public-MC topic for 高田彩奈. Attribute the surprise notice, ticket 160, missing number ball, seating fix, 21:00 transition and audience reactions to the single diary author. Paraphrase the MC rather than presenting exact dialogue. Do not infer personal member affection, attendance totals, lottery odds, general ticket rules, or repeat availability. Keep time/budget/work choices as research-only; no runtime branch or save behavior is added.',
  evidence: [paths.sources + '#' + ids.source, paths.claims + '#' + ids.cafeClaim, paths.claims + '#' + ids.ticketClaim, paths.claims + '#' + ids.afterShowClaim, paths.claims + '#' + ids.takadaClaim, paths.events + '#' + ids.event, paths.report],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds one source, four claims, one group event, sixteen shared performer topics and one distinct public MC topic. Adds sixteen date-specific presence facts but no person-years. Research-only.',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.checks = matrix.counts.rows - matrix.counts.reference_study_only;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;

const report = [
  '# H268 — 2006年《会いたかった》發售前夕Team K公演與劇場握手路徑', '',
  '## 查證結果', '',
  'AKB48＠メモリスト有一篇於2006年10月24日23:42刊出的當晚日記，直接記下《会いたかった》發售前夕的劇場經歷。作者稱自己17:20收到咖啡區有驚喜活動的消息，趕去劇場附近看CD即賣和握手；成員分時段輪換。這是作者自己的通知、路線和現場觀察，不代表每位粉絲都有收到消息。', '',
  '作者其後取得Team K公演的一般票160號，並稱這是最後一張一般票；他亦記錄一個抽選球號段缺失及工作人員如何調整座位。文章列出當晚16名出演成員。票號與抽選情況只保留為這名觀眾的個人結果，不推成票房或每場抽選規則。', '',
  '同一日記稱公演後由工作人員出售CD、成員繼續握手；作者記錄中學生年齡的成員於21:00離開，之後由較年長成員接續。這可以為玩家事件設計帶出「趕到劇場是否只看公演」、「結束後能否留下」等時間窗口，但實際資格及規則只對應作者描述的當晚。', '',
  '日記亦記錄高田彩奈一段以「哭」與「笑」的擬聲詞拆分數字、湊成100的MC文字遊戲。因沒有官方逐字稿，研究索引只作內容摘要，不保留為認證名言；作者對講述過程的反應也只代表一人。', '',
  '### 共享成員題材', '',
  `作者在文末列出的16名Team K出演者，全部以當時期別2期成員加入同一個公開公演題材：${names.join('、')}。`,
  '16位共用同一場公演／發售日前夕活動，不把同一事件拆成16個獨立名場面。高田彩奈另有一個來源限定的MC題材；不把MC推論成私人性格或特定玩家好感。', '',
  '### 可供玩法研究的切面', '',
  '- 同一晚有數個接觸窗口：咖啡區臨時消息、原有公演票、公演後CD／握手。玩家可以遲一步收到消息、趕到只看其中一段、留到末段，或因上課／上班／交通而錯過。',
  '- 作者的160號、缺號補位和21:00人員輪換只作單晚例子；遊戲不能把它們設成常態票務機率或固定年齡規則。',
  '- 任何粉絲對公演、MC或握手的感受都可不同；消費與成員私人好感不掛鈎。這批尚未接入runtime、費用計算或存檔。', '',
  '## 索引與驗收', '',
  '- 新增S1292／C1297–C1300／1個group-only事件；新增16筆共享出演題材及高田彩奈1筆獨立公開MC題材，合計17名候選列。',
  '- 16名已核2006年成員各新增一筆10月24日公開活動日期事實；新增0人年，完整人年分母仍unknown。',
  '- 累計1,291來源／1,300主張／1,035團體事件／3,844成員候選／977個已核人年／2,532筆日期事實；完整名冊與人年分母仍unknown。',
  '- History matrix 261列／260檢查／244 gap／16 partial／1 reference／0 full；研究validator預期270項檢查。H268為research-only；0.11、runtime、存檔及replay未改。', '',
  '## 來源', '',
  '- [AKB48＠メモリスト「会いたかった発売日前日サプライズ（10/24 チームＫ公演）」](https://akb48.blog.fc2.com/blog-entry-294.html)：2006年10月24日23:42的同期個人現場報告；本文為有限事實改寫，沒有複製日記對話。',
].join('\n') + '\n';
writeFileSync(resolve(root, paths.report), report, 'utf8');

const replaceFirst = (path, startsWith, replacement) => {
  const file = resolve(root, path); const lines = readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const index = lines.findIndex((line) => line.startsWith(startsWith)); if (index < 0) throw new Error('Could not locate line ' + startsWith + ' in ' + path);
  lines[index] = replacement; writeFileSync(file, lines.join('\n'), 'utf8');
};
const insertBefore = (path, startsWith, lines) => {
  const file = resolve(root, path); const arr = readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const index = arr.findIndex((line) => line.startsWith(startsWith)); if (index < 0) throw new Error('Could not locate insertion point ' + startsWith + ' in ' + path);
  arr.splice(index, 0, ...lines); writeFileSync(file, arr.join('\n'), 'utf8');
};

writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.memberEvents, memberEvents); writeJson(paths.coverage, coverage); writeJson(paths.roster, roster); writeJson(paths.matrix, matrix);
const headline = '- [x] H268（2026-11-06）：同期日記直讀記錄發售前夕咖啡區即興CD／握手、Team K 16人公演、作者抽票結果與公演後CD／握手；另列高田彩奈一段MC文字遊戲（只作單人轉述，不作逐字名言）。新增1來源／4主張／1群體事件／16共享題材＋1獨立MC題材；16筆日期存在事實、0新人年。總數1,291／1,300／1,035／3,844／977／2,532，矩陣261／260／244，研究validator目標270檢查。research-only，runtime／存檔／replay／0.11未改。詳見[H268研究稿](docs/research/akb-2006-aitakatta-release-eve-theater-surprise-h268.md)。';
insertBefore('PROGRESS.md', '- [x] H267（', [headline]); insertBefore('TASKS.md', '- [x] H267（', [headline]); insertBefore('DEBUG_HANDOFF.md', '- [x] H267（', [headline]);
insertBefore('SOURCE_INVENTORY.md', '### 名古屋ナディアパーク', ['### 《会いたかった》發售前夕Team K公演與即興握手（H268；S1292／C1297–C1300）', '', '- 同期現場日記記一名作者在咖啡區收到消息、取得公演票、看16人Team K演出及公演後CD／握手；高田彩奈一段MC另列一個公開題材，全部限單一觀眾轉述。', '- 新增1來源／4主張／1團體事件／17成員題材列（16共享、1個人MC）；16筆2006-10-24存在日期事實，0新人年。見[H268研究稿](docs/research/akb-2006-aitakatta-release-eve-theater-surprise-h268.md)。', '']);
replaceFirst('SOURCE_INVENTORY.md', '最新總數：', '最新總數：1,291來源、1,300主張、1,035團體事件、3,844成員事件候選；49列cohort索引、977個已核人年、日期事實2,532，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 261列（260檢查／16局部／244缺口／1參考／0完整）；research-only不等於遊戲可玩。');
replaceFirst('README.md', '> 研究狀態（2026-11-06）', '> 研究狀態（2026-11-06）：R15累積1,291來源、1,300主張、1,035團體事件、3,844成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,532筆日期事實。完整名冊及人年分母仍unknown。H239–H268續查2005–2006早期活動與地域接觸；H268把發售日前夕Team K公演、劇場咖啡區CD／握手與公演後活動連成同一個有來源群體題材，並加入高田彩奈公開MC單人轉述。History matrix 261列（260檢查／244缺口／16局部／1參考／0完整）；指定研究validator預期270項檢查。H244–H268均research-only，runtime／存檔／replay／0.11未改。');
replaceFirst('README.md', '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。', '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H268續查早期活動、生活地域、媒體入口及參加成本；H268新增發售前夕劇場即興接觸、個人抽票路線及一段有界限的公開MC回憶。現有1,291來源、1,300主張、1,035團體事件、3,844成員候選、977已核人年、日期事實2,532；完整分母unknown。History matrix 261列（260檢查／244缺口／16局部／1參考／0完整）；H268研究validator目標270項檢查。H233–H268仍research-only，runtime／存檔／replay／0.11未改。詳見[H268研究稿](docs/research/akb-2006-aitakatta-release-eve-theater-surprise-h268.md)、[當前交接](CODEX_HANDOFF.md)。');
insertBefore('CODEX_HANDOFF.md', '- **最新批次：H267。**', ['- **最新批次：H268。**發售前夕同期日記直讀記錄咖啡區臨時CD／握手、16人Team K公演、個人抽票與公演後握手；另有高田彩奈MC文字遊戲的單人轉述。新增1來源／4主張／1群體事件／17題材列（16共享、1獨立）；16筆日期事實，0人年。總數1,291／1,300／1,035／3,844／977／2,532；矩陣261／260／244；研究validator目標270檢查。research-only，runtime／存檔／replay／0.11未改。詳見docs/research/akb-2006-aitakatta-release-eve-theater-surprise-h268.md.']);
replaceFirst('CODEX_HANDOFF.md', '- **目前索引總數：**', '- **目前索引總數：**1,291來源、1,300主張、1,035團體事件、3,844成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,532筆日期事實；完整名冊與人年分母unknown.');
replaceFirst('CODEX_HANDOFF.md', '- **下一步**：', '- **下一步**：追查2006-10-24發售日前夕劇場活動之外的同期官方宣傳／地方媒體記錄；保持名冊完整性與單人日記的個體範圍。之後返回11月《会いたかった》地方巡迴，札幌目前仍只有預定公告，沒有因搜尋未命中而推成活動取消。');
replaceFirst('DEBUG_HANDOFF.md', '- H267目前總數', '- H268目前總數1,291／1,300／1,035／3,844／977；日期事實2,532，完整分母unknown；矩陣261列／260檢查／244缺口／16局部／1參考／0完整。H268待指定validator 270項檢查；runtime未改.');
replaceFirst('PROGRESS.md', '- 目前來源累計', '- 目前來源累計1,291、主張1,300；群體事件1,035、成員候選3,844、已核人年977；日期事實2,532。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H268研究驗收待本輪執行。');
replaceFirst('PROGRESS.md', '- **史料庫**：', '- **史料庫**：1,291來源／1,300主張／1,035團體事件／3,844成員事件候選。這些是來源支持的研究記錄，不是同數量的可玩互動；全期事件母數unknown。');
replaceFirst('PROGRESS.md', '- **可玩性**：R15摘要列', '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、244個缺口。H260–H268新增史料／入口研究，沒有接入runtime、觸發條件、選項、成本或存檔。');

const progressPath = resolve(root, 'PROGRESS.md'); const progress = readFileSync(progressPath, 'utf8').replace(/\r\n/g, '\n').split('\n');
const start = progress.findIndex((line) => line === '## Latest working batch'); const end = progress.findIndex((line, index) => index > start && line === '## Session handoff template');
if (start < 0 || end < 0) throw new Error('Could not locate progress latest-batch section.');
progress.splice(start, end - start, '## Latest working batch', '',
  '- Batch: H268 — 《会いたかった》發售前夕Team K公演、劇場咖啡區CD／握手與MC回憶。',
  '- 已核實：一篇2006-10-24 23:42的現場日記直讀記作者收到17:20消息、參加公演、作者票號／缺號補位、演後CD／握手及16名演出者；公演MC另有高田彩奈一題，為單人轉述、非逐字名言。',
  '- 索引：新增1來源／4主張／1 group-only事件；16個共享出演題材＋高田彩奈1個公開MC題材；新增16筆日期存在事實、0人年。總數1,291／1,300／1,035／3,844／977／2,532，完整分母unknown。',
  '- 驗收：矩陣261列／260檢查／244缺口／16局部／1參考／0完整；本輪指定研究validator待執行。',
  '- 缺漏：官方完整報告／票務公告與同場獨立見證仍缺；抽票與21:00轉場只限這一晚來源。資料及玩法仍research-only。',
  '- Runtime/save/replay/0.11：不變。', '');
writeFileSync(progressPath, progress.join('\n'), 'utf8');

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null; summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest = 'H268 adds a directly opened 2006-10-24 release-eve Team K report: one attendee describes a cafe-side CD/handshake surprise, a 16-member performance, a personal ticket result and post-show sales/handshakes. The report also paraphrases one public MC by 高田彩奈. Adds 1 source, 4 claims, 1 group event, 17 member-topic rows (16 shared and 1 individual), and 16 date-presence facts; no new person-years. Research-only; runtime/save/replay/frozen 0.11 unchanged.';
summary.latest_batch = summary.latest; summary.research_validation_passed = null; summary.research_validation_failed = null;
Object.assign(summary.implementation, { source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length, early_member_event_candidates: memberEvents.length, history_matrix_checks: matrix.counts.checks, history_matrix_gap: matrix.counts.gap, member_years_verified: coverage.counts.known_verified_member_year_records });
Object.assign(summary.member_year_coverage, { known_verified_member_year_records: coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null, latest_batch_member_event_rows: 17, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [], latest_batch_sources_added: 1, latest_batch_claims_added: 4, latest_batch_group_events_added: 1, latest_batch_member_event_rows_promoted: 17, latest_batch_completed_member_topics: 17, latest_batch_member_names: names, latest_batch_member_year_pairs: [], deduplicated_member_year_records_added: 0 });
summary.latest_batch_sources_added = 1; summary.latest_batch_claims_added = 4; summary.latest_batch_group_events_added = 1; summary.latest_batch_member_event_rows_added = 17; summary.latest_batch_new_member_years = 0;
writeJson(paths.summary, summary);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs'); let validator = readFileSync(validatorPath, 'utf8');
if (validator.includes("check('H268 keeps the release-eve testimony and shared member coverage scoped'")) throw new Error('H268 validator check already exists.');
const marker = "check('H267 distinguishes the planned schedule from one attendee excerpt', () => {"; const at = validator.indexOf(marker);
if (at < 0) throw new Error('Could not locate H267 validator insertion marker.');
const block = [
  "check('H268 keeps the release-eve testimony and shared member coverage scoped', () => {",
  "  const source = sources.find((row) => row.id === 'AKB15-S1292');",
  "  const cafe = claims.find((row) => row.id === 'AKB15-C1297');",
  "  const show = claims.find((row) => row.id === 'AKB15-C1298');",
  "  const after = claims.find((row) => row.id === 'AKB15-C1299');",
  "  const takadaClaim = claims.find((row) => row.id === 'AKB15-C1300');",
  "  const event = groupEvents.find((row) => row.id === 'akb-2006-aitakatta-release-eve-team-k-performance-and-cd-handshake');",
  "  const shared = memberEvents.filter((row) => row.related_event_id === event?.id && row.topic_group === 'akb_2006_aitakatta_release_eve_team_k_show_and_cd_handshake');",
  "  const takadaRow = memberEvents.find((row) => row.related_event_id === event?.id && row.topic_group === 'akb_2006_takada_ayana_36_64_wordplay_mc');",
  "  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H268');",
  "  const report = readFileSync(resolve(root, 'docs/research/akb-2006-aitakatta-release-eve-theater-surprise-h268.md'), 'utf8');",
  "  requireValue(source?.retrieval_status.includes('directly_opened') && cafe?.source_ids.join('|') === 'AKB15-S1292' && cafe?.claim.includes('單一作者'), 'H268 must anchor the cafe surprise to the directly opened contemporaneous witness');",
  "  requireValue(show?.claim.includes('16名') && show?.claim.includes('單一作者') && after?.claim.includes('不當成後續活動的固定規則'), 'H268 must scope cast, ticket and timing details to one date and one attendee');",
  "  requireValue(shared.length === 16 && new Set(shared.map((row) => row.member_id)).size === 16 && shared.every((row) => row.member_year_counted === true) && takadaRow?.member_name_ja === '高田彩奈' && takadaClaim?.claim.includes('不是官方逐字稿'), 'H268 must add one shared topic to all sixteen listed 2期 members and separately scope Takada’s paraphrased MC');",
  "  requireValue(event?.member_names_ja.length === 16 && event?.playability.startsWith('research_only') && matrixRow?.runtime_status === 'gap' && report.includes('非逐字名言') && report.includes('未接入runtime'), 'H268 must remain a research-only group story and explicitly avoid quote/affection invention');",
  "  requireValue(sources.length === 1291 && claims.length === 1300 && groupEvents.length === 1035 && memberEvents.length === 3844 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2532 && historyMatrix.counts.rows === 261 && historyMatrix.counts.checks === 260 && historyMatrix.counts.gap === 244, 'H268 totals must add the shared-topic batch without inventing person-years or closing denominators');",
  '});', '',
].join('\n');
validator = validator.slice(0, at) + block + validator.slice(at); writeFileSync(validatorPath, validator, 'utf8');
const sync = spawnSync(process.execPath, [resolve(root, 'scripts/sync-r15-live-validator-assertions.mjs')], { cwd: root, encoding: 'utf8', windowsHide: true });
process.stdout.write(sync.stdout || ''); process.stderr.write(sync.stderr || ''); if (sync.status !== 0) throw new Error('Validator aggregate synchronization failed.');
const validation = spawnSync(process.execPath, [validatorPath], { cwd: root, encoding: 'utf8', windowsHide: true, maxBuffer: 20 * 1024 * 1024 }); process.stderr.write(validation.stderr || '');
if (validation.stdout) { const result = JSON.parse(validation.stdout); summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: result.failed === 0 ? 'PASS' : 'FAIL', passed: result.passed, failed: result.failed, artifact: 'output/r15/research-validation.json' }; summary.research_validation_passed = result.passed; summary.research_validation_failed = result.failed; writeJson(paths.summary, summary); console.log(JSON.stringify({ batch: 'H268 finalized', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, shared_topics_added: 16, distinct_public_mc_topics_added: 1, member_years_added: 0, date_facts: roster.counts.member_date_evidence_facts, matrix: matrix.counts, validation: result.passed + '/' + (result.passed + result.failed), failures: result.checks.filter((row) => row.status === 'FAIL') }, null, 2)); }
if (validation.status !== 0) throw new Error('R15 research validator failed; inspect output/r15/research-validation.json.');
