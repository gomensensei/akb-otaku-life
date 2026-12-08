import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  discoveries: 'data/research/2026-10-25-akb-milestones/member-discoveries.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const read = (file) => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const staged = read(paths.staged);
const discoveries = read(paths.discoveries);
const matrix = read(paths.matrix);
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');

if (sources.length !== 1178 || claims.length !== 1172 || events.length !== 971 || memberEvents.length !== 3631 || staged.length !== 408 || discoveries.length !== 16 || matrix.counts.rows !== 210 || matrix.counts.checks !== 209 || coverage.counts.known_verified_member_year_records !== 930) {
  throw new Error('H210 baseline changed; reconcile current research data before applying.');
}
if (matrix.rows.some((row) => row.id === 'H210') || sources.some((row) => row.id === 'AKB15-S1179') || memberEvents.some((row) => row.id.startsWith('akb15-member-h210-'))) {
  throw new Error('H210 already exists; refusing to append twice.');
}

const sourceRows = [
  { id: 'AKB15-S1179', title: 'AKB48官方：58th單曲標題與18人選拔公布', url: 'https://www.akb48.co.jp/news/detailpage/52917551', published_at: '2021-07-07', publication_date_status: 'Official page dated 2021-07-07; notes that the program began July 6 at 25:35 JST.', retrieved_at: '2026-10-29', source_level: 'A_official_selection_announcement', observed_via: 'Directly opened official notice. It names 18 selected members, identifies 千葉恵里・西川怜・横山結衣・谷口めぐ as first-time selections, and says 本田仁美 returned to the AKB48 selection after IZ*ONE. The notice reports the announcement aired on the new TV Tokyo program at July 6 25:35 (July 7 by local date). This proves the public selection announcement, not a player’s viewing or any personal reaction.', content_sensitivity: 'public_selection_and_member_roster', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1173'] },
  { id: 'AKB15-S1180', title: 'ORICON：7月17日「音楽の日2021」首次披露與岡田奈々公開發言', url: 'https://www.oricon.co.jp/news/2200628/full/', published_at: '2021-07-17T16:39:00+09:00', publication_date_status: 'Contemporaneous ORICON report published 2021-07-17 16:39 JST.', retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_national_entertainment_media', observed_via: 'Directly opened contemporaneous report. It says AKB48 first performed 「根も葉もRumor」 on TBS 「音楽の日2021」, identifies 岡田奈々 as center and reproduces her short pre-performance greeting. The report also distinguishes selected 柏木由紀 from that particular song performance; no reason beyond the report’s account is used in H210, and no audience reaction is universalized.', content_sensitivity: 'public_broadcast_and_attributed_member_statement', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1174'] },
  { id: 'AKB15-S1181', title: 'AKB48 Team 8官方：「根も葉もRumor -1half-へとへとver.」', url: 'https://www.akb48team8.jp/news/list/20210813-417734903647450.php', published_at: '2021-08-13', publication_date_status: 'Official Team 8 page dated 2021-08-13.', retrieved_at: '2026-10-29', source_level: 'A_official_dance_practice_release_and_production_account', observed_via: 'Directly opened official Team 8 report. It describes repeated dancing in a hot gym, a one-take practice video under fatigue/time constraints, names choreographer 神田橋純, and says 柏木由紀 did not take part in this version while 小田えりな substituted. It is an official promotional account, not a medical record or proof every selected member took part.', content_sensitivity: 'public_group_performance_and_member_work', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1175'] },
  { id: 'AKB15-S1182', title: 'ORICON：『根も葉もRumor』MV公開與拍攝敘事', url: 'https://www.oricon.co.jp/news/2205406/full/', published_at: '2021-08-31T20:00:00+09:00', publication_date_status: 'Contemporaneous ORICON report dated 2021-08-31.', retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_national_entertainment_media', observed_via: 'Directly opened ORICON report about the MV release. It describes the three-day shoot at 伊東市立宇佐美中学校, the high-school dance-club documentary concept and the 98-person schoolyard scene. The 80 outside dancers and 18 AKB48 members remain production headcount, not real classmates or school enrollment.', content_sensitivity: 'public_music_video_production', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1176'] },
  { id: 'AKB15-S1183', title: 'AKB48官方：full-size舞蹈練習影片與TikTok完成排練直播', url: 'https://www.akb48.co.jp/news/detailpage/68345856', published_at: '2021-10-04', publication_date_status: 'Official notice dated 2021-10-04; says video released before that evening’s CDTV appearance.', retrieved_at: '2026-10-29', source_level: 'A_official_full_size_dance_video_release', observed_via: 'Directly opened official notice. It says the full-size dance-practice video was released on YouTube; the choreography was completed during a release-day AKB48 TikTok lesson stream on 2021-09-29, and the video was filmed before the planned CDTV TV first performance. It describes new formation details; individual viewer access and the TikTok live audience are unknown.', content_sensitivity: 'public_music_video_release_and_live_lesson', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1177'] },
  { id: 'AKB15-S1184', title: 'AKB48官方：10月4日CDTV full-size首次電視披露預告及18人名單', url: 'https://www.akb48.co.jp/news/detailpage/68268289', published_at: '2021-10-04', publication_date_status: 'Official same-day broadcast notice dated 2021-10-04.', retrieved_at: '2026-10-29', source_level: 'A_official_television_appearance_notice', observed_via: 'Directly opened official notice. It scheduled AKB48 on TBS 「CDTVライブ！ライブ！4時間スペシャル」 and described 「根も葉もRumor」 as the full-size TV first performance, listing 18 members. The notice itself is a pre-broadcast plan; H210 pairs it with TBS’s dated archive and next-day reporting rather than treating the list alone as completed personal attendance.', content_sensitivity: 'public_broadcast_schedule_and_scheduled_roster', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1178'] },
  { id: 'AKB15-S1185', title: 'TBS官方：CDTV 2021年10月4日播出檔案', url: 'https://www.tbs.co.jp/cdtv_livelive/archives/20211004.html', published_at: '2021-10-04', publication_date_status: 'TBS archive identifies the broadcast edition as 2021-10-04.', retrieved_at: '2026-10-29', source_level: 'A_broadcaster_episode_archive', observed_via: 'Directly opened TBS archive. It records the four-hour special aired on 2021-10-04 and lists AKB48 among the artists. It does not provide a song-level set list, so the exact Root Rumor performance is not inferred from this page alone.', content_sensitivity: 'public_broadcast_archive_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1178'] },
  { id: 'AKB15-S1186', title: 'RBB TODAY：10月4日CDTV披露與同期反應報道', url: 'https://s.rbbtoday.com/article/2021/10/05/192608.html', published_at: '2021-10-05T00:55:00+09:00', publication_date_status: 'Contemporaneous report published 2021-10-05 00:55 JST.', retrieved_at: '2026-10-29', source_level: 'B_contemporaneous_entertainment_media_followup', observed_via: 'Directly opened report published the morning after the broadcast. It describes the full-length 「根も葉もRumor」 performance on CDTV and quotes the presenter’s prompt and 岡田奈々’s short response; online reaction is reported by the outlet and is not generalized to all viewers.', content_sensitivity: 'public_broadcast_report_and_attributed_reaction', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1178'] },
  { id: 'AKB15-S1187', title: 'AKB48官方：映像倉庫《根も葉もRumor初披露が迫る一週間に密着》上架', url: 'https://www.akb48.co.jp/news/detailpage/75683970', published_at: '2021-11-05', publication_date_status: 'Official title notice dated 2021-11-05.', retrieved_at: '2026-10-29', source_level: 'A_official_paid_archive_release_notice', observed_via: 'Directly opened official notice. It announces a one-week documentary following preparation for the July TV debut, names the title 「根も葉もRumor初披露が迫る一週間に密着」, links a short public preview, and states the service then cost ¥1,078 per month. This does not establish that the full documentary remains available today or that an individual had a subscription or regional access.', content_sensitivity: 'public_subscription_catalog_and_preview', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1179'] },
];

const claimRows = [
  { id: 'AKB15-C1173', claim: 'AKB48官方2021-07-07公告記錄58th單曲「根も葉もRumor」18人選拔，並說明選拔公布在新節目首集（7月6日25:35 JST，即7月7日凌晨）播放。千葉恵里、西川怜、横山結衣、谷口めぐ為首次選拔；本田仁美在IZ*ONE活動後回到AKB48選拔。這是公開名單及其公開披露日期，不代表角色當晚收看或成員有特定私人感受。', source_ids: ['AKB15-S1179'], event_date: '2021-07-07', known_since: '2021-07-07', date_precision: 'official announcement page date; broadcast time is July 6 at 25:35 JST', verification_status: 'verified_official_18_member_selection_and_four_first_time_selections', scope: 'Keep the announcement date, scheduled television broadcast, selected status and each later performance separate. No player exposure or private reaction is inferred.', sensitivity: 'public_selection_roster', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1174', claim: 'ORICON同期報道指出AKB48於2021-07-17在TBS「音楽の日2021」首次披露58th單曲，岡田奈々擔任Center並在演出前表示會與全員一起全力表演。報道亦區分選拔名單與當日這首歌的出演；柏木由紀在選拔內但未參加當次新歌披露。該出席差異不推定原因、私人健康細節或玩家感受。', source_ids: ['AKB15-S1180'], event_date: '2021-07-17', known_since: '2021-07-17', date_precision: 'same-day contemporaneous report', verification_status: 'verified_contemporaneous_report_of_first_song_performance_and_attributed_center_statement', scope: 'Attribute the words and attendance distinction to ORICON; do not generalize online reaction or invent the reasons behind an absence.', sensitivity: 'public_broadcast_and_attributed_member_statement', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1175', claim: 'AKB48 Team 8官方2021-08-13以「-1half-へとへとver.」發布舞蹈練習影片，官方文章描述成員在炎熱場地反覆練習後一鏡拍攝，並稱因未參加該版練習的柏木由紀由小田えりな代替。官方文章把疲勞與「へとへと」寫成宣傳敘事；此批只為小田えりな記錄一筆確有具名的替補公開工作，不把其餘成員逐一推定為出席者。', source_ids: ['AKB15-S1181'], event_date: '2021-08-13', known_since: '2021-08-13', date_precision: 'official video-release date and official account of the filming', verification_status: 'verified_official_video_release_and_named_oda_substitution', scope: 'Use the public substitute credit and group production context only; no private health claim, complete cast, or compulsory strenuous play route is inferred.', sensitivity: 'public_group_work_and_named_substitute', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1176', claim: 'ORICON於2021-08-31報道「根も葉もRumor」MV公開，記錄三日在伊東市立宇佐美中学校拍攝、高中舞蹈部紀錄片式故事設定及校庭98人場面。80名三重高校ダンス部學生與18名AKB48成員是製作參演人數；MV角色／校服不等於真實就讀經歷。岡田奈々的Center公開話語由該報道引述，屬一次公開工作發言。', source_ids: ['AKB15-S1182'], event_date: '2021-08-31', known_since: '2021-08-31', date_precision: 'contemporaneous MV-release report', verification_status: 'verified_contemporaneous_mv_release_and_production_description', scope: 'Keep fictional MV roles separate from biographies and school histories. Do not convert production numbers to audience size or fan counts.', sensitivity: 'public_music_video_and_attributed_comment', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1177', claim: 'AKB48官方2021-10-04公告稱full-size舞蹈練習影片已在YouTube公開，完整編舞於9月29日發售日的AKB48 TikTok練習直播中完成，並在當晚CDTV首次電視披露前拍攝。可記錄「先網上完整舞蹈影片、後電視播出」的相鄰時間點；公告不證明某角色使用TikTok、看到影片或身處可收看地區。', source_ids: ['AKB15-S1183'], event_date: '2021-09-29/2021-10-04', known_since: '2021-10-04', date_precision: 'official 2021-10-04 release notice describing 2021-09-29 TikTok live', verification_status: 'verified_official_full_size_video_release_and_tiktok_lesson_account', scope: 'The live lesson is described in an official after-event notice; individual cast, viewer count and regional access remain unknown.', sensitivity: 'public_music_release_and_social_live_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1178', claim: 'AKB48官方預告2021-10-04在CDTV全尺寸電視首披露，列出18名預定出演成員；TBS官方檔案確認當日四小時節目播出並列AKB48為出演者，但該檔案沒有歌曲setlist。RBB於翌日報道則記載「根も葉もRumor」full-size表演已在節目披露。故可把群體表演列為由預告、節目播出紀錄及同期報道交叉支持的完成事件，不把官方預告名單自動當作18人的逐人完成出席證明。', source_ids: ['AKB15-S1184', 'AKB15-S1185', 'AKB15-S1186'], event_date: '2021-10-04', known_since: '2021-10-04', date_precision: 'official same-day schedule and broadcaster archive, cross-checked against next-day media report', verification_status: 'verified_group_broadcast_and_song_performance; full individual attendance not independently confirmed', scope: 'Use as a group event. Preserve the distinction between scheduled lineup and individually verified attendance; report audience reactions only as outlet-attributed.', sensitivity: 'public_broadcast_and_scheduled_cast', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1179', claim: 'AKB48官方於2021-11-05公告映像倉庫上架「根も葉もRumor初披露が迫る一週間に密着」，內容簡介稱跟拍7月電視初披露前的準備，並提供短版預告；公告當時列映像倉庫月費1,078円。這是後來付費回看的公開入口及歷史標價，不代表今天仍可觀看、玩家當時已訂閱或海外帳戶可用。', source_ids: ['AKB15-S1187'], event_date: '2021-11-05', known_since: '2021-11-05', date_precision: 'dated official paid-catalog release notice', verification_status: 'verified_official_title_synopsis_preview_and_historical_price', scope: 'Distinguish a public teaser from the full subscription documentary. No current availability or player purchase is inferred.', sensitivity: 'public_subscription_catalog_and_documentary_preview', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
];

const stagedByName = new Map(staged.map((person) => [person.name_ja, person]));
const discoveryByName = new Map(discoveries.map((person) => [person.name_ja, person]));
const selectedNames = ['大西桃香', '岡田奈々', '岡部麟', '小栗有以', '柏木由紀', '久保怜音', '倉野尾成美', '下尾みう', '谷口めぐ', '千葉恵里', '西川怜', '本田仁美', '向井地美音', '武藤十夢', '村山彩希', '山内瑞葵', '横山由依', '横山結衣'];
const firstSelectNames = new Set(['千葉恵里', '西川怜', '横山結衣', '谷口めぐ']);
if (selectedNames.length !== 18 || new Set(selectedNames).size !== 18) throw new Error('H210 official selection list must contain exactly 18 unique names.');
const selectedPeople = selectedNames.map((name) => {
  const matches = [stagedByName.get(name), discoveryByName.get(name)].filter(Boolean);
  if (matches.length !== 1) throw new Error(`H210 selection member must resolve to one shared identity: ${name}`);
  return matches[0];
});
const oda = stagedByName.get('小田えりな');
const okada = stagedByName.get('岡田奈々');
if (!oda || !okada) throw new Error('H210 cannot resolve 小田えりな and 岡田奈々.');

function ensureDatePresence(person, date, sourceId, description) {
  person.membership_years_verified ??= [];
  person.membership_intervals_verified ??= [];
  person.source_ids ??= [];
  const year = Number(date.slice(0, 4));
  const wasVerified = person.membership_years_verified.includes(year);
  person.membership_years_verified = [...new Set([...person.membership_years_verified, year])].sort((a, b) => a - b);
  person.source_ids = [...new Set([...person.source_ids, sourceId])];
  if (!person.membership_intervals_verified.some((row) => row.activity_presence_at === date && row.source_ids?.includes(sourceId))) {
    person.membership_intervals_verified.push({
      valid_from: null, valid_to: null, activity_presence_at: date,
      interval_type: `${description}; date-specific public AKB48 activity only`,
      source_ids: [sourceId],
      verification_status: 'official public activity on this date only; no formal accession, departure, or continuous interval inferred',
      scope: 'This source supports only one date-specific activity slice; do not infer membership before or after the recorded date.',
    });
  }
  return !wasVerified;
}

let newMemberYears = 0;
for (const person of selectedPeople) if (ensureDatePresence(person, '2021-07-07', 'AKB15-S1179', 'officially named in the 58th single selection announcement')) newMemberYears += 1;
if (ensureDatePresence(oda, '2021-08-13', 'AKB15-S1181', 'officially named as the dance-practice substitute')) newMemberYears += 1;
if (newMemberYears !== 14) throw new Error(`H210 expected 14 new unique member-years from 18 selected members and 小田えりな; found ${newMemberYears}`);

const existingEvents = new Map(events.map((row) => [row.id, row]));
const selectionEvent = existingEvents.get('akb-2021-58th-selection-firsts-and-honda-return');
const practiceEvent = existingEvents.get('akb-2021-root-rumor-dance-practice-video');
const mvEvent = existingEvents.get('akb-2021-root-rumor-high-school-dance-mv');
if (!selectionEvent || !practiceEvent || !mvEvent) throw new Error('H210 could not find the existing selection, practice, and MV events to enrich.');
selectionEvent.source_ids = [...new Set([...(selectionEvent.source_ids ?? []), 'AKB15-S1179', 'AKB15-S1180'])];
selectionEvent.claim_ids = [...new Set([...(selectionEvent.claim_ids ?? []), 'AKB15-C1173', 'AKB15-C1174'])];
selectionEvent.scope_note = `${selectionEvent.scope_note ?? ''} Official selection announcement (July 7) is distinct from the July 17 first performance. Four first-time selection members and 本田仁美’s return are public roster facts; player viewing and private reactions remain unknown.`.trim();
selectionEvent.actual_attendance = 'Official selection announcement identifies 18 selected members; contemporaneous reporting confirms the July 17 first performance with 岡田奈々 at center. This does not establish that each selected member appeared in that first song performance.';
practiceEvent.source_ids = [...new Set([...(practiceEvent.source_ids ?? []), 'AKB15-S1181'])];
practiceEvent.claim_ids = [...new Set([...(practiceEvent.claim_ids ?? []), 'AKB15-C1175'])];
practiceEvent.scope_note = `${practiceEvent.scope_note ?? ''} The official Team 8 retelling describes a one-take 「へとへとver.」 and specifically names 小田えりな as 柏木由紀’s substitute for that video; it does not give a complete participant roster.`.trim();
mvEvent.source_ids = [...new Set([...(mvEvent.source_ids ?? []), 'AKB15-S1182'])];
mvEvent.claim_ids = [...new Set([...(mvEvent.claim_ids ?? []), 'AKB15-C1176'])];
mvEvent.scope_note = `${mvEvent.scope_note ?? ''} ORICON adds a contemporaneous account of the MV release and schoolyard sequence; fictional school roles remain separate from biographies.`.trim();

const eventRows = [
  { id: 'akb-2021-root-rumor-full-size-practice-and-cdtv-2021-10-04', generation: 1, member_ids: [], member_names_ja: ['AKB48'], event_date: '2021-09-29/2021-10-04', known_since: '2021-10-04', kind: 'release_day_tiktok_dance_lesson_full_size_video_and_tv_broadcast', source_ids: ['AKB15-S1183', 'AKB15-S1184', 'AKB15-S1185', 'AKB15-S1186'], claim_ids: ['AKB15-C1177', 'AKB15-C1178'], verification_status: 'official full-size practice notice; broadcaster archive confirms the date and AKB48 appearance; next-day report confirms the song-level performance; individual attendance not fully checked', actual_attendance: 'TBS archive confirms the four-hour program aired and lists AKB48; RBB next-day coverage describes the full-size Root Rumor performance. Official advance lineup is retained as scheduled cast only, not 18 individual completed appearances.', playability: 'research_only; a short social-media lesson can lead into a full-length public practice video and a scheduled evening broadcast, while each route depends on time, device, household, region, and voluntary attention.', scope_note: 'The 2021-09-29 TikTok choreography lesson, 2021-10-04 YouTube practice release, and 2021-10-04 TV segment are linked but separate access moments. Do not infer a character watched the stream or broadcast; TBS archive is not a song set list; the named official 18-person pre-show list is not an individually verified completion roster.' },
  { id: 'akb-2021-root-rumor-one-week-documentary-release-2021-11-05', generation: 1, member_ids: [], member_names_ja: ['AKB48'], event_date: '2021-11-05', known_since: '2021-11-05', kind: 'paid_archive_documentary_release_on_single_preparation', source_ids: ['AKB15-S1187'], claim_ids: ['AKB15-C1179'], verification_status: 'verified_official_title_synopsis_preview_and_historical_subscription_price', actual_attendance: 'Official notice says the documentary was made available in the paid video service on 2021-11-05; individual subscription, viewing, and current availability are unknown.', playability: 'research_only; a short public teaser may prompt a budget/access decision about the longer archive, with free-to-skip or later-summary paths remaining valid.', scope_note: 'The documentary covers one week before the July first performance according to the official synopsis; it is not the full rehearsal history or a permanent free archive.' },
];
for (const row of eventRows) if (existingEvents.has(row.id)) throw new Error(`H210 event already exists: ${row.id}`);

const memberRows = [];
for (const person of selectedPeople) {
  const cohort = person.cohort ?? person.cohort_memberships?.[0]?.cohort ?? person.cohort_memberships?.[0]?.cohort_label ?? 'unknown';
  const generationMatch = String(cohort).match(/^(\d+)期$/);
  const firstTime = firstSelectNames.has(person.name_ja);
  const returned = person.name_ja === '本田仁美';
  memberRows.push({
    id: `akb15-member-h210-selection-${person.id.split(':').at(-1)}-20210707`,
    generation: generationMatch ? Number(generationMatch[1]) : null, cohort,
    member_id: person.id, member_name_ja: person.name_ja,
    event_date: '2021-07-07', announcement_date: '2021-07-07', known_since: '2021-07-07',
    kind: '2021_58th_single_selection_announcement_member_topic',
    topic_group: 'akb48_2021_58th_single_selection_announcement_shared',
    related_event_id: 'akb-2021-58th-selection-firsts-and-honda-return', related_event_ids: ['akb-2021-58th-selection-firsts-and-honda-return'],
    source_ids: ['AKB15-S1179'], claim_ids: ['AKB15-C1173'],
    verification_status: 'Official notice names this member among the 18 selected. The roster milestone is a shared group topic; selection does not prove appearance in every subsequent performance.',
    content_sensitivity: 'public_selection_announcement', member_year_counted: true,
    participation_role: firstTime ? 'The official announcement identifies this member as a first-time 58th single selection; no private reaction is attributed.' : returned ? 'The official announcement identifies this member in the 18-person selection after IZ*ONE activity; no personal meaning is inferred.' : 'Officially named in the 18-person 58th single selection; represented as a shared roster announcement, not an individualized biography.',
    research_target_tier: 'historical_member_topic_reference_non_mandatory',
    date_precision: 'Official announcement page dated 2021-07-07; program broadcast time was July 6 at 25:35 JST.',
    scope_note: 'One shared group topic for the 18 names. Do not infer player viewing, individual stage appearance, private emotions, or a formal accession date.',
  });
}
memberRows.push({
  id: 'akb15-member-h210-oda-erina-dance-practice-substitute-20210813', generation: null, cohort: oda.cohort ?? 'チーム8',
  member_id: oda.id, member_name_ja: '小田えりな', event_date: '2021-08-13', announcement_date: '2021-08-13', known_since: '2021-08-13',
  kind: '2021_root_rumor_dance_practice_named_substitute_public_work', topic_group: 'akb48_2021_root_rumor_1half_practice_substitute_oda',
  related_event_id: 'akb-2021-root-rumor-dance-practice-video', related_event_ids: ['akb-2021-root-rumor-dance-practice-video'],
  source_ids: ['AKB15-S1181'], claim_ids: ['AKB15-C1175'],
  verification_status: 'Official Team 8 account names 小田えりな as substitute for 柏木由紀 in this specific practice video.',
  content_sensitivity: 'public_performance_credit', member_year_counted: true,
  participation_role: 'Named substitute in the official 「-1half-へとへとver.」 dance-practice video; this is a specific public work credit, not an inferred member preference or private exchange.',
  research_target_tier: 'historical_member_topic_reference_non_mandatory', date_precision: 'Official video-release date.',
  scope_note: 'Only the named substitution is recorded. Do not infer the cause of another member’s absence or the complete video cast.',
});
memberRows.push({
  id: 'akb15-member-h210-okada-nana-58th-first-performance-center-20210717', generation: 14, cohort: '14期',
  member_id: okada.id, member_name_ja: '岡田奈々', event_date: '2021-07-17', announcement_date: '2021-07-17', known_since: '2021-07-17',
  kind: '2021_58th_first_tv_performance_center_and_public_statement', topic_group: 'akb48_2021_root_rumor_center_public_comment',
  related_event_id: 'akb-2021-58th-selection-firsts-and-honda-return', related_event_ids: ['akb-2021-58th-selection-firsts-and-honda-return'],
  source_ids: ['AKB15-S1180'], claim_ids: ['AKB15-C1174'],
  verification_status: 'Contemporaneous ORICON report names 岡田奈々 as center at the first broadcast performance and attributes a short pre-performance statement to her.',
  content_sensitivity: 'public_broadcast_work_and_attributed_words', member_year_counted: true,
  participation_role: 'Center for the reported first performance; her public greeting is paraphrased as a commitment to perform with the group’s energy. Do not present the line as a personal message to the player.',
  research_target_tier: 'historical_member_topic_reference_non_mandatory', date_precision: 'Same-day media report.',
  scope_note: 'This is a dated public work moment. Fan interpretations and audience reactions remain individual fictional/player perceptions.',
});
if (memberRows.length !== 20 || new Set(memberRows.map((row) => row.id)).size !== memberRows.length) throw new Error('H210 expected 20 unique member event candidates.');

const matrixRow = {
  id: 'H210', subject: '2021「根も葉もRumor」：初選拔、へとへとpractice、full-size與後看紀錄片', year_range: '2021',
  claim_ids: claimRows.map((row) => row.id), claim_source: paths.claims,
  research_status: 'official selection notice, first TV performance, official tired-version practice-video account, MV reporting, release-day TikTok lesson/full-size practice, CDTV broadcast cross-check, and later paid documentary notice; 18 date-limited selection slices plus Oda and Okada public-work candidates',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the 2021-07-07 selected roster distinct from the July 17 song debut and the October 4 full-size broadcast; preserve the four first-selection names and 本田仁美’s return as public roster facts, not player memories. Add only date-specific activity-presence slices based on the dated official announcements; leave joined_at and last_enrolled_at unchanged. Keep the August 13 「へとへと」 report as attributed official production narrative, name 小田えりな only as the credited substitute, and do not infer the complete cast. Treat the MV’s school setting as fictional and the 80+18 count as production headcount. Link the September 29 TikTok lesson, October 4 video, TBS archive, and next-day report as separate evidence layers; an official schedule is not individual attendance. Preserve the November 5 one-week documentary as a paid historical route at the then-listed price; current service access remains unknown. All content remains research-only; runtime/save/replay and frozen v0.11 are unchanged.',
  evidence: [
    ...sourceRows.map((row) => `${paths.sources}#${row.id}`),
    ...claimRows.map((row) => `${paths.claims}#${row.id}`),
    ...[...eventRows, selectionEvent, practiceEvent, mvEvent].map((row) => `${paths.events}#${row.id}`),
    ...memberRows.map((row) => `${paths.memberEvents}#${row.id}`),
    `${paths.staged}#2021-07-07-selection-date-slices`, `${paths.staged}#2021-08-13-oda-date-slice`, `${paths.discoveries}#2021-07-07-murayama-date-slice`,
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Adds nine sources, seven claims, two group events, three enriched group records, 20 member event candidates, and 14 unique verified member-years. Four first-time selections are part of one shared selection-announcement topic; no fictional dialogue, private feelings, individual attendance from a schedule, current paid-stream availability, or continuous membership dates are inferred.',
};

if (sourceRows.some((row) => sources.some((old) => old.id === row.id)) || claimRows.some((row) => claims.some((old) => old.id === row.id))) throw new Error('H210 source or claim ID collision.');
const memberIds = new Set(memberEvents.map((row) => row.id));
if (memberRows.some((row) => memberIds.has(row.id))) throw new Error('H210 member-event ID collision.');
const eventIds = new Set(events.map((row) => row.id));
if (eventRows.some((row) => eventIds.has(row.id))) throw new Error('H210 event ID collision.');

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(...eventRows);
memberEvents.push(...memberRows);
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.memberEvents, memberEvents);
write(paths.staged, staged);
write(paths.discoveries, discoveries);
write(paths.matrix, matrix);

console.log(JSON.stringify({ batch: 'H210', added: { sources: sourceRows.length, claims: claimRows.length, groupEvents: eventRows.length, enrichedGroupEvents: 3, memberEventCandidates: memberRows.length, newVerifiedMemberYears: newMemberYears }, totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, uniqueMemberYearsBeforeRebuild: 'rebuild coverage', matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap } }, null, 2));
