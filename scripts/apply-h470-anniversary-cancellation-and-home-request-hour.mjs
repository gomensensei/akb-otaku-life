import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2021-15th-anniversary-cancellation-and-home-request-hour-h470.md',
};
const backup = 'output/r15/backups/H470-2026-11-17-preapply';
const docs = ['PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const touched = [...Object.values(P), ...docs];
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const put = (p, value) => writeFileSync(resolve(root, p), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };
const add = (list, item) => { if (!list.includes(item)) list.push(item); };

const sources = json(P.sources), claims = json(P.claims), events = json(P.events);
const roster = json(P.roster), summary = json(P.summary), matrix = json(P.matrix);
must(summary.latest_research_batch === 'H469' && sources.length === 1984 && claims.length === 2074 && events.length === 1508, 'H470 requires the validated H469 baseline; stop if research data changed.');
must(summary.member_event_candidates === 5335 && summary.known_verified_member_year_records === 1278 && roster.date_evidence.length === 3535, 'H470 member-history baseline changed.');
must(matrix.counts.rows === 457 && matrix.counts.checks === 456 && matrix.counts.gap === 439, 'H470 matrix baseline changed.');
must(!existsSync(resolve(root, backup)), 'H470 backup already exists; inspect it before retrying.');
const backupRoot = resolve(root, backup);
mkdirSync(backupRoot, { recursive: true });
for (const file of touched) {
  if (!existsSync(resolve(root, file))) continue;
  mkdirSync(dirname(resolve(backupRoot, file)), { recursive: true });
  copyFileSync(resolve(root, file), resolve(backupRoot, file));
}
writeFileSync(resolve(backupRoot, 'new-files.txt'), `${P.report}\n`, 'utf8');

const sourceDefs = [
  {
    id: 'AKB15-S1987', title: 'AKB48官方：15周年15時間LIVE七場年代編排、場館與票務預告',
    url: 'https://www.akb48.co.jp/news/detailpage/44715499', published_at: '2020-12-09',
    publication_date_status: 'Official event page directly opened; dated 2020-12-09.',
    retrieval_status: 'directly_opened_official_schedule_and_ticket_notice', source_level: 'A_official_event_and_ticket_notice',
    observed_via: 'Directly opened official announcement lists seven planned performances at TOKYO DOME CITY HALL, 2005–2020 era divisions by Team and generation group, dates/times, ¥7,800 seated ticket categories, health and admission conditions, and an application lottery. All remain advance plans; later official notice cancels the series.',
  },
  {
    id: 'AKB15-S1988', title: 'AKB48官方：15時間LIVE全7場取消及劇場暫停公告',
    url: 'https://www.akb48.co.jp/news/detailpage/45170434', published_at: '2021-01-08',
    publication_date_status: 'Official dated announcement is fully present in the search index; detail endpoint returned 404 when opened.',
    retrieval_status: 'official_search_index_full_text_direct_detail_404', source_level: 'A_official_cancellation_notice_indexed_not_currently_fetchable',
    observed_via: 'Indexed official text states all seven 2021-01-22 to 2021-01-24 TOKYO DOME CITY HALL shows were cancelled following the emergency declaration and consideration of government policy, social conditions and operational matters. It says ticket-refund details would follow separately and theater performances would pause for the time being.',
  },
  {
    id: 'AKB15-S1989', title: 'AKB48官方：「おうちでメンバーリクエストアワー2021」活動預告',
    url: 'https://www.akb48.co.jp/news/detailpage/45337066', published_at: '2021-01-19',
    publication_date_status: 'Official dated announcement and full body are present in the search index; detail endpoint returned 404 when opened.',
    retrieval_status: 'official_search_index_full_text_direct_detail_404_crosschecked_with_provider_release',
    source_level: 'A_official_event_notice_indexed_not_currently_fetchable',
    observed_via: 'Indexed official text introduces a new home-stream request-hour format after cancellation of the venue series: members choose songs by their own vote, appear from home, and perform via 17LIVE. It says free exclusive live distribution with no archive; provider-issued contemporaneous details are directly opened in S1990.',
  },
  {
    id: 'AKB15-S1990', title: '17LIVE官方：おうちでメンバーリクエストアワー2021免費獨家直播新聞稿',
    url: 'https://prtimes.jp/a/?c=30133&f=d30133-203-pdf-0.pdf&r=203', published_at: '2021-01-19',
    publication_date_status: 'Directly opened 17LIVE press release dated 2021-01-19.',
    retrieval_status: 'directly_opened_stream_provider_press_release', source_level: 'A_streaming_provider_event_notice',
    observed_via: '17LIVE press release confirms the three-day, seven-show schedule; member-voted rather than fan-voted song selection; members connecting from home; original recordings and dance-focused performance; free exclusive livestream with no archive. The listed casts and slots are scheduled information, not complete as-run evidence.',
  },
  {
    id: 'AKB15-S1991', title: '17LIVE官方：情人節直播新聞稿回述1月Home Request Hour已舉行',
    url: 'https://prtimes.jp/a/?c=30133&f=d30133-207-pdf-0.pdf&r=207', published_at: '2021-02-09',
    publication_date_status: 'Directly opened provider press release dated 2021-02-09; describes the January program retrospectively.',
    retrieval_status: 'directly_opened_provider_retrospective', source_level: 'A_streaming_provider_program_history',
    observed_via: '17LIVE retrospectively describes the 2021-01-22 to 2021-01-24 おうちでメンバーリクエストアワー2021 as a program held before the February AKB48 live streams. It supports group-level completion across the date window only, not all seven show records, an as-run member list, viewers or an individual fan outcome.',
  },
  {
    id: 'AKB15-S1992', title: 'AKB48官方Chronicle：2021年1月活動索引',
    url: 'https://www.akb48.co.jp/about/chronicle/', published_at: null,
    publication_date_status: 'Current official chronology page has no single publication date; it lists January 2021 entries.',
    retrieval_status: 'directly_opened_current_official_chronology', source_level: 'A_official_group_chronology',
    observed_via: 'Official Chronicle indexes おうちでメンバーリクアワ on 2021-01-22 and 2021-01-23. It does not show a January 24 entry in the retrieved chronology; that omission is not evidence that the day or any planned show did not occur.',
  },
].map((source) => ({
  ...source, retrieved_at: '2026-11-17', content_sensitivity: 'public_group_event_schedule_cancellation_and_stream_access',
  rights_status: 'Factual metadata and paraphrase only; no event video, photographs, full news text, music or choreography mirrored.', claims: [],
}));
must(sourceDefs.every((source) => !sources.some((row) => row.id === source.id)), 'H470 source IDs already exist.');

const claimDefs = [
  {
    id: 'AKB15-C2082',
    claim: 'AKB48官方於2020-12-09預告15周年「15時間LIVE」在2021-01-22至24於TOKYO DOME CITY HALL舉行7場，以Team A/K/B/4/8及First／Second generation分段回顧2005–2020；指定席及家庭席均公告為¥7,800，屬預定場次與票務資訊，不證明實際售票、抽中或到場。',
    source_ids: ['AKB15-S1987'], event_date: '2021-01-22/2021-01-24', known_since: '2020-12-09',
    date_precision: 'dated advance schedule and ticket notice', verification_status: 'directly opened official notice; later all seven performances cancelled',
    scope: 'Keep the original venue plan separate from the January 8 cancellation and the later home-stream format. The planned ¥7,800 ticket is not a player purchase or admission record.',
  },
  {
    id: 'AKB15-C2083',
    claim: 'AKB48官方於2021-01-08宣布原定1月22–24日的15周年15時間LIVE全7場取消，並暫停劇場公演；公告以緊急事態宣言及政府方針、社會狀況與營運安排作決策背景，退款及票權細節將另行通知。這個取消通知當時未公布替代演出日期。',
    source_ids: ['AKB15-S164', 'AKB15-S1987', 'AKB15-S1988'], event_date: '2021-01-22/2021-01-24', known_since: '2021-01-08',
    date_precision: 'dated official cancellation notice and previously announced schedule', verification_status: 'official cancellation text indexed; schedule directly verified from earlier official notice',
    scope: 'Do not infer the player owned a ticket, received a refund or had planned leave. The absence of a replacement in this notice is time-specific; a distinct January 19 announcement follows.',
  },
  {
    id: 'AKB15-C2084',
    claim: '2021-01-19公布的「おうちでメンバーリクエストアワー2021」是取消後另提的新形式：歌曲由成員投票選出而非粉絲投票，成員各自在家連線演出，使用原音源並以舞蹈為主。不能把它說成已按場館原案完成或由粉絲投票決定歌單。',
    source_ids: ['AKB15-S1989', 'AKB15-S1990'], event_date: '2021-01-22/2021-01-24', known_since: '2021-01-19',
    date_precision: 'dated replacement-format announcement; event dates are announced dates', verification_status: 'official notice crosschecked with directly opened provider press release',
    scope: 'The phrase Request Hour must not imply a fan ballot here; no individual member’s private motive or viewer response is inferred.',
  },
  {
    id: 'AKB15-C2085',
    claim: '官方預告替代企劃在17LIVE免費獨家直播，且只作生配信、沒有archive；「免費」指公告的平台直播入口，不表示所有國家／地區、裝置、網絡或帳戶條件均已確認。',
    source_ids: ['AKB15-S1989', 'AKB15-S1990'], event_date: '2021-01-22/2021-01-24', known_since: '2021-01-19',
    date_precision: 'dated service and archive conditions announced before the streams', verification_status: 'official and provider notices agree on free exclusive live-only distribution',
    scope: 'No archive means a work or care conflict may result in missing a live slot; do not invent overseas eligibility, service uptime, viewer counts or an individual watch result.',
  },
  {
    id: 'AKB15-C2086',
    claim: '17LIVE的2021-01-19公告把7個預定時段按年代與組別安排：1月22日Team A演2005–2007曲目；1月23日Team K演2008–2009、Team B演2010–2011、Team 4演2012–2013；1月24日Team 8演2014–2015、First generation演2016–2017、Second generation演2018–2020。這是節目預告，未逐場證明實演陣容或曲目。',
    source_ids: ['AKB15-S1990'], event_date: '2021-01-22/2021-01-24', known_since: '2021-01-19',
    date_precision: 'seven dated advance program slots; all times JST', verification_status: 'direct provider schedule; published end times and cast remain schedule-level',
    scope: 'Use song eras as historical framing, not as an assertion that every planned song or member appeared in the final stream.',
  },
  {
    id: 'AKB15-C2087',
    claim: '17LIVE於2021-02-09的官方後續新聞稿回述「おうちでメンバーリクエストアワー2021」在1月22–24日舉行；AKB48官方Chronicle列出1月22及23日紀錄。可支持團體層級活動曾在該日期範圍舉行，但不證明全部7個預定時段逐一完成、完整實演成員表、觀眾數或個人觀看；Chronicle未列1月24日不能當作反證。',
    source_ids: ['AKB15-S1991', 'AKB15-S1992'], event_date: '2021-01-22/2021-01-24', known_since: '2021-02-09',
    date_precision: 'later provider retrospective plus official chronology entries for January 22 and 23', verification_status: 'group-level completion supported; show-by-show as-run evidence remains incomplete',
    scope: 'Keep the replacement as-run status at group/date-window level and the full cast, all-seven completion, viewership and player exposure unknown.',
  },
];
must(claimDefs.every((claim) => !claims.some((row) => row.id === claim.id)), 'H470 claim IDs already exist.');
for (const claim of claimDefs) {
  for (const sourceId of claim.source_ids) {
    const source = sourceDefs.find((row) => row.id === sourceId) ?? sources.find((row) => row.id === sourceId);
    must(source, `${claim.id} refers to missing source ${sourceId}.`);
    add(source.claims, claim.id);
  }
}
sources.push(...sourceDefs);
claims.push(...claimDefs);

const oldCancel = events.find((row) => row.id === 'akb-2021-january-15-hour-anniversary-cancelled');
must(oldCancel && !events.some((row) => row.id === 'akb-2021-january-15-hour-anniversary-scheduled' || row.id === 'akb-2021-home-member-request-hour-announced' || row.id === 'akb-2021-home-member-request-hour-as-run-group-evidence'), 'H470 expected the existing cancellation record and no duplicate H470 event rows.');
for (const id of ['AKB15-S1987', 'AKB15-S1988']) add(oldCancel.source_ids, id);
add(oldCancel.claim_ids, 'AKB15-C2083');
oldCancel.verification_status = 'original schedule directly documented; all seven cancellations officially announced 2021-01-08; later home-stream announcement is a separate event';
oldCancel.actual_attendance = 'The venue performances were not held as announced; all seven were cancelled. Individual tickets, refund results, player travel and personal attendance are unknown.';
oldCancel.scope_note = 'No replacement date is established by the 2021-01-08 notice itself; the separate 2021-01-19 home-stream announcement is a later replacement-format event. Do not infer ticket ownership, refund completion, individual attendance or a postponed in-person show.';
oldCancel.access = {
  planned_venue: 'TOKYO DOME CITY HALL', planned_ticket_price_yen: 7800,
  planned_performance_count: 7, cancellation_notice_date: '2021-01-08',
  official_decision_context: 'state-of-emergency declaration; government policy, social conditions and operational considerations',
  refund_and_ticket_right_details_at_notice: 'to be communicated separately via ticket-center account and email',
  actual_ticket_sales_lottery_and_refund_results: 'unknown',
  replacement_date_in_this_notice: 'none',
};

const showSchedule = [
  { date: '2021-01-22', start_jst: '19:00', team_or_group: 'Team A', song_era: '2005-2007' },
  { date: '2021-01-23', start_jst: '12:00', team_or_group: 'Team K', song_era: '2008-2009' },
  { date: '2021-01-23', start_jst: '15:00', team_or_group: 'Team B', song_era: '2010-2011' },
  { date: '2021-01-23', start_jst: '18:00', team_or_group: 'Team 4', song_era: '2012-2013' },
  { date: '2021-01-24', start_jst: '12:00', team_or_group: 'Team 8', song_era: '2014-2015' },
  { date: '2021-01-24', start_jst: '15:00', team_or_group: 'First generation', song_era: '2016-2017' },
  { date: '2021-01-24', start_jst: '18:00', team_or_group: 'Second generation', song_era: '2018-2020' },
];
events.push({
  id: 'akb-2021-january-15-hour-anniversary-scheduled', generation: 1, member_ids: [], member_names_ja: ['AKB48'],
  event_date: '2021-01-22/2021-01-24', known_since: '2020-12-09', title: 'AKB48 15周年15時間LIVE：按年代分段的七場場館演出預告',
  kind: 'seven_show_fifteenth_anniversary_schedule', source_ids: ['AKB15-S1987', 'AKB15-S1988'], claim_ids: ['AKB15-C2082', 'AKB15-C2083'],
  verification_status: 'officially announced 2020-12-09 then all seven shows cancelled 2021-01-08; schedule only',
  actual_attendance: 'This original venue schedule did not take place as announced; cancellation of all seven shows is officially documented. Ticket sales, lottery outcomes and refunds are unknown.',
  playability: 'research_only; a player may plan a show, request leave, be unaware, later learn of cancellation, wait for ticket information, or skip without having purchased anything.',
  scope_note: 'The seven Team/generation groups and era windows are advance program framing. No planned performer is treated as an as-run member, and the later home stream is recorded separately.',
  access: {
    venue: 'TOKYO DOME CITY HALL', planned_show_count: 7, planned_ticket_price_yen: 7800,
    ticket_types: ['reserved seat', 'family seat'], seated_audience_rule: true,
    show_schedule: showSchedule,
    application_lottery_outcomes: 'unknown', actual_attendance: 'unknown', actual_refund_results: 'unknown',
  },
});

events.push({
  id: 'akb-2021-home-member-request-hour-announced', generation: 1, member_ids: [], member_names_ja: ['AKB48'],
  event_date: '2021-01-22/2021-01-24', known_since: '2021-01-19', title: 'おうちでメンバーリクエストアワー2021：在家連線、成員投票與即時直播預告',
  kind: 'remote_member_selected_request_hour_schedule', source_ids: ['AKB15-S1989', 'AKB15-S1990'], claim_ids: ['AKB15-C2084', 'AKB15-C2085', 'AKB15-C2086'],
  verification_status: 'official and provider advance notices; member slots and groups remain scheduled-only',
  actual_attendance: 'A later 17LIVE press release supports that the group program was held during January 22–24; complete seven-slot completion and individual as-run cast are not established.',
  playability: 'research_only; choose whether to check a member-selected song stream, reserve live time, try the app, read later news, miss a slot due to work/family, or skip. Access and individual viewing are not inferred.',
  scope_note: 'This is a new remote event after cancellation, not the original venue show moved online. The announced lineup and seven schedule slots are not an as-run cast or proof that each player could access the service.',
  access: {
    platform: '17LIVE', distribution: 'free exclusive live stream', archive: false,
    archive_note: 'official advance notice explicitly says no archive', member_vote_not_fan_vote: true,
    appearance_mode: 'members from their respective homes; online performance',
    audio_and_performance: 'original audio; dance-focused', announced_show_count: 7, schedule: showSchedule,
    overseas_eligibility: 'unknown', account_or_device_access_for_individual_player: 'unknown', viewer_count: 'unknown',
  },
});

events.push({
  id: 'akb-2021-home-member-request-hour-as-run-group-evidence', generation: 1, member_ids: [], member_names_ja: ['AKB48'],
  event_date: '2021-01-22/2021-01-24', known_since: '2021-02-09', title: 'おうちでメンバーリクエストアワー2021：後續節目史與官方年表紀錄',
  kind: 'remote_member_selected_request_hour_group_as_run_history', source_ids: ['AKB15-S1991', 'AKB15-S1992'], claim_ids: ['AKB15-C2087'],
  verification_status: 'provider retrospective supports group activity over the date window; official chronology lists January 22 and 23; individual shows and cast not verified',
  actual_attendance: '17LIVE’s February 9 retrospective identifies the January 22–24 group program as held. The official Chronicle retrieved here lists January 22 and 23 only. Neither source supplies viewer counts, a complete as-run roster, or individual audience access.',
  playability: 'research_only; a player may have watched live, caught one slot, missed the non-archived stream, heard about it later, or had no exposure. These are fictional routes, not observed individual outcomes.',
  scope_note: 'Group-level event history only. Do not promote the seven announced slots or scheduled member lists to seven verified performances or a complete as-run cast; Chronicle’s missing January 24 listing is not proof of cancellation.',
  access: {
    group_event_window_supported: true, provider_retrospective_date_range: '2021-01-22 to 2021-01-24',
    official_chronicle_listed_dates: ['2021-01-22', '2021-01-23'],
    all_seven_slots_as_run_verified: false, as_run_member_roster: 'unknown', viewer_count: 'unknown',
    individual_player_viewing: 'unknown', archive: false,
  },
});

matrix.rows.unshift({
  id: 'H470', subject: '15周年15時間LIVE全7場取消後，成員投票、17LIVE免費即時配信的替代活動',
  year_range: '2020-12-09 to 2021-02-09', claim_ids: claimDefs.map((claim) => claim.id), claim_source: P.claims,
  research_status: 'Six sources / six claims / three new group event rows; existing cancellation row enriched; zero member rows, identities, point-years or date facts. Scheduled cast and exact seven-slot as-run completion remain unknown.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the seven planned venue performances, their January 8 cancellation, the January 19 home-stream announcement, and the later group-level completion record separate. Preserve that song selection was by member vote, not fan vote; distribution was announced free/exclusive/live-only with no archive. Scheduled names and seven time slots do not prove all seven ran or an individual watched. Preserve first-time, returning, shift-work, student, care, remote/overseas, late-discovery and skip routes. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...sourceDefs.map((source) => `${P.sources}#${source.id}`), ...claimDefs.map((claim) => `${P.claims}#${claim.id}`), ...events.filter((row) => ['akb-2021-january-15-hour-anniversary-cancelled', 'akb-2021-january-15-hour-anniversary-scheduled', 'akb-2021-home-member-request-hour-announced', 'akb-2021-home-member-request-hour-as-run-group-evidence'].includes(row.id)).map((row) => `${P.events}#${row.id}`)],
  note: 'Unknown: original ticket application and refund outcomes; show-by-show completion of the replacement, full as-run cast, exact stream audience, overseas eligibility, individual app/network availability and player exposure. Official Chronicle omission of Jan 24 is not a negative event record.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

let validator = read(P.validator);
must(validator.includes("'H468','H469'].includes(researchSummary.latest_research_batch)"), 'H470 cannot find the latest-batch allowlist.');
validator = validator.replaceAll("'H468','H469'].includes(researchSummary.latest_research_batch)", "'H468','H469','H470'].includes(researchSummary.latest_research_batch)");
validator = validator.replaceAll('historyMatrix.counts.rows===457&&historyMatrix.counts.checks===456&&historyMatrix.counts.gap===439', 'historyMatrix.counts.rows>=457&&historyMatrix.counts.checks>=456&&historyMatrix.counts.gap>=439');
const h470Check = [
  "check('H470 separates the cancelled anniversary venue series from the free member-selected home streams',()=>{",
  ` const ids=Array.from({length:6},(_,i)=>'AKB15-S'+(1987+i)),expectedClaimIds=Array.from({length:6},(_,i)=>'AKB15-C'+(2082+i)),original=groupEvents.find(x=>x.id==='akb-2021-january-15-hour-anniversary-scheduled'),cancel=groupEvents.find(x=>x.id==='akb-2021-january-15-hour-anniversary-cancelled'),plan=groupEvents.find(x=>x.id==='akb-2021-home-member-request-hour-announced'),live=groupEvents.find(x=>x.id==='akb-2021-home-member-request-hour-as-run-group-evidence'),row=historyMatrix.rows.find(x=>x.id==='H470'),report=readFileSync(resolve(root,'${P.report}'),'utf8');`,
  ` requireValue(ids.every(id=>sourceIds.has(id))&&expectedClaimIds.every(id=>claimIds.has(id))&&original&&cancel&&plan&&live,'H470 six sources, six claims, original schedule, cancellation, replacement announcement and group-level history exist.');`,
  ` requireValue(original.access.planned_show_count===7&&original.access.show_schedule.length===7&&original.access.planned_ticket_price_yen===7800&&cancel.access.cancellation_notice_date==='2021-01-08'&&cancel.scope_note.includes('No replacement date is established by the 2021-01-08 notice itself'),'H470 keeps the original seven-show schedule and time-bounded cancellation notice distinct.');`,
  ` requireValue(plan.access.schedule.length===7&&plan.access.member_vote_not_fan_vote===true&&plan.access.platform==='17LIVE'&&plan.access.archive===false&&plan.access.distribution.includes('free')&&live.access.group_event_window_supported===true&&live.access.all_seven_slots_as_run_verified===false&&live.access.as_run_member_roster==='unknown'&&live.access.viewer_count==='unknown','H470 preserves member voting and the free live-only route while limiting completion evidence to group/date-window level.');`,
  ` requireValue(original.member_ids.length===0&&plan.member_ids.length===0&&live.member_ids.length===0&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1278&&memberRosterRegister.date_evidence.length===3535&&historyMatrix.counts.rows>=458&&historyMatrix.counts.checks>=457&&historyMatrix.counts.gap>=440&&row.runtime_status==='gap'&&row.runtime_verified===false&&researchSummary.h470_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only'),'H470 does not promote scheduled members, add identities or person-years, or claim runtime/playability.');`,
  '});',
].join('\n');
must(!validator.includes("check('H470 separates the cancelled anniversary venue series"), 'H470 validator block already exists.');
must(validator.includes('const result = {'), 'H470 validator result block not found.');
validator = validator.replace('const result = {', `${h470Check}\nconst result = {`);
write(P.validator, validator);

Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  latest_research_batch: 'H470',
  latest_research_batch_note: 'H470 separates the cancelled seven-show venue anniversary from the later member-voted, free 17LIVE home streams. Provider retrospective supports the group event window only; full seven-slot completion, cast and individual viewing remain unknown.',
  latest_batch_sources_added: 6, latest_batch_claims_added: 6, latest_batch_group_events_added: 3, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0, latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0, latest_batch_member_years_updated: 0, latest_batch_identities_added: 0,
  latest_batch_date_presence_facts_added: 0, latest_batch_date_evidence_rows_added: 0, latest_batch_runtime_changed: false,
  latest_research_batch_counts: { sources: 6, claims: 6, group_events_added: 3, group_events_updated: 1, member_event_rows_added: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  h470_sources_added: 6, h470_claims_added: 6, h470_group_events_added: 3, h470_group_events_updated: 1,
  h470_member_rows_added: 0, h470_identities_added: 0, h470_point_years_added: 0, h470_point_years_updated: 0, h470_date_facts_added: 0,
  h470_runtime_changed: false, h470_backup: backup,
});
put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.summary, summary); put(P.matrix, matrix);
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`, 'utf8');

const report = read(P.report);
must(report.includes('AKB15-S1992') && report.includes('research-only'), 'H470 report must exist before applying research data.');

const pendingProgress = `## H470｜15周年場館演出取消與在家成員選曲直播（研究資料已寫入，驗收待跑）\n\n- 新增6來源／6主張／3個群體事件列；補強既有取消列；沒有新增成員列、身份、人年或日期事實。\n- 原定15時間LIVE、1月8日全7場取消、1月19日在家節目預告、其後團體層級完成證據分開保存。替代活動的成員表與全7場as-run狀態不推定。\n- 預計總數：1990來源／2080主張／1511群體事件／5335成員候選；421身份／1278人年（分母unknown）／3535日期；矩陣458/457/440 gap。\n- H470 research-only；\`node scripts/validate-r15-research.mjs\`待跑；runtime／存檔／replay未改。\n\n`;
write('PROGRESS.md', pendingProgress + read('PROGRESS.md'));
write('TASKS.md', `## H470｜取消與在家直播：已入庫，驗收待跑\n\n- [x] 核對15時間LIVE原定七場、官方取消原因及後續退款安排措辭。\n- [x] 分開記錄成員投票、17LIVE免費即時直播、沒有archive與其後團體級節目史。\n- [ ] 跑指定研究驗收器，檢查凍結v0.11及來源／矩陣資料。\n- [ ] 更新交接並保留未核實的逐場實演、完整出演表、海外資格及觀眾／玩家結果為unknown。\n\n${read('TASKS.md')}`);
write('README.md', `## Latest research checkpoint — H470 (research applied; validator pending)\nThe planned seven-show 15th-anniversary venue series was cancelled; a separate free, member-voted, live-only home-stream format followed. Group-level completion is supported; all-seven as-run and viewer access remain unknown. Research-only.\n\n${read('README.md')}`);
write('SOURCE_INVENTORY.md', `## H470來源｜15周年15時間LIVE取消與在家成員選曲直播（AKB15-S1987–S1992）\n\n| ID | 來源 | URL | 層級與限制 |\n|---|---|---|---|\n| AKB15-S1987 | AKB48官方：15周年15時間LIVE七場年代編排及票務 | https://www.akb48.co.jp/news/detailpage/44715499 | A；原定場次及票務，後來全數取消。 |\n| AKB15-S1988 | AKB48官方：15時間LIVE全7場取消公告 | https://www.akb48.co.jp/news/detailpage/45170434 | A；搜尋索引全文可讀、詳頁404；退款結果unknown。 |\n| AKB15-S1989 | AKB48官方：おうちでメンバーリクエストアワー2021公告 | https://www.akb48.co.jp/news/detailpage/45337066 | A；搜尋索引全文可讀、詳頁404；與17LIVE公告交叉核對。 |\n| AKB15-S1990 | 17LIVE官方：免費獨家直播及七場節目表 | https://prtimes.jp/a/?c=30133&f=d30133-203-pdf-0.pdf&r=203 | A；直播條款和節目表為公告內容。 |\n| AKB15-S1991 | 17LIVE官方：2月新聞稿回述1月節目 | https://prtimes.jp/a/?c=30133&f=d30133-207-pdf-0.pdf&r=207 | A；支持團體在日期範圍舉行，不證7場實演或成員名單。 |\n| AKB15-S1992 | AKB48官方Chronicle | https://www.akb48.co.jp/about/chronicle/ | A；列出1月22及23日，未列24日不是未舉行證據。 |\n\n${read('SOURCE_INVENTORY.md')}`);
write('RESEARCH_REPORT.md', `# H470研究進度｜15周年場館演出取消與在家成員選曲直播\n\n6 sources / 6 claims / 3 new group rows / 1 existing cancellation row enriched; 0 member rows, identities, point-years or date facts. 1990 / 2080 / 1511 / 5335; 421 identities / 1278 point-years (denominator unknown) / 3535 date facts; matrix 458 / 457 / 440 gap. Research-only; validator pending. See [H470 report](${P.report}).\n\n${read('RESEARCH_REPORT.md')}`);
write('CODEX_HANDOFF.md', `## Latest checkpoint — H470 (research applied; validator pending)\n- Backup: ${backup}.\n- Six sources and six claims separate the planned seven-show venue series, cancellation, replacement announcement and later group-level history.\n- Do not infer all-seven as-run, individual member participation, ticket/refund results, overseas access or viewer outcomes.\n- Run only \`node scripts/validate-r15-research.mjs\`; no build, game or browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n${read('CODEX_HANDOFF.md')}`);
write('DEBUG_HANDOFF.md', `## Current checkpoint — H470 (research applied; validator pending)\n- Backup: ${backup}; no runtime changes.\n- Important correction: 2021-01-08 notice had no replacement date at that time; 2021-01-19 introduced a separate member-voted home stream.\n- Official Chronicle lists Jan 22/23; provider retrospective supports Jan 22–24 group program. Do not claim all seven slots or a complete cast as-run.\n- Run only \`node scripts/validate-r15-research.mjs\`; do not run build/game/browser tests.\n\n${read('DEBUG_HANDOFF.md')}`);
console.log(JSON.stringify({ batch: 'H470', sources: sourceDefs.length, claims: claimDefs.length, groupEventsAdded: 3, groupEventsUpdated: 1, memberRows: 0, backup }, null, 2));
