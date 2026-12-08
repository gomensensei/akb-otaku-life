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
const matrix = read('config/qa/history-interaction-matrix.json');
const before = { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length };
const expected = { sources: 963, claims: 959, events: 775, memberEvents: 2939 };
if (Object.keys(expected).some((key) => before[key] !== expected[key])) throw new Error(`H187 base changed: ${JSON.stringify(before)}`);
if (matrix.rows.some((row) => row.id === 'H187')) throw new Error('H187 already exists; refusing to duplicate');
for (let i = 964; i <= 972; i++) if (sources.some((row) => row.id === `AKB15-S${i}`)) throw new Error(`Source already exists: AKB15-S${i}`);
for (let i = 960; i <= 968; i++) if (claims.some((row) => row.id === `AKB15-C${i}`)) throw new Error(`Claim already exists: AKB15-C${i}`);

const people = [...staged, ...discoveries];
const identityFor = (name) => people.find((row) => row.name_ja === name) ?? null;
const unique = (values) => [...new Set(values)];
const ids = (names) => names.map((name) => identityFor(name)?.id).filter(Boolean);
const namesForIds = (memberIds, sourceNames) => memberIds.map((id) => sourceNames.find((name) => identityFor(name)?.id === id));
const finalEventId = 'akb-3rd-senbatsu-election-result-2011-06-09';
const priorElection = events.find((row) => row.id === finalEventId);
if (!priorElection) throw new Error('H186 final election event missing');
const finalRows = memberEvents.filter((row) => row.topic_group === '2011_22nd_single_senbatsu_election_results');
if (finalRows.length !== 35) throw new Error(`Expected H186's 35 mapped final-rank rows; got ${finalRows.length}`);
const rankOf = (row) => Number(row.participation_role.match(/Final published rank ([0-9]+)/)?.[1]);
const elected = finalRows.map((row) => ({ row, rank: rankOf(row) })).sort((a, b) => a.rank - b.rank);
if (elected.some(({ rank }) => !Number.isInteger(rank))) throw new Error('H186 final-rank candidate has no parseable rank');
const titleRows = elected.filter(({ rank }) => rank <= 21);
const underRows = elected.filter(({ rank }) => rank >= 22 && rank <= 40);
const titleUnmapped = ['松井玲奈'];
const underUnmapped = ['高柳明音','大矢真那','秦佐和子','須田亜香里'];
if (titleRows.length !== 20 || underRows.length !== 15) throw new Error(`Expected 20/15 mapped track members, got ${titleRows.length}/${underRows.length}`);
const maeda = identityFor('前田敦子');
if (!maeda) throw new Error('前田敦子 identity missing');

const sourcesAdded = [
  {
    id: 'AKB15-S964', title: 'フジテレビ公式：『花ざかりの君たちへ～イケメン☆パラダイス2011』番組・放送回アーカイブ',
    url: 'https://www.fujitv.co.jp/b_hp/hanakimi2/', published_at: null,
    publication_date_status: 'Current official archive shows the first episode on 2011-07-10 and marks the series ended on 2011-09-18; archive publication timestamp is not shown.',
    retrieved_at: '2026-10-29', source_level: 'A_official_broadcaster_program_archive',
    observed_via: 'Directly accessed the Fuji TV official program page. It identifies 前田敦子 as the lead 芦屋瑞稀, names AKB48「フライングゲット」as the theme song, lists the first episode on 2011-07-10 (July 10) and subsequent dated episode entries, and marks the series ended on 2011-09-18 (September 18). The page does not establish reception in every prefecture, whether a character watched, or when an individual first heard the song.',
    content_sensitivity: 'public program and song metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C960'],
  },
  {
    id: 'AKB15-S965', title: 'KING RECORDS官方：『フライングゲット』通常盤Type-A商品頁',
    url: 'https://www.kingrecords.co.jp/cs/g/gKIZM-111/', published_at: null,
    publication_date_status: 'Official product page displays the release date 2011-08-24; page post date is not separately shown.',
    retrieved_at: '2026-10-29', source_level: 'A_official_label_product_catalog',
    observed_via: 'Directly accessed King Records catalog. It identifies AKB48 22nd single「フライングゲット」, 2011-08-24 release, Type-A catalog number KIZM-111–2 and list price ¥1,676 tax-included (¥1,524 before tax); lists title and coupling tracks, the DVD music videos, and drama/CM tie-ins. Price and contents describe this Type-A edition only, not every edition or overseas price/availability.',
    content_sensitivity: 'public release and product metadata', rights_status: 'metadata_and_track_titles_only', claims: ['AKB15-C961'],
  },
  {
    id: 'AKB15-S966', title: 'AKB48官方：8月23日「飛翔入手（フラゲ）」待受画像キャンペーン',
    url: 'https://www.akb48.co.jp/news/detailpage/4545', published_at: '2011-08-21',
    publication_date_status: 'Official announcement dated 2011-08-21; campaign window stated as August 23 10:00 through August 24 09:59 JST.',
    retrieved_at: '2026-10-29', source_level: 'A_official_contemporaneous_campaign_notice',
    observed_via: 'Directly accessed the official campaign notice. Participating AKB48 CD stores posted QR codes; successful access during the stated window offered one of seven free mobile-wallpaper designs, one design per store, revealed by which store was visited. Some stores were excluded; store opening hours varied; QR-capable phone/smartphone and internet access were required, some devices were unsupported, and data charges were the user’s responsibility. The notice does not state that a CD purchase was a prerequisite.',
    content_sensitivity: 'public retail campaign terms', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C962'],
  },
  {
    id: 'AKB15-S967', title: 'ORICON同期報道：『フライングゲット』店着初日102.6万枚と選抜歌唱構成',
    url: 'https://www.oricon.co.jp/news/2001072/full/', published_at: '2011-08-25T04:00:00+09:00',
    publication_date_status: 'Contemporaneous ORICON news report timestamped August 25, 2011 at 04:00 JST; article later updated in 2023.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_named_chart_and_release_report',
    observed_via: 'Directly accessed ORICON report. It states the 22nd single「フライングゲット」was released August 24, sold an estimated 1.026 million copies on its August 23 store-arrival day, and debuted at No. 1 on that dated daily chart; it called this the first daily-million result in the disclosed daily-sales series beginning 2009-03-04. The report says election ranks 1–21 sing the title track and ranks 22–40 sing「抱きしめちゃいけない」. These are chart estimates, not unique buyers, shipments, or a player’s purchases.',
    content_sensitivity: 'public chart report and named song participation', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C963'],
  },
  {
    id: 'AKB15-S968', title: 'ORICON同期報道：『フライングゲット』初週135.4萬枚及週榜首位',
    url: 'https://www.oricon.co.jp/news/2001222/full/', published_at: '2011-08-30T04:00:00+09:00',
    publication_date_status: 'Contemporaneous ORICON report timestamped August 30, 2011 at 04:00 JST; ranking issue stated as September 5.',
    retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_weekly_chart_report',
    observed_via: 'Directly accessed the August 30 ORICON report. It reports 1.354 million first-week sales and No. 1 on the September 5 weekly singles ranking, exceeding the then cited previous first-week record of 1.334 million for「Everyday、カチューシャ」and making two consecutive first-week million sellers. Preserve first-day store-arrival and first-week chart metrics as distinct periods and estimates; do not infer unique purchasers or causal effect of the election.',
    content_sensitivity: 'public chart report', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C964'],
  },
  {
    id: 'AKB15-S969', title: 'AKB48官方：『フライングゲット』通常盤東海エリア全国握手会安排',
    url: 'https://www.akb48.co.jp/news/detailpage/4522', published_at: '2011-08-26',
    publication_date_status: 'Official schedule and member announcement dated 2011-08-26 for the September 4 Nagoya Dome event.',
    retrieved_at: '2026-10-29', source_level: 'A_official_contemporaneous_event_schedule',
    observed_via: 'Directly accessed official schedule. It says first-manufacture Type-A/B regular-edition CDs include an event ticket marked 1 or 2; participants must check which number each venue accepts. At the Tokai event, September 4 at Nagoya Dome, either ticket number was accepted; check-in exchange was scheduled 09:00–17:00, event start noon, planned end 19:30. It lists 20 scheduled handshake members and six Team 4/research students for the planned broadcast club. No CD sale was planned at the venue; no lottery rate, travel eligibility, actual attendance by each scheduled member, or player access is shown. The notice includes youth/safety rules about late-night queuing.',
    content_sensitivity: 'public event schedule and member names', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C965'],
  },
  {
    id: 'AKB15-S970', title: 'AKB48官方：9月4日名古屋通常盤握手會活動後報告',
    url: 'https://www.akb48.co.jp/news/detailpage/6237', published_at: '2011-09-05',
    publication_date_status: 'Official report dated 2011-09-05 describing the September 4 Nagoya Dome event.',
    retrieved_at: '2026-10-29', source_level: 'A_official_post_event_report',
    observed_via: 'Directly accessed the official post-event report. It says Typhoon No. 12 brought strong wind and rain in the morning, conditions eased, and「延べで2万人」visited Nagoya Dome; this is the organizer’s reported cumulative attendance wording, not a verified unique-person count. The official account also describes crowd-management, queue, access and safety issues; do not turn unsafe behavior into a reward or claim every scheduled member attended.',
    content_sensitivity: 'public event report and crowd-safety information', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C967'],
  },
  {
    id: 'AKB15-S971', title: 'AKB48官方：『フライングゲット』劇場盤幕張メッセ個別握手會日程',
    url: 'https://www.akb48.co.jp/news/detailpage/4534', published_at: '2011-08-24',
    publication_date_status: 'Official notice dated 2011-08-24; lists September 10 and 11 and a September 25 date whose member schedule was still pending.',
    retrieved_at: '2026-10-29', source_level: 'A_official_contemporaneous_individual_event_schedule',
    observed_via: 'Directly accessed the official notice. The theater edition was sold through Chara-ani; the announced Makuhari Messe schedule was September 10, 11 and 25, with doors 08:00, start 09:00 and planned finish 22:00. The notice requires the day’s ticket, original delivery slip and organizer-designated identification; member/time-slot schedules apply and tickets are not accepted outside the member’s allotted time except special cases. The September 25 member schedule was explicitly to follow later. This is a route schedule, not proof of purchase, selection, travel, attendance or a guaranteed conversation.',
    content_sensitivity: 'public event schedule and ticket conditions', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C966'],
  },
  {
    id: 'AKB15-S972', title: '日本作曲家協会官方：第53回日本レコード大賞（2011）結果',
    url: 'https://www.jacompa.or.jp/record/53.php', published_at: '2011-12-30',
    publication_date_status: 'Official award archive identifies the 53rd ceremony as December 30, 2011.',
    retrieved_at: '2026-10-29', source_level: 'A_official_award_organizer_result',
    observed_via: 'Directly accessed the Japan Composers Association award archive. It names「フライングゲット」performed by AKB48 as the Japan Record Award winner for 2011 and lists its credited writers and producer. It does not provide a complete on-stage performer roster or prove that any individual player watched the broadcast.',
    content_sensitivity: 'public award result and credits', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C968'],
  },
];
sources.push(...sourcesAdded);

const claimsAdded = [
  {
    id: 'AKB15-C960', claim: 'フジテレビ公式番組記錄將『花ざかりの君たちへ～イケメン☆パラダイス2011』首集列於2011-07-10，並以2011-09-18標示節目播畢；前田敦子飾演主演芦屋瑞稀，節目主題歌為AKB48「フライングゲット」。這提供單曲正式發售前的劇集接觸入口，但不能推定各地都能收看、每集均播放歌曲或玩家有觀看。',
    source_ids: ['AKB15-S964'], event_date: '2011-07-10/2011-09-18', known_since: '2011-07-10', date_precision: 'Official Fuji TV archive lists the July 10 first episode and marks the series ended September 18; archive publication timestamp is unknown.',
    verification_status: 'direct_official_broadcaster_archive_for_lead_role_theme_song_and_episode_dates; individual_access_unknown', claim_type: '2011_DRAMA_TIE_IN_AND_PRE_RELEASE_SONG_EXPOSURE', module: 'MEDIA_CONTACT_PRE_RELEASE_AND_MEMBER_PUBLIC_WORK', sensitivity: 'public television and member role metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'A character may encounter the song through locally available television before the CD release, hear about the drama from a friend, miss it, or have no interest. Do not imply universal broadcast availability or an authentic personal reaction.',
  },
  {
    id: 'AKB15-C961', claim: 'KING RECORDS商品頁記錄AKB48 22nd單曲「フライングゲット」於2011-08-24發售；通常盤Type-A價格為含稅1,676円，並列出主打曲、兩首c/w、DVD收錄及戲劇／廣告tie-in。這個價格只適用該Type-A商品頁，不等於所有版本、海外購買成本或玩家實際花費。',
    source_ids: ['AKB15-S965'], event_date: '2011-08-24', known_since: '2011-08-24', date_precision: 'Official catalog displays the release date; no separate original page publication timestamp is shown.',
    verification_status: 'direct_official_label_catalog_release_date_price_tracklist_and_tieins', claim_type: '2011_22ND_SINGLE_RELEASE_AND_PRODUCT_OPTIONS', module: 'RELEASE_CONTACT_PRODUCT_COST_AND_MEDIA_TIE_INS', sensitivity: 'public product metadata', rights_status: 'metadata_and_track_titles_only',
    content_review_status: 'Do not infer a purchase or access to every track/video from the release. Price is historical nominal yen for Type-A only; no currency conversion or present-day affordability claim.',
  },
  {
    id: 'AKB15-C962', claim: 'AKB48官方於2011-08-21公告8月23日「飛翔入手（フラゲ）」店舖QR待受キャンペーン：指定合作CD店於8月23日10:00至24日09:59 JST提供QR存取，成功下載可取得七款之一、每店一款的免費手機待受；部分店不參加，須考慮店舖營業時間、相容手機、網路及用戶支付的通信費。公告未寫明必須購買CD才可掃碼，故不可把購買當成前提。',
    source_ids: ['AKB15-S966'], event_date: '2011-08-23/2011-08-24', known_since: '2011-08-21', date_precision: 'Official announcement dated August 21 states a campaign window from August 23 10:00 to August 24 09:59 JST.',
    verification_status: 'direct_official_retail_campaign_notice; store_coverage_and_device_access_limited', claim_type: '2011_FLAGE_DAY_QR_WALLPAPER_PROMOTION', module: 'RETAIL_ACCESS_FREE_OPTION_AND_DEVICE_CONSTRAINT', sensitivity: 'public campaign conditions', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'The free item is optional and does not require a purchase according to the notice text; the player may skip it, lack a nearby participating store/device, miss the short window, or incur data/transport costs.',
  },
  {
    id: 'AKB15-C963', claim: 'ORICON於2011-08-25報道「フライングゲット」8月23日店着初日估計102.6萬枚，在該日付日榜初登場第1，並稱在2009-03-04開始公開推定日榜銷量的範圍內首度達成初日百萬。報道亦說選舉上位21人唱主打、22–40位Under Girls唱「抱きしめちゃいけない」。這是零售榜估算和來源所述歌唱編制，不是獨立買家數、出貨量、個別成員現場出席或玩家購買。',
    source_ids: ['AKB15-S967'], event_date: '2011-08-23', known_since: '2011-08-25T04:00:00+09:00', date_precision: 'Report published August 25 at 04:00 JST; the reported daily chart is dated August 23, the store-arrival day before official release.',
    verification_status: 'contemporaneous_ORICON_estimated_daily_sales_report_and_election_rank_track_assignment', claim_type: '2011_FLYING_GET_DAILY_CHART_AND_TRACK_LINEUP', module: 'CHART_METRIC_AND_MEMBER_TRACK_PARTICIPATION', sensitivity: 'public chart and song credits', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep store-arrival day, scheduled release day, first-week metric and article publication timestamp distinct. Never convert chart units to unique fans or an individual character’s behavior.',
  },
  {
    id: 'AKB15-C964', claim: 'ORICON於2011-08-30報道「フライングゲット」初週估計135.4萬枚，取得9月5日付週榜第1；報道稱刷新當時由「Everyday、カチューシャ」保持的133.4萬初週紀錄，並成為連續兩作初週百萬。這與8月23日店着初日102.6萬枚是不同的榜單期間和數值；不推定選舉是銷量原因或每個玩家都知悉此報道。',
    source_ids: ['AKB15-S968'], event_date: '2011-08-30', known_since: '2011-08-30T04:00:00+09:00', date_precision: 'Contemporaneous report timestamped August 30; it cites the September 5 weekly ranking and first-week figure.',
    verification_status: 'contemporaneous_ORICON_weekly_chart_report; no causal attribution', claim_type: '2011_FLYING_GET_FIRST_WEEK_CHART_RESULT', module: 'DELAYED_MEDIA_REPORT_AND_METRIC_DISTINCTION', sensitivity: 'public chart report', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'A player may learn it from news or conversation, learn later, ignore charts, or compare it with the earlier single; no route implies purchase, spending or a universal fan mood.',
  },
  {
    id: 'AKB15-C965', claim: 'AKB48官方2011-08-26東海エリア公告列「フライングゲット」通常盤Type-A/B初回製造分內附①／②兩種全国握手券，須按各場地公告核對可用號碼；9月4日ナゴヤドーム接受兩種券，預定09:00換整理券、12:00開始、19:30結束，場內不售CD。公告列20位預定握手成員及六位Team 4／研究生放送部安排，但不保證每名預定成員實際出席或任何玩家入場。',
    source_ids: ['AKB15-S969'], event_date: '2011-09-04', known_since: '2011-08-26', date_precision: 'Official venue schedule was published August 26 for September 4; end time is scheduled, not a completion timestamp.',
    verification_status: 'official_contemporaneous_nagoya_schedule_and_coupon_conditions; individual_attendance_unknown', claim_type: '2011_FLYING_GET_GENERAL_EDITION_NAGOYA_HANDSHAKE_ROUTE', module: 'REGIONAL_TRAVEL_WORK_SCHEDULE_AND_EVENT_TICKET', sensitivity: 'public ticket/event conditions', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Players may have a usable first-run ticket and time, plan a regional trip, decline, miss the date or see an announced schedule change. Do not reward unsafe queues, assume sales at venue, or infer access outside Japan.',
  },
  {
    id: 'AKB15-C966', claim: 'AKB48官方2011-08-24公告把「フライングゲット」劇場盤握手會列為キャラアニ購買者路徑：幕張メッセ日期為9月10、11、25日，須依指定成員／時段及場次持參當日参加券、原件納品書與指定身分證；場次時段外一般不受理，9月25日成員安排當時仍待後續公布。這條個別指名路線與通常盤①／②全國券路線不同，公告不代表玩家已購買、中選、出行或確實交談。',
    source_ids: ['AKB15-S971'], event_date: '2011-09-10/2011-09-25', known_since: '2011-08-24', date_precision: 'Announcement dated August 24; September 25 member schedule explicitly pending at publication.',
    verification_status: 'official_contemporaneous_theater_edition_member_time_slot_and_identity_requirements', claim_type: '2011_FLYING_GET_THEATER_EDITION_HANDSHAKE_ROUTE', module: 'MEMBER_SPECIFIC_SCHEDULED_ACTIVITY_ACCESS', sensitivity: 'public ticket/event conditions', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep the member/time-slot choice, travel, work/school conflicts and required documents distinct from the national-edition coupon; retain opt-out and later/no-contact routes.',
  },
  {
    id: 'AKB15-C967', claim: 'AKB48官方2011-09-05活動後報告稱9月4日名古屋ナゴヤドーム握手會上午受台風12号影響而強風雨，之後雨勢漸停，並以「延べで2万人」描述到場人次。這是主辦方活動後表述，不是去重的獨立人數、每位成員到場確認或個人旅途經驗。',
    source_ids: ['AKB15-S970'], event_date: '2011-09-04', known_since: '2011-09-05', date_precision: 'Organizer report published September 5 describes the event held September 4.',
    verification_status: 'official_post_event_report; aggregate attendance wording is not unique-person count', claim_type: '2011_NAGOYA_HANDSHAKE_WEATHER_AND_POST_EVENT_REPORT', module: 'WEATHER_ACCESS_AND_GROUP_EVENT_MEMORY', sensitivity: 'public event/weather/crowd report', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Weather may change the player’s travel decision or recollection; do not imply the player attended, suffered, or must treat bad weather as a rite of passage.',
  },
  {
    id: 'AKB15-C968', claim: '日本作曲家協會官方第53回日本レコード大賞檔案列2011-12-30「日本レコード大賞」授予AKB48演唱的「フライングゲット」，並列出作詞、作曲及編曲署名。獎項結果不證明某位玩家收看直播或所有粉絲有同一反應。',
    source_ids: ['AKB15-S972'], event_date: '2011-12-30', known_since: '2011-12-30', date_precision: 'Official award archive dates the 53rd award to December 30, 2011.',
    verification_status: 'direct_official_award_organizer_result', claim_type: '2011_JAPAN_RECORD_AWARD_FLYING_GET', module: 'YEAR_END_PUBLIC_RECOGNITION_AND_DELAYED_MEMORY', sensitivity: 'public award and credits', rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'An optional year-end broadcast/news/replay encounter; do not fabricate named member speeches or turn the award into a mandatory perfect ending.',
  },
];
claims.push(...claimsAdded);

const resolveCandidate = (candidate) => ({ id: candidate.member_id, name: candidate.member_name_ja, rank: rankOf(candidate) });
const titleMembers = titleRows.map(({ row }) => resolveCandidate(row));
const underMembers = underRows.map(({ row }) => resolveCandidate(row));
const allTrackMembers = [...titleMembers, ...underMembers].sort((a, b) => a.rank - b.rank);
const generalHandshakeNames = ['多田愛佳','倉持明日香','小嶋陽菜','指原莉乃','高城亜樹','高橋みなみ','板野友美','大島優子','仁藤萌乃','藤江れいな','峯岸みなみ','横山由依','河西智美','柏木由紀','北原里英','佐藤亜美菜','伊豆田莉奈','小林茉里奈','森川彩香','高橋朱里'];
const mappedHandshakeNames = generalHandshakeNames.filter((name) => identityFor(name));
if (mappedHandshakeNames.length !== 20) throw new Error(`Expected 20 mapped scheduled handshake members, got ${mappedHandshakeNames.length}`);
const handshakeIds = ids(mappedHandshakeNames);
const handshakeMappedNames = namesForIds(handshakeIds, generalHandshakeNames);

const dramaEventId = 'akb-2011-hanakimi-flying-get-theme-broadcast-2011-07-10';
const wallpaperEventId = 'akb-2011-flying-get-flage-day-mobile-wallpaper-2011-08-23';
const releaseEventId = 'akb-2011-22nd-single-flying-get-release-2011-08-24';
const dailyEventId = 'akb-2011-flying-get-oricon-store-arrival-million-2011-08-23';
const weeklyEventId = 'akb-2011-flying-get-oricon-first-week-record-2011-08-30';
const handshakeEventId = 'akb-2011-flying-get-general-handshake-nagoya-2011-09-04';
const theaterEventId = 'akb-2011-flying-get-theater-edition-makuhari-handshake-schedule-2011';
const awardEventId = 'akb-2011-flying-get-japan-record-award-2011-12-30';
const newIds = [dramaEventId,wallpaperEventId,releaseEventId,dailyEventId,weeklyEventId,handshakeEventId,theaterEventId,awardEventId];
if (newIds.some((id) => events.some((row) => row.id === id))) throw new Error('An H187 event ID already exists');

const groupEventsAdded = [
  {
    id: dramaEventId, generation: null,
    group_relation: 'The Fuji TV 2011 drama starring 前田敦子 used AKB48「フライングゲット」as its theme song; this gives a dated pre-CD-release contact route, not universal reception.',
    member_ids: [maeda.id], member_names_ja: ['前田敦子'], event_date: '2011-07-10/2011-09-18', known_since: '2011-07-10', kind: 'television_drama_and_single_theme_tie_in',
    source_ids: ['AKB15-S964'], claim_ids: ['AKB15-C960'], verification_status: 'official_broadcaster_archive_identifies_lead_role_theme_song_first_episode_and_series_end',
    actual_attendance: 'not_inferred; program scheduling does not prove local carriage, individual viewing or song recognition.',
    playability: 'research_only; possible contact through local TV, a family member, a friend or later catalog; may be unavailable, missed or uninteresting before the August release.',
    related_event_ids: [releaseEventId], scope_note: 'Official Fuji TV archive names 前田敦子 as lead and AKB48「フライングゲット」as theme; first episode date July 10 and series end September 18. Do not infer all episodes use the song, every region receives the same broadcast, or a player watched.',
  },
  {
    id: wallpaperEventId, generation: null,
    group_relation: 'One-day pre-release in-store QR campaign offered optional mobile wallpapers at participating CD retailers.',
    member_ids: [], member_names_ja: [], event_date: '2011-08-23/2011-08-24', known_since: '2011-08-21', kind: 'retail_qr_mobile_wallpaper_campaign',
    source_ids: ['AKB15-S966'], claim_ids: ['AKB15-C962'], verification_status: 'official_campaign_notice_with_date_window_store_and_device_conditions',
    actual_attendance: 'not_inferred; access requires a participating store, open hours, QR-capable device and internet. Notice does not state CD purchase required.',
    playability: 'research_only; free wallpaper path may cost travel/time/data; player may skip, miss the short window, visit an excluded store or use an unsupported phone.',
    related_event_ids: [releaseEventId], scope_note: 'Seven possible designs, one per participating store; the accessed notice does not describe a purchase prerequisite. “Free” excludes transport and the user-paid data charge.',
  },
  {
    id: releaseEventId, generation: null,
    group_relation: 'AKB48 22nd single release; elected top 21 perform the title track and ranks 22–40 perform the coupling track according to contemporaneous ORICON reporting.',
    member_ids: allTrackMembers.map((row) => row.id), member_names_ja: allTrackMembers.map((row) => row.name), event_date: '2011-08-24', known_since: '2011-08-24', kind: '22nd_single_release_with_election_ranked_track_lineups',
    source_ids: ['AKB15-S965','AKB15-S967'], claim_ids: ['AKB15-C961','AKB15-C963'], verification_status: 'official_label_release_catalog_and_contemporaneous_chart_report_name_the_product_and_ranked_track_groups',
    actual_attendance: 'not_applicable; this is a release and credited vocal grouping, not proof any named person performed live on release day.',
    playability: 'research_only; player may have heard the drama theme, buy one edition, use a lawful available music route, wait for radio/news/friends, skip it or encounter it later.',
    related_event_ids: [finalEventId,dramaEventId,wallpaperEventId,dailyEventId,weeklyEventId],
    scope_note: `35 of the 40 election ranks map to existing identities: ${titleMembers.length} mapped title-track singers from ranks 1–21 and ${underMembers.length} mapped「抱きしめちゃいけない」members from ranks 22–40. Unmapped result names remain unlinked: ${[...titleUnmapped,...underUnmapped].join('、')}. Track participation is not permanent AKB48 membership, attendance, a personal ranking reaction or proof of purchase.`,
  },
  {
    id: dailyEventId, generation: null,
    group_relation: 'ORICON daily-sales report for the August 23 store-arrival day, one day before the scheduled single release.',
    member_ids: [], member_names_ja: [], event_date: '2011-08-23', known_since: '2011-08-25T04:00:00+09:00', kind: 'oricon_store_arrival_day_chart_million',
    source_ids: ['AKB15-S967'], claim_ids: ['AKB15-C963'], verification_status: 'contemporaneous_ORICON_report_of_estimated_daily_sales_and_chart_issue',
    actual_attendance: 'not_applicable; chart units do not identify purchasers, fans, attendance or shipping volume.',
    playability: 'research_only; chart awareness may arrive in a morning news feed or school/work conversation after the shop-arrival day; many characters may never see it.',
    related_event_ids: [releaseEventId,finalEventId], scope_note: '102.6萬 is the reported estimated daily sales figure for the August 23 store-arrival date; the official release date is August 24 and the report was published August 25 04:00 JST. Keep this distinct from the 135.4萬 first-week result.',
  },
  {
    id: weeklyEventId, generation: null,
    group_relation: 'ORICON weekly ranking announcement for the first week of「フライングゲット」.',
    member_ids: [], member_names_ja: [], event_date: '2011-08-30', known_since: '2011-08-30T04:00:00+09:00', kind: 'oricon_first_week_chart_record_report',
    source_ids: ['AKB15-S968'], claim_ids: ['AKB15-C964'], verification_status: 'contemporaneous_ORICON_weekly_sales_report_and_2011-09-05_chart_issue',
    actual_attendance: 'not_applicable; weekly ranking does not establish any individual character’s sales or reaction.',
    playability: 'research_only; player can hear the record in media/friend conversation, compare it with the prior release, or ignore chart news.',
    related_event_ids: [releaseEventId,dailyEventId], scope_note: 'The 1.354 million first-week figure and September 5 weekly chart are separate from the 1.026 million August 23 store-arrival-day figure. Preserve the article’s ranking issue and publication date; do not assign causal effect to the election.',
  },
  {
    id: handshakeEventId, generation: null,
    group_relation: 'The scheduled AKB48 regular-edition ticket event at Nagoya Dome took place September 4; the official next-day report describes weather and aggregate visits.',
    member_ids: handshakeIds, member_names_ja: handshakeMappedNames, event_date: '2011-09-04', known_since: '2011-09-05', kind: 'regular_edition_numbered_coupon_handshake_and_post_event_report',
    source_ids: ['AKB15-S969','AKB15-S970'], claim_ids: ['AKB15-C965','AKB15-C967'], verification_status: 'official_pre_event_coupon_schedule_crosschecked_with_official_post_event_weather_report',
    actual_attendance: 'The organizer reports the event occurred and uses「延べで2万人」for visits; no unique-person count or per-member actual cast is inferred. Twenty handshake names remain the announced schedule only.',
    playability: 'research_only; access depends on a first-manufacture regular-edition coupon, venue-specific number acceptance, travel, work/school/guardian schedule, queue timing and weather. Keep opting out and staying safe as valid branches.',
    related_event_ids: [releaseEventId,theaterEventId], scope_note: 'At Nagoya either numbered coupon was accepted, unlike later venue-specific checks; no CD sale was planned onsite. Morning wind/rain from Typhoon 12 eased, per organizer report. Do not reward unsafe late-night queuing or treat weather hardship as obligatory fandom.',
  },
  {
    id: theaterEventId, generation: null,
    group_relation: 'Separate theater-edition route offered member- and time-slot-specific individual handshake schedules at Makuhari Messe.',
    member_ids: [], member_names_ja: [], event_date: '2011-09-10/2011-09-25', known_since: '2011-08-24', kind: 'theater_edition_member_slot_handshake_schedule',
    source_ids: ['AKB15-S971'], claim_ids: ['AKB15-C966'], verification_status: 'official_notice_details_charaani_sales_dates_schedule_and_required_documents; september_25_member_schedule_pending_at_notice',
    actual_attendance: 'not_inferred; schedule announcement is not proof of purchase, selected slot, attendance or interaction.',
    playability: 'research_only; player would need a Chara-ani theater-edition purchase, the matching date/ticket, original delivery slip, ID and a compatible member/time window; work or school can conflict.',
    related_event_ids: [releaseEventId,handshakeEventId], scope_note: 'Do not merge this named-member/time-slot route with the regular-edition venue-number coupon. September 25 cast was still pending on the August 24 notice; no missing schedule or lottery odds are inferred.',
  },
  {
    id: awardEventId, generation: null,
    group_relation: 'The Japan Composers Association archive records「フライングゲット」by AKB48 as the 53rd Japan Record Award winner.',
    member_ids: [], member_names_ja: [], event_date: '2011-12-30', known_since: '2011-12-30', kind: 'japan_record_award_result',
    source_ids: ['AKB15-S972'], claim_ids: ['AKB15-C968'], verification_status: 'official_award_organizer_archived_result',
    actual_attendance: 'not_inferred; award attribution names AKB48 and the song, not the full on-stage lineup or individual player viewership.',
    playability: 'research_only; a year-end broadcast, next-day headline or later archive may become a memory; player may be at work, with family, away from media or uninterested.',
    related_event_ids: [releaseEventId,weeklyEventId], scope_note: 'Use the award organizer’s named category and date; do not invent member speeches, universal celebration or a mandatory triumphant ending.',
  },
];
events.push(...groupEventsAdded);

for (const { row, rank } of elected) {
  const track = rank <= 21 ? 'フライングゲット' : '抱きしめちゃいけない';
  const suffix = row.member_id.replace(/^akb-(?:person|candidate):/, '').replace(/[^\p{L}\p{N}-]+/gu, '-');
  const candidate = {
    id: `akb15-member-h187-flying-get-${suffix}`, generation: row.generation, cohort: row.cohort,
    member_id: row.member_id, member_name_ja: row.member_name_ja, event_date: '2011-08-24', known_since: '2011-08-25T04:00:00+09:00',
    kind: rank <= 21 ? 'member_22nd_single_title_track_vocal_lineup_candidate' : 'member_22nd_single_coupling_track_vocal_lineup_candidate',
    topic_group: '2011_22nd_single_elected_senbatsu_and_undergirls_track_lineups', related_event_id: releaseEventId,
    source_ids: ['AKB15-S965','AKB15-S967'], claim_ids: ['AKB15-C961','AKB15-C963'],
    verification_status: 'Contemporaneous ORICON report assigns the election top 21 to the title track and ranks 22–40 to the coupling song; this is track participation, not a live appearance or permanent AKB48 interval.',
    content_sensitivity: 'public election rank and credited track grouping; no private reaction inferred', member_year_counted: true,
    research_target_tier: 'One shared, source-backed 2011 single/vocal-lineup topic; non-mandatory annual targets are not an event count quota.',
    participation_role: `2011-08-24 22nd single track grouping: rank ${rank} in the 2011 election was assigned to「${track}」by contemporaneous ORICON report. Does not prove live attendance, individual recording session details, personal sales or permanent group membership.`,
    playability: 'research_only; the player may hear, buy, stream when legally available, see a drama tie-in, encounter a chart report, or miss/ignore the release; no route is guaranteed.',
    date_precision: 'Official label catalog dates the single to August 24; ORICON published the track/rank grouping on August 25 at 04:00 JST.',
    scope_note: `One shared result-linked single topic. The official/historical election table lists the rank, while ORICON says ranks 1–21 sing「フライングゲット」and ranks 22–40 sing「抱きしめちゃいけない」. Track role is not proof of event attendance, AKB-only identity, player purchase or individual reaction.`,
  };
  memberEvents.push(candidate);
}
memberEvents.push({
  id: `akb15-member-h187-maeda-hanakimi-${maeda.id.replace(/^akb-person:/,'')}`,
  generation: maeda.generation ?? 1, cohort: maeda.cohort ?? maeda.cohort_labels?.[0] ?? '1期生', member_id: maeda.id, member_name_ja: '前田敦子', event_date: '2011-07-10', known_since: '2011-07-10',
  kind: 'member_public_lead_acting_role_and_group_theme_song_candidate', topic_group: '2011_maeda_hanakimi_lead_and_flying_get_theme_tie_in', related_event_id: dramaEventId,
  source_ids: ['AKB15-S964'], claim_ids: ['AKB15-C960'],
  verification_status: 'Official Fuji TV archive lists 前田敦子 as lead actor and AKB48「フライングゲット」as the theme song; no audience or broadcast coverage inferred.',
  content_sensitivity: 'public professional role and program credit', member_year_counted: true,
  research_target_tier: 'One dated source-backed public-work topic; no claim about private life or universal audience.',
  participation_role: 'Cast as 芦屋瑞稀, the lead role in the Fuji TV 2011 drama; AKB48「フライングゲット」is listed as the theme song. This does not establish what any player watched.',
  playability: 'research_only; a character may hear the song through a locally available drama, meet it later on the single, or miss the tie-in.',
  date_precision: 'Official archive lists the first episode on 2011-07-10; series ended 2011-09-18; retrospective archive publication time is unknown.',
  scope_note: 'Public acting role only. Do not invent a real member’s dialogue, player relationship or universal viewer response.',
});

priorElection.related_event_ids = unique([...(priorElection.related_event_ids ?? []), releaseEventId]);
priorElection.claim_ids = unique([...(priorElection.claim_ids ?? []), 'AKB15-C963']);
const historyRow = {
  id: 'H187', subject: '2011年「フライングゲット」：ドラマ預熱、フラゲ日、選舉歌唱編制與握手會路徑', year_range: '2011',
  claim_ids: claimsAdded.map((row) => row.id), claim_source: `${pack}/claims.json`,
  research_status: 'Official Fuji TV archive dates the drama and identifies 前田敦子 as lead and the AKB48 theme song. King Records gives the single product/release facts; an official QR campaign provides a short, store/device-bound no-purchase-stated route. ORICON separates the August 23 store-arrival daily estimate from the first-week chart and ties election ranks 1–21 to the title track and 22–40 to the coupling. Official notices distinguish numbered regular-edition coupons at Nagoya from the Chara-ani member/time-slot theater-edition schedule; the post-event report describes Typhoon 12 and「延べで2万人」. The award organizer records the December 30 prize. All player routes remain conditional and research-only.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep July drama exposure, August 23 QR promotion, August 24 product release, August 23 daily chart, August 30 first-week report, September 4 Nagoya event, September 10–25 theater-edition schedule and December 30 award as separately dated knowledge/events. Preserve historical nominal Type-A price only; do not infer affordability, purchase, unique buyers, shipment, or election-caused sales. Link 20 mapped top-21 members and 15 mapped undergirls to one shared source-backed track topic; leave five election names unmapped and do not convert participation to permanent AKB membership or physical attendance. Keep the two handshake ticket routes distinct, scheduled vs actual cast explicit, Typhoon/weather and cumulative attendance attributed, no unsafe queue reward, and every encounter optional. Do not claim these research paths are implemented or played.',
  evidence: [...sourcesAdded.map((row) => `${pack}/sources.json#${row.id}`), ...claimsAdded.map((row) => `${pack}/claims.json#${row.id}`), ...groupEventsAdded.map((row) => `${pack}/events.json#${row.id}`), `${pack}/events.json#${finalEventId}`],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: `Research-only. Adds ${sourcesAdded.length} sources, ${claimsAdded.length} claims, ${groupEventsAdded.length} group events, ${elected.length + 1} member-topic candidates and one matrix row; no runtime, save, replay or player eligibility verification.`,
};
matrix.rows.push(historyRow);
matrix.rows.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study','reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ batch: 'H187', before, after: { sources: sources.length, claims: claims.length, events: events.length, memberEvents: memberEvents.length }, added: { sources: sourcesAdded.length, claims: claimsAdded.length, groupEvents: groupEventsAdded.length, trackMemberRows: elected.length, memberWorkRows: 1 }, updated: { reusedElectionEvent: 1 }, mappedTrackMembers: { title: titleMembers.length, undergirls: underMembers.length }, scheduledHandshakeMembersMapped: handshakeIds.length, matrix: matrix.counts }, null, 2));
