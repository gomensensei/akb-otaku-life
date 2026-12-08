import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const base = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${base}/sources.json`);
const claims = read(`${base}/claims.json`);
const events = read(`${base}/events.json`);
const memberEvents = read(`${base}/member-events.json`);
const staged = read('data/research/2026-10-25-member-chronology/staged-members.json');

function upsert(rows, row, key = 'id') {
  const index = rows.findIndex((existing) => existing[key] === row[key]);
  if (index === -1) rows.push(row);
  else rows[index] = { ...rows[index], ...row };
}

const sourceAdditions = [
  {
    id: 'AKB15-S39',
    title: 'UNIVERSAL MUSIC JAPAN：高橋みなみ官方Biography',
    url: 'https://www.universal-music.co.jp/takahashi-minami/biography/',
    published_at: null,
    publication_date_status: 'current official retrospective biography; original publication date unknown',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_label_member_biography',
    observed_via: 'Official biography says 高橋みなみ began AKB48 activity in 2005 as a 第1期 member and graduated in April 2016; it does not supply an exact formal accession day.',
    content_sensitivity: 'public_member_metadata',
    claims: ['高橋みなみ started AKB48 activity as a 1期 member in 2005 and graduated in April 2016.'],
  },
  {
    id: 'AKB15-S40',
    title: 'AKB48公式：高橋みなみ卒業公演日程公告',
    url: 'https://www.akb48.co.jp/news/detailpage/3840211',
    published_at: '2016-03-24',
    publication_date_status: 'official notice dated 2016-03-24',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_notice',
    observed_via: 'Official notice dated 2016-03-24 schedules 高橋みなみ’s AKB48 Theater graduation performance for 2016-04-08.',
    content_sensitivity: 'public_member_metadata',
    claims: ['AKB48 announced the 2016-04-08 date for 高橋みなみ’s graduation theater performance.'],
  },
  {
    id: 'AKB15-S41',
    title: 'AKB48公式：高橋みなみ卒業特別記念公演の収録案内',
    url: 'https://www.akb48.co.jp/news/detailpage/5819131',
    published_at: null,
    publication_date_status: 'official retrospective release page; page publication date not established in the reviewed text',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_event_archive',
    observed_via: 'Official release information identifies the recorded「高橋みなみ卒業特別記念公演～10年の軌跡～」as held at AKB48劇場 on 2016-04-08; supports occurrence, not original announcement date.',
    content_sensitivity: 'public_member_metadata',
    claims: ['The official video catalogue records 高橋みなみ’s graduation special performance at AKB48 Theater on 2016-04-08.'],
  },
  {
    id: 'AKB15-S42',
    title: 'AKB48 Official Blog：Tower Records渋谷「BINGO!」抽選会・握手会案内',
    url: 'https://ameblo.jp/akihabara48/entry-10039920992.html',
    published_at: null,
    publication_date_status: 'contemporaneous official blog announcement; exact post date not visible in reviewed page text',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_event_notice',
    observed_via: 'The official blog names 高橋みなみ for the 2007-07-20 Tower Records Shibuya event and specifies first-press/regular「BINGO!」CD purchases during 2007-07-17–18 for numbered lottery tickets, winner selection, entry-ticket exchange, separate admission-number drawing, and at most one handshake per attendee.',
    content_sensitivity: 'public_event_terms_and_member_metadata',
    claims: ['高橋みなみ was listed for the 2007-07-20 Tower Records Shibuya「BINGO!」buyer lottery, special BINGO game, and handshake event; entry was limited to lottery winners.'],
  },
  {
    id: 'AKB15-S43',
    title: 'AKB48 Official Blog：石丸ソフト1「BINGO!」発売記念握手会・小嶋陽菜追加参加案内',
    url: 'https://ameblo.jp/akihabara48/entry-10040562495.html',
    published_at: null,
    publication_date_status: 'contemporaneous official blog announcement; exact post date not visible in reviewed page text',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_event_notice',
    observed_via: 'The official blog lists 高橋みなみ in the 2007-07-22 18:00 slot and 小嶋陽菜 in both the 18:00 and 19:30 slots at 石丸ソフト１. The reviewed text does not establish each player’s eligibility, purchase rule, or attendance.',
    content_sensitivity: 'public_event_terms_and_member_metadata',
    claims: ['The 2007-07-22 石丸ソフト１「BINGO!」release handshake schedule lists 高橋みなみ and 小嶋陽菜 in named sessions.'],
  },
  {
    id: 'AKB15-S44',
    title: 'TBSチャンネル：AKB48裏ストーリー特別編 小嶋陽菜、卒業が遺すもの',
    url: 'https://www.tbs.co.jp/tbs-ch/item/v2559/',
    published_at: null,
    publication_date_status: 'broadcaster retrospective programme page; page publication date not established in reviewed text',
    retrieved_at: '2026-10-25',
    source_level: 'A_broadcaster_programme_archive',
    observed_via: 'TBS describes 小嶋陽菜 as a 1期 member active from 2005 and identifies the programme as an AKB48 documentary special; this is retrospective and does not establish her formal joining day.',
    content_sensitivity: 'public_member_metadata',
    claims: ['TBS identifies 小嶋陽菜 as a 1期 member whose AKB48 activity began in 2005.'],
  },
  {
    id: 'AKB15-S45',
    title: 'AKB48公式：小嶋陽菜卒業公演日程公告',
    url: 'https://www.akb48.co.jp/news/detailpage/11075565',
    published_at: '2017-02-23',
    publication_date_status: 'official notice dated 2017-02-23',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_notice',
    observed_via: 'Official notice schedules 小嶋陽菜’s AKB48 Theater graduation performance for 2017-04-19 and says her final handshake participation was 2017-03-20.',
    content_sensitivity: 'public_member_metadata',
    claims: ['AKB48 announced on 2017-02-23 that 小嶋陽菜’s graduation theater performance would be held on 2017-04-19.'],
  },
  {
    id: 'AKB15-S46',
    title: 'ORICON：小嶋陽菜卒業公演同期報道',
    url: 'https://www.oricon.co.jp/news/2089432/full/',
    published_at: '2017-04-19',
    publication_date_status: 'contemporary report dated 2017-04-19',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporary_news_report',
    observed_via: 'ORICON reports 小嶋陽菜 held her graduation performance on 2017-04-19 and describes her AKB48 activity as beginning 2005-12-08; treat this as the reported activity interval boundary, not the formal audition/contract accession date.',
    content_sensitivity: 'public_member_metadata',
    claims: ['ORICON reports 小嶋陽菜’s AKB48 activity from 2005-12-08 through her 2017-04-19 graduation performance.'],
  },
];
for (const source of sourceAdditions) upsert(sources, source);

const claimsToAdd = [
  {
    id: 'AKB15-C48',
    claim: '高橋みなみの公式略歴は2005年の第1期活動開始と2016年4月の卒業を記載し、AKB48公式公告・公演記録は最後の劇場卒業公演を2016-04-08と確認する。正式加入日および最初の公開活動日の正確な日付は本組資料では未確定。',
    source_ids: ['AKB15-S39', 'AKB15-S40', 'AKB15-S41'],
    event_date: '2005/2016-04-08',
    known_since: null,
    date_precision: 'activity start year; last graduation performance day; exact accession day unknown',
    verification_status: 'official_retrospective_activity_year_crosschecked_with_official_scheduled_and_recorded_final_performance',
    scope: 'Supports calendar years 2005–2016 inclusive for 高橋みなみ; 2005 is year precision only. The 2016-04-08 date is the last theater graduation performance, not a claim about any later non-theater administrative end date.',
  },
  {
    id: 'AKB15-C49',
    claim: 'TBSは小嶋陽菜を2005年活動開始の第1期生と記載し、ORICONはAKB48活動期間を2005-12-08から2017-04-19の卒業公演までと報道、AKB48公式公告は2017-04-19を卒業公演日に設定した。2005-12-08は報道上の活動起点であり、正式加入日／契約日と同一視しない。',
    source_ids: ['AKB15-S44', 'AKB15-S45', 'AKB15-S46'],
    event_date: '2005-12-08/2017-04-19',
    known_since: null,
    date_precision: 'contemporary retrospective activity boundary and final graduation performance day; formal accession date unknown',
    verification_status: 'broadcaster_official_cohort_crosschecked_with_official_graduation_notice_and_contemporary_report',
    scope: 'Supports calendar years 2005–2017 inclusive for 小嶋陽菜 and a reported continuous activity span; does not establish the exact formal accession or original public disclosure date.',
  },
  {
    id: 'AKB15-C50',
    claim: 'AKB48官方Blog記載：高橋みなみ参加2007-07-20 Tower Records渋谷「BINGO!」発売活動。指定期間內購買対象CD方獲抽選券，當選者另換入場券，入場號碼再抽選；複數券亦限每人握手一次。',
    source_ids: ['AKB15-S42'],
    event_date: '2007-07-20',
    known_since: null,
    date_precision: 'event day confirmed; original blog post date not visible in reviewed text',
    verification_status: 'verified_official_contemporaneous_event_notice; actual player participation not inferred',
    scope: 'The event notice specifies a bounded CD purchase window and a lottery, not guaranteed admission. This is an event candidate, not proof a fictional player bought a CD, won, attended, or shook hands.',
  },
  {
    id: 'AKB15-C51',
    claim: 'AKB48 Official Blog lists 高橋みなみ and 小嶋陽菜 for named time slots at the 2007-07-22「BINGO!」release handshake event at 石丸ソフト１; the reviewed notice does not establish a purchase or admission rule.',
    source_ids: ['AKB15-S43'],
    event_date: '2007-07-22',
    known_since: null,
    date_precision: 'event date and named sessions confirmed; original blog post date and eligibility rule unknown',
    verification_status: 'verified_official_contemporaneous_event_schedule; attendance not inferred',
    scope: 'Confirms the published member/session lineup only. Do not copy Tower Records purchase/lottery conditions onto this separate event.',
  },
  {
    id: 'AKB15-C52',
    claim: 'AKB48公式は2016-03-24に高橋みなみの2016-04-08卒業公演を案内し、公式映像商品情報は「高橋みなみ卒業特別記念公演～10年の軌跡～」が同日にAKB48劇場で行われたと記録する。',
    source_ids: ['AKB15-S40', 'AKB15-S41'],
    event_date: '2016-04-08',
    known_since: '2016-03-24',
    date_precision: 'official event notice and later event-recording metadata',
    verification_status: 'official_scheduled_date_and_recorded_event_crosschecked; player attendance not inferred',
    scope: 'The theme/title is an official retrospective recording label; it does not establish every show segment, audience reaction, or the fictional player’s attendance.',
  },
  {
    id: 'AKB15-C53',
    claim: 'AKB48公式は2017-02-23に小嶋陽菜の2017-04-19卒業公演を案内し、ORICONは公演当日の開催と活動終了を報道する。公演記録は歴史イベントであり、観客一般の感情を代弁しない。',
    source_ids: ['AKB15-S45', 'AKB15-S46'],
    event_date: '2017-04-19',
    known_since: '2017-02-23',
    date_precision: 'official public schedule notice and contemporary report',
    verification_status: 'official_schedule_crosschecked_with_contemporary_report',
    scope: 'The verified notice date is 2017-02-23; the page says the schedule had been announced at the 2017-02-21 concert, but this claim does not treat the page date as the first announcement. Player attendance and collective fan response are not inferred.',
  },
];
for (const claim of claimsToAdd) upsert(claims, claim);

const groupEventAdditions = [
  {
    id: 'akb-bingo-single-tower-shibuya-lottery-event-2007-07-20',
    generation: 1,
    member_ids: ['akb-person:b74d55ad9b06', 'akb-person:58aae5951bd8'],
    member_names_ja: ['高橋みなみ', '板野友美'],
    event_date: '2007-07-20',
    known_since: null,
    kind: 'single_release_buyer_lottery_special_bingo_and_handshake',
    source_ids: ['AKB15-S42'],
    verification_status: 'verified_official_contemporaneous_event_notice; eligible purchase, winner lottery, and entry exchange are specified',
    actual_attendance: 'player_not_assumed',
    playability: 'research_only_member_and_event_candidate',
    scope_note: 'Tower Records Shibuya B1F STAGE ONE. This linked research subset names 高橋みなみ and 板野友美; the source lists additional participants. Entry was limited to winners of numbered tickets distributed for eligible CD purchases in the specified window; it does not imply player purchase or admission.',
  },
  {
    id: 'akb-bingo-single-ishimaru-handshake-event-2007-07-22',
    generation: 1,
    member_ids: ['akb-person:b74d55ad9b06', 'akb-person:d49b6f930135', 'akb-person:58aae5951bd8'],
    member_names_ja: ['高橋みなみ', '小嶋陽菜', '板野友美'],
    event_date: '2007-07-22',
    known_since: null,
    kind: 'single_release_handshake_named_session_schedule',
    source_ids: ['AKB15-S43'],
    verification_status: 'verified_official_contemporaneous_event_schedule; complete access conditions not established',
    actual_attendance: 'player_not_assumed',
    playability: 'research_only_member_and_event_candidate',
    scope_note: '石丸ソフト１ notice names two sessions. This linked research subset records 高橋みなみ, 小嶋陽菜, and 板野友美; the notice lists additional participants. Purchase/entry rules and the fictional player’s attendance remain unknown.',
  },
  {
    id: 'akb-takahashi-graduation-performance-2016-04-08',
    generation: 1,
    member_ids: ['akb-person:b74d55ad9b06'],
    member_names_ja: ['高橋みなみ'],
    event_date: '2016-04-08',
    known_since: '2016-03-24',
    kind: 'member_graduation_special_theater_performance',
    source_ids: ['AKB15-S40', 'AKB15-S41'],
    verification_status: 'official_date_notice_and_official_recording_catalogue_crosschecked',
    actual_attendance: 'player_not_assumed',
    playability: 'research_only_member_and_event_candidate',
    scope_note: 'Official notice schedules the final theater performance; later official video catalogue records「高橋みなみ卒業特別記念公演～10年の軌跡～」on the same date. The fictional player may learn from a later report or recording; attendance is not assumed.',
  },
  {
    id: 'akb-kojima-graduation-performance-2017-04-19',
    generation: 1,
    member_ids: ['akb-person:d49b6f930135'],
    member_names_ja: ['小嶋陽菜'],
    event_date: '2017-04-19',
    known_since: '2017-02-23',
    kind: 'member_graduation_theater_performance',
    source_ids: ['AKB15-S45', 'AKB15-S46'],
    verification_status: 'official_date_notice_crosschecked_with_contemporary_report',
    actual_attendance: 'player_not_assumed',
    playability: 'research_only_member_and_event_candidate',
    scope_note: 'Official notice schedules the performance and contemporary ORICON report confirms it took place. The 2017-02-23 notice recounts a 2017-02-21 announcement; do not claim 2/23 was necessarily the earliest public knowledge. Do not infer universal fan emotion or player attendance.',
  },
];
for (const event of groupEventAdditions) upsert(events, event);

const eventAdditions = [
  {
    id: 'akb15-member-bingo-tower-takahashi-2007-07-20',
    generation: 1,
    member_id: 'akb-person:b74d55ad9b06',
    member_name_ja: '高橋みなみ',
    event_date: '2007-07-20',
    known_since: null,
    kind: 'named_member_buyer_lottery_bingo_and_handshake_event_candidate',
    topic_group: 'tower_shibuya_bingo_buyer_lottery_event',
    campaign_group: 'bingo_single_release_2007',
    related_event_id: 'akb-bingo-single-tower-shibuya-lottery-event-2007-07-20',
    source_ids: ['AKB15-S42'],
    verification_status: 'member_named_in_official_contemporaneous_notice; 1期 and 2005–2016 activity interval independently supported',
    content_sensitivity: 'public_event_terms_and_member_metadata',
    member_year_counted: true,
    playability: 'research_only; no runtime choice or player participation implemented',
    date_precision: 'event 2007-07-20; source page announcement date not visible',
    scope_note: 'Distinct scheduled Tower Records event. CD purchase during 2007-07-17–18 produced a numbered lottery ticket; winners exchanged for entry; entry numbers were drawn separately; one handshake per person. No purchase, win, attendance, or private member response is inferred.',
  },
  {
    id: 'akb15-member-bingo-ishimaru-takahashi-2007-07-22',
    generation: 1,
    member_id: 'akb-person:b74d55ad9b06',
    member_name_ja: '高橋みなみ',
    event_date: '2007-07-22',
    known_since: null,
    kind: 'named_member_handshake_session_schedule_candidate',
    topic_group: 'ishimaru_soft1_bingo_release_handshake_sessions',
    campaign_group: 'bingo_single_release_2007',
    related_event_id: 'akb-bingo-single-ishimaru-handshake-event-2007-07-22',
    source_ids: ['AKB15-S43'],
    verification_status: 'member_named_in_official_contemporaneous_notice; 1期 and 2005–2016 activity interval independently supported',
    content_sensitivity: 'public_event_schedule_and_member_metadata',
    member_year_counted: true,
    playability: 'research_only; no runtime choice or player participation implemented',
    date_precision: 'event 2007-07-22; source page announcement date not visible',
    scope_note: 'The official notice lists 高橋みなみ in the 18:00–19:00 session. This is a second scheduled event at a different venue/date; its entry rules are not inferred from the Tower Records notice.',
  },
  {
    id: 'akb15-member-bingo-ishimaru-kojima-2007-07-22',
    generation: 1,
    member_id: 'akb-person:d49b6f930135',
    member_name_ja: '小嶋陽菜',
    event_date: '2007-07-22',
    known_since: null,
    kind: 'named_member_handshake_session_schedule_candidate',
    topic_group: 'ishimaru_soft1_bingo_release_handshake_sessions',
    campaign_group: 'bingo_single_release_2007',
    related_event_id: 'akb-bingo-single-ishimaru-handshake-event-2007-07-22',
    source_ids: ['AKB15-S43'],
    verification_status: 'member_named_in_official_contemporaneous_notice; 1期 and 2005–2017 activity interval independently supported',
    content_sensitivity: 'public_event_schedule_and_member_metadata',
    member_year_counted: true,
    playability: 'research_only; no runtime choice or player participation implemented',
    date_precision: 'event 2007-07-22; source page announcement date not visible',
    scope_note: 'The official notice lists 小嶋陽菜 in both the 18:00–19:00 and 19:30–20:30 sessions. This confirms listed schedule only; do not infer event eligibility, actual attendance, or a personal interaction.',
  },
  {
    id: 'akb15-member-takahashi-graduation-performance-2016-04-08',
    generation: 1,
    member_id: 'akb-person:b74d55ad9b06',
    member_name_ja: '高橋みなみ',
    event_date: '2016-04-08',
    known_since: '2016-03-24',
    kind: 'named_member_graduation_special_theater_performance_candidate',
    topic_group: 'takahashi_10_year_trajectory_graduation_performance',
    related_event_id: 'akb-takahashi-graduation-performance-2016-04-08',
    source_ids: ['AKB15-S40', 'AKB15-S41'],
    verification_status: 'official_event_notice_and_official_recording_catalogue; 1期 and activity start year independently verified',
    content_sensitivity: 'public_member_event_metadata',
    member_year_counted: true,
    playability: 'research_only; event date and theme are not yet an implemented runtime choice',
    date_precision: 'official notice 2016-03-24; performance 2016-04-08',
    scope_note: 'The official recording title frames a ten-year trajectory. Use only as a public farewell/archive event; do not infer every fan’s feelings, player attendance, or a private member-player relationship.',
  },
  {
    id: 'akb15-member-kojima-graduation-performance-2017-04-19',
    generation: 1,
    member_id: 'akb-person:d49b6f930135',
    member_name_ja: '小嶋陽菜',
    event_date: '2017-04-19',
    known_since: '2017-02-23',
    kind: 'named_member_graduation_theater_performance_candidate',
    topic_group: 'kojima_final_countdown_graduation_performance',
    related_event_id: 'akb-kojima-graduation-performance-2017-04-19',
    source_ids: ['AKB15-S45', 'AKB15-S46'],
    verification_status: 'official_event_notice_crosschecked_with_contemporary_report; 1期 and active interval independently verified',
    content_sensitivity: 'public_member_event_metadata',
    member_year_counted: true,
    playability: 'research_only; event date and report are not yet an implemented runtime choice',
    date_precision: 'official schedule notice 2017-02-23; performance and report 2017-04-19',
    scope_note: 'The report documents the public stage, not a universal fan reaction. The fictional player may attend only through a separately researched life/region/eligibility branch; no attendance is inferred.',
  },
];
for (const event of eventAdditions) upsert(memberEvents, event);

const takahashi = staged.find((row) => row.id === 'akb-person:b74d55ad9b06' && row.cohort === '1期');
const kojima = staged.find((row) => row.id === 'akb-person:d49b6f930135' && row.cohort === '1期');
if (!takahashi || !kojima) throw new Error('Could not find the staged 1期 高橋みなみ and 小嶋陽菜 records');

takahashi.source_ids = [...new Set([...(takahashi.source_ids ?? []), 'AKB15-S39', 'AKB15-S40', 'AKB15-S41'])];
takahashi.joined_at = null;
takahashi.last_enrolled_at = '2016-04-08';
takahashi.last_enrolled_original = '2016年4月8日';
takahashi.departure_type = 'graduation';
takahashi.valid_from = null;
takahashi.valid_to = '2016-04-08';
takahashi.activity_started_at = null;
takahashi.activity_started_year = 2005;
takahashi.membership_intervals_verified = [{
  valid_from: null,
  activity_started_year: 2005,
  last_theater_graduation_performance_at: '2016-04-08',
  valid_to: '2016-04-08',
  interval_type: 'official biography year-precision activity start through officially scheduled and recorded final theater graduation performance',
  formal_join_date_status: 'unknown; exact accession and first public activity day not established by this source set',
  source_ids: ['AKB15-S39', 'AKB15-S40', 'AKB15-S41'],
  verification_status: 'official_retrospective_activity_year_crosschecked_with_official_scheduled_and_recorded_final_performance',
  contemporaneous_full_interval_disclosure_date: null,
}];
takahashi.membership_years_verified = Array.from({ length: 12 }, (_, index) => 2005 + index);
takahashi.verification_status = 'official_1ki_activity_start_year_2005_and_final_theater_graduation_performance_2016-04-08_verified; formal_join_day_unknown';
takahashi.visible_from = null;
takahashi.next_action = 'research 2–3 distinct, source-traceable topics for each verified year; keep exact formal accession and original public-disclosure dates separate; current member events remain research-only';

kojima.source_ids = [...new Set([...(kojima.source_ids ?? []), 'AKB15-S44', 'AKB15-S45', 'AKB15-S46'])];
kojima.joined_at = null;
kojima.last_enrolled_at = '2017-04-19';
kojima.last_enrolled_original = '2017年4月19日';
kojima.departure_type = 'graduation';
kojima.valid_from = '2005-12-08';
kojima.valid_to = '2017-04-19';
kojima.activity_started_at = '2005-12-08';
kojima.membership_intervals_verified = [{
  valid_from: '2005-12-08',
  first_public_activity_at: null,
  activity_start_as_reported: '2005-12-08',
  valid_to: '2017-04-19',
  interval_type: 'continuous AKB48 activity interval as reported by ORICON; official graduation schedule independently confirms final theater date',
  formal_join_date_status: 'unknown; do not equate the reported AKB48 activity start with audition pass, contract, or administrative accession date',
  source_ids: ['AKB15-S44', 'AKB15-S45', 'AKB15-S46'],
  verification_status: 'broadcaster_identifies_2005_activity_and_1ki; contemporary_report_gives_interval; official_notice_confirms_final_theater_date',
  contemporaneous_full_interval_disclosure_date: null,
}];
kojima.membership_years_verified = Array.from({ length: 13 }, (_, index) => 2005 + index);
kojima.verification_status = 'official_broadcaster_1ki_activity_start_year_2005_and_contemporary_2005-12-08_to_2017-04-19_report_crosschecked_with_official_graduation_notice; formal_join_day_unknown';
kojima.visible_from = null;
kojima.next_action = 'research 2–3 distinct, source-traceable topics for each verified year; investigate formal accession and original announcement dates separately; current member events remain research-only';

const shinjukuKojima = memberEvents.find((event) => event.id === 'akb15-member-densenuta-15-d49b6f930135');
if (!shinjukuKojima) throw new Error('Expected the existing named 小嶋陽菜 Shinjuku promotion candidate');
shinjukuKojima.member_year_counted = true;
shinjukuKojima.verification_status = 'event_named_in_contemporary_report; 1期 and 2005–2017 activity interval crosschecked; full original announcement date remains unknown';
shinjukuKojima.playability = 'research_only; candidate may support 2007 member-year research coverage but is not an implemented runtime choice';
shinjukuKojima.scope_note = 'Only three named attendees are candidate-linked; inappropriate source remarks are omitted. AKB15-S44–S46 support 小嶋陽菜’s 2007 active year; count as one distinct city-promotion topic only. No player attendance or private member response is inferred.';

write(`${base}/sources.json`, sources);
write(`${base}/claims.json`, claims);
write(`${base}/events.json`, events);
write(`${base}/member-events.json`, memberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', staged);
console.log(JSON.stringify({
  added_source_ids: sourceAdditions.map((row) => row.id),
  added_claim_ids: claimsToAdd.map((row) => row.id),
  group_events_added: groupEventAdditions.map((row) => row.id),
  member_events_added: eventAdditions.map((row) => row.id),
  member_years: { '高橋みなみ': takahashi.membership_years_verified.length, '小嶋陽菜': kojima.membership_years_verified.length },
  formal_join_dates_remain_unknown: true,
}, null, 2));
