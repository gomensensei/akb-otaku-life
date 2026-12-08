import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const data = Object.fromEntries(Object.entries(files).map(([key, file]) => [key, read(file)]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };
assert(data.sources.length === 1400 && data.claims.length === 1408 && data.events.length === 1082, 'H331 baseline changed; reconcile before applying.');
assert(data.matrix.counts.rows === 318 && data.matrix.counts.checks === 317 && data.matrix.counts.gap === 301 && data.summary.latest_research_batch === 'H330', 'H331 matrix/latest batch baseline changed.');

const ids = { source: 'AKB15-S1402', claim: 'AKB15-C1409', event: 'akb-2010-akbingo-great-history-quiz-old-and-new-members', matrix: 'H331' };
const url = 'https://www.ntv.co.jp/AKBINGO/oa/2010/07/14/';
assert(!data.sources.some((row) => row.id === ids.source || row.url === url), 'H331 source ID or URL already exists.');
assert(!data.claims.some((row) => row.id === ids.claim) && !data.events.some((row) => row.id === ids.event) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H331 claim, event or matrix ID already exists.');

const reportPath = 'docs/research/akb-2010-akbingo-great-history-quiz-h331.md';
const report = `# H331｜2010《AKBINGO!》「AKB48大年表クイズ」：老飯與新飯的歷史接點

**研究日期：2026-11-16｜資料狀態：日本テレビ官方節目資料；玩家接觸情境research-only，未接runtime、存檔或replay。**

## 官方節目頁能確認的內容

日本テレビ的《AKBINGO!》節目資料把2010年7月14日列為放送日，並介紹「AKB48大年表クイズ」：讓初期成員與新成員以團體過往作答對決，節目宣傳會帶出首場演唱會與甄選時期的影像。頁面把內容指向同時熟悉早期歷史及最近才入坑的觀眾，但這是節目介紹的觀眾定位，不是收視調查或普遍粉絲反應。[日本テレビ官方節目頁](https://www.ntv.co.jp/AKBINGO/oa/2010/07/14/)

同頁亦預告ノースリーブス相關「新プロジェクト」的第三個挑戰輪到高橋みなみ。這一段在頁面以預告語氣介紹；本批沒有取得實際節目影像或事後報告，故不把挑戰內容、完成結果、同台成員或觀眾反應寫成已核實事實，也不因此新增高橋個人題材。

## 為甚麼這是另一種入坑入口

這題材不是現場票、握手或商品，而是從電視節目回看團體歷史。初入坑者可能第一次看到早期演唱會或甄選影像；較早入坑的玩家也可能發現自己記得歌，卻叫不出畫面中的人。玩家亦可能因年紀、家庭電視使用、工作時間、所在地播送或個人興趣而沒看；多年後才從節目回顧、朋友談話或搜尋片段接觸。這些是原創玩家處境，不是對任何一類真實粉絲的概括。

以後若改成可玩內容，應允許玩家把早期成員與後來加入的成員都納入記憶路徑，也可以選擇不追問、稍後補看或略過。不能把「老飯一定懷舊」「新飯一定不識歷史」變成角色定論。此項仍只記研究線索；沒有直播時刻、地域轉播表、重播／線上存取或實際觀眾名單證據。

## 來源邊界與入庫差異

- 新增1個日本テレビ官方節目資料來源、1項群體主張及1個群體事件；未新增具名成員候選、人年或日期presence。
- 官方頁列出的播出日與節目內容可直接引用；節目參與者姓名、答題結果、節目逐字稿、收視人數、全國播送狀態及玩家是否收看仍未知。
- 節目頁面所說「初期／新成員」及新舊粉絲定位不等於正式成員名冊或人口調查；本項不能代替逐名成員年度資料。
- 本項research-only；未修改runtime、存檔、replay或凍結0.11。指定驗證器只檢查資料完整性，不驗證遊戲可玩性。
`;

const source = {
  id: ids.source, title: '日本テレビ官方節目資料：AKBINGO!「AKB48大年表クイズ」', url,
  published_at: '2010-07-14', publication_date_status: 'The official episode archive labels this entry as broadcast on 2010-07-14; the archive page publication timestamp is not shown.',
  retrieved_at: '2026-11-16', source_level: 'A_official_broadcaster_episode_archive_directly_opened',
  observed_via: 'Directly opened Nippon TV AKBINGO! episode archive. The page labels 2010-07-14 as the broadcast date and describes an AKB48 history quiz framed as an early-members versus new-members contest, with footage from the first concert and audition period. Its copy appeals to both long-time and newer fans, which is a program description rather than audience-survey evidence. The page also previews a third No Sleeves challenge featuring 高橋みなみ, but this batch does not verify the challenge outcome, full broadcast footage, participants, audience response, regional carriage or viewing availability.',
  content_sensitivity: 'Public broadcast guide metadata; no private member or viewer data.', rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [ids.claim], retrieval_status: 'Direct official NTV archive page opened; no episode video, regional carriage schedule, viewing metrics or complete cast list reviewed.',
};
const claim = {
  id: ids.claim,
  claim: '日本テレビ官方《AKBINGO!》節目資料把2010-07-14列作放送日，並介紹「AKB48大年表クイズ」：初期成員與新成員以AKB48過往作答對決，頁面宣傳會公開首場演唱會及甄選時期影像，並把節目定位為早期粉絲與近期入坑者都可觀看的內容。這是官方節目介紹，不是觀眾調查；不據此推斷答題名單、答案、收視、全國播送或任何玩家實際觀看。',
  source_ids: [ids.source], event_date: '2010-07-14', known_since: '2010-07-14', valid_from: null, valid_to: null,
  date_precision: 'The NTV archive labels 2010-07-14 as the broadcast date; the page’s publication timestamp and exact broadcast time are not shown.',
  verification_status: 'Directly opened Nippon TV archive states the episode date and summarizes the history quiz, old/new member framing, and archival footage.',
  claim_type: '2010_AKBINGO_AKB48_HISTORY_QUIZ_EARLY_AND_NEW_MEMBERS', module: 'GROUP_PUBLIC_WORK_AND_FAN_MEMORY', sensitivity: 'normal',
  content_sensitivity: 'Public television-program description only.', rights_status: 'limited_factual_paraphrase_only',
  scope: 'The archive’s audience-facing description is not an audience survey or proof of reception. It gives no participant list, exact quiz answers, clip duration, viewing figures, time-shift access, regional carriage, or player exposure. The separate No Sleeves/Takahashi challenge wording is preview copy and its outcome is unverified.',
  content_review_status: 'A fictional newer fan may first encounter early group history through archival footage; an older fan may remember only fragments; a shift worker, student or overseas viewer may miss the broadcast and hear of it later or never see it. These are optional authored player routes, not claims about actual fans. Research-only.',
};
const event = {
  id: ids.event, generation: null, member_ids: [], member_names_ja: [], event_date: '2010-07-14', known_since: '2010-07-14',
  kind: 'official_ntv_akbingo_history_quiz_early_and_new_members', source_ids: [ids.source], claim_ids: [ids.claim],
  verification_status: 'Nippon TV’s official archive lists a 2010-07-14 AKBINGO! broadcast and describes the AKB48 history quiz plus first-concert/audition footage. The program listing does not identify the participating members or prove individual audience reception.',
  actual_attendance: 'not_applicable; television episode listing, with no audience size, complete cast, regional carriage or viewer-level access evidence',
  playability: 'research_only; can inspire optional first-contact, rediscovery or missed-broadcast routes, but no fan identity, memory, viewing or reaction is presumed and no runtime branch has been implemented.',
  scope_note: 'Group-level television content. “Early members versus new members” and appeal to long-time/recent fans are official program framing, not complete cohort lists or survey results. The separate Takahashi challenge is preview copy and is not counted as a completed member topic.',
};
const matrixRow = {
  id: ids.matrix, subject: '2010《AKBINGO!》AKB48大年表クイズ：初期與新成員共同回看團體歷史', year_range: '2010-07-14',
  claim_ids: [ids.claim], claim_source: files.claims,
  research_status: '日本テレビ官方節目資料列2010-07-14並介紹初期成員vs新成員的大年表quiz、首場演唱會與甄選影像。頁面對新舊粉絲的定位屬節目文案，不是收視調查；無完整參演名單、答題、地域播送或個人觀看證據。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '若未來接入遊戲，須容納不同入坑年份、年齡及可及性：玩家可首次接觸早期影像、已有片段記憶、錯過播出後才補看或略過。不可按新飯／老飯身份預定知識或情緒；目前無具名參演名單、準確播出時間、地域轉播、重播或觀看資料。此研究topic不新增成員人年，也未接runtime／存檔／replay。',
  evidence: [`${files.sources}#${ids.source}`, `${files.claims}#${ids.claim}`, `${files.events}#${ids.event}`, reportPath],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Official broadcaster copy establishes the listed episode/content only. “For old and new fans” is promotional audience framing, not measured reception; runtime remains a gap.',
};

const backupDir = path.resolve(root, 'output/r15/backups/h331-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) copyFileSync(path.resolve(root, file), path.join(backupDir, path.basename(file)));
copyFileSync(path.resolve(root, 'scripts/validate-r15-research.mjs'), path.join(backupDir, 'validate-r15-research.mjs'));

data.sources.push(source); data.claims.push(claim); data.events.push(event); data.matrix.rows.push(matrixRow);
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only','not_applicable_reference_study'].includes(row.runtime_status)).length;
writeFileSync(path.resolve(root, reportPath), report, 'utf8');
write(files.sources, data.sources); write(files.claims, data.claims); write(files.events, data.events); write(files.matrix, data.matrix);

const latest = 'H331: Nippon TV’s official AKBINGO! archive records a 2010-07-14 AKB48 history quiz framed around early and new members, with first-concert and audition footage. Adds one official source, one group claim and one research-only group event; no named members or person-years are inferred.';
Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: 'H331', latest_batch: 'H331', latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_duplicate_member_rows_removed: 0, latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0,
  latest_batch_member_event_rows_promoted: 0, latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [],
  latest_batch_identity_records_added: 0, latest_batch_completed_member_topics: 0, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: [], latest_batch_member_year_pairs: [], latest_batch_topic_counts: {},
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H331 data ingested; run the permitted research validator before reporting final integrity status.', research_validation_run_at: null,
});
write(files.summary, data.summary);
console.log(JSON.stringify({ batch: 'H331', sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberEvents: data.summary.member_event_candidates, matrix: data.matrix.counts, backup: backupDir, report: reportPath }, null, 2));
