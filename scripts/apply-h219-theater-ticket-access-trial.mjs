import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataDir = 'data/research/2026-10-25-akb-milestones';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const readJson = (path) => JSON.parse(read(path));
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const writeJson = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const sources = readJson(`${dataDir}/sources.json`);
const claims = readJson(`${dataDir}/claims.json`);
const events = readJson(`${dataDir}/events.json`);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const members = readJson(`${dataDir}/member-events.json`);
const before = { sources: 1210, claims: 1203, events: 983, members: 3684, rows: 219, checks: 218, gaps: 202 };
const counts = {
  sources: sources.length, claims: claims.length, events: events.length, members: members.length,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length,
  gaps: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
};
if (JSON.stringify(counts) !== JSON.stringify(before)) throw new Error(`Unexpected H219 base: ${JSON.stringify(counts)}`);
const newIds = ['AKB15-S1211', 'AKB15-C1204', 'AKB15-C1205', 'AKB15-C1206', 'akb-2006-theater-ticket-reservation-trial-announcement', 'H219'];
if ([...sources, ...claims, ...events, ...matrix.rows].some((row) => newIds.includes(row.id))) throw new Error('H219 ID collision; inspect before applying.');
if (sources.some((row) => row.url === 'https://ameblo.jp/akihabara48/entry-10014256054.html')) throw new Error('H219 source URL already exists; inspect and enrich instead.');

const recovery = 'output/recovery/pre-h219-2026-11-03';
if (existsSync(resolve(root, recovery))) throw new Error(`Recovery directory already exists: ${recovery}`);
const recoveryFiles = [
  `${dataDir}/sources.json`, `${dataDir}/claims.json`, `${dataDir}/events.json`,
  'config/qa/history-interaction-matrix.json', 'scripts/validate-r15-research.mjs',
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
  'SOURCE_INVENTORY.md', 'output/r15-summary.json', 'output/r15/research-validation.json',
  'docs/research/akb-2006-first-theater-meeting-work-access-h218.md',
];
for (const path of recoveryFiles) {
  const target = resolve(root, recovery, path);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(root, path), target);
}

const newSource = {
  id: 'AKB15-S1211',
  title: 'AKB48 Official Blog：公演チケットの販売方法変更について',
  url: 'https://ameblo.jp/akihabara48/entry-10014256054.html',
  published_at: null,
  publication_date_status: 'The current official page does not expose a verifiable original posting timestamp in this retrieval. It announces an intended start on 2006-07-12; this is not the post date.',
  retrieved_at: '2026-11-03',
  source_level: 'A_contemporaneous_official_theater_ticket_policy_announcement',
  observed_via: 'Directly read the official AKB48 blog page. It announces a trial change from 2006-07-12; explains early-morning queue burden and access for students, workers and distant customers; gives planned seat and ticket-channel allocations; and specifies email reservation windows, distance definition, identity checks, lottery conditions and cancellation-wait fallback. The notice describes the change as experimental and says details may be adjusted. It does not independently confirm post-effective operation or any applicant outcome.',
  content_sensitivity: 'public_ticketing_policy_and_identity_verification; no attendee data; overseas eligibility not established',
  claims: ['AKB15-C1204', 'AKB15-C1205', 'AKB15-C1206'],
};
const newClaims = [
  {
    id: 'AKB15-C1204',
    claim: 'AKB48 Official Blog公告稱劇場門票銷售方法預定自2006-07-12起試行改動，目標包括減輕清晨排隊負擔，以及讓學生、上班人士和遠方觀眾較能確保取得門票。公告說予約帳戶之後才會另行通知，試行細則可再調整。原刊日期未能由現存頁面核實；不可把公告內容視為7月12日後已實際運作的獨立證明。',
    source_ids: ['AKB15-S1211'],
    event_date: '2006-07-12',
    known_since: null,
    date_precision: 'The official notice specifies the intended start date as 2006-07-12, but the notice original publication timestamp is unknown in the current retrieval.',
    verification_status: 'verified_direct_official_announcement_of_experimental_change_and_stated_intent; original_post_date_and_post_effective_operation_unknown',
    scope: 'Do not schedule player knowledge before a sourced publication date, equate an announcement with implementation, infer that early-morning queues ended, or claim that any player reserved, won or attended.',
  },
  {
    id: 'AKB15-C1205',
    claim: '公告所列每場預定名額為現場排隊160名、女性／兒童專用10席、一般電子郵件預約70名（其中6名供情侶或家庭），以及遠方預約10名；合計250名。座位規劃由80席椅席／170名立見，改為170席椅席／80名立見，並以Team K初日前改修工程增加椅席為前提。遠方與家庭／情侶預留椅席但不可選位。這些是公告中的規劃數，不是後來實際售票／入場或工程完成數。',
    source_ids: ['AKB15-S1211'],
    event_date: '2006-07-12',
    known_since: null,
    date_precision: 'Quota and seat figures are in the official announcement for the stated July 12 start; original announcement date and subsequent realization are unknown.',
    verification_status: 'verified_direct_official_notice_lists_planned_250_person_channel_allocation_and_conditional_seat_layout',
    scope: 'Do not convert capacity allocations into applicant counts, admission probability, sales totals or attendance. The planned renovation is a stated premise, not independent proof it was completed by a date.',
  },
  {
    id: 'AKB15-C1206',
    claim: '公告規定一般電郵預約在希望觀演日前兩天00:00–21:00受理，遠方預約則在五日前同一時段受理；超額時以抽選決定，普通預約最遲於演出前一日15:00、遠方預約最遲於四日前15:00通知。公告把「遠方」定義為居住地在東京、神奈川、千葉、埼玉、栃木、群馬、茨城以外；申請需寫本名及所在地道府縣，並於當日出示身分證，遠方者另須附有照片及地址的證明。名額不足時優先交予取消候補。頁面沒有確認海外居住者資格或申請／中選／入場結果。',
    source_ids: ['AKB15-S1211'],
    event_date: '2006-07-12',
    known_since: null,
    date_precision: 'Rules are stated for the planned July 12 trial; original posting date and post-effective use are not independently verified.',
    verification_status: 'verified_direct_official_notice_of_application_windows_geographic_definition_and_identity_requirements; outcomes_unknown',
    scope: 'Do not infer an overseas route from the seven-prefecture definition, a draw rate, that an applicant met identity requirements, or a ticket win. Do not port these rules to another year or later ticket systems.',
  },
];
const newEvent = {
  id: 'akb-2006-theater-ticket-reservation-trial-announcement',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-07-12',
  known_since: null,
  kind: 'official_theater_ticket_access_trial_announcement',
  source_ids: ['AKB15-S1211'],
  claim_ids: ['AKB15-C1204', 'AKB15-C1205', 'AKB15-C1206'],
  verification_status: 'Official blog directly announces ticket-sales changes intended to start 2006-07-12 as an experiment. The source original posting timestamp is unknown and this notice alone does not confirm actual operation after the effective date.',
  actual_attendance: 'No ticket applications, draws, winners, attendance totals, or individual attendance are documented by this announcement.',
  playability: 'research_only; no player knowledge trigger is dateable until the original announcement timestamp or a dated implementation notice is found. Rules can inform a later sourced historical retrospective but cannot yield fabricated odds or outcomes.',
  scope_note: 'Preserve channels as planned allocations: 160 walk-up, 10 women/children seats, 70 email reservations including six couple/family places, and 10 distant-resident reservations. Preserve planned 170-seat/80-standing configuration as conditional on renovation. Ordinary reservation opened two days ahead; distant five days ahead; oversubscription meant a draw. Seven Kanto prefectures were excluded from the period-specific distant category. Overseas eligibility, actual implementation, demand, selection odds and attendance remain unknown.',
};
const matrixRow = {
  id: 'H219',
  subject: '2006年劇場票務試行公告：排隊名額、電郵預約、遠方資格與工時窗口',
  year_range: '2006',
  claim_ids: ['AKB15-C1204', 'AKB15-C1205', 'AKB15-C1206'],
  claim_source: `${dataDir}/claims.json`,
  research_status: 'Directly read the official ticket-method announcement. It states an experimental start date of 2006-07-12 and detailed quotas/reservation rules, but the original publication timestamp and actual post-effective operation are not independently confirmed.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the April meeting proposal (H218) distinct from the July official trial announcement (H219). Preserve the announcement date as unknown and only the intended effective date as 2006-07-12; do not let a player know the notice before its original posting can be dated. Model announced quotas and time windows only as period-specific evidence, not attendance or draw probabilities. Do not assert that early queues ended, the seat renovation was completed, an overseas resident qualified, or any player applied/won/attended. A future playable design may contrast a limited walk-up allocation with email routes after work and a five-day distant-resident window, but income cost, demand, odds, actual implementation and player exposure remain unknown. No runtime, save, replay or frozen v0.11 change.',
  evidence: [
    `${dataDir}/sources.json#AKB15-S1211`,
    `${dataDir}/claims.json#AKB15-C1204`,
    `${dataDir}/claims.json#AKB15-C1205`,
    `${dataDir}/claims.json#AKB15-C1206`,
    `${dataDir}/events.json#akb-2006-theater-ticket-reservation-trial-announcement`,
    'docs/research/akb-2006-theater-ticket-reservation-trial-h219.md',
    'docs/research/akb-2006-first-theater-meeting-work-access-h218.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one official source, three claims, one group event and one research-only matrix row; no member event or member-year. The official post announces an experimental future rule but does not prove implementation or player exposure. Research-only.',
};
const report = `# H219｜劇場票務試行：從下班抽選門檻到遠方預約名額

**查核日：2026-11-03｜歷史資料截止：2026-10-23｜狀態：research-only**

H218 的會議紀錄顯示，2006年4月有下班後抵達者趕不上18:30入場抽選的問題，也有人提出遠方預約。新的官方Blog公告把討論往後推了一步：它說票務方法預定自2006年7月12日起試行，列出現場、電郵與遠方名額，以及不同申請窗口。這提供了具體的遊戲制度材料，但公告原刊時間目前無法核實，也不能單憑公告證明制度在生效日後確實如此運作。

## 公告可以確認甚麼

| 公告項目 | 直接寫明的規劃 | 不可推定 |
|---|---|---|
| 改動目的 | 減輕早晨排隊負擔，讓學生、上班人士、遠方客人較能確保取得門票；方法稱為試行，細則可能調整。 | 排隊負擔已消失、每類人士都更容易入場、玩家知道公告的日期。 |
| 每場名額 | 排隊160名；女性／兒童10席；電郵預約70名（含6名情侶／家庭）；遠方10名。合計250名。 | 各類申請數、抽選率、中選及實際到場數。 |
| 座位配置 | 由80椅席／170立見，規劃改為170椅席／80立見；遠方及情侶／家庭可預留椅席，但不可選位。公告以Team K初日前的改修工程增加椅席為前提。 | 工程已於何日完成、每場實際席位及各類人士最終坐位。 |
| 申請窗口 | 一般電郵預約為公演前兩日00:00–21:00；遠方預約提前至五日前同一時段。超額時抽選，公告列出兩類通知截止時間。 | 申請人數、重複申請率、實際抽選方法細節及個人結果。 |
| 遠方定義 | 居住地不在東京、神奈川、千葉、埼玉、栃木、群馬、茨城；要寫本名及居住地，遠方當日須出示附照片與地址的證明。 | 海外居住者是否符合資格；不得把海外玩家自動放入此類。 |
| 名額未滿 | 未達規定人數的預約名額優先提供給取消候補。 | 是否每場都有取消候補、最後售出或入場結果。 |

官方頁面把「7月12日（水）」列為試行開始日；頁面目前沒有可核實的原始發布時間。玩家故事若要讓角色讀到公告，必須等後續找到帶日期的原始公告／存檔，不能把有效日當作刊登日。

## 可以轉寫成甚麼粉絲人生

### 東京近郊的上班者

4月材料中的18:30抽選門檻，到了7月公告所述的制度，出現了另一條「前兩日寄出預約、超額才抽選」的申請路徑。這讓設計者可以寫「留在工作崗位但下班後趕上申請時段」的可能性，並和「提早收工、清晨排隊」比較。公告沒有票價、申請需求或中選率；入場不能當作保證，工作者也不必以犧牲收入換取粉絲資格。

### 七個都縣以外的日本遠方居民

若玩家住在公告定義的區域，電郵窗口提前至五日前；但名額只有10名，超額便抽選，且要準備照片與地址證明。這可以連到交通、住宿、請假和照顧責任，也可以讓角色因安排不合而延期、放棄或改為聽歌。這些都是條件式設計，不是中選率或實際玩家紀錄。

### 仍然可以選擇現場排隊的人

公告沒有取消排隊，而是把規劃中的排隊名額由240降至160，並另列其餘保留名額。角色可以根據工作時間、住所及偏好，選擇排隊、先試預約或不去；不應被寫成「改制後人人只需網上申請」。

### 海外新飯與只在後來讀到制度的人

「遠方」在這份公告裡由七個都縣界定，申請又要求日本式道府縣住址及附照片地址證明。來源不足以回答海外居住者可否申請，因此香港或其他海外角色不會自動取得遠方名額。玩家也可能多年後才從回顧文章得知早期制度；已知資料不等於當年可接觸的資訊。

## 事件軸、成員軸與實作邊界

- H218 是2006年4月會議及其意見；H219 是官方公告所載7月12日試行起始日期。前者的提議不能倒寫成已生效政策。
- 本公告沒有列出任何成員名單、出席者或個人回應；新增成員題材0、人年0。這是團體票務規則，不硬湊成個別成員名場面。
- 可用來設計「排隊／申請窗口／遠征時間」的分支，但原刊時間、實際推行、申請母數、中選率、票價、海外資格及個人結果皆unknown。
- 沒有改runtime、存檔、replay或凍結0.11；玩家接觸、選擇、抽選及後果未在遊戲中實玩。

## 新增紀錄

新增S1211、C1204–C1206、群體事件akb-2006-theater-ticket-reservation-trial-announcement及驗收列H219；新增成員事件0、人年0。矩陣新增的是research-only缺口，不代表遊戲機制已完成。

- [AKB48 Official Blog：公演チケットの販売方法変更について](https://ameblo.jp/akihabara48/entry-10014256054.html) — 原頁直接列出試行開始日、目的、名額分配及申請規則；原刊時間目前unknown。
- [H218第一次劇場會議研究](akb-2006-first-theater-meeting-work-access-h218.md) — 2006年4月的會議意見與工作時間門檻；與7月公告分開處理。
`;

sources.push(newSource);
claims.push(...newClaims);
events.push(newEvent);
matrix.rows.push(matrixRow);
matrix.date = '2026-11-03';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;

writeJson(`${dataDir}/sources.json`, sources);
writeJson(`${dataDir}/claims.json`, claims);
writeJson(`${dataDir}/events.json`, events);
writeJson('config/qa/history-interaction-matrix.json', matrix);
write('docs/research/akb-2006-theater-ticket-reservation-trial-h219.md', report);

let h218Report = read('docs/research/akb-2006-first-theater-meeting-work-access-h218.md');
h218Report = h218Report.replace('下一步可查2006年劇場制度實際如何回應這些意見，若無公告則保留「結果未查明」，不以議事錄的提案補成實施政策。', 'H219已找到後續官方公告：它稱新票務方法預定2006-07-12起試行，並列出遠方預約名額與申請規則；公告原刊時間和生效後實際推行情況仍未核實，故不回寫成4月會議時已提供的服務。詳見[H219研究稿](akb-2006-theater-ticket-reservation-trial-h219.md)。');
write('docs/research/akb-2006-first-theater-meeting-work-access-h218.md', h218Report);

const h219Line = '- H219 (2026-11-03)：直接讀AKB官方Blog《公演チケットの販売方法変更について》，確認公告稱方法預定自2006-07-12起試行，明列每場160名排隊、10女性／兒童席、70一般電郵預約（6情侶／家庭）及10遠方預約；普通申請前2日、遠方前5日，超額抽選。七個都縣以外定義、身份證明及候補轉售規則只按公告記錄；原刊時間、實際推行、申請母數、中選率、海外資格及入場結果unknown。新增S1211／C1204–C1206／1群體事件／0成員候選／0人年；新增1個research-only矩陣缺口。新增後總數1211來源、1206主張、984群體事件、3684成員候選、944已核人年（完整分母unknown）；矩陣220列（219項檢查／203缺口／16局部／1參考／0完整）。全部research-only，runtime／存檔／replay／0.11凍結不變。詳見[H219研究稿](docs/research/akb-2006-theater-ticket-reservation-trial-h219.md)。';
const nextLine = '下一步：H220查找有日期的一手／同期記錄，確認2006-07-12後試行票務是否照公告實際運作，以及新的遠方／電郵預約有無可核實的第一批申請或入場個案；若找不到，保留「公告可核、落實未知」，不以公告代替實施證據。';
const replaceLine = (path, predicate, replacement) => {
  const lines = read(path).split(/\r?\n/);
  const index = lines.findIndex(predicate);
  if (index < 0) throw new Error(`Missing marker in ${path}`);
  lines[index] = replacement;
  write(path, lines.join('\n'));
};
for (const path of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const lines = read(path).split(/\r?\n/);
  const nextIdx = lines.findIndex((line) => line.startsWith('下一步：H219'));
  if (nextIdx < 0) throw new Error(`Missing H219 next-step in ${path}`);
  lines[nextIdx] = nextLine;
  const h218Idx = lines.findIndex((line) => line.startsWith('- H218 (2026-10-29)'));
  if (h218Idx < 0) throw new Error(`Missing H218 record in ${path}`);
  lines.splice(h218Idx, 0, h219Line, '');
  write(path, lines.join('\n'));
}
replaceLine('PROGRESS.md', (line) => line.startsWith('# R15'), '# R15 — 早期史實互動與1–22期成員年度矩陣（2026-11-03）');
replaceLine('TASKS.md', (line) => line.startsWith('> **目前R15'), '> **目前R15／UI0.12.0、growth-0.12.0，2026-11-03**；當前狀態見PROGRESS.md與研究validator。R14及更早內容為歷史紀錄。');
{
  const path = 'TASKS.md';
  const lines = read(path).split(/\r?\n/);
  const old = lines.findIndex((line) => line.startsWith('- [ ] H219：'));
  if (old < 0) throw new Error('Missing pending H219 task in TASKS.md');
  const completion = '- [x] ' + h219Line.slice(2);
  const pending = '- [ ] H220：查找2006-07-12官方試行開始日後的同期一手／粉絲實證，確認遠方／電郵預約規則是否有落實記錄及個案；先查既有存檔與研究，分開公告、實施、申請、中選、入場。若無來源證明，保留unknown。';
  lines.splice(old, 1, completion, pending);
  const total = lines.findIndex((line) => line.startsWith('- [x] 最新總數：'));
  if (total < 0) throw new Error('Missing TASKS latest totals marker');
  lines[total] = '- [x] 最新總數：1211來源、1206主張、984團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H219新增1來源／3主張／1群體事件／0成員候選／0人年；矩陣220列（203缺口／16局部／1參考／0完整），validator待本輪執行。';
  write(path, lines.join('\n'));
}
{
  const path = 'SOURCE_INVENTORY.md';
  const lines = read(path).split(/\r?\n/);
  const h218Heading = lines.findIndex((line) => line.startsWith('### 第一次劇場MTG與工作時間門檻（H218'));
  if (h218Heading < 0) throw new Error('Missing H218 source inventory section');
  const preamble = [
    '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-11-03）',
    '',
    '最新總數：1211來源、1206主張、984團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。History matrix 220列（16局部／203缺口／1參考／0完整；計數欄219）；R15研究validator執行後記錄實際檢查數。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster。',
    '',
  ];
  lines.splice(0, h218Heading, ...preamble,
    '### 劇場票務試行公告與遠方預約（H219；新增S1211／C1204–C1206）',
    '',
    '- AKB官方Blog公告稱票務改動預定2006-07-12起試行，列160排隊／10女性兒童／70電郵（內含6情侶家庭）／10遠方名額，並列一般前兩日、遠方前五日申請、超額抽選與七個都縣以外的遠方定義。原刊時間unknown；這是制度公告，不是生效後實績。',
    '- 入場結果、申請母數、中選率、實際排隊負擔、海外資格、改修完成日均unknown；不推定角色得知公告日期。新增1群體事件與1research-only矩陣列、0成員題材／人年。詳見[H219研究稿](docs/research/akb-2006-theater-ticket-reservation-trial-h219.md)。',
    '');
  write(path, lines.join('\n'));
}
{
  const path = 'README.md';
  let text = read(path);
  text = text.replace(/^> 研究狀態：[^\r\n]*/mu, '> 研究狀態：R15累積1211來源、1206主張、984團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。H219新增1來源／3主張／1群體事件／0成員題材與人年；矩陣220列、validator待本輪執行。內容仍research-only，未接runtime／存檔。');
  text = text.replace(/^研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；[^\r\n]*/mu, '研究資料更新至2026-11-03，歷史事件資料截止2026-10-23；H219補入2006年官方劇場票務試行公告，公告原刊時間及實際執行仍unknown。累積1211來源、1206主張、984團體事件、3684成員候選、944個已核人年；完整roster／人年分母unknown。History matrix 220列（16局部／203缺口／1參考／0完整；計數欄219），validator將於本輪更新。全部內容research-only，runtime／存檔／replay／0.11未改；詳見[H219研究稿](docs/research/akb-2006-theater-ticket-reservation-trial-h219.md)、[H218研究稿](docs/research/akb-2006-first-theater-meeting-work-access-h218.md)及[當前交接](CODEX_HANDOFF.md)。');
  write(path, text);
}
{
  const path = 'scripts/validate-r15-research.mjs';
  let text = read(path);
  text = text.replaceAll("sources.length === 1210 && claims.length === 1203 && groupEvents.length === 983", "sources.length === 1211 && claims.length === 1206 && groupEvents.length === 984");
  text = text.replaceAll('historyMatrix.counts.rows === 219 && historyMatrix.counts.checks === 218 && historyMatrix.counts.gap === 202', 'historyMatrix.counts.rows === 220 && historyMatrix.counts.checks === 219 && historyMatrix.counts.gap === 203');
  const marker = "check('H218 first theater meeting, work-time lottery barrier, and tentative access proposals stay sourced and research-only', () => {";
  if (!text.includes(marker)) throw new Error('Could not find H218 validator marker');
  const endMarker = "\nconst result = {";
  const idx = text.indexOf(endMarker);
  if (idx < 0) throw new Error('Could not find validator result marker');
  const h219Check = `

check('H219 official 2006 theater ticket-policy trial stays announcement-only, dated honestly, and research-only', () => {
  const h219 = historyMatrix.rows.find((row) => row.id === 'H219');
  const source = sources.find((row) => row.id === 'AKB15-S1211');
  const event = groupEvents.find((row) => row.id === 'akb-2006-theater-ticket-reservation-trial-announcement');
  const c1204 = claims.find((row) => row.id === 'AKB15-C1204');
  const c1205 = claims.find((row) => row.id === 'AKB15-C1205');
  const c1206 = claims.find((row) => row.id === 'AKB15-C1206');
  const report = readFileSync(resolve(root, 'docs/research/akb-2006-theater-ticket-reservation-trial-h219.md'), 'utf8');
  requireValue(h219?.claim_ids.join('|') === 'AKB15-C1204|AKB15-C1205|AKB15-C1206' && h219.runtime_status === 'gap' && h219.runtime_verified === false && !h219.partial_mechanism_verified, 'H219 must remain a research-only matrix gap with its three claims');
  requireValue(source?.url === 'https://ameblo.jp/akihabara48/entry-10014256054.html' && source.published_at === null && source.retrieved_at === '2026-11-03' && source.claims.includes('AKB15-C1204'), 'H219 must preserve the official URL and unknown original post timestamp');
  requireValue(c1204?.event_date === '2006-07-12' && c1204.known_since === null && c1204.claim.includes('試行') && c1204.scope.includes('implementation'), 'H219 must separate stated effective date from publication and actual implementation');
  requireValue(c1205?.claim.includes('160名') && c1205.claim.includes('70名') && c1205.claim.includes('前提') && c1205.scope.includes('attendance'), 'H219 must preserve planned allocation and conditional seat renovation without inferring actuals');
  requireValue(c1206?.claim.includes('五日前') && c1206.claim.includes('七個都縣') && c1206.scope.includes('overseas'), 'H219 must preserve period-specific reservation timing and not infer overseas eligibility');
  requireValue(event?.event_date === '2006-07-12' && event.known_since === null && event.actual_attendance.includes('No ticket applications') && event.playability.startsWith('research_only'), 'H219 event must remain a dated intended start, unknown knowledge date and no invented outcomes');
  requireValue(memberEvents.filter((row) => row.source_ids.includes('AKB15-S1211')).length === 0 && historyMatrix.counts.rows === 220 && historyMatrix.counts.checks === 219 && historyMatrix.counts.gap === 203, 'H219 adds no member topic and matrix counts must synchronize');
  requireValue(report.includes('原刊時間') && report.includes('海外資格') && report.includes('公告不等於實際推行') && report.includes('research-only'), 'H219 report must retain the provenance, overseas-eligibility and implementation limits');
});
`;
  text = text.slice(0, idx) + h219Check + text.slice(idx);
  write(path, text);
}
{
  const path = 'output/r15-summary.json';
  const summary = readJson(path);
  summary.date = '2026-11-03';
  summary.sources = sources.length;
  summary.claims = claims.length;
  summary.group_event_research_rows = events.length;
  summary.member_event_candidates = members.length;
  summary.history_matrix_rows = matrix.counts.rows;
  summary.history_matrix_gaps = matrix.counts.gap;
  summary.history_matrix_full = matrix.counts.fully_verified_contracts;
  summary.research_validation_passed = null;
  summary.research_validation_failed = null;
  summary.research_validation_note = 'R15 source/claim/event provenance, history matrix and frozen 0.11 checks only; not simulation tests or browser playthrough.';
  summary.implementation.source_count = sources.length;
  summary.implementation.claim_count = claims.length;
  summary.implementation.early_group_event_research_rows = events.length;
  summary.implementation.early_member_event_candidates = members.length;
  summary.implementation.latest_research_batch = 'H219';
  summary.implementation.current_history_matrix = { ...matrix.counts };
  summary.implementation.history_matrix_checks = matrix.counts.checks;
  summary.implementation.history_matrix_gap = matrix.counts.gap;
  summary.implementation.history_matrix_partial = matrix.counts.partial_mechanism;
  summary.implementation.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
  summary.implementation.history_matrix_reference_study_only = matrix.counts.reference_study_only;
  summary.implementation.latest_research_batch_note = 'H219 adds one contemporaneous official source, three claims and one research-only group event for the ticket-method trial announced to start 2006-07-12. The notice sets out planned 160 walk-up, 10 women/children, 70 email, and 10 distant-resident places, with two-day and five-day application windows. Original publication date, actual post-effective implementation, demand, odds, overseas eligibility and attendance remain unknown. No member event or year added; runtime, saves, replay and frozen 0.11 unchanged.';
  summary.implementation.latest_batch_runtime_changed = false;
  summary.implementation.h219_sources_added = 1;
  summary.implementation.h219_claims_added = 3;
  summary.implementation.h219_group_events_added = 1;
  summary.implementation.h219_member_event_candidates_added = 0;
  summary.implementation.h219_new_member_years_added = 0;
  summary.implementation.h219_runtime_changed = false;
  writeJson(path, summary);
}
console.log(JSON.stringify({ ...counts, after: { sources: sources.length, claims: claims.length, events: events.length, members: members.length, matrix: matrix.counts }, backup: recovery }, null, 2));

