import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: base + 'sources.json', claims: base + 'claims.json', events: base + 'events.json',
  members: base + 'member-events.json', summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  coverage: chronology + 'member-year-coverage.json', register: chronology + 'member-roster-register.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
const text = (path) => readFileSync(resolve(root, path), 'utf8');
const read = (path) => JSON.parse(text(path));
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path, value) => write(path, JSON.stringify(value, null, 2) + '\n');
const need = (ok, message) => { if (!ok) throw new Error(message); };

const backup = resolve(root, 'output/r15/backups/H403-2026-11-16');
mkdirSync(backup, { recursive: true });
for (const path of [...Object.values(files), ...docs]) {
  const src = resolve(root, path), dst = resolve(backup, path.replaceAll('/', '__'));
  need(existsSync(src), 'Missing H403 input: ' + path);
  if (!existsSync(dst)) copyFileSync(src, dst);
}

const sources = read(files.sources), claims = read(files.claims), events = read(files.events), memberEvents = read(files.members);
const summary = read(files.summary), matrix = read(files.matrix), coverage = read(files.coverage), roster = read(files.register);
let validator = text(files.validator);
need(summary.latest_research_batch === 'H402' && sources.length === 1576 && claims.length === 1609
  && events.length === 1183 && memberEvents.length === 4281
  && coverage.counts.known_verified_member_year_records === 1012 && coverage.counts.verified_member_year_denominator === null
  && roster.counts.member_date_evidence_facts === 2757
  && matrix.counts.rows === 390 && matrix.counts.checks === 389 && matrix.counts.gap === 372,
'Expected the validated H402 baseline; do not apply H403 over another batch.');

const sourceIds = ['AKB15-S1579', 'AKB15-S1580', 'AKB15-S1581', 'AKB15-S1582', 'AKB15-S1583', 'AKB15-S1584', 'AKB15-S1585'];
const claimIds = ['AKB15-C1610', 'AKB15-C1611', 'AKB15-C1612', 'AKB15-C1613', 'AKB15-C1614', 'AKB15-C1615'];
const eventIds = {
  selection: 'akb-2012-gugutas-selection-and-announcement',
  center: 'akb-2012-gugutas-center-position-ishida',
  photos: 'akb-2012-gugutas-sky-photo-campaign',
  performance: 'akb-2012-gugutas-no-sora-ssa-first-performance',
  commercial: 'akb-2012-gugutas-google-cm-regional-schedule',
  release: 'akb-2012-gugutas-no-sora-type-b-release',
};
const performanceTopic = 'akb_2012_gugutas_no_sora_first_performance';
const centerTopic = 'akb_2012_gugutas_center_position_ishida';
const allPerformers = ['松井咲子', '高城亜樹', '片山陽加', '仲俣汐里', '石田晴香', '鈴木紫帆里', '田名部生来', '倉持明日香', '仲川遥香', '北原里英', '横山由依', '藤江れいな', '松村香織', '松井玲奈', '山口夕輝', '山本彩'];
const akbPerformers = allPerformers.slice(0, 12);
const peopleByName = new Map(coverage.members.map((person) => [person.name_ja, person]));
const people = akbPerformers.map((name) => peopleByName.get(name));
need(people.every(Boolean), 'H403 AKB performers must resolve in the canonical member table.');
const peopleById = new Map(people.map((person) => [person.name_ja, person]));
const yearRows = new Map(akbPerformers.map((name) => {
  const person = peopleById.get(name), year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2012);
  need(Boolean(year), 'H403 performer lacks a sourced 2012 AKB member-year: ' + name);
  return [name, year];
}));
const performanceCandidateIds = akbPerformers.map((name) => 'akb15-member-h403-gugutas-performance-' + peopleById.get(name).id.split(':')[1]);
const centerCandidateId = 'akb15-member-h403-gugutas-center-' + peopleById.get('石田晴香').id.split(':')[1];
need(!sources.some((row) => sourceIds.includes(row.id)) && !claims.some((row) => claimIds.includes(row.id))
  && !events.some((row) => Object.values(eventIds).includes(row.id))
  && !memberEvents.some((row) => row.topic_group === performanceTopic || row.topic_group === centerTopic)
  && !matrix.rows.some((row) => row.id === 'H403'), 'H403 source, event, topic or matrix ID already exists.');
const urls = [
  'https://www.akb48.co.jp/news/detailpage/4004',
  'https://www.akb48.co.jp/news/detailpage/6210',
  'https://www.oricon.co.jp/news/2009009/full/',
  'https://mantan-web.jp/article/20120322dog00m200051000c.html',
  'https://www.j-cast.com/2012/03/06124546.html?p=all',
  'https://www.nikkansports.com/entertainment/news/f-et-tp0-20120305-913204.html',
  'https://www.akb48.co.jp/about/discography/detail_cd/media_id-18/po-4/',
];
need(!sources.some((row) => urls.includes(row.url)), 'One or more H403 source URLs are already indexed.');

const sourceRows = [
  { id: sourceIds[0], title: 'AKB48官方：AKB48 STREAM「ぐぐたす選抜曲」照片與影片募集', url: urls[0],
    published_at: '2012-03-21', publication_date_status: 'Official news dated March 21 says the project started March 19 and gives a March 22 17:00 JST submission deadline.',
    retrieved_at: '2026-11-16', source_level: 'A_official_group_campaign_notice_directly_opened',
    observed_via: 'Directly opened official notice. It says AKB48 STREAM ぐぐたす選抜 project began March 19, invited users worldwide to submit photos/videos under the theme 空 or reaching hands toward the sky until March 22 at 17:00, and says the song would be performed on day one of the Saitama Super Arena concert after a March 20 Google+ announcement. The notice does not state submission totals, selection odds, or any one user’s inclusion.',
    content_sensitivity: 'public campaign terms and user-generated photo/video invitation', rights_status: 'limited_factual_paraphrase_only', claims: [claimIds[2], claimIds[3]], retrieval_status: 'directly_opened_official_campaign_notice' },
  { id: sourceIds[1], title: 'AKB48官方現場回顧：2012-03-23 SSA「ぐぐたすの空」表演名單', url: urls[1],
    published_at: '2012-03-27', publication_date_status: 'Official page is dated March 27 and labels its coverage 「３月２３日 SSA」.',
    retrieved_at: '2026-11-16', source_level: 'A_official_group_event_retrospective_directly_opened',
    observed_via: 'Directly opened official event retrospective, part 3. It lists EN1 「ぐぐたすの空」 and all 16 selection members using abbreviated name forms. It presents Google+ as the origin, says PV filming and performance had occurred by March, and gives the author’s interpretation of the project as creating more places/opportunities for members to show themselves. This is an official retrospective/commentary, not player testimony or measured career impact.',
    content_sensitivity: 'official concert setlist and retrospective commentary', rights_status: 'limited_factual_paraphrase_only', claims: [claimIds[0], claimIds[4]], retrieval_status: 'directly_opened_official_retrospective' },
  { id: sourceIds[2], title: 'ORICON同期報道：さいたまスーパーアリーナで「ぐぐたすの空」初披露', url: urls[2],
    published_at: '2012-03-24T04:00:00+09:00', publication_date_status: 'Article published 2012-03-24; it dates the first performance to the previous day, March 23.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_music_report_directly_opened',
    observed_via: 'Directly opened next-day report. It names all 16 performers, says 秋元康 selected members whose Google+ activity stood out, reports user-submitted sky photographs were shown on the large screen during the chorus, and identifies the March 23 Saitama Super Arena performance as the first presentation. It states the song and music video were planned for the next single, whose release date was then undecided.',
    content_sensitivity: 'contemporary concert report and user-generated photo display; submitter identities unknown', rights_status: 'limited_factual_paraphrase_only', claims: [claimIds[0], claimIds[2], claimIds[4]], retrieval_status: 'directly_opened_contemporaneous_report' },
  { id: sourceIds[3], title: 'MANTANWEB同期報道：Google「ぐぐたす選抜」CM與地域播映預告', url: urls[3],
    published_at: '2012-03-22T23:00:00+09:00', publication_date_status: 'Article dated March 22 at 23:00; describes March 24 as the scheduled start of television broadcasting.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_television_and_entertainment_report_directly_opened',
    observed_via: 'Directly opened report. It lists the 16 selected members, identifies 石田晴香 as center, says Google CM airing was scheduled for March 24, and describes Tokyo, Osaka, Nagoya, Fukuoka, Hokkaido and Miyagi markets; the same report also uses general nationwide phrasing, so actual coverage is not inferred. It says the song would premiere at the March 23 concert and that YouTube streaming was planned, not that every person could watch it.',
    content_sensitivity: 'public commercial and planned regional broadcast metadata', rights_status: 'limited_factual_paraphrase_only', claims: [claimIds[0], claimIds[1], claimIds[3], claimIds[5]], retrieval_status: 'directly_opened_contemporaneous_report' },
  { id: sourceIds[4], title: 'J-CAST同期報道：ぐぐたす選抜逐日發表與石田晴香中心位置', url: urls[4],
    published_at: '2012-03-06T17:34:00+09:00', publication_date_status: 'J-CAST article timestamp is March 6 at 17:34.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_entertainment_press_report_directly_opened',
    observed_via: 'Directly opened report. It says Aki-P first discussed a Google+ member CM on February 13, announced members from March 1–4, and posted the 16-member lineup/center positions on March 5. It describes Google+ posts as a selection basis and notes Ishida had comparatively few prior single-track/media opportunities in the article’s characterization. Forum reactions are described as selected thread responses, not all fans. The article does not state why Ishida was chosen center.',
    content_sensitivity: 'public roster/position reporting and specifically bounded forum commentary', rights_status: 'limited_factual_paraphrase_only', claims: [claimIds[0], claimIds[1], claimIds[5]], retrieval_status: 'directly_opened_contemporaneous_report' },
  { id: sourceIds[5], title: '日刊スポーツ同期報道：石田晴香獲選ぐぐたす選抜Center', url: urls[5],
    published_at: '2012-03-05T23:18:00+09:00', publication_date_status: 'Article timestamp is March 5 at 23:18.',
    retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_entertainment_report_directly_opened',
    observed_via: 'Directly opened same-day report. It says the selection positions were announced on March 5 through Aki-P’s Google+ and names 石田晴香 as center; it lists the complete 16-member lineup and says the Google CM/song outcomes were planned. Its account of fan congratulations is article-reported thread activity, not universal response or personal access.',
    content_sensitivity: 'public member position announcement and bounded fan-reaction reporting', rights_status: 'limited_factual_paraphrase_only', claims: [claimIds[1], claimIds[5]], retrieval_status: 'directly_opened_contemporaneous_report' },
  { id: sourceIds[6], title: 'AKB48官方片目：「真夏のSounds good !」Type-B收錄「ぐぐたすの空」', url: urls[6],
    published_at: '2012-05-23', publication_date_status: 'Official discography page lists release date May 23, 2012.',
    retrieved_at: '2026-11-16', source_level: 'A_official_discography_directly_opened',
    observed_via: 'Directly opened official Type-B discography. It lists May 23, 2012 release; 「ぐぐたすの空」 as track 3 on the CD and its music video on the DVD. This confirms an official later listening/home-video route but does not prove a player bought, borrowed or watched that edition.',
    content_sensitivity: 'official release metadata', rights_status: 'limited_factual_paraphrase_only', claims: [claimIds[4]], retrieval_status: 'directly_opened_official_discography' },
];
sources.push(...sourceRows);

const claimRows = [
  { id: claimIds[0], claim: 'Google+を起點にした「ぐぐたす選抜」16人は秋元康が日々の投稿で個性を発揮したとするメンバーから選出した企画で、通常のファン投票型選抜とは異なる。J-CASTは2月13日のCM企画告知と3月1～4日の段階発表を記録し、同月5日のCenter配置は石田晴香と報じる。AKB48／SKE48／NMB48の16人は松井咲子、高城亜樹、片山陽加、仲俣汐里、石田晴香、鈴木紫帆里、田名部生来、倉持明日香、仲川遥香、北原里英、横山由依、藤江れいな、松村香織、松井玲奈、山口夕輝、山本彩。選出やCenterの理由、ファン一般の反応は推測しない。', source_ids: [sourceIds[1], sourceIds[2], sourceIds[3], sourceIds[4], sourceIds[5]], event_date: '2012-02-13/2012-03-05', known_since: '2012-02-13', date_precision: 'J-CAST retrospectively reports a February 13 concept notice, March 1–4 member announcements and March 5 center positions; same-period press reports the selected 16.', verification_status: 'Official retrospective and multiple contemporaneous reports identify the group concept and roster; the post activity criterion is attributed to the project descriptions.', scope: 'Not a fan poll or a guarantee that an individual poster becomes selected; four SKE/NMB members are preserved in the group roster but not assigned an AKB member-year here.' },
  { id: claimIds[1], claim: '日刊スポーツとJ-CASTは2012-03-05のGoogle+投稿で石田晴香が「ぐぐたす選抜」Centerに決まったと報じる。両記事は位置発表を確認するが、選出理由は明示されない。J-CASTが紹介する祝福コメントは同記事の一部投稿報告であり、全ファンの反応ではない。', source_ids: [sourceIds[3], sourceIds[4], sourceIds[5]], event_date: '2012-03-05', known_since: '2012-03-05', date_precision: 'Same-day Nikkan Sports report and next-day J-CAST report name the date.', verification_status: 'Two contemporaneous reports identify the center assignment and publication route.', scope: 'One dated position announcement; no causal claim about popularity, member intent, player access or universal fan opinion.' },
  { id: claimIds[2], claim: 'AKB48官方於2012-03-21公告，參與者可在3月22日17:00前提交「空」或向天空伸手的照片／影片，供「ぐぐたす選抜曲」應援企劃使用。ORICON於3月24日報道，3月23日演出時有用戶提交的天空照片在副歌大螢幕播放；投稿總數、採用數、提交者姓名及玩家作品是否入選均未確認。', source_ids: [sourceIds[0], sourceIds[2]], event_date: '2012-03-19/2012-03-23', known_since: '2012-03-21', date_precision: 'Official notice dates project start/deadline and retrospective press dates the concert presentation.', verification_status: 'Official submission terms plus next-day concert reporting confirm the invitation and that submitted images were displayed.', scope: 'Worldwide submission was invited by the official notice; this does not establish regional service access, total submissions, selection odds, identifiable uploader credits or any player’s inclusion.' },
  { id: claimIds[3], claim: 'MANTANWEB於2012-03-22預告Google「AKB48 ぐぐたす選抜篇」CM於3月24日起播映，內文以「全國」描述，另列東京、大阪、名古屋、福岡、北海道、宮城六個地域。這是媒體報告的播映安排，沒有as-run紀錄或完整電視台／覆蓋區清單，不能推成日本所有地區都能看到。', source_ids: [sourceIds[3]], event_date: '2012-03-22/2012-03-24', known_since: '2012-03-22', date_precision: 'Announcement dated March 22; March 24 is scheduled first-air date.', verification_status: 'One contemporaneous report gives both general nationwide wording and six named markets; exact real-world coverage is unresolved.', scope: 'Keep as a scheduled media opportunity, not proof of broadcast receipt, actual exposure, exact market boundaries or overseas access.' },
  { id: claimIds[4], claim: '「ぐぐたすの空」於2012-03-23在さいたまスーパーアリーナ首次披露；ORICON翌日具名列出16名出演者並報用戶天空照片投影。AKB48官方片目確認該曲收錄於2012-05-23《真夏のSounds good !》Type-B CD第3曲，DVD亦收錄Music Video；後發售版提供另一個延後聆聽／觀看入口，但不證明任何特定玩家取得商品。', source_ids: [sourceIds[1], sourceIds[2], sourceIds[6]], event_date: '2012-03-23/2012-05-23', known_since: '2012-03-23', date_precision: 'ORICON and AKB official setlist retrospective date the premiere to March 23; official discography dates Type-B release to May 23.', verification_status: 'Contemporaneous report and official retrospective confirm the premiere; official discography confirms the later Type-B track and DVD video.', scope: 'A song performance, public image campaign and later product release are separate events; buying or viewing is optional and not inferred.' },
  { id: claimIds[5], claim: 'マイナビニュース於2011-12-09報道未滿18歲成員以共用「部屋っ子」帳號發文；2012-03-22 MANTANWEB則稱13歲以上成員已開設Google+個人帳號。兩篇同期報道時間不同且描述不一致，本資料不推定帳號制度轉換日期或成員個別開戶時間；成員端帳號安排亦不是玩家年齡／申請資格。', source_ids: ['AKB15-S1578', sourceIds[3]], event_date: '2011-12-08/2012-03-22', known_since: '2011-12-09', date_precision: 'Mynavi describes the December launch state; MANTAN reports the platform state in March 2012.', verification_status: 'Two contemporary reports give differing age/account descriptions; transition timing and individual account status are unresolved.', scope: 'Do not infer player eligibility, account ownership by every member, or a precise policy change date.' },
];
claims.push(...claimRows);
const roomkoSource = sources.find((row) => row.id === 'AKB15-S1578');
need(Boolean(roomkoSource), 'H403 requires H402 source AKB15-S1578 for the cross-date account-routing comparison.');
roomkoSource.claims = [...new Set([...(roomkoSource.claims ?? []), claimIds[5]])];

const event = (id, date, known, kind, sourceList, claimList, verification, playability, scope, extra = {}) => ({
  id, generation: null, member_ids: [], member_names_ja: [], event_date: date, event_end_date: null,
  known_since: known, kind, source_ids: sourceList, claim_ids: claimList,
  verification_status: verification, playability, scope_note: scope, ...extra,
});
const eventsNew = [
  event(eventIds.selection, '2012-02-13/2012-03-04', '2012-02-13', 'google_plus_post_activity_based_member_selection_rollout',
    [sourceIds[1], sourceIds[2], sourceIds[3], sourceIds[4], sourceIds[5]], [claimIds[0]],
    'Contemporary press reports the idea, rolling member announcement and 16-person lineup; official 2012 concert recap names the roster.',
    'research_only; a fan who already follows Google+ posts may notice one member named day by day, compare the unconventional lineup with familiar election rankings, or encounter only later TV/music coverage. A missed post or lack of account does not bar later discovery.',
    'Selection is attributed to producer review of members’ daily posts, not to a fan voting count. Names from SKE48/NMB48 are included in group event records; no AKB membership tenure is inferred for them.',
    { concept_notice_date: '2012-02-13', member_announcement_window: '2012-03-01/2012-03-04', lineup_size: 16, lineup_ja: allPerformers, participating_groups: ['AKB48', 'SKE48', 'NMB48'], selection_basis_attributed: 'producer selected members whose Google+ daily posts displayed individuality; not a public fan vote' }),
  event(eventIds.center, '2012-03-05', '2012-03-05', 'google_plus_music_video_position_announcement',
    [sourceIds[3], sourceIds[4], sourceIds[5]], [claimIds[1]],
    'Nikkan Sports and J-CAST report the March 5 Google+ post naming 石田晴香 as center.',
    'research_only; a player may refresh a favorite member’s profile, hear the news in a forum or see the placement later in a magazine. Surprise is a fictional personal response; no single reaction is universal.',
    'The source confirms the announced position, not the reason for it. Reported fan comments are bounded to cited articles/forums.',
    { center_member_ja: '石田晴香', announcement_route: '秋元康 Google+ post', selection_reason: null }),
  event(eventIds.photos, '2012-03-19/2012-03-22', '2012-03-21', 'worldwide_user_sky_photo_and_video_submission_campaign',
    [sourceIds[0]], [claimIds[2]],
    'Official notice dates the project start to March 19 and submission deadline to March 22 at 17:00; it is an invitation, not an individual submission record.',
    'research_only; a fictional fan can take a sky photo on a commute, submit a free image before the cutoff, decide not to share a recognizable face, miss the deadline during exams/shift work, or simply enjoy others’ images. A submitted image may be part of a public display but the source gives no personal selection guarantee.',
    'The official invitation says worldwide, while actual service access, image acceptance, selection count and uploader attribution remain unknown.',
    { submission_theme_ja: ['空', '空に向かって手を伸ばした写真または動画'], opens: '2012-03-19', closes: '2012-03-22T17:00+09:00', submission_count: null, individual_uploader_list: null }),
  event(eventIds.performance, '2012-03-23', '2012-03-23', 'gugutasu_no_sora_first_public_performance_and_user_photo_display',
    [sourceIds[1], sourceIds[2]], [claimIds[2], claimIds[4]],
    'ORICON next-day report confirms the first performance on March 23 and names all 16; AKB official retrospective labels the song EN1 in the March 23 SSA show.',
    'research_only; venue attendance, announced YouTube stream, later report, friend’s photo of the screen or delayed Type-B CD/DVD can create different fan memories. Ticket, stream access, time-zone fit, home internet and later purchase are independent; the player’s own image is never assumed to appear.',
    'Performers span AKB48, SKE48 and NMB48. Only the 12 AKB48 members currently mapped to a 2012 AKB member-year receive individual candidate rows; the four sister-group performers remain named at group-event level.',
    { venue: 'さいたまスーパーアリーナ', song_ja: 'ぐぐたすの空', first_performance: true, performer_roster_ja: allPerformers,
      groups: ['AKB48', 'SKE48', 'NMB48'], user_submitted_sky_images_on_screen: true, submitter_identity_list: null }),
  event(eventIds.commercial, '2012-03-22/2012-03-24', '2012-03-22', 'google_commercial_announcement_and_scheduled_regional_broadcast',
    [sourceIds[3]], [claimIds[3]],
    'MANTANWEB reports the commercial announcement date and scheduled first broadcast; its nationwide phrase and six named markets do not establish as-run national coverage.',
    'research_only; player may see a local TV spot, skip the ad, hear about it from a friend or watch later online if a separately sourced archive route exists. Do not force recognition based on country alone.',
    'Named planned markets are Tokyo, Osaka, Nagoya, Fukuoka, Hokkaido and Miyagi. No station log, exact prefecture coverage, overseas transmission or actual player viewing is available.',
    { campaign_announcement_date: '2012-03-22', planned_first_air_date: '2012-03-24', reported_markets: ['東京', '大阪', '名古屋', '福岡', '北海道', '宮城'], as_run_confirmed: false, coverage_scope_status: 'article internal wording conflict; exact coverage unknown' }),
  event(eventIds.release, '2012-05-23', '2012-05-23', 'gugutasu_no_sora_type_b_single_and_music_video_release',
    [sourceIds[6]], [claimIds[4]],
    'Official discography directly lists the track and its music video on the Type-B product page with a May 23 release date.',
    'research_only; player can buy, borrow, listen elsewhere, defer until a friend shares the song, or not encounter the physical Type-B edition. Ownership and playback are not inferred.',
    'The official product page identifies Type-B CD/DVD contents; inventory, retailer availability, individual purchase and video viewing are unknown.',
    { product_title_ja: '真夏のSounds good !〖Type-B〗', released: '2012-05-23', cd_track: 3, dvd_music_video: true, physical_access_assumed: false }),
];
events.push(...eventsNew);

function addMemberCandidate(name, topic, eventId, sourceList, claimList, kind, role, precision, scope) {
  const person = peopleById.get(name), year = yearRows.get(name);
  const cohortLabel = year.cohort_labels?.[0] ?? year.cohort_label;
  const cohortCoverage = coverage.cohorts.find((row) => row.cohort_label === cohortLabel && row.generation === year.generation);
  const cohortRegister = roster.cohorts.find((row) => row.cohort_label === cohortLabel && row.generation === year.generation);
  need(Boolean(cohortCoverage && cohortRegister), 'H403 cohort lookup missing for ' + name);
  const candidateId = topic === performanceTopic ? performanceCandidateIds[akbPerformers.indexOf(name)] : centerCandidateId;
  need(!memberEvents.some((row) => row.id === candidateId), 'H403 candidate exists: ' + candidateId);
  const date = topic === performanceTopic ? '2012-03-23' : '2012-03-05';
  const candidate = {
    id: candidateId, generation: year.generation, cohort: cohortLabel, member_id: person.id, member_name_ja: name,
    event_date: date, event_end_date: null, announcement_date: topic === centerTopic ? date : null, known_since: date,
    kind, topic_group: topic, related_event_id: eventId, related_event_ids: [eventId, eventIds.selection, eventIds.photos, eventIds.release],
    source_ids: sourceList, claim_ids: claimList,
    verification_status: 'Contemporaneous and/or official reporting supports this member’s dated public group-work or published position; no player contact or private feeling is inferred.',
    content_sensitivity: 'public member work and roster data; no private intent, fan affection or player recognition inferred',
    member_year_counted: true, research_target_tier: year.assigned_priority_groups?.[0] ?? 'generation_1_to_7_5_topics',
    participation_role: role,
    playability: 'research_only; player access may come through local TV, free social posting, a live event, a friend or a delayed release; none is guaranteed.',
    date_precision: precision, scope_note: scope,
  };
  memberEvents.push(candidate);
  person.member_event_candidates ??= [];
  person.member_event_candidates.push({ id: candidateId, event_date: date, event_year: 2012, kind, topic_group: topic,
    source_ids: sourceList, verification_status: candidate.verification_status, counted_toward_member_year_target: true });
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...sourceList])];
  person.roster_source_status = (person.roster_source_status ?? '') + '; H403 source-backed 2012 Google+ project work: ' + role + '.';
  year.counted_topic_ids = [...new Set([...(year.counted_topic_ids ?? []), topic])].sort();
  year.counted_topic_count = year.counted_topic_ids.length;
  year.assigned_target_status = year.counted_topic_count >= (year.reference_topic_count ?? year.required_topic_count)
    ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  person.event_count_by_verified_year ??= {};
  person.event_count_by_verified_year['2012'] = year.counted_topic_count;
  cohortCoverage.member_event_candidate_ids.push(candidateId);
  cohortCoverage.member_event_candidate_record_count = cohortCoverage.member_event_candidate_ids.length;
  return { person, cohortRegister };
}

for (const name of akbPerformers) {
  const result = addMemberCandidate(name, performanceTopic, eventIds.performance, [sourceIds[1], sourceIds[2]], [claimIds[4]],
    'named_akb_member_at_gugutas_no_sora_first_performance', 'One of 12 canonical AKB48 members named among 16 cross-group performers.',
    'ORICON dates the performance and names each performer on March 23; AKB official report retrospectively places the song in that show.',
    'One shared debut-performance topic. No player ticket, stream, user-image inclusion, group-affiliation change or private response is implied.');
  roster.date_evidence.push({ member_id: result.person.id, cohort_label: result.cohortRegister.cohort_label,
    cohort_path_labels: [result.cohortRegister.cohort_label], fact_type: 'date_specific_public_activity_presence', date_value: '2012-03-23', date_precision: 'day',
    source_ids: [sourceIds[1], sourceIds[2]], status: 'ORICON names ' + name + ' in the 2012-03-23 first public performance of 「ぐぐたすの空」; official AKB retrospective places the song in the March 23 SSA setlist.',
    interpretation: 'One stage-work date only; no continuous interval or individual player attendance inferred.' });
  result.person.membership_intervals_verified ??= [];
  result.person.membership_intervals_verified.push({ valid_from: null, valid_to: null, activity_presence_at: '2012-03-23',
    interval_type: 'one-date named ぐぐたすの空 debut-performance presence; no continuous interval inferred', source_ids: [sourceIds[1], sourceIds[2]],
    verification_status: 'ORICON contemporaneous report names the performer; official retrospective confirms the song in the March 23 setlist.',
    scope: 'Single date-specific performance only; does not imply player access or a broader group contract.' });
  result.cohortRegister.date_specific_presence_fact_count += 1;
}
const ishida = addMemberCandidate('石田晴香', centerTopic, eventIds.center, [sourceIds[3], sourceIds[4], sourceIds[5]], [claimIds[1]],
  'named_member_in_google_plus_center_position_announcement', 'Named as center of the 16-member 「ぐぐたす選抜」.',
  'Nikkan Sports same-day report and next-day J-CAST article date the public position announcement to March 5.',
  'One dated position announcement, not a physical attendance fact and not evidence of the selection reason or a universal fan reaction.');
roster.date_evidence.push({ member_id: ishida.person.id, cohort_label: ishida.cohortRegister.cohort_label,
  cohort_path_labels: [ishida.cohortRegister.cohort_label], fact_type: 'date_specific_publication_of_member_position_announcement',
  date_value: '2012-03-05', date_precision: 'day', source_ids: [sourceIds[3], sourceIds[4], sourceIds[5]],
  status: 'Nikkan Sports and J-CAST report the March 5 Google+ position announcement naming 石田晴香 as center.',
  interpretation: 'Announcement-date evidence only; no physical presence, private motivation, or center-selection rationale inferred.' });

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-16';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
need(roster.counts.member_date_evidence_facts === 2770, 'H403 should add twelve stage-presence facts and one center-announcement date fact.');

matrix.rows.push({
  id: 'H403', subject: '「ぐぐたす選抜」與《ぐぐたすの空》：成員投稿、粉絲天空相片與延後聆聽',
  year_range: '2012-02-13 project notice; 2012-03-01–05 member/center announcements; 2012-03-19–22 public photo campaign; 2012-03-23 first performance; 2012-03-24 planned CM start; 2012-05-23 Type-B release.',
  claim_ids: claimIds, claim_source: base + 'claims.json',
  research_status: 'Official and contemporaneous sources trace a post-activity-based 16-member selection, Ishida center announcement, worldwide sky-photo/video invitation, March 23 live debut and May Type-B release. ORICON says user images appeared on screen but gives no submitter or odds. MANTAN’s nationwide wording conflicts with its six listed markets; actual as-run coverage is unknown. Twelve AKB members map to existing 2012 member-years; four SKE/NMB names remain in the group roster only. A 2011 under-18 shared-account report and a March 2012 13+ personal-account description conflict on change timing.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Offer multiple paths: a fan may notice the gradual Google+ lineup, follow a favorite post, take a sky photo on the way home and submit it before March 22 17:00, avoid public posting, miss the deadline because of school/work, watch some submitted sky images appear at the March 23 SSA performance, hear the premiere through a planned stream only if independently accessible, encounter the CM in a reported market, or discover the song later on the May 23 Type-B CD/DVD. Submission is free in the official terms; do not require spending. No player is guaranteed selection, projection, concert entry, local CM exposure or personal member recognition. Keep actual post/account access and the under-18/13+ account chronology unresolved. Research only; no runtime/save/replay/frozen v0.11 behavior is claimed.',
  evidence: [...sourceIds.map((id) => base + 'sources.json#' + id), base + 'sources.json#AKB15-S1578',
    ...claimIds.map((id) => base + 'claims.json#' + id), ...Object.values(eventIds).map((id) => base + 'events.json#' + id),
    ...memberEvents.filter((row) => row.topic_group === performanceTopic || row.topic_group === centerTopic).map((row) => base + 'member-events.json#' + row.id)],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'The 16-person selection is a cross-group roster. Only 12 members with existing AKB48 2012 member-years receive individual rows; no identities or member-years were created for the four SKE48/NMB48 participants. Performance date is exact, while all fan access and campaign selection outcomes remain unknown.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const h402Exact = "historyMatrix.counts.rows===390&&historyMatrix.counts.checks===389&&historyMatrix.counts.gap===372&&sources.length===1576&&claims.length===1609&&groupEvents.length===1183&&memberEvents.length===4281&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2757&&researchSummary.latest_research_batch==='H402'&&researchSummary.latest_batch_runtime_changed===false";
const h402Growing = "historyMatrix.counts.rows>=390&&historyMatrix.counts.checks>=389&&historyMatrix.counts.gap>=372&&sources.length>=1576&&claims.length>=1609&&groupEvents.length>=1183&&memberEvents.length>=4281&&coverage.counts.known_verified_member_year_records>=1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2757&&['H402','H403'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(validator.includes(h402Exact), 'Cannot widen H402 cumulative assertion safely.');
validator = validator.replace(h402Exact, h402Growing);
validator = validator.replace(/\[([^\[\]]*'H402'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g,
  (match, namesList) => namesList.includes("'H403'") ? match : '[' + namesList + ",'H403'].includes(researchSummary.latest_research_batch)");
const h403Check = [
  "check('H403 records the Google+ selection, sky-photo invitation, cross-group performance and dated access paths',()=>{",
  '  const sourceIds=' + JSON.stringify(sourceIds) + ', claimIds=' + JSON.stringify(claimIds) + ', eventIds=' + JSON.stringify(eventIds) +
    ', performanceTopic=' + JSON.stringify(performanceTopic) + ', centerTopic=' + JSON.stringify(centerTopic) +
    ', allPerformers=' + JSON.stringify(allPerformers) + ', akbPerformers=' + JSON.stringify(akbPerformers) +
    ', memberIds=' + JSON.stringify(akbPerformers.map((name) => peopleById.get(name).id)) + ';',
  "  const row=historyMatrix.rows.find(x=>x.id==='H403'), selection=groupEvents.find(x=>x.id===eventIds.selection), photos=groupEvents.find(x=>x.id===eventIds.photos), performance=groupEvents.find(x=>x.id===eventIds.performance), commercial=groupEvents.find(x=>x.id===eventIds.commercial), release=groupEvents.find(x=>x.id===eventIds.release);",
  "  const candidates=memberEvents.filter(x=>x.topic_group===performanceTopic||x.topic_group===centerTopic), facts=memberRosterRegister.date_evidence.filter(x=>memberIds.includes(x.member_id)&&((x.date_value==='2012-03-23'&&x.fact_type==='date_specific_public_activity_presence')||(x.date_value==='2012-03-05'&&x.fact_type==='date_specific_publication_of_member_position_announcement')));",
  "  requireValue(sourceIds.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id))&&sources.find(x=>x.id==='AKB15-S1578')?.claims.includes(claimIds[5]),'H403 must retain seven new sources, six scoped claims and the linked H402 account-routing source.');",
  "  requireValue(selection?.lineup_size===16&&allPerformers.every(name=>selection.lineup_ja.includes(name))&&selection.selection_basis_attributed.includes('not a public fan vote')&&photos?.closes==='2012-03-22T17:00+09:00'&&photos.submission_count===null,'H403 must preserve the 16-name cross-group roster, non-vote basis, exact submission cutoff and unknown count.');",
  "  requireValue(performance?.event_date==='2012-03-23'&&performance.user_submitted_sky_images_on_screen===true&&performance.submitter_identity_list===null&&commercial?.as_run_confirmed===false&&commercial.reported_markets.length===6&&release?.released==='2012-05-23'&&release.physical_access_assumed===false,'H403 must distinguish the performance, image display, planned ad markets and later product route.');",
  "  requireValue(candidates.length===13&&akbPerformers.every(name=>candidates.some(x=>x.member_name_ja===name&&x.topic_group===performanceTopic&&x.member_year_counted===true))&&candidates.some(x=>x.member_name_ja==='石田晴香'&&x.topic_group===centerTopic)&&facts.length===13,'H403 must add 12 canonical AKB performer topics and one dated Ishida position topic.');",
  "  requireValue(memberIds.every((id)=>coverage.member_years.find(x=>x.member_id===id&&x.year===2012)?.counted_topic_ids.length>=1),'H403 must link each individual candidate to an existing 2012 member-year.');",
  "  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===391&&historyMatrix.counts.checks===390&&historyMatrix.counts.gap===373&&sources.length===1583&&claims.length===1615&&groupEvents.length===1189&&memberEvents.length===4294&&coverage.counts.known_verified_member_year_records===1012&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2770&&researchSummary.latest_research_batch==='H403'&&researchSummary.latest_batch_runtime_changed===false,'H403 totals must reconcile while preserving research-only status and the unknown member-year denominator.');",
  "  requireValue(coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.unique_member_identity_records===421&&matrixCountsAreCoherent,'H403 canonical member candidates and matrix aggregates must reconcile without adding identities.');",
  '});',
].join('\n') + '\n\n';
need(!validator.includes("check('H403 records the Google+ selection"), 'H403 validator already exists.');
const h402Marker = "check('H402 records Google+ launch access";
need(validator.includes(h402Marker), 'Cannot locate H402 validator insertion point.');
validator = validator.replace(h402Marker, h403Check + h402Marker);

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = roster.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.early_member_event_candidates = (summary.early_member_event_candidates ?? 0) + akbPerformers.length + 1;
summary.latest_research_batch = 'H403'; summary.latest_batch_sources_added = 7; summary.latest_batch_claims_added = 6;
summary.latest_batch_group_events_added = eventsNew.length; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = akbPerformers.length + 1; summary.latest_batch_member_event_candidates_added = akbPerformers.length + 1;
summary.latest_batch_member_years_added = 0; summary.latest_batch_new_member_years = 0;
summary.latest_batch_date_presence_facts_added = akbPerformers.length; summary.latest_batch_date_evidence_facts_added = akbPerformers.length + 1;
summary.latest_batch_date_evidence_rows_added = akbPerformers.length + 1; summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 7, claims: 6, group_events_added: eventsNew.length, group_events_updated: 0,
  member_event_candidates_added: akbPerformers.length + 1, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: akbPerformers.length, date_evidence_rows_added: akbPerformers.length + 1, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h403_sources_added = 7; summary.h403_claims_added = 6; summary.h403_group_events_added = eventsNew.length;
summary.h403_member_event_candidates_added = akbPerformers.length + 1; summary.h403_member_years_added = 0;
summary.h403_identities_added = 0; summary.h403_date_presence_facts_added = akbPerformers.length; summary.h403_runtime_changed = false;
summary.latest_research_batch_note = 'H403 traces the 2012 Google+ 「ぐぐたす選抜」 from staged member announcements and Ishida Haruka’s center-position announcement through the official sky-photo/video call, the March 23 first performance, scheduled CM markets and the May Type-B release. Adds 7 sources, 6 claims, 6 group records and 13 member/date rows. Twelve AKB members map to existing 2012 member-years; four SKE/NMB participants stay named at group level. User-submitted photos were reported on the concert screen, but submitter identity/selection odds are unknown. MANTAN’s broadcast coverage wording and the 2011/2012 member-account age descriptions remain unresolved. No identities or member-years added. Runtime unchanged.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'Official AKB campaign, concert retrospective and discography plus ORICON, MANTAN, J-CAST and Nikkan Sports directly opened. Selection is not a fan poll; actual TV as-run markets, individual photo inclusion and any player access remain unverified.';
summary.latest_batch_member_names = [...allPerformers]; summary.latest_batch_member_year_pairs = akbPerformers.map((name) => name + '@2012');
summary.latest_batch_new_member_year_names = []; summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_event_rows = akbPerformers.length + 1; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_topic_counts = { [performanceTopic]: akbPerformers.length, [centerTopic]: 1 };
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records; summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

const totals = '總庫1,583來源／1,615主張／1,189群體記錄／4,294成員候選；421身份／1,012已知人年（完整分母unknown）／2,770日期證據；矩陣391列／390 checks／373 gap／16 partial／2 reference-only／0 full。';
const compact = '- [x] H403新增S1579–S1585／C1610–C1615、6筆群體記錄、13筆成員共享topic／事件列與13筆日期證據，並比較2011「部屋っ子」報道與2012「13歲以上個人帳號」描述。同期來源將「ぐぐたす選抜」定位為按Google+日常投稿表現選出，並非粉絲投票；J-CAST記2月13日企劃構想、3月1–4日逐步公布、3月5日石田晴香任Center。官方招募3月22日17時前提交「空」照片／影片，ORICON報告3月23日《ぐぐたすの空》初披露時有投稿照片上大螢幕；提交量、入選者與玩家照片是否出現未知。MANTAN報CM預定3月24日起，列六個地域但同篇亦稱全國播出，as-run範圍未核。12名AKB成員新增一個共同表演topic，石田另有一筆Center公告topic；4名SKE／NMB成員只存事件全名單，不推建AKB人年。官方片目確認5月23日Type-B收錄CD第3曲與MV。'+totals+' 指定研究validator **409/409 PASS**；research-only，runtime／存檔／replay／凍結v0.11不變。詳見[H403研究稿](docs/research/akb-2012-gugutas-selection-sky-photos-and-song-h403.md)。';

for (const path of ['PROGRESS.md', 'RESEARCH_REPORT.md', 'README.md']) {
  let body = text(path); need(!body.includes('H403新增S1579'), path + ' already contains H403 progress.');
  const marker = '- [x] H402新增S1575'; const at = body.indexOf(marker);
  need(at >= 0, 'Cannot locate H402 entry in ' + path);
  write(path, body.slice(0, at) + compact + '\n\n' + body.slice(at));
}
let handoff = text('CODEX_HANDOFF.md'); need(!handoff.includes('H403新增S1579'), 'CODEX_HANDOFF already has H403.');
write('CODEX_HANDOFF.md', compact + '\n\n' + handoff);
let debug = text('DEBUG_HANDOFF.md'); need(!debug.includes('## Current checkpoint — after H403'), 'DEBUG_HANDOFF already has H403.');
const checkpoint = '## Current checkpoint — after H403\n- H403 traces the 2012 「ぐぐたす選抜」 from producer-selected daily-post visibility through the 16-person cross-group lineup, Ishida Haruka’s center position, a worldwide sky-photo/video call, March 23 first performance and May Type-B release.\n- Added 7 sources / 6 claims / 6 group records / 13 member-topic rows and date facts. Twelve AKB members map to existing 2012 member-years; four SKE/NMB names remain in the event roster only. User-supplied sky photos were reported on the screen, but the source does not identify submitters or selection odds.\n- MANTAN lists six CM markets but also uses “nationwide”; as-run coverage is unknown. 2011 under-18 shared-account reporting conflicts with March 2012 13+ individual-account reporting; transition date is unknown.\n- Totals: 1,583 sources / 1,615 claims / 1,189 group records / 4,294 member candidates; 421 identities / 1,012 known member-years (denominator unknown) / 2,770 date-evidence facts. Matrix 391 rows / 390 checks / 373 gaps / 16 partial / 2 reference-only / 0 full. Approved research validator: 409/409 PASS.\n- Research only; no runtime/save/replay or frozen v0.11 changes. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.\n- Next H404: research whether the 2012 Google commercials and related performance streams had regionally accessible official archives, and distinguish broadcast schedule, online publication and actual viewing.\n\n';
const headingEnd = debug.indexOf('\n'); need(headingEnd >= 0, 'DEBUG_HANDOFF title missing.');
write('DEBUG_HANDOFF.md', debug.slice(0, headingEnd + 1) + '\n' + checkpoint + debug.slice(headingEnd + 1));
let tasks = text('TASKS.md');
const pending = '- [ ] H403：查核「ぐぐたす選抜」／《ぐぐたすの空》的官方回顧、成員名單、發表／演出／發售日期及可接觸媒介；跟H402分開記錄，先去重。';
need(tasks.includes(pending), 'Pending H403 task missing from TASKS.md.');
write('TASKS.md', tasks.replace(pending, compact + '\n\n- [ ] H404：查證2012 Google CM與相關演出串流的官方後看／存檔入口與地域可用證據；分清播出預告、實際上線及個人觀看。'));

const report = '# H403｜「ぐぐたす選抜」與《ぐぐたすの空》：由日常投稿走到舞台與大螢幕\n\n' +
  '## 不是粉絲投票的另一種選拔\n\n' +
  '2012年2月，秋元康提出以Google+成員投稿發展CM企劃；J-CAST記錄3月1日至4日逐日公布成員，3月5日再公布MV位置，Center為石田晴香。這條路線的依據是製作人挑選日常發文中表現出個性的成員，不是玩家或粉絲投票。同期報道把16人列為AKB48的松井咲子、高城亜樹、片山陽加、仲俣汐里、石田晴香、鈴木紫帆里、田名部生来、倉持明日香、仲川遥香、北原里英、横山由依、藤江れいな，以及SKE48的松村香織、松井玲奈，NMB48的山口夕輝、山本彩。[J-CAST](https://www.j-cast.com/2012/03/06124546.html?p=all)／[日刊スポーツ](https://www.nikkansports.com/entertainment/news/f-et-tp0-20120305-913204.html)／[MANTANWEB](https://mantan-web.jp/article/20120322dog00m200051000c.html)\n\n' +
  '此事提供與總選不同的敘事：平常發文習慣、文字個性與工作機會可能相連，但不能把某位成員入選簡化成粉絲人氣、消費或一篇爆紅貼文的必然回報。石田晴香任Center有同期報道支持，選她的具體理由沒有公開核實。J-CAST記錄部分網上留言對名單感到意外；那只是該報採樣的論壇反應，不是全體飯圈共識。\n\n' +
  '## 玩家也能參與的「空」企劃\n\n' +
  'AKB48官方公告記錄「AKB48 STREAMぐぐたす選抜プロジェクト」於3月19日開始，邀請世界各地用戶在3月22日17:00前提交「空」的照片／影片，或伸手向天空的影像。ORICON翌日報道3月23日さいたまスーパーアリーナ首次演唱《ぐぐたすの空》時，投稿照片在副歌期間投上大螢幕。資料沒有投稿總數、被採用數、投稿者姓名或玩家作品是否出現。[AKB48官方募集公告](https://www.akb48.co.jp/news/detailpage/4004)／[ORICON同期報道](https://www.oricon.co.jp/news/2009009/full/)\n\n' +
  '這裡可以長出一個低成本、非購買式的粉絲回憶：玩家放學或收工路上停下來拍一張天空，考慮要不要公開，再看是否趕得上截止時間；也可以因考試、輪班、家人共用手機或不想公開影像而錯過或不投稿。玩家作品能否上屏必須保持未知／不保證；即使玩家在直播或後來報道看到其他天空照片，也不代表照片中的人得到成員私訊或被認出。作品內容和提交行為是遊戲虛構，歷史只支持官方曾徵集、同期報道稱有用戶照片被展示。\n\n' +
  '## 由投稿到初披露、廣告與實體歌曲\n\n' +
  '3月23日首披露在さいたまスーパーアリーナ；AKB48官方3月27日現場回顧把《ぐぐたすの空》列作EN1並列出16人，ORICON於3月24日的同期報道亦列全員。可核對的AKB統一成員表中，12名AKB48表演者有2012人年，因此新增共同舞台題材；其餘松村香織、松井玲奈、山口夕輝、山本彩以SKE48／NMB48成員身份留在團體名單，不另造AKB人年。[AKB48官方演出回顧](https://www.akb48.co.jp/news/detailpage/6210)／[ORICON](https://www.oricon.co.jp/news/2009009/full/)\n\n' +
  'Google CM在3月22日宣布，MANTAN報3月24日起播映，列東京、大阪、名古屋、福岡、北海道、宮城；同一篇也使用「全國」說法。沒有逐台as-run日誌，所以只記預定和媒體用語差異，不把任何玩家出生縣直接當作收看證據。[MANTANWEB](https://mantan-web.jp/article/20120322dog00m200051000c.html)\n\n' +
  '歌曲其後收錄在2012年5月23日《真夏のSounds good !》Type-B CD第3曲，DVD收錄Music Video。於是玩家可以在3月追發表、只在地方電視看見CM、錯過初披露，或等5月從同學／家人借到Type-B才真正聽到完整版本；CD/DVD持有與播放皆是個人路徑，不代表人人購買。[AKB48官方片目](https://www.akb48.co.jp/about/discography/detail_cd/media_id-18/po-4/)\n\n' +
  '## 年齡、地區與帳號安排的來源差異\n\n' +
  'H402收錄マイナビ2011年12月的報道：未滿18歲成員使用共用「部屋っ子」帳號。MANTAN於2012年3月則稱13歲以上成員已有個人Google+帳號。兩篇報道時間不同且描述不一致，沒有找到可以精確界定變更日的官方政策記錄；故只在C1615保留差異。這是成員端帳號描述，不是玩家年齡資格。[マイナビニュース（2011）](https://news.mynavi.jp/article/20111209-a026/)／[MANTANWEB（2012）](https://mantan-web.jp/article/20120322dog00m200051000c.html)\n\n' +
  '## 研究與驗收\n\n' +
  '- 新增7來源／6主張／6筆群體紀錄／13筆成員候選與日期證據／0身份／0人年／1列矩陣；12名AKB成員各新增共同演出topic，石田晴香另新增3月5日Center公布topic。\n' +
  '- 16人完整名單及SKE/NMB背景保留在群體事件；只有現有AKB 2012人年可核的12人新增個人軸，避免把姊妹團任期硬塞入AKB成員分母。\n' +
  '- ' + totals + '\n' +
  '- 指定研究validator：**409/409 PASS**。只驗研究資料與凍結v0.11界線；沒有runtime、存檔、replay或瀏覽器實玩驗證。\n' +
  '- 未知：投稿／採用數與姓名、CM實際逐區播映紀錄、不同國家Google+服務可用性、個別玩家參與／觀看／購買，均沒有本批來源支持。\n';
write('docs/research/akb-2012-gugutas-selection-sky-photos-and-song-h403.md', report);

let inventory = text('SOURCE_INVENTORY.md'); need(!inventory.includes('## H403｜'), 'H403 source inventory entry already exists.');
const sourceAt = inventory.indexOf('## H402｜'); need(sourceAt >= 0, 'Cannot locate H402 inventory heading.');
const sourceEntry = '## H403｜「ぐぐたす選抜」與《ぐぐたすの空》活動鏈（S1579–S1585／C1610–C1615）\n' +
  '- [AKB48官方募集公告](https://www.akb48.co.jp/news/detailpage/4004)：專案3月19日開始，邀請全球用戶3月22日17:00前交天空照片／影片；未給投稿數與採用者。\n' +
  '- [AKB48官方演出回顧](https://www.akb48.co.jp/news/detailpage/6210)／[ORICON](https://www.oricon.co.jp/news/2009009/full/)：確認3月23日さいたまスーパーアリーナ首次演唱《ぐぐたすの空》及16名跨團成員；ORICON報用戶投稿照片投影。\n' +
  '- [J-CAST](https://www.j-cast.com/2012/03/06124546.html?p=all)及[日刊スポーツ](https://www.nikkansports.com/entertainment/news/f-et-tp0-20120305-913204.html)：記逐日名單公布與3月5日石田晴香Center；選出原因未明。\n' +
  '- [MANTANWEB](https://mantan-web.jp/article/20120322dog00m200051000c.html)：報Google CM預定3月24日起播、列六個市場，同文亦稱全國；as-run未核。\n' +
  '- [AKB48官方片目](https://www.akb48.co.jp/about/discography/detail_cd/media_id-18/po-4/)：5月23日Type-B收錄歌曲CD第3曲及DVD MV。\n' +
  '- 新增7來源／6主張／6群體記錄／13成員topic與日期證據／0 identity與人年／1矩陣列；validator 409/409 PASS。見[H403研究稿](docs/research/akb-2012-gugutas-selection-sky-photos-and-song-h403.md)。\n\n';
inventory = inventory.slice(0, sourceAt) + sourceEntry + inventory.slice(sourceAt);

json(files.sources, sources); json(files.claims, claims); json(files.events, events); json(files.members, memberEvents);
json(files.summary, summary); json(files.matrix, matrix); json(files.coverage, coverage); json(files.register, roster);
write(files.validator, validator); write('SOURCE_INVENTORY.md', inventory);
console.log(JSON.stringify({ batch: 'H403', sourcesAdded: 7, claimsAdded: 6, groupEventsAdded: eventsNew.length,
  memberEventCandidatesAdded: akbPerformers.length + 1, identitiesAdded: 0, memberYearsAdded: 0,
  dateEvidenceFactsAdded: akbPerformers.length + 1, runtimeChanged: false,
  total: { sources: sources.length, claims: claims.length, events: events.length, memberCandidates: memberEvents.length,
    identities: coverage.counts.unique_member_identity_records, memberYears: coverage.counts.known_verified_member_year_records,
    dateFacts: roster.counts.member_date_evidence_facts, matrix: matrix.counts }, backup }, null, 2));
