import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const sourceIds = Array.from({ length: 8 }, (_, index) => `AKB15-S${1047 + index}`);
const claimIds = Array.from({ length: 8 }, (_, index) => `AKB15-C${1050 + index}`);
const eventIds = [
  'akb-2014-38th-theater-disc-handshake-and-signature-routes-2014-10-16',
  'akb-2014-38th-kibouteki-refrain-mv-center-relay-2014-10-28',
  'akb-2014-38th-kibouteki-refrain-release-and-team8-bside-2014-11-26',
  'akb-2014-38th-oricon-first-week-and-3000man-singles-milestone-2014-12-02',
  'akb-2014-38th-oricon-annual-ranking-2014-12-20',
  'akb-2014-kouhaku-rehearsal-heart-no-placard-only-2014-12-29',
  'akb-2014-kouhaku-heart-no-placard-performance-2014-12-31',
];
const reportPath = 'docs/research/akb-2014-38th-kibouteki-refrain-release-and-kouhaku-h199.md';
const memberRowIds = [
  ...['ikoma-rina','iriyama-anna','oshima-ryoka','owada-nana','kashiwagi-yuki','kato-rena','kawaei-rina','kawamoto-saya','kizaki-yuria','kojima-haruna','kojima-mako','kodama-haruka','sashihara-rino','shimazaki-haruka','shiroma-miru','takahashi-juri','takahashi-minami','tano-yuka','nakano-ikumi','matsui-jurina','minegishi-minami','miyazawa-sae','miyawaki-sakura','mukaichi-mion','muto-tomu','yamamoto-sayaka','yokoyama-yui'].map((slug) => `akb15-member-h199-38th-title-track-${slug}`),
  ...['maeda-atsuko','oshima-yuko','shinoda-mariko','itano-tomomi'].map((slug) => `akb15-member-h199-mv-alumni-center-${slug}`),
];
const h198Selection = events.find((row) => row.id === 'akb-2014-38th-single-double-center-and-selection-announced-2014-09-17');
const h197Placard = events.find((row) => row.id === 'akb-2014-kokoro-single-release-and-video-award-opening-2014-08-27');
const alreadyApplied = sourceIds.some((id) => sources.some((row) => row.id === id)) ||
  claimIds.some((id) => claims.some((row) => row.id === id)) ||
  eventIds.some((id) => events.some((row) => row.id === id)) ||
  memberRowIds.some((id) => memberEvents.some((row) => row.id === id)) ||
  matrix.rows.some((row) => row.id === 'H199');
if (alreadyApplied || !h198Selection || !h197Placard || matrix.counts.rows !== 199 || matrix.counts.checks !== 198 ||
    sources.length !== 1046 || claims.length !== 1049 || events.length !== 863 || memberEvents.length !== 3209 ||
    coverage.counts.known_verified_member_year_records !== 912 || coverage.counts.verified_member_year_denominator !== null ||
    !readFileSync(resolve(root, reportPath), 'utf8').includes('research-only')) {
  throw new Error('H199 apply guard failed: duplicate records, missing H197/H198 baseline, changed counts, or invalid chronology baseline.');
}

const source = (id, title, url, published_at, publication_date_status, source_level, observed_via, claimIdsForSource) => ({
  id, title, url, published_at, publication_date_status, retrieved_at: '2026-10-29', source_level,
  observed_via, content_sensitivity: 'public historical event, broadcast or product metadata',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: claimIdsForSource,
});
sources.push(
  source(sourceIds[0], 'AKB48官方 38th劇場盤抽選購買、握手與簽名會公告', 'https://www.akb48.co.jp/news/detail.php?c2=25&id=18239', null,
    'Official notice directly opened; page identifies the 38th theater-edition application and the 2014-10-16 opening time, but original publication date is not independently established in this retrieval.',
    'A_official_theater_edition_product_and_event_application_notice',
    'The official page lists the reserved-quantity theater edition, 952 yen plus tax, application opening, preselected or day-of member-nomination ticket choices, random photo, signing lottery and six scheduled event dates. Some events occur in 2015. A notice does not establish player eligibility, purchase, attendance, signing draw or current availability.', [claimIds[0]]),
  source(sourceIds[1], 'HKT48官方discography 38th《希望的リフレイン》各Type目錄', 'https://sp.hkt48.jp/qdiscography_detail?id=7', null,
    'Official catalog directly opened; page provides 2014-11-26 release metadata and product contents but no original publication timestamp.',
    'A_official_catalog_product_variants_and_track_rosters',
    'The official HKT48 catalog lists the 2014-11-26 release, Type A-D initial/regular products, theater edition, track and DVD contents, and a 32-name title-selection list. One name is garbled in the retrieved text rendering; exact spellings are cross-checked against the preexisting AKB/ORICON 38th selection source, and unresolved identities remain unmapped.', [claimIds[1]]),
  source(sourceIds[2], 'ORICON 2014-10-29《希望的リフレイン》MV與歷代Center接力報道', 'https://www.oricon.co.jp/news/2043865/full/', '2014-10-29T04:00:00+09:00',
    'Contemporaneous report directly opened and timestamped 2014-10-29 04:00 JST.',
    'B_contemporaneous_music_video_and_former_member_cameo_report',
    'ORICON reports that the MV was released on October 28, names former members 前田敦子／大島優子／篠田麻里子／板野友美, and describes the golden-microphone bag as a baton that represents center succession. This is media framing of the work, not evidence of audience consensus or a 2014 active-member appearance by alumni.', [claimIds[2]]),
  source(sourceIds[3], 'MANTANWEB 2014-12-02《希望的リフレイン》初週榜與AKB單曲總銷售', 'https://mantan-web.jp/article/20141201dog00m200076000c.html', '2014-12-02T04:00:00+09:00',
    'Contemporaneous article directly opened and timestamped 2014-12-02 04:00 JST.',
    'B_contemporaneous_ORICON_weekly_chart_and_group_catalog_sales_report',
    'MANTAN attributes to the ORICON weekly chart dated December 8 an opening week of about 1.13 million copies and first place, and reports the group single catalog total as about 31.111 million. The article reports charted copies, not unique purchasers or fans.', [claimIds[3]]),
  source(sourceIds[4], 'ORICON 2014年度音樂與影像排行榜', 'https://www.oricon.co.jp/special/47530/2/', '2014-12-20',
    'ORICON annual chart page directly opened; page date is 2014-12-20 and notes an update on 2014-12-25.',
    'B_contemporaneous_annual_chart_estimate',
    'The 2014 annual single chart lists 希望的リフレイン at rank 2 with estimated cumulative sales 1,156,706 and release date 2014-11-26. This is a year-chart estimate and is not the opening-week figure or a count of unique buyers.', [claimIds[4]]),
  source(sourceIds[5], 'ザテレビジョン 2014-12-30 AKB48紅白彩排及渡辺麻友發言', 'https://thetv.jp/news/detail/53939/', '2014-12-30T01:57:00+09:00',
    'Contemporaneous report directly opened and timestamped 2014-12-30 01:57 JST.',
    'B_contemporaneous_kouhaku_rehearsal_and_public_member_comment',
    'The article reports a December 29 rehearsal/press event and that the group would perform only 心のプラカード rather than the familiar medley. It attributes to Watanabe a public comment comparing the song’s perceived reach with 恋するフォーチュンクッキー and hoping it would spread later. This is her attributed remark, not a universal fan or audience view.', [claimIds[5]]),
  source(sourceIds[6], '日刊スポーツ 第65回NHK紅白歌合戦曲順アーカイブ', 'https://www.nikkansports.com/entertainment/kouhaku/2014/singer.html', null,
    'Historical program-order archive directly opened; no separate page publication date is shown.',
    'B_historical_broadcast_program_order_archive',
    'The page lists AKB48 in the second-half order as number 44 with 心のプラカード. The schedule archive identifies the program order but is paired with a contemporaneous post-broadcast ORICON report to establish that the song was performed.', [claimIds[6]]),
  source(sourceIds[7], 'ORICON 2014-12-31 AKB48紅白演出報道', 'https://www.oricon.co.jp/news/2046725/', '2014-12-31T22:54:00+09:00',
    'Contemporaneous post-performance report directly opened and timestamped 2014-12-31 22:54 JST.',
    'B_contemporaneous_kouhaku_performance_result_report',
    'ORICON reports that AKB48 performed 心のプラカード at the 65th NHK Kohaku and identifies Watanabe Mayu as center. This establishes the completed group stage but not whether a particular player watched it.', [claimIds[6], claimIds[7]]),
);

const claim = (id, text, source_ids, event_date, known_since, date_precision, verification_status, claim_type, module, review) => ({
  id, claim: text, source_ids, event_date, known_since, date_precision, verification_status, claim_type, module,
  sensitivity: 'public event, media, product or official schedule history',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', content_review_status: review,
});
claims.push(
  claim(claimIds[0], 'AKB48官方38th劇場盤頁列出預約數量限定商品，952円加稅，2014-10-16 18時開始申請。使用者可選預先指定成員的握手券（大簽名另作當日抽選且部分成員不適用）、當日指名券，或不附活動券的版本；公告列出2014-12-23幕張及2015年五個場次。這些是官方申請與預定規則，不表示玩家合資格、購買、中選、赴場或必定遇見指定成員。', [sourceIds[0]], '2014-10-16', '2014-10-16', 'Official notice gives application start at 18:00 on 2014-10-16; original notice publication date is not asserted.', 'official_theater_edition_notice_directly_opened', '2014_38TH_THEATER_EDITION_ACCESS_AND_SIGNING_DRAW', 'PRODUCT_ACCESS_AND_SCHEDULED_EVENTS', 'Keep the signing draw separate from the handshake ticket and preserve no-ticket/no-purchase options; do not infer member affection or player attendance.'),
  claim(claimIds[1], 'HKT48官方38th商品目錄列出2014-11-26發售的Type A至D、初回／通常版本與劇場盤，並列《希望的リフレイン》32人選拔、各盤c/w及DVD內容。Type D包括Team 8《制服の羽根》、Team 4歌曲及「こじ坂46」；Type C DVD列Team 8短片。官方頁原刊登日期未標，故不推定玩家在發售前已知完整收錄內容；網頁擷取中有一個姓名字形損壞，另有四名姓名目前未對應canonical identity，未造ID。', [sourceIds[1]], '2014-11-26', '2014-11-26', 'Official catalog identifies the release date but does not identify its original publication date.', 'official_hkt48_catalog_product_metadata_directly_opened', '2014_38TH_SINGLE_RELEASE_FORMATS_AND_TEAM8_CONTENT', 'PRODUCT_CONTENT_AND_SHARED_MEMBER_WORK', 'Keep selected appearance, product contents, player purchase and viewing separate; unresolved names remain names only.'),
  claim(claimIds[2], 'ORICON於2014-10-29報道《希望的リフレイン》MV前一日公開；作品讓前田敦子、大島優子、篠田麻里子、板野友美四位畢業成員客串，並以黃金麥克風手提袋接力呈現「Center継承」。這是報道對MV的描述與象徵解讀；四人是作品回顧出演，不是2014年AKB現役成員或對玩家的私人回應。', [sourceIds[2]], '2014-10-28', '2014-10-29', 'MV release is identified as October 28 in the contemporaneous report published October 29.', 'contemporaneous_ORICON_report_directly_opened', '2014_38TH_MV_FORMER_CENTER_RELAY', 'MUSIC_VIDEO_AND_HISTORICAL_ECHO', 'Attribute the interpretation to the MV/report and do not treat former members as current roster participants.'),
  claim(claimIds[3], 'MANTAN於2014-12-02報道ORICON 12月8日付週榜：《希望的リフレイン》初週約113萬枚、首次登場第1；並報AKB48單曲目錄累計約3,111.1萬枚。前者是單曲初週約數，後者是團體目錄合計口徑；均不等於獨立購買者、在場人數或粉絲人數。', [sourceIds[3]], '2014-11-30', '2014-12-02', 'The chart covers the week ending 2014-11-30 and was reported on 2014-12-02.', 'contemporaneous_MANTAN_report_of_ORICON_weekly_chart', '2014_38TH_OPENING_WEEK_AND_GROUP_SINGLE_TOTAL', 'CHART_AND_SALES_CONTEXT', 'Attribute figures to the report and separate copies from unique people or purchases.'),
  claim(claimIds[4], 'ORICON 2014年度單曲排行榜將《希望的リフレイン》列第2，推定累積銷量1,156,706枚、發售日2014-11-26。此為年榜窗口的估算，與MANTAN轉述的初週約113萬枚分開；不視作獨立買家數。', [sourceIds[4]], '2014-12-20', '2014-12-20', 'Annual chart page published 2014-12-20 with a noted 2014-12-25 update.', 'ORICON_annual_chart_directly_opened', '2014_38TH_ANNUAL_CHART_CONTEXT', 'ANNUAL_CHART_AND_YEAR_END_ECHO', 'Keep annual and weekly measures separate and do not convert sales into fan counts.'),
  claim(claimIds[5], '《ザテレビジョン》報道第65回紅白彩排於2014-12-29開始，並記AKB48只唱《心のプラカード》而非慣常組曲。渡辺麻友公開談及自己原以為會唱《恋するフォーチュンクッキー》，也希望《心のプラカード》日後更廣泛傳開；這是受訪者的個人公開說法，不概括全體成員或觀眾。', [sourceIds[5]], '2014-12-29', '2014-12-30', 'Rehearsal date is 2014-12-29; the article was published 2014-12-30.', 'contemporaneous_rehearsal_report_with_attributed_public_comment', '2014_KOUHAKU_REHEARSAL_AND_SONG_SELECTION', 'PUBLIC_MEMBER_COMMENT_AND_GROUP_MEDIA', 'Attribute the statement only to Watanabe; do not claim universal listener sentiment or private member feelings.'),
  claim(claimIds[6], '日刊スポーツ第65回紅白曲序頁把AKB48列於後半第44位、曲目《心のプラカード》；ORICON同日演出後報道確認AKB48已完成演唱並由渡辺麻友擔任Center。這是已發生的節目曲目與舞台紀錄，不證明特定玩家看過直播。', [sourceIds[6], sourceIds[7]], '2014-12-31', '2014-12-31T22:54:00+09:00', 'Program order is from the historical archive; completed performance is confirmed by ORICON at 22:54 JST.', 'historical_order_archive_and_post_performance_report', '2014_KOUHAKU_COMPLETED_GROUP_PERFORMANCE', 'BROADCAST_EVENT_AND_PLAYER_ACCESS', 'Do not infer player region, household reception or viewing.'),
  claim(claimIds[7], 'ORICON於2014-12-31 22:54報道AKB48在第65回紅白實際披露《心のプラカード》，由渡辺麻友擔任Center；該曲不是同年11月發行的《希望的リフレイン》。演出是固定世界事件，角色只可能因其地域、家庭、工作、選擇或後來回看而接觸。', [sourceIds[7]], '2014-12-31', '2014-12-31T22:54:00+09:00', 'Post-performance report timestamped 2014-12-31 22:54 JST.', 'contemporaneous_ORICON_post_performance_report_directly_opened', '2014_KOUHAKU_FIXED_SETLIST_AND_DEFERRED_RECOGNITION', 'GROUP_EVENT_AND_NONLINEAR_PLAYER_MEMORY', 'The song choice is fixed; access and personal memory are conditional and must not be assumed.'),
);

const event = (id, event_date, known_since, kind, source_ids_for_event, claim_ids_for_event, actual_attendance, playability, group_relation, related_event_ids, verification_status, scope_note, member_ids = [], member_names_ja = []) => ({
  id, generation: null, member_ids, member_names_ja, event_date, known_since, kind, source_ids: source_ids_for_event, claim_ids: claim_ids_for_event,
  actual_attendance, playability: `research_only; ${playability}`, group_relation, related_event_ids, verification_status, scope_note,
});
const selectedNames = ['生駒里奈','入山杏奈','大島涼花','大和田南那','柏木由紀','加藤玲奈','川栄李奈','川本紗矢','木﨑ゆりあ','小嶋陽菜','小嶋真子','兒玉遥','指原莉乃','島崎遥香','白間美瑠','須田亜香里','高橋朱里','高橋みなみ','田野優花','中野郁海','松井珠理奈','松井玲奈','峯岸みなみ','宮澤佐江','宮脇咲良','向井地美音','武藤十夢','森保まどか','山本彩','横山由依','渡辺麻友','渡辺美優紀'];
const memberByName = new Map(coverage.members.map((row) => [row.name_ja, row]));
const eventByMemberId = new Map();
for (const row of memberEvents) if (row.member_id && !eventByMemberId.has(row.member_id)) eventByMemberId.set(row.member_id, row);
const selectedRows = [];
for (const name of selectedNames) {
  const profile = memberByName.get(name);
  if (!profile?.id || profile.id.startsWith('akb-candidate:')) continue;
  const prior = eventByMemberId.get(profile.id);
  if (!prior) continue;
  const cohort = profile.cohort_labels?.[0] ?? prior.cohort;
  const generation = prior.generation ?? (typeof cohort === 'string' && /^\d+(?:\.\d+)?期$/.test(cohort) ? Number.parseFloat(cohort) : null);
  const sisterOnly = ['生駒里奈','指原莉乃','白間美瑠','須田亜香里','松井玲奈','森保まどか','山本彩','渡辺美優紀','宮澤佐江'].includes(name);
  const member_year_counted = !sisterOnly;
  selectedRows.push({
    id: `akb15-member-h199-38th-title-track-${name === '木﨑ゆりあ' ? 'kizaki-yuria' : name === '生駒里奈' ? 'ikoma-rina' : name === '入山杏奈' ? 'iriyama-anna' : name === '大島涼花' ? 'oshima-ryoka' : name === '大和田南那' ? 'owada-nana' : name === '柏木由紀' ? 'kashiwagi-yuki' : name === '加藤玲奈' ? 'kato-rena' : name === '川栄李奈' ? 'kawaei-rina' : name === '川本紗矢' ? 'kawamoto-saya' : name === '小嶋陽菜' ? 'kojima-haruna' : name === '小嶋真子' ? 'kojima-mako' : name === '兒玉遥' ? 'kodama-haruka' : name === '指原莉乃' ? 'sashihara-rino' : name === '島崎遥香' ? 'shimazaki-haruka' : name === '白間美瑠' ? 'shiroma-miru' : name === '高橋朱里' ? 'takahashi-juri' : name === '高橋みなみ' ? 'takahashi-minami' : name === '田野優花' ? 'tano-yuka' : name === '中野郁海' ? 'nakano-ikumi' : name === '松井珠理奈' ? 'matsui-jurina' : name === '松井玲奈' ? 'matsui-rena' : name === '峯岸みなみ' ? 'minegishi-minami' : name === '宮澤佐江' ? 'miyazawa-sae' : name === '宮脇咲良' ? 'miyawaki-sakura' : name === '向井地美音' ? 'mukaichi-mion' : name === '武藤十夢' ? 'muto-tomu' : name === '森保まどか' ? 'moriyasu-madoka' : name === '山本彩' ? 'yamamoto-sayaka' : name === '横山由依' ? 'yokoyama-yui' : 'watanabe-miyuki'}`,
    generation, cohort, member_id: profile.id, member_name_ja: name,
    event_date: '2014-11-26', announcement_date: '2014-11-26', known_since: '2014-11-26',
    kind: '2014_38th_single_title_track_and_release_shared_work', topic_group: '2014_38th_kibouteki_refrain_title_track_and_video',
    related_event_id: eventIds[2], related_event_ids: [h198Selection.id, eventIds[1], eventIds[2], eventIds[5], eventIds[6]],
    source_ids: [sourceIds[1]], claim_ids: [claimIds[1]],
    verification_status: 'official_product_catalog_names_the_32_member_title_track_lineup; shared_song_work; no individual_player_contact',
    content_sensitivity: 'public selection, group recording and officially catalogued work',
    member_year_counted,
    ...(member_year_counted ? {} : { member_year_count_reason: 'This sourced title-track role does not by itself establish an AKB48 member-year; retain the group work but do not count a sister-group-only, unconfirmed or provisional identity as a verified AKB year.' }),
    participation_role: 'Named in the official title-track lineup for AKB48’s 38th single; the song, MV and release are shared group work, not an individually invented highlight.',
    playability: 'research_only; no individual encounter, player purchase or personal response has been implemented',
    research_target_tier: 'historical_member_topic_reference_non_mandatory',
    date_precision: 'Official catalog gives the single release date 2014-11-26; initial product-page publication date is unknown.',
    scope_note: 'Preserve the member’s existing shared cohort and group affiliation metadata; title-track selection does not establish continuous membership, player access or private member-player contact.',
  });
}
const alumni = [
  ['maeda-atsuko','前田敦子'], ['oshima-yuko','大島優子'], ['shinoda-mariko','篠田麻里子'], ['itano-tomomi','板野友美'],
];
const alumniRows = alumni.map(([slug, name]) => {
  const prior = memberEvents.find((row) => row.member_name_ja === name && row.member_id);
  if (!prior) throw new Error(`H199 alumni canonical mapping missing for ${name}`);
  return {
    id: `akb15-member-h199-mv-alumni-center-${slug}`, generation: prior.generation, cohort: prior.cohort,
    member_id: prior.member_id, member_name_ja: name, event_date: '2014-10-28', announcement_date: '2014-10-29', known_since: '2014-10-29',
    kind: '2014_38th_mv_former_center_cameo_and_group_history_echo', topic_group: '2014_38th_mv_historical_center_relay_echo',
    related_event_id: eventIds[1], related_event_ids: [h198Selection.id, eventIds[1]], source_ids: [sourceIds[2]], claim_ids: [claimIds[2]],
    verification_status: 'ORICON contemporaneous report names former member cameo; this is an audiovisual historical echo, not current AKB activity.',
    content_sensitivity: 'public work appearance and historical group-role context', member_year_counted: false,
    member_year_count_reason: 'A documented cameo by an alumna in a music video does not make her an active AKB48 member in 2014.',
    participation_role: 'Named as a former member appearing in the music video’s historical center relay; no individual words or personal reaction are attributed.',
    playability: 'research_only; a player may recognize the cameo, learn the backstory later, or not watch the video',
    research_target_tier: 'historical_member_topic_reference_non_mandatory',
    date_precision: 'ORICON says the MV was released 2014-10-28 and reports the cameos on 2014-10-29.',
    scope_note: 'The four alumni appear in the work; they are not represented as current 2014 members or speaking to the player.',
  };
});
const mappedIds = selectedRows.map((row) => row.member_id);
events.push(
  event(eventIds[0], '2014-10-16', '2014-10-16', '38th_theater_edition_handshake_and_signing_lottery_routes', [sourceIds[0]], [claimIds[0]],
    'AKB48 official notice lists the application start, member-selection options, lottery signing condition and separate 2014/2015 event dates.',
    'a player may choose a specific member/date if budget, location and work or school leave time; another may decline, select the no-event product, or learn the rules after applications open.',
    'Product choice, travel time, a scheduled day off and a separate signing draw create different access gates; purchase does not guarantee a signature or a personal relationship.',
    [h198Selection.id, eventIds[2]], 'official_announcement_directly_opened; member-specific sign event remains lottery-based',
    'The page includes 2015 dates; event attendance, player eligibility, sales inventory, winning, and member availability are not inferred.'),
  event(eventIds[1], '2014-10-28', '2014-10-29', '38th_mv_golden_microphone_relay_with_former_centers', [sourceIds[2]], [claimIds[2]],
    'ORICON reports the public release of the music video and names four former center members appearing in its relay image.',
    'a longtime fan may recognize the former centers immediately; a newer fan may remember the golden microphones first and identify the history later; the player may also skip the clip.',
    'The music video turns historical recognition into a delayed memory branch while keeping the fixed cast and imagery unchanged.',
    [h198Selection.id, eventIds[2]], 'contemporaneous_ORICON_music_video_report',
    'The phrase “center succession” is the reported work framing; alumni cameos are not active 2014 membership, and no fan consensus is inferred.', mappedIds, selectedNames),
  event(eventIds[2], '2014-11-26', '2014-11-26', '38th_single_release_with_four_types_theater_edition_and_team8_content', [sourceIds[1]], [claimIds[1]],
    'The official product catalog lists the 32-person selection, Type A-D versions, theater edition and separate B-side/DVD content.',
    'a player may hear the title track in a shop or from a friend, choose one version, borrow a disc, follow the Team 8 B-side, or spend nothing and encounter the song later.',
    'One single can lead toward the center story, a Team 8 regional path, a group B-side or no extra route depending on what the character can access and chooses to notice.',
    [h198Selection.id, h197Placard.id, eventIds[1], eventIds[0], eventIds[3], eventIds[5], eventIds[6]], 'official_catalog_product_date_and_track_metadata',
    'The catalog’s original posting date is unknown; product ownership does not imply all versions or DVDs were accessed.' , mappedIds, selectedNames),
  event(eventIds[3], '2014-11-30', '2014-12-02', '38th_single_opening_week_and_group_catalog_milestone_reported', [sourceIds[3]], [claimIds[3]],
    'MANTAN reports the ORICON weekly result, about 1.13 million opening-week copies, and the reported group single-catalog total.',
    'a player may see a chart headline in a newspaper or store, be indifferent to rankings, or learn the figure later without buying a copy.',
    'Sales coverage can amplify a song into public conversation but cannot measure who bought it, who is a fan, or whether the player encountered the news.',
    [eventIds[2], eventIds[4]], 'contemporaneous_chart_report_attributed_to_ORICON',
    'Keep the weekly estimate and group catalog total distinct from the annual chart and do not convert copies into unique people.'),
  event(eventIds[4], '2014-12-20', '2014-12-20', '38th_single_2014_annual_chart_estimate', [sourceIds[4]], [claimIds[4]],
    'ORICON annual chart ranks the single second for the year and lists an estimated cumulative 1,156,706 copies.',
    'a player may remember the single as a late-year hit, focus on another song, or encounter the annual ranking only years later.',
    'The year-end chart is a later public echo with a different time window from the opening-week story.',
    [eventIds[2], eventIds[3], eventIds[5]], 'ORICON_annual_chart_directly_opened',
    'Use the reported year-chart measure and keep it separate from weekly sales, shipment figures and unique listeners.'),
  event(eventIds[5], '2014-12-29', '2014-12-30', '65th_kouhaku_rehearsal_selects_heart_no_placard_and_public_comment', [sourceIds[5]], [claimIds[5]],
    'A contemporaneous report covers the rehearsal/press event and attributes a comment on song reach to Watanabe Mayu.',
    'a player may follow red-white rehearsals, miss the press report during work, hear a family member discuss the selected song, or ignore the comparison.',
    'The rehearsal connects earlier group songs and a performer’s public perspective to a new year-end broadcast, without deciding how fans feel.',
    [h197Placard.id, eventIds[2], eventIds[4], eventIds[6]], 'contemporaneous_attributed_press_report',
    'Attribute the quoted viewpoint to Watanabe only; neither nationwide access nor a universal audience reaction is established.'),
  event(eventIds[6], '2014-12-31', '2014-12-31T22:54:00+09:00', '65th_kouhaku_akb48_completed_heart_no_placard_performance', [sourceIds[6], sourceIds[7]], [claimIds[6], claimIds[7]],
    'The historical program order and ORICON post-performance report record AKB48 performing 心のプラカード, with Watanabe Mayu at center, at position 44.',
    'a player can watch with family, catch a delayed report after a night shift, miss the broadcast, or remember that the year’s new single was not the red-white song.',
    'The year closes on a fixed song choice that can echo the earlier Heart no Placard period and create different memories for a new fan and a longtime fan.',
    [h197Placard.id, eventIds[2], eventIds[5]], 'historical_order_archive_plus_contemporaneous_post_performance_report',
    'The performance is fixed; individual reception, household access and actual viewing remain unknown.'),
);
const missingNames = ['生駒里奈','須田亜香里','松井玲奈','森保まどか'];
if (selectedRows.length !== 27 || selectedRows.some((row) => missingNames.includes(row.member_name_ja)) || selectedRows.some((row) => row.member_id === 'akb-candidate:g3-watanabe-mayu')) {
  throw new Error(`H199 title-track mapping guard failed; mapped=${selectedRows.length}. Expected only 27 canonical active-roster identities; no missing/provisional IDs.`);
}
memberEvents.push(...selectedRows, ...alumniRows);
matrix.rows.push({
  id: 'H199', subject: '2014年38th《希望的リフレイン》：商品／影像／選拔延後回響與紅白選曲', year_range: '2014',
  claim_ids: claimIds, claim_source: `${pack}/claims.json`,
  research_status: 'The official theater-edition notice distinguishes member selection, event dates and the separate signing lottery. The HKT48 official product catalog lists Type A-D/theater editions and the 32-member title lineup, though its retrieved text has one garbled glyph and its original posting date is unknown. ORICON records the 10/28 MV release, four alumnus cameos and reported “center succession” imagery; MANTAN gives the approximate weekly chart and group catalog total, while ORICON annual ranking has a separate estimate. Contemporary rehearsal reporting attributes song-reach comments to Watanabe; the completed Kohaku performance used 心のプラカード, not 希望的リフレイン. Twenty-seven mapped title-track members share one topic, four former centers are retrospective cameos and are not 2014 active members, four unmapped names receive no IDs, and Watanabe Mayu stays a provisional identity.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Preserve distinct product and activity routes; distinguish selected membership, product access, member-specific handshake application and signing lottery. Attribute “center succession” to the MV/media frame, keep four former members as retrospective cameos, and do not equate chart copies with people. Preserve the weekly and annual sales windows. Red-white actually performs 心のプラカード, not 希望的リフレイン; do not infer player viewing. Keep unresolved names unlinked and Watanabe Mayu provisional. Research-only; runtime, save and replay remain unchanged.',
  evidence: [...sourceIds.map((id) => `${pack}/sources.json#${id}`), ...claimIds.map((id) => `${pack}/claims.json#${id}`),
    ...eventIds.map((id) => `${pack}/events.json#${id}`), ...memberRowIds.map((id) => `${pack}/member-events.json#${id}`)],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds eight sources, eight claims, seven group events and thirty-one sourced member-work rows. Twenty-seven are mapped members sharing a title-track topic; four are former-member MV cameos and are explicitly uncounted. The four names without canonical mappings and the provisional Watanabe Mayu candidate are not assigned IDs. Chronology builder determines whether any previously verified member-year topic count changes; no roster interval is inferred.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, memberEvents);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ added_sources: 8, added_claims: 8, added_events: 7, added_member_rows: selectedRows.length + alumniRows.length, selected_mapped_rows: selectedRows.length, alumni_rows: alumniRows.length, missing_names_left_unmapped: missingNames, sources: sources.length, claims: claims.length, events: events.length, member_rows: memberEvents.length, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks }, null, 2));
