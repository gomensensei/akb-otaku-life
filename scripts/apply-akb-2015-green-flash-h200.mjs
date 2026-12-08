import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const reportPath = 'docs/research/akb-2015-39th-green-flash-h200.md';
const sourceIds = Array.from({ length: 11 }, (_, i) => 'AKB15-S' + (1055 + i));
const claimIds = Array.from({ length: 11 }, (_, i) => 'AKB15-C' + (1058 + i));
const eventIds = [
  'akb-2015-39th-green-flash-first-performance-dual-center-2015-01-25',
  'akb-2015-39th-green-flash-theater-disc-event-schedule-2015-01-26',
  'akb-2015-akbingo-green-flash-promo-scheduled-2015-02-03',
  'akb-2015-green-flash-koreeda-mv-public-release-2015-02-11',
  'akb-2015-minna-no-uta-hakimono-kasa-window-2015-02-03',
  'akb-2015-hakimono-akb-official-short-video-2015-02-14',
  'akb-2015-green-flash-release-type-and-member-work-2015-03-04',
  'akb-2015-green-flash-cafe-collab-random-coaster-2015-03-04',
  'akb-2015-green-flash-niconico-release-special-scheduled-2015-03-08',
  'akb-2015-green-flash-oricon-first-week-result-2015-03-10',
];
if (sources.length !== 1054 || claims.length !== 1057 || events.length !== 870 || memberEvents.length !== 3240 ||
    coverage.counts.known_verified_member_year_records !== 912 || coverage.counts.verified_member_year_denominator !== null ||
    matrix.counts.rows !== 200 || matrix.counts.checks !== 199 || matrix.rows.some((r) => r.id === 'H200') ||
    sourceIds.some((id) => sources.some((r) => r.id === id)) || claimIds.some((id) => claims.some((r) => r.id === id)) ||
    eventIds.some((id) => events.some((r) => r.id === id)) || memberEvents.some((r) => r.id.startsWith('akb15-member-h200-')) ||
    !readFileSync(resolve(root, reportPath), 'utf8').includes('research-only')) {
  throw new Error('H200 baseline/duplicate/report guard failed.');
}
const source = (id, title, url, published_at, dateStatus, level, observed, linkedClaims) => ({
  id, title, url, published_at, publication_date_status: dateStatus, retrieved_at: '2026-10-29',
  source_level: level, observed_via: observed, content_sensitivity: 'public historical event, broadcast or product metadata',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: linkedClaims,
});
const claim = (id, text, source_ids, event_date, known_since, precision, status, type, module, review) => ({
  id, claim: text, source_ids, event_date, known_since, date_precision: precision, verification_status: status,
  claim_type: type, module, sensitivity: 'public event, media, product or chart history',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: review,
});
const src = (i) => sourceIds[i];
const clm = (i) => claimIds[i];
sources.push(
  source(src(0), 'ORICON 2015-01-25 Request Hour最終場《Green Flash》首次披露', 'https://www.oricon.co.jp/news/2047716/full/', '2015-01-25T19:36:00+09:00', 'Contemporaneous report directly opened; timestamp shown.', 'B_contemporaneous_first_performance_report', 'Reports first performance, W center by 柏木由紀／小嶋陽菜, 柏木’s first center in her ninth year, French-film homage, 高橋みなみ／山本彩 rap, and the reported green penlight response.', [clm(0)]),
  source(src(1), 'AKB48官方39th劇場盤大握手會商品選項與場次公告', 'https://www.akb48.co.jp/news/detailpage/19711', '2015-01-26', 'Official notice date shown as 2015-01-26.', 'A_official_theater_edition_application_and_event_schedule', 'Lists ticket/product choices, March-July dates, group participation scope, 生駒里奈 on April 25 only, Team 8 date differences and then-current injury-related non-acceptance for 入山杏奈／川栄李奈; schedule is not completed attendance.', [clm(1)]),
  source(src(2), '日本テレビ官方《AKBINGO!》2015-02-03節目表', 'https://www.ntv.co.jp/AKBINGO/oa/2015/02/201523.html', '2015-02-03', 'Official episode listing directly opened.', 'A_official_tv_episode_schedule', 'Lists a Green Flash/Request Hour live-footage segment; does not independently verify completed airing or regional reception.', [clm(2)]),
  source(src(3), 'ORICON 2015-02-12是枝裕和執導《Green Flash》MV報道', 'https://www.oricon.co.jp/news/2048436/full/', '2015-02-12T04:00:00+09:00', 'Contemporaneous report says MV appeared previous day.', 'B_contemporaneous_mv_production_report', 'Names director 是枝裕和, eight-member seaside story and separate rooftop singing group; attributes creative framing to director and describes cold Yokohama/Nishi-Izu shoots.', [clm(3)]),
  source(src(4), 'King Records官方《Green Flash》劇場盤曲目與名單', 'https://www.kingrecords.co.jp/cs/g/gNMAX-1186/', null, 'Official catalog gives 2015-03-04 release; original page date not shown.', 'A_official_label_discography_and_track_roster', 'Lists 16 title singers, eight 履物と傘 singers, 初恋のおしべ unit and theater-disc tracks; credited work does not prove continuous membership or fan access.', [clm(4)]),
  source(src(5), 'BARKS《履物と傘の物語》NHK《みんなのうた》報道', 'https://barks.jp/?p=733984', null, 'Original publication date not independently recoverable from the opened page.', 'B_music_news_nhk_tie_in_report', 'Reports February-March 2015 window, eight singers, local shuttered-shopping-street/neighboring shops story, and describes this as AKB48’s first appearance on the program.', [clm(5)]),
  source(src(6), 'AKB48官方39th單曲合作咖啡菜單公告', 'https://www.akb48.co.jp/news/detailpage/91353', '2015-03-04', 'Official notice date shown as 2015-03-04.', 'A_official_cafe_shop_collaboration_notice', 'Lists two W-center collaboration items, 650 yen with one random coaster among 16 designs, and end when stock runs out; branch stock and player outcome unknown.', [clm(6)]),
  source(src(7), '日刊スポーツ《Green Flash》首週與連續榜單紀錄', 'https://www.nikkansports.com/entertainment/akb48/news/1444595.html', '2015-03-10T07:24:00+09:00', 'Contemporaneous report dated 2015-03-10 and attributed to ORICON.', 'B_report_of_oricon_weekly_chart', 'Reports approx. 1.001 million first-week copies, 26 consecutive weekly No.1s and 20 consecutive million-selling singles; copies are not unique people.', [clm(7)]),
  source(src(8), 'AKB48官方YouTube《履物と傘の物語》短版MV', 'https://www.youtube.com/watch?v=AtBhwmuVROw', '2015-02-14', 'Official artist-channel video metadata gives upload date.', 'A_official_artist_channel_video_metadata', 'Official description says this Type N short MV is not the NHK Minna no Uta video.', [clm(8)]),
  source(src(9), 'Billboard Japanニコニコ生放送發售節目預告', 'https://www.billboard-japan.com/d_news/detail/26381', '2015-03-05T15:40:00+09:00', 'Article publication timestamp shown on page.', 'B_digital_broadcast_schedule_announcement', 'Previews March 8 noon stream, title goal to reach all members, tear segment and KEN THE 390 rap lesson; does not confirm full cast or archive.', [clm(9)]),
  source(src(10), 'AKB48官方39th發售與Center／rap公告', 'https://www.akb48.co.jp/news/detailpage/89552', '2015-03-04', 'Official notice date shown as 2015-03-04.', 'A_official_single_release_and_role_notice', 'Confirms release date, W center, ninth-year first center phrasing and rap by 高橋みなみ／山本彩.', [clm(10)]),
);
claims.push(
  claim(clm(0), 'ORICON報道2015-01-25《リクエストアワー》最終公演首次披露第39張單曲《Green Flash》，由柏木由紀與小嶋陽菜雙Center；柏木在入團第九年首次任Center。報道提及1986年法國電影《緑の光線》、高橋みなみ與山本彩的rap，以及觀眾改用綠色penlight；反應只按同期報道歸屬，不推成全體粉絲共識。', [src(0)], '2015-01-25', '2015-01-25', 'Contemporaneous report timestamped 2015-01-25 19:36 JST.', 'contemporaneous_first_performance_report', '2015_39TH_W_CENTER_AND_RAP', 'Attribute crowd response to ORICON; no player attendance is inferred.'),
  claim(clm(1), 'AKB48官方2015-01-26公告列3月至7月劇場盤握手場次及會場，其中3月27日為星期五；商品選項有預先指名券、當日可指名券，或不附握手券而附隨機生寫真的版本。公告當時稱入山杏奈、川栄李奈因傷休養而暫不受理，生駒里奈僅列4月25日，Team 8按日期分表。這是申請公告，不是最終出席紀錄或玩家已能購得的證明。', [src(1)], '2015-01-26', '2015-01-26', 'Official notice date and then-current acceptance status.', 'official_application_and_schedule_notice', '2015_39TH_TICKET_ACCESS_AND_MEMBER_AVAILABILITY', 'Separate ticket/product choices, scheduled dates, later changes and actual attendance.'),
  claim(clm(2), '日本テレビ官方《AKBINGO!》2015-02-03節目表列出《Green Flash》及リクエストアワー演出影像。該頁證明曾安排該節目段落，不單獨證明實際播出、地區收看或玩家收看。', [src(2)], '2015-02-03', '2015-02-03', 'Official episode listing date; completed broadcast is not independently verified.', 'official_tv_schedule_only', '2015_GREEN_FLASH_TV_ROUTE', 'Keep the schedule distinct from completed airing and local access.'),
  claim(clm(3), 'ORICON於2015-02-12報道《Green Flash》MV前一日公開並由是枝裕和執導；描述八人海邊故事及另一組八人在橫浜屋頂演唱，並記西伊豆／橫浜拍攝時寒冷。是枝對主題的公開解讀只歸屬導演。', [src(3)], '2015-02-11', '2015-02-12', 'Report published 2015-02-12, MV said to appear the previous day.', 'contemporaneous_oricon_mv_report', '2015_GREEN_FLASH_KOREEDA_MV', 'Attribute creative interpretation; do not infer player viewing.'),
  claim(clm(4), 'King Records官方劇場盤目錄列2015-03-04發售、16人《Green Flash》名單、八人《履物と傘の物語》名單及《初恋のおしべ》unit。版本曲目不同；列名證明作品credit，不自動證明持續在籍、購買或看過DVD。', [src(4)], '2015-03-04', '2015-03-04', 'Release date official; page publication date unknown.', 'official_label_product_catalog', '2015_39TH_FORMATS_AND_COUPLING_WORK', 'Preserve version-specific content; do not infer access or complete member identity.'),
  claim(clm(5), 'BARKS報道《履物と傘の物語》安排於NHK《みんなのうた》2015年2月至3月播出，列八名演唱者並描述地方城市シャッター街的履物店與傘店長者故事；報道稱AKB48首次登上該節目。原頁發表日未核清，節目時段不證明特定家庭收看。', [src(5)], '2015-02/2015-03', '2015-02', 'Month-precision broadcast window; source publication date unknown.', 'barks_nhk_tie_in_report', '2015_MINNA_NO_UTA_HAKIMONO', 'Attribute first-appearance claim; household and regional reception unknown.'),
  claim(clm(6), 'AKB48官方3月4日咖啡合作公告列小嶋陽菜、柏木由紀合作品項，650円附16種隨機杯墊一款，售完即止；未列每店配額、剩餘存貨或玩家抽中款式。', [src(6)], '2015-03-04', '2015-03-04', 'Official notice date; stock end is conditional.', 'official_cafe_product_notice', '2015_GREEN_FLASH_CAFE_COASTER', 'Random goods are optional and do not guarantee a chosen design.'),
  claim(clm(7), '日刊スポーツ2015-03-10報道ORICON首週約100.1萬枚、連續第26作週間首位及連續第20作百萬枚。這是媒體轉述的榜單枚數與紀錄，不等於唯一購買者、粉絲或現場觀眾。', [src(7)], '2015-03-10', '2015-03-10', 'Contemporaneous chart report date.', 'nikkansports_oricon_weekly_report', '2015_39TH_FIRST_WEEK_CHART', 'Keep copies distinct from unique people.'),
  claim(clm(8), 'AKB48官方YouTube於2015-02-14上載《履物と傘の物語》短版MV，並明示該片不是NHK《みんなのうた》使用影像。兩種影像分開記錄。', [src(8)], '2015-02-14', '2015-02-14', 'Official artist channel upload date.', 'official_video_metadata', '2015_HAKIMONO_VIDEO_DISTINCTION', 'Do not merge the internet short MV with NHK footage.'),
  claim(clm(9), 'Billboard Japan於2015-03-05報道3月8日12時ニコニコ生放送發售特別節目，節目標題以「目指せ全員出演」表達目標，預告涙企劃與KEN THE 390 rap指導。預告不證明全員出鏡、可看地域或回放期限。', [src(9)], '2015-03-08', '2015-03-05', 'Contemporaneous preview date and scheduled stream date.', 'billboard_japan_stream_preview', '2015_GREEN_FLASH_NICONICO', 'Do not convert an appearance goal into completed cast or guaranteed replay.'),
  claim(clm(10), 'AKB48官方2015-03-04公告確認第39張單曲《Green Flash》當日發售，再列柏木由紀、小嶋陽菜雙Center與高橋みなみ、山本彩挑戰rap；與ORICON首披露報道互證。', [src(10), src(0)], '2015-03-04', '2015-03-04', 'Official release date; first performance separately dated.', 'official_release_notice_cross_checked', '2015_39TH_OFFICIAL_RELEASE_ROLES', 'Use official release announcement for product date.'),
);
const event = (id, date, known, kind, sourceIndexes, claimIndexes, observed, path, relation, related, status, scope, names = [], ids = []) => ({
  id, generation: null, member_ids: ids, member_names_ja: names, event_date: date, known_since: known, kind,
  source_ids: sourceIndexes.map(src), claim_ids: claimIndexes.map(clm), actual_attendance: observed,
  playability: 'research_only; ' + path, group_relation: relation, related_event_ids: related,
  verification_status: status, scope_note: scope,
});
const title = [['生駒里奈','ikoma-rina'],['入山杏奈','iriyama-anna'],['柏木由紀','kashiwagi-yuki'],['川栄李奈','kawaei-rina'],['木﨑ゆりあ','kizaki-yuria'],['小嶋陽菜','kojima-haruna'],['小嶋真子','kojima-mako'],['指原莉乃','sashihara-rino'],['島崎遥香','shimazaki-haruka'],['高橋みなみ','takahashi-minami'],['松井珠理奈','matsui-jurina'],['松井玲奈','matsui-rena'],['宮脇咲良','miyawaki-sakura'],['山本彩','yamamoto-sayaka'],['横山由依','yokoyama-yui'],['渡辺麻友','watanabe-mayu']];
const mvStory = [['島崎遥香','shimazaki-haruka'],['松井珠理奈','matsui-jurina'],['宮脇咲良','miyawaki-sakura'],['入山杏奈','iriyama-anna'],['生駒里奈','ikoma-rina'],['小嶋真子','kojima-mako'],['木﨑ゆりあ','kizaki-yuria'],['川栄李奈','kawaei-rina']];
const mvRooftop = [['柏木由紀','kashiwagi-yuki'],['小嶋陽菜','kojima-haruna'],['高橋みなみ','takahashi-minami'],['渡辺麻友','watanabe-mayu'],['横山由依','yokoyama-yui'],['山本彩','yamamoto-sayaka'],['指原莉乃','sashihara-rino'],['松井玲奈','matsui-rena']];
const minna = [['柏木由紀','kashiwagi-yuki'],['小嶋陽菜','kojima-haruna'],['指原莉乃','sashihara-rino'],['島崎遥香','shimazaki-haruka'],['高橋みなみ','takahashi-minami'],['松井珠理奈','matsui-jurina'],['横山由依','yokoyama-yui'],['渡辺麻友','watanabe-mayu']];
const profileByName = new Map(coverage.members.map((r) => [r.name_ja, r]));
const nonAkbYear = new Set(['生駒里奈','指原莉乃','山本彩']);
function memberRow([name, slug], axis, date, announced, known, eventId, sourceIndex, claimIndex, role) {
  const person = profileByName.get(name);
  const nameOnly = name === '松井玲奈' && !person;
  if ((!person?.id && !nameOnly) || (nameOnly && name !== '松井玲奈')) throw new Error('H200 identity mapping missing: ' + name);
  const cohort = person?.cohort_labels?.[0] ?? person?.cohort ?? null;
  const generation = typeof cohort === 'string' ? cohort.match(/^(\d+(?:\.\d+)?)期$/) : null;
  const provisional = person?.id?.startsWith('akb-candidate:') ?? false;
  const counted = !nonAkbYear.has(name) && !provisional && !nameOnly;
  return {
    id: 'akb15-member-h200-' + axis + '-' + slug,
    generation: generation ? Number(generation[1]) : null, cohort, member_id: person?.id ?? null, member_name_ja: name,
    event_date: date, announcement_date: announced, known_since: known,
    kind: '2015_39th_green_flash_' + axis,
    topic_group: axis === 'title' ? '2015_39th_green_flash_title_track_and_dual_center'
      : axis === 'mv' ? '2015_green_flash_koreeda_mv_narrative' : '2015_minna_no_uta_hakimono_to_kasa_singers',
    related_event_id: eventId,
    related_event_ids: [...new Set([eventId, eventIds[0], eventIds[6], eventIds[4], 'akb-2014-38th-kibouteki-refrain-release-and-team8-bside-2014-11-26'])],
    source_ids: [src(sourceIndex)], claim_ids: [clm(claimIndex)],
    verification_status: 'named in an official or contemporaneous group-work source; shared public work only',
    content_sensitivity: 'public group selection, music-video role or credited recording work',
    member_year_counted: counted,
    ...(counted ? {} : { member_year_count_reason: provisional ? 'Keep this source-named appearance on the existing exploratory 3期 identity candidate; canonical identity reconciliation is pending, so do not count an AKB48 member-year.' : nameOnly ? 'Preserve this source-named SKE48 appearance as name-only; do not create a canonical AKB48 identity or count an AKB48 member-year.' : 'Keep this sourced group-work credit but do not count a sister-group-only or exchange path as an AKB48 member-year without a verified interval.' }),
    participation_role: role, playability: 'research_only; no player access, purchase, attendance, member contact or private response is implemented',
    research_target_tier: 'historical_member_topic_reference_non_mandatory',
    date_precision: axis === 'minna' ? 'Broadcast window is month-precision for February-March 2015; exact household airing is unknown.' : 'Public group-work date; not an individual player interaction.',
    scope_note: 'Preserve the source-named work and existing identity path; do not infer continuous membership or player participation.',
  };
}
const titleRows = title.map((r) => memberRow(r, 'title', '2015-01-25', '2015-01-25', '2015-01-25', eventIds[0], 4, 4,
  r[0] === '柏木由紀' || r[0] === '小嶋陽菜' ? 'Named in official title-track lineup; W-center role is shared.' :
  r[0] === '高橋みなみ' || r[0] === '山本彩' ? 'Named in title-track lineup; contemporary report identifies a rap part.' :
  'Named in official title-track lineup; shared group work only.'));
const mvRows = [
  ...mvStory.map((r) => memberRow(r, 'mv', '2015-02-11', '2015-02-12', '2015-02-12', eventIds[3], 3, 3, 'Named in the eight-person seaside story group; no personal reaction is attributed.')),
  ...mvRooftop.map((r) => memberRow(r, 'mv', '2015-02-11', '2015-02-12', '2015-02-12', eventIds[3], 3, 3, 'Named in the separate eight-person green rooftop performance group; no personal reaction is attributed.')),
];
const minnaRows = minna.map((r) => memberRow(r, 'minna', '2015-02/2015-03', null, '2015-02', eventIds[4], 5, 5, 'Credited among the eight singers; shared song work only.'));
if (titleRows.length !== 16 || mvRows.length !== 16 || minnaRows.length !== 8) throw new Error('H200 member candidate count mismatch.');
memberEvents.push(...titleRows, ...mvRows, ...minnaRows);
const namesTitle = title.map((r) => r[0]);
const namesMv = [...mvStory, ...mvRooftop].map((r) => r[0]);
const allMappedIds = [...new Set([...titleRows, ...mvRows, ...minnaRows].map((r) => r.member_id).filter(Boolean))];
events.push(
  event(eventIds[0], '2015-01-25', '2015-01-25', '39th_single_first_performance_w_center', [0,10], [0,10],
    'ORICON reports the Request Hour first performance, W center, first-center milestone, rap and crowd response; AKB48 confirms the release roles.',
    'Longtime fans may connect 柏木由紀’s first center to her years in the group; newer fans may first notice green penlights or rap.',
    'A reported performance becomes news; access and personal memory remain conditional.', ['akb-2014-38th-kibouteki-refrain-release-and-team8-bside-2014-11-26'],
    'Contemporaneous ORICON report and official release notice', 'Crowd reaction is attributed to ORICON; no player attendance or consensus is inferred.', namesTitle, allMappedIds),
  event(eventIds[1], '2015-01-26', '2015-01-26', 'theater_disc_application_options_and_dates', [1], [1],
    'AKB48 lists ticket options and March-July venues/dates, including a Friday March 27 date and weekend sessions.',
    'Shift workers may compare dates, choose no-handshake merchandise, decline purchase or learn the schedule late; injury-related non-acceptance applies only as stated in the notice.',
    'Work, distance, date and member availability are separate gates; a purchase does not guarantee attendance.', [eventIds[0]],
    'Official application notice', 'The notice is not a final attendance record or a promise of later availability.'),
  event(eventIds[2], '2015-02-03', '2015-02-03', 'akbingo_scheduled_green_flash_promo', [2], [2],
    'NTV’s official program page lists Green Flash and Request Hour footage in the episode.',
    'A household may receive the broadcast, see a schedule page, find a later clip or miss the program.',
    'TV schedule and local household reception remain distinct.', [eventIds[0]],
    'Official TV schedule only', 'Completed airing and regional availability were not independently verified.'),
  event(eventIds[3], '2015-02-11', '2015-02-12', 'koreeda_mv_seaside_story_and_rooftop_group', [3], [3],
    'ORICON reports the MV’s February 11 release, eight-person seaside narrative and separate rooftop singing group.',
    'A player may follow the drama, recognize the director later or remember the cold rooftop/sea imagery.',
    'The fixed video offers different memory hooks; watching is optional.', [eventIds[0], eventIds[6]],
    'Contemporaneous ORICON MV report', 'Director interpretation is attributed; no viewing is assumed.', namesMv, mvRows.map((r) => r.member_id).filter(Boolean)),
  event(eventIds[4], '2015-02/2015-03', '2015-02', 'nhk_minna_no_uta_hakimono_broadcast_window', [5], [5],
    'BARKS reports the month-level broadcast window, eight singers and story setting.',
    'A younger viewer may encounter it on family television; another may first hear it on a disc or later video.',
    'Broadcast, product and later video are separate routes.', [eventIds[5], eventIds[6]],
    'BARKS report; original publication date unresolved', 'Exact household reception and regional access are unknown.', minna.map((r) => r[0]), minnaRows.map((r) => r.member_id)),
  event(eventIds[5], '2015-02-14', '2015-02-14', 'official_short_mv_distinct_from_nhk_video', [8], [8],
    'AKB48 official channel labels its short video and explicitly says it is not the NHK footage.',
    'A player can find it later after missing television or may never see it.',
    'The online MV and NHK video stay separate.', [eventIds[4], eventIds[6]],
    'Official artist-channel metadata', 'Upload does not prove viewing.'),
  event(eventIds[6], '2015-03-04', '2015-03-04', '39th_release_and_type_specific_coupling_songs', [4,10], [4,10],
    'King Records lists the title roster and different coupling tracks; AKB48 confirms release day.',
    'A player may hear the A-side, choose Type N for the NHK tie-in/NMB48 track, borrow a disc or spend nothing.',
    'Format choice can reveal another subgroup; one version does not imply all videos were seen.', [eventIds[0], eventIds[4], eventIds[5], 'akb-2014-38th-kibouteki-refrain-release-and-team8-bside-2014-11-26'],
    'Official label catalog and AKB48 notice', '渡辺麻友 remains provisional and 松井玲奈 is not mapped; no new identity is assigned.', namesTitle, allMappedIds),
  event(eventIds[7], '2015-03-04', '2015-03-04', 'cafe_menu_and_random_16_design_coaster', [6], [6],
    'Official Cafe & Shop notice lists 650-yen collaboration items and limited random coaster stock.',
    'A nearby player may visit and get an unexpected design; a distant player may hear about it or skip it.',
    'Geography and stock shape this optional souvenir route.', [eventIds[0], eventIds[6]],
    'Official dated shop notice', 'Branch stock and player-specific draw are unknown.'),
  event(eventIds[8], '2015-03-08', '2015-03-05', 'niconico_release_program_scheduled', [9], [9],
    'Billboard Japan previews a March 8 noon program whose title sets an all-member appearance goal.',
    'A student may try the stream, a shift worker may miss it, and another may read a recap; archive access is unknown.',
    'Digital access can cross geography but connectivity, region and replay remain unverified.', [eventIds[0], eventIds[6]],
    'Contemporaneous Billboard Japan preview', 'An appearance goal is not a completed cast.'),
  event(eventIds[9], '2015-03-10', '2015-03-10', 'oricon_first_week_chart_result_report', [7], [7],
    'Nikkansports reports approximate first-week copies and consecutive chart records attributed to ORICON.',
    'A character may see the headline, question what copies measure or ignore rankings.',
    'Public chart discussion is optional and is not a proxy for unique fans.', [eventIds[6], eventIds[0]],
    'Contemporaneous Nikkansports report', 'Keep copies separate from people and attendance.'),
);
const matrixStatus = 'ORICON/AKB48 report the 39th first performance, W center and rap; official ticket notice separates product options, dates and member availability. NTV is a schedule only. ORICON names separate eight-person seaside and rooftop MV groups. BARKS and King Records identify all eight Minna no Uta singers, including provisional 渡辺麻友. The official AKB short video differs from NHK footage. Type-specific group work, limited random merchandise, a Niconico preview and chart copies remain separate; none proves player exposure or unique fans. Forty sourced member-work candidates preserve unresolved identities without creating a canonical member record.';
matrix.rows.push({
  id: 'H200', subject: '2015年39th《Green Flash》：雙Center、MV、NHK節目、網路入口與商品路徑', year_range: '2015',
  claim_ids: claimIds, claim_source: pack + '/claims.json', research_status: matrixStatus,
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep first performance and official release distinct; attribute crowd response. Preserve ticket options, dates and member availability without claiming attendance. Separate NTV schedule, Niconico preview, NHK broadcast window, official short MV and product/cafe routes. Keep provisional identities unresolved and chart copies separate from people. Player exposure remains conditional; runtime/save/replay are unimplemented.',
  evidence: [...sourceIds.map((id) => pack + '/sources.json#' + id), ...claimIds.map((id) => pack + '/claims.json#' + id),
    ...eventIds.map((id) => pack + '/events.json#' + id),
    ...memberEvents.filter((r) => r.id.startsWith('akb15-member-h200-')).map((r) => pack + '/member-events.json#' + r.id)],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Eleven sources, eleven claims, ten group events and forty source-named member-work candidates. The coverage builder counts topics only inside already verified member-years; this batch does not infer a membership interval or add a canonical member identity.',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
const anchor = "check('R15 moment catalogue IDs are unique', () => {";
if (validator.includes("check('H200 follows the 39th single") || !validator.includes(anchor)) throw new Error('H200 validator insertion guard failed.');
const stale2015Minimum = "row.year === 2015 && row.counted_topic_count === 2 && row.coverage_status === 'meets_minimum_topic_target'";
if (!validator.includes(stale2015Minimum)) throw new Error('H200 2015 member-year minimum assertion guard failed.');
validator = validator.replace(stale2015Minimum, "row.year === 2015 && row.counted_topic_count >= 2 && row.coverage_status === 'meets_minimum_topic_target'");
const validationBlock = [
  "check('H200 keeps 39th single media, products, member work, and conditional player access separate', () => {",
  "  const h200Sources = sources.filter((r) => /^AKB15-S10(5[5-9]|6[0-5])$/.test(r.id));",
  "  const h200Claims = claims.filter((r) => /^AKB15-C10(5[8-9]|6[0-8])$/.test(r.id));",
  "  const ids = " + JSON.stringify(eventIds) + ";",
  "  const h200Events = ids.map((id) => groupEvents.find((r) => r.id === id));",
  "  const h200Rows = memberEvents.filter((r) => r.id.startsWith('akb15-member-h200-'));",
  "  const matrixRow = historyMatrix.rows.find((r) => r.id === 'H200');",
  "  const report = readFileSync(resolve(root, '" + reportPath + "'), 'utf8');",
  "  const claim = (id) => claims.find((r) => r.id === id);",
  "  const titleRows = h200Rows.filter((r) => r.topic_group === '2015_39th_green_flash_title_track_and_dual_center');",
  "  const mvRows = h200Rows.filter((r) => r.topic_group === '2015_green_flash_koreeda_mv_narrative');",
  "  const minnaRows = h200Rows.filter((r) => r.topic_group === '2015_minna_no_uta_hakimono_to_kasa_singers');",
  "  const mayuRows = h200Rows.filter((r) => r.member_name_ja === '渡辺麻友');",
  "  const renaRows = h200Rows.filter((r) => r.member_name_ja === '松井玲奈');",
  "  const unresolvedIdentitySafety = mayuRows.length === 3 && mayuRows.every((r) => r.member_id === 'akb-candidate:g3-watanabe-mayu' && r.member_year_counted === false) && renaRows.length === 2 && renaRows.every((r) => r.member_id === null && r.member_year_counted === false);",
  "  requireValue(h200Sources.length === 11 && h200Claims.length === 11 && h200Events.every(Boolean) && h200Rows.length === 40, 'H200 record counts or references changed');",
  "  requireValue(claim('AKB15-C1058')?.claim.includes('第九年') && claim('AKB15-C1058')?.claim.includes('綠色penlight') && claim('AKB15-C1068')?.source_ids.includes('AKB15-S1065'), 'H200 first-performance attribution or official release cross-check missing');",
  "  requireValue(claim('AKB15-C1059')?.claim.includes('星期五') && claim('AKB15-C1059')?.claim.includes('因傷休養') && claim('AKB15-C1060')?.claim.includes('節目表'), 'H200 ticket and TV schedule boundaries missing');",
  "  requireValue(claim('AKB15-C1063')?.claim.includes('2015年2月至3月') && claim('AKB15-C1063')?.claim.includes('シャッター街') && claim('AKB15-C1066')?.claim.includes('不是NHK'), 'H200 must distinguish NHK tie-in and official short MV');",
  "  requireValue(claim('AKB15-C1064')?.claim.includes('650円') && claim('AKB15-C1064')?.claim.includes('16種隨機杯墊') && claim('AKB15-C1067')?.claim.includes('不證明全員出鏡') && claim('AKB15-C1065')?.claim.includes('約100.1萬枚'), 'H200 cafe, stream goal and chart metrics must remain bounded');",
  "  requireValue(titleRows.length === 16 && mvRows.length === 16 && minnaRows.length === 8 && unresolvedIdentitySafety && mvRows.some((r) => r.participation_role.includes('seaside')) && mvRows.some((r) => r.participation_role.includes('rooftop')), 'H200 member work groups or unresolved-identity safeguards changed');",
  "  requireValue(h200Events.every((r) => r.playability.startsWith('research_only;')) && h200Events.find((r) => r.id.includes('niconico'))?.actual_attendance.includes('goal') && matrixRow?.runtime_status === 'gap' && matrixRow.runtime_verified === false, 'H200 schedule/goal cannot imply implemented player access');",
  "  requireValue(matrixRow.claim_ids.join('|') === Array.from({ length: 11 }, (_, i) => 'AKB15-C' + (1058 + i)).join('|') && report.includes('40筆成員題材候選') && report.includes('《みんなのうた》') && report.includes('research-only'), 'H200 matrix and research report must remain linked');",
  "});",
  ""
].join('\n');
validator = validator.replace(anchor, validationBlock + anchor);
writeFileSync(validatorPath, validator, 'utf8');
write(pack + '/sources.json', sources);
write(pack + '/claims.json', claims);
write(pack + '/events.json', events);
write(pack + '/member-events.json', memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ batch: 'H200', sources_added: 11, claims_added: 11, group_events_added: 10, member_rows_added: 40, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, report: reportPath }, null, 2));
