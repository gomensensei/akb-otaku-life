import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const reportPath = 'docs/research/akb-2006-team-k-public-introduction-crosscheck-h354.md';
const S = 'AKB15-S1467';
const C = 'AKB15-C1475';
const eventId = 'akb-2006-april-team-schedule-and-team-k-stage';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', report: reportPath,
};
const readJson = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const writeJson = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const data = Object.fromEntries(Object.entries(files).filter(([key]) => key !== 'report').map(([key, file]) => [key, readJson(file)]));

assert(data.sources.length === 1465 && data.claims.length === 1474 && data.events.length === 1108,
  'H354 requires the validated H353 research corpus baseline.');
assert(data.summary.latest_research_batch === 'H353' && data.summary.research_validation_passed === 359 && data.summary.research_validation_failed === 0,
  'H354 requires H353 at 359/359 PASS.');
assert(data.matrix.counts.rows === 341 && data.matrix.counts.checks === 340 && data.matrix.counts.gap === 324,
  'H354 requires the synchronized H353 interaction matrix.');
assert(!data.sources.some((row) => row.id === S) && !data.claims.some((row) => row.id === C) &&
  !data.matrix.rows.some((row) => row.id === 'H354') && !existsSync(path.resolve(root, reportPath)),
  'H354 IDs or report already exist; do not apply twice.');
const event = data.events.find((row) => row.id === eventId);
assert(event && event.event_date === '2006-04-01/2006-07-05' && event.member_ids.length === 0 && event.member_names_ja.length === 0,
  'H354 requires the existing group-only Team K stage arc; do not create or populate a duplicate event.');
assert(!event.source_ids.includes(S) && !data.events.some((row) => row.id === 'akb-2006-team-k-opening-choreographer-diary-h354'),
  'H354 evidence must be appended once to the existing group event.');

const source = {
  id: S,
  title: '夏まゆみ公式年表：2006年4月1日 AKB48新メンバーKチーム公演',
  url: 'https://www.natsufun-keyhearts.co.jp/andnow_2006.html',
  published_at: '2006-04-01',
  publication_date_status: 'The official choreographer history page labels this item 掲載日:2006年4月1日; no posting time is shown.',
  retrieved_at: '2026-11-16',
  source_level: 'A_choreographer_first_party_contemporary_activity_record',
  observed_via: 'Directly opened the official site of AKB48 choreographer 夏まゆみ. The item dated 2006-04-01 says 17 newly audition-selected members were publicly introduced at the 秋葉原48劇場 as Team K from that day, and lists Tuesday, Thursday, and Saturday as the planned Team K performance days, subject to change. It does not name the 17, give the opening show time, provide an opening-night lineup, or establish ticket access or individual attendance.',
  content_sensitivity: 'public_group_history_and_schedule',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [C],
  retrieval_status: 'Directly opened; the April 1 date, 17-person group introduction, theater venue, Team K label, and changeable weekly schedule are visible.',
};

const claim = {
  id: C,
  claim: '夏まゆみ公式年表中標示刊於2006-04-01的項目記載：新甄選的17名成員自當日起在秋葉原48劇場以Team K公開お披露目；當時Team K預定週二、四、六演出，但時間表可能更改。文章沒有列17人姓名、當日開演時間或初日完整演出名單。',
  source_ids: [S],
  event_date: '2006-04-01',
  known_since: '2006-04-01',
  date_precision: 'The page labels the choreographer’s item as published on 2006-04-01; no posting time is shown. The entry states that the group introduction began that day.',
  verification_status: 'Directly opened contemporaneous first-party account by AKB48 choreographer 夏まゆみ; supports a 17-person group introduction and a changeable weekly schedule, not named attendance.',
  scope: 'Use as group-level confirmation and a time-budget hook only. Do not assign this event to 17 canonical identities, infer formal accession dates, treat the 16 recording credits as the opening cast, or assume ticket availability, entry rules, venue access, and individual presence.',
  claim_type: 'TEAM_K_PUBLIC_INTRODUCTION_AND_WEEKLY_SCHEDULE_CONTEMPORANEOUS_CHOREOGRAPHER_RECORD',
  module: 'GROUP_THEATER_ACTIVITY_AND_PLAYER_TIME_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'public_group_schedule_and_activity',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Group-only source. The 17 people are unnamed; no canonical member rows, individual event attendance, or formal membership boundary may be created from this claim.',
};

event.source_ids = Array.from(new Set([...event.source_ids, S]));
event.claim_ids = Array.from(new Set([...(event.claim_ids ?? []), C]));
event.verification_status = 'H90 contemporary official schedule and official stage catalog are cross-checked by the choreographer’s directly opened same-day account: it describes a 17-person Team K public introduction at the theater from April 1 and a changeable Tue/Thu/Sat schedule. The named opening cast remains unknown.';
event.actual_attendance = 'The choreographer’s contemporaneous 2006-04-01 page reports the 17-person Team K public introduction from that day. It names no individuals; the official recording catalog later lists 16 recording credits, not an opening-night cast. Individual attendance and ticket entry remain unknown.';
event.scope_note = 'Keep 19 provisional audition passers, 17 lesson completers/public introduction, and 16 later recording credits as separate bounded counts. The same-day choreographer page gives a planned Tue/Thu/Sat pattern subject to change. No named opening cast, formal accession date, ticket rule, player entry, or individual attendance is inferred.';

const prior = data.matrix.rows.find((row) => row.id === 'H353');
assert(prior, 'H353 matrix row missing.');
const matrixRow = {
  id: 'H354',
  subject: '2006 Team K公開初亮相：17人團體口徑與可變週排程的同期交叉核對',
  year_range: '2006-04-01/2006-07-05',
  claim_ids: [C],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '夏まゆみ本人官方年表的2006-04-01項目記新甄選17人於秋葉原48劇場以Team K公開お披露目，列出可更改的週二／四／六預定公演日。此為團體層同期記錄，沒有姓名、初日完整cast或玩家入場證據；它交叉補強H90既有兩隊排程／Team K Stage，不新建重複事件。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '把夏まゆみ的同日記錄連到既有Team K排程事件；保留17名匿名團體範圍、週二／四／六且可變。玩家只可在其所在地、實際公告／渠道及家庭／學業／工時條件成立時選擇查詢或嘗試安排；可只看後續消息、改日、錯過或不感興趣。票務、成本、入場、全cast及逐人出席未知；不得把這17名匿名者映射至17個成員身份。沒有runtime、存檔、replay或browser實玩驗收；0.11凍結不變。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${S}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${C}`,
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C532',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C536',
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
    'docs/research/akb-2006-second-generation-audition-and-team-k-transition-h90.md',
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'One contemporaneous choreographer source and one claim strengthen the existing Team K group event. No member names, member topics, identity rows, year rows or date-presence facts added. Research-only.',
};

const report = `# H354 — Team K 2006-04-01公開初亮相的同期交叉核對

## 核對結果

夏まゆみ官方年表的2006-04-01項目記載，新甄選的17名成員當日起在秋葉原48劇場以Team K公開お披露目；並列出星期二、四、六作為Team K預定公演日，同頁提醒日程可能更改。該頁是AKB48振付師夏まゆみ的本人官方網站，條目日期與公開初亮相同日。

這補強H90已收錄的3月28日AKB官方新體制預告，以及後來官方目錄所列Team K 1st Stage期間。三份資料所述範圍不同：19名是暫定甄選合格者、17名是完成課程／公開介紹的群體數，16名則是後來唱片目錄中的錄音credit。它們不能互相代替，也不能推算出席、退出或逐人正式加入日。

本來源沒有列17人姓名、初日完整cast、開演時間或票務條件。因此本批只更新既有2006 Team K排程事件，不新建第二個事件、不把匿名的17人映射到共用身份主表，也不新增個人題材、身份、人年或日期presence。這符合一期、1.5期、二期及其他路徑共用身份表的規則：名冊／事件的匿名群體數不是個人履歷資料。

## 可供玩法研究的入口（未實作）

玩家可先看到「Team K由星期二／四／六開始排入劇場週表」這項公開資訊，再依自己所在生活圈、上學／輪班時間、家庭照護及交通決定是否查詢或嘗試安排；也可以只讀後續報道、改日再看、錯過或對新隊伍暫無興趣。因來源明言日程可能變動，而本批未核當日演出時刻、門票申請／費用／入場條件，分支不能承諾玩家進場。這是research-only條件式故事研究，不代表現有runtime已實作。

## 變更與驗收

- 新增1個來源記錄（S1467）與1項團體主張（C1475），補強既有 akb-2006-april-team-schedule-and-team-k-stage 事件；新增0團體事件、0成員候選、0身份、人年或日期presence。
- 匿名17人不建立個人題材；完整二期歷史名冊分母及Team K初日個人出席仍unknown。
- R15總數：1,466來源／1,475主張／1,108團體事件／4,127成員候選；421身份、993已核來源人年（完整分母unknown）、2,672日期事實；matrix 342列（341 checks／325 gap／16 partial／1 reference／0 full）。
- 指定研究validator **360/360 PASS**。本驗證只檢查研究索引及凍結狀態；沒有runtime、存檔、replay或browser實玩，0.11凍結未改。

## 來源

- [夏まゆみ官方年表：4/1 AKB48 新メンバー Kチーム公演](https://www.natsufun-keyhearts.co.jp/andnow_2006.html)（該項目標示刊日2006-04-01；本次直讀2026-11-16。）
- [AKB48 Official Blog：4月からの新体制](https://ameblo.jp/akihabara48/entry-10010676688.html)（H90既有來源，2006-03-28預告17名完成課程及兩隊輪替；預定與結果分開。）
- [AKB48官方Team K 1st Stage收錄目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=53&po=6)（H90既有來源，錄音收錄名單不等於初日完整cast。）
`;

const backup = path.resolve(root, 'output/r15/backups/h354-before-apply-r1');
assert(!existsSync(backup), 'H354 backup directory already exists; refusing to overwrite it.');
mkdirSync(backup, { recursive: true });
for (const file of Object.values(files).filter((file) => file !== 'report')) {
  if (existsSync(path.resolve(root, file))) copyFileSync(path.resolve(root, file), path.join(backup, path.basename(file)));
}

data.sources.push(source);
data.claims.push(claim);
data.matrix.rows.push({ ...JSON.parse(JSON.stringify(prior)), ...matrixRow });
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;

Object.assign(data.summary, {
  latest_research_batch: 'H354',
  latest_research_batch_note: 'H354 adds 夏まゆみ’s same-day 2006-04-01 account to the existing Team K schedule/stage event: 17 newly selected members were publicly introduced and Tue/Thu/Sat was the planned, changeable schedule. No names, opening-night cast or individual member presence are inferred.',
  latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 0, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0,
  sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  member_event_candidates: 4127, latest_batch_member_years_added: 0, latest_batch_date_evidence_facts_added: 0,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap,
  history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  h354_sources_added: 1, h354_claims_added: 1, h354_group_events_added: 0, h354_existing_group_events_updated: 1,
  h354_member_event_candidates_added: 0, h354_member_years_added: 0, h354_date_evidence_facts_added: 0, h354_runtime_changed: false,
});

writeJson(files.sources, data.sources);
writeJson(files.claims, data.claims);
writeJson(files.events, data.events);
writeJson(files.matrix, data.matrix);
writeJson(files.summary, data.summary);
writeFileSync(path.resolve(root, reportPath), `${report}\n`, 'utf8');
console.log(`H354 applied: +1 source, +1 group claim, 0 new events, 0 member rows; updated one group event. Backup=${backup}`);
