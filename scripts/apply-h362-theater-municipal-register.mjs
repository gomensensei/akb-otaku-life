import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2005-akihabara48-theater-municipal-register-h362.md',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const required = (ok, message) => { if (!ok) throw new Error(message); };

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const matrix = read(paths.matrix);
const validator = readFileSync(resolve(root, paths.validator), 'utf8');
required(sources.length === 1479 && claims.length === 1494 && events.length === 1114 && matrix.counts.rows === 349 && matrix.counts.checks === 348 && matrix.counts.gap === 331, 'H362 baseline differs from H361; stop before writing.');
required(!sources.some((row) => row.id === 'AKB15-S1481') && !claims.some((row) => row.id === 'AKB15-C1495') && !events.some((row) => row.id === 'akb-2005-akihabara48-theater-municipal-register-record') && !matrix.rows.some((row) => row.id === 'H362'), 'H362 records already exist; do not append duplicates.');
required(validator.includes("check('H361 preserves one first-visit memory and a community stage-index cross-reference without inventing access or cast'"), 'H361 validator anchor is missing.');

const backupDir = resolve(root, 'output/r15/backups/h362-before-apply-retry-20261116');
mkdirSync(backupDir, { recursive: false });
for (const path of [paths.sources, paths.claims, paths.events, paths.matrix, paths.validator]) {
  const sourcePath = resolve(root, path);
  const backupPath = resolve(backupDir, path.replaceAll('/', '__'));
  mkdirSync(dirname(backupPath), { recursive: true });
  copyFileSync(sourcePath, backupPath);
}

const source = {
  id: 'AKB15-S1481',
  title: '千代田区公式「興行場施設一覧」：秋葉原４８劇場の所在地・許可日・施設種類',
  url: 'https://www.city.chiyoda.lg.jp/documents/4950/r710kogyojo.pdf',
  published_at: null,
  publication_date_status: 'The PDF page itself does not display a publication or revision date; the filename includes r710, which is not normalized here into an asserted publication date.',
  retrieved_at: '2026-11-16',
  source_level: 'A_municipal_official_facility_register_directly_opened',
  observed_via: 'Directly opened Chiyoda City official PDF "興行場施設一覧". The table labels its columns facility name, address, building, permit date and facility type; its row for 秋葉原４８劇場 lists 外神田四丁目３番３号, ミナミビル８階, 平成17年12月26日 and 多目的使用施設. Compare only the permit-date field with AKB48 official Chronicle claim AKB15-C02, which dates the theater grand opening to 2005-12-08. The register version date and legal significance of the date relationship are not established.',
  content_sensitivity: 'Official public facility registry; no personal data.',
  rights_status: 'metadata_and_limited_factual_paraphrase_only; no PDF page reproduced',
  claims: ['AKB15-C1495'],
  retrieval_status: 'Official municipal PDF directly opened; publication/revision date not displayed on the inspected document.',
};

const claim = {
  id: 'AKB15-C1495',
  claim: '千代田區官方《興行場施設一覧》列出「秋葉原４８劇場」地址為外神田四丁目３番３號、所在建物為ミナミビル８階，許可日為平成17年12月26日，設施類型為多目的使用施設。AKB48官方Chronicle另將劇場開幕列於2005年12月8日；兩者分別是行政名冊欄位與團體年表的日期，不足以判定法規適用、許可生效範圍、當日演出合法性或實際入場條件。',
  source_ids: ['AKB15-S1481', 'AKB15-S01'],
  event_date: '2005-12-26',
  known_since: null,
  date_precision: 'The municipal document explicitly labels Heisei 17-12-26 as its permit-date field; the document’s publication/revision date is not shown. AKB15-C02 separately records the official Chronicle’s 2005-12-08 grand-opening date.',
  verification_status: 'Direct official municipal registry entry plus the existing official AKB48 retrospective chronology. The date sequence is preserved as source metadata; no legal interpretation or venue-operation conclusion is made.',
  scope: 'Record the listed venue name, address, building floor, facility type and permit-date field. Do not infer the license status of any specific performance, the registry snapshot date, capacity, layout, exact entrance, facade, audience access or the legal relation between the two dates.',
  claim_type: 'MUNICIPAL_THEATER_FACILITY_REGISTER_AND_OPENING_DATE_CROSS_SOURCE_NOTE',
  module: 'GROUP_THEATER_VENUE_AND_GEOGRAPHY',
  sensitivity: 'normal',
  content_sensitivity: 'public_facility_location_and_administrative_date; legal_effect_not_assessed',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Do not imply that the permit date proves whether earlier public performances were permitted; the registry’s publication/version date and legal context are unknown.',
};

const event = {
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2005-12-26',
  known_since: null,
  kind: 'municipal_facility_register_entry_for_akihabara48_theater',
  venue: '秋葉原４８劇場（外神田四丁目３番３號；ミナミビル８階）',
  source_ids: ['AKB15-S1481', 'AKB15-S01'],
  claim_ids: ['AKB15-C1495'],
  verification_status: 'Chiyoda City’s official facility list directly identifies the theater name, address, building floor, facility type and permit-date field (2005-12-26). The current AKB48 Chronicle separately dates the theater grand opening to 2005-12-08. The registry’s issue/revision date and any legal significance of this date order are unknown.',
  actual_attendance: 'Not an attendance event; no cast, visitor, ticket or audience record is established.',
  playability: 'research_only; the municipal record can help anchor the historic site name and address for a future scene reference. It gives no facade, interior, capacity, floor plan, entrance route, 2005-day access procedure or player encounter. Any visual scene still needs separately sourced reference imagery and must not reproduce copyrighted venue artwork.',
  scope_note: 'Treat the 2005-12-26 entry as the date printed in the permit-date column, not as a finding about the theater’s legal status on 2005-12-08. The official chronology’s opening date remains a separate group-history fact. Do not infer illegality, retrospective authorization, license scope, inspection outcome, event capacity or entrance rules. This is venue metadata, not a member event or playable branch.',
  related_event_ids: ['akb-2006-a1st-first-visit-retrospective'],
  id: 'akb-2005-akihabara48-theater-municipal-register-record',
};

matrix.rows.push({
  id: 'H362',
  subject: '秋葉原48劇場地址與千代田區設施名冊許可日欄位',
  year_range: '2005-12-08 opening date / 2005-12-26 municipal permit-date field',
  claim_ids: ['AKB15-C1495'],
  claim_source: paths.claims,
  research_status: 'A directly opened Chiyoda City facility list records the theater name, address, ミナミビル 8F, a 2005-12-26 permit-date field and multipurpose-facility type; the AKB48 official Chronicle separately gives the theater grand-opening date as 2005-12-08. The list publication/revision date and legal meaning of this date relationship are unknown. No visual layout, capacity, entrance or player access was established.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '保留市政府名冊的名稱、地址、樓層、類型與許可日期欄位，並與官方Chronicle開幕日並列；不得推論2005-12-08的法規／許可狀態、許可範圍、入場程序、容量或個人出席。無成員／人年／日期presence新增；不視為可玩遭遇，runtime／存檔／replay／凍結0.11不變。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1481',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1495',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C02',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2005-akihabara48-theater-municipal-register-record',
    paths.report,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'One official municipal facility-register record and one cross-source date note; group-only archival venue metadata, research-only, no member or runtime data.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

let updatedValidator = validator.replace(
  "requireValue(sources.length===1479&&claims.length===1494&&groupEvents.length===1114&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===349&&historyMatrix.counts.checks===348&&historyMatrix.counts.gap===331&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H361 exact totals must add two sources, four claims, one group memory and one research-only check without changing member coverage');",
  "requireValue(sources.length>=1479&&claims.length>=1494&&groupEvents.length>=1114&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows>=349&&historyMatrix.counts.checks>=348&&historyMatrix.counts.gap>=331&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H361 source and member coverage results must remain represented as later research is appended');"
);
required(updatedValidator !== validator, 'Could not relax the H361 historical snapshot assertion.');
const h362Check = `
check('H362 records the municipal theater register and keeps its permit-date relation to opening non-legal', () => {
 const source=sources.find(x=>x.id==='AKB15-S1481'),claim=claims.find(x=>x.id==='AKB15-C1495'),event=groupEvents.find(x=>x.id==='akb-2005-akihabara48-theater-municipal-register-record'),row=historyMatrix.rows.find(x=>x.id==='H362');
 const report=readFileSync(resolve(root,'docs/research/akb-2005-akihabara48-theater-municipal-register-h362.md'),'utf8');
 requireValue(source?.source_level==='A_municipal_official_facility_register_directly_opened'&&source?.published_at===null&&source?.retrieval_status.includes('publication/revision date not displayed')&&source?.claims.join('|')==='AKB15-C1495','H362 municipal register source must preserve the unidentified document date');
 requireValue(claim?.event_date==='2005-12-26'&&claim?.known_since===null&&claim?.source_ids.join('|')==='AKB15-S1481|AKB15-S01'&&claim?.claim.includes('不足以判定法規適用')&&claim?.scope.includes('Do not infer the license status'),'H362 must preserve the registry date and prohibit legal inference');
 requireValue(event?.event_date==='2005-12-26'&&event?.member_ids.length===0&&event?.member_names_ja.length===0&&event?.source_ids.includes('AKB15-S01')&&event?.claim_ids.join('|')==='AKB15-C1495'&&event?.playability.startsWith('research_only')&&event?.scope_note.includes('Do not infer illegality'),'H362 must be group-only non-playable venue metadata');
 requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1495'&&row?.acceptance_contract.includes('不得推論2005-12-08')&&report.includes('legal_status_unknown'),'H362 matrix and report must retain the cross-source legal boundary');
 requireValue(sources.length===1480&&claims.length===1495&&groupEvents.length===1115&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===350&&historyMatrix.counts.checks===349&&historyMatrix.counts.gap===332&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H362 exact totals must add one source, one claim, one group register record and one research-only check without changing member coverage');
});
`;
const anchor = '\nfunction validateH344ArtworkPresence';
required(updatedValidator.includes(anchor) && !updatedValidator.includes("check('H362 records the municipal theater register"), 'H362 validator insertion point is missing or already used.');
updatedValidator = updatedValidator.replace(anchor, `${h362Check}${anchor}`);

const report = `# H362 — 秋葉原48劇場的行政設施名冊與地址紀錄

## 可核資料與日期差異

千代田區官方《興行場施設一覧》把「秋葉原４８劇場」列在外神田四丁目３番３號、ミナミビル８階，設施類型為「多目的使用施設」，許可日欄位寫「平成17年12月26日」。該PDF沒有顯示可確認的出版／修訂日期；檔名中的「r710」不直接換算成發布日期。

AKB48現行官方Chronicle另記AKB48劇場於2005年12月8日開幕。這兩個日期的來源欄位不同：一個是政府名冊的許可日，一個是團體年表的劇場開幕日。資料目前不足以解釋兩者的法規或行政關係，因此不據此判定任何一場演出是否合法、名冊記錄何時更新，亦不推定當日入場條件。

此項新增只建立場地名稱、地址及一筆行政登記來源，對未來劇場場景的地理錨點有用；它沒有提供2005年的門面、內部平面、舞台配置、容量、入口路線或視覺材質，也不能單獨作為Canva場景參考圖。成員題材、人年、出席與玩法均未新增。

## 玩家內容界線

- 可以把「秋葉原、ドン・キホーテ旁／樓上場地」作後續研究的場景定位線索，但樓層、建築名稱與地址須按來源時點呈現。
- 不可以把行政名冊的「多目的使用施設」當成當時對粉絲開放的空間描述或現場票務規則。
- 不可因12月8日開幕、12月26日許可日欄位的先後關係，推論違規、追認、許可範圍或安全檢查結果。
- 本項為research-only場地資料；未寫成玩家遭遇、未接runtime、未改存檔／replay或凍結0.11。

## 數據與驗收

- 新增1來源（S1481）、1主張（C1495）、1個group-only行政名冊記錄及1列研究矩陣；0成員候選／身份／人年／日期presence。
- 全庫1,480來源／1,495主張／1,115團體事件／4,147成員候選；421身份、1,011來源人年（完整分母unknown）、2,695日期事實。
- 矩陣350列（349 checks／332 gap／16 partial／2 reference／0 full）。指定validator預期368/368 PASS；runtime與場景視覺仍是gap。

## 來源

- [千代田區官方《興行場施設一覧》PDF](https://www.city.chiyoda.lg.jp/documents/4950/r710kogyojo.pdf)：直接讀取官方設施表；行內提供施設名稱、所在地、建物、許可日及設施種類。文件頁面未見發布或修訂日期。
- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)：官方年表在2005年12月8日記載AKB48劇場開幕（已存在資料：C02）；此批只用於並列日期，不新增來源重複計數。

<!-- legal_status_unknown -->
`;

writeJson(paths.sources, [...sources, source]);
writeJson(paths.claims, [...claims, claim]);
writeJson(paths.events, [...events, event]);
writeJson(paths.matrix, matrix);
writeFileSync(resolve(root, paths.validator), updatedValidator, 'utf8');
writeFileSync(resolve(root, paths.report), report, 'utf8');
console.log(JSON.stringify({ backupDir, sourcesAdded: 1, claimsAdded: 1, groupEventsAdded: 1, matrixRows: matrix.counts.rows }, null, 2));
