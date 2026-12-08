import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const reportPath = 'docs/research/akb-2010-anime-expo-los-angeles-akb48-h350.md';
const eventId = 'akb-2010-anime-expo-los-angeles-guest-appearance-and-reported-meet-and-greet';
const topic = 'akb_2010_anime_expo_los_angeles_guest_appearance_and_reported_meet_and_greet';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`,
  memberEvents: `${corpus}/member-events.json`, coverage: `${chronology}/member-year-coverage.json`,
  roster: `${chronology}/member-roster-register.json`, matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json', report: reportPath,
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const data = Object.fromEntries(Object.entries(files).filter(([key]) => key !== 'report').map(([key, file]) => [key, read(file)]));

assert(data.sources.length === 1450 && data.claims.length === 1457 && data.events.length === 1105 && data.memberEvents.length === 4101,
  'H350 requires the validated H349 corpus baseline.');
assert(data.coverage.counts.unique_member_identity_records === 421 && data.coverage.counts.known_verified_member_year_records === 992 && data.coverage.counts.verified_member_year_denominator === null,
  'H350 member and year baseline changed; reconcile before applying.');
assert(data.roster.date_evidence.length === 2646 && data.roster.counts.member_date_evidence_facts === 2646,
  'H350 expected 2,646 synchronized date facts.');
assert(data.matrix.counts.rows === 337 && data.matrix.counts.checks === 336 && data.matrix.counts.gap === 320 && data.summary.latest_research_batch === 'H349' && data.summary.research_validation_passed === 353 && data.summary.research_validation_failed === 0,
  'H350 requires the passed H349 matrix and research-validator baseline.');

const priorOverseasEvent = 'akb-2009-japan-expo-paris-july-3-performance';
assert(data.events.some((row) => row.id === priorOverseasEvent), 'H350 expected the already indexed 2009 Paris performance for a chronology link.');
const ids = {
  sources: ['AKB15-S1452', 'AKB15-S1453', 'AKB15-S1454', 'AKB15-S1455', 'AKB15-S1456'],
  claims: ['AKB15-C1458', 'AKB15-C1459', 'AKB15-C1460', 'AKB15-C1461', 'AKB15-C1462'],
  memberTopics: [
    'akb15-member-h350-kuramochi-asuka-anime-expo-meet-and-greet-report',
    'akb15-member-h350-sashihara-rino-anime-expo-meet-and-greet-report',
    'akb15-member-h350-kitahara-rie-anime-expo-meet-and-greet-report',
    'akb15-member-h350-fujie-reina-anime-expo-meet-and-greet-report',
    'akb15-member-h350-maeda-ami-anime-expo-meet-and-greet-report',
    'akb15-member-h350-akimoto-sayaka-anime-expo-meet-and-greet-report',
    'akb15-member-h350-takajo-aki-anime-expo-meet-and-greet-report',
    'akb15-member-h350-nito-moeno-anime-expo-meet-and-greet-report',
  ],
};
assert(![data.sources, data.claims, data.events, data.memberEvents].some((rows) => rows.some((row) =>
  [...ids.sources, ...ids.claims].includes(row.id) || row.id === eventId || ids.memberTopics.includes(row.id))), 'H350 identifiers already exist; reconcile instead of duplicating.');
assert(![data.sources, data.claims, data.events].some((rows) => rows.some((row) => /Anime Expo 2010|anime-expo-2010|Nokia Theatre.*AKB48/i.test(JSON.stringify(row)))),
  'Anime Expo subject already exists in the indexed corpus; stop and reconcile instead of duplicating.');
assert(!data.matrix.rows.some((row) => row.id === 'H350') && !existsSync(path.resolve(root, reportPath)), 'H350 matrix row or report already exists.');

const S = ids.sources;
const C = ids.claims;
const sources = [
  {
    id: S[0], title: 'AKB48公式 2010-04-30：AKB48 今度はロサンゼルス進出!!',
    url: 'https://www.akb48.co.jp/news/detailpage/5646', published_at: '2010-04-30',
    publication_date_status: 'The official news page displays 2010-04-30.', retrieved_at: '2026-11-16',
    source_level: 'A_official_international_event_invitation_directly_opened',
    observed_via: 'Directly opened AKB48 official notice. It says the group was invited to Anime Expo 2010 in Los Angeles, scheduled July 1–4 at the Los Angeles Convention Center, as “Guest of Honor-Special Dream Ambassadors”; an AKB48 live at Nokia Theatre was set for July 1. The article separately recounts the 2009 Paris Japan Expo and its reported 12,000+ local fans; that Paris figure is not an Anime Expo attendance figure. This is an invitation and schedule, not a post-event cast or player-access record.',
    content_sensitivity: 'Public group invitation and planned event schedule.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[0]],
    retrieval_status: 'Official invitation directly opened; event dates, venue, designation and planned live date visible.',
  },
  {
    id: S[1], title: 'AKB48公式 2010-05-27：ANIME EXPO 2010 ライブ参加メンバー',
    url: 'https://www.akb48.co.jp/news/detailpage/5577', published_at: '2010-05-27',
    publication_date_status: 'The official news page displays 2010-05-27.', retrieved_at: '2026-11-16',
    source_level: 'A_official_provisional_live_roster_directly_opened',
    observed_via: 'Directly opened AKB48 official notice. It schedules the July 1 Nokia Theatre live and lists 16 planned participants: 倉持・小嶋・指原・高城・高橋・前田（敦）・前田（亜）・秋元・板野・大島・小野・仁籐・藤江・峯岸・宮澤・北原. The page explicitly says members may change at short notice and participants for ceremonies outside the live had not yet been decided. This is a provisional roster, not proof of the final cast or any individual stage appearance; the notice spells 仁藤 as 仁籐.',
    content_sensitivity: 'Public scheduled group-work roster.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[1]],
    retrieval_status: 'Official roster notice directly opened; 16 names, live date and change/ceremony caveats visible.',
  },
  {
    id: S[2], title: 'Los Angeles Times 2010-06-29：Anime Expo will animate downtown L.A. this weekend',
    url: 'https://www.latimes.com/archives/blogs/hero-complex-blog/story/2010-06-29/anime-expo-will-animate-downtown-l-a-this-weekend', published_at: '2010-06-29',
    publication_date_status: 'Archived article displays June 29, 2010 at 9:03 PM PT.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporary_local_event_preview_directly_opened',
    observed_via: 'Directly opened pre-event Los Angeles Times guide. It describes Anime Expo as a downtown Los Angeles Japanese pop-culture event with multiple venues and program types; expects 100,000 participants; lists a $45 single-day or $85 four-day convention pass; and schedules AKB48 at Nokia Theatre for 4 p.m. Thursday July 1. These are a pre-event forecast and convention-pass prices; they do not establish actual attendance, separate AKB concert admission rules or that a pass guaranteed concert entry. The article calls the show AKB48’s “first appearance outside Japan”; this conflicts with the already indexed 2009 Paris performance and is excluded as an unsupported claim.',
    content_sensitivity: 'Contemporary local event preview and expected logistics.', rights_status: 'limited_factual_paraphrase_only', claims: [C[2]],
    retrieval_status: 'Contemporary pre-event guide directly opened; planned time, event program, forecast and pass prices visible.',
  },
  {
    id: S[3], title: 'LAist / KPCC AirTalk 2010-07-02：Anime Expo 2010',
    url: 'https://laist.com/shows/airtalk/anime-expo-2010', published_at: '2010-07-02',
    publication_date_status: 'The LAist / AirTalk page displays Published Jul 2, 2010.', retrieved_at: '2026-11-16',
    source_level: 'B_local_public_radio_post_event_report_directly_opened',
    observed_via: 'Directly opened local radio report published July 2. It says Anime Expo’s opening “yesterday” drew nearly 35,000 fans and that the number was expected to rise over the weekend. This is an outlet-reported estimate for the overall convention opening day, not an audited total, not an AKB48 concert audience and not a count of unique AKB fans.',
    content_sensitivity: 'Public event-level attendance estimate.', rights_status: 'limited_factual_paraphrase_only', claims: [C[3]],
    retrieval_status: 'Local public-radio article directly opened; publication date and attributed opening-day estimate visible.',
  },
  {
    id: S[4], title: 'MorningBerryz48 2010-07-07：guest writer’s Anime Expo 2010 first-person account',
    url: 'https://morningberryz48.wordpress.com/2010/07/07/guest-feature-akb48-anime-expo-2010-mano-erina-club-nokia-my-la-experience/', published_at: '2010-07-07',
    publication_date_status: 'The post displays 2010-07-07 and identifies the trip account as a guest writer’s first-person account.', retrieved_at: '2026-11-16',
    source_level: 'C_contemporary_single_attendee_guest_report_directly_opened',
    observed_via: 'Directly opened guest post by an attendee, published July 7. The writer describes a separate concert-ticket redemption queue and estimates waiting about two hours in that line; later the writer says a meet-and-greet used a drawing and reports personally reaching the event. The writer names eight AKB48 members there: 指原莉乃, 北原里英, 藤江れいな, 前田亜美, 秋元才加, 高城亜樹, 仁藤萌乃 and 倉持明日香. These are one person’s observations, not official rules, odds, universal queue conditions, a complete live cast, or proof of each member’s concert-stage appearance. The post does not clearly anchor the meet-and-greet to a calendar day, so member date evidence is year-only. Copyrighted images and full blog text are not copied.',
    content_sensitivity: 'One fan’s public event testimony; no private member claims.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [C[4]],
    retrieval_status: 'Guest post and first-person account directly opened; date, ticket-line narrative, drawing narrative and eight names visible.',
  },
];

const claims = [
  {
    id: C[0], claim: 'AKB48官方於2010-04-30公布受邀參加洛杉磯Anime Expo 2010，活動預定於7月1日至4日在Los Angeles Convention Center舉行，AKB48以「Guest of Honor-Special Dream Ambassadors」名義出席，並預告7月1日在Nokia Theatre舉行演唱會。公告提及的2009年Japan Expo Paris及「12,000人以上」是巴黎活動背景，不是洛杉磯人流。',
    source_ids: [S[0]], event_date: '2010-07-01/2010-07-04', known_since: '2010-04-30', date_precision: 'Official invitation dated Apr 30; event interval July 1–4 and live date July 1 are scheduled dates.',
    verification_status: 'Directly opened AKB48 official invitation confirms the guest designation, event window, venue and planned live date.',
    scope: 'Do not transfer the Paris 2009 estimate to Los Angeles 2010. The announcement does not prove completed attendance, final members, ticket availability or player access.',
  },
  {
    id: C[1], claim: 'AKB48官方於2010-05-27列出Anime Expo 7月1日演唱會的16名預定參加成員：倉持、小嶋、指原、高城、高橋、前田（敦）、前田（亜）、秋元、板野、大島、小野、仁籐、藤江、峯岸、宮澤、北原；公告明示名單可能臨時更改，演唱會以外式典成員未定。',
    source_ids: [S[1]], event_date: '2010-07-01', known_since: '2010-05-27', date_precision: 'Official scheduled roster notice; provisional member list only.',
    verification_status: 'Official notice directly names 16 planned participants and states that changes may occur; it leaves ceremony participants undecided.',
    scope: 'Keep the official page spelling 仁籐 as source text; do not treat this schedule as a final cast or proof of each named person’s performance. The single attendee’s M&G list is a separate, source-limited account.',
  },
  {
    id: C[2], claim: 'Los Angeles Times於2010-06-29的會前活動指南把Anime Expo描述為洛杉磯市中心多場地日本流行文化展會，預計參加者為100,000，並列單日展會票45美元、四日票85美元；同文預告AKB48於7月1日16時在Nokia Theatre演出。人流數是會前預估，票價是展會通行證資訊，並未證明獨立演唱會入場規則或持展會證即可入場。',
    source_ids: [S[2]], event_date: '2010-07-01/2010-07-04', known_since: '2010-06-29', date_precision: 'Contemporary pre-event preview; 100,000 is expected attendance and the AKB time is scheduled.',
    verification_status: 'Directly opened Los Angeles Times preview supplies event overview, expected attendance, convention-pass prices and planned AKB time.',
    scope: 'Do not use the 100,000 forecast as actual attendance or the pass prices as concert tickets. The same article’s claim that this was AKB48’s first appearance outside Japan is excluded because the indexed 2009 Paris performance contradicts it.',
  },
  {
    id: C[3], claim: 'LAist／KPCC AirTalk於2010-07-02報道Anime Expo前一日開幕吸引近35,000人，並預期周末人數增加。這是該媒體對整個展會首日人流的估計，不是AKB48演唱會觀眾數、唯一人數核算或AKB粉絲數。',
    source_ids: [S[3]], event_date: '2010-07-01', known_since: '2010-07-02', date_precision: 'Post-event report published July 2 describes the opening as the previous day and reports an approximate overall expo estimate.',
    verification_status: 'Directly opened local public-radio report provides a post-opening estimate attributed to the outlet’s reporting.',
    scope: 'Keep “nearly 35,000” approximate and event-wide; do not attribute it to the AKB performance or interpret it as audited unique attendance.',
  },
  {
    id: C[4], claim: '一位參加者於2010-07-07刊出的第一身遊記描述Anime Expo現場另有AKB48演唱會門票換領隊伍，作者估計自己曾排約兩小時；其後作者報告遇上Meet & Greet抽選並進入活動，列出當時見到的指原莉乃、北原里英、藤江れいな、前田亜美、秋元才加、高城亜樹、仁藤萌乃及倉持明日香八人。這是單一參加者的回憶，文章未清楚標明Meet & Greet確切日期。',
    source_ids: [S[4]], event_date: '2010-07-01/2010-07-04', known_since: '2010-07-07', date_precision: 'The report is dated July 7 and places the encounter within Anime Expo, but does not unambiguously attach the meet-and-greet account to a calendar day.',
    verification_status: 'Directly opened guest writer’s first-person post; it records one person’s queue estimate, drawing experience and eight named M&G participants.',
    scope: 'Do not convert one attendee’s wait or drawing into official queue policy, odds, eligibility or a universal experience. The M&G names do not establish concert-stage attendance, authentic member quotations, personal interaction with other players or private feelings.',
  },
];

const relatedEventIds = [priorOverseasEvent];
const groupEvent = {
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2010-07-01/2010-07-04', known_since: '2010-04-30',
  kind: 'us_anime_expo_guest_of_honor_invitation_and_reported_live_appearance', source_ids: S, claim_ids: C,
  verification_status: 'Official notices confirm the invitation, event interval, July 1 live schedule and a changeable 16-person planned roster. LAist reports an overall opening-day estimate, not an AKB audience. One attendee separately reports the concert and an M&G with eight named members. The official notices do not establish the final live cast or M&G rules; no attendance count for AKB is known.',
  actual_attendance: 'A contemporary attendee account says they attended the AKB48 concert and a meet-and-greet, naming eight members at the latter; this is one eyewitness account. LAist’s nearly 35,000 figure is an estimate for the overall expo opening day. No verified AKB concert audience total or final complete cast is recorded.',
  playability: 'research_only; after the April 30 announcement becomes reachable through a character’s actual media environment, the player may learn of the Los Angeles event. A local student or worker can weigh the convention’s published day/four-day badge cost against household money, shifts, school, travel and uncertain separate concert entry; the badge price is not a concert-ticket price and does not guarantee access. An overseas fan can follow the Japanese announcement or local English-language coverage if actually reachable, save for travel, choose another event, wait for a report, or never hear about it. A later reader may discover the attendee’s July 7 story and its single-person queue/drawing account. No route guarantees a ticket, drawing win, member conversation, relationship, or change in real event outcomes. These are fictional access paths, not measured audience behavior.',
  related_event_ids: relatedEventIds,
  scope_note: 'Keep the official invitation, the provisional 16-member live roster, the Los Angeles Times pre-event forecast/prices, LAist’s event-wide opening estimate and one attendee’s account distinct. The Los Angeles Times “first outside Japan” claim is excluded because the indexed 2009 Paris performance contradicts it. The M&G attendee list is year-only and cannot establish an exact day, final live cast or individual concert-stage presence. All player routes are research-only.',
};

const names = ['倉持明日香', '指原莉乃', '北原里英', '藤江れいな', '前田亜美', '秋元才加', '高城亜樹', '仁藤萌乃'];
const people = names.map((name, index) => {
  const identity = data.coverage.members.find((row) => row.name_ja === name);
  assert(identity, `Missing existing canonical identity for ${name}.`);
  const year = data.coverage.member_years.find((row) => row.member_id === identity.id && row.year === 2010);
  assert(year, `Missing already verified 2010 member-year for ${name}; H350 must not fabricate a new one.`);
  assert(!identity.member_event_candidates.some((row) => row.topic_group === topic), `Duplicate H350 member topic for ${name}.`);
  const generationByName = { '秋元才加': 2, '倉持明日香': 4, '指原莉乃': 5, '北原里英': 5, '藤江れいな': 4, '前田亜美': 7, '高城亜樹': 6, '仁藤萌乃': 5 };
  const generation = generationByName[name];
  const cohortLabel = `${generation}期`;
  const canonicalCohort = identity.cohort_memberships?.find((row) => row.cohort_label === cohortLabel);
  assert(canonicalCohort, `Missing unified ${cohortLabel} cohort path for ${name}.`);
  const dateFactExists = data.roster.date_evidence.some((row) => row.member_id === identity.id && row.topic_group === topic);
  assert(!dateFactExists, `Duplicate H350 date fact for ${name}.`);
  return { name, index, identity, year, cohort: canonicalCohort, generation, cohortLabel, candidateId: ids.memberTopics[index] };
});

const memberTopics = people.map((person) => ({
  id: person.candidateId, generation: person.generation, cohort: person.cohortLabel, member_id: person.identity.id, member_name_ja: person.name,
  event_date: '2010', known_since: '2010-07-07', kind: 'meet_and_greet_presence_reported_by_single_attendee',
  participation_role: 'Named by one guest writer’s first-person account as present at the Anime Expo 2010 meet-and-greet. The account does not anchor the encounter to a specific calendar day and does not establish concert-stage appearance, an authentic quotation or a personal interaction with the player.',
  topic_group: topic, related_event_id: eventId, related_event_ids: [eventId, ...relatedEventIds], source_ids: [S[4]], claim_ids: [C[4]],
  verification_status: 'One source-limited attendee report; a shared public-work topic only, with exact day and final concert lineup unknown.',
  content_sensitivity: 'public_member_event_presence_report_only', member_year_counted: true, research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; a character might later read this attendee’s report, but no member is represented as remembering, responding to or privately favoring the player.',
  date_precision: 'Year-only: source places the reported encounter within Anime Expo 2010 but the meet-and-greet scene is not unambiguously attached to a calendar date.',
  scope_note: 'All eight names share one attendee-reported M&G topic. Do not treat the list as official policy, a complete AKB roster, the live-stage cast, an exact-date presence record or proof of continuous membership.',
}));

const matrixRowDraft = {
  id: 'H350', subject: '2010 Anime Expo 洛杉磯：AKB48海外活動、預定演出與單一參加者回憶', year_range: '2010-04-30/2010-07-07',
  claim_ids: C, claim_source: `${corpus}/claims.json`,
  research_status: 'AKB官方4/30確認獲邀及7/1–4展期，並預告7/1演出；5/27列16名預定演出者且明示可臨時更改、其他式典名單未定。LA Times於6/29預估展會100,000人並列展會通行證價格，不能當AKB觀眾或演唱會門票規則；LAist於7/2報道展會開幕前一日約35,000人，亦非AKB觀眾。7/7一名參加者報告排隊及M&G抽選，列出八名M&G成員，屬個人回憶且未清晰標日期。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '玩家需先在2010-04-30後有實際可及的媒體路徑才可能知道洛杉磯邀請。當地角色可衡量展會通行證、交通、家庭預算、學校及班表；45美元／85美元是同期報道的展會通行證價格，不是演唱會門票，不能保證入場。海外角色可讀日本公告、接觸當地英文報道、為遠征存錢、選另一場活動、事後讀遊記或從未得知；不假設即時翻譯或可負擔航班。官方16人是可變更的預定演唱會名單；八人只在一則個人M&G回憶中被列名，無確切日期，不能視作現場演唱會cast。保留查資料、試圖了解入場規則、改看其他展項、延期、錯過與不感興趣。展會人流估值不是AKB觀眾數。抽選機率、資格、完整流程及角色結果未知；不得生成必勝、成員好感或真實私人回應。research-only，無runtime／存檔／replay驗證，凍結0.11不變。',
  evidence: [
    ...S.map((id) => `${corpus}/sources.json#${id}`), ...C.map((id) => `${corpus}/claims.json#${id}`),
    `${corpus}/events.json#${eventId}`, ...memberTopics.map((row) => `${corpus}/member-events.json#${row.id}`),
    ...people.map((person) => `${chronology}/member-year-coverage.json#${person.identity.id}@2010`),
    ...people.map((person) => `${chronology}/member-roster-register.json#${person.identity.id}-2010-year-specific-mg-report`), reportPath,
  ], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'One group-level overseas event and eight shared attendee-reported M&G topics for existing 2010 member-years; no new identities, member-years, exact encounter dates or verified final live cast. Research-only.',
};

const report = `# H350｜Anime Expo 2010：遠征舞台、跨語言資訊與一位參加者的隊伍記憶

**研究日期：2026-11-16｜AKB48官方邀請與名單、Los Angeles Times、LAist／KPCC及一位參加者的第一身遊記均已直讀。**本批只擴充史實索引與未實裝遭遇草稿，不接入runtime。

## 史實：被邀請、預定出場、當地人流與個人回憶各有不同口徑

AKB48官方於2010年4月30日公布，團體受邀作為「Guest of Honor-Special Dream Ambassadors」參加7月1日至4日在洛杉磯舉行的Anime Expo 2010；官方預告7月1日在Nokia Theatre演出。公告也提及2009年巴黎Japan Expo及「12,000人以上」的當地粉絲，這是巴黎活動描述，不能移作洛杉磯展會或AKB演唱會人數。[AKB48官方邀請公告](https://www.akb48.co.jp/news/detailpage/5646)

5月27日另一則官方公告列出16名「ライブ参加メンバー」，同時明示名單可臨時更改，而且演唱會以外的典禮出席成員尚未決定。這是事前名單，不足以確認最後演出cast、個別舞台出席或典禮人員。[AKB48官方預定名單](https://www.akb48.co.jp/news/detailpage/5577)

Los Angeles Times在6月29日的會前指南預告AKB48於7月1日16時在Nokia Theatre演出，將展會描述為包含展覽、放映、工作坊、日系音樂和多場地活動的日本流行文化聚會。該文預估總參加者100,000人，列單日45美元、四日85美元展會通行證。這是會前估算及展會pass價格，不是AKB演唱會觀眾數或獨立演唱會門票價；來源沒有證明普通展會pass必定可進演唱會。該文稱這是AKB48「首次日本以外演出」，但這與已索引的2009年巴黎Japan Expo演出相抵觸，因此不把「首次」納入史實。[Los Angeles Times會前指南](https://www.latimes.com/archives/blogs/hero-complex-blog/story/2010-06-29/anime-expo-will-animate-downtown-l-a-this-weekend)

LAist／KPCC於7月2日報道展會「前一日」開幕約有35,000人到場，預計周末人數再增加。這是整個Anime Expo首日的概略媒體估計，不能轉作AKB演唱會人數、唯一參加者統計或AKB粉絲數。[LAist／KPCC同期報道](https://laist.com/shows/airtalk/anime-expo-2010)

7月7日刊出的一篇遊記由單一參加者以第一身記錄：作者估計自己在演唱會票券換領隊伍等候約兩小時，並寫到另有Meet & Greet抽選；文章列出指原莉乃、北原里英、藤江れいな、前田亜美、秋元才加、高城亜樹、仁藤萌乃及倉持明日香八人。此名單只表示一位作者報告在M&G遇到這八人，不是官方出席表、演唱會最後cast或抽選規則。作者未清楚把該段M&G回憶繫於某一個日曆日，故成員日期只記為2010年，不能填成7月1日。[參加者第一身遊記](https://morningberryz48.wordpress.com/2010/07/07/guest-feature-akb48-anime-expo-2010-mano-erina-club-nokia-my-la-experience/)

## 玩家遭遇草稿（未實裝）

這條事件先問角色「有沒有機會聽到」，再問「如何安排」，不把洛杉磯活動當成所有粉絲都能到場的必經劇情。

- **住在洛杉磯附近的中學生：**透過當地活動指南知道日本偶像將到展會。可先查家長同意、交通與展會pass，試著了解演唱會是否另需安排；亦可只去看展覽、先把錢留給日常開支，或因上課／家庭行程錯過。單日pass不等於演唱會入場保證。
- **要上班或輪班的當地人：**7月初的平日活動可能撞上工作。角色可問能否調班、選週末其他展項，或放棄當天演唱會；不預設雇主批准假期，也不把錯過視為粉絲不忠。
- **日本本地粉絲：**官方公告可提供遠征消息，但跨洋旅行成本、請假、簽證和家庭責任各不相同。角色可存錢等下一次近一點的活動、看後續報道，或只記住「AKB曾去洛杉磯」這件事。
- **海外新飯或只追日本新聞的粉絲：**可能在數年後讀到M&G遊記，第一次認識其中幾位成員；也可能看見英文展會報道卻沒有AKB相關資訊，或完全錯過。不能假設當年人人能即時翻譯、看網上直播或找到可靠票務頁。
- **事後整理資料的老飯：**可把官方預告的16人、個人作者列出的八名M&G成員與上一年巴黎演出並排比較；辨認「預定名單」「展會估值」「單一目擊」的差別也可以成為粉絲記憶的一部分。

玩家可選擇查規則、規劃預算、問假期、改看其他節目、讀遊記、稍後再追，或完全不感興趣。現有來源沒有正式演唱會入場規則、抽選資格與中選率，也沒有完整的最後cast或AKB演出觀眾數；這些空白不由遊戲臆造。單一作者的排隊時間和見面會體驗是其個人故事，不推成所有粉絲的共同回憶。所有玩家路線research-only，未接入runtime。

## 成員軸：共享題材，不把八個名字拆成八段虛構互動

一位參加者報告M&G時列出八名成員，因此本索引替她們各記一個同源、同組的2010公開工作題材：倉持明日香、指原莉乃、北原里英、藤江れいな、前田亜美、秋元才加、高城亜樹及仁藤萌乃。這是同一個群體活動記錄的八個人名索引，不代表八段獨立名場面、個人對玩家講過的話、私人好感或同一晚的演唱會舞台出席。八人的2010人年均已存在，本批不新造人年、加入日期或連續在籍區間；日期證據只到年。

## 索引、驗收與缺口

- 新增5來源／5主張／1團體事件／8個共享成員候選；沒有新增身份、人年或精確日期presence，新增8筆2010年限定證據。
- H350後累計1,455來源／1,462主張／1,106團體事件／4,109成員候選；421身份、992個已核人年（完整分母unknown）、2,654筆日期證據；history matrix 338列（337 checks／321 gap／16 partial／1 reference／0 full）。
- 尚未知：Anime Expo實際總人數及AKB演唱會觀眾數、演唱會完整最終cast、pass與Nokia Theatre演出之間的正式入場關係、M&G官方資格／抽選流程／機率、該M&G確切日、每位報道成員是否登台演出。
- 本批資料、成員名冊切片與遭遇設計仍屬研究索引；沒有改runtime、存檔、replay或凍結0.11。研究validator只核資料引用與矩陣，不代表已實裝或實玩。
`;

const matrixRow = {
  id: 'H350', subject: '2010 Anime Expo 洛杉磯：AKB48海外活動、預定演出與單一參加者回憶', year_range: '2010-04-30/2010-07-07',
  claim_ids: C, claim_source: `${corpus}/claims.json`,
  research_status: 'AKB官方4/30確認獲邀及7/1–4展期，並預告7/1演出；5/27列16名預定演出者且明示可臨時更改、其他式典名單未定。LA Times於6/29預估展會100,000人並列展會通行證價格，不能當AKB觀眾或演唱會門票規則；LAist於7/2報道展會開幕前一日約35,000人，亦非AKB觀眾。7/7一名參加者報告排隊及M&G抽選，列出八名M&G成員，屬個人回憶且未清晰標日期。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '玩家需先在2010-04-30後有實際可及的媒體路徑才可能知道洛杉磯邀請。當地角色可衡量展會通行證、交通、家庭預算、學校及班表；45美元／85美元是同期報道的展會通行證價格，不是演唱會門票，不能保證入場。海外角色可讀日本公告、接觸當地英文報道、為遠征存錢、選另一場活動、事後讀遊記或從未得知；不假設即時翻譯或可負擔航班。官方16人是可變更的預定演唱會名單；八人只在一則個人M&G回憶中被列名，無確切日期，不能視作現場演唱會cast。保留查資料、試圖了解入場規則、改看其他展項、延期、錯過與不感興趣。展會人流估值不是AKB觀眾數。抽選機率、資格、完整流程及角色結果未知；不得生成必勝、成員好感或真實私人回應。research-only，無runtime／存檔／replay驗證，凍結0.11不變。',
  evidence: [
    ...S.map((id) => `${corpus}/sources.json#${id}`), ...C.map((id) => `${corpus}/claims.json#${id}`),
    `${corpus}/events.json#${eventId}`, ...memberTopics.map((row) => `${corpus}/member-events.json#${row.id}`),
    ...people.map((person) => `${chronology}/member-year-coverage.json#${person.identity.id}@2010`),
    ...people.map((person) => `${chronology}/member-roster-register.json#${person.identity.id}-2010-year-specific-mg-report`), reportPath,
  ], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'One group-level overseas event and eight shared attendee-reported M&G topics for existing 2010 member-years; no new identities, member-years, exact encounter dates or verified final live cast. Research-only.',
};

const backupDir = path.resolve(root, 'output/r15/backups/h350-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) {
  const full = path.resolve(root, file);
  if (existsSync(full)) copyFileSync(full, path.join(backupDir, path.basename(file)));
}

data.sources.push(...sources);
data.claims.push(...claims);
data.events.push(groupEvent);
data.memberEvents.push(...memberTopics);

for (const person of people) {
  const memberTopic = memberTopics.find((row) => row.id === person.candidateId);
  const identity = person.identity;
  identity.source_ids = Array.from(new Set([...(identity.source_ids ?? []), S[4]]));
  identity.membership_years_verified = Array.from(new Set([...(identity.membership_years_verified ?? []), 2010])).sort((a, b) => a - b);
  identity.roster_source_status += '; H350 records one 2010 Anime Expo M&G presence reported by a single attendee; exact date, stage appearance and continuous membership interval are not inferred';
  identity.event_count_by_verified_year['2010'] = (identity.event_count_by_verified_year['2010'] ?? 0) + 1;
  identity.member_event_candidates.push({ id: person.candidateId, event_date: '2010', event_year: 2010, kind: memberTopic.kind,
    topic_group: topic, source_ids: [S[4]], verification_status: memberTopic.verification_status, counted_toward_member_year_target: true });
  person.cohort.source_ids = Array.from(new Set([...(person.cohort.source_ids ?? []), S[4]]));
  person.cohort.verification_status = Array.from(new Set([...(person.cohort.verification_status ?? []),
    'H350 adds one year-only Anime Expo M&G topic based on one 2010 attendee report; no exact day or concert-stage presence inferred.']));
  if (!person.cohort.membership_years_verified.includes(2010)) person.cohort.membership_years_verified.push(2010);
  person.year.counted_topic_ids.push(topic);
  person.year.counted_topic_count = person.year.counted_topic_ids.length;
  person.year.coverage_status = person.year.counted_topic_count >= person.year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  person.year.assigned_target_status = person.year.counted_topic_count >= person.year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  data.roster.date_evidence.push({
    member_id: identity.id, cohort_label: person.cohortLabel, cohort_path_labels: [person.cohortLabel], fact_type: 'year_specific_presence_only',
    date_value: '2010', date_precision: 'year', source_ids: [S[4]], event_kind: memberTopic.kind, topic_group: topic,
    status: 'H350: one attendee account names this member at the Anime Expo meet-and-greet; the exact encounter date is not clear and no concert-stage presence or continuous membership interval is inferred',
    interpretation: 'Year-only public-work evidence from one participant’s 2010 report; not an exact presence date, formal accession/departure date, complete live cast or uninterrupted membership interval.',
  });
}

data.coverage.counts.source_member_event_candidate_rows = data.memberEvents.length;
data.coverage.counts.known_verified_member_year_records = data.coverage.member_years.length;
data.coverage.counts.member_years_meeting_assigned_topic_target = data.coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
data.coverage.counts.member_years_below_assigned_topic_target = data.coverage.member_years.length - data.coverage.counts.member_years_meeting_assigned_topic_target;
data.coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = data.coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
data.coverage.counts.verified_member_year_denominator = null;
data.coverage.updated_at = '2026-11-16';

for (const label of new Set(people.map((person) => person.cohortLabel))) {
  const cohortIndex = data.coverage.cohorts.findIndex((row) => row.cohort_label === label);
  assert(cohortIndex >= 0, `Missing aggregate cohort ${label}.`);
  const cohort = data.coverage.cohorts[cohortIndex];
  const group = people.filter((person) => person.cohortLabel === label);
  cohort.known_verified_member_year_count = data.coverage.member_years.filter((row) => row.cohort_label === label || row.cohort_labels?.includes(label)).length;
  cohort.member_event_candidate_record_count += group.length;
  cohort.member_event_candidate_ids = Array.from(new Set([...(cohort.member_event_candidate_ids ?? []), ...group.map((person) => person.candidateId)]));
  cohort.member_ids = Array.from(new Set([...(cohort.member_ids ?? []), ...group.map((person) => person.identity.id)]));
  cohort.member_year_record_ids = Array.from(new Set([...(cohort.member_year_record_ids ?? []), ...group.map((person) => `${person.identity.id}@2010`)]));
}
data.roster.counts.known_date_presence_member_year_records = data.coverage.member_years.length;
data.roster.counts.member_date_evidence_facts = data.roster.date_evidence.length;
data.roster.counts.full_member_year_denominator = null;
data.roster.counts.full_roster_denominator = null;
data.roster.updated_at = '2026-11-16';

const priorRow = data.matrix.rows.find((row) => row.id === 'H349');
assert(priorRow, 'Missing H349 matrix template.');
data.matrix.rows.push({ ...JSON.parse(JSON.stringify(priorRow)), ...matrixRow });
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;

for (const key of ['sources', 'claims', 'events', 'memberEvents', 'coverage', 'roster', 'matrix']) write(files[key], data[key]);
writeFileSync(path.resolve(root, reportPath), `${report}\n`, 'utf8');

Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  member_event_candidates: data.memberEvents.length, member_date_evidence_facts: data.roster.counts.member_date_evidence_facts,
  unique_member_identity_records: data.coverage.counts.unique_member_identity_records,
  known_verified_member_year_records: data.coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: 'H350', latest_batch: 'H350',
  latest_research_batch_note: 'H350 indexes AKB48’s 2010 Los Angeles Anime Expo invitation, provisional 16-member live list, event-wide local reports and one attendee’s year-only M&G account; member topics are shared and source-limited.',
  latest_batch_note: 'H350 keeps the official schedule, pre-event forecast, local opening-day estimate and one attendee’s M&G account distinct; no final concert cast or M&G odds inferred.',
  latest: 'H350: Anime Expo 2010 Los Angeles invitation and scheduled live, local event reporting and eight shared attendee-reported M&G topics; all player paths research-only.',
  latest_batch_runtime_changed: false, latest_batch_sources_added: 5, latest_batch_claims_added: 5,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 8,
  latest_batch_member_event_candidates_added: 8, latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0,
  latest_batch_identity_records_added: 0, latest_batch_completed_member_topics: 8, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: names, latest_batch_member_year_pairs: names.map((name) => `${name}@2010`), latest_batch_topic_counts: { [topic]: 8 },
  latest_batch_date_presence_facts_added: 0, h350_sources_added: 5, h350_claims_added: 5, h350_group_events_added: 1,
  h350_member_event_candidates_added: 8, h350_new_member_years_added: 0, h350_date_evidence_facts_added: 8, h350_runtime_changed: false,
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H350 ingested; run only the R15 research-data validator. Research validation does not establish playable runtime or browser behavior.', research_validation_run_at: null,
});
data.summary.member_year_coverage = { ...data.summary.member_year_coverage,
  known_verified_member_year_records: data.coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null };
write(files.summary, data.summary);

console.log(JSON.stringify({ batch: 'H350', added: { sources: 5, claims: 5, groupEvents: 1, memberTopicCandidates: 8,
  newMemberYears: 0, identities: 0, exactPresenceDates: 0, yearOnlyMemberEvidenceFacts: 8 },
  totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberEventCandidates: data.memberEvents.length,
    identities: data.coverage.counts.unique_member_identity_records, knownMemberYears: data.coverage.counts.known_verified_member_year_records,
    dateEvidenceFacts: data.roster.counts.member_date_evidence_facts, matrix: data.matrix.counts }, backup: backupDir, report: reportPath }, null, 2));
