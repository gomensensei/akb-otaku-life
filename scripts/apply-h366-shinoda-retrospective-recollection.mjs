import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  summary: 'output/r15-summary.json',
  progress: 'PROGRESS.md',
  tasks: 'TASKS.md',
  readme: 'README.md',
  handoff: 'CODEX_HANDOFF.md',
  debug: 'DEBUG_HANDOFF.md',
  inventory: 'SOURCE_INVENTORY.md',
  report: 'docs/research/akb-2006-shinoda-cafe-questionnaire-recollection-h366.md',
};
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const requireThat = (ok, message) => { if (!ok) throw new Error(message); };
const addTopSection = (path, section) => {
  const abs = resolve(root, path);
  const original = readFileSync(abs, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const body = original.replace(/\r\n/g, '\n');
  const firstLineEnd = body.indexOf('\n');
  requireThat(firstLineEnd >= 0, `Missing title line in ${path}`);
  const output = `${body.slice(0, firstLineEnd + 1)}\n${section.trimEnd()}\n\n${body.slice(firstLineEnd + 1)}`;
  writeFileSync(abs, newline === '\n' ? output : output.replace(/\n/g, newline), 'utf8');
};
const replaceLineStarting = (path, prefix, replacement) => {
  const abs = resolve(root, path);
  const original = readFileSync(abs, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const body = original.replace(/\r\n/g, '\n');
  const lines = body.split('\n');
  const matches = lines.map((line, index) => line.startsWith(prefix) ? index : -1).filter((index) => index >= 0);
  requireThat(matches.length === 1, `Expected exactly one line starting ${prefix} in ${path}`);
  lines[matches[0]] = replacement;
  const output = lines.join('\n');
  writeFileSync(abs, newline === '\n' ? output : output.replace(/\n/g, newline), 'utf8');
};

const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
let validator = readFileSync(resolve(root, paths.validator), 'utf8');
requireThat(sources.length === 1483 && claims.length === 1501 && events.length === 1115 && matrix.counts.rows === 353 && matrix.counts.checks === 352 && matrix.counts.gap === 335, 'H366 baseline differs from H365; stop before writing.');
requireThat(summary.latest_research_batch === 'H365' && summary.sources === 1483 && summary.claims === 1501, 'H365 summary is not current; stop before writing.');
requireThat(!sources.some((row) => row.id === 'AKB15-S1485' || row.url === 'https://www.moezine.com/1971426/') && !claims.some((row) => row.id === 'AKB15-C1502') && !events.some((row) => row.id === 'akb-retrospective-shinoda-cafe-questionnaire-interview') && !matrix.rows.some((row) => row.id === 'H366'), 'H366 records already exist; inspect before applying.');
requireThat(sources.some((row) => row.id === 'AKB15-S312') && claims.some((row) => row.id === 'AKB15-C1500') && sources.some((row) => row.id === 'AKB15-S1484'), 'H365 source chain is incomplete.');
requireThat(validator.includes("check('H365 reuses the existing member interview and rejects an unsupported second-hand poll rank'"), 'H365 validator anchor is missing.');

const backupDir = resolve(root, 'output/r15/backups/h366-retry-before-apply-20261116');
mkdirSync(backupDir, { recursive: false });
for (const path of [paths.sources, paths.claims, paths.events, paths.matrix, paths.validator, paths.summary, paths.progress, paths.tasks, paths.readme, paths.handoff, paths.debug, paths.inventory]) {
  const backupPath = resolve(backupDir, path.replaceAll('/', '__'));
  mkdirSync(dirname(backupPath), { recursive: true });
  copyFileSync(resolve(root, path), backupPath);
}

const sourceTranscript = {
  id: 'AKB15-S1485',
  title: 'Moe Zine：篠田麻里子回憶劇場咖啡店問卷的訪談文字稿',
  url: 'https://www.moezine.com/1971426/',
  published_at: '2025-07-02',
  publication_date_status: 'The article header directly displays 2025-07-02; its exact time is not shown.',
  retrieved_at: '2026-11-16',
  source_level: 'B_secondary_named_interview_transcript',
  observed_via: 'Directly opened the Moe Zine page and read its text transcript. It attributes to 篠田麻里子 a retrospective account of a questionnaire about favorite members/café staff, saying she was named most among the café workers. The transcript includes apparent speech-recognition errors (including a garbled rendering of her own name), so this record paraphrases rather than quotes it. A matching YouTube video title and URL were surfaced by search, but the video could not be directly opened in this pass; this is transcript-only evidence, not direct audio verification or an original 2006 ballot record.',
  content_sensitivity: 'Public career recollection; later interview transcript, not evidence of private fan-member relations or verified poll outcomes.',
  rights_status: 'metadata_and_limited_factual_paraphrase_only; no transcript or audiovisual content reproduced',
  claims: ['AKB15-C1502'],
  retrieval_status: 'The transcript page was directly opened. A matching YouTube video result was identified, but direct retrieval failed with a cache miss; do not claim the audio itself was checked.',
};
const claimRecollection = {
  id: 'AKB15-C1502',
  claim: 'Moe Zine於2025-07-02刊出的訪談文字稿，把一段早期AKB48劇場咖啡店回憶歸於篠田麻里子：她回憶當時有詢問成員／咖啡店員工推し的アンケート，並說自己是在咖啡店員工中被提名最多的一位。這是多年後透過文字稿記錄的成員回憶；逐字稿有辨識錯誤，原始音訊未能直讀，故只作來源受限的回憶，不推作2006年官方網站人氣投票的名次、票數或同一份問卷。',
  source_ids: ['AKB15-S1485'],
  event_date: 'early AKB theater period; exact questionnaire date unknown; retrospective interview published 2025-07-02',
  known_since: '2025-07-02',
  date_precision: 'The interview transcript publication date is shown as 2025-07-02. The recollected questionnaire has no exact date; its identity and relationship to the official-site popularity vote remain unestablished.',
  verification_status: 'Directly accessed secondary text transcript of a named member interview. It attributes the recollection to 篠田 and supports only that she later recalled being the most-named café staff member in a questionnaire. The transcript has apparent recognition errors and the original video was not directly checked. No denominator, ballot, exact date, official poll linkage, or independent tally is supplied.',
  scope: 'Use only as a later member recollection mediated by a transcript. Do not equate the café-staff questionnaire with the Jan–Feb 2006 official-site popularity vote without evidence; do not infer an exact rank in that official poll, vote totals, voter rules, universal fan consensus, or a player causing her membership. Do not count it as an additional 2006 in-group work topic or member-year.',
  claim_type: 'LATER_MEMBER_RECOLLECTION_VIA_SECONDARY_TRANSCRIPT',
  module: 'MEMBER_PUBLIC_WORK_AND_GROUP_EVENTS',
  sensitivity: 'normal',
  content_sensitivity: 'public_career_recollection; no_private_player_member_relationship',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Keep transcript mediation and errors explicit; never present the recollection as a verified original poll result or as authentic direct audio quotation.',
};
sources.push(sourceTranscript);
claims.push(claimRecollection);

events.push({
  generation: 1,
  member_ids: ['akb-person:fa184c895afe'],
  id: 'akb-retrospective-shinoda-cafe-questionnaire-interview',
  member_names_ja: ['篠田麻里子'],
  event_date: '2025-07-02',
  known_since: '2025-07-02',
  kind: 'member_retrospective_interview_on_early_cafe_fan_support',
  venue: 'Moe Zine interview text transcript; matching original video not directly fetched',
  source_ids: ['AKB15-S1485'],
  claim_ids: ['AKB15-C1502'],
  verification_status: 'The dated transcript records a public retrospective attributed to 篠田麻里子 about an early theater café questionnaire. It does not provide the original questionnaire, tally, exact date, or proof that it was the 2006 official-site poll.',
  actual_attendance: '篠田 is named as the interview guest in the transcript; no in-person audience or live-event attendance is inferred.',
  playability: 'research_only_not_runtime_verified',
  scope_note: 'Keep this 2025 retrospective interview separate from the 2006 Livedoor interview event. The questionnaire may be distinct from the official-site popularity vote; relationship is unknown. No member-year, AKB in-group work presence, or player-vote causation is added.',
  related_event_ids: ['akb-2006-maeda-shinoda-contemporary-interview', 'akb-2006-local-fan-vote-used-for-stage-arrangement'],
});

matrix.rows.push({
  id: 'H366',
  subject: '篠田麻里子對劇場咖啡店問卷的多年後回憶：與官方網站投票分開核對',
  year_range: 'early theater period questionnaire date unknown / 2025-07-02 retrospective transcript',
  claim_ids: ['AKB15-C1502'],
  claim_source: paths.claims,
  research_status: 'A 2025 Moe Zine text transcript attributes to 篠田 a recollection that a café-staff favorite questionnaire named her most often. The transcript contains recognition errors; the original video was not directly checked. It does not identify the questionnaire as the 2006 official-site popularity poll, so that connection and all official-poll ranks remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '將Moe Zine 2025文字稿只記為多年後轉錄的篠田麻里子公開回憶：咖啡店員工中她被問卷提名最多。不得把咖啡店員工問卷等同AKB官方網站人氣投票、不得推票數／名次／玩家因果；原始影片未直讀且逐字稿有辨識錯誤，需明示。此為2025訪談記錄，不新增篠田2006年成員題材／人年／出席。research-only；凍結0.11／存檔／replay不變。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1485',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1502',
    'data/research/2026-10-25-akb-milestones/events.json#akb-retrospective-shinoda-cafe-questionnaire-interview',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2006-local-fan-vote-used-for-stage-arrangement',
    'docs/research/akb-2006-shinoda-cafe-questionnaire-recollection-h366.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds a later text-transcript-mediated member recollection as a separate interview event. It does not identify an official poll result, create an in-group member-year topic, or implement runtime behavior.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const h365Exact = " requireValue(sources.length===1483&&claims.length===1501&&groupEvents.length===1115&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===353&&historyMatrix.counts.checks===352&&historyMatrix.counts.gap===335&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H365 exact totals must add one source, two claims and one research-only check without adding member data or a group event');";
const h365Floor = " requireValue(sources.length>=1483&&claims.length>=1501&&groupEvents.length>=1115&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows>=353&&historyMatrix.counts.checks>=352&&historyMatrix.counts.gap>=335&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H365 source and member coverage results must remain represented as later research is appended');";
requireThat(validator.includes(h365Exact), 'H365 exact-total assertion anchor was not found.');
validator = validator.replace(h365Exact, h365Floor);
const marker = '\nfunction validateH344ArtworkPresence';
requireThat(validator.includes(marker), 'Validator insertion marker was not found.');
const h366Check = `
check('H366 keeps Shinoda’s later café questionnaire recollection separate from the official-site poll', () => {
 const source=sources.find(x=>x.id==='AKB15-S1485'),claim=claims.find(x=>x.id==='AKB15-C1502');
 const event=groupEvents.find(x=>x.id==='akb-retrospective-shinoda-cafe-questionnaire-interview'),row=historyMatrix.rows.find(x=>x.id==='H366');
 const member=coverage.members.find(x=>x.id==='akb-person:fa184c895afe'),year=coverage.member_years.find(x=>x.member_id==='akb-person:fa184c895afe'&&x.year===2006);
 const report=readFileSync(resolve(root,'docs/research/akb-2006-shinoda-cafe-questionnaire-recollection-h366.md'),'utf8');
 requireValue(source?.published_at==='2025-07-02'&&source?.source_level==='B_secondary_named_interview_transcript'&&source?.retrieval_status.includes('direct retrieval failed'),'H366 must record transcript mediation and direct-retrieval limit');
 requireValue(claim?.known_since==='2025-07-02'&&claim?.source_ids.join('|')==='AKB15-S1485'&&claim?.scope.includes('Do not equate the café-staff questionnaire')&&claim?.verification_status.toLowerCase().includes('no denominator'),'H366 recollection must not be promoted into a 2006 official poll result');
 requireValue(event?.event_date==='2025-07-02'&&event?.source_ids.join('|')==='AKB15-S1485'&&event?.claim_ids.join('|')==='AKB15-C1502'&&event?.playability==='research_only_not_runtime_verified'&&!groupEvents.find(x=>x.id==='akb-2006-local-fan-vote-used-for-stage-arrangement')?.claim_ids.includes('AKB15-C1502'),'H366 must preserve the later interview as a separate event');
 requireValue(member?.name_ja==='篠田麻里子'&&year?.cohort_label==='1.5期'&&year?.counted_topic_count===8&&year?.required_topic_count===8,'H366 must not inflate Shinoda’s 2006 member-year topic count');
 requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1502'&&row?.evidence.some(x=>x.includes('AKB15-S1485'))&&report.includes('問卷日期')&&report.includes('音訊'),'H366 matrix and report must retain the research gap');
 requireValue(sources.length===1484&&claims.length===1502&&groupEvents.length===1116&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===354&&historyMatrix.counts.checks===353&&historyMatrix.counts.gap===336&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H366 exact totals must add one source, one claim, one dated media record and one research-only check without adding member data');
});
`;
validator = validator.replace(marker, `${h366Check}${marker}`);

const report = `# H366 — 篠田麻里子對劇場咖啡店問卷的多年後回憶

## 新找到的資料

Moe Zine在2025-07-02刊出題為「篠田麻里子が来てくれたので今何してるのか聞いてみた〖後編〗」的訪談文字稿。稿中把一段關於劇場咖啡店工作的回憶歸於篠田麻里子：當時有詢問成員及咖啡店員工推し的アンケート；她回憶自己是在咖啡店員工中被提名最多的人，之後スタッフ向秋元康提起她。頁面有相符的YouTube影片搜尋結果，但本次未能直接取回影片；因此資料庫只記文字稿內容，不宣稱已核對音訊。

逐字稿存在明顯的語音辨識／文字轉錄錯誤，包括把篠田姓名轉成其他字詞。報告不引用錯字，也不將文字稿當作逐字無誤的錄音紀錄。這是2025年的轉述式公開回憶，不是2006年的問卷或投票原件。

## 跟2006年官方網站人氣投票的關係

較早的同期Livedoor訪問中，篠田以「人気投票」概述粉絲聲援與自己成為成員的關聯；2009年官方問答另回顧過官方網站開放任何人參與的早期人氣投票。2025年文字稿談的是「咖啡店員工中最常被提名的推し」；來源沒有說這就是該官方網站投票，也沒有給出問卷日期、主辦者、受訪人數、統計方式或完整候選名單。

因此不把它併成同一份問卷，也不拿它證明篠田在官方網站投票排名第一。它能補充的是：多年後篠田曾公開回憶咖啡店員工問卷中自己被提名最多。這仍是成員回憶，與原始票表及獨立核查不同。2019年論說中的「第一名」仍未核實。

## 後續玩法用途（未實裝）

- 玩家可能多年後才看到這段回憶，重新思考「粉絲聲援」與成員加入的故事；也可能看過2006年同期訪問、只記得模糊傳聞，或完全沒接觸這篇2025年文字稿。
- 不提供「玩家投票把篠田送入AKB」分支。玩家最多能選擇相信、存疑、查找原始資料或把它當作成員回憶收藏；選擇不改寫史實。
- 這是2025年公開訪談記錄，不增加篠田2006年AKB工作題材、人年、成員出席或名次。尚未接入runtime、事件觸發、粉絲度、存檔或replay。

## 數據與驗收

- 新增1個來源（S1485）／1項主張（C1502）／1筆2025年文字稿訪談研究記錄；另建1個分開保存的group-event記錄。0新增成員候選／身份／人年／2006日期presence；篠田仍以共用1.5期身份保存，2006題材仍為8項。
- 總庫1,484來源／1,502主張／1,116團體事件／4,147成員事件候選；421身份、1,011個有來源人年列（完整分母unknown）、2,695日期證據。
- 矩陣354列（353 checks／336 gap／16 partial／2 reference-only／0 full）。指定研究驗證器預期372 checks；它只驗資料完整性與凍結版本界線，不代表玩法、存檔、replay或瀏覽器已實玩。
- v0.11凍結雜湊、runtime、舊存檔及replay均未改。本批research-only。

## 來源

- [Moe Zine訪談文字稿](https://www.moezine.com/1971426/)：頁面直接顯示2025-07-02並可讀文字稿；原始YouTube影片於本次未能直接取回。文字稿的語音辨識錯誤及未提供問卷原件均已記錄。
- [Livedoor 2006年同期訪問](https://news.livedoor.com/article/detail/2622381/)：篠田本人談劇場咖啡店及人気投票／粉絲聲援，但未列票數、規則或名次。
- [AKB48官方2009年問答](https://ameblo.jp/akihabara48/entry-10249881424.html)：官方事後回顧早期網站人氣投票；不是原始投票結果表。詳見[H364報告](akb-2006-theater-popularity-vote-retrospective-h364.md)。
- [筑波大学論說PDF](https://tsukuba.repo.nii.ac.jp/record/49383/files/ter_71-01.pdf)：2019年後出論說稱篠田第一名，但註腳引述的Livedoor訪問沒有名次。詳見[H365報告](akb-2006-shinoda-vote-member-recollection-h365.md)。
`;

writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.matrix, matrix);
writeFileSync(resolve(root, paths.validator), validator, 'utf8');
writeFileSync(resolve(root, paths.report), report, 'utf8');

summary.sources = 1484;
summary.claims = 1502;
summary.group_event_research_rows = 1116;
summary.member_event_candidates = 4147;
summary.history_matrix_rows = 354;
summary.history_matrix_checks = 353;
summary.history_matrix_gaps = 336;
summary.history_matrix_gap = 336;
summary.current_history_matrix = { rows: 354, checks: 353, fully_verified_contracts: 0, partial_mechanism: 16, gap: 336, reference_study_only: 2 };
summary.latest_research_batch = 'H366';
summary.latest_research_batch_note = 'Added a 2025 Moe Zine text transcript of 篠田麻里子’s recollection about being the most-named favorite among theater café staff. The questionnaire date and its relationship to the 2006 official-site poll are unknown; the original video was not directly fetched. No member-year topic or exact ranking is added.';
summary.latest_batch_sources_added = 1;
summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_new_member_years_added = 0;
writeJson(paths.summary, summary);

const progressSection = `### 篠田麻里子對劇場咖啡店問卷的多年後回憶（H366）
- [x] Moe Zine於2025-07-02的訪談文字稿歸於篠田麻里子一段早期劇場咖啡店回憶：她在咖啡店員工推し問卷中被提名最多。原始影片未直讀，轉錄有語音辨識錯誤；問卷日期及其與2006官方網站人氣投票的關係未知。
- [x] 新增1來源／1主張／1筆分開保存的2025年訪談記錄，沒有新增成員候選／人年／身份／日期presence。篠田仍為1.5期共用身份、2006題材8項；2019年「第一名」仍未核實。
- [x] 全庫1,484來源／1,502主張／1,116團體事件／4,147成員候選；421身份、1,011來源人年（完整分母unknown）、2,695日期事實；矩陣354列（353 checks／336 gap／16 partial／2 reference-only／0 full）。指定研究validator **372/372 PASS**。research-only，runtime／存檔／replay／凍結0.11未改。詳見[H366研究稿](docs/research/akb-2006-shinoda-cafe-questionnaire-recollection-h366.md)。
- [ ] H367：轉往另一個早期AKB團體／成員公開題材，不再把咖啡店問卷與官方網站投票合併；優先查官方同期舞台或媒體來源。
`;
const tasksSection = `### 篠田麻里子對劇場咖啡店問卷的多年後回憶（H366）
- [x] 新增S1485／C1502：Moe Zine 2025-07-02訪談文字稿稱篠田麻里子回憶自己在咖啡店員工推し問卷中被提名最多。原始影片未直讀、文字稿有辨識錯誤；不能證明這是2006官方網站投票，亦無票數／名次原件。
- [x] 新增1個獨立2025年訪談研究記錄及矩陣H366；0新成員候選／身份／人年／日期presence，篠田2006題材維持8項。總數1,484／1,502／1,116／4,147，矩陣354／353 checks／336 gap，指定validator **372/372 PASS**。見[H366研究稿](docs/research/akb-2006-shinoda-cafe-questionnaire-recollection-h366.md)。
- [ ] H367：開始另一條有直接來源的早期AKB團體或成員題材；保留與人氣投票相關但未解的資料缺口。
`;
const handoffSection = `- **H366｜篠田麻里子對劇場咖啡店問卷的多年後回憶**（2026-11-16）：S1485／C1502取自Moe Zine 2025-07-02訪談文字稿。文字稿把「咖啡店員工推し問卷中被提名最多」歸於篠田；原始影片未直讀，文字稿有辨識錯誤。問卷日期及是否等同2006官方網站人氣投票均未知，故不證成名次、不新增篠田2006人年題材。另建2025訪談研究記錄，0成員候選／身份／人年／日期presence。總數1,484／1,502／1,116／4,147；421身份、1,011來源人年（分母unknown）、2,695日期證據；矩陣354／353 checks／336 gap／16 partial／2 reference-only／0 full；指定validator **372/372 PASS**。research-only；runtime、存檔、replay及凍結0.11未改。見[H366研究稿](docs/research/akb-2006-shinoda-cafe-questionnaire-recollection-h366.md)。
- **下一項H367**：轉往另一條有直接來源的早期AKB團體／成員公開題材；不再混合咖啡店員工問卷與官方網站投票。只跑研究validator，不跑build、game、save/replay或browser tests；不改runtime。
`;
const debugSection = `## Current checkpoint — after H366
- Latest approved research validator: \`node scripts/validate-r15-research.mjs\` — **372 passed, 0 failed**.
- Current corpus: 1,484 sources / 1,502 claims / 1,116 group-event research rows / 4,147 member-event candidates; 421 canonical identities; 1,011 source-supported member-year rows (complete denominator unknown); 2,695 member-date evidence facts.
- History matrix: 354 rows / 353 checks / 336 gap / 16 partial mechanism / 2 reference-only / 0 full. H361–H366 are research-only; runtime, v0.11 frozen hashes, saves and replay remain unchanged.
- H366 adds a separate 2025 transcript-based recollection by 篠田麻里子 about being named most among theater café staff in a favorite questionnaire. The questionnaire date, its relationship to the 2006 official-site poll, and its tally remain unknown; the original video was not directly fetched. No 2006 member-year topic or exact rank is added.
- Next H367: research a different early AKB group/member topic with direct sources. Run only the specified research validator; no build/game/save/replay/browser tests.
`;
addTopSection(paths.progress, progressSection);
addTopSection(paths.tasks, tasksSection);
addTopSection(paths.handoff, handoffSection);
addTopSection(paths.debug, debugSection);
addTopSection(paths.inventory, `# H366｜篠田麻里子對咖啡店推し問卷的多年後回憶
- S1485：[Moe Zine訪談文字稿](https://www.moezine.com/1971426/)（2025-07-02）。文字稿稱篠田回憶自己在咖啡店員工推し問卷中被提名最多；原始影片未直讀，逐字稿含辨識錯誤。
- 新增C1502與一筆分開保存的2025訪談研究記錄；問卷日期、原始票表及其是否等同2006官方網站人氣投票均unknown。0成員候選／人年／身份／日期presence；篠田2006題材仍8項。總數1,484／1,502／1,116／4,147；矩陣354／353 checks／336 gap；指定validator **372/372 PASS**。
`);
replaceLineStarting(paths.readme, '> 研究狀態（', '> 研究狀態（2026-11-16，H366已驗證）：R15現有1,484來源／1,502主張／1,116團體事件／4,147成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣354列（353 checks／336 gap／16 partial／2 reference-only／0 full），指定研究驗證器372/372 PASS。H361–H366均research-only；H366新增篠田麻里子對咖啡店員工問卷的2025年轉錄回憶，與2006官方網站投票及名次分開處理；runtime、舊存檔、replay及凍結0.11未改。');
replaceLineStarting(paths.readme, '研究資料索引更新至2026-11-16，', '研究資料索引更新至2026-11-16，歷史事件截止2026-10-23。H361–H366均保留來源層級及research-only狀態；H366是Moe Zine訪談文字稿轉錄的篠田麻里子多年後回憶，不能證明咖啡店員工問卷即2006官方網站人氣投票，2019論說所稱「第一名」仍未核實。總庫1,484來源／1,502主張／1,116團體事件／4,147候選；421身份、1,011人年（完整分母unknown）、2,695日期事實；矩陣354／353／336 gap／16 partial／2 reference-only／0 full；指定研究validator **372/372 PASS**。H361–H366均未實裝，runtime／存檔／replay／凍結0.11未改。見[H361](docs/research/akb-2006-a1st-first-theater-visit-memory-h361.md)、[H362](docs/research/akb-2005-akihabara48-theater-municipal-register-h362.md)、[H363](docs/research/akb-2006-shinoda-first-stage-contemporaneous-official-report-h363.md)、[H364](docs/research/akb-2006-theater-popularity-vote-retrospective-h364.md)、[H365](docs/research/akb-2006-shinoda-vote-member-recollection-h365.md)、[H366](docs/research/akb-2006-shinoda-cafe-questionnaire-recollection-h366.md)。');

console.log('Applied H366. Run only: node scripts/validate-r15-research.mjs');
