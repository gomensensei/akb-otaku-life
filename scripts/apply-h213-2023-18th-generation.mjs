import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataDir = 'data/research/2026-10-25-akb-milestones';
const readJson = (relative) => JSON.parse(readFileSync(resolve(root, relative), 'utf8'));
const writeJson = (relative, value) => writeFileSync(resolve(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(`${dataDir}/sources.json`);
const claims = readJson(`${dataDir}/claims.json`);
const events = readJson(`${dataDir}/events.json`);
const memberEvents = readJson(`${dataDir}/member-events.json`);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const mustFind = (rows, id, label) => {
  const row = rows.find((candidate) => candidate.id === id);
  if (!row) throw new Error(`Missing ${label} ${id}`);
  return row;
};
for (const id of ['AKB15-S1192', 'AKB15-S1193', 'AKB15-S1194']) {
  if (sources.some((row) => row.id === id)) throw new Error(`Source already exists: ${id}`);
}
for (const id of ['AKB15-C1184', 'AKB15-C1185']) {
  if (claims.some((row) => row.id === id)) throw new Error(`Claim already exists: ${id}`);
}
if (matrix.rows.some((row) => row.id === 'H213')) throw new Error('H213 matrix row already exists');
if (events.some((row) => row.id === 'akb-2023-18th-showroom-regular-program')) throw new Error('H213 regular SHOWROOM event already exists');

const roster = [
  ['秋山由奈', 'akb-person:416ae0480c35'],
  ['新井彩永', 'akb-person:7d0da387c052'],
  ['工藤華純', 'akb-person:7a14efe3f42d'],
  ['久保姫菜乃', 'akb-person:fb7feb93e20c'],
  ['迫由芽実', 'akb-person:b338dab0d025'],
  ['成田香姫奈', 'akb-person:10def5e42822'],
  ['八木愛月', 'akb-person:21b6ceb35b80'],
  ['山口結愛', 'akb-person:0eab45b41303'],
];
const rosterNames = roster.map(([name]) => name);
for (const [name, memberId] of roster) {
  if (!memberEvents.some((row) => row.member_id === memberId && row.topic_group === '18th_generation_public_introduction' && row.member_year_counted === true)) {
    throw new Error(`Missing verified 18期 introduction row for ${name}`);
  }
  if (!memberEvents.some((row) => row.member_id === memberId && row.topic_group === '17th_18th_Do_the_dance_mv' && row.member_year_counted === true)) {
    throw new Error(`Missing verified 18期 MV row for ${name}`);
  }
}

const sourceRows = [
  {
    id: 'AKB15-S1192',
    title: 'AKB48官方NEWS索引：18期個人SHOWROOM配信開始公告日期',
    url: 'https://www.akb48.co.jp/news/?date=2023-05-02',
    published_at: '2023-05-02',
    publication_date_status: 'dated official news archive index; the linked detail page is currently unavailable',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_news_archive_index',
    observed_via: 'The dated official index lists 「18期研究生 SHOWROOM個人配信スタート！」 under 2023-05-02. The linked detail URL AKB15-S210 currently returns 404; the index establishes the notice date, not player viewing.',
    content_sensitivity: 'public_group_event_history',
    claims: ['AKB15-C206'],
  },
  {
    id: 'AKB15-S1193',
    title: 'AKB48官方：18期研究生SHOWROOM regular program schedule',
    url: 'https://www.akb48.co.jp/news/detailpage/199494839',
    published_at: '2023-04-27',
    publication_date_status: 'dated official schedule announcement',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_schedule_and_episode_one_cast',
    observed_via: 'Official notice schedules the weekly program from May 2, Tuesdays 18:00–18:45, and names eight Episode 1 members. It is an advance schedule, not independent proof of transmission or individual viewing.',
    content_sensitivity: 'public_group_event_history',
    claims: ['AKB15-C1185'],
  },
  {
    id: 'AKB15-S1194',
    title: 'AKB48官方：7月16日劇場公演公告回述18期已於7月2日劇場出道',
    url: 'https://www.akb48.co.jp/news/detailpage/216406647',
    published_at: '2023-07-10',
    publication_date_status: 'dated official future-performance notice with group-level retrospective statement',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_group_level_retrospective_in_future_show_notice',
    observed_via: 'The official July 16 schedule notice says the 18期生 had just made their theater debut on July 2. It confirms the group-level debut only; it lists the July 16 cast, not the final July 2 cast.',
    content_sensitivity: 'public_group_event_history',
    claims: ['AKB15-C1184'],
  },
];
sources.push(...sourceRows);

const individualStreams = mustFind(sources, 'AKB15-S210', 'source');
individualStreams.published_at = '2023-05-02';
individualStreams.publication_date_status = 'date established by the dated official NEWS index; linked detail page currently returns 404';
individualStreams.observed_via = 'Official notice schedules individual 18期 SHOWROOM streams from May 3. The official 2023-05-02 NEWS index establishes when the notice was posted; the linked detail page currently returns 404. Do not infer an individual stream or player viewing.';

claims.push(
  {
    id: 'AKB15-C1184',
    claim: 'AKB48官方2023-07-10劇場公演公告回述18期生已於2023-07-02完成團體層級的劇場初登場；該公告沒有確認7月2日最終逐人成員名單。',
    source_ids: ['AKB15-S1194', 'AKB15-S212'],
    event_date: '2023-07-02',
    known_since: '2023-07-10',
    date_precision: 'day; July 2 debut date reported retrospectively in a July 10 official notice',
    verification_status: 'verified_group_level_theater_debut_individual_final_cast_unknown',
    scope: 'Group event confirmed. The June 20 advance cast may have changed; do not count the eight scheduled names as confirmed July 2 performers or infer a player ticket, stream, or attendance.',
  },
  {
    id: 'AKB15-C1185',
    claim: 'AKB48於2023-04-27公告18期研究生常規SHOWROOM節目預定5月2日開始，每週二18:00–18:45；公告列出第1回八位出演者，後續集數人數可變。',
    source_ids: ['AKB15-S1193'],
    event_date: '2023-04-27/2023-05-02',
    known_since: '2023-04-27',
    date_precision: 'dated schedule notice and planned start date',
    verification_status: 'verified_official_schedule_named_episode_one_cast',
    scope: 'Announcement establishes the planned schedule and Episode 1 roster only. Broadcast completion, access by region, account eligibility, cost, and individual viewer activity remain unverified.',
  },
);

const individualClaim = mustFind(claims, 'AKB15-C206', 'claim');
individualClaim.claim = '18期個別SHOWROOM自2023-05-03起開始；AKB48官方2023-05-02 NEWS索引列出開始公告，原詳情頁現時無法直接取用。';
individualClaim.source_ids = [...new Set([...individualClaim.source_ids, 'AKB15-S1192'])];
individualClaim.known_since = '2023-05-02';
individualClaim.date_precision = 'event date and announcement date established separately: May 3 stream start, May 2 dated official index';
individualClaim.verification_status = 'verified_activity_schedule_and_official_index_publication_date_detail_page_unavailable';
individualClaim.scope = 'Official index establishes the publication date; it does not prove any player followed or watched a member. Keep individual rooms distinct from the weekly group program.';

const theaterClaim = mustFind(claims, 'AKB15-C207', 'claim');
theaterClaim.claim = 'AKB48於2023-06-20預告18期研究生於7月2日首次出演「ただいま 恋愛中」公演並公布八人預定名單；7月3日官方索引列出該場配信。這些資料不核實最終逐人成員名單或個別收看。';
theaterClaim.verification_status = 'verified_official_advance_cast_notice_and_archive_listing';
theaterClaim.scope = 'Keep the announced cast and later group-level debut confirmation separate. Do not count scheduled individuals as confirmed performers; ticket, travel, paid streaming, archive viewing and player attendance are independent.';
const theaterArchiveSource = mustFind(sources, 'AKB15-S212', 'source');
theaterArchiveSource.claims = [...new Set([...theaterArchiveSource.claims, 'AKB15-C1184'])];

const firstSelectionClaim = mustFind(claims, 'AKB15-C221', 'claim');
firstSelectionClaim.claim = 'AKB48於2023-12-08公布63rd單曲預定2024-03-13發售；柏木由紀任畢業單曲Center，18期研究生秋山由奈與八木愛月首次入選。發售在公告當時仍屬未來。';
firstSelectionClaim.scope = 'Names the two first-selected 18期 members; do not project the 2024 release, MV or later reception backward into the 2023 announcement.';

const showroomEvent = {
  id: 'akb-2023-18th-showroom-regular-program',
  generation: 18,
  member_ids: [],
  member_names_ja: rosterNames,
  event_date: '2023-04-27/2023-05-02',
  known_since: '2023-04-27',
  kind: '18th_researcher_regular_showroom_program_schedule',
  source_ids: ['AKB15-S1193'],
  claim_ids: ['AKB15-C1185'],
  verification_status: 'verified_official_schedule_named_episode_one_cast',
  actual_attendance: 'The official notice names the scheduled Episode 1 cast; broadcast completion and viewer access are not independently confirmed.',
  playability: 'research_only; source evidence is not implemented in runtime',
  scope_note: 'Keep the weekly group program separate from individual SHOWROOM room starts. Work/school timing, account access and whether a player watched are unknown.',
};
events.push(showroomEvent);

const theaterEvent = mustFind(events, 'akb-2023-18th-first-theater-stage', 'event');
theaterEvent.known_since = '2023-07-10';
theaterEvent.source_ids = [...new Set([...theaterEvent.source_ids, 'AKB15-S1194'])];
theaterEvent.claim_ids = [...new Set([...theaterEvent.claim_ids, 'AKB15-C1184'])];
theaterEvent.verification_status = 'verified_group_level_debut_official_advance_cast_and_archive_listing; individual_final_cast_unknown';
theaterEvent.actual_attendance = 'Official July 10 notice retrospectively confirms the 18期 group debut on July 2; final individual cast and player attendance remain unknown.';
theaterEvent.scope_note = 'The eight names are the June 20 advance cast. Retain them as scheduled candidates only because no final July 2 roster was found; distinguish ticket, stream, archive and player attendance.';

const existingShowroomEvent = mustFind(events, 'akb-2023-18th-showroom-and-individual', 'event');
existingShowroomEvent.source_ids = [...new Set([...existingShowroomEvent.source_ids, 'AKB15-S1192'])];
existingShowroomEvent.claim_ids = [...new Set([...existingShowroomEvent.claim_ids, 'AKB15-C1185'])];
existingShowroomEvent.scope_note = 'The April 10 first SHOWROOM opportunity, April 27 weekly-program schedule, May 2 individual-stream notice and May 3 individual-stream start are distinct dates and formats. No player viewing or regional access is inferred.';

const singleEvent = mustFind(events, 'akb-2023-63rd-graduation-single', 'event');
singleEvent.member_names_ja = [...new Set([...singleEvent.member_names_ja, '秋山由奈', '八木愛月'])];

for (const [name] of roster) {
  const theaterRow = mustFind(memberEvents, `akb15-member-2023-theater-${roster.find((entry) => entry[0] === name)[1].split(':')[1].slice(0, 8)}`, 'theater member row');
  theaterRow.kind = 'member_named_scheduled_first_18th_theater_cast_candidate';
  theaterRow.member_year_counted = false;
  theaterRow.verification_status = 'named_in_official_advance_cast_notice; final individual performance unconfirmed';
  theaterRow.scope_note = 'Official June 20 schedule names this member; the July 10 retrospective confirms the group debut but does not list the final July 2 cast. Scheduled-only; do not count as a verified individual performance.';
}

const regularProgramRows = [];
for (const [name, memberId] of roster) {
  const suffix = memberId.split(':')[1];
  const id = `akb15-member-h213-18th-showroom-scheduled-${suffix}`;
  if (memberEvents.some((row) => row.id === id)) throw new Error(`Member-event already exists: ${id}`);
  regularProgramRows.push({
    id,
    generation: 18,
    cohort: '18期',
    member_id: memberId,
    member_name_ja: name,
    event_date: '2023-05-02',
    known_since: '2023-04-27',
    kind: 'member_named_scheduled_18th_showroom_regular_program',
    topic_group: '18th_generation_regular_showroom_program',
    related_event_ids: [showroomEvent.id],
    source_ids: ['AKB15-S1193'],
    claim_ids: ['AKB15-C1185'],
    verification_status: 'officially named in Episode 1 schedule; broadcast completion not independently verified',
    content_sensitivity: 'public_member_metadata; no private reaction, bond or affection inferred',
    member_year_counted: false,
    playability: 'research_only; scheduled candidate is not implemented in runtime',
    date_precision: 'planned first broadcast date in official advance schedule',
    scope_note: 'Retain as scheduled-only. Do not infer that this member completed the broadcast, or that a player had platform access or watched it.',
  });
}

const selectionRows = [];
for (const name of ['秋山由奈', '八木愛月']) {
  const [, memberId] = roster.find(([rosterName]) => rosterName === name);
  const suffix = memberId.split(':')[1];
  const id = `akb15-member-h213-63rd-first-selection-${suffix}`;
  if (memberEvents.some((row) => row.id === id)) throw new Error(`Member-event already exists: ${id}`);
  selectionRows.push({
    id,
    generation: 18,
    cohort: '18期',
    member_id: memberId,
    member_name_ja: name,
    event_date: '2023-12-08',
    known_since: '2023-12-08',
    kind: 'member_named_first_senbatsu_63rd_announcement',
    topic_group: '18th_generation_first_single_selection',
    related_event_ids: ['akb-2023-63rd-graduation-single'],
    source_ids: ['AKB15-S228'],
    claim_ids: ['AKB15-C221'],
    verification_status: 'verified_official_future_single_selection_announcement',
    content_sensitivity: 'public_member_metadata; no private reaction, bond or affection inferred',
    member_year_counted: true,
    playability: 'research_only; candidate evidence is not implemented in runtime',
    date_precision: 'dated official announcement; release scheduled for 2024-03-13',
    scope_note: 'First-selection announcement is a public work topic. The single had not yet been released; do not infer player voting, purchase, viewing, or any private member response.',
  });
}
memberEvents.push(...regularProgramRows, ...selectionRows);

const matrixRow = {
  id: 'H213',
  subject: '2023年18期生：公開亮相、SHOWROOM入口、劇場初日、共同MV與首次單曲選拔',
  year_range: '2023',
  claim_ids: ['AKB15-C203', 'AKB15-C206', 'AKB15-C207', 'AKB15-C211', 'AKB15-C221', 'AKB15-C1184', 'AKB15-C1185'],
  claim_source: `${dataDir}/claims.json`,
  research_status: 'Three official notices and the official July 3 index expand the eight 18期 members’ public entry routes. The July 10 notice confirms the group debut retrospectively but does not confirm the final July 2 individual cast. The regular SHOWROOM program and theater cast rows stay scheduled-only. The dated news index establishes the May 2 date of the individual-stream announcement after its detail page became unavailable. Two 18期 members are named in the December 8 first-selection announcement.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the April 9 public reveal, regular weekly SHOWROOM schedule, individual SHOWROOM start, theater debut, joint MV and 63rd first-selection notice as distinct formats and dates. The July 2 group debut is confirmed retrospectively on July 10; the eight June 20 announced theater names remain non-counted individual candidates because no final cast was verified. The April 27 regular SHOWROOM notice names the planned Episode 1 cast but does not prove transmission or viewing. Only the December 8 notice confirms 秋山由奈 and 八木愛月 as first selectors; the March 2024 release is still future at that point. Allow existing fans, first-time viewers, students, shift workers, family device schedules, remote fans, no-ooshi choices and delayed discovery without implying access, attendance, spending or member affection. All branches remain research-only; do not alter runtime, saves, replay compatibility or frozen v0.11.',
  evidence: [
    ...['AKB15-S207', 'AKB15-S208', 'AKB15-S210', 'AKB15-S211', 'AKB15-S212', 'AKB15-S217', 'AKB15-S228', 'AKB15-S1192', 'AKB15-S1193', 'AKB15-S1194'].map((id) => `${dataDir}/sources.json#${id}`),
    ...['AKB15-C203', 'AKB15-C206', 'AKB15-C207', 'AKB15-C211', 'AKB15-C221', 'AKB15-C1184', 'AKB15-C1185'].map((id) => `${dataDir}/claims.json#${id}`),
    ...['akb-2023-18th-public-introduction', 'akb-2023-18th-showroom-and-individual', 'akb-2023-18th-showroom-regular-program', 'akb-2023-18th-first-theater-stage', 'akb-2023-do-the-dance', 'akb-2023-63rd-graduation-single'].map((id) => `${dataDir}/events.json#${id}`),
    ...[...memberEvents.filter((row) => row.id.startsWith('akb15-member-h213-18th-showroom-scheduled-') || row.id.startsWith('akb15-member-h213-63rd-first-selection-')),
      ...memberEvents.filter((row) => row.topic_group === '18th_generation_theater_debut' && row.member_year_counted === false)]
      .map((row) => `${dataDir}/member-events.json#${row.id}`),
    'docs/research/akb-2023-18th-generation-entry-to-first-selection-h213.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only historical synthesis and original encounter design. Ten member-event rows are added: eight announced SHOWROOM Episode 1 cast candidates remain scheduled-only, and two first-selection announcements are confirmed public work. Eight theater advance-cast rows are reclassified as scheduled-only. No new verified member-year is added; six 18期 members retain two confirmed 2023 shared topics and the two first selectors have a third. The full member-year denominator remains unknown.',
};
matrix.rows.push(matrixRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;

writeJson(`${dataDir}/sources.json`, sources);
writeJson(`${dataDir}/claims.json`, claims);
writeJson(`${dataDir}/events.json`, events);
writeJson(`${dataDir}/member-events.json`, memberEvents);
writeJson('config/qa/history-interaction-matrix.json', matrix);

console.log(JSON.stringify({
  added_sources: sourceRows.length,
  added_claims: 2,
  added_group_events: 1,
  added_member_event_candidates: regularProgramRows.length + selectionRows.length,
  reclassified_theater_rows_as_scheduled_only: roster.length,
  verified_member_years_added: 0,
  totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length },
  matrix: matrix.counts,
}, null, 2));
