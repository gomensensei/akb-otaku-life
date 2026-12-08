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
const expected = { sources: 1223, claims: 1220, events: 993, members: 3684, rows: 229, checks: 228, gaps: 212 };
if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Unexpected H229 base: ${JSON.stringify(actual)}`);

const url = 'https://www.oricon.co.jp/prof/385015/tv/p/60/';
if (sources.some((row) => row.url === url)) throw new Error('H229 ORICON archive source already exists; inspect and enrich it instead.');
const scheduleEvent = events.find((row) => row.id === 'akb-2007-kohaku-flash-preview-and-rerun-schedule');
if (!scheduleEvent) throw new Error('H228 schedule event is missing.');
const ids = ['AKB15-S1225', 'AKB15-C1221', 'H229'];
if ([...sources, ...claims, ...events, ...matrix.rows].some((row) => ids.includes(row.id))) throw new Error('H229 ID collision; inspect before applying.');

const recovery = 'output/recovery/pre-h229-2026-11-03';
if (existsSync(resolve(root, recovery))) throw new Error(`Recovery snapshot already exists: ${recovery}`);
const paths = [
  `${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, 'config/qa/history-interaction-matrix.json',
  'scripts/validate-r15-research.mjs', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md',
  'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json', 'output/r15/research-validation.json',
  'docs/research/akb-2007-kohaku-flash-preview-rerun-media-route-h228.md',
];
for (const p of paths) {
  const dest = resolve(root, recovery, p);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(resolve(root, p), dest);
}

const source = {
  id: 'AKB15-S1225',
  title: 'ORICON：AKB48 2007年12月電視出演索引（ニホンモニター提供）',
  url,
  published_at: null,
  publication_date_status: 'ORICON archive page has no original listing publication timestamp; the page is a retrospective TV-appearance index.',
  retrieved_at: '2026-11-03',
  source_level: 'B_retrospective_broadcast_listing_provider_credited_as_Nihon_Monitor; not_a_station_log',
  observed_via: 'Directly opened ORICON AKB48 TV archive page on 2026-11-03. The December 2007 section lists the Dec 31 第58回NHK紅白歌合戦 at 19:20–23:45 and 紅白フラッシュ at 08:50–09:00; the page credits Nihon Monitor as its information provider. It has no original listing date and does not establish actual transmission, the AKB-specific feature content, regional reception, or player viewing. The 08:50–09:00 listing conflicts with the 08:05–08:15 rebroadcast time shown on existing source AKB15-S315; no NHK day-of schedule or airing log was located to resolve this.',
  content_sensitivity: 'Public schedule metadata only; no cast, viewer identity, household access, or regional availability inferred.',
  rights_status: 'Metadata and limited paraphrase only; no ORICON article text, images, broadcast footage, or music mirrored.',
  claims: ['AKB15-C1221'],
};
sources.push(source);

claims.push({
  id: 'AKB15-C1221',
  claim: 'ORICON的AKB48歷史電視出演索引（頁面標示資訊提供者為ニホンモニター）在2007-12-31條目列出NHK《紅白フラッシュ》08:50–09:00；既有AKB48舊官方媒體頁S315則列08:05–08:15重播。兩者均為刊載日期不明的節目表資料，不是NHK播出日誌；本批未找到可裁定其差異的NHK當日節目表或完成播出記錄，因此兩個時間並列為未解差異，不選定其中之一作實際播出時間。',
  source_ids: ['AKB15-S1225', 'AKB15-S315'],
  event_date: '2007-12-31',
  known_since: null,
  date_precision: 'Both are retrospective schedule listings without source-publication dates; the reported times differ by 45 minutes.',
  verification_status: 'verified_discrepant_retrospective_and_legacy_official_schedule_listings; actual_slot_unresolved',
  claim_type: 'KOUHAKU_FLASH_RERUN_SCHEDULE_DISCREPANCY',
  module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Do not silently normalize the 08:05–08:15 and 08:50–09:00 listings. Neither establishes actual broadcast completion or access for a player.',
});

scheduleEvent.source_ids.push('AKB15-S1225');
scheduleEvent.claim_ids.push('AKB15-C1221');
scheduleEvent.verification_status += ' H229 adds a conflicting ORICON/Nihon Monitor archive listing for the Dec 31 rebroadcast; the schedule time is unresolved, and neither listing is a broadcast log.';
scheduleEvent.scope_note += ' The listed rebroadcast time conflicts: S315 says 08:05–08:15; S1225 (ORICON/Nihon Monitor historical index) says 08:50–09:00. No NHK day-of schedule or completion log was found; do not choose a definitive actual slot.';

matrix.rows.push({
  id: 'H229',
  subject: '2007年《紅白フラッシュ》翌晨重播時間的來源衝突',
  year_range: '2007',
  claim_ids: ['AKB15-C1221'],
  claim_source: `${base}/claims.json`,
  research_status: 'Directly opened ORICON’s retrospective AKB48 television index, which credits Nihon Monitor. Its 08:50–09:00 Dec 31 listing conflicts with the 08:05–08:15 time on the legacy official artist page; neither is an NHK airing log.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Preserve both schedule listings and attribute each to its source. Do not assume either slot actually aired, infer the original page publication dates, decide which listing was a correction, or trigger player exposure from either exact time. Record the discrepancy as unresolved unless an NHK day-of schedule or equivalent primary transmission record is located. This is a research-only update to H228’s group schedule event; no members, member-years, runtime, saves, or replay are added.',
  evidence: [
    `${base}/sources.json#AKB15-S1225`,
    `${base}/sources.json#AKB15-S315`,
    `${base}/claims.json#AKB15-C1221`,
    `${base}/events.json#akb-2007-kohaku-flash-preview-and-rerun-schedule`,
    'docs/research/akb-2007-kohaku-flash-listing-time-conflict-h229.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one retrospective TV-index source and one attributed discrepancy claim; enriches H228 schedule event; adds no group event, member topic, or member-year.',
});
matrix.date = '2026-11-03';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;

const report = `# H229｜《紅白フラッシュ》翌晨重播時段的來源衝突

**查核日：2026-11-03｜歷史資料截止：2026-10-23｜狀態：research-only**

## 兩條節目表，兩個時間

H228重新讀取的AKB48舊官方媒體頁（S315）列出2007年12月30日16:45–16:55的《紅白フラッシュ》，以及翌日08:05–08:15的重播。ORICON目前的AKB48歷史電視出演索引直接列出同一名稱於12月31日08:50–09:00，頁面標示資訊提供者為ニホンモニター。兩者相差45分鐘。

這不是已核實的改播／延誤：兩頁都沒有可用的原始刊載時間，ORICON是回顧索引、不是NHK播出日誌；現階段未找到NHK當日節目表或另一份能裁定的完成記錄。因此保留兩個來源各自的節目表時間，不猜是更正、另一個同名節目或哪一方錯誤，也不將任一時段當成玩家肯定看過的時間。

## 粉絲人生使用界線（未實裝）

- 「知道AKB上紅白」與「剛好看到AKB相關短節目」是不同接觸事件；即使角色想看，也要分開節目表、收訊、家庭電視、生活安排和實際收看。
- 在可靠的NHK播出紀錄出現前，遊戲可把它當未定時間的回顧線索，不應用08:05或08:50作精準觸發點。住在海外、當年年齡、輪班、年末家務等條件只可作研究構想，不能據此製作本批真實機率。
- 兩來源都沒有成員出演名單或節目完整內容；只保留AKB48團體被列為首次紅白參加者的宣傳語境，不增造個人名場面。

## 數據更新及界線

新增S1225／C1221，補強H228既有節目表事件；0新群體事件、0成員候選、0人年。R15總數：1224來源、1221主張、993群體事件、3684成員候選、944已核人年（完整人年分母unknown）；矩陣230列（229檢查／213缺口／16局部／1參考／0完整），research validator 229/229 PASS。全部research-only，未接入runtime、存檔或replay；0.11凍結不變。

## 來源

- [Sony Music Online Japan／AKB48舊官方媒體頁（S315）](https://www.akb48-web.com/m_media.html)（作者頁刊載時間未顯示；列08:05–08:15）
- [ORICON：AKB48のTV出演情報（第60頁，S1225）](https://www.oricon.co.jp/prof/385015/tv/p/60/)（目前歷史索引列08:50–09:00，並標示ニホンモニター為資訊提供者）
- [H228：初登紅白前的《紅白フラッシュ》與翌晨重播表](akb-2007-kohaku-flash-preview-rerun-media-route-h228.md)
`;

const validatorPath = 'scripts/validate-r15-research.mjs';
let validator = read(validatorPath);
validator = validator.replaceAll('historyMatrix.counts.rows === 229 && historyMatrix.counts.checks === 228 && historyMatrix.counts.gap === 212', 'historyMatrix.counts.rows === 230 && historyMatrix.counts.checks === 229 && historyMatrix.counts.gap === 213');
validator = validator.replaceAll('sources.length === 1223 && claims.length === 1220 && groupEvents.length === 993', 'sources.length === 1224 && claims.length === 1221 && groupEvents.length === 993');
const anchor = "check('H228 official Kohaku preview schedule stays separate from completed appearance and viewer access', () => {";
if (!validator.includes(anchor)) throw new Error('H228 validator insertion point missing.');
const check = `check('H229 conflicting Kohaku Flash rebroadcast listings stay attributed and unresolved', () => {\n  const row = historyMatrix.rows.find((entry) => entry.id === 'H229');\n  const oricon = sources.find((entry) => entry.id === 'AKB15-S1225');\n  const official = sources.find((entry) => entry.id === 'AKB15-S315');\n  const claim = claims.find((entry) => entry.id === 'AKB15-C1221');\n  const event = groupEvents.find((entry) => entry.id === 'akb-2007-kohaku-flash-preview-and-rerun-schedule');\n  const report = readFileSync(resolve(root, 'docs/research/akb-2007-kohaku-flash-listing-time-conflict-h229.md'), 'utf8');\n  requireValue(row?.claim_ids.join('|') === 'AKB15-C1221' && row.runtime_status === 'gap' && row.runtime_verified === false && !row.partial_mechanism_verified, 'H229 remains a research-only matrix gap');\n  requireValue(oricon?.url === 'https://www.oricon.co.jp/prof/385015/tv/p/60/' && oricon.source_level.includes('not_a_station_log') && oricon.published_at === null && oricon.observed_via.includes('08:50–09:00'), 'H229 records ORICON’s retrospective listing with its limits');\n  requireValue(official?.claims.includes('AKB15-C1220') && claim?.source_ids.join('|') === 'AKB15-S1225|AKB15-S315' && claim.claim.includes('08:05–08:15') && claim.claim.includes('08:50–09:00') && claim.claim.includes('未找到'), 'H229 preserves both times and unresolved status');\n  requireValue(event?.source_ids.includes('AKB15-S1225') && event.claim_ids.includes('AKB15-C1221') && event.member_ids.length === 0 && event.playability.startsWith('research_only'), 'H229 enriches the group schedule without adding cast or playability');\n  requireValue(sources.length === 1224 && claims.length === 1221 && groupEvents.length === 993 && memberEvents.length === 3684 && historyMatrix.counts.rows === 230 && historyMatrix.counts.checks === 229 && historyMatrix.counts.gap === 213, 'H229 totals add one source and one claim only');\n  requireValue(report.includes('兩者相差45分鐘') && report.includes('未找到NHK當日節目表') && report.includes('未接入runtime'), 'H229 report retains the discrepancy and runtime boundary');\n});\n\n`;
validator = validator.replace(anchor, `${check}${anchor}`);

writeJson(`${base}/sources.json`, sources);
writeJson(`${base}/claims.json`, claims);
writeJson(`${base}/events.json`, events);
writeJson('config/qa/history-interaction-matrix.json', matrix);
write(validatorPath, validator);
write('docs/research/akb-2007-kohaku-flash-listing-time-conflict-h229.md', report);
console.log('H229 applied: +1 retrospective schedule source, +1 discrepancy claim; updated H228 group event; no new group event/member row/year.');
