import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  people: 'data/research/2026-10-25-member-chronology/staged-members.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const people = read(paths.people);
const matrix = read(paths.matrix);

if (sources.length !== 1152 || claims.length !== 1141 || events.length !== 950 || memberEvents.length !== 3487 || matrix.counts.rows !== 206 || matrix.counts.checks !== 205) {
  throw new Error('H206 baseline changed; stop and reconcile the active data before applying.');
}
if (matrix.rows.some((row) => row.id === 'H206') || sources.some((row) => row.id === 'AKB15-S1153')) throw new Error('H206 already exists; refusing to append twice.');

const sourceRows = [
  {
    id: 'AKB15-S1153',
    title: 'AKB48 Team 8官方：2019 Bangkok Asia Festival活動、票務與播送公告',
    url: 'https://www.akb48team8.jp/news/list/20190108-605057183727742.php',
    published_at: '2019-01-08',
    publication_date_status: 'Official Team 8 archive dates this announcement 2019-01-08.',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_pre_event_schedule_and_ticket_notice',
    observed_via: 'Directly opened official archive: event scheduled for 2019-01-27 at Impact Arena; full address places it in Pak Kret, Nonthaburi. Lists seven groups, two parts, event components, ticket denominations/access conditions, AIS domestic Thailand and Family Gekijo domestic Japan. These are announced arrangements; no proof of individual participation, sale completion, broadcast outcome, or audience access.',
    content_sensitivity: 'public_cross_group_event_schedule_and_ticket_metadata',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1142', 'AKB15-C1143', 'AKB15-C1144'],
  },
  {
    id: 'AKB15-S1154',
    title: 'ぴあ／Natalie演前播出預告：Bangkok Asia Festival joint concert',
    url: 'https://lp.p.pia.jp/article/news/30954/index.html',
    published_at: '2019-01-07',
    publication_date_status: 'Pia music page dates the Natalie article 2019-01-07 20:23 JST.',
    retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_pre_event_broadcast_schedule',
    observed_via: 'Search-index text reviewed for the pre-event article: describes Family Gekijo live coverage of part two on 2019-01-27 from 21:00 to 23:30 Japan time, and lists ten scheduled AKB48 members. The page is an advance schedule and does not establish actual transmission, regional reception, subscription access, or individual viewing.',
    content_sensitivity: 'public_broadcast_schedule_and_scheduled_member_metadata',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1144'],
  },
  {
    id: 'AKB15-S1155',
    title: '日刊スポーツ：向井地美音「楽しかった」48グループアジアフェス',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/201901280000029.html',
    published_at: '2019-01-28',
    publication_date_status: 'Article page states 2019-01-28 02:02 JST.',
    retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_post_event_report',
    observed_via: 'Direct article reports the 2019-01-27 event occurred in Thailand, names the seven groups, describes opening remarks, the AKB ten-member performance, specific named AKB members and group-talk speakers, language use, and 33-song close. Treat quotes as that newspaper’s reported public statements; do not generalize the venue atmosphere or responses beyond its report.',
    content_sensitivity: 'public_event_performance_and_member_statement_reporting',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1145', 'AKB15-C1146'],
  },
  {
    id: 'AKB15-S1156',
    title: 'ぴあ／Natalie完場報道：AKB48海外姊妹團於Bangkok首次集結',
    url: 'https://lp.p.pia.jp/article/news/34176/index.html',
    published_at: '2019-01-28',
    publication_date_status: 'Pia music page dates the Natalie article 2019-01-28 22:10 JST.',
    retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_post_event_report',
    observed_via: 'Search-index article text reviewed: confirms event held Jan. 27 at Impact Arena; reports 76 participating members and 33 songs, selected multilingual group performances, named cross-group special units and AKB performer/member roles. Counts remain attributed to this report; not an independent attendance estimate or proof that a player watched.',
    content_sensitivity: 'public_event_setlist_and_named_performance_metadata',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1145', 'AKB15-C1146'],
  },
  {
    id: 'AKB15-S1157',
    title: 'AKB48 Group Asia Festival名義YouTube頻道：会いたかった演出片段',
    url: 'https://www.youtube.com/watch?v=Fbr4bkWZhY8',
    published_at: '2022-12-05',
    publication_date_status: 'YouTube listing metadata dates the upload 2022-12-05.',
    retrieved_at: '2026-10-29',
    source_level: 'B_event_branded_channel_later_video_upload_metadata',
    observed_via: 'YouTube listing metadata identifies 「会いたかった／Aitakatta」, the AKB48 Group Asia Festival channel name, and upload date 2022-12-05; its description identifies the 2019-01-27 Impact Arena event and seven groups. Channel operator identity was not independently authenticated in this batch. This establishes one later-published song clip, not a full-concert archive, global availability, or a particular fan’s exposure.',
    content_sensitivity: 'public_later_video_access_metadata',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1147'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C1142',
    claim: 'AKB48 Team 8官方於2019-01-08公告，AKB48 Group Asia Festival 2019 in BANGKOK預定於2019-01-27在Impact Arena舉行；官方列出的完整地址位於Nonthaburi省Pak Kret，並列AKB48、JKT48、BNK48、MNL48、Team SH、Team TP及SGO48七組。',
    source_ids: ['AKB15-S1153'],
    event_date: '2019-01-27',
    known_since: '2019-01-08',
    date_precision: 'event date and venue address in official pre-event announcement',
    verification_status: 'verified_official_schedule_and_seven_group_roster; location_metro_label_not_same_as_province',
    claim_type: 'AKB_GROUP_ASIA_FESTIVAL_BANGKOK_SCHEDULE_AND_LOCATION',
    module: 'A local fan or traveller may encounter a notice for a shared regional stage; location, time away, and travel resources shape whether it becomes a plan, a saved link, or a skipped event.',
    sensitivity: 'public_cross_group_event_schedule',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    valid_from: null,
    valid_to: null,
  },
  {
    id: 'AKB15-C1143',
    claim: '同一官方公告把活動分成12:00–16:00節慶活動及19:00–21:30聯合演唱會；第二部票價列1,800–4,000泰銖，1,000泰銖Enjoy Ticket為10枚，第一部可憑第二部門票或Enjoy Ticket入場，票券售完即止。公告未提供抽選率、旅費、住宿費或個別購票／入場證據。',
    source_ids: ['AKB15-S1153'],
    event_date: '2019-01-27',
    known_since: '2019-01-08',
    date_precision: 'officially announced schedule and ticket terms',
    verification_status: 'verified_official_announced_ticket_options; sale_completion_and_individual_access_unknown',
    claim_type: 'ASIA_FESTIVAL_BANGKOK_TICKET_AND_ENTRY_OPTIONS',
    module: 'A character can compare a concert-only route with the multi-coupon festival route against personal cash, leave, and travel obligations; buying does not guarantee a favourite-member encounter or every activity.',
    sensitivity: 'public_ticket_price_and_entry_conditions',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    valid_from: null,
    valid_to: null,
  },
  {
    id: 'AKB15-C1144',
    claim: '演前公告稱AIS為泰國國內放送／配信入口、ファミリー劇場為日本國內入口；ぴあ／Natalie於2019-01-07預告日本時間21:00–23:30直播第二部，並列10名AKB48預定出演者。這些資料只證明演前公布的播送計畫與名單，不能證明實際播出、個人地區可用性、訂閱或收看。',
    source_ids: ['AKB15-S1153', 'AKB15-S1154'],
    event_date: '2019-01-27',
    known_since: '2019-01-07',
    date_precision: 'advance broadcast window and scheduled cast',
    verification_status: 'verified_pre_event_schedule_only; transmission_and_individual_access_unknown',
    claim_type: 'ASIA_FESTIVAL_BANGKOK_BROADCAST_WINDOW',
    module: 'A player may try to watch through a locally announced service if location, subscription, and free time align; a late shift, shared television, or unavailable feed can make the schedule only a missed notice.',
    sensitivity: 'public_broadcast_schedule',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    valid_from: null,
    valid_to: null,
  },
  {
    id: 'AKB15-C1145',
    claim: '日刊スポーツ與ぴあ／Natalie於2019-01-28報道，七個國內外48團體已於前一日在Impact Arena舉行Asia Festival；Natalie按其報道口徑記錄76名成員、33首歌曲。',
    source_ids: ['AKB15-S1155', 'AKB15-S1156'],
    event_date: '2019-01-27',
    known_since: '2019-01-28',
    date_precision: 'contemporaneous next-day event reports',
    verification_status: 'verified_contemporaneous_event_completion; participant_and_song_totals_attributed_to_natalie',
    claim_type: 'AKB_GROUP_ASIA_FESTIVAL_BANGKOK_COMPLETED',
    module: 'A later report or clip can give a fan a real point of reference without implying they attended the venue or followed every group.',
    sensitivity: 'public_event_completion_and_reported_counts',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    valid_from: null,
    valid_to: null,
  },
  {
    id: 'AKB15-C1146',
    claim: '完場報道記錄跨團歌曲與特別單位：SGO48演唱越南語版「初日」「少女たちよ」；BNK48演唱「RIVER」「大声ダイヤモンド」「君はメロディー」；岡田奈々與Cherprang、 小栗有以與Music及邱品涵、横山由依與向井地美音及Kaew各有具名合作單位。橫山、岡部麟、高橋朱里另有報道所述公開談話。',
    source_ids: ['AKB15-S1155', 'AKB15-S1156'],
    event_date: '2019-01-27',
    known_since: '2019-01-28',
    date_precision: 'post-event report names the songs, groups, units and members',
    verification_status: 'verified_named_public_performances_and_reported_statements; no_private_member_player_exchange',
    claim_type: 'ASIA_FESTIVAL_BANGKOK_MULTILINGUAL_AND_CROSS_GROUP_MOMENTS',
    module: 'Recognizing a song in another language or seeing a cross-group unit can prompt curiosity about a new local group; the player may also prefer familiar songs or simply enjoy one performance.',
    sensitivity: 'public_song_and_performance_metadata',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    valid_from: null,
    valid_to: null,
  },
  {
    id: 'AKB15-C1147',
    claim: 'AKB48 Group Asia Festival名義YouTube頻道的影片metadata標示「会いたかった／Aitakatta」於2022-12-05上載，說明將片段連回2019-01-27 Impact Arena活動。本批沒有獨立核實頻道營運者身份；這只建立一個後來發布的歌曲影片入口，不代表整場可回看、全球皆可用或玩家已觀看。',
    source_ids: ['AKB15-S1157'],
    event_date: '2022-12-05',
    known_since: '2022-12-05',
    date_precision: 'YouTube upload metadata date',
    verification_status: 'verified_event_branded_channel_later_single_song_video_metadata; channel_operator_identity_unverified; regional_access_and_player_exposure_unknown',
    claim_type: 'ASIA_FESTIVAL_BANGKOK_LATER_VIDEO_RECONTACT',
    module: 'A former fan may reconnect through a later single-song clip, remember a known chorus, explore a new group, or close the video without changing their wider fandom.',
    sensitivity: 'public_later_video_availability',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    valid_from: null,
    valid_to: null,
  },
];

const eventRows = [
  {
    id: 'akb-2019-asia-festival-bangkok-announced-2019-01-08', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2019-01-27', known_since: '2019-01-08', kind: 'asia_festival_bangkok_two_part_event_scheduled',
    source_ids: ['AKB15-S1153'], claim_ids: ['AKB15-C1142', 'AKB15-C1143'],
    verification_status: 'official_pre_event_announcement; later completion separately verified',
    actual_attendance: 'Scheduled at Impact Arena in Pak Kret, Nonthaburi, with seven groups and two parts; planned content and ticket routes were announced in advance.',
    playability: 'research_only; no character travel, ticket purchase, attendance, high-touch access, or member encounter is inferred',
    scope_note: 'The venue address is in Nonthaburi province. Ticket sale completion, selection probability, travel costs, and each participant’s exact access remain unknown.',
  },
  {
    id: 'akb-2019-asia-festival-bangkok-first-part-completed-2019-01-27', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2019-01-27', known_since: '2019-01-28', kind: 'asia_festival_bangkok_first_part_high_touch_and_mini_stages',
    source_ids: ['AKB15-S1156'], claim_ids: ['AKB15-C1145'],
    verification_status: 'contemporaneous post-event report confirms the first-part activity; individual access remains unknown',
    actual_attendance: 'Natalie reports that a first multi-group high-touch event and group mini-stages took place; it does not identify a player or guarantee access to every station.',
    playability: 'research_only; no player attendance, ticket-holder access, or member-player interaction is inferred',
    scope_note: 'The event-level report does not establish each coupon holder’s actual participation or queue experience.',
  },
  {
    id: 'akb-2019-asia-festival-bangkok-joint-concert-2019-01-27', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2019-01-27', known_since: '2019-01-28', kind: 'asia_festival_bangkok_joint_concert_76_members_33_songs',
    source_ids: ['AKB15-S1155', 'AKB15-S1156'], claim_ids: ['AKB15-C1145'],
    verification_status: 'contemporaneous completion reports; 76 and 33 are attributed to Natalie',
    actual_attendance: 'The seven-group joint concert occurred; Natalie reports 76 members and 33 songs, ending with 「恋するフォーチュンクッキー」 after encore.',
    playability: 'research_only; no player live viewing, venue attendance, or familiarity with the songs is inferred',
    scope_note: 'Do not convert reported performer count into a count of distinct audience members or fan reach.',
  },
  {
    id: 'akb-2019-asia-festival-bangkok-crossgroup-units-2019-01-27', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2019-01-27', known_since: '2019-01-28', kind: 'asia_festival_bangkok_named_cross_group_units_and_songs',
    source_ids: ['AKB15-S1155', 'AKB15-S1156'], claim_ids: ['AKB15-C1146'],
    verification_status: 'contemporaneous reports name actual units, songs, and public-stage participation',
    actual_attendance: 'Reported units included 岡田奈々／Cherprang「てもでもの涙」, 小栗有以／Music／邱品涵「ハート型ウイルス」, and 横山由依／向井地美音／Kaew「月と水鏡」.',
    playability: 'research_only; member names identify public work only and do not imply a personal relationship with a player',
    scope_note: 'Member speech and fan reception are attributed to the reporting outlet; no universal audience reaction is asserted.',
  },
  {
    id: 'akb-2022-asia-festival-bangkok-aitakatta-clip-uploaded-2022-12-05', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2022-12-05', known_since: '2022-12-05', kind: 'asia_festival_bangkok_later_official_single_song_video',
    source_ids: ['AKB15-S1157'], claim_ids: ['AKB15-C1147'],
    verification_status: 'event-branded channel metadata and description date one later-published performance clip; channel operator not independently verified',
    actual_attendance: 'An event-branded channel listing provides a 「会いたかった／Aitakatta」 performance clip and labels the original event as 2019-01-27 at Impact Arena.',
    playability: 'research_only; clip availability does not prove regional access, recommendation, or a character’s viewing',
    scope_note: 'A single-song later recontact point; not a complete archive of the 2019 concert.',
  },
];

const memberSeed = [
  { slug: 'yokoyama-yui', name: '横山由依', id: 'akb-person:dcd620ed3005', generation: 9, cohort: '9期', role: 'The post-event reports identify her opening remarks and the cross-group unit with 向井地美音 and Kaew for 「月と水鏡」.' },
  { slug: 'okada-nana', name: '岡田奈々', id: 'akb-person:3f9643b6390a', generation: 14, cohort: '14期', role: 'Named in the AKB performance and in the cross-group duet with Cherprang for 「てもでもの涙」.' },
  { slug: 'mukaichi-mion', name: '向井地美音', id: 'akb-person:9ae91ffcbfd6', generation: null, cohort: '15期', role: 'Named in the AKB performance and the cross-group 「月と水鏡」 unit; Nikkan Sports also reports her public post-event reflection.' },
  { slug: 'oguri-yui', name: '小栗有以', id: 'akb-person:0e3a383ff464', generation: null, cohort: 'チーム8', role: 'Named in the AKB performance and the cross-group 「ハート型ウイルス」 unit with Music and 邱品涵.' },
  { slug: 'okabe-rin', name: '岡部麟', id: 'akb-person:a19bc4e95a37', generation: null, cohort: 'チーム8', role: 'Nikkan Sports identifies her statement in the event’s group-talk segment.' },
  { slug: 'takahashi-juri', name: '高橋朱里', id: 'akb-person:5545b8b6c087', generation: 12, cohort: '12期', role: 'Nikkan Sports identifies her statement in the event’s group-talk segment.' },
];
const memberRows = memberSeed.map((item) => ({
  id: `akb15-member-h206-${item.slug}-asia-festival-bangkok-20190127`,
  generation: item.generation,
  cohort: item.cohort,
  member_id: item.id,
  member_name_ja: item.name,
  event_date: '2019-01-27',
  announcement_date: null,
  known_since: '2019-01-28',
  kind: '2019_akb_member_asia_festival_bangkok_public_appearance_candidate',
  topic_group: 'akb48_2019_asia_festival_bangkok_named_akb_segment',
  related_event_id: item.name === '横山由依' || item.name === '岡田奈々' || item.name === '向井地美音' || item.name === '小栗有以'
    ? 'akb-2019-asia-festival-bangkok-crossgroup-units-2019-01-27'
    : 'akb-2019-asia-festival-bangkok-joint-concert-2019-01-27',
  related_event_ids: [
    'akb-2019-asia-festival-bangkok-joint-concert-2019-01-27',
    ...(item.name === '横山由依' || item.name === '岡田奈々' || item.name === '向井地美音' || item.name === '小栗有以'
      ? ['akb-2019-asia-festival-bangkok-crossgroup-units-2019-01-27'] : []),
  ],
  source_ids: item.name === '岡部麟' || item.name === '高橋朱里' ? ['AKB15-S1155'] : ['AKB15-S1155', 'AKB15-S1156'],
  claim_ids: ['AKB15-C1145', 'AKB15-C1146'],
  verification_status: 'Contemporaneous post-event reporting names the member in a completed AKB48 performance, unit, opening remark, or group talk; dated activity slice only, no continuous membership interval inferred.',
  content_sensitivity: 'public_member_event_and_stage_statement_metadata',
  member_year_counted: true,
  participation_role: item.role,
  playability: 'research_only; no player attendance, private response, personal affection, or member-player interaction is inferred',
  research_target_tier: 'historical_member_topic_reference_non_mandatory',
  date_precision: '2019-01-27 event; named in contemporaneous completion report published 2019-01-28',
  scope_note: 'Counts only this documented public AKB48 event-date activity slice. It does not establish formal accession, departure, full-year membership, or presence at any other event.',
}));

const matrixRow = {
  id: 'H206',
  subject: '2019 Bangkok Asia Festival：七團同台、分段票務、播送預告、跨團單位及2022單曲回看',
  year_range: '2019–2022',
  claim_ids: claimRows.map((row) => row.id),
  claim_source: paths.claims,
  research_status: 'official event schedule and ticket terms; contemporaneous Nikkan Sports and Natalie completion reports; later event-branded single-song upload with channel operator unverified; player access remains unknown',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep venue address in Pak Kret, Nonthaburi distinct from the broad Bangkok event label. Preserve seven groups and the two-part schedule; keep the 1,000-baht ten-coupon Enjoy Ticket and 1,800–4,000-baht concert-ticket options as announced terms, not a draw rate or travel budget. Keep the Jan. 7 live-broadcast plan and ten-member cast scheduled-only; do not assert transmission, household access, or viewing. Verify actual completion from Jan. 28 reports, attributing the 76-member/33-song totals to Natalie. Name only the six AKB48 members supported by post-event reporting; do not promote the pre-event Team 8 list into confirmed individual appearances. Keep the 2022-12-05 「会いたかった」 upload as one later clip, not a full show or global availability. All player paths are conditional research-only; no runtime/save/replay changes.',
  evidence: [
    ...sourceRows.map((row) => `${paths.sources}#${row.id}`),
    ...claimRows.map((row) => `${paths.claims}#${row.id}`),
    ...eventRows.map((row) => `${paths.events}#${row.id}`),
    ...memberRows.map((row) => `${paths.memberEvents}#${row.id}`),
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Five sources, six claims, five group event rows, and six named AKB48 date-specific member-topic candidates. No personal attendance or viewing is inferred; complete member-year denominator remains unknown.',
};

const expected = [[sourceRows, 5, 'sources'], [claimRows, 6, 'claims'], [eventRows, 5, 'group events'], [memberRows, 6, 'member candidates']];
for (const [rows, count, label] of expected) if (rows.length !== count) throw new Error(`H206 ${label}: expected ${count}, got ${rows.length}`);
for (const [rows, existing, label] of [[sourceRows, sources, 'source'], [claimRows, claims, 'claim'], [eventRows, events, 'event'], [memberRows, memberEvents, 'member event']]) {
  const ids = new Set(existing.map((row) => row.id));
  for (const row of rows) if (ids.has(row.id)) throw new Error(`Duplicate ${label} ${row.id}`);
}
for (const source of sourceRows) for (const claimId of source.claims) if (!claimRows.some((row) => row.id === claimId)) throw new Error(`Source ${source.id} references missing H206 claim ${claimId}`);
for (const claim of claimRows) for (const sourceId of claim.source_ids) if (!sourceRows.some((row) => row.id === sourceId) && !sources.some((row) => row.id === sourceId)) throw new Error(`Claim ${claim.id} references missing source ${sourceId}`);
for (const item of [...eventRows, ...memberRows]) {
  for (const sourceId of item.source_ids) if (!sourceRows.some((row) => row.id === sourceId) && !sources.some((row) => row.id === sourceId)) throw new Error(`${item.id} references missing source ${sourceId}`);
  for (const claimId of item.claim_ids) if (!claimRows.some((row) => row.id === claimId)) throw new Error(`${item.id} references missing H206 claim ${claimId}`);
}
for (const candidate of memberRows) if (!people.some((person) => person.id === candidate.member_id)) throw new Error(`H206 member identity missing from unified roster: ${candidate.member_name_ja}`);

for (const candidate of memberRows) {
  const person = people.find((row) => row.id === candidate.member_id);
  const presence = person.membership_intervals_verified?.find((row) => row.activity_presence_at === candidate.event_date);
  if (presence) {
    presence.source_ids = [...new Set([...(presence.source_ids ?? []), ...candidate.source_ids])];
    presence.verification_status = `${presence.verification_status}; H206 contemporaneous reports confirm named event activity on 2019-01-27 only.`;
    presence.scope = presence.scope ?? 'This date-specific public activity does not establish formal accession, departure, continuous membership, or activity on other dates.';
  } else {
    person.membership_intervals_verified ??= [];
    person.membership_intervals_verified.push({
      valid_from: null,
      valid_to: null,
      activity_presence_at: candidate.event_date,
      interval_type: 'date-specific public AKB48 Asia Festival performance or statement; no continuous interval inferred',
      source_ids: candidate.source_ids,
      verification_status: 'Contemporaneous post-event reporting names this member in the completed 2019-01-27 event; one-date evidence only.',
      scope: 'This event-date slice does not establish formal accession, departure, full-year service, or presence at another event.',
    });
  }
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...candidate.source_ids])];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2019])].sort((a, b) => a - b);
  person.verification_status = `${person.verification_status}; H206 verifies named public AKB48 activity on 2019-01-27 only; no continuous interval inferred.`;
}

for (const row of sourceRows) sources.push(row);
for (const row of claimRows) claims.push(row);
for (const row of eventRows) events.push(row);
for (const row of memberRows) memberEvents.push(row);
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.memberEvents, memberEvents);
write(paths.people, people);
write(paths.matrix, matrix);

console.log(JSON.stringify({
  applied: 'H206',
  added: { sources: sourceRows.length, claims: claimRows.length, events: eventRows.length, memberCandidates: memberRows.length },
  counts: { sources: sources.length, claims: claims.length, events: events.length, memberCandidates: memberEvents.length, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks },
}, null, 2));
