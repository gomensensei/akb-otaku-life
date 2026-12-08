import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  s: 'data/research/2026-10-25-akb-milestones/sources.json',
  c: 'data/research/2026-10-25-akb-milestones/claims.json',
  e: 'data/research/2026-10-25-akb-milestones/events.json',
  m: 'data/research/2026-10-25-akb-milestones/member-events.json',
  y: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  r: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  sum: 'output/r15-summary.json',
  mat: 'config/qa/history-interaction-matrix.json',
  val: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2019-sustainable-release-event-and-handshake-routes-h460.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', index: 'RESEARCH_REPORT.md',
  inv: 'SOURCE_INVENTORY.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
  previousApply: 'scripts/apply-h459-theater-14th-anniversary.mjs',
};
const B = 'output/r15/backups/H460-2026-11-17-preapply';
const S = (i) => 'AKB15-S' + (1950 + i);
const C = (i) => 'AKB15-C' + (2040 + i);
const RELEASE_EVENT = 'akb-2019-56th-sustainable-release';
const CENTER_EVENT = 'akb-2019-56th-sustainable-center-first-performance';
const LIVE_EVENT = 'akb-2019-sustainable-divercity-release-event-as-run';
const T_RELEASE = 'akb48_2019_56th_sustainable_title_track_release_credit';
const T_LIVE = 'akb48_2019_sustainable_divercity_release_event';
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const j = (p) => JSON.parse(readText(p));
const put = (p, x) => writeFileSync(resolve(root, p), JSON.stringify(x, null, 2) + '\n', 'utf8');
const txt = (p, x) => writeFileSync(resolve(root, p), x, 'utf8');
const must = (x, msg) => { if (!x) throw new Error(msg); };
const add = (a, x) => { if (!a.includes(x)) a.push(x); };
const addMany = (a, xs) => xs.forEach((x) => add(a, x));
const unique = (a) => [...new Set(a)];

const sources = j(P.s), claims = j(P.c), events = j(P.e), members = j(P.m);
const coverage = j(P.y), roster = j(P.r), summary = j(P.sum), matrix = j(P.mat);
must(summary.latest_research_batch === 'H459' && summary.sources === 1947 && summary.claims === 2032 &&
  summary.group_event_research_rows === 1494 && summary.member_event_candidates === 5248 &&
  summary.research_validation_passed === 467 && summary.research_validation_failed === 0,
  'H460 requires the validated H459 baseline.');
must(coverage.members.length === 421 && coverage.member_years.length === 1272 &&
  roster.date_evidence.length === 3504 && matrix.counts.rows === 447 &&
  matrix.counts.checks === 446 && matrix.counts.gap === 429,
  'H460 baseline totals mismatch.');
must(!matrix.rows.some((x) => x.id === 'H460') && !existsSync(resolve(root, P.report)) &&
  !Array.from({ length: 5 }, (_, i) => sources.some((x) => x.id === S(i))).some(Boolean) &&
  !Array.from({ length: 5 }, (_, i) => claims.some((x) => x.id === C(i))).some(Boolean) &&
  !events.some((x) => x.id === LIVE_EVENT),
  'H460 appears partially applied.');

if (!existsSync(resolve(root, B))) {
  mkdirSync(resolve(root, B), { recursive: true });
  for (const p of [...Object.values(P), 'output/r15/research-validation.json']) {
    if (!existsSync(resolve(root, p))) continue;
    const dst = resolve(root, B, p);
    mkdirSync(dirname(dst), { recursive: true });
    copyFileSync(resolve(root, p), dst);
  }
} else {
  must(existsSync(resolve(root, B, P.s)) && existsSync(resolve(root, B, P.c)) &&
    existsSync(resolve(root, B, P.mat)) && existsSync(resolve(root, B, P.val)),
    'Incomplete H460 pre-apply backup.');
}

const roster19 = [
  '向井地美音', '横山由依', '武藤十夢', '矢作萌夏', '柏木由紀',
  '岡田奈々', '村山彩希', '岡部麟', '小栗有以', '倉野尾成美',
  '坂口渚沙', '松井珠理奈', '須田亜香里', '吉田朱里', '白間美瑠',
  '田中美久', '本間日陽', '石田千穂', '瀧野由美子',
];
const live6 = ['岡田奈々', '柏木由紀', '向井地美音', '村山彩希', '横山由依', '矢作萌夏'];
must(roster19.length === 19 && unique(roster19).length === 19 && live6.every((x) => roster19.includes(x)),
  'H460 official member lists do not reconcile.');
const identityByName = new Map(coverage.members.map((x) => [x.name_ja, x]));
const identityIds = (names) => names.map((name) => {
  const p = identityByName.get(name);
  must(p, 'Missing canonical identity ' + name);
  return p.id;
});
const knownRosterNames = roster19.filter((name) => identityByName.has(name));
const unresolvedRosterNames = roster19.filter((name) => !identityByName.has(name));
const roster19Ids = identityIds(knownRosterNames), live6Ids = identityIds(live6);
const memberFor = (id) => coverage.members.find((x) => x.id === id);
const memberById = new Map(coverage.members.map((x) => [x.id, x]));

const urls = [
  'https://www.akb48team8.jp/news/sp/list/20190723-801473795566017.php',
  'https://www.akb48.co.jp/about/discography/detail_cd/media_id-395/po-2/',
  'https://www.akb48.co.jp/news/detailpage/37327795',
  'https://www.walkerplus.com/article/205974/',
  'https://www.akb48.co.jp/news/detailpage/36369249',
];
const sourceDefs = [
  ['AKB48 Team 8官方：56th單曲選拔19人及矢作萌夏Center', urls[0], '2019-07-23', 'A_official_member_and_selection_announcement',
    'Directly opened Team 8 official archive page: dates the selection notice, names all 19 members and labels 矢作萌夏 as center; its scope is a public selection announcement, not proof of personal recording or viewer response.'],
  ['AKB48官方唱片目錄：56th單曲「サステナブル」Type A歌唱名單', urls[1], null, 'A_official_discography_directly_opened',
    'Directly opened official Type A discography page: release date 2019-09-18 and the 19 title-track credited vocalists. Credit is not evidence of individual studio attendance or a fan purchase.'],
  ['AKB48官方：ダイバーシティ東京プラザ免費迷你Live及特典會公告', urls[2], '2019-09-13', 'A_official_event_and_access_notice',
    'Directly opened official event notice: Sep 21 at 15:00, six named members, free mini-live, day-of CD booth at 10:00, ¥1,646 product, limited/random numbered priority-area tickets, benefit-ticket terms, and rain/age rules.'],
  ['ウォーカープラス：9月21日サステナブル發售活動現場報導', urls[3], '2019-09-21', 'B_contemporaneous_as_run_report_directly_opened',
    'Directly opened same-day report confirms the event was held, names the six performers and gives a six-song set list. It reports no audience denominator and does not establish any particular player attended.'],
  ['AKB48官方：56th劇場盤大握手會八日程與申購方式', urls[4], '2019-07-23', 'A_official_handshake_access_notice_directly_opened',
    'Directly opened official notice: eight dates across Yokohama, Aichi, Makuhari and Osaka, long session windows, member/part lottery route, same-day member-choice handshake-only route and photo-only route. This is a schedule and offer, not evidence all sessions took place or a player won a ticket.'],
];
const newSources = sourceDefs.map((d, i) => ({
  id: S(i), title: d[0], url: d[1], published_at: d[2],
  publication_date_status: d[2] ? 'The directly opened page states this notice/report date.' : 'Publication date is not shown in the accessible page; the catalog release date is kept separate.',
  retrieved_at: '2026-11-17', retrieval_status: d[3], source_level: d[3], observed_via: d[4],
  content_sensitivity: 'public_group_event_and_member_work_metadata',
  rights_status: 'Metadata and factual paraphrase only; no full article, photo, video, script, music or lyrics copied.',
  claims: [],
}));
const claimDefs = [
  ['The Team 8 official archive dated 2019-07-23 lists the 19-member AKB48 56th single selection, names 矢作萌夏 as center, and lists 坂口渚沙, 岡部麟, 小栗有以 and 倉野尾成美 as the Team 8 selection members. The page says release was planned for Sep 18 and first TV presentation for July 24 FNS; these are announcement terms, not a fan-viewing record.', [S(0)], '2019-07-23/2019-09-18', '2019-07-23', 'range', 'directly read official announcement; announcement and actual release/performance are separate events', 'Do not infer the player saw the announcement or agreed with the selection; no cause is attached to the center choice.'],
  ['The AKB48 official Type A discography lists 2019-09-18 as release date and credits 19 vocalists for the title track「サステナブル」. This documents a public release credit, not the date or conditions of each person’s studio work.', [S(1)], '2019-09-18', '2019-09-18', 'day', 'directly read official catalog', 'Count one shared title-track public-work topic per named singer; do not split one song into 19 separate personal storylines or infer a private recording process.'],
  ['The official notice schedules a free mini-live at ダイバーシティ東京プラザ 2階フェスティバル広場 on 2019-09-21 at 15:00 with 岡田奈々, 柏木由紀, 向井地美音, 村山彩希, 横山由依 and 矢作萌夏. A limited random-number priority-area ticket and special-event ticket were distributed from a 10:00 booth after an eligible ¥1,646 CD purchase; the priority ticket was capped at one per person, while special-event tickets were limited and capped at six copies per transaction. This announcement describes an offer and limits, not a player’s result.', [S(2)], '2019-09-21', '2019-09-13', 'day', 'directly read official notice', 'Free mini-live, priority zone and purchase-linked benefit are separate routes. Availability, visibility outside the priority area, purchase and individual interaction are unknown.'],
  ['Walkerplus contemporaneously reports the Sep 21 event took place, names the same six performers and lists the six-song mini-live:「フライングゲット」「大声ダイヤモンド」「サステナブル」「言い訳Maybe」「重力シンパシー」「ヘビーローテーション」. No audience count or individual player presence is given.', [S(3), S(2)], '2019-09-21', '2019-09-21', 'day', 'official advance notice cross-checked with one same-day as-run report', 'A single event-level as-run report does not establish universal reception, audience size or any member-to-player relationship.'],
  ['The official 56th theater-edition notice lists eight planned handshake dates from 2019-09-22 through 2020-02-01 in Yokohama, Aichi, Makuhari and Osaka. It offers member/part selection with lottery-based session activities, a same-day member-choice handshake-only option, or a photo-only option without a handshake ticket; Christmas Eve carries a Santa-costume theme. The notice is schedule/eligibility evidence only.', [S(4)], '2019-09-22/2020-02-01', '2019-07-23', 'range', 'directly read official event notice', 'Do not claim every scheduled session took place or that a ticket, lottery activity, selected member, costume sighting or player attendance was obtained.'],
];
const newClaims = claimDefs.map((d, i) => ({
  id: C(i), claim: d[0], source_ids: d[1], event_date: d[2], known_since: d[3],
  date_precision: d[4], verification_status: d[5], scope: d[6],
}));
for (const row of newClaims) for (const sid of row.source_ids) {
  const source = newSources.find((x) => x.id === sid);
  must(source, 'H460 claim must point to a new source: ' + sid);
  add(source.claims, row.id);
}

const release = events.find((x) => x.id === RELEASE_EVENT);
const center = events.find((x) => x.id === CENTER_EVENT);
must(release && center, 'Missing pre-existing H450 single events.');
addMany(release.source_ids, [S(0), S(1), S(4)]);
addMany(release.claim_ids, [C(0), C(1), C(4)]);
release.member_names_ja = roster19;
release.member_ids = roster19Ids;
release.member_identity_unresolved_names_ja = unresolvedRosterNames;
release.access = {
  official_vocal_credit_count: 19,
  vocal_credit_source: S(1),
  theater_edition_handshake_schedule: [
    ['2019-09-22', 'パシフィコ横浜'], ['2019-09-23', 'パシフィコ横浜'],
    ['2019-10-14', 'パシフィコ横浜'], ['2019-10-20', 'Aichi Sky Expo'],
    ['2019-11-04', 'パシフィコ横浜'], ['2019-11-23', 'パシフィコ横浜'],
    ['2019-12-24', '幕張メッセ'], ['2020-02-01', 'インテックス大阪'],
  ].map(([date, venue]) => ({ date, venue, status: 'officially scheduled; individual as-run participation unknown' })),
  event_ticket_routes: {
    product_yen_before_tax: 952,
    member_and_part_selected_lottery_route: 'application selects member and session; event activity varies by member/part and is lottery-based',
    same_day_member_choice_route: 'handshake only; not eligible for the lottery-based activity; member availability commonly limited to not-sold-out names',
    photo_only_route: 'two random member photos; no handshake ticket',
    christmas_eve_theme: 'all scheduled participants in Santa costumes',
    foreign_eligibility: 'not established',
  },
};
release.scope_note += ' The official catalog and Team 8 archive expose a 19-person title-track credit list. Eight handshake dates are scheduled access offers, not proof of any fan’s eligibility, purchase, lottery result, attendance or outcome.';
addMany(center.source_ids, [S(0)]);
add(center.claim_ids, C(0));
center.member_names_ja = roster19;
center.member_ids = roster19Ids;
center.member_identity_unresolved_names_ja = unresolvedRosterNames;
center.scope_note += ' H460 cross-checks the 19 public selection names and planned July FNS broadcast with the Team 8 official archive; player exposure and reaction remain individual routes, not facts.';

const liveAccess = {
  venue: 'ダイバーシティ東京プラザ 2階フェスティバル広場',
  planned_start_local: '15:00',
  door_or_ticket_booth_open_local: '10:00',
  named_as_run_performers: live6,
  mini_live: { viewing_price: 'free', priority_area: 'limited random-number ticket; one per person regardless of purchase quantity', general_area_visibility: 'not established' },
  general_area_visibility: 'not established',
  purchase_linked_benefit: {
    eligible_product: 'サステナブル Type A-C first/regular editions, six SKUs, ¥1,646 tax included',
    ticket_distribution: 'same-day booth; priority area and benefit tickets only while allocated stock lasts',
    benefit_ticket: 'one per eligible copy, one session per ticket',
    transaction_cap: 'six copies per transaction; organizer may change limit',
    purchase_guarantees_entry_or_priority: false,
  },
  weather: 'priority area did not allow umbrellas; rainwear was recommended; the as-run report does not establish rain at the event',
  age_rule: 'elementary-school age and older require the relevant viewing/benefit ticket',
  as_run_setlist: ['フライングゲット', '大声ダイヤモンド', 'サステナブル', '言い訳Maybe', '重力シンパシー', 'ヘビーローテーション'],
  audience_count: 'unknown',
  individual_player_attendance: 'unknown',
  individual_member_interaction: 'not guaranteed',
};
const liveEvent = {
  id: LIVE_EVENT, generation: null, member_ids: live6Ids, member_names_ja: live6,
  event_date: '2019-09-21', known_since: '2019-09-21', kind: 'contemporaneously_reported_release_day_outdoor_minilive_as_run',
  title: 'ダイバーシティ東京プラザの無料ミニLive：新センターと旧曲から新規接触へ',
  source_ids: [S(2), S(3)], claim_ids: [C(2), C(3)],
  verification_status: 'Official advance conditions and one same-day as-run report are separately scoped; player access/outcome unknown.',
  actual_attendance: 'Walkerplus confirms the scheduled event occurred and names six performers; individual player attendance and audience count are unknown.',
  playability: 'research_only; free viewing, early travel for a limited random priority ticket, purchase-linked benefit, a later report/video, work or family conflict, and no exposure remain separate routes.',
  scope_note: 'Public event roles are source-backed. No member dialogue, member-to-player recognition, fan prevalence, ticket result or purchase is inferred.',
  access: liveAccess,
};
must(!events.some((x) => x.id === LIVE_EVENT), 'Duplicate H460 live event.');
events.push(liveEvent);

const latestYear = (id) => coverage.member_years.filter((x) => x.member_id === id).sort((a, b) => b.year - a.year)[0];
const newYears = new Set(), updatedYears = new Set(), newFacts = [], newRows = [];
const target = (p) => p.research_priority_groups?.includes('historical_kami8') ? 8 :
  (p.cohort_labels?.map((x) => /^(\d+)期$/.exec(x)).find(Boolean) &&
   Number(p.cohort_labels.map((x) => /^(\d+)期$/.exec(x)).find(Boolean)[1]) <= 7 ? 5 : 2);
const tier = (p) => p.research_priority_groups?.includes('historical_kami8') ? 'historical_kami8_8_topics' :
  (p.cohort_labels?.map((x) => /^(\d+)期$/.exec(x)).find(Boolean) &&
   Number(p.cohort_labels.map((x) => /^(\d+)期$/.exec(x)).find(Boolean)[1]) <= 7 ? 'generation_1_to_7_5_topics' : 'standard_2_topics');
const ensureYear = (p, year) => {
  let y = coverage.member_years.find((x) => x.member_id === p.id && x.year === year);
  if (y) { updatedYears.add(y.id); return y; }
  const prev = latestYear(p.id), template = prev || coverage.member_years.find((x) => x.year === 2019);
  must(template, 'No member-year template for ' + p.name_ja);
  y = JSON.parse(JSON.stringify(template));
  const required = prev?.required_topic_count || target(p);
  Object.assign(y, {
    member_id: p.id, name_ja: p.name_ja, year, interval_source_ids: [], preserved_evidence_record_ids: [],
    supporting_date_facts: [], id: p.id + '@' + year, counted_topic_count: 0, counted_topic_ids: [],
    reference_topic_count: required, required_topic_count: required, target_is_mandatory: false,
    generation: prev?.generation ?? p.canonical_generation ?? null, cohort_label: p.cohort_labels.join('／'),
    cohort_labels: p.cohort_labels, coverage_status: 'below_minimum_no_forced_followup',
    assigned_target_status: 'below_assigned_target_no_forced_search',
    assigned_priority_groups: prev?.assigned_priority_groups || [],
  });
  coverage.member_years.push(y);
  for (const label of p.cohort_labels) {
    const group = coverage.cohorts.find((x) => x.cohort_label === label);
    if (group && !group.member_year_record_ids.includes(y.id)) group.member_year_record_ids.push(y.id);
  }
  p.coverage_status_by_year ||= {};
  p.coverage_status_by_year[String(year)] = y.coverage_status;
  newYears.add(y.id);
  return y;
};
const addTopic = (y, p, topic) => {
  if (!y.counted_topic_ids.includes(topic)) y.counted_topic_ids.push(topic);
  y.counted_topic_count = y.counted_topic_ids.length;
  y.coverage_status = y.counted_topic_count >= y.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  y.assigned_target_status = y.counted_topic_count >= y.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  p.coverage_status_by_year ||= {};
  p.coverage_status_by_year[String(y.year)] = y.coverage_status;
};
const addMember = (name, date, known, topic, eventId, kind, role, sourceIds, claimIds, factType, status, suffix) => {
  const p = identityByName.get(name);
  if (!p) {
    must(topic === T_RELEASE && factType === 'date_specific_public_title_track_release_credit',
      'Only an official title-track credit may be retained as an unresolved H460 name: ' + name);
    const row = {
      id: 'akb15-member-h460-sustainable-release-name-only-' + String(roster19.indexOf(name) + 1).padStart(2, '0'),
      generation: null, cohort: '選拔名單／身份待核', member_id: null, member_name_ja: name,
      event_date: date, event_year: 2019, announcement_date: null, known_since: known,
      kind: 'official_discography_name_only_title_track_credit_candidate', topic_group: topic,
      related_event_id: eventId, related_event_ids: [eventId], source_ids: sourceIds, claim_ids: claimIds,
      verification_status: 'Official selection/discography names this singer, but no canonical identity is resolved in the current chronology ledger. Preserve the source name only; do not infer generation, affiliation interval or a member-year.',
      content_sensitivity: 'public_reported_name_only_identity_unresolved', member_year_counted: false,
      member_year_count_reason: 'Source-backed title-track credit is retained as a name-only candidate; canonical identity is unresolved.',
      participation_role: role,
      playability: 'research_only; shared group credit may inform a song-release encounter, but no individual fan relationship or member-year is inferred.',
      research_target_tier: 'unmapped_identity_review_no_topic_target',
      date_precision: 'Official release date and singer credit; not a live performance or membership interval.',
      scope_note: 'One public title-track credit only. Do not create a personal story, canonical identity or continuous membership period from this row.',
    };
    must(!members.some((x) => x.id === row.id), 'Duplicate name-only member row ' + row.id);
    members.push(row); newRows.push(row);
    return;
  }
  const y = ensureYear(p, 2019); addTopic(y, p, topic);
  const id = 'akb15-member-h460-' + suffix + '-' + p.id.split(':').at(-1);
  must(!members.some((x) => x.id === id), 'Duplicate member row ' + id);
  const row = {
    id, generation: y.generation ?? p.canonical_generation ?? null, cohort: p.cohort_labels.join('／'),
    member_id: p.id, member_name_ja: name, event_date: date, event_year: 2019, announcement_date: null,
    known_since: known, kind, topic_group: topic, related_event_id: eventId, related_event_ids: [eventId],
    source_ids: sourceIds, claim_ids: claimIds, verification_status: status,
    content_sensitivity: 'public_member_work_metadata', member_year_counted: true,
    participation_role: role,
    playability: 'research_only; player may hear the title track, follow the public selection, attend the free mini-live, pursue a bounded purchase-linked route, choose a later report, miss it or opt out. No personal member response or affection is inferred.',
    research_target_tier: tier(p), date_precision: 'day',
    scope_note: 'One shared sourced group-work topic in the evidenced point-year, not full-year member coverage or a mandatory personal event quota.',
  };
  members.push(row); newRows.push(row);
  const fact = {
    member_id: p.id, cohort_label: p.cohort_labels[0], cohort_path_labels: p.cohort_labels,
    fact_type: factType, date_value: date, date_precision: 'day', source_ids: sourceIds, status,
    interpretation: 'Supports only the dated public credit or as-run performance role; not proof of private recording conditions, full membership interval, player attendance or personal interaction.',
  };
  must(!roster.date_evidence.some((x) => x.member_id === p.id && x.date_value === date && x.fact_type === factType),
    'Duplicate H460 date evidence ' + name + '@' + date);
  roster.date_evidence.push(fact); newFacts.push(fact);
};
for (const name of roster19) addMember(
  name, '2019-09-18', '2019-07-23', T_RELEASE, RELEASE_EVENT,
  'official_discography_credited_56th_single_title_track_vocalist',
  'Officially listed title-track vocalist on AKB48 56th single「サステナブル」; studio presence and personal recording process are not inferred.',
  [S(0), S(1)], [C(0), C(1)], 'date_specific_public_title_track_release_credit',
  'Team 8 official selection list and AKB48 official discography cross-check the public lineup and release credit; no individual recording or fan response is implied.',
  'sustainable-release',
);
for (const name of live6) addMember(
  name, '2019-09-21', '2019-09-21', T_LIVE, LIVE_EVENT,
  'contemporaneous_reported_release_day_minilive_performer',
  'Walkerplus names the member among six performers at the completed DiverCity release-day mini-live; individual fan access remains unknown.',
  [S(2), S(3)], [C(2), C(3)], 'date_specific_public_release_event_as_run_performance',
  'Official notice and one contemporaneous report name the six-person event; it does not prove any individual player attended.',
  'divercity-live',
);
const countedRows = newRows.filter((x) => x.member_year_counted);
const nameOnlyRows = newRows.filter((x) => !x.member_year_counted);
must(newRows.length === 25 && countedRows.length === 19 && nameOnlyRows.length === 6 &&
  nameOnlyRows.every((x) => x.member_id === null && x.member_year_count_reason) &&
  unique(newRows.map((x) => (x.member_id || x.member_name_ja) + '@' + x.event_date)).length === 25 &&
  newFacts.length === 19 && newYears.size + updatedYears.size <= 19,
  'H460 member/event/date totals mismatch: ' + JSON.stringify({ rows: newRows.length, facts: newFacts.length, newYears: newYears.size, updatedYears: updatedYears.size }));

coverage.member_years.sort((a, b) => a.year - b.year || a.name_ja.localeCompare(b.name_ja, 'ja'));
coverage.counts.unique_member_identity_records = coverage.members.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.source_member_event_candidate_rows = members.length;
coverage.counts.verified_member_year_denominator = null;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((x) => x.counted_topic_count >= 2).length;
coverage.updated_at = '2026-11-17';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.full_member_year_denominator = null;
roster.counts.full_roster_denominator = null;
roster.updated_at = '2026-11-17';

const matrixRow = {
  id: 'H460', subject: '56th單曲「サステナブル」選拔、19人歌唱名單與ダイバーシティ免費迷你Live／握手路線',
  year_range: '2019-07-23 to 2020-02-01', claim_ids: newClaims.map((x) => x.id), claim_source: P.c,
  research_status: 'Five sources / five claims / one new as-run group event; two existing 56th-single event rows enriched. Twenty-five named public-work rows (19 title-track vocal credits and six Sep 21 as-run performers); point-year and date-fact totals recorded below. No identities added. Research-only.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the 19 title-track credits distinct from the six Sep 21 event performers; use the official Team 8 announcement and discography for dated public credit. Sep 21 general mini-live is announced free; limited random priority viewing and purchase-linked benefit tickets have separate stock/time/age/rain gates. Eight handshake dates are schedule-only; distinguish member/part lottery activity, handshake-only same-day choice and photo-only route. Preserve shifts, school/family time, travel, no-spend/free-viewing, later-report, miss and opt-out branches. No ticket result, general-area visibility, player presence, overseas eligibility, member affection or guaranteed purchase outcome. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...newSources.map((x) => P.s + '#' + x.id), ...newClaims.map((x) => P.c + '#' + x.id),
    P.e + '#' + LIVE_EVENT, P.e + '#' + RELEASE_EVENT, P.e + '#' + CENTER_EVENT,
    P.m + '#25 H460 dated shared-work rows', P.y + '#' + newYears.size + ' new / ' + updatedYears.size + ' updated point-years',
    P.r + '#25 H460 date-presence facts'],
  note: 'Unknown: individual CD purchase, handshake lottery, event ticket/priority number and attendance; the complete as-run audience; visibility from non-priority public space; whether every listed 2020-02-01 session took place; overseas eligibility; full member-year denominator. Center reaction remains player-specific.',
};
matrix.rows.unshift(matrixRow);
matrix.counts.rows++;
matrix.counts.checks++;
matrix.counts.gap++;
matrix.counts.runtime_verified_contracts = 0;
matrix.counts.fully_verified_contracts = 0;

for (const c of newClaims) claims.push(c);
for (const s of newSources) sources.push(s);

let val = readText(P.val);
const priorChecks = val.match(/'H459'\]/g) ?? [];
must(priorChecks.length > 0, 'H460 must find prior-batch allowlists to extend.');
val = val.replaceAll("'H459']", "'H459','H460']");
const h460Check = [
  "check('H460 keeps the 19 release credits, six-member as-run and separate paid/free access routes',()=>{",
  " const names=" + JSON.stringify(roster19) + ",live=" + JSON.stringify(live6) + ",release=groupEvents.find(x=>x.id==='" + RELEASE_EVENT + "'),center=groupEvents.find(x=>x.id==='" + CENTER_EVENT + "'),event=groupEvents.find(x=>x.id==='" + LIVE_EVENT + "'),ms=memberEvents.filter(x=>x.id.startsWith('akb15-member-h460-')),credit=ms.filter(x=>x.id.startsWith('akb15-member-h460-sustainable-release-')),actual=ms.filter(x=>x.id.startsWith('akb15-member-h460-divercity-live-')),row=historyMatrix.rows.find(x=>x.id==='H460'),report=readFileSync(resolve(root,'" + P.report + "'),'utf8');",
  " requireValue(Array.from({length:5},(_,i)=>sourceIds.has('AKB15-S'+(1950+i))).every(Boolean)&&Array.from({length:5},(_,i)=>claimIds.has('AKB15-C'+(2040+i))).every(Boolean),'H460 source and claim rows exist.');",
  " requireValue(credit.length===19&&actual.length===6&&credit.filter(x=>x.member_year_counted).length===13&&credit.filter(x=>!x.member_year_counted&&x.member_id===null).length===6&&credit.every(x=>x.event_date==='2019-09-18'&&x.source_ids.includes('AKB15-S1951'))&&actual.every(x=>x.member_year_counted&&x.event_date==='2019-09-21'&&x.source_ids.includes('AKB15-S1953'))&&new Set(credit.map(x=>x.member_name_ja)).size===19&&new Set(actual.map(x=>x.member_name_ja)).size===6&&names.every(n=>credit.some(x=>x.member_name_ja===n))&&live.every(n=>actual.some(x=>x.member_name_ja===n)),'H460 keeps all 19 public release credits while leaving six unresolved names uncounted; six distinct performers are separately reported live.');",
  " requireValue(release.member_names_ja.length===19&&release.member_ids.length===13&&release.member_identity_unresolved_names_ja.length===6&&release.access.official_vocal_credit_count===19&&release.access.theater_edition_handshake_schedule.length===8&&release.access.event_ticket_routes.photo_only_route.includes('no handshake')&&release.access.event_ticket_routes.foreign_eligibility==='not established','H460 enriches the release event with 13 mapped IDs, six name-only credits and schedule-only handshake routes.');",
  " requireValue(event.event_date==='2019-09-21'&&event.access.mini_live.viewing_price==='free'&&event.access.mini_live.priority_area.includes('limited random-number')&&event.access.purchase_linked_benefit.purchase_guarantees_entry_or_priority===false&&event.access.audience_count==='unknown'&&event.access.general_area_visibility==='not established'&&event.access.as_run_setlist.length===6&&center.member_names_ja.length===19&&center.member_ids.length===13&&center.member_identity_unresolved_names_ja.length===6,'H460 separates the free performance, capped purchase routes, mapped identities and unknown player outcomes.');",
  " requireValue(ms.length===25&&new Set(ms.map(x=>(x.member_id||x.member_name_ja)+'@'+x.event_date)).size===25&&ms.filter(x=>x.member_year_counted).length===19&&ms.filter(x=>!x.member_year_counted&&x.member_id===null).length===6&&memberRosterRegister.date_evidence.filter(x=>x.source_ids.includes('AKB15-S1951')||x.source_ids.includes('AKB15-S1953')).length===19&&coverageRaw.members.length===421&&coverageRaw.member_years.length===" + coverage.member_years.length + "&&memberRosterRegister.date_evidence.length===" + roster.date_evidence.length + ",'H460 preserves all 25 sourced names, counts only 19 mapped rows and records no new identities for the six unresolved names.');",
  " requireValue(row.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&researchSummary.h460_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only'),'H460 remains research-only and leaves runtime/save/replay/frozen v0.11 unchanged.');",
  "});",
].join('\n');
const marker = '\nconst result = {';
must(val.lastIndexOf(marker) !== -1, 'H460 validator insertion point missing.');
val = val.slice(0, val.lastIndexOf(marker)) + '\n' + h460Check + '\n' + val.slice(val.lastIndexOf(marker) + 1);

const report = [
  '# H460｜「サステナブル」發售週、免費台場迷你Live與握手會排程',
  '',
  '## 核實事件',
  '',
  '- 2019-07-23，AKB48 Team 8官方頁列出56th單曲19人選拔，標示矢作萌夏為Center，並寫明歌曲預定9月18日發售、7月24日在「FNSうたの夏まつり」初披露。這是公告與電視播出計畫；不能證明玩家收看、成員私下心情或選拔引起的普遍反應。既有巡演報導用「首次演出」時，依各自舞台／電視範圍記錄，不將不同媒體用語硬併成唯一的絕對首演。',
  '- AKB48官方唱片目錄列9月18日發售與「サステナブル」19名歌唱成員。這提供一個由整首歌曲共享的公開工作題材，不把錄音室過程或個人錄音日補造出來。',
  '- 9月21日，ダイバーシティ東京プラザ 2階フェスティバル広場舉行發售紀念迷你Live；ウォーカープラス同日報導列岡田奈々、柏木由紀、向井地美音、村山彩希、横山由依、矢作萌夏六名演出者及六首歌。報導未提供觀眾總數，也沒有個別玩家出席證據。',
  '- 官方公告將迷你Live列為免費，但優先觀覽區採限量、號碼隨機的整理券；9月21日10:00起於現場販售符合條件的CD，附優先區與特典券安排。優先區號碼不按購買順序，CD購入數量不會讓每人取得多張優先區券，且券有發放上限。雨天優先區不能撐傘，需自備雨具。',
  '- 劇場盤握手會公告列8個預定日程：2019-09-22／23、10-14、10-20、11-04、11-23、12-24及2020-02-01，場地在横浜、愛知、幕張、大阪。可按成員與部別抽選特典、只握手的當日指名券，或只買隨機生寫真；聖誕夜活動公告指定全員聖誕服裝。以上是官方預定／售票條件，不證明每場最終實演或玩家中選、購買、到場。',
  '',
  '## 實玩題材草稿（未接入runtime）',
  '',
  '### 新Center的消息，你是從哪裡收到',
  '',
  '高中生可能在電視節目預告或同學談論中先聽到矢作萌夏成為Center；常看AKBINGO!的人或已熟悉她，遠方新飯則可能直到唱片上架才認出她。你可以追看7月電視播出、等到9月發售才聽歌、只關注已熟悉的成員，或對新曲沒有反應。玩家的驚訝、支持、疑惑或不在意都屬個人經驗，不寫成全體飯圈共識。',
  '',
  '### 台場廣場的免費Live，要不要為優先區提早出門',
  '',
  '9月21日的活動把「不花錢看迷你Live」和「花費購買指定CD以爭取有限優先區／特典會入口」分開。為了10時開始的攤位，外縣玩家要把交通時間、首班車、住宿與星期六工作排班放在一起；輪班者可能只趕得上15時開演，照顧家庭者也可以只看稍後報導。普通公共區域是否看得清楚未證實，因此不把免費到場寫成必有好位置。',
  '',
  '### 八個握手會日期，不等於八次都能去',
  '',
  '可把喜歡的成員與部別、抽選等待、旅費、課堂／工作／家庭責任放進一次具體抉擇。玩家可以申請一次、只選握手不抽特典、買隨機生寫真但不握手、等到聖誕夜、選愛知或大阪就近場次、只看免費內容，或完全略過。官方商品與活動條件不保證抽中、成員互動、收藏回報或跨境資格。',
  '',
  '## 成員索引與計數',
  '',
  '- 新增19筆同一首歌的官方公開歌唱名單，其中13筆映射既有身份、6筆姓名因本庫未能對應canonical身份而保留name-only、不計人年；另新增6筆9月21日實際報導演出角色。共25列，不是25個獨立個人故事。',
  '- 新增' + newYears.size + '個點狀人年，更新' + updatedYears.size + '個既有人年、' + newFacts.length + '筆日期presence、0新身份。完整成員人年分母仍unknown；本批不足以證明任何人的全年活動。',
  '- 選拔、歌唱credit、官方售票條件與同日媒體as-run報導分層。沒有角色台詞、粉絲好感值或成員對玩家的私人回應。',
  '',
  '## 驗收狀態',
  '',
  '- 新增5來源／5主張／1個同日as-run群體事件，更新原有Center公告與單曲發售事件；研究內容是條件路線草稿。6筆name-only候選不建立canonical人年。',
  '- research-only；尚未接入runtime。存檔、replay、凍結v0.11不變；不執行build或遊戲／瀏覽器測試。',
  '',
  '## 來源',
  '',
  '- AKB48 Team 8官方選拔頁：' + urls[0],
  '- AKB48官方唱片目錄：' + urls[1],
  '- AKB48官方迷你Live預告：' + urls[2],
  '- ウォーカープラス同日報導：' + urls[3],
  '- AKB48官方劇場盤握手會條款：' + urls[4],
].join('\n');

const totals = {
  sources: sources.length, claims: claims.length,
  groups: events.length, members: members.length, identities: coverage.members.length,
  pointYears: coverage.member_years.length, dateFacts: roster.date_evidence.length,
  matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap,
};
const progressBlock = [
  '## H460｜「サステナブル」發售週與付費／免費活動入口（研究已寫入，驗收待跑）',
  '',
  '- 新增5來源／5主張／1個同日實演群體事件，更新既有Center公告與單曲發售事件；25筆具名候選（19首歌credit、6位台場實演），其中6筆credit為name-only不計人年；新增' + newYears.size + '人年、更新' + updatedYears.size + '人年、' + newFacts.length + '日期presence、0身份。',
  '- 區分7月選拔／FNS播出計畫、9月18日發售、9月21日台場同日報導，及8個官方握手會預定場次；免費迷你Live、隨機有限優先區與付費特典入口分開。',
  '- 指定研究驗收器待跑；資料不代表實玩。runtime／存檔／replay／凍結v0.11未改；沒有build或遊戲／瀏覽器測試。',
  '- 未知：購買與抽選結果、現場觀眾及非優先區可視度、玩家出席與海外資格、每場是否均照預定舉行、完整人年分母。',
  '- 下一步：執行唯一指定研究驗收器，通過後按2019時間線查下一個不同媒體／粉絲入口；詳見[H460研究稿](docs/research/akb-2019-sustainable-release-event-and-handshake-routes-h460.md)。',
].join('\n');
const prepend = (path, block) => {
  const old = readText(path), eol = old.includes('\r\n') ? '\r\n' : '\n';
  txt(path, block.replace(/\n/g, eol) + eol + eol + old);
};
prepend(P.progress, progressBlock);
prepend(P.tasks, progressBlock.replace('研究已寫入，驗收待跑', '研究已寫入，驗收待跑'));
prepend(P.readme, '# H460研究進度｜「サステナブル」免費迷你Live與握手路線\n\n' +
  '5 sources / 5 claims / 1 new as-run group event; 25 named rows (19 credited vocalists, 6 live performers; 6 release-credit names remain name-only); ' +
  newYears.size + ' new / ' + updatedYears.size + ' updated point-years / ' + newFacts.length + ' date facts / 0 identities. Totals: ' +
  totals.sources + ' / ' + totals.claims + ' / ' + totals.groups + ' / ' + totals.members + '; ' +
  totals.identities + ' identities / ' + totals.pointYears + ' known point-years (denominator unknown) / ' + totals.dateFacts +
  ' date facts; matrix ' + totals.matrixRows + ' / ' + totals.matrixChecks + ' / ' + totals.matrixGaps + ' gap. Research-only; validator pending.');
prepend(P.index, '## H460｜「サステナブル」發售週、台場免費Live與握手會路線（驗收待跑）\n\n' +
  '- 5來源／5主張／1新增群體事件／25成員候選列（19歌唱credit，6筆name-only不計人年；6同日演出）；新增' + newYears.size + '點狀人年、更新' + updatedYears.size +
  '、' + newFacts.length + '日期presence、0身份。總庫' + totals.sources + '／' + totals.claims + '／' + totals.groups + '／' + totals.members +
  '；' + totals.identities + '身份／' + totals.pointYears + '人年（分母unknown）／' + totals.dateFacts +
  '日期；matrix ' + totals.matrixRows + '／' + totals.matrixChecks + '／' + totals.matrixGaps + ' gap。\n' +
  '- 7月選拔、9月18日發售、9月21日免費迷你Live與購買-linked優先區、8個握手會排程分開；購買、抽選、出席與互動結果未知。research-only；指定驗收器待跑。\n' +
  '- 詳見[H460研究稿](docs/research/akb-2019-sustainable-release-event-and-handshake-routes-h460.md)。');
prepend(P.inv, '## H460來源｜「サステナブル」選拔、台場發售活動與握手會（AKB15-S1950–S1954）\n\n' +
  '| ID | 來源 | URL | 層級與限制 |\n|---|---|---|---|\n' +
  '| AKB15-S1950 | AKB48 Team 8官方19人選拔名單 | ' + urls[0] + ' | A；選拔公告與預定FNS播出，不證明收看或個人錄音。 |\n' +
  '| AKB15-S1951 | AKB48官方唱片目錄Type A | ' + urls[1] + ' | A；9月18日發售及19名歌唱credit，非錄音室出席紀錄。 |\n' +
  '| AKB15-S1952 | AKB48官方ダイバーシティ發售紀念免費Live公告 | ' + urls[2] + ' | A；免費迷你Live、優先區與特典票限制為公告條件。 |\n' +
  '| AKB15-S1953 | ウォーカープラス 9月21日現場報導 | ' + urls[3] + ' | B；同日確認演出及六人名單，不提供觀眾總數。 |\n' +
  '| AKB15-S1954 | AKB48官方劇場盤握手會八日程公告 | ' + urls[4] + ' | A；預定日程與三種商品／券路線，非全場實演證明。 |\n');
txt(P.report, report + '\n');

let handoff = readText(P.handoff);
handoff = handoff.replace(/^## Latest checkpoint — H459[^\r\n]*/m, '## Latest checkpoint — H460 (research applied; validator pending)');
handoff = handoff.replace(/^## Latest checkpoint — H460[^\r\n]*\r?\n/m,
  '## Latest checkpoint — H460 (research applied; validator pending)\n' +
  '- Backup: output/r15/backups/H460-2026-11-17-preapply.\n' +
  '- New report: ' + P.report + '; sources S1950–S1954; claims C2040–C2044; one as-run group event; 25 member candidate rows (' + countedRows.length + ' counted, ' + nameOnlyRows.length + ' unresolved name-only); ' + newYears.size + ' new / ' + updatedYears.size + ' updated point-years; ' + newFacts.length + ' date facts; zero identities.\n' +
  '- Totals: ' + totals.sources + ' sources / ' + totals.claims + ' claims / ' + totals.groups + ' group rows / ' + totals.members + ' member candidates; ' + totals.identities + ' identities / ' + totals.pointYears + ' point-years (denominator unknown) / ' + totals.dateFacts + ' dates; matrix ' + totals.matrixRows + ' / ' + totals.matrixChecks + ' / ' + totals.matrixGaps + ' gap.\n' +
  '- Pending: node scripts/validate-r15-research.mjs. Research-only; no build/game/browser tests; runtime/save/replay/frozen v0.11 unchanged.\n\n## Previous checkpoint — H459 (validated 467/467)\n');
txt(P.handoff, handoff);
let debug = readText(P.debug);
debug = debug.replace(/^## Current checkpoint — H459[^\r\n]*/m, '## Current checkpoint — H460 (research applied; validator pending)');
debug = debug.replace(/^## Current checkpoint — H460[^\r\n]*\r?\n/m,
  '## Current checkpoint — H460 (research applied; validator pending)\n' +
  '- Backup: output/r15/backups/H460-2026-11-17-preapply.\n' +
  '- S1950–S1954 / C2040–C2044; one as-run group event; 25 public member-work candidates (' + countedRows.length + ' counted, ' + nameOnlyRows.length + ' unresolved name-only); ' + newYears.size + ' new / ' + updatedYears.size + ' updated point-years; ' + newFacts.length + ' date facts; H460 matrix added.\n' +
  '- Pending only the designated research validator. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n' +
  '- Keep free viewing, limited purchase-linked priority, eight planned handshake dates and unknown fan outcomes distinct.\n\n## Previous checkpoint — H459 (validated 467/467)\n');
txt(P.debug, debug);

const previousApplyPath = resolve(root, P.previousApply);
let previousApply = readFileSync(previousApplyPath, 'utf8');
const buggyWrite = 'put(P.s, sources.concat(newSources)); put(P.c, claims.concat(newClaims));';
if (previousApply.includes(buggyWrite)) {
  previousApply = previousApply.replace(buggyWrite, 'put(P.s, sources); put(P.c, claims);');
  writeFileSync(previousApplyPath, previousApply, 'utf8');
}

Object.assign(summary, {
  latest_research_batch: 'H460', latest_batch: 'H460', latest_batch_runtime_changed: false,
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: members.length, known_verified_member_year_records: coverage.member_years.length,
  member_date_evidence_facts: roster.date_evidence.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: null, failed: null, scope: 'pending H460 research-data and frozen-v0.11 integrity; not gameplay' },
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'Pending H460; research-data and frozen-v0.11 integrity only, not gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' },
  latest_batch_counts: {
    sources: 5, claims: 5, group_events_added: 1, group_events_updated: 2,
    member_event_rows_added: newRows.length, member_event_candidates_added: newRows.length, member_event_candidates_counted: countedRows.length,
    identity_unresolved_name_only_candidates: nameOnlyRows.length, scheduled_only_member_candidates: 0,
    member_years_added: newYears.size, member_years_updated: updatedYears.size,
    identities_added: 0, date_presence_facts_added: newFacts.length, date_evidence_rows_added: newFacts.length,
    matrix_rows_added: 1, annual_topic_counts_added: countedRows.length,
  },
  latest_batch_note: 'H460 preserves all 19 official「サステナブル」title-track credits, keeps six unmapped source names as uncounted name-only candidates, links six mapped members to the separate Sep 21 outdoor as-run event, and distinguishes free viewing, limited priority, purchase-linked benefits and eight planned handshake dates. Research-only; no purchase, lottery, attendance or personal response inferred.',
  latest_batch_source_note: 'H460 uses five official/contemporaneous sources: Team 8 selection notice, official discography, official free-event rules, Walkerplus as-run report and official theater-edition handshake notice. Announcement, release credit, scheduled routes and actual event report remain separate.',
  latest_batch_sources_added: 5, latest_batch_claims_added: 5, latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 2, latest_batch_existing_group_events_enriched: 2,
  latest_batch_member_event_rows: 25, latest_batch_member_event_rows_added: 25,
  latest_batch_member_event_candidates_added: 25, latest_batch_member_event_candidates_count: 25,
  latest_batch_member_event_candidates_counted: countedRows.length,
  latest_batch_identity_unresolved_name_only_candidates: nameOnlyRows.length, latest_batch_existing_member_rows_enriched: 0,
  latest_batch_member_years_added: newYears.size, latest_batch_new_member_years: newYears.size,
  latest_batch_new_member_years_added: newYears.size, latest_batch_member_years_updated: updatedYears.size,
  latest_batch_member_year_names_added: [...newYears].map((id) => coverage.member_years.find((x) => x.id === id)?.name_ja + '@' + coverage.member_years.find((x) => x.id === id)?.year).sort(),
  latest_batch_new_member_year_names: [...newYears].map((id) => coverage.member_years.find((x) => x.id === id)?.name_ja + '@' + coverage.member_years.find((x) => x.id === id)?.year).sort(),
  latest_batch_member_year_names: [...newYears].map((id) => coverage.member_years.find((x) => x.id === id)?.name_ja + '@' + coverage.member_years.find((x) => x.id === id)?.year).sort(),
  latest_batch_member_year_names_updated: [...updatedYears].map((id) => coverage.member_years.find((x) => x.id === id)?.name_ja + '@' + coverage.member_years.find((x) => x.id === id)?.year).sort(),
  latest_batch_member_year_pairs: unique(countedRows.map((x) => x.member_name_ja + '@' + x.event_date.slice(0, 4))).sort(),
  latest_batch_member_names: unique(newRows.map((x) => x.member_name_ja)).sort(),
  latest_batch_identity_unresolved_names: nameOnlyRows.map((x) => x.member_name_ja).sort(),
  latest_batch_topic_counts: { [T_RELEASE]: knownRosterNames.length, [T_LIVE]: live6.length },
  latest_batch_topic_counts_by_member: Object.fromEntries(unique(countedRows.map((x) => x.member_name_ja)).sort().map((name) =>
    [name, Object.fromEntries(unique(countedRows.filter((x) => x.member_name_ja === name).map((x) => x.topic_group)).map((topic) => [topic, 1]))])),
  latest_batch_date_presence_facts_added: newFacts.length, latest_batch_date_evidence_facts_added: newFacts.length,
  latest_batch_date_evidence_rows_added: newFacts.length, latest_batch_identities_added: 0,
  latest_batch_identity_records_added: 0, latest_batch_runtime_changes: 0,
  latest_batch_runtime_changed: false, latest_batch_scheduled_only_member_candidates: 0,
  h460_sources_added: 5, h460_claims_added: 5, h460_group_events_added: 1, h460_group_events_updated: 2,
  h460_member_event_candidates_added: newRows.length, h460_member_event_candidates_counted: countedRows.length,
  h460_identity_unresolved_candidates: nameOnlyRows.length, h460_member_years_added: newYears.size,
  h460_member_years_updated: updatedYears.size, h460_identities_added: 0,
  h460_date_presence_facts_added: newFacts.length, h460_runtime_changed: false, h460_matrix_rows_added: 1,
});
summary.member_year_coverage = {
  ...(summary.member_year_coverage || {}),
  known_verified_member_year_records: coverage.member_years.length,
  source_member_event_candidate_rows: members.length,
  verified_member_year_denominator: null,
};

const sourceInventory = readText(P.inv);
const sourceBlock = [
  '## H460來源｜「サステナブル」選拔、台場發售活動與握手會（AKB15-S1950–S1954）',
  '',
  '| ID | 來源 | URL | 層級與限制 |', '|---|---|---|---|',
  ...newSources.map((x) => '| ' + x.id + ' | ' + x.title + ' | ' + x.url + ' | ' + x.source_level + '；' + x.observed_via + ' |'),
].join('\n');
txt(P.inv, sourceBlock + '\n\n' + sourceInventory);

put(P.s, sources); put(P.c, claims); put(P.e, events); put(P.m, members);
put(P.y, coverage); put(P.r, roster); put(P.sum, summary); put(P.mat, matrix); txt(P.val, val);
console.log(JSON.stringify({
  batch: 'H460', source_rows: newSources.length, claim_rows: newClaims.length, group_events_added: 1,
  group_events_updated: 2, member_rows: newRows.length, new_member_years: newYears.size,
  updated_member_years: updatedYears.size, date_facts: newFacts.length, totals,
}, null, 2));
