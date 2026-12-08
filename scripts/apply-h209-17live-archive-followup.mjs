import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  people: 'data/research/2026-10-25-member-chronology/staged-members.json',
  discoveries: 'data/research/2026-10-25-akb-milestones/member-discoveries.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const people = read(paths.people);
const discoveries = read(paths.discoveries);
const matrix = read(paths.matrix);

if (sources.length !== 1173 || claims.length !== 1167 || events.length !== 969 || memberEvents.length !== 3542 || people.length !== 408 || discoveries.length !== 15 || matrix.counts.rows !== 209 || matrix.counts.checks !== 208) {
  throw new Error('H209 baseline changed; stop and reconcile current research data before applying.');
}
if (matrix.rows.some((row) => row.id === 'H209') || sources.some((row) => row.id === 'AKB15-S1174') || memberEvents.some((row) => row.id.startsWith('akb15-member-h209-'))) {
  throw new Error('H209 already exists; refusing to append twice.');
}
const streamEvent = events.find((row) => row.id === 'akb-2021-17live-89-member-stream-and-replay');
const archiveSource = sources.find((row) => row.id === 'AKB15-S174');
if (!streamEvent || !archiveSource) throw new Error('H209 could not find the existing 17LIVE stream or archive record.');

const sourceRows = [
  {
    id: 'AKB15-S1174', title: 'AKB48 Team 8官方：17LIVE 17小時直播完整預定名單與節目表',
    url: 'https://www.akb48team8.jp/news/list/20210915-773850154832425.php', published_at: '2021-09-15',
    publication_date_status: 'Official Team 8 news page dated 2021-09-15; detailed scheduled lineup and program blocks.', retrieved_at: '2026-10-29',
    source_level: 'A_official_detailed_livestream_roster_and_program',
    observed_via: 'Directly opened official Team 8 page. Lists four song-linked groups with 89 distinct member names (18 Root Rumor, 18 Black Jaguar, 25 Daisawagi Tengoku, 28 Nishikoutoutei), four captains, segment-level scheduled participants from 07:00 through the 23:40 finale, and a caveat that schedules and cast could change. The page has a weekday typo for the 2021-09-29 single release; use the date and the separate 17LIVE/AKB official release notice, not the typo. It is an announced schedule, not a completed individual attendance record.',
    content_sensitivity: 'public_member_roster_and_scheduled_livestream_program', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1168', 'AKB15-C1169', 'AKB15-C1170'],
  },
  {
    id: 'AKB15-S1175', title: '17LIVE官方：89名成員長時間直播、對戰內容與橫山由依環節',
    url: 'https://jp.17.live/?p=13375', published_at: '2021-09-15',
    publication_date_status: '17LIVE company press release dated 2021-09-15.', retrieved_at: '2026-10-29',
    source_level: 'A_platform_operator_press_release',
    observed_via: 'Directly opened the platform operator’s press release. Describes its first AKB48 long-format stream, four song groups, cooking/singing/quizzes and other scored challenges, three coupling-song music videos planned for in-stream production, the first audio reveal of 「大騒ぎ天国」, a Yokoyama Yui segment, a commentary segment revisiting the May arena concert, and a closing management discussion with Hiroyuki. It is a pre-event plan and does not establish a player’s regional access or viewing.',
    content_sensitivity: 'public_platform_program_announcement', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1168'],
  },
  {
    id: 'AKB15-S1176', title: 'AKB48官方：由17小時直播延伸的每週17LIVE節目預告',
    url: 'https://www.akb48.co.jp/news/detailpage/73383355', published_at: '2021-10-26',
    publication_date_status: 'Official AKB48 notice dated 2021-10-26; first episode was scheduled for 2021-11-02.', retrieved_at: '2026-10-29',
    source_level: 'A_official_followup_program_announcement',
    observed_via: 'Directly opened official notice. Says the weekly AKB48 17LIVE program was announced during the 2021-09-19 17-hour stream, names 山根涼羽 as host and 向井地美音／茂木忍 as the first guests, schedules the first Tuesday 20:00 stream for 2021-11-02, and states no archive was planned at announcement. This confirms a later announcement and intended start, not completion of every later episode.',
    content_sensitivity: 'public_future_livestream_schedule', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1170'],
  },
  {
    id: 'AKB15-S1177', title: 'AKB48官方：2022年映像倉庫上架17小時直播後段內容',
    url: 'https://www.akb48.co.jp/news/detailpage/169049334', published_at: '2022-12-16',
    publication_date_status: 'Official notice dated 2022-12-16; identifies titles made available from that date.', retrieved_at: '2026-10-29',
    source_level: 'A_official_later_subscription_archive_catalog',
    observed_via: 'Directly opened official notice. Lists 「AKB48クイズ王決定戦」, 「総監督とキャプテンズとひろゆきさんと討論会」, and 「エンディング」 from the 2021 seventeen-hour stream in the Group Video Warehouse release beginning 2022-12-16; states the service was then ¥1,078 per month. This is a dated later availability route, not proof it remained available indefinitely, was usable overseas, or was purchased by a player.',
    content_sensitivity: 'public_subscription_archive_catalog_and_historical_price', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1171'],
  },
  {
    id: 'AKB15-S1178', title: 'AKB48官方：16期研究生公演預定名單（含稲垣香織）',
    url: 'https://www.akb48.co.jp/news/detailpage/11122641', published_at: '2017-02-25',
    publication_date_status: 'Official notice dated 2017-02-25; lists upcoming March 2017 research-student performances.', retrieved_at: '2026-10-29',
    source_level: 'A_official_numbered_generation_schedule_identity_evidence',
    observed_via: 'Directly opened official AKB48 notice. Labels the notices as 16期研究生公演 and lists 稲垣香織 among scheduled performers on March 2 and March 4, 2017. It establishes a source-era 16期 identity association and planned public work, not a completed performance, formal accession date, departure date, or continuous membership interval.',
    content_sensitivity: 'public_member_cohort_and_scheduled_performance_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1172'],
  },
];

const claimRows = [
  { id: 'AKB15-C1168', claim: 'AKB48官方與17LIVE於2021-09-15預告9月19日07:00至24:00舉行「AKB48全員集合！17時間配信」，列89名成員按四首收錄曲分組：18人「根も葉もRumor」、18人「ブラックジャガー」、25人「大騒ぎ天国」、28人「西高東低」。預告包含唱歌、舞蹈、料理、遊戲、即興劇、時事單元、橫山由依企劃、管理層討論及三首c/w MV製作計畫。全部是官方預告名單／節目，不是逐人完場cast或玩家觀看紀錄。', source_ids: ['AKB15-S1174', 'AKB15-S1175', 'AKB15-S173'], event_date: '2021-09-19', known_since: '2021-09-15', date_precision: 'official announced date and scheduled cast/program', verification_status: 'verified_official_89_member_scheduled_roster_and_four_song_groups; individual completion unverified', scope: 'Keep group membership paths distinct from song teams. Do not infer the player watched all or any part of the 17-hour stream, could use 17LIVE in their region, or preferred a named member.', sensitivity: 'public_scheduled_member_roster_and_program', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1169', claim: '官方回看表把17小時節目切成多批期限：9月20日14:00起首批節目到9月27日13:59；其他分批延至10月1日、10月5日、10月8日及10月12日各11:59；三支官方MV則可到10月29日13:59。所有時刻依公告日本時間。不同內容有不同「錯過窗口」，但期限不代表每位觀眾的帳戶／地區／網絡均可用；2022年映像倉庫再上架部分後段內容是另一個付費回看入口。', source_ids: ['AKB15-S174', 'AKB15-S1174'], event_date: '2021-09-20/2022-12-16', known_since: '2021-09-18', date_precision: 'official weekly replay windows and later catalog date', verification_status: 'verified_official_archive_schedule; later subscription archive is a separate dated route', scope: 'Do not describe the 2022 subscription release as continuous free archive or current availability. A character may watch live, choose one replay segment, miss a deadline, or re-encounter titles later if their account and budget permit.', sensitivity: 'public_archive_windows_and_subscription_route', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1170', claim: 'AKB48於2021-10-26表示每週17LIVE節目是在9月19日17小時直播中公布；第一集預定11月2日星期二20:00，由山根涼羽主持、向井地美音與茂木忍作首集嘉賓。公告當時表示不計畫提供archive。這是由一次直播公告延伸出的後續排程，不證明玩家已看見、實際播出或持續追看。', source_ids: ['AKB15-S1176'], event_date: '2021-10-26/2021-11-02', known_since: '2021-10-26', date_precision: 'official announcement and scheduled first episode', verification_status: 'verified_official_followup_announcement; subsequent individual broadcasts not checked in this batch', scope: 'Use a time-limited first episode and no-archive notice as an optional work/school conflict; do not imply all episodes occurred as announced.', sensitivity: 'public_future_stream_schedule', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1171', claim: 'AKB48官方於2022-12-16公告，映像倉庫自當日起上架17小時直播的「AKB48クイズ王決定戦」、總監督／隊長與ひろゆき討論及結尾；公告所列映像倉庫月費是1,078円。這為錯過直播回看期限者提供一個事後付費再接觸節點，但只證明該日期的上架通知與當時標價，不代表現今仍有該片或海外帳戶可用。', source_ids: ['AKB15-S1177'], event_date: '2022-12-16', known_since: '2022-12-16', date_precision: 'dated subscription catalog announcement', verification_status: 'verified_official_title_list_and_historical_monthly_price', scope: 'Do not assume the character watched, subscribed, could pay, or retains access after the dated catalog release.', sensitivity: 'public_subscription_catalog_and_historical_price', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1172', claim: 'AKB48官方2017-02-25的16期研究生公演預告把稲垣香織列入16期研究生名單，亦列出3月2日及3月4日預定公演。這只用於核對她的16期來源路徑；預告不是完場證明，也沒有用來推斷加入、升格或離隊日期。', source_ids: ['AKB15-S1178'], event_date: '2017-03-02/2017-03-04', known_since: '2017-02-25', date_precision: 'official scheduled performance notice', verification_status: 'verified_official_16th_generation_identity; scheduled appearances only', scope: 'This source is an identity-resolution aid for the 2021 named stream schedule; it does not create a counted 2017 activity year or formal membership interval.', sensitivity: 'public_member_cohort_and_schedule_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
];

archiveSource.claims = [...new Set([...(archiveSource.claims ?? []), 'AKB15-C1169'])];
archiveSource.retrieved_at = '2026-10-29';
archiveSource.observed_via = 'Reopened directly on 2026-10-29. The official page specifies that app and PC archives require the 17LIVE+ section after login, places the three original MVs in the 2021-09-20 14:00 to 2021-10-29 13:59 window, and releases program segments in weekly batches ending 2021-09-27, 10-01, 10-05, 10-08 and 10-12 at 11:59. These are official availability windows, not proof of a character’s account, region, or viewing.';

const newDiscovery = {
  id: 'akb-candidate:16th-inagaki-kaori', name_ja: '稲垣香織', cohort: '16期',
  source_ids: ['AKB15-S1178', 'AKB15-S1174'],
  source_membership_status: 'official 16期 research-student schedule and named 2021 stream roster; canonical roster row not yet reconciled',
  visible_from: null, joined_at: null, last_enrolled_at: null, departure_type: 'unknown',
  content_sensitivity: 'public_member_metadata', eligible_for_runtime: false, valid_from: null, valid_to: null,
  verification_status: 'The official 2017 notice calls the scheduled production a 16期 research-student performance and lists 稲垣香織; the 2021 official stream roster also names her. These sources establish cohort identity and scheduled work only, not completed attendance, a formal accession/departure date, or a continuous interval.',
  membership_years_verified: [], membership_intervals_verified: [],
  next_action: 'Reconcile this source-backed 16期 discovery with the canonical roster and dated membership records before runtime eligibility.',
};
if (discoveries.some((row) => row.id === newDiscovery.id || row.name_ja === newDiscovery.name_ja)) throw new Error('稲垣香織 already exists in the source-discovery list; reconcile rather than duplicate.');
discoveries.push(newDiscovery);

const allPeople = [...people, ...discoveries];
const byNormalizedName = new Map();
for (const person of allPeople) {
  const key = person.name_ja.replace(/[\s\u3000]/g, '');
  const matches = byNormalizedName.get(key) ?? [];
  if (!matches.some((row) => row.id === person.id)) matches.push(person);
  byNormalizedName.set(key, matches);
}
const groups = [
  { title: '根も葉もRumor', names: ['大西桃香', '岡田奈々', '岡部麟', '小栗有以', '柏木由紀', '久保怜音', '倉野尾成美', '下尾みう', '谷口めぐ', '千葉恵里', '西川怜', '本田仁美', '向井地美音', '武藤十夢', '村山彩希', '山内瑞葵', '横山由依', '横山結衣'] },
  { title: 'ブラックジャガー', names: ['大家志津香', '宮崎美穂', '入山杏奈', '加藤玲奈', '大森美優', '佐々木優佳里', '中西智代梨', '岩立沙穂', '北澤早紀', '篠崎彩奈', '茂木忍', '市川愛美', '込山榛香', '佐藤妃星', '福岡聖菜', '湯本亜美', '下口ひなな', '田北香世子'] },
  { title: '大騒ぎ天国', names: ['馬嘉伶', '山邊歩夢', '浅井七海', '稲垣香織', '黒須遥香', '佐藤美波', '鈴木くるみ', '田口愛佳', '長友彩海', '本間麻衣', '道枝咲', '武藤小麟', '安田叶', '山根涼羽', '石綿星南', '大竹ひとみ', '大盛真歩', '岡田梨奈', '蔵本美結', '小林蘭', '齋藤陽菜', '多田京加', '永野恵', '古川夏凪', '吉橋柚花'] },
  { title: '西高東低', names: ['坂口渚沙', '御供茉白', '清水麻璃亜', '髙橋彩音', '吉川七瀬', '小田えりな', '左伴彩佳', '歌田初夏', '鈴木優香', '服部有菜', '橋本陽菜', '平野ひかる', '坂川陽香', '髙橋彩香', '永野芹佳', '福留光帆', '濵咲友菜', '徳永羚海', '奥原妃奈子', '奥本陽菜', '春本ゆき', '行天優莉奈', '高岡薫', '吉田華恋', '川原美咲', '山田杏華', '上見天乃', '藤園麗'] },
];
const scheduledNames = groups.flatMap((group) => group.names);
if (scheduledNames.length !== 89 || new Set(scheduledNames).size !== 89) throw new Error(`H209 expected 89 unique scheduled names, found ${scheduledNames.length}/${new Set(scheduledNames).size}.`);
const unresolved = scheduledNames.filter((name) => byNormalizedName.get(name.replace(/[\s\u3000]/g, ''))?.length !== 1);
if (unresolved.length) throw new Error(`H209 scheduled names lack exactly one shared identity or discovery row: ${unresolved.join(', ')}`);

const memberRows = [];
let rosterIndex = 0;
for (const group of groups) {
  for (const name of group.names) {
    const person = byNormalizedName.get(name.replace(/[\s\u3000]/g, ''))[0];
    const cohort = person.cohort ?? person.cohort_memberships?.[0]?.cohort ?? 'unknown';
    const match = String(cohort).match(/^(\d+)期$/);
    const generation = match ? Number(match[1]) : null;
    memberRows.push({
      id: `akb15-member-h209-live-roster-${String(++rosterIndex).padStart(2, '0')}-${person.id.split(':').at(-1)}-20210919`,
      generation, cohort, member_id: person.id, member_name_ja: name,
      event_date: '2021-09-19', announcement_date: '2021-09-15', known_since: '2021-09-15',
      kind: '2021_akb17live_scheduled_stream_roster_candidate',
      topic_group: 'akb48_2021_17live_full_roster_shared_long_stream_schedule',
      related_event_id: 'akb-2021-17live-89-member-stream-and-replay',
      related_event_ids: ['akb-2021-17live-89-member-stream-and-replay'],
      source_ids: name === '稲垣香織' ? ['AKB15-S1174', 'AKB15-S1178'] : ['AKB15-S1174'],
      claim_ids: ['AKB15-C1168'],
      verification_status: 'The official pre-event 89-member roster names this person in a song-linked group. It is a scheduled candidate only; the complete individual live cast and performed segment were not independently confirmed.',
      content_sensitivity: 'public_scheduled_member_roster_metadata', member_year_counted: false,
      participation_role: `Officially listed for the ${group.title} scheduled group; no completed personal segment, player viewing, or member preference is inferred.`,
      playability: 'research_only; roster inclusion is not proof of character awareness, platform access, attendance, or a full-year member activity slice',
      research_target_tier: 'historical_member_topic_reference_non_mandatory',
      date_precision: 'Official schedule announced 2021-09-15 for the 2021-09-19 stream; individual completion not confirmed.',
      scope_note: 'All 89 names share one group event topic. Do not count these candidates as 89 completed performances or as independent member topics; use a shared cohort-level work record unless a separate source supports an individual moment.',
      scheduled_song_group: group.title,
    });
  }
}

const eventRows = [
  {
    id: 'akb-2021-17live-weekly-program-followup-announcement-2021-10-26', generation: 1, member_ids: [],
    member_names_ja: ['山根涼羽', '向井地美音', '茂木忍'], event_date: '2021-10-26/2021-11-02', known_since: '2021-10-26',
    kind: 'weekly_17live_followup_program_announcement', source_ids: ['AKB15-S1176'], claim_ids: ['AKB15-C1170'],
    verification_status: 'verified_official_followup_announcement_and_scheduled_first_episode', actual_attendance: 'The official notice confirms the announcement and proposed 2021-11-02 first slot; completion of that and later individual streams is not assessed here.',
    playability: 'research_only; a fixed Tuesday 20:00 start and no planned archive can produce a missed-live, social-summary, or later-platform route; no character view is assumed.',
    scope_note: 'The one-off 17-hour stream led to a scheduled weekly program. No participant is assumed to follow it, and the official no-archive statement reflects the plan at announcement time.',
  },
  {
    id: 'akb-2022-eizo-17live-segments-catalog-announcement-2022-12-16', generation: 1, member_ids: [],
    member_names_ja: ['AKB48'], event_date: '2022-12-16', known_since: '2022-12-16', kind: 'later_paid_catalog_release_for_selected_stream_segments',
    source_ids: ['AKB15-S1177'], claim_ids: ['AKB15-C1171'],
    verification_status: 'verified_official_dated_catalog_titles_and_historical_subscription_price', actual_attendance: 'Dated titles were announced as available from 2022-12-16; individual viewing, current availability, and regional access are unknown.',
    playability: 'research_only; a later paid catalog can create a second chance for a character who missed the original short archive only if time, budget, and service access fit.',
    scope_note: 'This is selected later catalog content, not a restored free full-length stream or proof every original segment remains available.',
  },
];

streamEvent.source_ids = [...new Set([...(streamEvent.source_ids ?? []), 'AKB15-S1174', 'AKB15-S1175', 'AKB15-S1176'])];
streamEvent.claim_ids = [...new Set([...(streamEvent.claim_ids ?? []), 'AKB15-C1168', 'AKB15-C1169', 'AKB15-C1170'])];
streamEvent.actual_attendance = 'Official 2021-10-26 follow-up describes this as the 2021-09-19 stream that was held; the detailed 89-name lineup remains an advance roster, and individual member completion/player viewing are not inferred.';
streamEvent.scope_note = 'The live event is confirmed by later official announcement. Preserve the four song-linked roster groups and segment replay deadlines as official schedules; individual names remain scheduled candidates unless separately confirmed. Live shift conflicts, short replay windows, the weekly successor, and a 2022 paid catalog are separate paths.';

const eventById = new Map(events.map((row) => [row.id, row]));
for (const row of eventRows) {
  if (eventById.has(row.id)) throw new Error(`H209 group event already exists: ${row.id}`);
}
for (const row of sourceRows) {
  if (sources.some((existing) => existing.id === row.id)) throw new Error(`H209 source already exists: ${row.id}`);
}
for (const row of claimRows) {
  if (claims.some((existing) => existing.id === row.id)) throw new Error(`H209 claim already exists: ${row.id}`);
}

const matrixRow = {
  id: 'H209', subject: '2021 17LIVE 17小時直播：分段回看期限、工作衝突與多年後的付費再接觸', year_range: '2021–2022',
  claim_ids: claimRows.map((row) => row.id), claim_source: paths.claims,
  research_status: 'official 89-name scheduled roster and time-block program, official replay deadlines, 2021 weekly successor announcement, 2022 selected subscription-catalog reissue, and one identity-resolution notice for a missing 16期 member; individual viewing and per-member completed segments remain unknown',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the 07:00–24:00 JST live schedule and 89-name four-group announcement separate from each person’s completed segment. Retain group composition counts 18/18/25/28, scheduled captains and music-video directors, and the schedule-change caveat. Preserve each archive batch deadline from 2021-09-27 through 10-12 and the three MVs through 10-29; do not convert archive availability into viewing. Link the 2021-10-26 weekly 17LIVE follow-up and its planned no-archive condition separately from the 2022-12-16 paid Eizo catalog release at the then-listed ¥1,078/month; do not claim present availability. Add 89 scheduled member candidates, all uncounted; use the shared 16期 discovery path for 稲垣香織 without filling formal interval dates. The H209 research batch adds no verified member-years and remains research-only; runtime/save/replay and frozen v0.11 are unchanged.',
  evidence: [
    ...sourceRows.map((row) => `${paths.sources}#${row.id}`),
    ...claimRows.map((row) => `${paths.claims}#${row.id}`),
    ...[...eventRows, streamEvent].map((row) => `${paths.events}#${row.id}`),
    ...memberRows.map((row) => `${paths.memberEvents}#${row.id}`),
    `${paths.discoveries}#${newDiscovery.id}`,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Five new sources, five claims, two new group events, one existing stream event enriched, and 89 scheduled roster candidates; none are counted as completed member-year slices. One source-backed 16期 identity discovery for 稲垣香織 has unknown formal dates. The full member-year denominator remains unknown; the actual gameplay branch, save/replay, and browser behavior were not tested.',
};

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(...eventRows);
memberEvents.push(...memberRows);
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.memberEvents, memberEvents);
write(paths.people, people);
write(paths.discoveries, discoveries);
write(paths.matrix, matrix);

console.log(JSON.stringify({ batch: 'H209', added: { sources: sourceRows.length, claims: claimRows.length, groupEvents: eventRows.length, enrichedExistingEvents: 1, memberCandidates: memberRows.length, sourceDiscoveries: 1, verifiedNewMemberYears: 0 }, totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, discoveries: discoveries.length, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap } }, null, 2));
