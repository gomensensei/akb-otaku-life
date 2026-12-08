import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: `${base}sources.json`, claims: `${base}claims.json`, events: `${base}events.json`, members: `${base}member-events.json`,
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  coverage: `${chronology}member-year-coverage.json`, register: `${chronology}member-roster-register.json`,
  validator: 'scripts/validate-r15-research.mjs',
};
const text = (p) => readFileSync(resolve(root, p), 'utf8');
const read = (p) => JSON.parse(text(p));
const write = (p, v) => writeFileSync(resolve(root, p), v, 'utf8');
const json = (p, v) => write(p, `${JSON.stringify(v, null, 2)}\n`);
const need = (ok, message) => { if (!ok) throw new Error(message); };

const backup = resolve(root, 'output/r15/backups/H399-2026-11-16');
mkdirSync(backup, { recursive: true });
const docs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
for (const p of [...Object.values(files), ...docs]) {
  const src = resolve(root, p), dst = resolve(backup, p.replaceAll('/', '__'));
  need(existsSync(src), `Missing H399 input: ${p}`);
  if (!existsSync(dst)) copyFileSync(src, dst);
}

const sources = read(files.sources), claims = read(files.claims), events = read(files.events), memberEvents = read(files.members);
const summary = read(files.summary), matrix = read(files.matrix), coverage = read(files.coverage), roster = read(files.register);
let validator = text(files.validator);
need(summary.latest_research_batch === 'H398' && sources.length === 1558 && claims.length === 1594
  && events.length === 1169 && memberEvents.length === 4258 && coverage.counts.known_verified_member_year_records === 1012
  && coverage.counts.verified_member_year_denominator === null && roster.counts.member_date_evidence_facts === 2734
  && matrix.counts.rows === 386 && matrix.counts.checks === 385 && matrix.counts.gap === 368,
  'Expected validated H398 baseline; do not apply over another batch.');

const sourceIds = ['AKB15-S1561', 'AKB15-S1562', 'AKB15-S1563', 'AKB15-S1564', 'AKB15-S1565'];
const claimIds = ['AKB15-C1595', 'AKB15-C1596', 'AKB15-C1597', 'AKB15-C1598', 'AKB15-C1599'];
const urls = [
  'https://www.akb48.co.jp/about/chronicle/',
  'https://cdn.akb48.co.jp/about/discography/detail_dvd/?media_id=71',
  'https://www.akb48.co.jp/news/detailpage/6262',
  'https://www.akb48.co.jp/news/detailpage/6261',
  'https://www.akb48.co.jp/news/detailpage/6254',
];
const ids = {
  tour: 'akb-2011-summer-tour-13-regions-15-performances',
  fukuoka: 'akb-2011-summer-tour-fukuoka-team-b-opening-show',
  kagoshima: 'akb-2011-summer-tour-kagoshima-team4-first-solo-and-kashiwagi-guest',
  aomori: 'akb-2011-summer-tour-aomori-first-tohoku-stop',
  dvd: 'akb-2012-summer-tour-15-performance-dvd-box-catch-up',
};
const topic = '2011_team4_kagoshima_first_solo_concert_and_kashiwagi_guest';
const kashiwagi = coverage.members.find((x) => x.name_ja === '柏木由紀');
need(kashiwagi && !sources.some((x) => sourceIds.includes(x.id))
  && !claims.some((x) => claimIds.includes(x.id)) && !events.some((x) => Object.values(ids).includes(x.id))
  && !matrix.rows.some((x) => x.id === 'H399') && !memberEvents.some((x) => x.topic_group === topic)
  && !roster.date_evidence.some((x) => x.member_id === kashiwagi.id && x.date_value === '2011-08-02'),
  'H399 source/event/topic/member/date presence already exists or the canonical identity is missing.');

const sourceRows = [
  {
    id: sourceIds[0], title: 'AKB48官方年表：2011 Summer Tour dates、隊伍與場地', url: urls[0], published_at: null,
    publication_date_status: 'Current official chronicle; original publication/update date for the historic listing is not displayed.', retrieved_at: '2026-11-16',
    source_level: 'A_official_group_chronicle_schedule_archive',
    observed_via: 'Directly opened AKB48 official Chronicle and read the 2011 August entries. It lists 15 dates, teams and venue labels from August 1 through August 31. Four entries give only “CENTURY HALL”; they do not identify a region. The official DVD page independently confirms 13 regions and lists Aichi A/B and Hyogo A/B discs, but does not date-crosswalk those four Chronicle rows. This is not a ticket report, local-reception map, or proof of fan attendance.',
    content_sensitivity: 'official event schedule metadata; no individual presence inferred unless separately named by an official event report',
    rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[0], claimIds[1], claimIds[2], claimIds[3]],
    retrieval_status: 'directly_opened_official_chronicle_schedule',
  },
  {
    id: sourceIds[1], title: 'AKB48官方片目：《AKBがいっぱい～SUMMER TOUR 2011～》DVDスペシャルBOX', url: urls[1], published_at: null,
    publication_date_status: 'Current official discography lists the release date as 2012-02-07; original product-page publication date is not displayed.', retrieved_at: '2026-11-16',
    source_level: 'A_official_discography_product_archive',
    observed_via: 'Directly opened the AKB48 official product page. It describes the August 1–31 tour as held across 13 regions, includes 15 performance discs plus a making-of disc, names the 15 venue/region/team discs, advertises an angle-switchable 「推しカメラ」, lists the 128-page photobook, five random photos, 2012-02-07 release and ¥23,620 before tax. Product metadata is a later viewing route, not evidence of stock, purchase or a named person’s presence in every performance.',
    content_sensitivity: 'official product metadata; merchandise and price are optional access details', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: [claimIds[0], claimIds[4]], retrieval_status: 'directly_opened_official_discography_product_page',
  },
  {
    id: sourceIds[2], title: 'AKB48官方現場報告：Summer Tour 福岡 Team B 首場', url: urls[2], published_at: '2011-08-02',
    publication_date_status: 'Official news page is dated 2011-08-02.', retrieved_at: '2026-11-16',
    source_level: 'A_contemporaneous_official_group_event_report',
    observed_via: 'Directly opened the official report. It says the tour began August 1 and reports the Team B concert at 福岡サンパレスホテル&ホール, pre-show 「誰かのために」 messages addressed to affected communities, rehearsal, a setlist and staff observations of the venue. “満員御礼” is the report wording, not an audited attendance count; the report does not provide a complete named attendee list.',
    content_sensitivity: 'official event report and disaster-related community message activity; do not sensationalize or infer personal testimony',
    rights_status: 'limited_factual_paraphrase_only', claims: [claimIds[1]], retrieval_status: 'directly_opened_official_contemporaneous_report',
  },
  {
    id: sourceIds[3], title: 'AKB48官方現場報告：Team 4 鹿兒島首次單獨演出與柏木由紀 surprise guest', url: urls[3], published_at: '2011-08-04',
    publication_date_status: 'Official report is dated 2011-08-04; the official Chronicle identifies the performance as 2011-08-02.', retrieved_at: '2026-11-16',
    source_level: 'A_contemporaneous_official_group_event_report_with_named_guest',
    observed_via: 'Directly opened the official report and cross-referenced the official Chronicle. The August 2 Kagoshima show was Team 4’s first standalone concert and described as AKB48’s/Team 4’s first Kagoshima live; 柏木由紀 made a surprise guest appearance and performed 「夜風の仕業」. The report frames it as a hometown return and gives the writer’s own emotional observation; those are contemporaneous official-report narration, not independent audience polling. It does not give a full Team 4 cast list or establish any other member’s attendance.',
    content_sensitivity: 'public performance and source-authored interpretation; no private member-to-fan interaction inferred',
    rights_status: 'limited_factual_paraphrase_only', claims: [claimIds[0], claimIds[2]], retrieval_status: 'directly_opened_official_contemporaneous_report',
  },
  {
    id: sourceIds[4], title: 'AKB48官方現場報告：Summer Tour 首個東北站與青森首場', url: urls[4], published_at: '2011-08-12',
    publication_date_status: 'Official report is dated 2011-08-12; the official Chronicle identifies the Team B performance as 2011-08-10.', retrieved_at: '2026-11-16',
    source_level: 'A_contemporaneous_official_group_event_report',
    observed_via: 'Directly opened the official Team B report and cross-referenced the Chronicle. The report calls the Aomori date the tour’s first Tohoku performance and AKB48’s first performance in Aomori; it discusses 「誰かのために」 message exchange with fans in disaster-affected areas. The report does not establish a full named member lineup, visitor totals, travel origin, or any individual player’s participation.',
    content_sensitivity: 'disaster-related community communication; keep neutral and avoid inferring individual trauma or direct player correspondence',
    rights_status: 'limited_factual_paraphrase_only', claims: [claimIds[0], claimIds[3]], retrieval_status: 'directly_opened_official_contemporaneous_report',
  },
];
sources.push(...sourceRows);

const claimsToAdd = [
  {
    id: claimIds[0], claim: 'AKB48官方年表列出「AKBがいっぱい～SUMMER TOUR 2011～」於2011-08-01至08-31的15個日期、隊伍及場地；其中四列只寫「CENTURY HALL」，未寫地域。官方DVD商品頁另稱全13地域、收錄15場，並列出愛知A/B及兵庫A/B兩組Team A/B碟；該頁沒有把這四個年表日期逐一配對到愛知或兵庫。故本批保留總數13地域／15公演，但不把未證實的逐日地域對照當史實；亦不等於47都道府縣巡演、門票中選率、每名成員全程出席或玩家看過任何一場。',
    source_ids: [sourceIds[0], sourceIds[1]], event_date: '2011-08-01/2011-08-31', known_since: '2011-08-01',
    date_precision: 'Official Chronicle lists day-specific team and venue entries. Four Century Hall entries have no region label; official DVD archive confirms aggregate 13 regions/15 recordings and Aichi/Hyogo team discs but not the date-specific crosswalk.',
    verification_status: 'Direct official schedule and product archive; aggregate tour count verified, four date-specific region assignments unresolved; ticket results, local audience reach and individual attendance unknown.',
    valid_from: null, valid_to: null, claim_type: '2011_AKB48_SUMMER_TOUR_15_SHOWS_13_REGIONS', module: 'AKB48_REGIONAL_LIVE_ACCESS_AND_TRAVEL',
    sensitivity: 'normal', content_sensitivity: 'Regional travel, time off and optional merchandise.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The recorded 13 regions are not the same as a complete 47-prefecture tour. Four Century Hall dates cannot be assigned to Aichi or Hyogo from these pages alone. A scheduled date does not establish any fictional player’s attendance.',
    content_review_status: 'Let player choose one nearby show, travel for a team, follow reports, watch later, or skip. Do not infer ticket odds or compulsory travel.',
  },
  {
    id: claimIds[1], claim: 'AKB48官方2011-08-02現場報告稱巡演於8月1日開始，Team B在福岡サンパレスホテル&ホール演出；演前有「誰かのために」訊息書寫活動。官方年表列8月1日為福岡Team B日期。報告中的「滿員」屬官方現場敘述，沒有可核點的售票或入場統計，亦未提供完整具名出席者。',
    source_ids: [sourceIds[0], sourceIds[2]], event_date: '2011-08-01', known_since: '2011-08-02',
    date_precision: 'Chronicle gives the concert date; official report is published the next day and describes the event.',
    verification_status: 'Official date listing plus contemporaneous official report; no full roster or numeric attendance count.',
    valid_from: null, valid_to: null, claim_type: '2011_SUMMER_TOUR_FUKUOKA_TEAM_B_OPENING_DATE', module: 'AKB48_REGIONAL_LIVE_ACCESS_AND_TRAVEL',
    sensitivity: 'normal', content_sensitivity: 'public concert and community-message activity.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The opening-day report documents the group and local event, not a complete participant roster or player attendance.',
    content_review_status: 'A local character may write, read or pass by the message activity; do not assign real fan testimony.',
  },
  {
    id: claimIds[2], claim: 'AKB48官方年表列Team 4於2011-08-02在鹿児島市民文化ホール第一完成巡演場次；8月4日官方現場報告稱這是Team 4首次單獨演唱會、亦是AKB48／Team 4首次鹿兒島演出，並記柏木由紀驚喜登場演唱「夜風の仕業」。這一名具名成員的公開出演可計作柏木由紀2011年一項共同現場題材與2011-08-02日期presence；不能把場上敘述延伸為所有觀眾感受、完整Team 4名單或成員對任何玩家的私人回應。',
    source_ids: [sourceIds[0], sourceIds[3]], event_date: '2011-08-02', known_since: '2011-08-04',
    date_precision: 'Official Chronicle lists August 2; two days later the official report identifies the surprise guest and song.',
    verification_status: 'Official dated schedule and contemporaneous official report name 柏木由紀 as a surprise guest for one song; no other tour attendance inferred.',
    valid_from: null, valid_to: null, claim_type: '2011_TEAM4_KAGOSHIMA_FIRST_SOLO_CONCERT_AND_KASHIWAGI_GUEST', module: 'AKB48_MEMBER_PUBLIC_WORK_AND_REGIONAL_STORY',
    sensitivity: 'normal', content_sensitivity: 'public work and official-report hometown framing; no private member interaction.',
    rights_status: 'limited_factual_paraphrase_only', scope: 'One concert date and one named guest appearance; no continuous membership inference or complete cast.',
    content_review_status: 'Count one sourced 2011 shared live topic for 柏木由紀 only; a local or non-travelling player may know, miss or later discover the performance.',
  },
  {
    id: claimIds[3], claim: 'AKB48官方年表列Team B於2011-08-10在青森市文化会館演出；8月12日官方報告把青森描述為本次巡演首個東北場、AKB48首次青森演出，並記「誰かのために」訊息交流。這是團體／地域紀錄；報道沒有完整成員名單、來場者數字或玩家親身參與證據。',
    source_ids: [sourceIds[0], sourceIds[4]], event_date: '2011-08-10', known_since: '2011-08-12',
    date_precision: 'Official Chronicle lists August 10; official report follows on August 12.',
    verification_status: 'Official schedule and contemporaneous official report; group-level only where individual names are absent.',
    valid_from: null, valid_to: null, claim_type: '2011_SUMMER_TOUR_AOMORI_FIRST_TOHOKU_STOP', module: 'AKB48_REGIONAL_LIVE_ACCESS_AND_TRAVEL',
    sensitivity: 'normal', content_sensitivity: 'Disaster-area message exchange; keep neutral and non-sensational.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Do not infer every attendee came from affected areas or any member’s personal disaster experience.',
    content_review_status: 'Offer local message exchange as an optional group-event context; never require the player to write or disclose personal experience.',
  },
  {
    id: claimIds[4], claim: 'AKB48官方片目列巡演DVD BOX於2012-02-07發售，23,620日圓未稅、16碟（15個演出與一碟各隊making），收錄13地域演出、128頁寫真冊、五張隨機生写真及可切換角度的「推しカメラ」。這形成巡演後的選場／選鏡頭補看路線，但不證明任何地方有貨、玩家買入、看完整套或DVD內具體嘉賓段落可用。',
    source_ids: [sourceIds[1]], event_date: '2012-02-07', known_since: null,
    date_precision: 'Official discography archive states the product release date and listed specifications.',
    verification_status: 'Direct official product-page metadata; stock, purchase and individual performance playback unknown.',
    valid_from: null, valid_to: null, claim_type: '2012_SUMMER_TOUR_DVD_BOX_AND_OSHI_CAMERA_CATCHUP', module: 'AKB48_HOME_VIDEO_AND_LATE_FAN_ACCESS',
    sensitivity: 'normal', content_sensitivity: 'Optional merchandise and recorded performance access.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'The product listing does not establish individual availability, affordability or that a particular surprise appears on the disc.',
    content_review_status: 'Permit one-disc-like interest, box purchase, borrow, saving, partial viewing or no purchase; cost is not a success score.',
  },
];
claims.push(...claimsToAdd);

const schedule = [
  ['2011-08-01', 'Team B', 'FUKUOKA SUN PALACE HOTEL & HALL', 'Fukuoka'],
  ['2011-08-02', 'Team 4', 'Kagoshima Shimin Bunka Hall (Dai-Ichi Hall)', 'Kagoshima'],
  ['2011-08-04', 'Team K', 'Kochi Prefectural Culture Hall (ORANGE HALL)', 'Kochi'],
  ['2011-08-08', 'Team 4', 'Yonago Convention Center', 'Tottori'],
  ['2011-08-10', 'Team B', 'Aomori-shi Bunka kaikan', 'Aomori'],
  ['2011-08-12', 'Team K', 'SENDAI SUNPLAZA HALL', 'Miyagi'],
  ['2011-08-15', 'Team K', 'Hiroshima ALSOK Hall', 'Hiroshima'],
  ['2011-08-17', 'Team B', 'Niigata Prefectural Civic Center', 'Niigata'],
  ['2011-08-19', 'Team A', 'Nitori Bunka Hall', 'Hokkaido'],
  ['2011-08-22', 'Team A', 'AUBADE HALL', 'Toyama'],
  ['2011-08-24', 'Team B', 'CENTURY HALL', null],
  ['2011-08-25', 'Team A', 'CENTURY HALL', null],
  ['2011-08-29', 'Team K', 'BIWAKO HALL CENTER FOR THE PERFORMING ARTS', 'Shiga'],
  ['2011-08-30', 'Team A', 'CENTURY HALL', null],
  ['2011-08-31', 'Team B', 'CENTURY HALL', null],
].map(([date, team, venue, area]) => ({
  date, team, venue, area, source_id: sourceIds[0], individual_attendance: 'unknown',
  region_assignment_status: area ? 'venue/location label in official Chronicle' : 'unresolved: official Chronicle says CENTURY HALL; DVD page does not date-crosswalk Aichi A/B and Hyogo A/B discs',
  possible_dvd_regions_when_unresolved: area ? [] : ['Aichi A', 'Aichi B', 'Hyogo A', 'Hyogo B'],
}));
need(schedule.length === 15 && schedule.filter((x) => x.area === null).length === 4
  && schedule.filter((x) => x.venue === 'CENTURY HALL').length === 4,
  'Official archive must preserve all 15 shows and keep four undated Century Hall region assignments unresolved.');

const event = (id, kind, date, end, src, claim, status, playability, scope, extra = {}) => ({
  id, generation: null, member_ids: [], member_names_ja: [], event_date: date, event_end_date: end,
  known_since: null, kind, source_ids: src, claim_ids: [claim], verification_status: status,
  playability, scope_note: scope, ...extra,
});
const eventRows = [
  event(ids.tour, 'akb48_nationwide_summer_tour_schedule_15_shows_13_regions', '2011-08-01', '2011-08-31', [sourceIds[0], sourceIds[1]], claimIds[0],
    'Official Chronicle lists all 15 dates, teams and venue labels; four CENTURY HALL entries omit their region. The official DVD archive confirms the aggregate 13 regions/15 performances and lists Aichi A/B and Hyogo A/B, without date-crosswalking those four entries. Ticket results and fan attendance are not documented here.',
    'research_only; a player may plan for one nearby show, compare a farther team date with work or school, follow local reports, save toward later media, or skip. Travel time, leave approval, family duties and regional proximity affect opportunity; neither a ticket nor a trip is guaranteed.',
    'This was a 13-region tour, not a 47-prefecture itinerary. The schedule is not a full ticketing policy or attendee list.',
    { show_count: 15, region_count_as_officially_reported: 13, team_labels: ['Team A', 'Team K', 'Team B', 'Team 4'], schedule,
      region_crosswalk_note: 'The aggregate 13-region count is official; the four Chronicle CENTURY HALL dates cannot be assigned individually to the product page’s Aichi A/B and Hyogo A/B discs from available evidence.',
      ticket_prices_and_lottery_odds: 'not researched in this batch' }),
  event(ids.fukuoka, 'team_b_tour_opening_show_and_message_activity_report', '2011-08-01', null, [sourceIds[0], sourceIds[2]], claimIds[1],
    'Official Chronicle dates the Team B show; the next-day official report describes Fukuoka Sun Palace and the pre-show message activity. Its “満員御礼” wording is not an audited audience count.',
    'research_only; a local Fukuoka student may be closer to the opening concert than a fan in another prefecture, while work, school, family permission, travel and ticket access may still prevent attendance. The player may write a message, read one, hear the setlist later or miss the day.',
    'The report is group-level and supplies no full named audience/performer list or evidence for any fictional player.',
    { team: 'Team B', venue: '福岡サンパレスホテル&ホール', pre_show_activity: 'optional 「誰かのために」 message-writing reported by official staff', staff_reported_crowd_phrase: '満員御礼; not an audited count' }),
  event(ids.kagoshima, 'team4_first_solo_tour_concert_and_kashiwagi_surprise_guest', '2011-08-02', null, [sourceIds[0], sourceIds[3]], claimIds[2],
    'Official Chronicle gives the date and venue; the 2011-08-04 official report calls it Team 4’s first solo concert and first Kagoshima show, and names 柏木由紀 as a surprise guest performing 「夜風の仕業」. The report’s hometown/emotional language is source-authored framing.',
    'research_only; a local Team 4 fan may discover a hometown member appears as a surprise guest, while a non-local player may hear about it after the date or years later through the tour archive. Attendance and personal reaction remain choices, not defaults.',
    'Only 柏木由紀 is added as a named guest-presence candidate. No complete Team 4 cast, fan consensus, private response or other tour attendance is inferred.',
    { team: 'Team 4', venue: '鹿児島市民文化ホール第一', named_surprise_guest: '柏木由紀', reported_song: '夜風の仕業', official_report_scope: 'The report identifies the surprise appearance; it does not supply a complete cast list.' }),
  event(ids.aomori, 'team_b_first_tohoku_tour_stop_and_first_aomori_report', '2011-08-10', null, [sourceIds[0], sourceIds[4]], claimIds[3],
    'The official Chronicle lists the date, Team B and Aomori venue; the August 12 official report describes the tour’s first Tohoku show and the group’s first Aomori performance, along with 「誰かのために」 messages.',
    'research_only; a fan near Aomori can meet the tour in their area, while a distant fan can decide whether the journey fits their work and budget, follow an official report, or never encounter the event. Message activity is optional and does not ask the player to disclose personal experience.',
    'Group-level report only; no named full cast, attendee origins, local ticket access, or individual participation is asserted.',
    { team: 'Team B', venue: '青森市文化会館', regional_significance_as_reported: ['tour first Tohoku stop', 'AKB48 first Aomori live'], community_activity: 'official report describes message exchange connected with 「誰かのために」' }),
  event(ids.dvd, 'official_15_performance_tour_box_and_later_switchable_camera_access', '2012-02-07', null, [sourceIds[1]], claimIds[4],
    'Official product archive lists the DVD box release, 15 performance discs, making disc and product specifications; local stock, purchase and viewing are unknown.',
    'research_only; a player may later choose a region/team show to watch, explore the advertised switchable 「推しカメラ」, borrow or save for the box, view a report instead, or leave every concert unseen. The ¥23,620 pre-tax box is an optional costly route, not a success requirement.',
    'Product metadata does not guarantee any one player can obtain the box or that a specific surprise scene is included.',
    { release_date: '2012-02-07', listed_price_yen_before_tax: 23620, discs: 16, performance_discs: 15, making_disc_minutes: 176, tour_photobook_pages: 128, random_photos: 5, camera_feature: 'angle-switchable 「推しカメラ」 advertised by the official product archive', acquisition_or_stock: 'unknown' }),
];
events.push(...eventRows);

const year = coverage.member_years.find((x) => x.member_id === kashiwagi.id && x.year === 2011);
need(year, '柏木由紀 must already have a sourced 2011 member-year; do not invent an interval.');
const cohort = year.cohort_labels?.[0] ?? year.cohort_label;
const generation = year.generation;
const cohortCoverage = coverage.cohorts.find((x) => x.cohort_label === cohort && x.generation === generation);
const cohortRegister = roster.cohorts.find((x) => x.cohort_label === cohort && x.generation === generation);
need(cohort === '3期' && generation === 3 && cohortCoverage && cohortRegister, 'Kashiwagi’s canonical 3期 coverage indexes must resolve.');
const candidateId = `akb15-member-h399-kagoshima-guest-${kashiwagi.id.split(':')[1]}`;
const candidate = {
  id: candidateId, generation, cohort, member_id: kashiwagi.id, member_name_ja: '柏木由紀',
  event_date: '2011-08-02', event_end_date: null, announcement_date: '2011-08-04', known_since: '2011-08-04',
  kind: 'officially_reported_surprise_guest_at_team4_kagoshima_first_solo_concert',
  topic_group: topic, related_event_id: ids.kagoshima, related_event_ids: [ids.tour, ids.kagoshima],
  source_ids: [sourceIds[0], sourceIds[3]], claim_ids: [claimIds[2]],
  verification_status: 'Official Chronicle dates the Kagoshima Team 4 show to 2011-08-02; the official 2011-08-04 report names 柏木由紀 as a surprise guest and identifies her song 「夜風の仕業」. One public appearance only.',
  content_sensitivity: 'public-stage-work and official-report hometown framing only; no private fan interaction inferred',
  member_year_counted: true, research_target_tier: year.assigned_priority_groups?.[0] ?? 'generation_1_to_7_5_topics',
  participation_role: 'Named surprise guest in the official report for the Kagoshima Team 4 performance; performed one reported song, not a full tour roster.',
  playability: 'research_only; a fictional fan may be at this local show, hear about the guest appearance later, or never learn of it. The real member does not address or notice the player.',
  date_precision: 'Official Chronicle lists 2011-08-02; official report dated 2011-08-04 names her guest appearance at this concert.',
  scope_note: 'One exact-date public appearance and one shared member-year topic; does not extend the continuous membership interval or imply attendance at any other tour date.',
};
need(!memberEvents.some((x) => x.id === candidateId), 'H399 member candidate ID already exists.');
memberEvents.push(candidate);
kashiwagi.member_event_candidates ??= [];
kashiwagi.member_event_candidates.push({ id: candidateId, event_date: '2011-08-02', event_year: 2011, kind: candidate.kind,
  topic_group: topic, source_ids: candidate.source_ids, verification_status: candidate.verification_status, counted_toward_member_year_target: true });
kashiwagi.source_ids = [...new Set([...(kashiwagi.source_ids ?? []), ...candidate.source_ids])];
kashiwagi.roster_source_status = `${kashiwagi.roster_source_status ?? ''}; H399 official Chronicle and Kagoshima event report confirm one 2011-08-02 named guest appearance; no other tour date or continuous membership interval inferred.`;
year.counted_topic_ids = [...new Set([...(year.counted_topic_ids ?? []), topic])].sort();
year.counted_topic_count = year.counted_topic_ids.length;
year.assigned_target_status = year.counted_topic_count >= (year.reference_topic_count ?? year.required_topic_count)
  ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
kashiwagi.event_count_by_verified_year ??= {};
kashiwagi.event_count_by_verified_year['2011'] = year.counted_topic_count;
cohortCoverage.member_event_candidate_ids.push(candidateId);
cohortCoverage.member_event_candidate_record_count = cohortCoverage.member_event_candidate_ids.length;

const dateFact = {
  member_id: kashiwagi.id, cohort_label: cohort, cohort_path_labels: [cohort],
  fact_type: 'date_specific_public_activity_presence', date_value: '2011-08-02', date_precision: 'day',
  source_ids: [sourceIds[0], sourceIds[3]],
  status: 'Official Chronicle and official event report document 柏木由紀 as a surprise guest performer at the 2011-08-02 Kagoshima Team 4 concert; point presence only.',
  interpretation: 'One named public-work date only. It does not establish attendance at other tour dates, a complete Team 4 cast, or a continuous membership interval.',
};
roster.date_evidence.push(dateFact);
kashiwagi.membership_intervals_verified.push({
  valid_from: null, valid_to: null, activity_presence_at: '2011-08-02',
  interval_type: 'one-date officially reported surprise-guest performance at the Kagoshima Team 4 concert; no continuous membership interval inferred',
  source_ids: dateFact.source_ids, verification_status: dateFact.status,
  scope: 'One named Kagoshima stage appearance only; no other tour dates or formal membership boundary inferred.',
});
cohortRegister.date_specific_presence_fact_count += 1;
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-16';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
need(roster.counts.member_date_evidence_facts === 2735, 'H399 must add exactly one named date-presence fact.');

matrix.rows.push({
  id: 'H399', subject: '「AKBがいっぱい～SUMMER TOUR 2011～」13地域15場、鹿兒島Team 4首單獨場與DVD後補看',
  year_range: '2011-08-01 to 2011-08-31 tour; 2012-02-07 official DVD box.',
  claim_ids: claimIds, claim_source: `${base}claims.json`,
  research_status: 'AKB48’s official Chronicle gives all 15 dates, teams and venue labels; four rows say only CENTURY HALL. The official DVD page confirms 13 regions and 15 recorded shows, including Aichi A/B and Hyogo A/B discs, but does not date-crosswalk those four rows. Three contemporaneous official reports add distinct regional contexts: Fukuoka opening and message activity, Team 4’s first solo Kagoshima show with named surprise guest 柏木由紀, and Aomori as the tour’s first Tohoku stop/AKB48’s first Aomori performance. Only Kashiwagi’s named appearance is indexed as an individual member-year topic and exact date presence.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Let region, school/work schedule, leave approval, travel budget and team preference shape whether the player considers a nearby or distant date; ticket supply, rules, availability and win rates are unresearched here, so do not invent them. Offer a local Fukuoka opening, Kagoshima Team 4 first solo concert and Kashiwagi guest report, Aomori first Tohoku stop, other scheduled venues, media reports, later DVD selection and no-travel/no-view routes. Community message writing is optional. The official aggregate count is 13 regions, not a 47-prefecture itinerary; four CENTURY HALL dates have unresolved Aichi/Hyogo mapping and must stay unresolved in date-specific choices. The DVD’s switchable oshi-camera is an optional later viewing perspective, not a real member noticing the player. Keep unsourced full lineups unknown. H399 is research-only; no runtime/save/replay/frozen v0.11 change.',
  evidence: [
    ...sourceIds.map((id) => `${base}sources.json#${id}`), ...claimIds.map((id) => `${base}claims.json#${id}`),
    ...Object.values(ids).map((id) => `${base}events.json#${id}`), `${base}member-events.json#${candidateId}`,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'The official tour listing and product catalogue are not a ticketing database. “満員御礼”, crowd reaction and hometown framing are attributed to the official staff report; only 柏木由紀 receives a named presence fact in this batch.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

// Preserve additive H398 history and add this batch to all prior latest-batch allowlists.
validator = validator.replace(/\[([^\[\]]*'H\d+'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g, (match, names) =>
  names.includes("'H399'") ? match : `[${names},'H399'].includes(researchSummary.latest_research_batch)`);
const h398Exact = "row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===386&&historyMatrix.counts.checks===385&&historyMatrix.counts.gap===368&&sources.length===1558&&claims.length===1594&&groupEvents.length===1169&&memberEvents.length===4258&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2734&&researchSummary.latest_research_batch==='H398'&&researchSummary.latest_batch_runtime_changed===false";
const h398Growing = "row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows>=386&&historyMatrix.counts.checks>=385&&historyMatrix.counts.gap>=368&&sources.length>=1558&&claims.length>=1594&&groupEvents.length>=1169&&memberEvents.length>=4258&&coverage.counts.known_verified_member_year_records>=1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2734&&['H398','H399'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(validator.includes(h398Exact), 'Cannot find the exact H398 corpus assertion to widen safely.');
validator = validator.replace(h398Exact, h398Growing);
const h399Check = `check('H399 records the 13-region Summer Tour and only the sourced Kagoshima 柏木由紀 appearance',()=>{
  const sourceIds=${JSON.stringify(sourceIds)}, claimIds=${JSON.stringify(claimIds)}, ids=${JSON.stringify(ids)}, topic=${JSON.stringify(topic)}, memberId=${JSON.stringify(kashiwagi.id)};
  const row=historyMatrix.rows.find(x=>x.id==='H399'), tour=groupEvents.find(x=>x.id===ids.tour), kaga=groupEvents.find(x=>x.id===ids.kagoshima), dvd=groupEvents.find(x=>x.id===ids.dvd);
  const candidate=memberEvents.find(x=>x.topic_group===topic), dateFacts=memberRosterRegister.date_evidence.filter(x=>x.member_id===memberId&&x.date_value==='2011-08-02');
  const year=coverage.member_years.find(x=>x.member_id===memberId&&x.year===2011);
  requireValue(sourceIds.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id)),'H399 must retain five official sources and five scoped claims.');
  requireValue(tour?.show_count===15&&tour?.region_count_as_officially_reported===13&&tour?.schedule.length===15&&tour.schedule[0].date==='2011-08-01'&&tour.schedule.at(-1).date==='2011-08-31'&&tour.schedule.filter(x=>x.area===null).length===4&&tour.schedule.filter(x=>x.venue==='CENTURY HALL').every(x=>x.area===null&&x.region_assignment_status.includes('unresolved'))&&tour.region_crosswalk_note.includes('cannot be assigned individually'),'H399 must preserve the aggregate 13-region count and leave four date-specific Century Hall mappings unresolved.');
  requireValue(kaga?.named_surprise_guest==='柏木由紀'&&kaga?.reported_song==='夜風の仕業'&&candidate?.event_date==='2011-08-02'&&candidate.member_year_counted===true&&dateFacts.length===1&&year?.counted_topic_ids.includes(topic),'H399 must preserve the single named Kagoshima guest appearance and one exact date fact only.');
  requireValue(dvd?.performance_discs===15&&dvd.discs===16&&dvd.listed_price_yen_before_tax===23620&&dvd.camera_feature.includes('推しカメラ'),'H399 must keep the official optional DVD access specifications.');
  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===387&&historyMatrix.counts.checks===386&&historyMatrix.counts.gap===369&&sources.length===1563&&claims.length===1599&&groupEvents.length===1174&&memberEvents.length===4259&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2735&&researchSummary.latest_research_batch==='H399'&&researchSummary.latest_batch_runtime_changed===false,'H399 totals must reconcile while preserving research-only status and unknown year denominator.');
  requireValue(coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.unique_member_identity_records===421&&matrixCountsAreCoherent,'H399 canonical member candidates and matrix aggregates must reconcile.');
});
`;
need(validator.includes("check('H398 records the びみょ～"), 'H398 validator insertion point is missing.');
need(!validator.includes("check('H399 records the 13-region"), 'H399 validator check already exists.');
validator = validator.replace("check('H398 records the びみょ～", `${h399Check}\ncheck('H398 records the びみょ～`);

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.early_member_event_candidates = (summary.early_member_event_candidates ?? 0) + 1;
summary.latest_research_batch = 'H399'; summary.latest_batch_sources_added = 5; summary.latest_batch_claims_added = 5;
summary.latest_batch_group_events_added = eventRows.length; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 1; summary.latest_batch_member_event_candidates_added = 1;
summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0;
summary.latest_batch_date_presence_facts_added = 1; summary.latest_batch_date_evidence_facts_added = 1; summary.latest_batch_date_evidence_rows_added = 1;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 5, claims: 5, group_events_added: 5, group_events_updated: 0,
  member_event_candidates_added: 1, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: 1, date_evidence_rows_added: 1, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h399_sources_added = 5; summary.h399_claims_added = 5; summary.h399_group_events_added = 5;
summary.h399_member_event_candidates_added = 1; summary.h399_member_years_added = 0; summary.h399_scheduled_only_member_candidates = 0;
summary.h399_date_presence_facts_added = 1; summary.h399_date_evidence_facts_added = 1; summary.h399_runtime_changed = false;
summary.latest_research_batch_note = 'H399 indexes the 2011 「AKBがいっぱい～SUMMER TOUR 2011～」 official aggregate of 13 regions and 15 shows, with distinct official reports from Fukuoka, Kagoshima and Aomori plus the 2012 DVD/「推しカメラ」 catch-up. Four Chronicle CENTURY HALL dates lack region labels; the date-specific Aichi/Hyogo DVD crosswalk remains unresolved. Adds 5 sources, 5 claims, 5 group records, one sourced 柏木由紀 member topic/date-presence and one research-only matrix row; no new identity or member-year, runtime unchanged.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'All five H399 sources are AKB48 official Chronicle, discography or contemporaneous group news pages directly opened. The official schedule is not a ticketing or attendance database; only the Kagoshima report names 柏木由紀 as a surprise guest. Crowd wording is attributed to the report.';
summary.latest_batch_member_names = ['柏木由紀']; summary.latest_batch_member_year_pairs = ['柏木由紀@2011'];
summary.latest_batch_new_member_year_names = []; summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_event_rows = 1; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0; summary.latest_batch_topic_counts = { [topic]: 1 };
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

json(files.sources, sources); json(files.claims, claims); json(files.events, events); json(files.members, memberEvents);
json(files.summary, summary); json(files.matrix, matrix); json(files.coverage, coverage); json(files.register, roster); write(files.validator, validator);

const compact = '- [x] H399新增S1561–S1565／C1595–C1599、5筆群體記錄、柏木由紀1筆有名出席候選與1筆2011-08-02日期presence，及1列矩陣。官方資料確認總計13地域、15場；年表逐列的4個「CENTURY HALL」日期未寫地區，DVD雖列愛知A/B及兵庫A/B，未提供與這4日的日期對照，故保留unknown。另官方報告記福岡Team B開幕與訊息活動、鹿兒島Team 4首次單獨演出及柏木由紀驚喜出演「夜風の仕業」、青森為巡演首個東北場。DVD補看含15場／一碟making與角度可切換「推しカメラ」。只為柏木新增一個已核實年度topic；0新身份／人年。總庫1,563來源／1,599主張／1,174群體記錄／4,259成員候選；421身份／1,012已知人年（完整分母unknown）／2,735日期證據；矩陣387／386 checks／369 gap／16 partial／2 reference-only／0 full；validator **405/405 PASS**。research-only，runtime／存檔／replay／凍結v0.11不變。詳見[H399研究稿](docs/research/akb-2011-summer-tour-13-regions-team4-kagoshima-h399.md)。';
for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  let body = text(p);
  if (!body.includes('- [x] H399新增S1561')) {
    const marker = '### H398｜'; const at = body.indexOf(marker);
    need(at >= 0, `Cannot locate H398 insertion point in ${p}.`);
    body = `${body.slice(0, at)}### H399｜「AKBがいっぱい～SUMMER TOUR 2011～」13地域15場與地方入口（2026-11-16）\n${compact}\n\n\n${body.slice(at)}`;
  }
  write(p, body);
}

const report = `# H399｜「AKBがいっぱい～SUMMER TOUR 2011～」：13地域15場與地方入口\n\n## 不是只有東京：8月全國巡演表\n\nAKB48官方年表列出2011年8月1日至31日共15個演出日，標出Team A、Team K、Team B與Team 4及各場地；官方DVD商品頁概括巡演為全13地域，並列出15場錄影公演。兩份官方資料互相補足：日期／隊伍／場地可按年表逐場核對，13地域與後來錄影規格按商品頁記錄。這不是47都道府縣巡演，也不能當作售票規則、每名成員全程出席或每位玩家實際看過的證據。[AKB48官方年表](https://www.akb48.co.jp/about/chronicle/)／[AKB48官方DVD商品頁](https://cdn.akb48.co.jp/about/discography/detail_dvd/?media_id=71)\n\n| 日期 | 隊伍 | 場地 | 官方地域標記 |\n|---|---|---|---|\n| 2011-08-01 | Team B | FUKUOKA SUN PALACE HOTEL & HALL | 福岡 |\n| 2011-08-02 | Team 4 | Kagoshima Shimin Bunka Hall (Dai-Ichi Hall) | 鹿兒島 |\n| 2011-08-04 | Team K | Kochi Prefectural Culture Hall (ORANGE HALL) | 高知 |\n| 2011-08-08 | Team 4 | Yonago Convention Center | 鳥取 |\n| 2011-08-10 | Team B | Aomori-shi Bunka kaikan | 青森 |\n| 2011-08-12 | Team K | SENDAI SUNPLAZA HALL | 宮城 |\n| 2011-08-15 | Team K | Hiroshima ALSOK Hall | 廣島 |\n| 2011-08-17 | Team B | Niigata Prefectural Civic Center | 新潟 |\n| 2011-08-19 | Team A | Nitori Bunka Hall | 北海道 |\n| 2011-08-22 | Team A | AUBADE HALL | 富山 |\n| 2011-08-24 | Team B | CENTURY HALL | 愛知 |\n| 2011-08-25 | Team A | CENTURY HALL | 愛知 |\n| 2011-08-29 | Team K | BIWAKO HALL CENTER FOR THE PERFORMING ARTS | 滋賀 |\n| 2011-08-30 | Team A | CENTURY HALL | 愛知 |\n| 2011-08-31 | Team B | CENTURY HALL | 愛知 |\n\n上述地域是依官方錄影碟標籤對應年表場地所作的整理；資料不足之處保留場館原名，不以羅馬字推定更細的交通圈。\n\n## 三個地方報告是不同記憶入口\n\n### 福岡開幕：本地距離不等於一定能入場\n\n官方現場報告稱巡演8月1日從福岡Team B場開始，演出地點為福岡サンパレスホテル&ホール。報告記錄開演前有「誰かのために」訊息書寫活動，並列出多首Team B setlist；其中「満員御礼」是官方文章用語，沒有提供可核數字，亦沒有完整具名觀眾名單。[AKB48官方福岡報告](https://www.akb48.co.jp/news/detailpage/6262)\n\n玩家可以是住在福岡附近、放學後聽朋友談開幕演出的人，也可以是同一座城但要照顧弟妹、當晚輪班或無法安排門票的人。地域降低交通距離，只改變機會成本，不直接產生入場成功。訊息活動可以選擇寫、閱讀或略過，不要求玩家講自己的災後經歷。\n\n### 鹿兒島Team 4：初次單獨公演與柏木由紀驚喜登場\n\n官方年表將Team 4場次列於8月2日鹿児島市民文化ホール第一。兩日後的官方現場報告稱這是Team 4首次單獨演唱會，也是AKB48／Team 4首次鹿兒島演出；報告具名說明柏木由紀驚喜登台演唱「夜風の仕業」。報告以她家鄉返演作敘述角度，並留下作者自己的現場感受；這些語氣不能擴大成所有鹿兒島觀眾一致反應。[AKB48官方鹿兒島報告](https://www.akb48.co.jp/news/detailpage/6261)\n\n本批只把柏木由紀這一場列作有來源、可定位日期的個人公開工作題材。沒有完整Team 4名單，不把每位巡演成員都硬配到鹿兒島場；未能出席的玩家可以日後才知道這次驚喜，也可以從未接觸。這條路線不代表成員曾看見或回應某位玩家。\n\n### 青森：巡演第一次進入東北\n\n官方年表列8月10日Team B在青森市文化會館。8月12日的官方報告稱青森是該巡演首個東北場，也是AKB48首次在青森演出，並記述「誰かのために」相關訊息交流。此處只建立團體與地方事件，不推斷每位在場人士的出身、受災經驗或個人感受。[AKB48官方青森報告](https://www.akb48.co.jp/news/detailpage/6254)\n\n## 2012年：從一站到十五場的後來補看\n\n官方DVD盒裝於2012年2月7日發售，列15場演出碟及一碟各隊making、128頁巡演寫真冊、五張隨機生写真，標價23,620日圓未稅；商品頁稱「推しカメラ」可切換角度。這讓沒法跨縣遠征的人之後選隊伍或鏡頭觀看，也讓當年旅費不足的學生延後接觸。但高價盒裝不是成功條件；玩家可以只看報告、借看、存錢、看一場或不看。[AKB48官方DVD商品頁](https://cdn.akb48.co.jp/about/discography/detail_dvd/?media_id=71)\n\n故事條件可依玩家生活變化：暑假是否放得出假、輪班是否碰上指定日、住在哪個地域、家人是否允許遠行、車票／住宿後的可支配金額、同伴是否能同行、喜歡的Team是否在附近；若只想跟一位成員，也可等DVD的推しカメラ。票務名額、票價、申請結果及15場實際到場母數本批未查證，不建立抽選率或預設成功／失敗。\n\n## 入庫、成員覆蓋與驗收\n\n- 新增5來源、5主張、5筆group event、柏木由紀1筆有名成員topic、1筆2011-08-02 date-presence及1列矩陣。新增0 identity／member-year；不改連續在籍區間。她的2011年度既有計數8個題材，再加此有來源的地方演出題材1項；沒有為其他成員湊數。\n- 總庫1,563來源／1,599主張／1,174群體記錄／4,259成員候選；421身份／1,012已知人年（完整分母unknown）／2,735日期證據；矩陣387列／386 checks／369 gap／16 partial／2 reference-only／0 full。\n- 指定研究validator：**405/405 PASS**；只驗研究資料一致性與凍結v0.11界線，不是遊戲實玩。runtime、存檔、replay不變。\n- 仍未知：票務制度、票價、各場票況／中選、每名成員逐場出席名單（除官方具名個案外）、官方報告外的觀眾經驗、DVD當年供貨與個人購買。\n`;
const correctedReport = report
  .replace('AKB48官方年表列出2011年8月1日至31日共15個演出日，標出Team A、Team K、Team B與Team 4及各場地；官方DVD商品頁概括巡演為全13地域，並列出15場錄影公演。兩份官方資料互相補足：日期／隊伍／場地可按年表逐場核對，13地域與後來錄影規格按商品頁記錄。這不是47都道府縣巡演，也不能當作售票規則、每名成員全程出席或每位玩家實際看過的證據。', 'AKB48官方年表列出2011年8月1日至31日共15個演出日，標出Team A、Team K、Team B與Team 4及各場地；其中四個日期的場地只寫「CENTURY HALL」，沒有地域標籤。官方DVD商品頁概括巡演為全13地域，列15場錄影公演，並分列愛知A/B、兵庫A/B；但頁面沒有把這四個年表日期逐一配對到愛知或兵庫。因此本稿只採信總數13地域／15場，保留四場日期地域對照為unknown。這不是47都道府縣巡演，也不能當作售票規則、每名成員全程出席或每位玩家實際看過的證據。')
  .replace('| 日期 | 隊伍 | 場地 | 官方地域標記 |', '| 日期 | 隊伍 | 場地 | 地域標記／對照 |')
  .replace('| 2011-08-24 | Team B | CENTURY HALL | 愛知 |', '| 2011-08-24 | Team B | CENTURY HALL | unknown；DVD列愛知／兵庫Team B場，未能逐日配對 |')
  .replace('| 2011-08-25 | Team A | CENTURY HALL | 愛知 |', '| 2011-08-25 | Team A | CENTURY HALL | unknown；DVD列愛知／兵庫Team A場，未能逐日配對 |')
  .replace('| 2011-08-30 | Team A | CENTURY HALL | 愛知 |', '| 2011-08-30 | Team A | CENTURY HALL | unknown；DVD列愛知／兵庫Team A場，未能逐日配對 |')
  .replace('| 2011-08-31 | Team B | CENTURY HALL | 愛知 |', '| 2011-08-31 | Team B | CENTURY HALL | unknown；DVD列愛知／兵庫Team B場，未能逐日配對 |')
  .replace('上述地域是依官方錄影碟標籤對應年表場地所作的整理；資料不足之處保留場館原名，不以羅馬字推定更細的交通圈。', '除上述四列外的地名／場館地區可由官方年表所列名稱對應；四個「CENTURY HALL」日期不採用Team A/B推定愛知或兵庫。官方DVD只證明愛知A/B與兵庫A/B各有收錄場次，沒有證明四日的先後配對。故事中的旅行距離選項不得用未核實的日期地域映射。');
need(correctedReport.includes('未能逐日配對') && correctedReport.match(/\| unknown；DVD列愛知／兵庫/g)?.length === 4,
  'H399 report must explicitly preserve all four unresolved Century Hall date mappings.');
write('docs/research/akb-2011-summer-tour-13-regions-team4-kagoshima-h399.md', correctedReport);

let inventory = text('SOURCE_INVENTORY.md');
if (!inventory.includes('## H399｜')) {
  const marker = '## H398｜'; const at = inventory.indexOf(marker);
  need(at >= 0, 'Cannot locate H398 source inventory heading.');
  const item = `## H399｜「AKBがいっぱい～SUMMER TOUR 2011～」地域巡演與鹿兒島Team 4記憶（S1561–S1565／C1595–C1599）\n- [AKB48官方年表](https://www.akb48.co.jp/about/chronicle/)：直接讀取2011年8月日程，列15場日期／隊伍／場地。\n- [AKB48官方DVD商品頁](https://cdn.akb48.co.jp/about/discography/detail_dvd/?media_id=71)：直接讀取，記13地域、15場、16碟、推しカメラ可切換、128頁冊、五張隨機生写真與價格。商品不證明購買或庫存。\n- [福岡Team B官方現場報告](https://www.akb48.co.jp/news/detailpage/6262)：直讀2011-08-02報告；年表及報告確認8月1日開幕場，演前訊息活動與setlist；「満員御礼」是文章說法，非審計人數。\n- [鹿兒島Team 4官方現場報告](https://www.akb48.co.jp/news/detailpage/6261)：直讀2011-08-04報告；年表確認8月2日場；報道Team 4首場單獨演唱會及柏木由紀驚喜 guest，演唱「夜風の仕業」。只為柏木建立一筆成員topic與date-presence。\n- [青森Team B官方現場報告](https://www.akb48.co.jp/news/detailpage/6254)：直讀2011-08-12報告；年表確認8月10日場；官方稱巡演首個東北場、AKB48首個青森場，group-only。\n- 新增5來源／5主張／5群體記錄／1成員topic／1 date-presence／0 identity與member-year／1矩陣列；validator 405/405 PASS。詳見[H399研究稿](docs/research/akb-2011-summer-tour-13-regions-team4-kagoshima-h399.md)。\n\n`;
  inventory = `${inventory.slice(0, at)}${item}${inventory.slice(at)}`;
}
inventory = inventory.replace('直接讀取2011年8月日程，列15場日期／隊伍／場地。', '直接讀取2011年8月日程，列15場日期／隊伍／場地；其中四個CENTURY HALL日期沒有地域標籤，DVD頁的愛知／兵庫日期配對仍為unknown。');
write('SOURCE_INVENTORY.md', inventory);

let tasks = text('TASKS.md');
tasks = tasks.replace('指定研究validator將更新後驗收結果另記；research-only，', '指定研究validator **404/404 PASS**（只驗研究資料與凍結界線）；research-only，');
if (!tasks.includes('- [x] H399新增S1561')) {
  const pending = /- \[ \] H399：[\s\S]*?(?=\r?\n- \[|$)/;
  need(pending.test(tasks), 'Pending H399 task missing from TASKS.md.');
  tasks = tasks.replace(pending, `${compact}\n\n- [ ] H400：再查2011年與巡演／ひかりTV綜藝不同類型的歌番組、廣告或社群參與；先去重事件庫，再選具直接可讀原始／同期來源的題材。`);
}
write('TASKS.md', tasks);

let debug = text('DEBUG_HANDOFF.md');
const checkpoint = `## Current checkpoint — after H399\n- H399 indexes the 15 dated official Chronicle entries of 「AKBがいっぱい～SUMMER TOUR 2011～」 and the official product page’s 13-region/15-show archive. Separate official reports cover Fukuoka kickoff, the Kagoshima first Team 4 solo concert and 柏木由紀 guest performance, and Aomori’s first Tohoku tour stop.\n- Added 5 sources / 5 claims / 5 group records / one counted 柏木由紀 member topic / one exact 2011-08-02 presence fact. No new identities or member-years; membership interval unchanged.\n- Totals: 1,563 sources / 1,599 claims / 1,174 group records / 4,259 candidates; 421 identities / 1,012 known member-years (denominator unknown) / 2,735 date facts. Matrix 387 rows / 386 checks / 369 gaps / 16 partial / 2 reference-only / 0 full. Approved research validator: 405/405 PASS.\n- Runtime/save/replay/frozen v0.11 unchanged. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.\n- Next H400: find a distinct 2011 music show, advertising or social-media participation thread; check source and event indexes first.\n\n`;
if (!debug.includes('## Current checkpoint — after H399')) {
  const marker = '## Current checkpoint — after H398'; const at = debug.indexOf(marker);
  need(at >= 0, 'Cannot locate H398 DEBUG checkpoint.');
  debug = `${debug.slice(0, at)}${checkpoint}${debug.slice(at)}`;
}
debug = debug.replace('and the official product page’s 13-region/15-show archive. Separate official reports', 'and the official product page’s aggregate 13-region/15-show archive. Four CENTURY HALL date-to-region mappings remain unknown. Separate official reports');
debug = debug.replace('Next H399: search a distinct 2011 music-show', 'Next H400: search a distinct 2011 music-show');
write('DEBUG_HANDOFF.md', debug);

console.log(JSON.stringify({ batch: 'H399', sourcesAdded: 5, claimsAdded: 5, groupEventsAdded: 5,
  memberEventCandidatesAdded: 1, memberYearsAdded: 0, identitiesAdded: 0, datePresenceFactsAdded: 1,
  runtimeChanged: false, total: { sources: sources.length, claims: claims.length, events: events.length,
    memberCandidates: memberEvents.length, identities: coverage.counts.unique_member_identity_records,
    memberYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.counts.member_date_evidence_facts,
    matrix: matrix.counts }, backup }, null, 2));
