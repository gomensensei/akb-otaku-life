import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const historyMatrix = read('config/qa/history-interaction-matrix.json');
const before = { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length };

const ids = {
  teamA: 'AKB15-S914', teamK: 'AKB15-S915', teamB: 'AKB15-S916', dvd: 'AKB15-S917', plannedOrder: 'AKB15-S918',
  orderClaim: 'AKB15-C912', teamAClaim: 'AKB15-C913', teamKClaim: 'AKB15-C914', teamBClaim: 'AKB15-C915', dvdClaim: 'AKB15-C916',
};
const squads = [
  { team: 'Team A', date: '2018-06-12', stage: '「目撃者」', source: ids.teamA, claim: ids.teamAClaim, names: ['岡部麟','谷川聖','小栗有以','長久玲奈','下尾みう'] },
  { team: 'Team K', date: '2018-07-06', stage: '「RESET」', source: ids.teamK, claim: ids.teamKClaim, names: ['横山結衣','小田えりな','山田菜々美','中野郁海','倉野尾成美'] },
  { team: 'Team B', date: '2018-09-08', stage: '「シアターの女神」', source: ids.teamB, claim: ids.teamBClaim, names: ['吉川七瀬','佐藤栞','太田奈緒','川原美咲'] },
];
const memberFor = (name) => {
  const row = stagedMembers.find((person) => person.name_ja === name);
  if (!row) throw new Error(`No canonical staged identity for ${name}`);
  return row;
};
for (const squad of squads) for (const name of squad.names) memberFor(name);
const memberCount = squads.reduce((sum, squad) => sum + squad.names.length, 0);
if (memberCount !== 14 || new Set(squads.flatMap((squad) => squad.names)).size !== 14) throw new Error('H170 must contain exactly 14 unique Team 8 first-day performers across A/K/B reports');

function upsert(rows, row, key, label) {
  const index = rows.findIndex((item) => item[key] === row[key]);
  if (index === -1) rows.push(row);
  else if (JSON.stringify(rows[index]) !== JSON.stringify(row)) rows[index] = row;
  if (rows.filter((item) => item[key] === row[key]).length !== 1) throw new Error(`Duplicate ${label}: ${row[key]}`);
}
const sourceRows = [
  {
    id: ids.teamA,
    title: 'AKB48 Team 8官方：岡部チームA「目撃者」新公演初日與五名Team 8出演者（2018-06-13回顧）',
    url: 'https://www.akb48team8.jp/report/kanto/20180613-625151886104164.php', published_at: '2018-06-13',
    publication_date_status: 'Official Team 8 report dated June 13 confirms the opening performance was held June 12, 2018.', retrieved_at: '2026-10-28',
    source_level: 'A_official_post_event_stage_report',
    observed_via: 'Opened the full report. It confirms the new Team A “目撃者” opening on 2018-06-12 and names five Team 8 opening-day performers: 岡部麟、谷川聖、小栗有以、長久玲奈、下尾みう. It describes a staging change in “愛しさのアクセル” and attributes a specific performance response to 下尾みう; opening-day access and audience reactions remain individual/unknown beyond what the report says.',
    content_sensitivity: 'official public theater performance and event report', rights_status: 'metadata_and_limited_paraphrase_only; no performance images or full report mirrored', claims: [ids.teamAClaim],
  },
  {
    id: ids.teamK,
    title: 'AKB48 Team 8官方：込山チームK「RESET」新公演初日與五名Team 8出演者（2018-07-09回顧）',
    url: 'https://www.akb48team8.jp/report/kanto/20180709-320466675080825.php', published_at: '2018-07-09',
    publication_date_status: 'Official Team 8 report dated July 9 confirms the opening performance was held July 6, 2018.', retrieved_at: '2026-10-28',
    source_level: 'A_official_post_event_stage_report',
    observed_via: 'Opened the full report. It confirms Team K “RESET” opened July 6 and names five Team 8 concurrent performers: 横山結衣、小田えりな、山田菜々美、中野郁海、倉野尾成美. It reports 倉野尾成美 among the double-center performance and 山田菜々美 as a unit-song center, plus an attributed MC exchange. This is a report of that stage, not proof of general audience response.',
    content_sensitivity: 'official public theater performance and event report', rights_status: 'metadata_and_limited_paraphrase_only; no performance images or full report mirrored', claims: [ids.teamKClaim],
  },
  {
    id: ids.teamB,
    title: 'AKB48 Team 8官方：高橋朱里チームB「シアターの女神」初日、延期與四名Team 8出演者（2018-09-11回顧）',
    url: 'https://www.akb48team8.jp/report/kanto/20180911-567525378143255.php', published_at: '2018-09-11',
    publication_date_status: 'Official Team 8 report dated September 11 confirms the opening performance on September 8 and describes it as delayed by two and a half months.', retrieved_at: '2026-10-28',
    source_level: 'A_official_post_event_stage_report',
    observed_via: 'Opened the full report. It confirms Team B “シアターの女神” opened September 8 after what the page describes as a two-and-a-half-month postponement, and names four Team 8 performers: 吉川七瀬、佐藤栞、太田奈緒、川原美咲. It documents public unit-song and MC segments. The report does not state the postponement reason; do not infer it.',
    content_sensitivity: 'official public theater performance and event report', rights_status: 'metadata_and_limited_paraphrase_only; no performance images or full report mirrored', claims: [ids.teamBClaim],
  },
  {
    id: ids.dvd,
    title: 'AKB48官方商品目錄：2018年Team A/K/B/4初日及後台紀錄片收錄於年末DVD（商品資料）',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/media_id-389/', published_at: '2018-12-24',
    publication_date_status: 'Official catalog lists a 2018-12-24 release date and the included stages/documentary; actual purchase or player access is not established.', retrieved_at: '2026-10-28',
    source_level: 'A_official_product_catalog_metadata',
    observed_via: 'Opened the official product listing. It lists an eight-disc DVD at 18,000 yen before tax and four first-day stage recordings (Team A Jun. 12, Team K Jul. 6, Team B Sep. 8, Team 4 Jun. 6), plus a documentary following from the April 1 SSA concert through the new-team opening performances and backstage fixed-camera footage. Catalog metadata does not prove the item was purchased, affordable, delivered to a particular region, or watched by a player.',
    content_sensitivity: 'official product metadata and historical list price', rights_status: 'metadata_and_limited_paraphrase_only; no video or product images mirrored', claims: [ids.dvdClaim],
  },
  {
    id: ids.plannedOrder,
    title: 'ORICON NEWS同期報道：2018年4月1日公布新Team A/K/B/4劇場初日預定日',
    url: 'https://www.oricon.co.jp/news/2108644/full/', published_at: '2018-04-01',
    publication_date_status: 'Contemporaneous report published at 15:49 on the April 1, 2018 concert day.', retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_news_report',
    observed_via: 'Opened the full report. It says the concert video announced planned opening dates of Team 4 June 6, Team A June 12, Team K June 24 and Team B June 26; these are the schedule as publicly reported on April 1, not subsequent actual performance dates. The same report describes five still-concurrent sister-group members opening with “炎上路線,” an on-screen apology/affirmation, and says some fans objected; this is the reporter’s bounded description, not universal opinion. It also recounts an April Fool joke by 高橋朱里 to 柏木由紀 about the first song changing; the banter is attributed to that report. The listed setlist names “家出の夜” by 16期生, “夢へのルート” by Team 8選抜16人, “47の素敵な街へ” by Team 8, and “10年桜” in the encore; those group-level listings do not identify every performer.',
    content_sensitivity: 'contemporaneous public concert report, schedule, attributed audience characterization and reported setlist', rights_status: 'metadata_and_limited_paraphrase_only; no article text or image mirrored', claims: [ids.orderClaim, 'AKB15-C917', 'AKB15-C918', 'AKB15-C919'],
  },
];

const claimRows = [
  {
    id: ids.orderClaim,
    claim: 'ORICON同期報道記錄，2018-04-01的さいたまスーパーアリーナ演唱會以VTR公布新公演初日預定順序：Team 4為6月6日、Team A為6月12日、Team K為6月24日、Team B為6月26日。這是當日公開的預定表，後續各隊是否按期仍須看演後來源。',
    source_ids: [ids.plannedOrder], event_date: '2018-04-01', known_since: '2018-04-01',
    date_precision: 'Contemporaneous schedule reported on April 1; dates are plans at that time.',
    verification_status: 'verified_contemporaneous_report_of_announced_schedule_only; later performances sourced separately',
    claim_type: '2018_NEW_TEAM_THEATER_OPENING_DATES_AS_ANNOUNCED', module: 'TEAM_RESTRUCTURE_AND_THEATER_CALENDAR',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Do not represent planned dates as completed performances. Compare each team only with its separate official post-event report.',
  },
  {
    id: ids.teamAClaim,
    claim: 'AKB48 Team 8官方演後報導確認，岡部チームA「目撃者」於2018-06-12初日，並列出五名Team 8兼任出演者：岡部麟、谷川聖、小栗有以、長久玲奈、下尾みう。該回顧記述歌曲「愛しさのアクセル」改為雙人單元，並把下尾みう表現與報導所說的掌聲分開歸因；不能據此推定所有觀眾反應。',
    source_ids: [ids.teamA], event_date: '2018-06-12', known_since: '2018-06-13',
    date_precision: 'Official report published June 13 confirms the June 12 opening and named performers.',
    verification_status: 'verified_official_post_event_report_for_five_named_Team8_members',
    claim_type: '2018_TEAM_A_MOKUSHISHA_OPENING_WITH_TEAM8_CONCURRENT_MEMBERS', module: 'THEATER_STAGE_AND_PUBLIC_MEMBER_MOMENTS',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Keep the five names and reported stage format scoped to this performance. Do not generalize the official writer’s audience description.',
  },
  {
    id: ids.teamKClaim,
    claim: 'AKB48 Team 8官方演後報導確認，込山チームK「RESET」於2018-07-06初日，列出五名Team 8兼任出演者：横山結衣、小田えりな、山田菜々美、中野郁海、倉野尾成美。回顧另描述倉野尾成美的雙Center演出、山田菜々美的unit曲Center及一段MC，均只作當場公開舞台內容，不推作私下關係或普遍感受。',
    source_ids: [ids.teamK], event_date: '2018-07-06', known_since: '2018-07-09',
    date_precision: 'Official report published July 9 confirms the July 6 performance and named performers.',
    verification_status: 'verified_official_post_event_report_for_five_named_Team8_members',
    claim_type: '2018_TEAM_K_RESET_OPENING_WITH_TEAM8_CONCURRENT_MEMBERS', module: 'THEATER_STAGE_AND_PUBLIC_MEMBER_MOMENTS',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'The April schedule and July performance are separate source layers; no schedule-change cause or universal audience response is claimed.',
  },
  {
    id: ids.teamBClaim,
    claim: 'AKB48 Team 8官方演後報導確認，高橋朱里チームB「シアターの女神」於2018-09-08初日，頁面稱該初日經過兩個半月延期，並列四名Team 8出演者：吉川七瀬、佐藤栞、太田奈緒、川原美咲。4月1日ORICON預定表曾列6月26日；這兩個來源支持計畫與實際日不同及官方回顧所述延期長度，延期原因仍未知。',
    source_ids: [ids.teamB, ids.plannedOrder], event_date: '2018-09-08', known_since: '2018-09-11',
    date_precision: 'Official post-event report confirms Sep. 8 and says two and a half months postponed; the Apr. 1 report gives Jun. 26 as the then-planned date.',
    verification_status: 'verified_official_actual_performance_and_attributed_postponement_duration; reason unknown',
    claim_type: '2018_TEAM_B_THEATER_NO_MEGAMI_POSTPONED_OPENING', module: 'SCHEDULE_CHANGE_AND_THEATER_ACCESS',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Do not infer the reason for the postponement, that a player held tickets, or that the player learned of the change in time.',
  },
  {
    id: ids.dvdClaim,
    claim: 'AKB48官方商品目錄列出一套2018-12-24發售的八碟DVD，標示未稅18,000円，收錄さいたまスーパーアリーナ晝夜公演、Team 4/A/K/B四隊新公演初日、以及由SSA至新隊初日的紀錄片與後台固定鏡頭。這只證明商品頁列出內容與價格；不證明玩家買得起、買到、可在所在地播放或實際看過。',
    source_ids: [ids.dvd], event_date: '2018-12-24', known_since: '2018-12-24',
    date_precision: 'The official catalog lists this release date; individual sale, purchase, ownership and viewing are not observed.',
    verification_status: 'verified_official_product_catalog_listing; player access unknown',
    claim_type: '2018_NEW_TEAM_OPENINGS_DOCUMENTARY_DVD_CATALOG', module: 'DELAYED_MEDIA_AND_LATER_ENTRY',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Historical list price and contents are product metadata. Do not infer a player bought or watched it, or treat later access as free.',
  },
];

const eventRows = [
  ...squads.map((squad) => ({
    id: `akb-2018-${squad.team.toLowerCase().replace(' ', '')}-opening-${squad.date}`, generation: null,
    group_relation: `${squad.team} ${squad.stage} officially opened on ${squad.date}; the Team 8 official post-event report names ${squad.names.length} Team 8 concurrent performers. The earlier April 1 schedule is stored separately.`,
    member_ids: squad.names.map((name) => memberFor(name).id), member_names_ja: squad.names, scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: squad.date, known_since: squad.date, kind: 'official_new_team_theater_opening_with_named_team8_concurrent_performers',
    source_ids: [squad.source, ids.plannedOrder], claim_ids: [squad.claim, ids.orderClaim],
    verification_status: 'Official Team 8 post-event report confirms this opening and the named Team 8 stage performers; contemporaneous ORICON source records the earlier plan.',
    actual_attendance: 'The official report confirms the named members performed. Player attendance, ticket outcome, and access are unknown.',
    playability: 'research_only; player scheduling, event choice, postponement notice, attendance, stream or later DVD access are not implemented',
    scope_note: squad.team === 'Team B'
      ? 'The official report describes a two-and-a-half-month postponement. The reason and each player’s notice/access remain unknown.'
      : squad.team === 'Team K'
        ? 'The April planned date and July actual date differ; this batch does not establish why the schedule changed.'
        : 'Use the actual date and five named performers only; do not imply every team member appeared.',
    related_event_ids: ['akb-2017-team8-concurrent-team-assignment-announced','akb-2018-team4-tewotsunaginagara-opening'],
  })),
  {
    id: 'akb-2018-new-team-openings-documentary-dvd-catalog', generation: null,
    group_relation: 'The official product catalog lists an eight-disc DVD dated 2018-12-24 including all four new-team opening performances and documentary/backstage material from the April SSA concert through the opening stages.',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [], event_date: '2018-12-24', known_since: '2018-12-24',
    kind: 'official_late_year_product_catalog_for_new_team_openings', source_ids: [ids.dvd], claim_ids: [ids.dvdClaim],
    verification_status: 'Official product listing records price/date/content; no player access or individual transaction inferred.',
    actual_attendance: 'Not an attendance event. Catalog metadata describes a listed release and included content.',
    playability: 'research_only; price tradeoff, regional access, ownership, playback and later discovery are not implemented',
    scope_note: 'Preserve the listed historical price (18,000 yen before tax) and do not assume access, affordability or purchase.',
    related_event_ids: squads.map((squad) => `akb-2018-${squad.team.toLowerCase().replace(' ', '')}-opening-${squad.date}`).concat('akb-2018-team4-tewotsunaginagara-opening'),
  },
];

const memberRows = squads.flatMap((squad) => squad.names.map((name) => {
  const member = memberFor(name);
  const suffix = member.id.replace('akb-person:', '');
  return {
    id: `akb15-member-h170-${squad.team.toLowerCase().replace(' ', '')}-${suffix}`, generation: null, cohort: 'チーム8',
    member_id: member.id, member_name_ja: name, event_date: squad.date, known_since: squad.date,
    kind: 'official_team_new_stage_opening_day_performer',
    topic_group: `akb_2018_${squad.team.toLowerCase().replace(' ', '')}_opening_team8_concurrent_performers`,
    related_event_id: `akb-2018-${squad.team.toLowerCase().replace(' ', '')}-opening-${squad.date}`,
    source_ids: [squad.source], claim_ids: [squad.claim],
    verification_status: `Official post-event report names ${name} among Team 8 concurrent members who performed on ${squad.team} opening day.`,
    content_sensitivity: 'public theater performance only; no player access or private traits inferred', member_year_counted: true,
    research_target_tier: 'one shared dated opening-stage topic; annual research references remain non-mandatory and shared group topics are accepted',
    participation_role: `Named Team 8 concurrent performer on ${squad.team} ${squad.stage} opening day.`,
    playability: 'research_only; attendance, ticket result, work/school conflicts, delayed access and memory are not implemented',
    date_precision: `Official post-event report confirms public performance on ${squad.date}.`,
    scope_note: 'This is a date-specific public stage presence slice; it does not establish a continuous membership interval or the player’s access.',
  };
}));

for (const row of sourceRows) upsert(sources, row, 'id', 'source');
for (const row of claimRows) upsert(claims, row, 'id', 'claim');
for (const row of eventRows) upsert(events, row, 'id', 'event');
for (const row of memberRows) upsert(memberEvents, row, 'id', 'member event');

for (const squad of squads) for (const name of squad.names) {
  const member = memberFor(name);
  const sourceIds = [squad.source];
  const presence = {
    valid_from: null, valid_to: null, activity_presence_at: squad.date,
    interval_type: 'date-specific official public opening-stage performance; does not establish continuous membership interval',
    source_ids: sourceIds,
    verification_status: `H170 official report supports ${name} on the named ${squad.team} opening-stage date only`,
    scope: 'This is an actual dated stage slice from an official post-event report; it does not establish attendance at other events or an unrecorded interval.',
  };
  member.membership_intervals_verified = (member.membership_intervals_verified ?? []).filter((interval) => !(interval.activity_presence_at === squad.date && (interval.source_ids ?? []).includes(squad.source)));
  member.membership_intervals_verified.push(presence);
  member.membership_intervals_verified.sort((a, b) => String(a.activity_presence_at ?? '').localeCompare(String(b.activity_presence_at ?? '')));
  member.membership_years_verified = [...new Set([...(member.membership_years_verified ?? []), 2018])].sort((a, b) => a - b);
  member.source_ids = [...new Set([...(member.source_ids ?? []), ...sourceIds])];
  const note = 'H170 official report adds a date-specific 2018 new-team opening performance; no continuous membership interval inferred';
  if (!member.verification_status.includes(note)) member.verification_status = `${member.verification_status}; ${note}`;
}

const matrixRow = {
  id: 'H170', subject: '2018年Team A/K/B新公演初日、初始預定順序、延遲演出及年末DVD回看入口', year_range: '2018',
  claim_ids: claimRows.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'A contemporaneous ORICON report gives the Apr. 1 planned opening order for Team 4/A/K/B. Official Team 8 post-event reports confirm the actual Team A (Jun. 12), Team K (Jul. 6) and Team B (Sep. 8) opening stages and name 14 Team 8 performers across the three reports. The Team B article itself describes a two-and-a-half-month postponement; the reason remains unknown. The official product catalog lists a Dec. 24 DVD with all four Team 4/A/K/B opening stages and documentary/backstage content. A listed product does not prove individual purchase or access.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the April planned dates separate from the three actual official post-event reports and from the December product catalog. Record only the 14 Team 8 members named in Team A/K/B actual opening reports. Preserve Team B’s official “two and a half months postponed” wording, while leaving the reason unknown; for Team K, the planned/actual date difference is sourced but the reason is not. The DVD is a later, priced access option, not guaranteed access. Fictional players may mark dates, miss them due to work/school/travel, follow a different team, find the later product or never watch; these paths are research-only and not implemented. Runtime/save/replay/frozen 0.11 untouched.',
  evidence: [
    ...sourceRows.map((row) => `${pack}/sources.json#${row.id}`), ...claimRows.map((row) => `${pack}/claims.json#${row.id}`),
    ...eventRows.map((row) => `${pack}/events.json#${row.id}`), ...memberRows.map((row) => `${pack}/member-events.json#${row.id}`),
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S913',
    'docs/research/akb-2017-team8-shuffle-and-2018-team4-debut-h169.md',
    'docs/research/akb-2018-new-team-theater-rollout-h170.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'The staggered first-day sequence and late-year DVD listing support original player calendar and delayed-entry research branches. No player schedule, ticket or media access is implemented.',
};
upsert(historyMatrix.rows, matrixRow, 'id', 'history matrix row');
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', historyMatrix);
console.log(JSON.stringify({ batch: 'H170', before, after: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length }, sourcesAdded: sourceRows.length, claimsAdded: claimRows.length, eventsAdded: eventRows.length, memberEventRowsAdded: memberRows.length, namedTeam8OpeningMembers: memberCount, teamsCovered: squads.map((squad) => squad.team), matrix: historyMatrix.counts }));
