import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const historyMatrix = read('config/qa/history-interaction-matrix.json');
const sourceIds = ['AKB15-S890', 'AKB15-S891', 'AKB15-S892', 'AKB15-S893'];
const claimIds = ['AKB15-C889', 'AKB15-C890', 'AKB15-C891', 'AKB15-C892'];
const topic = 'akb_2017_bunbun8_variety_show_and_parallel_access';
const eventIds = [
  'akb-2017-bunbun8-first-terrestrial-show-and-hulu-studio-draw',
  'akb-2017-bunbun8-media-reported-performances-and-showroom-backchannel',
  'akb-2017-bunbun8-announced-final-episode-and-hulu-extras',
  'akb-2017-bunbun8-ten-episode-home-video-release',
];

const sourceRows = [
  {
    id: sourceIds[0],
    title: 'AKB48 Team 8公式：「ブンブン！エイト大放送」スタジオご招待／番組概要',
    url: 'https://www.akb48team8.jp/news/list/20170116-199726368357871.php',
    published_at: '2017-01-16',
    publication_date_status: 'The directly opened Team 8 archive page is dated January 16, 2017.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_program_schedule_and_hulu_member_draw_directly_opened',
    observed_via: 'Directly opened AKB48 Team 8 archive notice. It gives the scheduled Jan. 27 NTV launch, weekly Friday 25:45–26:15 time slot for ten episodes, a later first-episode time, immediate Hulu exclusive streaming after NTV, and a Hulu-member-only invitation draw for 50 studio-recording guests. It does not establish application totals, selected guests, regional broadcast coverage beyond the stated NTV outlet, or a viewer’s access.',
    content_sensitivity: 'official historical program schedule and access notice; no attendee personal data',
    rights_status: 'metadata_and_paraphrase_only; no page images or program footage mirrored',
    claims: [claimIds[0]],
  },
  {
    id: sourceIds[1],
    title: 'Real Sound：AKB48 Team 8初冠番組與地上波、Hulu、SHOWROOM並行觀看',
    url: 'https://realsound.jp/2017/02/post-11483.html',
    published_at: '2017-02-24',
    publication_date_status: 'The directly opened Real Sound article is dated February 24, 2017.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_media_review_with_attributed_program_observations',
    observed_via: 'Directly opened contemporaneous media feature. It describes the show as airing by Feb. 24, discusses NTV/Hulu and members’ parallel SHOWROOM commentary, and identifies public program moments for 吉川七瀬, 小田えりな and 倉野尾成美. The article’s broad statements about regional real-time reach and fan responses remain that writer’s description, not a ratings survey or universal audience fact.',
    content_sensitivity: 'public media coverage and public performances; attribute judgments and reactions to the named article',
    rights_status: 'metadata_and_limited_paraphrase_only; no article text, images, or video mirrored',
    claims: [claimIds[1]],
  },
  {
    id: sourceIds[2],
    title: 'AKB48 Team 8公式：『ブンブン！エイト大放送』最終回の事前告知',
    url: 'https://www.akb48team8.jp/news/list/20170330-718801005533608.php',
    published_at: '2017-03-30',
    publication_date_status: 'The directly opened Team 8 archive notice is dated March 30, 2017 and announces the next night’s finale.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_finale_schedule_and_promotional_program_detail_directly_opened',
    observed_via: 'Directly opened official pre-air notice. It schedules the final 25:50 episode for March 31 (which falls after midnight), warns that baseball programming may delay it up to 30 minutes, lists 20 planned members and advertised segments, and announces Hulu post-broadcast extras. It is not a post-air report and does not establish the final broadcast’s actual completion, final aired cast, or audience reaction.',
    content_sensitivity: 'official public schedule and promotional episode description',
    rights_status: 'metadata_and_paraphrase_only; no program footage, lyrics or promotional images mirrored',
    claims: [claimIds[2]],
  },
  {
    id: sourceIds[3],
    title: 'AKB48公式ディスコグラフィー：『Team８のブンブン！エイト大放送！』DVD-BOX',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=366',
    published_at: '2017-12-01',
    publication_date_status: 'The official catalogue lists December 1, 2017 as the DVD release date; the page’s own publication timestamp is not stated.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_home_video_catalogue_and_release_metadata_directly_opened',
    observed_via: 'Directly opened AKB48 official catalogue entry. It lists a four-disc limited-first-production DVD box, the ten program episodes with Ura Channel episodes, planned approximately 360-minute main content plus bonuses, and a pre-tax list price of ¥14,500. It confirms a later official home-video access route and product terms, not present-day stock, individual affordability, or the finale’s terrestrial transmission.',
    content_sensitivity: 'official product metadata; historical 2017 price only',
    rights_status: 'metadata_and_limited_paraphrase_only; no DVD content or booklet reproduced',
    claims: [claimIds[3]],
  },
];

const claimRows = [
  {
    id: claimIds[0],
    claim: 'AKB48 Team 8官方於2017-01-16預告「AKB チーム8の ブンブン！エイト大放送」將於1月27日在日本テレビ開始，計劃每週五25:45–26:15共10回，首回另排26:10–26:40；Hulu預定在地上波播出後獨家配信。公告另為Hulu會員開放50名公開錄影觀眾抽選。此為播出及招募安排，未記錄入選、申請數或各地實際收訊。',
    source_ids: [sourceIds[0]], event_date: '2017-01-27', known_since: '2017-01-16',
    date_precision: 'The announcement date is exact; the first telecast and weekly schedule are published as plans, not a completed-broadcast log.',
    verification_status: 'Directly opened official Team 8 schedule and studio invitation notice.',
    claim_type: 'TEAM8_BUNBUN8_PROGRAM_SCHEDULE_HULU_AND_STUDIO_DRAW', module: 'LATE_NIGHT_REGIONAL_MEDIA_ACCESS_AND_OPTIONAL_PUBLIC_RECORDING',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Keep the planned time slot, Hulu-membership application gate and 50 invitations distinct. Do not infer audience size, successful applications, actual attendance, subscription price, nationwide coverage, or player access.',
  },
  {
    id: claimIds[1],
    claim: 'Real Sound於2017-02-24報道《ブンブン！エイト大放送》當時已在播，並描述地上波、Hulu未公開片段與成員在SHOWROOM進行並行「裏実況」的觀看方式。文章記錄吉川七瀬的コント角色與口頭禪、小田えりな演出後在SHOWROOM談及自己的舞台，以及倉野尾成美在練習Candies歌曲時因未滿意而落淚。以上是該篇同期媒體對節目片段與成員公開活動的描述；各段精確播出日未給出，作者對即時收訊範圍及粉絲互動的概述不當作普查。',
    source_ids: [sourceIds[1]], event_date: '2017-02-24', known_since: '2017-02-24',
    date_precision: 'Article publication day is exact; examples are from the ongoing program and associated member streams, but their individual recording/telecast dates are not identified.',
    verification_status: 'Directly opened contemporaneous Real Sound feature; observations and evaluations remain attributed to that article.',
    claim_type: 'TEAM8_BUNBUN8_CONTEMPORANEOUS_MEDIA_REVIEW_AND_MEMBER_MOMENTS', module: 'SHARED_VARiety_TOPIC_AND_PARALLEL_STREAMING_ACCESS',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Count one shared program topic for the named members; avoid claiming a universal catchphrase trend, exact episode date, private personality, or population-wide audience response.',
  },
  {
    id: claimIds[2],
    claim: 'AKB48 Team 8於2017-03-30預告「ブンブン！エイト大放送」最終回排在3月31日25:50，並提醒棒球編成最多延後30分鐘。預告列出20名預定出演者及「ブンブン！総選挙」、全員演唱『じゃあね』、三名成員談話等內容，也預告播後Hulu提供未公開片段、幕後與採訪。這是事前節目安排和宣傳，不是播後實績；20人名單不升格為已播完整名單。',
    source_ids: [sourceIds[2]], event_date: '2017-03-31', known_since: '2017-03-30',
    date_precision: 'The notice is dated March 30; it schedules 25:50 on March 31, 2017 (April 1 at 01:50 local clock time) and warns of up to a 30-minute delay.',
    verification_status: 'Directly opened official Team 8 pre-air notice; scheduled cast and program are not independently confirmed as aired in this batch.',
    claim_type: 'TEAM8_BUNBUN8_FINAL_EPISODE_PREAIR_NOTICE', module: 'FAN_CHOICE_LATE_NIGHT_FINAL_EPISODE_AND_OPTIONAL_CATCHUP',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Do not treat advertised “総選挙” as the AKB48 Senbatsu General Election or a real-world fan vote. Keep scheduled show, after-broadcast Hulu plan and later DVD catalogue separate.',
  },
  {
    id: claimIds[3],
    claim: 'AKB48官方目錄列「AKB48 Team８のブンブン！エイト大放送！」DVD-BOX於2017-12-01發售，初回生産限定，四片裝，表列本編約360分鐘（予定）、第1至第10回及ウラチャンネル、未公開片段與收錄結束後打ち上げ影像，標價14,500円未稅。這建立年底自選回看的官方商品入口；不代表目前仍有庫存、玩家買得起或已看過，也不能單獨證明最終回曾按原時刻播出。',
    source_ids: [sourceIds[3]], event_date: '2017-12-01', known_since: '2017-12-01',
    date_precision: 'The official catalogue specifies the release date and product contents; the page’s original publication time is not stated.',
    verification_status: 'Directly opened official AKB48 discography entry.',
    claim_type: 'TEAM8_BUNBUN8_OFFICIAL_HOME_VIDEO_RELEASE_AND_CATCHUP', module: 'DELAYED_MEDIA_ACCESS_AND_HISTORICAL_FAN_ARCHIVE',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Keep the listed 2017 yen price historical, the initial production limit as a product term, and later viewing as optional. Do not equate home-video release with a real player purchase or attendance.',
  },
];

const plannedNames = ['坂口渚沙','佐藤七海','早坂つむぎ','佐藤朱','舞木香純','岡部麟','本田仁美','吉川七瀬','小栗有以','小田えりな','横道侑里','長久玲奈','永野芹佳','太田奈緒','山田菜々美','中野郁海','濵松里緒菜','行天優莉奈','倉野尾成美','谷口もか'];
const personIdByName = new Map(stagedMembers.map((person) => [person.name_ja, person.id]));
const plannedIds = plannedNames.map((name) => {
  const id = personIdByName.get(name);
  if (!id) throw new Error(`Missing canonical scheduled member ${name}`);
  return id;
});
const threeMembers = [
  {
    name: '吉川七瀬', id: 'akb-person:d844972331b0', kind: 'contemporaneous_media_reported_variety_character_and_phrase',
    role: 'Real Sound describes her comedy role as a gyaru-style family-restaurant clerk and notes the article’s reported use of the character’s catchphrases in member SHOWROOMs; no broad fan trend is independently measured.',
  },
  {
    name: '小田えりな', id: 'akb-person:bf65e0a53ba3', kind: 'contemporaneous_media_reported_performance_and_live_commentary',
    role: 'Real Sound describes a public show performance and her SHOWROOM commentary while watching the program; it attributes her embarrassed reaction to her own comedy segment. Exact episode and recording dates are not specified.',
  },
  {
    name: '倉野尾成美', id: 'akb-person:47bff33f309c', kind: 'contemporaneous_media_reported_rehearsal_emotion_during_cover',
    role: 'Real Sound describes her crying during preparation for a Candies cover because she was not satisfied with the result; this is a reported moment in a work/rehearsal context, not a diagnosis or private trait.',
  },
];

const groupEventRows = [
  {
    id: eventIds[0], generation: null,
    group_relation: 'Official Team 8 notice planned the first terrestrial team-named program, ten late-night episodes, Hulu-exclusive after-broadcast access, and a draw for 50 Hulu-member studio guests. Scheduled access and the actual viewing/recording guests are not established.',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2017-01-27', known_since: '2017-01-16', kind: 'team8_terrestrial_variety_program_launch_and_hulu_studio_draw_notice',
    source_ids: [sourceIds[0]], claim_ids: [claimIds[0]],
    verification_status: 'Official schedule and access terms directly opened; premiere itself is not treated as a completion report.',
    actual_attendance: '50 studio places were offered by member-only draw; applicant and attendee counts are unknown.',
    playability: 'research_only; region, live signal, bedtime/work conflict, subscription access, draw odds, travel, and player viewing are not implemented',
    scope_note: 'Record the published NTV time as late-night 25:45 and the first episode’s separate 26:10 slot. Do not infer nationwide terrestrial reach or that Hulu is affordable/available to every player.',
    related_event_ids: [eventIds[1], eventIds[2], eventIds[3]],
  },
  {
    id: eventIds[1], generation: null,
    group_relation: 'A contemporaneous Feb. 24 feature describes the program as on air and reports a viewing ecology combining terrestrial broadcast, Hulu extras, and members’ SHOWROOM commentary. It covers three named members’ public moments as one shared program topic; its broad audience and regional-access characterizations are attributed to the article.',
    member_ids: threeMembers.map((member) => member.id), member_names_ja: threeMembers.map((member) => member.name),
    scheduled_member_ids: [], scheduled_member_names_ja: [], event_date: '2017-02-24', known_since: '2017-02-24',
    kind: 'team8_contemporaneous_media_review_and_parallel_showroom_commentary',
    source_ids: [sourceIds[1]], claim_ids: [claimIds[1]],
    verification_status: 'Directly opened contemporaneous media article; named examples are individually attributed and exact episode dates remain unknown.',
    actual_attendance: 'The article documents broadcast-era program content and members’ associated public streams, not the player’s viewing or a representative audience survey.',
    playability: 'research_only; no regional reception model, second-screen use, player comments, sleep/work outcome, or fan consensus implemented',
    scope_note: 'This is one shared topic, not three separate historical events. Preserve the distinction between the article’s observations, public member roles, and a simulated player’s personal reaction.',
    related_event_ids: [eventIds[0], eventIds[2], eventIds[3]],
  },
  {
    id: eventIds[2], generation: null,
    group_relation: 'Official Team 8 pre-air notice scheduled the final episode at 25:50 on March 31 and described a 20-member planned lineup, a program-internal “ブンブン！総選挙” segment, a group performance of おニャン子クラブ「じゃあね」, and planned Hulu extras. This is a preview, not an after-air confirmation.',
    member_ids: [], member_names_ja: [], scheduled_member_ids: plannedIds, scheduled_member_names_ja: plannedNames,
    event_date: '2017-03-31', known_since: '2017-03-30', kind: 'team8_variety_finale_preair_schedule_and_hulu_extras_notice',
    source_ids: [sourceIds[2]], claim_ids: [claimIds[2]],
    verification_status: 'Directly opened official pre-air announcement; 20 names and content are scheduled/promotional, not confirmed final transmission or full aired lineup.',
    actual_attendance: 'No post-air or audience-attendance report was found for this batch. The notice warns that baseball programming may delay the scheduled 25:50 start by up to 30 minutes.',
    playability: 'research_only; final-air completion, signal access, delay, player viewing, and Hulu post-air availability for a player are not implemented',
    scope_note: 'Treat 25:50 on March 31 as an after-midnight local clock time; keep the announced show, its promised Hulu extras, and the December disc release separate. The in-program segment title is not AKB48’s national Senbatsu General Election.',
    related_event_ids: [eventIds[0], eventIds[1], eventIds[3]],
  },
  {
    id: eventIds[3], generation: null,
    group_relation: 'AKB48 official catalogue lists a December 1 four-disc DVD box with episodes #1–#10 and Ura Channel material, limited initial production, an approximate planned runtime and a historical pre-tax list price. This documents an optional later home-video access route only.',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2017-12-01', known_since: '2017-12-01', kind: 'team8_variety_program_home_video_release',
    source_ids: [sourceIds[3]], claim_ids: [claimIds[3]],
    verification_status: 'Directly opened official AKB48 product catalogue entry; release date, package and listed contents are sourced.',
    actual_attendance: 'Not applicable; the catalogue confirms a listed home-video release, not inventory status, an individual purchase, or viewing.',
    playability: 'research_only; no inventory, borrowing, affordability, purchase, or replay mechanic implemented',
    scope_note: 'Keep price in 2017 yen and do not turn an official catalogue listing into guaranteed current availability or a mandatory purchase.',
    related_event_ids: [eventIds[0], eventIds[1], eventIds[2]],
  },
];

const memberRows = threeMembers.map((member, index) => ({
  id: `akb15-member-h163-bunbun8-${index + 1}-${member.id.split(':')[1]}`,
  generation: null, cohort: 'チーム8', member_id: member.id, member_name_ja: member.name,
  event_date: '2017', known_since: '2017-02-24', kind: member.kind, topic_group: topic,
  related_event_id: eventIds[1], source_ids: [sourceIds[1]], claim_ids: [claimIds[1]],
  verification_status: 'A directly opened contemporaneous Real Sound article published 2017-02-24 describes this member’s public program work; the individual episode/recording date is not stated.',
  content_sensitivity: 'public performance and attributed media description; no private traits or invented dialogue',
  member_year_counted: true, research_target_tier: 'one shared Team 8 program topic; not an individual-highlight quota or claim that the member target is complete',
  participation_role: member.role,
  playability: 'research_only; player viewing, awareness, fan response, parasocial meaning and individual outcome are not implemented',
  date_precision: 'The article’s publication date is 2017-02-24; the described episode or stream date is not given, so this is a year-level topic only.',
  scope_note: 'Count as one shared Team 8 program topic across the named members, not one exclusive event each. No uninterrupted membership interval is inferred.',
}));

function upsert(rows, row, label) {
  const old = rows.find((item) => item.id === row.id);
  if (old && JSON.stringify(old) !== JSON.stringify(row)) throw new Error(`Refusing to overwrite different ${label} ${row.id}`);
  if (!old) rows.push(row);
}
for (const row of sourceRows) upsert(sources, row, 'source');
for (const row of claimRows) upsert(claims, row, 'claim');
for (const row of groupEventRows) upsert(events, row, 'event');
for (const row of memberRows) upsert(memberEvents, row, 'member event');

const oda = stagedMembers.find((person) => person.id === 'akb-person:bf65e0a53ba3');
if (!oda || oda.name_ja !== '小田えりな') throw new Error('Missing existing canonical Team 8 identity for 小田えりな');
oda.source_ids = [...new Set([...(oda.source_ids ?? []), sourceIds[1]])];
oda.membership_years_verified = [...new Set([...(oda.membership_years_verified ?? []), 2017])].sort((a, b) => a - b);
oda.membership_intervals_verified ??= [];
const odaSlice = oda.membership_intervals_verified.find((row) => row.activity_presence_at === '2017' && row.source_ids?.includes(sourceIds[1]));
if (!odaSlice) oda.membership_intervals_verified.push({
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2017',
  interval_type: 'year-level contemporaneous public media report of Team 8 program performance and associated SHOWROOM commentary; exact episode date unknown',
  source_ids: [sourceIds[1]],
  verification_status: 'Real Sound’s 2017-02-24 article identifies 小田えりな’s public program performance and associated SHOWROOM commentary; it does not provide the episode date.',
  scope: 'This is year-level activity evidence for 2017 only. It does not establish formal accession, continuous membership, an exact performance day, or departure.',
});
if (!String(oda.verification_status ?? '').includes('H163 contemporaneous Real Sound article')) {
  oda.verification_status = `${oda.verification_status ?? 'staged_secondary_requires_interval_review'}; H163 contemporaneous Real Sound article documents 小田えりな’s public Team 8 program activity in 2017 at year-level precision; no exact episode date or continuous interval inferred.`;
}

const matrixRow = {
  id: 'H163', subject: '2017『ブンブン！エイト大放送』深夜地上波、Hulu與SHOWROOM並行接觸及後來DVD回看',
  year_range: '2017', claim_ids: claimIds, claim_source: pack + '/claims.json',
  research_status: 'Official notices separate the planned ten-episode NTV/Hulu program, advertised finale and later DVD release. A contemporaneous Real Sound article confirms the program was on air by Feb. 24 and describes public moments for 吉川七瀬、小田えりな、倉野尾成美 plus parallel SHOWROOM commentary. Exact named-episode dates and actual final-air completion remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep NTV schedule, contemporary media observations, finale pre-air preview, Hulu access, and December DVD catalogue as distinct layers. Store the 20-member finale lineup as scheduled-only, not as completed final cast. Count one shared topic for three named public moments; for 小田えりな, use only a year-level 2017 activity slice with no exact episode date. Never infer a full nationwide signal map, subscription cost, successful studio draw, audience size, universal fan response, player sleep/work outcomes, or character authenticity. The segment name “ブンブン！総選挙” is not the AKB48 Senbatsu General Election. Research-only; runtime, save/replay and frozen 0.11 remain untouched.',
  evidence: [
    ...sourceIds.map((id) => pack + '/sources.json#' + id),
    ...claimIds.map((id) => pack + '/claims.json#' + id),
    ...eventIds.map((id) => pack + '/events.json#' + id),
    ...memberRows.map((row) => pack + '/member-events.json#' + row.id),
    'data/research/2026-10-25-member-chronology/staged-members.json#akb-person:bf65e0a53ba3',
    'docs/research/akb-2017-bunbun8-finale-hulu-showroom-h163.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'This creates sourced late-night media, secondary-screen and later catch-up scenarios for design research only; no event or replay is playable yet.',
};
const oldMatrixRow = historyMatrix.rows.find((row) => row.id === 'H163');
if (oldMatrixRow && JSON.stringify(oldMatrixRow) !== JSON.stringify(matrixRow)) throw new Error('H163 history-matrix row exists with different contents');
if (!oldMatrixRow) historyMatrix.rows.push(matrixRow);
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.id !== 'H19').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

for (const [file, data] of [
  [pack + '/sources.json', sources], [pack + '/claims.json', claims], [pack + '/events.json', events],
  [pack + '/member-events.json', memberEvents], ['data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers],
  ['config/qa/history-interaction-matrix.json', historyMatrix],
]) write(file, data);
write('output/r15-h163-apply-summary.json', {
  batch: 'H163', sources_added: 4, claims_added: 4, group_events_added: 4,
  member_event_rows_added: 3, shared_topic_groups: 1,
  date_specific_member_presence_added: [], year_level_member_presence_added: ['小田えりな'],
  scheduled_finale_roster_members: plannedNames.length, formal_membership_intervals_added: 0,
  research_only: true, runtime_changed: false, denominator: null,
});
console.log(JSON.stringify({ batch: 'H163', sources_added: 4, claims_added: 4, group_events_added: 4, member_event_rows_added: 3, counted_shared_topics: 1, year_level_presence: '小田えりな', finale_roster: plannedNames.length, finale_is_scheduled_only: true, research_only: true, runtime_changed: false }));
