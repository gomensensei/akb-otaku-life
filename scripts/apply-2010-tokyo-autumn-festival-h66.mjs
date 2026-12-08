import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology/staged-members.json';
const discoveriesPath = `${base}/member-discoveries.json`;
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];
const merge = (rows, additions) => [...new Set([...(rows ?? []), ...additions])];

const day1 = {
  'チームA': ['岩佐美咲','多田愛佳','大家志津香','倉持明日香','小嶋陽菜','指原莉乃','篠田麻里子','高城亜樹','高橋みなみ','中田ちさと','仲谷明香','前田敦子','前田亜美','松原夏海'],
  'チームK': ['板野友美','内田眞由美','梅田彩佳','大島優子','菊地あやか','田名部生来','中塚智実','仁藤萌乃','野中美郷','藤江れいな','松井咲子','宮澤佐江','米沢瑠美'],
  'チームB': ['石田晴香','奥真奈美','河西智美','柏木由紀','北原里英','小林香菜','小森美果','佐藤すみれ','佐藤夏希','鈴木まりや','近野莉菜','平嶋夏海','増田有華','宮崎美穂','渡辺麻友'],
};
const day2 = {
  'チームA': [...day1['チームA']],
  'チームK': ['板野友美','内田眞由美','梅田彩佳','大島優子','菊地あやか','田名部生来','中塚智実','仁藤萌乃','野中美郷','藤江れいな','松井咲子','峯岸みなみ','宮澤佐江','米沢瑠美'],
  'チームB': [...day1['チームB']],
};

const sources = [
  {
    id: 'AKB15-S456', title: 'AKB48官方新聞：「東京 秋祭り」活動時程、門票及天候安排',
    url: 'https://www.akb48.co.jp/news/detailpage/5364', published_at: '2010-09-15',
    publication_date_status: 'Official AKB48 notice dated 2010-09-15; the page publishes the two-day schedule, session prices and weather policy.',
    retrieved_at: '2026-10-26', source_level: 'A_official_group_event_announcement',
    observed_via: 'The notice sets a 2010-10-09/10 two-day event at 葛西臨海公園: separate karaoke sessions 11:00–14:00 and concerts 17:00–19:00, with standing/block-designated tickets of ¥3,150 and ¥5,250 respectively. It says rain or shine, with severe weather subject to review, and preschool children cannot enter ticketed sessions. It also advertises festival/food areas accessible without a concert ticket. This is an advance notice, not proof of a player’s ticket, access, travel or attendance.',
    content_sensitivity: 'public_event_schedule_price_weather_and_access_terms', claims: ['AKB15-C442'],
  },
  {
    id: 'AKB15-S457', title: 'AKB48官方活動資訊：「柱の会」先行抽選及申請條件',
    url: 'https://www.akb48.co.jp/news/detailpage/3798', published_at: '2010-09-15',
    publication_date_status: 'Official notice dated 2010-09-15; states the fan-club advance ballot dates and member-card conditions.',
    retrieved_at: '2026-10-26', source_level: 'A_official_ticket_access_notice',
    observed_via: 'For the stated advance ballot, an already-delivered 柱の会 membership card and account number/registered birth date were required; duplicate entries under the same member number would be cancelled. The notice lists four ticketed sessions over October 9–10, venue, fees, no-preschool entry, concert no-reentry, and rain/severe-weather terms. It does not establish general-sale eligibility, ballot odds, a player’s application, or winning.',
    content_sensitivity: 'historical_fan_club_ticket_eligibility_and_event_access', claims: ['AKB15-C442','AKB15-C443'],
  },
  {
    id: 'AKB15-S458', title: 'AKB48官方新聞：東京秋祭り兩日卡拉OK演出名單及售票狀態',
    url: 'https://www.akb48.co.jp/news/detailpage/5326', published_at: '2010-10-04',
    publication_date_status: 'Official notice dated 2010-10-04; publishes the day-specific karaoke participant lists and ticket status.',
    retrieved_at: '2026-10-26', source_level: 'A_official_scheduled_member_roster',
    observed_via: 'The notice lists 42 AKB48 names for October 9 ゆるゆるカラオケ and 43 for October 10 ぐだぐだカラオケ, including team labels and a different Team K list on day two. It reports concert advance tickets sold out, karaoke seats scarce, presales ending October 6, and no day-of ticket sale. Roster disclosure is evidence of a dated planned public appearance, not proof that every named member appeared; it does not imply anyone on the unlisted names was absent from the wider festival.',
    content_sensitivity: 'scheduled_named_member_roster_and_ticket_availability', claims: ['AKB15-C444'],
  },
  {
    id: 'AKB15-S459', title: 'AKB48官方新聞：東京秋祭り周邊價目及免票物販區',
    url: 'https://www.akb48.co.jp/news/detailpage/5313', published_at: '2010-10-08',
    publication_date_status: 'Official notice dated 2010-10-08; describes the planned sales times, products and venue access.',
    retrieved_at: '2026-10-26', source_level: 'A_official_event_merchandise_notice',
    observed_via: 'Lists a ¥3,800 hoodie, ¥800 ticket holder, 47 kinds of 推しタトゥー at ¥500 each, 47 kinds of 推しバッジ at ¥200 each, three kinds of light bracelets at ¥300, and five random photos for ¥1,000. The notice says merchandise/food zones can be used without a live ticket, sales are planned at 葛西臨海公園, and overnight waiting is prohibited. Products and stock were announced; individual purchase, availability on arrival and member interaction are not established.',
    content_sensitivity: 'historical_merchandise_prices_random_goods_and_public_access', claims: ['AKB15-C447'],
  },
  {
    id: 'AKB15-S460', title: 'WEBザテレビジョン同期活動報道：東京秋祭り首日、〈Beginner〉及NMB48公開',
    url: 'https://thetv.jp/news/detail/17673/', published_at: '2010-10-11',
    publication_date_status: 'Contemporaneous event report dated 2010-10-11; describes the October 9 first day and reports two sections at roughly 13,000 attendees each.',
    retrieved_at: '2026-10-26', source_level: 'B_contemporaneous_event_report',
    observed_via: 'Reports day-one karaoke and concert, the first performance of the upcoming single Beginner, SDN48’s GAGAGA, Oshima appearing in the live but not the subsequent press conference, and the surprise presentation of 26 NMB48 first research members. It quotes Takahashi Minami on rain and Maeda Atsuko on six center-specific choreography versions. The report does not give complete stage lineups or prove every scheduled member performed.',
    content_sensitivity: 'public_event_report_and_attributed_member_comments', claims: ['AKB15-C445','AKB15-C446'],
  },
  {
    id: 'AKB15-S461', title: 'MANTANWEB同期報道：東京秋祭り豪雨、〈Beginner〉初披露及NMB48初公開',
    url: 'https://mantan-web.jp/article/20101009dog00m200029000c.html', published_at: '2010-10-09',
    publication_date_status: 'Contemporaneous report dated 2010-10-09 21:32; filed after the day-one event.',
    retrieved_at: '2026-10-26', source_level: 'B_contemporaneous_event_report',
    observed_via: 'Reports about 26,000 total visitors across the day’s two sessions, rain approaching a downpour, Oshima appearing in the live while skipping the press conference, Maeda-center Beginner premiere with six choreography patterns, SDN48 GAGAGA, and the NMB48 first public presentation. It reports 7,256 audition applications and 26 selected first-generation research members; treat those figures as this contemporaneous article’s account, not an independently audited applicant dataset. No player attendance or individual ticket outcome is inferred.',
    content_sensitivity: 'public_live_event_weather_and_attributed_audition_reporting', claims: ['AKB15-C445','AKB15-C446'],
  },
  {
    id: 'AKB15-S462', title: 'AKB48官方新聞：東京秋祭り兩日公演DVD BOX發售及回看方式',
    url: 'https://www.akb48.co.jp/news/detailpage/5080', published_at: '2011-02-04',
    publication_date_status: 'Official notice dated 2011-02-04; states a February 26 release and records the October 9–10, 2010 event.',
    retrieved_at: '2026-10-26', source_level: 'A_official_notice_search_index_direct_page_unavailable',
    observed_via: 'The official AKB48 search-index result exposes the notice title/date and the indexed product description for the DVD box: five discs, the two-day concerts, both karaoke shows and making; ¥15,980 tax-included price, 80-page photo book and five random photos. Direct retrieval of the linked official page returned HTTP 503 during this review, so these product details remain pending direct-page recheck. This is a later catch-up route, not proof of purchase, stock, player access or viewing.',
    content_sensitivity: 'historical_event_recording_product_price_and_random_bonus', claims: ['AKB15-C448'],
  },
];

const claims = [
  {
    id: 'AKB15-C442', claim: 'AKB48官方於2010-09-15公布東京秋祭り在10月9、10日於葛西臨海公園舉行，每日分卡拉OK（11:00–14:00）及演唱會（17:00–19:00）兩節，票價分別為3,150円及5,250円。官方把安排列作雨天照常、惡劣天氣另行檢討，售票節目未就學兒童不可入場；園內物販／飲食活動則宣稱毋須演出門票。這是主辦方公告，不證明個人到場或每項園區服務當日均可用。',
    source_ids: ['AKB15-S456','AKB15-S457'], event_date: '2010-09-15', known_since: '2010-09-15', date_precision: 'The official event and fan-club pages carry the same explicit publication date; actual event was scheduled for October 9–10.', verification_status: 'verified_official_advance_schedule_and_ticket_terms; individual access_and_attendance_unknown',
    scope: 'Use the four separate sessions as choices, with age, school/work leave, ticket price, transport, weather and ability to attend only the free festival zone as conditions. Do not assume a ticket, seat, member contact or attendance.',
  },
  {
    id: 'AKB15-C443', claim: '官方「柱の会」先行抽選要求申請時會員證已送達，並要用會員證號碼及登記生日；同一會員號重複申請會取消。申請期為2010-09-16 10:00至9月18日12:00。這是會員先行的規則，抽選倍率、一般發售詳細條件、玩家會員身份及是否中選均未知。',
    source_ids: ['AKB15-S457'], event_date: '2010-09-16/2010-09-18', known_since: '2010-09-15', date_precision: 'The official notice gives the entry window and advance-ballot requirements.', verification_status: 'verified_official_fan_club_advance_ballot_terms; odds_and_player_outcome_unknown',
    scope: 'The choice can be to apply if already eligible, wait for another sale path, split the weekend, plan later, or stay home; do not model purchase as guaranteed entry.',
  },
  {
    id: 'AKB15-C444', claim: 'AKB48官方2010-10-04公告列出10月9日「ゆるゆるカラオケ大会」42名及10月10日「ぐだぐだカラオケ大会」43名AKB48預定出演者；同頁稱演唱會預售已售罄、卡拉OK名額所餘無幾、預售至10月6日，且不設當日票。兩日名單是當時公開預定安排，不是逐人完成出演證明，也不能由未列名推定成員缺席整個活動。',
    source_ids: ['AKB15-S458'], event_date: '2010-10-04', known_since: '2010-10-04', date_precision: 'Official member lists and sales status are on the notice dated October 4; scheduled sessions were October 9 and 10.', verification_status: 'verified_official_dated_scheduled_rosters; personal_performance_and_attendance_not_independently_verified',
    scope: 'The two lists are separate scheduled karaoke topics. Count the published roster as a source-backed public member-year topic, while explicitly withholding any claim the player or every listed member attended.',
  },
  {
    id: 'AKB15-C445', claim: 'WEBザテレビジョン及MANTAN於東京秋祭り首日後報道10月9日葛西臨海公園兩節合計約26,000人／每節約13,000人的規模及途中豪雨。兩文記錄當日戶外演唱會首演〈Beginner〉；前田敦子說明歌曲按六種Center安排六套不同編舞，當日由前田擔任Center。報道亦記大島優子登台參與Live但沒有出席其後記者會；本文不延伸報道中的健康原因。數字及演出細節採同期媒體口徑，不當作驗票數或玩家身歷紀錄。',
    source_ids: ['AKB15-S460','AKB15-S461'], event_date: '2010-10-09', known_since: '2010-10-09', date_precision: 'MANTANWEB reports at 21:32 the same day; WEBザテレビジョン follows on October 11; crowd figures are reported estimates.', verification_status: 'verified_contemporaneous_event_completion_and_attributed_member_comments; attendance_numbers_are_reported_estimates',
    scope: 'A player can brave weather if safe and able, choose only one session, skip the trip, follow next-day media, or discover the song later; rain is friction, never a bravery reward.',
  },
  {
    id: 'AKB15-C446', claim: '同期報道稱NMB48於2010-10-09在東京秋祭り作首次粉絲公開亮相，26名一期研究生登台自我介紹；MANTAN同期文章另報導審查流程由7,256通應募中進至39人，再確定26人。數字歸因該報道；全體名單、獨立申請人數口徑及每人當日實際在場證據未在本批核對。NMB48屬大阪・難波的新姊妹團體，不併入AKB48數字期別。',
    source_ids: ['AKB15-S460','AKB15-S461'], event_date: '2010-10-09', known_since: '2010-10-09', date_precision: 'Contemporaneous reports describe the completed first public presentation; the audition application figure is attributed specifically to MANTAN.', verification_status: 'verified_contemporaneous_group_debut_report; applicant_count_is_single_source_attribution; no_akb_cohort_assignment',
    scope: 'Model regional curiosity or a new group outside a player’s usual lane; do not convert NMB members into AKB48 generations or treat audition success as a promise about individuals.',
  },
  {
    id: 'AKB15-C447', claim: 'AKB48官方2010-10-08公告列東京秋祭り連帽衫3,800円、票套800円、47款推しタトゥー各500円、47款推しバッジ各200円、三款手環各300円，另有1,000円五張隨機生写真套裝。物販與飲食區公告稱無需Live門票即可購買，並禁止深夜排隊；這不代表商品有現貨、款式可選、玩家購買或與成員接觸。',
    source_ids: ['AKB15-S456','AKB15-S459'], event_date: '2010-10-08', known_since: '2010-10-08', date_precision: 'Official notice is dated October 8 and lists planned October 9–10 sales.', verification_status: 'verified_official_goods_price_and_ticketless_zone_notice; stock_choice_and_player_purchase_unknown',
    scope: 'A low-cost visit to the open festival zone, a chosen keepsake, food-only outing, saving money, or no purchase are all viable. Random photos do not guarantee a 推し or resale value.',
  },
  {
    id: 'AKB15-C448', claim: 'AKB48官方2011-02-04公告東京秋祭りDVD BOX於2月26日發售，收錄2010年10月9日及10日演唱會、兩場卡拉OK大會及making，共五張碟；稅入價15,980円，附80頁寫真冊及五張隨機生写真。這是錯過現場後的官方回看商品路徑，不證明玩家買入、可負擔、借到或觀看。',
    source_ids: ['AKB15-S462'], event_date: '2011-02-26', known_since: '2011-02-04', date_precision: 'Official search-index result states the sale date, contents and price; direct page returned HTTP 503 on 2026-10-26 and needs recheck.', verification_status: 'official_indexed_announcement_details; direct_official_page_temporarily_unavailable; individual_purchase_and_viewing_unknown',
    scope: 'An overseas or busy fan may follow reports at the time and consider a later recording, borrow a copy, watch a recap, or let the experience remain second-hand.',
  },
];

const stagedPath = chronology;
const staged = read(stagedPath);
const discoveries = read(discoveriesPath);
const priorityNames = new Set(read(`${base}/member-priority-tiers.json`).historical_kami8.member_names_ja);
const memberIndex = new Map(staged.map((person) => [person.name_ja, person]));
for (const person of discoveries) if (!memberIndex.has(person.name_ja)) memberIndex.set(person.name_ja, person);
const getMember = (name) => {
  const person = memberIndex.get(name);
  if (!person?.id || !person.cohort) throw new Error(`No canonical or source-discovered membership identity for scheduled name ${name}`);
  const generation = Number.parseInt(person.cohort, 10);
  const historicalTier = (person.research_priority_groups ?? []).includes('historical_kami8') || priorityNames.has(name);
  return {
    id: person.id, cohort: person.cohort, generation,
    tier: historicalTier ? 'historical_kami8_priority_8_topics' : generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
    research_priority_groups: person.research_priority_groups ?? [],
  };
};
const rosterRows = [...new Set([...Object.values(day1).flat(), ...Object.values(day2).flat()])];
const rosterPresenceByName = new Map(rosterRows.map((name) => [name, getMember(name)]));

const addRosterPresence = (rows) => rows.map((person) => {
  if (!rosterPresenceByName.has(person.name_ja)) return person;
  const addSlice = (owner) => {
    const intervals = Array.isArray(owner.membership_intervals_verified) ? owner.membership_intervals_verified : [];
    const hasSlice = intervals.some((row) => row.activity_presence_at === '2010-10-04' && row.source_ids?.includes('AKB15-S458'));
    return {
      ...owner,
      source_ids: merge(owner.source_ids, ['AKB15-S458']),
      membership_years_verified: [...new Set([...(owner.membership_years_verified ?? []), 2010])].sort((a, b) => a - b),
      membership_intervals_verified: hasSlice ? intervals : [...intervals, {
        valid_from: null, valid_to: null, activity_presence_at: '2010-10-04',
        interval_type: 'date-specific official announcement names this person as an AKB48 member scheduled for the Tokyo Aki Matsuri karaoke program; confirms public roster affiliation on the announcement date, not physical performance or a continuous interval',
        source_ids: ['AKB15-S458'],
        verification_status: 'verified_official_scheduled_roster_listing_on_2010-10-04; individual event attendance remains unverified',
      }],
    };
  };
  const updatedPerson = addSlice(person);
  return {
    ...updatedPerson,
    cohort_memberships: (person.cohort_memberships ?? []).map(addSlice),
    verification_status: `${person.verification_status ?? ''}; official 2010-10-04 Tokyo Aki Matsuri schedule names the member; dated public-roster presence only, not proof of attendance or continuous membership`.replace(/^; /, ''),
  };
});

const updatedStaged = addRosterPresence(staged);
const updatedDiscoveries = addRosterPresence(discoveries);
const allRosterIds = rosterRows.map((name) => getMember(name).id);
const day1Ids = Object.values(day1).flat().map((name) => getMember(name).id);
const day2Ids = Object.values(day2).flat().map((name) => getMember(name).id);
const namedDayOne = ['前田敦子','高橋みなみ','大島優子'];
const namedDayOneIds = namedDayOne.map((name) => getMember(name).id);

const eventDefs = [
  { id:'akb-2010-tokyo-aki-matsuri-event-announcement', date:'2010-09-15', known:'2010-09-15', kind:'two_day_outdoor_festival_four_ticketed_sessions_and_weather_policy', names:[], sourceIds:['AKB15-S456'], claimIds:['AKB15-C442'], status:'official two-day advance schedule and ticket terms; local travel and player access unknown', access:'Four separate sessions let a fan choose one day/one ticket or skip the paid stage; ticketless festival-zone access is an announced option. Preschool children cannot enter paid sessions. Rain is planned to continue, severe weather can change plans; do not reward unsafe attendance.' },
  { id:'akb-2010-tokyo-aki-matsuri-fanclub-lottery-window', date:'2010-09-16/2010-09-18', known:'2010-09-15', kind:'hashira_no_kai_advance_ticket_lottery_and_eligibility_window', names:[], sourceIds:['AKB15-S457'], claimIds:['AKB15-C442','AKB15-C443'], status:'official member-club presale window and eligibility conditions; odds and outcome unknown', access:'Only an already-delivered member card qualifies for this advance route; the ticket process does not imply success or general-sale rules.' },
  { id:'akb-2010-tokyo-aki-matsuri-yuruyuru-roster', date:'2010-10-09', known:'2010-10-04', kind:'official_scheduled_yuruyuru_karaoke_roster_announcement', names:Object.values(day1).flat(), sourceIds:['AKB15-S458'], claimIds:['AKB15-C444'], status:'official day-specific announced participant list; listed appearance remains scheduled, not individually confirmed', access:'Concert advance tickets were reported sold out, karaoke seats scarce, sales ended October 6 and no day-of tickets were planned; do not infer a player secured a ticket or any listed member appeared.' },
  { id:'akb-2010-tokyo-aki-matsuri-gudaguda-roster', date:'2010-10-10', known:'2010-10-04', kind:'official_scheduled_gudaguda_karaoke_roster_announcement', names:Object.values(day2).flat(), sourceIds:['AKB15-S458'], claimIds:['AKB15-C444'], status:'official day-specific announced participant list; listed appearance remains scheduled, not individually confirmed', access:'The next day had a different Team K list. A fan can choose the second session, choose the first day, follow later reports or miss both; no actual participant list beyond the advance roster is asserted.' },
  { id:'akb-2010-tokyo-aki-matsuri-day-one-live-and-nmb-debut', date:'2010-10-09', known:'2010-10-09', kind:'reported_rainy_first_outdoor_live_beginner_first_performance_and_nmb_public_debut', names:namedDayOne, sourceIds:['AKB15-S460','AKB15-S461'], claimIds:['AKB15-C445','AKB15-C446'], status:'contemporaneous reports establish the day-one live and group reveal; crowd counts are reported estimates', access:'Reports describe a severe downpour and a surprise NMB48 presentation. Physical access remains conditional; the reveal can arrive later through press coverage or friends, and no fictional player attendance is implied.' },
  { id:'akb-2010-tokyo-aki-matsuri-ticketless-goods-and-food-zone', date:'2010-10-09/2010-10-10', known:'2010-10-08', kind:'announced_ticketless_public_festival_zone_and_merchandise', names:[], sourceIds:['AKB15-S456','AKB15-S459'], claimIds:['AKB15-C447'], status:'officially announced open sales/food zone and item prices; stock and player purchase unknown', access:'A no-live-ticket outing can still have a festival-zone route; stock, queuing time, weather and spending remain variable.' },
  { id:'akb-2011-tokyo-aki-matsuri-dvd-catch-up', date:'2011-02-26', known:'2011-02-04', kind:'official_five_disc_two_day_recording_product_announcement', names:[], sourceIds:['AKB15-S462'], claimIds:['AKB15-C448'], status:'official later recorded-event release and price; individual purchase/viewing unknown', access:'A fan who could not attend can choose a later recording, a lower-cost recap, borrowing if available, or no catch-up.' },
];

const events = eventDefs.map((row) => ({
  id: row.id, generation: null, member_ids: row.names.map((name) => getMember(name).id), member_names_ja: row.names,
  event_date: row.date, known_since: row.known, kind: row.kind,
  source_ids: row.sourceIds, claim_ids: row.claimIds, verification_status: row.status,
  actual_attendance: 'Contemporaneous reporting or the later official recording notice establishes the group event where stated; no source establishes the fictional player’s attendance, purchase or access.',
  playability: 'research_only; tickets, age eligibility, location, weather, travel, schedule, local knowledge and spending condition access; opting out and later discovery remain valid.',
  scope_note: row.access,
}));

const memberRows = [];
const addCandidate = (name, date, known, topic, role, status, sourceIds, claimIds, eventIds = [topic]) => {
  const person = getMember(name);
  const group = eventDefs.find((row) => row.id === topic);
  memberRows.push({
    id: `akb15-member-${topic}-${person.id.split(':').at(-1)}`,
    generation: person.generation, cohort: person.cohort, member_id: person.id, member_name_ja: name,
    event_date: date, announcement_date: group.known, known_since: known, kind: group.kind,
    participation_role: role, topic_group: topic, related_event_id: topic, related_event_ids: eventIds,
    source_ids: sourceIds, claim_ids: claimIds, verification_status: status,
    content_sensitivity: 'public_group_schedule_or_media_event; personal access and performer feelings not inferred',
    member_year_counted: true, research_target_tier: person.tier,
    playability: 'research_only; the official announcement or contemporaneous report documents a public topic, not the player’s exposure, a personal relationship, or an unverified individual stage appearance.',
    date_precision: topic.includes('roster') ? 'Official notice is dated 2010-10-04 and names a planned session on the event date; individual completed performance is not verified.' : 'Contemporaneous public report dates the completed event to 2010-10-09; do not infer player attendance.',
    scope_note: `${role} The roster announcement may be used as a public fan-planning topic; it is not evidence that ${name} personally appeared in the listed session unless a separate report says so.`,
  });
};

for (const name of Object.values(day1).flat()) addCandidate(name, '2010-10-09', '2010-10-04', 'akb-2010-tokyo-aki-matsuri-yuruyuru-roster', 'Named in the official October 9 ゆるゆるカラオケ advance roster.', 'official_scheduled_member_topic; actual individual appearance not independently confirmed', ['AKB15-S458'], ['AKB15-C444']);
for (const name of Object.values(day2).flat()) addCandidate(name, '2010-10-10', '2010-10-04', 'akb-2010-tokyo-aki-matsuri-gudaguda-roster', 'Named in the official October 10 ぐだぐだカラオケ advance roster.', 'official_scheduled_member_topic; actual individual appearance not independently confirmed', ['AKB15-S458'], ['AKB15-C444']);
addCandidate('前田敦子','2010-10-09','2010-10-09','akb-2010-tokyo-aki-matsuri-day-one-live-and-nmb-debut','Contemporaneous reports identify her as the center for the first reported performance of Beginner and attribute the six choreography patterns to her.','contemporaneous_event_report_and_attributed_public_comment',['AKB15-S460','AKB15-S461'],['AKB15-C445']);
addCandidate('高橋みなみ','2010-10-09','2010-10-09','akb-2010-tokyo-aki-matsuri-day-one-live-and-nmb-debut','Contemporaneous report quotes her reflecting on the large outdoor live and the rain; quote is public press context, not universal fan sentiment.','contemporaneous_event_report_and_attributed_public_comment',['AKB15-S460','AKB15-S461'],['AKB15-C445']);
addCandidate('大島優子','2010-10-09','2010-10-09','akb-2010-tokyo-aki-matsuri-day-one-live-and-nmb-debut','Contemporaneous reports state she appeared in the live but did not attend the subsequent press conference; no cause or private condition is modeled.','contemporaneous_event_report_of_public_live_presence; no health inference',['AKB15-S460','AKB15-S461'],['AKB15-C445']);

write(`${base}/sources.json`, upsert(read(`${base}/sources.json`), sources));
write(`${base}/claims.json`, upsert(read(`${base}/claims.json`), claims));
write(`${base}/events.json`, upsert(read(`${base}/events.json`), events));
write(`${base}/member-events.json`, upsert(read(`${base}/member-events.json`), memberRows));
write(stagedPath, updatedStaged);
write(discoveriesPath, updatedDiscoveries);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
matrix.rows = upsert(matrix.rows, [{
  id: 'H66', subject: '2010年AKB48 東京 秋祭り：兩日野外活動、卡拉OK名單、暴雨、〈Beginner〉首演、NMB48初公開及後來DVD', year_range: '2010–2011',
  claim_ids: claims.map((row) => row.id),
  research_status: 'Seven sources document the official two-day/four-session schedule and weather/age/ticket terms, member-club presale, two dated karaoke rosters (42 and 43 listed participants), October 4 sold-out/no-day-ticket notice, merchandise prices and ticketless festival zone, contemporaneous day-one storm and performance reports, NMB48 first public presentation, and a 2011 official DVD catch-up route. Member roster topics are counted as public scheduled announcements only; actual attendance is not inferred. Candidate IDs are reused for 渡辺麻友 and 増田有華 where the unified ledger has source-discovered identities; no duplicate member rows are created.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Model the announced October 9/10 sessions separately and use the October 4 roster as scheduled public information, not attendance proof. Preserve the ticketed versus ticketless festival areas, four separate session fees, fan-club advance eligibility, no day-of ticket announcement, age restriction, travel and schedule costs. Keep rain friction and weather-related safety choices without bravery bonuses; severe weather policy is distinct from the reported day-one downpour. Attribute 26,000/13,000 crowd counts to contemporary reports, not verified entry scans. Treat Beginner’s six choreography patterns as a reported public comment/first performance, and the NMB48 presentation as a group-level regional expansion—not an AKB numbered-generation import. Merchandise prices/randomness and the 2011 DVD are announced product facts, not purchase or resale guarantees. Creative student, worker, remote fan, no-ticket visit and later catch-up stories remain research-only; runtime unchanged.',
  evidence: [`${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, `${base}/member-events.json`, chronology, discoveriesPath, 'docs/research/akb-2010-tokyo-autumn-festival.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Day-specific complete actual performer lists, actual player attendance, ticket lottery odds, local transit and accommodation costs, day-two weather and full NMB48 first-generation identity/interval roster remain unknown. No event imagery is mirrored.',
}]);
matrix.counts = {
  ...matrix.counts,
  checks: matrix.rows.length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length,
};
write(matrixPath, matrix);

console.log(JSON.stringify({
  sources_added: sources.length, claims_added: claims.length, group_events_added: events.length,
  member_event_candidates_added: memberRows.length, counted_topics_added: memberRows.filter((row) => row.member_year_counted).length,
  scheduled_member_date_rows: Object.values(day1).flat().length + Object.values(day2).flat().length,
  unique_named_members: rosterRows.length, roster_discovery_identities: rosterRows.filter((name) => getMember(name).id.startsWith('akb-candidate:')).length,
  matrix: matrix.counts,
}, null, 2));
