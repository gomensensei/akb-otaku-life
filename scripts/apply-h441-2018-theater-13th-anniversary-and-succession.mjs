import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backup = 'output/r15/backups/H441-2026-11-17-preapply';
const milestone = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: milestone + 'sources.json', claims: milestone + 'claims.json', events: milestone + 'events.json', memberEvents: milestone + 'member-events.json',
  coverage: chronology + 'member-year-coverage.json', roster: chronology + 'member-roster-register.json', summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs', readme: 'README.md',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', reportIndex: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', report: 'docs/research/akb-2018-theater-13th-anniversary-succession-h441.md',
};
const sourceIds = Array.from({ length: 7 }, (_, i) => 'AKB15-S' + (1810 + i));
const claimIds = Array.from({ length: 8 }, (_, i) => 'AKB15-C' + (1872 + i));
const eventIds = [
  'akb-2018-theater-13th-anniversary-schedule-2018-11-24',
  'akb-2018-theater-13th-anniversary-109-members-57-singles-as-run-2018-12-08',
  'akb-2018-theater-13th-anniversary-live-and-archive-notices-2018-12-08',
  'akb-2018-theater-13th-anniversary-five-research-member-promotions-2018-12-08',
  'akb-2018-theater-13th-anniversary-general-manager-succession-nomination-2018-12-08',
  'akb-2019-tdc-concert-and-request-hour-schedule-announced-2018-12-08',
  'akb-2018-theater-13th-anniversary-108-member-photo-product-2018-12-08',
];
const topicIds = {
  promotions: 'akb_2018_13th_anniversary_five_research_member_promotions',
  succession: 'akb_2018_yokoyama_mukaichi_general_manager_succession_nomination',
  minegishi: 'akb_2018_minegishi_13th_anniversary_history_performance',
  okabe: 'akb_2018_okabe_anniversary_photo_mount_design',
  fujita: 'akb_2018_fujita_anniversary_photo_schedule_omission',
};
const readText = p => readFileSync(resolve(root, p), 'utf8');
const readJson = p => JSON.parse(readText(p));
const writeText = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const must = (ok, message) => { if (!ok) throw new Error(message); };
const addUnique = (array, value) => { if (!array.includes(value)) array.push(value); };
const addMany = (array, values) => values.forEach(value => addUnique(array, value));
const replaceOnce = (text, before, after, message) => { must(text.includes(before), message); return text.replace(before, after); };
const source = (id, title, url, date, retrieval, level, observation, claims) => ({
  id, title, url, published_at: date, publication_date_status: 'source page or archive date; scoped to the information described', retrieved_at: '2026-11-17',
  retrieval_status: retrieval, source_level: level, observed_via: observation, content_sensitivity: 'public_event_or_product_metadata',
  rights_status: 'Metadata and limited factual paraphrase only; no images, video, music or full transcript copied.', claims,
});
const claim = (id, text, sources, eventDate, knownSince, precision, status, scope) => ({
  id, claim: text, source_ids: sources, event_date: eventDate, known_since: knownSince, date_precision: precision, verification_status: status, scope,
});
const groupEvent = (id, date, known, kind, title, sources, claims, verification, actual, access, scope) => ({
  id, generation: null, member_ids: [], member_names_ja: [], event_date: date, known_since: known, kind, title,
  source_ids: sources, claim_ids: claims, verification_status: verification, actual_attendance: actual,
  playability: 'research_only; let awareness, schedule fit, application, travel, cost, stamina, family duties and work leave resolve separately. Include one-part attendance, both parts, stream, later recap, skip and no exposure; never guarantee a ticket or personal member contact.',
  access, scope_note: scope,
});

const sourceRows = readJson(files.sources), claimRows = readJson(files.claims), eventRows = readJson(files.events);
const memberRows = readJson(files.memberEvents), coverage = readJson(files.coverage), roster = readJson(files.roster);
const summary = readJson(files.summary), matrix = readJson(files.matrix);
let validator = readText(files.validator);
const mutablePaths = Object.values(files).filter(p => p !== files.report);
const backupExists = existsSync(resolve(root, backup));
must(!backupExists || mutablePaths.every(path => existsSync(resolve(root, backup, path)) && readText(path) === readFileSync(resolve(root, backup, path), 'utf8')),
  'H441 backup exists but the live pre-apply snapshot has changed; inspect before proceeding.');
must(summary.latest_research_batch === 'H440' && summary.latest_research_validator_result?.passed === 448 && summary.latest_research_validator_result?.failed === 0 &&
  summary.sources === 1807 && summary.claims === 1864 && summary.group_event_research_rows === 1371 && summary.member_event_candidates === 4639 &&
  summary.known_verified_member_year_records === 1163 && summary.verified_member_year_denominator === null && roster.date_evidence.length === 3083 &&
  matrix.counts.rows === 428 && matrix.counts.checks === 427 && matrix.counts.gap === 410,
  'H441 preflight differs from validated H440 checkpoint; refusing to append.');
must(!existsSync(resolve(root, files.report)) && !matrix.rows.some(row => row.id === 'H441') &&
  sourceIds.every(id => !sourceRows.some(row => row.id === id)) && claimIds.every(id => !claimRows.some(row => row.id === id)) &&
  eventIds.every(id => !eventRows.some(row => row.id === id)) && !memberRows.some(row => row.id.startsWith('akb15-member-h441-')),
  'H441 IDs, topics or report already exist; refusing to overwrite.');
for (const path of mutablePaths) must(existsSync(resolve(root, path)), 'H441 expected file missing: ' + path);
if (!backupExists) {
  mkdirSync(resolve(root, backup), { recursive: true });
  for (const path of mutablePaths) { const destination = resolve(root, backup, path); mkdirSync(dirname(destination), { recursive: true }); copyFileSync(resolve(root, path), destination); }
}

const sourcesAdded = [
  source(sourceIds[0], 'AKB48官方：劇場13周年特別記念公演預告與票務安排', 'https://www.akb48.co.jp/news/detailpage/31947863', '2018-11-24', 'direct official article opened; planned lineup and attendance are separate', 'A_official_event_schedule', 'https://www.akb48.co.jp/news/detailpage/31947863', [claimIds[0], claimIds[1]]),
  source(sourceIds[1], 'ORICON：劇場13周年109人演出、57首單曲全曲與當日發表', 'https://www.oricon.co.jp/news/2125010/full/', '2018-12-08', 'contemporaneous report opened; counts attributed to ORICON', 'B_contemporaneous_media_report', 'https://www.oricon.co.jp/news/2125010/full/', [claimIds[1], claimIds[2], claimIds[5], claimIds[7]]),
  source(sourceIds[2], 'AKB48官方NEWS：研究生五人昇格通知（搜尋索引可見；原細頁404）', 'https://www.akb48.co.jp/news/detailpage/32205214', '2018-12-08', 'official search-index result exposed the notice text; direct page returned 404; names cross-checked with ORICON', 'A_official_notice_indexed_article_unavailable_directly', 'official search result plus ORICON contemporaneous report; underlying official article not retrieved', [claimIds[4]]),
  source(sourceIds[3], 'AKB48官方：13:00前半部DMM直播及30日回看公告', 'https://www.akb48.co.jp/news/detailpage/32204177', '2018-12-08', 'direct official notice opened; service describes live delivery and same-day archive window', 'A_official_stream_access_notice', 'https://www.akb48.co.jp/news/detailpage/32204177', [claimIds[3]]),
  source(sourceIds[4], 'AKB48官方：13周年集合写真售賣與108人拍攝說明', 'https://www.akb48.co.jp/news/detailpage/32204529', '2018-12-08', 'direct official notice opened; product and photo participant count only', 'A_official_product_notice', 'https://www.akb48.co.jp/news/detailpage/32204529', [claimIds[5]]),
  source(sourceIds[5], 'AKB48官方NEWS索引：12月8日13:00／17:30兩部配信公告標題', 'https://www.akb48.co.jp/news/?date=2018-12-10', '2018-12-08', 'official archive directly opened; both dated titles listed, only the first-part detail page retrieved', 'A_official_news_archive_index', 'https://www.akb48.co.jp/news/?date=2018-12-10', [claimIds[3]]),
  source(sourceIds[6], 'ORICON：横山由依指名向井地美音為次期総監督', 'https://www.oricon.co.jp/news/2125084/full/', '2018-12-08', 'contemporaneous report opened; nomination and conditional succession are not an immediate handover', 'B_contemporaneous_media_report', 'https://www.oricon.co.jp/news/2125084/full/', [claimIds[6]]),
];
sourceRows.push(...sourcesAdded);
const claimsAdded = [
  claim(claimIds[0], '官方於2018-11-24預告12月8日劇場13周年公演，計劃109名成員參加；因13年曲目未能納入一般晚間時段，改為13:00與17:30兩部、含中場休息的長時公演。', [sourceIds[0]], '2018-12-08', '2018-11-24', 'day', 'official_schedule_announcement', '預告不代表玩家知情、申請、抽中、到場或完成全場。'),
  claim(claimIds[1], 'ORICON於12月8日報道109名成員在前後兩部共約六小時全曲演出57首單曲標題曲；官方預告另列票價、年齡／同行條件與後半部再抽入場順序。', [sourceIds[0], sourceIds[1]], '2018-12-08', '2018-12-08', 'day', 'official_schedule_plus_contemporaneous_as_run_report', '109為報道總數，不把預告名單逐一升格為完全核實的as-run名單；席位抽選機率與個人結果未知。'),
  claim(claimIds[2], 'ORICON描述演出由「会いたかった」起按發行順序回顧單曲，並以峯岸みなみ等成員的舞台與劇場回憶連結團體歷史；首次公演「20名成員／7名觀眾」僅作該報道的回顧敘述。', [sourceIds[1]], '2018-12-08', '2018-12-08', 'day', 'contemporaneous_reported_program_and_retrospective', '不把媒體的歷史敘事寫成全體粉絲共同記憶或原始2005年名冊核對。'),
  claim(claimIds[3], '官方公告確認前半部13:00 DMM直播及當日23時起30日限定回看；官方索引另列17:30後半部配信標題，但其細頁與回看條款本批未取回。', [sourceIds[3], sourceIds[5]], '2018-12-08', '2018-12-08', 'day', 'official_first_part_detail_plus_two_archive_titles', '不推斷境外可看性、個人訂閱、實際播放成功或觀眾數。'),
  claim(claimIds[4], '官方索引的昇格公告與ORICON報道指研究生山根涼羽、長友彩海、矢作萌夏、大盛真歩、多田京加於12月8日分別獲昇格至Team A、K、K、B、4；官方通知亦說五人仍預定出演研究生TDC公演及「パジャマドライブ」，禮物受理另有2019年1月1日後所屬隊公演出演條件。', [sourceIds[2], sourceIds[1]], '2018-12-08', '2018-12-08', 'day', 'official_indexed_notice_and_contemporaneous_report; no new join date inferred', '保留官方細頁不可直讀的來源限制；成員有效加入／轉隊資料不由本事件擅改。'),
  claim(claimIds[5], '官方商品公告稱108人參加周年集合照片拍攝，藤田奈那因拍攝日程未參加；照片含台紙2,000円，台紙由岡部麟設計。此數字是照片人數，不是舞台出席數。', [sourceIds[4], sourceIds[0]], '2018-12-08', '2018-12-08', 'day', 'official_product_notice', '不可將藤田奈那未入照片解讀為缺席整場公演；照片販售及收藏不保證升值或成員回應。'),
  claim(claimIds[6], '横山由依於周年公演公開指名向井地美音為次期総監督；報道稱横山計劃觀察她成長，待認為可託付團體後才交接，故12月8日是提名公開日而非總監督職務即時移交日。', [sourceIds[6], sourceIds[1]], '2018-12-08', '2018-12-08', 'day', 'contemporaneous_reported_nomination_and_conditional_handover', '保留兩人公開工作角色，不加入私人情感或虛構對話。'),
  claim(claimIds[7], 'ORICON報道周年公演公布2019年1月12日至19日TDC各隊／研究生／個人公演及Request Hour行程；本批只錄發表時的預定表，不宣稱其後每場均如期或玩家能參加。', [sourceIds[1]], '2018-12-08', '2018-12-08', 'day', 'contemporaneous_schedule_announcement', '後續實際演出、改期與個人接觸另待查證。'),
];
claimRows.push(...claimsAdded);

const plannedNames = ['加藤玲奈','後藤萌咲','鈴木くるみ','田口愛佳','千葉恵里','西川怜','前田彩佳','宮崎美穂','向井地美音','横山由依','佐藤美波','道枝咲','山根涼羽','佐藤詩識','古川夏凪','本田そら',
  '市川愛美','小嶋真子','込山榛香','下口ひなな','野澤玲奈','藤田奈那','峯岸みなみ','武藤小麟','武藤十夢','茂木忍','安田叶','湯本亜美','長友彩海','岡田梨奈','勝又彩央里','小林蘭','末永祐月','永野恵','矢作萌夏',
  '岩立沙穂','大家志津香','柏木由紀','北澤早紀','久保怜音','佐々木優佳里','高橋朱里','田北香世子','竹内美宥','谷口めぐ','中西智代梨','福岡聖菜','山邊歩夢','播磨七海','大竹ひとみ','大盛真歩','齋藤陽菜',
  '浅井七海','稲垣香織','大森美優','岡田奈々','川本紗矢','佐藤妃星','達家真姫宝','田屋美咲','馬嘉伶','村山彩希','山内瑞葵','黒須遥香','本間麻衣','石綿星南','蔵本美結','多田京加','吉橋柚花',
  '坂口渚沙','横山結衣','谷川聖','佐藤七海','御供茉白','佐藤朱','伊藤きらら','岡部麟','清水麻璃亜','高橋彩音','吉川七瀬','小栗有以','小田えりな','佐藤栞','左伴彩佳','歌田初夏','横道侑里','野田陽菜乃','橋本陽菜','平野ひかる','長久玲奈','高橋彩香','永野芹佳','太田奈緒','山本瑠香','大西桃香','濱咲友菜','中野郁海','奥原妃奈子','人見古都音','奥本陽菜','下尾みう','行天優莉奈','立仙愛理','吉田華恋','川原美咲','寺田美咲','倉野尾成美','山田杏華','藤園麗'];
must(plannedNames.length === 109 && new Set(plannedNames).size === 109, 'H441 official scheduled team list must resolve to 109 unique names.');
const memberIdsByName = new Map(coverage.members.map(row => [row.name_ja, row.id]));
const aliasesToCanonical = { '高橋彩音': '髙橋彩音', '高橋彩香': '髙橋彩香', '濱咲友菜': '濵咲友菜' };
const resolvedPlannedNames = plannedNames.map(name => aliasesToCanonical[name] || name);
const unresolvedPlanned = plannedNames.filter((name, index) => !memberIdsByName.has(resolvedPlannedNames[index]));
const plannedIds = resolvedPlannedNames.map(name => memberIdsByName.get(name)).filter(Boolean);
must(unresolvedPlanned.length === 1 && unresolvedPlanned[0] === '達家真姫宝' && new Set(plannedIds).size === 108,
  'H441 should resolve 108 scheduled names through the shared member table and preserve only the unmatched source name as unresolved.');

const event = (index, date, known, kind, title, src, cls, verification, actual, access, scope) => groupEvent(eventIds[index], date, known, kind, title, src, cls, verification, actual, access, scope);
const groupRows = [
  event(0, '2018-12-08', '2018-11-24', 'anniversary_two_part_long_show_schedule', 'AKB48劇場13周年特別記念公演：昼から夜までの二部制耐久公演', [sourceIds[0]], [claimIds[0]], 'Official advance notice states 109 members were planned; performance completion is supported separately by ORICON.', 'The announcement is verified; no player awareness, application, lottery result or attendance is known.', {
    announced_date: '2018-11-24', scheduled_parts: [{ start: '13:00', label: '前半の部' }, { start: '17:30', label: '後半の部' }], planned_participant_count: 109,
    listed_team_counts: { 'Team A': 16, 'Team K': 19, 'Team B': 17, 'Team 4': 17, 'Team 8': 40 }, planned_member_names_ja: plannedNames,
    resolved_planned_member_ids: plannedIds, unresolved_planned_member_names_ja: unresolvedPlanned, source_spelling_to_canonical_aliases: aliasesToCanonical,
    break_between_parts: true, second_part_new_entry_lottery: true, family_couple_women_remote_area_seat_exceptions: true,
    ticket_price_yen: { general_male: 3900, general_female: 2900, elementary_to_high_school: 2900, preschool: 0 },
    payment_cash_yen_only: true, capacity_250_reported_later: true, ticket_odds: 'unknown',
  }, 'The schedule is a major time-and-stamina commitment; work shifts, school, family duties, distance and whether a player wants one or both halves can change the path.'),
  event(1, '2018-12-08', '2018-12-08', '13th_anniversary_two_part_as_run', 'AKB48劇場13周年：109名、57首單曲的六小時回望', [sourceIds[1], sourceIds[0]], [claimIds[1], claimIds[2]], 'ORICON reports 109 performers, about six hours and 57 full-length single title tracks. It also says the first performance began with 20 members and seven audience members; retain this as the article’s retrospective framing.', 'The two-part anniversary performance took place; individual names are not promoted from the scheduled list into a complete as-run roster.', {
    as_run_member_count_reported: 109, full_length_single_title_songs_reported: 57, duration_reported_hours: 6, two_parts: true,
    history_song_order: 'ORICON says the performance traced singles in release order after opening with 「NO WAY MAN」 and 「会いたかった」.',
    report_retro_story_first_performance_members: 20, report_retro_story_first_performance_audience: 7,
    complete_individual_as_run_roster_verified: false, venue_capacity_reported: 250,
  }, 'The program can connect a first-time fan who recognizes a hit with a long-time fan revisiting different eras; no single response is presumed.'),
  event(2, '2018-12-08', '2018-12-08', 'official_stream_and_catchup_notices', '周年公演的直播與回看入口：前半部條款、後半部索引分開', [sourceIds[3], sourceIds[5]], [claimIds[3]], 'The official detailed notice documents the 13:00 first part, live delivery, same-day 23:00 archive start and 30-day limited archive; the official index separately lists the 17:30 second-part notice title.', 'Notice and access terms are evidenced; no user viewing, successful delivery or overseas eligibility is known.', {
    first_part_start: '13:00', first_part_live_stream_listed: true, first_part_archive_start: 'same day 23:00', first_part_archive_days: 30,
    second_part_start: '17:30', second_part_index_title_listed: true, second_part_detail_retrieved: false,
    device_or_account_cost: 'not researched here', territorial_eligibility: 'unknown', actual_viewers: null, individual_access: 'unknown',
  }, 'A viewer may watch one part, discover the archive late, be blocked by time or location, rely on a recap, or skip. The second-part archive terms remain unknown.'),
  event(3, '2018-12-08', '2018-12-08', 'five_research_students_promoted_announcement', '周年公演夜間發表：五名研究生昇格至各Team', [sourceIds[2], sourceIds[1]], [claimIds[4]], 'The official notice text appears in search indexing but its detail page returned 404; ORICON independently names all five assignments and reports same-day promotion.', 'The announcement is verified for the five named members; later status intervals are not inferred from this group event.', {
    announced_on: '2018-12-08', members_ja: ['山根涼羽','長友彩海','矢作萌夏','大盛真歩','多田京加'],
    assignments: { '山根涼羽': 'Team A', '長友彩海': 'Team K', '矢作萌夏': 'Team K', '大盛真歩': 'Team B', '多田京加': 'Team 4' },
    official_detail_page_directly_read: false, official_says_gifts_after: '2019-01-01 and after appearing in each assigned Team performance',
    five_still_planned_for_2019_research_concert: true, current_pajama_drive_appearances_planned_temporarily: true,
    membership_start_or_team_interval_changed_by_this_import: false,
  }, 'Promotion is a collective public moment, not a purchase reward. A player can celebrate, notice only one familiar member, hear the result later, or remain focused on another story.'),
  event(4, '2018-12-08', '2018-12-08', 'next_general_manager_nomination', '横山由依指名向井地美音為次期総監督', [sourceIds[6], sourceIds[1]], [claimIds[6]], 'Contemporaneous ORICON reporting confirms the public nomination and describes a conditional later handover after observing growth.', 'The nomination occurred; the future handover date is not specified by this event record.', {
    nominator_ja: '横山由依', nominee_ja: '向井地美音', announced_on: '2018-12-08', nomination_is_not_immediate_handover: true,
    successor_effective_date: 'unknown', stated_condition: 'current leader observes nominee growth and decides the group is ready to be entrusted',
    quoted_dialogue_in_game: false,
  }, 'A fan can see succession as continuity, uncertainty, leadership work or simply one more announcement. No guaranteed player influence or member relationship is implied.'),
  event(5, '2019-01-12/2019-01-19', '2018-12-08', 'tdc_team_trainee_solo_and_request_hour_schedule', '周年公演預告翌月TDC：Team／研究生／個人公演與Request Hour', [sourceIds[1]], [claimIds[7]], 'ORICON reports the program announced on December 8; this record is the schedule announcement, not the later as-run proof.', 'Only the announcement is verified; later performance changes, player travel and attendance are unknown.', {
    schedule_announced_on: '2018-12-08', venue: 'TOKYO DOME CITY HALL', announced_program: [
      { date: '2019-01-12', slots: ['Team A day', 'Team K night'] },
      { date: '2019-01-13', slots: ['研究生 morning', 'Team B day', 'Team 4 night'] },
      { date: '2019-01-14', slots: ['Team 8 three performances'] },
      { date: '2019-01-15', slots: ['村山彩希 solo'] }, { date: '2019-01-16', slots: ['矢作萌夏 solo'] },
      { date: '2019-01-17', slots: ['岡部麟 solo'] },
      { date: '2019-01-18/2019-01-19', slots: ['AKB48 Group Request Hour Setlist Best 100 2019'] },
    ],
    announced_only: true, ticket_prices_and_access_rules: 'not researched in this batch',
  }, 'An announcement can create a month-long anticipation thread; the player still needs separate money, time, geography and ticket access to follow it.'),
  event(6, '2018-12-08', '2018-12-08', 'anniversary_group_photo_product_notice', '108人周年集合照片：不等於109人的舞台演出名單', [sourceIds[4]], [claimIds[5]], 'Official product notice says 108 people were in the commemorative photo and Fujita Nana missed the photo because of the shooting schedule; ORICON separately reports 109 stage performers.', 'A dated photo notice and product terms are verified; it does not establish Fujita Nana missed the anniversary performance.', {
    photo_participant_count: 108, stage_performer_count_reported_elsewhere: 109, member_absent_from_photo_ja: '藤田奈那',
    stated_reason_scope: 'photo-shoot schedule only; not evidence of absence from the stage performance', price_yen: 2000,
    board_designer_ja: '岡部麟', sale_after_performance_and_later_theater_days: true, photo_asset_copied: false,
  }, 'A fan may value the physical keepsake, miss its limited point of sale, save the announcement for later, or decide the memory matters without buying a product.'),
];
eventRows.push(...groupRows);

const profiles = [
  ...['山根涼羽','長友彩海','矢作萌夏','大盛真歩','多田京加'].map(name => ({ name, topic: topicIds.promotions, event: eventIds[3], sources: [sourceIds[1], sourceIds[2]], claims: [claimIds[4]], kind: 'same_day_research_member_promotion_announcement', counted: true, precision: 'day', interpretation: 'Contemporaneous report names this member among the five public promotion announcements; no player access or exact prior/future activity interval is inferred.' })),
  { name: '横山由依', topic: topicIds.succession, event: eventIds[4], sources: [sourceIds[1], sourceIds[6]], claims: [claimIds[6]], kind: 'next_general_manager_nomination_announced', counted: true, precision: 'day', interpretation: 'Contemporaneous report names this member as the person publicly nominating the next general manager; this does not establish a later effective date.' },
  { name: '向井地美音', topic: topicIds.succession, event: eventIds[4], sources: [sourceIds[1], sourceIds[6]], claims: [claimIds[6]], kind: 'next_general_manager_nomination_recipient', counted: true, precision: 'day', interpretation: 'Contemporaneous report names this member as the public nominee; this does not establish a later effective date.' },
  { name: '峯岸みなみ', topic: topicIds.minegishi, event: eventIds[1], sources: [sourceIds[1]], claims: [claimIds[2]], kind: 'anniversary_history_song_stage_and_public_reflection', counted: true, precision: 'day', interpretation: 'ORICON attributes a historical-stage role and reflection during the anniversary event; do not infer a private fan interaction or population-wide reaction.' },
  { name: '岡部麟', topic: topicIds.okabe, event: eventIds[6], sources: [sourceIds[4]], claims: [claimIds[5]], kind: 'anniversary_group_photo_mount_design_credit', counted: true, precision: 'year', interpretation: 'The official notice credits her with designing the photo mount; the notice date does not establish the exact creation date.' },
  { name: '藤田奈那', topic: topicIds.fujita, event: eventIds[6], sources: [sourceIds[4], sourceIds[0]], claims: [claimIds[5]], kind: 'anniversary_group_photo_not_participant_schedule_note', counted: false, precision: 'none', interpretation: 'Official notice excludes her from the group-photo session for scheduling reasons only; it does not say she missed the stage performance.' },
];
must(profiles.length === 10 && new Set(profiles.map(x => x.name)).size === 10, 'H441 should hold 10 distinct member-axis rows.');
const memberEventRows = [], dateFacts = [], updatedYears = new Map();
const seenDates = new Set(roster.date_evidence.map(row => row.member_id + '|' + row.date_value));
for (const profile of profiles) {
  const person = coverage.members.find(row => row.name_ja === profile.name);
  must(person, 'H441 named member missing from unified identity table: ' + profile.name);
  const cohortLabel = person.cohort_labels.find(label => coverage.cohorts.some(c => c.cohort_label === label));
  must(cohortLabel, 'H441 cohort path missing for ' + profile.name);
  const year = coverage.member_years.find(row => row.member_id === person.id && row.year === 2018);
  must(year || !profile.counted, 'H441 needs an existing source-supported 2018 point-year for counted work by ' + profile.name + '; do not infer one.');
  const id = 'akb15-member-h441-13th-anniversary-' + person.id.split(':')[1];
  must(!memberRows.some(row => row.id === id), 'H441 member row already exists: ' + id);
  const isDated = profile.precision === 'day';
  const memberYearCounted = profile.counted;
  const dateKey = person.id + '|2018-12-08';
  if (isDated) must(!seenDates.has(dateKey), 'H441 date evidence already exists for ' + profile.name);
  if (isDated) seenDates.add(dateKey);
  const before = year?.counted_topic_count ?? null;
  if (memberYearCounted) {
    must(year, 'H441 counted role cannot create an unsupported 2018 point-year for ' + profile.name);
    year.counted_topic_count += 1; addUnique(year.counted_topic_ids, profile.topic);
    addMany(year.interval_source_ids, profile.sources);
    updatedYears.set(person.id, { name: profile.name, before, after: year.counted_topic_count });
    person.event_count_by_verified_year = { ...(person.event_count_by_verified_year || {}), 2018: year.counted_topic_count };
  }
  const status = profile.counted ? 'Source-linked public 2018 AKB48 role documented; event content is a reported or officially attributed group-level public role, not proof of any player attendance.' : 'Official product notice documents the member was not in the group-photo session for scheduling reasons only; stage absence is not inferred.';
  if (isDated) {
    const fact = { member_id: person.id, cohort_label: cohortLabel, cohort_path_labels: person.cohort_labels, fact_type: 'date_specific_public_activity_presence',
      date_value: '2018-12-08', date_precision: 'day', source_ids: profile.sources, status, interpretation: profile.interpretation };
    roster.date_evidence.push(fact); dateFacts.push(fact);
    if (year) year.supporting_date_facts.push({ fact_type: fact.fact_type, date_value: fact.date_value, source_ids: fact.source_ids, status, interpretation: fact.interpretation });
    person.membership_intervals_verified.push({ valid_from: null, valid_to: null, activity_presence_at: '2018-12-08', interval_type: 'date-specific public role at AKB48 Theater 13th anniversary event; no continuous membership boundary inferred',
      source_ids: profile.sources, verification_status: status, scope: profile.interpretation });
  } else if (profile.counted) {
    if (year) year.supporting_date_facts.push({ fact_type: 'year_only_public_work_credit', date_value: '2018', date_precision: 'year', source_ids: profile.sources, status, interpretation: profile.interpretation });
  }
  addMany(person.source_ids, profile.sources);
  const generationMatch = cohortLabel.match(/^(\d+)期$/), generation = year?.generation ?? (generationMatch ? Number(generationMatch[1]) : null);
  const row = { id, generation, cohort: cohortLabel, member_id: person.id, member_name_ja: profile.name,
    event_date: isDated ? '2018-12-08' : profile.precision === 'year' ? '2018' : null, event_year: 2018, known_since: '2018-12-08', kind: profile.kind,
    topic_group: profile.topic, related_event_id: profile.event, source_ids: profile.sources, claim_ids: profile.claims,
    verification_status: status, content_sensitivity: 'public_professional_or_event_role', member_year_counted: memberYearCounted,
    playability: 'research_only; a player may learn this through the live event, news, a later recap, or not at all; no member-player contact is implied.',
    date_precision: profile.precision === 'day' ? 'day-specific public event role' : profile.precision === 'year' ? 'year-only design credit; exact work date unknown' : 'non-counted context; not a performance absence',
    scope_note: profile.interpretation };
  memberRows.push(row); memberEventRows.push(row);
  person.member_event_candidates.push({ id, event_date: row.event_date, event_year: 2018, kind: row.kind, topic_group: profile.topic,
    source_ids: row.source_ids, verification_status: status, counted_toward_member_year_target: memberYearCounted });
  const cohort = coverage.cohorts.find(x => x.cohort_label === cohortLabel);
  if (cohort) { cohort.member_event_candidate_record_count += 1; cohort.source_event_record_count += 1; addUnique(cohort.source_event_record_ids, profile.event); cohort.member_event_candidate_ids.push(id); }
}
for (const { name } of updatedYears.values()) {
  const person = coverage.members.find(x => x.name_ja === name), year = coverage.member_years.find(x => x.member_id === person.id && x.year === 2018);
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  person.coverage_status_by_year['2018'] = year.coverage_status;
}
coverage.counts.source_member_event_candidate_rows += memberEventRows.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter(x => x.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter(x => x.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter(x => x.counted_topic_count >= 2).length;
roster.counts.member_date_evidence_facts += dateFacts.length; roster.counts.date_specific_presence_fact_count += dateFacts.length;
coverage.updated_at = '2026-11-17'; roster.updated_at = '2026-11-17';

const matrixRow = {
  id: 'H441', subject: '2018 AKB48劇場13周年：長時分部演出、研究生昇格、次期総監督提名與TDC預告', year_range: '2018-11-24 to 2019-01-19',
  claim_ids: claimIds, claim_source: files.claims,
  research_status: 'Seven sources and eight claims separate the advance long-show schedule, ORICON-reported two-part 109-member/57-song performance, official stream details, five same-day research-member promotions, the next-general-manager nomination, the announced 2019 TDC program and the 108-person commemorative photo. Ten member rows include eight exact-date public roles, one year-only design credit and one non-counted photo-schedule note.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Do not equate 109 reported performers with the separate 108-person photo or promote the pre-announced roster into a complete as-run list. Keep one-part/both-part attendance, second entry lottery, stream/archive access and later recaps as distinct routes. Promotion and succession announcements are not invented formal membership dates or immediate role handovers. TDC is a future schedule only. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...sourceIds.map(id => files.sources + '#' + id), ...claimIds.map(id => files.claims + '#' + id), ...eventIds.map(id => files.events + '#' + id),
    ...memberEventRows.map(row => files.memberEvents + '#' + row.id), chronology + 'member-year-coverage.json#h441-2018-member-role-topics', chronology + 'member-roster-register.json#h441-2018-12-08-date-evidence'],
  partial_mechanism_verified: false, tested_engine: null,
  note: 'Unknown: ticket odds and individual outcomes; complete named as-run roster; overseas stream eligibility and actual viewer count; second-part archive terms; exact later general-manager handover date; later TDC completion/access; whether an individual player saw or bought anything.',
};
matrix.rows.push(matrixRow); matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const summaryNote = 'H441 traces the 13th anniversary from the 2018-11-24 long-show announcement to ORICON’s 109-performer, 57-song, six-hour report; keeps first/second-part stream evidence, five trainee promotions, the conditional Yokoyama-to-Mukaichi nomination, January TDC schedules and the 108-person photo separate. Adds 7 sources / 8 claims / 7 group rows / 10 member rows; 8 date-presence facts, 1 year-only design credit, 1 non-counted photo-schedule row, 0 identities and 0 new point-years; updates 9 existing 2018 years. Research-only; runtime/save/replay/frozen v0.11 unchanged.';
Object.assign(summary, {
  sources: sourceRows.length, claims: claimRows.length, group_event_research_rows: eventRows.length, member_event_candidates: memberRows.length,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial_mechanism: matrix.counts.partial_mechanism, history_matrix_reference_study_only: matrix.counts.reference_study_only, history_matrix_full: matrix.counts.fully_verified_contracts,
  member_date_evidence_facts: roster.date_evidence.length, latest_research_batch: 'H441', latest_research_batch_date: '2026-11-17',
  latest_batch_sources_added: 7, latest_batch_claims_added: 8, latest_batch_group_events_added: 7, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 10, latest_batch_member_event_candidates_added: 10, latest_batch_member_event_candidates_updated: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_years: 0, latest_batch_member_years_updated: updatedYears.size,
  latest_batch_identity_records_added: 0, latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: dateFacts.length,
  latest_batch_date_evidence_facts_added: dateFacts.length, latest_batch_date_evidence_rows_added: dateFacts.length,
  latest_batch_runtime_changed: false, latest_batch_runtime_changes: 0, latest_batch_completed_member_topics: profiles.filter(x => x.counted).length,
  latest_batch_completed_member_topic_names: profiles.filter(x => x.counted).map(x => x.name).join('、'),
  latest_batch_topic_counts: Object.fromEntries(Object.entries(topicIds).map(([k, v]) => [v, profiles.filter(x => x.topic === v).length])),
  latest_batch_topic_counts_by_member: Object.fromEntries(profiles.map(x => [x.name, { [x.topic]: 1 }])),
  latest_batch_member_event_candidates_counted: profiles.filter(x => x.counted).length, latest_batch_member_event_candidates_count: profiles.length,
  latest_batch_scheduled_only_member_candidates: 0, latest_batch_non_counted_selection_candidates: 1,
  latest_batch_counts: { sources: 7, claims: 8, group_events_added: 7, group_events_updated: 0, member_event_rows_added: 10,
    member_event_candidates_added: 10, member_event_candidates_counted: profiles.filter(x => x.counted).length,
    member_event_candidates_non_counted_scheduled: 1, member_event_candidates_updated: 0, member_years_added: 0,
    member_years_updated: updatedYears.size, identities_added: 0, date_presence_facts_added: dateFacts.length,
    date_evidence_rows_added: dateFacts.length, matrix_rows_added: 1, annual_topic_counts_added: profiles.filter(x => x.counted).length,
    scoped_roster_count_records_added: 0, unresolved_identity_candidates_promoted: 0 },
  latest_batch_scoped_count_records_added: 0, latest_batch_note: summaryNote, latest_batch_source_note: summaryNote,
  latest_research_batch_note: summaryNote, latest_batch: summaryNote,
  latest_batch_member_year_names_added: '', latest_batch_member_year_names_updated: [...updatedYears.keys()].map(id => coverage.members.find(m => m.id === id)?.name_ja).filter(Boolean).join('、'),
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: null, failed: null, scope: 'pending H441 research-data integrity and frozen-v0.11 check; not gameplay' },
});
summary.latest_research_batch_counts = summary.latest_batch_counts;
summary.member_year_coverage = { ...(summary.member_year_coverage || {}), known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target, verified_member_year_denominator: null };

const report = `# H441｜AKB48劇場13周年：長時公演、五名昇格與世代交棒提名

> 資料截點：2026-11-17。新增史實與玩家遭遇草稿均為research-only。實演總數、預告名單、個別成員角色、產品照片與玩家可及性分層記錄。

## 由一場劇場週年活動展開的多條人生線

2018年12月8日，AKB48劇場迎來開場13周年。事前公告把活動設計成13:00與17:30兩部、含中場休息的長時公演；官方還用「耐久公演」提醒申請者要能長時間在場。當晚並不只回顧歌曲：研究生昇格、次期総監督提名、2019年TDC活動行程都成為同一晚的新消息。對學生、輪班工作者、外地／海外粉絲、老飯與新飯，這些消息可能在不同時間、透過不同入口抵達。

## 史實、公告與來源界線

| 日期 | 可支持內容 | 不能推成 |
|---|---|---|
| 2018-11-24 | 官方預告109名成員參加13周年特別公演；為容納13年曲目排成13:00、17:30兩部。票價一般男性3,900円、一般女性及小中高校生2,900円、學齡前免費且需成人陪同；後半部重新抽入場順序，部分座位枠除外。 | 預告名單不等於逐人實演名單；票價、抽選與空間不證明任何玩家負擔得起或中籤。 |
| 2018-12-08 | ORICON報道109名成員前後兩部約六小時，將57首單曲表題曲全曲演出；開頭以最新「NO WAY MAN」後接「会いたかった」，再按單曲發行順序回望。 | 完整具名as-run名冊未在本批核實。ORICON對2005年首公演「20名成員、7位觀眾」的說法只作該篇回顧，不當本批獨立核過的原始名冊。 |
| 2018-12-08 配信 | 官方細頁列前半部13:00直播、當日23:00開始回看，期限30日；官方NEWS索引列後半部17:30配信標題。 | 後半部細頁條款、地域資格、個人訂閱、成功播放與觀眾數未知；公告不是玩家看過。 |
| 2018-12-08 昇格與提名 | 橫山由依指名向井地美音為次期総監督，報道說交接要等她成長並被認為可託付團體。另有五名研究生被報道昇格至Team A/K/B/4。 | 提名不是即時交棒；五人升格不等於本批重定正式加入日或完整在籍期間。官方昇格細頁目前404，保留搜尋索引與ORICON交叉證據。 |
| 2018-12-08 集合照片 | 官方商品公告稱108人進入集合照片；藤田奈那因拍攝日程未參與照片，售價2,000円，岡部麟設計台紙。 | 108是照片人數，與ORICON所報109名舞台表演者不同；不能由照片缺席推成藤田奈那缺席整場。 |
| 2018-12-08 預告 | ORICON報道周年現場公布2019年1月TDC各隊、研究生、三場個人公演與Request Hour安排。 | 這是節目預定表，不是本批已核完每場後續改動、演出結果或玩家入場。 |

## 成員軸新增

成員以既有統一身份表記錄：山根涼羽、長友彩海、矢作萌夏、大盛真歩、多田京加五人的昇格公告；横山由依與向井地美音的次期総監督提名；峯岸みなみ在歷史回望曲段的舞台角色；岡部麟獲官方記名的照片台紙設計工作（只有2018年、沒有精確製作日）；藤田奈那的合照未參與說明列為不計人年的背景候選。官方預告名單109人中108名以正字／已審核異體對應到共享身份表；「達家真姫宝」尚未與本表身份對應，暫保留來源姓名，沒有新增或猜配身份。合計10筆成員列，其中9筆計入年度公開工作題材、1筆為照片缺席範圍說明；8筆是精確日期presence，0新身份或人年，更新9個既有人年。這不是完整109名演出者的成員覆蓋，也沒有宣稱該年題材目標已達成。

## 玩家遭遇草稿：同一晚，不同可用時間

### 只申請前半，或把整日留給劇場

你下班後看見前後兩部排到夜間。你可以申請一部，嘗試把整個週六留給兩部，先算回家末班車與翌日工作，或只看配信公告。官方表示後半部會重新抽入場次序；即使買到票，前半入場位置也不保證延續到後半。遊戲由玩家的工時、交通和體力決定，不假裝有公布的中選率。

### 57首歌像一份個人年表

有人在「会いたかった」認出入坑歌，有人等「夕陽を見ているか？」聽峯岸みなみ回望劇場，也有人只記得後半段舞曲，或是第一次在多年後看摘要。這些是玩家可能形成的私人回憶，不是全體粉絲一致反應；可以只喜歡一首、對某段無感，或不看周年公演。

### 公演期間突然公布升格與交棒

玩家可能先看到成員歡呼的消息，亦可能因輪班／照顧家人錯過直播，只在隔天讀到五人昇格。接着聽到横山由依提名向井地美音，玩家可期待世代延續、對未定的交接日期保持觀望、先關心熟悉的研究生，或把心力留給自己生活。五人的Team分配是史實；對成員的私人好感、玩家能左右人事或消費可影響升格，都不成立。

### 另一個時鐘已經走向TDC

一月各隊、研究生、個人演出與Request Hour尚在預告階段。住在東京附近的學生可能開始協調考試與交通，外地工作者可能等候假期表，海外粉絲可能先存下節目單，另有人選擇看後來公開的回顧。行程不能轉成保證入場，也不必把每場都看成必做任務。

### 109人在台上，合照卻是108人

官方商品訊息把照片人數說明得很清楚：藤田奈那因拍攝時間沒有入鏡，但這不表示她缺席整個公演。玩家可以把照片當記錄、記住另一個舞台片段、不購買，或直到多年後看到照片差異才留意公告。照片不保證升值，也不會換來成員私人回應。

以上玩家故事是原創假設，不是真實玩家調查，尚未接入runtime。保留錯過、略過、延後、免費回看（僅在已核實的入口與期限內）、回坑與其他興趣分支。

## 驗收與缺口

- 新增7來源、8主張、7群體事件、10筆成員列：9筆計數題材、8筆日期presence、1筆僅年級設計credit、1筆不計年照片註記；109名預告列中108名對上共享身份表，達家真姫宝未對應，沒有猜配；新增身份0、人年0，更新9年。
- 更新後預期總數：1814來源／1872主張／1378群體事件／4649成員候選；421身份／1163已知點狀人年（完整分母unknown）／3091日期證據；矩陣429列／428檢查／411 gap／16 partial／2 reference-only／0 full。
- 本批所有場景仍research-only，未改runtime、舊存檔、replay或凍結v0.11。驗收只由指定研究驗證器完成；它不代表遊戲實玩。
- 未知：門票中選率、玩家是否到場／觀看、完整逐人實演名冊、海外配信資格、後半部回看細節、接任生效日及2019 TDC後續實演證據。

## 本批來源

- [AKB48官方：13周年公演預告與票務](https://www.akb48.co.jp/news/detailpage/31947863)
- [ORICON：109名、57曲、TDC預告與五人昇格](https://www.oricon.co.jp/news/2125010/full/)
- [AKB48官方：昇格公告（細頁直達404；以索引和同期報道交叉）](https://www.akb48.co.jp/news/detailpage/32205214)
- [AKB48官方：13:00前半部直播及30日回看條款](https://www.akb48.co.jp/news/detailpage/32204177)
- [AKB48官方：108人集合照片與2,000円商品說明](https://www.akb48.co.jp/news/detailpage/32204529)
- [AKB48官方NEWS索引：12月8日兩部配信公告](https://www.akb48.co.jp/news/?date=2018-12-10)
- [ORICON：次期総監督指名與條件式交接](https://www.oricon.co.jp/news/2125084/full/)
`;

const h441Validator = `check('H441 separates the 13th-anniversary schedule, as-run totals, access, promotions, succession and photo count',()=>{
 const row=historyMatrix.rows.find(x=>x.id==='H441'),report=readFileSync(resolve(root,'docs/research/akb-2018-theater-13th-anniversary-succession-h441.md'),'utf8');
 const src=sources.filter(x=>/^AKB15-S181[0-6]$/.test(x.id)),cls=claims.filter(x=>/^AKB15-C187[2-9]$/.test(x.id));
 const ev=['akb-2018-theater-13th-anniversary-schedule-2018-11-24','akb-2018-theater-13th-anniversary-109-members-57-singles-as-run-2018-12-08','akb-2018-theater-13th-anniversary-live-and-archive-notices-2018-12-08','akb-2018-theater-13th-anniversary-five-research-member-promotions-2018-12-08','akb-2018-theater-13th-anniversary-general-manager-succession-nomination-2018-12-08','akb-2019-tdc-concert-and-request-hour-schedule-announced-2018-12-08','akb-2018-theater-13th-anniversary-108-member-photo-product-2018-12-08'].map(id=>groupEvents.find(x=>x.id===id));
 const members=memberEvents.filter(x=>x.id.startsWith('akb15-member-h441-')),dates=memberRosterRegister.date_evidence.filter(x=>x.date_value==='2018-12-08'&&x.source_ids.some(id=>['AKB15-S1811','AKB15-S1812','AKB15-S1814','AKB15-S1816'].includes(id)));
 const schedule=ev[0],asrun=ev[1],stream=ev[2],promo=ev[3],succession=ev[4],tdc=ev[5],photo=ev[6];
 requireValue(src.length===7&&cls.length===8&&ev.every(Boolean)&&members.length===10,'H441 source, claim, event and member-row totals must exist.');
 requireValue(schedule.access.planned_participant_count===109&&schedule.access.ticket_price_yen.general_male===3900&&schedule.access.ticket_price_yen.general_female===2900&&schedule.access.second_part_new_entry_lottery===true&&schedule.access.planned_member_names_ja.length===109&&schedule.access.resolved_planned_member_ids.length===108&&schedule.access.unresolved_planned_member_names_ja.join('|')==='達家真姫宝','H441 preserves the official 109-person planned schedule, ticket terms, shared identity boundary and second-part draw.');
 requireValue(asrun.access.as_run_member_count_reported===109&&asrun.access.full_length_single_title_songs_reported===57&&asrun.access.duration_reported_hours===6&&asrun.access.complete_individual_as_run_roster_verified===false,'H441 keeps ORICON reported performance totals separate from the named planned roster.');
 requireValue(stream.access.first_part_archive_days===30&&stream.access.second_part_index_title_listed===true&&stream.access.second_part_detail_retrieved===false&&stream.access.territorial_eligibility==='unknown','H441 retains only retrieved first-part replay terms and leaves territory/player access unknown.');
 requireValue(promo.access.members_ja.join('|')==='山根涼羽|長友彩海|矢作萌夏|大盛真歩|多田京加'&&promo.access.membership_start_or_team_interval_changed_by_this_import===false&&succession.access.nomination_is_not_immediate_handover===true&&succession.access.successor_effective_date==='unknown','H441 verifies five promotions and a nomination without inventing formal intervals or immediate succession.');
 requireValue(photo.access.photo_participant_count===108&&photo.access.stage_performer_count_reported_elsewhere===109&&photo.access.member_absent_from_photo_ja==='藤田奈那'&&photo.access.stated_reason_scope.includes('not evidence of absence')&&photo.access.price_yen===2000,'H441 separates the 108-person photo from the 109-member stage report and preserves Fujita scope.');
 requireValue(members.length===10&&members.filter(x=>x.member_year_counted===true).length===9&&members.filter(x=>x.member_year_counted===false).length===1&&dates.length===8&&coverage.counts.verified_member_year_denominator===null,'H441 links eight exact-date presence facts and keeps the photo omission non-counted.');
 requireValue(members.find(x=>x.member_name_ja==='岡部麟')?.date_precision==='year-only design credit; exact work date unknown'&&members.find(x=>x.member_name_ja==='岡部麟')?.member_year_counted===true&&members.find(x=>x.member_name_ja==='藤田奈那')?.scope_note.includes('does not say she missed the stage'),'H441 retains the year-only design role and limits the photo omission claim.');
 requireValue(tdc.access.announced_only===true&&tdc.access.announced_program.length===7&&row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&report.includes('research-only')&&['H441'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false,'H441 keeps the TDC schedule announced-only and all new content research-only.');
 requireValue(historyMatrix.counts.rows>=429&&historyMatrix.counts.checks>=428&&historyMatrix.counts.gap>=411&&sources.length>=1814&&claims.length>=1872&&groupEvents.length>=1378&&memberEvents.length>=4649&&coverage.counts.known_verified_member_year_records>=1163&&memberRosterRegister.counts.member_date_evidence_facts>=3091,'H441 cumulative totals reconcile while the full member-year denominator stays unknown.');
});\n`;
must(!validator.includes("check('H441 separates the 13th-anniversary schedule"), 'H441 validator check already exists; refusing duplicate injection.');
validator = validator.replaceAll("researchSummary.latest_research_batch==='H440'", "['H440','H441'].includes(researchSummary.latest_research_batch)");
validator = validator.replaceAll("['H439','H440'].includes(researchSummary.latest_research_batch)", "['H439','H440','H441'].includes(researchSummary.latest_research_batch)");
validator = validator.replaceAll(",'H439','H440'].includes(researchSummary.latest_research_batch)", ",'H439','H440','H441'].includes(researchSummary.latest_research_batch)");
must((validator.match(/,'H439','H440','H441'\]\.includes\(researchSummary\.latest_research_batch\)/g) || []).length >= 50, 'H441 latest-batch allowlist did not synchronize throughout the validator.');
validator = replaceOnce(validator, "check('H440 separates the research-student stage handover", h441Validator + "\ncheck('H440 separates the research-student stage handover", 'H440 validator insertion anchor missing.');

const matrixProgress = '- [x] H441｜2018年AKB48劇場13周年：新增7來源／8主張／7群體事件／10筆成員列；官方預告109人及13:00／17:30長時兩部，ORICON報道109人、57首、約6小時；分開前半直播與30日回看、後半索引標題、五人昇格、横山由依提名向井地美音及翌月TDC預告。官方集合照片為108人、藤田奈那只因拍攝日程缺席照片，不能推成缺席舞台；岡部麟台紙設計只記2018年。預告名單109人中108名對上統一身份表，「達家真姫宝」留待對應、不猜配。8筆日期presence、1年級設計credit、1筆不計年照片背景；0身份／新人年，更新9年。總庫1814來源／1872主張／1378群體事件／4649成員候選；421身份／1163已知點狀人年（分母unknown）／3091日期事實；矩陣429/428/411 gap／16 partial／2 reference-only／0 full。指定驗收器待跑；research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H441](docs/research/akb-2018-theater-13th-anniversary-succession-h441.md)。\n';
let progress = replaceOnce(readText(files.progress), '- [x] H440｜2018年研究生公演交接：', matrixProgress + '- [x] H440｜2018年研究生公演交接：', 'PROGRESS H440 entry missing.');
const latestStart = progress.indexOf('## Latest working batch\n'), templateStart = progress.indexOf('## Session handoff template', latestStart);
must(latestStart >= 0 && templateStart > latestStart, 'PROGRESS latest working batch boundaries missing.');
progress = progress.slice(0, latestStart) + '## Latest working batch\n\n- Batch: H441 — 2018 13th-anniversary long show, promotions, succession and TDC announcement.\n\n' +
  matrixProgress.replace('- [x] H441｜', '') + '\n- Tests allowed: `node scripts/validate-r15-research.mjs` only. No runtime, save, replay, build, game or browser execution.\n\n' + progress.slice(templateStart);
const tasks = replaceOnce(readText(files.tasks), '- [x] H440｜2018年研究生公演交接：', matrixProgress + '- [x] H440｜2018年研究生公演交接：', 'TASKS H440 entry missing.');
const reportIndex = replaceOnce(readText(files.reportIndex), '### H440｜「アイドル修業中」から研究生「パジャマドライブ」への公演交接',
  '### H441｜AKB48劇場13周年：長時公演、昇格與世代交棒提名\n\n- 7來源／8主張／7群體事件／10成員列；官方11/24預告13:00及17:30兩部、109人、票價與後半重新抽順序；ORICON核實109人、57首全曲、約六小時，另記演出中五人研究生昇格、次期総監督提名與1月TDC預告。官方前半DMM公告列直播及30日回看，後半只有索引標題；官方照片108人，藤田奈那只因拍攝日程未入照片，不代表缺席舞台，岡部麟設計台紙為年級題材。成員10列中9題計數、8日期presence、1年級credit、1不計年註記；更新9年，無新人年／身份。總庫1814／1872／1378／4649；421身份／1163 point-years（分母未知）／3091日期；矩陣429/428/411 gap／16 partial／2 reference／0 full。驗收器待跑；research-only，未改runtime／存檔／replay／v0.11。詳見[H441研究稿](docs/research/akb-2018-theater-13th-anniversary-succession-h441.md)。\n\n### H440｜「アイドル修業中」から研究生「パジャマドライブ」への公演交接', 'RESEARCH_REPORT H440 anchor missing.');
const sourceInventoryIntro = '# R15 Source Inventory\n\n> H441新增2018劇場13周年預告、同期ORICON實演報道、官方前半配信與108人照片公告、昇格公告索引及官方NEWS配信索引、次期総監督同期報道。昇格細頁直達404；完整as-run名單與玩家接觸仍unknown。\n| ID | Source | URL | Evidence scope |\n|---|---|---|---|\n' +
  sourcesAdded.map(row => '| ' + row.id + ' | ' + row.title + ' | ' + row.url + ' | ' + row.source_level + ' |').join('\n') + '\n\n';
const inventory = replaceOnce(readText(files.inventory), '# R15 Source Inventory\n\n', sourceInventoryIntro, 'SOURCE_INVENTORY heading anchor missing.');
const handoffOld = readText(files.handoff);
let handoff = replaceOnce(handoffOld, '## Latest checkpoint — H440', '## Latest checkpoint — H441\n- H441 separates the 2018-11-24 two-part/109-person schedule from the ORICON-reported 2018-12-08 109 performers, 57 full-length singles and roughly six hours. The 13:00 stream has an official live/30-day archive detail; the 17:30 part is index-title only. The five promotion assignments, conditional Yokoyama-to-Mukaichi nomination, announced January TDC program and the 108-person photo remain separate. Fujita Nana was omitted from the photo for scheduling only, not proven absent from the stage; Okabe Rin’s photo-mount design is year-only.\n- Adds 7 sources / 8 claims / 7 group events / 10 member rows (9 counted, 1 non-counted); 8 date facts, 1 year-only credit, 0 new identities or point-years; updates 9 years. Totals 1814 / 1872 / 1378 / 4649; 421 identities / 1163 known point-years (denominator unknown) / 3091 date facts; matrix 429 / 428 / 411 gap / 16 partial / 2 reference-only / 0 full.\n- Research-only; runtime/save/replay/frozen v0.11 unchanged. Run only `node scripts/validate-r15-research.mjs`; pending.\n- Next: track the January 2019 TDC announcement into later verified as-run reports, while checking the 2018-12-08 promotion and succession effective-date boundaries separately.\n\n## Previous checkpoint — H440\n' + handoffOld.split('## Latest checkpoint — H440')[1], 'CODEX_HANDOFF H440 anchor missing.');
const debugOld = readText(files.debug);
let debug = replaceOnce(debugOld, '## Current checkpoint — after H440', '## Current checkpoint — after H441\n- Seven sources / eight claims / seven group rows / ten canonical member rows; eight exact-date role facts, one year-only design credit and one non-counted photo-schedule note. The reported 109 stage performers are not a fully verified named as-run roster; 108 refers only to the group photo.\n- Adds no identities or point-years; updates nine 2018 years. Totals 1814 / 1872 / 1378 / 4649; 421 identities / 1163 known years (denominator unknown) / 3091 date facts; matrix 429 / 428 / 411 gap / 16 partial / 2 reference-only / 0 full.\n- Research-only; runtime/save/replay/frozen v0.11 unchanged. Run only the designated research validator; no runtime/build/game/browser tests.\n\n## Previous checkpoint — after H440\n' + debugOld.split('## Current checkpoint — after H440')[1], 'DEBUG_HANDOFF H440 anchor missing.');
let readme = replaceOnce(readText(files.readme), '- [x] H440｜2018年研究生公演交接：', matrixProgress + '- [x] H440｜2018年研究生公演交接：', 'README H440 entry missing.');
readme = readme.replace(/## 目前研究資料健康狀態（2026-11-17）\r?\n\r?\n[\s\S]*?(?=\r?\n\r?\n### H438)/,
  '## 目前研究資料健康狀態（2026-11-17）\n\nH441待指定驗收：目前總數1,814來源／1,872主張／1,378群體事件／4,649成員候選，421身份／1,163已知點狀人年（完整分母未知）／3,091日期證據；矩陣429列／428檢查／411缺口／16部分／2僅參考／0完整。研究內容未接runtime，runtime／存檔／replay／凍結v0.11未改。\n\n### H441｜13周年長時公演、昇格與提名\n\n新增7來源、8主張、7群體事件及10筆成員列；等待指定研究驗證器完成後更新驗收結果。詳見[H441](docs/research/akb-2018-theater-13th-anniversary-succession-h441.md)。\n\n### H440｜研究生公演交接\n\nH440驗收器448/448 PASS、0 FAIL；新增資料仍為research-only。');

for (const path of sourceIds) must(sourceRows.filter(x => x.id === path).length === 1, 'H441 source ID collision.');
const h441SourcesStart = sourceRows.findIndex(x => x.id === sourceIds[0]);
must(h441SourcesStart >= 0, 'H441 source append failed in memory.');
const reportIndexText = reportIndex;
const progressText = progress;
const tasksText = tasks;
const handoffText = handoff;
const debugText = debug;
const readmeText = readme;
const reportPath = resolve(root, files.report);
must(!existsSync(reportPath), 'H441 report target appeared during preflight; refusing to overwrite.');

for (const [path, value] of [[files.sources, sourceRows], [files.claims, claimRows], [files.events, eventRows], [files.memberEvents, memberRows],
  [files.coverage, coverage], [files.roster, roster], [files.summary, summary], [files.matrix, matrix]]) writeJson(path, value);
writeText(files.validator, validator); writeText(files.inventory, inventory); writeText(files.progress, progressText); writeText(files.tasks, tasksText);
writeText(files.reportIndex, reportIndexText); writeText(files.handoff, handoffText); writeText(files.debug, debugText); writeText(files.readme, readmeText); writeText(files.report, report);
console.log(JSON.stringify({ batch: 'H441', sources: sourcesAdded.length, claims: claimsAdded.length, groupEvents: groupRows.length, memberRows: memberEventRows.length,
  countedMemberRows: profiles.filter(x => x.counted).length, datePresenceFacts: dateFacts.length, identitiesAdded: 0, pointYearsAdded: 0,
  pointYearsUpdated: updatedYears.size, cumulative: { sources: sourceRows.length, claims: claimRows.length, groupEvents: eventRows.length, memberCandidates: memberRows.length,
    pointYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.date_evidence.length,
    matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap }, backup }, null, 2));
