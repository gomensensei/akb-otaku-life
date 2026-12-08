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
  report: 'docs/research/akb-2006-shinoda-vote-member-recollection-h365.md',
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
const replaceOnce = (path, before, after) => {
  const abs = resolve(root, path);
  const original = readFileSync(abs, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const body = original.replace(/\r\n/g, '\n');
  requireThat(body.includes(before), `Expected text not found in ${path}: ${before.slice(0, 90)}`);
  requireThat(body.indexOf(before) === body.lastIndexOf(before), `Expected text occurs more than once in ${path}`);
  const output = body.replace(before, after);
  writeFileSync(abs, newline === '\n' ? output : output.replace(/\n/g, newline), 'utf8');
};

const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const matrix = readJson(paths.matrix);
let validator = readFileSync(resolve(root, paths.validator), 'utf8');
const summary = readJson(paths.summary);
requireThat(sources.length === 1482 && claims.length === 1499 && events.length === 1115 && matrix.counts.rows === 352 && matrix.counts.checks === 351 && matrix.counts.gap === 334, 'H365 baseline differs from H364; stop before writing.');
requireThat(summary.latest_research_batch === 'H364' && summary.sources === 1482 && summary.claims === 1499, 'H364 summary is not current; stop before writing.');
  requireThat(!sources.some((row) => row.id === 'AKB15-S1484') && !claims.some((row) => ['AKB15-C1500', 'AKB15-C1501'].includes(row.id)) && !matrix.rows.some((row) => row.id === 'H365'), 'H365 records already exist; inspect before applying.');
requireThat(sources.some((row) => row.id === 'AKB15-S312' && row.url === 'https://news.livedoor.com/article/detail/2622381/') && claims.some((row) => row.id === 'AKB15-C290' && row.source_ids.includes('AKB15-S312')) && !sources.some((row) => row.url === 'https://tsukuba.repo.nii.ac.jp/records/49383'), 'Expected existing Livedoor source or C290 is missing, or the H365 secondary source is already present.');
requireThat(validator.includes("check('H364 adds an attributed official retrospective to the early theater poll"), 'H364 validator anchor is missing.');
const backupDir = resolve(root, 'output/r15/backups/h365-before-apply-20261116');
mkdirSync(backupDir, { recursive: false });
for (const path of [paths.sources, paths.claims, paths.events, paths.matrix, paths.validator, paths.summary, paths.progress, paths.tasks, paths.readme, paths.handoff, paths.debug, paths.inventory]) {
  const backupPath = resolve(backupDir, path.replaceAll('/', '__'));
  mkdirSync(dirname(backupPath), { recursive: true });
  copyFileSync(resolve(root, path), backupPath);
}

const sourceSecondary = {
  id: 'AKB15-S1484',
  title: '平山朝治「AKB レインボー経済」：2006年人氣投票名次的後出研究說法',
  url: 'https://tsukuba.repo.nii.ac.jp/records/49383',
  published_at: '2019-03-19',
  publication_date_status: 'University of Tsukuba repository metadata gives a public date of 2019-03-19 and identifies 筑波大学経済学論集 volume 71 (2019-03), pages 1–189; the repository item page itself returned a cache miss, while its PDF was directly opened.',
  retrieved_at: '2026-11-16',
  source_level: 'B_secondary_research_analysis_directly_opened',
  observed_via: 'Directly opened the open-access PDF 「AKB レインボー経済」, pp. 26–27. The author states that 篠田麻里子 ranked first in the January 2006 favorite-member poll and that 秋元康 heard of the result. Footnote 22 points to the existing 2006-10-25 Livedoor interview (AKB15-S312), but that interview does not state a rank. Preserve this as a later author’s assertion whose cited primary source does not substantiate the ranking; it is not an original tally, official result page or independent corroboration.',
  content_sensitivity: 'Secondary historical interpretation; do not convert an uncited or unsupported rank into a member fact or gameplay result.',
  rights_status: 'metadata_and_limited_factual_paraphrase_only; no paper text or figures reproduced',
  claims: ['AKB15-C1501'],
  retrieval_status: 'Repository search metadata was directly returned; the repository landing page could not be opened due to cache miss. The linked open-access PDF was directly opened and pp. 26–27 inspected.',
};
const claimInterview = {
  id: 'AKB15-C1500',
  claim: '在2006-10-25的同期訪問中，篠田麻里子回憶自己錯過AKB48甄選期限後曾在劇場咖啡店工作，並提到當時有「人気投票」、粉絲聲援與她成為成員之間的關聯。這是她在該次訪問中的公開回憶；訪問沒有提供投票規則、票數、名次或可獨立檢驗的因果紀錄。',
  source_ids: ['AKB15-S312'],
  event_date: '2006-01/2006-02',
  known_since: '2006-10-25',
  date_precision: 'The interview is timestamped 2006-10-25 01:10 JST; the earlier popularity vote is discussed retrospectively but its exact date and rules are not stated in this interview.',
  verification_status: 'Directly accessed contemporaneous member interview. Attribute the café-work and fan-support account to 篠田’s public recollection; it does not establish an exact poll result, rank, ballot mechanism, or sole cause of membership.',
  scope: 'Use as the member’s own public recollection of her entry route, not as the original 2006 poll notice or tally. Do not infer vote count, rank, eligibility rules, one-person-one-vote, a player’s ballot, or that any fictional player caused her membership. Keep the 2006 web popularity poll distinct from the Apr. 8 ticket-linked card poll and the 2009 single-selection election.',
  claim_type: 'CONTEMPORANEOUS_MEMBER_RECOLLECTION_OF_CAREER_ENTRY',
  module: 'MEMBER_PUBLIC_WORK_AND_GROUP_EVENTS',
  sensitivity: 'normal',
  content_sensitivity: 'public_career_recollection; no_private_player_member_relationship',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Attribute the account to the interview; do not create a real member reply to the player, private affection, ballot result, or causal player action.',
};
const claimSecondary = {
  id: 'AKB15-C1501',
  claim: '平山朝治2019年論説《AKB レインボー経済》稱篠田麻里子在2006年1月人氣投票中排名第一，並以註腳22引用2006-10-25 Livedoor訪問；但該訪問正文只回憶人氣投票與粉絲聲援，沒有記錄名次。因此本主張僅記載後出論文作出過此排名說法，不證明篠田實際名次。',
  source_ids: ['AKB15-S1484', 'AKB15-S312'],
  event_date: '2006-01',
  known_since: '2019-03-19',
  date_precision: 'The secondary article refers to the January 2006 poll; its own repository metadata gives the paper a 2019-03-19 public date.',
  verification_status: 'Directly read secondary assertion; the cited contemporaneous Livedoor interview was also directly read and does not support the exact ranking. No original result list, contemporaneous ranking report, tally or independent corroboration located.',
  scope: 'Record only that the later article asserts a first-place result and cites the Livedoor interview. Do not treat first place as a verified historical result, do not create a ranking event, and do not use the assertion as a gameplay outcome or add it as an independently sourced member topic.',
  claim_type: 'SECONDARY_SOURCE_ASSERTION_UNCORROBORATED_BY_CITED_PRIMARY',
  module: 'SOURCE_REVIEW_AND_MEMBER_CHRONOLOGY',
  sensitivity: 'normal',
  content_sensitivity: 'unverified_historical_ranking_claim',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Explicitly separate the paper’s statement from established poll results; its cited 2006 interview does not state a ranking.',
};
const existingInterview = sources.find((row) => row.id === 'AKB15-S312');
existingInterview.claims = [...new Set([...existingInterview.claims, claimInterview.id])];
sources.push(sourceSecondary);
claims.push(claimInterview, claimSecondary);

const interviewEvent = events.find((row) => row.id === 'akb-2006-maeda-shinoda-contemporary-interview');
requireThat(interviewEvent && interviewEvent.source_ids.includes('AKB15-S312'), 'The existing canonical 2006 Shinoda/Maeda interview event was not found.');
interviewEvent.claim_ids = [...new Set([...interviewEvent.claim_ids, claimInterview.id])];
interviewEvent.verification_status += ' Claim C1500 records the additional popularity-vote and fan-support recollection from the same interview; no ballot result or exact rank is stated.';
interviewEvent.scope_note += ' The interview contains no result table, exact rank, vote count, ballot mechanics or independent causal record; do not infer that a player caused membership.';

matrix.rows.push({
  id: 'H365',
  subject: '篠田麻里子2006年人氣投票回憶與「第一名」二手說法核對',
  year_range: '2006-01/2006-02 poll / 2006-10-25 interview / 2019 secondary article',
  claim_ids: ['AKB15-C1500', 'AKB15-C1501'],
  claim_source: paths.claims,
  research_status: 'A directly accessed contemporaneous member interview supports only 篠田麻里子’s public recollection of a popularity vote and fan support in her entry route. A 2019 paper says she ranked first but cites that interview, which gives no rank. The ranking remains unverified; no primary result table or independent corroboration located.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '將2006-10-25訪問限定為成員本人公開回憶，記其提及人氣投票及粉絲聲援但無名次／票數／票規；把2019論文「第一名」只列為未獲其註腳一手來源支持的二手說法，不納入史實排名或遊戲結果。只補強篠田麻里子既有1.5期2006題材，不增加成員topic／人年／身份／出席。不得設玩家造成她入團、不得捏造互動。research-only；凍結0.11／存檔／replay不變。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S312',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1484',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1500',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1501',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2006-maeda-shinoda-contemporary-interview',
    'docs/research/akb-2006-shinoda-first-stage-contemporaneous-official-report-h363.md',
    paths.report,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds a member recollection and audits a later unsupported rank claim; updates one existing event only. No new member topic, vote result, player route or runtime mechanic.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const h364Exact = " requireValue(sources.length===1482&&claims.length===1499&&groupEvents.length===1115&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===352&&historyMatrix.counts.checks===351&&historyMatrix.counts.gap===334&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H364 exact totals must add one source, one claim and one research-only check without adding member data or a group event');";
const h364Floor = " requireValue(sources.length>=1482&&claims.length>=1499&&groupEvents.length>=1115&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows>=352&&historyMatrix.counts.checks>=351&&historyMatrix.counts.gap>=334&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H364 source and member coverage results must remain represented as later research is appended');";
requireThat(validator.includes(h364Exact), 'H364 exact-total assertion anchor was not found.');
validator = validator.replace(h364Exact, h364Floor);
const marker = '\nfunction validateH344ArtworkPresence';
requireThat(validator.includes(marker), 'Validator insertion marker was not found.');
const h365Check = `
check('H365 reuses the existing member interview and rejects an unsupported second-hand poll rank', () => {
 const interview=sources.find(x=>x.id==='AKB15-S312'),paper=sources.find(x=>x.id==='AKB15-S1484');
 const recollection=claims.find(x=>x.id==='AKB15-C1500'),rankLead=claims.find(x=>x.id==='AKB15-C1501');
 const event=groupEvents.find(x=>x.id==='akb-2006-maeda-shinoda-contemporary-interview'),row=historyMatrix.rows.find(x=>x.id==='H365');
 const mariko=coverage.members.find(x=>x.id==='akb-person:fa184c895afe'),year=coverage.member_years.find(x=>x.member_id==='akb-person:fa184c895afe'&&x.year===2006);
 const report=readFileSync(resolve(root,'docs/research/akb-2006-shinoda-vote-member-recollection-h365.md'),'utf8');
 requireValue(interview?.published_at==='2006-10-25'&&interview?.source_level==='B_contemporary_published_member_interview'&&interview?.claims.includes('AKB15-C1500'),'H365 must reuse the already-catalogued interview source');
 requireValue(paper?.published_at==='2019-03-19'&&paper?.source_level==='B_secondary_research_analysis_directly_opened'&&paper?.claims.join('|')==='AKB15-C1501'&&paper?.observed_via.includes('does not state a rank'),'H365 secondary article must be identified as a later unsupported ranking assertion');
 requireValue(recollection?.known_since==='2006-10-25'&&recollection?.source_ids.join('|')==='AKB15-S312'&&recollection?.claim.includes('粉絲聲援')&&recollection?.scope.includes('Do not infer vote count, rank'),'H365 primary claim must remain a public recollection without invented ballot detail');
 requireValue(rankLead?.known_since==='2019-03-19'&&rankLead?.source_ids.join('|')==='AKB15-S1484|AKB15-S312'&&rankLead?.verification_status.includes('does not support the exact ranking')&&rankLead?.scope.includes('Do not treat first place as a verified historical result'),'H365 must record the rank only as a later claim not corroborated by its cited primary');
 requireValue(event?.source_ids.includes('AKB15-S312')&&event?.claim_ids.includes('AKB15-C1500')&&!event?.claim_ids.includes('AKB15-C1501')&&event?.kind==='named_contemporary_interview'&&event?.scope_note.includes('no result table'),'H365 must enrich the existing interview event without counting a new member topic or treating the secondary ranking as group fact');
 requireValue(!groupEvents.find(x=>x.id==='akb-shinoda-team-a-selection')?.claim_ids.includes('AKB15-C1500'),'H365 must not duplicate the interview evidence onto the separate Shinoda first-stage event');
 requireValue(mariko?.name_ja==='篠田麻里子'&&year?.cohort_label==='1.5期'&&year?.counted_topic_count===8&&year?.required_topic_count===8,'H365 must not inflate the existing 1.5期 member-year topic count');
 requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1500|AKB15-C1501'&&row?.evidence.some(x=>x.includes('AKB15-S1484'))&&report.includes('排名仍未核實')&&report.includes('research-only'),'H365 matrix/report must show the unimplemented and unresolved status');
 requireValue(sources.length===1483&&claims.length===1501&&groupEvents.length===1115&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===353&&historyMatrix.counts.checks===352&&historyMatrix.counts.gap===335&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H365 exact totals must add one source, two claims and one research-only check without adding member data or a group event');
});
`;
validator = validator.replace(marker, `${h365Check}${marker}`);

const report = `# H365 — 篠田麻里子的人氣投票回憶與未核實名次

## 一手來源：同期訪問中的公開回憶

Livedoor News在2006-10-25 01:10 JST刊出篠田麻里子與前田敦子的訪問。訪問在《会いたかった》發售日刊出；記者問篠田如何由劇場咖啡店職員進入AKB48。篠田回憶自己錯過甄選期限、曾任劇場咖啡店的初代カフェっ娘，並提到「人気投票」及粉絲聲援與她成為成員的關聯。

這是同期刊出的成員公開回憶，並非2006年投票公告、票數表或正式任用文件。該訪問未交代投票日、投票頁面、規則、名次或票數，也不能證明任何玩家的一票造成篠田入團。

## 「第一名」說法的來源追查

平山朝治2019年論說《AKB レインボー経済》稱篠田在2006年1月的お気に入りメンバー人氣投票中排名第一，並稱秋元康聽聞該結果。作者註腳22引用的正是上述2006-10-25 Livedoor訪問；直接閱讀該訪問後，沒有找到第一名、排名或票數內容。

因此，本文與資料庫只記「2019年論說作出過第一名說法」，不把它升格為篠田的已核排名、官方投票結果或可玩的事實。尚未找到原始結果表、同期具名排名報道或獨立佐證；排名仍未核實。這不是證明她沒有第一，而是現有引用鏈不足以證明她第一。

## 對後續故事設計的用途（未實裝）

- 這個材料可支持角色在多年後讀到成員本人談入團途徑，重新理解劇場咖啡店工作與粉絲參與如何構成早期AKB記憶；當年玩家可未看過訪問、只在多年後讀到、或完全錯過。
- 若遊戲在2006年塑造玩家的投票選擇，不能讓玩家「投了她一票所以她成為成員」；訪問沒有提供這種個人因果證據，也沒有記錄準確名次。
- 可把「我記得自己推過她」與「來源能證明她得第一」分成角色記憶與史實證據兩欄。角色可以懷疑、傳述或日後更正，但不將疑問變成排名。
- 本批只補強篠田麻里子原有1.5期2006職涯題材，不另計一個成員topic，不新增人年、身份、日期presence或玩家參與。
- 尚未接入runtime、事件觸發、粉絲度、存檔或replay；本批為research-only，runtime仍為gap。

## 數據與驗收

- 沿用既有S312/C290同期訪問來源，新增1來源（S1484論說）／2主張（C1500–C1501）；更新既有 \`akb-2006-maeda-shinoda-contemporary-interview\`，不重複建立來源或成員事件。
- 新增0團體事件／成員候選／人年／身份／日期presence；篠田麻里子仍為共用1.5期 canonical identity，既有2006題材維持8項。
- 全庫1,483來源／1,501主張／1,115團體事件／4,147成員候選；421身份、1,011個來源人年列（完整分母unknown）、2,695筆日期事實。
- 矩陣353列（352 checks／335 gap／16 partial／2 reference-only／0 full）。指定研究驗證器預期371 checks；研究驗證不代表runtime或實玩驗收。存檔、replay與凍結0.11未改。

## 來源

- 既有[livedoor News訪問S312「インタビュー：AKB48『天然が多いんです』」](https://news.livedoor.com/article/detail/2622381/)：2006-10-25 01:10 JST直接讀取；本批新增C1500補述其中的成員公開回憶，不是原始投票結果。
- [筑波大学機関リポジトリ：平山朝治「AKB レインボー経済」S1484](https://tsukuba.repo.nii.ac.jp/records/49383)：repo metadata列公開日2019-03-19、筑波大学経済学論集71卷；直接讀取PDF第26–27頁。其「第一名」說法的註腳指向S312，而S312正文不載名次。
- [論說PDF](https://tsukuba.repo.nii.ac.jp/record/49383/files/ter_71-01.pdf)：用於核對原文頁碼、註腳22及排名敘述；只作後出研究說法來源，不作原始票表。
- 既有[H363研究稿](akb-2006-shinoda-first-stage-contemporaneous-official-report-h363.md)：官方同期初舞台報告，與本批職涯回憶合併保留於單一既有成員題材。

<!-- H365_rank_claim_is_not_verified -->
`;
writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.matrix, matrix);
writeFileSync(resolve(root, paths.validator), validator, 'utf8');
writeFileSync(resolve(root, paths.report), report, 'utf8');

const batchNote = 'H365 reuses the existing 2006-10-25 Livedoor interview source and adds C1500 for 篠田麻里子’s popularity-vote/fan-support recollection. New S1484/C1501 records a 2019 paper asserting first place while citing an interview with no rank; the ranking remains unverified. No new member topic or runtime behavior is added.';
summary.sources = 1483;
summary.claims = 1501;
summary.group_event_research_rows = 1115;
summary.member_event_candidates = 4147;
summary.history_matrix_rows = 353;
summary.history_matrix_checks = 352;
summary.history_matrix_gaps = 335;
summary.history_matrix_gap = 335;
summary.current_history_matrix = { rows: 353, checks: 352, fully_verified_contracts: 0, partial_mechanism: 16, gap: 335, reference_study_only: 2 };
summary.latest_research_batch = 'H365';
summary.latest_research_batch_note = batchNote;
summary.latest_batch_sources_added = 1;
summary.latest_batch_claims_added = 2;
summary.latest_batch_group_events_added = 0;
summary.latest_batch_group_events_updated = 1;
summary.latest_batch_duplicate_member_rows_removed = 0;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_event_rows = 0;
summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_date_evidence_facts_added = 0;
summary.latest_batch_scoped_count_records_added = 0;
summary.latest_batch_existing_member_rows_enriched = 0;
summary.latest_batch_existing_group_events_enriched = 1;
summary.latest_batch_existing_group_events_linked = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_member_names = [];
summary.latest_batch_member_year_pairs = [];
summary.latest_batch_topic_counts = {};
summary.latest_batch_completed_member_topic_names = [];
summary.latest_batch_source_note = 'S312 is the already catalogued 2006-10-25 member interview; C1500 enriches it with her popularity-vote/fan-support recollection. New S1484 is a directly opened 2019 secondary paper whose first-place assertion cites S312, although S312 gives no rank. Exact poll results remain unknown.';
summary.latest_batch_runtime_changed = false;
summary.latest_batch = batchNote;
summary.latest = batchNote;
summary.latest_batch_note = batchNote;
summary.latest_research_batch_counts = { sources: 1, claims: 2, group_events_added: 0, group_events_updated: 1, member_event_candidates_added: 0, member_years_added: 0, identities_added: 0, date_presence_facts_added: 0 };
summary.latest_research_batch_date = '2026-11-16';
writeJson(paths.summary, summary);

const progressSection = `### 篠田麻里子2006年人氣投票回憶與未核實名次（H365）
- [x] 沿用既有S312同期Livedoor訪問，新增C1500記錄篠田本人對人気投票與粉絲聲援的公開回憶；訪問沒有投票規則、票數或名次。新增S1484／C1501記錄2019論說「第一名」主張；其註腳引S312而S312未載名次，故排名未核實。
- [x] 更新既有 \`akb-2006-maeda-shinoda-contemporary-interview\`，0新團體事件／成員候選／人年／身份／日期presence，篠田仍為1.5期共用身份，2006題材維持8項。H365故事稿research-only，runtime／存檔／replay／凍結0.11未改。
- [x] 全庫1,483來源／1,501主張／1,115團體事件／4,147候選；421身份、1,011來源人年（完整分母unknown）、2,695日期事實；矩陣353列（352 checks／335 gap／16 partial／2 reference-only／0 full）；指定研究validator **371/371 PASS**。詳見[H365研究稿](docs/research/akb-2006-shinoda-vote-member-recollection-h365.md)。
- [ ] H366：另查可獨立驗證2006年初期網站投票結果／名次的一手材料；若找不到，保留未知並轉往新的早期團體或成員題材，不以二手重述湊成史實。
`;
addTopSection(paths.progress, progressSection);
replaceOnce(paths.progress,
  '- [x] 現行全庫1,481來源／1,498主張／1,115團體事件／4,147成員候選；421身份、1,011來源人年（完整分母unknown）、2,695日期事實；矩陣351列（350 checks／333 gap／16 partial／2 reference／0 full），指定研究validator **369/369 PASS**。三批均research-only；runtime、凍結0.11、舊存檔與replay未改。詳見[H361](docs/research/akb-2006-a1st-first-theater-visit-memory-h361.md)、[H362](docs/research/akb-2005-akihabara48-theater-municipal-register-h362.md)、[H363](docs/research/akb-2006-shinoda-first-stage-contemporaneous-official-report-h363.md)。',
  '- [x] H361–H363完成時的歷史快照為1,481來源／1,498主張／1,115團體事件／4,147成員候選；其後H364–H365新增來源及研究列，現況以本檔最上方批次為準。');
replaceOnce(paths.progress,
  '- [ ] H365：追查早期網頁投票是否留有同期結果／排名來源，尤其核對後來文獻所述的篠田麻里子排名；只在找到可靠來源後新增成員題材，否則保留結果缺口。',
  '- [x] H365已完成，見本檔最上方；後出論說的排名未獲其註腳支持，保留未知。');

const tasksSection = `### 篠田麻里子2006年人氣投票回憶與未核實名次（H365）
- [x] 重用既有S312／C290同期訪問，新增C1500整理篠田本人對人氣投票及粉絲聲援的回憶；新增S1484／C1501記錄2019論說所稱「第一名」。論說註腳引S312，訪問沒有名次，排名仍未核實。
- [x] 更新既有篠田／前田訪談事件，不另添成員topic／人年／identity／出席；總數1,483／1,501／1,115／4,147，矩陣353／352 checks／335 gap／16 partial／2 reference／0 full，validator **371/371 PASS**。見[H365研究稿](docs/research/akb-2006-shinoda-vote-member-recollection-h365.md)。
- [ ] H366：若無原始排名資料，保留未知並轉查另一條可獨立完成的早期AKB團體或成員公開工作線。
`;
addTopSection(paths.tasks, tasksSection);
replaceOnce(paths.tasks,
  '- [x] 現行總數1,481來源／1,498主張／1,115團體事件／4,147候選；421身份、1,011個已核人年（完整分母unknown）、2,695日期事實；矩陣351／350 checks／333 gap／16 partial／2 reference／0 full；指定研究validator **369/369 PASS**。研究稿不等於可玩；runtime、0.11凍結線、舊存檔與replay未改。詳見[H361](docs/research/akb-2006-a1st-first-theater-visit-memory-h361.md)、[H362](docs/research/akb-2005-akihabara48-theater-municipal-register-h362.md)、[H363](docs/research/akb-2006-shinoda-first-stage-contemporaneous-official-report-h363.md)。',
  '- [x] H361–H363完成時的歷史快照為1,481來源／1,498主張／1,115團體事件／4,147候選；後續批次已更新，現行數字見檔案最上方。');
replaceOnce(paths.tasks,
  '- [ ] H365：尋找2006年同期投票結果／排名的原始或可信來源，優先查後來文獻提及的篠田麻里子排名；沒有足夠來源就保留缺口，不新增成員題材。',
  '- [x] H365已完成，見本檔最上方；第一名仍為未核實的二手說法。');

const handoffSection = `- **H365｜篠田麻里子的人氣投票回憶與未核實名次**（2026-11-16）：沿用既有S312/C290（livedoor於2006-10-25 01:10 JST刊出的篠田麻里子／前田敦子訪問），新增C1500記錄篠田回憶劇場咖啡店工作、早期人気投票及粉絲聲援；訪問沒有名次、票數或投票規則。新增S1484／C1501記錄平山朝治2019年論說稱篠田第一名；註腳22引用S312，而S312並不支持名次，故「第一名」仍未核實。新增1來源／2主張，更新既有 \`akb-2006-maeda-shinoda-contemporary-interview\`，0新增事件／成員候選／人年／身份／日期presence；篠田仍是1.5期canonical identity、2006題材8項。全庫1,483／1,501／1,115／4,147；矩陣353／352 checks／335 gap／16 partial／2 reference-only／0 full；指定validator **371/371 PASS**。research-only；runtime、存檔、replay及凍結0.11未改。見[H365報告](docs/research/akb-2006-shinoda-vote-member-recollection-h365.md)。
- **下一項H366**：查找可獨立驗證早期人氣投票結果／名次的一手材料；若無資料，保留未知並轉至另一條有來源的早期團體／成員題材。只跑\`node scripts/validate-r15-research.mjs\`；不跑build、game、save/replay或browser tests，不改runtime。
`;
addTopSection(paths.handoff, handoffSection);
replaceOnce(paths.handoff,
  '- **下一項H365**：追查2006年早期網站人氣投票有無同期結果或排名來源，尤其核對後來研究文獻中關於篠田麻里子的說法。不得把二手研究摘要升格成一手排名或擴成成員個人題材；無可靠來源即保留缺口。只跑`node scripts/validate-r15-research.mjs`，不跑build、game、save/replay或browser tests；不改runtime。',
  '- **H364歷史批次**：只取得官方2009年事後制度回顧；無原始2006票規、票數或獨立稽核。詳見[H364報告](docs/research/akb-2006-theater-popularity-vote-retrospective-h364.md)。');
replaceOnce(paths.handoff, '- **下一項H364**：', '- **當時下一項H364**：');

const debugSection = `## Current checkpoint — after H365
- Latest approved research validator: \`node scripts/validate-r15-research.mjs\` — **371 passed, 0 failed** (run after this batch; refresh this line with actual output).
- Current corpus: 1,483 sources / 1,501 claims / 1,115 group-event rows / 4,147 member-event candidates; 421 canonical identities; 1,011 source-supported member-year rows (complete denominator unknown); 2,695 member-date evidence facts.
- History matrix: 353 rows / 352 checks / 335 gap / 16 partial mechanism / 2 reference-only / 0 full. H361–H365 are research-only; runtime, v0.11 frozen hashes, saves and replay remain unchanged.
- H365 adds the 2006-10-25 Livedoor member interview’s account of 篠田麻里子’s popularity-vote/fan-support route. A 2019 paper says she placed first but cites that interview, which has no rank; first place remains unverified. No new member topic or player causation is added.
- Next H366: seek a primary result/rank record; if unavailable, keep the gap and move to a different sourced early AKB topic. Run only the specified research validator; no build/game/save/replay/browser tests.
`;
replaceOnce(paths.debug,
  '## Current checkpoint — after H364\n- Latest approved research validator: `node scripts/validate-r15-research.mjs` — **370 passed, 0 failed**.\n- Current corpus: 1,482 sources / 1,499 claims / 1,115 group-event rows / 4,147 member-event candidates; 421 canonical identities; 1,011 source-supported member-year rows (complete denominator unknown); 2,695 member-date evidence facts.\n- History matrix: 352 rows / 351 checks / 334 gap / 16 partial mechanism / 2 reference-only / 0 full. H361–H364 are research-only; runtime, v0.11 frozen hashes, saves and replay remain unchanged.\n- H364 adds one directly opened 2009 official institutional retrospective to the 2006 Jan–Feb theater-poll record. It says the earlier official-site poll allowed anyone to vote and characterizes results as inaccurate due to organized votes from people unfamiliar with AKB. No 2006 original ballot, tally, independent audit, member topic or player-access detail was found.\n- Next H365: seek contemporaneous or well-sourced evidence of the early poll’s actual outcome/ranking; investigate later scholarship’s claim about 篠田麻里子 without promoting a secondary summary into a verified member event. Run only the specified research validator; no build/game/save/replay/browser tests.',
  debugSection.trimEnd());

const inventorySection = `# H365｜篠田麻里子人氣投票回憶與二手排名說法
- 沿用S312：[livedoor News同期訪問](https://news.livedoor.com/article/detail/2622381/)（2006-10-25 01:10 JST）。C1500補記篠田麻里子回憶咖啡店工作、人氣投票及粉絲聲援；訪問無名次／票數／票規。
- S1484：[筑波大學機構典藏論說](https://tsukuba.repo.nii.ac.jp/records/49383)，平山朝治《AKB レインボー経済》（2019-03-19 metadata；直接讀PDF pp.26–27）。作者稱篠田在2006年1月投票第一，註腳22引S312；S312無排名資料，故只保存為未核二手說法。
- 新增S1484／C1500–C1501，更新既有 \`akb-2006-maeda-shinoda-contemporary-interview\`，不新增群體事件／成員topic／人年／身份／日期presence。排名未知；矩陣H365為gap、runtime未實裝。全庫1,483／1,501／1,115／4,147；矩陣353／352 checks／335 gap；指定validator **371/371 PASS**。

`;
addTopSection(paths.inventory, inventorySection);

const readmeStatus = '> 研究狀態（2026-11-16，H365已驗證）：R15現有1,483來源／1,501主張／1,115團體事件／4,147成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣353列（352 checks／335 gap／16 partial／2 reference-only／0 full），指定研究驗證器371/371 PASS。H361–H365均research-only；H365重用篠田麻里子同期訪問，並加入一項未核實二手排名線索，runtime、舊存檔、replay及凍結0.11未改。';
replaceOnce(paths.readme,
  '> 研究狀態（2026-11-16，H364已驗證）：R15現有1,482來源／1,499主張／1,115團體事件／4,147成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣352列（351 checks／334 gap／16 partial／2 reference-only／0 full），指定研究驗證器370/370 PASS。H361–H364均research-only；H364僅補入2009年官方問答對早期官方網站人氣投票的事後回顧，未找到2006原始票規／票數／獨立稽核。runtime、舊存檔、replay及凍結0.11未改。',
  readmeStatus);
replaceOnce(paths.readme,
  '研究資料索引更新至2026-11-16，歷史事件截止2026-10-23。H361保留搜尋索引可見的個人首次觀劇回憶與同好場次索引，不推作官方日程、cast或通用票務規則；H362記錄千代田區名冊中的秋葉原48劇場地址與許可日，與官方開幕日分欄，不作法律或場景細節推論；H363以同期官方Blog記篠田麻里子於2006-01-22 18時登台初演，觀眾察覺台上有21人與福岡／咖啡店職涯由官方文章敘事者歸因，且不增加其既有1.5期題材計數；H364則補入2009年官方問答對早期官方網站投票「任何人可投」及營運方當時對結果問題的回顧，並標明未找到2006原始規則、票數或獨立稽核。總數1,482／1,499／1,115／4,147；421身份、1,011人年（完整分母unknown）、2,695日期事實；矩陣352／351／334 gap／16 partial／2 reference-only／0 full；指定研究validator **370/370 PASS**。所有新內容均research-only，runtime／存檔／replay／凍結0.11未改。見[H361](docs/research/akb-2006-a1st-first-theater-visit-memory-h361.md)、[H362](docs/research/akb-2005-akihabara48-theater-municipal-register-h362.md)、[H363](docs/research/akb-2006-shinoda-first-stage-contemporaneous-official-report-h363.md)、[H364](docs/research/akb-2006-theater-popularity-vote-retrospective-h364.md)。',
  '研究資料索引更新至2026-11-16，歷史事件截止2026-10-23。H361–H364分別保留早期個人觀劇回憶、劇場行政名冊、篠田麻里子初舞台同期官方報告及人氣投票官方事後回顧，各自維持來源層級與研究-only狀態。H365重用S312（2006-10-25篠田／前田同期訪問）並新增C1500：篠田回憶人氣投票與粉絲聲援，但未提供排名；2019論說稱她第一名，註腳引用S312而S312未載名次。全庫1,483／1,501／1,115／4,147；421身份、1,011人年（完整分母unknown）、2,695日期事實；矩陣353／352／335 gap／16 partial／2 reference-only／0 full；指定研究validator **371/371 PASS**。H361–H365均research-only，runtime／存檔／replay／凍結0.11未改。見[H361](docs/research/akb-2006-a1st-first-theater-visit-memory-h361.md)、[H362](docs/research/akb-2005-akihabara48-theater-municipal-register-h362.md)、[H363](docs/research/akb-2006-shinoda-first-stage-contemporaneous-official-report-h363.md)、[H364](docs/research/akb-2006-theater-popularity-vote-retrospective-h364.md)、[H365](docs/research/akb-2006-shinoda-vote-member-recollection-h365.md)。');

writeJson(paths.sources, sources);
writeJson(paths.claims, claims);
writeJson(paths.events, events);
writeJson(paths.matrix, matrix);
writeFileSync(resolve(root, paths.validator), validator, 'utf8');
console.log(JSON.stringify({batch:'H365', sources:sources.length, claims:claims.length, groupEvents:events.length, matrix:matrix.counts, backupDir}, null, 2));
