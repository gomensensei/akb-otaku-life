import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const backup = resolve(root, 'output/r15/backups/H557-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2009-ske-one-year-concert-tenka-h557.md';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const ensure = (ok, message) => { if (!ok) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const paths = {
  sources: `${data}/sources.json`, claims: `${data}/claims.json`, events: `${data}/events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs', validation: 'output/r15/research-validation.json',
};
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), matrix = json(paths.matrix), summary = json(paths.summary);
const pressId = 'AKB15-S2157', catalogId = 'AKB15-S2158', claimId = 'AKB15-C2269';
const eventId = 'ske48-first-anniversary-concert-tenka-wo-toru-ze-nagoya-diamond-hall-2009-07-30';
ensure(summary.latest_research_batch === 'H556' && summary.h556_validated === true && summary.h556_validation_passed === 563 && summary.h556_validation_failed === 0, 'H557 requires the validated H556 baseline.');
ensure(sources.length === 2152 && claims.length === 2260 && events.length === 1603 && matrix.counts.rows === 541 && matrix.counts.checks === 540 && matrix.counts.gap === 523, 'H557 baseline changed; inspect before applying.');
ensure(!sources.some((row) => [pressId, catalogId].includes(row.id)) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === 'H557') && !existsSync(backup), 'H557 destination/source baseline is occupied or changed; inspect before applying.');
ensure(!events.some((row) => /天下を取るぜ|Tenka Wo Toruze|SKE48.*1周年/i.test(`${row.title ?? ''} ${row.kind ?? ''} ${row.scope_note ?? ''}`)), 'A potentially duplicate SKE48 anniversary event exists; inspect manually before applying.');

mkdirSync(backup, { recursive: true });
for (const path of unique([...Object.values(paths), ...docs])) {
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, path), destination);
}

sources.push({
  id: pressId,
  title: '株式会社ピタゴラス・プロモーション SKE48運営事務局：結成一周年記念公演「天下を取るぜ！！」詳細',
  url: 'https://www.atpress.ne.jp/news/11300',
  published_at: '2009-06-19', publication_date_status: 'atpress displays the press-release timestamp 2009-06-19 13:00 JST.',
  retrieved_at: '2026-11-19', source_level: 'A_official_group_management_press_release_directly_opened',
  retrieval_status: 'Directly opened SKE48 management office announcement dated 2009-06-19. It schedules the one-year anniversary concert 「天下を取るぜ！！」 for 2009-07-30 at 名古屋ダイヤモンドホール, the venue where SKE48 first-generation final auditions and acceptance announcements took place. It lists doors/start, all-standing access, ticket categories/prices, free account registration, one application and one ticket type per applicant, a maximum of three tickets, a women-only block, and the application/draw windows. This is a pre-event announcement and does not establish an individual application, win, attendance or full cast.',
  observed_via: 'SKE48 management atpress announcement: published 2009-06-19 13:00 JST; 「天下を取るぜ！！」 scheduled Thursday 2009-07-30, doors 17:15/start 18:00 at ダイアモンドホール, 名古屋市中区新栄2-1-9 雲竜フレックスビル西館5F. The release calls this the venue where the first-generation final audition and successful-candidate announcement were held. SKE48 TICKET advance draw required free account registration, accepted applications June 18 10:00–June 24 23:59 with results June 24–25, one application and one ticket category per person, up to three tickets. General and women-only tickets ¥4,800; Team S or Team K2 limited-T-shirt tickets ¥7,800; all ticket categories tax-included and all-standing. Women-only access is a designated block; number order determines entry, and audience area is assigned by ticket number. This notice is a schedule and rule source, not a participant list or result report.',
  content_sensitivity: 'Public group concert schedule and announced ticket terms only.',
  rights_status: 'Factual metadata and concise paraphrase only; no concert footage, imagery or lyrics reproduced.',
  claims: [claimId],
});
sources.push({
  id: catalogId,
  title: 'SKE48 OFFICIAL WEB SITE：DISCOGRAPHY「天下をとるぜ!!～2009.7.30＠名古屋ダイヤモンドホール～」',
  url: 'https://ske48.co.jp/discography/detail/21/',
  published_at: null, publication_date_status: 'Current official discography page gives the DVD product release date but no historical page publication/update timestamp.',
  retrieved_at: '2026-11-19', source_level: 'A_official_group_discography_directly_opened',
  retrieval_status: 'Directly opened SKE48 official discography page. It lists the live DVD 「天下をとるぜ!!～2009.7.30＠名古屋ダイヤモンドホール～」 released 2010-01-27, product HMBH-1040, ¥6,890 tax-included, with bonus content including an opening act featuring vaulting, an MC director’s cut and a making-of for 「天下を取るぜ!!」. This post-event product record corroborates that the named concert was recorded/presented as a live DVD; it does not provide a complete concert cast, ticket results or any fan’s purchase/viewing.',
  observed_via: 'SKE48 official discography: title records 「天下をとるぜ!!～2009.7.30＠名古屋ダイヤモンドホール～」; product type live DVD, release 2010-01-27, catalogue HMBH-1040, listed ¥6,890 tax-included. Bonus footage includes opening-act vaulting, MC director’s cut and concert making footage. The product listing is retrospective evidence of the recorded concert and a later media route, not evidence that any individual bought or watched it.',
  content_sensitivity: 'Public group concert product metadata only.',
  rights_status: 'Factual title/date/product metadata and concise paraphrase only; no video, images or full track list reproduced.',
  claims: [claimId],
});

claims.push({
  id: claimId,
  claim: 'SKE48運営事務局於2009-06-19宣布，結成一周年記念公演「天下を取るぜ！！」預定在2009-07-30（星期四）於名古屋ダイアモンドホール舉行，開場17:15、開演18:00；公告指出此處亦是第一期生最終審查及合格者發表的場地。先行抽選要求免費註冊SKE48 TICKET；申請期6月18日10:00至6月24日23:59，6月24–25日抽選／通知，每人一次申請、只可選一種票種、最多三張。一般票與女性限定票各4,800日圓，Team S／Team K2限定T恤票各7,800日圓，全場站席；女性限定票在指定區域，入場依整理番号並按號碼指定觀覽區。SKE48官方目錄其後列出2010-01-27發售的現場DVD「天下をとるぜ!!～2009.7.30＠名古屋ダイヤモンドホール～」，HMBH-1040、含稅6,890日圓，特典含跳箱開場、MC剪輯及幕後花絮。官方公告與DVD目錄支持活動排程、場地及事後影像商品；申請者、中選率、當日完整cast／曲目／觀眾、個別出席，以及DVD購買／觀看均未知。',
  source_ids: [pressId, catalogId], event_date: '2009-07-30', known_since: '2009-06-19', valid_from: null, valid_to: null,
  date_precision: 'The official management release gives the exact scheduled date and time; the later official live-DVD title independently identifies the concert date and venue. Individual attendance and event-level full cast remain unknown.',
  verification_status: 'Directly opened official management announcement and current official discography. Distinguish pre-event schedule/terms from later concert DVD metadata; do not infer ticket outcome, full roster, individual attendance or viewing.',
  claim_type: 'SKE48_FIRST_ANNIVERSARY_CONCERT_AND_TICKET_ACCESS_2009',
  module: 'GROUP_EVENT_ARCHIVE_AND_FAN_ACCESS', sensitivity: 'normal', content_sensitivity: 'Public group anniversary performance, advance ticket terms and later DVD metadata only.',
  rights_status: 'Factual metadata and concise paraphrase only; no images, complete notices, video or lyrics reproduced.',
  content_review_status: 'Create one group-level anniversary event. Make the venue’s documented role in the first-generation audition a historical setting, while any player interpretation is fictional. Separate a workday application window, ticket draw, ticket type, travel/leave feasibility, as-run access and a later DVD discovery route. No member-year topics are added because the primary schedule only names SKE48 as the group and does not list a cast. Research-only; do not infer outcome or player access.',
});

const related = [
  'ske48-first-solo-theater-outside-concert-hajimete-no-kagai-jugyo-2009-05-24',
  'ske48-team-k2-first-stage-debut-at-sunshine-sakae-2009-06-13',
  'ske48-tsuyoki-mono-yo-national-cd-debut-and-event-windows-2009',
];
events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [], event_date: '2009-07-30', known_since: '2009-06-19',
  kind: 'group_anniversary_concert_with_advance_ticket_lottery_and_later_live_dvd',
  source_ids: [pressId, catalogId], claim_ids: [claimId], related_event_ids: related,
  verification_status: 'Official management scheduled the one-year concert and provides advance ticket rules. The current official SKE48 catalogue later listed a live DVD explicitly titled with 2009-07-30 and 名古屋ダイヤモンドホール, supporting the completed recorded-concert product. No full as-run cast, ticket outcome, audience count or individual access is claimed.',
  actual_attendance: 'The event is listed retrospectively as a live-DVD product, but attendance totals, ticket capacity, draw results and any individual’s attendance remain unknown.',
  playability: 'research_only; a fictional player can consider one free-account ticket application if the event comes to their attention, and the workday start time, region, transport, budget, age/eligibility and shift/leave constraints may change feasibility. A draw, paid ticket, entry order, actual attendance and later DVD purchase/viewing are separate states. No player path is implemented.',
  scope_note: 'The official announcement says the first-generation final audition and acceptance announcement took place at the same 名古屋ダイヤモンドホール. That venue-history link is a factual context; nostalgia, pride or a “full-circle” interpretation belongs to a fictional player and is not attributed to SKE48 members. The announcement names only SKE48 as performers; no member rows or SKE generation identities are inferred.',
  event_access: 'Scheduled Thursday 2009-07-30, doors 17:15/start 18:00; all-standing at 名古屋ダイヤモンドホール. Advance lottery required free SKE48 TICKET registration, one application and one ticket type per person, up to three tickets. General ¥4,800; women-only ¥4,800 for a designated block; Team S or Team K2 T-shirt editions ¥7,800. Application was June 18 10:00–June 24 23:59; results June 24–25. Number order controlled entry and assigned viewing area. These are announced rules; capacity, applications, odds, final sale, as-run changes and personal outcome are not provided. A separate official live-DVD product released 2010-01-27 at ¥6,890 tax-included; no stock, buyer, borrowing or viewing is established.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'SKE48 announced its first-anniversary concert at the 名古屋ダイヤモンドホール, the venue identified in the announcement as the site of the first-generation final audition and successful-candidate announcement. A later official live-DVD catalogue lists the 2009-07-30 concert and the opening-act vaulting / MC / making bonus footage.',
    optional_player_paths: [
      'A Nagoya-area player might see the announcement through a local friend, ticket notice or SKE news route and compare the Thursday-evening show against school, work, childcare or shift duties; distant players include lodging and return-trip feasibility only if those resources exist in their profile.',
      'If the player meets the announced rule, create the free ticket account and submit one application for one category, choosing general or the eligible women-only block; the draw has no invented odds and a valid application can still lose.',
      'Compare the ¥4,800 ticket with either ¥7,800 team-T-shirt ticket using the player’s disposable budget; merchandise is an option and never improves the draw unless a sourced rule says so.',
      'A selected ticket still requires available time and transport. The all-standing format and assigned area can affect an individual’s preference; the notice gives no accessibility or capacity detail, so do not invent either.',
      'A player may skip the application, miss the deadline, be unable to get leave, fail the draw, attend without a team shirt, or learn about the event afterward. None is treated as a lesser fan outcome.',
      'From 2010-01-27 onward, a fictional player can encounter the official live DVD as a separate later route; require a modeled purchase/borrow/access decision and never equate release with viewing.',
      'The shared hall’s earlier audition history can become a personal “same place, a year later” memory only when the player knows that venue fact; the emotion is an authored player response, not a claim about member feelings.',
    ],
    boundaries: [
      'The June 19 release is a pre-event announcement; the later official catalogue supports the dated concert/DVD record but provides no exact as-run running order, complete cast or audience count.',
      'Ticket applications, draw odds/results, capacity, general-sale details, actual entry, attendance, accessibility arrangements and any individual’s player-like route are unknown.',
      'Workday leave, school calendars, household permission, travel/last-train options and player budget must come from the simulated person and location; none is established by this concert announcement.',
      'The first-generation audition and acceptance announcement at the same hall is an official announcement detail; “full circle,” pride, nostalgia and emotional response are fictional player interpretations.',
      'The DVD is a later separate product (2010-01-27, HMBH-1040, ¥6,890 tax included); the listing does not prove individual stock, purchase, borrowing or viewing.',
      'No named performer list is provided in the press release. Do not create member-year rows, exact member dialogue or popularity assumptions.',
      'The entire encounter remains research-only; runtime/save/replay/frozen v0.11 are unchanged.',
    ],
  },
});

const report = [
  '# H557｜SKE48結成一周年記念公演「天下を取るぜ！！」', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 一周年回到起點場地', '',
  '[SKE48運営事務局2009-06-19公告](https://www.atpress.ne.jp/news/11300)宣布，結成一周年公演「天下を取るぜ！！」預定於7月30日（星期四）在名古屋ダイアモンドホール舉行，17:15開場、18:00開演。公告特別指出，該場地亦舉行過SKE48第一期生最終審查與合格者發表。這個「同一場地」連結是來源事實；玩家把它讀成回到起點、成長或懷舊，屬於按個人認知產生的故事解讀，並非成員公開感受。', '',
  '[SKE48官方唱片目錄](https://ske48.co.jp/discography/detail/21/)後來列出現場DVD「天下をとるぜ!!～2009.7.30＠名古屋ダイヤモンドホール～」，2010年1月27日發售，HMBH-1040、含稅6,890日圓；特典包括跳箱開場、MC剪輯及幕後花絮。這是正式產品頁所記錄的演出影像入口，不代表任何玩家買到或看過。', '',
  '## 票券選擇與星期四晚上的現實限制', '',
  '公告列全場站席。先行抽選須免費註冊SKE48 TICKET，6月18日10:00至6月24日23:59接受申請，6月24–25日抽選與公布。每人只可申請一次、只可選一種票種，最多三張。一般票與女性限定票各4,800日圓；後者在指定區域；Team S與Team K2限定T恤票各7,800日圓。入場按整理番号，並按號碼指定觀覽區。', '',
  '這些規則可形成真實可玩的條件差異：星期四18:00開演，學生是否暑假、上班者能否請假、輪班能否換班、住名古屋附近或遠處、家庭／照顧責任、預算與抽選結果，會分別影響「想申請」「中選」「去到場館」幾個階段。公告沒有容量、中選率、完整活動cast或一般販售規則，所以不應替玩家保證門票、交通或入場結果。', '',
  '## 遭遇設計（未實作）', '',
  '- 當時就住愛知的學生可以把申請納入零用錢與家長安排；名古屋以外的玩家還需要衡量交通和回程。這些是角色條件的可能分支，並非已查到的粉絲普遍經歷。',
  '- 工作者可決定提早請假、嘗試調班、只申請一張、選較便宜票種、或不申請；中選不能自動轉為到場。',
  '- 女性限定票與一般票價格同為4,800日圓，但女性票有指定區域規則；只在角色符合公告資格時提供此選項。',
  '- 團體活動的場地可由角色在知道首期生甄選背景後，成為個人記憶線索；不寫成真實成員一定感到「圓夢」。',
  '- 2010年1月27日之後才解鎖DVD入口；買、借、看到資料、看完整影像和完全沒有接觸，分開處理。', '',
  '## 入庫與驗收界線', '',
  '新增2個直接開啟的官方來源、1項群體主張、1場群體演出及1個研究矩陣gap；0成員候選／身份／人年／日期presence。公告支持預定時間、場地、先行抽選及票種規則；官方DVD目錄支持後來的影像產品。抽選結果、完整cast、觀眾、個人知情／應募／中選／出席／DVD購買觀看仍未知。沒有修改runtime、存檔、replay或凍結v0.11。',
].join('\n');
writeFileSync(resolve(root, reportPath), report + '\n', 'utf8');

matrix.rows.push({
  id: 'H557', subject: 'SKE48一周年公演「天下を取るぜ！！」的場地回返與星期四票券抽選',
  year_range: '2009-06-19 announcement / 2009-06-18–06-24 application / 2009-07-30 scheduled concert / 2010-01-27 official DVD release',
  claim_ids: [claimId], claim_source: paths.claims,
  research_status: '2 directly opened official sources / 1 claim / 1 group concert / 0 member rows, identities, member-years or date-presence facts.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep 「天下を取るぜ！！」 as one SKE48 group anniversary concert: the 2009-06-19 official notice schedules Thursday 2009-07-30 at 名古屋ダイアモンドホール, a same-venue link to the first-generation final audition/acceptance announcement, free-account advance lottery, one application/category per person, up to three tickets, general/women-only ¥4,800 or Team S/Team K2 T-shirt ¥7,800, all-standing and numbered entry. The 2010 official live-DVD catalog is a later separate media route. Do not invent odds, final cast, audience, individual draw/attendance or DVD viewing. Support workday, region, age/eligibility, budget and optional no-application paths; no member-year row. Research-only; frozen v0.11/save/replay unchanged.',
  evidence: [`${paths.sources}#${pressId}`, `${paths.sources}#${catalogId}`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, ...related.map((id) => `${paths.events}#${id}`), reportPath],
  note: '同一場地的第一期甄選背景是群體史實；玩家的「回到起點」感受屬虛構個人記憶，不借真人口吻或感情。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + read(path), 'utf8');
prepend('PROGRESS.md', [
  '## H557｜SKE48結成一周年公演「天下を取るぜ！！」（指定研究驗收待跑）', '',
  '- 官方2009-06-19公告列7月30日星期四18:00在名古屋ダイアモンドホール演出，並明言該場也是一期生最終審查／合格發表場地；免費帳戶先行抽選、每人一次選一種票最多三張、一般／女性限定4,800円、Team S／K2 T恤票7,800円、全場站席與整理番号進場。官方目錄後列2010-01-27現場DVD HMBH-1040／6,890円。',
  '- 新增2來源／1主張／1群體事件／1矩陣gap；0成員列／身份／人年／日期presence。完整出演名單、容量／勝率／中選結果、個人出席和DVD購買／觀看未知。research-only，runtime／save／replay／v0.11未改。',
  '- 預期總數2154來源／2261主張／1604群體事件／5570成員候選／3688日期facts；421身份／1304已知member-years（完整分母unknown）；矩陣542列／541 checks／524 gaps。研究稿：' + reportPath + '。',
]);
prepend('TASKS.md', [
  '## H557｜SKE48一周年公演「天下を取るぜ！！」', '',
  '- [x] 直讀SKE48運営一周年公演／票務公告及官方現場DVD目錄；確認公告日期、演出日、場地與後來媒體入口。',
  '- [x] 分開整理免費註冊、抽選、票種、星期四工作日、全站席與整理番号規則；不推測中選率或cast。',
  '- [x] 把同一場地首期生甄選背景作群體史實，玩家懷舊只作個人詮釋；不新增無來源成員人年。',
  '- [ ] 執行指定研究驗收器，核對H538–H556累積相容及H557來源／事件／矩陣。',
  '- [ ] 接續去重後的2009公開媒體／地域／工作生活入口；無個人來源時不硬湊成員事件。',
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H557 (designated validator pending)', '',
  'H557 records SKE48’s first-anniversary concert 「天下を取るぜ！！」. The official June 19, 2009 notice schedules it for Thursday July 30, doors 17:15/start 18:00 at 名古屋ダイアモンドホール, the venue the notice identifies as the first-generation final-audition/acceptance site. It lists a free-account advance draw, one application/one category, up to three tickets, general and women-only ¥4,800 tickets, Team S/K2 T-shirt tickets ¥7,800, all-standing format and number-ordered entry. SKE48’s official catalogue later lists the dated live DVD (2010-01-27, HMBH-1040, ¥6,890). The complete event cast, odds, draw outcomes, audience and individual access remain unknown. One group event, no member/year rows; research-only and frozen v0.11 unchanged.',
  '',
  'Expected totals: 2154 sources / 2261 claims / 1604 group events / 5570 member candidates / 3688 member date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 542 rows / 541 checks / 524 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. Report: ' + reportPath + '. Pre-apply snapshot: output/r15/backups/H557-2026-11-19-preapply/. Apply script: scripts/apply-r15-h557-ske-one-year-concert.mjs. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.',
]);
prepend('DEBUG_HANDOFF.md', [
  '## H557 validation checkpoint — pending', '',
  '- H557 adds 2 official sources / 1 claim / 1 group event / 1 matrix gap; no member rows, identities, member-years or date-presence facts.',
  '- Expected totals: 2154 sources, 2261 claims, 1604 group events, 5570 member candidates, 3688 date facts; matrix 542 / 541 / 524. Full member-year denominator unknown.',
  '- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Keep scheduled ticket rules separate from the later live-DVD record; preserve unknown cast, odds, attendance and individual access.',
]);
prepend('SOURCE_INVENTORY.md', [
  '## H557來源使用｜SKE48結成一周年公演「天下を取るぜ！！」', '',
  '- 新增[SKE48運営事務局官方公告](https://www.atpress.ne.jp/news/11300)（2009-06-19）及[SKE48官方唱片目錄](https://ske48.co.jp/discography/detail/21/)（現場DVD商品頁）；分開保存活動預定與2010年後來的DVD產品。研究稿：' + reportPath + '。',
]);
prepend('RESEARCH_REPORT.md', [
  '## H557｜SKE48結成一周年公演「天下を取るぜ！！」', '',
  '- 官方公告列名古屋ダイアモンドホール、2009-07-30星期四17:15開場／18:00開演、全站席與分票種抽選；同場地亦為第一期生最終審查／合格發表場地。官方目錄其後列2010-01-27現場DVD。中選率、cast、觀眾與個人到場未知；research-only。研究稿：' + reportPath + '。',
]);
prepend('README.md', [
  '## Latest research update — H557', '',
  'H557 records SKE48’s one-year anniversary concert 「天下を取るぜ！！」: Thursday 2009-07-30 at 名古屋ダイアモンドホール, with advance-ticket categories, a free-account draw, all-standing entry and a later official DVD route. The same hall is identified as the first-generation audition/acceptance site. The full cast, odds, attendance and any individual route remain unknown. Validation pending; research-only, runtime/save/replay/frozen v0.11 unchanged.',
]);

Object.assign(summary, {
  latest_research_batch: 'H557',
  latest_research_batch_note: 'H557 records SKE48’s one-year anniversary concert, its sourced same-venue link to the first-generation audition, 2009 ticket rules and a separate 2010 official live-DVD route. Keep player nostalgia fictional, and preserve unknown cast, odds, attendance and individual access.',
  sources: 2154, claims: 2261, group_event_research_rows: 1604, member_event_candidates: 5570,
  history_matrix_rows: 542, history_matrix_checks: 541, history_matrix_gaps: 524, history_matrix_gap: 524,
  h557_sources_added: 2, h557_claims_added: 1, h557_group_events_added: 1,
  h557_member_event_candidates_added: 0, h557_new_member_years_added: 0, h557_date_evidence_facts_added: 0,
  h557_identity_records_added: 0, h557_matrix_rows_added: 1, h557_runtime_changed: false,
  h557_validated: false, h557_validation_passed: 0, h557_validation_failed: 0,
  h557_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2154, latest_batch_claim_count: 2261, latest_batch_group_event_count: 1604,
  latest_batch_member_event_candidate_count: 5570, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 2, latest_batch_sources_reused: 0, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 0,
  latest_batch_runtime_changed: false, latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: { sources: 2, sources_reused: 0, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, identities_updated: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  latest_research_batch_counts: { sources: 2, sources_reused: 0, claims: 1, group_events_added: 1, group_event_updates: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
});

for (const path of [paths.sources, paths.claims, paths.events, paths.matrix, paths.summary]) {
  const value = path === paths.sources ? sources : path === paths.claims ? claims : path === paths.events ? events : path === paths.matrix ? matrix : summary;
  put(path, value);
}
writeFileSync(resolve(root, reportPath), report + '\n', 'utf8');
console.log(JSON.stringify({ batch: 'H557', backup, added: { sources: 2, claims: 1, groupEvents: 1, memberRows: 0, memberYears: 0, dateFacts: 0, matrixRows: 1 }, totals: { sources: 2154, claims: 2261, groupEvents: 1604, memberCandidates: 5570, dateFacts: 3688, matrixRows: 542, checks: 541, gaps: 524 }, runtimeChanged: false }));
