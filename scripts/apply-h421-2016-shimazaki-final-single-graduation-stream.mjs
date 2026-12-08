import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const paths = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  coverage: chronology + 'member-year-coverage.json', summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs', inventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md',
  readme: 'README.md', progress: 'PROGRESS.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', tasks: 'TASKS.md',
};
const reportPath = 'docs/research/akb-2016-shimazaki-final-single-graduation-stream-h421.md';
const h415ReportPath = 'docs/research/akb-2016-janken-kobe-bracket-and-fan-access-h415.md';
const backupDir = 'output/r15/backups/H421-2026-11-17-preapply';
const identity = 'akb-person:952eeb36702b';
const jankenId = 'akb-2016-janken-kobe-tournament-result';
const miniLiveId = 'akb-2016-janken-kobe-preshow-mini-live';
const newEventIds = [
  'akb-2016-shimazaki-graduation-announcement',
  'akb-2016-46th-hai-tension-release',
  'akb-2016-shimazaki-graduation-theatre-performance',
  'akb-2016-shimazaki-graduation-stream-outage-and-catchup',
];
const sourceIds = Array.from({ length: 9 }, (_, i) => `AKB15-S${1677 + i}`);
const claimIds = Array.from({ length: 6 }, (_, i) => `AKB15-C${1708 + i}`);
const getText = (path) => readFileSync(resolve(root, path), 'utf8');
const getJson = (path) => JSON.parse(getText(path));
const putText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const putJson = (path, value) => putText(path, JSON.stringify(value, null, 2) + '\n');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const replaceOnce = (text, before, after, message) => {
  need(text.includes(before), message);
  return text.replace(before, after);
};

const sources = getJson(paths.sources), claims = getJson(paths.claims), events = getJson(paths.events), members = getJson(paths.members);
const coverage = getJson(paths.coverage), summary = getJson(paths.summary), matrix = getJson(paths.matrix);
need(sources.length === 1674 && claims.length === 1707 && events.length === 1262 && members.length === 4428
  && coverage.counts.source_member_event_candidate_rows === 4428
  && coverage.counts.known_verified_member_year_records === 1070 && coverage.counts.verified_member_year_denominator === null
  && summary.latest_research_batch === 'H420' && summary.latest_batch_runtime_changed === false
  && matrix.counts.rows === 408 && matrix.counts.checks === 407 && matrix.counts.gap === 390,
'Expected the H420 corpus baseline; refusing to apply H421 to a changed corpus.');
need(!matrix.rows.some((x) => x.id === 'H421') && newEventIds.every((id) => !events.some((x) => x.id === id))
  && sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id))
  && !existsSync(resolve(root, reportPath)) && !existsSync(resolve(root, backupDir)),
'H421 artifact, IDs or backup folder already exists; refusing duplicate import or overwrite.');
need(events.some((x) => x.id === jankenId) && events.some((x) => x.id === miniLiveId), 'Expected H415 Kobe Janken event records to enrich, not duplicate.');
need(!members.some((x) => x.member_id === identity && x.topic_group === 'akb_2016_shimazaki_final_center_single')
  && !members.some((x) => x.member_id === identity && x.topic_group === 'akb_2016_shimazaki_departure_and_graduation'),
'Shimazaki H421 topic rows already exist; refusing duplicate member candidates.');

const sourceObjects = [
  {
    id: sourceIds[0], title: 'AKB48官方：島崎遥香宣布畢業及最後握手會／劇場公演安排',
    url: 'https://www.akb48.co.jp/news/detailpage/8010775', published_at: '2016-10-03',
    publication_date_status: 'Official date displayed on the directly opened page.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_official_full_notice', source_level: 'A_official_departure_announcement_and_scheduled_last_activities',
    observed_via: 'The official notice states that 島崎遥香 announced her AKB48 graduation at the Baitoru CM press event. It announces Dec 24 as her final scheduled handshake participation and Dec 26 as the planned AKB48 Theatre graduation performance. This notice is a plan at announcement time, not proof the handshake or later show occurred.',
    content_sensitivity: 'public_career_announcement_and_scheduled_event', rights_status: 'Metadata and paraphrase only; no image or full article copied.', claims: [claimIds[0]],
  },
  {
    id: sourceIds[1], title: 'AKB48 Official Blog：島崎遥香不參加神戶猜拳大會的公告',
    url: 'https://ameblo.jp/akihabara48/entry-12207365916.html', published_at: '2016-10-07',
    publication_date_status: 'The directly opened official blog body omits its timestamp; the official search result dates the notice 2016-10-07.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_official_blog_content_date_crosschecked_in_search_index', source_level: 'A_official_event_withdrawal_reason_and_departure_schedule',
    observed_via: 'The official blog says 島崎遥香 would graduate from AKB48 on Dec 31 and was withdrawing from the Oct 10 Kobe Janken event because it would be difficult to work as a member of the Janken-selected unit. It does not attribute her withdrawal to illness or an undisclosed private reason.',
    content_sensitivity: 'public_career_schedule_and_event_withdrawal', rights_status: 'Metadata and paraphrase only; no full blog text copied.', claims: [claimIds[1]],
  },
  {
    id: sourceIds[2], title: '日刊スポーツ：島崎遥香Center的新曲「ハイテンション」於猜拳大會初披露',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/1722568.html', published_at: '2016-10-10T20:19:00+09:00',
    publication_date_status: 'Article timestamp is 2016-10-10 20:19 JST; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_contemporaneous_first_performance_report', source_level: 'B_contemporaneous_song_and_event_report',
    observed_via: 'The report says the then-upcoming 46th single 「ハイテンション」, with 島崎遥香 as center, was first performed at the Oct 10 Kobe Janken event, was due for release Nov 16 and was her final single. It attributes the theme 「ノレよ、日本。」 to the song and reports that she did not take part in the tournament because a Janken-unit commitment would be difficult before her planned graduation.',
    content_sensitivity: 'public_song_promotion_and_group_schedule', rights_status: 'Metadata and paraphrase only; no article text, photo or audio copied.', claims: [claimIds[2]],
  },
  {
    id: sourceIds[3], title: 'AKB48官方唱片目錄：46th Single「ハイテンション」Type B',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/media_id-315/po-4/', published_at: null,
    publication_date_status: 'Official product page has no displayed publication timestamp; it directly lists the release date as 2016-11-16.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_official_discography_product_page', source_level: 'A_official_release_date_and_track_metadata',
    observed_via: 'The official product page identifies the release as the 46th single 「ハイテンション」, dated Nov 16, 2016, and lists 「Better」 among the tracks. The product page labels the song as associated with 島崎遥香’s graduation; ORICON independently identifies it as her graduation song. This one Type B page does not enumerate every edition or all performer credits.',
    content_sensitivity: 'public_discography_metadata', rights_status: 'Metadata and paraphrase only; no cover art, track audio or full lyrics copied.', claims: [claimIds[3]],
  },
  {
    id: sourceIds[4], title: 'AKB48官方：島崎遥香卒業公演的DMM及ニコ生直播安排',
    url: 'https://www.akb48.co.jp/news/detailpage/9686244', published_at: '2016-12-20',
    publication_date_status: 'Official date displayed on the directly opened page.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_official_stream_plan', source_level: 'A_official_live_and_retro_broadcast_schedule',
    observed_via: 'The official notice announces a planned live feed of the Dec 26 graduation performance on DMM AKB48 LIVE!! ON DEMAND and full coverage on Niconico. It also schedules a Niconico retrospective of Shimazaki’s 2011–2015 birthday performances from Dec 25 until the graduation show begins. These are announced access routes; they do not establish an individual player’s access, viewing, account or region.',
    content_sensitivity: 'public_broadcast_plan_and_archive_schedule', rights_status: 'Metadata and paraphrase only; no streams copied.', claims: [claimIds[5]],
  },
  {
    id: sourceIds[5], title: 'AKB48 Official Blog／DMM：12月26日服務故障、復舊及島崎遥香公演補償公告',
    url: 'https://ameblo.jp/akihabara48/entry-12232267995.html', published_at: '2016-12-26',
    publication_date_status: 'The directly opened notice dates the incident to Dec 26 and signs the notice as DMM.com; the exact post timestamp is not shown in its body.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_official_service_incident_and_restore_notice', source_level: 'A_official_platform_incident_and_affected_show_remedy',
    observed_via: 'The DMM notice says a service-wide failure began at about 16:30, service was restored around 22:30, and users affected by the Dec 26 島崎遥香 graduation-show LIVE purchase were eligible for a full single-purchase refund or a seven-day extension for the monthly plan. It lists PC download from 23:00 and PC/mobile streaming from 24:00 for the archive. The service notice does not identify individual viewers or prove every user’s exact playback state.',
    content_sensitivity: 'public_service_incident_and_customer_remedy', rights_status: 'Metadata and paraphrase only; no personal account or full notice copied.', claims: [claimIds[5]],
  },
  {
    id: sourceIds[6], title: 'AKB48官方：島崎遥香卒業公演DMM配信與30日回看告示',
    url: 'https://www.akb48.co.jp/news/detailpage/9816659', published_at: '2016-12-26',
    publication_date_status: 'Official date displayed on the directly opened page.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_official_same_day_archive_listing', source_level: 'A_official_stream_and_archive_listing',
    observed_via: 'The official page lists the graduation show for DMM live distribution and same-day archive, with a 30-day limited availability window. The actual platform outage and adjusted availability are separately recorded from the DMM service notice; this scheduled listing is not treated as proof the live stream succeeded.',
    content_sensitivity: 'public_stream_and_replay_schedule_metadata', rights_status: 'Metadata and paraphrase only; no stream downloaded or copied.', claims: [claimIds[5]],
  },
  {
    id: sourceIds[7], title: 'ORICON：島崎遥香AKB48劇場卒業公演及び當晚報道',
    url: 'https://www.oricon.co.jp/news/2083657/full/', published_at: '2016-12-26T21:07:00+09:00',
    publication_date_status: 'Article timestamp is 2016-12-26 21:07 JST; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_same_night_graduation_performance_report_and_setlist', source_level: 'B_contemporaneous_reporter_account_and_published_setlist',
    observed_via: 'ORICON reports that the Dec 26 graduation performance took place at AKB48 Theatre, began after 18:30, and included the first performance of 「Better」, a nine-generation group performance and a setlist built around songs associated with Shimazaki’s center roles. The article also says the show coincided with the final 『SMAP×SMAP』 broadcast and reports Shimazaki saying she had recorded that programme. Its reported thanks to DMM/Niconico viewers is retained as the article’s account, not proof DMM’s live feed was available during the separate documented outage.',
    content_sensitivity: 'public_performance_report_and_attributed_public_statement', rights_status: 'Metadata and paraphrase only; no photo, full article or song lyric copied.', claims: [claimIds[4], claimIds[5]],
  },
  {
    id: sourceIds[8], title: 'MANTANWEB：島崎遥香卒業公演的完成報道',
    url: 'https://mantan-web.jp/article/20161226dog00m200045000c.html', published_at: '2016-12-26T21:24:00+09:00',
    publication_date_status: 'Article timestamp is 2016-12-26 21:24 JST; directly opened.', retrieved_at: '2026-11-17',
    retrieval_status: 'directly_opened_same_night_cross_report', source_level: 'B_contemporaneous_cross_report_of_performance',
    observed_via: 'MANTANWEB independently confirms the Dec 26 AKB48 Theatre graduation performance, the 「Better」 song and a reported response from fans at that venue. It is used as a completion cross-check, not a count of everyone who attended or a universal fan reaction.',
    content_sensitivity: 'public_event_report_and_single_venue_observation', rights_status: 'Metadata and paraphrase only; no images or article text copied.', claims: [claimIds[4]],
  },
];

const claimObjects = [
  {
    id: claimIds[0], claim: 'AKB48官方於2016-10-03記錄島崎遥香在新CM記者會宣布畢業，並把12月24日列為最後握手會參加安排、12月26日列為劇場畢業公演計劃。此為公告當刻的未來安排；本主張不單靠10月公告判定兩場之後已完成。',
    source_ids: [sourceIds[0]], event_date: '2016-10-03/2016-12-26', known_since: '2016-10-03', date_precision: 'announcement day plus two scheduled dates',
    verification_status: 'verified_official_announcement; future activities are scheduled_only at announcement time',
    scope: 'Graduation announcement and planned last public activity dates only; no player awareness, ticket ownership, handshake attendance or later completion is inferred.', valid_from: null, valid_to: null,
  },
  {
    id: claimIds[1], claim: 'AKB48 Official Blog於10月7日說明，島崎遥香預定12月31日從AKB48畢業，因難以承擔「じゃんけん選抜」後續活動而退出10月10日神戶大會。這補充日刊スポーツ只報「臨近辭退」而未列原因的缺口；原因限於官方所述的工作安排，不推測健康或私人原因。',
    source_ids: [sourceIds[1]], event_date: '2016-10-07/2016-10-10', known_since: '2016-10-07', date_precision: 'official notice date cross-checked by search index; event date is Oct 10',
    verification_status: 'official_blog_content_directly_opened; notice date shown by official search index; explains public schedule only',
    scope: 'Keep 99 announced entrants and 98 reported participants distinct; the official notice explains the withdrawal but does not disclose private or medical details.', valid_from: null, valid_to: null,
  },
  {
    id: claimIds[2], claim: '日刊スポーツ記錄「ハイテンション」由島崎遥香擔任Center，於2016-10-10神戶猜拳大會首次披露，預定11月16日發行，並稱之為她最後一張單曲。報道把「ノレよ、日本。」列為歌曲主題；這是報道對歌曲的描述，不是玩家必然接觸或社會普遍反應。',
    source_ids: [sourceIds[2]], event_date: '2016-10-10', known_since: '2016-10-10', date_precision: 'day; contemporaneous article timestamped 20:19 JST',
    verification_status: 'verified_by_contemporaneous_report; release date cross-checks official discography',
    scope: 'The first-performance fact belongs to the already indexed Janken pre-show route; do not duplicate the Janken tournament or assume individual player attendance.', valid_from: null, valid_to: null,
  },
  {
    id: claimIds[3], claim: 'AKB48官方唱片目錄將「ハイテンション」列為46th單曲，發行日為2016-11-16，並列入「Better」曲目；同期ORICON把「Better」稱為島崎遥香的畢業歌曲。只記產品頁與同期報道可支持的作品資訊，不據此推定玩家購買、特定版本抽選或成員對玩家的私人情感。',
    source_ids: [sourceIds[3], sourceIds[7]], event_date: '2016-11-16', known_since: '2016-10-10', date_precision: 'official product release date; song introduction reported Oct 10',
    verification_status: 'official_discography_release_and_track_metadata_crosschecked_by_contemporaneous_press',
    scope: 'One official Type B product page is not a complete edition catalogue or full performer roster. The title-track Center credit is additionally sourced to Nikkansports.', valid_from: null, valid_to: null,
  },
  {
    id: claimIds[4], claim: 'ORICON及MANTANWEB均報道島崎遥香於2016-12-26在AKB48劇場完成畢業公演；ORICON記錄演出在18:30後開始、演唱「Better」並列出多首過往Center曲，亦記錄9期生合唱及與『SMAP×SMAP』最終回撞時。媒體對同場粉絲聲援／本人台上說話只作有來源的單場報道，不外推成全體粉絲感受。',
    source_ids: [sourceIds[7], sourceIds[8]], event_date: '2016-12-26', known_since: '2016-12-26', date_precision: 'same-night contemporaneous reports; time stated as after 18:30',
    verification_status: 'completed_event_crosschecked_by_two_same_night_reports; scene and remarks are attributed',
    scope: 'Completed theatre performance is established; player attendance, stream viewing, full local reach and audience-wide response are not.', valid_from: null, valid_to: null,
  },
  {
    id: claimIds[5], claim: 'AKB48於12月20日公告DMM及ニコ生直播與前一日回看島崎遥香2011–2015生誕祭；12月26日DMM官方通知記錄16:30左右服務全體故障、約22:30復舊，受影響的島崎遙香公演單場直播購買可全額退款、月額方案可延長7日，PC下載23:00及PC／手機串流24:00起上線。官方12月26日配信頁仍標30日回看，故事件應分開呈現原定直播、DMM故障補償與事後檔案入口。DMM通知暗示受影響直播未能如期交付；個別玩家是否連線成功、ニコ生實際播放／地區可及性仍未核實。',
    source_ids: [sourceIds[4], sourceIds[5], sourceIds[6]], event_date: '2016-12-20/2016-12-26', known_since: '2016-12-20', date_precision: 'official plan on Dec 20; service incident and restoration times reported Dec 26',
    verification_status: 'official_plan_and_direct_service_notice; affected_live_delivery_failure_is_a_bounded_inference_from_refund_remedy, not user-level playback proof',
    scope: 'The DMM outage does not cancel the separately announced Niconico route. Do not equate the official planned DMM live feed with a successful player stream; retain same-day/time-shift catch-up as distinct media paths.', valid_from: null, valid_to: null,
  },
];

const eventsToAdd = [
  {
    id: newEventIds[0], generation: 0, member_ids: [identity], member_names_ja: ['島崎遥香'], event_date: '2016-10-03', known_since: '2016-10-03',
    kind: 'official_graduation_announcement_with_last_handshake_and_theatre_dates', title: '10月的告別公告：最後握手會與劇場公演仍在前方',
    source_ids: [sourceIds[0], sourceIds[1]], claim_ids: [claimIds[0], claimIds[1]],
    announcement: { public_announcement_date: '2016-10-03', group_activity_end_announced: '2016-12-31', last_handshake_scheduled: '2016-12-24', theatre_graduation_scheduled: '2016-12-26', status_at_announcement: 'announcement_and_future_schedule; not completion proof' },
    verification_status: 'Official announcement and Oct 7 blog identify the public departure schedule; planned events are kept separate from completed Dec 26 performance.',
    actual_attendance: 'No player attendance, ticket ownership or last-handshake completion inferred.',
    playability: 'research_only; entry point may be news, a friend, a song announcement, or delayed archive; a player may also ignore or decline the farewell arc',
    related_event_ids: [jankenId, 'akb-2016-yume-kouhaku-final-48-selection'],
    scope_note: 'A dated public transition, not proof that every fan saw the announcement. Dec 31 is the announced group activity boundary; this record does not invent an active interval across every day of 2016.',
  },
  {
    id: newEventIds[1], generation: 0, member_ids: [identity], member_names_ja: ['島崎遥香'], event_date: '2016-11-16', known_since: '2016-10-10',
    kind: '46th_single_release_and_final_center_arc', title: '最後のCenter單曲：46th「ハイテンション」發行',
    source_ids: [sourceIds[2], sourceIds[3]], claim_ids: [claimIds[2], claimIds[3]],
    release: { single_number: 46, title_ja: 'ハイテンション', release_date: '2016-11-16', center_name_ja: '島崎遥香', designated_final_single_by_contemporaneous_report: true, first_performance_date: '2016-10-10', first_performance_event_id: miniLiveId, track_note: 'Official Type B lists 「Better」; ORICON later identifies it as the graduation song.' },
    access: { purchase_required_for_player_awareness: false, edition_and_handshake_eligibility_fully_researched: false, free_or_no_purchase_route: 'Research candidate: encounter via the already indexed Janken preview, TV/radio/peer discussion, or later retrospective; actual access is not established by product metadata.' },
    verification_status: 'Official discography confirms date and Type B tracks; Nikkansports dates the first performance and reports Center/final-single status.',
    actual_attendance: 'Release is fixed historical metadata; no player purchase, listening, handshake application or media exposure is inferred.',
    playability: 'research_only; interest can accumulate by repeated free or paid exposure, but purchase is optional and no spend guarantees member attention or affection',
    related_event_ids: [miniLiveId, newEventIds[0], newEventIds[2], newEventIds[3]],
    scope_note: 'Keep the pre-show first performance, release-day work, graduation-show performance and the two song identities distinct. Do not overwrite Janken’s winner or imply the player saw all editions.',
  },
  {
    id: newEventIds[2], generation: 0, member_ids: [identity], member_names_ja: ['島崎遥香'], event_date: '2016-12-26', known_since: '2016-12-26',
    kind: 'completed_theatre_graduation_performance_with_same_night_media_conflict', title: '12月26日：AKB48劇場的告別公演與同晚節目選擇',
    source_ids: [sourceIds[7], sourceIds[8]], claim_ids: [claimIds[4]],
    performance: { venue: 'AKB48劇場', start_time_reported: 'after 18:30 JST', status: 'completed', closing_song_ja: 'Better', first_live_performance_of_closing_song: true, reported_ninth_generation_group_song: 'RIVER / 走れペンギン / Better', other_center_songs_in_opening_run: ['永遠プレッシャー', 'さよならクロール', '僕たちは戦わない', 'ハイテンション'], media_conflict: 'Theatre show overlapped with the final 『SMAP×SMAP』 broadcast; ORICON reports Shimazaki said she had recorded the TV programme.' },
    verification_status: 'Two same-night reports establish the performance; setlist, attributed statement and one-venue response remain attributed to the respective reports.',
    actual_attendance: 'Completed show established; physical attendance, any player stream, viewership totals and universal reaction unknown.',
    playability: 'research_only; plausible alternatives include applying for a theatre place, using an available live stream, watching another family programme, recording one, catching up later, or skipping without a penalty',
    related_event_ids: [newEventIds[0], newEventIds[1], newEventIds[3], 'akb-2016-yume-kouhaku-live-rank-reveal'],
    scope_note: 'ORICON mentions DMM and Niconico viewers, while DMM’s official service notice records an outage affecting the AKB show’s live-purchase remedy. Preserve the reporting tension; do not claim DMM live succeeded for those viewers.',
  },
  {
    id: newEventIds[3], generation: 0, member_ids: [identity], member_names_ja: ['島崎遥香'], event_date: '2016-12-20/2016-12-26', known_since: '2016-12-20',
    kind: 'announced_live_access_platform_outage_and_delayed_archive_route', title: '想看的直播遇上平台故障：ニコ生與延後回看',
    source_ids: [sourceIds[4], sourceIds[5], sourceIds[6]], claim_ids: [claimIds[5]],
    media_access: { planned_platforms: ['DMM AKB48 LIVE!! ON DEMAND', 'ニコニコ生放送'], prior_birthday_retro_window: '2016-12-25 until graduation show begins; 2011–2015 birthdays', dmm_service_failure_reported_at: '2016-12-26T16:30+09:00', dmm_service_restored_reported_at: '2016-12-26T22:30+09:00', dmm_live_delivery_status: 'affected by a service-wide failure; customer-remedy notice names this AKB show; individual playback outcome unknown', archive_routes: { pc_download: '2016-12-26T23:00+09:00', pc_streaming_and_mobile: '2016-12-27T00:00+09:00', stated_window_days: 30 }, remedy: { single_live_purchase: 'full refund', monthly_plan: 'seven-day extension' }, niconico_delivery: 'separately announced route; exact regional availability and each viewer outcome not verified' },
    verification_status: 'Official planned broadcast, incident/restoration notice and show-level archive listing; outage impact on this show is sourced to DMM remedy, while player-level outcomes remain unknown.',
    actual_attendance: 'No player account, payment, stream success, recovery timing or archive viewing inferred.',
    playability: 'research_only; a shift worker or overseas fan may miss the scheduled show, switch platform if already available to them, read next-day reports, or use the later archive while respecting work, family and cost constraints',
    related_event_ids: [newEventIds[2], newEventIds[0]],
    scope_note: 'A disrupted digital route creates a genuine delayed-entry branch without making spending, 24-hour viewing or health sacrifice a success condition. The announced Niconico and affected DMM routes stay separate.',
  },
];

const shimazakiCandidates = [
  {
    id: 'akb15-member-h421-shimazaki-haruka-final-center-single-2016', generation: 9, cohort: '9期', member_id: identity, member_name_ja: '島崎遥香',
    event_date: '2016-11-16', announcement_date: '2016-10-10', known_since: '2016-10-10', kind: 'final_center_single_public_work_candidate',
    topic_group: 'akb_2016_shimazaki_final_center_single', related_event_id: newEventIds[1], related_event_ids: [newEventIds[1], miniLiveId, newEventIds[0]],
    source_ids: [sourceIds[2], sourceIds[3]], claim_ids: [claimIds[2], claimIds[3]],
    verification_status: 'Source-named Center and final-single report crosschecked with official release date and track metadata; no uninterrupted 2016 membership span inferred.',
    content_sensitivity: 'public_song_work_and_career_metadata', member_year_counted: false,
    member_year_count_reason: 'No verified continuous 2016 member-year interval exists in the shared chronology; keep this as a dated public-work candidate only.',
    participation_role: '島崎遥香 was identified by the contemporary report as center of the final single 「ハイテンション」; official discography lists the release.',
    research_target_tier: 'historical_member_topic_reference_non_mandatory',
    playability: 'research_only; no player exposure, purchase, listening, vote, event attendance or member response is implemented',
    date_precision: 'official release date 2016-11-16; first performance reported on 2016-10-10',
    scope_note: 'One shared-work topic candidate. The source does not prove that an individual player heard the song or that any edition guarantees a private interaction.',
  },
  {
    id: 'akb15-member-h421-shimazaki-haruka-departure-graduation-2016', generation: 9, cohort: '9期', member_id: identity, member_name_ja: '島崎遥香',
    event_date: '2016-12-26', announcement_date: '2016-10-03', known_since: '2016-10-03', kind: 'departure_announcement_janken_withdrawal_and_completed_theatre_graduation_candidate',
    topic_group: 'akb_2016_shimazaki_departure_and_graduation', related_event_id: newEventIds[2], related_event_ids: [newEventIds[0], newEventIds[2], newEventIds[3], jankenId, 'akb-2016-yume-kouhaku-live-rank-reveal'],
    source_ids: [sourceIds[0], sourceIds[1], sourceIds[7], sourceIds[8]], claim_ids: [claimIds[0], claimIds[1], claimIds[4]],
    verification_status: 'Officially announced scheduled farewell dates; later same-night press confirms the theatre performance. The Janken withdrawal reason is public schedule only.',
    content_sensitivity: 'public_departure_and_group_performance_metadata; no private motive inferred', member_year_counted: false,
    member_year_count_reason: 'No verified continuous 2016 member-year interval exists; dated announcement and performance do not by themselves create a full-year denominator row.',
    participation_role: 'Named subject of the Oct 3 graduation announcement and Dec 26 completed theatre performance; date-scoped candidate only.',
    research_target_tier: 'historical_member_topic_reference_non_mandatory',
    playability: 'research_only; the same farewell can be noticed early, found through a friend, joined only through a report years later, declined, or not encountered',
    date_precision: 'announcement dated 2016-10-03; completion reported 2016-12-26; announced group activity end 2016-12-31',
    scope_note: 'The planned Dec 24 last handshake remains planned-only in this record. No player ticket, presence, stream, private relationship or continuous member interval is inferred.',
  },
];

const report = `# H421｜島崎遥香的最後Center、畢業公演與直播中斷

**狀態：research-only。** 這是一條以公開事件串起的成員年度題材，不是玩家必經的傳記腳本；未接入runtime、存檔、replay，凍結v0.11未改。

## 研究焦點與去重

本批把「最後單曲—退出猜拳選拔—劇場告別—直播平台故障與回看」作成相連但可分離的歷史入口。2016年10月10日神戶猜拳大會與賽前迷你Live已由H415研究；本批只補上官方說明島崎遥香退演的排程原因，並用同期日刊スポーツ確認「ハイテンション」首次披露，不另建第二場猜拳或再計一次勝者。2016年12月31日紅白選拔與直播揭榜則由H418保存，本稿只把10月公告的離隊時點連回既有節點。

本批新增9來源、6主張、4群體事件、2具名成員公開工作候選、1列矩陣；更新H415已有猜拳賽事與迷你Live事件，並在H415研究稿加入來源補充。新增身份、人年、日期presence均0。兩個成員候選都標記 \`member_year_counted:false\`，因已知年表沒有可核實的2016連續人年區間；不把公告、作品或單場演出擴成全年在籍證明。

## 先有告別公告，後有最後單曲

AKB48官方於10月3日記錄島崎遥香在Baitoru新CM記者會宣布畢業，將12月24日列作最後握手會參加安排、12月26日列作劇場畢業公演計劃。這些日期在公告時仍是未來行程；其中握手會是否本人實際完成，本批沒有找到足以確認的演後記錄，不寫成已出席。官方10月7日博客再說她預定12月31日離開團體，並解釋她退出10月10日神戶猜拳大會的原因是之後難以承擔「じゃんけん選抜」的活動安排。這補充了H415日刊體育只說臨近退演、未說原因的空白；不推測健康或私人理由。[AKB48官方畢業公告](https://www.akb48.co.jp/news/detailpage/8010775)；[AKB48 Official Blog猜拳休演通知](https://ameblo.jp/akihabara48/entry-12207365916.html)；[H415日刊體育賽後報道](https://www.nikkansports.com/entertainment/akb48/news/1722751.html)

日刊スポーツ確認「ハイテンション」由島崎遙香擔任Center，10月10日在神戶猜拳大會首次披露，11月16日發行，並稱為她最後的單曲；官方唱片目錄核實46th編號、發行日期及Type B曲目包含「Better」。ORICON其後把「Better」稱作她的畢業歌曲。事件線的戲劇性來自同一首作品既是高能量舞台的開場，也是冬季告別曲目的參照；這只是作品與日期的連接，不代表所有聽眾都讀出同一種情緒。[日刊スポーツ首次披露報道](https://www.nikkansports.com/entertainment/akb48/news/1722568.html)；[AKB48官方唱片目錄](https://www.akb48.co.jp/about/discography/detail_cd/media_id-315/po-4/)；[ORICON卒業公演報道](https://www.oricon.co.jp/news/2083657/full/)

## 12月26日不是人人同一個告別入口

ORICON與MANTANWEB均確認畢業公演當晚在AKB48劇場完成。ORICON記錄公演18:30後開始、演唱「Better」、一段9期生共同演出，以及首段連唱島崎曾擔任Center的歌曲；同晚正好撞上『SMAP×SMAP』最終回，ORICON轉述她說自己把節目錄下來。這形成一個有史實根據、但不鎖定粉絲身份的玩家抉擇：有人下班後看公演報道，有人和家人守著SMAP節目，有人選一個直播、把另一個錄起來，也有人隔天才補新聞；玩家可不關注其中任何一項。

需要保留一個來源張力：AKB48於12月20日宣布DMM與ニコ生雙平台直播；ORICON當晚轉述台上向DMM／ニコ生觀眾致謝。但DMM的官方公告記錄服務於16:30左右發生全體故障、約22:30復舊，並對島崎公演的單場LIVE購買者安排退款、對當時月額會員延長七日；這表示原定DMM直播路線確實受事故影響。故不把ORICON轉述擴大為「DMM直播一定成功」；該報道中的措辭保留為同期報道，逐個帳戶的實際播放狀況仍未知。官方同日配信頁列原定30日回看，DMM復舊通知列PC下載23:00、PC串流及手機24:00開始；回看是不同於原定直播的補看入口。[AKB48官方直播預告](https://www.akb48.co.jp/news/detailpage/9686244)；[DMM／AKB Official Blog服務事故與復舊](https://ameblo.jp/akihabara48/entry-12232267995.html)；[AKB48官方同日配信／回看頁](https://www.akb48.co.jp/news/detailpage/9816659)；[MANTANWEB同期交叉報道](https://mantan-web.jp/article/20161226dog00m200045000c.html)

## 可改寫成的人生遭遇（尚未接入玩法）

### 秋季：知道她要離開，但自己當月未必能去

觸發前提可以是玩家已聽過一首AKB歌曲、有人分享CM消息、常看新聞，或根本沒有接觸。看見公告後，玩家可以：

- 已持有相關握手會資格／券並在日本附近：把12月班表、旅費和家庭安排攤開評估；是否真正到場仍取決於當時規則和個人條件，這批未補完握手券詳規。
- 身處海外、當值、考試季或照顧家人：留低新聞剪報／連結、聽單曲、看後來報道，或只知道「有位成員要畢業」。不會把未能出席寫成粉絲不足。
- 對單曲不感興趣或不想追畢業題材：略過，將注意力放回另一首歌、同學生活、工作或其他興趣；日後仍可由回顧入場。

### 10月：最後Center歌曲在一場本來屬於猜拳賽事的Live出現

H415已保存神戶場館、賽事抽選、預定99人與事後報道98人的口徑。現在可追加一個「本來只是來看淘汰賽，開場卻先遇上新歌」的可選遭遇：已到場者看現場，居家者只從新聞得知，輪班者在交更休息看到標題，或完全無感。玩家可能先記住旋律、先注意到Center、把推し換成另一位、或日後從單曲回想起自己錯過的表演；不靠消費額增加成員私人好感。

### 12月：同一晚有兩個螢幕和一個不聽話的平台

若玩家先前選過DMM直播，故障可令原計劃中斷；在所在地和帳戶可用的前提下，可改走已宣布的ニコ生入口，亦可放下手機陪家人看SMAP×SMAP、錄下其中一邊、翌日等報道，或等待DMM復舊後看存檔。是否兩個平台都能用、夜班或手機數據是否足夠、家庭是否同意看不同節目，須由角色生活狀態和另有的地域服務來源決定，不能因事件本身假設。凌晨回看並非唯一完美路線；早睡、錯過和多年後補課仍可形成完整人生記憶。

可由真實選擇生成的紀念標記包括「最後Center見證者」「DMM故障後轉台」「SMAP最終回錄影派」「隔年補看Better」等，只有角色實際走過分支才建立；沒有出席或付費亦不減少歷史理解。

## 來源層級、限制與驗收

- 官方公告的握手日是「最後參加安排」，尚未證實當日完成；劇場畢業公演則有兩篇同期完成報道。
- 官方10月7日博客文章本身直接可讀，但正文沒有顯示刊出時間；日期依該官方頁搜尋索引的2016-10-07日期標籤保存。
- 「最後單曲」及10月10日首次披露來自同期新聞報道；發行日及作品目錄由AKB官方唱片頁確認。
- DMM官方通知支持平台全體故障、島崎公演補償對象及復舊時間。將其解讀為原定直播受影響是有限度推論；不同帳戶的實際畫面、ニコ生各地可用性和觀眾人數未知。
- 所有遭遇、選擇、稱號、興趣積累與晚到記憶仍是原創設計提案，尚未接入遊戲或真實實玩。

## 結果記錄

- 新增9來源／6主張／4群體事件；更新H415兩筆既有事件與H415研究稿；新增2名成員公開工作候選／0身份／0連續人年／0日期presence；新增矩陣H421一列。
- H421驗收後預期總庫：1,683來源／1,713主張／1,266群體研究記錄／4,430成員候選；421身份／1,070已知成員年（完整分母unknown）／2,895日期證據。
- 預期矩陣：409列／408檢查／391 gaps／16 partial／2 reference-only／0 full。
- 指定研究驗收器 \`node scripts/validate-r15-research.mjs\` 會在匯入後執行；只驗資料引用、矩陣、凍結版本和研究界線，不是遊戲實玩證據。
`;

const batchNote = '- [x] H421｜島崎遥香2016最後Center單曲、告別公演與DMM故障後回看：新增9來源／6主張／4群體事件／2成員公開工作候選；補明她因12月31日畢業、難以承擔猜拳選拔後續而退出10月神戶賽事，並確認「ハイテンション」首次披露與11月發行。雙平台直播計劃、DMM全體故障與23:00／24:00回看路線分層；ORICON的DMM觀眾轉述與平台故障保留來源張力。畢業公演有同期雙報道；最後握手只保留官方預告，不宣稱完成。成員年度人年／身份／日期presence均0；兩題候選member_year_counted=false，研究未證明全年在籍。詳見[H421研究稿](' + reportPath + ').';

const backupFiles = [...new Set([...Object.values(paths), h415ReportPath])];
const uniqueBackups = backupFiles;
mkdirSync(resolve(root, backupDir), { recursive: false });
for (const path of uniqueBackups) copyFileSync(resolve(root, path), resolve(root, backupDir, path.replaceAll('/', '__')));

sources.push(...sourceObjects);
claims.push(...claimObjects);
events.push(...eventsToAdd);
members.push(...shimazakiCandidates);

const janken = events.find((x) => x.id === jankenId);
janken.source_ids = [...new Set([...(janken.source_ids ?? []), sourceIds[1]])];
janken.claim_ids = [...new Set([...(janken.claim_ids ?? []), claimIds[1]])];
janken.departure_context = {
  source_ids: [sourceIds[1]], claim_ids: [claimIds[1]],
  official_explanation: 'The official Oct 7 notice says the planned Dec 31 graduation made follow-up Janken-unit activity difficult; it does not cite health or private reasons.',
  nikkansports_omission_preserved: true,
};
janken.result.reported_exclusion = 'Nikkansports reports 98 participants, excluding the late-withdrawal Shimazaki; that report does not state a reason. The later directly opened official blog explains the public schedule reason; see AKB15-C1710.';
janken.scope_note += ' H421 adds the directly opened Oct 7 official explanation for Shimazaki’s withdrawal; do not infer illness or private reasons.';

const mini = events.find((x) => x.id === miniLiveId);
mini.source_ids = [...new Set([...(mini.source_ids ?? []), sourceIds[2]])];
mini.claim_ids = [...new Set([...(mini.claim_ids ?? []), claimIds[2]])];
mini.release_linkage = {
  first_performance_reported: true, first_performance_date: '2016-10-10', title_ja: 'ハイテンション',
  center_name_ja: '島崎遥香', reported_by: sourceIds[2], release_date: '2016-11-16',
  relation_to_existing_set: 'The existing WalkerPlus report records a preview in the pre-show; Nikkansports identifies the event-day first performance. No second live event is created.',
};

let h415Report = getText(h415ReportPath);
const h415Addendum = '\n\n### H421來源補充｜島崎遥香的猜拳休演原因\n\nH415當時只使用日刊スポーツ10月11日報道，故保留「報道未交代島崎遥香臨近退演的原因」。H421新增可直讀的AKB48 Official Blog 10月7日公告：她預定12月31日畢業，因此難以承擔猜拳選拔後續活動而休演。這修補的是公開行程原因，不是健康或私人資訊；99位賽前預告及98位事後報道仍分開保存。詳見[H421研究稿](akb-2016-shimazaki-final-single-graduation-stream-h421.md)。';
need(!h415Report.includes('H421來源補充'), 'H415 already contains an H421 addendum; refusing duplicate edit.');
h415Report += h415Addendum;

const h415Matrix = matrix.rows.find((x) => x.id === 'H415');
need(h415Matrix, 'Cannot find existing H415 matrix row to add its new public causal source.');
h415Matrix.evidence = [...new Set([...(h415Matrix.evidence ?? []), akb + 'sources.json#' + sourceIds[1], akb + 'claims.json#' + claimIds[1]])];
h415Matrix.research_status += ' H421 adds a directly opened official Oct 7 explanation for Shimazaki’s withdrawal; H415’s original newspaper observation remains bounded to what that report stated.';
h415Matrix.acceptance_contract += ' Preserve H415’s 99/98 schedule/result distinction; the later official notice supplies the public Janken-unit scheduling reason, not a private or medical reason.';

const matrixRow = {
  id: 'H421', subject: '2016年島崎遥香最後Center單曲、畢業公演、同晚節目衝突與DMM故障回看',
  year_range: '2016-10-03 to 2016-12-31', claim_ids: claimIds, claim_source: akb + 'claims.json',
  research_status: 'Official announcements and product pages are separated from contemporaneous reports. The scheduled last handshake remains unverified as completed; the Dec 26 theatre show is cross-reported as completed. DMM’s outage and remedy establish an affected platform path, while player-level playback, Niconico regional access and full-year member continuity remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Reuse the existing H415 Kobe Janken event and H418 Kouhaku reveal; do not duplicate either event or infer 2016 continuous membership. Preserve the official Janken-withdrawal explanation, final-single release, completed Dec 26 show, SMAP×SMAP overlap, DMM planned feed versus reported outage, archive timing and no-view/no-spend paths. Treat all choice scenes and titles as research-only proposals; do not claim runtime, save/replay or gameplay verification.',
  evidence: [
    ...sourceIds.map((id) => akb + 'sources.json#' + id), ...claimIds.map((id) => akb + 'claims.json#' + id),
    ...newEventIds.map((id) => akb + 'events.json#' + id), paths.members + '#' + shimazakiCandidates[0].id, paths.members + '#' + shimazakiCandidates[1].id,
    akb + 'events.json#' + jankenId, akb + 'events.json#' + miniLiveId,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Original nonlinear encounter proposals only. Two member topics are date-scoped uncounted candidates; no 2016 continuous member-year, player exposure, audience consensus or individual stream outcome is asserted.',
};
matrix.rows.push(matrixRow);
matrix.counts.rows = 409; matrix.counts.checks = 408; matrix.counts.gap = 391;

coverage.counts.source_member_event_candidate_rows = members.length;
coverage.updated_at = '2026-11-17';
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length; summary.member_event_candidates = members.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H421'; summary.latest_research_batch_date = '2026-11-17';
summary.latest_batch_sources_added = 9; summary.latest_batch_claims_added = 6; summary.latest_batch_group_events_added = 4; summary.latest_batch_group_events_updated = 2;
summary.latest_batch_member_event_rows_added = 2; summary.latest_batch_member_event_candidates_added = 2; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0; summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0; summary.latest_batch_new_member_year_names = '';
summary.latest_batch_member_years_updated = 0; summary.latest_batch_member_year_names_updated = '';
summary.latest_batch_identity_records_added = 0; summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0; summary.latest_batch_date_evidence_facts_added = 0; summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_runtime_changed = false; summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = '島崎遥香'; summary.latest_batch_member_year_pairs = '';
summary.latest_batch_completed_member_topics = 0; summary.latest_batch_completed_member_topic_names = '';
summary.latest_batch_topic_counts = {}; summary.latest_batch_member_event_candidates_counted = 0; summary.latest_batch_topic_counts_by_member = {};
summary.latest_batch_counts = { sources: 9, claims: 6, group_events_added: 4, group_events_updated: 2, member_event_rows_added: 2, member_event_candidates_added: 2,
  member_event_candidates_updated: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0,
  matrix_rows_added: 1, annual_topic_counts_added: 0 };
summary.latest_research_batch_counts = summary.latest_batch_counts;
summary.h421_sources_added = 9; summary.h421_claims_added = 6; summary.h421_group_events_added = 4; summary.h421_group_events_updated = 2;
summary.h421_member_event_candidates_added = 2; summary.h421_member_years_added = 0; summary.h421_member_years_updated = 0; summary.h421_identities_added = 0;
summary.h421_date_presence_facts_added = 0; summary.h421_runtime_changed = false; summary.h421_matrix_rows_added = 1;
summary.latest_research_batch_note = batchNote; summary.latest_batch = batchNote; summary.latest_batch_note = batchNote;
summary.latest_batch_source_note = 'Nine directly opened official/contemporaneous sources cover announcement, Janken withdrawal, first performance, official single metadata, planned dual-platform streaming, DMM service recovery, same-day archive listing and two graduation-show reports.';
summary.member_year_coverage.source_member_event_candidate_rows = coverage.counts.source_member_event_candidate_rows;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;

let validator = getText(paths.validator);
validator = validator.replace(/,'H420'(?=\])/g, ",'H420','H421'");
const h420Start = validator.indexOf("check('H420 preserves 2016 preliminary-result media scope");
need(h420Start >= 0, 'Cannot find H420 validator check for forward-compatible expectations.');
const h420End = validator.indexOf("\n\ncheck('H419 preserves official 2016 election ballot access", h420Start);
need(h420End > h420Start, 'Cannot locate end of H420 validator block.');
let h420Block = validator.slice(h420Start, h420End);
for (const [before, after] of [
  ['historyMatrix.counts.rows===408', 'historyMatrix.counts.rows>=408'], ['historyMatrix.counts.checks===407', 'historyMatrix.counts.checks>=407'],
  ['historyMatrix.counts.gap===390', 'historyMatrix.counts.gap>=390'], ['sources.length===1674', 'sources.length>=1674'],
  ['claims.length===1707', 'claims.length>=1707'], ['groupEvents.length===1262', 'groupEvents.length>=1262'],
  ["researchSummary.latest_research_batch==='H420'", "['H420','H421'].includes(researchSummary.latest_research_batch)"],
]) h420Block = replaceOnce(h420Block, before, after, `Cannot make H420 validator expression forward compatible: ${before}`);
validator = validator.slice(0, h420Start) + h420Block + validator.slice(h420End);
validator = validator.replaceAll('memberEvents.length===4428', 'memberEvents.length>=4428');

const h421Check = [
  "check('H421 verifies the 2016 Shimazaki final-single, Janken withdrawal, completed farewell and disrupted digital route',()=>{",
  " const ids=" + JSON.stringify(sourceIds) + ",cids=" + JSON.stringify(claimIds) + ",eids=" + JSON.stringify(newEventIds) + ";",
  " const src=ids.map(id=>sources.find(x=>x.id===id)),cls=cids.map(id=>claims.find(x=>x.id===id)),ev=eids.map(id=>groupEvents.find(x=>x.id===id)),j=groupEvents.find(x=>x.id==='" + jankenId + "'),mini=groupEvents.find(x=>x.id==='" + miniLiveId + "'),rows=memberEvents.filter(x=>x.id.startsWith('akb15-member-h421-shimazaki')),row=historyMatrix.rows.find(x=>x.id==='H421'),report=readFileSync(resolve(root,'" + reportPath + "'),'utf8'),prior=readFileSync(resolve(root,'" + h415ReportPath + "'),'utf8');",
  " requireValue(src.length===9&&src[0]?.retrieval_status.includes('directly_opened_official_full_notice')&&src[1]?.retrieval_status.includes('official_blog_content_directly_opened')&&src[3]?.retrieval_status.includes('official_discography')&&src[5]?.retrieval_status.includes('service_incident')&&src[7]?.retrieval_status.includes('same_night'),'H421 must retain opened official and contemporaneous source layers.');",
  " requireValue(cls.length===6&&cls[0]?.claim.includes('最後握手會')&&cls[1]?.claim.includes('じゃんけん選抜')&&cls[2]?.claim.includes('首次披露')&&cls[3]?.claim.includes('Better')&&cls[4]?.claim.includes('SMAP×SMAP')&&cls[5]?.claim.includes('22:30')&&cls[5]?.verification_status.includes('bounded_inference'),'H421 claims must retain the announcement plan, official withdrawal reason, final single, completed show, same-night conflict and outage boundary.');",
  " requireValue(ev.length===4&&ev.every(x=>x?.playability?.includes('research_only'))&&ev[1]?.release?.release_date==='2016-11-16'&&ev[2]?.performance?.status==='completed'&&ev[3]?.media_access?.dmm_service_restored_reported_at==='2016-12-26T22:30+09:00'&&ev[3]?.media_access?.niconico_delivery.includes('separately announced'),'H421 must distinguish release, actual theatre show and separate DMM/Niconico routes.');",
  " requireValue(j?.departure_context?.source_ids.includes('AKB15-S1678')&&j?.source_ids.includes('AKB15-S1678')&&mini?.release_linkage?.first_performance_reported===true&&mini?.source_ids.includes('AKB15-S1679'),'H421 must enrich H415 Janken and pre-show records rather than create duplicates.');",
  " requireValue(rows.length===2&&rows.every(x=>x.member_id==='" + identity + "'&&x.member_year_counted===false&&x.research_target_tier==='historical_member_topic_reference_non_mandatory')&&!coverage.member_years.some(x=>x.member_id==='" + identity + "'&&x.year===2016)&&coverage.counts.source_member_event_candidate_rows===4430,'H421 member candidates must not fabricate a continuous 2016 member-year.');",
  " requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===409&&historyMatrix.counts.checks===408&&historyMatrix.counts.gap===391&&sources.length===1683&&claims.length===1713&&groupEvents.length===1266&&memberEvents.length===4430&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&researchSummary.latest_research_batch==='H421'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only')&&report.includes('DMM故障'),'H421 totals and unchanged research-only runtime must reconcile.');",
  " requireValue(prior.includes('H421來源補充')&&matrix.rows.find(x=>x.id==='H415')?.research_status.includes('H421 adds'),'H421 must preserve the H415 source correction in its earlier report and acceptance row.');",
  "});",
].join('\n');
need(!validator.includes("check('H421 verifies the 2016 Shimazaki final-single"), 'H421 validator check already exists.');
validator = replaceOnce(validator, "check('H420 preserves 2016 preliminary-result media scope", h421Check + "\n\ncheck('H420 preserves 2016 preliminary-result media scope", 'Cannot find the H420 insertion anchor for H421 validation.');

let inventory = getText(paths.inventory);
inventory = replaceOnce(inventory, '### H420｜2016年速報多劇場直播、現場記憶與平台回望',
`### H421｜島崎遥香的最後Center單曲、畢業公演與直播中斷（S1677–S1685／C1708–C1713）
- [AKB48官方畢業公告](https://www.akb48.co.jp/news/detailpage/8010775)列12月24日最後握手安排及12月26日劇場公演計劃；不把最後握手預告當作已完成。
- [AKB Official Blog](https://ameblo.jp/akihabara48/entry-12207365916.html)直接說明島崎遥香因12月31日畢業、難以承擔猜拳選拔後續活動而休演；[日刊スポーツ](https://www.nikkansports.com/entertainment/akb48/news/1722568.html)記「ハイテンション」10月10日首次披露、島崎Center及11月16日發行；[AKB48唱片目錄](https://www.akb48.co.jp/about/discography/detail_cd/media_id-315/po-4/)核實46th與曲目資料。
- [AKB48官方直播公告](https://www.akb48.co.jp/news/detailpage/9686244)原定DMM／ニコ生雙路直播；[DMM服務公告](https://ameblo.jp/akihabara48/entry-12232267995.html)記16:30故障、約22:30復舊、島崎公演退款／會員補償及23:00／24:00存檔時段；[官方同日配信頁](https://www.akb48.co.jp/news/detailpage/9816659)列30日回看。ORICON與MANTANWEB兩篇同期報道確認12月26日公演完成；ORICON提到SMAP×SMAP最終回撞時，與DMM故障並列保留為來源張力。新增4群體事件、更新H415兩筆事件、2個未計入連續人年的具名候選；0身份／人年／日期presence。詳見[H421研究稿](${reportPath}).

### H420｜2016年速報多劇場直播、現場記憶與平台回望`, 'Cannot find H420 source-inventory heading.');

let readme = getText(paths.readme);
readme = replaceOnce(readme, '\n\n- [x] H420｜', `\n\n${batchNote}\n- [x] H420｜`, 'Cannot find README H420 anchor.');
let researchReport = getText(paths.researchReport);
researchReport = replaceOnce(researchReport, '\n\n- [x] H420｜', `\n\n${batchNote}\n- [x] H420｜`, 'Cannot find RESEARCH_REPORT H420 anchor.');
let progress = getText(paths.progress);
progress = replaceOnce(progress, '- [x] H420｜', `${batchNote}\n- [x] H420｜`, 'Cannot find PROGRESS H420 anchor.');
let handoff = getText(paths.handoff);
handoff = replaceOnce(handoff, '## Latest checkpoint — H420', `## Latest checkpoint — H421\n${batchNote}\n\n## Previous checkpoint — H420`, 'Cannot find H420 handoff anchor.');
let debug = getText(paths.debug);
debug = replaceOnce(debug, '## Current checkpoint — after H420',
`## Current checkpoint — after H421
- H421 adds 9 sources / 6 claims / 4 group events and two date-scoped Shimazaki topic candidates; updates the H415 Janken result and pre-show mini-live rather than duplicating either. The official withdrawal reason is departure-schedule workload, not a medical claim. The Dec 26 farewell show is cross-reported; DMM's announced live route was affected by a service-wide failure, with remedy and delayed archive times recorded separately from Niconico.
- Totals: 1,683 sources / 1,713 claims / 1,266 group records / 4,430 member candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,895 date facts. Matrix 409 rows / 408 checks / 391 gaps / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.
- Run only node scripts/validate-r15-research.mjs; no build/game/browser tests. Next: keep tracing non-duplicated 2016 member/group topics or shift to a sourced year with missing access paths; do not inflate a member-year without interval evidence.

## Previous checkpoint — after H420`, 'Cannot find H420 debug checkpoint.');
let tasks = getText(paths.tasks);
tasks = replaceOnce(tasks, '- [x] H420：', '- [x] H421：完成島崎遥香2016最後Center單曲、猜拳休演因果、畢業公演及DMM故障／回看路線；9來源／6主張／4群體事件／更新H415兩筆／2未計人年成員候選／矩陣1列。last handshake仍只為預告，DMM直播與ORICON轉述保留來源張力；新增0身份、人年、日期presence。research-only。\n- [x] H420：', 'Cannot find TASKS H420 anchor.');

putText(reportPath, report); putText(h415ReportPath, h415Report);
putJson(paths.sources, sources); putJson(paths.claims, claims); putJson(paths.events, events); putJson(paths.members, members);
putJson(paths.coverage, coverage); putJson(paths.summary, summary); putJson(paths.matrix, matrix); putText(paths.validator, validator);
putText(paths.inventory, inventory); putText(paths.readme, readme); putText(paths.researchReport, researchReport);
putText(paths.progress, progress); putText(paths.handoff, handoff); putText(paths.debug, debug); putText(paths.tasks, tasks);
console.log(JSON.stringify({ batch: 'H421', backup: backupDir, sources_added: 9, claims_added: 6, group_events_added: 4, group_events_updated: 2,
  member_candidates_added: 2, identities_added: 0, member_years_added: 0, date_presence_added: 0,
  totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_candidates: members.length, matrix: matrix.counts } }, null, 2));
