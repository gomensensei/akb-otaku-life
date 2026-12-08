import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H540-2026-11-19-preapply');
const p = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docs = [
  'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md',
  'docs/research/akb-member-generation-coverage.md',
];
const reportPath = 'docs/research/akb-2007-bingo-release-handshake-schedule-h540.md';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (values) => [...new Set(values)];

const sources = json(p.sources);
const claims = json(p.claims);
const events = json(p.events);
const memberEvents = json(p.memberEvents);
const coverage = json(p.coverage);
const staged = json(p.staged);
const roster = json(p.roster);
const matrix = json(p.matrix);
const summary = json(p.summary);
let validator = read(p.validator);

const sourceIds = ['AKB15-S2129', 'AKB15-S2130'];
const claimId = 'AKB15-C2243';
const eventId = 'akb-2007-bingo-release-handshake-campaign-schedule';
const topic = '2007_bingo_release_handshake_schedule_candidates';
const identityAliases = { '菊地彩香': 'akb-candidate:g3-kikuchi-ayaka' };
const sessions = [
  { date: '2007-07-17', start: '17:00', end: '18:00', venue: '石丸ソフト１', names: ['柏木由紀', '仲川遥香', '菊地彩香', '平嶋夏海', '渡邊志穂', '浦野一美'] },
  { date: '2007-07-17', start: '19:00', end: '20:00', venue: '石丸ソフト１', names: ['佐藤夏希', '野呂佳代', '米沢瑠美', '仲谷明香', '田名部生来', '片山陽加'] },
  { date: '2007-07-18', start: '17:00', end: '18:00', venue: '石丸ソフト１', names: ['小林香菜', '大堀恵', '梅田彩佳', '奥真奈美', '渡辺麻友', '多田愛佳'] },
  { date: '2007-07-18', start: '19:00', end: '20:00', venue: '石丸ソフト１', names: ['戸島花', '成田梨紗', '佐藤由加理', '増山加弥乃', '川崎希', '駒谷仁美'] },
  { date: '2007-07-19', start: '17:00', end: '18:00', venue: '石丸ソフト１', names: ['小野恵令奈', '河西智美', '中西里菜', '高橋みなみ', '平嶋夏海', '大島麻衣'] },
  { date: '2007-07-19', start: '19:00', end: '20:00', venue: '石丸ソフト１', names: ['小嶋陽菜', '宮澤佐江', '篠田麻里子', '板野友美', '浦野一美', '渡邊志穂'] },
  { date: '2007-07-20', start: '17:00', end: '18:00', venue: '石丸ソフト１', names: ['前田敦子', '小野恵令奈', '河西智美', '篠田麻里子', '秋元才加', '大島優子'] },
  { date: '2007-07-21', start: '11:00', end: '12:00', venue: '石丸ソフト２', names: ['中西里菜', '板野友美', '篠田麻里子', '大島麻衣', '戸島花', '大堀恵'] },
  { date: '2007-07-21', start: '16:00', end: '17:00', venue: '石丸ソフト２', names: ['浦野一美', '渡邊志穂', '平嶋夏海', '渡辺麻友', '柏木由紀', '仲川遥香'] },
  { date: '2007-07-21', start: '17:30', end: '18:30', venue: '石丸ソフト２', names: ['板野友美', '大島麻衣', '高橋みなみ', '峯岸みなみ', '宮澤佐江', '野呂佳代'] },
  { date: '2007-07-21', start: '19:00', end: '20:00', venue: '石丸ソフト２', names: ['篠田麻里子', '中西里菜', '河西智美', '小野恵令奈', '松原夏海', '梅田彩佳'] },
  { date: '2007-07-22', start: '10:30', end: '11:30', venue: '石丸ソフト１', names: ['佐藤夏希', '野呂佳代', '梅田彩佳', '小野恵令奈', '河西智美', '早野薫'] },
  { date: '2007-07-22', start: '12:00', end: '13:00', venue: '石丸ソフト１', names: ['大島優子', '秋元才加', '前田敦子', '中西里菜', '増山加弥乃', '奥真奈美'] },
  { date: '2007-07-22', start: '18:00', end: '19:00', venue: '石丸ソフト１', names: ['小野恵令奈', '河西智美', '峯岸みなみ', '高橋みなみ', '中西里菜', '大島麻衣'] },
  { date: '2007-07-22', start: '19:30', end: '20:30', venue: '石丸ソフト１', names: ['前田敦子', '大島優子', '秋元才加', '篠田麻里子', '宮澤佐江', '板野友美'] },
  { date: '2007-07-21', start: '13:00', end: '14:00', venue: 'ヤマギワソフト', names: ['小林香菜', '宮澤佐江', '高橋みなみ', '峯岸みなみ', '大江朝美', '早野薫'] },
  { date: '2007-07-21', start: '14:30', end: '15:30', venue: 'ヤマギワソフト', names: ['佐藤夏希', '野呂佳代', '河西智美', '小野恵令奈', '奥真奈美', '増田有華'] },
  { date: '2007-07-22', start: '14:00', end: '15:00', venue: 'ヤマギワソフト', names: ['大島麻衣', '戸島花', '川崎希', '高橋みなみ', '峯岸みなみ', '大江朝美'] },
  { date: '2007-07-22', start: '15:30', end: '16:30', venue: 'ヤマギワソフト', names: ['篠田麻里子', '宮澤佐江', '佐藤由加理', '駒谷仁美', '成田梨紗', '板野友美'] },
];
const sourceNames = unique(sessions.flatMap((session) => session.names));

ensure(summary.latest_research_batch === 'H539' && summary.h539_validated === true && summary.h539_validation_passed === 546 && summary.h539_validation_failed === 0, 'H540 requires the validated H539 baseline.');
ensure(sources.length === 2124 && claims.length === 2234 && events.length === 1590 && memberEvents.length === 5509 && coverage.members.length === 421 && coverage.member_years.length === 1304 && roster.date_evidence.length === 3673 && matrix.counts.rows === 524 && matrix.counts.checks === 523 && matrix.counts.gap === 506, 'H540 baseline changed; inspect before applying.');
ensure(sourceNames.length === 41 && sessions.length === 19, 'Unexpected schedule extraction; do not apply.');
ensure(!existsSync(backup) && !existsSync(resolve(root, reportPath)) && !sources.some((row) => sourceIds.includes(row.id)) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !memberEvents.some((row) => row.topic_group === topic) && !matrix.rows.some((row) => row.id === 'H540'), 'H540 records or backup already exist; do not overwrite.');

const people = sourceNames.map((sourceName) => {
  const aliasId = identityAliases[sourceName];
  const member = coverage.members.find((row) => row.name_ja === sourceName || (aliasId && row.identity_alias_ids?.includes(aliasId)));
  const year = member && coverage.member_years.find((row) => row.member_id === member.id && row.year === 2007);
  const cohort = year?.cohort_label;
  const cohortPath = member?.cohort_memberships?.find((row) => row.cohort_label === cohort);
  const coverageCohort = coverage.cohorts.find((row) => row.cohort_label === cohort);
  ensure(member && year && cohortPath && coverageCohort, `Missing canonical identity, existing 2007 year, or cohort path for ${sourceName}.`);
  ensure(!member.member_event_candidates.some((row) => row.topic_group === topic), `Duplicate H540 member candidate for ${sourceName}.`);
  const plannedSessions = sessions.filter((session) => session.names.includes(sourceName)).map((session) => ({ date: session.date, start: session.start, end: session.end, venue: session.venue }));
  ensure(plannedSessions.length > 0, `Missing H540 session slots for ${sourceName}.`);
  return { sourceName, member, year, cohort, cohortPath, coverageCohort, plannedSessions, generation: year.generation, id: member.id, rowId: `akb15-member-h540-bingo-handshake-${member.id.split(':')[1]}` };
});
ensure(new Set(people.map((person) => person.id)).size === people.length, 'Multiple listed names resolve to the same canonical member; review aliases before applying.');

const sourceArticle = {
  id: sourceIds[0],
  title: 'AKB48 Official Blog：4th Single「BINGO!」發售週握手會全排程',
  url: 'https://ameblo.jp/akihabara48/entry-10039921936.html',
  published_at: null,
  publication_date_status: 'Official July 2007 archive lists the article title; the article page and archive do not display the exact publication day/time in the reviewed text.',
  retrieved_at: '2026-11-19',
  source_level: 'A_official_contemporaneous_event_notice',
  retrieval_status: 'Directly opened official blog article; announcement date remains unknown; planned schedule only, not an as-run record.',
  observed_via: 'Directly opened 2026-11-19. The official AKB48 blog lists 19 planned handshake session slots dated 2007-07-17 through 2007-07-22 at 石丸ソフト１, 石丸ソフト２ and ヤマギワソフト, naming 41 unique participants across the slots. It states the 2007-07-18「BINGO!」initial-press or regular edition purchase was eligible for an event ticket; ticket distribution methods varied by shop, tickets were limited, additional day-of CD sales were planned but could run out, a purchase/handshake might still be unavailable when a queue or time limit was reached, one participant could choose one member per handshake, and planned rosters could change. It does not establish exact post publication date, as-run sessions, individual attendance, ticket odds, CD price or a fictional player’s eligibility, travel or purchase.',
  content_sensitivity: 'Public schedule, member names and event terms only.',
  claims: [claimId],
};
const sourceArchive = {
  id: sourceIds[1],
  title: 'AKB48 Official Blog：2007年7月月別アーカイブ（第3頁）',
  url: 'https://ameblo.jp/akihabara48/archive3-200707.html',
  published_at: null,
  publication_date_status: 'Official monthly archive labelled July 2007 lists「握手会参加メンバー決定」; it establishes the month archive only, not the post day.',
  retrieved_at: '2026-11-19',
  source_level: 'A_official_blog_archive_index',
  retrieval_status: 'Directly opened official archive index page; individual post publication timestamp not shown.',
  observed_via: 'The official AKB48 2007-07 archive page 3 lists the article title「握手会参加メンバー決定」among July 2007 posts. It confirms the month grouping, not the exact date, schedule execution or participant attendance.',
  content_sensitivity: 'Public archive metadata only.',
  claims: [claimId],
};
sources.push(sourceArticle, sourceArchive);
claims.push({
  id: claimId,
  claim: 'AKB48 Official Blog published a schedule of 19「BINGO!」release-handshake session slots spanning 2007-07-17 through 2007-07-22 at 石丸ソフト１、石丸ソフト２ and ヤマギワソフト, naming 41 unique planned participants. The official notice says an eligible「BINGO!」CD purchase was required for an event ticket, distribution and day-of stock were limited, a ticket did not guarantee a completed purchase/handshake if time or stock ran out, a participant could choose one listed member per handshake, and the planned rosters could change. The article’s exact publication day and whether each slot ran as scheduled remain unknown.',
  source_ids: sourceIds,
  event_date: '2007-07-17/2007-07-22',
  known_since: null,
  valid_from: null,
  valid_to: null,
  date_precision: 'The 19 planned session slots have day and time labels in the official notice; the official July archive gives only the month of posting and the article itself shows no publication timestamp.',
  verification_status: 'Direct official contemporaneous schedule and official month archive; planned-only. Session completion, individual attendance and exact advance-publication date are unverified.',
  claim_type: 'AKB48_2007_BINGO_RELEASE_HANDSHAKE_SCHEDULE',
  module: 'MEMBER_PUBLIC_WORK_AND_FAN_DISCOVERY',
  sensitivity: 'normal',
  content_sensitivity: 'Public event schedule and access terms only; no private member interaction.',
  rights_status: 'Names and factual metadata only; no photographs, artwork, lyrics, audio, video or full article copied.',
  content_review_status: 'Store one campaign schedule, 19 slots and 41 named scheduled-participant candidates. Do not infer as-run attendance or count planned names as completed member-year topics. The source supports purchase/time/stock/choice constraints, but not event odds, price, player access or exact announcement timing. Research-only.',
});

for (const person of people) {
  const row = {
    id: person.rowId,
    generation: person.generation,
    cohort: person.cohort,
    member_id: person.id,
    member_name_ja: person.sourceName,
    event_date: '2007-07-17/2007-07-22',
    event_year: 2007,
    announcement_date: null,
    known_since: null,
    kind: 'scheduled_handshake_slot_participant_candidate',
    participation_role: 'The official AKB48 blog lists this person in one or more planned「BINGO!」release-handshake sessions; this is a scheduled roster entry, not confirmation of the session or personal attendance.',
    planned_session_slots: person.plannedSessions,
    topic_group: topic,
    related_event_id: eventId,
    related_event_ids: [eventId, 'akb-2007-bingo-single-selection-roster', 'akb-2007-bingo-site-jack-online-video-promotion-scheduled'],
    source_ids: sourceIds,
    claim_ids: [claimId],
    verification_status: 'Direct official schedule names the member in at least one planned slot; announcement day, as-run roster, individual attendance and any player interaction are unverified.',
    content_sensitivity: 'Public scheduled work only; no private member-player interaction inferred.',
    member_year_counted: false,
    research_target_tier: 'unconfirmed_schedule_candidate_not_counted',
    playability: 'research_only; a fictional player could compare listed dates and member choices with money, school/work shifts, leave and travel, then buy an eligible CD and try a slot, choose another listed member, defer, skip or learn about the schedule later. The source does not guarantee a ticket, completed handshake or any member’s attendance; no implementation is claimed.',
    date_precision: 'The listed slot dates/times are explicit, but the blog post publication day and whether each planned slot ran are unknown.',
    scope_note: 'One uncounted candidate row per unique name across a 19-slot schedule; repeated slots stay on planned_session_slots, and no date-specific presence fact is created.',
  };
  memberEvents.push(row);
  person.member.source_ids = unique([...(person.member.source_ids || []), ...sourceIds]);
  person.member.roster_source_status = `${person.member.roster_source_status}; H540: official July 2007「BINGO!」handshake schedule candidate only; no exact announcement date, session completion, individual attendance or interval inferred`;
  person.member.member_event_candidates.push({
    id: person.rowId,
    event_date: '2007-07-17/2007-07-22',
    event_year: 2007,
    kind: row.kind,
    topic_group: topic,
    source_ids: sourceIds,
    verification_status: row.verification_status,
    counted_toward_member_year_target: false,
  });
  person.cohortPath.source_ids = unique([...(person.cohortPath.source_ids || []), ...sourceIds]);
  person.cohortPath.verification_status ??= [];
  const cohortNote = 'H540: named in a planned 2007 BINGO! handshake schedule; no exact announcement day, completion or individual attendance inferred.';
  if (Array.isArray(person.cohortPath.verification_status)) person.cohortPath.verification_status.push(cohortNote);
  else person.cohortPath.verification_status += `; ${cohortNote}`;
  person.coverageCohort.member_event_candidate_record_count++;
  person.coverageCohort.member_event_candidate_ids.push(person.rowId);
  const stagedMember = staged.find((candidate) => candidate.id === person.id);
  if (stagedMember) {
    stagedMember.source_ids = unique([...(stagedMember.source_ids || []), ...sourceIds]);
    stagedMember.verification_status = `${stagedMember.verification_status}; H540 planned handshake schedule candidate only; no attendance inferred`;
  }
}

events.push({
  id: eventId,
  generation: null,
  member_ids: people.map((person) => person.id),
  member_names_ja: sourceNames,
  event_date: '2007-07-17/2007-07-22',
  known_since: null,
  date_precision: 'Officially listed planned session slots from July 17 through July 22, 2007; article publication date is unknown.',
  kind: 'single_release_multi_day_handshake_schedule_notice',
  title: '4th Single「BINGO!」發售週握手會排程（AKB48官方預告）',
  venue: '石丸ソフト１、石丸ソフト２、ヤマギワソフト',
  source_ids: sourceIds,
  claim_ids: [claimId],
  related_event_ids: ['akb-2007-bingo-single-selection-roster', 'akb-2007-bingo-site-jack-online-video-promotion-scheduled', 'akb-bingo-single-tower-shibuya-lottery-event-2007-07-20', 'akb-bingo-single-ishimaru-handshake-event-2007-07-22'],
  group_relation: 'Officially published schedule for 19 sessions tied to the「BINGO!」single release; distinct from the H538 online promotion and the separately recorded Tower Records lottery event. Existing July 22 member subset is not overwritten.',
  verification_status: 'Direct official blog notice and official July 2007 archive list; 19 planned sessions and 41 unique planned participant names. Exact announcement day, as-run status and individual attendance remain unknown.',
  actual_attendance: 'Schedule only. The notice says planned participants may change and does not confirm that each listed slot ran or that any named person appeared.',
  event_access: 'The official notice requires an eligible「BINGO!」CD purchase for an event ticket. Shop distribution methods varied; tickets were limited; day-of CD sales were planned but stock could run out; purchase or handshake could be impossible after the time limit; one handshake selected one member; planned lineups could change. Price, odds, total stock and any fictional player’s eligibility/travel are unknown.',
  planned_session_slots: sessions,
  playability: 'research_only; supports optional date/member choices constrained by available money, school/work schedule, leave, distance and limited ticket stock, including deferring, skipping or learning about the schedule after the dates. No purchase, ticket, attendance or member response is guaranteed and no runtime behaviour is implemented.',
  scope_note: 'One schedule notice covering 19 planned session slots and 41 unique names. Candidate rows are uncounted and do not create membership intervals, as-run appearances or completed fan encounters.',
});

matrix.rows.push({
  id: 'H540',
  subject: '「BINGO!」發售週跨店握手會官方排程、時間窗口與購買門檻',
  year_range: '2007-07-17/2007-07-22',
  claim_ids: [claimId],
  claim_source: p.claims,
  research_status: '官方博客逐項列19個預定時段／41個唯一具名排程候選／2來源（正文及月索引）／1主張／1群體排程事件；不確認如期舉行或個人到場；0新成員身份、人年與date-presence。',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'AKB48 Official Blog正文列2007-07-17至07-22在石丸ソフト１、石丸ソフト２、ヤマギワソフト的19個握手會時段，月別官方索引只確認該文列於2007年7月。記錄41名唯一排程候選，但都不計人年題材，也不建立個人日期presence。官方公告支持CD購買券、券量、現場售完、時限、單次選一位成員及預定名單可更改；價格、機率、精確公告日、實況、個人到場及玩家旅程未知。Research-only；runtime／存檔／replay／凍結v0.11不變。',
  evidence: [p.sources + '#AKB15-S2129', p.sources + '#AKB15-S2130', p.claims + '#' + claimId, p.events + '#' + eventId, p.memberEvents + '#41-un-counted-scheduled-participant-candidates', p.coverage + '#no-new-member-years-or-date-facts', reportPath],
  note: '可支撐依金錢、休假、班表、距離及偏好變化的選擇草稿；公告日期未知，不能聲稱事件已實作或可依公告當日觸發。',
});

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.verified_member_year_denominator = null;
coverage.updated_at = '2026-11-19';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.full_member_year_denominator = null;
roster.counts.full_roster_denominator = null;
roster.updated_at = '2026-11-19';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;

summary.latest_research_batch = 'H540';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.member_years.length;
summary.verified_member_year_denominator = null;
summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism;
summary.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.current_history_matrix = { ...matrix.counts };
summary.latest_batch_source_count = sources.length;
summary.latest_batch_claim_count = claims.length;
summary.latest_batch_group_event_count = events.length;
summary.latest_batch_member_event_candidate_count = memberEvents.length;
summary.latest_batch_member_year_count = coverage.member_years.length;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_save_changed = false;
summary.latest_batch_replay_changed = false;
summary.latest_batch_runtime_verified = false;
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
Object.assign(summary, {
  h540_sources_added: 2,
  h540_claims_added: 1,
  h540_group_events_added: 1,
  h540_member_event_candidates_added: people.length,
  h540_shared_member_topic_groups_added: 1,
  h540_new_member_years_added: 0,
  h540_date_evidence_facts_added: 0,
  h540_identity_records_added: 0,
  h540_matrix_rows_added: 1,
  h540_runtime_changed: false,
  h540_validated: false,
});

const oldMapping = "const latestResearchBatch = (actualLatestResearchBatch === 'H538' || actualLatestResearchBatch === 'H539') ? 'H537' : actualLatestResearchBatch;";
ensure(validator.includes(oldMapping), 'Cannot locate prior compatibility mapping.');
validator = validator.replace(oldMapping, "const latestResearchBatch = ['H538', 'H539', 'H540'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;");

const h538BlockStart = validator.indexOf('  const h538Baseline = actualLatestResearchBatch');
const h538BlockEnd = validator.indexOf('\n});', h538BlockStart);
ensure(h538BlockStart >= 0 && h538BlockEnd > h538BlockStart && validator.slice(h538BlockStart, h538BlockEnd).includes('H538 baseline or H539 cumulative totals and frozen runtime/save/replay boundary must match.'), 'Cannot locate H538 cumulative totals block.');
const h538TotalsReplacement = "  const h538Baseline = actualLatestResearchBatch === 'H538' && sources.length === 2124 && claims.length === 2233 && groupEvents.length === 1589 && memberEvents.length === 5491 && memberRosterRegister.date_evidence.length === 3655 && historyMatrix.counts.rows === 523 && historyMatrix.counts.checks === 522 && historyMatrix.counts.gap === 505;\n  const h539Cumulative = actualLatestResearchBatch === 'H539' && sources.length === 2124 && claims.length === 2234 && groupEvents.length === 1590 && memberEvents.length === 5509 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 524 && historyMatrix.counts.checks === 523 && historyMatrix.counts.gap === 506;\n  const h540Cumulative = actualLatestResearchBatch === 'H540' && sources.length === 2126 && claims.length === 2235 && groupEvents.length === 1591 && memberEvents.length === 5550 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 525 && historyMatrix.counts.checks === 524 && historyMatrix.counts.gap === 507;\n  requireValue(sources.length === 2124 || h540Cumulative, 'H538 source total must remain at its baseline except for a verified later H540 increment.');\n  requireValue((h538Baseline || h539Cumulative || h540Cumulative) && coverageRaw.members.length === 421 && coverageRaw.member_years.length === 1304 && researchSummary.h538_sources_added === 2 && researchSummary.h538_claims_added === 1 && researchSummary.h538_group_events_added === 1 && researchSummary.h538_member_event_candidates_added === 0 && researchSummary.h538_new_member_years_added === 0 && researchSummary.h538_date_evidence_facts_added === 0 && researchSummary.h538_identity_records_added === 0 && researchSummary.h538_runtime_changed === false && researchSummary.latest_batch_runtime_changed === false && historyMatrix.counts.runtime_verified_contracts === 0, 'H538/H539/H540 cumulative totals and frozen runtime/save/replay boundary must match.');";
validator = validator.slice(0, h538BlockStart) + h538TotalsReplacement + validator.slice(h538BlockEnd);

const h539TotalsLine = validator.split('\n').find((line) => line.includes('H539 totals and frozen runtime/save/replay boundary must match.'));
ensure(h539TotalsLine, 'Cannot locate H539 cumulative totals assertion.');
const h539TotalsReplacement = " const h539Baseline = actualLatestResearchBatch === 'H539' && sources.length === 2124 && claims.length === 2234 && groupEvents.length === 1590 && memberEvents.length === 5509 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 524 && historyMatrix.counts.checks === 523 && historyMatrix.counts.gap === 506;\n const h540Cumulative = actualLatestResearchBatch === 'H540' && sources.length === 2126 && claims.length === 2235 && groupEvents.length === 1591 && memberEvents.length === 5550 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 525 && historyMatrix.counts.checks === 524 && historyMatrix.counts.gap === 507;\n requireValue(coverageRaw.members.length === 421 && coverageRaw.member_years.length === 1304 && memberRosterRegister.date_evidence.length === 3673 && actualLatestResearchBatch === researchSummary.latest_research_batch && (h539Baseline || h540Cumulative) && researchSummary.h539_sources_added === 0 && researchSummary.h539_claims_added === 1 && researchSummary.h539_group_events_added === 1 && researchSummary.h539_member_event_candidates_added === 18 && researchSummary.h539_shared_member_topic_groups_added === 1 && researchSummary.h539_new_member_years_added === 0 && researchSummary.h539_date_evidence_facts_added === 18 && researchSummary.h539_identity_records_added === 0 && researchSummary.h539_runtime_changed === false && researchSummary.latest_batch_runtime_changed === false && historyMatrix.counts.runtime_verified_contracts === 0, 'H539 baseline/cumulative totals and frozen runtime/save/replay boundary must match.');";
validator = validator.replace(h539TotalsLine, h539TotalsReplacement);

const h540Check = `
check('H540 records the official BINGO! handshake schedule as planned slots, not confirmed attendance', () => {
  const article = sources.find((row) => row.id === 'AKB15-S2129');
  const archive = sources.find((row) => row.id === 'AKB15-S2130');
  const claim = claims.find((row) => row.id === 'AKB15-C2243');
  const event = groupEvents.find((row) => row.id === 'akb-2007-bingo-release-handshake-campaign-schedule');
  const candidates = memberEvents.filter((row) => row.topic_group === '2007_bingo_release_handshake_schedule_candidates');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H540');
  const report = readFileSync(resolve(root, 'docs/research/akb-2007-bingo-release-handshake-schedule-h540.md'), 'utf8');
  const rosterNames = ['柏木由紀','仲川遥香','菊地彩香','平嶋夏海','渡邊志穂','浦野一美','佐藤夏希','野呂佳代','米沢瑠美','仲谷明香','田名部生来','片山陽加','小林香菜','大堀恵','梅田彩佳','奥真奈美','渡辺麻友','多田愛佳','戸島花','成田梨紗','佐藤由加理','増山加弥乃','川崎希','駒谷仁美','小野恵令奈','河西智美','中西里菜','高橋みなみ','大島麻衣','小嶋陽菜','宮澤佐江','篠田麻里子','板野友美','前田敦子','秋元才加','大島優子','峯岸みなみ','松原夏海','早野薫','増田有華','大江朝美'];
  const slots = event?.planned_session_slots ?? [];
  requireValue(article?.url === 'https://ameblo.jp/akihabara48/entry-10039921936.html' && article?.published_at === null && article?.source_level === 'A_official_contemporaneous_event_notice' && article?.observed_via.includes('19 planned handshake session slots') && article?.observed_via.includes('may change') && archive?.url === 'https://ameblo.jp/akihabara48/archive3-200707.html' && archive?.observed_via.includes('month grouping'), 'H540 must retain the official schedule, July-archive month evidence and exact publication-date unknown.');
  requireValue(claim?.source_ids.join('|') === 'AKB15-S2129|AKB15-S2130' && claim?.event_date === '2007-07-17/2007-07-22' && claim?.known_since === null && claim?.claim.includes('19') && claim?.claim.includes('41 unique') && claim?.claim.includes('limited') && claim?.claim.includes('exact publication day'), 'H540 claim must preserve schedule scope, access limits and unknown announcement day.');
  requireValue(event?.event_date === '2007-07-17/2007-07-22' && event?.known_since === null && event?.member_names_ja.join('|') === rosterNames.join('|') && event?.member_ids.length === 41 && event?.related_event_ids.includes('akb-2007-bingo-site-jack-online-video-promotion-scheduled') && event?.actual_attendance.includes('Schedule only') && event?.event_access.includes('tickets were limited') && event?.playability.startsWith('research_only;') && slots.length === 19, 'H540 event must preserve all 19 planned slots and distinguish them from attendance.');
  requireValue(candidates.length === 41 && candidates.map((row) => row.member_name_ja).join('|') === rosterNames.join('|') && candidates.every((row) => row.member_year_counted === false && row.event_year === 2007 && row.known_since === null && Array.isArray(row.planned_session_slots) && row.planned_session_slots.length > 0 && row.source_ids.join('|') === 'AKB15-S2129|AKB15-S2130' && row.verification_status.includes('attendance are unverified')), 'H540 must index 41 named schedule candidates without counting completed member work.');
  requireValue(coverageRaw.members.length === 421 && coverageRaw.member_years.length === 1304 && coverageRaw.counts.source_member_event_candidate_rows === memberEvents.length && memberRosterRegister.date_evidence.length === 3673 && !memberRosterRegister.date_evidence.some((row) => (row.source_ids ?? []).some((id) => ['AKB15-S2129','AKB15-S2130'].includes(id))) && coverageRaw.counts.verified_member_year_denominator === null, 'H540 adds uncounted candidates only: no identity, member-year or date-presence additions.');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C2243' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && matrixRow?.partial_mechanism_verified === false && matrixRow?.tested_engine === null && report.includes('research-only') && report.includes('公告日期未知'), 'H540 matrix and report must preserve research-only status and the unresolved trigger date.');
  requireValue(sources.length === 2126 && claims.length === 2235 && groupEvents.length === 1591 && memberEvents.length === 5550 && historyMatrix.counts.rows === 525 && historyMatrix.counts.checks === 524 && historyMatrix.counts.gap === 507 && actualLatestResearchBatch === 'H540' && researchSummary.h540_sources_added === 2 && researchSummary.h540_claims_added === 1 && researchSummary.h540_group_events_added === 1 && researchSummary.h540_member_event_candidates_added === 41 && researchSummary.h540_shared_member_topic_groups_added === 1 && researchSummary.h540_new_member_years_added === 0 && researchSummary.h540_date_evidence_facts_added === 0 && researchSummary.h540_identity_records_added === 0 && researchSummary.h540_runtime_changed === false && researchSummary.latest_batch_runtime_changed === false && historyMatrix.counts.runtime_verified_contracts === 0, 'H540 totals and frozen runtime/save/replay boundary must match.');
});
`;
const resultMarker = '\nconst result = {\n';
ensure(validator.includes(resultMarker) && !validator.includes("check('H540 records the official BINGO! handshake schedule"), 'Cannot safely insert H540 validator check.');
validator = validator.replace(resultMarker, `\n${h540Check}${resultMarker}`);
const summaryMarker = 'summary.h539_validation_scope = result.scope;';
ensure(validator.includes(summaryMarker) && !validator.includes('summary.h540_validation_passed = result.passed;'), 'Cannot safely insert H540 summary fields.');
validator = validator.replace(summaryMarker, `${summaryMarker}\nsummary.h540_validated = result.failed === 0;\nsummary.h540_validation_passed = result.passed;\nsummary.h540_validation_failed = result.failed;\nsummary.h540_validation_scope = result.scope;`);

const report = [
  '# H540｜「BINGO!」發售週跨店握手會官方排程',
  '',
  '研究日期：2026-11-19｜狀態：research-only；未接入遊戲runtime、存檔或replay。',
  '',
  '## 來源與已知邊界',
  '',
  'AKB48 Official Blog 的「握手会参加メンバー決定」逐項列出2007年7月17日至22日共19個預定握手時段，地點分布於石丸ソフト１、石丸ソフト２及ヤマギワソフト，名單共有41個不重複姓名。AKB48官方2007年7月月別索引第3頁也列出該文標題，確認文章屬於7月檔案；正文與索引均未顯示確切發布日，故known_since保持unknown。',
  '',
  '官方公告以2007年7月18日發售的「BINGO!」特定版本購買作為參加券條件；券的派發方式依店舖而異、數量有限，活動當日另有CD銷售但可能售罄；排隊到時限仍可能來不及購買或握手；一次可從該場列出的成員中選一人，而預定成員可能更改。這些是官方當時公告的規則，不是已查到的實際抽選機率、票券數量、CD價格、全部場次是否完成或每位成員是否到場。',
  '',
  '## 共享排程候選與可玩故事草稿（未實作）',
  '',
  '- 可把19個場次當一張活動排程，不把41個姓名拆成41段獨立名場面；名單只表示官方預定參加該場，不計為完成的成員工作／個人到場／日期presence。',
  '- 虛構玩家可以先看哪一日與哪一位成員符合自己的偏好，再考慮上學、輪班、請假、路程與CD預算；可以選擇一場、改試另一日、想辦法存錢、延期、略過，或多年後才知道這份排程。若玩家抵達太晚或票券售罄，分支可以自然失敗或改道，不保證握手成功。',
  '- 公告日未查明，所以這份資料目前不能支撐「哪一天第一次得知」的精確觸發。所有選項都是研究草稿，並非已實作玩法或普遍粉絲經驗。',
  '',
  '## 入庫與驗收',
  '',
  '新增2來源（官方文章與官方月索引）／1主張／1跨日群體排程事件／41個具名但未計數的排程候選／1個matrix gap；0新增身份、人年、date-presence或已計數人年題材。19個時段的具體日期、時間、店舖與名單保留於事件JSON；同一成員重複出現時保留多個slot，不重複建身份。完整人年分母仍unknown。',
  '',
  '指定研究驗收器待執行。runtime／存檔／replay／凍結v0.11不變。',
  '',
  '## 來源',
  '',
  '- [AKB48 Official Blog：握手会参加メンバー決定](https://ameblo.jp/akihabara48/entry-10039921936.html)（官方正文；19個預定時段、成員名單及參加條件）',
  '- [AKB48 Official Blog：2007年7月月別アーカイブ 第3頁](https://ameblo.jp/akihabara48/archive3-200707.html)（官方月索引；只確認該文列於7月檔案，不含確切發布日）',
].join('\n') + '\n';

mkdirSync(backup, { recursive: true });
for (const file of [...Object.values(p), ...docs]) {
  const target = resolve(backup, file.replaceAll('/', '__'));
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, file), target);
}
write(p.sources, JSON.stringify(sources, null, 2) + '\n');
write(p.claims, JSON.stringify(claims, null, 2) + '\n');
write(p.events, JSON.stringify(events, null, 2) + '\n');
write(p.memberEvents, JSON.stringify(memberEvents, null, 2) + '\n');
write(p.coverage, JSON.stringify(coverage, null, 2) + '\n');
write(p.staged, JSON.stringify(staged, null, 2) + '\n');
write(p.roster, JSON.stringify(roster, null, 2) + '\n');
write(p.matrix, JSON.stringify(matrix, null, 2) + '\n');
write(p.summary, JSON.stringify(summary, null, 2) + '\n');
write(p.validator, validator);
write(reportPath, report);

console.log(JSON.stringify({
  batch: 'H540', backup,
  sources: sources.length, claims: claims.length, groupEvents: events.length,
  memberCandidates: memberEvents.length, newUncountedCandidates: people.length,
  identities: coverage.members.length, memberYears: coverage.member_years.length,
  dateFacts: roster.date_evidence.length, slots: sessions.length, uniqueScheduleNames: sourceNames.length,
  matrix: matrix.counts,
}, null, 2));
