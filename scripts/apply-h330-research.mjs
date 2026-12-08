import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const paths = {
  sources: `${corpus}/sources.json`,
  claims: `${corpus}/claims.json`,
  events: `${corpus}/events.json`,
  memberEvents: `${corpus}/member-events.json`,
  coverage: `${chronology}/member-year-coverage.json`,
  roster: `${chronology}/member-roster-register.json`,
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const data = Object.fromEntries(Object.entries(paths).map(([key, file]) => [key, read(file)]));
const before = { sources: 1395, claims: 1403, events: 1081, memberEvents: 4015, identities: 421, years: 991, dateFacts: 2592, rows: 317, checks: 316, gaps: 300, latest: 'H329' };
assert(data.sources.length === before.sources && data.claims.length === before.claims && data.events.length === before.events && data.memberEvents.length === before.memberEvents, 'H330 baseline corpus changed; reconcile before applying.');
assert(data.coverage.counts.unique_member_identity_records === before.identities && data.coverage.counts.known_verified_member_year_records === before.years && data.roster.counts.member_date_evidence_facts === before.dateFacts, 'H330 identity/year/date baseline changed; reconcile before applying.');
assert(data.matrix.counts.rows === before.rows && data.matrix.counts.checks === before.checks && data.matrix.counts.gap === before.gaps && data.summary.latest_research_batch === before.latest, 'H330 matrix/latest-batch baseline changed; reconcile before applying.');

const ids = {
  sources: ['AKB15-S1397', 'AKB15-S1398', 'AKB15-S1399', 'AKB15-S1400', 'AKB15-S1401'],
  claims: ['AKB15-C1404', 'AKB15-C1405', 'AKB15-C1406', 'AKB15-C1407', 'AKB15-C1408'],
  event: 'akb-2010-huis-ten-bosch-day-and-heavy-rotation-handshake',
  topic: 'akb_2010_huis_ten_bosch_akb48_day_and_heavy_rotation_handshake',
  matrix: 'H330',
};
const urls = [
  'https://www.his.co.jp/assets/n_sho_20100723.pdf',
  'https://www.akb48.co.jp/news/detailpage/5453',
  'https://www.huistenbosch.co.jp/aboutus/company/pdf/100823_prs08.pdf',
  'https://www.akb48.co.jp/news/detailpage/5412',
  'https://www.akb48.co.jp/news/detailpage/6342',
];
assert(!data.sources.some((row) => ids.sources.includes(row.id) || urls.includes(row.url)), 'H330 source ID or URL already exists; inspect before continuing.');
assert(!data.claims.some((row) => ids.claims.includes(row.id)) && !data.events.some((row) => row.id === ids.event) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H330 claim, event or matrix ID already exists.');
assert(!data.memberEvents.some((row) => row.topic_group === ids.topic), 'H330 member topic already exists; reconcile rather than duplicate.');
assert(!(()=>{try{return readFileSync(path.resolve(root,'docs/research/akb-2010-huis-ten-bosch-akb48-day-h330.md'),'utf8')}catch{return null}})(), 'H330 report already exists.');

const sourceRows = [
  {
    id: ids.sources[0], title: 'H.I.S.官方新聞稿：AKB48×ハウステンボス TOUR', url: urls[0], published_at: '2010-07-23',
    publication_date_status: 'H.I.S. PDF press release is dated 2010-07-23; no publication time or timezone shown.', retrieved_at: '2026-11-16',
    source_level: 'A_official_tour_operator_press_release_directly_opened',
    observed_via: 'Directly opened H.I.S. press-release PDF. It describes an announced package tour to AKB48 events at Huis Ten Bosch: Aug 25 three-day departures from Tokyo, Osaka and Nagoya (from ¥62,800, ¥57,800, ¥65,800 respectively) and an Aug 26 two-day Tokyo departure from ¥54,800. The four listed package variants share a 400-person minimum operating threshold, online-only applications from 2010-07-23 17:00 to 2010-07-29 12:00, and a package-tour-only special live. The release says the regular-edition handshake also required a separate CD event ticket, and that separate Kyushu day bus tours from Fukuoka, Saga, Nagasaki and Sasebo were planned for sale from Aug 5. These are advertised terms, not evidence that a route operated, sold out, or that any player travelled.',
    content_sensitivity: 'Public tour offer and access-rule metadata; no copyrighted media reproduced.', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [ids.claims[0]], retrieval_status: 'Direct H.I.S. corporate press-release PDF opened; original package site and completed booking data not reviewed.',
  },
  {
    id: ids.sources[1], title: 'AKB48官方公告：九州各都市發着的ハウステンボス巴士團', url: urls[1], published_at: '2010-08-04',
    publication_date_status: 'Official AKB48 news page directly displays 2010-08-04; no time or timezone shown.', retrieved_at: '2026-11-16',
    source_level: 'A_official_contemporaneous_tour_access_notice_directly_opened',
    observed_via: 'Directly opened AKB48 official notice. It lists H.I.S. bus-tour origins at 博多, 小倉, 佐賀, 鹿児島, 宮崎, 長崎, 大分, 別府, 熊本 and 佐世保. Tour benefits advertised include a H.I.S.-participant-only roughly one-hour original live, Huis Ten Bosch admission, a member-photo pass case and archival video on the bus; attraction entry costs extra. Online applications were scheduled through 2010-08-11 24:00 with selection results to be announced Aug 12. The notice does not show fare, route capacity, result, participant count or actual live completion.',
    content_sensitivity: 'Public tour-origin and advertised benefit metadata only.', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [ids.claims[1]], retrieval_status: 'Direct AKB48 official notice opened; linked H.I.S. booking pages were not reviewed.',
  },
  {
    id: ids.sources[2], title: 'ハウステンボス官方新聞稿：2010-08-26 AKB48 DAY預定表及名單', url: urls[2], published_at: '2010-08-23',
    publication_date_status: 'Huis Ten Bosch press-release PDF is dated 2010-08-23.', retrieved_at: '2026-11-16',
    source_level: 'A_official_venue_press_release_directly_opened',
    observed_via: 'Directly opened Huis Ten Bosch corporate PDF. It gives the Aug 26 AKB48 DAY plan: canal-boat parade 12:00–12:30, member one-day-manager greetings at four attractions 13:00–14:45 (each attraction required separate admission), and a 15:30–16:00 talk at Alexander Plaza. It lists 20 members as expected to attend as of Aug 23 and names 12 handshake participants for the separate Palace Huis Ten Bosch event. The release describes the future schedule; it is not a day-of completion report or a complete attendance roster.',
    content_sensitivity: 'Public scheduled event metadata; no photographs or full copyrighted media copied.', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [ids.claims[2]], retrieval_status: 'Direct Huis Ten Bosch corporate press-release PDF opened; its event details are preserved as scheduled/planned unless supported by a later report.',
  },
  {
    id: ids.sources[3], title: 'AKB48官方公告：ハウステンボス握手會票務、會場及觀覽規則', url: urls[3], published_at: '2010-08-24',
    publication_date_status: 'Official AKB48 news page directly displays 2010-08-24; no time or timezone shown.', retrieved_at: '2026-11-16',
    source_level: 'A_official_contemporaneous_event_access_notice_directly_opened',
    observed_via: 'Directly opened AKB48 official event notice. It requires a regular-edition Heavy Rotation first-press event ticket, one ticket per participant for one handshake, and separate personally collected random block/number tickets for mini-live and talk viewing. The Palace venue is in the free zone; non-park visitors are directed to West Gate. Walking from the main entrance takes about 30 minutes; a temporary bus was listed 07:30–10:30 at ¥150 one way, followed by about five minutes downhill on foot. The notice scheduled ticket distribution 09:00–15:00, event start 12:00 and handshake close 15:30; it warns that mini-live/talk admission may be limited if attendance greatly exceeds expectations while saying all customers may join the handshake. Transportation and accommodation are at the visitor’s expense; transfers/resales and recording are prohibited. The separately advertised AKB48×Huis Ten Bosch activity occupied the paid zone.',
    content_sensitivity: 'Public participation and crowd-management rules; no private fan data.', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [ids.claims[3]], retrieval_status: 'Direct AKB48 official notice opened through the event access and restrictions sections; no individual ticket result or turnout inferred.',
  },
  {
    id: ids.sources[4], title: 'AKB48官方活動後報告：Heavy Rotationハウステンボス全國握手會', url: urls[4], published_at: '2010-08-26',
    publication_date_status: 'Official AKB48 report directly displays 2010-08-26 and says the handshake event took place that day.', retrieved_at: '2026-11-16',
    source_level: 'A_official_same_day_post_event_report_directly_opened',
    observed_via: 'Directly opened AKB48 same-day report. It states the regular-edition Heavy Rotation national handshake event was held at Huis Ten Bosch and reports three unit songs: 「ハート型ウィルス」 with 大島優子・宮澤佐江・高城亜樹; 「ツンデレ！」 with 板野友美・北原里英・あみな (mapped to 佐藤亜美菜 using the full-name Aug 24 official participant list); and 「渚のチェリー」 with 前田敦子・小野恵令奈・峯岸みなみ・前田あみ (mapped to 前田亜美 using that list). It also names 高橋みなみ and 宮澤佐江 in a short sketch role. This confirms the named stage participants, not a complete day-of roster, unique attendee count, or every scheduled AKB48 DAY activity. The account’s impressions are not treated as population sentiment.',
    content_sensitivity: 'Public event report and named public-stage roles; avoids inferred private relationships or fan reactions.', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [ids.claims[4]], retrieval_status: 'Direct same-day official report opened through the described live units and roles; complete event cast and non-handshake side-activity completion were not found here.',
  },
];

const claimRows = [
  {
    id: ids.claims[0], claim: 'H.I.S.於2010-07-23公布AKB48×ハウステンボス TOUR：8月25日有東京／大阪／名古屋出發三日團，起價分別62,800／57,800／65,800円；8月26日另有東京出發兩日團，54,800円起。四種行程合計最少催行人員400名，網上受理期間為7月23日17:00至7月29日12:00，包含團員限定約一小時special live。另述九州四城市巴士團預計8月5日開賣。這些是公開募集條款與計畫，不證明任何一團實際成行、售罄或個人參加。',
    source_ids: [ids.sources[0]], event_date: '2010-07-23/2010-08-26', known_since: '2010-07-23', valid_from: null, valid_to: null,
    date_precision: 'Package release and application window are dated; no time-zone information is supplied.', verification_status: 'Directly opened H.I.S. release gives the announced origins, duration, starting fares, 400-person minimum, online application window and package-only live.',
    claim_type: '2010_AKB48_HUIS_TEN_BOSCH_TOUR_OFFER', module: 'GROUP_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'Public travel product terms.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'These were advertised terms. The minimum is a condition for operation, not an actual booking/attendance count. Fare is “from” pricing; hotel/flight details and later changes are not recovered. The announcement says the handshake required a separately acquired CD event ticket. The package-only live was announced but no source in this batch confirms it took place.',
    content_review_status: 'An authored player may compare a listed fare, work leave, caregiving and travel distance or skip the package. Do not make purchase, tour operation, ticket win or live attendance automatic. This is research-only narrative design.',
  },
  {
    id: ids.claims[1], claim: 'AKB48官方2010-08-04公告列九州巴士團10個發着城市：博多、小倉、佐賀、鹿児島、宮崎、長崎、大分、別府、熊本、佐世保。公告宣傳H.I.S.參加者限定約一小時live、ハウステンボス入場券、成員生寫真pass case與車內影像；遊樂設施另收費。網上申請截止8月11日24:00，公告稱8月12日抽選結果公布。票價、名額、結果與成行狀態未核。',
    source_ids: [ids.sources[1]], event_date: '2010-08-04/2010-08-12', known_since: '2010-08-04', valid_from: null, valid_to: null,
    date_precision: 'Official notice date and scheduled closing/result dates; no time-zone information supplied.', verification_status: 'Direct official notice lists the ten bus departure cities and advertised tour features, application deadline and scheduled result date.',
    claim_type: '2010_AKB48_HUIS_TEN_BOSCH_KYUSHU_BUS_TOUR', module: 'GROUP_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'Public travel offer metadata.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The official August 4 update lists ten cities, distinct from H.I.S. July 23 press release’s earlier four-city outline. Preserve the publication sequence; do not treat it as proof the earlier notice was false. Fares, route results and actual operation remain unknown.',
    content_review_status: 'The ten departure origins can shape fictional regional travel options only if matching historical player location and time are modelled; fares and availability remain unknown. Research-only.',
  },
  {
    id: ids.claims[2], claim: 'ハウステンボス2010-08-23新聞稿把AKB48 DAY列為8月26日預定活動：運河船巡遊12:00–12:30、四處遊樂設施的一日館長活動13:00–14:45、アレキサンダー広場talk 15:30–16:00；各遊樂設施需另付入場費。新聞稿稱20名成員預定到場，另具名握手會參加名單。此為行前安排，不能單獨證明活動完成或當日全體出席。',
    source_ids: [ids.sources[2]], event_date: '2010-08-26', known_since: '2010-08-23', valid_from: null, valid_to: null,
    date_precision: 'Venue release date 2010-08-23; event and activity times are scheduled local clock times, timezone not restated.', verification_status: 'Direct Huis Ten Bosch corporate release lists planned activities and calls 20 AKB48 members expected; not a post-event attendance report.',
    claim_type: '2010_HUIS_TEN_BOSCH_AKB48_DAY_SCHEDULE', module: 'GROUP_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'Public event schedule and planned roster.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Schedule and 20-person count are forecasts on Aug 23; the source says changes may occur. Keep the park’s paid-zone activities separate from the Palace handshake venue in the free zone. No full attendance list or completion evidence is inferred.',
    content_review_status: 'A fictional visitor may choose a free-zone handshake/live route, pay for a planned attraction, attempt a tour, or avoid the overlapping daytime schedule. Do not present every advertised component as completed; research-only.',
  },
  {
    id: ids.claims[3], claim: 'AKB48官方2010-08-24票務公告要求持《ヘビーローテーション》通常盤初回製造版的活動參加券；每人每張券握手一次。現場另發本人領取的隨機區塊／號碼券；若來場人數遠超預期，mini-live與talk可限制入場，但公告稱握手會仍讓所有來場者參加。會場位於free zone，園外訪客由West Gate入場；由正門步行約30分鐘，臨時巴士2010-08-26 7:30–10:30單程150円，再步行約5分鐘。交通與住宿由訪客自負；轉讓、轉售與錄影禁止。',
    source_ids: [ids.sources[3]], event_date: '2010-08-24/2010-08-26', known_since: '2010-08-24', valid_from: null, valid_to: null,
    date_precision: 'Advance notice published Aug 24; the temporary bus is limited to Aug 26 07:30–10:30 as printed, timezone not specified.', verification_status: 'Directly opened official notice describes the dated venue, eligibility, lottery-style viewing blocks, shuttle, schedule, and participation restrictions.',
    claim_type: '2010_HUIS_TEN_BOSCH_HANDSHAKE_ACCESS_AND_CROWD_RULES', module: 'GROUP_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'Public event logistics and participation policy.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Rules and schedule are an advance notice, not proof of one player’s ticket, transport, access, actual crowd restriction, or handshake. The free-zone distinction applies to the Palace event; separate AKB×Huis Ten Bosch activities are described as paid-zone content. No guaranteed queue position or front-area priority is implied.',
    content_review_status: 'A local player with the required ticket and available time may consider the West Gate route; someone farther away can compare transport/lodging and work leave; anyone may decline or miss it. Chance to view the mini-live is distinct from the listed handshake eligibility. Research-only.',
  },
  {
    id: ids.claims[4], claim: 'AKB48官方2010-08-26同日報告確認《ヘビーローテーション》全国通常盤握手會在長崎ハウステンボス舉行，並記錄三組unit演出：「ハート型ウィルス」大島優子・宮澤佐江・高城亜樹、「ツンデレ！」板野友美・北原里英・佐藤亜美菜、「渚のチェリー」前田敦子・小野恵令奈・峯岸みなみ・前田亜美；另記高橋みなみ、宮澤佐江參與短劇角色。這是具名stage片段，不是完整日程、完整出演名冊或到場人數。',
    source_ids: [ids.sources[4], ids.sources[3]], event_date: '2010-08-26', known_since: '2010-08-26', valid_from: null, valid_to: null,
    date_precision: 'Official same-day report identifies the event date; exact time for each song/role is not specified.', verification_status: 'Same-day official report says the handshake event was held and names participants in three unit songs and a sketch; Aug 24 official list supports mapping abbreviated names.',
    claim_type: '2010_HUIS_TEN_BOSCH_HEAVY_ROTATION_HANDSHAKE_LIVE_REPORT', module: 'GROUP_PUBLIC_WORK_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'Public group performance metadata; no private fan-member relation inferred.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Only the named report excerpt is preserved. The August 23 venue schedule and August 4 tour offer are plans; this Aug 26 report does not confirm the package-only special live, parade, all one-day-manager stations or the separate paid-zone talk. The report’s “many visitors” is authorial thanks, not an audited count.',
    content_review_status: 'A newly interested viewer may remember one unit song; a fan may recognize stage roles; a worker or distant overseas player may only hear about it later or never encounter it. These are authored fictional responses, not evidence of actual audience reaction. No real member dialogue to the player is created; research-only.',
  },
];

const memberDefs = [
  ['大島優子','oshima-yuko','Performed in 「ハート型ウィルス」 as one of the three named members.'],
  ['宮澤佐江','miyazawa-sae','Performed in 「ハート型ウィルス」 and was named in the sketch as a friend role.'],
  ['高城亜樹','takajo-aki','Performed in 「ハート型ウィルス」.'],
  ['板野友美','itano-tomomi','Performed in 「ツンデレ！」.'],
  ['北原里英','kitahara-rie','Performed in 「ツンデレ！」 and was named in the family sketch.'],
  ['佐藤亜美菜','sato-amiina','Named as 「あみな」 in 「ツンデレ！」; the full-name Aug 24 official list supports identity mapping.'],
  ['前田敦子','maeda-atsuko','Performed in 「渚のチェリー」.'],
  ['小野恵令奈','ono-erena','Performed in 「渚のチェリー」 and was named in the family sketch.'],
  ['峯岸みなみ','minegishi-minami','Performed in 「渚のチェリー」.'],
  ['前田亜美','maeda-ami','Named as 「前田あみ」 in 「渚のチェリー」 and the family sketch; the full-name Aug 24 official list supports identity mapping.'],
  ['高橋みなみ','takahashi-minami','Named in the sketch as a friend role; not counted as a unit-song performer.'],
];
const memberRows = memberDefs.map(([name, slug, role]) => {
  const identity = data.coverage.members.find((person) => person.name_ja === name);
  const year = data.coverage.member_years.find((row) => row.member_id === identity?.id && row.year === 2010);
  assert(identity && year, `H330 requires existing canonical identity and 2010 lower-bound year for ${name}; do not create an identity or person-year from this event.`);
  const canonical = data.memberEvents.find((row) => row.member_id === identity.id);
  assert(canonical, `H330 requires a canonical member-event row for ${name}.`);
  assert(!year.counted_topic_ids.includes(ids.topic), `H330 duplicate member-year topic for ${name}.`);
  const generation = canonical.generation;
  const historicalKami8 = (year.assigned_priority_groups ?? []).includes('historical_kami8') || (identity.research_priority_groups ?? []).includes('historical_kami8');
  const target = historicalKami8 ? 'historical_kami8_priority_8_topics' : generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics';
  const id = `akb15-member-h330-huis-ten-bosch-${slug}-2010-08-26`;
  return {
    id, generation, cohort: canonical.cohort, member_id: identity.id, member_name_ja: name,
    event_date: '2010-08-26', announcement_date: '2010-08-26', known_since: '2010-08-26',
    kind: 'official_same_day_report_named_member_in_huis_ten_bosch_performance_or_sketch',
    participation_role: role, topic_group: ids.topic, related_event_id: ids.event, related_event_ids: [ids.event],
    source_ids: [ids.sources[3], ids.sources[4]], claim_ids: [ids.claims[3], ids.claims[4]],
    verification_status: 'AKB48 official same-day report names this member in a specific unit song or short-sketch role; the August 24 official participant schedule supports abbreviated-name mapping. This is date-specific event presence, not a formal membership boundary or complete event roster.',
    content_sensitivity: 'public_group_performance_metadata; no private dialogue or parasocial relationship inferred',
    member_year_counted: true, research_target_tier: target,
    playability: 'research_only; a source-backed public stage moment may seed a fictional media/live encounter, but does not prove a player travelled, watched, bought a CD or felt a particular reaction.',
    date_precision: 'The same-day official report is dated 2010-08-26; specific unit/sketch time is not reported.',
    scope_note: `One shared 2010 Huis Ten Bosch topic for ${name}: ${role} It does not claim that this was the member’s only work or a private response to fans.`,
  };
});

const event = {
  id: ids.event, generation: null, member_ids: memberRows.map((row) => row.member_id), member_names_ja: memberRows.map((row) => row.member_name_ja),
  event_date: '2010-08-26', known_since: '2010-07-23', kind: 'huis_ten_bosch_akb48_day_heavy_rotation_handshake_and_tour_access',
  source_ids: ids.sources, claim_ids: ids.claims,
  verification_status: 'The regular-edition Heavy Rotation handshake event and named mini-live units are confirmed by the same-day AKB48 official report. Tour-only special live and Huis Ten Bosch parade/one-day-manager/paid-zone talk appear in advance sources but their completion is not confirmed in this batch.',
  actual_attendance: 'The official same-day report confirms the handshake event took place and names participants for three mini-live unit songs plus a short sketch. No unique visitor count, full day-of roster, individual player attendance, or package-tour operation is established.',
  playability: 'research_only; authored routes can distinguish a local visitor with a first-press CD ticket, an online H.I.S. tour applicant, a player constrained by work/school/transport, and a player who only reads later. No booking, lottery win, park visit, ticket acquisition or fan-feeling change is automatic; not connected to runtime.',
  scope_note: 'Separate three access layers: (1) the Palace handshake/mini-live in the free zone, with a CD event ticket and random personally collected viewing block; (2) AKB48 DAY park activities listed for the paid zone, whose schedule is only planned in the venue release; (3) the H.I.S.-participant-only special live, advertised but not confirmed completed here. The venue’s Aug 23 list of 20 expected members is not an actual attendance roster. Keep the Aug 24 randomized stage block distinct from handshake eligibility. Weather, turnout numbers, all side-event completion, tour operation and user access remain unknown.',
};

const reportPath = 'docs/research/akb-2010-huis-ten-bosch-akb48-day-h330.md';
const report = `# H330｜2010「AKB48 DAY」與ハウステンボス《ヘビーローテーション》握手會

**研究日期：2026-11-16｜資料狀態：已核公告及同日活動報告；玩家遭遇research-only，未接runtime、存檔或replay。**

## 活動怎樣分成幾層

2010年7月23日，H.I.S.公布從東京、大阪、名古屋出發的套裝行程：8月25日出發的三日團由62,800円起；8月26日東京出發兩日團由54,800円起。網上受理至7月29日中午，四種行程合計最少催行人員為400名，並宣傳「團員限定」約一小時特別Live。這是旅行社開出的條件與計畫；本次沒有找到成團／售出數據或特別Live的事後完成報告。H.I.S.同一份新聞稿說握手會仍需另備CD參加券。[H.I.S.新聞稿](https://www.his.co.jp/assets/n_sho_20100723.pdf)

8月4日，AKB48官方公告補充九州巴士團的發着地：博多、小倉、佐賀、鹿児島、宮崎、長崎、大分、別府、熊本及佐世保。它列出團員限定live、園區入場券等宣傳項目，並稱8月11日24時截止、8月12日公布抽選結果；票價、名額與實際成團結果仍未核實。這份較後的公告列十個出發城市，保留它與H.I.S.7月23日稿件早期四城市計畫之間的公告時間差。[AKB48官方巴士團公告](https://www.akb48.co.jp/news/detailpage/5453)

## 園區活動與握手會不可混成一張門票

ハウステンボス8月23日的預告把巡河船、四處設施的一日館長和アレキサンダー広場talk排進8月26日；20名成員被標作「來場預定」，遊樂設施另收費。這是行前安排，並非完整到場名冊或事後核實。[ハウステンボス官方新聞稿](https://www.huistenbosch.co.jp/aboutus/company/pdf/100823_prs08.pdf)

AKB48 8月24日的票務公告則把握手／mini-live會場列在Palace的free zone：需持《ヘビーローテーション》通常盤初回製造版內的參加券，一張券可握手一次；本人到場領取的隨機整理區塊另管mini-live與talk觀覽，若人數遠超預期可限制其入場。園外人士由West Gate前往；公告列正門步行約30分鐘，或在07:30–10:30搭單程150円臨時巴士，再步行約5分鐘。交通住宿自費，禁止轉讓、轉售與錄影。AKB公告另把同時舉行的AKB×ハウステンボス活動標成paid zone。預告的握手資格、舞台觀覽和付費園區活動是不同門檻，不能互相代替。[AKB48官方參加與交通公告](https://www.akb48.co.jp/news/detailpage/5412)

## 同日報告確認了甚麼

AKB48官方8月26日報告確認握手活動當日舉行，並記載三組mini-live unit：大島優子・宮澤佐江・高城亜樹唱「ハート型ウィルス」；板野友美・北原里英・佐藤亜美菜唱「ツンデレ！」；前田敦子・小野恵令奈・峯岸みなみ・前田亜美唱「渚のチェリー」。報告另記高橋みなみ、宮澤佐江參與短劇角色。官方8月24日全名名單協助對照報告中的「あみな」「前田あみ」。因此這11人各新增一項共同活動題材與2010-08-26的單日公開工作presence；沒有新增身份或人年，亦不推成正式加入／離隊日期。[AKB48官方同日活動報告](https://www.akb48.co.jp/news/detailpage/6342)

同日文章未證明H.I.S.限定live、巡河、每處一日館長及paid zone talk實際完成；也沒有核實人數、完整到場名單或每位玩家的接觸。文章中的「很多人」與工作人員主觀描述不作統計。只能把三個具名unit與角色當作已報告的公開片段。

## 可供模擬的原創遭遇（未實裝）

2010年暑假，玩家可能從旅行社廣告看見一個「Live藏在套裝團內」的遠征，也可能只收到同學分享的單曲握手券消息。九州居民可以比較十個巴士出發點與輪班表；東京／大阪／名古屋的上班族要把數萬円旅費、請假及多日行程放在一起權衡。即使到場，free zone握手會的參加券與mini-live隨機觀覽區塊仍是兩個條件；排不到／看不到mini-live，不代表不能握手。有人只跑CD券活動、有人只想看園區巡遊、有人因星期四要上學或上班而改看報告，也有人不感興趣或多年後才從「ツンデレ！」片段回坑。

這些人物感受及選擇是原創虛構；史實只有公告規則與官方報告。費用、旅團成敗、抽選結果、CD可得性、玩家地區收訊及成員對玩家的私人好感均不可自動推定。玩家可以不買、不申請、延期、錯過或只記住一首歌；稱號應由長期實際經歷形成，不以消費作唯一成功標準。

## 入庫差異與缺口

- 新增5來源、5主張、1團體事件、11個具名公開stage題材及11筆單日presence；既有11名canonical身份及2010人年均沿用，沒有建立新身份／連續在籍邊界。
- 8月23日的20人預告名單沒有被當作當日到場證據；無法由本批來源確認H.I.S.限定Live、paid-zone完整活動、套裝團成行結果及實際觀眾數。
- 完整演出曲目、握手會列隊時長、CD券售出量、活動臨時改動、每個出發點實際班次／票價及海外玩家通路仍未知。
- 本批所有玩家遭遇和選擇仍為research-only；未改runtime、存檔、replay或0.11凍結。
`;

const matrixRow = {
  id: ids.matrix, subject: '2010長崎ハウステンボスAKB48 DAY：旅行團限定Live、free-zone握手會與paid-zone活動分層', year_range: '2010-07-23/2010-08-26',
  claim_ids: ids.claims, claim_source: paths.claims,
  research_status: 'H.I.S.旅行社與AKB官方公告可核旅程方案、九州巴士出發城市、團限定Live宣傳、CD券門檻、free zone交通及觀覽整理券規則；ハウステンボス行前稿列20名預定人員及園區日程。同日AKB官方確認握手活動實施並列三組unit與短劇角色。旅團成行與團限定Live、運河巡遊和paid-zone活動完成狀態未知。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把活動切成free-zone握手／mini-live、paid-zone「AKB48 DAY」與H.I.S.團限定Live三種入口。使用官方列出的費用、窗口、出發城市、CD券條件、隨機觀覽區塊、free-zone路線和臨時巴士資訊；不能把公布名額、計畫或予定cast當實際成團／到場。mini-live可因人數限制，握手券不等同隨機觀覽區塊。保留旅行時間、請假、照護、交通與資源差異；拒絕、錯過、延後看報道或從單曲／unit歌入坑都可以合流。只把同日官方實報的11名公開表演／短劇角色列為具名topic，不把20名預定名單全作實到。所有遭遇research-only，未接runtime／存檔／replay。',
  evidence: [...ids.sources.map((id) => `${paths.sources}#${id}`), ...ids.claims.map((id) => `${paths.claims}#${id}`), `${paths.events}#${ids.event}`, `${paths.memberEvents}#${ids.topic}`, reportPath],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Historical access rules are not player attendance evidence. The 2010-08-23 20-member roster and paid-zone schedule are future plans; actual travel package operation and limited live were not confirmed. Preserve the named Aug 26 mini-live units as a source-limited same-day report.',
};

const backupDir = path.resolve(root, 'output/r15/backups/h330-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(paths)) copyFileSync(path.resolve(root, file), path.join(backupDir, path.basename(file)));
copyFileSync(path.resolve(root, 'scripts/validate-r15-research.mjs'), path.join(backupDir, 'validate-r15-research.mjs'));

data.sources.push(...sourceRows);
data.claims.push(...claimRows);
data.events.push(event);
data.memberEvents.push(...memberRows);
for (const row of memberRows) {
  const person = data.coverage.members.find((candidate) => candidate.id === row.member_id);
  const year = data.coverage.member_years.find((candidate) => candidate.member_id === row.member_id && candidate.year === 2010);
  person.member_event_candidates.push({
    id: row.id, event_date: row.event_date, event_year: 2010, kind: row.kind, topic_group: ids.topic,
    source_ids: [...row.source_ids], verification_status: row.verification_status, counted_toward_member_year_target: true,
  });
  person.event_count_by_verified_year['2010'] = (person.event_count_by_verified_year['2010'] ?? 0) + 1;
  year.counted_topic_ids.push(ids.topic);
  year.counted_topic_count = year.counted_topic_ids.length;
  const status = year.counted_topic_count >= year.required_topic_count;
  year.coverage_status = status ? 'meets_minimum_topic_target' : 'below_minimum_topic_target';
  year.assigned_target_status = status ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  person.membership_intervals_verified.push({
    activity_presence_at: '2010-08-26', valid_from: null, valid_to: null, source_ids: [ids.sources[4]],
    verification_status: `AKB48 same-day official event report names ${row.member_name_ja} in a public unit performance or sketch at Huis Ten Bosch; date-specific presence only, no continuous membership interval inferred.`,
  });
  data.roster.date_evidence.push({
    member_id: row.member_id, cohort_label: row.cohort, cohort_path_labels: [row.cohort], fact_type: 'date_specific_public_activity_presence',
    date_value: '2010-08-26', date_precision: 'day', source_ids: [ids.sources[4]],
    status: `verified_named_public_stage_presence_on_one_date_only; official same-day report names ${row.member_name_ja}; no formal membership boundary inferred`,
    interpretation: row.participation_role,
  });
}
const perGeneration = new Map();
for (const row of memberRows) perGeneration.set(row.cohort, (perGeneration.get(row.cohort) ?? 0) + 1);
for (const cohort of data.roster.cohorts) {
  const increment = perGeneration.get(cohort.cohort_label) ?? 0;
  cohort.date_specific_presence_fact_count += increment;
}
data.coverage.counts.source_member_event_candidate_rows = data.memberEvents.length;
data.coverage.counts.member_years_meeting_assigned_topic_target = data.coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
data.coverage.counts.member_years_below_assigned_topic_target = data.coverage.member_years.length - data.coverage.counts.member_years_meeting_assigned_topic_target;
data.coverage.updated_at = '2026-11-16';
data.roster.counts.member_date_evidence_facts = data.roster.date_evidence.length;
data.roster.updated_at = '2026-11-16';

data.matrix.rows.push(matrixRow);
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;

writeFileSync(path.resolve(root, reportPath), report, 'utf8');
write(paths.sources, data.sources); write(paths.claims, data.claims); write(paths.events, data.events); write(paths.memberEvents, data.memberEvents);
write(paths.coverage, data.coverage); write(paths.roster, data.roster); write(paths.matrix, data.matrix);
const summary = data.summary;
const latest = 'H330: five directly opened official/company sources trace the 2010 Huis Ten Bosch AKB48 DAY from tour offers through access rules to the Aug 26 same-day report of the Heavy Rotation handshake and named unit performances. Adds five sources, claims, one group event and 11 member topics/date-presence facts; tour-only live and other scheduled side activities remain unconfirmed.';
Object.assign(summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  member_event_candidates: data.memberEvents.length, known_verified_member_year_records: data.coverage.counts.known_verified_member_year_records,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: ids.matrix, latest_batch: ids.matrix, latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: 5, latest_batch_claims_added: 5, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_duplicate_member_rows_removed: 0, latest_batch_member_event_rows_added: memberRows.length, latest_batch_member_event_candidates_added: memberRows.length,
  latest_batch_member_event_rows_promoted: 0, latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [],
  latest_batch_identity_records_added: 0, latest_batch_completed_member_topics: memberRows.length, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: memberRows.map((row) => row.member_name_ja), latest_batch_member_year_pairs: memberRows.map((row) => `${row.member_name_ja}@2010`), latest_batch_topic_counts: { [ids.topic]: memberRows.length },
  research_validation_passed: null, research_validation_failed: null, research_validation_note: 'H330 records are ingested; run scripts/validate-r15-research.mjs before reporting the final research validation count.', research_validation_run_at: null,
});
write(paths.summary, summary);
console.log(JSON.stringify({ batch: 'H330', added: { sources: sourceRows.length, claims: claimRows.length, groupEvents: 1, memberTopics: memberRows.length, identities: 0, personYears: 0, dateFacts: memberRows.length }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberEvents: data.memberEvents.length, identities: data.coverage.counts.unique_member_identity_records, personYears: data.coverage.counts.known_verified_member_year_records, dateFacts: data.roster.counts.member_date_evidence_facts, matrix: data.matrix.counts }, backup: backupDir, report: reportPath }, null, 2));
