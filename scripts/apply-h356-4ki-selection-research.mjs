import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const milestoneDir = 'data/research/2026-10-25-akb-milestones';
const chronologyDir = 'data/research/2026-10-25-member-chronology';
const backupDir = 'output/r15/backups/h356-before-apply-20261116';
const backupFiles = [
  `${milestoneDir}/sources.json`, `${milestoneDir}/claims.json`, `${milestoneDir}/events.json`, `${milestoneDir}/member-events.json`,
  `${chronologyDir}/member-year-coverage.json`, `${chronologyDir}/member-roster-register.json`, `${chronologyDir}/cohort-roster-scope-evidence.json`,
  'config/qa/history-interaction-matrix.json', 'scripts/validate-r15-research.mjs', 'output/r15-summary.json',
];

function readJson(path) { return JSON.parse(readFileSync(resolve(root, path), 'utf8')); }
function writeJson(path, data) { writeFileSync(resolve(root, path), `${JSON.stringify(data, null, 2)}\n`, 'utf8'); }
function uniquePush(array, value) { if (!array.includes(value)) array.push(value); }
function pushTo(array, value, key) { if (!array.some((item) => item[key] === value[key])) array.push(value); }
function assert(condition, message) { if (!condition) throw new Error(message); }

assert(!existsSync(resolve(root, backupDir)), `Backup already exists: ${backupDir}`);
mkdirSync(resolve(root, backupDir), { recursive: true });
for (const file of backupFiles) {
  mkdirSync(dirname(resolve(root, backupDir, file)), { recursive: true });
  copyFileSync(resolve(root, file), resolve(root, backupDir, file));
}

const sources = readJson(`${milestoneDir}/sources.json`);
const claims = readJson(`${milestoneDir}/claims.json`);
const events = readJson(`${milestoneDir}/events.json`);
const memberEvents = readJson(`${milestoneDir}/member-events.json`);
const coverage = readJson(`${chronologyDir}/member-year-coverage.json`);
const roster = readJson(`${chronologyDir}/member-roster-register.json`);
const scopeEvidence = readJson(`${chronologyDir}/cohort-roster-scope-evidence.json`);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const summary = readJson('output/r15-summary.json');

assert(sources.length === 1466 && claims.length === 1475 && events.length === 1108 && memberEvents.length === 4127, 'Unexpected H355/H354 baseline; stop before editing.');
assert(coverage.counts.known_verified_member_year_records === 993 && roster.counts.member_date_evidence_facts === 2672, 'Unexpected canonical chronology baseline; stop before editing.');
assert(!sources.some((row) => ['AKB15-S1468', 'AKB15-S1469'].includes(row.id)), 'H356 source IDs already exist.');
assert(!claims.some((row) => /^AKB15-C147[6-9]$/.test(row.id) || row.id === 'AKB15-C1480'), 'H356 claim IDs already exist.');
assert(!events.some((row) => row.id === 'akb-2007-4ki-research-student-intake-and-count-scope'), 'H356 group event already exists.');

const source2014 = {
  id: 'AKB15-S1468',
  title: '日刊スポーツ：バイトで復帰の佐伯がファンと握手で涙',
  url: 'https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20141103-1391362.html',
  published_at: '2014-11-03T11:42:00+09:00',
  publication_date_status: 'Direct article displays 2014-11-03 11:42 JST.',
  retrieved_at: '2026-11-16',
  source_level: 'B_retrospective_news_report_directly_accessed',
  observed_via: 'Directly opened the article. Lines 109–110 state that 佐伯美香 passed the AKB48 4期生 audition in May 2007, was promoted from research student to regular member in 2008, took leave from January 2009, and graduated in August 2009. This retrospective supports the reported year-level career path, not exact audition, promotion, leave, contract-start, or last-activity dates. The article separately reports a 2014 Baito AKB event; that later affiliation is a distinct path on the same canonical identity.',
  content_sensitivity: 'public_career_history_and_minimized_health_context',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: ['AKB15-C1478', 'AKB15-C1479', 'AKB15-C1480'],
  retrieval_status: 'Directly opened; article publication timestamp and retrospective career chronology are visible.',
};
const source2007 = {
  id: 'AKB15-S1469',
  title: 'AKB48劇場非公式ブログ：2007年研究生決定記事の抜粋と紹介名簿',
  url: 'https://ameblo.jp/toyokichi/entry-10036910457.html',
  published_at: '2007-06-16',
  publication_date_status: 'The Ameba page displays 2007-06-16 14:29:16; timezone is not shown. This is the repost date, not the unidentified original article date.',
  retrieved_at: '2026-11-16',
  source_level: 'C_contemporaneous_fan_blog_reprint_of_unidentified_news_excerpt_directly_accessed',
  observed_via: 'Directly opened the nonofficial AKB48 theater blog. It labels its body as an excerpt from an unidentified article, says 18 research students were formally decided after a final exam described as taking place “this month,” and lists 18 names. The blog page is dated 2007-06-16. The original publisher and publication date are not identified. This verifies only what the blog repost states and names; it is not an official complete 4期 roster, official audition result, physical attendance record, or formal membership contract.',
  content_sensitivity: 'public_historical_roster_excerpt; source_tier_limited',
  rights_status: 'metadata_and_limited_factual_paraphrase_only; do_not_mirror_article_text',
  claims: ['AKB15-C1477'],
  retrieval_status: 'Directly opened; blog date, nonofficial framing, excerpt label, reported count, and listed names are visible.',
};

const nameToId = new Map(coverage.members.map((member) => [member.name_ja, member.id]));
const names = ['飯沼友里奈','瓜屋茜','大家志津香','金子智美','倉持明日香','小塚里菜','佐伯美香','佐藤亜美菜','鈴木菜絵','出口陽','中田ちさと','中西優香','成瀬理沙','藤江れいな','藤本紗羅','村中聡美','渡辺茉莉絵','吉岡沙葵'];
const members = names.map((name) => {
  const id = nameToId.get(name);
  assert(id, `No existing canonical identity found for source-listed name: ${name}`);
  return { name, id, profile: coverage.members.find((member) => member.id === id) };
});
assert(new Set(members.map((member) => member.id)).size === 18, 'The 18 source names must map one-to-one to existing canonical identities.');
const saeki = members.find((member) => member.name === '佐伯美香');
assert(saeki.id === 'akb-person:067916cd31fc' && saeki.profile.cohort_labels.includes('バイトAKB'), 'Saeki must resolve to the existing Baito AKB canonical identity.');

const claim1476 = {
  id: 'AKB15-C1476',
  claim: '日刊スポーツ2015-12-09的十週年回顧將4期生甄選日期列為2007-05-27，稱倉持明日香等21人合格。此為後見回顧中的合格人數，不列出完整21人姓名，亦不建立正式入籍日或當時所有粉絲已知的名冊。',
  source_ids: ['AKB15-S549'],
  event_date: '2007-05-27',
  known_since: '2015-12-09',
  date_precision: 'Retrospective timeline dates the audition to 2007-05-27; it is not a contemporaneous public-knowledge date.',
  verification_status: 'Directly accessed retrospective sports-news timeline; reports 21 successful applicants and names Kuramochi as an example, but not the full list.',
  scope: 'Keep the 21-person passed count separate from a 2007 fan-blog reprint that reports 18 research students formally decided. The sources may refer to different selection stages or definitions; the discrepancy is unresolved. Do not infer an official complete roster or individual attendance.',
  claim_type: 'RETROSPECTIVE_FOURTH_GENERATION_AUDITION_PASS_COUNT',
  module: 'MEMBER_COHORT_AND_RECRUITMENT_HISTORY',
  sensitivity: 'normal',
  content_sensitivity: 'public_cohort_history; incomplete_named_roster',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Retrospective group headcount; no complete roster or contract date established.',
};
const claim1477 = {
  id: 'AKB15-C1477',
  claim: '一篇非官方AKB劇場部落格於2007-06-16轉載一則原始媒體來源未識別的文章摘錄：摘錄稱當月完成最終審查並正式決定18名研究生，並列出飯沼友里奈、瓜屋茜、大家志津香、金子智美、倉持明日香、小塚里菜、佐伯美香、佐藤亜美菜、鈴木菜絵、出口陽、中田ちさと、中西優香、成瀬理沙、藤江れいな、藤本紗羅、村中聡美、渡辺茉莉絵及吉岡沙葵。這只證明該部落格所轉載內容及18個姓名，不證明完整期別母數、官方甄選結果或個別到場。',
  source_ids: ['AKB15-S1469'],
  event_date: '2007-06',
  known_since: '2007-06-16',
  date_precision: 'Month-level selection timing as described in the excerpt; exact original article date and publisher are unknown. The blog repost date is 2007-06-16.',
  verification_status: 'Directly accessed nonofficial contemporaneous fan-blog reprint; the original article source is unidentified.',
  scope: 'Treat the 18 as a source-listed named subset, not a verified complete 4期 denominator. The 21-person May count in a later retrospective is retained separately; whether the sources use different stages or conflicting counts is unresolved.',
  claim_type: 'CONTEMPORANEOUS_REPRINTED_RESEARCH_STUDENT_LIST',
  module: 'MEMBER_COHORT_AND_RECRUITMENT_HISTORY',
  sensitivity: 'normal',
  content_sensitivity: 'public_cohort_history; nonofficial_reprint',
  rights_status: 'limited_factual_paraphrase_only; no article-text reproduction',
  content_review_status: 'The named list is mapped to existing identities only; no new identity or complete roster assertion.',
};
const claim1478 = {
  id: 'AKB15-C1478',
  claim: '日刊スポーツ2014-11-03回顧佐伯美香於2007年5月合格AKB48 4期生甄選。日期只到月份，屬後來報道，不能當作2007年所有粉絲已知或正式合約開始日。',
  source_ids: ['AKB15-S1468'],
  event_date: '2007-05',
  known_since: '2014-11-03',
  date_precision: 'Retrospective report gives May 2007 only; no exact day or contract start date.',
  verification_status: 'Directly accessed 2014 retrospective news report; cross-references Saeki to 4期 and May 2007 audition.',
  scope: 'Resolve 佐伯美香 to the existing canonical identity and add a 4期 recruitment path alongside the later バイトAKB path. Keep exact accession and continuous membership dates open.',
  claim_type: 'RETROSPECTIVE_NAMED_MEMBER_COHORT_CROSSWALK',
  module: 'MEMBER_COHORT_AND_RECRUITMENT_HISTORY',
  sensitivity: 'normal',
  content_sensitivity: 'public_member_career_history',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Same canonical identity with separate recruitment/affiliation paths; no duplicate member record.',
};
const claim1479 = {
  id: 'AKB15-C1479',
  claim: '日刊スポーツ2014-11-03回顧稱佐伯美香於2008年由研究生升格為正規成員；報道沒有提供升格日或正式合約日期。',
  source_ids: ['AKB15-S1468'],
  event_date: '2008',
  known_since: '2014-11-03',
  date_precision: 'Year only in a retrospective report; exact promotion and formal accession dates are unknown.',
  verification_status: 'Directly accessed retrospective news report; reports 2008 promotion from research student to regular member.',
  scope: 'Use only as a year-level promotion/career topic. Do not infer a specific 2008 performance, stage appearance, or complete membership interval.',
  claim_type: 'RETROSPECTIVE_MEMBER_PROMOTION_YEAR',
  module: 'MEMBER_COHORT_AND_CAREER_HISTORY',
  sensitivity: 'normal',
  content_sensitivity: 'public_member_career_history',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Year-level promotion fact only; no exact date or activity interval.',
};
const claim1480 = {
  id: 'AKB15-C1480',
  claim: '佐伯美香的2014年回顧報道稱其於2009年8月畢業；AKB48現行官方回顧年表將離隊相關日期列為2009-08-23。此日期是後來官方年表的離隊事件日，不能自動等同最後活動日或正式合約生效日。',
  source_ids: ['AKB15-S1468', 'AKB15-S390'],
  event_date: '2009-08-23',
  known_since: null,
  date_precision: 'The official retrospective Chronicle provides 2009-08-23; the 2014 news report provides August only. Original notice timing and final activity date remain unknown.',
  verification_status: 'Cross-checked a directly opened retrospective news report against the existing official AKB48 Chronicle source S390.',
  scope: 'Use the official date for a departure-history topic; do not infer the exact contract boundary, last performance, or private medical details.',
  claim_type: 'OFFICIAL_RETROSPECTIVE_MEMBER_DEPARTURE_DATE_CROSSWALK',
  module: 'MEMBER_COHORT_AND_CAREER_HISTORY',
  sensitivity: 'normal',
  content_sensitivity: 'public_departure_history; health details minimized',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'Cohort path now resolved; date remains an official retrospective event date, not a formal contract timestamp.',
};

const groupEvent = {
  id: 'akb-2007-4ki-research-student-intake-and-count-scope',
  generation: 4,
  member_ids: members.map((member) => member.id),
  member_names_ja: names,
  event_date: '2007',
  known_since: '2007-06-16',
  kind: 'fourth_generation_audition_count_and_named_research_student_reprint',
  source_ids: ['AKB15-S549', 'AKB15-S1469'],
  claim_ids: ['AKB15-C1476', 'AKB15-C1477'],
  verification_status: 'Two differently scoped source records: a 2015 retrospective reports 21 audition passes on May 27; a 2007 nonofficial blog reprint reports 18 research students formally decided and names 18. No source reconciles the definitions or proves a complete cohort roster.',
  actual_attendance: 'This is a recruitment/listing record, not a stage performance or evidence of any player seeing the blog or attending an audition.',
  playability: 'research_only; a fictional player might later encounter a theater notice, local coverage, a fan-blog name list, or a retrospective; actual 2007 information access, school/work time, local media, household internet access, and awareness are unknown. They may miss, defer, skip, or first learn about the generation years later.',
  scope_note: 'The 18 member_ids are exactly the identities named in the 2007 reprint and are not a complete official roster. Nikkan Sports later reports 21 successful applicants for the May audition; this may be a different stage or definition, but the relationship is unresolved. Keep cohort denominator null; do not infer formal accession dates or individual performance attendance.',
};
const promotionEvent = {
  id: 'akb-2008-saeki-mika-promotion-to-team-b',
  generation: 4,
  member_ids: [saeki.id],
  member_names_ja: ['佐伯美香'],
  event_date: '2008',
  known_since: '2014-11-03',
  kind: 'retrospective_research_student_to_regular_member_promotion_year',
  source_ids: ['AKB15-S1468'],
  claim_ids: ['AKB15-C1479'],
  verification_status: 'A 2014 retrospective report states that Saeki was promoted from research student to regular member in 2008; the exact date is not given.',
  actual_attendance: 'No exact promotion ceremony or player attendance is established.',
  playability: 'research_only; later history may be learned through a retrospective or an independently sourced contemporary notice; no specific date or player exposure is assumed.',
  scope_note: 'One year-level career transition for the existing canonical Saeki identity. It is not a unique performance, private scene, or proof of a continuous membership interval.',
};

sources.push(source2014, source2007);
claims.push(claim1476, claim1477, claim1478, claim1479, claim1480);
const nikkan10 = sources.find((row) => row.id === 'AKB15-S549');
uniquePush(nikkan10.claims, 'AKB15-C1476');
nikkan10.observed_via += ' The same directly opened timeline also lists a 2007-05-27 fourth-generation audition and reports 21 people passing, including 倉持明日香 among the examples; it does not enumerate the full 21.';
const officialChronicle = sources.find((row) => row.id === 'AKB15-S390');
uniquePush(officialChronicle.claims, 'AKB15-C1480');
events.push(groupEvent, promotionEvent);

const selectionTopic = 'akb_2007_4ki_research_student_list_and_intake_scope';
const newSelectionMemberEvents = members.map(({ name, id }) => {
  const sourceIds = ['AKB15-S1469'];
  const claimIds = ['AKB15-C1477'];
  if (name === '倉持明日香') { sourceIds.unshift('AKB15-S549'); claimIds.unshift('AKB15-C1476'); }
  if (name === '佐伯美香') { sourceIds.push('AKB15-S1468'); claimIds.push('AKB15-C1478'); }
  return {
    id: `akb15-member-h356-4ki-2007-list-${id.slice(-12)}`,
    generation: 4,
    cohort: '4期',
    member_id: id,
    member_name_ja: name,
    event_date: '2007-06',
    announcement_date: null,
    known_since: '2007-06-16',
    kind: 'nonofficial_contemporaneous_reprint_named_research_student',
    topic_group: selectionTopic,
    related_event_id: groupEvent.id,
    related_event_ids: [groupEvent.id],
    source_ids: sourceIds,
    claim_ids: claimIds,
    verification_status: 'The member is named in a 2007 nonofficial blog reprint of an unidentified article excerpt that reports 18 research students formally decided that month. This is a shared cohort topic, not an individual audition diary or performance record.',
    content_sensitivity: 'public_cohort_history_from_limited_reprint; no private facts',
    member_year_counted: true,
    research_target_tier: 'historical_member_topic_reference_non_mandatory',
    playability: 'research_only; blog discovery and contemporary reach are unverified. A player may encounter a notice or name list, defer it, miss it, or learn the roster retrospectively; no stage attendance or individual fan reaction is inferred.',
    date_precision: 'The excerpt says the final selection occurred during June 2007 and the reprint page is dated 2007-06-16. Original article date, exact member-specific selection date, and official intake denominator are unknown.',
    scope_note: 'One source-shared 4期 research-student list topic for this named canonical identity. The 18 names are a limited reprint list, not an official complete cohort roster; the later 21-pass count is unresolved. No standalone member highlight or quota is imposed.',
  };
});
const saekiPromotionMemberEvent = {
  id: 'akb15-member-h356-saeki-2008-promotion-to-team-b-067916cd31fc',
  generation: 4,
  cohort: '4期',
  member_id: saeki.id,
  member_name_ja: '佐伯美香',
  event_date: '2008',
  announcement_date: null,
  known_since: '2014-11-03',
  kind: 'retrospective_research_student_to_regular_member_promotion_year',
  topic_group: 'saeki_2008_research_student_promotion_to_team_b',
  related_event_id: promotionEvent.id,
  related_event_ids: [promotionEvent.id],
  source_ids: ['AKB15-S1468'],
  claim_ids: ['AKB15-C1479'],
  verification_status: 'A 2014 retrospective report states that Saeki was promoted from research student to regular member in 2008; exact day and ceremony are not established.',
  content_sensitivity: 'public_career_history',
  member_year_counted: true,
  research_target_tier: 'historical_member_topic_reference_non_mandatory',
  playability: 'research_only; retrospective recognition is possible, but no 2008 player exposure or specific event is asserted.',
  date_precision: 'Year only, as stated by the 2014 retrospective report.',
  scope_note: 'Year-level promotion path topic; no exact formal accession date, individual stage appearance, or continuous interval is inferred.',
};
memberEvents.push(...newSelectionMemberEvents, saekiPromotionMemberEvent);

const pajama = memberEvents.find((row) => row.id === 'akb15-member-pajama-drive-opening-067916cd31fc');
const hibiya = memberEvents.find((row) => row.id === 'akb15-member-h130-hibiya-live-067916cd31fc');
const budokan = memberEvents.find((row) => row.id === 'akb15-member-h131-saeki-budokan-matinee-067916cd31fc');
const saekiJcb = {
  id: 'akb15-member-h356-saeki-toshiwasure-jcb-hall-2008-067916cd31fc',
  generation: 4,
  cohort: '4期',
  member_id: saeki.id,
  member_name_ja: '佐伯美香',
  event_date: '2008-12-20',
  announcement_date: null,
  known_since: '2008-12-23T23:30:00+09:00',
  kind: 'contemporaneous_attendee_named_shuffle_unit_performance',
  topic_group: '2008-12-20_toshiwasure_shuffle_jcb_hall',
  related_event_id: 'akb-2008-toshiwasure-shuffle-jcb-hall',
  related_event_ids: ['akb-2008-toshiwasure-shuffle-jcb-hall'],
  source_ids: ['AKB15-S572'],
  claim_ids: ['AKB15-C564'],
  verification_status: 'One attendee’s directly opened partial setlist names 佐伯美香 among the five performers in 「涙の湘南」; this is source-limited work evidence, not a complete event cast or personal highlight.',
  content_sensitivity: 'public_performance_metadata; no invented dialogue, attitude, private relationship, or member-to-player response',
  member_year_counted: true,
  research_target_tier: 'historical_member_topic_reference_non_mandatory',
  playability: 'research_only; the account was published three days after the event; no player attendance or contemporary media reach is established.',
  date_precision: 'The attendee account gives the event date as 2008-12-20 and names a five-person unit lineup. It does not establish any membership interval.',
  scope_note: 'One shared year-end live topic; the participant’s subjective unit reaction is not transferred to the member or player. No standalone scene or cast completeness is claimed.',
};

assert(pajama && hibiya && budokan, 'Expected existing Saeki 2008/2009 evidence candidates are missing.');
assert(!memberEvents.some((row) => row.id === saekiJcb.id), 'Saeki year-end unit candidate already exists.');
for (const row of [pajama, hibiya, budokan]) {
  row.generation = 4;
  row.cohort = '4期';
  row.research_target_tier = 'historical_member_topic_reference_non_mandatory';
  row.verification_status = `${row.verification_status}; H356 now links this existing 佐伯美香 canonical identity to 4期 using the 2007 named research-student reprint and the 2014 retrospective career report. The cited 2008/2009 activity remains limited to its original source scope.`;
}
pajama.member_year_counted = true;
pajama.claim_ids = ['AKB15-C322', 'AKB15-C323'];
pajama.scope_note = 'One 2008-03-01 Team B first-night participant topic from the original same-day attendee account. H356 independently resolves 佐伯美香 to 4期; this does not make the single-night lineup a complete stage roster or imply other-show attendance.';
hibiya.scope_note = `${hibiya.scope_note} H356 resolves her 4期 path; this remains one seat-observed event, not a continuous membership interval.`;
budokan.member_year_counted = true;
budokan.generation = 4;
budokan.cohort = '4期';
budokan.source_ids = ['AKB15-S755', 'AKB15-S390', 'AKB15-S1468'];
budokan.claim_ids = ['AKB15-C747', 'AKB15-C1480'];
budokan.verification_status = 'Official retrospective Chronicle lists 佐伯美香’s 2009-08-23 AKB48 departure; one same-day attendee report names her in the matinee farewell context. H356 resolves her 4期 path, but this is not an official full cast, last-activity date, or formal contract boundary.';
budokan.research_target_tier = 'historical_member_topic_reference_non_mandatory';
budokan.scope_note = 'One source-bounded farewell-context topic. Official retrospective departure date and one attendee’s observed ceremony remain distinct; neither establishes the member’s exact last activity or legal contract timestamp.';
memberEvents.push(saekiJcb);

const jcbEvent = events.find((row) => row.id === 'akb-2008-toshiwasure-shuffle-jcb-hall');
assert(jcbEvent && !jcbEvent.member_ids.includes(saeki.id), 'Expected the existing JCB event to omit the unresolved Saeki identity.');
jcbEvent.member_ids.push(saeki.id);
jcbEvent.member_names_ja.push('佐伯美香');
jcbEvent.scope_note = `${jcbEvent.scope_note} H356 cross-checks a 2007 research-student roster source and a retrospective 4期 career report, then adds 佐伯美香 as the attendee’s explicitly named 「涙の湘南」 performer. The original 52-row roster remains partial; the added topic is not a complete cast claim.`;
const attendeeSource = sources.find((row) => row.id === 'AKB15-S572');
attendeeSource.retrieved_at = '2026-11-16';
attendeeSource.observed_via += ' Directly reopened on 2026-11-16: lines 84–85 list 大島優子、佐藤夏希、佐伯美香、中田ちさと、松原夏海 for 「涙の湘南」. This directly supports one five-person unit lineup; it does not make the full concert cast complete.';
const attendeeClaim = claims.find((row) => row.id === 'AKB15-C564');
attendeeClaim.claim = '一位於2008-12-23發文的到場觀眾記錄12月20日JCBホール現場，作者觀察約18:10開始影アナ；其不完整setlist逐名列出「涙の湘南」的五人unit：大島優子、佐藤夏希、佐伯美香、中田ちさと、松原夏海，並估計7期研究生登場約18–19人。這是單一觀眾的近同期記錄；人數為估計，不是完整cast、官方延遲公告或普遍觀眾感受。';
attendeeClaim.scope = 'The five-person 「涙の湘南」 unit is a source-named shared public-work topic. The broader concert lineup remains partial; do not imply a complete cast, formal accession date, player attendance, or general audience opinion.';
const jcbMemberEvent = memberEvents.find((row) => row.id === 'akb15-member-2008-toshiwasure-shuffle-b74d55ad9b06');
assert(jcbMemberEvent, 'Existing JCB shared topic candidate is missing.');
jcbMemberEvent.scope_note = `${jcbMemberEvent.scope_note} H356 adds another source-named unit participant under the now-resolved 4期 path; this does not turn the partial attendee setlist into a complete cast.`;

const sourceForC323 = claims.find((row) => row.id === 'AKB15-C323');
sourceForC323.source_ids = ['AKB15-S333', 'AKB15-S1469', 'AKB15-S1468'];
sourceForC323.verification_status = 'The 2008 eyewitness report names Saeki in this single Team B performance. H356 directly accessed a 2007 nonofficial reprint naming her among 4期 research students, and the 2014 Nikkan Sports report independently says she passed the 4期 audition in May 2007. The 2008 presence stays date-specific.';
sourceForC323.scope = 'The same person is now cross-linked to the 4期 path from the dated 2007 reprint plus 2014 retrospective report. Count only this one source-named 2008 performance; do not infer the entire stage roster or a continuous membership interval.';
const sourceForC747 = claims.find((row) => row.id === 'AKB15-C747');
sourceForC747.source_ids = ['AKB15-S755', 'AKB15-S390', 'AKB15-S1468', 'AKB15-S1469'];
sourceForC747.verification_status = 'The official retrospective Chronicle dates 佐伯美香’s AKB48 departure to 2009-08-23 and one attendee diary names her in the matinee farewell context. H356 adds an independent 4期 crosswalk from the 2007 reprint and 2014 Nikkan Sports report; the event candidate is now counted under the resolved canonical path.';
sourceForC747.scope = 'The member identity and 4期 path are cross-linked, but the attendee diary remains one person’s observation, not an official full cast. The official date is a retrospective departure event date, not a formal contract boundary or proven last activity.';

const h130Event = events.find((row) => row.id === 'akb48-natsumatsuri-hibiya-outdoor-live-2008-08-23');
assert(h130Event, 'H130 event missing.');
const historyRow = (id) => matrix.rows.find((row) => row.id === id);
const h101 = historyRow('H101');
const h130 = historyRow('H130');
const h131 = historyRow('H131');
const h34 = historyRow('H34');
assert(h101 && h130 && h131 && h34, 'Expected historical matrix rows missing.');
h101.research_status = h101.research_status.replace('Fifty-two named participants', 'Fifty-three named participants').replace('One named performer, 佐伯美香, remains unlinked until the conflict between the current later バイトAKB path and this 2008 presence is reconciled.', 'H356 resolves 佐伯美香’s 4期 path and adds her explicitly named 「涙の湘南」 unit appearance; the remaining 52 names continue to share one partial setlist topic.');
h101.acceptance_contract = h101.acceptance_contract.replace('The 52 named rows share one group topic;', 'The 53 named rows share one group topic;').replace('Leave 佐伯美香 and 松井玲奈 without a new canonical member-year in this batch.', 'H356 adds one source-named 佐伯美香 unit topic under her 4期 path; 松井玲奈 still has no canonical row in this batch.');
h101.note = h101.note.replace('52 named member rows', '53 named member rows').replace('full 2008 identity interval remain unknown.', 'full 2008 identity interval remain unknown; Saeki’s identity is cross-linked but her exact start date remains unknown.');
h130.acceptance_contract = h130.acceptance_contract.replace('佐伯美香在既有統一資料中期別尚未核實，仍保留期別空值，不為同場而猜成某期。', 'H356以2007年具名研究生轉載與2014年日刊スポーツ回顧交叉核實佐伯美香的4期路徑；其本場活動仍只按同期觀眾具名名單記一項共享題材。');
h131.research_status = h131.research_status.replace('One 佐伯美香 member candidate remains uncounted because the existing cohort identity is unresolved.', 'H356 resolves 佐伯美香’s 4期 path and counts the existing date-bounded farewell-context candidate; the attendee diary remains one source-limited observation.');
h131.acceptance_contract = h131.acceptance_contract.replace('佐伯美香只保留不計人年候選；', 'H356已將佐伯美香接回4期共用身份並計入該具名告別脈絡；').replace('成瀬理沙已較早離隊；', '其4期正式／合約生效日仍未知；成瀬理沙已較早離隊；');
h131.note = h131.note.replace('or the named SKE48 member entered the AKB member ledger.', 'or the named SKE48 member entered the AKB member ledger. H356 resolves the existing 佐伯美香 identity path without changing the historical event bounds.');
h34.acceptance_contract = h34.acceptance_contract.replace('佐伯美香的探索名冊期別衝突須維持身份待核、不計年度覆蓋。', 'H356以2007同期轉載及2014回顧交叉核實佐伯美香為4期；原2008觀覽紀錄仍只支持初日一場，未延伸整個公演期。');

const saekiPath = {
  cohort_label: '4期',
  cohort_type: 'numbered_generation',
  source_ids: ['AKB15-S1469', 'AKB15-S1468', 'AKB15-S390'],
  verification_status: [
    '2007 nonofficial blog reprint names 佐伯美香 among 18 research students; Nikkan Sports 2014 retrospective independently links her to 4期 and May 2007; official Chronicle S390 dates the AKB48 departure event to 2009-08-23. Exact accession, promotion day, continuous interval, and formal contract boundaries remain unknown.',
  ],
  joined_at: null,
  last_enrolled_at: null,
  withdrawal_request_announced_at: null,
  membership_intervals_verified: [],
  membership_years_verified: [2007, 2008, 2009],
};
saeki.profile.cohort_labels = ['4期', 'バイトAKB'];
saeki.profile.cohort_memberships = [saekiPath, ...saeki.profile.cohort_memberships.filter((path) => path.cohort_label !== '4期')];
saeki.profile.roster_source_status = 'source_linked_4ki_path_and_later_baito_akb_path; exact 4期 accession and continuous interval remain unresolved';
for (const sourceId of ['AKB15-S1469', 'AKB15-S1468', 'AKB15-S390']) uniquePush(saeki.profile.source_ids, sourceId);
for (const year of [2007, 2008, 2009]) uniquePush(saeki.profile.membership_years_verified, year);
saeki.profile.membership_years_verified.sort((a, b) => a - b);
pushTo(saeki.profile.membership_intervals_verified, {
  valid_from: null, valid_to: null, activity_presence_at: '2008-03-01',
  interval_type: 'date-specific named public Team B performance presence; H356 cohort crosswalk',
  source_ids: ['AKB15-S332', 'AKB15-S333', 'AKB15-S1469', 'AKB15-S1468'],
  verification_status: 'The contemporary attendee names Saeki at the 2008 Team B first night; 2007 and 2014 sources resolve her to the 4期 path. This is one event date only, not a continuous membership interval.',
  scope: 'One named performance date only; formal accession, full stage period, and other performance attendance are not inferred.',
}, 'activity_presence_at');
pushTo(saeki.profile.membership_intervals_verified, {
  valid_from: null, valid_to: null, activity_presence_at: '2008-08-23',
  interval_type: 'date-specific named public Hibiya summer live presence; H356 cohort crosswalk',
  source_ids: ['AKB15-S748', 'AKB15-S751', 'AKB15-S1469', 'AKB15-S1468'],
  verification_status: 'One contemporaneous attendee report names Saeki in the 2008 event roster; H356 resolves her cohort path. This is a single event date, not a continuous interval.',
  scope: 'One named activity slice only; do not infer the official full cast or attendance at other dates.',
}, 'activity_presence_at');
pushTo(saeki.profile.membership_intervals_verified, {
  valid_from: null, valid_to: null, activity_presence_at: '2008-12-20',
  interval_type: 'date-specific named 「涙の湘南」 unit performance; one attendee report only',
  source_ids: ['AKB15-S572', 'AKB15-S1469', 'AKB15-S1468'],
  verification_status: 'One attendee’s partial setlist names Saeki in the five-person unit; H356 resolves the 4期 path. No continuous interval inferred.',
  scope: 'One unit performance in a partial setlist only; no complete event cast or formal membership boundary inferred.',
}, 'activity_presence_at');
pushTo(saeki.profile.membership_intervals_verified, {
  valid_from: null, valid_to: null, activity_presence_at: '2009-08-23',
  interval_type: 'official retrospective departure-event date; one attendee reports farewell context',
  source_ids: ['AKB15-S390', 'AKB15-S755', 'AKB15-S1468'],
  verification_status: 'Official Chronicle dates the AKB48 departure event to this day; this does not establish the final activity date or legal contract boundary.',
  scope: 'Departure event date only, not a last-performance or formal-contract timestamp.',
}, 'activity_presence_at');

function makeYear(member, year, topicIds, sourceIds) {
  return {
    member_id: member.id,
    name_ja: member.name,
    year,
    interval_source_ids: [...new Set(sourceIds)],
    cohort_label: '4期',
    counted_topic_count: topicIds.length,
    counted_topic_ids: [...new Set(topicIds)],
    generation: 4,
    assigned_priority_groups: [],
    reference_topic_count: 5,
    required_topic_count: 5,
    target_is_mandatory: false,
    coverage_status: topicIds.length >= 5 ? 'at_reference_topic_count' : 'below_minimum_no_forced_followup',
    assigned_target_status: topicIds.length >= 5 ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search',
    id: `${member.id}@${year}`,
    cohort_labels: ['4期'],
  };
}
function addTopicToYear(member, year, topic, sourceIds) {
  let row = coverage.member_years.find((entry) => entry.member_id === member.id && entry.year === year);
  if (!row) {
    row = makeYear(member, year, [], sourceIds);
    coverage.member_years.push(row);
  }
  uniquePush(row.counted_topic_ids, topic);
  for (const sourceId of sourceIds) uniquePush(row.interval_source_ids, sourceId);
  row.counted_topic_count = row.counted_topic_ids.length;
  row.cohort_label = '4期';
  row.generation = 4;
  row.cohort_labels = [...new Set([...(row.cohort_labels || []), '4期'])];
  row.reference_topic_count ??= 5;
  row.required_topic_count ??= 5;
  row.target_is_mandatory = false;
  row.coverage_status = row.counted_topic_count >= row.required_topic_count ? 'at_reference_topic_count' : 'below_minimum_no_forced_followup';
  row.assigned_target_status = row.counted_topic_count >= row.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
}
for (const member of members) addTopicToYear(member, 2007, selectionTopic, member.id === saeki.id ? ['AKB15-S1469', 'AKB15-S1468'] : ['AKB15-S1469']);
addTopicToYear(saeki, 2008, saekiPromotionMemberEvent.topic_group, ['AKB15-S1468']);
for (const row of [pajama, hibiya, saekiJcb]) addTopicToYear(saeki, 2008, row.topic_group, row.source_ids);
addTopicToYear(saeki, 2009, budokan.topic_group, budokan.source_ids);

for (const member of members) {
  const profile = member.profile;
  if (!profile.member_event_candidates.some((row) => row.id === `akb15-member-h356-4ki-2007-list-${member.id.slice(-12)}`)) {
    profile.member_event_candidates.push({
      id: `akb15-member-h356-4ki-2007-list-${member.id.slice(-12)}`,
      event_date: '2007-06', event_year: 2007,
      kind: 'nonofficial_contemporaneous_reprint_named_research_student',
      topic_group: selectionTopic,
      source_ids: member.id === saeki.id ? ['AKB15-S1469', 'AKB15-S1468'] : ['AKB15-S1469'],
      verification_status: 'Named in a 2007 nonofficial reprint of an unidentified news excerpt; shared list topic only, not physical attendance or complete intake.',
      counted_toward_member_year_target: true,
    });
  }
}
saeki.profile.member_event_candidates.find((row) => row.id === 'akb15-member-pajama-drive-opening-067916cd31fc').counted_toward_member_year_target = true;
saeki.profile.member_event_candidates.find((row) => row.id === 'akb15-member-pajama-drive-opening-067916cd31fc').verification_status = pajama.verification_status;
saeki.profile.member_event_candidates.find((row) => row.id === 'akb15-member-h130-hibiya-live-067916cd31fc').verification_status = hibiya.verification_status;
saeki.profile.member_event_candidates.find((row) => row.id === 'akb15-member-h131-saeki-budokan-matinee-067916cd31fc').counted_toward_member_year_target = true;
saeki.profile.member_event_candidates.find((row) => row.id === 'akb15-member-h131-saeki-budokan-matinee-067916cd31fc').verification_status = budokan.verification_status;
for (const row of [saekiPromotionMemberEvent, saekiJcb]) {
  saeki.profile.member_event_candidates.push({
    id: row.id, event_date: row.event_date, event_year: Number(row.event_date.slice(0, 4)), kind: row.kind,
    topic_group: row.topic_group, source_ids: row.source_ids, verification_status: row.verification_status,
    counted_toward_member_year_target: true,
  });
}

function addDateFact(fact) {
  if (!roster.date_evidence.some((row) => row.member_id === fact.member_id && row.date_value === fact.date_value && row.source_ids.join('|') === fact.source_ids.join('|') && row.fact_type === fact.fact_type)) roster.date_evidence.push(fact);
}
for (const member of members) addDateFact({
  member_id: member.id, cohort_label: '4期', fact_type: 'source_linked_lifecycle_topic_date', date_value: '2007-06', date_precision: 'month',
  source_ids: member.name === '倉持明日香' ? ['AKB15-S549', 'AKB15-S1469'] : member.name === '佐伯美香' ? ['AKB15-S1469', 'AKB15-S1468'] : ['AKB15-S1469'],
  status: 'A 2007-06-16 nonofficial blog repost lists this name among research students reportedly decided that month; original article date and formal accession are unknown.',
  interpretation: 'Source-linked 4期 research-student cohort topic only; not proof of individual physical presence, exact audition date, contract start, or full roster membership interval.',
});
addDateFact({ member_id: saeki.id, cohort_label: '4期', fact_type: 'source_linked_lifecycle_topic_date', date_value: '2008', date_precision: 'year', source_ids: ['AKB15-S1468'], status: '2014 retrospective report says Saeki was promoted from research student in 2008; exact day unknown.', interpretation: 'Year-level promotion fact only; no exact activity date or formal accession boundary.' });
addDateFact({ member_id: saeki.id, cohort_label: '4期', fact_type: 'date_specific_public_activity_presence', date_value: '2008-03-01', date_precision: 'day', source_ids: ['AKB15-S332', 'AKB15-S333', 'AKB15-S1469', 'AKB15-S1468'], status: 'Same-day attendee names Saeki in the Team B first-night lineup; H356 resolves 4期 path.', interpretation: 'One named date-specific performance presence only; no stage-period or other-show attendance inferred.' });
addDateFact({ member_id: saeki.id, cohort_label: '4期', fact_type: 'date_specific_public_activity_presence', date_value: '2008-08-23', date_precision: 'day', source_ids: ['AKB15-S748', 'AKB15-S751', 'AKB15-S1469', 'AKB15-S1468'], status: 'One attendee report names Saeki in the Hibiya event roster; H356 resolves 4期 path.', interpretation: 'One report-bounded event presence only; no official complete cast or continuous interval inferred.' });
addDateFact({ member_id: saeki.id, cohort_label: '4期', fact_type: 'date_specific_public_activity_presence', date_value: '2008-12-20', date_precision: 'day', source_ids: ['AKB15-S572', 'AKB15-S1469', 'AKB15-S1468'], status: 'One attendee’s setlist names Saeki among five performers in 「涙の湘南」.', interpretation: 'One named unit-performance topic only; the full concert roster remains partial.' });
addDateFact({ member_id: saeki.id, cohort_label: '4期', fact_type: 'source_linked_lifecycle_topic_date', date_value: '2009-08-23', date_precision: 'day', source_ids: ['AKB15-S390', 'AKB15-S755', 'AKB15-S1468'], status: 'Official retrospective Chronicle lists this as Saeki’s AKB48 departure date; the 2014 report independently says August 2009.', interpretation: 'Retrospective departure event date only; exact contract boundary and last public activity remain unknown.' });

const coverage4 = coverage.cohorts.find((row) => row.cohort_label === '4期');
const roster4 = roster.cohorts.find((row) => row.cohort_label === '4期');
assert(coverage4 && roster4, 'Canonical 4期 path missing.');
uniquePush(coverage4.member_ids, saeki.id);
uniquePush(coverage4.member_year_record_ids, `${saeki.id}@2007`);
uniquePush(coverage4.member_year_record_ids, `${saeki.id}@2008`);
uniquePush(coverage4.member_year_record_ids, `${saeki.id}@2009`);
for (const row of coverage.member_years.filter((entry) => entry.cohort_label === '4期' && entry.year === 2007 && names.includes(entry.name_ja))) uniquePush(coverage4.member_year_record_ids, row.id);
for (const candidate of [...newSelectionMemberEvents, saekiPromotionMemberEvent, pajama, hibiya, budokan, saekiJcb]) uniquePush(coverage4.member_event_candidate_ids, candidate.id);
for (const candidate of saeki.profile.member_event_candidates.filter((row) => [2008, 2009].includes(row.event_year))) uniquePush(coverage4.member_event_candidate_ids, candidate.id);
coverage4.candidate_unique_name_count = 18;
coverage4.roster_scope_note = 'H356 directly opened a 2007 nonofficial reprint naming 18 4期 research students, and a 2015 retrospective reports 21 audition passes. The 18 names map to existing canonical identities after resolving Saeki’s 4期 path; the relationship between counts is unresolved and the full denominator remains unknown.';
coverage4.research_status = 'source_bounded_named_list_and_retrospective_count_conflict; complete roster and membership intervals not verified';
coverage4.source_event_record_count = 2;
coverage4.source_event_record_ids = [groupEvent.id, promotionEvent.id];
coverage4.member_event_candidate_record_count += 23;
coverage4.known_verified_member_year_count += 18;
coverage4.source_discovered_name_count = 0;

const scopeRow = {
  id: 'akb-2007-4ki-research-students-nonofficial-reprint-18-named',
  cohort_label: '4期',
  scope_type: 'nonofficial_reprint_named_research_student_list_with_unresolved_retrospective_audition_count',
  scope_date: '2007-06',
  official_announced_member_count: null,
  scoped_roster_member_count: 18,
  count_status: 'source_bounded_nonofficial_reprint_named_list; not a verified complete cohort denominator; later retrospective separately reports 21 passed applicants',
  official_complete_name_list_available_to_this_review: false,
  name_list_capture_status: 'directly_accessed_2007-06-16_nonofficial_blog_reprint_of_unidentified_article_excerpt; 18 names transcribed and crosswalked to existing canonical identities',
  canonical_member_id_crosswalk_status: '18 source-listed names map one-to-one to existing canonical identities; Saeki has one identity with both 4期 and later Baito AKB paths; no duplicate identity created',
  canonical_member_ids: members.map((member) => member.id),
  member_name_rows: names.map((name) => ({ name_ja: name, canonical_member_id: nameToId.get(name) })),
  source_ids: ['AKB15-S1469', 'AKB15-S1468', 'AKB15-S549'],
  unresolved_scope_note: 'Nikkan Sports’ 2015 retrospective reports 21 people passed the May 27 audition; the 2007 reprint says 18 research students were formally decided and lists them. Different stages/definitions versus reporting disagreement are not resolved. Keep both counts and the full denominator null.',
};
scopeEvidence.scopes.push(scopeRow);
roster.cohort_roster_scope_count_evidence.push(scopeRow);
roster4.member_ids = [...new Set([...roster4.member_ids, saeki.id])];
roster4.candidate_identity_count = 18;
roster4.candidate_name_row_count = 18;
roster4.source_discovered_name_count = 0;
roster4.roster_evidence_status = 'source-bounded nonofficial named list; full cohort denominator unresolved';
roster4.roster_source_ids = [...new Set([...roster4.roster_source_ids, 'AKB15-S1469', 'AKB15-S1468', 'AKB15-S549'])];
roster4.scoped_roster_count_evidence = [...new Set([...roster4.scoped_roster_count_evidence, scopeRow.id])];
roster4.roster_source_scope = 'A 2007 fan-blog reprint lists 18 named research students; a later Nikkan Sports chronology reports 21 audition passes. Full intake and definitions remain unresolved.';
roster4.date_presence_member_year_records = coverage4.known_verified_member_year_count;
roster4.date_specific_presence_fact_count += 3;
roster4.year_only_presence_fact_count += 1;
roster4.sourced_lifecycle_topic_date_fact_count += 20;
roster.counts.roster_scope_count_records += 1;
roster.counts.cohort_paths_with_scoped_count_evidence += 1;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline += 3;
coverage.counts.member_years_below_assigned_topic_target += 18;
coverage.counts.verified_member_year_denominator = null;
coverage.counts.unique_member_identity_records = coverage.members.length;
roster.counts.canonical_identity_records = coverage.members.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.full_member_year_denominator = null;
roster.counts.full_roster_denominator = null;
coverage.updated_at = '2026-11-16';
roster.updated_at = '2026-11-16';
scopeEvidence.updated_at = scopeEvidence.updated_at || '2026-11-16';

matrix.rows.push({
  id: 'H356',
  subject: '2007年4期研究生具名名單、21／18口徑分歧及佐伯美香多路徑身份交叉核對',
  year_range: '2007–2009',
  claim_ids: ['AKB15-C1476', 'AKB15-C1477', 'AKB15-C1478', 'AKB15-C1479', 'AKB15-C1480', 'AKB15-C564'],
  research_status: 'Two source scopes remain unresolved: a retrospective 21-pass count and a nonofficial 18-name research-student reprint. Crosswalks 18 listed names to one canonical identity each; Saeki receives the 4期 path alongside her later Baito AKB path. Adds one year-level promotion topic and reclassifies earlier source-bounded 2008/2009 entries. Full cohort denominator and exact formal intervals remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '保留日刊スポーツ2015回顧的2007-05-27「21人合格」與2007-06-16非官方部落格轉載的「18名研究生決定及18人名單」兩個來源範圍；不得合併為完整官方名冊或假稱已解決分歧。18個姓名只映射至現有canonical identities，不新增identity。佐伯美香以同一ID同時保留4期與後來バイトAKB路徑；2007–2009加入／升格／離隊的精度分開，精確正式加入及合約邊界仍unknown。JCB觀演者直接列佐伯參與「涙の湘南」五人unit；所有成員題材可共享，不強迫獨立名場面或玩家到場。研究／玩家遭遇research-only，未接runtime；凍結0.11、舊存檔／replay不變。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1468',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1469',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S549',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S390',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S572',
    'data/research/2026-10-25-member-chronology/member-year-coverage.json',
    'data/research/2026-10-25-member-chronology/member-roster-register.json',
    'data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json',
    'docs/research/akb-2007-4ki-research-student-roster-crosscheck-h356.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research only. No runtime implementation, save/replay test, build, or browser playthrough was performed.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

summary.latest_research_batch = 'H356';
summary.latest_research_batch_date = '2026-11-16';
summary.latest_research_batch_note = 'H356 adds a source-bounded 2007 4期 named-list cross-check, preserves the unresolved 21-pass/18-research-student scopes, resolves Saeki onto the existing canonical 4期 identity alongside Baito AKB, adds 18 2007 member-year topic rows and year-level Saeki career topics, and restores her directly named JCB unit performance. Research-only; no runtime/save/replay changes.';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.member_year_coverage.full_denominator = null;
summary.member_year_coverage.denominator_unknown = true;
summary.member_year_coverage.latest_batch = 'H356';
summary.member_year_coverage.latest_batch_member_event_rows = newSelectionMemberEvents.length + 2;
summary.member_year_coverage.latest_batch_new_member_years = 18;
summary.member_year_coverage.latest_batch_member_years_added = 18;
summary.member_year_coverage.latest_batch_member_year_names = names;
summary.member_year_coverage.latest_batch_member_year_pairs = names.map((name) => `${name}@2007`).concat(['佐伯美香@2008', '佐伯美香@2009']);
summary.latest_batch_sources_added = 2;
summary.latest_batch_claims_added = 5;
summary.latest_batch_group_events_added = 2;
summary.latest_batch_member_event_rows = newSelectionMemberEvents.length + 2;
summary.latest_batch_new_member_years = 18;
summary.latest_batch_existing_member_rows_enriched = 4;
summary.latest_batch_completed_member_topics = 20;
summary.latest_batch_member_names = names;
summary.latest_batch_member_year_pairs = names.map((name) => `${name}@2007`).concat(['佐伯美香@2008', '佐伯美香@2009']);
summary.latest_batch_source_note = 'The added JCB Saeki row is one named performer in a partial five-member unit report; it does not make the full 2008 concert cast complete.';
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_gap = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.current_history_matrix = { ...matrix.counts };
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;

writeJson(`${milestoneDir}/sources.json`, sources);
writeJson(`${milestoneDir}/claims.json`, claims);
writeJson(`${milestoneDir}/events.json`, events);
writeJson(`${milestoneDir}/member-events.json`, memberEvents);
writeJson(`${chronologyDir}/member-year-coverage.json`, coverage);
writeJson(`${chronologyDir}/member-roster-register.json`, roster);
writeJson(`${chronologyDir}/cohort-roster-scope-evidence.json`, scopeEvidence);
writeJson('config/qa/history-interaction-matrix.json', matrix);
writeJson('output/r15-summary.json', summary);

console.log(JSON.stringify({ backupDir, newSources: 2, newClaims: 5, newGroupEvents: 2, newMemberEvents: 20, named4kiCandidates: names.length, memberYears: coverage.counts.known_verified_member_year_records, rosterDateFacts: roster.counts.member_date_evidence_facts, matrix: matrix.counts }, null, 2));
