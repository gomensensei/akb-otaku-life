import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: `${base}sources.json`, claims: `${base}claims.json`, events: `${base}events.json`, members: `${base}member-events.json`,
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  coverage: `${chronology}member-year-coverage.json`, register: `${chronology}member-roster-register.json`, validator: 'scripts/validate-r15-research.mjs',
};
const text = (p) => readFileSync(resolve(root, p), 'utf8');
const read = (p) => JSON.parse(text(p));
const write = (p, v) => writeFileSync(resolve(root, p), v, 'utf8');
const json = (p, v) => write(p, `${JSON.stringify(v, null, 2)}\n`);
const need = (ok, message) => { if (!ok) throw new Error(message); };

const backup = resolve(root, 'output/r15/backups/H400-2026-11-16');
mkdirSync(backup, { recursive: true });
const docs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
for (const p of [...Object.values(files), ...docs]) {
  const src = resolve(root, p), dst = resolve(backup, p.replaceAll('/', '__'));
  need(existsSync(src), `Missing H400 input: ${p}`);
  if (!existsSync(dst)) copyFileSync(src, dst);
}

const sources = read(files.sources), claims = read(files.claims), events = read(files.events), memberEvents = read(files.members);
const summary = read(files.summary), matrix = read(files.matrix), coverage = read(files.coverage), roster = read(files.register);
let validator = text(files.validator);
need(summary.latest_research_batch === 'H399' && sources.length === 1563 && claims.length === 1599 && events.length === 1174
  && memberEvents.length === 4259 && coverage.counts.known_verified_member_year_records === 1012
  && coverage.counts.verified_member_year_denominator === null && roster.counts.member_date_evidence_facts === 2735
  && matrix.counts.rows === 387 && matrix.counts.checks === 386 && matrix.counts.gap === 369,
  'Expected validated H399 baseline; do not apply over another batch.');

const sourceIds = ['AKB15-S1566', 'AKB15-S1567', 'AKB15-S1568', 'AKB15-S1569'];
const claimIds = ['AKB15-C1600', 'AKB15-C1601', 'AKB15-C1602', 'AKB15-C1603'];
const urls = [
  'https://www.akb48.co.jp/news/detailpage/4420',
  'https://akiba.keizai.biz/headline/2581/',
  'https://news.mynavi.jp/article/20110930-a020/',
  'https://weekly.ascii.jp/elem/000/002/606/2606998/',
];
const ids = {
  announcement: 'akb-2011-akihabara-cafe-opening-announcement-and-reservations',
  opening: 'akb-2011-akihabara-cafe-shop-opening-and-access-model',
  press: 'akb-2011-akihabara-cafe-opening-press-event-six-members',
};
const topic = 'akb_2011_akihabara_cafe_opening_press_member_group_work';
const names = ['篠田麻里子', '板野友美', '高橋みなみ', '渡辺麻友', '宮澤佐江', '横山由依'];
const people = names.map((name) => coverage.members.find((x) => x.name_ja === name));
need(people.every(Boolean), 'H400 must resolve every named attendee through the shared member identity table.');
need(!sources.some((x) => sourceIds.includes(x.id)) && !claims.some((x) => claimIds.includes(x.id))
  && !events.some((x) => Object.values(ids).includes(x.id)) && !matrix.rows.some((x) => x.id === 'H400')
  && !memberEvents.some((x) => x.topic_group === topic)
  && people.every((p) => !roster.date_evidence.some((x) => x.member_id === p.id && x.date_value === '2011-09-29')),
  'H400 sources, events, topic, or date-presence facts already exist.');
for (const p of people) need(coverage.member_years.some((x) => x.member_id === p.id && x.year === 2011),
  `H400 named member lacks a verified 2011 member-year: ${p.name_ja}`);

const sourceRows = [
  {
    id: sourceIds[0], title: 'AKB48官方公告：AKB48カフェ＆ショップ秋葉原開幕與預約開始', url: urls[0], published_at: '2011-09-25',
    publication_date_status: 'Official notice displays 2011-09-25; the planned grand opening is 2011-09-29 at 15:00.', retrieved_at: '2026-11-16',
    source_level: 'A_official_group_advance_notice_directly_opened',
    observed_via: 'Directly opened AKB48 official notice. It announces the September 29 15:00 grand opening, describes the theater/video, cafe, private-room, shop and takeaway areas, and says reservation acceptance for reservable theater seats began on September 25. An advance notice is not proof that any fictional visitor booked or entered.',
    content_sensitivity: 'public venue announcement and optional historical fan access', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[0], claimIds[1]], retrieval_status: 'directly_opened_official_advance_notice',
  },
  {
    id: sourceIds[1], title: 'アキバ経済新聞同期報道：秋葉原駅前のAKB48カフェ＆ショップ開店', url: urls[1], published_at: '2011-09-30',
    publication_date_status: 'Article dated 2011-09-30 and states the shop opened on September 29.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporaneous_local_business_report_directly_opened',
    observed_via: 'Directly opened same-week local report. It gives the shop address at 千代田区神田花岡町1, describes a 136-inch screen, recent theater performances shown daily, buffet, reservation-based theater and private room, a café described as free-visit with some reserved seats, and 11:00–23:00 hours. Reported costs and procedures are period-specific, not current venue facts.',
    content_sensitivity: 'public venue operations, period-specific prices and optional spending', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[1], claimIds[3]], retrieval_status: 'directly_opened_contemporaneous_local_report',
  },
  {
    id: sourceIds[2], title: 'マイナビニュース同期報道：秋葉原カフェ開幕與六名成員記者會', url: urls[2], published_at: '2011-09-30',
    publication_date_status: 'Article dated 2011-09-30; it describes the September 29 opening-day press conference.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporaneous_national_entertainment_report_directly_opened',
    observed_via: 'Directly opened contemporary report. It names 篠田麻里子, 板野友美, 高橋みなみ, 渡辺麻友, 宮澤佐江 and 横山由依 as appearing at the September 29 press conference. It describes a 136-inch screen, member-designed dishes, room capacity and period-specific ticket/menu details. Member statements are not copied or generalized into private personality claims.',
    content_sensitivity: 'named public press appearance and period-specific venue information; no private interaction inferred', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[1], claimIds[2], claimIds[3]], retrieval_status: 'directly_opened_contemporaneous_report',
  },
  {
    id: sourceIds[3], title: '週刊アスキー同期現場報道：AKBカフェ開幕記者會與店內分區', url: urls[3], published_at: '2011-09-29',
    publication_date_status: 'Report updated 2011-09-29 17:00 and describes the press event on opening day.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporaneous_technology_press_event_report_directly_opened',
    observed_via: 'Directly opened same-day report. It names the same six members at a press presentation, locates the shop next to ガンダムカフェ near 秋葉原駅電気街口, and describes the theater screen, cafe, private room and takeout/shop features. It is a press report, not a full public attendee list or proof that members later visited as ordinary customers.',
    content_sensitivity: 'named public press appearance; no later unannounced member visits inferred', rights_status: 'limited_factual_paraphrase_only',
    claims: [claimIds[2]], retrieval_status: 'directly_opened_same_day_report',
  },
];
sources.push(...sourceRows);
const chronologySource = sources.find((x) => x.id === 'AKB15-S01');
need(chronologySource, 'H400 must reuse the existing official chronology source instead of cloning its URL.');
chronologySource.claims = [...new Set([...(chronologySource.claims ?? []), claimIds[0], claimIds[1]])];

const claimsToAdd = [
  {
    id: claimIds[0], claim: 'AKB48官方2011-09-25公告預告AKB48カフェ＆ショップ秋葉原於9月29日15時開幕，並稱當日起可預約部分席位；現行官方Chronicle將9月29日記為Grand Opening，アキバ経済新聞9月30日亦報道該店已於前日開幕。公告時間、實際開店與玩家是否到訪分開處理。',
    source_ids: ['AKB15-S01', sourceIds[0], sourceIds[1]], event_date: '2011-09-25/2011-09-29', known_since: '2011-09-25',
    date_precision: 'Official advance notice dated September 25 gives 15:00 opening time; official Chronicle and contemporaneous report identify the September 29 opening.',
    verification_status: 'Official announcement and official chronology cross-checked with same-week local report; no player booking or attendance inferred.',
    valid_from: null, valid_to: null, claim_type: '2011_AKIBAHARA_CAFE_OPENING_AND_RESERVATION_ANNOUNCEMENT', module: 'AKB48_PHYSICAL_FAN_SPACES_AND_DELAYED_ACCESS',
    sensitivity: 'normal', content_sensitivity: 'Public venue schedule and optional reservation.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The booking start and announced opening do not establish seat availability, price for every area, an individual visit, or an actual booking.',
    content_review_status: 'Allow plan, delay, pass-by, menu visit, shop-only visit and later report discovery; do not require a purchase or a meeting with a member.',
  },
  {
    id: claimIds[1], claim: '官方公告將店內分為播放劇場公演映像的大螢幕「シアター」、可交談用的咖啡區、最多16人的DVD／書籍個室、官方商品店及外帶；同期アキバ経済新聞補充136吋屏幕、每日播放一週前的劇場公演、営業時間11時至23時等描述。這是2011年的店舖設計資料，不推論玩家看過特定公演或成員現身。',
    source_ids: ['AKB15-S01', sourceIds[0], sourceIds[1], sourceIds[2], sourceIds[3]], event_date: '2011-09-29', known_since: '2011-09-25',
    date_precision: 'Official opening notice and contemporaneous local and national reporting describe the opening-era venue.',
    verification_status: 'Official planned features cross-checked with contemporaneous reports; daily schedule is reported by local media, not a complete as-run log.',
    valid_from: null, valid_to: null, claim_type: '2011_AKIBAHARA_CAFE_FEATURED_AREAS_AND_SCREENING_MODEL', module: 'AKB48_PHYSICAL_FAN_SPACES_AND_DELAYED_ACCESS',
    sensitivity: 'normal', content_sensitivity: 'Optional food, viewing, social gathering and merchandise routes.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'No proof that every advertised feature was available every day or that any specific member recording was on screen during a fictional visit.',
    content_review_status: 'Differentiate the theater seat, cafe area, private room, shop and takeout; preserve no-spend and no-visit routes.',
  },
  {
    id: claimIds[2], claim: 'マイナビニュース與週刊アスキー的同期報道均列出六名成員在2011-09-29開幕日記者會出席：篠田麻里子、板野友美、高橋みなみ、渡辺麻友、宮澤佐江、横山由依。此為六人共同的一項公開工作／記者會題材，並非店內一般營業日的固定成員名單、完整開幕參與者名單或玩家與成員有私人接觸的證據。',
    source_ids: [sourceIds[2], sourceIds[3]], event_date: '2011-09-29', known_since: '2011-09-29',
    date_precision: 'Both contemporary reports name the participants and the September 29 opening-day press appearance.',
    verification_status: 'Two independently published contemporaneous reports name the same six public press-event attendees; no other opening cast inferred.',
    valid_from: null, valid_to: null, claim_type: '2011_AKIBAHARA_CAFE_OPENING_PRESS_ATTENDEES', module: 'AKB48_MEMBER_PUBLIC_WORK_AND_LOCAL_FAN_SPACES',
    sensitivity: 'normal', content_sensitivity: 'Named public work; no fabricated quotes or personal fan reactions.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Counts one shared press-event topic and one date-specific reported appearance for each named member; no continuous membership boundary is inferred.',
    content_review_status: 'Use as an option to notice the press report or learn of the venue; do not portray any member as seeing, greeting or liking the player.',
  },
  {
    id: claimIds[3], claim: '同期價格／入場說法依媒體分開保留：アキバ経済新聞稱シアター預約席2,700日圓、個室預約10,000日圓，並描述咖啡區為自由來店（部分預約席）；マイナビ報道另稱咖啡區票券2,000日圓含飲品吧、餐點及紀念合照，並稱個室10,000日圓／2小時、シアター2,700日圓。兩篇對咖啡區「自由來店」與「票券」描述未說明適用條件如何對應，故具體咖啡區收費／服務範圍保留為source discrepancy；不把任一價格視為玩家必須支出或所有座位的通用規則。',
    source_ids: [sourceIds[1], sourceIds[2]], event_date: '2011-09-29/2011-09-30', known_since: '2011-09-30',
    date_precision: 'Contemporaneous local and national reports published September 30 describe opening-era prices and access; the cafe-area descriptions differ.',
    verification_status: 'Reported theater and private-room amounts align across both reports; cafe-area entry/price wording is unresolved and attributed to each report.',
    valid_from: null, valid_to: null, claim_type: '2011_AKIBAHARA_CAFE_REPORTED_PRICES_AND_ACCESS_DISCREPANCY', module: 'AKB48_PHYSICAL_FAN_SPACES_AND_OPTIONAL_SPENDING',
    sensitivity: 'normal', content_sensitivity: 'Historical price information; never a success requirement.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Prices are nominal 2011 reported prices, not current prices, verified universal terms, or evidence of a fictional player’s affordability.',
    content_review_status: 'Keep cafe charge applicability unknown; allow no-spend route, compare venue areas, postpone, or decline.',
  },
];
claims.push(...claimsToAdd);

const event = (id, kind, date, src, claimIdsForEvent, status, playability, scope, extra = {}) => ({
  id, generation: null, member_ids: [], member_names_ja: [], event_date: date, event_end_date: null,
  known_since: null, kind, source_ids: src, claim_ids: claimIdsForEvent, verification_status: status,
  playability, scope_note: scope, ...extra,
});
const eventRows = [
  event(ids.announcement, 'official_advance_announcement_and_reservable_seat_window', '2011-09-25', [sourceIds[0]], [claimIds[0]],
    'Official notice announces the September 29 15:00 opening and says reservations for reservable seats opened September 25; no booking result or availability history is supplied.',
    'research_only; the player may see the announcement, ask a friend about the new venue, consider booking, defer until after exams or shifts, or ignore it. A notice does not create an available seat or guarantee a reservation.',
    'Separate the announcement date, planned opening and player access; exact booking availability and ticket inventory are unknown.',
    { announced_opening: '2011-09-29 15:00 JST', reservation_acceptance_started: '2011-09-25', reservation_scope: 'some reservable seats; exact allocation unknown' }),
  event(ids.opening, 'akihabara_official_cafe_shop_grand_opening_and_multiarea_fan_access', '2011-09-29', ['AKB15-S01', sourceIds[0], sourceIds[1]], [claimIds[0], claimIds[1], claimIds[3]],
    'Official chronology records the grand opening and the official advance notice plus same-week local report describe the store and its opening-era service model. Cafe entry/price terms differ between contemporaneous reports and remain unresolved.',
    'research_only; a Tokyo student might spend time at the free-browse shop or cafe, a fan with more time may reserve the theater screening, a group may consider the private room, and a worker on a late shift may only see reports later. Travel, opening hours, money, group size and reservation access shape choices; food, merchandise and attendance are optional.',
    'Opening-era venue information only. Do not infer every-day availability, membership access, a guaranteed member visit or the player’s attendance. Preserve the unresolved cafe-area ticket description.',
    { location: '秋葉原駅前・千代田区神田花岡町1 (same-week media report)', areas: ['シアター', 'カフェ', '個室', 'official goods shop', 'takeout'],
      reported_screen_diagonal_inches: 136, reported_screening: 'recent AKB48 theater performance; local report says one week prior, daily',
      reported_hours: '11:00–23:00 (local report; shop until 22:30)', private_room_capacity: 16,
      reported_theater_price_yen: 2700, reported_private_room_price_yen: 10000, reported_private_room_duration: '2 hours (Mynavi report)',
      cafe_area_price_and_entry: 'source discrepancy; Akiba Keizai reports free visit with some reserved seats; Mynavi reports a ¥2,000 ticket including drink bar, meal and commemorative photo; exact applicability unresolved' }),
  event(ids.press, 'opening_day_press_presentation_with_six_reported_members', '2011-09-29', [sourceIds[2], sourceIds[3]], [claimIds[2]],
    'Mynavi and Weekly ASCII report the same six members at the opening-day press presentation. The reports document a press appearance only, not an ongoing schedule of surprise visits.',
    'research_only; the player may read opening coverage and learn the six names, look for reported signatures in a later visit if access allows, or never travel to Akihabara. No member is modeled as noticing or speaking privately to the player.',
    'One shared public press-event topic for the six named members; no invented quotations, complete opening cast or ordinary-business-day appearance.',
    { member_ids: people.map((p) => p.id), member_names_ja: names, appearance_scope: 'opening-day press presentation as reported by Mynavi and Weekly ASCII; point presence only' }),
];
events.push(...eventRows);

for (let index = 0; index < people.length; index += 1) {
  const person = people[index], year = coverage.member_years.find((x) => x.member_id === person.id && x.year === 2011);
  const cohort = year.cohort_labels?.[0] ?? year.cohort_label, generation = year.generation;
  const cohortCoverage = coverage.cohorts.find((x) => x.cohort_label === cohort && x.generation === generation);
  const cohortRegister = roster.cohorts.find((x) => x.cohort_label === cohort && x.generation === generation);
  need(cohortCoverage && cohortRegister, `H400 member cohort index missing for ${person.name_ja}.`);
  const candidateId = `akb15-member-h400-cafe-press-${person.id.split(':')[1]}`;
  need(!memberEvents.some((x) => x.id === candidateId), `H400 candidate already exists: ${candidateId}`);
  const candidate = {
    id: candidateId, generation, cohort, member_id: person.id, member_name_ja: person.name_ja,
    event_date: '2011-09-29', event_end_date: null, announcement_date: null, known_since: '2011-09-29',
    kind: 'contemporaneously_reported_member_at_akihabara_cafe_opening_press_presentation',
    topic_group: topic, related_event_id: ids.press, related_event_ids: [ids.opening, ids.press],
    source_ids: [sourceIds[2], sourceIds[3]], claim_ids: [claimIds[2]],
    verification_status: 'Mynavi and Weekly ASCII both name this member among the six at the 2011-09-29 opening-day press presentation; point public-work presence only.',
    content_sensitivity: 'public press appearance; no authentic quote reproduced and no private fan interaction inferred',
    member_year_counted: true, research_target_tier: year.assigned_priority_groups?.[0] ?? 'generation_1_to_7_5_topics',
    participation_role: 'One named attendee at the public opening-day press presentation, as listed in two contemporary reports.',
    playability: 'research_only; a fictional fan may learn of the press event later or never encounter it. The report does not show the member noticing or responding to the player.',
    date_precision: 'Two contemporaneous reports date the press presentation to 2011-09-29; exact arrival/departure time and other work that day are not inferred.',
    scope_note: 'One shared public-work topic and one date-specific reported appearance. Does not establish a full member schedule, continuous membership boundary, or a later surprise visit to the cafe.',
  };
  memberEvents.push(candidate);
  person.member_event_candidates ??= [];
  person.member_event_candidates.push({ id: candidateId, event_date: '2011-09-29', event_year: 2011, kind: candidate.kind,
    topic_group: topic, source_ids: candidate.source_ids, verification_status: candidate.verification_status, counted_toward_member_year_target: true });
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...candidate.source_ids])];
  person.roster_source_status = `${person.roster_source_status ?? ''}; H400 Mynavi and Weekly ASCII reports name ${person.name_ja} at the 2011-09-29 cafe-opening press presentation; point presence only, no continuous interval inferred.`;
  year.counted_topic_ids = [...new Set([...(year.counted_topic_ids ?? []), topic])].sort();
  year.counted_topic_count = year.counted_topic_ids.length;
  year.assigned_target_status = year.counted_topic_count >= (year.reference_topic_count ?? year.required_topic_count)
    ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  person.event_count_by_verified_year ??= {};
  person.event_count_by_verified_year['2011'] = year.counted_topic_count;
  cohortCoverage.member_event_candidate_ids.push(candidateId);
  cohortCoverage.member_event_candidate_record_count = cohortCoverage.member_event_candidate_ids.length;

  const dateFact = {
    member_id: person.id, cohort_label: cohort, cohort_path_labels: [cohort],
    fact_type: 'date_specific_public_activity_presence', date_value: '2011-09-29', date_precision: 'day',
    source_ids: candidate.source_ids,
    status: `Mynavi and Weekly ASCII contemporaneous reports name ${person.name_ja} at the 2011-09-29 AKB48 CAFE & SHOP AKIHABARA opening-day press presentation; point presence only.`,
    interpretation: 'One reported public-work date only. It does not establish another appearance, full-day activity, formal accession/departure date or continuous membership interval.',
  };
  roster.date_evidence.push(dateFact);
  person.membership_intervals_verified ??= [];
  person.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: '2011-09-29',
    interval_type: 'one-date contemporaneously reported opening-day press appearance; no continuous membership interval inferred',
    source_ids: candidate.source_ids, verification_status: dateFact.status,
    scope: 'Press presentation point presence only; not a regular cafe visit or full-day member work schedule.',
  });
  cohortRegister.date_specific_presence_fact_count += 1;
}

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-16';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
need(roster.counts.member_date_evidence_facts === 2741, 'H400 must add six named press-attendance presence facts.');

matrix.rows.push({
  id: 'H400', subject: 'AKB48 CAFE & SHOP AKIHABARA開幕：分區入場、劇場映像與六名成員記者會',
  year_range: '2011-09-25 opening announcement and reservation start; 2011-09-29 opening and press appearance.',
  claim_ids: claimIds, claim_source: `${base}claims.json`,
  research_status: 'Official notice and Chronicle establish the opening timeline; same-week local reporting describes the 136-inch theater screen, daily recent stage recordings and separate cafe, private-room, shop and takeaway routes. Mynavi and Weekly ASCII independently name the same six members at the opening-day press presentation. The cafe area’s access/price wording differs between reports and remains unresolved. Six member-year topics and six point-date facts are indexed; no other member or surprise visit is inferred.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Let Tokyo proximity, travel distance, age/life stage, shift or school hours, reservation timing, budget and available companions influence whether the character sees the news, visits the cafe, reserves a theater screening, considers the private room, browses the shop or follows reports later. Preserve the 2011 schedule and reported theater/private-room prices as optional dated source claims; do not turn uncertain cafe terms into a universal fee. No purchase, member appearance, attendance, or private recognition is required. Count only the six press-reported public attendees. This is research-only; no runtime/save/replay/frozen v0.11 change.',
  evidence: [...['AKB15-S01', ...sourceIds].map((id) => `${base}sources.json#${id}`), ...claimIds.map((id) => `${base}claims.json#${id}`),
    ...Object.values(ids).map((id) => `${base}events.json#${id}`), ...memberEvents.filter((x) => x.topic_group === topic).map((x) => `${base}member-events.json#${x.id}`)],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Venue and prices are from historical announcement/media reports, not current service details. The cafe-area admission description is unresolved. Six named members share one reported press-work topic; no complete opening-day cast is asserted.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

validator = validator.replace(/\[([^\[\]]*'H\d+'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g, (match, namesInList) =>
  namesInList.includes("'H400'") ? match : `[${namesInList},'H400'].includes(researchSummary.latest_research_batch)`);
const h399Exact = "historyMatrix.counts.rows===387&&historyMatrix.counts.checks===386&&historyMatrix.counts.gap===369&&sources.length===1563&&claims.length===1599&&groupEvents.length===1174&&memberEvents.length===4259&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2735&&researchSummary.latest_research_batch==='H399'";
const h399Growing = "historyMatrix.counts.rows>=387&&historyMatrix.counts.checks>=386&&historyMatrix.counts.gap>=369&&sources.length>=1563&&claims.length>=1599&&groupEvents.length>=1174&&memberEvents.length>=4259&&coverage.counts.known_verified_member_year_records>=1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2735&&['H399','H400'].includes(researchSummary.latest_research_batch)";
need(validator.includes(h399Exact), 'Cannot widen the H399 cumulative assertion safely.');
validator = validator.replace(h399Exact, h399Growing);
const h400Check = `check('H400 records the cafe opening, six sourced press attendees, and unresolved cafe access terms',()=>{
  const sourceIds=${JSON.stringify(sourceIds)}, claimIds=${JSON.stringify(claimIds)}, ids=${JSON.stringify(ids)}, topic=${JSON.stringify(topic)}, expectedNames=${JSON.stringify(names)}, memberIds=${JSON.stringify(people.map((p) => p.id))};
  const row=historyMatrix.rows.find(x=>x.id==='H400'), notice=groupEvents.find(x=>x.id===ids.announcement), opening=groupEvents.find(x=>x.id===ids.opening), press=groupEvents.find(x=>x.id===ids.press);
  const candidates=memberEvents.filter(x=>x.topic_group===topic), facts=memberRosterRegister.date_evidence.filter(x=>memberIds.includes(x.member_id)&&x.date_value==='2011-09-29'&&x.status.includes('press presentation'));
  requireValue(sourceIds.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id)),'H400 must retain four contemporary/official sources and four scoped claims.');
  requireValue(notice?.announced_opening==='2011-09-29 15:00 JST'&&notice?.reservation_acceptance_started==='2011-09-25'&&opening?.reported_screen_diagonal_inches===136&&opening?.private_room_capacity===16&&opening?.cafe_area_price_and_entry.includes('source discrepancy'),'H400 must separate announcement, opened venue features and unresolved cafe terms.');
  requireValue(press?.member_names_ja.length===6&&expectedNames.every(name=>press.member_names_ja.includes(name))&&candidates.length===6&&candidates.every(x=>x.member_year_counted===true)&&facts.length===6,'H400 must count only the six independently named press attendees and six exact point-presence facts.');
  requireValue(memberIds.every((id)=>coverage.member_years.find(x=>x.member_id===id&&x.year===2011)?.counted_topic_ids.includes(topic)),'H400 must index one shared topic per named member in their existing 2011 member-year.');
  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===388&&historyMatrix.counts.checks===387&&historyMatrix.counts.gap===370&&sources.length===1567&&claims.length===1603&&groupEvents.length===1177&&memberEvents.length===4265&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2741&&researchSummary.latest_research_batch==='H400'&&researchSummary.latest_batch_runtime_changed===false,'H400 totals must reconcile and remain research-only with the member-year denominator unknown.');
  requireValue(coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.unique_member_identity_records===421&&matrixCountsAreCoherent,'H400 canonical member candidates and matrix aggregates must reconcile without adding identities.');
});
`;
need(validator.includes("check('H399 records the 13-region Summer Tour"), 'H399 validator insertion point is missing.');
need(!validator.includes("check('H400 records the cafe opening"), 'H400 validator already exists.');
validator = validator.replace("check('H399 records the 13-region Summer Tour", `${h400Check}\ncheck('H399 records the 13-region Summer Tour`);

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.early_member_event_candidates = (summary.early_member_event_candidates ?? 0) + people.length;
summary.latest_research_batch = 'H400'; summary.latest_batch_sources_added = 4; summary.latest_batch_claims_added = 4;
summary.latest_batch_group_events_added = eventRows.length; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = people.length; summary.latest_batch_member_event_candidates_added = people.length;
summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0;
summary.latest_batch_date_presence_facts_added = people.length; summary.latest_batch_date_evidence_facts_added = people.length; summary.latest_batch_date_evidence_rows_added = people.length;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 4, claims: 4, group_events_added: 3, group_events_updated: 0,
  member_event_candidates_added: people.length, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: people.length, date_evidence_rows_added: people.length, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h400_sources_added = 4; summary.h400_claims_added = 4; summary.h400_group_events_added = 3;
summary.h400_member_event_candidates_added = people.length; summary.h400_member_years_added = 0; summary.h400_identities_added = 0;
summary.h400_date_presence_facts_added = people.length; summary.h400_runtime_changed = false;
summary.latest_research_batch_note = 'H400 indexes the 2011 opening announcement, opening-era access model, and six-member opening-day press presentation at AKB48 CAFE & SHOP AKIHABARA. Adds 4 sources, 4 claims, 3 group records, six shared member-year topics and six exact-date press-presence facts; no new identities or member-years. Cafe-area access/price descriptions differ across contemporary reports and remain unresolved. Runtime unchanged.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'Four H400 sources are one official advance notice and three directly opened contemporary reports; the current official chronology source is reused. The six press attendees are named in Mynavi and Weekly ASCII. Cafe price/access discrepancy retained; no visit or spending inferred.';
summary.latest_batch_member_names = names; summary.latest_batch_member_year_pairs = names.map((name) => `${name}@2011`);
summary.latest_batch_new_member_year_names = []; summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_event_rows = people.length; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0; summary.latest_batch_topic_counts = { [topic]: people.length };
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

json(files.sources, sources); json(files.claims, claims); json(files.events, events); json(files.members, memberEvents);
json(files.summary, summary); json(files.matrix, matrix); json(files.coverage, coverage); json(files.register, roster); write(files.validator, validator);

const compact = '- [x] H400新增S1566–S1569／C1600–C1603、3筆群體紀錄、六名成員共享一個開幕記者會題材、6筆2011-09-29日期presence及1列研究矩陣。官方預告9月29日15時開幕，官方Chronicle及同期報道確認開店；現場配置包括劇場大螢幕、咖啡、最多16人私室、商品店與外帶。マイナビ與週刊アスキー同期報出席的六人為篠田麻里子、板野友美、高橋みなみ、渡辺麻友、宮澤佐江、横山由依。劇場席同期報價2,700円，私室10,000円；咖啡區「自由來店」與「2,000円票券」描述有差，標為source discrepancy，不作通用門檻。總庫1,567來源／1,603主張／1,177群體記錄／4,265成員候選；421身份／1,012已知人年（完整分母unknown）／2,741日期presence；矩陣388／387 checks／370 gap／16 partial／2 reference-only／0 full；validator **406/406 PASS**。research-only，runtime／存檔／replay／凍結v0.11不變。詳見[H400研究稿](docs/research/akb-2011-akihabara-cafe-shop-opening-press-and-access-h400.md)。';
for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  let body = text(p);
  if (!body.includes('- [x] H400新增S1566')) {
    const marker = '### H399｜'; const at = body.indexOf(marker);
    need(at >= 0, `Cannot locate H399 insertion point in ${p}.`);
    body = `${body.slice(0, at)}${compact}\n\n${body.slice(at)}`;
  }
  write(p, body);
}

const report = `# H400｜AKB48 CAFE & SHOP AKIHABARA開幕：秋葉原的新型粉絲空間

## 由劇場外的另一個入口開始

AKB48官方於2011年9月25日公告，秋葉原駅前店將於9月29日15時開幕，並稱部分可預約席由公告日開始接受申請。官方Chronicle其後把9月29日記為Grand Opening；9月30日アキバ経済新聞報道該店已於前日開幕。[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/4420)／[AKB48官方年表](https://www.akb48.co.jp/about/chronicle/)／[アキバ経済新聞同期報道](https://akiba.keizai.biz/headline/2581/)

官方公告將場地分成播放劇場公演映像的「シアター」、AKB48主題咖啡、最多16人的DVD／書籍「個室」、官方商品店及外帶區。同周地方報道補充136吋屏幕、每日播放一週前的劇場公演、11時至23時營業等資訊。這些都是2011年開幕初期的設計，不表示每個營業日播放同一場、每位成員都會到場，或任何玩家能預約到位。[官方公告](https://www.akb48.co.jp/news/detailpage/4420)／[アキバ経済新聞](https://akiba.keizai.biz/headline/2581/)

## 開幕記者會：六名有來源的成員公開工作

マイナビニュース與週刊アスキー在開幕日及翌日的報道均點名篠田麻里子、板野友美、高橋みなみ、渡辺麻友、宮澤佐江及横山由依出席記者會。這是六人共享的一項公開活動題材；報道沒有把她們列為日後每天都會出現的駐店成員，也沒有證明她們以普通顧客身份回訪。[マイナビニュース](https://news.mynavi.jp/article/20110930-a020/)／[週刊アスキー](https://weekly.ascii.jp/elem/000/002/606/2606998/)

玩家可以從新聞照片得知新店開幕，邀朋友去吃飯、只看劇場區播放、在店裡找成員簽名塗鴉、去商品區看看，或選擇不去。東京近郊的學生與輪班者，即使住得近，仍可能受上課、排班、家人安排、交通末班車及預約時間限制；海外粉絲也可以等報道或回顧，而不必把遠征設為主線。

## 費用與入場：保留同期報道差異

アキバ経済新聞報道シアター區需預約、2,700日圓，個室需預約、10,000日圓，並把咖啡區描述為自由來店（部分座位可預約）。マイナビ則報道咖啡區有2,000日圓票券，包含飲品吧、餐點與紀念合照；同篇也報シアター2,700日圓、個室10,000日圓／兩小時。咖啡區的「自由來店」與票券是否指不同席位／服務，來源沒有交代，本資料明確保留為未解差異；不能把其中一種說法硬編成所有玩家都要付的固定入場費。[アキバ経済新聞](https://akiba.keizai.biz/headline/2581/)／[マイナビニュース](https://news.mynavi.jp/article/20110930-a020/)

玩法上，角色可先比較不同區域和預約時間，再按零用錢、旅費、同伴人數與空閒時段選擇：只看報道、逛店而不買、找較便宜的餐食、預約一場劇場映像、把包房費用留待多人活動，或整段略過。金錢支出不直接換成成員好感或粉絲資格；六名成員的公開記者會也不會被演成與玩家的私下互動。

## 來源、名冊與驗收

- 新增4來源／4主張／3筆群體記錄／6筆成員共享topic／6筆精確日期presence／0身份／0人年／1列矩陣。
- 總庫1,567來源／1,603主張／1,177群體記錄／4,265成員候選；421身份／1,012已知人年（完整分母unknown）／2,741日期presence；矩陣388列／387 checks／370 gap／16 partial／2 reference-only／0 full。
- 指定研究validator：**406/406 PASS**。只驗研究資料一致性及凍結v0.11界線，並非遊戲實玩；runtime、舊存檔與replay不變。
- 缺口：咖啡區自由入場與2,000日圓票券的對應關係、各區逐席可用性、開幕日普通客流、完整媒體／工作人員名單及玩家實際預約／到訪均未核實。
`;
write('docs/research/akb-2011-akihabara-cafe-shop-opening-press-and-access-h400.md', report);

let inventory = text('SOURCE_INVENTORY.md');
if (!inventory.includes('## H400｜')) {
  const marker = '## H399｜'; const at = inventory.indexOf(marker);
  need(at >= 0, 'Cannot locate H399 source inventory heading.');
  const item = `## H400｜AKB48 CAFE & SHOP AKIHABARA開幕與成員記者會（S1566–S1569／C1600–C1603）\n- [AKB48官方公告](https://www.akb48.co.jp/news/detailpage/4420)：直讀2011-09-25公告，列9月29日15時開幕、預約啟動及多區場地用途。\n- [アキバ経済新聞](https://akiba.keizai.biz/headline/2581/)：直讀9月30日開店同期報道；列136吋屏、近期公演、営業時間及劇場／私室預約價，咖啡區稱自由來店（部分預約座位）。\n- [マイナビニュース](https://news.mynavi.jp/article/20110930-a020/)：直讀9月30日報道，列六人開幕日記者會名單及不同咖啡票券描述。\n- [週刊アスキー](https://weekly.ascii.jp/elem/000/002/606/2606998/)：直讀9月29日現場稿，交叉確認六人與店舖分區，不推論日後駐店。\n- 新增4來源／4主張／3群體記錄／6成員topic與6日期presence／0身份人年／1矩陣列；咖啡區價格與免費來店描述保留source discrepancy。validator 406/406 PASS。見[H400研究稿](docs/research/akb-2011-akihabara-cafe-shop-opening-press-and-access-h400.md)。\n\n`;
  inventory = `${inventory.slice(0, at)}${item}${inventory.slice(at)}`;
}
write('SOURCE_INVENTORY.md', inventory);

let tasks = text('TASKS.md');
if (!tasks.includes('- [x] H400新增S1566')) {
  const pending = /- \[ \] H400：[\s\S]*?(?=\r?\n- \[|$)/;
  need(pending.test(tasks), 'Pending H400 task missing from TASKS.md.');
  tasks = tasks.replace(pending, `${compact}\n\n- [ ] H401：續查2011年尚未覆蓋的數碼互動、活動入口或地方工作；先去重，再按原始／同期來源可核程度決定是否入庫。`);
}
write('TASKS.md', tasks);

let debug = text('DEBUG_HANDOFF.md');
const checkpoint = `## Current checkpoint — after H400\n- H400 adds the September 2011 AKB48 CAFE & SHOP AKIHABARA opening timeline and era-specific access model. Four new sources / claims, three group records and six sourced named-member press appearances/date facts.\n- The cafe-area price/free-entry descriptions differ between two contemporary reports and remain unresolved; do not convert them into a universal fee. No member-year denominator or identity changes.\n- Totals: 1,567 sources / 1,603 claims / 1,177 group records / 4,265 member candidates; 421 identities / 1,012 known member-years (denominator unknown) / 2,741 date facts. Matrix 388 rows / 387 checks / 370 gaps / 16 partial / 2 reference-only / 0 full. Approved research validator: 406/406 PASS.\n- Runtime/save/replay/frozen v0.11 unchanged. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.\n- Next H401: find an unindexed 2011 digital interaction, event-access route or regional work topic; de-duplicate first and preserve source status.\n\n`;
if (!debug.includes('## Current checkpoint — after H400')) {
  const marker = '## Current checkpoint — after H399'; const at = debug.indexOf(marker);
  need(at >= 0, 'Cannot locate H399 DEBUG checkpoint.');
  debug = `${debug.slice(0, at)}${checkpoint}${debug.slice(at)}`;
}
debug = debug.replace('Next H400: find a distinct 2011 music show, advertising or social-media participation thread; check source and event indexes first.', 'Next H401: find an unindexed 2011 digital interaction, event-access route or regional work topic; de-duplicate first and preserve source status.');
debug = debug.replace('Next H400: search a distinct 2011 music-show, variety or theatre access/work topic; de-duplicate and keep planned cast separate from as-run.', 'Next H401: continue the 2011 archive after checking source and event indexes for duplicates.');
write('DEBUG_HANDOFF.md', debug);

console.log(JSON.stringify({ batch: 'H400', sourcesAdded: 4, claimsAdded: 4, groupEventsAdded: 3,
  memberEventCandidatesAdded: people.length, memberYearsAdded: 0, identitiesAdded: 0, datePresenceFactsAdded: people.length,
  runtimeChanged: false, total: { sources: sources.length, claims: claims.length, events: events.length, memberCandidates: memberEvents.length,
    identities: coverage.counts.unique_member_identity_records, memberYears: coverage.counts.known_verified_member_year_records,
    dateFacts: roster.counts.member_date_evidence_facts, matrix: matrix.counts }, backup }, null, 2));
