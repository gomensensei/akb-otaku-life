import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const writeJson = (p, value) => write(p, `${JSON.stringify(value, null, 2)}\n`);

const sources = json(`${base}/sources.json`);
const claims = json(`${base}/claims.json`);
const events = json(`${base}/events.json`);
const memberEvents = json(`${base}/member-events.json`);
const matrix = json('config/qa/history-interaction-matrix.json');
const actual = { sources: sources.length, claims: claims.length, events: events.length, members: memberEvents.length, rows: matrix.rows.length, checks: matrix.counts.checks, gaps: matrix.counts.gap };
const expected = { sources: 1221, claims: 1215, events: 990, members: 3684, rows: 226, checks: 225, gaps: 209 };
if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Unexpected H226 base: ${JSON.stringify(actual)}`);

const ids = ['AKB15-C1216', 'AKB15-C1217', 'akb-2007-chocolove-second-life-house-access', 'H226'];
if ([...claims, ...events, ...matrix.rows].some((row) => ids.includes(row.id))) throw new Error('H226 ID collision; inspect before applying.');
const official = events.find((row) => row.id === 'akb-women-only-theater-performance-2007-06-03');
const source = sources.find((row) => row.id === 'AKB15-S25');
if (!official || !source || source.published_at !== '2007-06-04') throw new Error('Expected dated official women-only report is missing.');

const recovery = 'output/recovery/pre-h226-2026-11-03';
if (existsSync(resolve(root, recovery))) throw new Error(`Recovery snapshot already exists: ${recovery}`);
const paths = [
  `${base}/claims.json`, `${base}/events.json`, `${base}/sources.json`, 'config/qa/history-interaction-matrix.json',
  'scripts/validate-r15-research.mjs', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md',
  'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json', 'output/r15/research-validation.json',
];
for (const p of paths) {
  const dest = resolve(root, recovery, p);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(resolve(root, p), dest);
}

const c1216 = {
  id: 'AKB15-C1216',
  claim: 'AKB48官方Blog於2007-06-04回顧前一日首次女性限定公演：文中稱活動執行委員似已事先派發螢光棒與mix指引，並轉述演後問卷有不少首次觀劇或觀看公演未滿十次者；樣本數與問卷分母未載。文章另記演後與Chocoloveハイタッチ。以上是官方作者對該場的回顧，不代表全體女性粉絲或每名觀眾的經歷。',
  source_ids: ['AKB15-S25', 'AKB15-S01'],
  event_date: '2007-06-03',
  known_since: '2007-06-04',
  date_precision: 'The official post dated June 4 calls the women-only performance yesterday. Survey denominator, exact newcomer count and individual adherence to the fan-organizer guidance are not stated.',
  verification_status: 'dated_contemporaneous_official_post_event_report; survey_summary_is_attributed_and_denominator_unknown',
  scope: 'Attribute the newcomer description to the official post-event survey summary; do not infer population prevalence, admission eligibility, a complete cast, or that every attendee received or followed the penlight/mix guidance. No individual member topic is added.',
};
const c1217 = {
  id: 'AKB15-C1217',
  claim: '同一篇2007-06-04的AKB48官方Blog稱Second Life內的Chocolove house當日正午開放，註冊及使用免費，並提醒圖像硬體規格可能令部分電腦無法啟動。作者稱「公演の様子」可在該處欣賞，但沒有明確指出所指是哪一場、是否直播或存檔，也沒有觀眾人數或海外可及性資料。',
  source_ids: ['AKB15-S25'],
  event_date: '2007-06-04',
  known_since: '2007-06-04',
  date_precision: 'The dated post says the Chocolove House opened at noon that day; it does not establish which performance the page showed or whether content was live, recorded, complete or actually viewed by any player.',
  verification_status: 'dated_official_access_instructions; performance_correspondence_and_actual_viewership_unknown',
  scope: 'Preserve the official free registration/use claim and graphics-hardware caveat as period-specific instructions. Do not call this a confirmed livestream, archive, full-show replay or universally accessible route; do not infer actual use or geographic reach.',
};
claims.push(c1216, c1217);
source.claims.push('The dated official post reports an organizer-prepared penlight/mix guide, an attributed survey summary with many first-time or under-ten-show respondents but no denominator, and a Chocolove House Second Life access notice; exact performance correspondence, stream/archive format and individual access remain unknown.');

const virtualEvent = {
  id: 'akb-2007-chocolove-second-life-house-access',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-06-04',
  known_since: '2007-06-04',
  kind: 'official_second_life_chocolove_house_access_notice',
  source_ids: ['AKB15-S25'],
  claim_ids: ['AKB15-C1217'],
  verification_status: 'A dated contemporaneous official post gives a noon opening and free registration/use instructions, while naming a graphics-hardware caveat; the displayed performance and actual player views are unknown.',
  actual_attendance: 'No viewer count, individual use, geographic reach or successful device access is established.',
  playability: 'research_only; future fiction may offer an optional virtual-world route, a compatible-device barrier, a failed connection, later secondhand discovery, or no contact. The historical page does not establish livestream or archive mechanics; nothing is implemented or playtested.',
  scope_note: 'Do not merge the digital notice with the June 3 women-only performance as if it were a confirmed live broadcast of that show. The official phrase about enjoying the performance does not identify the program, format, length or audience.',
  related_event_ids: ['akb-women-only-theater-performance-2007-06-03'],
};
events.push(virtualEvent);
official.source_ids = [...new Set([...(official.source_ids ?? []), 'AKB15-S25'])];
official.claim_ids = [...new Set([...(official.claim_ids ?? []), 'AKB15-C1216'])];
official.verification_status = 'Official chronology and the dated June 4 post-event blog record the June 3 women-only performance. The post attributes fan-organizer call/mix guidance and a newcomer-heavy survey impression to that event, without a denominator or individual attendee outcomes.';
official.scope_note = 'Keep the survey summary attributed, denominator unknown, and guidance distinct from each attendee’s behavior. The blog gives no named stage roster or population-wide fan profile; see H226.';

matrix.rows.push({
  id: 'H226',
  subject: '女性限定公演的初觀眾與應援指引，以及Second Life虛擬入口',
  year_range: '2007',
  claim_ids: ['AKB15-C1216', 'AKB15-C1217'],
  claim_source: `${base}/claims.json`,
  research_status: 'Directly opened a June 4, 2007 official post-event report for the June 3 women-only performance and its separate Second Life access notice. The newcomer survey summary has no denominator; the virtual-world content is not identified as a specific live stream or archive.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the official survey wording attributed, without a denominator or generalized newcomer rate. Treat organizer-prepared call/mix guidance as a reported event detail, not universal attendee behavior. Separate June 3 theater access from the June 4 virtual-world notice; preserve the free-registration wording and graphics-hardware caveat while leaving performance correspondence, format, audience, geographic access, and player use unknown. Research only; runtime/save/replay unchanged.',
  evidence: [
    `${base}/sources.json#AKB15-S25`, `${base}/sources.json#AKB15-S01`,
    `${base}/claims.json#AKB15-C1216`, `${base}/claims.json#AKB15-C1217`,
    `${base}/events.json#akb-women-only-theater-performance-2007-06-03`,
    `${base}/events.json#akb-2007-chocolove-second-life-house-access`,
    'docs/research/akb-2007-women-only-show-fan-guide-second-life-h226.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds two claims and one separate virtual-access group-event row, and enriches the existing women-only event; no new source, member topic or member-year.',
});
matrix.date = '2026-11-03';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;

const report = `# H226｜女性限定公演的初觀眾與Second Life虛擬入口\n\n**查核日：2026-11-03｜歷史資料截止：2026-10-23｜狀態：research-only**\n\n## 2007-06-03：第一次女性限定公演\n\nAKB48官方Blog於6月4日回顧前一天舉行的女性限定公演，並稱這是首次嘗試。文中提到活動執行委員預先派發螢光棒及mix指引；官方作者也轉述演後問卷有不少未看過十場公演或首次觀劇的女性。這是沒有列出問卷分母的官方事後摘要，不能換算成新客比例，也不能推成每位觀眾都收到或跟從指引。文章記錄演後與Chocoloveハイタッチ，但沒有列出完整演出成員名單或個人到場結果。\n\n## 6月4日：Second Life入口\n\n同一篇官方Blog稱Second Life內的「Chocolove house」於當日正午開放，註冊及使用免費，並提示顯示卡規格可能令部分電腦無法啟動。它只以「公演の様子」描述可在虛擬場景欣賞的內容，沒有交代所指是哪場演出、屬直播還是錄影、有否完整節目、實際觀眾數或海外可及性。故此把它記為一則當年數位入口與設備門檻公告，不標示成已證實的女性限定公演直播或存檔。\n\n## 粉絲人生的分支草稿（未實裝）\n\n- 當時住在劇場附近、能安排日間時間的人物，可以考慮現場女性限定公演；但入場資格、申請結果、個人行程及完整cast都不能由本資料推定。\n- 遠方學生或輪班者可能先看到當天網頁公告，嘗試在家登入虛擬場景，也可能遇到設備不相容、網路失敗、沒有興趣，或日後才從朋友口中聽到；上述均為原創玩家分支，不是已知歷史觀眾統計。\n- 玩家亦可只記得應援指引或問卷引起的「原來有人第一次進場」印象，不必立即成為粉絲、消費或參加每場活動。\n\n未有可支持的中選率、女性入場政策細節、完整cast、Second Life瀏覽量、展示內容格式或玩家裝置可用率。本稿只有來源摘要與玩法構想，未接入runtime，亦未做實玩驗收。\n\n## 數據與驗收\n\n新增C1216–C1217，新增一筆Second Life數位入口群體事件並補強既有女性限定公演事件；新增來源0、成員候選0、人年0。累計1221來源／1217主張／991群體事件／3684成員候選／944已核人年，人年完整分母unknown。History matrix 227列（226項檢查／210缺口／16局部／1參考／0完整）。全部research-only；runtime／存檔／replay／0.11凍結不變。\n\n## 來源\n\n- [AKB48 Official Blog：「昨日の女性限定公演を終えて」](https://ameblo.jp/akihabara48/entry-10035649869.html)\n- [AKB48官方Chronicle：女性限定公演／Chocolove活動紀錄](https://www.akb48.co.jp/about/chronicle/index.php?year=2009)（既有S01，作日期及活動脈絡交叉索引；不延伸成完整cast）\n`;

const validatorPath = 'scripts/validate-r15-research.mjs';
let validator = read(validatorPath);
validator = validator.replaceAll('historyMatrix.counts.rows === 226 && historyMatrix.counts.checks === 225 && historyMatrix.counts.gap === 209', 'historyMatrix.counts.rows === 227 && historyMatrix.counts.checks === 226 && historyMatrix.counts.gap === 210');
validator = validator.replaceAll('sources.length === 1221 && claims.length === 1215 && groupEvents.length === 990', 'sources.length === 1221 && claims.length === 1217 && groupEvents.length === 991');
const anchor = "check('H225 second-day shuffle stays scheduled-vs-observed, single-attendee and research-only', () => {";
if (!validator.includes(anchor)) throw new Error('H225 validator insertion point missing.');
const check = `check('H226 women-only survey, fan guidance and Second Life access remain attributed and separate', () => {\n  const row = historyMatrix.rows.find((entry) => entry.id === 'H226');\n  const official = groupEvents.find((entry) => entry.id === 'akb-women-only-theater-performance-2007-06-03');\n  const virtual = groupEvents.find((entry) => entry.id === 'akb-2007-chocolove-second-life-house-access');\n  const s25 = sources.find((entry) => entry.id === 'AKB15-S25');\n  const c1216 = claims.find((entry) => entry.id === 'AKB15-C1216');\n  const c1217 = claims.find((entry) => entry.id === 'AKB15-C1217');\n  const report = readFileSync(resolve(root, 'docs/research/akb-2007-women-only-show-fan-guide-second-life-h226.md'), 'utf8');\n  requireValue(row?.claim_ids.join('|') === 'AKB15-C1216|AKB15-C1217' && row.runtime_status === 'gap' && row.runtime_verified === false && !row.partial_mechanism_verified, 'H226 must remain a research-only matrix gap');\n  requireValue(s25?.published_at === '2007-06-04' && s25.url.includes('entry-10035649869') && c1216?.event_date === '2007-06-03' && c1216.known_since === '2007-06-04' && c1216.claim.includes('分母未載'), 'H226 must date the women-only event and retain the attributed survey denominator gap');\n  requireValue(official?.claim_ids.includes('AKB15-C1216') && c1217?.event_date === '2007-06-04' && c1217.claim.includes('正午') && c1217.scope.includes('livestream'), 'H226 must connect the official event and keep Second Life timing distinct from format claims');\n  requireValue(virtual?.member_ids.length === 0 && virtual.playability.startsWith('research_only') && virtual.scope_note.includes('live broadcast'), 'H226 virtual access must not invent a member cast or livestream');\n  requireValue(sources.length === 1221 && claims.length === 1217 && groupEvents.length === 991 && memberEvents.length === 3684 && historyMatrix.counts.rows === 227 && historyMatrix.counts.checks === 226 && historyMatrix.counts.gap === 210, 'H226 totals must add two claims and one group event without adding member rows');\n  requireValue(report.includes('沒有列出問卷分母') && report.includes('不是已知歷史觀眾統計') && report.includes('未接入runtime') && report.includes('research-only'), 'H226 report must preserve uncertainty and implementation limits');\n});\n\n`;
validator = validator.replace(anchor, `${check}${anchor}`);

writeJson(`${base}/sources.json`, sources);
writeJson(`${base}/claims.json`, claims);
writeJson(`${base}/events.json`, events);
writeJson('config/qa/history-interaction-matrix.json', matrix);
write(validatorPath, validator);
write('docs/research/akb-2007-women-only-show-fan-guide-second-life-h226.md', report);
console.log('H226 applied: +2 claims, +1 group event, 0 sources/member rows/member-years; runtime unchanged.');
