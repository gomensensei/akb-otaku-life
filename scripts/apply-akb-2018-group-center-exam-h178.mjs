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
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const historyMatrix = read('config/qa/history-interaction-matrix.json');

const ids = {
  sOpening: 'AKB15-S926', sRules: 'AKB15-S927', sCorrection: 'AKB15-S928', sStreamNotice: 'AKB15-S929',
  sResultsMedia: 'AKB15-S930', sGeneralResults: 'AKB15-S931', sDiscography: 'AKB15-S932', sMvRelease: 'AKB15-S933',
  cRules: 'AKB15-C927', cCorrection: 'AKB15-C928', cStream: 'AKB15-C929', cResults: 'AKB15-C930',
  cGeneral: 'AKB15-C931', cSong: 'AKB15-C932', cMv: 'AKB15-C933',
};
const eventIds = {
  exam: 'akb-2018-group-center-test-exam',
  memberResults: 'akb-2018-group-center-test-member-results',
  generalResults: 'akb-2018-group-center-test-general-results',
  mv: 'akb-2018-kimi-wa-boku-no-kaze-mv-release',
  song: 'akb-2018-kimi-wa-boku-no-kaze-single-release',
};
const expectedMembers = [
  '向井地美音', '岩立沙穂', '柏木由紀', '福岡聖菜', '横山由依', '佐々木優佳里', '川本紗矢', '小田えりな', '入山杏奈',
];
const plannedStreamMembers = ['岩立沙穂', '川本紗矢', '込山榛香', '田北香世子', '中西智代梨', '樋渡結依', '福岡聖菜', '向井地美音'];
const identities = new Map(stagedMembers.map((member) => [member.name_ja, member]));
for (const name of [...expectedMembers, ...plannedStreamMembers]) {
  if (!identities.has(name)) throw new Error(`Missing existing canonical member identity: ${name}`);
}

const sourceRows = [
  {
    id: ids.sOpening,
    title: 'AKB48官方：AKB48グループセンター試験先行受付及活動規則',
    url: 'https://www.akb48.co.jp/news/detailpage/18891941',
    published_at: '2018-02-18',
    publication_date_status: 'Official notice dated 2018-02-18; old detail page may not currently resolve directly.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_exam_format_eligibility_initial_registration_and_venue_notice_indexed',
    observed_via: 'Official 2018-02-18 notice and indexed page content specify the Mar 10 exam; 90-minute mark-sheet multiple-choice exam with listening; elementary school or older eligibility; 7,500 yen fee; Tokyo, Aichi, Osaka/Hyogo, Fukuoka, Niigata and Hiroshima areas; venue lottery registration; and members sitting with fans in the same venue except overseas members who sit locally. It does not establish a particular applicant’s eligibility, success, attendance, travel access, or overseas-fan route.',
    content_sensitivity: 'public event rules and access conditions; player-specific qualification and actions unknown',
    rights_status: 'metadata_and_limited_paraphrase_only; no test questions or page artwork mirrored',
    claims: [ids.cRules],
  },
  {
    id: ids.sRules,
    title: 'AKB48官方：センター試験一般特別受付、出題類別與考場容量',
    url: 'https://www.akb48.co.jp/news/detailpage/19089341',
    published_at: '2018-02-27',
    publication_date_status: 'Official notice dated 2018-02-27; directly opened in this research turn.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_late_application_rules_venue_access_and_exam_topics_directly_opened',
    observed_via: 'Directly opened the official notice. It lists 11 broad exam areas, public practice questions, the Feb 28–Mar 2 general-special registration window and lottery rather than first-come selection, up to three venue preferences, a 7,500 yen fee, and six regional areas. It states that the late special round had no remaining registration at NSGスクエア and ワークピア広島; it does not establish that all earlier application windows were full. It says パストラル長岡 and TKP名古屋栄カンファレンスセンター were inaccessible to wheelchair users under that notice, and warns that overseas members sit locally apart from fans. No overseas fan application eligibility is established.',
    content_sensitivity: 'public event rules and venue accessibility notice; no individual participation inferred',
    rights_status: 'metadata_and_limited_paraphrase_only; no full article or practice questions mirrored',
    claims: [ids.cRules],
  },
  {
    id: ids.sCorrection,
    title: 'AKB48官方：2018-03-10グループセンター試験模範解答訂正',
    url: 'https://www.akb48.co.jp/news/detailpage/19331393',
    published_at: '2018-03-10',
    publication_date_status: 'Official notice dated 2018-03-10; indexed notice text was available, while direct URL returned 404 during a later open attempt.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_answer_correction_notice_indexed_content_direct_url_temporarily_unavailable',
    observed_via: 'The official notice states that question 23 on p.38 had its model answer corrected from ① to ③ after the exam. The test material was delivered on 2018-03-01; 佐藤詩識 was introduced at the 2018-03-04 handshake event; on 2018-03-10 there were two pairs of current members with the same name reading, 横山由依／横山結衣 and 佐藤栞／佐藤詩識. The notice explains this chronology as the reason for the answer correction. Do not frame it as member fault, deception, or a general fan reaction.',
    content_sensitivity: 'public correction notice and member names; no private behavior inferred',
    rights_status: 'metadata_and_limited_paraphrase_only; no test paper or full question copied',
    claims: [ids.cCorrection],
  },
  {
    id: ids.sStreamNotice,
    title: 'AKB48官方：2018-03-15センター試験成員結果發表SHOWROOM預告',
    url: 'https://www.akb48.co.jp/news/detailpage/19398921',
    published_at: '2018-03-13',
    publication_date_status: 'Official notice dated 2018-03-13; indexed content available; detail URL may return 404.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_scheduled_result_stream_and_scheduled_member_list_indexed_content',
    observed_via: 'The official notice scheduled a 45-minute SHOWROOM member-results announcement at 21:00 on Mar 15 and named eight planned AKB48 guests: 岩立沙穂, 川本紗矢, 込山榛香, 田北香世子, 中西智代梨, 樋渡結依, 福岡聖菜 and 向井地美音. It invited viewers to predict the top result. This is a planned appearance notice, not proof all eight appeared or a record of individual attendance.',
    content_sensitivity: 'public planned broadcast and member list; actual appearance status not inferred',
    rights_status: 'metadata_and_limited_paraphrase_only; no broadcast footage mirrored',
    claims: [ids.cStream],
  },
  {
    id: ids.sResultsMedia,
    title: '日刊スポーツ：2018 AKB48グループセンター試験成績與特別選拔結果',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/201803150000839.html',
    published_at: '2018-03-15',
    publication_date_status: 'Contemporaneous result report dated 2018-03-15 22:29.',
    retrieved_at: '2026-10-28',
    source_level: 'B_contemporaneous_media_member_scores_and_top16_result_report',
    observed_via: 'Contemporaneous report states that 成員成績 were announced in SHOWROOM; 向井地美音 ranked first with 157/200, 岩立沙穂 and 柏木由紀 tied for second with 135, and the highest 16 formed a special selection to sing the later track. The official discography independently confirms the song lineup and 向井地美音 as center. This report also gives a member-taker count, but totals across reports use differing scopes; no total is imported. No viewer, player, or complete broadcast attendance is inferred.',
    content_sensitivity: 'public member results and scores; no general test-taker or fan data copied',
    rights_status: 'metadata_and_limited_paraphrase_only; no article text or images mirrored',
    claims: [ids.cResults],
  },
  {
    id: ids.sGeneralResults,
    title: 'AKB48 Official Blog：センター試験一般受験者結果公開通知',
    url: 'https://ameblo.jp/akihabara48/entry-12361550499.html',
    published_at: '2018-03-19',
    publication_date_status: 'Official AKB48 blog entry dated 2018-03-19 08:35; directly opened.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_general_participant_results_publication_and_email_notice_directly_opened',
    observed_via: 'The official blog says results for general test takers were posted on the special site and that emails would be sent after 19:00 to addresses registered with the AKB48 Group Ticket Center. The result page contains user identifiers/handles and scores; this research stores none of them.',
    content_sensitivity: 'public process notice; private participant ranking data deliberately excluded',
    rights_status: 'metadata_and_limited_paraphrase_only; no user results or identities mirrored',
    claims: [ids.cGeneral],
  },
  {
    id: ids.sDiscography,
    title: 'AKB48官方唱片目錄：52nd Single「Teacher Teacher」Type A及「君は僕の風」歌唱成員',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/?media_id=377&po=2',
    published_at: '2018-05-30',
    publication_date_status: 'Official discography metadata gives the release date as 2018-05-30; page directly opened/search indexed.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_discography_track_release_and_named_vocal_lineup',
    observed_via: 'The official discography lists 2018-05-30 as the release date of AKB48 52nd Single “Teacher Teacher”, names “君は僕の風” as the AKB48 Group Center Examination selection song, gives all 16 vocal members and identifies 向井地美音 as center. The lineup establishes named work association, not recording attendance or any fan’s purchase/viewing.',
    content_sensitivity: 'public release metadata and named group work; no private member interaction inferred',
    rights_status: 'metadata_and_limited_paraphrase_only; no audio, lyrics, artwork or video mirrored',
    claims: [ids.cSong],
  },
  {
    id: ids.sMvRelease,
    title: 'AKB48官方：2018-05-13「Teacher Teacher」c/w歌曲MV公開',
    url: 'https://www.akb48.co.jp/news/detailpage/22513809',
    published_at: '2018-05-13',
    publication_date_status: 'Official notice dated 2018-05-13; indexed full summary available.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_music_video_release_announcement_indexed_content',
    observed_via: 'The official notice says the coupling-song music videos, including Center Exam selection “君は僕の風”, were made public on May 13 ahead of the May 30 single release. It also records individual exceptions for three other team songs; this batch does not import those unrelated lineups. Publication does not establish that a fictional player had platform access or viewed the video.',
    content_sensitivity: 'public media-release notice; no viewing or regional platform access inferred',
    rights_status: 'metadata_and_limited_paraphrase_only; no music, video, lyrics, or artwork mirrored',
    claims: [ids.cMv],
  },
];

function upsert(rows, row, key, label) {
  const matches = rows.map((item, index) => ({ item, index })).filter(({ item }) => item[key] === row[key]);
  if (matches.length > 1) throw new Error(`Duplicate ${label}: ${row[key]}`);
  if (!matches.length) rows.push(row);
  else rows[matches[0].index] = row;
}
const unique = (values) => [...new Set(values)];
for (const source of sourceRows) upsert(sources, source, 'id', 'source');

const claimRows = [
  {
    id: ids.cRules,
    claim: 'AKB48官方2018年先行及一般受付公告將センター試験列為90分鐘、110題、200分滿分的選擇題答題卡考試並含聆聽題，資格為小學生以上、報名費7,500円，考區分佈在東京、愛知、大阪・兵庫、福岡、新潟及廣島。受理為限時申請後抽選而非先到先得，可填最多三個會場志願；後期特別受付時NSGスクエア及ワークピア広島已滿額。官方對長岡與名古屋栄兩個會場列有輪椅入場限制；這些規則不能推出任何個別玩家中選、到場、可負擔旅費或海外粉絲具報考資格。',
    source_ids: [ids.sOpening, ids.sRules], event_date: '2018-02-18/2018-03-10', known_since: '2018-02-18',
    date_precision: 'Official application notices dated Feb 18 and Feb 27; test date Mar 10; late special-round capacity is not projected backward to earlier rounds.',
    verification_status: 'verified_official_exam_rules_fee_regions_accessibility_and_limited_late_round_capacity',
    claim_type: 'AKB48_GROUP_CENTER_EXAM_FORMAT_REGISTRATION_REGIONS_AND_ACCESS', module: 'GROUP_EVENTS_AND_FAN_ACCESS_RULES', sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Keep eligibility, application, lottery, physical travel and attendance separate; no overseas fan access or individual participation inferred.',
  },
  {
    id: ids.cCorrection,
    claim: 'AKB48官方2018-03-10訂正公告說明，問23答案由①改為③：試卷於3月1日交付時，佐藤詩識尚未在3月4日握手會首次披露；考試當日現役成員已有横山由依／横山結衣和佐藤栞／佐藤詩識兩組同讀音姓名。這是主辦方按成員公開披露時間修正模範答案的說明，不是成員犯錯、出題故意欺騙或所有考生的共同反應。',
    source_ids: [ids.sCorrection], event_date: '2018-03-10', known_since: '2018-03-10',
    date_precision: 'Official correction notice dated and test held on 2018-03-10; notice identifies question-material delivery on Mar 1 and disclosure on Mar 4.',
    verification_status: 'verified_official_model_answer_correction_and_member_disclosure_chronology',
    claim_type: 'CENTER_EXAM_ANSWER_CORRECTION_AFTER_NEW_MEMBER_INTRODUCTION', module: 'GROUP_EVENTS_AND_CHANGING_MEMBER_KNOWLEDGE', sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'No full test question copied; do not assign blame or universal fan response.',
  },
  {
    id: ids.cStream,
    claim: 'AKB48官方2018-03-13公告預告於3月15日21:00至21:45（予定）在SHOWROOM公布成員成績，並列出八名預定出演的AKB48成員。這是時間與預定名單，不單獨證明每位成員實際出席；直播觀看亦須有玩家當時的媒體渠道與時間條件。',
    source_ids: [ids.sStreamNotice], event_date: '2018-03-15', known_since: '2018-03-13',
    date_precision: 'Official notice dated Mar 13 with a planned Mar 15 broadcast window.',
    verification_status: 'verified_official_scheduled_result_broadcast_and_planned_members_only',
    claim_type: 'CENTER_EXAM_MEMBER_RESULTS_SHOW_SCHEDULE', module: 'GROUP_EVENTS_AND_MEDIA_ACCESS', sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Planned cast is stored separately from verified attendance; no fan access or viewing inferred.',
  },
  {
    id: ids.cResults,
    claim: '日刊スポーツ於2018-03-15同期報導成員成績公開，列向井地美音157/200第1、岩立沙穂與柏木由紀135分並列第2，並稱成績前16名構成特別選拔。官方唱片資料另核實該特別選拔以「君は僕の風」發行並由向井地美音擔任Center。不同報導對考生總量口徑不一，本批不採用總人數；不推定玩家收看、到場或成員對玩家的私人回應。',
    source_ids: [ids.sResultsMedia, ids.sDiscography], event_date: '2018-03-15', known_since: '2018-03-15',
    date_precision: 'Contemporaneous results report dated Mar 15; official discography corroborates later track lineup and center.',
    verification_status: 'verified_contemporaneous_member_results_cross_checked_against_official_release_lineup',
    claim_type: 'CENTER_EXAM_MEMBER_RESULTS_TOP16_AND_MUKAICHI_CENTER', module: 'GROUP_EVENTS_AND_PUBLIC_MEMBER_WORK', sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Exact scores are attributed to contemporary media; group result is not a fan poll or proof of member-viewer interaction.',
  },
  {
    id: ids.cGeneral,
    claim: 'AKB48官方Blog於2018-03-19表示一般受験者結果已上載特設網站，並於當晚19時後寄到Ticket Center登記電郵。結果頁上的受験番号、暱稱及分數屬一般個人資料範圍，本研究不複製任何考生識別或成績。',
    source_ids: [ids.sGeneralResults], event_date: '2018-03-19', known_since: '2018-03-19',
    date_precision: 'Official blog announcement dated 2018-03-19.',
    verification_status: 'verified_official_general_results_publication_route_without_participant_data',
    claim_type: 'CENTER_EXAM_GENERAL_PARTICIPANT_RESULTS_PUBLICATION', module: 'GROUP_EVENTS_AND_PRIVACY', sensitivity: 'privacy_minimized', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'No IDs, handles, personal scores, or user stories copied from the results page.',
  },
  {
    id: ids.cSong,
    claim: 'AKB48官方唱片資料列《Teacher Teacher》於2018-05-30發行，並把「君は僕の風」標為AKB48グループセンター試験選抜歌曲，列出16名歌唱成員及向井地美音Center；本批在成員軸只建立其中九名AKB48 canonical身份的共用題材，Team 8及ドラフト1期仍各自沿用既有cohort欄位。歌曲名單證明公開作品關聯，不代表玩家購買、看過MV或成員親自錄音時在場。',
    source_ids: [ids.sDiscography, ids.sResultsMedia], event_date: '2018-05-30', known_since: '2018-05-30',
    date_precision: 'Official discography lists the 2018-05-30 release date and final vocal lineup.',
    verification_status: 'verified_official_release_member_lineup_and_center_with_contemporaneous_result_context',
    claim_type: 'KIMI_WA_BOKU_NO_KAZE_CENTER_EXAM_SELECTION_RELEASE', module: 'GROUP_EVENTS_AND_PUBLIC_MEMBER_WORK', sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Sixteen-person song lineup stays group-wide; only nine existing AKB48 identities receive member event rows.',
  },
  {
    id: ids.cMv,
    claim: 'AKB48官方於2018-05-13公告，包含センター試験選抜「君は僕の風」在內的《Teacher Teacher》c/w音樂影片於單曲發售前公開。公開不證明個別玩家在其居住地有平台存取或實際觀看。',
    source_ids: [ids.sMvRelease], event_date: '2018-05-13', known_since: '2018-05-13',
    date_precision: 'Official MV announcement dated 2018-05-13; physical single release followed on May 30.',
    verification_status: 'verified_official_pre_release_music_video_announcement',
    claim_type: 'KIMI_WA_BOKU_NO_KAZE_MV_PRE_RELEASE_PUBLICATION', module: 'GROUP_EVENTS_AND_MEDIA_ACCESS', sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'No audiovisual content copied; regional availability and player exposure remain unverified.',
  },
];
for (const claim of claimRows) upsert(claims, claim, 'id', 'claim');

const selected = expectedMembers.map((name) => identities.get(name));
const scheduled = plannedStreamMembers.map((name) => identities.get(name));
const selectedIds = selected.map((member) => member.id);
const selectedNames = selected.map((member) => member.name_ja);
const scheduledIds = scheduled.map((member) => member.id);
const scheduledNames = scheduled.map((member) => member.name_ja);
const selectedByName = new Map(selected.map((member) => [member.name_ja, member]));

const groupEventRows = [
  {
    id: eventIds.exam, generation: null, playability: 'research_only',
    group_relation: '2018年AKB48グループセンター試験於3月10日舉行，是涵蓋劇場、歌曲、成員、媒體等知識的粉絲測驗。正式考試要先符合規則、申請抽選並衡量考區／交通／費用；考生可自願略過、只做公開練習或從朋友處聽聞。考試當日的官方答案訂正源於3月1日印製與3月4日新研究生披露之間的時間差。',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2018-03-10', known_since: '2018-02-18', kind: 'group_center_exam_held_and_model_answer_corrected',
    source_ids: [ids.sOpening, ids.sRules, ids.sCorrection], claim_ids: [ids.cRules, ids.cCorrection],
    verification_status: 'Official application notices establish format, regions and participation rules; official correction notice establishes the answer-key change. No complete actual member attendance roster is available in this batch.',
    actual_attendance: 'The event took place on the stated date; fans and members were planned in shared Japanese venues, while listed overseas members sat locally apart from fans. No player attendance or complete member attendance list is inferred.',
    scope_note: 'Six Japanese regional areas are not 47 prefectures; the late application round had two named full venues. Model age, application, lottery, money, transport, shift, care, accessibility and media exposure as separate conditions. Keep all encounter branches research-only.',
    related_event_ids: [eventIds.memberResults, eventIds.generalResults, eventIds.mv, eventIds.song],
  },
  {
    id: eventIds.memberResults, generation: null, playability: 'research_only',
    group_relation: '3月15日成員成績公布，向井地美音為首名並由前16名組成特別選拔。官方公告曾預告SHOWROOM公布並列八位預定出演者；同期報道確認結果發布。成績是一項群體考試結果，不是粉絲投票選Center。',
    member_ids: selectedIds, member_names_ja: selectedNames, scheduled_member_ids: scheduledIds, scheduled_member_names_ja: scheduledNames,
    event_date: '2018-03-15', known_since: '2018-03-13', kind: 'group_center_exam_member_results_and_top16_selection',
    source_ids: [ids.sStreamNotice, ids.sResultsMedia, ids.sDiscography], claim_ids: [ids.cStream, ids.cResults, ids.cSong],
    verification_status: 'Official notice provides a planned stream and eight scheduled members; contemporaneous media reports actual result ranks; official discography confirms the resulting selection song and center.',
    actual_attendance: 'Member IDs/names here describe the reported top-result group, not venue attendance. The official eight-person broadcast list remains scheduled-only; actual individual appearance is not asserted.',
    scope_note: 'Nine existing AKB48 identities among the cross-group selection are attached; the full group-wide selection has 16 members. Scores are sourced to contemporaneous media. No complete candidate-count denominator, player viewing, or member-to-player contact is inferred.',
    related_event_ids: [eventIds.exam, eventIds.generalResults, eventIds.mv, eventIds.song],
  },
  {
    id: eventIds.generalResults, generation: null, playability: 'research_only',
    group_relation: '一般受験者結果於3月19日上載特設頁並安排寄送登記電郵。玩家可查看自己的虛構結果、與朋友談題目、只看公開內容或略過；原資料中的真實考生編號、暱稱與分數不匯入本遊戲研究庫。',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2018-03-19', known_since: '2018-03-19', kind: 'group_center_exam_general_results_publication',
    source_ids: [ids.sGeneralResults], claim_ids: [ids.cGeneral],
    verification_status: 'Official blog confirms general results site publication and ticket-center registered-email notice; individual user rows deliberately excluded.',
    actual_attendance: 'Not an attendance event; no real-world participants or private result rows are stored.',
    scope_note: 'The ability to search or receive results requires a player’s own modeled participation and contact route; do not copy original examinee identifiers.',
    related_event_ids: [eventIds.exam, eventIds.memberResults],
  },
  {
    id: eventIds.mv, generation: null, playability: 'research_only',
    group_relation: '5月13日「君は僕の風」MV在《Teacher Teacher》發售前公開。玩家可能從成員結果、歌曲推薦、朋友或之後回看接觸；亦可能因地區媒體平台或個人興趣而錯過。',
    member_ids: selectedIds, member_names_ja: selectedNames, scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2018-05-13', known_since: '2018-05-13', kind: 'center_exam_selection_song_music_video_release',
    source_ids: [ids.sMvRelease, ids.sDiscography], claim_ids: [ids.cMv, ids.cSong],
    verification_status: 'Official May 13 announcement and official discography establish the selected song and pre-release MV timing.',
    actual_attendance: 'A released music video is not a live-attendance event; no player viewing or complete on-camera member presence is inferred from this metadata.',
    scope_note: 'The nine member names represent existing AKB48 identities in the group selection. Do not copy video, lyrics, images or assume overseas platform availability.',
    related_event_ids: [eventIds.memberResults, eventIds.song],
  },
  {
    id: eventIds.song, generation: null, playability: 'research_only',
    group_relation: '《Teacher Teacher》於5月30日發行，「君は僕の風」作為センター試験選拔曲收錄，連接3月成績公布與5月MV先行公開。玩家可以只聽歌、知道考試結果、到發售時才首次接觸，或完全沒有這段記憶。',
    member_ids: selectedIds, member_names_ja: selectedNames, scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2018-05-30', known_since: '2018-05-30', kind: 'center_exam_selection_song_single_release',
    source_ids: [ids.sDiscography], claim_ids: [ids.cSong],
    verification_status: 'Official AKB48 discography gives release date, song assignment, full 16-person lineup and 向井地美音 as center.',
    actual_attendance: 'This is a recorded release and lineup, not evidence of a member’s recording-session attendance or any player’s purchase.',
    scope_note: 'Member IDs cover only nine canonical AKB48 identities, preserving the cross-group 16-person selection and existing cohort paths. A release date does not imply player purchase or access.',
    related_event_ids: [eventIds.exam, eventIds.memberResults, eventIds.mv],
  },
];
for (const event of groupEventRows) upsert(events, event, 'id', 'group event');

function addDatePresence(member, sourceId, name) {
  const date = '2018-05-30';
  const presence = {
    valid_from: null, valid_to: null, activity_presence_at: date,
    interval_type: 'official discography names this member in the released AKB48 Group Center Examination selection song; dated work-association evidence only, not recording-session attendance or continuous membership',
    source_ids: [sourceId], verification_status: 'Official release lineup identifies this member as a vocalist in the dated selection-song release; no continuous membership interval inferred.',
    scope: 'The official song lineup supports a date-specific release/work association only; it does not establish formal accession/departure dates or physical attendance.',
  };
  member.membership_intervals_verified = (member.membership_intervals_verified ?? []).filter((item) => !(item.activity_presence_at === date && (item.source_ids ?? []).includes(sourceId)));
  member.membership_intervals_verified.push(presence);
  member.membership_years_verified = unique([...(member.membership_years_verified ?? []), 2018]).sort((a, b) => a - b);
  member.source_ids = unique([...(member.source_ids ?? []), sourceId]);
  const path = (member.cohort_memberships ?? []).find((item) => item.cohort_label === member.cohort);
  if (path) {
    path.membership_intervals_verified = (path.membership_intervals_verified ?? []).filter((item) => !(item.activity_presence_at === date && (item.source_ids ?? []).includes(sourceId)));
    path.membership_intervals_verified.push(presence);
    path.membership_years_verified = unique([...(path.membership_years_verified ?? []), 2018]).sort((a, b) => a - b);
    path.source_ids = unique([...(path.source_ids ?? []), sourceId]);
  }
  const marker = `H178 ${name} 2018-05-30 release-lineup date slice only; no continuous interval inferred`;
  if (!(member.verification_status ?? '').includes(marker)) member.verification_status = `${member.verification_status ?? ''}${member.verification_status ? '; ' : ''}${marker}`;
}

const memberRows = selected.map((member) => {
  addDatePresence(member, ids.sDiscography, member.name_ja);
  return {
    id: `akb15-member-h178-center-exam-song-${member.id.split(':')[1]}`,
    generation: null,
    cohort: member.cohort,
    member_id: member.id,
    member_name_ja: member.name_ja,
    event_date: '2018-05-30',
    known_since: '2018-05-30',
    kind: 'center_exam_selection_song_named_on_official_single_release',
    topic_group: 'akb_group_2018_center_exam_top16_song_public_release',
    related_event_id: eventIds.song,
    source_ids: [ids.sDiscography, ids.sResultsMedia],
    claim_ids: [ids.cResults, ids.cSong],
    verification_status: 'Official discography names this AKB48 identity in the 16-person “君は僕の風” center-examination selection song; contemporary result reporting confirms the selection came from top test scores.',
    content_sensitivity: 'public group work association; no private member reaction or fan relationship inferred',
    member_year_counted: true,
    research_target_tier: 'One shared group exam-selection song topic; per-cohort event targets are non-mandatory and no individual highlight is invented.',
    participation_role: 'Named in the official vocal lineup of the released group song; no recording-session, MV-on-camera or broadcast attendance is inferred.',
    playability: 'research_only; no player exposure, purchase, viewing, exam entry or personal contact inferred',
    date_precision: 'Official discography lists the 2018-05-30 release; result context is reported by contemporaneous media.',
    scope_note: `Shared 16-person group selection topic; this row covers one of nine existing AKB48 identities. Canonical cohort “${member.cohort}” is preserved; no numbered generation is assigned to Team 8 or the Draft cohort.`,
  };
});
for (const row of memberRows) upsert(memberEvents, row, 'id', 'member event');

const matrixRow = {
  id: 'H178',
  subject: '2018 AKB48グループセンター試験：報考、答案訂正、成績、歌曲與媒體後續',
  year_range: '2018',
  claim_ids: Object.values(ids).filter((id) => id.startsWith('AKB15-C')),
  claim_source: `${pack}/claims.json`,
  research_status: 'Official sources establish exam rules, six Japanese areas, access limits, answer correction, planned results stream, result publication, and the later MV and single. Contemporary media supplies the member result ranking; nine AKB48 identities are joined to the official track lineup. Detailed play paths remain design-only.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Distinguish the knowledge exam from a member-center election. Model advance exposure, application window, ticket lottery, 7,500 yen fee, student eligibility, local venue, travel, shift/care time, accessibility and broadcast access as separate conditions. Keep the March 1 print / March 4 member introduction / March 10 correction chronology factual and non-blaming. Keep scheduled broadcast guests separate from confirmed results and attendance. Link Mar 15 member results, Mar 19 general-results publication, May 13 MV and May 30 song release; no player participation is presumed. Allow practice-only, friend discussion, no application, missed result, delayed song exposure and full opt-out. Do not ingest examinee IDs/handles/scores; no member-to-player private dialogue or spending-as-affection. Member rows share one topic across nine canonical AKB48 identities; preserve 柏木由紀’s 3期, 小田えりな’s チーム8, and 川本紗矢’s ドラフト1期 paths. All content remains research-only pending runtime integration and actual replay testing.',
  evidence: [
    ...sourceRows.map((row) => `${pack}/sources.json#${row.id}`),
    ...claimRows.map((row) => `${pack}/claims.json#${row.id}`),
    ...groupEventRows.map((row) => `${pack}/events.json#${row.id}`),
    ...memberRows.map((row) => `${pack}/member-events.json#${row.id}`),
    'docs/research/akb-2018-group-center-exam-h178.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Source research and linked player-life design only. Exam eligibility, exposure, travel and outcomes have not been implemented or played through; full roster/person-year denominator remains unknown.',
};
upsert(historyMatrix.rows, matrixRow, 'id', 'history matrix row');
historyMatrix.rows.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'fully_verified_contract').length;

for (const [path, value] of [
  [`${pack}/sources.json`, sources], [`${pack}/claims.json`, claims], [`${pack}/events.json`, events],
  [`${pack}/member-events.json`, memberEvents], ['data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers],
  ['config/qa/history-interaction-matrix.json', historyMatrix],
]) write(path, value);

console.log(JSON.stringify({
  batch: 'H178', sourceRows: sourceRows.length, claimRows: claimRows.length, groupEventRows: groupEventRows.length,
  memberEventRows: memberRows.length, affectedMembers: memberRows.map((row) => ({ name: row.member_name_ja, cohort: row.cohort })),
  sourceCount: sources.length, claimCount: claims.length, groupEventCount: events.length, memberEventCount: memberEvents.length,
  historyMatrixRows: historyMatrix.counts.rows, idempotentKeys: [...Object.values(ids), ...Object.values(eventIds)],
}, null, 2));
