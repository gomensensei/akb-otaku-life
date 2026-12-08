import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dir = {
  akb: 'data/research/2026-10-25-akb-milestones/',
  chronology: 'data/research/2026-10-25-member-chronology/',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const paths = {
  sources: dir.akb + 'sources.json', claims: dir.akb + 'claims.json', events: dir.akb + 'events.json',
  members: dir.akb + 'member-events.json', summary: 'output/r15-summary.json', matrix: dir.matrix,
  coverage: dir.chronology + 'member-year-coverage.json', roster: dir.chronology + 'member-roster-register.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const read = (p) => JSON.parse(readText(p));
const write = (p, s) => writeFileSync(resolve(root, p), s, 'utf8');
const writeJson = (p, value) => write(p, JSON.stringify(value, null, 2) + '\n');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const sourceIds = Array.from({ length: 12 }, (_, i) => `AKB15-S${1600 + i}`);
const claimIds = Array.from({ length: 13 }, (_, i) => `AKB15-C${1629 + i}`);
const topics = {
  shared: 'akb_2021_team8_tour_final_kanagawa_shared_performance',
  honda: 'akb_2021_honda_return_and_surprise_tour_final_performance',
  oda: 'akb_2021_oda_kanagawa_homecoming_and_honda_reunion',
  kurano: 'akb_2021_kurano_kumamoto_delayed_handwritten_support_gift_plan',
};
const eventIds = {
  saga: 'akb-2020-team8-saga-44th-and-four-prefectures-left-notice',
  ibarakiPlan: 'akb-2020-team8-ibaraki-45th-march-show-announced',
  kanagawaPlan: 'akb-2020-team8-kanagawa-labelled-tour-finale',
  ibarakiMove: 'akb-2020-team8-ibaraki-date-moved-and-finale-label-changed',
  covid: 'akb-2020-team8-kanagawa-postponed-during-pandemic',
  rescheduled: 'akb-2021-team8-kumamoto-ibaraki-last-stops-rescheduled',
  kumamoto: 'akb-2021-team8-kumamoto-show-completion-photo-confirmed',
  ibaraki: 'akb-2021-team8-ibaraki-show-completion-photo-confirmed',
  niconico: 'akb-2021-team8-kumamoto-ibaraki-niconico-access',
  finalStream: 'akb-2021-team8-tour-finale-free-17live-and-one-week-catchup',
  finale: 'akb-2021-team8-kanagawa-tour-finale-completed',
  songVideo: 'akb-2021-team8-tour-song-film-later-youtube-catchup',
};
const finalNames = '坂口渚沙、横山結衣、岡部麟、本田仁美、清水麻璃亜、髙橋彩音、吉川七瀬、小栗有以、小田えりな、左伴彩佳、歌田初夏、服部有菜、橋本陽菜、平野ひかる、坂川陽香、髙橋彩香、永野芹佳、福留光帆、大西桃香、濵咲友菜、徳永羚海、奥原妃奈子、蒲地志奈、奥本陽菜、下尾みう、春本ゆき、行天優莉奈、高岡薫、吉田華恋、川原美咲、尾上美月、倉野尾成美、山田杏華、上見天乃、藤園麗、宮里莉羅'.split('、');
const routePrefectures = '石川県、長崎県、山梨県、鳥取県、北海道、兵庫県、東京都、京都府、山形県、高知県、栃木県、宮崎県、長野県、滋賀県、岡山県、群馬県、香川県、和歌山県、岐阜県、新潟県、沖縄県、千葉県、福島県、福井県、島根県、岩手県、埼玉県、鹿児島県、宮城県、青森県、奈良県、秋田県、大分県、富山県、愛知県、三重県、福岡県、山口県、静岡県、大阪府、広島県、徳島県、愛媛県、佐賀県、熊本県、茨城県、神奈川県'.split('、');

const sources = read(paths.sources), claims = read(paths.claims), events = read(paths.events), memberEvents = read(paths.members);
const coverage = read(paths.coverage), roster = read(paths.roster), matrix = read(paths.matrix), summary = read(paths.summary);
const validator = readText(paths.validator);
need(sources.length === 1597 && claims.length === 1628 && events.length === 1199 && memberEvents.length === 4316
  && coverage.counts.known_verified_member_year_records === 1013 && coverage.counts.verified_member_year_denominator === null
  && roster.date_evidence.length === 2792 && matrix.counts.rows === 394 && matrix.counts.checks === 393 && matrix.counts.gap === 376
  && summary.latest_research_batch === 'H406', 'Expected the validated H406 baseline; do not apply H407 over another batch.');
need(finalNames.length === 36 && new Set(routePrefectures).size === 47, 'H407 final roster or 47-prefecture route failed its local count.');
need(sourceIds.every((id) => !sources.some((row) => row.id === id)) && claimIds.every((id) => !claims.some((row) => row.id === id))
  && !Object.values(eventIds).some((id) => events.some((row) => row.id === id))
  && !matrix.rows.some((row) => row.id === 'H407'), 'H407 identifiers already exist; refusing duplicate import.');

const backup = resolve(root, 'output/r15/backups/H407-2026-11-16');
mkdirSync(backup, { recursive: true });
for (const p of [...Object.values(paths).filter((x) => !x.endsWith('validate-r15-research.mjs')), ...docs,
  'docs/research/akb-2012-nonaka-47-prefecture-tour-arc-h406.md']) {
  const source = resolve(root, p), destination = resolve(backup, p.replaceAll('/', '__'));
  need(existsSync(source), 'Missing H407 input before backup: ' + p);
  if (!existsSync(destination)) copyFileSync(source, destination);
}

const source = (id, title, url, publishedAt, level, observed, sensitivity = 'public_group_performance_or_access_rule') => ({
  id, title, url, published_at: publishedAt,
  publication_date_status: 'Official Team 8/AKB48 notice date as displayed on the directly opened page.',
  retrieved_at: '2026-11-16', source_level: level, observed_via: observed,
  content_sensitivity: sensitivity, rights_status: 'limited_factual_paraphrase_only', claims: [],
  retrieval_status: 'directly_opened_official_primary_source',
});
const sourceRows = [
  source(sourceIds[0], 'AKB48官方：2020年1月佐賀公演、全國巡演餘四處與44處目標', 'https://www.akb48.co.jp/news/detailpage/39383999', '2020-01-04', 'A_official_tour_notice_directly_opened',
    'Official Jan 4 notice says the tour had entered its sixth year, four locations remained (Saga, Kanagawa, Ibaraki, Kumamoto), and the next day’s Saga show was to be the 44th. It is a pre-show announcement, not proof of attendance or individual access.'),
  source(sourceIds[1], 'AKB48官方：2020年3月1日茨城公演先行票務與45處安排', 'https://www.akb48.co.jp/news/detailpage/39933154', '2020-02-03', 'A_official_tour_ticket_notice_directly_opened',
    'Official notice advertised the March 1 Hitachi show as the 45th place, listed its two scheduled performances, ticket application period and limited fan extras. A later official notice moved this date; do not treat the March 1 schedule as a completed show.'),
  source(sourceIds[2], 'AKB48 Team 8官方：2020年4月神奈川公演原定以巡演Finale名義售票', 'https://www.akb48team8.jp/news/kanto/20200220-162487828686451.php', '2020-02-20', 'A_official_tour_ticket_notice_directly_opened',
    'Official Team 8 notice presented the April 3 Yokohama Arena Kanagawa show as the tour finale and announced two separate concerts. This title was changed after the Ibaraki schedule moved; neither planned show is treated as completed.'),
  source(sourceIds[3], 'AKB48 Team 8官方：茨城改期後神奈川Finale標示變更', 'https://www.akb48team8.jp/news/kanto/20200228-483356394398387.php', '2020-02-28', 'A_official_tour_route_change_notice_directly_opened',
    'Official notice says Ibaraki could not be held before April 3 because of schedule and venue circumstances, so if Kumamoto and Kanagawa proceeded as planned, the delayed Ibaraki show would be the finale; Kanagawa’s title was changed to remove “final”. This reason is distinct from the later COVID-19 postponement.'),
  source(sourceIds[4], 'AKB48官方：茨城、熊本兩場延期公演重新排期', 'https://www.akb48.co.jp/news/detailpage/48237017', '2021-03-27', 'A_official_tour_reschedule_notice_directly_opened',
    'Official notice says the two shows originally planned for March 2020 had been postponed; Kumamoto was set for May 1, 2021 as the 45th place and Ibaraki for May 4 as the 46th.'),
  source(sourceIds[5], 'AKB48 Team 8官方：熊本、茨城公演售票、觀眾規則與主場企劃', 'https://www.akb48team8.jp/news/list/20210405-316837593481645.php', '2021-04-05', 'A_official_tour_ticket_and_access_notice_directly_opened',
    'Official notice says three prefectures remained, lists the Kumamoto and Ibaraki schedules and planned lineups, sets ¥7,800 ticket prices, states voice cheering and send-off were unavailable under infection controls, and announces a Kumamoto attendee gift with 倉野尾成美’s handwritten messages, some written the previous year. A planned benefit is not evidence each named member or attendee completed/received it.'),
  source(sourceIds[6], 'AKB48 Team 8官方：熊本、茨城公演部分場次於Niconico直播', 'https://www.akb48team8.jp/news/list/20210423-376927981417273.php', '2021-04-23', 'A_official_streaming_access_notice_directly_opened',
    'Official notice scheduled the May 1 Kumamoto and May 4 Ibaraki evening shows for Niconico live streaming; the morning shows were not streamed. It says part of the video was Premium-member-only and time-shift replay lasted 30 days.'),
  source(sourceIds[7], 'AKB48 Team 8官方：橫濱三場15周年Live免費17LIVE直播及一週回看', 'https://www.akb48team8.jp/news/list/20210422-206925426870136.php', '2021-04-22', 'A_official_streaming_access_notice_directly_opened',
    'Official notice schedules all three May 22–23 anniversary performances on 17LIVE for free and states free archive viewing for one week from May 24; it also names the Team 8 Kanagawa finale start time. It does not establish that every country/region could access the app.'),
  source(sourceIds[8], 'AKB48 Team 8官方：2021年5月23日神奈川Finale完走報告與36人名單', 'https://www.akb48team8.jp/news/kanto/20210524-574008665059592.php', '2021-05-24', 'A_official_completed_final_show_report_directly_opened',
    'Official next-day report confirms the May 23 Kanagawa finale at Pia Arena MM, names the 36-person event lineup, says 35 members appeared before 本田仁美’s surprise entrance, describes 小田えりな’s hometown prelude and joint song, the silent-cheer/LED message approach, a former-member video message, and 「47の素敵な街へ」 performed with prefectures named in tour order. This is a publisher account, not a universal audience reaction.'),
  source(sourceIds[9], 'AKB48 Team 8官方：全國巡演Finale歌曲上映版加照片公開', 'https://www.akb48team8.jp/news/list/20210529-947642916612032.php', '2021-05-29', 'A_official_delayed_song_video_notice_directly_opened',
    'Official notice says the YouTube upload extends the finale screening version of 「47の素敵な街へ」 with Kanagawa performance photos and the tour-order prefecture interlude. It is a later song/video item, not a complete concert archive.'),
  source(sourceIds[10], 'AKB48 Team 8官方：熊本公演集合照片確認5月1日演出', 'https://www.akb48team8.jp/news/kyushu/20210507-473955701958384.php', '2021-05-07', 'A_official_post_event_photo_notice_directly_opened',
    'Official May 7 photo notice explicitly says the pictures were taken at the completed May 1 Kumamoto tour show. It confirms the show occurred but does not provide a complete as-run member list.'),
  source(sourceIds[11], 'AKB48 Team 8官方：茨城公演集合照片確認5月4日演出', 'https://www.akb48team8.jp/news/kanto/20210507-892172090445700.php', '2021-05-07', 'A_official_post_event_photo_notice_directly_opened',
    'Official May 7 photo notice explicitly says the pictures were taken at the completed May 4 Ibaraki tour show. It confirms the show occurred but does not provide a complete as-run member list.'),
];
const sourceById = new Map(sources.map((row) => [row.id, row]));
const archiveSource = sourceById.get('AKB15-S782'), covidSource = sourceById.get('AKB15-S151');
need(archiveSource && covidSource, 'H407 requires the existing official tour archive and pandemic notice source records.');
archiveSource.retrieved_at = '2026-11-16';
archiveSource.claims = unique([...(archiveSource.claims ?? []), claimIds[0]]);
archiveSource.observed_via += ' H407 reopened this maintained official archive on 2026-11-16; its dated schedule runs through the May 23, 2021 Kanagawa finale. Counting unique prefectural headings gives 47 destinations, with Akita appearing again as a repeat performance; the distinct-prefecture count is derived from the page, not quoted as an official tally. The page does not expose the update date for every entry.';
covidSource.claims = unique([...(covidSource.claims ?? []), claimIds[5]]);

const claim = (id, text, source_ids, event_date, known_since, verification_status, scope, date_precision = 'Day-level official notice or completed event date as displayed by the cited source.') => ({
  id, claim: text, source_ids, event_date, known_since, valid_from: event_date, valid_to: event_date,
  date_precision, verification_status, content_sensitivity: 'public_group_schedule_performance_or_media_access', scope,
});
const claimRows = [
  claim(claimIds[0], 'AKB48 Team 8官方維護型全國巡演頁逐場列出2014-12-23至2021-05-23的行程；按首次到訪地點去重後可數出47個不同都道府縣，秋田另有再公演。47是對官方表格的去重計數，不是網頁原文的一個官方總數；Team 8官方終場報告另確認2021-05-23為巡演最終舞台。', ['AKB15-S782', sourceIds[8]], '2021-05-23', '2021-05-24', 'Directly opened official maintained tour schedule; unique prefecture count is an explicit researcher-derived count cross-checked against the official final-stage report.', '計算統計巡演目的地時只計47個縣／都／府／道的唯一值，不把秋田重演或每站多場誤算為新地區，也不推玩家跑遍全日本。'),
  claim(claimIds[1], 'AKB48官方2020-01-04公告稱巡演進入第六年，佐賀、神奈川、茨城、熊本四處尚餘，並稱翌日佐賀公演將是第44處。這是公告時的剩餘數與預定序號。', [sourceIds[0]], '2020-01-04', '2020-01-04', 'Directly opened official pre-show notice.', '公告沒有記玩家抽票、到場或該日個人觀演。'),
  claim(claimIds[2], 'AKB48官方2020-02-03把2020-03-01日立市民會館茨城公演列為第45處，公布兩場預定時間、抽選申請期及限定粉絲企劃；該預定日後改期，不能當成3月1日已演出。', [sourceIds[1]], '2020-02-03', '2020-02-03', 'Directly opened official advance ticket notice; the later official route-change notice supersedes the planned date.', '抽選活動名額不等於中選率；移動日期另見官方2月28日公告。'),
  claim(claimIds[3], 'AKB48 Team 8官方2020-02-20售票頁先把2020-04-03神奈川公演標作巡演Finale；這是改期前的宣傳名稱與預定行程。', [sourceIds[2]], '2020-02-20', '2020-02-20', 'Directly opened official pre-event ticket notice.', '不得把標題中的Finale當成實際完走。'),
  claim(claimIds[4], 'AKB48 Team 8官方2020-02-28說茨城公演因行程及會場安排無法在4月3日前舉行；若熊本與神奈川如期，改期後的茨城場會成為巡演終場，因此神奈川售票名稱移除「Finale」。這次先有場地／行程改動，並非3月18日後來的疫情延期。', [sourceIds[3]], '2020-02-28', '2020-02-28', 'Directly opened official route-change notice.', '保留先改期、後疫情延期的兩個因果節點，不把它們合併。'),
  claim(claimIds[5], 'AKB48官方2020-03-18疫情公告將2020-04-03神奈川巡演公演延期，並把Team 8六周年演唱會取消；公告同時把峯岸みなみ畢業演唱會列為延期。三場結局不同，退款與新日期待後續公告。', ['AKB15-S151'], '2020-03-18', '2020-03-18', 'Existing official notice record; its indexed full text lists each outcome separately, while direct retrieval returned HTTP 503 in the earlier research session.', '不能把延期寫成取消，也不能替玩家指定退款或保留門票的結果。'),
  claim(claimIds[6], 'AKB48官方2021-03-27重新公布熊本與茨城兩場日期，說原定2020年3月的演出已延期；熊本安排為第45處、茨城第46處，分別定於2021-05-01及05-04。', [sourceIds[4]], '2021-03-27', '2021-03-27', 'Directly opened official rescheduling notice.', '第45／46是官方公布序號，不代表中選機率。'),
  claim(claimIds[7], 'AKB48 Team 8官方2021-04-05稱尚餘熊本、茨城、神奈川三縣，並公告前兩站的指定席／家庭席票價均為¥7,800、須全程坐席，防疫期間禁止出聲應援且不設お見送り。熊本企劃包括附倉野尾成美親筆訊息的應援贈品，其中部分訊息早在前一年寫成；公告只證明企劃安排，不證明每位觀眾收到哪份贈品。', [sourceIds[5]], '2021-04-05', '2021-04-05', 'Directly opened official ticket/access notice; benefits are prospective at publication.', '停留在公告承諾與入場規則，沒有把活動抽選或觀眾收到贈品寫成已發生的個人事實。'),
  claim(claimIds[8], 'AKB48 Team 8官方2021-04-23公布熊本及茨城兩站晚場於Niconico直播；日場不直播，部分片段只供Premium會員完整觀看，時移觀看期為30日。', [sourceIds[6]], '2021-04-23', '2021-04-23', 'Directly opened official Niconico access notice.', '不同場次及付費級別不同；不推定每位海外玩家可用或有訂閱。'),
  claim(claimIds[9], 'AKB48 Team 8官方2021-04-22公布5月22至23日的三場15周年演出全部於17LIVE免費直播，並自5月24日起免費回看一週；當中包含5月23日神奈川巡演終場。', [sourceIds[7]], '2021-04-22', '2021-04-22', 'Directly opened official streaming schedule.', 'App及地域實際可用性未核；免費與一週時限是公告所列條件。'),
  claim(claimIds[10], 'AKB48 Team 8官方2021-05-24報道5月23日神奈川公演為「47の素敵な街へ」巡演Finale。官方列出36名本場出演者；敘述先記35名登場，後記本田仁美驚喜登場。終場把47個地名按巡演順序接入歌曲、以觀眾文字訊息LED取代出聲應援，並播放畢業成員祝賀影片。這些是該場官方報道，不代表全場觀眾都一樣感受。', [sourceIds[8], 'AKB15-S782'], '2021-05-23', '2021-05-24', 'Directly opened official next-day final-show report; roster and moments are attributed to the publisher.', '保留「先35人、後本田仁美加入」敘述；名單是終場陣容，不表示36人同時參與每一段。'),
  claim(claimIds[11], 'AKB48 Team 8官方2021-05-29把5月23日終場播放的「47の素敵な街へ」影像加上神奈川公演照片後公開YouTube上映版；官方稱它是歌曲影像，不是整場演唱會存檔。', [sourceIds[9]], '2021-05-29', '2021-05-29', 'Directly opened official post-show video notice.', '可作後來入坑者的歌曲回看入口，不把影像擴寫成完整現場紀錄。'),
  claim(claimIds[12], 'AKB48 Team 8官方2021-05-07分別公開熊本5月1日與茨城5月4日巡演公演拍攝的集合照片，確認兩場已實際舉行；照片公告沒有列完整演出名單。', [sourceIds[10], sourceIds[11]], '2021-05-07', '2021-05-07', 'Directly opened official post-event photo notices for both cities.', '完成證據只到「公演舉行」及有官方集合照片，不據此重建兩場全陣容。'),
];

const sourceToClaims = new Map();
for (const row of claimRows) for (const sourceId of row.source_ids) sourceToClaims.set(sourceId, unique([...(sourceToClaims.get(sourceId) ?? []), row.id]));
for (const row of sourceRows) {
  row.claims = sourceToClaims.get(row.id) ?? [];
  sources.push(row);
}
for (const [sourceId, claimIdsForSource] of sourceToClaims) {
  const existing = sourceById.get(sourceId);
  if (existing) existing.claims = unique([...(existing.claims ?? []), ...claimIdsForSource]);
}
claims.push(...claimRows);

const memberByName = new Map(coverage.members.map((person) => [person.name_ja, person]));
const yearFor = (person, year) => coverage.member_years.find((row) => row.member_id === person.id && row.year === year);
const cohort = 'チーム8';
const cohortCoverage = coverage.cohorts.find((row) => row.cohort_label === cohort && row.generation === null);
const cohortRegister = roster.cohorts.find((row) => row.cohort_label === cohort && row.generation === null);
need(cohortCoverage && cohortRegister, 'H407 must use the existing unified チーム8 cohort path.');
const template = coverage.member_years.find((row) => row.cohort_label === cohort && row.generation === null);
need(template, 'H407 cannot establish date-specific Team 8 years without the existing shared cohort template.');
const finalMembers = finalNames.map((name) => {
  const person = memberByName.get(name);
  need(person, 'H407 official final lineup must resolve to an existing canonical identity: ' + name);
  need(person.cohort_memberships?.some((path) => path.cohort_label === cohort), 'H407 must preserve the unified Team 8 cohort path for ' + name);
  return person;
});
const finalIds = finalMembers.map((person) => person.id);
const newMemberYearNames = [];
const yearRows = new Map();
for (const person of finalMembers) {
  let row = yearFor(person, 2021);
  if (!row) {
    row = {
      id: person.id + '@2021', member_id: person.id, name_ja: person.name_ja, year: 2021,
      interval_source_ids: [sourceIds[8]], cohort_label: cohort, cohort_labels: [cohort], generation: null,
      counted_topic_count: 0, counted_topic_ids: [], assigned_priority_groups: [],
      reference_topic_count: template.reference_topic_count ?? 2, required_topic_count: template.required_topic_count ?? 2,
      target_is_mandatory: false,
      coverage_status: 'source_supported_date_specific_public_activity_year; continuous_membership_interval_not_established',
      assigned_target_status: 'below_assigned_target_no_forced_search',
    };
    coverage.member_years.push(row);
    cohortCoverage.member_year_record_ids.push(row.id);
    cohortCoverage.known_verified_member_year_count += 1;
    cohortRegister.date_presence_member_year_records += 1;
    coverage.counts.known_verified_member_year_records += 1;
    roster.counts.known_date_presence_member_year_records += 1;
    newMemberYearNames.push(person.name_ja);
  }
  yearRows.set(person.id, row);
  person.membership_years_verified = unique([...(person.membership_years_verified ?? []), 2021]).sort((a, b) => a - b);
  person.membership_intervals_verified ??= [];
  if (!person.membership_intervals_verified.some((interval) => interval.activity_presence_at === '2021-05-23' && interval.source_ids?.includes(sourceIds[8]))) {
    person.membership_intervals_verified.push({
      valid_from: null, valid_to: null, activity_presence_at: '2021-05-23',
      interval_type: 'date-specific named public performance only; continuous membership interval not inferred',
      source_ids: [sourceIds[8]],
      verification_status: 'The official 2021-05-24 Team 8 finale report lists this member in the May 23, 2021 final event lineup; this single date does not establish surrounding service.',
      scope: 'Dated event presence only; no formal join date, departure date, or activity on surrounding dates is inferred.',
    });
  }
  person.source_ids = unique([...(person.source_ids ?? []), sourceIds[8]]);
  person.roster_source_status = (person.roster_source_status ?? '') + '; H407 verifies a date-specific 2021-05-23 Team 8 tour finale listing only; no continuous service interval inferred.';
  const cohortPath = person.cohort_memberships.find((path) => path.cohort_label === cohort);
  cohortPath.membership_years_verified = unique([...(cohortPath.membership_years_verified ?? []), 2021]).sort((a, b) => a - b);
  cohortPath.source_ids = unique([...(cohortPath.source_ids ?? []), sourceIds[8]]);
  cohortPath.verification_status = (cohortPath.verification_status ?? '') + '; H407 adds dated 2021-05-23 finale presence, not a continuous interval.';
}

function addCandidate({ person, date, knownSince, topic, eventId, candidateId, sourceIdsForCandidate, claimIdsForCandidate,
  kind, role, status, scope, addDateFact = false, dateFactType = 'date_specific_member_completed_group_performance' }) {
  need(!memberEvents.some((row) => row.id === candidateId), 'H407 member candidate already exists: ' + candidateId);
  const yearRow = yearFor(person, Number(date.slice(0, 4))) ?? yearRows.get(person.id);
  need(yearRow, 'H407 member candidate lacks canonical year row: ' + person.name_ja + '@' + date.slice(0, 4));
  const memberCohort = yearRow.cohort_labels?.[0] ?? yearRow.cohort_label ?? cohort;
  const candidate = {
    id: candidateId, generation: yearRow.generation ?? null, cohort: memberCohort, member_id: person.id,
    member_name_ja: person.name_ja, event_date: date, event_end_date: null, announcement_date: null,
    known_since: knownSince, kind, topic_group: topic, related_event_id: eventId, related_event_ids: [eventId],
    source_ids: sourceIdsForCandidate, claim_ids: claimIdsForCandidate, verification_status: status,
    content_sensitivity: 'sourced_public_career_or_performance_information; no invented private reaction or member-to-player interaction',
    member_year_counted: true, research_target_tier: yearRow.assigned_priority_groups?.[0] ?? 'shared_group_topic; no forced member quota',
    participation_role: role,
    playability: 'research_only; the player may see this public Team 8 story in person, by official stream, through later coverage, after a delay, or not at all. A real member does not notice or respond privately to the player.',
    date_precision: 'Official notice or completed event report names the scheduled/public date; planned participation is explicitly distinguished from verified appearance.',
    scope_note: scope,
  };
  memberEvents.push(candidate);
  person.member_event_candidates ??= [];
  person.member_event_candidates.push({ id: candidateId, event_date: date, event_year: Number(date.slice(0, 4)), kind, topic_group: topic,
    source_ids: sourceIdsForCandidate, verification_status: status, counted_toward_member_year_target: true });
  person.source_ids = unique([...(person.source_ids ?? []), ...sourceIdsForCandidate]);
  person.event_count_by_verified_year ??= {};
  yearRow.counted_topic_ids = unique([...(yearRow.counted_topic_ids ?? []), topic]).sort();
  yearRow.counted_topic_count = yearRow.counted_topic_ids.length;
  yearRow.assigned_target_status = yearRow.counted_topic_count >= (yearRow.reference_topic_count ?? yearRow.required_topic_count)
    ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  if (yearRow.coverage_status?.includes('source_supported_date_specific_public_activity_year')) {
    yearRow.coverage_status = 'source_supported_date_specific_public_activity_year; shared 2021 public tour topic; continuous_membership_interval_not_established';
  }
  person.event_count_by_verified_year[String(yearRow.year)] = yearRow.counted_topic_count;
  cohortCoverage.member_event_candidate_ids.push(candidateId);
  cohortCoverage.member_event_candidate_record_count += 1;
  if (addDateFact) {
    roster.date_evidence.push({
      member_id: person.id, cohort_label: cohort, cohort_path_labels: [cohort], fact_type: dateFactType,
      date_value: date, date_precision: 'day', source_ids: sourceIdsForCandidate,
      status, interpretation: scope,
    });
    cohortRegister.date_specific_presence_fact_count += 1;
  }
  return candidate;
}

const sharedCandidateIds = [];
for (const person of finalMembers) {
  const id = `akb15-member-h407-team8-final-shared-${person.id.split(':')[1]}`;
  sharedCandidateIds.push(id);
  addCandidate({
    person, date: '2021-05-23', knownSince: '2021-05-24', topic: topics.shared, eventId: eventIds.finale,
    candidateId: id, sourceIdsForCandidate: [sourceIds[8]], claimIdsForCandidate: [claimIds[10]],
    kind: 'officially_listed_member_in_team8_tour_finale',
    role: 'Listed in the official 36-person roster for the May 23 Team 8 national-tour finale. The report narrates 35 members appearing before 本田仁美’s surprise entrance; this shared topic does not assign each person to every song or segment.',
    status: 'Official Team 8 next-day report lists this canonical member in the finale’s 36-person lineup.',
    scope: 'Shared public performance topic for the official lineup; this record is not an individual highlight, exact on-stage timestamp, or proof every audience member saw every segment.',
    addDateFact: true,
  });
}
const honda = memberByName.get('本田仁美'), oda = memberByName.get('小田えりな'), kurano = memberByName.get('倉野尾成美');
need(honda && oda && kurano, 'H407 selected individual roles must resolve to canonical members.');
addCandidate({
  person: honda, date: '2021-05-23', knownSince: '2021-05-24', topic: topics.honda, eventId: eventIds.finale,
  candidateId: 'akb15-member-h407-honda-izone-return-tour-finale-daf78d3cf03a',
  sourceIdsForCandidate: [sourceIds[8]], claimIdsForCandidate: [claimIds[10]],
  kind: 'honda_hitomi_surprise_team8_stage_return_after_izone',
  role: 'The official report says 本田仁美, after ending IZ*ONE専任 activity, surprised the audience at the finale, performed 「涙の表面張力」, and reunited on stage with 小田えりな for 「思い出のほとんど」.',
  status: 'Directly opened official finale account; the account attributes the performance chronology to its own report.',
  scope: 'Public stage return and reunion song only; no private fan/member contact or claim that every player watched this event.',
});
addCandidate({
  person: oda, date: '2021-05-23', knownSince: '2021-05-24', topic: topics.oda, eventId: eventIds.finale,
  candidateId: 'akb15-member-h407-oda-kanagawa-homecoming-honda-reunion-bf65e0a53ba3',
  sourceIdsForCandidate: [sourceIds[8]], claimIdsForCandidate: [claimIds[10]],
  kind: 'oda_erina_kanagawa_homecoming_prelude_and_reunion_song',
  role: 'The official report identifies 神奈川県 representative 小田えりな’s five-song prelude and hometown greeting, then a stage reunion song with 本田仁美.',
  status: 'Directly opened official finale report; role and stage moments are limited to its account.',
  scope: 'A hometown performance and reported stage scene, not a fictional private conversation with the player.',
});
addCandidate({
  person: kurano, date: '2021-04-05', knownSince: '2021-04-05', topic: topics.kurano, eventId: eventIds.rescheduled,
  candidateId: 'akb15-member-h407-kurano-kumamoto-message-gift-plan-47bff33f309c',
  sourceIdsForCandidate: [sourceIds[5]], claimIdsForCandidate: [claimIds[7]],
  kind: 'officially_announced_homecoming_tour_attendee_gift_plan',
  role: 'The ticket announcement planned an attendee support gift with 倉野尾成美’s handwritten message; it explicitly said some message writing had been done the previous year while the show waited to be rescheduled.',
  status: 'Directly opened official pre-show notice. Separate photo evidence confirms the May 1 show occurred but does not verify which attendee received the gift or its eventual distribution.',
  scope: 'This is a dated announcement of planned public work/benefit, not proof of private handwriting to a named fan, individual receipt, or guaranteed attendance.',
  addDateFact: true, dateFactType: 'date_specific_member_public_tour_benefit_plan_announcement',
});

function groupEvent(id, eventDate, knownSince, kind, source_ids, claim_ids, values = {}) {
  return {
    id, generation: null, member_ids: [], member_names_ja: [], event_date: eventDate, event_end_date: null,
    known_since: knownSince, kind, source_ids, claim_ids,
    verification_status: values.verification_status ?? 'Officially documented date/schedule; distinguish planning from completed events and personal attendance.',
    actual_attendance: values.actual_attendance ?? 'Individual player attendance, ticket result and viewing are unknown.',
    playability: values.playability ?? 'research_only; a fictional fan may compare date, region, shift, school/family duties, budget and transport, then attend, apply, follow a permitted stream, wait, miss or skip without a fixed fan identity.',
    scope_note: values.scope_note ?? 'No player attendance or universal fan reaction is inferred.',
    related_event_ids: values.related_event_ids ?? [], ...values,
  };
}
const eventsAdded = [
  groupEvent(eventIds.saga, '2020-01-05', '2020-01-04', 'four_remaining_places_and_saga_44th_show_advance_notice', [sourceIds[0]], [claimIds[1]], {
    planned_place_number: 44, remaining_prefectures_ja: ['佐賀県', '神奈川県', '茨城県', '熊本県'], planned_show_date: '2020-01-05',
    actual_attendance: 'The Jan 4 source announces the next day’s 44th show; completion of an individual visit or player attendance is not established by that notice alone.',
    scope_note: 'A sixth-year fan may see only four prefectures left; the countdown is a public milestone, not a required collect-all route.',
  }),
  groupEvent(eventIds.ibarakiPlan, '2020-03-01', '2020-02-03', 'ibaraki_45th_show_scheduled_then_moved', [sourceIds[1], sourceIds[3]], [claimIds[2], claimIds[4]], {
    planned_place_number: 45, scheduled_date: '2020-03-01', rescheduled_show_date: '2021-05-04', venue: '日立市民会館',
    ticket_price_yen: 7800, scheduled_performances: 2,
    actual_attendance: 'The announced March 1 date did not take place as scheduled; the official route-change notice moved the show to after April 3, 2020, and a later notice rescheduled it to May 4, 2021.',
    scope_note: 'The two 2020 timing updates are separate from the pandemic postponement; ticket selection and attendance remain unknown.',
  }),
  groupEvent(eventIds.kanagawaPlan, '2020-04-03', '2020-02-20', 'kanagawa_show_initially_titled_tour_finale', [sourceIds[2], sourceIds[3]], [claimIds[3], claimIds[4]], {
    planned_prefecture: '神奈川県', planned_venue: '横浜アリーナ', planned_date: '2020-04-03', title_changed_after_ibaraki_move: true,
    actual_attendance: 'This initial finale label was changed before the show; the date was later postponed in the March 18 COVID notice.',
    scope_note: 'A fan could prepare for what looked like an ending, then learn the delayed Ibaraki show would follow. Do not present this as the actual tour finale.',
  }),
  groupEvent(eventIds.ibarakiMove, '2020-02-28', '2020-02-28', 'tour_finale_relabelled_after_ibaraki_schedule_move', [sourceIds[3]], [claimIds[4]], {
    postponed_from: '2020-03-01', reschedule_window: 'after 2020-04-03', stated_reason: 'schedule_and_venue_circumstances',
    changed_kanagawa_finale_title: true,
    actual_attendance: 'This is a schedule notice, not an event performance.',
    scope_note: 'The announced cause is scheduling/venue circumstances. COVID-19 appears as a distinct later reason for further postponement.',
  }),
  groupEvent(eventIds.covid, '2020-04-03', '2020-03-18', 'kanagawa_tour_show_postponed_and_anniversary_show_cancelled', ['AKB15-S151'], [claimIds[5]], {
    notice_date: '2020-03-18', planned_tour_show: '2020-04-03 Kanagawa', tour_show_outcome: 'postponed',
    anniversary_show_outcome: 'cancelled', other_show_outcome: '峯岸みなみ卒業コンサート postponed',
    actual_attendance: 'No Team 8 Kanagawa tour show occurred on its announced 2020-04-03 date; the later final was held on 2021-05-23.',
    scope_note: 'Three April events received distinct outcomes. Refunds and 2020 reschedule terms are outside this source.',
  }),
  groupEvent(eventIds.rescheduled, '2021-03-27', '2021-03-27', 'kumamoto_45th_and_ibaraki_46th_dates_reannounced', [sourceIds[4], sourceIds[5]], [claimIds[6], claimIds[7]], {
    scheduled_stops: [
      { prefecture: '熊本県', place_number: 45, date: '2021-05-01', venue: '熊本城ホール' },
      { prefecture: '茨城県', place_number: 46, date: '2021-05-04', venue: '日立市民会館' },
    ], remaining_prefectures_after_these: ['神奈川県'],
    actual_attendance: 'The schedule notice is prospective; subsequent official photo notices confirm the May 1 and May 4 shows were held.',
    scope_note: 'The final three-prefecture run had different member rosters, schedule conditions and access options; the player may follow only one stop.',
  }),
  groupEvent(eventIds.kumamoto, '2021-05-01', '2021-05-07', 'kumamoto_tour_performance_confirmed_by_official_photo_notice', [sourceIds[5], sourceIds[10]], [claimIds[7], claimIds[12]], {
    venue: '熊本城ホール', planned_performance_count: 2,
    actual_attendance: 'An official May 7 photo notice says the images were taken at the May 1 completed show; no complete as-run member roster is provided by that notice.',
    scope_note: '倉野尾成美’s attendee-gift plan is an announced benefit; the later photo notice does not confirm per-person receipt.',
  }),
  groupEvent(eventIds.ibaraki, '2021-05-04', '2021-05-07', 'ibaraki_tour_performance_confirmed_by_official_photo_notice', [sourceIds[5], sourceIds[11]], [claimIds[7], claimIds[12]], {
    venue: '日立市民会館', planned_performance_count: 2,
    actual_attendance: 'An official May 7 photo notice says the images were taken at the May 4 completed show; no complete as-run member roster is provided by that notice.',
    scope_note: 'The announced lineup and ticket access are separate from a complete verified list of who appeared in each segment.',
  }),
  groupEvent(eventIds.niconico, '2021-04-23', '2021-04-23', 'niconico_partial_stream_access_announced_for_last_two_stops', [sourceIds[6]], [claimIds[8]], {
    scheduled_streams: [
      { event: '熊本県 evening show', date: '2021-05-01', free_or_paid: 'partly Premium-only', time_shift_days: 30 },
      { event: '茨城県 evening show', date: '2021-05-04', free_or_paid: 'partly Premium-only', time_shift_days: 30 },
    ], excluded_shows: ['熊本県 daytime show', '茨城県 daytime show'],
    actual_attendance: 'Only streaming availability is confirmed; region access and player viewing are unknown.',
    scope_note: 'A remote fan had an online route, but the specific show and premium conditions matter.',
  }),
  groupEvent(eventIds.finalStream, '2021-04-22', '2021-04-22', '17live_free_stream_and_one_week_archive_announced', [sourceIds[7]], [claimIds[9]], {
    live_dates: ['2021-05-22', '2021-05-23'], free_live_stream: true, free_archive_start: '2021-05-24', free_archive_days: 7,
    archive_scope: 'All three 15th-anniversary live performances including the Team 8 Kanagawa finale.',
    actual_attendance: 'The notice establishes a planned free live stream and one-week catch-up window; the player’s region, device and viewing are unknown.',
    scope_note: 'This offers a different access path from travel, and it expires; do not imply permanent full-concert replay.',
  }),
  groupEvent(eventIds.finale, '2021-05-23', '2021-05-24', 'completed_team8_national_tour_finale_in_kanagawa', ['AKB15-S782', sourceIds[8], sourceIds[7]], [claimIds[0], claimIds[9], claimIds[10]], {
    member_ids: finalIds, member_names_ja: finalNames, venue: 'ぴあアリーナMM', prefecture: '神奈川県',
    official_finale_title: '真っ青な空を見上げて', completed_route_prefectures_ja: routePrefectures, unique_prefecture_count: 47,
    repeat_performance_prefectures_ja: ['秋田県'],
    reported_historical_team8_members: 75,
    audience_access: { cheering_by_voice: 'prohibited', text_messages_on_led: true, official_free_stream: '17LIVE', free_archive_days: 7 },
    actual_attendance: 'The official next-day report confirms the finale took place; its narrative says 35 members entered before 本田仁美’s surprise appearance and its final lineup lists 36. Individual player attendance is unknown.',
    verification_status: 'Official maintained schedule plus official next-day report; the tour is explicitly described as completed. Unique prefecture count is derived from the archived schedule, and repeat Akita is not counted twice.',
    scope_note: 'The report attributes show details to its publisher; the historical 75-member count is a quoted stage statement, not a reconstructed all-time member roster. No universal fan reaction or player interaction is inferred.',
    related_event_ids: ['akb-2014-team8-first-national-tour-announced', 'akb-2014-team8-first-national-tour-ishikawa-opening', eventIds.rescheduled, eventIds.kumamoto, eventIds.ibaraki],
  }),
  groupEvent(eventIds.songVideo, '2021-05-29', '2021-05-29', 'official_song_screening_version_with_finale_photos_published', [sourceIds[9]], [claimIds[11]], {
    work: '「47の素敵な街へ」上映ver. with Kanagawa performance photos and prefecture names in tour order',
    access: 'YouTube official upload announced', complete_concert_archive: false,
    actual_attendance: 'Publication of the song video is confirmed; player access or viewing is unknown.',
    scope_note: 'Useful as a delayed entry for a fan who did not follow the six-year route live, but it is not the full concert recording.',
  }),
];
events.push(...eventsAdded);

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-16';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count += 37;
roster.updated_at = '2026-11-16';
need(newMemberYearNames.length === 28 && sharedCandidateIds.length === 36 && memberEvents.length === 4355
  && coverage.counts.known_verified_member_year_records === 1041 && roster.date_evidence.length === 2829,
  'H407 member/year/date-evidence totals did not reconcile.');

matrix.rows.push({
  id: 'H407', subject: 'Team 8「47の素敵な街へ」47地區巡演：地方入坑、改期、疫情停頓與遠距完走',
  year_range: '2014-12-23 to 2021-05-29; official itinerary, announcement changes, held shows, final performance, live-stream windows and song-only catch-up are separate evidence.',
  claim_ids: claimIds, claim_source: dir.akb + 'claims.json',
  research_status: 'Twelve new directly opened official source records plus the refreshed official tour-index snapshot document the 2020 four-destination countdown, separate Ibaraki schedule move and COVID postponement, 2021 reschedules, completion of Kumamoto/Ibaraki, partial Niconico options, free 17LIVE live/archive access, the 36-person Kanagawa finale, and a later song-only YouTube version. The tour page yields 47 unique prefectures after counting repeated Akita only once.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'A fictional fan can first enter anywhere in the 2014–2021 route, follow only a nearby prefecture, plan leave for a show, or wait. A 2020 plan can move once for schedule/venue reasons and again under the separate pandemic notice; the player may re-plan, lose certainty, keep following, or skip. In 2021 distinguish the scheduled 45th/46th shows from their later completion reports; offer the source-backed online alternatives with their actual limits (Niconico evening shows partly Premium/30-day timeshift; 17LIVE final free live/one-week archive), and a later official song clip without treating it as the full concert. Time, region, budget, shift work, family duties, device/app access, and accumulated interest can change the player route; none guarantees a ticket or attendance. Shared 2021 topic is limited to the 36 named lineup. Honda/Oda public stage moments and Kurano’s announced gift plan are sourced, not private member attention. Research only; no runtime/save/replay/frozen 0.11 gameplay is claimed.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S782',
    ...sourceIds.map((id) => dir.akb + 'sources.json#' + id),
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S151',
    ...claimIds.map((id) => dir.akb + 'claims.json#' + id),
    ...Object.values(eventIds).map((id) => dir.akb + 'events.json#' + id),
    ...memberEvents.filter((row) => row.id.includes('-h407-')).map((row) => dir.akb + 'member-events.json#' + row.id),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'The official schedule archive is maintained and does not expose each entry’s update date. The 47 unique-prefecture total is derived from its schedule headings and cross-checked against the official final-stage account; Akita is a repeat performance. The exact 2020 Ibaraki return/refund procedure, individual ticket outcomes, fan attendance, overseas stream availability, full as-run casts at the 2021 Kumamoto/Ibaraki shows, and whether each attendee received the planned Kumamoto gift remain unknown.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

let updatedValidator = readText(paths.validator);
const oldTotals = "historyMatrix.counts.rows===394&&historyMatrix.counts.checks===393&&historyMatrix.counts.gap===376&&sources.length===1597&&claims.length===1628&&groupEvents.length===1199&&memberEvents.length===4316&&coverage.counts.known_verified_member_year_records===1013&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2792&&researchSummary.latest_research_batch==='H406'";
const newTotals = "historyMatrix.counts.rows===395&&historyMatrix.counts.checks===394&&historyMatrix.counts.gap===377&&sources.length===1609&&claims.length===1641&&groupEvents.length===1211&&memberEvents.length===4355&&coverage.counts.known_verified_member_year_records===1041&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2829&&researchSummary.latest_research_batch==='H407'";
need(updatedValidator.includes(oldTotals), 'Cannot update H406’s exact cumulative assertion to the H407 totals.');
updatedValidator = updatedValidator.replace(oldTotals, newTotals);
updatedValidator = updatedValidator.replace(/\[([^\[\]]*'H406'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g,
  (match, names) => names.includes("'H407'") ? match : '[' + names + ",'H407'].includes(researchSummary.latest_research_batch)");
const h406CheckMarker = "check('H406 preserves the 2012-2014 tour announcement";
need(updatedValidator.includes(h406CheckMarker), 'Cannot locate the H406 check insertion point.');
const h407Check = [
  "check('H407 keeps Team 8 tour route, 2020 changes, 2021 access and the completed Kanagawa finale distinct',()=>{",
  '  const sourceIds=' + JSON.stringify(sourceIds) + ', claimIds=' + JSON.stringify(claimIds) + ', eventIds=' + JSON.stringify(eventIds) + ', sharedIds=' + JSON.stringify(sharedCandidateIds) + ';',
  "  const route=groupEvents.find(x=>x.id===eventIds.finale), ibaraki=groupEvents.find(x=>x.id===eventIds.ibarakiPlan), move=groupEvents.find(x=>x.id===eventIds.ibarakiMove), covid=groupEvents.find(x=>x.id===eventIds.covid), finalStream=groupEvents.find(x=>x.id===eventIds.finalStream), niconico=groupEvents.find(x=>x.id===eventIds.niconico), song=groupEvents.find(x=>x.id===eventIds.songVideo);",
  "  const memberRows=memberEvents.filter(x=>x.id.includes('-h407-')), newYears=coverage.member_years.filter(x=>x.year===2021&&x.coverage_status?.includes('source_supported_date_specific_public_activity_year')), dateRows=memberRosterRegister.date_evidence.filter(x=>x.source_ids?.includes(sourceIds[8])&&x.date_value==='2021-05-23');",
  "  const archive=sources.find(x=>x.id==='AKB15-S782'), covidSource=sources.find(x=>x.id==='AKB15-S151');",
  "  requireValue(sourceIds.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id))&&Object.values(eventIds).every(id=>groupEvents.some(x=>x.id===id)),'H407 must retain twelve new sources, thirteen claims and twelve separate group records.');",
  "  requireValue(archive?.claims.includes(claimIds[0])&&route?.completed_route_prefectures_ja?.length===47&&new Set(route.completed_route_prefectures_ja).size===47&&route.repeat_performance_prefectures_ja.includes('秋田県')&&route?.member_ids.length===36&&route?.member_names_ja.includes('本田仁美'),'H407 must count 47 unique route prefectures, retain the Akita repeat, and link the official final lineup.');",
  "  requireValue(ibaraki?.scheduled_date==='2020-03-01'&&move?.stated_reason==='schedule_and_venue_circumstances'&&covid?.tour_show_outcome==='postponed'&&covid?.anniversary_show_outcome==='cancelled'&&covidSource?.claims.includes(claimIds[5]),'H407 must distinguish the Ibaraki scheduling move from the later COVID postponement/cancellation.');",
  "  requireValue(finalStream?.free_live_stream===true&&finalStream?.free_archive_days===7&&niconico?.scheduled_streams.length===2&&niconico?.scheduled_streams.every(x=>x.time_shift_days===30)&&song?.complete_concert_archive===false,'H407 must preserve the separate limited online routes and the song-only catch-up boundary.');",
  "  requireValue(memberRows.length===39&&memberRows.filter(x=>x.topic_group==='akb_2021_team8_tour_final_kanagawa_shared_performance').length===36&&sharedIds.length===36&&newYears.length===28&&dateRows.length===36&&coverage.members.length===421,'H407 must attach the shared finale to all 36 canonical members and add only source-backed point years for missing members.');",
  "  requireValue(memberRows.some(x=>x.member_name_ja==='本田仁美'&&x.topic_group==='akb_2021_honda_return_and_surprise_tour_final_performance')&&memberRows.some(x=>x.member_name_ja==='小田えりな'&&x.topic_group==='akb_2021_oda_kanagawa_homecoming_and_honda_reunion')&&memberRows.some(x=>x.member_name_ja==='倉野尾成美'&&x.topic_group==='akb_2021_kurano_kumamoto_delayed_handwritten_support_gift_plan'&&x.kind.includes('plan')),'H407 must keep the named stage moments and the Kumamoto gift as an announcement, not invented private interactions or guaranteed receipt.');",
  "  requireValue(route?.event_date==='2021-05-23'&&route?.actual_attendance.includes('35 members')&&route?.scope_note.includes('75-member')&&matrix.rows.find(x=>x.id==='H407')?.runtime_status==='gap'&&matrix.rows.find(x=>x.id==='H407')?.runtime_verified===false,'H407 final-route evidence must remain research-only and distinguish lineup narrative from the historical member-count statement.');",
  "  requireValue(historyMatrix.counts.rows===395&&historyMatrix.counts.checks===394&&historyMatrix.counts.gap===377&&sources.length===1609&&claims.length===1641&&groupEvents.length===1211&&memberEvents.length===4355&&coverage.counts.known_verified_member_year_records===1041&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2829&&researchSummary.latest_research_batch==='H407'&&researchSummary.latest_batch_runtime_changed===false,'H407 corpus and matrix totals must reconcile while preserving the unknown full member-year denominator.');",
  "  requireValue(coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.unique_member_identity_records===421&&matrixCountsAreCoherent,'H407 must keep member candidates on the canonical identity axis and matrix aggregates coherent.');",
  '});',
].join('\n') + '\n\n';
need(!updatedValidator.includes("check('H407 keeps Team 8 tour route"), 'H407 validator check already exists.');
updatedValidator = updatedValidator.replace(h406CheckMarker, h407Check + h406CheckMarker);

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.verified_member_year_denominator = null;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.early_member_event_candidates = (summary.early_member_event_candidates ?? 0) + 39;
summary.latest_research_batch = 'H407'; summary.latest_batch_sources_added = 12; summary.latest_batch_claims_added = 13;
summary.latest_batch_group_events_added = 12; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 39; summary.latest_batch_member_event_candidates_added = 39;
summary.latest_batch_member_years_added = newMemberYearNames.length; summary.latest_batch_new_member_years = newMemberYearNames.length;
summary.latest_batch_date_presence_facts_added = 37; summary.latest_batch_date_evidence_facts_added = 37;
summary.latest_batch_date_evidence_rows_added = 37; summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 12, claims: 13, group_events_added: 12, group_events_updated: 0,
  member_event_candidates_added: 39, member_years_added: newMemberYearNames.length, identities_added: 0,
  date_presence_facts_added: 37, date_evidence_rows_added: 37, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h407_sources_added = 12; summary.h407_claims_added = 13; summary.h407_group_events_added = 12;
summary.h407_member_event_candidates_added = 39; summary.h407_member_years_added = newMemberYearNames.length;
summary.h407_identities_added = 0; summary.h407_date_presence_facts_added = 37; summary.h407_runtime_changed = false;
summary.latest_research_batch_note = 'H407 extends the separate Team 8 「47の素敵な街へ」 route through its 2021 Kanagawa finale: 47 unique prefectures from the maintained official itinerary (Akita repeat counted once), the four-place 2020 countdown, a schedule/venue move followed by distinct pandemic postponement, 2021 rescheduling and completed stop reports, two different streaming paths, the 36-person final lineup, and song-only later video catch-up. Adds 12 sources, 13 claims, 12 group records, 39 shared/named member candidates, 28 source-supported date-only member-years, and 37 date facts; no identities or runtime changed.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'Directly opened the official Team 8 schedule archive, official 2020–2021 ticket/reschedule and streaming notices, official post-show photo reports, official next-day finale report, and official later song-video announcement. Existing official 2020-03-18 indexed COVID notice is reused. Schedule intent, actual completed dates, stream access windows and individual player attendance remain separate.';
summary.latest_batch_member_names = unique([...finalNames, '倉野尾成美']);
summary.latest_batch_member_year_pairs = finalNames.map((name) => name + '@2021');
summary.latest_batch_new_member_year_names = newMemberYearNames;
summary.latest_batch_new_member_years = newMemberYearNames.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.latest_batch_member_event_rows = 39; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 1;
summary.latest_batch_topic_counts = { [topics.shared]: 36, [topics.honda]: 1, [topics.oda]: 1, [topics.kurano]: 1 };

const progressLine = '- [x] H407新增12來源／13主張／12群體事件、39筆成員題材、28個日期限定2021人年及37個日期事實。官方巡演總表按不同府縣去重為47（秋田再公演不重複計），終場報告確認2021-05-23神奈川完走；2020茨城場先因日程／會場改動、神奈川Finale改名，再遇疫情延期，與六周年演唱會取消分開記。2021熊本／茨城按官方照片確認實際舉行；Niconico部分場次Premium／30日回看、終場17LIVE免費直播及一週存檔、後來歌曲上映版分層記錄。官方終場列36人，所有成員沿用canonical Team 8名冊；28人只補5月23日日期點，不推連續在籍。資料總量1,609來源／1,641主張／1,211群體記錄／4,355成員候選；421身份／1,041已知人年（完整分母unknown）／2,829日期事實；矩陣395列／394 checks／377 gap／16 partial／2 reference-only／0 full。research-only，runtime／存檔／replay／凍結v0.11不變；指定研究驗收器待執行。詳見[H407研究稿](docs/research/akb-team8-national-tour-47-prefecture-finale-h407.md)。';
for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  const lines = readText(p).split(/\r?\n/);
  need(lines.length > 1, 'Cannot prepend H407 status to ' + p);
  write(p, lines[0] + '\n\n' + progressLine + '\n\n' + lines.slice(1).join('\n'));
}
let debug = readText('DEBUG_HANDOFF.md');
const debugHeader = '# DEBUG_HANDOFF — R15／v0.12.0（2026-11-16）';
need(debug.startsWith(debugHeader), 'Unexpected DEBUG_HANDOFF header.');
const debugBlock = [
  '', '## Current checkpoint — after H407',
  '- H407 separately records Team 8’s 「47の素敵な街へ」 route, the maintained 2014–2021 schedule, unique-prefecture count (47, with repeat Akita counted once), schedule changes, the distinct pandemic delay, and the actual 2021 finale.',
  '- Added 12 new sources / 13 claims / 12 group records / 39 canonical member candidates / 28 date-specific 2021 member-years / 37 date facts / 1 matrix row. Team 8 remains on the same unified cohort/identity axis; the full member-year denominator is unknown.',
  '- Research-only; no runtime/save/replay/frozen v0.11 changes. Required research validator pending. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.',
  '- Next: continue adjacent Team 8 individual-year and regional-event research from official report/archive gaps; do not infer complete rosters or access from the tour title.',
  '',
].join('\n');
debug = debug.replace(debugHeader, debugHeader + debugBlock);
write('DEBUG_HANDOFF.md', debug);
const h407Task = '- [x] H407：分開建立Team 8「47の素敵な街へ」2014–2021巡演路線、2020兩次不同改動、2021重排／終場及線上回看。12來源／13主張／12群體事件／39成員題材／28日期限定人年／37日期事實；36人終場名單用同一canonical Team 8 cohort。指定研究驗收器待執行。詳見[H407研究稿](docs/research/akb-team8-national-tour-47-prefecture-finale-h407.md)。';
let taskText = readText('TASKS.md');
need(taskText.includes('- [x] H406：'), 'Cannot find completed H406 task anchor.');
taskText = taskText.replace('- [x] H406：', h407Task + '\n- [x] H406：');
write('TASKS.md', taskText);
const inventoryBlock = [
  '## H407｜Team 8「47の素敵な街へ」47地區巡演：改期、疫情停頓與神奈川完走（S1600–S1611／C1629–C1641）',
  '- 既有官方巡演檔案[S782](https://www.akb48team8.jp/news/list/20141222-03.php)本輪重開；按檔案的都道府縣去重後47個地區，秋田重演只計一次。官方2020年1月公告稱佐賀為第44處、尚餘四縣；茨城3月場先因日程／會場改期並撤掉神奈川Finale名稱，後來的3月18日疫情公告另記神奈川延期與六周年演唱會取消。',
  '- 2021官方重排熊本第45處、茨城第46處；官方照片確認兩場舉行。Niconico僅部分晚場、部分Premium及30日時移；17LIVE終場三場免費直播並限一週免費回看；YouTube後續內容只係歌曲上映版加照片。',
  '- 2021-05-24官方終場報告列36名成員；新增36筆共享成員題材與日期presence、Honda與Oda各一筆獨立公開舞台題材、倉野尾成美一筆標明為預告企劃的熊本贈品題材。新增28個2021日期限定member-year，不推連續在籍；0新身份。研究驗收結果記於[H407研究稿](docs/research/akb-team8-national-tour-47-prefecture-finale-h407.md)。',
  '',
].join('\n');
let inventory = readText('SOURCE_INVENTORY.md');
need(inventory.includes('## H406'), 'Cannot locate H406 in source inventory.');
inventory = inventory.replace('## H406', inventoryBlock + '## H406');
write('SOURCE_INVENTORY.md', inventory);

const report = [
  '# H407｜Team 8「47の素敵な街へ」巡演完走：地方路線、改期與遠距回看',
  '', '日期：2026-11-16', '', '## 研究結果', '',
  'H135已研究首輪石川、長崎、神戶與一周年的地方舞台；H407承接後半段，追查Team 8單獨巡演如何走過47個不同都道府縣、接近完走後遇到兩次不同改動、再於2021年以現場／直播／限期回看完成。這不是2012–2014「野中美郷、動く。」A/K/B/4巡演；兩者只共享「地方巡演可造成地域與交通選擇」的設計經驗。',
  '', '### 史實與證據界線', '',
  '- **官方行程總表與47個目的地。** Team 8官方維護頁由2014-12-23石川首演列至2021-05-23神奈川Finale；依表列都道府縣名去重，可數出47個不同目的地，秋田有重演，因此不將演出次數等同47。這是我們按官方列表做的去重統計；網頁沒有把計數作為原文宣告。已由官方2021年終場報道的「最終公演」與縣名按巡演順序串歌補足完成證據。既有2014開場與地方故事見[H135](akb-2014-15-team8-tour-and-anniversary-h135.md)。',
  '- **2020年初只餘四處。** 官方1月4日公告說佐賀、神奈川、茨城、熊本四處尚餘，翌日佐賀預定為第44處。2月3日公告把茨城3月1日列第45處；2月20日神奈川售票頁一度使用「Finale」名義。',
  '- **先因日程／會場改動，再因疫情延期。** 官方2月28日說茨城無法於4月3日前舉行，神奈川因此撤掉「Finale」標示，原計劃讓改期後茨城成為終場。3月18日疫情公告再將神奈川延期，並取消Team 8六周年演唱會；峯岸みなみ畢業演唱會同列延期，三場結果分開記錄。',
  '- **2021重排與三種不同網上路線。** 官方3月27日把熊本、茨城重排為第45、46處；4月5日售票公告說再餘熊本、茨城、神奈川，並列¥7,800座位、禁聲應援、不設お見送り，以及倉野尾成美贈品企劃。企劃公告不是每位觀眾收到贈品的證據。Niconico只安排兩站晚場直播、部分需Premium且30日時移；神奈川Finale另有17LIVE全三場免費直播及一週免費回看。',
  '- **2021-05-23神奈川實際完走。** 官方翌日報告說這是巡演終場，列36人；敘述先寫35人登場，後寫本田仁美驚喜回歸，因此不把36人都寫成同一時刻上台。小田えりな以神奈川代表開場、本田仁美在IZ*ONE專任活動結束後回到團隊、兩人合演一曲、疫情下用LED文字取代口號應援、離隊成員祝賀影片，以及終場曲按實際巡演順序唱出縣名，都是該官方報道中的公開場景。5月29日另有歌曲上映版加終場照片，不是完整演唱會影片。',
  '', '### 成員軸及統一成員表', '',
  `- 終場官方名單36人全部連到既有canonical identities與同一「チーム8」成員軸，新增同一場共享題材及2021-05-23日期presence；沒有新增身份。名單：${finalNames.join('、')}。`,
  `- 其中28人原來沒有2021年人年列，新增的都只標為「日期限定公開活動」，不延伸成全年在籍或猜測加入／畢業時間；其餘8人沿用既有2021人年。Honda與Oda各有一筆來源獨立支持的個人舞台題材；倉野尾成美另有一筆明確標成「預告／贈品計畫」的題材。`,
  '- 這一批只擴展可查的2021終場，不代表36人每人年度題材已達2–3份目標，也不代表其他Team 8成員沒有別的工作。',
  '', '### 可轉為玩家遭遇的寫法（目前research-only）', '',
  '- 同一個終場先後被冠上、又撤下Finale名義，可以因玩家已請假、仍在存旅費、輪班未定、照顧家人或只在追新聞而分出不同反應；這些身份是可組合條件，不是鎖定劇本。',
  '- 2020日期從3月移走後，玩家可保留未來空檔、改追別的成員／興趣、轉淡、只看免費報道，或暫時不決定。新日期再次出現時可重新選擇，不以花錢或熬夜衡量忠誠。',
  '- 2021熊本、茨城的不同票務、場次和Niconico限制，應按可用時間／預算／網路分別呈現。神奈川終場另有免費17LIVE與七日回看；海外地區是否能安裝或看直播未知，不能保證所有地區可用。',
  '- 入坑者可在完走前第一次發現Team 8，透過限期直播、官方照片或後來歌曲版認識路線；老飯可記得一站、很多站、改期或缺席。沒有一條人生要從2014首演追起。',
  '- 47個地區可供世界模型把近場、跨縣交通、工作請假與地域代表興趣交叉抽取。巡演標題不代表玩家有能力或義務踏遍全部地方；任何人都可只參加一場、只看線上內容、錯過、回看或略過。',
  '', '### 未知、驗收與目前實作狀態', '',
  '- 2020茨城原定3月1日後的退款／換票細則、每場抽選結果、個人出席、2021熊本與茨城完整實際cast、跨境直播可用性、玩家裝置與觀看、企劃贈品逐人發放狀態仍未知。',
  '- 47個目的地是從官方維護型行程表按縣名去重所得；每一列的即時更新日期不可見。另以官方完走報道核到終點，不把行程列單獨當成全體粉絲都知道的即時事件。',
  '- 新增12來源／13主張／12群體事件／39成員候選／28日期限定人年／37日期證據；總庫1,609來源／1,641主張／1,211群體記錄／4,355成員候選；421身份／1,041已知人年（完整分母unknown）／2,829日期事實；矩陣395列／394 checks／377 gap／16 partial／2 reference-only／0 full。',
  '- 指定研究驗收器待執行。此批未連接runtime，未驗存檔／舊版replay／瀏覽器實玩，不改凍結v0.11。',
  '', '下一步：繼續補Team 8的成員個人年份與地域巡演支線；只在找到來源時增加題材，不為每人每年硬湊事件。', '',
].join('\n');
write('docs/research/akb-team8-national-tour-47-prefecture-finale-h407.md', report);

writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.members, memberEvents);
writeJson(paths.summary, summary); writeJson(paths.matrix, matrix); writeJson(paths.coverage, coverage); writeJson(paths.roster, roster);
write(paths.validator, updatedValidator);
console.log(JSON.stringify({
  batch: 'H407', sourcesAdded: 12, claimsAdded: 13, groupEventsAdded: 12, memberCandidatesAdded: 39,
  newDateSpecificMemberYears: newMemberYearNames.length, newIdentities: 0, dateEvidenceFactsAdded: 37,
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length,
    memberYears: coverage.counts.known_verified_member_year_records, dateEvidenceFacts: roster.counts.member_date_evidence_facts, matrix: matrix.counts },
  backup,
}, null, 2));
