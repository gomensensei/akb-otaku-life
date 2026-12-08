import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};
const base = 'data/research/2026-10-25-akb-milestones/';

const sources = [
  {
    id: 'AKB15-S552',
    title: 'AKB48 Official Blog：「7月8日」Team K初日票券預約券換票通知',
    url: 'https://ameblo.jp/akihabara48/entry-10014356804.html',
    published_at: '2006-07-05T18:07:08+09:00',
    publication_date_status: 'Direct article JSON-LD datePublished reads 2006-07-05 18:07:08 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'A_contemporary_official_blog_directly_accessed',
    observed_via: 'Direct official notice says the Team K first-day performance is July 8, theater opening time changes to 16:00, and anyone wishing to view the first day must bring a purchase-reservation slip and exchange it for a performance ticket from 16:00. It does not explain how to obtain the slip, ticket availability, lottery/eligibility, capacity, or guaranteed admission.',
    content_sensitivity: 'public_group_schedule_and_access_notice; no player eligibility or successful admission inferred',
    claims: ['AKB15-C541'],
  },
  {
    id: 'AKB15-S553',
    title: 'AKB48 Official Blog：「青春ガールズ公演」初日與劇場座席安排',
    url: 'https://ameblo.jp/akihabara48/entry-10014465169.html',
    published_at: '2006-07-08T18:50:15+09:00',
    publication_date_status: 'Direct article JSON-LD datePublished reads 2006-07-08 18:50:15 JST.',
    retrieved_at: '2026-10-26',
    source_level: 'A_contemporary_official_blog_directly_accessed',
    observed_via: 'Direct official post says July 8 is the first day of Team K 「青春ガールズ」. It describes adding more chair seats and moving the front standing area farther back; the writer states an aim of seating more people and anticipates both positive and negative opinions. It gives no capacity, measured sightline comparison, individual opening cast, or universal audience response. The post advises visitors not to read other fan blogs before attending, as the details are left undisclosed.',
    content_sensitivity: 'public_theater_layout_and_stage_schedule; do not infer capacity, completed attendance, or fan consensus',
    claims: ['AKB15-C542'],
  },
];
const claims = [
  {
    id: 'AKB15-C541',
    claim: 'AKB48官方於2006-07-05 18:07 JST公告Team K新公演初日為7月8日，劇場開門改為16:00；希望觀演者須帶「購入予約券」，並於16:00起換取公演門票。公告沒有說明預約券的取得方式、資格／抽選、餘票數、座位、容納量或一定能入場。',
    source_ids: ['AKB15-S552'],
    event_date: '2006-07-05',
    known_since: '2006-07-05',
    date_precision: 'Direct official notice was published at 18:07:08 JST on July 5 and names July 8 as the first day.',
    verification_status: 'direct contemporary official ticket-exchange notice; complete acquisition and admission rules unknown',
    scope: 'This is a dated advance notice and a required document condition as written. It is not evidence that any particular fan had a slip, could reach the theater, obtained a ticket, or entered.',
  },
  {
    id: 'AKB15-C542',
    claim: 'AKB官方Blog於2006-07-08 18:50 JST把當日稱為Team K「青春ガールズ」公演初日，並說劇場增加椅子席、立見最前排往後移；文章將座席調整的目的說成希望更多觀眾可以坐下，也預期會有正反意見。文章沒有列個人出演名單、實際座席容量、觀眾數或實測視線結果。',
    source_ids: ['AKB15-S553'],
    event_date: '2006-07-08',
    known_since: '2006-07-08',
    date_precision: 'Direct official post was published at 18:50:15 JST on July 8, calls the date 初日, and describes the seating layout change.',
    verification_status: 'direct same-day official opening-day post; intended access change is distinct from measured outcome or individual attendance',
    scope: 'Use only the official design intent and reported layout change. Do not infer capacity, improved view for every seat, negative or positive fan consensus, or a named performer roster from the 16 later recording credits.',
  },
];
const events = [
  {
    id: 'akb-2006-team-k-seishun-girls-first-day-ticket-exchange-notice',
    generation: 2,
    member_ids: [],
    member_names_ja: [],
    event_date: '2006-07-05',
    known_since: '2006-07-05',
    kind: 'official_first_day_ticket_exchange_advance_notice',
    source_ids: ['AKB15-S552'],
    claim_ids: ['AKB15-C541'],
    verification_status: 'direct official advance notice; ticket-reservation-slip acquisition and admission outcome unknown',
    actual_attendance: 'No fan admission or ticket purchase is documented by this notice.',
    playability: 'research_only; time-window and reservation-slip constraints are not connected to player schedules or ticket outcomes',
    scope_note: 'The 16:00 exchange requirement creates a useful work/school/travel constraint in a future story, but exact eligibility, slip acquisition and admission rules remain unknown. A player can opt out or discover the new show later; do not assign an admission probability.',
  },
  {
    id: 'akb-2006-team-k-seishun-girls-opening-day-seat-layout',
    generation: 2,
    member_ids: [],
    member_names_ja: [],
    event_date: '2006-07-08',
    known_since: '2006-07-08',
    kind: 'official_opening_day_notice_and_theater_seating_layout_change',
    source_ids: ['AKB15-S553'],
    claim_ids: ['AKB15-C542'],
    verification_status: 'direct same-day official opening-day post; no individual performer list or measured seating outcome',
    actual_attendance: 'The official post calls July 8 the first day but does not document the full performance completion or individual member attendance.',
    playability: 'research_only; no seating preference, spoiler, ticket, or player-attendance mechanic implemented',
    scope_note: 'The official post reports more chairs and the front standing area set farther back. It states an aim and anticipates mixed opinions; do not transform this into a measured capacity/sightline result or universal audience reaction. It recommends avoiding fan blogs before attendance to preserve surprise; this is advice, not a platform rule.',
  },
];

const pack = Object.fromEntries(['sources.json', 'claims.json', 'events.json'].map((name) => [name, readJson(base + name)]));
pack['sources.json'] = upsert(pack['sources.json'], sources);
pack['claims.json'] = upsert(pack['claims.json'], claims);
pack['events.json'] = upsert(pack['events.json'], events);
for (const [name, rows] of Object.entries(pack)) writeJson(base + name, rows);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = readJson(matrixPath);
const h93 = {
  id: 'H93',
  title: '2006 Team K 「青春ガールズ」 opening notice, ticket-exchange window and seating trade-off',
  year_range: '2006',
  claim_ids: ['AKB15-C541', 'AKB15-C542'],
  research_status: 'Two directly read contemporary AKB official blog posts document the July 8 Team K first-day schedule, a required 「購入予約券」 exchange from 16:00, and a same-day report that more chairs were added while the front standing area moved farther back. The July 5 notice does not state how a slip is acquired or guarantee admission. The July 8 post states an intent to seat more people and anticipates differing opinions, but gives no capacity, measured sightline result, attendee count, full cast, or completed individual attendance. Current official archive lists the stage period and 16 recording members; those names are not promoted to first-day cast.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the July 5 advance ticket-exchange notice distinct from the July 8 official opening-day/seating post. Preserve 16:00 and the required reservation slip exactly as disclosed, while marking slip acquisition, eligibility, lottery, inventory, capacity, and admission outcome unknown. Treat added chairs/front standing relocation as a stated design change and stated intent, not measured benefit or fan consensus. No named member is added because the official opening-day post contains no roster; 16 official recording credits are not first-night attendance. A future optional story may branch by shift/school end, travel, seating preference, spoiler choice, discovering the stage later or skipping; do not infer access or implement a probability. Research-only; no runtime, save, replay or browser change.',
  evidence: [
    base + 'sources.json#AKB15-S552',
    base + 'sources.json#AKB15-S553',
    base + 'claims.json#AKB15-C541',
    base + 'claims.json#AKB15-C542',
    base + 'events.json#akb-2006-team-k-seishun-girls-first-day-ticket-exchange-notice',
    base + 'events.json#akb-2006-team-k-seishun-girls-opening-day-seat-layout',
    'docs/research/akb-2006-team-k-seishun-girls-opening-h93.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. Two direct official posts, two claims, two group-event rows, zero named member topics, and no new member-year rows. First-day roster, ticket acquisition, availability, capacity, attendance and measured sightlines remain unknown.',
};
matrix.rows = upsert(matrix.rows, [h93]);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
};
writeJson(matrixPath, matrix);

const report = [
  '# H93：2006年Team K「青春ガールズ」初日與劇場可及性',
  '',
  '## 研究焦點',
  '',
  'H92記下前一期千秋樂後，這批接著查兩天後的新公演。官方通知留下了很具體的時間條件：初日門票須帶預約券，16:00起換票；初日當晚的官方文章又說椅子席增加、立見前排後移。這可轉成玩家的工作／上學時間與觀演偏好，但不能從中推算抽中率或實際名額。',
  '',
  '## 來源支持的內容',
  '',
  '- AKB官方Blog於2006-07-05 18:07公告，Team K初日定於7月8日，劇場開門改為16:00；觀演者需要帶「購入予約券」，從16:00起換取公演門票。文章未說明預約券取得方式、換票後是否必定入場、是否抽選、可售數量或當日場地容量。[官方換票通知](https://ameblo.jp/akihabara48/entry-10014356804.html)',
  '- AKB官方Blog於2006-07-08 18:50發文稱「本日は初日」，並說劇場加設椅子席、立見最前排往後移。文章把改動目的歸於希望更多觀眾能坐下，並預期有人贊成或反對；這是官方作者對設計意圖和可能反應的描述，不是容量測量或已完成的粉絲調查。[官方初日文章](https://ameblo.jp/akihabara48/entry-10014465169.html)',
  '- 官方初日文章沒有列出演出成員。官方錄音資料中的16人是收錄名單，不能據此填成7月8日初日出演名單。未新增成員年度topic或在籍日期。',
  '- 初日文章建議準備入場的人先不要看其他粉絲Blog，以保留第一次觀看的驚喜。這是當日文章的建議，不能推成官方封鎖資訊、所有人都避開劇透，或外地觀眾可以即時看到同一內容。',
  '',
  '## 玩家故事草稿（未接runtime）',
  '',
  '**輪班者或下班較晚的學生**：你在上班／上課時收到7月8日初日消息，知道公告要求16:00換票及帶預約券。如果你的班表要到17:30才結束，當日行程很可能排不上；你可以不請假、保留旅費，稍後再看這套公演，或直接錯過。遊戲不假設你已有預約券，也不虛構換票成功率。',
  '',
  '**對座位有偏好的觀眾**：官方說椅子席變多、立見前排後移。你可以期待坐下看完整公演，也可能擔心自己喜歡的站立位置變遠；若真的拿到票，再依座位配置決定。文章沒有提供票種對應座位或實測視野，因此故事只觸發偏好，不承諾改善效果。',
  '',
  '**想保留初見驚喜／在外地生活的玩家**：你可以避開粉絲劇透、只讀官方換票資訊；無法到場時可暫時不看現場心得，日後再接觸這套舞台，也可完全不追。沒有預設即時網絡、可達秋葉原或能請假。',
  '',
  '## 成員軸與驗收',
  '',
  '此批只加入兩項團體層次資料，沒有具名首日出演者，所以成員題材與人年維持不變。Team K 2nd stage 官方錄音cast仍與初日出勤分開保存；不要把16人音源名單當成7月8日現場名單。',
  '',
  '新增2來源、2主張、2團體事件；0個成員題材、0個新成員年度。research-only，尚未接入runtime。',
].join('\n');
writeFileSync(resolve(root, 'docs/research/akb-2006-team-k-seishun-girls-opening-h93.md'), report + '\n', 'utf8');

const timelinePath = resolve(root, 'docs/research/akb-2005-2008-timeline.md');
let timeline = readFileSync(timelinePath, 'utf8');
const rows = timeline.split(/\r?\n/);
let changed = false;
if (!timeline.includes('H93-1 research-only')) {
  const index = rows.findIndex((line) => line.includes('H92 research-only'));
  if (index < 0) throw new Error('Could not position H93 after H92 in the early timeline.');
  rows.splice(index + 1, 0, '| 2006-07-05 | AKB官方Blog公告Team K「青春ガールズ」初日票券須於16:00起憑購入予約券換票 | [AKB官方Blog](https://ameblo.jp/akihabara48/entry-10014356804.html) | 預約券來源、抽選資格、餘票和換票後能否入場未知；下班或交通時間可能使玩家無法赴約。H93-1 research-only，見[研究稿](akb-2006-team-k-seishun-girls-opening-h93.md) |');
  changed = true;
}
const current = rows.join(timeline.includes('\r\n') ? '\r\n' : '\n');
if (!current.includes('H93-2 research-only')) {
  const currentRows = current.split(/\r?\n/);
  const index = currentRows.findIndex((line) => line.includes('H93-1 research-only'));
  currentRows.splice(index + 1, 0, '| 2006-07-08 | AKB官方Blog稱Team K「青春ガールズ」公演為當日初日，並記劇場增加椅子席、立見前排後移 | [AKB官方Blog](https://ameblo.jp/akihabara48/entry-10014465169.html) | 官方說明其座席意圖並預期有不同意見；沒有容量、實測視野、完整出演名單或逐人出勤資料。H93-2 research-only，見[研究稿](akb-2006-team-k-seishun-girls-opening-h93.md) |');
  timeline = currentRows.join(timeline.includes('\r\n') ? '\r\n' : '\n');
  changed = true;
}
if (changed) writeFileSync(timelinePath, timeline, 'utf8');

console.log(JSON.stringify({
  batch: 'H93 research-only',
  sources_added: 2,
  claims_added: 2,
  group_events_added: 2,
  member_topics_added: 0,
  new_member_years: 0,
  runtime_changed: false,
}, null, 2));
