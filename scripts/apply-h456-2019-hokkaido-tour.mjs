import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  source: 'data/research/2026-10-25-akb-milestones/sources.json',
  claim: 'data/research/2026-10-25-akb-milestones/claims.json',
  event: 'data/research/2026-10-25-akb-milestones/events.json',
  member: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2019-hokkaido-tomakomai-tour-and-asahikawa-echo-h456.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  index: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const backup = 'output/r15/backups/H456-2026-11-17-preapply';
const sourceIds = Array.from({ length: 12 }, (_, i) => `AKB15-S${1904 + i}`);
const claimIds = Array.from({ length: 14 }, (_, i) => `AKB15-C${1986 + i}`);
const eventIds = [
  'akb-2019-hokkaido-tomakomai-tour-schedule-and-ticket-lottery',
  'akb-2019-hokkaido-tour-as-reported-performance',
  'akb-2019-hokkaido-tour-repertoire-and-team8-unit',
  'akb-2019-hokkaido-tour-sakaguchi-local-media-framing',
  'akb-2019-hokkaido-tour-oguri-postshow-reflection',
  'akb-2019-hokkaido-tour-paid-game-access-windows',
  'akb-2019-hokkaido-tour-goods-access',
  'akb-2019-hokkaido-tour-photo-buyer-bonus',
  'akb-2019-hokkaido-tour-hakataza-preorder',
  'akb-2019-hokkaido-tour-theater-photo-resale',
  'akb-2019-asahikawa-tourism-ambassador-appointment-and-planned-ceremony',
  'akb-2020-sakaguchi-hokkaido-tourism-ambassador-announcement',
];
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const write = (p, v) => writeFileSync(resolve(root, p), v, 'utf8');
const put = (p, v) => write(p, `${JSON.stringify(v, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };
const add = (array, item) => { if (!array.includes(item)) array.push(item); };
const replaceOnce = (text, before, after, label) => {
  must(text.includes(before), `${label}: anchor missing`);
  return text.replace(before, after);
};
const sources = json(paths.source), claims = json(paths.claim), events = json(paths.event);
const memberEvents = json(paths.member), coverage = json(paths.coverage), roster = json(paths.roster);
const summary = json(paths.summary), matrix = json(paths.matrix);
let validator = read(paths.validator);
must(summary.latest_research_batch === 'H455' && summary.research_validation_passed === 463 && summary.research_validation_failed === 0,
  'H456 baseline must be the validated H455 checkpoint.');
must(sources.length === 1901 && claims.length === 1978 && events.length === 1458 && memberEvents.length === 5119 &&
  coverage.members.length === 421 && coverage.member_years.length === 1244 && roster.date_evidence.length === 3398 &&
  matrix.counts.rows === 443 && matrix.counts.checks === 442 && matrix.counts.gap === 425,
  'H456 baseline totals mismatch; refusing to apply.');
must(!matrix.rows.some((row) => row.id === 'H456') && !sourceIds.some((id) => sources.some((row) => row.id === id)) &&
  !claimIds.some((id) => claims.some((row) => row.id === id)) && !eventIds.some((id) => events.some((row) => row.id === id)) &&
  !existsSync(resolve(root, paths.report)), 'H456 appears already applied; refusing to duplicate or overwrite.');

const backedUp = [paths.source, paths.claim, paths.event, paths.member, paths.coverage, paths.roster, paths.summary,
  paths.matrix, paths.validator, paths.readme, paths.progress, paths.tasks, paths.index, paths.inventory, paths.handoff, paths.debug];
const backupPath = resolve(root, backup);
if (!existsSync(backupPath)) {
  mkdirSync(backupPath, { recursive: true });
  for (const p of backedUp) {
    const dest = resolve(backupPath, p);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(resolve(root, p), dest);
  }
} else {
  for (const p of backedUp) must(existsSync(resolve(backupPath, p)), `Existing H456 backup incomplete: ${p}`);
}

const urls = {
  ticket: 'https://www.akb48.co.jp/news/detailpage/37437782',
  game: 'https://org.akb48.co.jp/news/detailpage/37968712',
  goods: 'https://org.akb48.co.jp/news/detailpage/38004959',
  photoBonus: 'https://org.akb48.co.jp/news/detailpage/38004958',
  hakataza: 'https://org.akb48.co.jp/news/detailpage/37998810',
  resale: 'https://org.akb48.co.jp/news/detailpage/38097101',
  sakaguchi: 'https://www.music-culture.info/849',
  oguri: 'https://www.music-culture.info/854',
  asahikawaPress: 'https://www.city.asahikawa.hokkaido.jp/700/723/729/d067499_d/fil/1018-02.pdf',
  asahikawaRoster: 'https://www.city.asahikawa.hokkaido.jp/kankou/2200/d059903_d/fil/meiboR070401.pdf',
  fan: 'https://hr3-0n.hatenablog.com/entry/2020/04/09/205614',
  hokkaidoAmbassador: 'https://www.akb48team8.jp/news/hokkaido_tohoku/20200514-100901729505650.php',
};
const source = (i, title, url, published, dateStatus, level, status, observed) => ({
  id: sourceIds[i], title, url, published_at: published, publication_date_status: dateStatus,
  retrieved_at: '2026-11-17', retrieval_status: status, source_level: level, observed_via: observed,
  content_sensitivity: 'public_group_event_and_fan_access_metadata',
  rights_status: 'Metadata and limited factual paraphrase only; no photographs, video, music, full articles, posts or lyrics copied.',
  claims: [],
});
const newSources = [
  source(0, 'AKB48官方：北海道苫小牧巡演先行票務與預定名單', urls.ticket, '2019-09-19', 'Date shown on directly opened official page.', 'A_official_ticket_notice_direct', 'Directly opened. Lists the two show times, 16 scheduled performers, ¥6,800 reserved/family seats, application and result dates, oversubscription lottery, cancellation waitlist, identity checks and possible member absence. The day is labeled a public holiday.', 'AKB48 official page directly opened; use as plan and ticket rules only.'),
  source(1, 'AKB48官方：北海道公演チャン玉／チャングラ規則', urls.game, null, 'Search index identifies the 2019-10-22 Hokkaido venue; the page body was not directly retrievable in this pass.', 'A_official_game_notice_search_index_only', 'Search-index excerpt only; reports sticker purchase as entry, a no-show-ticket daytime window, night-show ticket gate, ¥500 price and capped transactions. Do not infer stock or odds.', 'Official search result excerpt; direct open returned cache miss.'),
  source(2, 'AKB48官方：苫小牧巡演商品銷售窗口', urls.goods, null, 'Search-index excerpt refers to the 2019-10-22 venue.', 'A_official_goods_notice_search_index_only', 'Search-index excerpt only. Ticketless exterior sales and show-ticket limits for indoor sales are reported; exact timetable and all stock details were not transcribed.', 'Official search result excerpt; direct open returned cache miss.'),
  source(3, 'AKB48官方：巡演生写真購入者遊戲球特典', urls.photoBonus, null, 'Search-index excerpt refers to the Hokkaido stop.', 'A_official_photo_bonus_notice_search_index_only', 'Search-index excerpt only; eligible tour-photo purchase was associated with one game ball, with limited supply and timed windows. Purchase and prize are conditional.', 'Official search result excerpt; direct open returned cache miss.'),
  source(4, 'AKB48官方：苫小牧場博多座公演預約受理', urls.hakataza, null, 'Search-index excerpt refers to the 2019-10-22 venue.', 'A_official_future_ticket_preorder_search_index_only', 'Search-index excerpt only; the Hokkaido venue planned ticket reservations for a November Hakataza production. Members might be present at the sales area; presence was not guaranteed.', 'Official search result excerpt; direct open returned cache miss.'),
  source(5, 'AKB48官方：北海道場生写真劇場再販', urls.resale, '2019-10-25', 'Date shown in official search index.', 'A_official_delayed_goods_resale_search_index_only', 'Search-index excerpt says Hokkaido-show photos were scheduled for resale at AKB48 Theater 2019-10-26 through 2019-11-03. This is later access, not evidence of a player purchase.', 'Official search result excerpt; direct open returned cache miss.'),
  source(6, 'Music Culture：北海道巡演演出報道與坂口渚沙的在地主題', urls.sakaguchi, null, 'Search-index excerpt identifies the 2019-10-22 performance; page publication date not directly retrievable.', 'B_contemporaneous_performance_report_search_index_only', 'Indexed report names 16 tour-selected performers, selected repertory, a 柏木由紀／西川怜／坂口渚沙 unit, and frames Sakaguchi’s hometown aspiration in its headline. The article body was not retrievable; no full setlist or verbatim statement is claimed.', 'Search-index excerpt only; direct page open returned cache miss.'),
  source(7, 'Music Culture：小栗有以的巡演後回顧', urls.oguri, null, 'Search-index excerpt refers to a post-show reflection; publication date not directly retrievable.', 'B_attributed_member_reflection_search_index_only', 'Indexed headline/summary attributes a brief positive retrospective to Oguri about touring and memories with members. Exact wording and article date remain unverified; retain only attributed paraphrase.', 'Search-index excerpt only; direct page open returned cache miss.'),
  source(8, '旭川市：坂口渚沙旭川觀光大使委嘱式的事前報道資料', urls.asahikawaPress, '2019-10-17', 'Issued date appears in the PDF.', 'A_asahikawa_city_press_release_planned_ceremony', 'Directly opened city PDF: says she accepted the appointment and lists a planned 2019-10-24 09:00 ceremony. It explicitly marks the time as planned; this document alone does not prove the ceremony occurred.', '旭川市 official PDF directly opened.'),
  source(9, '旭川市：旭川觀光大使名冊（令和7年4月1日版）', urls.asahikawaRoster, '2025-04-01', 'Document edition date R07.04.01.', 'A_asahikawa_city_current_roster_retrospective_month', 'Directly opened city roster lists 坂口渚沙 with appointment month R01.09 (2019-09), not an exact date. Keep the month distinct from the planned October ceremony.', '旭川市 official PDF directly opened.'),
  source(10, '苫小牧公演兩場參與者個人回顧', urls.fan, '2020-04-09', 'Hatena page timestamp.', 'C_single_attendee_two_show_retrospective', 'Directly opened one attendee’s retrospective about attending both shows and later remembering tour moments. Camera, selfie and encore details remain one-person memory; do not generalize access rules or fan reactions.', 'Directly read one public retrospective; do not store username or copied prose.'),
  source(11, 'AKB48 Team 8官方：坂口渚沙就任北海道觀光大使', urls.hokkaidoAmbassador, '2020-05-14', 'Official page date.', 'A_official_hokkaido_ambassador_appointment', 'Directly opened Team 8 official archive. Announces appointment effective that day and frames future regional promotion through SNS while outside travel was difficult during the self-restraint period.', 'AKB48 Team 8 official page directly opened; public statement only.'),
];
for (const row of newSources) { must(!sources.some((item) => item.id === row.id), `Duplicate source ${row.id}`); sources.push(row); }

const claim = (i, text, status, scope, sourceIdsForClaim, eventDate, knownSince, datePrecision = 'day') => ({
  id: claimIds[i], claim: text, source_ids: sourceIdsForClaim, event_date: eventDate, known_since: knownSince,
  date_precision: datePrecision, verification_status: status, scope,
});
const newClaims = [
  claim(0, 'AKB48官方2019-06-14全國巡演公告列10個地點、昼夜共20場，包含2019-10-22苫小牧；9月票務通知稱北海道為前八城市16場後的集大成場，約30,000人為主辦方對先前巡演的概數。這不是苫小牧單站售票／到場數。', 'official_schedule_and_promotional_cumulative_attendance_statement', 'Keep the June plan, September framing and the later reported as-run evidence separate. The approximately 30,000 figure concerns earlier 16 shows, not this venue.', ['AKB15-S1860', sourceIds[0]], '2019-10-22', '2019-09-19'),
  claim(1, '官方預定名單列16名成員，10月22日昼場11:30開場／12:30開演、夜場16:30開場／17:30開演，苫小牧市民会館大ホール；同一公告提醒可能因健康等原因不參加。排定出演不等於最終演出。', 'official_scheduled_roster_and_two_show_times', 'Planned roster only; compare the next-day media report separately and do not infer any one person’s attendance.', [sourceIds[0]], '2019-10-22', '2019-09-19'),
  claim(2, '先行指定席及Family席各6,800円，AKB48 Mobile／二本柱會員申請窗口為9月20日至24日、9月26日公布結果；超額時抽選而非先到先得，未中亦可申請取消候補二次抽選。申請總數、勝率及玩家是否有假未知。', 'official_ticket_terms_and_lottery', 'Fee and scheduled rules are documented; application totals, draw odds, successful tickets, identity details of players and actual work leave are unknown.', [sourceIds[0]], '2019-10-22', '2019-09-19'),
  claim(3, '官方售票通知要求入場本人確認，未就學兒童不能入場；10月22日標示為火曜祝日，但節日不保證輪班者、服務業或其他工作者當日休假。', 'official_access_rule_and_public_holiday_label', 'Treat the public holiday as a calendar signal only; player work schedules vary.', [sourceIds[0]], '2019-10-22', '2019-09-19'),
  claim(4, 'Music Culture的索引摘要稱北海道為巡演選抜出演的千秋樂，報導16名成員及指定歌曲；這個措辭限於巡演選抜，不代表整個Team公演線其後沒有追加場。其報稱約3,400觀眾屬單一媒體數字，統計口徑與場次分母未知。', 'contemporaneous_indexed_report_with_attributed_audience_estimate', 'No official full as-run roster, complete song list or independently measured attendance is established by the excerpt.', [sourceIds[6]], '2019-10-22', null),
  claim(5, '同一同期報導摘要列出柏木由紀、西川怜、坂口渚沙演出「カッコ悪い I love you!」Unit，並在標題將坂口的北海道在地發言作媒體引述。由於正文未能取回，只保留角色與標題層級歸因，不補寫原話或觀眾反應。', 'search_index_attributed_unit_and_headline_statement', 'Member stage role is a reported public moment; title attribution is not a verbatim transcript or proof of persona/private feelings.', [sourceIds[6]], '2019-10-22', null),
  claim(6, '另一篇Music Culture索引摘要把小栗有以短暫巡演後感想歸於本人；頁面正文、刊登日期與原句無法直讀，僅保留「事後回望巡演經驗」的媒體歸因，不寫成成員對玩家說話。', 'search_index_attributed_member_reflection', 'Exact quotation, publication timestamp and any fan-specific interaction are unknown.', [sourceIds[7]], '2019-10-22', null),
  claim(7, '官方北海道場チャン玉／チャングラ索引公告以購買AKB48特製貼紙取得遊戲球／滑翔紙參加資格，單價500円、每次購買上限4個；昼場前09:00–10:30可不持演唱會票，夜場16:00–17:25須持夜場票。庫存、當場中獎率與個人結果未知。', 'official_search_index_paid_game_and_session_gate', 'Index-only notice; these are eligibility windows, not a guaranteed prize or a modelled probability.', [sourceIds[1]], '2019-10-22', null),
  claim(8, '官方物販索引說場外商品窗口可供未持演唱會票人士選購；開場中在場內購買則需相關場次門票，售後窗口限照片販售。確切所有售賣時刻及存貨量本輪未直讀，不推定必定買到。', 'official_search_index_goods_access_gates', 'Preserve ticketed indoor versus conditional outdoor access; exact timetable and stock remain unknown.', [sourceIds[2]], '2019-10-22', null),
  claim(9, '官方索引公告把合資格巡演生写真購買與一個遊戲球特典相連，並列09:00–10:30及16:00–17:30窗口及數量有限。照片購買不保證抽中或獲獎。', 'official_search_index_photo_purchase_bonus', 'Limited supply and uncertain player result; do not make consumption a success requirement.', [sourceIds[3]], '2019-10-22', null),
  claim(10, '官方索引資料稱北海道場設博多座AKB48 Group特別公演的預約售票入口；成員可能出現在售票區的描述不是承諾，不可轉成必然見面或互動。', 'official_search_index_future_hakataza_preorder', 'A future ticket-preorder route, separate from the Tomakomai concert ticket and personal access.', [sourceIds[4]], '2019-10-22', null),
  claim(11, '官方10月25日索引公告安排北海道場生写真於10月26日至11月3日在AKB48劇場再販，提供不在苫小牧現場購買後再接觸該場商品的延後入口。公告不證明玩家實際購買。', 'official_search_index_delayed_theater_resale', 'Delayed availability is an optional later route; do not infer inventory, purchase or fan status.', [sourceIds[5]], '2019-10-25', '2019-10-25'),
  claim(12, '旭川市2019-10-17報道資料稱坂口渚沙接受旭川觀光大使委嘱，列10月24日09:00舉行儀式（予定）；2025年版市名冊記委嘱年月為2019年9月。月份任命紀錄與預定儀式是不同日期事實，本資料包不把預定內容當成已證實當天出席。', 'official_city_roster_month_and_planned_ceremony_separated', 'Use month precision for the recorded appointment; the release alone is not as-run evidence for the planned ceremony.', [sourceIds[8], sourceIds[9]], '2019-10-17', '2019-10-17'),
  claim(13, 'AKB48 Team 8官方於2020-05-14宣布坂口渚沙當日起任北海道觀光大使；公告提到當時外地人士難以到訪，並計劃透過SNS介紹北海道。這是官方公開職務與傳播計劃，不等於任何玩家已看見貼文。', 'official_2020_hokkaido_ambassador_and_digital_regional_route', 'The official statement supports a later regional/digital access arc; actual individual exposure is unknown.', [sourceIds[11]], '2020-05-14', '2020-05-14'),
];
for (const row of newClaims) { must(!claims.some((item) => item.id === row.id), `Duplicate claim ${row.id}`); claims.push(row); }
for (const row of newSources) row.claims = claimIds.filter((id) => claims.find((item) => item.id === id)?.source_ids.includes(row.id));
add(sources.find((row) => row.id === 'AKB15-S1860').claims, claimIds[0]);

const claimFor = (...indices) => indices.map((i) => claimIds[i]);
const makeEvent = (id, eventDate, knownSince, kind, title, sids, cids, access, status) => ({
  id, generation: null, member_ids: [], member_names_ja: [], event_date: eventDate, known_since: knownSince,
  kind, title, source_ids: sids, claim_ids: cids, verification_status: status,
  actual_attendance: 'Media report gives an attributed estimate only; official ticket outcome and individual player attendance are unknown.',
  playability: 'research_only; a Japanese player may encounter the date as a local holiday, a shift-work conflict, a ticket lottery, a no-ticket daytime lobby option, later goods or a news report. A player elsewhere in Hokkaido or abroad may face different travel and access; no access, spending, prize, member interaction, leave or trigger is guaranteed. Preserve skip, miss, defer, no-spend, delayed discovery, other interests, fade-out and return.',
  access, scope_note: 'Separate official plans, as-reported performance, single-attendee memory and player-specific access. No complete official as-run roster or universal fan reaction is inferred.',
});
const newEvents = [
  makeEvent(eventIds[0], '2019-10-22', '2019-09-19', 'official_scheduled_tour_stop_and_ticket_lottery', '苫小牧同日昼夜兩場：假日不等於人人放假', ['AKB15-S1860', sourceIds[0]], claimFor(0, 1, 2, 3), {
    venue_ja: '苫小牧市民会館 大ホール', prefecture_ja: '北海道', city_ja: '苫小牧市', day_label: 'Tuesday, public holiday',
    shows: [{ session: 'day', doors: '11:30', start: '12:30' }, { session: 'night', doors: '16:30', start: '17:30' }],
    planned_members_ja: ['岡部麟','小栗有以','西川怜','向井地美音','横山由依','倉野尾成美','込山榛香','武藤十夢','岩立沙穂','柏木由紀','久保怜音','福岡聖菜','岡田奈々','坂口渚沙','村山彩希','山内瑞葵'],
    ticket_price_yen: 6800, advance_window: '2019-09-20 10:00 to 2019-09-24 10:00 JST', initial_result: 'from 2019-09-26 18:00 JST', cancellation_waitlist_result: 'from 2019-09-30 17:00 JST', draw_if_oversubscribed: true,
    ticket_transfer: 'prohibited', identity_check: true, preschool_children_allowed: false, no_guaranteed_member_attendance: true,
  }, 'Official dates and ticket conditions; scheduled list explicitly allows health-related absences.'),
  makeEvent(eventIds[1], '2019-10-22', null, 'contemporaneous_media_reported_tour_selected_performance', 'ツアー選抜的北海道千秋樂：以媒體報導範圍記錄', [sourceIds[6], sourceIds[10]], claimFor(4), {
    reported_cast_ja: ['岡部麟','小栗有以','西川怜','向井地美音','横山由依','倉野尾成美','込山榛香','武藤十夢','岩立沙穂','柏木由紀','久保怜音','福岡聖菜','岡田奈々','坂口渚沙','村山彩希','山内瑞葵'],
    as_run_roster_scope: '16 named in one indexed contemporaneous report, with one attendee report as an independent memory; no official complete as-run ledger located.',
    tour_scope: 'The report calls this the finale for the tour-selected members; later Team 4/Team B Tokyo Dome City Hall dates are separate.',
    reported_audience: { value: 3400, source_id: sourceIds[6], method: 'unknown', show_denominator: 'unknown', official_confirmation: false },
    no_individual_player_presence_inferred: true,
  }, 'One contemporaneous indexed report names 16; a single attendee remembers attending both shows. Not a complete official roll call.'),
  makeEvent(eventIds[2], '2019-10-22', null, 'indexed_reported_repertory_and_unit', '曲目記憶與三人Unit：同場也有可回看的細節', [sourceIds[6]], claimFor(4, 5), {
    reported_opening_songs_ja: ['真夏のSounds good !','Everyday、カチューシャ','言い訳Maybe','希望的リフレイン','大声ダイヤモンド','サステナブル'],
    unit_song_ja: 'カッコ悪い I love you!', unit_members_ja: ['柏木由紀','西川怜','坂口渚沙'],
    retrieval_limit: 'Search-index excerpt; not a complete setlist or verified verbatim report.',
  }, 'Song/role details are reported, while page body and full running order remain unavailable.'),
  makeEvent(eventIds[3], '2019-10-22', null, 'indexed_media_attributed_local_public_statement', '北海道出身成員把巡演終點連回故鄉：標題層級歸因', [sourceIds[6]], claimFor(5), {
    member_ja: '坂口渚沙', attribution: 'Music Culture headline; paraphrase only', wording_status: 'Exact quote not independently transcribed from the inaccessible article body.',
    player_response: 'fictional player interpretation only; no universal hometown-pride reaction asserted.',
  }, 'Public regional theme is attributed to a media headline, not converted to a fixed real-member persona.'),
  makeEvent(eventIds[4], '2019-10-22', null, 'indexed_media_attributed_postshow_reflection', '小栗有以的巡演後短回望：只留下媒體歸因', [sourceIds[7]], claimFor(6), {
    member_ja: '小栗有以', event_context: 'post-show reflection about touring and memories with members',
    exact_quote: 'not verified', publication_date: 'unknown', player_specific_interaction: false,
  }, 'Search-index paraphrase only; no invented dialogue or member-to-player intimacy.'),
  makeEvent(eventIds[5], '2019-10-22', null, 'official_search_index_paid_game_access_windows', '会場小遊戲：昼場可免演唱會票，夜場有票務門檻', [sourceIds[1]], claimFor(7), {
    entry_item: 'AKB48特製貼紙', price_yen: 500, balls_per_transaction_max: 4,
    windows: [{ session: 'day', start: '09:00', end: '10:30', concert_ticket_required: false }, { session: 'night', start: '16:00', end: '17:25', concert_ticket_required: true }],
    stock: 'unknown', odds: 'unknown', result_guaranteed: false, source_body_directly_retrieved: false,
  }, 'Official search-index excerpt only; paid participation is not a promised reward.'),
  makeEvent(eventIds[6], '2019-10-22', null, 'official_search_index_merchandise_access', '物販分流：場外可看商品，場內開場中須持票', [sourceIds[2]], claimFor(8), {
    ticketless_exterior_purchase: 'reported', indoor_during_opening_requires_relevant_show_ticket: true,
    after_show_sale: 'photos only per indexed notice', exact_sales_timetable: 'not transcribed', stock: 'limited/unknown by item', source_body_directly_retrieved: false,
  }, 'Search-index-only goods conditions; exact clock times and inventory are unknown.'),
  makeEvent(eventIds[7], '2019-10-22', null, 'official_search_index_photo_purchase_bonus', '生写真購入有遊戲球特典：限量窗口，結果仍未定', [sourceIds[3]], claimFor(9), {
    eligible_purchase: 'tour photo set', ball_awarded: 1, supply: 'limited', odds_or_prize: 'unknown',
    windows: [{ start: '09:00', end: '10:30' }, { start: '16:00', end: '17:30' }],
    purchase_required: true, source_body_directly_retrieved: false,
  }, 'Search-index-only optional purchase route; no purchase or prize is guaranteed.'),
  makeEvent(eventIds[8], '2019-10-22', null, 'official_search_index_future_ticket_preorder', '苫小牧場另有博多座售票預約：通往下一段巡演以外旅程', [sourceIds[4]], claimFor(10), {
    future_production: '博多座開場20周年記念 AKB48グループ特別公演', actual_sales_or_show_outcome: 'outside this event record',
    possible_member_at_sales_area: 'notice says members might appear; not guaranteed', separate_tour_ticket_required: 'unknown',
    source_body_directly_retrieved: false,
  }, 'An optional future ticket path, not a promised member encounter.'),
  makeEvent(eventIds[9], '2019-10-25', '2019-10-25', 'official_search_index_delayed_photo_resale', '錯過現場仍可稍後看見：劇場期間限定再販', [sourceIds[5]], claimFor(11), {
    venue_ja: 'AKB48劇場', sale_window: { start: '2019-10-26', end: '2019-11-03' }, product: 'Hokkaido tour photos',
    availability_and_purchase: 'individual stock and player purchase unknown', source_body_directly_retrieved: false,
  }, 'Later official resale notice broadens the access timeline without assuming consumption.'),
  makeEvent(eventIds[10], '2019-10-24', '2019-10-17', 'official_city_appointment_month_and_planned_ceremony', '旭川地域回響：委嘱月份與預定儀式分開', [sourceIds[8], sourceIds[9]], claimFor(12), {
    member_ja: '坂口渚沙', appointment_month_in_city_roster: '2019-09', appointment_exact_day: 'unknown',
    press_release_accepted_appointment: true, planned_ceremony: { date: '2019-10-24', time: '09:00', status: 'planned_only', attendance_as_run: 'unknown' },
    hometown_city_ja: '旭川市', concert_city_ja: '苫小牧市', same_city: false,
  }, 'Official city records support a month-level appointment and a planned ceremony only; do not collapse them into a claimed ceremony appearance.'),
  makeEvent(eventIds[11], '2020-05-14', '2020-05-14', 'official_regional_ambassador_appointment_and_digital_pr_route', '翌年成為北海道觀光大使：由現場地方舞台接到SNS地域傳播', [sourceIds[11]], claimFor(13), {
    member_ja: '坂口渚沙', role: '北海道観光大使', effective_date: '2020-05-14',
    official_statement_context: 'self-restraint period made travel from outside Hokkaido difficult; SNS promotion planned',
    actual_player_exposure: 'unknown',
  }, 'Official announcement supports the appointment and planned digital outreach; individual exposure remains unknown.'),
];
for (const row of newEvents) { must(!events.some((item) => item.id === row.id), `Duplicate event ${row.id}`); events.push(row); }
const parentTour = events.find((row) => row.id === 'akb-2019-national-tour-ten-stop-schedule');
must(parentTour, '2019 national tour parent event missing.');
parentTour.access.hokkaido_detail_event_id = eventIds[0];
add(parentTour.source_ids, sourceIds[0]);
add(parentTour.claim_ids, claimIds[0]);

const identityByName = new Map(coverage.members.map((row) => [row.name_ja, row]));
const plannedNames = newEvents[0].access.planned_members_ja;
const targetFor = (person) => {
  const generation = person.cohort_labels?.map((label) => /^(\d+)期$/.exec(label)).find(Boolean);
  return generation && Number(generation[1]) <= 7 ? 5 : person.research_priority_groups?.includes('historical_kami8') ? 8 : 2;
};
const latest = (memberId) => coverage.member_years.filter((row) => row.member_id === memberId).sort((a, b) => b.year - a.year)[0];
const newYears = new Set(), updatedYears = new Set(), newDateFacts = [], newRows = [];
const ensureYear = (person, year) => {
  let record = coverage.member_years.find((row) => row.member_id === person.id && row.year === year);
  if (record) { updatedYears.add(`${person.id}@${year}`); return record; }
  const old = latest(person.id); const base = old || coverage.member_years.find((row) => row.year === 2019);
  must(base, `No person-year template available for ${person.name_ja}`);
  const priority = old?.required_topic_count ?? targetFor(person);
  record = JSON.parse(JSON.stringify(base));
  Object.assign(record, { member_id: person.id, name_ja: person.name_ja, year, interval_source_ids: [],
    preserved_evidence_record_ids: [], supporting_date_facts: [], id: `${person.id}@${year}`, counted_topic_count: 0,
    counted_topic_ids: [], reference_topic_count: priority, required_topic_count: priority,
    target_is_mandatory: false, generation: old?.generation ?? person.canonical_generation ?? null,
    cohort_label: person.cohort_labels.join('／'), cohort_labels: person.cohort_labels,
    coverage_status: 'below_minimum_no_forced_followup', assigned_target_status: 'below_assigned_target_no_forced_search',
    assigned_priority_groups: old?.assigned_priority_groups ?? [] });
  coverage.member_years.push(record);
  for (const label of person.cohort_labels) {
    const cohort = coverage.cohorts.find((row) => row.cohort_label === label);
    if (cohort) add(cohort.member_year_record_ids, record.id);
  }
  person.coverage_status_by_year ??= {}; person.coverage_status_by_year[String(year)] = record.coverage_status;
  newYears.add(`${person.id}@${year}`);
  return record;
};
const tier = (person) => {
  const generation = person?.cohort_labels?.map((label) => /^(\d+)期$/.exec(label)).find(Boolean);
  return generation && Number(generation[1]) <= 7 ? 'generation_1_to_7_5_topics' :
    person?.research_priority_groups?.includes('historical_kami8') ? 'historical_kami8_8_topics' : 'historical_member_topic_reference_non_mandatory';
};
const addMemberRow = ({ name, topic, eventId, eventDate, precision = 'day', knownSince, kind, role, sids, claimIndex, counted, factType, factInterpretation }) => {
  const person = identityByName.get(name);
  must(person, `No canonical identity for H456 named member: ${name}`);
  const year = Number(String(eventDate).slice(0, 4));
  const yearRecord = counted ? ensureYear(person, year) : coverage.member_years.find((row) => row.member_id === person.id && row.year === year) ?? null;
  const idTail = person.id.split(':').at(-1);
  const id = `akb15-member-h456-hokkaido-${idTail}-${topic.slice('akb48_'.length).replaceAll('_', '-')}`;
  must(!memberEvents.some((row) => row.id === id), `Duplicate H456 member row ${id}`);
  const scope = counted ? 'Named by an indexed contemporaneous report or official city/Team 8 record; the player’s access and actual exposure remain unknown.' :
    'Named on the official planned Hokkaido advance roster; health-related absence was allowed, so do not count as appearance.';
  const row = {
    id, generation: yearRecord?.generation ?? person.canonical_generation ?? null, cohort: person.cohort_labels.join('／'),
    member_id: person.id, member_name_ja: name, event_date: eventDate, announcement_date: null, known_since: knownSince,
    kind, topic_group: topic, related_event_id: eventId, related_event_ids: [eventId], source_ids: sids, claim_ids: [claimIds[claimIndex]],
    verification_status: scope, content_sensitivity: 'public_member_work_or_attributed_public_statement_metadata',
    member_year_counted: counted, participation_role: role,
    playability: 'research_only; the player may have a ticket, face a shift or travel conflict, use only a ticketless daytime route if locally present, read a later report, choose no-spend, miss, skip or never encounter this topic. No member interaction, outcome or player exposure is guaranteed.',
    research_target_tier: tier(person), date_precision: precision,
    scope_note: precision === 'month' ? 'Month-only official retrospective record; no day or continuous membership inferred.' :
      counted ? 'Date-specific public work or attributed media statement; no continuous membership interval or individual player attendance inferred.' :
        'Official scheduled candidate only; no as-run appearance or date-presence claim.',
  };
  memberEvents.push(row); newRows.push(row);
  person.member_event_candidates ??= [];
  person.member_event_candidates.push({ id, member_id: person.id, member_name_ja: name, event_date: eventDate, topic_group: topic,
    related_event_id: eventId, kind, source_ids: sids, claim_ids: row.claim_ids, member_year_counted: counted, verification_status: scope });
  for (const sid of sids) add(person.source_ids, sid);
  if (counted && yearRecord) {
    add(yearRecord.counted_topic_ids, topic);
    yearRecord.counted_topic_count = yearRecord.counted_topic_ids.length;
    yearRecord.coverage_status = yearRecord.counted_topic_count >= yearRecord.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
    yearRecord.assigned_target_status = yearRecord.counted_topic_count >= yearRecord.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
    person.coverage_status_by_year ??= {}; person.coverage_status_by_year[String(year)] = yearRecord.coverage_status;
    if (factType && !roster.date_evidence.some((fact) => fact.member_id === person.id && fact.date_value === eventDate && fact.fact_type === factType)) {
      const fact = { member_id: person.id, cohort_label: person.cohort_labels[0], cohort_path_labels: person.cohort_labels,
        fact_type: factType, date_value: eventDate, date_precision: precision, source_ids: sids, status: scope,
        interpretation: factInterpretation };
      roster.date_evidence.push(fact); newDateFacts.push(fact);
      add(yearRecord.supporting_date_facts, { date_value: eventDate, date_precision: precision, fact_type: factType,
        source_ids: sids, status: scope, interpretation: factInterpretation });
      for (const sid of sids) add(yearRecord.interval_source_ids, sid);
    }
  }
};

const performanceNames = newEvents[0].access.planned_members_ja;
const performanceScope = 'One indexed contemporaneous report names the performer; this is attributed as-run coverage, not an official complete attendance ledger.';
for (const name of plannedNames) addMemberRow({ name, topic: 'akb48_2019_hokkaido_official_planned_roster', eventId: eventIds[0], eventDate: '2019-10-22', knownSince: '2019-09-19', kind: 'scheduled_lineup_candidate_for_hokkaido_dual_show', role: 'Officially listed as planned for the Tomakomai tour selection; not counted as an appearance.', sids: [sourceIds[0]], claimIndex: 1, counted: false });
for (const name of performanceNames) addMemberRow({ name, topic: 'akb48_2019_hokkaido_tour_as_reported_performance', eventId: eventIds[1], eventDate: '2019-10-22', knownSince: null, kind: 'member_named_in_indexed_contemporaneous_tour_report', role: 'Named among the 16 tour-selected performers in a contemporaneous indexed report; player attendance not inferred.', sids: [sourceIds[6], sourceIds[10]], claimIndex: 4, counted: true, factType: 'date_specific_member_role_in_indexed_hokkaido_tour_report', factInterpretation: performanceScope });
for (const name of ['柏木由紀', '西川怜', '坂口渚沙']) addMemberRow({ name, topic: 'akb48_2019_hokkaido_reported_unit_performance', eventId: eventIds[2], eventDate: '2019-10-22', knownSince: null, kind: 'member_named_in_reported_unit_song', role: 'Named in the reported「カッコ悪い I love you!」unit; article is indexed only.', sids: [sourceIds[6]], claimIndex: 5, counted: true, factType: 'date_specific_member_role_in_indexed_hokkaido_tour_report', factInterpretation: performanceScope });
addMemberRow({ name: '坂口渚沙', topic: 'akb48_2019_hokkaido_local_statement_headline', eventId: eventIds[3], eventDate: '2019-10-22', knownSince: null, kind: 'public_regional_statement_attributed_by_media_headline', role: 'A headline attributes a hometown-oriented public statement; exact words are not transcribed.', sids: [sourceIds[6]], claimIndex: 5, counted: true, factType: 'date_specific_member_role_in_indexed_hokkaido_tour_report', factInterpretation: performanceScope });
addMemberRow({ name: '小栗有以', topic: 'akb48_2019_hokkaido_postshow_reflection_as_reported', eventId: eventIds[4], eventDate: '2019-10-22', knownSince: null, kind: 'postshow_reflection_attributed_by_indexed_media', role: 'A media summary attributes a brief retrospective reflection; no exact quote or fan-specific interaction is recorded.', sids: [sourceIds[7]], claimIndex: 6, counted: true, factType: 'date_specific_member_role_in_indexed_hokkaido_tour_report', factInterpretation: performanceScope });
addMemberRow({ name: '坂口渚沙', topic: 'akb48_2019_asahikawa_ambassador_appointment_month', eventId: eventIds[10], eventDate: '2019-09', precision: 'month', knownSince: '2025-04-01', kind: 'official_city_roster_month_level_appointment_record', role: '旭川市名冊記載委嘱年月為2019年9月；不推定精確日期或10月儀式已舉行。', sids: [sourceIds[8], sourceIds[9]], claimIndex: 12, counted: true, factType: 'month_specific_appointment_recorded_in_current_asahikawa_roster', factInterpretation: '旭川市令和7年4月名冊追溯記錄委嘱年月2019年9月；精確日未知。10月24日儀式只在10月17日資料中列作予定。' });
addMemberRow({ name: '坂口渚沙', topic: 'akb48_2020_hokkaido_ambassador_appointment', eventId: eventIds[11], eventDate: '2020-05-14', knownSince: '2020-05-14', kind: 'official_team8_regional_ambassador_appointment', role: 'AKB48 Team 8官方宣布當日起任北海道觀光大使，並談及以SNS介紹故鄉；不推定玩家看見。', sids: [sourceIds[11]], claimIndex: 13, counted: true, factType: 'date_specific_official_regional_ambassador_appointment', factInterpretation: 'Team 8官方公告記載任命生效日與公開傳播計劃；玩家是否接觸該公告未知。' });

must(newRows.length === 39 && newRows.filter((row) => row.member_year_counted).length === 23 && newRows.filter((row) => !row.member_year_counted).length === 16, 'H456 member-row counts mismatch.');
must(new Set(newRows.filter((row) => row.member_year_counted).map((row) => row.member_id)).size === 16 && newDateFacts.length === 18, 'H456 identity/date facts do not reconcile.');
coverage.member_years.sort((a, b) => a.year - b.year || a.name_ja.localeCompare(b.name_ja, 'ja'));
coverage.counts.unique_member_identity_records = coverage.members.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.verified_member_year_denominator = null;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.updated_at = '2026-11-17';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.full_member_year_denominator = null; roster.counts.full_roster_denominator = null; roster.updated_at = '2026-11-17';

const matrixRow = {
  id: 'H456', subject: '2019-10-22北海道苫小牧巡演、票務／物販／遊戲分流及坂口渚沙地域回響',
  year_range: '2019-09 to 2020-05-14', claim_ids: claimIds, claim_source: paths.claim,
  research_status: '12 sources / 14 claims / 12 group-event records (plus one national-tour parent enrichment). Thirty-nine member rows: 16 official planned roster entries not counted as performances; 16 media-reported show roles, three reported unit roles, Sakaguchi local-media framing, Oguri post-show reflection, Sakaguchi’s month-precision Asahikawa appointment record, and her exact-date 2020 Hokkaido tourism ambassador appointment. Twenty-three counted topic rows, 18 unique date-presence facts, zero new identities; member-year denominator remains unknown. The 3,400 audience figure is attributed to one indexed media report with method/denominator unknown. Asahikawa’s October 24 ceremony was planned in a city notice; as-run attendance remains unknown. Research-only.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep the official planned 16-person roster distinct from one indexed contemporaneous report’s 16 named performers. Separate the tour-selected-member finale from later December Team 4/Team B shows. Model holiday/shift schedules, lottery, cancellation waitlist, no-ticket daytime game window, ticket-gated night game, optional goods, delayed theater resale and later digital regional outreach as conditional access. Keep the 3,400 figure and attendee memoir attributed; no odds, purchase, attendance or member response inferred. Separate 2019-09 month-level Asahikawa appointment from the planned 2019-10-24 ceremony, and from the exact 2020-05-14 Hokkaido appointment. No runtime/save/replay/frozen v0.11 change.',
  evidence: [...sourceIds.map((id) => `${paths.source}#${id}`), ...claimIds.map((id) => `${paths.claim}#${id}`), ...eventIds.map((id) => `${paths.event}#${id}`), `${paths.member}#39 H456 rows`, `${paths.coverage}#${newYears.size} new / ${updatedYears.size} updated point-years`, `${paths.roster}#${newDateFacts.length} date-presence facts`],
  note: 'Unknown: complete official as-run roll, official attendance count/method, Music Culture page body and exact publication dates, exact Oguri/Sakaguchi wording, full setlist, game/goods stock and odds, ceremony as-run/attendance, ticket applicant totals, individual player travel/work/leave, purchase, attendance and exposure.',
};
matrix.rows.unshift(matrixRow); matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

const report = `# H456｜2019苫小牧巡演與旭川地域回響（research-only）\n\n## 研究結果\n\n- 12個新來源、14項主張、12筆新群體事件，並把北海道場連回2019全國巡演公告。新增39筆成員列：16筆官方預定名單（不計作出席）、16筆同期報導所列出演者、3筆Unit角色、1筆坂口渚沙在地發言媒體歸因、1筆小栗有以巡演後回顧、1筆坂口渚沙旭川觀光大使委嘱年月、1筆2020北海道觀光大使公告。23筆計入題材，18筆獨立日期事實，沒有新增身份。\n- 16名演出者只作「Music Culture索引摘要列名」的as-reported，不稱官方完整實演名冊。北海道官方票務通知明言預定成員可能因健康等原因缺席。\n- 演出於2019-10-22（火・祝）苫小牧市民会館大ホール分昼／夜兩場，11:30／12:30及16:30／17:30；先行席¥6,800，超額抽選。假日不等於所有輪班、服務業或照顧家庭者有空。\n- 官方遊戲索引有昼場免演唱會票窗口，夜場須持夜場票；但兩者都要符合貼紙／遊戲參加條件。物販、相片特典、博多座預約與劇場延後再販各有不同時間和票務入口，均不保證庫存或獎品。\n- Music Culture標題把坂口渚沙的北海道在地主題作媒體歸因；另篇索引摘要把小栗有以巡演後回顧歸於本人。原文無法直讀，沒有補寫逐字引言或成員對玩家的私人互動。該報導稱約3,400名觀眾，但方法及場次分母未知。\n- 旭川市令和7年4月名冊追溯列出坂口渚沙委嘱年月為2019年9月；2019-10-17市府資料把10月24日09:00委嘱式標為「予定」。月份任命、計畫儀式與已實際舉行是三個不同狀態；本批只核實前兩者。2020-05-14 Team 8官方再公告坂口就任北海道觀光大使，並提出透過SNS推廣的方向，可作後續數位地域回響，不能推定玩家曝光。\n\n## 來源與題材界線\n\n| 證據層 | 本批內容 | 限制 |\n|---|---|---|\n| 官方直讀 | 9月19日票務；旭川市府2019年預告PDF；旭川市2025名冊；Team 8 2020公告 | 預定名單不等於實演；城市儀式as-run未知；2025名冊只給任命月份 |\n| 官方搜尋索引 | チャン玉／チャングラ、物販、生写真特典、博多座預約、劇場再販 | 原頁本次直讀cache miss；時間與規則只採索引明確內容 |\n| 同期媒體索引 | 16人演出報導、曲目摘要、三人Unit、兩位成員的媒體歸因 | 正文與刊登時間不明；不宣稱完整歌單或逐字引言 |\n| 單一觀眾回憶 | 一人稱參加昼夜兩場及其個人記憶 | 不外推為通用攝影權、入場路徑、普遍情緒或中選率 |\n\n## 可供玩法研究的情境（尚未接入runtime）\n\n同一個北海道公演可以有多種相連而不必然的玩家經歷：住在苫小牧生活圈的人抽到夜場後仍可能因輪班錯過；北海道其他城市的玩家要再衡量交通與工時；學生可在假期時段查看昼場入口，但預算仍有限；海外或遠方玩家可能只在數日後讀到報導、等秋葉原劇場相片再販，或完全跳過。球場外的昼場遊戲窗口沒有演唱會票門檻，但不代表免消費、保證中獎或人人能到場。\n\n坂口渚沙的地域線索可由北海道代表的舞台、旭川市委嘱年月與2020年北海道觀光大使公告延後串起來；旭川與苫小牧是不同城市，不把「北海道出身」改寫成她在自家城市演出。玩家可以從地域認同建立興趣、只記住歌曲、晚些時候透過SNS重新接觸，或對這段無感。上述玩家內心與選擇為虛構玩法推論，不是史實。\n\n## 累積資料與驗收\n\n- H455後累積：1,913來源／1,992主張／1,470群體事件／5,158成員候選；421身份；1,244個已知點狀人年（完整分母unknown）；3,416日期事實；矩陣444列／443檢查／426缺口。新增人年 ${newYears.size}、更新 ${updatedYears.size}；不宣稱成員年份分母已完成。\n- 指定驗收器：待執行。只執行 \`node scripts/validate-r15-research.mjs\`；不執行build、遊戲、browser測試。\n- research-only。未接入runtime，未修改存檔／replay及凍結v0.11。\n\n## 來源\n\n1. [AKB48官方北海道票務通知](https://www.akb48.co.jp/news/detailpage/37437782)\n2. [Music Culture北海道巡演報導（索引摘要）](https://www.music-culture.info/849)\n3. [旭川市2019-10-17事前報道資料](https://www.city.asahikawa.hokkaido.jp/700/723/729/d067499_d/fil/1018-02.pdf)\n4. [旭川市觀光大使名冊（R07.04.01）](https://www.city.asahikawa.hokkaido.jp/kankou/2200/d059903_d/fil/meiboR070401.pdf)\n5. [AKB48 Team 8 2020北海道觀光大使公告](https://www.akb48team8.jp/news/hokkaido_tohoku/20200514-100901729505650.php)\n6. [單一參加者的苫小牧兩場回顧](https://hr3-0n.hatenablog.com/entry/2020/04/09/205614)\n\n`;
write(paths.report, report);

const totals = `12個來源／14項主張／12筆群體事件／39筆成員候選（16 official scheduled-only、23計入）；${newYears.size}新增人年／${updatedYears.size}更新人年／${newDateFacts.length}日期事實／0新身份。累積${sources.length}來源／${claims.length}主張／${events.length}群體事件／${memberEvents.length}成員列；421身份／${coverage.member_years.length}已知人年（分母unknown）／${roster.date_evidence.length}日期；矩陣${matrix.counts.rows}／${matrix.counts.checks}／${matrix.counts.gap}。`;
const statusNote = `H456待指定研究驗收器；research-only，runtime／存檔／replay／凍結v0.11未改。`;
const progressBlock = `# R15 — 早期史實互動與成員年度矩陣（2026-11-17）\n\n## H456研究批次（待驗收）\n\n- ${totals}\n- 區分官方預定16人與同期媒體索引所報16人；報導約3,400人屬單一來源、口徑／場次分母unknown。兩場分別12:30與17:30；門票¥6,800、抽選，工作假期不能一概而論。\n- Hokkaido遊戲、物販、特典、博多座預約、劇場相片延後再販各保留條件與索引讀取限制；不推定勝率、庫存或玩家結果。\n- 旭川市名冊只精確到2019年9月；10月24日儀式在10月17日發布資料中是予定。2020北海道觀光大使SNS公告屬後續回響。\n- ${statusNote}\n\n`;
for (const [p, block] of [[paths.progress, progressBlock], [paths.tasks, `## H456完成後待指定驗收（2026-11-17）\n\n- [ ] ${totals}\n- [ ] 對照12來源／14主張、39成員列、18日期事實、12事件；日期與成員身份均不以搜尋缺口補猜。\n- [ ] 執行唯一指定的 \`node scripts/validate-r15-research.mjs\`，驗收後更新交接。\n- research-only；不可標成已接runtime／實玩。\n\n`], [paths.index, `## H456｜2019苫小牧全國巡演與旭川地域回響（待驗收）\n\n- ${totals}\n- 先行票務、同期媒體報導、遊戲／物販條件及單一觀眾回憶分層。旭川委嘱年月、預定儀式與2020北海道觀光大使公告分開。\n- ${statusNote} 詳見[H456研究稿](${paths.report})。\n\n`]]) {
  const original = read(p); const firstNewline = original.indexOf('\n');
  write(p, firstNewline < 0 ? `${block}${original}` : `${original.slice(0, firstNewline + 1)}\n${block}${original.slice(firstNewline + 1)}`);
}

const inventory = read(paths.inventory); const inventoryHeading = '# ';
const inventoryInsert = `\n## H456來源（AKB15-S1904–S1915）\n\n- S1904 AKB48北海道票務公告（直接讀取）：https://www.akb48.co.jp/news/detailpage/37437782\n- S1905–S1909 官方遊戲／物販／特典／博多座預約／相片再販（搜尋索引）：37968712、38004959、38004958、37998810、38097101。\n- S1910–S1911 Music Culture北海道報導與小栗有以回顧（搜尋索引；正文及刊期未直讀）。\n- S1912–S1913 旭川市2019事前資料與R07.04.01名冊（官方PDF直讀）。\n- S1914 一位參加者兩場回憶（個人證言）。\n- S1915 Team 8官方2020-05-14北海道觀光大使公告（直讀）。\n\n`;
const inventoryAt = inventory.indexOf(inventoryHeading);
must(inventoryAt === 0, 'SOURCE_INVENTORY.md expected a top-level heading at byte zero.');
const inventoryBreak = inventory.indexOf('\n', inventoryAt);
write(paths.inventory, `${inventory.slice(0, inventoryBreak + 1)}${inventoryInsert}${inventory.slice(inventoryBreak + 1)}`);

for (const p of [paths.readme, paths.handoff, paths.debug]) {
  const text = read(p); const firstHeading = text.indexOf('# '); const nextLine = text.indexOf('\n', firstHeading);
  if (p === paths.readme) {
    const block = `\n## H456 research checkpoint\n\n${totals}\n\nThe 2019-10-22 Tomakomai shows remain separate from the 2019-12 TDC team finales. The Asahikawa roster records a September 2019 appointment month while the October 24 ceremony was only planned in the retrieved release; a 2020 Team 8 notice supplies a later digital regional echo. Search-index-only game/goods and Music Culture material remains attributed.\n\n${statusNote}\n`;
    write(p, `${text.slice(0, nextLine + 1)}${block}${text.slice(nextLine + 1)}`);
  } else {
    const startLabel = p === paths.handoff ? '## Latest checkpoint — H455' : '## Current checkpoint — after H455';
    const start = text.indexOf(startLabel);
    if (start >= 0) {
      const end = text.indexOf('\n## ', start + startLabel.length);
      const block = p === paths.handoff ? `## Latest checkpoint — H456\n- ${totals}\n- 指定驗收器待執行；sources.json已登記票務直讀、五項官方索引條件、兩篇媒體索引、旭川市資料、個人回憶及Team 8官方2020公告。\n- 預定16人與媒體所報16人分開；坂口渚沙的2019年9月委嘱年月、10月24日予定儀式、2020年5月14日北海道觀光大使分開。\n- ${statusNote} 下一步：驗收後回填實際結果，接續SOURCE_INVENTORY未覆蓋的2019事件。` :
        `## Current checkpoint — after H456 apply, validation pending\n- ${totals}\n- ${statusNote} 只跑指定研究驗收器；不跑build、遊戲或browser測試。\n- Pre-apply backup: ${backup}.`;
      write(p, `${text.slice(0, start)}${block}${end >= 0 ? text.slice(end) : '\n'}`);
    }
  }
}

let validatorUpdated = validator.replaceAll("'H455'].includes(researchSummary.latest_research_batch)", "'H455','H456'].includes(researchSummary.latest_research_batch)");
validatorUpdated = validatorUpdated.replaceAll("researchSummary.latest_research_batch==='H455'", "['H455','H456'].includes(researchSummary.latest_research_batch)");
const h455Exact = validatorUpdated.split(/\r?\n/).find((line) => line.includes('researchSummary.latest_batch_counts.member_years_added===4'));
must(h455Exact, 'Could not locate H455 validator cumulative assertion for historical conversion.');
const h455Index = validatorUpdated.split(/\r?\n/).findIndex((line) => line.includes('researchSummary.latest_batch_counts.member_years_added===4'));
const validatorLines = validatorUpdated.split(/\r?\n/);
validatorLines[h455Index] = "  requireValue(coverageRaw.member_years.length>=1244&&memberRosterRegister.date_evidence.length>=3398&&historyMatrix.counts.rows>=443&&historyMatrix.counts.checks>=442&&historyMatrix.counts.gap>=425&&row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&['H455','H456'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only')&&report.includes('達家真姫宝')&&report.includes('16.9%'),'H455 historical cumulative totals and research-only state remain valid after later batches.');";
validatorUpdated = validatorLines.join('\n');
const h456Check = `check('H456 keeps Tomakomai routes, attributed performance evidence and Asahikawa date precision separate',()=>{
 const row=historyMatrix.rows.find(x=>x.id==='H456'),ids=${JSON.stringify(eventIds)},rows=memberEvents.filter(x=>x.id.startsWith('akb15-member-h456-')),counted=rows.filter(x=>x.member_year_counted),planned=rows.filter(x=>!x.member_year_counted),ticket=groupEvents.find(x=>x.id==='${eventIds[0]}'),show=groupEvents.find(x=>x.id==='${eventIds[1]}'),unit=groupEvents.find(x=>x.id==='${eventIds[2]}'),game=groupEvents.find(x=>x.id==='${eventIds[5]}'),city=groupEvents.find(x=>x.id==='${eventIds[10]}'),digital=groupEvents.find(x=>x.id==='${eventIds[11]}'),report=readFileSync(resolve(root,'${paths.report}'),'utf8');
 requireValue(Array.from({length:12},(_,i)=>sourceIds.has('AKB15-S'+(1904+i))).every(Boolean)&&Array.from({length:14},(_,i)=>claimIds.has('AKB15-C'+(1986+i))).every(Boolean)&&ids.every(id=>groupEvents.some(x=>x.id===id)),'H456 source, claim and event records are complete.');
 requireValue(rows.length===39&&counted.length===23&&planned.length===16&&planned.every(x=>!x.member_year_counted)&&new Set(counted.map(x=>x.member_id)).size===16,'H456 member rows distinguish the scheduled roster from counted attributed topics.');
 requireValue(ticket?.access.shows.map(x=>x.session+':'+x.start).join('|')==='day:12:30|night:17:30'&&ticket.access.ticket_price_yen===6800&&ticket.access.draw_if_oversubscribed===true&&ticket.access.day_label.includes('public holiday')&&show?.access.reported_cast_ja.length===16&&show.access.reported_audience.value===3400&&show.access.reported_audience.method==='unknown','H456 scheduled times, ticket gate and attributed show report remain scoped.');
 requireValue(unit?.access.unit_members_ja.join('|')==='柏木由紀|西川怜|坂口渚沙'&&unit.access.retrieval_limit.includes('not a complete setlist')&&game?.access.windows[0].concert_ticket_required===false&&game.access.windows[1].concert_ticket_required===true&&game.access.odds==='unknown','H456 media-indexed unit and conditional game windows stay attributed.');
 requireValue(city?.access.appointment_month_in_city_roster==='2019-09'&&city.access.planned_ceremony.status==='planned_only'&&city.access.planned_ceremony.attendance_as_run==='unknown'&&city.access.same_city===false&&digital?.access.effective_date==='2020-05-14','H456 separates the Asahikawa appointment month, planned ceremony, Tomakomai venue and later Hokkaido role.');
 requireValue(coverageRaw.members.length===421&&coverageRaw.member_years.length>=1244&&memberRosterRegister.date_evidence.length>=3416&&row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&researchSummary.latest_research_batch==='H456'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only')&&report.includes('分母unknown'),'H456 totals, matrix and research-only boundary reconcile.');
});
`;
must(validatorUpdated.includes('function validateH344ArtworkPresence') && !validatorUpdated.includes("check('H456 keeps Tomakomai"), 'H456 validator insertion point is missing or duplicated.');
validatorUpdated = validatorUpdated.replace('function validateH344ArtworkPresence', `${h456Check}\nfunction validateH344ArtworkPresence`);

summary.latest_research_batch = 'H456'; summary.latest_batch = 'H456'; summary.latest_batch_runtime_changed = false;
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.known_verified_member_year_records = coverage.member_years.length;
summary.member_date_evidence_facts = roster.date_evidence.length; summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: null, failed: null,
  scope: 'pending H456 R15 research-data and frozen-v0.11 integrity checks; not gameplay' };
summary.research_validation_passed = null; summary.research_validation_failed = null;
summary.research_validation_note = 'Pending H456; R15 research-data and frozen-v0.11 integrity only, not simulation or browser playthrough.';
summary.latest_batch_counts = { sources: 12, claims: 14, group_events_added: 12, group_events_updated: 1,
  member_event_rows_added: 39, member_event_candidates_added: 39, member_event_candidates_counted: 23,
  scheduled_only_member_candidates: 16, member_years_added: newYears.size, member_years_updated: updatedYears.size,
  identities_added: 0, date_presence_facts_added: newDateFacts.length, date_evidence_rows_added: newDateFacts.length,
  matrix_rows_added: 1, annual_topic_counts_added: 23 };
summary.latest_research_batch_counts = summary.latest_batch_counts;
summary.member_year_coverage = { ...(summary.member_year_coverage || {}), known_verified_member_year_records: coverage.member_years.length,
  source_member_event_candidate_rows: memberEvents.length, verified_member_year_denominator: null };
summary.latest_batch_note = 'H456 researches the 2019-10-22 Tomakomai Hokkaido tour stop and regional echoes. Official scheduled roster and ticket rules are separate from one indexed contemporaneous 16-name report and one attendee memoir. Paid game, goods, photo bonus, Hakataza preorder and later theater resale are optional routes. Sakaguchi Nagisa’s Asahikawa appointment month (2019-09), planned 2019-10-24 ceremony and official 2020-05-14 Hokkaido tourism ambassador appointment are kept distinct. Search-index reports and the 3,400 audience estimate remain attributed; individual access and denominators unknown. Research-only; runtime/save/replay/frozen v0.11 unchanged.';

put(paths.source, sources); put(paths.claim, claims); put(paths.event, events); put(paths.member, memberEvents);
put(paths.coverage, coverage); put(paths.roster, roster); put(paths.summary, summary); put(paths.matrix, matrix);
write(paths.validator, validatorUpdated);
console.log(JSON.stringify({ batch: 'H456', sources_added: newSources.length, claims_added: newClaims.length,
  events_added: newEvents.length, member_rows_added: newRows.length, counted_member_rows: newRows.filter((row) => row.member_year_counted).length,
  scheduled_only: newRows.filter((row) => !row.member_year_counted).length, unique_counted_identities: new Set(newRows.filter((row) => row.member_year_counted).map((row) => row.member_id)).size,
  new_point_years: newYears.size, updated_point_years: updatedYears.size, date_facts_added: newDateFacts.length,
  totals: { sources: sources.length, claims: claims.length, events: events.length, members: memberEvents.length,
    identities: coverage.members.length, point_years: coverage.member_years.length, date_facts: roster.date_evidence.length, matrix: matrix.counts },
  backup: backupPath, validator: 'pending', research_only: true }, null, 2));
