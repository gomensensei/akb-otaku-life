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
const expected = { sources: 1223, claims: 1219, events: 992, members: 3684, rows: 228, checks: 227, gaps: 211 };
if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`Unexpected H228 base: ${JSON.stringify(actual)}`);

const url = 'https://www.akb48-web.com/m_media.html';
const newIds = ['AKB15-C1220', 'akb-2007-kohaku-flash-preview-and-rerun-schedule', 'H228'];
const source = sources.find((row) => row.id === 'AKB15-S315');
if (source?.url !== url) throw new Error('H228 expected existing source S315; inspect source inventory before applying.');
if (source.claims.includes('AKB15-C1220')) throw new Error('H228 claim already linked to S315; inspect existing records.');
if ([...sources, ...claims, ...events, ...matrix.rows].some((row) => newIds.includes(row.id))) throw new Error('H228 ID collision; inspect before applying.');
const appearance = events.find((row) => row.id === 'akb-2007-kohaku-first-broadcast-appearance');
if (!appearance) throw new Error('The H179 first Kohaku appearance record is missing.');

const recovery = 'output/recovery/pre-h228-2026-11-03';
if (existsSync(resolve(root, recovery))) throw new Error(`Recovery snapshot already exists: ${recovery}`);
const paths = [
  `${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, 'config/qa/history-interaction-matrix.json',
  'scripts/validate-r15-research.mjs', 'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md',
  'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json', 'output/r15/research-validation.json',
];
for (const p of paths) {
  const dest = resolve(root, recovery, p);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(resolve(root, p), dest);
}

source.retrieved_at = '2026-11-03';
source.observed_via += ' H228: directly reopened on 2026-11-03. Its TV section lists NHK「紅白フラッシュ」for 2007-12-30 16:45–16:55, says the segment would introduce AKB48 as a first-time participant in the 58th Kōhaku, and lists a rebroadcast on 2007-12-31 08:05–08:15. The page does not display when this schedule entry was published and does not confirm either slot aired as listed.';
source.claims.push('AKB15-C1220');

claims.push({
  id: 'AKB15-C1220',
  claim: 'AKB48舊官方媒體頁列出NHK《紅白フラッシュ》於2007-12-30 16:45–16:55播出，並稱節目會介紹AKB48首次參加第58回紅白；同頁列翌日2007-12-31 08:05–08:15重播。這是媒體頁記載的節目表，頁面刊載日期不明，沒有獨立證實兩個時段實際播出、個別地區能否接收、家庭是否收看或玩家是否接觸。',
  source_ids: ['AKB15-S315'],
  event_date: '2007-12-30/2007-12-31',
  known_since: null,
  date_precision: 'The legacy artist page gives two scheduled broadcast slots but no page-publication timestamp; December 30 is the announced first slot and December 31 the listed rebroadcast.',
  verification_status: 'direct_official_legacy_artist_schedule_listing; actual_transmission_and_individual_access_not_confirmed',
  claim_type: 'KOUHAKU_FIRST_APPEARANCE_PREVIEW_AND_RERUN_SCHEDULE',
  module: 'GROUP_EVENTS_AND_MEDIA_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Keep the scheduled preview and rerun distinct from the confirmed Dec 31 Kohaku group appearance; do not infer publication/knowledge date, completed transmission, regional carriage, household viewing, or overseas access.',
});

events.push({
  id: 'akb-2007-kohaku-flash-preview-and-rerun-schedule',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  scheduled_member_ids: [],
  scheduled_member_names_ja: [],
  event_date: '2007-12-30/2007-12-31',
  known_since: null,
  kind: 'nhk_kohaku_flash_preview_and_rebroadcast_schedule',
  source_ids: ['AKB15-S315'],
  claim_ids: ['AKB15-C1220'],
  verification_status: 'Official legacy artist media page lists the feature and two planned slots; source publication date and completed transmission are not established.',
  actual_attendance: 'No household viewing or individual player access is documented. The listing is not an airing log.',
  playability: 'research_only; a future fictional route may let a character encounter the scheduled preview, miss it because of family plans or work, or learn the appearance later. Japan-based reception, regional channel carriage, household access, actual airing, and player viewing must be separately sourced; overseas access is unknown. No runtime trigger, awareness, or fan-interest change is implemented or playtested.',
  scope_note: 'Separate this short pre-event feature and listed rebroadcast from AKB48’s Dec 31 group appearance in H179. No full cast, program contents beyond the official page description, exact page-publication date, completed broadcast, audience figures, regional signal, or overseas availability is established.',
  related_event_ids: ['akb-2007-kohaku-first-selection-announcement', 'akb-2007-kohaku-first-broadcast-appearance'],
});

appearance.related_event_ids ??= [];
if (!appearance.related_event_ids.includes('akb-2007-kohaku-flash-preview-and-rerun-schedule')) {
  appearance.related_event_ids.push('akb-2007-kohaku-flash-preview-and-rerun-schedule');
}

matrix.rows.push({
  id: 'H228',
  subject: '2007年初登紅白前的《紅白フラッシュ》及翌晨重播：官方媒體節目表入口',
  year_range: '2007',
  claim_ids: ['AKB15-C1220'],
  claim_source: `${base}/claims.json`,
  research_status: 'Directly opened the legacy official AKB48 media schedule. The page lists the Dec 30 preview and Dec 31 rebroadcast slots but has no publication date and is not an airing log.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Accept only the program title, purpose, and two listed NHK schedule slots from AKB15-S315. Keep the schedule-page publication date unknown and do not promote planned broadcast to completed transmission. Do not infer geographic carriage, household access, Japanese or overseas reception, attendance, member cast, actual viewing, fan interest, or an experience trigger. Link the row to the existing group-level H179 Kohaku appearance; keep the new record research-only with no member topic/year or runtime/save/replay change.',
  evidence: [
    `${base}/sources.json#AKB15-S315`,
    `${base}/claims.json#AKB15-C1220`,
    `${base}/events.json#akb-2007-kohaku-flash-preview-and-rerun-schedule`,
    `${base}/events.json#akb-2007-kohaku-first-broadcast-appearance`,
    'docs/research/akb-2007-kohaku-flash-preview-rerun-media-route-h228.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one official schedule source, one claim and one research-only group event; links the existing H179 appearance; adds no member topic/year.',
});
matrix.date = '2026-11-03';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;

const report = `# H228｜初登紅白前的《紅白フラッシュ》與翌晨重播表

**查核日：2026-11-03｜歷史資料截止：2026-10-23｜狀態：research-only**

## 多一個接觸窗口，不等於人人看到

AKB48舊官方媒體頁列出NHK《紅白フラッシュ》於2007年12月30日16:45–16:55播出，並說節目會介紹「首次參加第58回紅白」的AKB48；同一條目列12月31日08:05–08:15重播。這比只記年末現場多一個早一日的電視前導入口，以及翌晨重播安排。

但頁面沒有刊載日期，也不是NHK播出紀錄。因此本稿只確認官方藝人媒體頁曾列出這兩個節目時段，沒有據此聲稱實際播出、有哪些成員入鏡、節目完整內容、各地頻道實際轉播、某個家庭有可用電視或玩家曾經收看。12月30日節目表與12月31日實際紅白出場是不同資料列；後者沿用H179的群體層級證據。

## 可用於粉絲人生研究的路徑（未實裝）

- 已在看NHK或留意紅白預告的人，可能在12月30日下午認出新團體；但當時AKB接觸程度和是否留意該短節目由角色自行生成，不能預設已入坑。
- 年末家務、照顧家人、打工／輪班、地方頻道與家庭電視安排，可令角色只看到一個時段、錯過兩個時段，或完全不知道短節目存在；本來源未提供這些生活分布或地域收視數字，所以不能設定真實機率。
- 角色也可以只在12月31日早上偶然看到短節目，到了晚上因別的安排錯過紅白；多年後讀到節目表則是回顧知識，不能補成童年親歷。
- 不投入金錢、沒記住AKB48、當晚只聽見別的歌、日後才回看或不感興趣，都是合法故事走向；事件研究本身沒有提供遊戲數值或已測試的觸發規則。

## 資料更新及界線

沿用S315並追加C1220／1筆群體節目表事件；0新來源、0成員候選、0人年。與H179的2007年紅白首次出場事件建立關聯。完整成員陣容、節目播出完成證據、節目內容、地域頻道／訊號、家庭收看及海外可及性仍unknown。全部research-only，未接入runtime、存檔或replay；0.11凍結不變。

## 來源

- [Sony Music Online Japan／AKB48舊官方媒體頁](https://www.akb48-web.com/m_media.html)（既有來源S315；TV欄，列2007-12-30及12-31兩個時段；頁面刊載日期未顯示）
- [H179：2007初登紅白、2008空窗與2009再獲選](akb-2007-2009-kohaku-return-arc-h179.md)（既有群體出場資料；本批只新增前導節目表）
`;

const validatorPath = 'scripts/validate-r15-research.mjs';
let validator = read(validatorPath);
validator = validator.replaceAll('historyMatrix.counts.rows === 228 && historyMatrix.counts.checks === 227 && historyMatrix.counts.gap === 211', 'historyMatrix.counts.rows === 229 && historyMatrix.counts.checks === 228 && historyMatrix.counts.gap === 212');
validator = validator.replaceAll('sources.length === 1223 && claims.length === 1219 && groupEvents.length === 992', 'sources.length === 1223 && claims.length === 1220 && groupEvents.length === 993');
const anchor = "check('H227 TBS invitation rules and single-account delayed attendance remain distinct', () => {";
if (!validator.includes(anchor)) throw new Error('H227 validator insertion point missing.');
const check = `check('H228 official Kohaku preview schedule stays separate from completed appearance and viewer access', () => {\n  const row = historyMatrix.rows.find((entry) => entry.id === 'H228');\n  const source = sources.find((entry) => entry.id === 'AKB15-S315');\n  const claim = claims.find((entry) => entry.id === 'AKB15-C1220');\n  const event = groupEvents.find((entry) => entry.id === 'akb-2007-kohaku-flash-preview-and-rerun-schedule');\n  const appearance = groupEvents.find((entry) => entry.id === 'akb-2007-kohaku-first-broadcast-appearance');\n  const report = readFileSync(resolve(root, 'docs/research/akb-2007-kohaku-flash-preview-rerun-media-route-h228.md'), 'utf8');\n  requireValue(row?.claim_ids.join('|') === 'AKB15-C1220' && row.runtime_status === 'gap' && row.runtime_verified === false && !row.partial_mechanism_verified, 'H228 remains a research-only matrix gap');\n  requireValue(source?.url === 'https://www.akb48-web.com/m_media.html' && source.source_level.includes('media_schedule_with_scheduled_status') && source.published_at === null && source.claims.includes('AKB15-C1220'), 'H228 reuses S315 and preserves the source identity and unknown publication date');\n  requireValue(claim?.event_date === '2007-12-30/2007-12-31' && claim.known_since === null && claim.claim.includes('16:45–16:55') && claim.claim.includes('08:05–08:15'), 'H228 records both listed slots without inventing a knowledge date');\n  requireValue(event?.member_ids.length === 0 && event.playability.startsWith('research_only') && event.verification_status.includes('not established'), 'H228 does not infer a cast, completed transmission, or playability');\n  requireValue(appearance?.related_event_ids.includes(event.id) && event.related_event_ids.includes(appearance.id), 'H228 links the listed preview to, but keeps it distinct from, the H179 appearance');\n  requireValue(sources.length === 1224 && claims.length === 1220 && groupEvents.length === 993 && memberEvents.length === 3684 && historyMatrix.counts.rows === 229 && historyMatrix.counts.checks === 228 && historyMatrix.counts.gap === 212, 'H228 aggregate totals add no member topic/year');\n  requireValue(report.includes('沒有據此聲稱實際播出') && report.includes('地域頻道／訊號') && report.includes('research-only'), 'H228 report retains airing, access and implementation boundaries');\n});\n\n`;
validator = validator.replace(anchor, `${check}${anchor}`);

writeJson(`${base}/sources.json`, sources);
writeJson(`${base}/claims.json`, claims);
writeJson(`${base}/events.json`, events);
writeJson('config/qa/history-interaction-matrix.json', matrix);
write(validatorPath, validator);
write('docs/research/akb-2007-kohaku-flash-preview-rerun-media-route-h228.md', report);
console.log('H228 applied: reused S315, +1 claim, +1 linked research-only group event; 0 member rows/years; runtime unchanged.');
