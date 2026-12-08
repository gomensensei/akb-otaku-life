import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
function appendUnique(rows, row) {
  const existing = rows.find((entry) => entry.id === row.id);
  if (!existing) rows.push(row);
}

const sourcesPath = 'data/research/2026-10-25-akb-milestones/sources.json';
const claimsPath = 'data/research/2026-10-25-akb-milestones/claims.json';
const eventsPath = 'data/research/2026-10-25-akb-milestones/events.json';
const sources = readJson(sourcesPath);
const claims = readJson(claimsPath);
const events = readJson(eventsPath);

appendUnique(sources, {
  id: 'AKB15-S1268',
  title: 'Real Sound 2021 retrospective: AKB48 early cohort and the four who did not reach opening day',
  url: 'https://realsound.jp/2021/06/post-801282.html',
  published_at: '2021-06-26T10:00:00+09:00',
  publication_date_status: 'The article page displays 2021-06-26 at 10:00.',
  retrieved_at: '2026-11-06',
  source_level: 'B_media_history_retrospective_with_member_attributed_quote',
  retrieval_status: 'directly_opened',
  observed_via: 'Directly opened the historical feature. It reports that 24 people passed the first-generation final audition and that 20 members stood on the 2005-12-08 opening stage. It attributes a retrospective account of four people not reaching opening day to 前田敦子 in Quick Japan Vol.87 (2009), describing different paths such as voluntary withdrawal, ceasing to attend, or dismissal after an unannounced lesson absence. It names none of the four, gives no individual dates, and the original magazine passage was not directly inspected.',
  content_sensitivity: 'Public professional-history reporting; do not assign any reason to an unnamed individual.',
  rights_status: 'Metadata and paraphrase only; no article body, images, or magazine scan mirrored.',
  claims: ['AKB15-C1259'],
});

appendUnique(sources, {
  id: 'AKB15-S1269',
  title: 'Quick Japan Vol.87 publisher catalogue entry',
  url: 'https://www.ohtabooks.com/publish/2009/12/11000000.html',
  published_at: null,
  publication_date_status: 'Publisher page lists 搬入年月日 2009-12-11 and notes bookstore availability can differ.',
  retrieved_at: '2026-11-06',
  source_level: 'A_publisher_product_catalogue',
  retrieval_status: 'directly_opened',
  observed_via: 'Directly opened the publisher catalogue. It identifies Quick Japan Vol.87, lists a 2009-12-11 delivery date and the AKB48 retrospective feature. It verifies the issue and release window, not the attributed passage about the four unnamed people.',
  content_sensitivity: 'Public bibliographic metadata.',
  rights_status: 'Bibliographic metadata only; no book text or image mirrored.',
  claims: ['AKB15-C1259'],
});

appendUnique(sources, {
  id: 'AKB15-S1270',
  title: 'AKB48 Official News: Quick Japan Vol.87 release announcement',
  url: 'https://www.akb48.co.jp/news/detailpage/6003',
  published_at: '2009-12-03',
  publication_date_status: 'Official news page displays 2009-12-03.',
  retrieved_at: '2026-11-06',
  source_level: 'A_official_group_publication_announcement',
  retrieval_status: 'directly_opened',
  observed_via: 'Directly opened the official announcement. It says Quick Japan Vol.87 was scheduled for release on 2009-12-11 at bookstores nationwide and describes a 100-page AKB48 retrospective including 前田敦子 interviews and an AKB48 2005–2009 chronology discussion. It does not state the four-person attrition account.',
  content_sensitivity: 'Public official publication announcement.',
  rights_status: 'Metadata and paraphrase only; no magazine content mirrored.',
  claims: ['AKB15-C1259'],
});

appendUnique(claims, {
  id: 'AKB15-C1259',
  claim: 'Real Sound於2021年的AKB48回顧報道稱，2005年12月8日初日舞台有20人，並轉述前田敦子在《Quick Japan》Vol.87（2009）訪問中回看：24名最終甄選合格者中有4人未到初日；她提到的離開情況包括自行退出、其後不再出席，以及一次未事先告假缺席練習後被要求離開等不同例子。報道沒有列出四人姓名、逐人離隊日期或哪人對應哪個原因；《Quick Japan》原文未直接核讀，不能把四人一概標為被開除。',
  source_ids: ['AKB15-S01', 'AKB15-S06', 'AKB15-S1268', 'AKB15-S1269', 'AKB15-S1270'],
  event_date: '2005-10-30/2005-12-08',
  known_since: '2009-12-11',
  date_precision: 'The cohort attrition is bounded by the official 2005-10-30 final-audition count and 2005-12-08 opening; exact individual dates are unknown. The cited Quick Japan issue was scheduled/delivered on 2009-12-11, with bookstore availability varying.',
  verification_status: 'secondary_media_retrospective_reports_member_attributed_2009_quote; issue identity and release window cross-checked with publisher and official announcement; original passage not directly inspected',
  scope: 'Group-level retrospective only. The 24 final-audition passes and 20 opening-stage members remain separate scopes. No names, exact membership exits, complete roster, or person-to-reason mapping are known.',
});

appendUnique(events, {
  id: 'akb-2005-first-generation-audition-to-opening-attrition-retrospective',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2005-10-30/2005-12-08',
  known_since: '2009-12-11',
  kind: 'first_generation_audition_to_opening_attrition_retrospective',
  source_ids: ['AKB15-S01', 'AKB15-S06', 'AKB15-S1268', 'AKB15-S1269', 'AKB15-S1270'],
  claim_ids: ['AKB15-C1259'],
  verification_status: 'verified_official_audition_and_opening_counts_plus_secondary_media_attributed_retrospective; four individual identities and dates unknown',
  actual_attendance: 'Not an attended event. The later retrospective describes group-level attrition before the opening-stage snapshot; it is not an attendance ledger or named departure list.',
  playability: 'research_only; do not invent named peers, assign a dropout reason, or backdate the magazine account to 2005.',
  scope_note: '24 final-audition passes and 20 opening-stage members are separate source scopes. Real Sound attributes examples of different exit paths to 前田敦子 in Quick Japan Vol.87; the exact original passage, four identities and dates are unverified.',
});

writeJson(sourcesPath, sources);
writeJson(claimsPath, claims);
writeJson(eventsPath, events);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = readJson(matrixPath);
appendUnique(matrix.rows, {
  id: 'H243',
  subject: '2005年1期甄選合格至劇場初日之間的四人未到開幕舞台回述',
  year_range: '2005–2009 retrospective disclosure',
  claim_ids: ['AKB15-C1259'],
  claim_source: claimsPath,
  research_status: 'Official chronology supports 24 final-audition passes and a 20-member opening-stage snapshot. Real Sound attributes a later 前田敦子 recollection in Quick Japan Vol.87 to differing attrition paths; publisher and official group notices confirm the issue and 2009-12-11 release window. The four people and individual dates remain unnamed; the original magazine passage is not directly inspected.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the final-audition count, opening stage, and retrospective testimony as separate scopes. Do not infer the identities of the four, membership status after each training absence, individual exit dates, a person-to-reason mapping, or player acquaintance/attendance. Do not present the source-mediated recollection as direct Quick Japan verification or as knowledge available in 2005. Full roster denominator remains unknown.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1268',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1269',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1270',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1259',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2005-first-generation-audition-to-opening-attrition-retrospective',
    'docs/research/akb-2005-first-generation-opening-attrition-retrospective-h243.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Group-only research topic; no member-event rows, member-years, identities, or runtime encounter added. The source may support a later retrospective-media discovery after 2009, subject to actual availability; it cannot be staged as a known 2005 choice.',
});
matrix.counts.rows = 236;
matrix.counts.checks = 235;
matrix.counts.gap = 219;
writeJson(matrixPath, matrix);

const validationPath = 'scripts/validate-r15-research.mjs';
let validator = readFileSync(resolve(root, validationPath), 'utf8');
for (const [before, after] of [
  ['sources.length === 1266', 'sources.length === 1269'],
  ['claims.length === 1258', 'claims.length === 1259'],
  ['groupEvents.length === 1010', 'groupEvents.length === 1011'],
  ['historyMatrix.counts.rows === 235', 'historyMatrix.counts.rows === 236'],
  ['historyMatrix.counts.rows===235', 'historyMatrix.counts.rows===236'],
  ['historyMatrix.counts.checks === 234', 'historyMatrix.counts.checks === 235'],
  ['historyMatrix.counts.checks===234', 'historyMatrix.counts.checks===235'],
  ['historyMatrix.counts.gap === 218', 'historyMatrix.counts.gap === 219'],
  ['historyMatrix.counts.gap===218', 'historyMatrix.counts.gap===219'],
]) validator = validator.replaceAll(before, after);

const newCheck = `check('H243 2005 first-generation attrition stays group-level and source-mediated', () => {
  const s1268 = sources.find((row) => row.id === 'AKB15-S1268');
  const s1269 = sources.find((row) => row.id === 'AKB15-S1269');
  const s1270 = sources.find((row) => row.id === 'AKB15-S1270');
  const c1259 = claims.find((row) => row.id === 'AKB15-C1259');
  const event = groupEvents.find((row) => row.id === 'akb-2005-first-generation-audition-to-opening-attrition-retrospective');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H243');
  const report = readFileSync(resolve(root, 'docs/research/akb-2005-first-generation-opening-attrition-retrospective-h243.md'), 'utf8');
  const sourcedMembers = memberEvents.filter((row) => row.source_ids.includes('AKB15-S1268') || row.source_ids.includes('AKB15-S1269') || row.source_ids.includes('AKB15-S1270'));
  requireValue(s1268?.retrieval_status === 'directly_opened' && s1268?.published_at === '2021-06-26T10:00:00+09:00' && s1268?.source_level.startsWith('B_') && s1269?.retrieval_status === 'directly_opened' && s1270?.retrieval_status === 'directly_opened', 'H243 must preserve direct article, publisher-catalogue, and official-announcement retrieval levels');
  requireValue(c1259?.event_date === '2005-10-30/2005-12-08' && c1259?.known_since === '2009-12-11' && c1259?.source_ids.includes('AKB15-S1268') && c1259?.source_ids.includes('AKB15-S1269') && c1259?.source_ids.includes('AKB15-S1270') && c1259?.claim.includes('四人姓名') && c1259?.claim.includes('不能把四人一概標為被開除'), 'H243 must date the retrospective release window and keep four identities, dates, and reasons unresolved');
  requireValue(event?.event_date === '2005-10-30/2005-12-08' && event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.playability.startsWith('research_only') && event?.source_ids.includes('AKB15-S1268') && sourcedMembers.length === 0, 'H243 must remain one group-level retrospective topic without invented member rows');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1259' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && !matrixRow.partial_mechanism_verified && historyMatrix.counts.rows === 236 && historyMatrix.counts.checks === 235 && historyMatrix.counts.gap === 219 && report.includes('未列出四人姓名') && report.includes('research-only'), 'H243 acceptance matrix and report must preserve roster and runtime gaps');
  requireValue(coverage.counts.known_verified_member_year_records === 974 && coverage.counts.verified_member_year_denominator === null && sources.length === 1269 && claims.length === 1259 && groupEvents.length === 1011 && memberEvents.length === 3800, 'H243 must update source and group-event totals without manufacturing identities or member-years');
});

`;
const marker = "check('H242 2009 member departure records distinguish announcement, theater milestone, farewell and retrospective date', () => {";
if (!validator.includes("check('H243 2005 first-generation attrition")) {
  if (!validator.includes(marker)) throw new Error('H242 insertion marker missing from validator.');
  validator = validator.replace(marker, newCheck + marker);
}
writeFileSync(resolve(root, validationPath), validator, 'utf8');

const report = `# H243 — 1期甄選合格至劇場初日之間的未具名離開回述

日期：2026-11-06  
範圍：2005年1期共同訓練／初日名冊缺口；research-only

## 已核對的兩個母數

AKB48官方Chronicle記錄2005年10月30日最終甄選有24人合格；同一官方年表另把12月7日寫作Team A 20人的公開排練，並列出12月8日劇場開幕典禮72名出席者。這三項各自代表甄選、排練舞台及典禮出席，不可互換成一份完整在籍名單。

Real Sound於2021年回顧早期AKB時，報道12月8日初日舞台有20名成員，並轉述前田敦子在《Quick Japan》Vol.87（2009）訪問中的回憶：24名合格者中有4人未到初日，離開情況不只一種，包括自行退出、逐漸不再出席，以及一次未告假缺席練習後被要求離開等例子。這是媒體轉述的回憶，並非已直讀的原始訪問。

太田出版目錄與AKB48官方2009年12月3日公告均核到《Quick Japan》Vol.87於2009年12月11日發行／進入書店銷售；公告說明該期有100頁AKB48特輯及2005–2009年回顧內容。正式零售時間因書店可能有差異。兩項只核刊物身分與發售窗口，不能獨立證明Real Sound所轉述句子的逐字內容。

## 留下的未知

- 四人沒有姓名、逐人離開日期，亦沒有每個原因與個人的對應表；不將四人統一標為被開除或正式辭退。
- 24人通過最終甄選與20人站上開幕初日，是兩個可交叉比較的群體數；不代表現存探索候選已構成完整1期名冊。
- 不把2009年的刊物回顧倒灌成2005年的粉絲已知資訊。玩家是否買到、讀到或因內容形成情感，尚無runtime規則或個人證據。
- 這批新增3來源、1主張及1個group-only研究事件；0成員事件列、0身份、0人年。全部research-only，不改存檔、runtime或凍結0.11；全名冊與人年分母仍unknown。

## 來源

- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)，2005-10-30最終甄選數及12月7日／8日活動範圍（S01／S06）。
- [Real Sound：AKB48黎明期回顧](https://realsound.jp/2021/06/post-801282.html)（S1268；2021-06-26，轉述《Quick Japan》訪問）。
- [太田出版：《クイック・ジャパン》Vol.87](https://www.ohtabooks.com/publish/2009/12/11000000.html)（S1269；出版者目錄列2009-12-11搬入及AKB特輯）。
- [AKB48官方新聞：《クイック・ジャパン》87號發售公告](https://www.akb48.co.jp/news/detailpage/6003)（S1270；2009-12-03公告、12月11日發售）。

驗收：node scripts/validate-r15-research.mjs 檢查來源與研究索引。通過不代表runtime、存檔、replay、build或瀏覽器玩法驗收。
`;
writeFileSync(resolve(root, 'docs/research/akb-2005-first-generation-opening-attrition-retrospective-h243.md'), report, 'utf8');

console.log(JSON.stringify({ batch: 'H243', added: { sources: 3, claims: 1, group_events: 1, member_event_candidates: 0, identities: 0, member_years: 0 }, totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: readJson('data/research/2026-10-25-akb-milestones/member-events.json').length }, matrix: matrix.counts }, null, 2));
