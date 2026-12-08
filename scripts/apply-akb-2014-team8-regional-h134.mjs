import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');

const newSources = [
  {
    id: 'AKB15-S769',
    title: 'AKB48官方：AKB48 × TOYOTA Team 8企劃及都道府縣招募規則',
    url: 'https://www.akb48.co.jp/news/detailpage/14363',
    published_at: '2014-01-23',
    publication_date_status: 'Official notice is dated January 23, 2014 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_recruitment_notice_directly_opened',
    observed_via: 'Directly opened the AKB48 official announcement. It calls Team 8 the fifth team, states the 「会いに行くアイドル」 concept and Toyota support, and gives eligibility: women aged 12–20, not affiliated with an agency, elementary-school students excluded, application from the applicant’s resident prefecture, and an expectation of daily attendance at a Tokyo-area lesson site after passing. It does not report applicant totals, accepted names, or formal membership effective dates.',
    content_sensitivity: 'public_recruitment_eligibility; no applicant identity inferred',
    claims: ['AKB15-C761'],
  },
  {
    id: 'AKB15-S770',
    title: 'AKB48 Team 8官方：47名成員於Mega Web初披露及總選參選資格',
    url: 'https://www.akb48team8.jp/news/list/20140403-01.php',
    published_at: '2014-04-03',
    publication_date_status: 'Official Team 8 activity report is dated April 3, 2014 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_team8_reveal_report_directly_opened',
    observed_via: 'Directly opened the official Team 8 report. It says the new team members were announced at Mega Web in Koto, Tokyo, as their first public introduction; all 47 were eligible to stand in the June sixth AKB48 election. The page does not list all names in its text or establish that every member ran or received votes.',
    content_sensitivity: 'public_team_announcement_and_election_eligibility',
    claims: ['AKB15-C762'],
  },
  {
    id: 'AKB15-S771',
    title: 'AKB48 Team 8官方：「会いに行く」首輪四縣活動公告',
    url: 'https://www.akb48team8.jp/news/list/event/20140501-01.php',
    published_at: '2014-05-01',
    publication_date_status: 'Official Team 8 event notice is dated May 1, 2014 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_regional_event_schedule_directly_opened',
    observed_via: 'The official notice schedules the first four regional event locations: Kumamoto May 10–11, Tokushima May 17–18, Shizuoka May 24–25, and Nagano May 31–June 1. It calls the events free-entry and lists 16 Kumamoto participants; other participant lists were initially pending. It warns that performance times could change and that named participants might not appear.',
    content_sensitivity: 'public_group_event_schedule; planned cast is not completion evidence',
    claims: ['AKB15-C763'],
  },
  {
    id: 'AKB15-S772',
    title: 'AKB48 Team 8官方：德島「春のあすたむ祭り」出演預定名單',
    url: 'https://www.akb48team8.jp/news/list/20140512-01.php',
    published_at: '2014-05-12',
    publication_date_status: 'Official Team 8 event notice is dated May 12, 2014 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_regional_cast_schedule_directly_opened',
    observed_via: 'The official notice names the planned Team 8 members and stage times for May 17–18 at Astellum Tokushima. It confirms the event was free-entry and warns that scheduled appearances could change or members could be absent; this notice alone does not verify completion.',
    content_sensitivity: 'public_event_schedule_only; no individual attendance inferred',
    claims: ['AKB15-C763'],
  },
  {
    id: 'AKB15-S773',
    title: 'AKB48 Team 8官方：靜岡EcoPa活動出演預定名單',
    url: 'https://www.akb48team8.jp/news/list/20140519-01.php',
    published_at: '2014-05-19',
    publication_date_status: 'Official Team 8 event notice is dated May 19, 2014 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_regional_cast_schedule_directly_opened',
    observed_via: 'The official notice gives the planned members, multiple stage slots and free-entry status for the May 24–25 Shizuoka EcoPa food festival. It identifies one member as planned for May 25 only and warns that performance time or participation could change; it does not confirm the final performed cast.',
    content_sensitivity: 'public_event_schedule_only; no individual attendance inferred',
    claims: ['AKB15-C763'],
  },
  {
    id: 'AKB15-S774',
    title: 'AKB48 Team 8官方：長野「信州夢街道フェスタ」出演預定名單',
    url: 'https://www.akb48team8.jp/news/list/20140529-01.php',
    published_at: '2014-05-29',
    publication_date_status: 'Official Team 8 event notice is dated May 29, 2014 and was directly opened through the official site search result.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_regional_cast_schedule_directly_opened',
    observed_via: 'The official notice names 15 planned participants for May 31–June 1 at Yamabiko Dome in Nagano, gives performance slots and free entry, and says one planned participant was changed before the event. It also warns that participation could change; the announcement is not by itself a post-event completion report.',
    content_sensitivity: 'public_event_schedule_only; lineup change preserved without inventing the reason',
    claims: ['AKB15-C763'],
  },
  {
    id: 'AKB15-S775',
    title: 'AKB48官方：Team 8地方活動起點與三劇場出張公演排程',
    url: 'https://www.akb48.co.jp/news/detailpage/16969',
    published_at: '2014-07-16',
    publication_date_status: 'Official notice is dated July 16, 2014 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_retrospective_and_future_schedule_directly_opened',
    observed_via: 'The AKB48 official notice retrospectively says Team 8 began its 「会いに行く」 activities with the May 10 Kumamoto event. It schedules August performances at AKB48 Theater, SKE48 Theater and HKT48 Theater, while saying performance times and members would be announced later. The first regional stop is corroborated here; this page does not prove completion of all four May/June events or of the future theater dates.',
    content_sensitivity: 'public_group_activity_and_future_theater_schedule',
    claims: ['AKB15-C764'],
  },
  {
    id: 'AKB15-S776',
    title: 'AKB48 Team 8官方：三劇場公演出道完成回顧及逐場名單',
    url: 'https://www.akb48team8.jp/report/list/20140819-01.php',
    published_at: '2014-08-19',
    publication_date_status: 'Official Team 8 report is dated August 19, 2014 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_post_event_group_report_directly_opened',
    observed_via: 'The official retrospective confirms Team 8 theater debuts at AKB48, SKE48 and HKT48 theaters beginning August 5, gives a 「PARTYが始まるよ」 setlist and later team songs, and publishes cast lists by date and theater. It reports the group’s account of the performances; no individual player attendance or complete audience count is inferred.',
    content_sensitivity: 'public_group_stage_report; member quotations remain attributed and are not reused as player dialogue',
    claims: ['AKB15-C765'],
  },
  {
    id: 'AKB15-S777',
    title: 'AKB48 Team 8官方：幕張メッセ夏祭り舞台、原創曲與特技活動',
    url: 'https://www.akb48team8.jp/report/kanto/20140813-01.php',
    published_at: '2014-08-13',
    publication_date_status: 'Official Team 8 report is dated August 13, 2014 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_completed_event_report_directly_opened',
    observed_via: 'The official recap confirms Team 8’s participation in the August 8–10 Makuhari Messe summer festival. It reports 45 members on the August 8 group stage, first live festival performance of 「47の素敵な街へ」, later skill/music segments and a Team 8 member winning the group’s 「妹-1グランプリ」. Two absences are attributed to health and school; no diagnosis or private explanation is added. This report is not an exhaustive three-day audience/cast record.',
    content_sensitivity: 'public_group_event_with_minimal_health_context; no health diagnosis or penalty mechanic',
    claims: ['AKB15-C766'],
  },
  {
    id: 'AKB15-S778',
    title: 'AKB48官方：服部有菜作為岐阜縣代表首次公開及表演',
    url: 'https://www.akb48.co.jp/news/detailpage/17101',
    published_at: '2014-07-27',
    publication_date_status: 'Official notice is dated July 27, 2014 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_member_introduction_and_debut_notice_directly_opened',
    observed_via: 'The AKB48 official notice introduces 服部有菜 as the new Gifu prefecture representative, states she gave her first performance and self-introduction at the July 27 TBC Summer Festival in Sendai, and says Team 8 would continue with all 47 prefectural representatives. It does not state the previous representative’s departure date/reason or Hattori’s formal accession date.',
    content_sensitivity: 'public_member_activity_metadata; prior member transition details not inferred',
    claims: ['AKB15-C767'],
  },
  {
    id: 'AKB15-S779',
    title: 'AKB48 Team 8官方：山本亜依參與《ミライ☆モンスター》地方導覽',
    url: 'https://www.akb48team8.jp/report/chubu/20140814-01.php',
    published_at: '2014-08-14',
    publication_date_status: 'Official Team 8 report is dated August 14, 2014 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_member_program_report_directly_opened',
    observed_via: 'The official report says the August 10 「ミライ☆モンスター」 episode featured Team 8 Mie representative 山本亜依 as a local navigator. It describes the episode’s sports subject and local food segment. The report states the show’s regular Sunday time but does not establish every prefecture’s carriage, a streaming route or any particular fan’s viewing.',
    content_sensitivity: 'public_member_broadcast_appearance; no audience reach or private personality inferred',
    claims: ['AKB15-C768'],
  },
  {
    id: 'AKB15-S780',
    title: 'AKB48官方：Team 8首輪全國巡演地點及日期',
    url: 'https://www.akb48.co.jp/news/detailpage/18507',
    published_at: '2014-11-02',
    publication_date_status: 'Official notice is dated November 2, 2014 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_tour_announcement_directly_opened',
    observed_via: 'The official notice says the tour was announced at the October 25 Nagoya event, names the 「47の素敵な街へ」 tour and lists five announced prefecture/city stops through March 1, 2015. Later dates were still expected. This is a schedule announcement, not proof that each planned show took place.',
    content_sensitivity: 'public_tour_schedule; completion and individual attendance not inferred',
    claims: ['AKB15-C769'],
  },
  {
    id: 'AKB15-S781',
    title: 'AKB48官方：Team 8首批全國巡演售票、會員先行及拍攝規則',
    url: 'https://www.akb48.co.jp/news/detailpage/18898',
    published_at: '2014-11-27',
    publication_date_status: 'Official notice is dated November 27, 2014 and was directly opened.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_tour_ticket_notice_directly_opened',
    observed_via: 'The official notice opens sales for the first four announced shows (Ishikawa, two Nagasaki shows, and Yamanashi), lists 3,800 yen designated/family seats, AKB48 Mobile and Hashira no Kai presale dates, result timing and lottery when applications exceed supply. It also describes a planned phone-camera-only section and bans camera/DSLR carriage in the venue. These rules are for the stated presale and venues; general-sale eligibility, the remaining planned shows, final results, travel costs and attendee behavior are outside this source.',
    content_sensitivity: 'public_ticket_and_venue_rules; no purchase or attendance inferred',
    claims: ['AKB15-C770'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C761',
    claim: 'AKB48於2014-01-23宣布第五隊Team 8及Toyota支援的「会いに行くアイドル」企劃，招募條件為12至20歲、未屬經紀公司的女性（小學生不可）；申請按居住都道府縣提交，合格後預期日常到東京都內練習。公告沒有申請總數、錄取結果或正式加入日期。',
    source_ids: ['AKB15-S769'],
    event_date: '2014-01-23',
    known_since: '2014-01-23',
    date_precision: 'Official project/recruitment notice date is clear; applicant and membership outcomes are not in the notice.',
    verification_status: 'official_recruitment_conditions_directly_opened; outcomes not inferred',
    scope: 'Use regional origin and Tokyo training as documented cohort context; do not infer an applicant’s personal result, family resources, commute or continuous membership period.',
  },
  {
    id: 'AKB15-C762',
    claim: 'AKB48 Team 8官方記錄2014-04-03於東京都江東區Mega Web首次公開47名成員，並宣布全員可參加6月第六回選拔總選舉。這不證明每人參選、投票或被個別玩家認識。',
    source_ids: ['AKB15-S770'],
    event_date: '2014-04-03',
    known_since: '2014-04-03',
    date_precision: 'Official Team 8 report gives the first reveal date and venue.',
    verification_status: 'official_first_public_reveal_and_eligibility_report_directly_opened',
    scope: 'Treat this as one group introduction and a newly opened election pathway, not 47 individually recorded fan stories.',
  },
  {
    id: 'AKB15-C763',
    claim: 'Team 8官方於2014-05-01安排熊本、德島、靜岡、長野四縣的首輪地方活動，公告入場免費，並分別在後續通知公布德島、靜岡及長野的預定出演名單。公告時間和成員名單仍屬排程，只有熊本5月10日作為活動起點獲官方7月回顧確認。',
    source_ids: ['AKB15-S771', 'AKB15-S772', 'AKB15-S773', 'AKB15-S774', 'AKB15-S775'],
    event_date: '2014-05-10/2014-06-01',
    known_since: '2014-05-01',
    date_precision: 'The four event windows and later cast notices are dated; only the Kumamoto May 10 start is later directly confirmed in this batch.',
    verification_status: 'official_free_event_schedules; Kumamoto start retrospectively confirmed; three other completions not cross-verified',
    scope: 'Represent local discovery and free entry as opportunities; do not claim all four events completed, the scheduled cast was final, or a player attended.',
  },
  {
    id: 'AKB15-C764',
    claim: 'AKB48官方2014-07-16回顧稱Team 8以5月10日熊本活動開始地方巡迴，並公布8月AKB48、SKE48及HKT48劇場出張的預定日期；當時出演名單與開演時間尚待另行公布。',
    source_ids: ['AKB15-S775'],
    event_date: '2014-05-10',
    known_since: '2014-07-16',
    date_precision: 'The July notice retrospectively identifies the May 10 first local stop and separately schedules August theater performances.',
    verification_status: 'official_retrospective_start_and_future_theater_schedule',
    scope: 'Separate the confirmed regional start from the future theater schedule and from later completed performance evidence.',
  },
  {
    id: 'AKB15-C765',
    claim: 'Team 8官方2014-08-19確認公演出道由8月5日開始，於AKB48、SKE48及HKT48劇場演出，並列出多日各館的出演名單；報告記載「PARTYが始まるよ」及其後加入的「47の素敵な街へ」等表演內容。這是團體完成報告，不代表每名成員每場都出演或玩家能入場。',
    source_ids: ['AKB15-S776'],
    event_date: '2014-08-05/2014-08-15',
    known_since: '2014-08-19',
    date_precision: 'Official retrospective dated August 19 explicitly confirms performances beginning August 5 and gives date/theater cast lists.',
    verification_status: 'official_post_event_group_report; no player access or attendance inferred',
    scope: 'Use the three theater networks as regional exposure points; do not assume a complete 47-member presence at each venue or a guaranteed ticket/stream route.',
  },
  {
    id: 'AKB15-C766',
    claim: 'Team 8官方2014-08-13回顧確認8月8日至10日參與幕張メッセ夏祭り，並記錄8月8日團體舞台有45名成員、現場首次演出「47の素敵な街へ」、之後有特技／樂器等節目。官方把另外兩名未參與者的原因概括為健康和學業；不延伸病情、私人感受或全日完整名單。',
    source_ids: ['AKB15-S777'],
    event_date: '2014-08-08/2014-08-10',
    known_since: '2014-08-13',
    date_precision: 'The report dates the three-day event and names the August 8 group-stage count and first live song performance.',
    verification_status: 'official_completed_event_recap; limited attendance/cast scope',
    scope: 'A festival skills stage can be one group topic; do not turn absence reasons into penalties, jokes, or individual personality facts.',
  },
  {
    id: 'AKB15-C767',
    claim: 'AKB48官方2014-07-27宣布服部有菜作為新岐阜縣代表首次公開，並在同日仙台TBC夏祭り首次表演及自我介紹；公告稱Team 8恢復由47個都道府縣代表共47人活動。它只核實服部在該日的公開活動，不證明正式加入／前任離隊的有效日期或原因。',
    source_ids: ['AKB15-S778'],
    event_date: '2014-07-27',
    known_since: '2014-07-27',
    date_precision: 'Official notice gives the reveal and first-performance date.',
    verification_status: 'official_named_public_debut_and_prefectural_representative_notice; date-specific presence only',
    scope: 'Add one source-supported 2014 public activity slice to the existing unified Team 8 identity; leave all formal and continuous membership dates unchanged.',
  },
  {
    id: 'AKB15-C768',
    claim: 'Team 8官方2014-08-14報告記錄山本亜依參與8月10日播出的《ミライ☆モンスター》，以三重縣代表擔任地方導覽。這是具名公開節目工作；報告沒有證明所有地區都能收看、存在網路回看或任何玩家實際觀看。',
    source_ids: ['AKB15-S779'],
    event_date: '2014-08-10',
    known_since: '2014-08-14',
    date_precision: 'The follow-up is dated August 14 and explicitly names the broadcast date as August 10.',
    verification_status: 'official_named_broadcast_appearance; geographic distribution unknown',
    scope: 'Count as one date-limited public work topic for 山本亜依; do not convert editorial praise into a fixed personality or audience consensus.',
  },
  {
    id: 'AKB15-C769',
    claim: 'AKB48官方2014-11-02公告回述Team 8單獨全國巡演在10月25日名古屋活動公布，列出石川小松、長崎、山梨甲府、鳥取倉吉、北海道旭川等預定地點與日期，並表示其後仍會追加安排。公告日期和演出日期不同，不能當作所有場次已完成。',
    source_ids: ['AKB15-S780'],
    event_date: '2014-10-25/2015-03-01',
    known_since: '2014-11-02',
    date_precision: 'The official November 2 notice says the tour was revealed at a Nagoya event on October 25 and lists future scheduled dates.',
    verification_status: 'official_tour_announcement_and_future_schedule',
    scope: 'Use the itinerary as an application/travel opportunity; do not infer final shows, attendee totals, or a player’s home region.',
  },
  {
    id: 'AKB15-C770',
    claim: 'AKB48官方2014-11-27為首批四場Team 8全國巡演公布先行申請：石川一場、長崎兩場、山梨一場；指定席及家庭席均3,800円，AKB48 Mobile與二本柱の会會員在11月28日至12月2日申請、12月4日公布結果，申請過多時以抽選決定。拍攝僅為預定手機拍攝區，單眼及數位相機不得攜入；這不是其餘場次或一般售票的完整規則。',
    source_ids: ['AKB15-S781'],
    event_date: '2014-11-27',
    known_since: '2014-11-27',
    date_precision: 'Official notice provides the issue date, application window, result date, seat prices and four-show scope.',
    verification_status: 'official_first_wave_presale_rules_directly_opened; general sale and later shows outside scope',
    scope: 'Model qualified application, lottery uncertainty, leave, travel and budget separately. Do not imply application, purchase, lottery success or attendance.',
  },
];

const newEvents = [
  {
    id: 'akb-2014-team8-project-and-prefecture-audition', generation: null,
    group_relation: 'AKB48 × TOYOTA Team 8企劃公布及按居住都道府縣招募。',
    member_ids: [], member_names_ja: [], event_date: '2014-01-23', known_since: '2014-01-23',
    kind: 'official_team8_project_and_prefecture_audition_notice', source_ids: ['AKB15-S769'], claim_ids: ['AKB15-C761'],
    verification_status: 'Official recruitment announcement; acceptance outcomes and member accession dates not established.',
    actual_attendance: 'This is a recruitment/project announcement, not evidence of any applicant or player passing an audition.',
    playability: 'research_only; regional identity, family, school and Tokyo training constraints may shape a fictional applicant, but the player may also be a later fan or never encounter the project',
    scope_note: 'Do not invent applicant totals, selection rates, identities, individual family resources or continuous member intervals.',
    related_event_ids: ['akb-2014-team8-first-public-reveal'],
  },
  {
    id: 'akb-2014-team8-first-public-reveal', generation: null,
    group_relation: 'Team 8於Mega Web首次公開47名成員，並開放全員參加第六回總選舉的資格。',
    member_ids: [], member_names_ja: [], event_date: '2014-04-03', known_since: '2014-04-03',
    kind: 'official_team8_first_public_introduction', source_ids: ['AKB15-S770'], claim_ids: ['AKB15-C762'],
    verification_status: 'Official reveal report; full text does not enumerate all 47 names or prove individual election candidacy.',
    actual_attendance: 'The official report confirms the event and eligibility announcement. It does not record a player or all members’ subsequent election activity.',
    playability: 'research_only; a player may notice the new team through news, a local fan discussion, or much later, and may follow the election path or ignore it',
    scope_note: 'Keep group reveal, individual candidacy, vote and player awareness as distinct facts.',
    related_event_ids: ['akb-2014-team8-first-four-prefecture-event-route'],
  },
  {
    id: 'akb-2014-team8-first-four-prefecture-event-route', generation: null,
    group_relation: 'Team 8安排熊本、德島、靜岡、長野四縣免費地方活動，作為「会いに行く」首輪巡迴。',
    member_ids: [], member_names_ja: [], event_date: '2014-05-10/2014-06-01', known_since: '2014-05-01',
    kind: 'announced_free_four_prefecture_regional_activity_route',
    source_ids: ['AKB15-S771', 'AKB15-S772', 'AKB15-S773', 'AKB15-S774', 'AKB15-S775'], claim_ids: ['AKB15-C763', 'AKB15-C764'],
    verification_status: 'Official schedule and participant notices; May 10 Kumamoto start later confirmed; completion of other three locations not cross-verified here.',
    actual_attendance: 'The four event windows and free-entry conditions are documented. The official July retrospective confirms Kumamoto as the starting event; no source in this batch confirms each other stop’s final cast or individual attendance.',
    playability: 'research_only; nearby players may consider a free local event, while transport, schedule, family permission and interest remain individual; distant players may follow a later report or miss it',
    scope_note: 'Do not treat scheduled rosters as final performed rosters or the free gate as zero travel cost.',
    related_event_ids: ['akb-2014-team8-theater-debut-route'],
  },
  {
    id: 'akb-2014-team8-theater-debut-route', generation: null,
    group_relation: 'Team 8完成AKB48、SKE48及HKT48劇場出張公演出道。',
    member_ids: [], member_names_ja: [], event_date: '2014-08-05/2014-08-15', known_since: '2014-07-16',
    kind: 'team8_three_theater_debut_and_regional_outreach', source_ids: ['AKB15-S775', 'AKB15-S776'], claim_ids: ['AKB15-C764', 'AKB15-C765'],
    verification_status: 'July announcement is schedule-only; August official retrospective confirms the three-theater debut and publishes dated casts.',
    actual_attendance: 'The official retrospective confirms Team 8 performed at all three theater locations beginning August 5. It does not confirm that each of the 47 members appeared at each theater, or that a player obtained a ticket or watched a stream.',
    playability: 'research_only; local proximity, summer school schedule, work shifts, ticket eligibility and later official reports can create different paths; non-attendance is valid',
    scope_note: 'Use the reported show as a shared group topic. Do not fabricate an all-member cast, lottery probability or remote-stream access.',
    related_event_ids: ['akb-2014-team8-summer-festival-stage'],
  },
  {
    id: 'akb-2014-team8-hattori-gifu-representative-debut', generation: null,
    group_relation: '服部有菜首次以岐阜縣代表公開，並於仙台TBC夏祭り完成首次表演與自我介紹。',
    member_ids: ['akb-person:d503ffec3a49'], member_names_ja: ['服部有菜'], event_date: '2014-07-27', known_since: '2014-07-27',
    kind: 'official_new_gifu_representative_first_performance', source_ids: ['AKB15-S778'], claim_ids: ['AKB15-C767'],
    verification_status: 'Official named first-performance report; supports date-specific activity only.',
    actual_attendance: 'The official notice confirms Hattori’s public introduction and first performance; it does not state formal accession effective date or previous representative’s departure details.',
    playability: 'research_only; one dated public member topic is available; player choice to notice, follow another member, wait or ignore remains open',
    scope_note: 'Do not infer the previous Gifu member’s departure date or reason, nor any personal bond with a player.',
    related_event_ids: ['akb-2014-team8-summer-festival-stage'],
  },
  {
    id: 'akb-2014-team8-summer-festival-stage', generation: null,
    group_relation: 'Team 8參加幕張メッセ夏祭り，展示原創曲與跨區域成員的多種舞台企劃。',
    member_ids: [], member_names_ja: [], event_date: '2014-08-08/2014-08-10', known_since: '2014-08-13',
    kind: 'completed_team8_summer_festival_performance_and_skills_showcase', source_ids: ['AKB15-S777'], claim_ids: ['AKB15-C766'],
    verification_status: 'Official post-event group report; August 8 stage count is 45, not a full three-day cast.',
    actual_attendance: 'The group report records the festival and stage program, including a live performance of 「47の素敵な街へ」. It does not provide player attendance or a complete all-days roster.',
    playability: 'research_only; a player may discover the original song, a regional skill stage, or only the event recap; no one must attend or perform a fan challenge',
    scope_note: 'Do not use health or school absences as a penalty, tragedy scene or collectible condition.',
    related_event_ids: ['akb-2014-team8-theater-debut-route'],
  },
  {
    id: 'akb-2014-team8-mirai-monster-yamamoto-ai', generation: null,
    group_relation: '山本亜依以三重縣代表身分參與《ミライ☆モンスター》地方導覽節目。',
    member_ids: ['akb-person:ce748ea27821'], member_names_ja: ['山本亜依'], event_date: '2014-08-10', known_since: '2014-08-14',
    kind: 'official_named_local_tv_navigator_appearance', source_ids: ['AKB15-S779'], claim_ids: ['AKB15-C768'],
    verification_status: 'Official report dated August 14 confirms the August 10 episode and named member appearance.',
    actual_attendance: 'The report documents a broadcast appearance, not an individual viewer or universal regional signal reach.',
    playability: 'research_only; hometown media may be encountered live, through a later report, or not at all depending on the player’s location and media access',
    scope_note: 'Do not generalize editorial commentary into a fixed personality or claim that all Team 8 members appeared in this episode.',
    related_event_ids: ['akb-2014-team8-summer-festival-stage'],
  },
  {
    id: 'akb-2014-team8-first-national-tour-announced', generation: null,
    group_relation: 'Team 8單獨全國巡演「47の素敵な街へ」公布，先列五個縣市及後續路線。',
    member_ids: [], member_names_ja: [], event_date: '2014-11-02', known_since: '2014-11-02',
    kind: 'official_first_national_tour_schedule_announcement', source_ids: ['AKB15-S780'], claim_ids: ['AKB15-C769'],
    verification_status: 'Official tour announcement; dates after March 1, 2015 remained pending in the notice.',
    actual_attendance: 'The notice lists future performance dates and cities; no completed show or player ticket is established.',
    playability: 'research_only; date, city and leave schedule may make a local or distant stop feasible; the player may wait for the ticket rules or skip the tour',
    scope_note: 'Announcement is not completion, and the itinerary is not a full historical tour count.',
    related_event_ids: ['akb-2014-team8-first-tour-ticket-window'],
  },
  {
    id: 'akb-2014-team8-first-tour-ticket-window', generation: null,
    group_relation: '首批四場巡演先行申請公開指定席價格、會員資格、抽選日及拍攝限制。',
    member_ids: [], member_names_ja: [], event_date: '2014-11-27', known_since: '2014-11-27',
    kind: 'official_first_tour_presale_and_lottery_rules', source_ids: ['AKB15-S781'], claim_ids: ['AKB15-C770'],
    verification_status: 'Official presale notice for the first four shows only; general sale and later dates are outside scope.',
    actual_attendance: 'The notice gives prices and member-presale rules but does not establish application count, lottery result, general-sale terms or attendance.',
    playability: 'research_only; qualified player may apply for one of the stated dates, compare time/budget tradeoffs, wait for later access or opt out; oversubscribed applications are a lottery, not a probability claim',
    scope_note: 'Do not invent ticket success, travel/hotel prices, a universal camera policy or general-sale eligibility.',
    related_event_ids: ['akb-2014-team8-first-national-tour-announced'],
  },
];

const newMemberEvents = [
  {
    id: 'akb15-member-h134-hattori-yuna-gifu-debut-2014-07-27', generation: null, cohort: 'チーム8',
    member_id: 'akb-person:d503ffec3a49', member_name_ja: '服部有菜',
    event_date: '2014-07-27', announcement_date: '2014-07-27', known_since: '2014-07-27',
    kind: 'official_new_gifu_representative_first_performance', topic_group: 'akb_2014_team8_gifu_representative_debut',
    related_event_id: 'akb-2014-team8-hattori-gifu-representative-debut', source_ids: ['AKB15-S778'], claim_ids: ['AKB15-C767'],
    verification_status: 'Officially names 服部有菜 as new Gifu representative and confirms her first performance/self-introduction that day; date-specific AKB48 activity only, not formal accession or continuous interval.',
    content_sensitivity: 'public_member_career_metadata', member_year_counted: true, research_target_tier: 'other_generation_2_topic_research_reference',
    playability: 'research_only; one shared public-team debut topic, with no invented player-directed member response or private affinity',
    date_precision: 'The official same-day notice gives the public reveal and first performance date.',
    scope_note: 'Do not infer the predecessor’s departure date or reason; retain this as one Hattori 2014 date-specific presence slice.',
  },
  {
    id: 'akb15-member-h134-yamamoto-ai-mirai-monster-2014-08-10', generation: null, cohort: 'チーム8',
    member_id: 'akb-person:ce748ea27821', member_name_ja: '山本亜依',
    event_date: '2014-08-10', announcement_date: '2014-08-14', known_since: '2014-08-14',
    kind: 'official_local_tv_program_navigator_segment', topic_group: 'akb_2014_team8_mirai_monster_regional_navigator',
    related_event_id: 'akb-2014-team8-mirai-monster-yamamoto-ai', source_ids: ['AKB15-S779'], claim_ids: ['AKB15-C768'],
    verification_status: 'Official Team 8 report names 山本亜依 in the August 10 broadcast; public work topic only, with audience reach and player viewing unknown.',
    content_sensitivity: 'public_member_broadcast_work_metadata', member_year_counted: true, research_target_tier: 'other_generation_2_topic_research_reference',
    playability: 'research_only; exposure can depend on region and media access, and the player may notice later or never watch',
    date_precision: 'The August 14 official follow-up names the August 10 broadcast date.',
    scope_note: 'Count one program role only; do not generalize regional broadcast reach or editorial descriptions into private personality.',
  },
];

const addActivityPresence = (name, sourceId, date, summary) => {
  const person = stagedMembers.find((row) => row.name_ja === name);
  if (!person) throw new Error(`Missing canonical staged Team 8 identity for ${name}`);
  person.source_ids = [...new Set([...(person.source_ids ?? []), sourceId])];
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), Number(date.slice(0, 4))])].sort((a, b) => a - b);
  person.membership_intervals_verified = [...new Map([
    ...(person.membership_intervals_verified ?? []),
    {
      valid_from: null,
      valid_to: null,
      activity_presence_at: date,
      interval_type: 'date-specific official public AKB48 Team 8 activity presence; no formal accession or continuous membership inferred',
      source_ids: [sourceId],
      verification_status: summary,
      scope: 'The dated public activity proves presence in this year only; it does not establish formal accession, departure or continuity.',
    },
  ].map((row) => [JSON.stringify(row), row])).values()];
  if (!person.verification_status?.includes(summary)) {
    person.verification_status = `${person.verification_status ?? 'staged_secondary_requires_interval_review'}; ${summary}`;
  }
};

const nextSources = upsert(sources, newSources);
const nextClaims = upsert(claims, newClaims);
const nextEvents = upsert(events, newEvents);
const nextMemberEvents = upsert(memberEvents, newMemberEvents);

addActivityPresence('服部有菜', 'AKB15-S778', '2014-07-27', 'H134 official same-day notice confirms public introduction and first performance on 2014-07-27; no continuous interval inferred');
addActivityPresence('山本亜依', 'AKB15-S779', '2014-08-10', 'H134 official follow-up confirms named TV work in the 2014-08-10 episode; date-specific public work only');

const h134 = {
  id: 'H134',
  subject: '2014年Team 8地域起點：都道府縣招募、地方活動、三劇場出張與全國巡演門檻',
  year_range: '2014–2015',
  claim_ids: newClaims.map((row) => row.id),
  claim_source: `${pack}/claims.json`,
  research_status: 'Thirteen official sources verify the recruitment rules, Mega Web public introduction, four-prefecture free-event schedule, later three-theater debut report, named Hattori Yuna Gifu-representative debut, the Makuhari summer festival, one Yamamoto Ai broadcast segment and the first tour/presale notices. Scheduled stops, completed performances, member activity and player access are kept separate. The 47-prefecture membership denominator and full member-year denominator remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '地域玩法須區分官方招募企劃、2014-04-03首次公開、5至6月四縣免費活動公告、官方只確認熊本5月10日為起點、7月劇場排程及8月三館實際公演、8月幕張夏祭り、服部有菜岐阜代表公開／首次演出、山本亜依地方電視工作、10月巡演公布與11月首批會員先行抽選。地方活動其餘三站的完成狀態仍未逐場核實；不得把預定名單當最終出演。只新增服部與山本各一個來源支持的2014日期人年，正式加入／離隊／完整區間不推定。玩家可以免費地方場、只看地方媒體、同學話題、劇場或巡演入口，亦可以因地域、時間、家庭、工作、預算而錯過、延期、略過或晚些才認識；海外及各縣電視收視不假定。巡演首批票價3800円、會員先行及申請抽選保留公告範圍，不造中選率、一般售票規則、交通住宿或個人結果。內容全部research-only，沒有runtime、save、replay或browser實玩證據。',
  evidence: [
    `${pack}/sources.json`,
    `${pack}/claims.json`,
    `${pack}/events.json`,
    `${pack}/member-events.json`,
    'data/research/2026-10-25-member-chronology/staged-members.json',
    'docs/research/akb-2014-team8-regional-launch-h134.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Preserve scheduled-versus-completed boundaries, local reach uncertainty, lottery uncertainty, date-only member presence and the unknown full roster/year denominators.',
};
matrix.rows = [...matrix.rows.filter((row) => row.id !== 'H134'), h134];
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.date = '2026-10-27';

write(`${pack}/sources.json`, nextSources);
write(`${pack}/claims.json`, nextClaims);
write(`${pack}/events.json`, nextEvents);
write(`${pack}/member-events.json`, nextMemberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-h134-apply-summary.json', {
  batch: 'H134',
  sources_added: newSources.length,
  claims_added: newClaims.length,
  group_events_added: newEvents.length,
  member_event_rows_added: newMemberEvents.length,
  newly_dated_members: ['服部有菜', '山本亜依'],
  matrix_rows: matrix.counts.rows,
  matrix_checks: matrix.counts.checks,
  matrix_gaps: matrix.counts.gap,
  research_only: true,
});

console.log(JSON.stringify({ batch: 'H134', sources: nextSources.length, claims: nextClaims.length, group_events: nextEvents.length, member_events: nextMemberEvents.length, matrix: matrix.counts }));
