import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  s: 'data/research/2026-10-25-akb-milestones/sources.json',
  c: 'data/research/2026-10-25-akb-milestones/claims.json',
  e: 'data/research/2026-10-25-akb-milestones/events.json',
  m: 'data/research/2026-10-25-akb-milestones/member-events.json',
  y: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  r: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  sum: 'output/r15-summary.json',
  mat: 'config/qa/history-interaction-matrix.json',
  val: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2019-theater-14th-anniversary-and-unit-festival-h459.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', index: 'RESEARCH_REPORT.md',
  inv: 'SOURCE_INVENTORY.md', handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const B = 'output/r15/backups/H459-2026-11-17-preapply';
const S = (n) => 'AKB15-S' + (1938 + n);
const C = (n) => 'AKB15-C' + (2028 + n);
const E = [
  'akb-2019-theater-14th-anniversary-as-run-102-members-29-songs',
  'akb-2019-theater-14th-anniversary-team8-new-member-debut',
  'akb-2019-theater-14th-anniversary-photo-sales-route',
  'akb-2020-new-unit-a-live-viewing-and-catchup-archive',
  'akb-2020-new-unit-fgh-cancellation',
  'akb-2020-new-unit-fgh-rescheduled-as-run',
  'akb-2020-new-unit-festival-chance-tama-sticker-game',
];
const T19 = 'akb48_2019_theater_14th_anniversary_new_unit_performance';
const TA = 'akb48_2020_new_unit_a_live_and_archive';
const TFGH = 'akb48_2020_new_unit_fgh_rescheduled_performance';
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const j = (p) => JSON.parse(readText(p));
const put = (p, x) => writeFileSync(resolve(root, p), JSON.stringify(x, null, 2) + '\n', 'utf8');
const txt = (p, x) => writeFileSync(resolve(root, p), x, 'utf8');
const must = (x, msg) => { if (!x) throw new Error(msg); };
const add = (a, x) => { if (!a.includes(x)) a.push(x); };
const addMany = (a, xs) => xs.forEach((x) => add(a, x));

const sources = j(P.s), claims = j(P.c), events = j(P.e), members = j(P.m);
const coverage = j(P.y), roster = j(P.r), summary = j(P.sum), matrix = j(P.mat);
must(summary.latest_research_batch === 'H458' && summary.sources === 1935 && summary.claims === 2020 && summary.group_event_research_rows === 1487 && summary.member_event_candidates === 5203 && summary.research_validation_passed === 466 && summary.research_validation_failed === 0, 'H459 requires the validated H458 baseline.');
must(coverage.members.length === 421 && coverage.member_years.length === 1248 && roster.date_evidence.length === 3459 && matrix.counts.rows === 446 && matrix.counts.checks === 445 && matrix.counts.gap === 428, 'H459 baseline totals mismatch.');
must(!matrix.rows.some((x) => x.id === 'H459') && !existsSync(resolve(root, P.report)) && !Array.from({ length: 12 }, (_, i) => sources.some((x) => x.id === S(i))).some(Boolean) && !Array.from({ length: 12 }, (_, i) => claims.some((x) => x.id === C(i))).some(Boolean) && !E.some((id) => events.some((x) => x.id === id)), 'H459 appears partially applied.');

if (!existsSync(resolve(root, B))) {
  mkdirSync(resolve(root, B), { recursive: true });
  for (const p of [...Object.values(P).filter((x) => x !== P.report), 'output/r15-summary.json']) {
    const dst = resolve(root, B, p);
    mkdirSync(dirname(dst), { recursive: true });
    copyFileSync(resolve(root, p), dst);
  }
} else {
  for (const p of [...Object.values(P).filter((x) => x !== P.report), 'output/r15-summary.json']) must(existsSync(resolve(root, B, p)), 'Incomplete H459 backup: ' + p);
}

const sourceDefs = [
  ['AKB48官方：14周年公演預定名單、跨隊新單位、票價及遠方枠時窗', '2019-11-29', 'A_official_advance_notice_directly_opened', 'Direct official notice: planned 103 participants, 17:30 start, ticket prices/payment, named team lists, explicit absences, and special remote-frame window. Planned list is not as-run attendance.', 'AKB48 official notice.'],
  ['TRENVE：14周年公演同日演出報導與具名Unit角色', '2019-12-08', 'B_contemporaneous_as_run_report', 'Directly opened same-day report: 102 reported performers, 29 songs, team openings, 11 new Team 8 members first at the theater, and named unit roles. Not a full 102-person roster.', 'TRENVE contemporaneous report.'],
  ['ORICON：14周年公演102人、16組、29曲與峯岸みなみ畢業發表', '2019-12-09', 'B_contemporaneous_as_run_report', 'Directly opened next-day report independently supports the reported 102 members, 16 units, 29 songs, and Minegishi announcement at the end.', 'ORICON News.'],
  ['AKB48官方：14周年公演出演者集合照販售與期限', '2019-12-24', 'A_official_merchandise_notice_directly_opened', 'Directly opened official notice: team/generation/unit photos, named 102-member group photo in indexed text, price list, theater sales from Dec 25, planned window through first weekend of February.', 'AKB48 official notice.'],
  ['AKB48官方新單位頁：2019揭幕、2020祭典及F/G/H取消說明', null, 'A_official_unit_program_page_directly_opened', 'Directly opened page says units were unveiled at the Dec 8, 2019 anniversary event, the February 2020 festival was held, and F/G/H were cancelled with rescheduling to be announced. Page update date is not shown.', 'AKB48 official unit page.'],
  ['AKB48官方：Unit A汐留Live Viewing、多視點與體驗區預告', '2020-01-28', 'A_official_ticket_notice_directly_opened', 'Directly opened notice: Unit A planned for Feb 22, BelSal Shiodome viewing, ¥6,800 all-standing ticket, lottery window, multi-view, AR/VR/avatar area, and replay offer. Announcement does not establish a particular fan attended.', 'AKB48 official notice.'],
  ['AKB48 Official Blog：Unit A–E見逃し配信窗及F/G/H後續安排', null, 'A_official_post_event_archive_notice_directly_opened', 'Directly opened blog records archive access Mar 5–31 for five shows dated Feb 22–25 and says Units F/G/H were cancelled pending rescheduling. Publication timestamp is not exposed in the accessible body.', 'AKB48 Official Blog.'],
  ['AKB48官方：新ユニット祭り「ワンチャン玉入れ」商品與參加球數', '2020-02-20', 'A_official_game_and_goods_notice_directly_opened', 'Directly opened notice: ¥500 random-design sticker with game entry, 33 listed design types, per-order cap of eight, ball schedule by quantity; winning probability is not disclosed.', 'AKB48 official notice.'],
  ['AKB48官方：Unit F/G/H於2月26日起取消及原預定出演名單', '2020-02-26', 'A_official_cancellation_notice_directly_opened', 'Directly opened notice cites the government request, cancels the remaining F/G/H shows, lists Feb 26–28 schedules and 18 planned performers, and promises a future replacement. These planned roles are not counted as performed.', 'AKB48 official notice.'],
  ['AKB48官方：Unit F/G/H於11月28–29日振替、配信票及視聴期限', '2020-10-26', 'A_official_reschedule_notice_directly_opened', 'Directly opened notice names Lacet, SENSUALITY, and GRATS; schedules the three shows at AKB48 Theater; lists performers, ¥6,600 code-attached in-person ticket, streaming, after-talk/chat/gifting, no send-off, and catch-up dates.', 'AKB48 official notice.'],
  ['埼玉新聞：延期九個月後三組Unit於劇場演出的地方報導', '2020-12-01', 'B_regional_contemporaneous_as_run_report', 'Directly opened regional report confirms Nov 28–29 replacement shows took place; provides named six-person lineups and a Saitama-origin reporting lens. It is not a measure of regional audience reach.', '埼玉新聞.'],
  ['日刊スポーツ：Lacet、SENSUALITY、GRATS振替公演現場報導', '2020-11-30', 'B_contemporaneous_as_run_report', 'Directly opened as-run report confirms the three performances on Nov 28–29, names all 18 members, and describes the band, mature-vocal and gaming-unit performances.', '日刊スポーツ.'],
];
const urls = [
  'https://www.akb48.co.jp/news/detailpage/38729377',
  'https://trenve.com/music/20866',
  'https://www.oricon.co.jp/news/2150552/?ref_cd=newsphotorelation_2',
  'https://www.akb48.co.jp/news/detailpage/39187518',
  'https://www.akb48.co.jp/lp/unit2020/',
  'https://www.akb48.co.jp/news/detailpage/39825573',
  'https://ameblo.jp/akihabara48/entry-12579947287.html',
  'https://www.akb48.co.jp/news/detailpage/40212308',
  'https://www.akb48.co.jp/news/detailpage/40311779',
  'https://www.akb48.co.jp/news/detailpage/44033251',
  'https://www.saitama-np.co.jp/articles/6649/postDetail',
  'https://www.nikkansports.com/entertainment/akb48/news/202011300000039.html',
];
const newSources = sourceDefs.map((x, i) => ({
  id: S(i), title: x[0], url: urls[i], published_at: x[1],
  publication_date_status: x[1] ? 'Page/notice publication date.' : 'Date is not shown in the accessible page body; event/archive window kept as a separate date.',
  retrieved_at: '2026-11-17', retrieval_status: x[2] + '; ' + x[3], source_level: x[2], observed_via: x[4],
  content_sensitivity: 'public_group_event_and_member_work_metadata',
  rights_status: 'Metadata and limited factual paraphrase only; no complete article, photo, video, song, script or lyrics copied.',
  claims: [],
}));

const unit2019 = {
  band: ['黒須遥香', '齋藤陽菜', '高岡薫', '髙橋彩音', '向井地美音', '吉橋柚花'],
  yuuna: ['岡田奈々', '村山彩希'],
  melisma: ['歌田初夏', '大竹ひとみ', '小田えりな', '北澤早紀', '髙橋彩香', '峯岸みなみ', '横山由依', '立仙愛理'],
  nextgen: ['小栗有以', '大盛真歩', '久保怜音', '西川怜', '山内瑞葵'],
};
const annual2019Names = [...new Set(Object.values(unit2019).flat())];
must(annual2019Names.length === 21, 'H459 2019 named-unit role set must contain 21 unique identities.');
const unitA = ['大盛真歩', '小栗有以', '久保怜音', '西川怜', '山内瑞葵'];
const fgh = [
  { unit: 'Lacet', date: '2020-11-28', names: ['行天優莉奈', '齋藤陽菜', '高岡薫', '髙橋彩音', '向井地美音', '吉橋柚花'] },
  { unit: 'SENSUALITY', date: '2020-11-29', names: ['加藤玲奈', '込山榛香', '篠崎彩奈', '左伴彩佳', '宮崎美穂', '茂木忍'] },
  { unit: 'GRATS', date: '2020-11-29', names: ['大森美優', '柏木由紀', '佐々木優佳里', '馬嘉伶', '武藤十夢', '吉川七瀬'] },
];
const fghNames = [...new Set(fgh.flatMap((x) => x.names))];
must(unitA.length === 5 && fghNames.length === 18, 'H459 Unit A/FGH member counts mismatch.');

const claimDefs = [
  ['AKB48於2019-11-29公告12月8日17:30的劇場14周年公演，預定103名並以跨隊新Unit為主軸；列出男性¥4,200、女性及小學生至高中生¥3,200、未就學兒童免費但需成人陪同、現金支付。另有延後遠方枠11月30日00:00–20:00申請、23:00前公布，100MVP不可用而100發權利可用。公告是預定名單與規則，不代表個人中選或到場。', [0], '2019-12-08', '2019-11-29', 'day', 'verified_official_advance_notice', '預定103名與之後報導102名分開；遠方枠中選率及個人申請結果unknown。'],
  ['TRENVE與ORICON同期報導均記AKB48劇場14周年公演約102名成員、跨隊／跨期16組Unit與全29曲；峯岸みなみ在公演末段宣布畢業。這是as-run報導，不等於完整成員名冊、觀眾數或玩家曾看直播。', [1, 2], '2019-12-08', '2019-12-08', 'day', 'cross_checked_contemporaneous_as_run_reports', '官方預告寫103名；事後報導及12月商品頁指102名，差一人原因unknown。'],
  ['同期TRENVE報導Team 8秋季新加入的11名成員首次站上AKB48劇場，並引述宮崎縣代表「上見」。與官方預定名單交叉可對應為上見天乃；其餘十位新加入者未由本報導逐一點名，不逐名推定。', [0, 1], '2019-12-08', '2019-12-08', 'day', 'official_roster_cross_checked_with_contemporaneous_report', '只將來源明確的11人團體事件及具名上見天乃個人角色分開計數。'],
  ['TRENVE同期報導具名四段跨期Unit演出：バンド組「僕たちの地球」六人、ゆうなぁ「キスの流星」二人、歌唱組「予想外のストーリー」八人、次世代組「大声ダイヤモンド」五人，共21名不重複具名角色。只採報導所列這四組，不補全未具名的其餘Unit。', [1], '2019-12-08', '2019-12-08', 'day', 'contemporaneous_named_performance_roles', '「ゆうなぁ」作媒體／既有稱呼轉述，不由稱呼推導成員私人關係；逐首其他曲目分配未核。'],
  ['官方12月24日宣布自12月25日起於AKB48劇場販售周年出演者的Team、加入期及Unit集合照；L單張¥300、L三張自選組合¥800、L+2L¥800、加台紙¥1,300。官方寫販售預計到2020年2月第一個週末，日期依劇場排程；另有102名出演者全員合照。這不是海外郵購或永續庫存證據。', [3], '2019-12-25/2020-02-02', '2019-12-24', 'range', 'verified_official_merchandise_notice', '實際下架日期、存量、個人購買及海外可得性unknown。'],
  ['官方預告2020-02-22的Unit A live viewing於汐留ベルサール舉行，Unit A五人為大盛真歩、小栗有以、久保怜音、西川怜、山内瑞葵；全站立、抽選、申請至2月14日10:00，¥6,800。另列多視點影像、AR攝影點、VR及Avatar體驗區，內容與入場人數可變。', [5], '2020-02-22', '2020-01-28', 'day', 'verified_official_live_viewing_plan', '公告說明計畫及限制，沒有玩家中選、收看或體驗的結果。'],
  ['AKB官方Blog後來公告2月22–25日五場新Unit演出之多視點見逃し配信，期間2020-03-05 18:00至03-31 23:59；同文表示F/G/H因疫情政策取消並待後續振替。這確認A–E的後續回看片段窗口，不代表永久留存或每個地區均能觀看。', [4, 6], '2020-02-22/2020-03-31', '2020-03-05', 'range', 'official_archive_and_cancellation_followup', '頁面可見本文未顯示原始發布時間；以官方明示的配信有效窗建檔。'],
  ['官方於2020-02-20公告「ワンチャン玉入れ」：現場購買¥500貼紙即附遊戲參加球，33種隨機設計、每單最多8張，1–8張分別附1、2、4、5、6、7、8、10球；只有命中當たり穴才得獎，成功率與獎品存量未披露。', [7], '2020-02-22/2020-02-28', '2020-02-20', 'range', 'verified_official_paid_random_merch_game_notice', '隨機圖案不等於可指定成員；購買不保證中獎或成員互動。'],
  ['AKB官方於2月26日按政府新型冠狀病毒感染對策要求取消剩餘Unit F/G/H：原訂F 2月26日、G 2月27日、H 2月28日，各六名出演者，並承諾後續另定振替。這三場當時未演出；其名單只屬預定，不能算作2月實演。', [8], '2020-02-26/2020-02-28', '2020-02-26', 'range', 'verified_official_cancellation_notice', '以當日公開政策說明為限，不描述個人或團體未公開反應。'],
  ['官方於2020-10-26公告F/G/H改於11月28–29日在AKB48劇場振替，名稱公布為Lacet、SENSUALITY、GRATS；限定少量現場票附串流碼¥6,600，另售配信票，列演後talk、chat/gifting、沒有通常送客及2020-12-03至2021-01-03見逃し窗。公告不表示個人買票、聊天或送禮。', [9], '2020-11-28/2021-01-03', '2020-10-26', 'range', 'verified_official_reschedule_and_streaming_notice', '純配信票價／海外服務資格未核；付費平台與網絡流量是分開成本。'],
  ['埼玉新聞12月1日回報Lacet、SENSUALITY、GRATS已在11月28–29日AKB48劇場舉行振替公演；列出三組各六位成員和舞台題材，稱延期九個月後重新披露。這確認後來實演，與2月取消公告構成延後回響。', [9, 10, 11], '2020-11-28/2020-11-29', '2020-11-30', 'range', 'cross_checked_contemporaneous_as_run_reports', '報導主觀形容及成員引述不等於普遍粉絲感受或玩家親身經歷。'],
  ['埼玉新聞從埼玉出身的成員切入報導11月振替演出，是一條地方媒體的區域記憶入口；不能推論該報導在埼玉的實際觸及、讀者是否為飯或當地普遍知名度。', [10], '2020-11-28/2020-11-29', '2020-12-01', 'range', 'regional_contemporaneous_media_framing', '單篇地方媒體觀察，非人口統計。'],
];
const newClaims = claimDefs.map((d, i) => ({ id: C(i), claim: d[0], source_ids: d[1].map(S), event_date: d[2], known_since: d[3], date_precision: d[4], verification_status: d[5], scope: d[6] }));
for (let i = 0; i < newClaims.length; i++) for (const sid of newClaims[i].source_ids) add(newSources.find((x) => x.id === sid).claims, newClaims[i].id);

const identityByName = new Map(coverage.members.map((x) => [x.name_ja, x]));
const eventLookup = (id) => { const x = events.find((z) => z.id === id); must(x, 'Missing event ' + id); return x; };
const plannedEvent = eventLookup('akb-2019-theater-14th-anniversary-new-units');
addMany(plannedEvent.source_ids, [S(0), S(1), S(2), S(3), S(4)]);
addMany(plannedEvent.claim_ids, [C(0), C(1), C(2), C(3), C(4)]);
plannedEvent.actual_attendance = 'Officially planned 103; TRENVE/ORICON later report 102; full as-run roster and reason for the one-person difference remain unknown.';
plannedEvent.scope_note += ' The 21 named unit roles and 上見天乃 role are a sourced subset, not a reconstructed 102-person cast.';
const minegishiEvent = eventLookup('akb-minegishi-graduation-announcement-2019-12-08');
addMany(minegishiEvent.source_ids, [S(1), S(2)]);
add(minegishiEvent.claim_ids, C(1));
minegishiEvent.scope_note += ' H459 cross-links the same-night 102-person, 16-unit as-run report; the original planned graduation-concert date remains separate from the later schedule change.';

const memberIds = (names) => [...new Set(names.map((name) => { const p = identityByName.get(name); must(p, 'Missing canonical identity: ' + name); return p.id; }))];
const groupEvent = (id, date, known, kind, title, sourceIds, claimIds, names, actual, access, note) => ({
  id, generation: null, member_ids: memberIds(names), member_names_ja: [...new Set(names)], event_date: date, known_since: known,
  kind, title, source_ids: sourceIds, claim_ids: claimIds, verification_status: 'Research-only; official plan, contemporaneous as-run reports, later archive, cancellation and reschedule are separately scoped.',
  actual_attendance: actual,
  playability: 'research_only; possible routes depend on prior interest, year of entry, age/life stage, household spending room, work/shift leave, distance, ticket eligibility, device/data access, and notice timing. Keep no-cost choices, watching one role, skipping, missing the first date, and later re-entry. No attendance, purchase, win, cross-border access, or member response is assumed.',
  access, scope_note: note,
});
const newEvents = [
  groupEvent(E[0], '2019-12-08', '2019-12-09', 'theater_anniversary_as_run_and_new_units', '14周年公演的演出分野與102名／29曲／16組報導', [S(1), S(2)], [C(1), C(3)], annual2019Names, 'TRENVE and ORICON report 102 performers; official planned count was 103. Audience count unknown.', { planned_members: 103, reported_as_run_members: 102, reported_units: 16, songs: 29, exact_full_as_run_roster: 'unknown', reported_teams_opened: ['チームA','チームK','チームB','チーム4','チーム8'] }, 'Keep the official plan and reported result distinct; the cited member subset is not the full cast.'),
  groupEvent(E[1], '2019-12-08', '2019-12-08', 'team8_new_member_first_theater_stage', 'Team 8秋季新成員首次站上AKB48劇場', [S(0), S(1)], [C(2)], ['上見天乃'], 'TRENVE reports all 11 new members made their theater debut; only the Miyazaki representative is individually identifiable here.', { reported_new_member_count: 11, explicitly_named_representative: '上見 (mapped to 上見天乃 using the official advance roster)', other_new_member_names: 'not identified by the cited report', player_origin: 'not inferred' }, 'The named Miyazaki representative is a sourced individual topic; do not manufacture ten more member rows from the aggregate.'),
  groupEvent(E[2], '2019-12-25/2020-02-02', '2019-12-24', 'theater_anniversary_photo_merchandise_window', '不能到場仍可能在劇場營業日補看團體照：限時物販入口', [S(3)], [C(4)], [], 'Theater merchandise schedule announced; individual purchase and final stock/window unknown.', { venue: 'AKB48劇場', start: '2019-12-25', planned_end: '2020-02-01/02 first scheduled weekend; subject to theater schedule', prices_yen: { L_one: 300, L_three_custom_selection: 800, L_plus_2L: 800, L_plus_2L_and_mount: 1300 }, photo_groups: ['team','generation','unit','all 102 reported performers'], overseas_mail_order: 'not established' }, 'A delayed fan may return to Akihabara for a photograph, or simply miss the planned window; do not assume online availability.'),
  groupEvent(E[3], '2020-02-22/2020-03-31', '2020-01-28', 'unit_a_live_viewing_and_paid_catchup_route', 'Unit A多視點Live Viewing與五場限期見逃し配信', [S(5), S(6)], [C(5), C(6)], unitA, 'Official archive notice confirms five Feb 22–25 shows were recorded for catch-up; individual live-viewing attendance/viewing unknown.', { unit: 'Unit A / IxR', members: unitA, first_show: '2020-02-22 18:30', main_venue: '渋谷ストリームホール', remote_cinema: 'ベルサール汐留 2F HALL', viewing_ticket_yen: 6800, application: { start: '2020-01-21 10:00', end: '2020-02-14 10:00', method: 'lottery', result: '2020-02-14 17:00 onward; waitlist 2020-02-17 15:00 onward' }, live_view: { all_standing: true, multi_view: true, experience_zone: ['AR photo spot','VR booth','Pocket Avatar'], subject_to_change_or_capacity: true }, catchup: { start: '2020-03-05T18:00', end: '2020-03-31T23:59', covered_shows: 'five shows Feb 22–25; F/G/H excluded' }, overseas_access: 'unknown' }, 'One optional offline, one live-viewing, one later playback, or no follow-up; the notice does not prove lottery outcome or foreign eligibility.'),
  groupEvent(E[4], '2020-02-26/2020-02-28', '2020-02-26', 'new_unit_fgh_government_request_cancellation', '原定F/G/H公演按防疫要求取消：等候和改期成為不同記憶', [S(4), S(8)], [C(6), C(8)], fghNames, 'Official cancellation notice; no F/G/H performance occurred on the February dates.', { stated_reason: 'government COVID-19 countermeasure request', cancelled_schedule: fgh.map((x) => ({ unit: x.unit, original_date: x.date, planned_members: x.names })), replacement: 'reschedule promised; date not yet announced in this notice' }, 'The cancellation is a real date change, not a negative player trait or a guaranteed later reward.'),
  groupEvent(E[5], '2020-11-28/2020-11-29', '2020-11-30', 'new_unit_fgh_rescheduled_live_as_run', '九個月後振替：Lacet、SENSUALITY、GRATS回到劇場', [S(9), S(10), S(11)], [C(9), C(10), C(11)], fghNames, 'Saitama Shimbun and Nikkansports confirm the 3 performances on Nov 28–29; this is the actual as-run event, unlike the February plan.', { venue: 'AKB48劇場', performances: fgh.map((x) => ({ unit: x.unit, date: x.date, members: x.names })), in_person_stream_code_ticket_yen: 6600, stream_platform: '新体感ライブCONNECT / SPWN', stream_only_ticket_price: 'not checked here', aftertalk: true, chat_and_gifting: 'offered; individual action unknown', ordinary_sendoff: false, catchup_period: { start: '2020-12-03T12:00', end: '2021-01-03T12:00' }, individual_access: 'unknown' }, 'The nine-month delay becomes a future callback for fans who waited, missed, could not travel, or newly discover a unit; it does not assert all players followed it.'),
  groupEvent(E[6], '2020-02-22/2020-02-28', '2020-02-20', 'random_sticker_paid_chance_game', '¥500隨機貼紙換抽球：商品收藏與場內遊戲機會', [S(7)], [C(7)], [], 'Official purchase-and-game terms announced; personal purchase, ball count, win, and stock unknown.', { item_yen: 500, designs: 33, random_design: true, maximum_per_transaction: 8, sticker_to_ball: { 1: 1, 2: 2, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 10 }, prize_condition: 'ball enters a winning hole', odds: 'unknown', member_interaction: 'not guaranteed' }, 'A player can buy one, spend nothing, decline the game or miss the date; spending more adds attempts but cannot be described as a guaranteed prize.'),
];
for (const x of newEvents) { must(!events.some((y) => y.id === x.id), 'Duplicate event ' + x.id); events.push(x); }

const latestYear = (id) => coverage.member_years.filter((x) => x.member_id === id).sort((a, b) => b.year - a.year)[0];
const newYears = new Set(), updatedYears = new Set(), newFacts = [], newRows = [];
const target = (p) => p.research_priority_groups?.includes('historical_kami8') ? 8 : (p.cohort_labels?.map((x) => /^(\d+)期$/.exec(x)).find(Boolean) && Number(p.cohort_labels.map((x) => /^(\d+)期$/.exec(x)).find(Boolean)[1]) <= 7 ? 5 : 2);
const tier = (p) => p.research_priority_groups?.includes('historical_kami8') ? 'historical_kami8_8_topics' : (p.cohort_labels?.map((x) => /^(\d+)期$/.exec(x)).find(Boolean) && Number(p.cohort_labels.map((x) => /^(\d+)期$/.exec(x)).find(Boolean)[1]) <= 7 ? 'generation_1_to_7_5_topics' : 'historical_member_topic_reference_non_mandatory');
const ensureYear = (p, year) => {
  let y = coverage.member_years.find((x) => x.member_id === p.id && x.year === year);
  if (y) { updatedYears.add(y.id); return y; }
  const prev = latestYear(p.id), template = prev || coverage.member_years.find((x) => x.year === 2019);
  must(template, 'No member-year template for ' + p.name_ja);
  const required = prev?.required_topic_count || target(p);
  y = JSON.parse(JSON.stringify(template));
  Object.assign(y, { member_id: p.id, name_ja: p.name_ja, year, interval_source_ids: [], preserved_evidence_record_ids: [], supporting_date_facts: [], id: p.id + '@' + year, counted_topic_count: 0, counted_topic_ids: [], reference_topic_count: required, required_topic_count: required, target_is_mandatory: false, generation: prev?.generation ?? p.canonical_generation ?? null, cohort_label: p.cohort_labels.join('／'), cohort_labels: p.cohort_labels, coverage_status: 'below_minimum_no_forced_followup', assigned_target_status: 'below_assigned_target_no_forced_search', assigned_priority_groups: prev?.assigned_priority_groups || [] });
  coverage.member_years.push(y);
  for (const label of p.cohort_labels) { const group = coverage.cohorts.find((x) => x.cohort_label === label); if (group) add(group.member_year_record_ids, y.id); }
  p.coverage_status_by_year ||= {}; p.coverage_status_by_year[String(year)] = y.coverage_status;
  newYears.add(y.id);
  return y;
};
const addTopic = (y, p, topic) => {
  add(y.counted_topic_ids, topic);
  y.counted_topic_count = y.counted_topic_ids.length;
  y.coverage_status = y.counted_topic_count >= y.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  y.assigned_target_status = y.counted_topic_count >= y.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  p.coverage_status_by_year ||= {}; p.coverage_status_by_year[String(y.year)] = y.coverage_status;
};
const addMember = (name, year, date, known, topic, eventId, kind, role, sourceIds, claimIds, factType, status) => {
  const p = identityByName.get(name); must(p, 'Missing canonical AKB identity ' + name);
  const y = ensureYear(p, year); addTopic(y, p, topic);
  const id = 'akb15-member-h459-' + (year === 2019 ? 'anniversary-' : topic === TA ? 'unit-a-' : 'unit-fgh-') + p.id.split(':').at(-1);
  must(!members.some((x) => x.id === id), 'Duplicate member row ' + id);
  const row = {
    id, generation: y.generation ?? p.canonical_generation ?? null, cohort: p.cohort_labels.join('／'), member_id: p.id, member_name_ja: name,
    event_date: date, announcement_date: null, known_since: known, kind, topic_group: topic, related_event_id: eventId, related_event_ids: [eventId],
    source_ids: sourceIds, claim_ids: claimIds, verification_status: status, content_sensitivity: 'public_member_work_metadata', member_year_counted: true,
    participation_role: role,
    playability: 'research_only; player may know the member already, meet the unit as a newcomer, follow one performance, encounter later coverage, wait, miss or opt out. This public role does not imply private recognition, communication, or affection.',
    research_target_tier: tier(p), date_precision: 'day', scope_note: 'One shared sourced group-work topic in the evidenced point-year, not full-year member coverage or a mandatory personal event quota.',
  };
  members.push(row); newRows.push(row);
  const fact = { member_id: p.id, cohort_label: p.cohort_labels[0], cohort_path_labels: p.cohort_labels, fact_type: factType, date_value: date, date_precision: 'day', source_ids: sourceIds, status, interpretation: 'Supports only the dated public role; it is not a complete membership interval, proof of an individual fan attending, or evidence of private interaction.' };
  const duplicate = roster.date_evidence.some((x) => x.member_id === p.id && x.date_value === date && x.fact_type === factType);
  if (!duplicate) { roster.date_evidence.push(fact); newFacts.push(fact); }
};

for (const [unit, names] of Object.entries(unit2019)) for (const name of names) {
  const descriptions = {
    band: 'reported band-category unit「僕たちの地球」演出角色；媒體提及該組以樂器表演呈現，但曲內採air演奏。',
    yuuna: '同期報導具名為「ゆうなぁ」Unit之一，演出「キスの流星」；此為公開舞台角色。',
    melisma: '同期報導列入演唱「予想外のストーリー」的歌唱組角色。',
    nextgen: '同期報導列入次世代成員Unit「大声ダイヤモンド」演出。',
  };
  addMember(name, 2019, '2019-12-08', '2019-12-08', T19, E[0], 'contemporaneously_reported_theater_anniversary_unit_role', descriptions[unit], [S(1)], [C(3)], 'date_specific_member_role_in_akb48_theater_14th_anniversary', 'TRENVE same-day article names the member in a public unit role; no private interaction or individual fan attendance inferred.');
}
addMember('上見天乃', 2019, '2019-12-08', '2019-12-08', T19, E[1], 'contemporaneously_reported_team8_new_member_theater_debut', '同期報導以「宮崎縣代表・上見」具名提及；依官方預定名單交叉對應上見天乃。11名新成員全員劇場初登場為團體事件，未對其餘十位補造個人列。', [S(0), S(1)], [C(0), C(2)], 'date_specific_member_role_in_akb48_theater_14th_anniversary', 'TRENVE identifies the Miyazaki representative by surname; canonical full-name mapping is cross-checked against the official advance roster.');
newRows.at(-1).scope_note = 'TRENVE identifies 上見 as the Miyazaki representative; the official advance roster cross-checks the full-name mapping to 上見天乃. This is one shared sourced group-work topic in the evidenced point-year, not full-year member coverage or a mandatory personal event quota.';
for (const name of unitA) addMember(name, 2020, '2020-02-22', '2020-03-05', TA, E[3], 'official_unit_a_performance_and_later_archive_role', '官方列為Unit A／IxR成員；其2月22日演出後有官方多視點見逃し配信窗口。個人觀看不假設。', [S(5), S(6)], [C(5), C(6)], 'date_specific_member_role_in_unit_a_live_and_archive', 'Official schedule names the five performers; later official archive notice confirms the Feb 22–25 event recordings and bounded playback window.');
for (const x of fgh) for (const name of x.names) addMember(name, 2020, x.date, '2020-11-30', TFGH, E[5], 'reported_rescheduled_new_unit_live_performance', '振替後的' + x.unit + '實演角色；2月公告曾取消原日期，11月同期報導確認其後演出。', [S(9), S(10), S(11)], [C(9), C(10)], 'date_specific_member_role_in_rescheduled_new_unit_live', 'November contemporaneous reports name this performer in a completed replacement show; the February cancelled schedule is not counted as a performance.');
must(newRows.length === 45 && newRows.every((x) => x.member_year_counted) && newYears.size === 24 && updatedYears.size === 21 && newFacts.length === 45, 'H459 member/year/date totals mismatch: ' + JSON.stringify({ rows: newRows.length, newYears: newYears.size, updatedYears: updatedYears.size, facts: newFacts.length }));

for (const c of newClaims) claims.push(c);
for (const s of newSources) sources.push(s);
coverage.member_years.sort((a, b) => a.year - b.year || a.name_ja.localeCompare(b.name_ja, 'ja'));
coverage.counts.unique_member_identity_records = coverage.members.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.source_member_event_candidate_rows = members.length;
coverage.counts.verified_member_year_denominator = null;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((x) => x.counted_topic_count >= 2).length;
coverage.updated_at = '2026-11-17';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.full_member_year_denominator = null; roster.counts.full_roster_denominator = null; roster.updated_at = '2026-11-17';

const matrixRow = {
  id: 'H459', subject: 'AKB48劇場14周年の新Unit、2020年Live Viewing、コロナ禍の取消と振替回響', year_range: '2019-11-29 to 2021-01-03',
  claim_ids: newClaims.map((x) => x.id), claim_source: P.c,
  research_status: 'Twelve sources / twelve claims / seven new group rows; the existing official-plan and Minegishi-announcement rows are enriched. Forty-five named-member work rows: 22 in the 2019 anniversary subset, five Unit A archive-linked roles, eighteen November F/G/H as-run roles. Twenty-four new point-years / 21 updated / 45 date facts / zero identities. 103 planned vs 102 contemporaneously reported remains an unresolved roster difference. Research-only.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Separate the 103-name official plan from 102-member as-run reports; do not invent the missing person or full cast. Count only named unit roles, the cited Team 8 representative, the five archive-linked Unit A roles, and the 18 completed November F/G/H roles. Keep February F/G/H cancellations uncounted as performances. Preserve 2019/2020 ticket, time, pay, age, regional and device/data gates; retain no-spend, one-unit, archive, cancel, miss, wait and later-return routes. Correct new yearly priority labels so project historical_kami8 overrides generations 1–7 at eight reference topics. Research-only; no runtime/save/replay/frozen v0.11 change.',
  evidence: [...newSources.map((x) => P.s + '#' + x.id), ...newClaims.map((x) => P.c + '#' + x.id), ...E.map((x) => P.e + '#' + x), P.e + '#akb-2019-theater-14th-anniversary-new-units', P.e + '#akb-minegishi-graduation-announcement-2019-12-08', P.m + '#45 H459 named work rows', P.y + '#24 added / 21 updated point-years', P.r + '#45 date-presence facts'],
  note: 'Unknown: full 102-person as-run roster and the 103/102 discrepancy cause; exact in-person attendance and lottery outcomes; final photo sale end/stock; 2020 streaming-only ticket price and overseas platform eligibility; individual game wins, viewing, archive discovery and fan reaction; complete member-year denominator.',
};
matrix.rows.unshift(matrixRow); matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++; matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

let val = readText(P.val);
val = val.replaceAll("'H458']", "'H458','H459']");
val = val.replaceAll("researchSummary.latest_research_batch==='H458'", "['H458','H459'].includes(researchSummary.latest_research_batch)");
val = val.replace("minegishiYears.find((row) => row.year === 2019)?.counted_topic_count === 6", "minegishiYears.find((row) => row.year === 2019)?.counted_topic_count === 7");
val = val.replace('H445 graduation-concert, H457 singing-final and H458 spring-festival roles are separate 2019 topics', 'H445 graduation-concert, H457 singing-final, H458 spring-festival and H459 theater-anniversary roles are separate 2019 topics');
const h459Check = [
  "check('H459 keeps the anniversary plan/as-run split, member topics, fan access and COVID callback',()=>{",
  " const row=historyMatrix.rows.find(x=>x.id==='H459'), ids=" + JSON.stringify(E) + ", old=groupEvents.find(x=>x.id==='akb-2019-theater-14th-anniversary-new-units'), actual=groupEvents.find(x=>x.id==='" + E[0] + "'), cancelled=groupEvents.find(x=>x.id==='" + E[4] + "'), delayed=groupEvents.find(x=>x.id==='" + E[5] + "'), photo=groupEvents.find(x=>x.id==='" + E[2] + "'), game=groupEvents.find(x=>x.id==='" + E[6] + "'), ms=memberEvents.filter(x=>x.id.startsWith('akb15-member-h459-')), yuki=coverageRaw.member_years.find(x=>x.id==='akb-person:d05fc2cc24fd@2020'), report=readFileSync(resolve(root,'" + P.report + "'),'utf8');",
  " requireValue(Array.from({length:12},(_,i)=>sourceIds.has('AKB15-S'+(1938+i))).every(Boolean)&&Array.from({length:12},(_,i)=>claimIds.has('AKB15-C'+(2028+i))).every(Boolean)&&ids.every(id=>groupEvents.some(x=>x.id===id)),'H459 source, claim and event rows exist.');",
  " requireValue(ms.length===45&&ms.every(x=>x.member_year_counted)&&new Set(ms.map(x=>x.member_id+'@'+x.event_date)).size===45&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1272&&memberRosterRegister.date_evidence.filter(x=>x.fact_type.includes('14th_anniversary')||x.fact_type.includes('unit_a_live_and_archive')||x.fact_type.includes('rescheduled_new_unit_live')).length>=45,'H459 counts only the 22 evidenced 2019 roles, five Unit A archive-linked roles and eighteen completed November roles.');",
  " requireValue(old.actual_attendance.includes('planned 103')&&old.actual_attendance.includes('report 102')&&actual.access.planned_members===103&&actual.access.reported_as_run_members===102&&actual.access.reported_units===16&&actual.access.songs===29&&actual.access.exact_full_as_run_roster==='unknown','H459 preserves announced and reported as-run counts without fabricating the missing roster.');",
  " requireValue(cancelled.access.cancelled_schedule.length===3&&cancelled.actual_attendance.includes('no F/G/H performance occurred')&&delayed.access.performances.length===3&&delayed.access.catchup_period.end==='2021-01-03T12:00'&&delayed.actual_attendance.includes('confirm the 3 performances'),'H459 keeps cancelled February plans distinct from completed November reschedules.');",
  " requireValue(photo.access.prices_yen.L_one===300&&photo.access.prices_yen.L_three_custom_selection===800&&photo.access.overseas_mail_order==='not established'&&game.access.item_yen===500&&game.access.designs===33&&game.access.odds==='unknown'&&yuki?.required_topic_count===8&&yuki.assigned_target_status==='below_assigned_target_no_forced_search','H459 retains the timed photo route, conditional paid chance game and historical Kami8 override.');",
  " requireValue(ms.find(x=>x.member_name_ja==='上見天乃')?.scope_note.includes('Miyazaki representative')&&ms.filter(x=>x.topic_group==='" + T19 + "').length===22&&ms.filter(x=>x.topic_group==='" + TA + "').length===5&&ms.filter(x=>x.topic_group==='" + TFGH + "').length===18&&row.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&['H459'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only'),'H459 member roles, historical priority tier and research-only boundary reconcile.');",
  "});",
].join('\n');
must(!val.includes("check('H459 keeps the anniversary plan/as-run split"), 'H459 validator check already exists.');
val = val.replace("check('H458 preserves spring-festival routes", h459Check + "\n\ncheck('H458 preserves spring-festival routes");

const report = [
  '# H459｜劇場14周年的新Unit：登台、取消、再相遇（research-only）', '',
  '## 已核史實', '',
  '- 官方2019-11-29預告12月8日17:30公演，說明有103名成員參加及跨隊新Unit；票價為男性¥4,200、女性與小學生至高中生¥3,200、未就學兒童免費（須成人陪同），現金支付。遠方枠另定11月30日20小時申請及當晚公布。當晚報導及之後官方相片頁則寫102名；本研究不猜少一人的原因，也不把官方預定名單當完整實演名冊。',
  '- TRENVE與ORICON報導16組Unit、29曲；峯岸みなみ在公演尾聲宣布畢業。只整理TRENVE明確列名的四個Unit段落：バンド組「僕たちの地球」6人、「ゆうなぁ」2人、「予想外のストーリー」8人、「大声ダイヤモンド」5人，合共21個不重複的實演身份。這不是完整16組名單。',
  '- 同期報導說Team 8秋季新加入的11人全員首次站上AKB48劇場；只辨認到受訪的宮崎代表「上見」，依官方預定名單交叉對為上見天乃。其餘十人維持團體層級，不湊個人事件。',
  '- 官方12月24日公告劇場照片12月25日開賣：L單張¥300、L三張自選¥800，含2L組合另有¥800及¥1,300選項，預計配合劇場營業到2020年2月頭一個週末；另提102名出演者全員集合照。沒有證據支持海外郵寄或最終實際售罄／收市日。',
  '- 新Unit不是只留在周年當晚：Unit A於2020年2月22日有汐留Live Viewing公告，列多視點、AR、VR、Avatar體驗及¥6,800抽選站票；官方後來提供2月22日至25日五場的3月限期見逃し配信。個人中選、出席、觀看、設備與海外服務資格都未知。',
  '- 官方2月20日公布¥500貼紙附「ワンチャン玉入れ」參加球，33種隨機設計、每單最多8張，球數隨購買張數增加；要投進中獎洞才有獎，官方沒有公布成功率。購買不保證獎品、指定圖案或與成員互動。',
  '- Unit F/G/H原訂2月26–28日演出按官方所引政府防疫要求取消；10月公布改在11月28–29日劇場振替。埼玉新聞及日刊スポーツ確認三場其後實演，Lacet、SENSUALITY、GRATS各有六名具名成員。官方曾公布配信、演後talk/chat/gifting及12月3日至翌年1月3日回看窗，但玩家是否買票、上線或送禮仍未知。',
  '- 埼玉新聞以埼玉出身成員作地方切入，只能證明一條地方媒體報導入口；不代表埼玉地區普遍收視或粉絲比例。',
  '', '## 可寫成的互動遭遇（未接入runtime）', '',
  '### 先看到公告，還是先看到劇場照片',
  '玩家可由2019年11月的票務公告接觸事件：工作者要在遠方枠的短時窗前決定能否請假，學生要衡量票價、往返與家中安排；從外縣或海外出發的人還要看交通和住宿。也可以只記下日期、不申請，或在12月後才從照片與報導知道出現了新Unit。現金支付條款與實際票務抽選結果分開；沒有成本餘裕的人仍可不消費。',
  '', '### 你來看的是一個人、一首歌，還是第一次認全新一代',
  '已追很久的玩家或會被跨隊組合的重新配對吸引；剛入坑的人可能只記得「大声ダイヤモンド」那段，或先認識只在報導提及的年輕Unit。有人特別留意Team 8新成員的劇場初登場，有人只看到一張選購的集合照，也有人當天完全沒接觸AKB。單一玩家不會被要求看完16組或對所有人有同等興趣。',
  '', '### 取消不是結局，回看也有期限',
  '2020年Unit A有汐留現場轉播及一段付費抽選入口；五場錄影後有明確的三月回看窗。Unit F/G/H卻在原定日期被取消，稍後才公布改期。若玩家剛好輪班、照顧家人、網絡不足或收入緊，結果可以是只看免費消息、趕上限期回看、等候改期、錯過窗口或不再跟進。九個月後的振替公演提供再相遇，而不是補償所有人的必然好結局。',
  '', '### 商品遊戲是獨立選擇，不等於成功',
  '現場玩家可按可用零用錢選買一張¥500貼紙和一球、買多張取得不同球數，或完全不參加；也可能抽到不想要的隨機圖案、投不中、看朋友玩或直接離開。因勝率及存貨未知，故事不寫成花錢即可中獎、升好感或必然取得特定成員商品。',
  '', '### 新飯與老飯走不同入口，記憶可以合流',
  '2019年已有飯可以比較這次跨隊Unit與自己熟悉的舊舞台；2020年新入坑者可能從Unit A回看、地方新聞、或稍後讀到振替報導才認識那批成員。這些是可選的玩家視角，不會把「長期飯」「新飯」「埼玉人」寫成固定人格，也不需要把峯岸みなみ的公開畢業發表改造成玩家與成員的私人關係。',
  '', '## 成員索引與範圍', '',
  '- 2019年具名新Unit角色21人，加上報導明確點到的Team 8宮崎代表上見天乃，共22筆已來源連結的年內公開工作；只有一個共享周年Unit題材，不把同晚不同曲目拆成虛假的多次個人事件。',
  '- 2020年新增Unit A五名錄影／後看角色，以及F/G/H三場振替的18名完成演出角色。取消的2月預定不計作演出；共有45筆成員題材、24個新點狀人年、21個既有人年更新、45筆日期事實，沒有新增身份。柏木由紀新建2020點狀人年按項目歷代神8研究層採8題參考線；不宣稱已達標或強制補找。',
  '- 已知成員人年分母仍unknown；完整102人實演名冊、103與102差異原因、抽選結果、現場人數、照片最終售賣日、付費配信單獨票價及海外平台資格皆留缺口。',
  '', '## 驗收狀態', '',
  '- 新增12來源／12主張／7群體事件，更新既有周年預告與峯岸畢業公告關聯；45筆成員公開工作列全部配對既有canonical身份。',
  '- research-only。沒有改runtime、存檔、replay或凍結v0.11；研究驗收通過不代表事件已成為遊戲內可玩流程。',
].join('\n');
txt(P.report, report + '\n');

const invBlock = [
  '## H459來源｜劇場14周年Unit與2020取消／振替回響（AKB15-S1938–S1949）', '',
  '| ID | 來源 | URL | 層級與限制 |', '|---|---|---|---|',
  '| AKB15-S1938 | AKB48官方14周年公演／票務公告 | ' + urls[0] + ' | A；預定103名、票價與遠方枠，不等於as-run名冊。 |',
  '| AKB15-S1939 | TRENVE同日14周年公演報導 | ' + urls[1] + ' | B；具名四組Unit與Team 8新成員段落，非完整演出名單。 |',
  '| AKB15-S1940 | ORICON 102名／16組／29曲與峯岸宣布畢業報導 | ' + urls[2] + ' | B；同期as-run摘要，不供個人玩家出席推論。 |',
  '| AKB15-S1941 | AKB48官方周年集合照物販 | ' + urls[3] + ' | A；價格與預計販售窗，非海外郵購／最終庫存。 |',
  '| AKB15-S1942 | AKB48官方新Unit專頁 | ' + urls[4] + ' | A；頁面說明Feb祭典及F/G/H取消，更新日期不明。 |',
  '| AKB15-S1943 | AKB48官方Unit A汐留Live Viewing預告 | ' + urls[5] + ' | A；公告中的抽選、體驗與價格，個人結果未知。 |',
  '| AKB15-S1944 | AKB48 Official Blog五場見逃し配信與取消後續 | ' + urls[6] + ' | A；本文日期未顯示，以列明配信窗為準。 |',
  '| AKB15-S1945 | AKB48官方ワンチャン玉入れ規則 | ' + urls[7] + ' | A；隨機貼紙與參加球條款，勝率不明。 |',
  '| AKB15-S1946 | AKB48官方F/G/H取消公告 | ' + urls[8] + ' | A；明示原日期、名單及取消，非完成演出。 |',
  '| AKB15-S1947 | AKB48官方F/G/H振替公告 | ' + urls[9] + ' | A；公布11月時程、串流票與見逃し窗；實演另以同期報導核對。 |',
  '| AKB15-S1948 | 埼玉新聞三組振替公演報導 | ' + urls[10] + ' | B；確認as-run並提供地方媒體視角，非地域普及度統計。 |',
  '| AKB15-S1949 | 日刊スポーツ三組振替演出報導 | ' + urls[11] + ' | B；具名18名及演出內容的同期as-run報導。 |',
  '',
].join('\n');
let inv = readText(P.inv); must(!inv.includes('H459來源'), 'H459 source inventory section already exists.'); txt(P.inv, invBlock + inv);

const progressBlock = [
  '## H459｜AKB48劇場14周年的新Unit、取消與振替回響（已研究，驗收待跑）', '',
  '- 新增12來源／12主張／7群體事件；更新既有官方周年預告及峯岸みなみ畢業發表事件。45筆具名公開工作列（2019年22、2020年Unit A五人及F/G/H振替18人），新增24個點狀人年、更新21年、45日期事實，新增0身份。完整人年分母unknown。',
  '- 官方預定103名與ORICON/TRENVE報導102名分列；不推定差額原因或完整cast。21個2019新Unit實演角色、Team 8新成員11人團體初登場及唯一獲具名的上見天乃分層記錄。F/G/H取消日期不算演出，11月報導確認振替實演。',
  '- 玩家稿包含現金／年齡票價、短時遠方枠、限期劇場照片、抽選Live Viewing、五場限期回看、¥500隨機貼紙遊戲與疫情改期後的串流／劇場路線；保留不花錢、錯過、等待和不再追的分支。資料均research-only。',
  '- 新建柏木由紀@2020點狀人年按項目歷代神8優先於期別的8題參考線建立，維持非強制，沒有宣稱達標；其他成員1–7期仍以5題為非強制參考。',
  '- `node scripts/validate-r15-research.mjs`：待跑；預期只驗研究資料與凍結v0.11索引完整性。runtime／存檔／replay／凍結v0.11未改，沒有執行build或遊戲／瀏覽器測試。',
  '- 未知：103/102差額原因、102人完整as-run cast、現場觀眾與抽選、照片實際停售日、串流-only票價與跨境資格、個人遊戲結果、全部成員人年分母。',
  '- 下一步：執行唯一指定研究驗收器；驗收後按2019史實時間線續查同期單曲／節目／公開活動，避免重複堆同類巡演。詳見[H459研究稿](docs/research/akb-2019-theater-14th-anniversary-and-unit-festival-h459.md)。',
  '',
].join('\n');
let progress = readText(P.progress); must(!progress.includes('## H459｜'), 'H459 progress already exists.'); txt(P.progress, progressBlock + progress);

const tasksBlock = [
  '## H459待驗收｜劇場14周年Unit與2020振替回響（2026-11-17）', '',
  '- [x] 12來源／12主張／7新增事件，更新既有計畫與畢業公告；45具名成員工作列（22+5+18），24新增點狀人年／21更新／45日期／0身份；總庫1950來源／2032主張／1494群體事件／5248成員候選；421身份／1272已知點狀人年（分母unknown）／3504日期；矩陣447／446／429 gap。',
  '- [x] 分開官方103人預定與同期報導102人；不猜漏列原因。只收錄來源明示的21個新Unit角色、Team 8新成員團體首演及上見天乃個人提及，不湊全體個人事件。',
  '- [x] 明確拆開Unit F/G/H二月取消、十月振替公告、十一月已舉行報導；二月取消預定不計成員實演年題材。',
  '- [x] 新點狀年適用項目優先級：歷代神8為8題、1–7期為5題參考，均非強制；柏木由紀@2020保留below-target狀態。',
  '- [ ] `node scripts/validate-r15-research.mjs`；目前pending，結果只能宣稱資料索引與凍結v0.11完整性，不代表runtime或玩家實玩。',
  '- [ ] 下一批按史實時間線研究不同媒體／歌曲／粉絲入口，保持同步更新來源庫、成員共享題材、驗收矩陣與交接。',
  '',
].join('\n');
let tasks = readText(P.tasks); must(!tasks.includes('## H459待驗收'), 'H459 tasks section already exists.'); txt(P.tasks, tasksBlock + tasks);

const readmeBlock = [
  '# H459研究進度｜劇場14周年Unit與2020振替回響', '',
  '12 sources / 12 claims / seven group rows; 45 named public-work rows (22 in 2019, five Unit A archive-linked, 18 November reschedule), 24 new point-years / 21 updated / 45 date facts / zero identities. Totals: 1,950 / 2,032 / 1,494 / 5,248; 421 identities / 1,272 known point-years (denominator unknown) / 3,504 date facts; matrix 447 / 446 / 429 gap.',
  'Official 103 planned vs reports of 102 as-run remain separate. February F/G/H cancellations are not counted as performances; November replacements are contemporaneously confirmed. New Unit roles are evidence-linked shared topics, not full annual coverage. Research-only; no runtime/save/replay/frozen v0.11 changes.',
  '`node scripts/validate-r15-research.mjs` is pending. See [H459 report](docs/research/akb-2019-theater-14th-anniversary-and-unit-festival-h459.md).', '',
].join('\n');
let readme = readText(P.readme); must(!readme.includes('H459研究進度'), 'H459 README section already exists.'); txt(P.readme, readmeBlock + readme);

const researchIndex = '## H459｜劇場14周年新Unit、2020回看與延期振替（驗收待跑）\n\n- 12來源／12主張／7新增群體事件／45具名成員工作列；新增24點狀人年、更新21、45日期presence、0身份。總庫1950／2032／1494／5248；421身份／1272已知點狀人年（分母unknown）／3504日期；matrix 447／446／429 gap。\n- 官方103預定與同期報導102分開；只計21具名Unit角色、上見天乃及已實演的2020 Unit A和F/G/H。二月取消不算完成演出；十一月振替有同期完成報導。\n- 詳見[H459研究稿](docs/research/akb-2019-theater-14th-anniversary-and-unit-festival-h459.md)。research-only；`node scripts/validate-r15-research.mjs`待跑，不等於實玩。\n\n';
let index = readText(P.index); must(!index.includes('## H459｜'), 'H459 research report entry already exists.'); txt(P.index, researchIndex + index);

let handoff = readText(P.handoff); handoff = handoff.replace(/^## Latest checkpoint — H458 \(validated\)/, '## Latest checkpoint — H459 (research applied; validator pending)');
handoff = handoff.replace(/^## Latest checkpoint — H459[^\n]*\n/, "## Latest checkpoint — H459 (research applied; validator pending)\n- Backup: output/r15/backups/H459-2026-11-17-preapply.\n- New report: docs/research/akb-2019-theater-14th-anniversary-and-unit-festival-h459.md; sources S1938–S1949; claims C2028–C2039; seven new event rows; 45 named member rows; 24 added / 21 updated point-years; 45 date facts; zero identities.\n- Summary totals: 1,950 sources / 2,032 claims / 1,494 group rows / 5,248 member candidates; 421 identities / 1,272 point-years (denominator unknown) / 3,504 date facts; matrix 447 / 446 / 429 gap.\n- Run only `node scripts/validate-r15-research.mjs`; pending. No build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 untouched.\n- Preserve official planned 103 vs reported 102, and February FGH cancellations vs November completed reschedules.\n\n## Previous checkpoint — H458 (validated)");
txt(P.handoff, handoff);
let debug = readText(P.debug); debug = debug.replace(/^## Current checkpoint — H458 \(validated\)/, '## Current checkpoint — H459 (research applied; validator pending)');
debug = debug.replace(/^## Current checkpoint — H459[^\n]*\n/, "## Current checkpoint — H459 (research applied; validator pending)\n- Backup: output/r15/backups/H459-2026-11-17-preapply.\n- New files/data: 12 sources S1938–S1949, 12 claims C2028–C2039, seven group rows, 45 member rows, 24 new point-years / 21 updated / 45 dates; matrix 447 / 446 / 429.\n- Pending: `node scripts/validate-r15-research.mjs`. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n- Key boundaries: 103 planned vs 102 reported; 21 named 2019 unit roles plus one named Team 8 newcomer role only; Feb FGH cancelled, Nov FGH as-run confirmed.\n\n## Previous checkpoint — H458 (validated)");
txt(P.debug, debug);

Object.assign(summary, {
  latest_research_batch: 'H459', latest_batch: 'H459', latest_batch_runtime_changed: false,
  sources: sources.length, claims: claims.length,
  group_event_research_rows: events.length, member_event_candidates: members.length,
  known_verified_member_year_records: coverage.member_years.length,
  member_date_evidence_facts: roster.date_evidence.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: null, failed: null, scope: 'pending H459 research-data and frozen-v0.11 integrity; not gameplay' },
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'Pending H459; research-data and frozen-v0.11 integrity only, not gameplay.',
  latest_batch_counts: { sources: 12, claims: 12, group_events_added: 7, group_events_updated: 2, member_event_rows_added: 45, member_event_candidates_added: 45, member_event_candidates_counted: 45, scheduled_only_member_candidates: 0, member_years_added: 24, member_years_updated: 21, identities_added: 0, date_presence_facts_added: 45, date_evidence_rows_added: 45, matrix_rows_added: 1, annual_topic_counts_added: 45 },
  latest_batch_note: 'H459 follows the 2019 AKB48 Theater 14th-anniversary new-unit reveal through named 2019 roles, bounded photo/live-viewing/archive routes, the paid chance-tama game, February F/G/H cancellations and the confirmed November replacement. Research-only; runtime unchanged.',
  latest_batch_member_year_names_added: [...newYears].map((id) => coverage.member_years.find((x) => x.id === id)?.name_ja + '@' + coverage.member_years.find((x) => x.id === id)?.year).sort(),
  latest_batch_member_year_names_updated: [...updatedYears].map((id) => coverage.member_years.find((x) => x.id === id)?.name_ja + '@' + coverage.member_years.find((x) => x.id === id)?.year).sort(),
  latest_batch_member_event_rows: newRows.length, latest_batch_member_event_candidates_counted: newRows.filter((x) => x.member_year_counted).length,
  latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_year_pairs: newRows.map((x) => x.member_name_ja + '@' + x.event_date.slice(0, 4)).sort(),
  latest_batch_member_names: [...new Set(newRows.map((x) => x.member_name_ja))].sort(),
  latest_batch_topic_counts_by_member: Object.fromEntries([...new Set(newRows.map((x) => x.member_name_ja))].sort().map((name) => [name, Object.fromEntries([...new Set(newRows.filter((x) => x.member_name_ja === name).map((x) => x.topic_group))].map((topic) => [topic, 1]))])),
  h459_sources_added: 12, h459_claims_added: 12, h459_group_events_added: 7, h459_group_events_updated: 2,
  h459_member_event_candidates_added: 45, h459_member_years_added: 24, h459_member_years_updated: 21, h459_identities_added: 0,
  h459_date_presence_facts_added: 45, h459_runtime_changed: false, h459_matrix_rows_added: 1,
});
summary.member_year_coverage = { ...(summary.member_year_coverage || {}), known_verified_member_year_records: coverage.member_years.length, source_member_event_candidate_rows: members.length, verified_member_year_denominator: null };

put(P.s, sources); put(P.c, claims); put(P.e, events); put(P.m, members);
put(P.y, coverage); put(P.r, roster); put(P.sum, summary); put(P.mat, matrix); txt(P.val, val);
console.log(JSON.stringify({ batch: 'H459', sources: newSources.length, claims: newClaims.length, events_added: newEvents.length, events_updated: 2, member_rows: newRows.length, member_years_added: newYears.size, member_years_updated: updatedYears.size, date_facts: newFacts.length, matrix: matrix.counts, totals: { sources: sources.length, claims: claims.length, events: events.length, members: members.length, point_years: coverage.member_years.length, date_facts: roster.date_evidence.length } }, null, 2));
