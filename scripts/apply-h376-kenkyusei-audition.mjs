import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const data = 'data/research/2026-10-25-akb-milestones/';
const files = {
  sources: `${data}sources.json`,
  claims: `${data}claims.json`,
  events: `${data}events.json`,
  memberEvents: `${data}member-events.json`,
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  sourceInventory: 'SOURCE_INVENTORY.md',
  report: 'docs/research/akb-2008-third-kenkyusei-audition-report-h376.md',
  progress: 'PROGRESS.md',
  tasks: 'TASKS.md',
  handoff: 'CODEX_HANDOFF.md',
  debug: 'DEBUG_HANDOFF.md',
  readme: 'README.md',
  researchReport: 'RESEARCH_REPORT.md',
};
const fullPath = (file) => resolve(root, file);
const readText = (file) => readFileSync(fullPath(file), 'utf8');
const readJson = (file) => JSON.parse(readText(file));
const need = (ok, message) => { if (!ok) throw new Error(message); };
const ids = {
  source: 'AKB15-S1501',
  claims: ['AKB15-C1523', 'AKB15-C1524', 'AKB15-C1525', 'AKB15-C1526'],
  groupEvent: 'akb-2008-third-kenkyusei-audition-recruitment-report',
  memberCandidate: 'akb15-member-h376-maeda-oricon-research-audition-interview-report-2008',
};

const sources = readJson(files.sources);
const claims = readJson(files.claims);
const events = readJson(files.events);
const memberEvents = readJson(files.memberEvents);
const coverage = readJson(files.coverage);
const matrix = readJson(files.matrix);
const summary = readJson(files.summary);
let validator = readText(files.validator);

need(sources.length === 1499 && claims.length === 1522 && events.length === 1131 && memberEvents.length === 4148,
  'H375 corpus baseline differs; inspect current state before applying H376.');
need(coverage.counts.source_member_event_candidate_rows === 4148
  && coverage.counts.known_verified_member_year_records === 1011
  && coverage.counts.verified_member_year_denominator === null,
  'H375 member-year coverage baseline differs; do not infer or rebuild a denominator.');
need(matrix.counts.rows === 363 && matrix.counts.checks === 362 && matrix.counts.gap === 345
  && summary.latest_research_batch === 'H375', 'H375 matrix or summary baseline differs.');
need(!sources.some((row) => row.id === ids.source)
  && !claims.some((row) => ids.claims.includes(row.id))
  && !events.some((row) => row.id === ids.groupEvent)
  && !memberEvents.some((row) => row.id === ids.memberCandidate)
  && !matrix.rows.some((row) => row.id === 'H376'), 'An H376 record already exists; inspect before retrying.');
need(validator.includes('sources.length===1499&&claims.length===1522&&groupEvents.length===1131&&memberEvents.length===4148')
  && validator.includes('historyMatrix.counts.rows===363&&historyMatrix.counts.checks===362&&historyMatrix.counts.gap===345'),
  'Expected H375 exact-total check was not found; stop before editing validator history.');

const source = {
  id: ids.source,
  title: 'ORICON NEWS：実は48人じゃないAKB48が、研究生を募集',
  url: 'https://www.oricon.co.jp/news/52608/full/',
  published_at: '2008-03-05T17:00',
  publication_date_status: 'The directly opened ORICON page displays 2008-03-05 17:00; timezone is not stated. The page separately notes a 2016-10-05 update.',
  retrieved_at: '2026-11-16',
  source_level: 'B_contemporary_entertainment_news_report_directly_opened',
  observed_via: 'Directly opened the full ORICON News article. It reports AKB48 recruiting for a third research-student audition; describes document screening followed by interview, dance, and vocal assessment; says the report understood motivation and future potential to matter; describes lessons, possible stage substitutions when regular members were away for outside work, and possible promotion if work was recognized; cites 佐伯美香 as having joined Team B in February; and paraphrases 前田敦子’s recollection about seeing a July 2005 recruitment flyer and her audition-form interview for the April issue of 月刊デ・ビュー. These are statements in a contemporary news report, not a retrieved official rulebook or the original DeView issue. The article also has an ambiguously worded member-count sentence, which is not normalized or ingested.',
  content_sensitivity: 'public_recruitment_report_and_member_interview_reference; no private facts or unsourced dialogue',
  rights_status: 'metadata_and_limited_factual_paraphrase_only; no article text or image mirrored',
  claims: ids.claims,
  retrieval_status: 'directly_opened_complete_contemporary_article; original_deview_issue_and_official_audition_rules_not_retrieved',
};

const claimRows = [
  {
    id: ids.claims[0],
    claim: 'ORICON News於2008-03-05報道，AKB48當時正接受研究生甄選報名，並稱這是第三次研究生甄選。此為同期新聞文章對招募的報道，不是完整官方募集要項、報名期限或合格結果。',
    source_ids: [ids.source], event_date: '2008-03-05', known_since: '2008-03-05',
    date_precision: 'The article itself is dated 2008-03-05 17:00; the recruitment opening and closing dates are not established by this claim.',
    verification_status: 'directly_opened_contemporary_oricon_report; official_application_period_and_results_not_retrieved',
    valid_from: '2008-03-05', valid_to: null,
    claim_type: 'CONTEMPORARY_MEDIA_REPORT_OF_RESEARCH_STUDENT_RECRUITMENT',
    module: 'AKB_HISTORY_AND_MEDIA_ENTRY', sensitivity: 'normal', content_sensitivity: 'normal',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Attribute the third-audition wording to ORICON. Do not infer applicant eligibility, deadline, applicant count, results, or a guaranteed route into AKB48.',
  },
  {
    id: ids.claims[1],
    claim: '同一篇ORICON報道把流程描述為書面審查後進入面談、舞蹈及歌唱審查；文章稱重視意願及將來成長，並說研究生會受歌舞訓練、在正式成員因劇場外工作缺席時「可能」代役演出，成績獲認可時「可能」昇格。這些是報道對制度的描述，不證明任何未具名研究生確曾代役、任何人保證昇格，亦不是完整官方條文。',
    source_ids: [ids.source], event_date: '2008-03-05', known_since: '2008-03-05',
    date_precision: 'Article publication date; the described process is not assigned a separate effective date.',
    verification_status: 'directly_opened_contemporary_report; details_are_attributed_to_oricon_and_not_independently_confirmed_as_complete_official_rules',
    valid_from: null, valid_to: null,
    claim_type: 'CONTEMPORARY_MEDIA_DESCRIPTION_OF_TRAINING_SUBSTITUTION_AND_POSSIBLE_PROMOTION',
    module: 'AKB_MEMBER_SYSTEM_AND_THEATER_WORK', sensitivity: 'normal', content_sensitivity: 'normal',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Preserve conditional wording and source attribution. No unnamed substitute performer, individual performance date, promotion outcome, or player access is inferred.',
  },
  {
    id: ids.claims[2],
    claim: 'ORICON於2008-03-05以「今年2月」描述佐伯美香由研究生加入Team B；這只提供月份級同期報道，沒有給出加入日。本批據此補充既有2008年層級的升格研究記錄，不建立新成員身份、人年、精確日期或連續在籍區間。',
    source_ids: [ids.source, 'AKB15-S1468'], event_date: '2008-02', known_since: '2008-03-05',
    date_precision: 'ORICON article publication is dated 2008-03-05 and says “this February”; no exact joining day is stated here.',
    verification_status: 'contemporary_oricon_month_level_wording_cross_referenced_to_existing_2008_retrospective_record; exact_day_not_established',
    valid_from: '2008-02', valid_to: null,
    claim_type: 'MEMBER_PROMOTION_MONTH_CROSS_REFERENCE',
    module: 'AKB_MEMBER_CHRONOLOGY', sensitivity: 'normal', content_sensitivity: 'normal',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep the existing year-level event; do not derive a day, stage appearance, or full membership interval from “this February.”',
  },
  {
    id: ids.claims[3],
    claim: '同篇同期報道把前田敦子介紹為一期生，並回述她透過熟人看到2005年7月招募傳單後報名，以及她就《月刊デ・ビュー》4月號的面試經驗受訪。文章刊於2008-03-05；原雜誌期的實際出版日與原文未另行直讀。本資料只記錄ORICON當日的公開報道，不重製長篇引句，也不由填表逸事推定其私人性格。',
    source_ids: [ids.source], event_date: '2008-03-05', known_since: '2008-03-05',
    date_precision: 'The ORICON report is dated 2008-03-05. The cited April issue of 月刊デ・ビュー and the original interview date were not independently retrieved.',
    verification_status: 'directly_opened_contemporary_report_of_maeda_public_interview; original_magazine_issue_not_retrieved',
    valid_from: '2008-03-05', valid_to: null,
    claim_type: 'CONTEMPORARY_MEDIA_REPORT_OF_MEMBER_AUDITION_RECOLLECTION',
    module: 'AKB_MEMBER_PUBLIC_MEDIA_WORK', sensitivity: 'normal', content_sensitivity: 'normal',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'An uncounted member-work candidate indexes the dated ORICON report only; it does not claim the original interview date, quote the full passage, or establish that a player saw it.',
  },
];

const groupEvent = {
  id: ids.groupEvent,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2008-03-05',
  known_since: '2008-03-05',
  kind: 'contemporary_oricon_report_of_third_research_student_audition_recruitment',
  source_ids: [ids.source],
  claim_ids: ids.claims,
  verification_status: 'directly_opened_contemporary_news_article; recruitment and training details remain attributed to ORICON; official rules and applicant results not retrieved',
  actual_attendance: 'No player application, attendance, audition result, or research-student substitution is established.',
  scope_note: 'This is a dated media report about recruitment and a trainee pathway, not the date of an audition session. ORICON describes a third audition, conditional training/substitution/promotion language, Saeki Mika’s February Team B entry, and a Maeda Atsuko interview. Its ambiguous group-count sentence is excluded. No unnamed trainee, live appearance, complete roster, or individual fan access is inferred.',
  playability: 'research_only; if a player’s documented media path exposes the article at the time, it can raise curiosity about the less visible trainee system or about Maeda’s reported origin story; the player can instead follow an already-known team, defer archival reading, or skip. Region-specific reachability, eligibility, deadlines, individual substitute appearances, and any audition outcome are not established here; no runtime branch is implemented.',
};

const maedaCandidate = {
  id: ids.memberCandidate,
  generation: 1,
  cohort: '1期',
  member_id: 'akb-person:6df6b6046973',
  member_name_ja: '前田敦子',
  event_date: '2008-03-05',
  announcement_date: null,
  known_since: '2008-03-05',
  kind: 'contemporary_oricon_article_reports_maeda_audition_interview',
  topic_group: 'maeda_2008_public_interview_recalling_initial_audition_path',
  related_event_id: ids.groupEvent,
  related_event_ids: [ids.groupEvent],
  source_ids: [ids.source],
  claim_ids: [ids.claims[3]],
  verification_status: 'The directly opened 2008-03-05 ORICON report recounts Maeda’s public interview for the April issue of 月刊デ・ビュー. The original issue and interview date were not retrieved; this candidate indexes the dated ORICON report only.',
  content_sensitivity: 'public_member_interview_reference; no inferred private personality or unsourced dialogue',
  member_year_counted: false,
  research_target_tier: 'historical_kami8_priority_8_topics',
  playability: 'research_only; an eligible viewer may encounter the contemporary ORICON report or later find its archive, while other viewers may not. Do not date the original DeView interview to March 5, assume regional availability, or present the reported application anecdote as a universal audition route.',
  date_precision: 'The ORICON report is explicitly dated 2008-03-05 17:00. The referenced DeView April issue date and interview date remain unknown; the candidate event date indexes the report’s publication only.',
  scope_note: 'Non-mandatory, uncounted 1期 member-work candidate. It does not add a counted 2008 Maeda topic; her indexed 2008 counted-topic total remains 10. No full interview transcript or player exposure is claimed.',
};

const coverageCandidate = {
  id: maedaCandidate.id,
  event_date: maedaCandidate.event_date,
  event_year: 2008,
  kind: maedaCandidate.kind,
  topic_group: maedaCandidate.topic_group,
  source_ids: maedaCandidate.source_ids,
  verification_status: maedaCandidate.verification_status,
  counted_toward_member_year_target: false,
};
const maeda = coverage.members.find((member) => member.id === maedaCandidate.member_id);
need(maeda, '前田敦子 identity not found in the unified member register.');
const maeda2008 = coverage.member_years.find((row) => row.member_id === maedaCandidate.member_id && row.year === 2008);
need(maeda2008?.counted_topic_count === 10 && !maeda.member_event_candidates.some((row) => row.id === maedaCandidate.id),
  'Maeda 2008 coverage differs; do not append a duplicate or change counted topics.');

const saeki = events.find((row) => row.id === 'akb-2008-saeki-mika-promotion-to-team-b');
need(saeki?.event_date === '2008' && saeki.source_ids.includes('AKB15-S1468'),
  'Existing Saeki year-level group record differs; do not replace it with a new event.');

const existingOpening = events.find((row) => row.id === 'akb-2007-team-b-first-stage-opening-day');
need(existingOpening?.event_date === '2007-04-08' && existingOpening.claim_ids.includes('AKB15-C1522'),
  'H375 Team B annotation is missing; preserve prior research before continuing.');

const matrixRow = {
  id: 'H376',
  subject: '2008年研究生甄選報道、訓練／代役說明與兩段成員公開報道',
  year_range: 'ORICON report published 2008-03-05; Saeki is described as joining in February; Maeda interview is referenced as the April issue of 月刊デ・ビュー',
  claim_ids: ids.claims,
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '直接開啟的ORICON同期報道稱這是第三次研究生甄選，描述書面審查、面談／舞蹈／歌唱評估、訓練、條件式代役及可能昇格；同篇以月份級措辭提及佐伯美香加入Team B，並回述前田敦子一期生招募經歷及《月刊デ・ビュー》訪談。原始官方要項、個人結果、具名代役、原雜誌與各地域玩家接觸未核。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '所有制度細節必須寫成「ORICON報道稱」，不可冒充官方完整規章；保留可能代役／可能昇格的條件語氣，不推申請資格、截止日、錄取數、任何未具名研究生實際登台或必然昇格。佐伯只記該文的「今年2月」月份，沿用既有2008年層級事件，不補精確日／人年／連續在籍。前田候選只索引3月5日ORICON報道，原《月刊デ・ビュー》訪問未直讀且不計入年度topic。故事草稿提供追蹤研究生公開活動、留意現有Team、日後查閱或略過等分支；是否在2008即接觸報道需另有玩家媒體／地域條件，現時全屬research-only，未接runtime。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${ids.source}`,
    ...ids.claims.map((id) => `data/research/2026-10-25-akb-milestones/claims.json#${id}`),
    `data/research/2026-10-25-akb-milestones/events.json#${ids.groupEvent}`,
    `data/research/2026-10-25-akb-milestones/events.json#${saeki.id}`,
    `data/research/2026-10-25-akb-milestones/member-events.json#${maedaCandidate.id}`,
    'docs/research/akb-2008-third-kenkyusei-audition-report-h376.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'One directly opened contemporary report, four attributed claims, one group-level report record, one enriched year-level Saeki record, and one uncounted Maeda report candidate; zero counted member topics, member-year rows, identities, or date-presence facts. Runtime remains unimplemented.',
};

sources.push(source);
claims.push(...claimRows);
events.push(groupEvent);
memberEvents.push(maedaCandidate);
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
maeda.member_event_candidates.push(coverageCandidate);
need(maeda.event_count_by_verified_year['2008'] === 10 && maeda2008.counted_topic_count === 10,
  'H376 must remain uncounted in Maeda’s 2008 topic totals.');

saeki.source_ids.push(ids.source);
saeki.claim_ids.push(ids.claims[2]);
saeki.known_since = '2008-03-05';
saeki.verification_status = 'A 2014 retrospective report states Saeki was promoted from research student to regular member in 2008; the directly opened 2008-03-05 ORICON article says she joined Team B “this February.” This supports month-level timing only and does not establish an exact day.';
saeki.scope_note = `${saeki.scope_note} The contemporary ORICON report adds month-level wording (“this February”) but no day; preserve the event at year precision.`;

matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

let h375Exact = "sources.length===1499&&claims.length===1522&&groupEvents.length===1131&&memberEvents.length===4148&&historyMatrix.counts.rows===363&&historyMatrix.counts.checks===362&&historyMatrix.counts.gap===345";
let h375Floors = "sources.length>=1499&&claims.length>=1522&&groupEvents.length>=1131&&memberEvents.length>=4148&&historyMatrix.counts.rows>=363&&historyMatrix.counts.checks>=362&&historyMatrix.counts.gap>=345";
need(validator.includes(h375Exact), 'H375 total assertion has changed; do not replace a nonmatching validator assertion.');
validator = validator.replace(h375Exact, h375Floors);

const h376Check = `
check('H376 preserves contemporary audition reporting without inventing official rules, individual outcomes, or fan access',()=>{
 const article=sources.find(x=>x.id==='AKB15-S1501');
 const recruitment=claims.find(x=>x.id==='AKB15-C1523'),process=claims.find(x=>x.id==='AKB15-C1524'),saekiClaim=claims.find(x=>x.id==='AKB15-C1525'),maedaClaim=claims.find(x=>x.id==='AKB15-C1526');
 const reportEvent=groupEvents.find(x=>x.id==='akb-2008-third-kenkyusei-audition-recruitment-report');
 const saekiEvent=groupEvents.find(x=>x.id==='akb-2008-saeki-mika-promotion-to-team-b');
 const candidate=memberEvents.find(x=>x.id==='akb15-member-h376-maeda-oricon-research-audition-interview-report-2008');
 const maedaIdentity=coverage.members.find(x=>x.id==='akb-person:6df6b6046973');
 const maedaYear=coverage.member_years.find(x=>x.member_id==='akb-person:6df6b6046973'&&x.year===2008);
 const row=historyMatrix.rows.find(x=>x.id==='H376');
 const report=readFileSync(resolve(root,'docs/research/akb-2008-third-kenkyusei-audition-report-h376.md'),'utf8');
 requireValue(article?.published_at==='2008-03-05T17:00'&&article?.retrieval_status.includes('directly_opened')&&article?.source_level.includes('contemporary'),'H376 source must remain directly opened and dated as a contemporary report');
 requireValue(recruitment?.source_ids.join('|')==='AKB15-S1501'&&recruitment?.claim.includes('第三次')&&recruitment?.verification_status.includes('official_application_period_and_results_not_retrieved'),'H376 recruitment must be source-attributed without inventing application rules or results');
 requireValue(process?.claim.includes('可能')&&process?.claim.includes('不是完整官方條文')&&process?.content_review_status.includes('No unnamed substitute performer'),'H376 trainee substitution and promotion wording must remain conditional and unattributed to an individual');
 requireValue(saekiClaim?.event_date==='2008-02'&&saekiEvent?.event_date==='2008'&&saekiEvent?.source_ids.includes('AKB15-S1501')&&saekiEvent?.claim_ids.includes('AKB15-C1525'),'H376 Saeki report may add month-level support but must not create an exact promotion date');
 requireValue(maedaClaim?.claim.includes('原文未另行直讀')&&candidate?.event_date==='2008-03-05'&&candidate?.date_precision.includes('indexes the report')&&candidate?.member_year_counted===false,'H376 Maeda candidate must date only the ORICON report and stay uncounted');
 requireValue(reportEvent?.member_ids.length===0&&reportEvent?.member_names_ja.length===0&&reportEvent?.claim_ids.join('|')==='AKB15-C1523|AKB15-C1524|AKB15-C1525|AKB15-C1526'&&row?.runtime_status==='gap'&&row?.runtime_verified===false,'H376 group report and matrix row must remain group-level and research-only');
 requireValue(maedaYear?.counted_topic_count===10&&maedaYear?.counted_topic_ids.length===10&&!maedaYear?.counted_topic_ids.includes('maeda_2008_public_interview_recalling_initial_audition_path')&&maedaIdentity?.event_count_by_verified_year?.['2008']===10,'H376 uncounted interview candidate must not inflate Maeda’s counted 2008 coverage');
 requireValue(sources.length>=1500&&claims.length>=1526&&groupEvents.length>=1132&&memberEvents.length>=4149&&coverage.counts.source_member_event_candidate_rows===memberEvents.length&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&historyMatrix.counts.rows>=364&&historyMatrix.counts.checks>=363&&historyMatrix.counts.gap>=346&&historyMatrix.counts.fully_verified_contracts===0&&report.includes('原刊沒有直讀')&&report.includes('未接runtime'),'H376 adds one source, four claims, one group record, one uncounted candidate, one matrix gap and no runtime or member-year coverage claim');
});
`;
need(validator.includes('function validateH344ArtworkPresence'), 'Validator H376 insertion anchor not found.');
validator = validator.replace('function validateH344ArtworkPresence', `${h376Check}\nfunction validateH344ArtworkPresence`);

const reportText = `# H376 — 2008年研究生甄選報道與成員公開回憶

## 核實範圍

[ORICON News](https://www.oricon.co.jp/news/52608/full/)頁面標示2008年3月5日17時刊出《実は48人じゃないAKB48が、研究生を募集》。我直接讀到全文。文章報道AKB48正在招募研究生，稱當時是第三次甄選；它把審核描述為書面審查後的面試、舞蹈及歌唱評估，並表示甄選重視意願和未來成長。這是同期媒體報道，不是我取回的官方完整募集規章；沒有足夠資料填報名資格、截止日、申請人數或結果。

文章亦稱研究生會接受歌舞訓練；若正式成員因劇場外工作而缺席，研究生「可能」代役，訓練或演出表現獲認可時「可能」昇格。要保留它的條件語氣：沒有被點名的代役成員、場次或個人昇格結果。本研究沒有把這段寫成每位研究生都會登台的必經路線。

文章以「今年2月」描述佐伯美香由研究生加入Team B。這是月份級同期說法；我只為既有的2008年層級佐伯事件增加來源與主張，沒有另造精確加入日或連續在籍區間。文章提及Team A／K／B和研究生數字的一句原文用語不清，沒有把數字整理成名冊或總人數。

同篇報道把前田敦子介紹為一期生，轉述她透過熟人看到2005年7月招募傳單後報名，以及她為《月刊デ・ビュー》4月號談及甄選表填寫經驗。原刊沒有直讀；候選日期只指ORICON頁面於3月5日公開這段報道，不冒充原雜誌或訪問的實際出版日。因此它可作一條有來源的研究線索，但不計入前田2008年度已核實topic數：仍為10。

## 可供後續故事設計的情境（未接runtime）

玩家只有在自己的當年媒體路徑能接觸這篇ORICON報道時，才可能在2008年讀到招募消息；其他地域是否看得到網頁、玩家是否上網、文章是否進入其生活都未核。若玩家晚很多年才看見存檔，應以後來的閱讀時間觸發，不回寫成2008年的既有知識。

一段原創遭遇可以從「你讀到研究生受訓、偶有代役機會，但不保證每個人出場」展開：

- 留意往後可核實的公演資料或公開名單，想了解研究生如何逐步得到舞台機會；沒有資料時不自行填名字。
- 由報道想起前田敦子回望一期生招募的經歷，記下自己最初接觸AKB的入口與當時年紀；這只是玩家的聯想，不聲稱與她私下相識。
- 仍然只追熟悉的Team／歌曲，或跳過這篇報道，亦可等成年後、移居後或回坑時再讀。

故事可呈現對新人和團體運作的好奇，不能許諾新人昇格、舞台出演或粉絲能影響甄選。沒有消費門檻、假期懲罰、傷身獎勵或成員私人好感數值。本節全部是研究稿，沒有進入遊戲。

## 入庫與驗收界線

- 新增S1501、C1523–C1526、1筆group-level報道事件；為佐伯既有2008年事件補入月份級報道；另列1筆前田敦子ORICON報道候選，\`member_year_counted=false\`。
- 沒有新增已計數成員topic、人年、身份、日期presence或實際代役表演。前田2008年既有計數仍為10；完整人年母數仍unknown。
- 新增矩陣H376，\`runtime_status=gap\`。資料為research-only；沒有改runtime、存檔、replay或0.11凍結。
- 本批研究驗證器待跑；不跑build、遊戲／模擬、存檔／replay或browser驗收。

## 來源

- [ORICON NEWS：実は48人じゃないAKB48が、研究生を募集](https://www.oricon.co.jp/news/52608/full/)（2008-03-05 17:00，直接讀取全文）。文章是同期新聞來源，不替代官方完整甄選規章；只採有限事實轉述，未複製圖片或長篇文字。
`;

const h376Summary = `### H376｜2008年研究生甄選報道與成員公開回憶（2026-11-16）
- [x] 新增S1501／C1523–C1526、1筆研究生甄選group record、佐伯美香既有2008事件月份級來源、前田敦子1筆未計數報道候選及矩陣H376。ORICON 2008-03-05同期報道描述第三次甄選與條件式訓練／代役／昇格；佐伯只到「今年2月」，前田的《月刊デ・ビュー》原訪問未直讀。前田2008年度仍計10項；未新增已計數topic／人年／身份／日期presence。全庫1,500來源／1,526主張／1,132研究記錄／4,149候選；1,011個來源人年列、分母unknown；矩陣364列／363 checks／346 gap／16 partial／2 reference-only／0 full；指定研究validator待執行。research-only，runtime／存檔／replay／0.11凍結不變。詳見[H376研究稿](docs/research/akb-2008-third-kenkyusei-audition-report-h376.md)。
- [ ] H377：延續2008年同期來源搜尋；核對其他媒體／劇場入口或非熱門成員公開工作，未有可直讀證據即保留缺口。

`;
const sourceInventoryText = `## H376｜研究生甄選報道與成員公開回憶（S1501／C1523–C1526）
- [ORICON NEWS：実は48人じゃないAKB48が、研究生を募集（2008-03-05）](https://www.oricon.co.jp/news/52608/full/)：全文直接開啟。同期新聞稱第三次研究生甄選，描述審查、訓練、可能代役／昇格；「可能」保持條件語氣，不當作完整官方規章、個別演出或保證。文章以「今年2月」提及佐伯美香加入Team B，未提供精確日；並轉述前田敦子《月刊デ・ビュー》訪談，原雜誌未直讀。文中成員數字句用語不清，不整理成名冊。
- 新增1來源／4主張／1 group-level事件；更新1個佐伯年度事件；新增1筆前田未計數候選。矩陣H376仍runtime gap；研究稿未接runtime。研究驗證器待執行。見[H376研究稿](docs/research/akb-2008-third-kenkyusei-audition-report-h376.md)。

`;

const addBefore = (file, marker, block) => {
  let text = readText(file);
  need(text.includes(marker), `Missing insertion marker in ${file}: ${marker}`);
  text = text.replace(marker, `${block}${marker}`);
  return text;
};
const outputs = new Map();
outputs.set(files.sources, `${JSON.stringify(sources, null, 2)}\n`);
outputs.set(files.claims, `${JSON.stringify(claims, null, 2)}\n`);
outputs.set(files.events, `${JSON.stringify(events, null, 2)}\n`);
outputs.set(files.memberEvents, `${JSON.stringify(memberEvents, null, 2)}\n`);
outputs.set(files.coverage, `${JSON.stringify(coverage, null, 2)}\n`);
outputs.set(files.matrix, `${JSON.stringify(matrix, null, 2)}\n`);

summary.latest_research_batch = 'H376';
summary.latest_research_batch_date = '2026-11-16';
summary.latest_batch = 'H376 adds a directly opened contemporary ORICON report on AKB48’s third research-student audition, conditional training/substitution/promotion descriptions, a month-level Saeki Mika cross-reference, and an uncounted Maeda Atsuko interview-report candidate.';
summary.latest_batch_note = 'ORICON describes the process; no official complete rulebook, applicant deadline or result, named substitute appearance, original DeView issue, or region-specific player access was retrieved. Maeda’s 2008 counted topic total remains 10; member-year denominator remains unknown.';
summary.latest_batch_source_note = 'S1501 is the full ORICON News article dated 2008-03-05 17:00, directly opened. Its sentence about group/research-student counts is ambiguous and excluded; Saeki’s “this February” wording is month-level only.';
summary.latest_research_batch_counts = {
  sources: 1, claims: 4, group_events_added: 1, group_events_updated: 1,
  member_event_candidates_added: 1, member_years_added: 0, identities_added: 0, date_presence_facts_added: 0,
};
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_events = events.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.current_history_matrix = { ...matrix.counts };
summary.latest_batch_runtime_changes = 0;
summary.latest_batch_runtime_changed = false;
summary.h376_sources_added = 1;
summary.h376_claims_added = 4;
summary.h376_group_events_added = 1;
summary.h376_group_events_updated = 1;
summary.h376_member_candidates_added = 1;
summary.h376_member_candidates_counted = 0;
summary.h376_member_years_added = 0;
summary.h376_date_presence_facts_added = 0;
summary.h376_runtime_changes = 0;
outputs.set(files.summary, `${JSON.stringify(summary, null, 2)}\n`);
outputs.set(files.validator, validator);
outputs.set(files.report, reportText);

const h375Marker = '### H375｜';
for (const file of [files.progress, files.tasks, files.handoff, files.readme, files.researchReport]) {
  outputs.set(file, addBefore(file, h375Marker, `${h376Summary}\n`));
}
outputs.set(files.sourceInventory, addBefore(files.sourceInventory, '## H375｜', sourceInventoryText));
{
  const text = readText(files.debug);
  const newline = text.indexOf('\n');
  need(newline > 0, 'DEBUG_HANDOFF heading missing.');
  const checkpoint = `\n\n## Current checkpoint — after H376 (validation pending)\n- H376 records the 2008-03-05 ORICON article as contemporary news, not as a full official audition rulebook. It adds four attributed claims, one group report event, a month-level Saeki annotation, and one uncounted Maeda candidate.\n- No exact audition outcome, trainee substitution appearance, original DeView issue, member-year count, date-presence fact, or regional player access was inferred.\n- Corpus: 1,500 sources / 1,526 claims / 1,132 group-event records / 4,149 member candidates; 421 identities / 1,011 known member-year rows (full denominator unknown) / 2,695 date facts. Matrix 364 rows / 363 checks / 346 gaps / 16 partial / 2 reference-only / 0 full.\n- Runtime, save/replay, and frozen v0.11 remain unchanged. Run only \`node scripts/validate-r15-research.mjs\`; no build/game/browser/save/replay tests.\n- After validation, finalize the H376 pass count, then continue with a distinct 2008 evidence thread.\n`;
  outputs.set(files.debug, `${text.slice(0, newline)}${checkpoint}${text.slice(newline)}`);
}

const backup = fullPath('output/r15/backups/h376-before-apply-20261116');
if (!existsSync(backup)) mkdirSync(backup, { recursive: false });
for (const file of outputs.keys().filter((name) => name !== files.report)) {
  const destination = resolve(backup, file.replaceAll('/', '__'));
  if (existsSync(destination)) continue;
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(fullPath(file), destination);
}

for (const [file, text] of outputs) {
  const temporary = `${fullPath(file)}.h376-tmp`;
  writeFileSync(temporary, text, 'utf8');
}
for (const file of outputs.keys()) renameSync(`${fullPath(file)}.h376-tmp`, fullPath(file));

console.log(JSON.stringify({
  batch: 'H376',
  added: { sources: 1, claims: 4, groupEvents: 1, memberCandidates: 1, countedMemberTopics: 0, memberYears: 0, dateFacts: 0, identities: 0 },
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap },
  backup: 'output/r15/backups/h376-before-apply-20261116',
  validator: 'pending: node scripts/validate-r15-research.mjs',
}, null, 2));
