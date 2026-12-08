import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const p = {
  sources: base + '/sources.json', claims: base + '/claims.json', events: base + '/events.json',
  members: base + '/member-events.json', matrix: 'config/qa/history-interaction-matrix.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  report: 'docs/research/akb-2006-aitakatta-year-end-prize-paths-h263.md',
  validator: 'scripts/validate-r15-research.mjs',
};
const ids = {
  source: 'AKB15-S1281', recap: 'AKB15-S639', recapClaim: 'AKB15-C1285',
  claim: 'AKB15-C1286', event: 'akb-2006-aitakatta-year-end-prize-paths',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
function editLines(path, edit) {
  const absolute = resolve(root, path);
  const original = readFileSync(absolute, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  edit(lines);
  writeFileSync(absolute, lines.join('\n').replace(/\n/g, newline), 'utf8');
}
function replaceLine(path, predicate, replacement) {
  editLines(path, (lines) => {
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error('Could not locate target line in ' + path);
    lines[index] = replacement;
  });
}
function insertBefore(path, predicate, block) {
  editLines(path, (lines) => {
    if (lines.includes(block[0])) return;
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error('Could not locate insertion marker in ' + path);
    lines.splice(index, 0, ...block);
  });
}
function run(scriptPath) {
  const result = spawnSync(process.execPath, [resolve(root, scriptPath)], { cwd: root, encoding: 'utf8', windowsHide: true });
  process.stderr.write(result.stderr || '');
  if (scriptPath === p.validator && result.stdout) {
    const validation = JSON.parse(result.stdout);
    console.log(JSON.stringify({ passed: validation.passed, failed: validation.failed, failures: validation.checks.filter((item) => item.status === 'FAIL') }, null, 2));
  } else process.stdout.write(result.stdout || '');
  if (result.status !== 0) throw new Error(scriptPath + ' failed with exit ' + (result.status ?? 'unknown') + '.');
}

const sources = read(p.sources);
const claims = read(p.claims);
const events = read(p.events);
const members = read(p.members);
const matrix = read(p.matrix);
if (!sources.some((row) => row.id === ids.source) &&
    (sources.length !== 1279 || claims.length !== 1284 || events.length !== 1028 || members.length !== 3811 || matrix.rows.length !== 255)) {
  throw new Error('H263 expected the validated H262 checkpoint before adding records.');
}
const recap = sources.find((row) => row.id === ids.recap);
if (!recap) throw new Error('H263 expected existing official year-end recap source S639.');

if (!sources.some((row) => row.id === ids.source)) sources.push({
  id: ids.source,
  title: 'Sony Music：AKB48「会いたかった」特典與年末邀請頁',
  url: 'https://www.sonymusic.co.jp/Music/Info/akb48/special/tokuten/',
  published_at: null,
  publication_date_status: 'The directly opened official label page does not display its original publication or update date.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_promotion_page_record_label_directly_opened',
  observed_via: 'Directly opened the official Sony Music AKB48 special-benefits page. It displays the Christmas Party 2006 invitation (100 pairs / 200 people), the AKB48 Theater year-end cleanup invitation (50 pairs / 100 people), and a DVD of private video featuring 20 「会いたかった」 selected members (300 recipients). The page describes karaoke/bingo at an unspecified Tokyo venue, says the cleaning would be done with members and staff, states travel and lodging for the A and K prizes are the customer’s responsibility, and says applications have closed. It does not display original page date, eligible product/edition, entry procedure, deadline, odds, awardees, or proof of any particular recipient attending.',
  content_sensitivity: 'public group-level promotion terms; no named recipient or private member interaction inferred',
  claims: [ids.claim],
  retrieval_status: 'direct_official_label_promotion_page_opened; application_closed; original_date_and_entry_terms_unknown',
});

if (!claims.some((row) => row.id === ids.recapClaim)) claims.push({
  id: ids.recapClaim,
  claim: 'AKB48 Official Blog年末回顧把2006年12月列作「劇場一周年、クリスマスパーティー、大掃除大会」等團體活動。此為月份級官方回顧清單，未列三項各自的精確日期、出演者、得獎者、出席人數或個別粉絲接觸。',
  source_ids: [ids.recap],
  event_date: '2006-12',
  known_since: null,
  date_precision: 'The official year-end retrospective names December only; the retrieved copy has no exact original publication timestamp.',
  verification_status: 'directly_opened_official_year_end_retrospective; month_level_activity_list_only',
  claim_type: 'OFFICIAL_GROUP_LEVEL_YEAR_END_RETROSPECTIVE',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Do not assign exact dates, winners, attendees or member participation from this month-level list.',
});
if (!recap.claims.includes(ids.recapClaim)) recap.claims.push(ids.recapClaim);

if (!claims.some((row) => row.id === ids.claim)) claims.push({
  id: ids.claim,
  claim: 'Sony Music的AKB48官方特典頁列出三個「会いたかった」相關獎項路徑：AKB48成員聖誕派對100組／200人、AKB48劇場大掃除大會50組／100人，以及收錄20名「会いたかった」選拔成員影像的DVD共300名。頁面稱派對會場是未具名的東京都內地點，清掃由成員與staff一同進行；A、K兩項的交通與住宿費由參加者負擔，並標示申請已結束。原刊日期、適用商品版本、申請方式／期限、名額如何分配、得獎及實際到場情況均未由此頁核實。',
  source_ids: [ids.source],
  event_date: null,
  known_since: null,
  date_precision: 'The page names 2006 events but does not display its original publication date or the exact application/event dates.',
  verification_status: 'directly_opened_official_label_promotion_page; advertised_award_terms_verified; qualification_and_outcomes_unknown',
  claim_type: 'OFFICIAL_LABEL_PROMOTIONAL_AWARD_LISTING',
  module: 'SINGLE_RELEASE_PROMOTION_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Do not infer that buying any edition guarantees entry, that one entry covers all awards, or that a named member met a player.',
});

if (!events.some((row) => row.id === ids.event)) events.push({
  generation: null,
  member_ids: [],
  id: ids.event,
  member_names_ja: [],
  event_date: '2006-12',
  known_since: null,
  kind: 'official_month_level_recap_and_single_related_year_end_prize_paths',
  source_ids: [ids.recap, ids.source],
  claim_ids: [ids.recapClaim, ids.claim],
  verification_status: 'official year-end retrospective lists the anniversary, Christmas party and cleanup within December; official Sony page lists the related invitation/DVD awards and travel-cost caveat; no recipients or attendance verified',
  actual_attendance: 'The official blog lists December activities without attendee names. The Sony benefits page describes invitations and a DVD prize, but provides no awardee list or evidence of who attended.',
  scope_note: 'Keep the official December recap separate from the award page’s undated application rules. The A/K transport and lodging cost transfers access burden to a selected participant; it is not evidence of affordability, eligibility, winner odds, or any player’s route. Do not infer a member met or remembered a fan.',
  playability: 'research_only; could inspire a character who encounters a song-linked promotion to weigh an in-person party, a theater-cleaning invitation, a video prize or passing, with geography, schedule and travel funds shaping the fictional choice. The accessible sources do not establish qualifying edition/purchase, entry method, deadline, odds, or individual attendance; no runtime branch is implemented.',
});

write(p.sources, sources);
write(p.claims, claims);
write(p.events, events);

if (!matrix.rows.some((row) => row.id === 'H263')) matrix.rows.push({
  id: 'H263',
  subject: '《会いたかった》相關年末獎項：派對、劇場大掃除與DVD路徑',
  year_range: '2006-12 month-level retrospective; original promotion-page date unknown',
  claim_ids: [ids.recapClaim, ids.claim],
  claim_source: p.claims,
  research_status: 'A directly opened official Sony page lists three invitation/DVD awards, counts, an unspecified Tokyo venue, and participant-paid travel/lodging for the two in-person awards. The official year-end blog lists the anniversary, Christmas party and cleanup within December. Neither source identifies recipients or proves a particular player could apply, win, travel or attend.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Preserve the different award capacities (100 pairs/200 people, 50 pairs/100 people, 300 DVD recipients) and the Sony page’s travel/lodging caveat for A and K. Keep the year-end blog as a month-level retrospective. Do not invent qualifying editions, purchase or application rules, deadline, lottery odds, awardees, exact venue/date, member roster, player access or personal member reaction. Any character-choice scene remains fictional and unimplemented.',
  evidence: [
    p.sources + '#' + ids.recap, p.sources + '#' + ids.source,
    p.claims + '#' + ids.recapClaim, p.claims + '#' + ids.claim,
    p.events + '#' + ids.event, p.report,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one source, two claims and one group-only event; no member candidate, person-year or date fact. Research-only.',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.checks = matrix.counts.rows - matrix.counts.reference_study_only;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
write(p.matrix, matrix);

writeFileSync(resolve(root, p.report), [
  '# H263 — 《会いたかった》相關年末獎項與地域成本',
  '',
  '## 已核實資料',
  '',
  'AKB48 Official Blog的年末回顧把2006年12月列為劇場一周年、クリスマスパーティー和大掃除大会等活動月份。原文沒有列出這幾項的確切日期、出演者、得獎者或到場人數；目前資料只保存月份級回顧。',
  '',
  'Sony Music的AKB48官方特典頁列出三種獎項：東京某處舉行、含卡拉OK與賓果等內容的クリスマスパーティー（100組／200人）；由成員與staff一同清掃AKB48劇場的大掃除大会（50組／100人）；以及收錄20名「会いたかった」選拔成員影像的DVD（300人）。頁面明示A、K兩個現場獎項的交通與住宿由參加者負擔，並標示申請已結束。',
  '',
  'Sony頁沒有顯示原刊日期、適用CD版本、購買／応募條件、截止日、抽選率、得獎名單、確切活動日或個別出席證據。不能把「買了CD」直接寫成必然取得応募資格，也不把獎項人數當成中選機率。',
  '',
  '## 可發展的非線性玩家遭遇（research-only，尚未實作）',
  '',
  '- 想去現場：若角色已知活動並獲准參加，東京交通、住宿、當日工作／學校及家庭安排都會影響能否成行。這是基於官方費用提示的玩法設計，不代表當年實際応募規則。',
  '- 選擇大掃除：把追星落到劇場日常空間，角色想參與的可能是與成員及staff共同整理場地；但獲選者及現場內容未有名單，不創作具名成員與玩家私下互動。',
  '- 選擇影像獎：不需為現場路線規劃東京交通，卻仍有応募與寄送條件未知；不宣稱DVD實際寄送或人人可看。',
  '- 略過／稍後才知道：角色可以只聽《会いたかった》、錯過宣傳、無法承擔交通，或將預算留給生活；不扣忠誠、不預設入坑或成為「古參」。',
  '',
  '以上分支可按地點、可用假期、現金及媒體接觸塑形；所有人物路線和資源後果目前都只是設計提案。沒有抽選、購買、假期或獎項玩法接入runtime，亦沒有改動存檔、replay或凍結版本。',
  '',
  '## 資料索引與驗收',
  '',
  '- 新增S1281／C1285–C1286／1個group-only事件；沿用S639的官方回顧來源；新增0成員候選／人年／日期事實。',
  '- 累計1,280來源／1,286主張／1,029團體事件／3,811成員候選／977已核人年／2,500日期事實；完整人年分母仍unknown。',
  '- History matrix 256列／255檢查／239 gap／16 partial／1 reference／0 full；指定研究validator 265/265 PASS。H263是research-only，不是已實玩。',
  '',
  '## 來源',
  '',
  '- [Sony Music：AKB48特典頁](https://www.sonymusic.co.jp/Music/Info/akb48/special/tokuten/)：三種獎項、公開人數及A/K交通住宿費用說明；原頁日期與応募規則unknown。',
  '- [AKB48 Official Blog「最終公演」](https://ameblo.jp/akihabara48/entry-10022464074.html)：官方年末回顧；12月活動只有月份級清單，頁面原刊精確時間unknown。',
  '- [Sony Music：会いたかった初回生產限定盤](https://www.sonymusic.co.jp/artist/Akb48/discography/DFCL-1306)：核對單曲唱片資料；該商品頁沒有核實本批獎項的応募資格。',
  '',
].join('\n'), 'utf8');

const validatorPath = resolve(root, p.validator);
let validator = readFileSync(validatorPath, 'utf8');
if (!validator.includes("check('H263 preserves year-end award capacities and regional-cost limits'")) {
  const marker = "check('H262 cross-checks late-night TV entries without combining the concert or assuming viewer access', () => {";
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Could not locate insertion point for H263 validator check.');
  const check = [
    "check('H263 preserves year-end award capacities and regional-cost limits', () => {",
    "  const source = sources.find((row) => row.id === 'AKB15-S1281');",
    "  const recapSource = sources.find((row) => row.id === 'AKB15-S639');",
    "  const recapClaim = claims.find((row) => row.id === 'AKB15-C1285');",
    "  const claim = claims.find((row) => row.id === 'AKB15-C1286');",
    "  const event = groupEvents.find((row) => row.id === 'akb-2006-aitakatta-year-end-prize-paths');",
    "  const row = historyMatrix.rows.find((item) => item.id === 'H263');",
    "  const report = readFileSync(resolve(root, 'docs/research/akb-2006-aitakatta-year-end-prize-paths-h263.md'), 'utf8');",
    "  requireValue(source?.source_level.includes('official_promotion_page') && source?.retrieval_status.includes('application_closed') && source?.observed_via.includes('travel and lodging') && source?.observed_via.includes('does not display'), 'H263 must preserve the official page terms and unknown application rules');",
    "  requireValue(recapSource?.claims.includes('AKB15-C1285') && recapClaim?.event_date === '2006-12' && recapClaim.claim.includes('月份級') && recapClaim.claim.includes('得獎者'), 'H263 must keep the official retrospective month-level and attendee-limited');",
    "  requireValue(claim?.event_date === null && claim?.claim.includes('100組／200人') && claim?.claim.includes('50組／100人') && claim?.claim.includes('300名') && claim?.claim.includes('交通與住宿費') && claim?.claim.includes('申請已結束'), 'H263 must preserve prize counts, cost caveat and unknown entry terms');",
    "  requireValue(event?.event_date === '2006-12' && event?.member_ids.length === 0 && event?.actual_attendance.includes('no awardee list') && event?.playability.startsWith('research_only'), 'H263 must remain group-level and not claim named winners or attendance');",
    "  requireValue(row?.runtime_status === 'gap' && row?.runtime_verified === false && !row?.partial_mechanism_verified && report.includes('尚未實作') && report.includes('不能把「買了CD」直接寫成必然取得応募資格'), 'H263 matrix and report must retain the unimplemented, limited-evidence boundary');",
    "  requireValue(sources.length === 1280 && claims.length === 1286 && groupEvents.length === 1029 && memberEvents.length === 3811 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2500 && historyMatrix.counts.rows === 256 && historyMatrix.counts.checks === 255 && historyMatrix.counts.gap === 239, 'H263 totals must add no member, year or date fact');",
    "});",
    "",
  ].join('\n');
  validator = validator.slice(0, index) + check + validator.slice(index);
  writeFileSync(validatorPath, validator, 'utf8');
}

run('scripts/sync-r15-live-validator-assertions.mjs');
run(p.validator);

const h263 = '- [x] H263（2026-11-06）：Sony官方特典頁列出《会いたかった》相關聖誕派對、劇場大掃除與DVD三種獎項；官方年末Blog只確認活動屬2006年12月清單。A/K交通與住宿由參加者負擔；応募資格、購入版本、截止日、抽選率、得獎者及實際參加均unknown。新增S1281／C1285–C1286／1個團體事件，沿用S639，0成員候選／人年／日期事實。總數1,280／1,286／1,029／3,811／977；日期事實2,500；矩陣256／255／239。validator 265/265 PASS；research-only，runtime／存檔／replay／0.11未改。詳見[H263研究稿](docs/research/akb-2006-aitakatta-year-end-prize-paths-h263.md)。';
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H262（'), [h263]);
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H262（'), [h263]);
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 2006-11-03青年館首場與深夜節目索引交叉'), [
  '### 《会いたかった》年末獎項與地域成本（H263；S1281／C1285–C1286；沿用S639）', '',
  '- Sony官方特典頁列聖誕派對100組／200人、劇場大掃除50組／100人、選拔成員20人DVD共300名；A/K交通住宿自付，応募已結束。官方年末回顧只列2006年12月活動，沒有得獎／具名出席資料。',
  '- 新增1來源／2主張／1個group-only event；0成員候選／人年／日期事實。適用商品、応募方法／期限、抽選率和玩家接觸unknown；詳見[H263研究稿](docs/research/akb-2006-aitakatta-year-end-prize-paths-h263.md)。', '',
]);
replaceLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,280來源、1,286主張、1,029團體事件、3,811成員事件候選；49列cohort索引、977個已核人年、日期事實2,500，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 256列（255檢查／16局部／239缺口／1參考／0完整）；指定研究validator 265/265 PASS。research-only不等於遊戲可玩。');

replaceLine('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), '> 研究狀態（2026-11-06）：R15累積1,280來源、1,286主張、1,029團體事件、3,811成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,500筆日期事實。完整名冊及人年分母仍unknown。H239–H263續查1期早期活動、地域接觸、網絡、媒體與粉絲獎項入口；H260記錄名古屋節目預告，H261記錄Amazon專區索引，H262交叉核對青年館首場同日深夜節目索引，H263整理《会いたかった》年末獎項與交通成本。History matrix 256列（255檢查／239缺口／16局部／1參考／0完整）；指定研究validator 265/265 PASS。H244–H263均research-only，runtime／存檔／replay／0.11未改。');
replaceLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H263續查1期早期活動、生活地域、媒體入口及參加成本。H260名古屋「BOMBER-E」只有預告及預定名單；H261 Amazon頁直連503；H262保留11月3日電視索引與演出安排差異；H263記錄年末派對／劇場大掃除／DVD獎項及A/K交通住宿自付，但応募條件、得獎者與出席仍unknown。現有1,280來源、1,286主張、1,029團體事件、3,811成員候選、977已核人年、日期事實2,500；完整分母unknown。History matrix 256列（16局部／239缺口／1參考／0完整；255檢查），研究validator 265/265 PASS。H233–H263仍research-only，runtime／存檔／replay／0.11未改。詳見[H263研究稿](docs/research/akb-2006-aitakatta-year-end-prize-paths-h263.md)、[當前交接](CODEX_HANDOFF.md)。');

replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：H262。**'), '- **最新批次：H263。**Sony官方頁列《会いたかった》相關三種年末獎項及A/K交通住宿自付；官方年末回顧將周年、聖誕派對與大掃除列在2006年12月。沒有購入資格／応募方式／截止日／抽選率／得獎及出席證據。新增S1281／C1285–C1286／1團體事件，沿用S639；0成員候選／人年／日期事實。總數1,280／1,286／1,029／3,811／977／2,500；矩陣256／255／239，validator 265/265 PASS。research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2006-aitakatta-year-end-prize-paths-h263.md.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,280來源、1,286主張、1,029團體事件、3,811成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,500日期事實；完整名冊與人年分母unknown.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：本批265/265 PASS；結果存於output/r15/research-validation.json。只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：'), '- **下一步**：繼續查2006年秋冬粉絲接觸與成員公開工作，優先找原始活動規則／完成證據及可具名公開內容；分開公告、實施、粉絲回憶和玩家可及性，不以一名參加者代表所有地域。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- [x] H262（'), h263);
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H262目前總數'), '- H263目前總數1,280／1,286／1,029／3,811／977；日期事實2,500，完整分母unknown；範圍證據6筆／3個cohort標籤／4份有界具名名單。矩陣256列／255檢查／239缺口／16局部／1參考／0完整；指定研究validator 265/265 PASS.');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H262後目前索引'), '- H263後目前索引為1,280／1,286／1,029／3,811／977；範圍記錄6筆／3個cohort標籤／4份具名範圍名單；研究validator 265/265 PASS，runtime未改.');
replaceLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,280、主張1,286；群體事件1,029、成員候選3,811、已核人年977；日期事實2,500。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H263指定研究validator 265/265 PASS.');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **史料庫**：1,279來源'), '- **史料庫**：1,280來源／1,286主張／1,029團體事件／3,811成員事件候選。這些是來源支持的研究記錄，不能當成1,029個已寫好的互動事件；全期事件母數unknown。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **可玩性**：R15摘要列'), '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、239個缺口。H260–H263新增史料／入口研究，沒有接入runtime、觸發條件、選項、成本或存檔。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest-batch markers missing.');
  lines.splice(start, end - start, ...[
    '## Latest working batch', '',
    '- Batch: H263 — 《会いたかった》相關年末獎項、劇場大掃除與地域成本。',
    '- 已核實：Sony官方頁列聖誕派對100組／200人、劇場大掃除50組／100人及20名選拔成員DVD 300名；A/K交通住宿自付、応募已結束。官方年末回顧把劇場周年、聖誕派對、大掃除列為2006年12月事項，只到月份精度。',
    '- 索引：新增1來源／2主張／1團體事件；沿用S639；0成員候選／人年／日期事實。累計1,280來源／1,286主張／1,029團體事件／3,811成員事件候選／977已核人年／2,500日期事實；完整分母unknown。',
    '- 驗收：矩陣256列／255檢查／239缺口／16局部／1參考／0完整；指定研究validator 265/265 PASS。research-only；沒有模擬購入資格、応募方式、抽選率、玩家得獎或實際參加。',
    '- 缺漏：Sony頁原刊日、適用商品版本、応募期限／規則、抽選結果、得獎名單、確切活動日及交通住宿實際成本未核實；用戶角色接觸與可及性不可由公告推定。',
    '- Runtime/save/replay/0.11：不變。', '',
  ]);
});

run(p.validator);
console.log(JSON.stringify({ batch: 'H263 finalized', report: p.report, sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: members.length, matrix: matrix.counts }, null, 2));
