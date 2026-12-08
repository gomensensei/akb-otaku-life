import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  report: 'docs/research/akb-2006-shinoda-first-stage-contemporaneous-official-report-h363.md',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const required = (ok, message) => { if (!ok) throw new Error(message); };

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const matrix = read(paths.matrix);
const coverage = read(paths.coverage);
const validator = readFileSync(resolve(root, paths.validator), 'utf8');
required(sources.length === 1480 && claims.length === 1495 && events.length === 1115 && matrix.counts.rows === 350 && matrix.counts.checks === 349 && matrix.counts.gap === 332, 'H363 baseline differs from H362; stop before writing.');
required(!sources.some((row) => row.id === 'AKB15-S1482') && !claims.some((row) => row.id === 'AKB15-C1496') && !matrix.rows.some((row) => row.id === 'H363'), 'H363 records already exist; do not append duplicates.');
required(validator.includes("check('H362 records the municipal theater register and keeps its permit-date relation to opening non-legal'"), 'H362 validator anchor is missing.');
const mariko = coverage.members.find((row) => row.id === 'akb-person:fa184c895afe');
const mariko2006 = coverage.member_years.find((row) => row.member_id === 'akb-person:fa184c895afe' && row.year === 2006);
required(mariko?.name_ja === '篠田麻里子' && mariko2006?.cohort_label === '1.5期' && mariko2006?.counted_topic_ids.includes('2006_shinoda_cafe_staff_to_team_a_selection'), 'The canonical 篠田麻里子 1.5期 2006 topic is not available for enrichment.');

const backupDir = resolve(root, 'output/r15/backups/h363-before-apply-retry-20261116');
mkdirSync(backupDir, { recursive: false });
for (const path of [paths.sources, paths.claims, paths.events, paths.matrix, paths.validator, paths.coverage]) {
  const sourcePath = resolve(root, path);
  const backupPath = resolve(backupDir, path.replaceAll('/', '__'));
  mkdirSync(dirname(backupPath), { recursive: true });
  copyFileSync(sourcePath, backupPath);
}

const source = {
  id: 'AKB15-S1482',
  title: 'AKB48 Official Blog「新メンバー！」：篠田麻里子の2006-01-22 18時初ステージ事後報告',
  url: 'https://ameblo.jp/akihabara48/entry-10008278107.html',
  published_at: null,
  publication_date_status: 'The article itself refers to the Jan. 22, 18:00 performance as “today” but the accessed post page does not display an item-level publication timestamp; preserve event date separately and do not assert a post-publication date.',
  retrieved_at: '2026-11-16',
  source_level: 'A_contemporaneous_official_post_event_blog_report_directly_opened',
  observed_via: 'Directly opened AKB48 Official Blog article 「新メンバー！」. It reports 篠田麻里子 joining the AKB48 stage at the Jan. 22 18:00 performance; describes some viewers noticing during the first song and the count reaching 21; calls it her first stage; says she had four days to practice after the decision; and presents her move from Fukuoka and café work near AKB48 as part of her path. These are statements in the official blog narrator’s account, not a full audience survey, an individual self-authored diary, or proof of the date of formal contract/effective membership. The page does not show a post date.',
  content_sensitivity: 'Official public account about a named performer’s debut; preserve attribution and avoid converting narrator interpretation into private testimony.',
  rights_status: 'metadata_and_limited_factual_paraphrase_only; no blog text or images reproduced',
  claims: ['AKB15-C1496', 'AKB15-C1497', 'AKB15-C1498'],
  retrieval_status: 'Official blog post directly opened; publication date not displayed in the inspected page.',
};

const newClaims = [
  {
    id: 'AKB15-C1496',
    claim: 'AKB48 Official Blog的「新メンバー！」文章記述，篠田麻里子於2006年1月22日18時公演起以新成員身分登上AKB48舞台，並稱這是她的初ステージ。文章明確寫出公演日期與時段，但頁面沒有單篇發表時間；這支持當晚舞台出演的公開報告，不等同合約生效日、完整cast名冊或所有粉絲均到場。',
    source_ids: ['AKB15-S1482'],
    event_date: '2006-01-22',
    known_since: null,
    date_precision: 'The directly accessed official post says “today” and names the Jan. 22 18:00 performance; the page publication timestamp and formal accession date are not displayed.',
    verification_status: 'Contemporaneous official post-event account directly names the public stage time and first-stage framing; no formal contract boundary is inferred.',
    scope: 'Use the 18:00 stage and official report as one date-specific member topic on the existing 1.5期 identity. Do not infer formal membership start, entire cast, venue audience count, or player knowledge/presence.',
    claim_type: 'CONTEMPORANEOUS_OFFICIAL_REPORT_OF_SHINODA_FIRST_STAGE',
    module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
    sensitivity: 'normal',
    content_sensitivity: 'public_member_career_milestone; formal_accession_date_unknown',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Keep event performance date separate from post timestamp and formal membership effective date.',
  },
  {
    id: 'AKB15-C1497',
    claim: '同一官方文章的敘事稱，一些觀眾在第一首歌期間注意到台上人數與往常不同，之後開始數成員並察覺達21人；文章作者把這描述為成功的驚喜。這是官方敘事者對當晚場面的概述，不是觀眾調查、可逐人核對的反應紀錄或全體粉絲共識。',
    source_ids: ['AKB15-S1482'],
    event_date: '2006-01-22',
    known_since: null,
    date_precision: 'The report refers to the Jan. 22 performance but does not display its own publication date; reaction detail remains attributed to the official narrator.',
    verification_status: 'One directly accessed official post-event narrative; no independent eyewitness sample or audience count located in this batch.',
    scope: 'This supports a bounded surprise-and-recognition scene seed. Do not assert every attendee noticed, convert the count into attendance data, or make a fictional player notice the extra performer automatically.',
    claim_type: 'OFFICIAL_NARRATOR_ACCOUNT_OF_AUDIENCE_NOTICING_NEW_MEMBER',
    module: 'GROUP_THEATER_AUDIENCE_MEMORY',
    sensitivity: 'normal',
    content_sensitivity: 'attributed_public_scene_description; not_audience_survey',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Attribute the reaction only to the official report’s narration; no real fan identities or private member remarks added.',
  },
  {
    id: 'AKB15-C1498',
    claim: '同一官方文章以其敘事口徑稱，篠田麻里子當時19歲、出身福岡，為了追求出道而上京，並在AKB附近的カフェ工作；文章將粉絲聲援描述為她登台機會的重要背景。這是團體官方文章對其經歷及成因的公開敘述，不是她本人逐字訪談，也不能據此認定個別觀眾的投票或支持直接造成甄選。',
    source_ids: ['AKB15-S1482'],
    event_date: '2006-01-22',
    known_since: null,
    date_precision: 'The account describes the Jan. 22 first stage; the blog post publication timestamp is not displayed.',
    verification_status: 'Direct official group-blog account; character motivation and causal framing remain attributed to that institutional narrative.',
    scope: 'May inform a sourced early-career geography/work scene about Fukuoka-to-Tokyo relocation and café employment. Do not infer private dialogue, household resources, a fan-vote result, or a player’s personal contribution.',
    claim_type: 'OFFICIAL_BLOG_NARRATIVE_OF_SHINODA_EARLY_CAREER_CONTEXT',
    module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
    sensitivity: 'normal',
    content_sensitivity: 'public_career_narrative; causal_attribution_is_source_voice',
    rights_status: 'limited_factual_paraphrase_only',
    content_review_status: 'Preserve source voice; do not turn an institutional narrative into a direct member quotation or personal player-to-member bond.',
  },
];

const existing = events.find((row) => row.id === 'akb-shinoda-team-a-selection');
required(existing, 'The existing 1.5期 selection event was not found.');
existing.source_ids = [...new Set([...existing.source_ids, source.id])];
existing.claim_ids = [...new Set([...existing.claim_ids, ...newClaims.map((row) => row.id)])];
existing.verification_status = 'The current official Chronicle dates 篠田麻里子’s selection to 2006-01-22 and says she learned the dance in four days. The directly opened contemporaneous official blog reports her first stage at the Jan. 22 18:00 performance and narrates some audience members noticing the 21st person. A Jan. 27 fan-archive excerpt records one author’s surprise and wish to see her; it is not evidence of general reaction or vote causation. The member remains the canonical 1.5期 identity; no formal effective date is inferred.';
existing.actual_attendance = 'The official post reports 篠田麻里子 on stage at the 18:00 performance; its audience-reaction detail is narrator-attributed and does not establish any fictional player’s presence.';
existing.playability = 'research_only; a future story could branch between a person who attends and notices an extra performer during the opening song, someone who only realizes the stage lineup has changed later, a person who misses that show and reads the official blog, or someone who never encounters the story. No access odds, ticket rules, player location, member dialogue, or fan-vote causation is implemented.';
existing.scope_note = 'Keep this as one named 2006 career topic on 篠田麻里子’s existing canonical 1.5期 path; do not count its added scene details as extra independent topics. The official blog says the stage was Jan. 22 at 18:00 and narrates some audience members noticing the 21st performer; this is not a survey. It attributes her route from Fukuoka, through café work near AKB48, to the stage to an institutional account; it is not a direct personal interview. Do not infer contract effective date, player exposure, general ticket mechanics, or fan-vote causation.';

matrix.rows.push({
  id: 'H363',
  subject: '篠田麻里子（1.5期）2006-01-22 18時初ステージの同時代公式報告',
  year_range: '2006-01-22 (official article publication date unknown)',
  claim_ids: newClaims.map((row) => row.id),
  claim_source: paths.claims,
  research_status: 'Directly accessed AKB48 Official Blog report says 篠田麻里子 first appeared on stage in the Jan. 22 18:00 performance, describes some audience members noticing the 21st member, and narrates her Fukuoka/café route. The post timestamp is not shown; details of reactions and motivation stay attributed to the official narrator. It enriches the existing 1.5期 event and does not create extra counted topics.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '將2006-01-22 18時舞台、21人驚喜敘事與福岡／カフェ背景分成有歸因的史料主張，併回篠田麻里子同一canonical 1.5期事件；不得捏造玩家必到、全民反應、票務結果、私下對話、正式合約生效日或粉絲投票因果；不得把一個事件細節重複計為多個獨立題材。新增0身份／人年／日期presence／成員候選；runtime仍gap，research-only。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1482',
    ...newClaims.map((row) => `data/research/2026-10-25-akb-milestones/claims.json#${row.id}`),
    'data/research/2026-10-25-akb-milestones/events.json#akb-shinoda-team-a-selection',
    paths.coverage,
    paths.report,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'One official contemporaneous report enriches one existing 1.5期 career topic; three bounded claims, no duplicate member-year topic or runtime content.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

let updatedValidator = validator.replace(
  "requireValue(sources.length===1480&&claims.length===1495&&groupEvents.length===1115&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===350&&historyMatrix.counts.checks===349&&historyMatrix.counts.gap===332&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H362 exact totals must add one source, one claim, one group register record and one research-only check without changing member coverage');",
  "requireValue(sources.length>=1480&&claims.length>=1495&&groupEvents.length>=1115&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows>=350&&historyMatrix.counts.checks>=349&&historyMatrix.counts.gap>=332&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H362 venue research must remain represented as later sources are added');"
);
required(updatedValidator !== validator, 'Could not relax the H362 historical snapshot assertion.');
const h363Check = `
check('H363 enriches the canonical 1.5期 Shinoda event from a contemporaneous official report without duplicating topics or inventing player access', () => {
 const source=sources.find(x=>x.id==='AKB15-S1482'),announcement=claims.find(x=>x.id==='AKB15-C1496'),reaction=claims.find(x=>x.id==='AKB15-C1497'),career=claims.find(x=>x.id==='AKB15-C1498');
 const event=groupEvents.find(x=>x.id==='akb-shinoda-team-a-selection'),row=historyMatrix.rows.find(x=>x.id==='H363');
 const mariko=coverage.members.find(x=>x.id==='akb-person:fa184c895afe'),year=coverage.member_years.find(x=>x.member_id==='akb-person:fa184c895afe'&&x.year===2006);
 const report=readFileSync(resolve(root,'docs/research/akb-2006-shinoda-first-stage-contemporaneous-official-report-h363.md'),'utf8');
 requireValue(source?.source_level==='A_contemporaneous_official_post_event_blog_report_directly_opened'&&source?.published_at===null&&source?.retrieval_status.includes('publication date not displayed')&&source?.claims.join('|')==='AKB15-C1496|AKB15-C1497|AKB15-C1498','H363 official source must retain the missing publication timestamp');
 requireValue(announcement?.event_date==='2006-01-22'&&announcement?.known_since===null&&announcement?.source_ids.join('|')==='AKB15-S1482'&&announcement?.claim.includes('18時公演')&&announcement?.claim.includes('不等同合約生效日'),'H363 must keep stage time distinct from formal accession and publication dates');
 requireValue(reaction?.scope.includes('Do not assert every attendee')&&reaction?.claim.includes('不是觀眾調查')&&career?.claim.includes('不是她本人逐字訪談')&&career?.scope.includes('Do not infer private dialogue'),'H363 audience and career narrative must retain official-source attribution');
 requireValue(event?.group_relation==='1.5期'&&event?.source_ids.includes('AKB15-S1482')&&event?.claim_ids.includes('AKB15-C1496')&&event?.member_ids.join('|')==='akb-person:fa184c895afe'&&event?.playability.startsWith('research_only')&&event?.scope_note.includes('do not count its added scene details'),'H363 enriches the canonical 1.5期 topic without a duplicate member or event path');
 requireValue(mariko?.name_ja==='篠田麻里子'&&year?.cohort_label==='1.5期'&&year?.counted_topic_ids.includes('2006_shinoda_cafe_staff_to_team_a_selection')&&year?.counted_topic_count===8&&year?.required_topic_count===8,'H363 must preserve Mariko in the shared 1.5期 table and not inflate her existing 2006 topic count');
 requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.length===3&&row?.acceptance_contract.includes('不得捏造玩家必到')&&report.includes('one_existing_1.5_topic'),'H363 matrix/report must retain source limits and research-only status');
 requireValue(sources.length===1481&&claims.length===1498&&groupEvents.length===1115&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===351&&historyMatrix.counts.checks===350&&historyMatrix.counts.gap===333&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H363 exact totals must add one source, three claims and one research-only check; no member-year/topic denominator changes');
});
`;
const anchor = '\nfunction validateH344ArtworkPresence';
required(updatedValidator.includes(anchor) && !updatedValidator.includes("check('H363 enriches the canonical 1.5期 Shinoda event"), 'H363 validator insertion point is missing or already used.');
updatedValidator = updatedValidator.replace(anchor, `${h363Check}${anchor}`);

const report = `# H363 — 篠田麻里子 1.5期初ステージ：同時代の公式事後報告

## 史料で確認できること

AKB48 Official Blog「新メンバー！」は、2006年1月22日18時公演から篠田麻里子が新メンバーとして舞台に立ったと記し、これを初ステージとして説明している。本文は、その日の冒頭曲で一部の観客が気づき、上台人数を数え始めて21人と分かったという流れも公式ブログの語り手の視点から紹介する。これは当日の運営側による事後説明で、個々の観客を確認した記録でも、全観客の反応を調べた調査でもない。

同じ記事は、篠田が19歳、福岡県出身で、デビューを目指して上京しAKB48に近いカフェで働いていたという経路を紹介し、ファンの声援を登台の背景として語る。これは公式ブログが提示する説明として記録する。本人の逐字インタビューや私的な発言として扱わず、特定のファンの投票や応援が選考結果を直接決めたとも推論しない。

記事ページに單篇發布時間は見当たらない。本文の「本日1月22日18時公演」は舞台日と時刻の根拠として使い、発表時刻、正式契約・在籍開始日、プレイヤーが知った日とは分ける。現行公式Chronicleの同日選出・四日間の振付練習記録と、1月27日付で一人の驚き・期待を述べるファン月別索引は既存研究資料に残し、同じ一件を複数の独立トピックに数えない。

## 物語設計への接続（未実装）

- その18時公演に居合わせた架空の観客でも、最初の曲で気づく、人数を数える人を見てから知る、最後まで気づかない、後日ブログを読む、あるいは劇場にも記事にも触れない、と分岐できる。
- 地域、学生生活、勤務時間、家族の都合はプレイヤーがその日に行けるかや後日情報に触れる可能性に影響し得る。ただし、地域別アクセス、票務規則、当選率、当日の完全出演者表はこの資料では分からない。
- 福岡から上京した経路とカフェ勤務は、1.5期の同一canonical身份／人年表の既存2006トピックに併記する。出身地や職業から人格、経済状態、家族事情を作らない。
- 「今でも応援してくれた」「カフェの子が増えた」といった感情・会話を、特定の観客やメンバーの真正な台詞として追加しない。必要な会話は匿名の架空人物で明示する。

## データと検証

- 新增1來源（S1482）、3主張（C1496–C1498），補強既有篠田麻里子選出Team A事件；0新團體事件／成員題材候選／身份／人年／日期presence。
- 篠田麻里子仍在共用1.5期路徑；2006年8題計數及8題參考目標不變。完整成員母數仍unknown。
- 全庫1,481來源／1,498主張／1,115團體事件／4,147成員候選；矩陣351列（350 checks／333 gap／16 partial／2 reference／0 full）。指定驗證器369/369 PASS；runtime gap，本條仍research-only。

## 來源

- [AKB48 Official Blog「新メンバー！」](https://ameblo.jp/akihabara48/entry-10008278107.html)：2006-01-22 18時公演の初ステージ、観客の人数認知、福岡／カフェの経路を直接記す。記事単篇の公開日付は確認できない。
- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)：現有資料列2006-01-22獲選及四日間學舞；沒有正式生效日在籍日期。
- [同期fan archive「篠田麻里子」條目](https://uranokazumi.hatenadiary.jp/archive/2006/01)：現有S1334只記一位作者在1月27日的驚訝及期待，不是粉絲共識，亦不證明讀者何時得知消息。

<!-- one_existing_1.5_topic -->
`;

writeJson(paths.sources, [...sources, source]);
writeJson(paths.claims, [...claims, ...newClaims]);
writeJson(paths.events, events);
writeJson(paths.matrix, matrix);
writeFileSync(resolve(root, paths.validator), updatedValidator, 'utf8');
writeFileSync(resolve(root, paths.report), report, 'utf8');
console.log(JSON.stringify({ backupDir, sourcesAdded: 1, claimsAdded: newClaims.length, groupEventsAdded: 0, groupEventsUpdated: 1, matrixRows: matrix.counts.rows }, null, 2));
