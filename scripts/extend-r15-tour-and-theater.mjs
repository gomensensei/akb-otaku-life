import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const load = (name) => JSON.parse(readFileSync(resolve(root, base + name), 'utf8'));
const save = (name, data) => writeFileSync(resolve(root, base + name), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
function appendUnique(rows, additions) {
  const ids = new Set(rows.map((row) => row.id));
  for (const row of additions) if (!ids.has(row.id)) { rows.push(row); ids.add(row.id); }
  return rows;
}

const sources = load('sources.json');
appendUnique(sources, [
  {
    id: 'AKB15-S19', title: 'ORICON：AKB48劇場通算500回公演同期報道',
    url: 'https://www.oricon.co.jp/news/44934/full/', published_at: '2007-05-25',
    publication_date_status: 'article page shows publication 2007-05-25 and a later update 2015-03-04',
    retrieved_at: '2026-10-25', source_level: 'B_contemporary_trade_press',
    observed_via: 'article body opened and reviewed; identifies the 2007-05-20 night show as the 500th and describes the red-white manju and café-area high-touch as reported event details',
    claims: ['The 2007-05-20 night performance was the theater total 500th; ORICON reported that attendees inside received 紅白饅頭 and fans in the adjoining café also received a surprise high-touch. This does not establish universal access or the player’s presence.'],
  },
  {
    id: 'AKB15-S20', title: 'Sony Music：2007年初巡演東京公演DVD產品檔案',
    url: 'https://www.sonymusic.co.jp/artist/Akb48/discography/buy/DFBL-7102', published_at: null,
    publication_date_status: 'official product record lists DVD release date 2007-07-18; page posting date not established',
    retrieved_at: '2026-10-25', source_level: 'A_label_product_archive',
    observed_via: 'Sony Music product page opened and reviewed; it identifies the first tour, four venues/six performances, a Tokyo performance recording, and a road movie between venues; the page frames the tour as beginning 2007-03-09',
    claims: ['The tour DVD was released 2007-07-18 and includes Tokyo concert footage plus a road movie between venues; Sony’s product text describes four venues and six performances beginning 2007-03-09.'],
  },
  {
    id: 'AKB15-S21', title: '音楽ナタリー：2007年初全國巡演東京開幕同期報道',
    url: 'https://natalie.mu/music/news/676', published_at: '2007-03-12',
    publication_date_status: 'article page shows publication 2007-03-12 18:32',
    retrieved_at: '2026-10-25', source_level: 'B_contemporary_music_press',
    observed_via: 'article body opened and reviewed; it reports the first Tokyo performance took place 2007-03-10 at 東京厚生年金会館',
    claims: ['The first Tokyo concert in the 2007 tour took place 2007-03-10; this is the concert date, while Sony’s later product text uses 2007-03-09 as the tour start. Preserve this date-framing discrepancy.'],
  },
]);
const chronology = sources.find((row) => row.id === 'AKB15-S01');
chronology.claims = [...new Set([...(chronology.claims ?? []), '2007年初巡演與劇場通算500回的Chronicle索引摘錄；巡演首日表述由同期報道及唱片公司產品頁另作交叉核對'])];
save('sources.json', sources);

const claims = load('claims.json');
appendUnique(claims, [
  {
    id: 'AKB15-C29',
    claim: 'AKB48於2007年舉行首次全國巡演，Chronicle索引記錄3月10日東京站、3月17日愛知、3月18日福岡及3月31日至4月1日大阪；同期音樂Natalie報道東京首場於3月10日舉行。Sony Music後來的DVD頁則以3月9日為巡演開始表述，故不把兩種日期口徑合併。',
    source_ids: ['AKB15-S01', 'AKB15-S20', 'AKB15-S21'], event_date: '2007-03-10/2007-04-01', known_since: '2007-03-12',
    date_precision: 'contemporary report establishes Tokyo concert on March 10; official retrospective index lists route dates; label product later uses March 9 as tour start',
    verification_status: 'cross_checked_event_dates_with_tour_start_framing_discrepancy',
    scope: 'Four-city touring history is a group-level fact. The runtime encounter occurs after the March 12 article; it does not imply an advance notice, ticket, leave approval, or attendance.',
  },
  {
    id: 'AKB15-C30',
    claim: 'Sony Music的唱片公司產品檔案列出《春のちょっとだけ全国ツアー～まだまだだぜAKB48！～》東京公演DVD於2007-07-18發行，並包含不同會場間的road movie。',
    source_ids: ['AKB15-S20'], event_date: '2007-07-18', known_since: '2007-07-18',
    date_precision: 'day stated in label product archive', verification_status: 'verified_label_product_archive',
    scope: 'A later audiovisual access route for someone who missed the tour; no overseas distribution, rental rights, or player purchase is inferred.',
  },
  {
    id: 'AKB15-C31',
    claim: 'ORICON於2007-05-25報道5月20日夜場為AKB48劇場通算第500回，並描述場內觀眾收到成員交付的紅白饅頭、場外併設咖啡店的粉絲亦有驚喜ハイタッチ。',
    source_ids: ['AKB15-S19'], event_date: '2007-05-20', known_since: '2007-05-25',
    date_precision: 'event date and report publication date are separately stated in the contemporary article',
    verification_status: 'verified_contemporary_report',
    scope: 'Reported details for this milestone only; no universal ticket access, repeat-event rule, or player attendance is established.',
  },
]);
save('claims.json', claims);

const events = load('events.json');
appendUnique(events, [
  {
    id: 'akb-first-nationwide-tour-2007', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2007-03-10/2007-04-01', known_since: '2007-03-12', kind: 'first_nationwide_tour',
    source_ids: ['AKB15-S01', 'AKB15-S20', 'AKB15-S21'],
    verification_status: 'cross_checked_contemporary_tour_opening_and_official_retrospective_route; March_9_start_wording_discrepancy_retained',
    actual_attendance: 'not_assumed', playability: 'optional_history_encounter_candidate_after_first_tour_performance',
    scope_note: 'Tokyo, Aichi, Fukuoka, and Osaka route; contemporary report confirms the 2007-03-10 Tokyo first concert. Sony product page phrases the tour as beginning 2007-03-09. No advance notice, ticket access, leave approval, or attendance is modeled.',
  },
  {
    id: 'akb-theater-five-hundredth-performance-2007', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2007-05-20', known_since: '2007-05-25', kind: 'theater_total_five_hundredth_performance',
    source_ids: ['AKB15-S01', 'AKB15-S19'], verification_status: 'verified_contemporary_trade_press_plus_official_chronicle_index',
    actual_attendance: 'not_assumed', playability: 'optional_history_encounter_candidate_after_contemporary_report',
    scope_note: 'ORICON describes this one night’s in-room red-white manju and café-area high-touch. This is not a general rule for all shows, proof of eligibility, or the player’s attendance.',
  },
  {
    id: 'akb-first-tour-dvd-2007', generation: null, member_ids: [], member_names_ja: [],
    event_date: '2007-07-18', known_since: '2007-07-18', kind: 'first_tour_dvd_release',
    source_ids: ['AKB15-S20'], verification_status: 'verified_label_product_archive',
    actual_attendance: 'not_applicable', playability: 'optional_later_revisit_encounter_candidate',
    scope_note: 'The label page lists a Tokyo performance recording and travel footage. Availability outside Japan, rental status, and player purchase are unknown.',
  },
]);
save('events.json', events);
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, groupEvents: events.length }, null, 2));
