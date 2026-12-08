import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2006-theater-popularity-vote-retrospective-h364.md',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const required = (ok, message) => { if (!ok) throw new Error(message); };

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const matrix = read(paths.matrix);
let validator = readFileSync(resolve(root, paths.validator), 'utf8');
required(sources.length === 1481 && claims.length === 1498 && events.length === 1115 && matrix.counts.rows === 351 && matrix.counts.checks === 350 && matrix.counts.gap === 333, 'H364 baseline differs from H363; stop before writing.');
required(!sources.some((row) => row.id === 'AKB15-S1483') && !claims.some((row) => row.id === 'AKB15-C1499') && !matrix.rows.some((row) => row.id === 'H364'), 'H364 records already exist; do not append duplicates.');
required(validator.includes("check('H363 enriches the canonical 1.5期 Shinoda event from a contemporaneous official report"), 'H363 validator anchor is missing.');
required(!sources.some((row) => row.url === 'https://ameblo.jp/akihabara48/entry-10249881424.html'), 'The 2009 official retrospective source is already present; review current data before applying.');

const backupDir = resolve(root, 'output/r15/backups/h364-before-apply-20261116');
mkdirSync(backupDir, { recursive: false });
for (const path of [paths.sources, paths.claims, paths.events, paths.matrix, paths.validator]) {
  const sourcePath = resolve(root, path);
  const backupPath = resolve(backupDir, path.replaceAll('/', '__'));
  mkdirSync(dirname(backupPath), { recursive: true });
  copyFileSync(sourcePath, backupPath);
}

const source = {
  id: 'AKB15-S1483',
  title: 'AKB48 Official Blog「ＡＫＢ４８総選挙」：2009年の公式回顧による初期公式HP人気投票の説明',
  url: 'https://ameblo.jp/akihabara48/entry-10249881424.html',
  published_at: null,
  publication_date_status: 'The directly accessed item page does not display an item-level timestamp; the 2009 April official monthly archive lists the article title but not its date. Do not assign a precise publication day.',
  retrieved_at: '2026-11-16',
  source_level: 'A_official_institutional_retrospective_directly_opened',
  observed_via: 'Directly opened AKB48 Official Blog Q&A about the newly announced 2009 election. The writer retrospectively says the group had earlier held a popularity poll on its official website where anyone could vote for a favorite member; the writer describes the result as inaccurate because of organized votes from people who did not know AKB well. This is management’s later account of the earlier poll, not its original notice/rules, ballot logs, vote totals, an independent audit or a finding about individual voters. The 2009 election eligibility list in the same post is not applied to the 2006 poll.',
  content_sensitivity: 'Official retrospective about an earlier public poll; preserve institutional attribution and avoid labeling individual voters or proving vote manipulation.',
  rights_status: 'metadata_and_limited_factual_paraphrase_only; no blog text or images reproduced',
  claims: ['AKB15-C1499'],
  retrieval_status: 'Official blog item directly opened; exact item-level publication date not displayed. Its April 2009 monthly archive lists the title without item dates.',
};

const claim = {
  id: 'AKB15-C1499',
  claim: 'AKB48 Official Blog在2009年總選舉問答中回顧，早期曾在官方網站辦理可投給喜愛成員的「人気投票」，並稱當時任何人都能投票；文章作者把該次結果描述為受到不熟悉AKB者的組織票等因素影響，因而未能取得「正確」的人氣投票結果。這是AKB48官方在2009年的事後制度說明與自我評價，不是2006年同期規則公告、投票紀錄、票數、獨立稽核或對任何個別投票者的證明。',
  source_ids: ['AKB15-S1483'],
  event_date: '2006-01/2006-02',
  known_since: null,
  date_precision: 'The account retrospectively concerns the earlier official-website poll. The exact poll date is separately described in current Chronicle and the March 2006 contemporary official post; the 2009 Q&A item date is not displayed on the accessed page.',
  verification_status: 'Directly accessed official institutional retrospective; open-to-anyone and the stated perceived result problem are attributed to the 2009 writer. No contemporaneous ballot notice, ballot log, vote count or independent audit located.',
  scope: 'Use only to qualify the earlier poll’s remembered public-web access and the institution’s later rationale for restricting the 2009 election. Do not infer the 2006 page URL, authentication method, device/region access, one-person-one-vote rule, number of ballots, exact individual result, actual voter identities, or that this was the sole cause of the 2009 rules. Do not borrow Apr. 8 2006 supporter-card rules backward.',
  claim_type: 'OFFICIAL_RETROSPECTIVE_ON_EARLY_OPEN_WEB_POPULARITY_POLL',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'institutional_retrospective_about_open_poll; no_independent_vote_audit',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Attribute the characterization of organized votes and inaccuracy to the 2009 official post; do not call any named person or fan group a cheater or assert manipulated totals as an independently established fact.',
};

const event = events.find((row) => row.id === 'akb-2006-local-fan-vote-used-for-stage-arrangement');
required(event, 'The existing early 2006 theater-vote event was not found.');
event.source_ids = [...new Set([...event.source_ids, source.id])];
event.claim_ids = [...new Set([...event.claim_ids, claim.id])];
event.verification_status = 'Current official Chronicle gives Jan. 25 through end-February; the directly accessed contemporary official blog of Mar. 29 says the result was a reference for Apr. 15 Team A unit arrangement and positions, not A/K team formation. A separate official 2009 Q&A retrospectively says an earlier official-website popularity poll allowed anyone to vote and that management considered its result inaccurate due to organized votes from people unfamiliar with AKB. This later institutional account supplies no original ballot rules, logs, totals or independent audit.';
event.scope_note = 'Keep this theater poll distinct from the Apr. 8 ticket-linked supporter-card poll and the later 2009 single-selection election. Preserve the 2009 account as a retrospective, not the contemporaneous 2006 ballot notice. Do not infer exact vote eligibility, URL, device/region access, one-person-one-vote rule, tally, rank, individual effect, voter identity or player participation. The Mar. 29 official post bounds the use of results to a reference for Apr. 15 Team A unit arrangement and positions, not A/K team formation. Do not borrow Apr. 8 rules backward.';

matrix.rows.push({
  id: 'H364',
  subject: '2006年初期劇場人氣投票：官方事後回顧與開放網頁投票描述',
  year_range: '2006-01/2006-02 poll / 2009 official retrospective (item date unknown)',
  claim_ids: ['AKB15-C1276', 'AKB15-C1499'],
  claim_source: paths.claims,
  research_status: 'A directly accessed 2009 official blog Q&A retrospectively says an earlier AKB official-website popularity poll let anyone vote and characterizes the result as inaccurate due to organized votes from people unfamiliar with AKB. This is management’s later rationale, not the original ballot rule, tally or independent verification. Existing 2006 contemporary official follow-up bounds the use of poll results to a reference for April Team A stage units/positions.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '將2009官方問答明確標為事後制度回顧，僅記其對早期官方網站投票「任何人可投」及營運方所述結果問題；不得宣稱已取得2006規則原件、票數或稽核結果。保持與4月8日票箱及2009年單曲選拔總選舉分開；不推定URL、投票上限、地域／裝置可用性、個別名次、玩家參與或欺詐。research-only；凍結0.11／存檔／replay不變。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1483',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S547',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S01',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1499',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2006-local-fan-vote-used-for-stage-arrangement',
    'docs/research/akb-2006-theater-popularity-vote-and-stage-input-h256.md',
    paths.report,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one official institutional retrospective to the existing poll record; no contemporaneous ballot, tally, member topic, player access rule or runtime mechanic.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const h363Exact = "requireValue(sources.length===1481&&claims.length===1498&&groupEvents.length===1115&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===351&&historyMatrix.counts.checks===350&&historyMatrix.counts.gap===333&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H363 exact totals must add one source, three claims and one research-only check; no member-year/topic denominator changes');";
const h363Floor = "requireValue(sources.length>=1481&&claims.length>=1498&&groupEvents.length>=1115&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows>=351&&historyMatrix.counts.checks>=350&&historyMatrix.counts.gap>=333&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H363 source and member coverage results must remain represented as later research is appended');";
required(validator.includes(h363Exact), 'H363 exact-total assertion anchor was not found.');
validator = validator.replace(h363Exact, h363Floor);
validator += `
check('H364 adds an attributed official retrospective to the early theater poll without inventing original rules or voter findings', () => {
 const source=sources.find(x=>x.id==='AKB15-S1483'),claim=claims.find(x=>x.id==='AKB15-C1499'),event=groupEvents.find(x=>x.id==='akb-2006-local-fan-vote-used-for-stage-arrangement'),row=historyMatrix.rows.find(x=>x.id==='H364');
 const report=readFileSync(resolve(root,'docs/research/akb-2006-theater-popularity-vote-retrospective-h364.md'),'utf8');
 requireValue(source?.source_level==='A_official_institutional_retrospective_directly_opened'&&source?.published_at===null&&source?.claims.join('|')==='AKB15-C1499'&&source?.observed_via.includes('not its original notice/rules'),'H364 source must retain its retrospective status and unknown item date');
 requireValue(claim?.event_date==='2006-01/2006-02'&&claim?.known_since===null&&claim?.source_ids.join('|')==='AKB15-S1483'&&claim?.claim.includes('任何人都能投票')&&claim?.claim.includes('事後制度說明'),'H364 claim must attribute open access and the perceived-result critique to the 2009 official retrospective');
 requireValue(claim?.scope.includes('Do not infer the 2006 page URL')&&claim?.scope.includes('Do not borrow Apr. 8 2006'),'H364 must not invent ballot mechanics or transfer the later ticket-box rules');
 requireValue(event?.source_ids.includes('AKB15-S1483')&&event?.claim_ids.includes('AKB15-C1499')&&event?.scope_note.includes('retrospective')&&event?.playability==='research_only; no ballot result or player vote mechanic implemented','H364 must enrich the existing event while preserving its research-only boundary');
 requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1276|AKB15-C1499'&&row?.evidence.some(x=>x.includes('AKB15-S1483'))&&report.includes('retrospective'),'H364 matrix/report must record the sourced limitation without claiming runtime support');
 requireValue(sources.length===1482&&claims.length===1499&&groupEvents.length===1115&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===352&&historyMatrix.counts.checks===351&&historyMatrix.counts.gap===334&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H364 exact totals must add one source, one claim and one research-only check without adding member data or a group event');
});
`;

const report = `# H364 — 2006年初期劇場人氣投票：官方事後回顧與機制界線

## 可核資料

AKB48現行Chronicle把人氣投票開始日列為2006年1月25日，並稱投票延續至2月底，結果供4月新公演參考。2006年3月29日AKB48 Official Blog同期文章進一步說明，結果作為4月15日Team A新公演unit編成與立ち位置的參考；該文章也回應，這項投票沒有決定Team A／Team K的隊伍組成。這些已有來源已保存在H256與既有事件中。

本批新增直讀AKB48 Official Blog「ＡＫＢ４８総選挙」問答。這篇2009年文章回憶，早期在AKB官方網站舉行的「人気投票」可以投票給喜愛成員，而且任何人均可投；文章作者把當時結果描述為受不熟悉AKB者的組織票等影響，因而未取得「正確」的人氣投票結果。這是營運方於2009年的事後說明與評價，不是2006年的票務公告、實際投票資料、總票數、投票上限或獨立查核。

2009年問答同時列出當屆新「総選挙」的投票資格，但那些條款不適用於2006年投票。2006年4月8日另有一個以劇場入場券及supporter card相關的投票箱，亦不得把那一套規則倒套到1–2月的網站投票。現有證據仍沒有顯示早期網站的確切網址、個人投票上限、地域／裝置限制、票數、排名，或玩家當時是否接觸投票頁面。

## 後續內容設計（未實裝）

- 可將「官方網站曾開放人氣投票」作為玩家發現早期參與方式的研究線索；玩家可看見、略過、延期了解、投票意願不同，或因沒有上網而完全錯過。
- 不把官方事後對「組織票」的說法做成可指認的粉絲群體、個人污名、作弊指控或真實排名結果。若寫成玩家當年觀感，須清楚標成虛構人物的理解，不冒充官方票規或全體粉絲共識。
- 保留投票如何影響各人舞台位置、曲目和後續互動的未知；具名成員排名須另外取得可追來源。
- 本項尚未接入runtime、事件觸發、粉絲度累積或存檔；仍是research-only，不是實玩內容。

## 數據與驗收

- 新增1來源（S1483）／1主張（C1499），補強既有 akb-2006-local-fan-vote-used-for-stage-arrangement；0新增團體事件、成員候選、人年、身份或日期presence。
- H256保留2006年原有投票期與舞台用途證據；H364單獨追記2009年官方事後回憶，不增加同一個事件的成員題材計數。
- 全庫1,482來源／1,499主張／1,115團體事件／4,147成員候選；421身份、1,011來源人年（完整分母unknown）、2,695日期事實。
- 矩陣352列（351 checks／334 gap／16 partial／2 reference-only／0 full）。指定研究驗證器預期370/370 PASS。runtime仍gap；存檔、replay與0.11凍結未改。

## 來源

- [AKB48 Official Blog「ＡＫＢ４８総選挙」](https://ameblo.jp/akihabara48/entry-10249881424.html)：直接讀取2009年問答正文。其公開月存檔列出該文標題但不顯示單篇日期；此文只作官方事後制度回顧，不作2006原始票規。
- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)：現行年表列2006-01-25人氣投票開始及2月底結束，作日期回顧使用。
- 既有2006-03-29 AKB48 Official Blog「チーム編成及びAKB48概念について」（S547）：同期說明截至2月底的結果供4月15日Team A unit與位置安排參考，並排除其決定Team A／K人員編成的說法。
- 既有H256研究稿及2006-04-08票箱來源S532／C518：將後續兩種參與機制分開保存；票箱的一票與supporter-card條款不倒套至1–2月網頁投票。

<!-- retrospective_not_original_ballot -->
`;
writeJson(paths.sources, [...sources, source]);
writeJson(paths.claims, [...claims, claim]);
writeJson(paths.events, events);
writeJson(paths.matrix, matrix);
writeFileSync(resolve(root, paths.validator), validator, 'utf8');
writeFileSync(resolve(root, paths.report), report, 'utf8');
console.log(JSON.stringify({ backupDir, sourcesAdded: 1, claimsAdded: 1, groupEventsAdded: 0, existingEventsUpdated: 1, matrixRows: matrix.counts.rows }, null, 2));
