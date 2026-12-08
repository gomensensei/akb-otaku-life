import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: `${base}sources.json`, claims: `${base}claims.json`, events: `${base}events.json`,
  members: `${base}member-events.json`, summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', coverage: `${chronology}member-year-coverage.json`,
  register: `${chronology}member-roster-register.json`, validator: 'scripts/validate-r15-research.mjs',
};
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const backupDir = resolve(root, 'output/r15/backups/H392-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) {
  const from = resolve(root, file), to = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(from), `Required H392 input missing: ${file}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const sources = JSON.parse(read(files.sources));
const claims = JSON.parse(read(files.claims));
const events = JSON.parse(read(files.events));
const memberEvents = JSON.parse(read(files.members));
const summary = JSON.parse(read(files.summary));
const matrix = JSON.parse(read(files.matrix));
const coverage = JSON.parse(read(files.coverage));
const register = JSON.parse(read(files.register));
let validator = read(files.validator);
need(summary.latest_research_batch === 'H391' && sources.length === 1532 && claims.length === 1565
  && events.length === 1152 && memberEvents.length === 4172
  && matrix.counts.rows === 379 && matrix.counts.checks === 378 && matrix.counts.gap === 361
  && coverage.counts.source_member_event_candidate_rows === 4172
  && coverage.counts.known_verified_member_year_records === 1011
  && register.counts.member_date_evidence_facts === 2706,
  'Expected the validated H391 baseline before H392.');

const sourceIds = ['AKB15-S1535', 'AKB15-S1536', 'AKB15-S1537'];
const claimIds = ['AKB15-C1566', 'AKB15-C1567', 'AKB15-C1568'];
const eventId = 'akb-2009-kagekidan-infinity-musical-run';
const topic = 'akb_2009_kagekidan_infinity_musical_and_casted_rehearsal';
const sourceUrls = [
  'https://ameblo.jp/akihabara48/entry-10357901137.html',
  'https://ticket-news.pia.jp/pia/news.do?newsCd=200910300004',
  'https://kittens.hateblo.jp/entry/20091107/1257604267',
];
need(!sources.some((row) => sourceIds.includes(row.id) || sourceUrls.includes(row.url))
  && !claims.some((row) => claimIds.includes(row.id))
  && !events.some((row) => row.id === eventId)
  && !memberEvents.some((row) => row.topic_group === topic)
  && !matrix.rows.some((row) => row.id === 'H392'),
  'An H392 source, claim, event, topic, or matrix row is already present; inspect before reusing.');

sources.push({
  id: sourceIds[0],
  title: 'AKB48 Official Blog：AKB歌劇団「∞・Infinity」出演者・一般発売・公演日程',
  url: sourceUrls[0], published_at: '2009-10-05T12:00:00+09:00',
  publication_date_status: 'Timestamp is printed on the official contemporaneous AKB48 Blog post.',
  retrieved_at: '2026-11-16', source_level: 'A_contemporaneous_official_announcement_directly_opened',
  observed_via: 'Directly opened the 2009-10-05 AKB48 Official Blog notice. It calls the production AKB48’s first musical; names four W-cast leads and ten other members; lists cast-specific dates, venue, reserved-seat price, presale windows, general sale date, and a planned visit bonus. This is an advance announcement, not an attendance, ticket inventory, or completed-run log.',
  content_sensitivity: 'public_performance_schedule_cast_ticket_metadata',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[0]],
  retrieval_status: 'directly_opened_contemporaneous_official_blog_announcement',
});
sources.push({
  id: sourceIds[1], title: 'チケットぴあ同期報道：AKB歌劇団「∞・Infinity」公開ゲネプロ與記者會',
  url: sourceUrls[1], published_at: '2009-10-30T20:00:00+09:00',
  publication_date_status: 'The page carries a 2009-10-30 20:00 publication timestamp.',
  retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_named_press_report_directly_opened',
  observed_via: 'Directly opened Ticket Pia’s dated contemporary report. It states that a public dress rehearsal and press conference took place on 2009-10-29, names 秋元才加・高橋みなみ・宮澤佐江・柏木由紀 and director 広井王子 as attendees, describes the musical as reworking songs from AKB48 theater stages, and reports a 14-performance run. The article does not provide a show-by-show as-run log or a complete cast for every performance.',
  content_sensitivity: 'public_press_event_and_performance_metadata',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[1]],
  retrieval_status: 'directly_opened_dated_contemporaneous_ticket_pia_report',
});
sources.push({
  id: sourceIds[2], title: '一位觀眾的《∞・Infinity》觀劇日誌（2009-11-07）',
  url: sourceUrls[2], published_at: '2009-11-07T23:31:00+09:00',
  publication_date_status: 'The public Hatena Blog page displays the post date and time.',
  retrieved_at: '2026-11-16', source_level: 'C_contemporaneous_first_person_attendee_review_directly_opened',
  observed_via: 'Directly opened one attendee’s 2009-11-07 review. The author says the 11/7 matinee of the 宮澤佐江・柏木由紀 pairing was that pair’s final performance and the author’s first visit to G-Rosso; the post contains subjective comments on the show and performers. This identifies one author’s experience, not a general audience view, ticket outcome, full date-specific cast, or proof of every scheduled performance.',
  content_sensitivity: 'single_person_fan_testimony_and_subjective_performance_review',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[2]],
  retrieval_status: 'directly_opened_contemporaneous_personal_review',
});

claims.push({
  id: claimIds[0],
  claim: 'AKB48 Official Blog於2009-10-05公布AKB歌劇団「∞・Infinity」為AKB48初次音樂劇，預定2009-10-30至11-08於シアターGロッソ演出，指定席5,500日圓；四位主演分成兩組Wキャスト，並逐場公布主角組別與時間。公告列ぴあプレリザーブ10月6日至9日、ローソン與e+先行10月6日至7日、一般發售10月11日，來場生写真只是預定特典。這些是當時公告的條件，不證明票券庫存、抽選結果、個別購票或所有場次完成。',
  source_ids: [sourceIds[0]], event_date: '2009-10-30', known_since: '2009-10-05',
  date_precision: 'Exact announced run dates, show slots, announcement timestamp, ticket dates and price; the post is an advance schedule.',
  verification_status: 'direct_contemporaneous_official_schedule_and_ticket_terms;_individual_access_and_run_outcomes_unknown',
  valid_from: null, valid_to: null, claim_type: 'AKB_KAGEKIDAN_INFINITY_ANNOUNCED_RUN_AND_TICKET_SCHEDULE',
  module: 'AKB48_LIVE_THEATER_AND_FAN_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'public_performance_cast_and_ticket_metadata',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'The official notice establishes the announced dates, the two lead pairings and their assigned slots, venue, face price and sale windows. It provides no inventory, applications, odds, ticket wins, admission results, travel costs or evidence that each announced performance was completed. The scheduled visit photo is not treated as proven distribution.',
  content_review_status: 'A fictional player event may condition awareness on age, local media access and interest; attendance choices can depend on distance, school/work/family schedule and discretionary funds. These are game assumptions, not historical facts. Do not promise tickets or invent draw odds; allow applying, waiting for general sale, missing the chosen cast, passing, or hearing about the show later.',
});
claims.push({
  id: claimIds[1],
  claim: 'チケットぴあ於2009-10-30的同期報道記錄前一日（10月29日）舉行公開ゲネプロ與記者會，並點名秋元才加、高橋みなみ、宮澤佐江、柏木由紀及広井王子出席；報道描述作品從劇場公演曲目中選曲重構，並把10月30日至11月8日的演出列為全14公演。這份記者會／預演報道與演出總數不等於逐場會後紀錄。',
  source_ids: [sourceIds[1]], event_date: '2009-10-29', known_since: '2009-10-30',
  date_precision: 'The public rehearsal and press-conference date is exact in the dated next-day report; the report states the run consists of 14 performances.',
  verification_status: 'dated_contemporaneous_press_report_of_public_genepuro_and_named_attendees;_not_a_show_by_show_as_run_log',
  valid_from: null, valid_to: null, claim_type: 'AKB_KAGEKIDAN_INFINITY_PUBLIC_REHEARSAL_AND_PRESS_CONFERENCE',
  module: 'AKB48_LIVE_THEATER_AND_MEMBER_PUBLIC_WORK', sensitivity: 'normal',
  content_sensitivity: 'public_named_member_work_and_media_event',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'The report supports these four members’ named attendance at the 2009-10-29 public rehearsal and press conference and identifies the work’s theatrical source material. It does not establish a complete cast on each show date, all 14 performances actually completed, fan access to the press event, or any individual fan’s awareness.',
  content_review_status: 'The work may enter a fictional player’s memory through later reporting, but the report’s publication date is after the pre-opening event. Do not backdate player knowledge or infer private member reactions.',
});
claims.push({
  id: claimIds[2],
  claim: '一名觀眾在2009-11-07 23:31發表《∞・Infinity》觀劇記錄，明言自己當日觀看宮澤佐江・柏木由紀組的午場千秋樂，並稱那是自己第一次到シアターGロッソ。文章中的演技與作品評價只代表該位作者；它不是入場名冊、票務結果、全觀眾反應或完整逐場cast紀錄。',
  source_ids: [sourceIds[2]], event_date: '2009-11-07', known_since: '2009-11-07',
  date_precision: 'Exact post date/time and the author’s explicitly identified same-day afternoon performance; personal testimony only.',
  verification_status: 'one_contemporaneous_first_person_attendee_account_of_2009-11-07_matinee;_subjective_and_source_limited',
  valid_from: null, valid_to: null, claim_type: 'SINGLE_FAN_ATTENDEE_REVIEW_OF_KAGEKIDAN_INFINITY',
  module: 'AKB48_FAN_MEMORY_AND_LIVE_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'single_person_fan_testimony',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'This source documents one person’s attendance and venue-specific first visit. It does not say this was the person’s first AKB48 event; the author’s aesthetic comments are personal opinion and cannot stand for fans generally.',
  content_review_status: 'Use only as an attributed example of one long-time theater-goer entering a different venue/production. A fictional player can be a first-time visitor, a veteran trying a new format, someone who cannot travel, or someone uninterested; never present the blogger’s view as the player’s or all fans’ reaction.',
});

const leadCast = [
  { id: 'akb-person:b264a34e48ed', name: '秋元才加', cohort: '2期', generation: 2, character: '村雨ルカ', group: 'A', priority: false },
  { id: 'akb-person:b74d55ad9b06', name: '高橋みなみ', cohort: '1期', generation: 1, character: '高島麻里亜', group: 'A', priority: true },
  { id: 'akb-person:6e30a19da54e', name: '宮澤佐江', cohort: '2期', generation: 2, character: '村雨ルカ', group: 'B', priority: false },
  { id: 'akb-person:d05fc2cc24fd', name: '柏木由紀', cohort: '3期', generation: 3, character: '高島麻里亜', group: 'B', priority: true },
];
const topicGroup = topic;
const memberRows = [];
for (const person of leadCast) {
  const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2009);
  const profile = coverage.members.find((row) => row.id === person.id);
  const cohortPath = coverage.cohorts.find((row) => row.cohort_label === person.cohort && row.generation === person.generation);
  need(year && profile && cohortPath, `Missing sourced 2009 member/year/cohort record for ${person.name}.`);
  need(!year.counted_topic_ids.includes(topicGroup), `${person.name} already has the H392 topic indexed.`);
  const slug = person.id.split(':')[1];
  const memberEventId = `akb15-member-h392-infinity-${slug}-2009`;
  const memberSourceIds = person.group === 'B' ? sourceIds : sourceIds.slice(0, 2);
  const memberClaimIds = person.group === 'B' ? claimIds : claimIds.slice(0, 2);
  const shared = {
    id: memberEventId, generation: person.generation, cohort: person.cohort,
    member_id: person.id, member_name_ja: person.name,
    event_date: '2009', announcement_date: '2009-10-05', known_since: '2009-10-30',
    kind: 'shared_akb_first_musical_and_named_lead_public_rehearsal', topic_group: topicGroup,
    related_event_id: eventId, related_event_ids: [eventId],
    source_ids: memberSourceIds, claim_ids: memberClaimIds,
    verification_status: 'One shared 2009 musical-work topic. The official notice assigns this person to a W-cast lead role and dates the announced run; Ticket Pia names the four leads at the public rehearsal and press conference on 2009-10-29. For the B pairing, one attendee separately reports the 2009-11-07 matinee. These records do not establish every show’s cast or completion, audience consensus, or player attendance.',
    content_sensitivity: 'public_group_stage_work_metadata; no member-to-player feeling or private motive inferred',
    member_year_counted: true,
    research_target_tier: person.priority ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
    participation_role: `Wキャスト主演組${person.group}の${person.character}役。公式公告はこの組の出演予定日を列記し、チケットぴあは2009-10-29公開ゲネプロ・記者会見への出席を確認。全公演への出席は推定しない。`,
    playability: 'research_only; the announced cast-specific dates can create a fictional schedule conflict for a student, worker, caregiver, distant or overseas player. A player may apply during the stated presale, wait for general sale, prefer the other cast, miss the show, hear about it later, or ignore it. Travel/time assumptions, ticket outcomes and application odds are not sourced; no branch guarantees admission.',
    date_precision: 'Year-only shared work topic. Exact public rehearsal/press event: 2009-10-29 per Ticket Pia; one attendee identifies the 2009-11-07 afternoon B-cast finale. These do not establish all show-by-show attendance or completed-run scope.',
    scope_note: 'Count at most one shared 2009 topic for this musical. Store exact dated activity presence separately. Keep the official announced cast schedule, the press report and the single fan testimony at their distinct evidence levels; do not turn subjective review into a member trait or universal fan opinion.',
  };
  memberRows.push(shared);

  year.counted_topic_ids = [...new Set([...year.counted_topic_ids, topicGroup])].sort();
  year.counted_topic_count = year.counted_topic_ids.length;
  profile.event_count_by_verified_year ??= {};
  profile.event_count_by_verified_year['2009'] = year.counted_topic_count;
  profile.source_ids = [...new Set([...(profile.source_ids ?? []), ...memberSourceIds])];
  profile.roster_source_status = `${profile.roster_source_status ?? ''}; H392: AKB歌劇団「∞・Infinity」official notice records a 2009 W-cast lead role; Ticket Pia names the lead at the 2009-10-29 public rehearsal/press conference. This is dated work presence only, not a formal or continuous membership boundary.`;
  const presenceDates = [{ date: '2009-10-29', source: sourceIds[1], status: 'Contemporary next-day Ticket Pia report names this lead at the public rehearsal and press conference; one date-specific activity-presence slice only.' }];
  if (person.group === 'B') presenceDates.push({ date: '2009-11-07', source: sourceIds[2], status: 'One attendee review names the 宮澤佐江・柏木由紀 matinee pairing and says the author watched its final performance; personal testimony, one date only.' });
  for (const presence of presenceDates) {
    const fact = {
      member_id: person.id, cohort_label: person.cohort, cohort_path_labels: [person.cohort],
      fact_type: 'date_specific_public_activity_presence', date_value: presence.date,
      date_precision: 'day', source_ids: [presence.source], status: presence.status,
      interpretation: 'One sourced public-activity date only. It does not establish formal accession, continuous membership, complete cast or attendance at other performances.',
    };
    register.date_evidence.push(fact);
    profile.membership_intervals_verified.push({
      valid_from: null, valid_to: null, activity_presence_at: presence.date,
      interval_type: presence.date === '2009-10-29'
        ? 'one-date named public rehearsal and press-conference presence; not a formal accession or continuous membership interval'
        : 'one date-specific public performance presence in a single attendee report; not a formal accession or continuous membership interval',
      source_ids: [presence.source], verification_status: presence.status,
      scope: 'This dated activity point must not be expanded to other run dates or used to infer a continuous membership interval.',
    });
  }
  profile.member_event_candidates.push({
    id: memberEventId, event_date: '2009', event_year: 2009, kind: shared.kind,
    topic_group: topicGroup, source_ids: memberSourceIds,
    verification_status: shared.verification_status, counted_toward_member_year_target: true,
  });
  cohortPath.member_event_candidate_ids.push(memberEventId);
  cohortPath.member_event_candidate_record_count = cohortPath.member_event_candidate_ids.length;
}

const scheduledPerformances = [
  ['2009-10-30', '18:30', 'B'],
  ['2009-10-31', '13:30', 'A'], ['2009-10-31', '18:00', 'B'],
  ['2009-11-01', '13:30', 'B'], ['2009-11-01', '18:00', 'A'],
  ['2009-11-02', '18:30', 'B'],
  ['2009-11-03', '13:30', 'A'], ['2009-11-03', '18:00', 'B'],
  ['2009-11-04', '18:30', 'A'], ['2009-11-05', '18:30', 'B'],
  ['2009-11-06', '18:30', 'A'],
  ['2009-11-07', '13:30', 'B'], ['2009-11-07', '18:00', 'A'],
  ['2009-11-08', '13:30', 'A'],
].map(([date, time, cast]) => ({ date, time, lead_cast: cast, status: 'announced_schedule', source_id: sourceIds[0] }));
need(scheduledPerformances.length === 14, 'The official date/time list must contain fourteen unique performance slots.');
events.push({
  id: eventId, generation: null, member_ids: leadCast.map((x) => x.id),
  member_names_ja: leadCast.map((x) => x.name),
  announced_member_names_ja: ['秋元才加', '高橋みなみ', '宮澤佐江', '柏木由紀', '中田ちさと', '佐藤夏希', '片山陽加', '田名部生来', '中塚智実', '仲谷明香', '米沢瑠美', '岩佐美咲', '内田眞由美', '野中美郷'],
  event_date: '2009-10-30', event_end_date: '2009-11-08', known_since: '2009-10-05',
  kind: 'akb48_first_musical_announced_run_with_public_rehearsal_and_single_attendee_report',
  source_ids: sourceIds, claim_ids: claimIds,
  verification_status: 'The official notice provides the 14 dated/time cast-specific schedule slots and ticket terms. Ticket Pia reports a 2009-10-29 public rehearsal/press conference with four named leads and describes a 14-performance run. One attendee’s 2009-11-07 review supports their own attendance at the B-cast afternoon finale. No full show-by-show completion or attendance ledger was found.',
  actual_attendance: 'Ticket Pia’s next-day report names 秋元才加・高橋みなみ・宮澤佐江・柏木由紀 at the 2009-10-29 public rehearsal and press conference. One personal review posted 2009-11-07 reports watching that afternoon’s 宮澤佐江・柏木由紀-pair final performance. These sources do not establish all fourteen shows were completed, the complete cast at the reported matinee, total attendance, or any player’s ticket result.',
  playability: 'research_only; the announcement can be discovered by a fictional player only if their media access and interests lead them to it. The lead-pair/date table enables a real schedule choice: the player may prefer one cast, have a school/work/family conflict, consider travel and the 5,500-yen listed face price, apply in a dated presale, try general sale, pass, or miss the run. Travel budgets and work/school schedules are game assumptions; ticket odds, stock and admission results remain unknown. No result is guaranteed.',
  scope_note: 'One musical production and one shared topic per named lead in 2009. Four leads only are mapped to exact 2009-10-29 press/rehearsal presence; the B pair also has one source-limited 2009-11-07 attendee report. The other announced members remain in the group cast context, not inferred as date-specific attendees. Fan review is one person’s taste, not community consensus.',
  scheduled_performances: scheduledPerformances,
  ticket_access: {
    venue: 'シアターGロッソ', reserved_seat_face_price_jpy: 5500,
    advance_options: [
      { channel: 'ぴあプレリザーブ', dates: '2009-10-06 to 2009-10-09', status: 'announced_presale_window', source_id: sourceIds[0] },
      { channel: 'ローソンチケット プレリクエスト', dates: '2009-10-06 to 2009-10-07', status: 'announced_presale_window', source_id: sourceIds[0] },
      { channel: 'e+ プレオーダー', dates: '2009-10-06 to 2009-10-07', status: 'announced_presale_window', source_id: sourceIds[0] },
    ],
    general_sale_date: '2009-10-11', general_sale_status: 'announced', source_id: sourceIds[0],
    ticket_inventory: 'unknown', application_count: 'unknown', draw_odds: 'unknown', individual_results: 'unknown',
    visit_bonus: 'A special AKB歌劇団 bromide was announced as a planned visitor benefit; distribution was not verified.',
  },
  fan_testimony: {
    source_id: sourceIds[2], date: '2009-11-07', account_type: 'single_person_first_person_review',
    supported: 'The author reports attending the afternoon B-pair final performance and that it was their first visit to G-Rosso.',
    not_supported: 'This was not stated to be the author’s first AKB48 event; the account does not generalize to other fans, establish ticket odds or verify every performance.',
  },
  related_event_ids: [],
});
memberEvents.push(...memberRows);
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.updated_at = '2026-11-16';
register.counts.member_date_evidence_facts = register.date_evidence.length;
need(register.counts.member_date_evidence_facts === 2712, 'H392 should add exactly six sourced date-evidence facts.');

const historyRow = {
  id: 'H392', subject: 'AKB歌劇団「∞・Infinity」：Wキャスト排期、公開ゲネプロ與一名觀眾的場次記憶',
  year_range: '2009-10-05 announcement; announced run 2009-10-30 to 2009-11-08; 2009-10-29 public rehearsal and 2009-11-07 B-pair matinee have separate dated evidence.',
  claim_ids: claimIds, claim_source: `${base}claims.json`,
  research_status: 'The official announcement directly lists the cast-specific 14-slot schedule, venue, price and sale windows. Ticket Pia names four leads at a public rehearsal/press conference on 2009-10-29 and describes the production. One attendee’s same-day review reports the B-cast 11/7 matinee and a first G-Rosso visit. All fourteen show outcomes, ticket availability/results, audience size and complete date-specific casts remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep one shared musical topic per sourced lead member, with exact-date activity presence stored separately. Model only announced dates/sale windows as historical availability; distinguish the named 10/29 press-rehearsal attendees and one 11/7 personal attendee account from scheduled roles. Do not infer all-show completion, ticket odds/results, universal fan opinion or player access. Fictional choices may depend on residence/travel, school/work/family timetable, interest and available funds, and must allow applying without guaranteed admission, choosing another cast/date, waiting, missing, declining or learning later. Research-only; no runtime, save/replay or frozen-v0.11 changes.',
  evidence: [
    ...sourceIds.map((id) => `${base}sources.json#${id}`),
    ...claimIds.map((id) => `${base}claims.json#${id}`),
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    ...memberRows.map((row) => `${base}member-events.json#${row.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H392 adds three sources/claims, one group research row, four counted 2009 lead-work candidates, six date-specific presence facts and one runtime-gap matrix row. It creates no new member identity or year; all ticket odds, player attendance and unrecorded show outcomes remain unknown.',
};
matrix.rows.push(historyRow);
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

summary.sources += 3; summary.claims += 3; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.member_date_evidence_facts = register.date_evidence.length;
summary.early_member_event_candidates += 4;
summary.history_matrix_rows += 1; summary.history_matrix_checks += 1; summary.history_matrix_gaps += 1;
summary.current_history_matrix = { rows: matrix.counts.rows, checks: matrix.counts.checks,
  fully_verified_contracts: matrix.counts.fully_verified_contracts,
  partial_mechanism: matrix.counts.partial_mechanism, gap: matrix.counts.gap,
  reference_study_only: matrix.counts.reference_study_only };
summary.latest_research_batch = 'H392';
summary.latest_research_batch_date = '2026-11-16';
summary.latest_research_batch_note = 'H392 adds the AKB48 first-musical announcement and cast-specific 14-slot schedule, a dated report naming four leads at the 2009-10-29 public rehearsal/press conference, and one attendee’s 2009-11-07 matinee account. These document one shared work and limited point-presence only; ticket results, all-show completion and player access remain unknown.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 3; summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 1; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 4; summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_date_presence_facts_added = 6; summary.latest_batch_date_evidence_facts_added = 6;
summary.latest_batch_date_evidence_rows_added = 6; summary.latest_batch_identities_added = 0;
summary.latest_batch_member_event_rows = 4; summary.latest_batch_member_event_candidates_added = 4;
summary.latest_batch_member_names = leadCast.map((x) => x.name);
summary.latest_batch_member_year_pairs = leadCast.map((x) => `${x.name}@2009`);
summary.latest_batch_topic_counts = Object.fromEntries(leadCast.map((person) => [person.name,
  coverage.member_years.find((row) => row.member_id === person.id && row.year === 2009).counted_topic_count]));
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_existing_member_rows_enriched = 0;
summary.latest_batch_existing_group_events_enriched = 0;
summary.latest_batch_existing_group_events_linked = 0;
summary.latest_batch_identity_records_added = 0; summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_duplicate_member_rows_removed = 0; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_member_event_rows_promoted = 0; summary.latest_batch_scoped_count_records_added = 0;
summary.latest_batch_runtime_changes = 0;
summary.latest_batch_source_note = 'S1535 is the directly opened 2009-10-05 official cast/sale notice; S1536 is Ticket Pia’s 2009-10-30 report of the 10/29 public rehearsal and press conference; S1537 is one 2009-11-07 attendee review of the B-pair matinee. The latter is a single fan account and does not establish other fans’ views or all show outcomes.';
summary.latest_batch_note = 'Only four source-named W-cast leads receive one shared production topic each. Exact date facts are limited to the four named public-rehearsal attendees and the two members named in one attendee’s 11/7 matinee account; no complete show-day rosters or player-access claims are inferred.';
summary.latest_batch_counts = { sources: 3, claims: 3, group_events_added: 1,
  group_events_updated: 0, member_event_candidates_added: 4, member_years_added: 0,
  identities_added: 0, date_presence_facts_added: 6, date_evidence_rows_added: 6, matrix_rows_added: 1 };
summary.h392_sources_added = 3; summary.h392_claims_added = 3; summary.h392_group_events_added = 1;
summary.h392_member_event_candidates_added = 4; summary.h392_member_years_added = 0;
summary.h392_date_presence_facts_added = 6; summary.h392_date_evidence_facts_added = 6;
summary.h392_runtime_changed = false; summary.h392_matrix_rows_added = 1;

const h391Exact = "historyMatrix.counts.rows===379&&historyMatrix.counts.checks===378&&historyMatrix.counts.gap===361&&sources.length===1532&&claims.length===1565&&groupEvents.length===1152&&memberEvents.length===4172&&researchSummary.latest_research_batch==='H391'";
need(validator.includes(h391Exact), 'Could not find H391 strict total assertion to extend safely.');
validator = validator.replace(h391Exact,
  "historyMatrix.counts.rows>=379&&historyMatrix.counts.checks>=378&&historyMatrix.counts.gap>=361&&sources.length>=1532&&claims.length>=1565&&groupEvents.length>=1152&&memberEvents.length>=4172&&['H391','H392'].includes(researchSummary.latest_research_batch)");
need(validator.includes('memberRosterRegister.counts.member_date_evidence_facts===2706'), 'Could not find H391 date-fact assertion.');
validator = validator.replace('memberRosterRegister.counts.member_date_evidence_facts===2706', 'memberRosterRegister.counts.member_date_evidence_facts>=2706');
validator = validator.replace(/\[((?:'H\d+',)*'H\d+'),'H391'\]\.includes\(researchSummary\.latest_research_batch\)/g,
  "[$1,'H391','H392'].includes(researchSummary.latest_research_batch)");
need(!validator.includes("['H390','H391'].includes(researchSummary.latest_research_batch)"),
  'H392 must be added to each applicable historical latest-batch allowlist.');
const h392Check = `check('H392 keeps the first musical, announced W-cast access, and single-fan testimony at separate evidence levels',()=>{
  const ids=['AKB15-S1535','AKB15-S1536','AKB15-S1537'], claimIds=['AKB15-C1566','AKB15-C1567','AKB15-C1568'];
  const event=groupEvents.find(x=>x.id==='akb-2009-kagekidan-infinity-musical-run'), row=historyMatrix.rows.find(x=>x.id==='H392');
  const topic='akb_2009_kagekidan_infinity_musical_and_casted_rehearsal';
  const names=['秋元才加','高橋みなみ','宮澤佐江','柏木由紀'];
  const members=memberEvents.filter(x=>x.topic_group===topic), years=names.map(name=>coverage.member_years.find(y=>y.name_ja===name&&y.year===2009));
  const dateRows=memberRosterRegister.date_evidence.filter(x=>x.source_ids.some(id=>ids.slice(1).includes(id)));
  requireValue(ids.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id)),'H392 must retain the official notice, contemporary press report and fan testimony.');
  requireValue(sources.find(x=>x.id===ids[0])?.published_at==='2009-10-05T12:00:00+09:00'&&claims.find(x=>x.id===claimIds[0])?.claim.includes('5,500日圓')&&claims.find(x=>x.id===claimIds[0])?.claim.includes('不證明票券庫存'),'H392 must preserve published price/sales terms as an announcement, not guaranteed access.');
  requireValue(event?.scheduled_performances.length===14&&new Set(event.scheduled_performances.map(x=>x.date+'T'+x.time)).size===14&&event?.ticket_access.draw_odds==='unknown'&&event?.ticket_access.individual_results==='unknown','H392 must preserve all fourteen official slots without inventing odds or outcomes.');
  requireValue(claims.find(x=>x.id===claimIds[1])?.claim.includes('2009-10-29')&&claims.find(x=>x.id===claimIds[2])?.scope.includes('does not say this was the person’s first AKB48 event'),'H392 must distinguish the four press-rehearsal leads from one author’s venue-specific first visit.');
  requireValue(members.length===4&&members.every(x=>x.member_year_counted===true&&x.event_date==='2009'&&x.source_ids.includes(ids[1])&&x.topic_group===topic),'H392 must add one shared year-topic for only the four named leads.');
  requireValue(years.length===4&&years.every(x=>x?.counted_topic_ids.includes(topic)&&x.counted_topic_count===x.counted_topic_ids.length),'H392 must update existing 2009 member-year topic indexes without creating new years.');
  requireValue(dateRows.length===6&&register.counts.member_date_evidence_facts===2712&&coverage.counts.known_verified_member_year_records===1011,'H392 must add four 10/29 point-presence rows and two 11/7 attendee point-presence rows, preserving the unknown full year denominator.');
  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===380&&historyMatrix.counts.checks===379&&historyMatrix.counts.gap===362&&sources.length===1535&&claims.length===1568&&groupEvents.length===1153&&memberEvents.length===4176&&researchSummary.latest_research_batch==='H392'&&researchSummary.latest_batch_runtime_changed===false,'H392 totals must reconcile while remaining research-only.');
  requireValue(matrixCountsAreCoherent&&coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.unique_member_identity_records===421,'H392 counters must reconcile with canonical member rows and existing matrix status counts.');
});
`;
need(!validator.includes("check('H392 keeps the first musical"), 'H392 validator case already exists.');
const h391Marker = "check('H391 keeps the Team B animation as one year-only shared project";
need(validator.includes(h391Marker), 'Cannot locate H391 validator insertion point.');
validator = validator.replace(h391Marker, `${h392Check}\n${h391Marker}`);

write(files.sources, sources); write(files.claims, claims); write(files.events, events);
write(files.members, memberEvents); write(files.summary, summary); write(files.matrix, matrix);
write(files.coverage, coverage); write(files.register, register);
writeFileSync(resolve(root, files.validator), validator, 'utf8');

console.log(JSON.stringify({ batch: 'H392', sourcesAdded: 3, claimsAdded: 3, groupEventsAdded: 1,
  leadMemberTopicsAdded: memberRows.length, datePresenceFactsAdded: 6,
  newIdentities: 0, newMemberYears: 0, matrix: matrix.counts,
  runtimeChanged: false, backupDir }, null, 2));
