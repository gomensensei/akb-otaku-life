import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S411',
    title: 'AKB48官方：2010年第2回總選舉開票現場電影院同步直播公告',
    url: 'https://www.akb48.co.jp/news/detailpage/3810',
    published_at: '2010-05-16',
    publication_date_status: 'Official event notice dated 2010-05-16; opened and inspected.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_event_and_simulcast_notice',
    observed_via: 'Opened the official notice. It says the June 9 JCB Hall election-count event would be simultaneously live-screened at 29 locations and 31 screens. The notice explains that the hall had limited capacity and some people could not view in person. It links to a LiveSpire detail page, but that linked page could not be opened in this review; this source does not provide the full cinema list, ticket price, remaining seats, admission rules, or actual player access.',
    content_sensitivity: 'public_event_schedule_and_cinema_simulcast_announcement',
    claims: ['AKB15-C393'],
  },
  {
    id: 'AKB15-S412',
    title: 'AKB48官方：「柱の会」會員2010總選開票現場先行抽選公告',
    url: 'https://www.akb48.co.jp/news/detailpage/5620',
    published_at: '2010-05-11',
    publication_date_status: 'Official event notice dated 2010-05-11; opened and inspected.',
    retrieved_at: '2026-10-26',
    source_level: 'A_official_contemporaneous_fan_club_presale_notice',
    observed_via: 'Opened the official notice. It announces a JCB Hall designated-seat price of 3,000 yen and an advance lottery for existing Hashira no Kai members ahead of general sale: application through eplus from May 14 at 12:00 to May 16 at 18:00, PC/mobile. Applicants needed a membership card already delivered, the card number and registered birth date; duplicate entries would all be cancelled. It excludes preschool-aged children from admission. This is only the member presale notice and does not state the general-sale procedure, lottery outcome, or cinema-ticket terms.',
    content_sensitivity: 'public_ticket_terms_and_age_restriction',
    claims: ['AKB15-C394'],
  },
];

const claims = [
  {
    id: 'AKB15-C393',
    claim: 'AKB48官方2010-05-16公告預告，6月9日JCBホール總選舉開票將同步在全國29個地點、合計31個電影院銀幕直播；公告以主會場容量有限、部分觀眾無法現場觀看作背景。官方頁連結的LiveSpire詳細頁本次未能讀取，所以具體電影院名單、售價、購票時間、剩餘席位、入場條件及各地可及性仍未核實；不可把「全國」寫成每個城鎮都有場，也不可推定玩家觀看。',
    source_ids: ['AKB15-S411'],
    event_date: '2010-06-09',
    known_since: '2010-05-16',
    date_precision: 'The official announcement date and the planned June 9 relay date are distinct; the linked vendor detail page was not retrievable in this review.',
    verification_status: 'official_advance_announcement_29_locations_31_screens; venue_level_access_unresolved',
    scope: 'This is a planned cinema simulcast of the JCB Hall count event, not an online stream, theater ticket, voting method, or evidence of a completed screening or player attendance.',
  },
  {
    id: 'AKB15-C394',
    claim: 'AKB48官方2010-05-11的「柱の会」開票席先行公告稱，JCBホール指定席為3,000円；已收到會員證的「柱の会」會員可在5月14日12:00至5月16日18:00經eplus用電腦或手機申請先行抽選，須提供會員證號碼及登記生日，重複申請會全數取消；未就學兒童不可入場。公告是會員先行抽選條款，沒有列出一般發售細則、實際中籤或電影院票務規則；此3,000円不可轉作電影院票價。',
    source_ids: ['AKB15-S412'],
    event_date: '2010-05-11/2010-06-09',
    known_since: '2010-05-11',
    date_precision: 'The May 11 notice, May 14–16 presale window, and June 9 planned event date are separate.',
    verification_status: 'verified_official_hashira_no_kai_advance_lottery_terms; general_sale_and_outcome_unverified',
    scope: 'This presale concerns an in-person JCB Hall seat and is not election-voting eligibility or cinema admission. No application, win, purchase, transport, or attendance is inferred.',
  },
];

const eventRows = [
  {
    id: 'akb-2010-election-jcb-hall-cinema-live-relay',
    generation: null,
    member_ids: [], member_names_ja: [],
    event_date: '2010-06-09', known_since: '2010-05-16',
    kind: '17th_single_election_count_cinema_simulcast_advance_schedule',
    source_ids: ['AKB15-S411'], claim_ids: ['AKB15-C393'],
    verification_status: 'official_announced_advance_plan; venue level and completion not verified',
    actual_attendance: 'not_verified; no member or player attendance inferred',
    playability: 'research_only; cinema availability is location dependent and the named venue list and ticket terms remain unavailable',
    scope_note: 'Official notice gives 29 locations and 31 screens for June 9 but not the detailed venue list. Do not generalize access to every region or substitute the JCB Hall ticket price for cinema admission.',
  },
  {
    id: 'akb-2010-election-jcb-hall-hashira-presale',
    generation: null,
    member_ids: [], member_names_ja: [],
    event_date: '2010-05-11/2010-06-09', known_since: '2010-05-11',
    kind: '17th_single_election_count_in_person_hashira_member_advance_lottery',
    source_ids: ['AKB15-S412'], claim_ids: ['AKB15-C394'],
    verification_status: 'official_member_presale_rules; no successful application or attendance record',
    actual_attendance: 'not_verified; application and lottery outcomes unknown',
    playability: 'research_only; existing fan-club membership, card delivery, application window, work/school schedule, cost, and age eligibility condition this specific in-person route',
    scope_note: 'JCB Hall designated seat is 3,000 yen; membership-card holder presale runs May 14 12:00–May 16 18:00 and duplicate applications are cancelled. General-sale and cinema routes remain separate and incompletely sourced.',
  },
];

const sourcePath = `${base}/sources.json`;
const claimPath = `${base}/claims.json`;
const eventPath = `${base}/events.json`;
const sourceRows = upsert(read(sourcePath), sources);
const claimRows = upsert(read(claimPath), claims);
const groupEvents = upsert(read(eventPath), eventRows);
write(sourcePath, sourceRows);
write(claimPath, claimRows);
write(eventPath, groupEvents);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const row = {
  id: 'H57',
  subject: '2010總選開票：JCBホール會員抽選與全國電影院同步直播的地域分流',
  year_range: '2010',
  claim_ids: ['AKB15-C393', 'AKB15-C394'],
  research_status: 'Official notices document a planned 29-location/31-screen cinema relay and the separate Hashira no Kai JCB Hall presale, including its fee, dates, identity fields, duplicate-entry cancellation and preschool exclusion. The linked cinema detail page, exact venue list, cinema prices/ticket conditions, general-sale terms, completed relay and player attendance remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '把2010-06-09開票夜分成兩條有來源的可考慮路線：已收到「柱の会」會員證者可在官方指定窗口提交JCBホール3,000円指定席先行抽選；其他觀眾只有在自己生活圈確有可用且票務條款已核實的影院直播時，才可出現電影院選項。29地點／31銀幕不能推每縣市都有；不把主場票價套到電影院、不把會員先行當投票資格、不預設抽中或入場。學生／監護、輪班、照顧、跨城交通、預算與媒體發現時間可令玩家選申請、查影院、只等報道、延期或略過；一般發售及影院完整條款未核前不虛構可用路徑。全部research-only，runtime未接入。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json',
    'data/research/2026-10-25-akb-milestones/claims.json',
    'data/research/2026-10-25-akb-milestones/events.json',
    'docs/research/akb-2010-election-night-live-viewing-paths.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. The 29-location/31-screen notice is an advance plan; the linked detail page and venue-level access are unverified.',
};
matrix.rows = upsert(matrix.rows, [row]);
matrix.counts.checks = matrix.rows.length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((entry) => entry.runtime_status === 'full' && entry.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((entry) => entry.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((entry) => entry.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((entry) => entry.runtime_status === 'not_applicable_reference_study').length;
write(matrixPath, matrix);

const report = `# 2010年第2回總選開票夜：主會場抽選與電影院同步直播（H57）\n\n**狀態：同期史料與玩家遭遇研究／research-only，未接入玩法。** 開票夜除JCBホール現場外，官方另公告電影院同步直播；兩者的地區、票務、費用與進場條件不同。\n\n## 兩條已查到的參與路徑\n\n- **電影院同步直播**：AKB48官方於2010-05-16公告，6月9日JCBホール開票活動將同步在全國29個地點、31個銀幕直播。公告指出主會場容量有限，部分觀眾無法親赴現場。它連到LiveSpire詳情頁，但本次未能讀取該頁；影院名稱、上映時間、票價、購票渠道、剩餘座位、具體地區與實際放映均未核實。[AKB48官方同步直播公告](https://www.akb48.co.jp/news/detailpage/3810)\n- **JCBホール會員先行抽選**：官方2010-05-11公告列指定席3,000円；已收到「柱の会」會員證者可在5月14日12:00至5月16日18:00經eplus網頁／手機申請，須有會員證號碼及登記生日；重複申請會全部取消，未就學兒童不可入場。這是先行抽選規則；一般售票、抽選結果及實際入場沒有在此公告中確認。[AKB48官方會員先行公告](https://www.akb48.co.jp/news/detailpage/5620)\n\n這兩條路不能合併：3,000円是JCBホール會員先行公告所列指定席價錢，不代表影院票價；會員先行資格不是選舉投票資格；影院直播也不證明玩家在當地找到場次。\n\n## 可轉成的玩家遭遇\n\n2010年5月中旬，你收到開票夜安排的消息。東京主會場有「柱の会」先行抽選，另一則官方公告說多個地區會有影院同步直播。你要先看自己當下有甚麼確定的路徑：\n\n- 若已收到會員證且能在截止前提交資料，可以考慮申請JCBホール先行抽選；工作、課業、家庭時間、交通及3,000円支出會影響選擇。申請不等於中籤，遊戲亦不預扣入場費或聲稱玩家已到場。\n- 若生活圈可能有直播場次，可以查閱當地影院安排；因目前沒有完整場館名單與票價，只有遊戲中另有來源證實可及時才提供「前往影院」選項。否則保留等後續新聞、與朋友討論或略過。\n- 若未有會員證、未能請假、需要照顧家人、未成年而監護條件不明，玩家可以不申請、不遠征或只關心結果。未就學兒童不能出現在JCB現場選項；影院兒童規則仍未知，不能自行補上。\n\n玩家記憶可以是「那晚在影院一起等名次」、「想申請卻卡在會員證送達時間」、「下班後才知道開票結果」或「沒有參與」，由具體路線形成。這些是可玩故事提案，並非史實記載的個人反應。投票、握手券、開票現場票及影院直播入場各自分開；不消費、未抽中、延後或錯過都保留為正常分支。\n\n## 入庫與缺口\n\n- 新增2個官方來源、2項主張、2筆團體級事件、1列H57驗收矩陣；沒有新增具名成員候選，因此成員年度題材數不變。\n- LiveSpire詳情頁無法讀取；影院名單、地區覆蓋、價格、購票與年齡規則、一般售票，以及同步直播最終是否按公告完成仍待來源核實。\n- JCB主場的會員先行只覆蓋持有已送達會員證並在窗口提交申請者；抽選是否中籤與任何人實際出席未知。\n- 全部research-only；沒有修改runtime、存檔或0.11凍結檔。\n`;
writeText('docs/research/akb-2010-election-night-live-viewing-paths.md', report);

console.log(JSON.stringify({ sources: ['AKB15-S411', 'AKB15-S412'], claims: ['AKB15-C393', 'AKB15-C394'], events: eventRows.map((entry) => entry.id), member_event_rows_added: 0, matrix: matrix.counts }, null, 2));
