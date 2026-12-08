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

function upsert(rows, row) {
  const index = rows.findIndex((existing) => existing.id === row.id);
  if (index === -1) rows.push(row);
  else rows[index] = { ...rows[index], ...row };
}

const sourceAdditions = [
  {
    id: 'AKB15-S47',
    title: 'ORICON：板野友美AKB48卒業公演同期報道',
    url: 'https://www.oricon.co.jp/news/2028033/full/',
    published_at: '2013-08-28',
    publication_date_status: 'contemporary report dated 2013-08-28; last theater performance took place the previous day',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporary_news_report',
    observed_via: 'ORICON reports the 2013-08-27 graduation theater performance, describes 板野友美 as a 1期生 who appeared at the AKB48 Theater opening performance on 2005-12-08, and records her public post-performance interview. The activity start is a first public stage date, not a formal accession date.',
    content_sensitivity: 'public_member_metadata_and_interview',
    claims: ['板野友美出演2005-12-08劇場開幕公演，並於2013-08-27舉行卒業公演；ORICON於翌日報道。'],
  },
  {
    id: 'AKB15-S48',
    title: 'AKB48公式：板野友美卒業公演チケット予約案内',
    url: 'https://www.akb48.co.jp/news/detailpage/12066',
    published_at: '2013-08-10',
    publication_date_status: 'official notice dated 2013-08-10',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_ticket_notice',
    observed_via: 'The official notice schedules the theater graduation performance for 2013-08-27 at 19:00 and publishes ticket prices, remote/general/member/family/women-and-school-age application windows, payment details, and a Super Long Distance Category for overseas applicants. It does not establish any fictional player’s eligibility, application, or lottery outcome.',
    content_sensitivity: 'public_event_access_rules_and_member_metadata',
    claims: ['AKB48官方2013-08-10公告列出板野友美卒業公演的日期、票價及不同申請時段，並設海外Super Long Distance Category。'],
  },
  {
    id: 'AKB15-S49',
    title: 'MANTANWEB：板野友美在《DOCUMENTARY OF AKB48》公開畢業消息',
    url: 'https://mantan-web.jp/article/20130201dog00m200028000c.html',
    published_at: '2013-02-01',
    publication_date_status: 'contemporary report dated 2013-02-01',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporary_news_report',
    observed_via: 'MANTAN reports that the documentary film released on 2013-02-01 disclosed 板野友美’s AKB48 graduation; she also stated it at the film greeting in Roppongi. The graduation month/day was not yet fixed in this report.',
    content_sensitivity: 'public_member_statement',
    claims: ['板野友美於2013-02-01電影公開及舞台問候期間宣布年內畢業；當時未定具體畢業日。'],
  },
  {
    id: 'AKB15-S50',
    title: 'ORICON：板野友美在《火曜曲！》透露約於8月畢業',
    url: 'https://www.oricon.co.jp/news/2025533/full/',
    published_at: '2013-06-11',
    publication_date_status: 'contemporary report dated 2013-06-11',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporary_news_report',
    observed_via: 'ORICON reports that 板野友美 said「8月くらい」on TBS music programme「火曜曲！」after previously announcing graduation within 2013. This is a month-level public estimate, not the exact final stage date.',
    content_sensitivity: 'public_member_statement',
    claims: ['板野友美於2013-06-11在《火曜曲！》首次公開估計約於8月畢業，仍未定具體日子。'],
  },
  {
    id: 'AKB15-S51',
    title: 'ORICON：板野友美AKB48成員身份最後一次出演《ミュージックステーション》',
    url: 'https://contents.oricon.co.jp/news/2027459/',
    published_at: '2013-08-09',
    publication_date_status: 'contemporary report dated 2013-08-09',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporary_news_report',
    observed_via: 'ORICON reports 板野友美’s final Music Station appearance as an AKB48 member on 2013-08-09 and the first performance of her graduation song「最後のドア」; the report records her public remarks and farewell context.',
    content_sensitivity: 'public_member_statement_and_broadcast_event',
    claims: ['板野友美於2013-08-09最後一次以AKB48成員身份出演《ミュージックステーション》，並初次演唱畢業歌曲《最後のドア》。'],
  },
  {
    id: 'AKB15-S52',
    title: 'ORICON：2013年東京ドーム最終日舉行板野友美卒業セレモニー',
    url: 'https://www.oricon.co.jp/news/2027939/full/',
    published_at: '2013-08-25',
    publication_date_status: 'contemporary report dated 2013-08-25',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporary_news_report',
    observed_via: 'ORICON reports the 2013-08-25 Tokyo Dome five-dome-tour final-day graduation ceremony for 板野友美 and the surprise appearance by 前田敦子 and 篠田麻里子. It distinguishes this stadium ceremony from the later final AKB48 Theater performance.',
    content_sensitivity: 'public_member_metadata_and_event_report',
    claims: ['板野友美於2013-08-25東京ドーム五大巨蛋巡回最終場舉行卒業セレモニー，前田敦子與篠田麻里子到場。'],
  },
  {
    id: 'AKB15-S53',
    title: 'AKB48公式：2013年板野友美卒業公演日程公告',
    url: 'https://www.akb48.co.jp/news/detail.php?c2=11&id=11481',
    published_at: '2013-06-24',
    publication_date_status: 'official notice dated 2013-06-24',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_contemporaneous_schedule_notice',
    observed_via: 'AKB48 announced that 板野友美’s theater graduation performance would be 2013-08-27, following the previously announced graduation; it separately lists 篠田麻里子 and 秋元才加 dates.',
    content_sensitivity: 'public_member_metadata_and_event_schedule',
    claims: ['AKB48官方於2013-06-24公布板野友美劇場卒業公演日期為2013-08-27。'],
  },
];
sourceAdditions.forEach((row) => upsert(sources, row));

const claimAdditions = [
  {
    id: 'AKB15-C54',
    claim: 'ORICON同期報道板野友美為1期生，於2005-12-08 AKB48劇場開幕公演登台，並在2013-08-27舉行卒業公演；本矩陣記錄首次公開劇場活動至最後公演，不把活動起點等同甄選合格、合約或行政正式加入日期。',
    source_ids: ['AKB15-S47', 'AKB15-S48', 'AKB15-S53'],
    event_date: '2005-12-08/2013-08-27',
    known_since: null,
    date_precision: 'first public theater appearance and final graduation performance; formal accession date unknown',
    verification_status: 'contemporary_first_stage_and_final_report_crosschecked_with_official_final_date_schedule',
    scope: 'Supports nine active calendar years, 2005–2013 inclusive, for the reported public activity interval. It does not establish formal accession or original publication date for the full interval.',
  },
  {
    id: 'AKB15-C55',
    claim: 'AKB48 Official Blog將板野友美列入2007-07-20 Tower Records渋谷《BINGO!》購買者抽選、特別BINGO及握手活動參加名單；指定店內購買與抽選規則按原公告保留。',
    source_ids: ['AKB15-S42'],
    event_date: '2007-07-20',
    known_since: null,
    date_precision: 'event day and participant listing confirmed; original post date not visible in reviewed page',
    verification_status: 'verified_official_contemporaneous_event_notice; actual player participation not inferred',
    scope: 'The source explicitly names 板野友美. Lottery admission is not guaranteed by buying a CD, and the record does not claim a fictional player purchased, won, attended, or interacted with a member.',
  },
  {
    id: 'AKB15-C56',
    claim: 'AKB48 Official Blog列板野友美於2007-07-22石丸ソフト１《BINGO!》握手會19:30–20:30場次；該公告未證實購買、抽選或入場規則。',
    source_ids: ['AKB15-S43'],
    event_date: '2007-07-22',
    known_since: null,
    date_precision: 'event day and named session confirmed; original post date and access rules unknown',
    verification_status: 'verified_official_contemporaneous_event_schedule; attendance not inferred',
    scope: 'This separately scheduled venue event must not inherit the Tower Records purchase/lottery conditions.',
  },
  {
    id: 'AKB15-C57',
    claim: '同期報道記錄板野友美於2013-02-01隨紀錄電影公開及舞台問候宣布年內畢業；當日報道沒有給出具體離隊日期。',
    source_ids: ['AKB15-S49'],
    event_date: '2013-02-01',
    known_since: '2013-02-01',
    date_precision: 'same-day film release and public stage greeting report',
    verification_status: 'verified_contemporary_public_announcement',
    scope: 'This is public disclosure through the film and its promotion, not the date on which a private decision was made. A fictional player may encounter it through a plausible local screening or media path only if that path is independently modeled.',
  },
  {
    id: 'AKB15-C58',
    claim: '板野友美先於2013-02-01公開年內畢業，2013-06-11在《火曜曲！》把時間估作「8月くらい」；AKB48官方6月24日公布劇場卒業公演日期為8月27日，8月10日再公開不同票價、申請時段及海外Super Long Distance Category。',
    source_ids: ['AKB15-S49', 'AKB15-S50', 'AKB15-S53', 'AKB15-S48'],
    event_date: '2013-02-01/2013-08-10',
    known_since: '2013-06-11',
    date_precision: 'dated public estimate, official schedule notice, and ticket application windows',
    verification_status: 'contemporary_public_timeline_crosschecked_with_official_ticket_access_notice',
    scope: 'Useful for staged event knowledge and leave/travel planning: a player can know the year before the month and exact theater date. Published eligibility and fee categories are not an application result, ticket grant, or attendance claim.',
  },
  {
    id: 'AKB15-C59',
    claim: 'ORICON報道板野友美於2013-08-09最後一次以AKB48成員身份出演《ミュージックステーション》，並首次演唱畢業歌曲《最後のドア》。',
    source_ids: ['AKB15-S51'],
    event_date: '2013-08-09',
    known_since: '2013-08-09',
    date_precision: 'contemporary report of broadcast on the same date',
    verification_status: 'verified_contemporary_broadcast_and_public_statement',
    scope: 'The report supports the broadcast event and public words; it does not prove any particular player watched live or shared the reported emotions.',
  },
  {
    id: 'AKB15-C60',
    claim: 'ORICON同期報道指2013-08-25東京ドーム五大巨蛋巡回最終場舉行板野友美卒業セレモニー，並記錄前田敦子及篠田麻里子驚喜現身。',
    source_ids: ['AKB15-S52'],
    event_date: '2013-08-25',
    known_since: '2013-08-25',
    date_precision: 'same-day contemporary report',
    verification_status: 'verified_contemporary_dome_ceremony_report',
    scope: 'This stadium ceremony is distinct from the 2013-08-27 final theater graduation performance. Reported tears or reunion imagery are not assigned to every fan or player.',
  },
  {
    id: 'AKB15-C61',
    claim: 'AKB48官方2013-06-24安排板野友美於8月27日舉行劇場卒業公演，8月10日公告申請窗口；ORICON於8月28日報道公演完成及其AKB48活動告一段落。',
    source_ids: ['AKB15-S47', 'AKB15-S48', 'AKB15-S53'],
    event_date: '2013-08-27',
    known_since: '2013-06-24',
    date_precision: 'official schedule and ticket notice crosschecked with next-day report',
    verification_status: 'official_scheduled_final_performance_crosschecked_with_contemporary_report',
    scope: 'The notice includes different application windows, general/member/family/women-and-school-age categories, cash payment at the theater, and an overseas super-long-distance category. These are historical access conditions, not a claim of eligibility, application, win, or player attendance.',
  },
];
claimAdditions.forEach((row) => upsert(claims, row));

const groupEventAdditions = [
  {
    id: 'akb-itano-documentary-graduation-announcement-2013-02-01',
    generation: 1,
    member_ids: ['akb-person:58aae5951bd8'],
    member_names_ja: ['板野友美'],
    event_date: '2013-02-01',
    known_since: '2013-02-01',
    kind: 'member_graduation_announcement_in_documentary_release_and_greeting',
    source_ids: ['AKB15-S49'],
    claim_ids: ['AKB15-C57'],
    verification_status: 'verified_contemporary_public_announcement; original decision date not inferred',
    actual_attendance: 'player_not_assumed',
    playability: 'research_only_member_and_event_candidate',
    scope_note: 'A contemporary report says the graduation was revealed in the documentary released that day and publicly restated at the Roppongi film greeting. This can support alternative media/screening awareness routes, but no individual player is assumed to have seen the film or attended the greeting.',
  },
  {
    id: 'akb-itano-last-music-station-appearance-2013-08-09',
    generation: 1,
    member_ids: ['akb-person:58aae5951bd8'],
    member_names_ja: ['板野友美'],
    event_date: '2013-08-09',
    known_since: '2013-08-09',
    kind: 'final_akb_member_music_station_appearance_and_graduation_song',
    source_ids: ['AKB15-S51'],
    claim_ids: ['AKB15-C59'],
    verification_status: 'verified_contemporary_broadcast_report',
    actual_attendance: 'player_not_assumed',
    playability: 'research_only_member_and_event_candidate',
    scope_note: 'The broadcast was a media route to the farewell song「最後のドア」before the dome and theater events. The fictional player may watch live, encounter a later report, or miss it; no viewing or emotional reaction is assumed.',
  },
  {
    id: 'akb-itano-tokyo-dome-graduation-ceremony-2013-08-25',
    generation: 1,
    member_ids: ['akb-person:58aae5951bd8'],
    member_names_ja: ['板野友美'],
    event_date: '2013-08-25',
    known_since: '2013-06-24',
    kind: 'five_dome_tour_final_day_member_graduation_ceremony',
    source_ids: ['AKB15-S52', 'AKB15-S53'],
    claim_ids: ['AKB15-C60'],
    verification_status: 'officially_scheduled_ceremony_crosschecked_with_same_day_report',
    actual_attendance: 'player_not_assumed',
    playability: 'research_only_member_and_event_candidate',
    scope_note: 'ORICON reports the actual Tokyo Dome ceremony and surprise appearance by 前田敦子 and 篠田麻里子. This was two days before the final theater performance; ticket access, leave, distance, and cost may shape fictional paths, not guarantee attendance.',
  },
  {
    id: 'akb-itano-final-theater-graduation-performance-2013-08-27',
    generation: 1,
    member_ids: ['akb-person:58aae5951bd8'],
    member_names_ja: ['板野友美'],
    event_date: '2013-08-27',
    known_since: '2013-06-24',
    kind: 'member_final_theater_graduation_performance',
    source_ids: ['AKB15-S47', 'AKB15-S48', 'AKB15-S53'],
    claim_ids: ['AKB15-C61'],
    verification_status: 'official_date_and_ticket_notice_crosschecked_with_contemporary_report',
    actual_attendance: 'player_not_assumed',
    playability: 'research_only_member_and_event_candidate',
    scope_note: 'Official ticket notice provides historic prices and application windows, including overseas long-distance category; next-day ORICON coverage confirms the performance. Keep lottery, travel, work leave and attendance as conditional fictional outcomes.',
  },
];
groupEventAdditions.forEach((row) => upsert(events, row));

const candidateAdditions = [
  {
    id: 'akb15-member-bingo-tower-itano-2007-07-20', generation: 1, member_id: 'akb-person:58aae5951bd8', member_name_ja: '板野友美',
    event_date: '2007-07-20', known_since: null, kind: 'named_member_buyer_lottery_bingo_and_handshake_event_candidate',
    topic_group: 'tower_shibuya_bingo_buyer_lottery_event', campaign_group: 'bingo_single_release_2007',
    related_event_id: 'akb-bingo-single-tower-shibuya-lottery-event-2007-07-20', source_ids: ['AKB15-S42'], claim_ids: ['AKB15-C55'],
    verification_status: 'member_named_in_official_contemporaneous_notice; 1期 and 2005-12-08 to 2013-08-27 public activity interval crosschecked',
    content_sensitivity: 'public_event_terms_and_member_metadata', member_year_counted: true,
    playability: 'research_only; no runtime choice or player participation implemented', date_precision: 'event 2007-07-20; source page announcement date not visible',
    scope_note: 'The official participant list explicitly includes 板野友美. CD purchase and lottery were separate gates; no purchase, win, attendance, or personal response is inferred.',
  },
  {
    id: 'akb15-member-bingo-ishimaru-itano-2007-07-22', generation: 1, member_id: 'akb-person:58aae5951bd8', member_name_ja: '板野友美',
    event_date: '2007-07-22', known_since: null, kind: 'named_member_handshake_session_schedule_candidate',
    topic_group: 'ishimaru_soft1_bingo_release_handshake_sessions', campaign_group: 'bingo_single_release_2007',
    related_event_id: 'akb-bingo-single-ishimaru-handshake-event-2007-07-22', source_ids: ['AKB15-S43'], claim_ids: ['AKB15-C56'],
    verification_status: 'member_named_in_official_contemporaneous_notice; 1期 and 2005-12-08 to 2013-08-27 public activity interval crosschecked',
    content_sensitivity: 'public_event_schedule_and_member_metadata', member_year_counted: true,
    playability: 'research_only; no runtime choice or player participation implemented', date_precision: 'event 2007-07-22; source page announcement date not visible',
    scope_note: '板野友美 is listed in the 19:30–20:30 session. The notice does not provide a verifiable access rule; do not copy the Tower event lottery rules.',
  },
  {
    id: 'akb15-member-itano-graduation-announcement-2013-02-01', generation: 1, member_id: 'akb-person:58aae5951bd8', member_name_ja: '板野友美',
    event_date: '2013-02-01', known_since: '2013-02-01', kind: 'member_public_graduation_announcement_candidate',
    topic_group: 'itano_graduation_announcement_through_documentary', campaign_group: 'itano_graduation_2013',
    related_event_id: 'akb-itano-documentary-graduation-announcement-2013-02-01', source_ids: ['AKB15-S49'], claim_ids: ['AKB15-C57'],
    verification_status: 'dated contemporary report; member public activity interval independently crosschecked',
    content_sensitivity: 'public_member_statement', member_year_counted: true,
    playability: 'research_only; no player screening or announcement exposure assumed', date_precision: 'film release/public greeting report dated 2013-02-01',
    scope_note: 'A public announcement is a dated historical topic; a player can discover it through a locally available film or report only after the game models that route and date.',
  },
  {
    id: 'akb15-member-itano-last-mstation-2013-08-09', generation: 1, member_id: 'akb-person:58aae5951bd8', member_name_ja: '板野友美',
    event_date: '2013-08-09', known_since: '2013-08-09', kind: 'final_member_music_program_appearance_candidate',
    topic_group: 'itano_last_akb_music_station_appearance', campaign_group: 'itano_graduation_2013',
    related_event_id: 'akb-itano-last-music-station-appearance-2013-08-09', source_ids: ['AKB15-S51'], claim_ids: ['AKB15-C59'],
    verification_status: 'contemporary report confirms last AKB-member broadcast and graduation-song performance',
    content_sensitivity: 'public_member_broadcast_and_statement', member_year_counted: true,
    playability: 'research_only; live viewing, replay, and missing the broadcast are not implemented', date_precision: 'broadcast and report dated 2013-08-09',
    scope_note: 'Count as a television-farewell topic, distinct from the later Dome ceremony and theater performance. No fictional player viewing or reaction is inferred.',
  },
  {
    id: 'akb15-member-itano-dome-ceremony-2013-08-25', generation: 1, member_id: 'akb-person:58aae5951bd8', member_name_ja: '板野友美',
    event_date: '2013-08-25', known_since: '2013-06-24', kind: 'member_dome_tour_graduation_ceremony_candidate',
    topic_group: 'itano_graduation_two_venue_farewell_sequence', campaign_group: 'itano_graduation_2013',
    related_event_id: 'akb-itano-tokyo-dome-graduation-ceremony-2013-08-25', related_event_ids: ['akb-itano-tokyo-dome-graduation-ceremony-2013-08-25', 'akb-itano-final-theater-graduation-performance-2013-08-27'],
    source_ids: ['AKB15-S52', 'AKB15-S53'], claim_ids: ['AKB15-C60'],
    verification_status: 'officially scheduled date and same-day report; activity interval crosschecked',
    content_sensitivity: 'public_member_event_metadata', member_year_counted: true,
    playability: 'research_only; no ticket, leave, travel, or attendance outcome implemented', date_precision: 'official notice 2013-06-24; ceremony/report 2013-08-25',
    scope_note: 'The Dome ceremony and final theater show are separate recorded events, but share one graduation-farewell topic group to avoid double-counting a single farewell arc toward the annual coverage target.',
  },
  {
    id: 'akb15-member-itano-final-theater-performance-2013-08-27', generation: 1, member_id: 'akb-person:58aae5951bd8', member_name_ja: '板野友美',
    event_date: '2013-08-27', known_since: '2013-06-24', kind: 'member_final_theater_graduation_performance_candidate',
    topic_group: 'itano_graduation_two_venue_farewell_sequence', campaign_group: 'itano_graduation_2013',
    related_event_id: 'akb-itano-final-theater-graduation-performance-2013-08-27', related_event_ids: ['akb-itano-tokyo-dome-graduation-ceremony-2013-08-25', 'akb-itano-final-theater-graduation-performance-2013-08-27'],
    source_ids: ['AKB15-S47', 'AKB15-S48', 'AKB15-S53'], claim_ids: ['AKB15-C61'],
    verification_status: 'official date/ticket access notice crosschecked with next-day contemporary report',
    content_sensitivity: 'public_member_event_metadata_and_access_rules', member_year_counted: true,
    playability: 'research_only; ticket lottery, overseas route, leave, and attendance not implemented', date_precision: 'official schedule 2013-06-24; ticket notice 2013-08-10; performance 2013-08-27',
    scope_note: 'Count the two-venue farewell sequence once for 2013 topic coverage. The dated ticket categories can inform a future conditional route but do not establish player eligibility or a winning result.',
  },
];
candidateAdditions.forEach((row) => upsert(memberEvents, row));

const itano = staged.find((row) => row.id === 'akb-person:58aae5951bd8' && row.cohort === '1期');
if (!itano) throw new Error('Could not find the staged 1期 板野友美 record');
itano.source_ids = [...new Set([...(itano.source_ids ?? []), 'AKB15-S47', 'AKB15-S48', 'AKB15-S53'])];
itano.joined_at = null;
itano.last_enrolled_at = '2013-08-27';
itano.last_enrolled_original = '2013年8月27日';
itano.departure_type = 'graduation';
itano.valid_from = '2005-12-08';
itano.valid_to = '2013-08-27';
itano.activity_started_at = '2005-12-08';
itano.membership_intervals_verified = [{
  valid_from: '2005-12-08',
  first_public_activity_at: '2005-12-08',
  valid_to: '2013-08-27',
  last_theater_graduation_performance_at: '2013-08-27',
  interval_type: 'contemporary report of first theater appearance through official scheduled and contemporary-reported final theater performance',
  formal_join_date_status: 'unknown; reported 1期 membership and first public stage do not establish audition, contract, or administrative accession date',
  source_ids: ['AKB15-S47', 'AKB15-S48', 'AKB15-S53'],
  verification_status: 'contemporary_first_stage_and_final_report_crosschecked_with_official_final_date_schedule',
  contemporaneous_full_interval_disclosure_date: null,
}];
itano.membership_years_verified = Array.from({ length: 9 }, (_, index) => 2005 + index);
itano.verification_status = 'contemporary_report_confirms_1ki_first_public_theater_performance_2005-12-08_and_2013-08-27_final_performance_crosschecked_with_official_notice; formal_join_day_unknown';
itano.visible_from = null;
itano.next_action = 'research 2–3 distinct public topics for each verified year; the 2007 BINGO events and 2013 graduation arc are sourced; all other years remain open, and formal accession/public-disclosure dates need separate verification';

write(`${base}/sources.json`, sources);
write(`${base}/claims.json`, claims);
write(`${base}/events.json`, events);
write(`${base}/member-events.json`, memberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', staged);
console.log(JSON.stringify({
  added_source_ids: sourceAdditions.map((row) => row.id),
  added_claim_ids: claimAdditions.map((row) => row.id),
  group_events_upserted: groupEventAdditions.map((row) => row.id),
  member_events_upserted: candidateAdditions.map((row) => row.id),
  member_years: { '板野友美': itano.membership_years_verified.length },
  formal_join_date_remains_unknown: itano.joined_at === null,
  farewell_sequence_counted_as_one_annual_topic: true,
}, null, 2));
