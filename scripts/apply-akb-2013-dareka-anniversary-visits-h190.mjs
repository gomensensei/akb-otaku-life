import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const staged = read('data/research/2026-10-25-member-chronology/staged-members.json');
const discoveries = read(`${pack}/member-discoveries.json`);
const resolutions = read('data/research/2026-10-25-member-chronology/identity-resolutions.json').resolutions;
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const before = { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length };
const expected = { sources: 985, claims: 987, events: 808, memberEvents: 3034 };
if (Object.keys(expected).some((key) => before[key] !== expected[key])) throw new Error(`H190 base changed: ${JSON.stringify(before)}`);
if (matrix.rows.some((row) => row.id === 'H190')) throw new Error('H190 already exists; refusing duplicate application');
for (let n = 986; n <= 990; n++) if (sources.some((row) => row.id === `AKB15-S${n}`)) throw new Error(`Source already exists: AKB15-S${n}`);
for (let n = 988; n <= 996; n++) if (claims.some((row) => row.id === `AKB15-C${n}`)) throw new Error(`Claim already exists: AKB15-C${n}`);

const visits = [
  { key: 'otsuchi', prefecture: '岩手県', place: '大槌町', venue: '吉里吉里中学校体育館', names: ['菊地あやか','内田眞由美','大島優子','倉持明日香','武藤十夢','竹内美宥'] },
  { key: 'yamada', prefecture: '岩手県', place: '山田町', venue: '山田高校', names: ['川栄李奈','高橋朱里','横山由依','大家志津香','名取稚菜','松井玲奈'] },
  { key: 'rikuzentakata', prefecture: '岩手県', place: '陸前高田市', venue: '高田第一中学校', names: ['入山杏奈','篠田麻里子','秋元才加','阿部マリア','前田亜美','野中美郷'] },
  { key: 'kamaishi', prefecture: '岩手県', place: '釜石市', venue: '釜石中学校体育館', names: ['高橋みなみ','仁藤萌乃','梅田彩佳','田名部生来','仲川遥香','鈴木まりや'] },
  { key: 'kesennuma', prefecture: '宮城県', place: '気仙沼市', venue: '小泉中学校', names: ['佐藤すみれ','鈴木紫帆里','柏木由紀','片山陽加','山本彩','多田愛佳'] },
  { key: 'watari', prefecture: '宮城県', place: '亘理町', venue: '吉田中学校', names: ['田野優花','中塚智実','松井咲子','永尾まりや','松井珠理奈','高城亜樹'] },
  { key: 'onagawa', prefecture: '宮城県', place: '女川町', venue: '女川町生涯教育センター跡地', names: ['渡辺麻友','岩佐美咲','小嶋菜月','島崎遥香','藤江れいな','兒玉遥'] },
  { key: 'tagajo', prefecture: '宮城県', place: '多賀城市', venue: '多賀城中学校', names: ['岩田華怜','大島涼花','小嶋陽菜','小森美果','小林香菜','指原莉乃'] },
  { key: 'minamisoma', prefecture: '福島県', place: '南相馬市', venue: 'さくらホール', names: ['北原里英','宮崎美穂','大場美奈','山内鈴蘭','渡辺美優紀','峯岸みなみ'] },
  { key: 'iwaki', prefecture: '福島県', place: 'いわき市', venue: 'グリーンフィールド 多目的広場', names: ['河西智美','板野友美','佐藤亜美菜','島田晴香','加藤玲奈','宮澤佐江'] },
];
const theaterRoster = ['伊豆田莉奈','小林茉里奈','仲俣汐里','森川彩香','近野莉菜','中田ちさと','藤田奈那','松原夏海','石田晴香','市川美織','中村麻里子','相笠萌','岩立沙穂','内山奈月','梅田綾乃','大森美優','岡田彩花','岡田奈々','北澤早紀','小嶋真子','佐々木優佳里','篠崎彩奈','高島祐利奈','西野未姫','橋本耀','平田梨奈','前田美月','村山彩希'];
const normalizeName = (name) => name.normalize('NFKC').replace(/\s/gu, '');
const allPeople = [...staged, ...discoveries];
const sourceByName = new Map(allPeople.map((person) => [normalizeName(person.name_ja), person]));
const canonicalId = (person) => resolutions.find((row) => row.source_member_id === person.id)?.canonical_member_id ?? person.id;
const toLabel = (person) => person.cohort ?? person.cohort_labels?.[0] ?? 'cohort_unresolved';
const generationFor = (person) => {
  if (Number.isFinite(person.generation)) return person.generation;
  const match = String(toLabel(person)).match(/^(\d+(?:\.\d+)?)期$/);
  return match ? Number(match[1]) : null;
};
const mapped = (name) => {
  const person = sourceByName.get(normalizeName(name));
  return person ? { person, id: canonicalId(person) } : null;
};
const unresolvedNames = visits.flatMap((visit) => visit.names).filter((name) => !mapped(name));
const unresolvedTheaterNames = theaterRoster.filter((name) => !mapped(name));
const mappedVisitIdentities = new Map();
for (const visit of visits) for (const name of visit.names) {
  const match = mapped(name);
  if (!match) continue;
  const previous = mappedVisitIdentities.get(match.id);
  if (previous) throw new Error(`Duplicate canonical identity in 10-site source roster: ${previous.name} / ${name}`);
  mappedVisitIdentities.set(match.id, { ...match, name, visit });
}
if (visits.length !== 10 || visits.some((visit) => visit.names.length !== 6) || new Set(visits.flatMap((visit) => visit.names)).size !== 60 || mappedVisitIdentities.size !== 59 || unresolvedNames.join('|') !== '松井玲奈') {
  throw new Error(`H190 source roster mapping changed: ${JSON.stringify({ sites: visits.length, names: visits.flatMap((visit) => visit.names).length, mapped: mappedVisitIdentities.size, unresolvedNames })}`);
}

const sourcesAdded = [
  {
    id: 'AKB15-S986', title: 'ORICON同期報道：AKB48グループ被災地10カ所・各劇場の復興支援特別公演（2013-03-11）',
    url: 'https://www.oricon.co.jp/news/2022484/full/', published_at: '2013-03-11T20:00:00+09:00',
    publication_date_status: 'Contemporaneous ORICON report timestamped 2013-03-11 20:00 JST; page notes a 2014 update, while the original publication timestamp remains available.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_named_event_report',
    observed_via: 'Directly opened the complete ORICON report. It names six AKB48 Group members at each of ten municipalities in 岩手県, 宮城県 and 福島県; counts the visit roster as 60 (six per location); reports simultaneous special performances at four theaters; says 264 people across all fourteen sites observed the 14:46 silence; lists the performance song route and states「掌が語ること」had been freely distributed worldwide since March 8. Its 60-name list includes 松井玲奈, who has no mapped identity in the current chronology ledger. The report does not establish public admission to the school/community locations, unique fans or any individual viewer/player participation.',
    content_sensitivity: 'public group visit rosters, disaster remembrance and media metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C988','AKB15-C989','AKB15-C994'],
  },
  {
    id: 'AKB15-S987', title: 'AKB48官方「誰かのために」プロジェクト：2013年3月11日10地訪問・各劇場特別公演報告',
    url: 'https://www.akb48.co.jp/darekanotameni/report.php', published_at: null,
    publication_date_status: 'Current official archive page directly exposes the report and event date, but the page does not display its original publication date; use only as undated retrospective detail unless corroborated by a dated contemporaneous report.',
    retrieved_at: '2026-10-29', source_level: 'A_official_project_retrospective_event_report',
    observed_via: 'Directly opened the official project report. It lists all ten locations, school/venue labels, six-name rosters, local memorial actions, 14:46 silence, and a twelve-song visit setlist; it specifies that「大声ダイヤモンド」was omitted at 釜石市 for time. The page describes 横山由依 ringing 山田町’s「希望の鐘」, the four theater shows, free theater tickets and LIVE!! ON DEMAND streaming through 2013-04-10 22:59. It also says the AKB48 Mobile page offered free visit and theater reports to feature-phone and smartphone users. Original page publication timing, mobile-service eligibility and actual user access are unknown.',
    content_sensitivity: 'public group event and memorial reporting', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C988','AKB15-C990','AKB15-C991'],
  },
  {
    id: 'AKB15-S988', title: 'AKB48官方Blog：2013復興支援特別公演的AKB48劇場預定出演名單及T-shirt銷售',
    url: 'https://ameblo.jp/akihabara48/entry-11488129120.html', published_at: null,
    publication_date_status: 'The body identifies the upcoming show as being held that day, 2013-03-11, but the directly accessed article text does not show its publication timestamp; retain the member list as scheduled-only.',
    retrieved_at: '2026-10-29', source_level: 'A_official_same_day_theater_schedule_and_merchandise_notice',
    observed_via: 'Directly accessed the AKB48 Official Blog notice. It lists 28 planned AKB48 Theater performers for the March 11 show; because it is a lineup announcement and no final report confirms this complete cast, do not treat it as a verified performed roster. It says a ¥1,000「誰かのためにTシャツ2013」was offered in the lobby to ticket-exchange holders and that general sales were scheduled from March 12 noon at the AKB48 SHOP on Don Quijote floor 5; all proceeds were stated to be donated through the Japanese Red Cross. No purchase, ticket access, attendee count, or individual player donation is inferred.',
    content_sensitivity: 'public scheduled member names, optional merchandise price and donation route', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C996'],
  },
  {
    id: 'AKB15-S989', title: '映画.com同期報道：2013年3月11日被災地訪問、大槌町再訪及累積義援金',
    url: 'https://eiga.com/news/20130314/1/', published_at: '2013-03-14T04:00:00+09:00',
    publication_date_status: 'Contemporaneous Eiga.com report timestamped 2013-03-14 04:00 JST; donation figure is explicitly through March 12.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_named_event_and_financial_report',
    observed_via: 'Directly opened the full Eiga.com article. It confirms that 60 members visited ten municipalities in groups of six; describes 大島優子 returning to 大槌町 and meeting an unnamed student who had studied for entrance examinations during an earlier visit and later reported passing; and gives cumulative project donations of ¥1,300,045,904 through March 12, to be given to disaster victims through the Japanese Red Cross. The cumulative amount is not an event-day donation total or unique donor count. Do not identify the student or claim the encounter caused the result.',
    content_sensitivity: 'public remembrance, attributed member activity and cumulative charity amount', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C988','AKB15-C992','AKB15-C993'],
  },
  {
    id: 'AKB15-S990', title: 'AKB48官方「誰かのために」プロジェクト：2013年3月11日被災地訪問フォトギャラリー',
    url: 'https://www.akb48.co.jp/darekanotameni/photo_gallery.php', published_at: null,
    publication_date_status: 'Official live gallery page directly describes photographers accompanying the 2013-03-11 visit; the gallery page does not show its original publication date.',
    retrieved_at: '2026-10-29', source_level: 'A_official_project_photo_gallery_metadata',
    observed_via: 'Directly opened the official gallery description. It names ten photographers who accompanied the March 11 visit; their photographs were used to create the「掌が語ること」music video, and additional photographs not included in the video were made available in the gallery. This source establishes the gallery’s described purpose and contributor list, not upload dates, user access, photo licensing for reuse, or permission to mirror any image.',
    content_sensitivity: 'public photographer credits and disaster-site visual archive metadata', rights_status: 'metadata_only_no_image_mirroring_or_reuse_rights_inferred', claims: ['AKB15-C995'],
  },
];

const claimsAdded = [
  {
    id: 'AKB15-C988', claim: '2013-03-11「誰かのために」活動中，AKB48 Group的60名成員分為每組6人，分赴岩手縣大槌町、山田町、陸前高田市、釜石市；宮城縣氣仙沼市、亘理町、女川町、多賀城市；福島縣南相馬市、いわき市。ORICON同期報道和AKB官方專案頁均列出各地具名名單；來源名單共60個名字，現有身份庫可對應59人，松井玲奈保留為未映射名稱。學校／社區訪問名單不等於一般粉絲能入場，也不推定任何玩家出席。',
    source_ids: ['AKB15-S986','AKB15-S987'], event_date: '2013-03-11', known_since: '2013-03-11T20:00:00+09:00',
    date_precision: 'ORICON contemporaneous report published at 20:00 JST on March 11; the official archive page has unknown original publication date and is retained as a cross-check.',
    verification_status: 'contemporaneous_report_and_official_project_rosters; 59_of_60_names_mapped; no_public_admission_or_player_presence_inferred', claim_type: '2013_DAREKA_TEN_SITE_VISIT_ROSTER', module: 'REGIONAL_LIVE_EVENT_AND_DELAYED_GROUP_MEMORY', sensitivity: 'disaster remembrance and public roster', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Treat local visit as a source-backed public group activity; do not cast the player as a disaster survivor or make grief a reward. Keep opt-out, no-contact and later-media routes available.',
  },
  {
    id: 'AKB15-C989', claim: 'ORICON的2013-03-11同期報道稱被災地十處與四個專用劇場共14處、合計264人於14時46分默哀；此為報道的跨場地總數，不可倒推60名訪問成員以外的分場實到數。',
    source_ids: ['AKB15-S986'], event_date: '2013-03-11T14:46:00+09:00', known_since: '2013-03-11T20:00:00+09:00',
    date_precision: 'Contemporaneous report published at 20:00 JST states the minute of silence and 264 people across the ten visit locations and four theaters.',
    verification_status: 'contemporaneous_media_reported_cross_site_count; no_unique_attendee_interpretation', claim_type: '2013_DAREKA_ANNIVERSARY_MOMENT_OF_SILENCE', module: 'HISTORICAL_REMEMBRANCE_EVENT', sensitivity: 'disaster memorial event', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'No grief spectacle or emotional penalty; the character may learn later, remain uninvolved or skip the topic.',
  },
  {
    id: 'AKB15-C990', claim: 'AKB48官方專案回顧逐列十個訪問場地與學校／會場，並記各地演唱同一12曲曲目；釜石市因時間安排省略「大声ダイヤモンド」。官方頁亦記山田町的慰靈碑與希望の鐘、陸前高田市献花、釜石市「復興の鐘」、南相馬市海邊慰靈碑。頁面原始刊登時間未知，這些細節不作3月11日即時可知事件。',
    source_ids: ['AKB15-S987'], event_date: '2013-03-11', known_since: null,
    date_precision: 'The official project page reports dated event details but does not expose its original publication date; knowledge timing remains unknown.',
    verification_status: 'official_retrospective_event_report_with_unknown_original_publication_date', claim_type: '2013_DAREKA_VISIT_VENUES_AND_PERFORMANCE_DETAILS', module: 'DATED_GROUP_PERFORMANCE_AND_RETROSPECTIVE_ARCHIVE', sensitivity: 'disaster memorial event and public setlist', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Retain source timing uncertainty. The official page gives group-level setlist detail, not a complete song-by-site deviation log beyond the Kamaishi exception.',
  },
  {
    id: 'AKB15-C991', claim: '2013-03-11的AKB、SKE、NMB、HKT四個劇場均舉行復興支援特別公演；官方回顧記18:30開演、免費票及LIVE!! ON DEMAND免費配信至2013-04-10 22:59。ORICON於3月11日確認各劇場公演，3月14日同期報道確認免費オンデマンド可用；原官方公告日期、場館席位／抽選規則、DMM會員地域可用性及實際觀看者均未知。',
    source_ids: ['AKB15-S986','AKB15-S987','AKB15-S989'], event_date: '2013-03-11/2013-04-10', known_since: '2013-03-11T20:00:00+09:00',
    date_precision: 'The event and theaters are confirmed by the March 11 report; the exact archive end time comes from an undated official page, so its original announcement date is unknown.',
    verification_status: 'four_performances_contemporaneously_reported; access_terms_from_undated_official_retrospective_page', claim_type: '2013_FOUR_THEATER_FREE_PERFORMANCE_AND_ARCHIVE', module: 'LIVE_EVENT_FREE_ACCESS_AND_DELAYED_VIEWING', sensitivity: 'public performance and access terms', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Free entry and free archive are distinct from a guaranteed seat, service eligibility, data access or player viewing.',
  },
  {
    id: 'AKB15-C992', claim: '映画.com於2013-03-14報道，大島優子在3月11日返回大槌町，重遇一名曾在早期訪問時備考、後來向她報告已考上學校的匿名學生。報道未提供學生身份；不得推論成員造就考試結果、玩家與該學生相識或普遍受訪者反應。這是由前次訪問到兩年後回訪的公開延後回響。',
    source_ids: ['AKB15-S989'], event_date: '2013-03-11', known_since: '2013-03-14T04:00:00+09:00',
    date_precision: 'Event is dated March 11; the described reunion became knowable through the March 14 04:00 JST report.',
    verification_status: 'contemporaneous_media_attributed_followup_story; student_anonymous_and_causation_not_claimed', claim_type: '2013_OTSUCHI_TWO_YEAR_RETURN_AND_STUDENT_REUNION', module: 'DELAYED_CAUSAL_ECHO_AND_RETURNING_FAN_MEMORY', sensitivity: 'anonymous student education anecdote and disaster recovery context', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep the student anonymous and the exam outcome as a reported update; never reward or imply causal credit for the member or player.',
  },
  {
    id: 'AKB15-C993', claim: '映画.com於2013-03-14發布「誰かのために」計劃截至2013-03-12的累積義援金為1,300,045,904円，並稱會經日本赤十字社捐予東日本大震災受災者。這是跨期累計口徑，不是3月11日當日募款額、獨立捐款人數，也不能以與2012數字的差額推定2013單場收入。',
    source_ids: ['AKB15-S989'], event_date: '2013-03-12', known_since: '2013-03-14T04:00:00+09:00',
    date_precision: 'The article is timestamped March 14 04:00 JST and explicitly dates the cumulative total through March 12.',
    verification_status: 'contemporaneous_media_reported_cumulative_project_total_and_red_cross_route', claim_type: '2013_DAREKA_PROJECT_CUMULATIVE_DONATION_SNAPSHOT', module: 'DATED_DONATION_TOTALS_AND_OPTIONAL_PLAYER_SPENDING', sensitivity: 'public charity total', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not transform purchases or player donations into success points, unique donors or member affection.',
  },
  {
    id: 'AKB15-C994', claim: 'ORICON於2013-03-11報道復興支援曲「掌が語ること」自3月8日起向世界免費配信，並列於訪問演出曲目。這是來源描述的免費數碼路徑，不證明所有地區、裝置、平台、網絡費用、語言或帳戶都能使用。',
    source_ids: ['AKB15-S986','AKB15-S987'], event_date: '2013-03-08', known_since: '2013-03-11T20:00:00+09:00',
    date_precision: 'ORICON report timestamped March 11 says free worldwide distribution started March 8; delivery and individual access are not measured.',
    verification_status: 'contemporaneous_report_of_free_global_distribution_route_and_event_performance', claim_type: '2013_TENORI_GATARU_KOTO_FREE_DISTRIBUTION', module: 'SONG_DISCOVERY_AND_FREE_MEDIA_ACCESS', sensitivity: 'public music distribution metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'No audio or lyrics mirrored; no universal successful access or player exposure inferred.',
  },
  {
    id: 'AKB15-C995', claim: 'AKB48官方照片頁稱十名攝影師同行記錄2013-03-11訪問，其作品用於製作「掌が語ること」MV，頁面另提供未收進MV的照片。該gallery頁的原始上架日期未知；內容不授權專案重用照片，也不證明玩家曾看過。',
    source_ids: ['AKB15-S990'], event_date: '2013-03-11', known_since: null,
    date_precision: 'Photographs relate to the dated visit, but official gallery publication/upload date is not displayed.',
    verification_status: 'official_gallery_metadata; original_publication_date_and_access_unknown', claim_type: '2013_DAREKA_PHOTOGRAPHER_GALLERY_AND_MV_SOURCE', module: 'DELAYED_MEDIA_ARCHIVE_AND_VISUAL_MEMORY', sensitivity: 'public photographer credits and disaster-site images', rights_status: 'metadata_only_no_image_mirroring_or_reuse_rights_inferred',
    content_review_status: 'Store text metadata only. Never copy or synthesize identifiable source photographs as if they were project assets.',
  },
  {
    id: 'AKB15-C996', claim: 'AKB48官方Blog為2013-03-11 AKB48劇場特別公演列出28位預定出演者，並稱票務交換者可於劇場8樓購買1,000円「誰かのためにTシャツ2013」，翌日中午預定於AKB48 SHOP公開販售，收益全額經日本赤十字社捐出。這只核公告名單／銷售安排，不等於完整實際出演名單、玩家可買到或必須購買。',
    source_ids: ['AKB15-S988'], event_date: '2013-03-11/2013-03-12', known_since: null,
    date_precision: 'The post says the show will be held that day and describes March 12 general sales; original posting timestamp is not shown in the accessed page.',
    verification_status: 'official_same_day_schedule_and_merchandise_notice; scheduled_cast_and_sales_not_individual_outcomes', claim_type: '2013_AKB_THEATER_SCHEDULE_AND_OPTIONAL_CHARITY_SHIRT', module: 'LOW_COST_OPTIONAL_MERCH_AND_LOCAL_EVENT_ROUTE', sensitivity: 'public scheduled roster, price and donation route', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Purchase is optional; never assign personal donation credit or member affection, and do not equate free performance admission with guaranteed merchandise availability.',
  },
];

const eventIds = [];
const makeEvent = (row) => ({ generation: null, member_ids: [], member_names_ja: [], actual_attendance: 'Public reports document the described group activity; no character/player attendance or public admission is inferred.', playability: 'research_only; characters may encounter a dated report, free media or local discussion later, have another interest, lack access, or skip the topic. No disaster-survivor role or emotional response is required.', ...row });
const addEvent = (row) => { if (events.some((existing) => existing.id === row.id)) throw new Error(`Duplicate group event ${row.id}`); events.push(makeEvent(row)); eventIds.push(row.id); };
const allNames = visits.flatMap((visit) => visit.names);
const allIds = [...new Set([...mappedVisitIdentities.keys()])];
const townEventId = (visit) => `akb-2013-dareka-visit-${visit.key}-2013-03-11`;
const parentId = 'akb-2013-dareka-ten-site-visits-2013-03-11';

addEvent({ id: parentId, group_relation: 'Sixty AKB48 Group members divided into ten six-person teams visited ten municipalities across three Tohoku prefectures on the second anniversary; a cross-group activity whose contemporaneous roster and later report create a possible delayed historical memory.', event_date: '2013-03-11', known_since: '2013-03-11T20:00:00+09:00', kind: 'ten_location_anniversary_support_visit_overview', source_ids: ['AKB15-S986','AKB15-S987'], claim_ids: ['AKB15-C988','AKB15-C989','AKB15-C990'], verification_status: 'contemporaneous_ORICON_full_roster_and_undated_official_detailed_report; one named identity remains unmapped', actual_attendance: 'ORICON reports 60 members across ten visits and 264 people across ten visit places plus four theaters for the 14:46 silence. Those are distinct scopes; no general public admission or unique fan count is established.', related_event_ids: ['akb-2011-dareka-tohoku-visit-01-2011-05-22','akb-2012-akbus-public-unveiling-and-yamamoto-presentation-2012-04-14'], scope_note: `The 60 published names are preserved in ten six-person location records; ${allIds.length} canonical identities map, while 松井玲奈 remains a name-only unresolved identity. All location-level roster knowledge is dated by the 2013-03-11 20:00 ORICON report; detailed official rituals/setlist remain page-date unknown.` });

for (const visit of visits) {
  const names = visit.names;
  const ids = [...new Set(names.map(mapped).filter(Boolean).map((row) => row.id))];
  const specialDetail = visit.key === 'yamada' ? ' The later official report says 横山由依 rang the 希望の鐘 after a memorial pause.'
    : visit.key === 'rikuzentakata' ? ' The later official report describes the visit to a memorial site and flower offering.'
      : visit.key === 'kamaishi' ? ' The later official report describes the 復興の鐘; it also says 大声ダイヤモンド was omitted from this location’s set for time.'
        : visit.key === 'minamisoma' ? ' The later official report describes a coastal memorial and flower offering.' : '';
  addEvent({ id: townEventId(visit), group_relation: `${visit.prefecture}${visit.place} public visit; contemporaneous ORICON names six members, and the official project archive provides the venue label.${specialDetail}`, event_date: '2013-03-11', known_since: '2013-03-11T20:00:00+09:00', kind: 'dareka_project_tohoku_local_visit_and_six_member_roster', source_ids: ['AKB15-S986','AKB15-S987'], claim_ids: ['AKB15-C988', ...(specialDetail ? ['AKB15-C990'] : [])], verification_status: 'contemporaneous_six_name_visit_roster; detailed local ritual account from official page with unknown publication date', member_ids: ids, member_names_ja: names, actual_attendance: `Six names are in the ORICON visit report for ${visit.prefecture}${visit.place}; venue is listed by the official archive as ${visit.venue}. This is not evidence that fans could enter or that a player was present.`, related_event_ids: [parentId], scope_note: 'Use a local visit as a nonmandatory public-history memory only where the character has a plausible news, school/community or later-archive route; do not claim disaster affected status, personal access or group-wide fan sentiment.' });
}

addEvent({ id: 'akb-2013-dareka-four-theater-special-performances-2013-03-11', group_relation: 'AKB48, SKE48, NMB48 and HKT48 theaters held anniversary support performances while ten other teams visited Tohoku; four theater sites are distinct from the ten local visits.', event_date: '2013-03-11', known_since: '2013-03-11T20:00:00+09:00', kind: 'four_group_theater_anniversary_performances', source_ids: ['AKB15-S986','AKB15-S987','AKB15-S989'], claim_ids: ['AKB15-C989','AKB15-C991','AKB15-C994'], verification_status: 'same-day media and official project report confirm four theater performances; exact full as-performed casts not assembled', actual_attendance: 'ORICON reports four dedicated theaters and a combined cross-site 14:46 silence count; official archive says each show began at 18:30, tickets were free, and DMM free on-demand ran through April 10 at 22:59. Seat allocation, actual individual attendance and viewer eligibility remain unknown.', related_event_ids: [parentId], scope_note: 'Free admission is not a guaranteed seat; DMM and AKB Mobile routes have unknown eligibility and connectivity. The four individual group setlists differ and need not be represented as one uniform performance.' });
addEvent({ id: 'akb-2013-akb-theater-planned-cast-and-shirt-route-2013-03-11', group_relation: 'The AKB48 official blog announced a 28-name cast for the AKB48 Theater performance and a separate optional charity T-shirt route.', event_date: '2013-03-11/2013-03-12', known_since: null, kind: 'scheduled_theater_cast_and_optional_charity_merchandise', source_ids: ['AKB15-S988'], claim_ids: ['AKB15-C996'], verification_status: 'official_same-day schedule post; original post timestamp and final as-performed lineup unknown', member_names_ja: theaterRoster, member_ids: [...new Set(theaterRoster.map(mapped).filter(Boolean).map((row) => row.id))], actual_attendance: 'The official blog lists 28 planned AKB48 Theater performers. It is not a post-show cast report and should not be treated as confirmation that every listed person performed.', related_event_ids: ['akb-2013-dareka-four-theater-special-performances-2013-03-11'], scope_note: 'Ticket exchange, venue capacity and access are not stated in enough detail to infer a seat. Merchandise was optional; retain general-sale timing as an announcement, not stock or purchase proof.' });
addEvent({ id: 'akb-2013-tenori-gataru-koto-free-distribution-2013-03-08', group_relation: 'The support song「掌が語ること」was reported as freely distributed worldwide from March 8 and was performed at the anniversary visits/theaters.', event_date: '2013-03-08', known_since: '2013-03-11T20:00:00+09:00', kind: 'support_song_free_distribution_and_event_performance', source_ids: ['AKB15-S986','AKB15-S987'], claim_ids: ['AKB15-C994'], verification_status: 'contemporaneous report of release route; individual region/device access unknown', actual_attendance: 'Songs in the report/setlist do not prove that a character heard or downloaded the track.', related_event_ids: [parentId,'akb-2013-dareka-four-theater-special-performances-2013-03-11'], scope_note: 'Free digital access can still depend on device, data, language and regional availability; song lyrics/audio are not reproduced.' });
addEvent({ id: 'akb-2013-dareka-cumulative-donation-through-2013-03-12', group_relation: 'A dated media report publishes a new cumulative project total through March 12, 2013.', event_date: '2013-03-12', known_since: '2013-03-14T04:00:00+09:00', kind: 'cumulative_relief_donation_snapshot', source_ids: ['AKB15-S989'], claim_ids: ['AKB15-C993'], verification_status: 'contemporaneous report; cumulative total, not single-day or donor count', actual_attendance: 'No individual donor count is reported; no player donation is inferred.', related_event_ids: ['akb-2012-dareka-fundraising-update-and-vehicle-plan-2012-02-18','akb-2012-dareka-anniversary-donation-result-2012-03-11'], scope_note: 'This ¥1,300,045,904 cumulative snapshot must not be added to older project totals or converted into an event-day contribution.' });
addEvent({ id: 'akb-2013-dareka-visit-photo-gallery-and-mv-archive', group_relation: 'An official later gallery credits ten photographers who accompanied the visit and says their work was used in the「掌が語ること」MV, with additional photographs in the gallery.', event_date: '2013-03-11', known_since: null, kind: 'official_photographer_gallery_and_mv_archive', source_ids: ['AKB15-S990'], claim_ids: ['AKB15-C995'], verification_status: 'official page; original gallery publication date and access unknown', actual_attendance: 'The official gallery description provides photo contributor metadata; individual access or viewing is not evidenced.', related_event_ids: [parentId,'akb-2013-tenori-gataru-koto-free-distribution-2013-03-08'], scope_note: 'Metadata only. Photos, video frames and music are protected media and are not copied into the project.' });

const visitPresenceDate = '2013-03-11';
const newYearEvidenceMembers = new Set();
const presenceSource = 'AKB15-S986';
const presenceType = 'date-specific membership/activity slice; contemporaneous ORICON names this member in a completed AKB48 Group visit on this date; this does not establish formal accession, departure or continuous service';
function addPresence(person, name) {
  if (!(person.membership_years_verified ?? []).includes(2013)) newYearEvidenceMembers.add(canonicalId(person));
  const presence = { valid_from: null, valid_to: null, activity_presence_at: visitPresenceDate, interval_type: presenceType, source_ids: [presenceSource], verification_status: `Contemporaneous ORICON report names ${name} among the completed 2013-03-11 Tohoku visit roster; this verifies one public AKB48 Group activity date only.`, scope: 'This date-specific activity record does not establish a formal joining or departure date, year-round service, the group the person was contracted to, or other appearances.' };
  const intervals = person.membership_intervals_verified ?? (person.membership_intervals_verified = []);
  if (!intervals.some((row) => row.activity_presence_at === visitPresenceDate && (row.source_ids ?? []).includes(presenceSource))) intervals.push(presence);
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2013])].sort((a,b) => a-b);
  person.source_ids = [...new Set([...(person.source_ids ?? []), presenceSource])];
  const path = person.cohort_memberships?.find((row) => row.cohort_label === toLabel(person));
  if (path) {
    path.membership_intervals_verified ??= [];
    if (!path.membership_intervals_verified.some((row) => row.activity_presence_at === visitPresenceDate && (row.source_ids ?? []).includes(presenceSource))) path.membership_intervals_verified.push(presence);
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2013])].sort((a,b) => a-b);
    path.source_ids = [...new Set([...(path.source_ids ?? []), presenceSource])];
    const prior = Array.isArray(path.verification_status) ? path.verification_status : typeof path.verification_status === 'string' ? [path.verification_status] : [];
    path.verification_status = [...new Set([...prior, `${name} has a dated 2013-03-11 group-visit presence slice; continuous membership not inferred`])];
  }
  const note = `${name} has a dated 2013-03-11 group-visit activity slice; continuous membership not inferred`;
  if (!(person.verification_status ?? '').includes(note)) person.verification_status = `${person.verification_status ?? ''}${person.verification_status ? '; ' : ''}${note}`;
}

const existingTopicGroups = new Set(memberEvents.map((row) => `${row.member_id}|${row.topic_group}`));
const memberRowsAdded = [];
function makeMemberRow({ person, id, name, cohort, generation, eventDate, knownSince, kind, topicGroup, relatedEventId, sourceIds, claimIds: rowClaims, verificationStatus, counted, participationRole, scopeNote }) {
  return {
    id: `akb15-member-h190-${topicGroup}-${id.replace(/^akb-(?:person|candidate):/, '').replace(/[^\p{L}\p{N}-]+/gu, '-')}`,
    generation, cohort, member_id: id, member_name_ja: name,
    event_date: eventDate, known_since: knownSince, kind, topic_group: topicGroup,
    related_event_id: relatedEventId, source_ids: sourceIds, claim_ids: rowClaims,
    verification_status: verificationStatus,
    content_sensitivity: 'public group event roster or sourced public action; no private dialogue or personal relationship inferred',
    member_year_counted: counted,
    research_target_tier: counted ? 'One shared source-backed group event topic for a named participant; this is not an individual scene quota.' : 'Scheduled lineup candidate only; no as-performed member event or topic credit is inferred.',
    participation_role: participationRole,
    playability: 'research_only; a character may encounter a contemporaneous report, a later archive, local discussion, free media, an unrelated path, no access, or no encounter. No attendance or mandatory response is assumed.',
    date_precision: knownSince ? `Event dated ${eventDate}; public knowledge time is tied to the contemporaneous source.` : `Event date ${eventDate}; original notice/archive publication time is unknown.`,
    scope_note: scopeNote,
  };
}

for (const { person, id, name, visit } of mappedVisitIdentities.values()) {
  addPresence(person, name);
  const topicGroup = '2013_03_11_dareka_tohoku_visits_shared_roster';
  if (existingTopicGroups.has(`${id}|${topicGroup}`)) throw new Error(`H190 duplicate member topic ${name}`);
  const row = makeMemberRow({ person, id, name, cohort: toLabel(person), generation: generationFor(person), eventDate: visitPresenceDate, knownSince: '2013-03-11T20:00:00+09:00', kind: 'member_named_in_contemporaneous_tohoku_visit_roster', topicGroup, relatedEventId: townEventId(visit), sourceIds: ['AKB15-S986','AKB15-S987'], claimIds: ['AKB15-C988'], verificationStatus: 'Contemporaneous ORICON report names this member among a completed six-person town visit; official page cross-checks the group roster. This verifies one date only.', counted: true, participationRole: `Named in the ${visit.prefecture}${visit.place} six-member visit team; venue is ${visit.venue}. This is one shared group-work topic, not an individual private scene.`, scopeNote: 'The roster confirms a named member activity, not public crowd access or player attendance. The activity date does not establish a continuous membership interval.' });
  memberRowsAdded.push(row); memberEvents.push(row); existingTopicGroups.add(`${id}|${topicGroup}`);
}

const ooshima = mapped('大島優子');
if (!ooshima) throw new Error('H190 cannot link the sourced Oshima follow-up to the existing member identity');
const ooshimaTopic = '2013_ohtsuchi_two_year_return_report';
memberRowsAdded.push(makeMemberRow({ person: ooshima.person, id: ooshima.id, name: '大島優子', cohort: toLabel(ooshima.person), generation: generationFor(ooshima.person), eventDate: visitPresenceDate, knownSince: '2013-03-14T04:00:00+09:00', kind: 'member_named_in_delayed_return_visit_report', topicGroup: ooshimaTopic, relatedEventId: townEventId(visits[0]), sourceIds: ['AKB15-S989'], claimIds: ['AKB15-C992'], verificationStatus: 'Eiga.com contemporaneously reports her return to 大槌町 and the unnamed student’s later exam result; no causal credit or personal relationship is inferred.', counted: true, participationRole: 'A 2013 report recalls a prior visit and says an unnamed student who had been studying for exams later told 大島優子 they had passed. The identity and private details of the student remain unreported.', scopeNote: 'A sourced delayed echo linked to the 2011 visit history; this is a media report, not proof that a player met the student or that the member caused the outcome.' }));
const yokoyama = mapped('横山由依');
if (!yokoyama) throw new Error('H190 cannot link the official bell-ringing report to Yokoyama Yui');
const yokoyamaTopic = '2013_yamada_hope_bell_public_action';
memberRowsAdded.push(makeMemberRow({ person: yokoyama.person, id: yokoyama.id, name: '横山由依', cohort: toLabel(yokoyama.person), generation: generationFor(yokoyama.person), eventDate: visitPresenceDate, knownSince: null, kind: 'member_named_in_undated_official_visit_detail', topicGroup: yokoyamaTopic, relatedEventId: townEventId(visits[1]), sourceIds: ['AKB15-S987'], claimIds: ['AKB15-C990'], verificationStatus: 'The official report names her ringing the 希望の鐘 in 山田町; report original publication date is unknown.', counted: true, participationRole: 'The undated official project report names 横山由依 as the member who rang 山田町’s 希望の鐘 after a memorial visit. No private thoughts or player connection are inferred.', scopeNote: 'One public action tied to the same visit; the source page does not provide a dated publication timestamp, so this is not an assumed live-time trigger.' }));

for (const name of theaterRoster) {
  const match = mapped(name);
  if (!match) continue;
  const id = match.id;
  const topicGroup = '2013_akb_theater_scheduled_cast_notice';
  if (existingTopicGroups.has(`${id}|${topicGroup}`)) throw new Error(`H190 duplicate scheduled cast topic ${name}`);
  memberRowsAdded.push(makeMemberRow({ person: match.person, id, name, cohort: toLabel(match.person), generation: generationFor(match.person), eventDate: '2013-03-11', knownSince: null, kind: 'member_named_in_scheduled_theater_cast_notice', topicGroup, relatedEventId: 'akb-2013-akb-theater-planned-cast-and-shirt-route-2013-03-11', sourceIds: ['AKB15-S988'], claimIds: ['AKB15-C996'], verificationStatus: 'Official blog announces this 28-name AKB48 Theater lineup for the event day; no complete post-show attendance roster was found in this research batch.', counted: false, participationRole: 'Named in the scheduled AKB48 Theater cast; preserve as announced lineup only, not confirmed individual performance.', scopeNote: 'Scheduled-only candidates do not count as performed activity or member-year topic credit; keep the event accessible as a possible notice, not guaranteed viewing.' }));
  existingTopicGroups.add(`${id}|${topicGroup}`);
}

if (memberRowsAdded.length !== 88 || unresolvedTheaterNames.length !== 1) throw new Error(`H190 member candidate mapping changed: ${JSON.stringify({ candidates: memberRowsAdded.length, unresolvedTheaterNames })}`);
const eventIdsByKey = Object.fromEntries(visits.map((visit) => [visit.key, townEventId(visit)]));
const report = `# H190 — 2013年「誰かのために」：3・11十地訪問、劇場公演與延後回響\n\n**狀態：research-only。** 本批只整理來源可支持的團體活動與成員公開工作，沒有改runtime、存檔或replay，沒有遊戲實玩證據。0.11凍結保持不變。災害與追悼題材可以略過，不作情緒分數或角色身份要求。\n\n## 核實後的時間線\n\n- **3月8日：免費數碼入口。** ORICON於3月11日報道支援曲「掌が語ること」自3月8日起向世界免費配信，並列入3月11日訪問曲目。這只核媒體所述的分發路徑，不證明玩家所在國家、裝置、語言、帳戶或網絡可用。\n- **3月11日：三縣十地、每地六人。** ORICON 20:00報道列出60名具名成員與十個市町，四個劇場另有特別公演。此日十個訪問地的六人小組是實際活動 roster；AKB48官方回顧也列場地與名單。60個姓名中59個連到現有統一身份，松井玲奈保留為未映射名，不另造ID。報道未證明地點開放一般粉絲入場。\n- **追悼與演出細節。** ORICON稱十個訪問地及四劇場合計14處、264人於14時46分默哀。官方回顧記載山田町希望の鐘、陸前高田献花、釜石復興の鐘、南相馬海邊慰靈碑，以及十二曲清單；釜石因時間刪去「大声ダイヤモンド」。該官方頁沒有顯示原刊時間，故這些細節不作當日即時知情觸發。\n- **各地劇場可及性。** 四個專用劇場的演出均有同期報道；官方回顧說18:30開演、門票免費、DMM免費配信至4月10日22:59。免費不等於有位、能登入、網絡無成本或所有地區都能播放。AKB官方Blog列28名AKB劇場預定cast與T-shirt安排，但未找到完整演後cast；28人保留為scheduled-only。\n- **歌、可選商品與募款。** 「誰かのためにTシャツ2013」公告價1,000円，票務交換者可在劇場購買，翌日預定一般販售，收益全額透過日本赤十字社捐出。這是可選商品；遊戲不把購買變成善意／忠誠或成員好感。電影.com於3月14日報道截至3月12日的計劃累計義援金1,300,045,904円；這不是當日總額或新增單日款項，不能由與舊總額的差額推算個人捐款。\n- **兩年後的公開回聲。** 電影.com報道大島優子重訪大槌町，遇到一名曾備考的匿名學生並聽到其後已考上的更新；不識別學生，也不宣稱成員或玩家造成考試結果。這可成為曾透過2011新聞認識活動者的延後回想，也可純粹從2013報道首次知道。\n- **照片與MV後看。** 官方gallery說十名攝影師同行，照片用於「掌が語ること」MV，另有未收進MV的照片可在gallery查看。gallery原始上架時間未知；不複製照片，亦不假設玩家曾打開頁面。\n\n## 研究型遭遇草稿（尚未進runtime）\n\n1. **同一天，十個地方同時發生。** 地域近遠、學校、家庭作息與既有興趣可改變玩家接觸新聞、免費歌、劇場或後來檔案的機會；遠方玩家不會被強迫「遠征」，沒聽過／不感興趣／多年後才遇見都能成立。\n2. **劇場免費公演與付費商品分開。** 角色可以碰到免費公演／DMM公告但沒有座位或登入條件；亦可只看報道、完全略過。T-shirt是1,000円自選消費，不買不扣任何粉絲值，也不把消費計成玩家捐款。\n3. **前次活動變成延後新聞。** 若角色的人生曾把AKB或2011東北活動留在記憶，2013年報道中的大島優子回訪可能喚起舊連結；新飯則可從回顧文章第一次認識這段歷史；不曾接觸的角色也可以完全錯過。角色不會被寫成匿名學生或受災者。\n4. **成員年度題材以團體列名為底。** 59位可映射成員各共用一次具名訪問工作；橫山由依的鐘聲與大島優子的跨年回訪另有獨立來源。28人AKB劇場公告是預定名單，故不計完成活動、不加已核人年。\n\n## 驗收與缺口\n\n- 十個六人名單共60名，59個已映射身份；松井玲奈保留name-only，不建身份。十地成員 × 年份只以2013-03-11一日活動切片加入，無人被推定全年在籍或確切加入／離隊日。\n- 本批新增五來源、九主張、十六個團體事件、八十八筆成員候選：59筆完成訪問共享topic、2筆具名公開細節、27筆已映射的劇場預定cast；另保留28名完整預定名單；高島祐利奈尚未映射，不造ID。新增已核人年以重建coverage輸出為準；完整母數unknown。\n- 官方2013報告與gallery原始發布日期未知；AKB theater blog文章時間未在直讀頁顯示；不倒灌玩家在事發當時的知情。免費入場、配信、免費歌曲和手機頁的區域／個人可及性不完整。\n- 資料和遭遇草稿research-only。不得視為已接runtime、存檔、replay或已玩分支；無需複製版權照片、歌詞或音訊。\n\n## 來源\n\n- [ORICON 2013-03-11 20:00：十個訪問點、60名成員與劇場公演](https://www.oricon.co.jp/news/2022484/full/)\n- [AKB48官方「誰かのために」2013年報告](https://www.akb48.co.jp/darekanotameni/report.php)（原始刊登時間unknown）\n- [AKB48 Official Blog：AKB劇場預定名單與T-shirt](https://ameblo.jp/akihabara48/entry-11488129120.html)（直讀頁未顯示原始刊登時間）\n- [映画.com 2013-03-14 04:00：訪問回響與累計義援金](https://eiga.com/news/20130314/1/)\n- [AKB48官方被災地訪問フォトギャラリー](https://www.akb48.co.jp/darekanotameni/photo_gallery.php)（原始上架時間unknown；不鏡像照片）\n- 本地資料：${sourcesAdded.map((row) => `${pack}/sources.json#${row.id}`).join('、')}；claims C988–C996；group events ${eventIds.length}筆；成員候選 ${memberRowsAdded.length}筆。\n`;
writeFileSync(resolve(root, 'docs/research/akb-2013-dareka-anniversary-visits-h190.md'), report, 'utf8');

const historyRow = {
  id: 'H190', subject: '2013年「誰かのために」：東北十地訪問、四劇場紀念公演與兩年後回聲', year_range: '2013',
  claim_ids: claimsAdded.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'A contemporaneous 2013-03-11 ORICON report names 60 members across ten six-person Tohoku visit teams, lists four theater performances and reports a 14-location 264-person moment of silence. Official project pages add venues, setlist differences, free theater/on-demand window and photographer gallery but their original publication dates are unknown. The official blog’s 28-member AKB Theater cast remains scheduled-only. Eiga.com reports a two-year Otsuchi return story and cumulative donations as of March 12. Fifty-nine of sixty visit names map to existing identities; 松井玲奈 remains unlinked. Each mapped member receives a date-specific 2013-03-11 presence slice, not a full membership interval. All routes remain research-only.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep ten municipality visits (six names each), four local theater shows, cross-site 14:46 silence and media routes distinct. Preserve all 60 source names; map only 59 existing identities and leave 松井玲奈 unlinked. The official report and photographer gallery lack original publication dates; do not schedule their details as event-day knowledge. Treat the official theater blog’s 28 names as planned only; do not infer final cast. Free entry, free DMM and song distribution do not prove a seat, eligibility, connectivity or access. The 1,300,045,904 yen figure is a cumulative project total through March 12, not a March 11 donation or donor count. Keep the unnamed student anonymous and do not claim an individual caused the exam outcome. Add one shared roster topic per mapped visiting member and separate only two source-backed public details (Oshima return story and Yokoyama bell action); no forced personal highlight. Optional merchandise is not an affection/loyalty score. Disaster remembrance can be skipped and is never spectacle. No runtime, save/replay or completed playthrough is claimed.',
  evidence: [
    ...sourcesAdded.map((row) => `${pack}/sources.json#${row.id}`),
    ...claimsAdded.map((row) => `${pack}/claims.json#${row.id}`),
    ...eventIds.map((id) => `${pack}/events.json#${id}`),
    ...memberRowsAdded.map((row) => `${pack}/member-events.json#${row.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds 5 sources, 9 claims, 16 group events, 88 member-event candidates (59 shared completed visit rows, 2 named public details, 27 mapped scheduled-only cast rows; one further scheduled name remains unlinked), and date-specific 2013 presence slices for mapped visit members. No player access, member intimacy, runtime, save, replay or browser gameplay is implemented or verified.',
};
matrix.rows.push(historyRow);
matrix.rows.sort((a,b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study','reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

sources.push(...sourcesAdded);
claims.push(...claimsAdded);
write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', staged);
write(`${pack}/member-discoveries.json`, discoveries);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ batch: 'H190', before, after: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length }, added: { sources: sourcesAdded.length, claims: claimsAdded.length, groupEvents: eventIds.length, memberEventRows: memberRowsAdded.length, visitRows: mappedVisitIdentities.size, scheduledTheaterRows: theaterRoster.length, mappedScheduledTheaterRows: theaterRoster.length - unresolvedTheaterNames.length, unresolvedVisitNames: unresolvedNames, unresolvedTheaterNames, newYearEvidenceMembers: newYearEvidenceMembers.size }, matrix: matrix.counts }, null, 2));
