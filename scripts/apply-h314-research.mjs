import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  validation: 'output/r15/research-validation.json',
};
const read = (key) => JSON.parse(readFileSync(path.resolve(root, paths[key]), 'utf8'));
const write = (key, value) => writeFileSync(path.resolve(root, paths[key]), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = read('sources'), claims = read('claims'), events = read('events'), memberEvents = read('members');
const coverage = read('coverage'), matrix = read('matrix'), summary = read('summary'), validation = read('validation');
const base = { sources: 1362, claims: 1371, events: 1069, members: 3985, rows: 302, checks: 301, gaps: 285, verifiedYears: 989, dateFacts: 2586, passed: 315 };
if (sources.length !== base.sources || claims.length !== base.claims || events.length !== base.events || memberEvents.length !== base.members ||
    matrix.counts.rows !== base.rows || matrix.counts.checks !== base.checks || matrix.counts.gap !== base.gaps ||
    coverage.counts.source_member_event_candidate_rows !== base.members || coverage.counts.known_verified_member_year_records !== base.verifiedYears ||
    coverage.counts.verified_member_year_denominator !== null || validation.passed !== base.passed || validation.failed !== 0 ||
    coverage.counts.member_years_with_at_least_two_topics_legacy_baseline !== 692) {
  throw new Error('H314 baseline changed; refusing to apply on an unexpected corpus.');
}
const ids = { source: 'AKB15-S1364', claim: 'AKB15-C1372', event: 'akb-2009-team-a-agency-affiliation-announcements', topic: 'akb_2009_agency_affiliation_announcements', matrix: 'H314' };
const url = 'https://www.akb48.co.jp/news/detailpage/5993';
if (sources.some((row) => row.id === ids.source || row.url === url) || claims.some((row) => row.id === ids.claim) ||
    events.some((row) => row.id === ids.event) || memberEvents.some((row) => row.topic_group === ids.topic) || matrix.rows.some((row) => row.id === ids.matrix)) {
  throw new Error('H314 identifiers or source already exist; refusing duplicate apply.');
}

const names = [
  { name: '高城亜樹', agency: 'ワタナベエンターテインメント' },
  { name: '佐藤すみれ', agency: 'ホリプロ' },
  { name: '中田ちさと', agency: 'Mousa' },
  { name: '仲谷明香', agency: 'Mousa' },
];
const people = names.map(({ name, agency }) => {
  const rows = coverage.members.filter((row) => row.name_ja === name);
  if (rows.length !== 1) throw new Error('H314 expected exactly one canonical identity for ' + name + '; got ' + rows.length + '.');
  const person = rows[0], year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2009);
  const cohort = person.cohort_labels.find((label) => /^\d+(?:\.\d+)?期$/.test(label));
  if (!year || !cohort || year.counted_topic_ids.includes(ids.topic)) throw new Error('H314 needs a unique, already verified 2009 member-year for ' + name + '.');
  const priorRows = memberEvents.filter((row) => row.member_id === person.id && row.event_date.startsWith('2009-'));
  if (priorRows.some((row) => /agency|affiliation|事務所移籍|事務所所属/.test(row.kind + ' ' + row.topic_group))) {
    throw new Error('H314 possible agency-announcement duplicate found for ' + name + '.');
  }
  return { name, agency, person, year, cohort, generation: Number.parseFloat(cohort), before: year.counted_topic_count };
});

const backupDir = path.resolve(root, 'output/r15/backups/h314-before-apply');
mkdirSync(backupDir, { recursive: false });
for (const relative of Object.values(paths)) {
  const from = path.resolve(root, relative), to = path.resolve(backupDir, relative.replaceAll('/', '__'));
  mkdirSync(path.dirname(to), { recursive: true });
  copyFileSync(from, to);
}

const source = {
  id: ids.source,
  title: 'AKB48官方新聞：Team A公演中公布四名成員事務所移籍',
  url,
  published_at: '2009-12-07',
  publication_date_status: 'The directly opened AKB48 official news page displays 2009.12.07.',
  retrieved_at: '2026-11-15',
  source_level: 'A_contemporaneous_official_announcement_directly_opened',
  observed_via: 'Directly opened AKB48 official news page 「事務所移籍発表」, dated 2009-12-07. The page says the announcements were made at the Team A performance held shortly before the notice and names 高城亜樹—ワタナベエンターテインメント, 佐藤すみれ—ホリプロ, 中田ちさと and 仲谷明香—Mousa. This supports the public announcement, names and stated affiliations only. It does not state a legal/effective transfer date, contract terms, an attendance list for that performance, or the members’ later work outcomes.',
  content_sensitivity: 'Public professional affiliation announcement; no private information.',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [ids.claim],
  retrieval_status: 'Official news page directly opened. The dated announcement reports that affiliations were announced at an earlier Team A performance; effective dates and individual presence at that performance are not given.',
};
const claim = {
  id: ids.claim,
  claim: 'AKB48官方新聞頁「事務所移籍発表」標示日期為2009-12-07，稱稍早的Team A公演中分別宣布：高城亜樹移籍至ワタナベエンターテインメント、佐藤すみれ至ホリプロ、中田ちさと與仲谷明香至Mousa。這證明官方公開宣布的日期、姓名與所述事務所；不證明合約或法律上的生效日、合約條款、四人是否出席該場公演、日後工作成果或個人感受。官方所寫「活躍機會增加」屬公告方的期待，不當成已發生結果。',
  source_ids: [ids.source],
  event_date: '2009-12-07',
  known_since: '2009-12-07',
  valid_from: null,
  valid_to: null,
  date_precision: 'The official page is dated 2009-12-07 and says the announcements occurred at a Team A performance shortly before the notice. It does not identify the performance number or give an effective affiliation date.',
  verification_status: 'One directly opened contemporaneous first-party announcement names four members and the agencies to which their moves were announced. The source establishes the announcement, not the legal/effective transfer date, contract terms, performance attendance by the named members, or subsequent career outcomes.',
  claim_type: '2009_AKB48_TEAM_A_PERFORMANCE_AGENCY_AFFILIATION_ANNOUNCEMENTS',
  module: 'MEMBER_PUBLIC_WORK_AND_CAREER',
  sensitivity: 'normal',
  content_sensitivity: 'Public career announcement; no private details.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'Treat the four names and agency pairings as one shared public career announcement, with one topic per named person on an already verified 2009 member-year. Do not convert the announcement date into a contract-effective date, infer the four members attended the Team A performance, or claim new work, income, company treatment or private reactions.',
  content_review_status: 'Original player reactions may include expecting more opportunities, waiting to see what follows, missing the notice or not caring about agency news. These are optional fictional responses; the official statement does not document outcomes or any individual fan response. No event route is implemented.',
};
const memberRows = people.map((person) => {
  const suffix = person.person.id.split(':').at(-1);
  return {
    id: 'akb15-member-h314-agency-announcement-' + suffix,
    generation: person.generation, cohort: person.cohort, member_id: person.person.id, member_name_ja: person.name,
    event_date: '2009-12-07', announcement_date: '2009-12-07', known_since: '2009-12-07',
    kind: 'member_named_in_official_agency_affiliation_announcement_during_team_a_performance',
    topic_group: ids.topic, related_event_id: ids.event, related_event_ids: [ids.event],
    source_ids: [ids.source], claim_ids: [ids.claim],
    verification_status: 'One shared 2009 public-career topic. The official announcement names this member and an agency affiliation move announced during a Team A performance. No legal/effective date, contract term, individual attendance, later opportunity or private response is inferred.',
    content_sensitivity: 'Public professional affiliation announcement; no private information.',
    member_year_counted: true,
    research_target_tier: person.year.reference_topic_count === 8 ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
    playability: 'research_only; no announcement notification, viewing, travel, career outcome, member response, memory or saved state is implemented',
    date_precision: 'The official page is dated 2009-12-07 and says the affiliation move was announced at a Team A performance shortly before publication. No individual attendance or effective affiliation date is stated.',
    scope_note: 'Count one shared official career-announcement topic on the already source-supported 2009 member-year. The source does not confirm that this named person attended the performance, provide contract details or establish later career outcomes.',
  };
});
const groupEvent = {
  id: ids.event, generation: null, member_ids: [], member_names_ja: [],
  announced_member_ids: people.map((row) => row.person.id),
  announced_member_names_ja: names.map((row) => row.name),
  event_date: '2009-12-07', known_since: '2009-12-07',
  kind: 'official_agency_affiliation_moves_announced_during_team_a_performance',
  source_ids: [ids.source], claim_ids: [ids.claim],
  verification_status: 'Directly opened AKB48 official news dated 2009-12-07 says four affiliation moves were announced during the Team A performance held shortly before publication. The four members are announcement subjects, not a verified performance attendance roster. Effective dates, terms and later outcomes remain unknown.',
  actual_attendance: 'The source does not provide an attendance roster for the Team A performance and does not establish that the four named announcement subjects were present.',
  playability: 'research_only; a fictional player might learn the announcement from coverage, a friend or later recollection, or miss it; career implications and personal reactions are optional fictional responses. No notice, viewing, opportunity outcome, memory or save behavior is implemented.',
  scope_note: 'The source verifies a public announcement linked to a preceding Team A performance. Keep announced affiliation distinct from legal/effective date, work assignment and subsequent career outcome. The official statement that opportunity may increase is expectation, not evidence of outcome.',
};
sources.push(source); claims.push(claim); events.push(groupEvent); memberEvents.push(...memberRows);

for (const person of people) {
  const addition = memberRows.find((row) => row.member_id === person.person.id);
  const cohort = coverage.cohorts.find((row) => row.cohort_label === person.cohort);
  if (!cohort || cohort.member_event_candidate_ids.includes(addition.id)) throw new Error('H314 cohort link missing or duplicated for ' + person.name + '.');
  person.year.counted_topic_count += 1;
  person.year.counted_topic_ids.push(ids.topic);
  person.year.coverage_status = person.year.counted_topic_count >= 2 ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  person.year.assigned_target_status = person.year.counted_topic_count >= person.year.reference_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  person.person.member_event_candidates.push({
    id: addition.id, event_date: addition.event_date, event_year: 2009, kind: addition.kind,
    topic_group: ids.topic, source_ids: [ids.source], verification_status: addition.verification_status,
    counted_toward_member_year_target: true,
  });
  person.person.event_count_by_verified_year['2009'] = (person.person.event_count_by_verified_year['2009'] || 0) + 1;
  cohort.member_event_candidate_record_count += 1;
  cohort.member_event_candidate_ids.push(addition.id);
}
coverage.counts.source_member_event_candidate_rows += memberRows.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;

matrix.rows.push({
  id: ids.matrix, subject: '2009 Team A公演中公布四名成員所屬事務所移籍',
  year_range: 'Official announcement dated 2009-12-07; it refers to a Team A performance held shortly beforehand',
  claim_ids: [ids.claim], claim_source: paths.claims,
  research_status: 'AKB48官方新聞直讀四名成員與所宣布的所屬事務所，屬同一個公開職涯公告題材。公告日期不等同合約生效日；四名公告對象是否出席該場Team A公演、日後工作成果與個人反應均未核實。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '同一公告對四名具名成員各連一個共享職涯topic，但不得把公告日當合約生效日，也不得推定本人到場、工作機會結果或私人反應。虛構玩家可聽聞、稍後得知、錯過或不作反應；不以粉絲身份、消費或成員好感作必經路線。research-only，runtime／存檔／replay未驗收。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#' + ids.source,
    'data/research/2026-10-25-akb-milestones/claims.json#' + ids.claim,
    'data/research/2026-10-25-akb-milestones/events.json#' + ids.event,
    ...memberRows.map((row) => 'data/research/2026-10-25-akb-milestones/member-events.json#' + row.id),
    'docs/research/akb-2009-team-a-agency-affiliation-announcements-h314.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H314新增1個官方公告來源／1主張／1團體事件／4個已核2009人年的共享成員topic；新增0身份／人年／生效日期事實。四人題材數各+1；完整人年分母unknown。research-only。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length ||
    matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) throw new Error('H314 matrix count reconciliation failed.');

Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  latest_research_batch: ids.matrix, latest_batch: ids.matrix,
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 4, member_years_added: 0, identities_added: 0 },
  latest_research_batch_note: 'H314: one directly opened AKB48 official announcement records four agency affiliations announced during a Team A performance; one shared 2009 career topic is counted for each on an already verified member-year. No effective date, attendance or subsequent outcomes are inferred.',
  latest_batch_note: 'H314: one official public career-announcement event with four shared member-year topics; legal/effective dates and individual performance attendance remain unknown.',
  latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 4, latest_batch_member_event_candidates_added: 4, latest_batch_new_member_years_added: 0,
  latest_batch_identity_records_added: 0, latest_batch_completed_member_topics: 4, latest_batch_member_event_rows_promoted: 0, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: names.map((row) => row.name), latest_batch_member_year_pairs: names.map((row) => row.name + '@2009'),
  latest_batch_runtime_changed: false, latest_batch_topic_counts: Object.fromEntries(people.map((row) => [row.name, row.before + 1])),
  research_validation_passed: 315, research_validation_failed: 0,
  member_year_coverage: {
    ...summary.member_year_coverage,
    known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
    verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
    source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
    member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
    member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
    member_years_with_at_least_two_topics_legacy_baseline: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
    latest_batch_member_event_rows: 4, latest_batch_new_member_years: 0, latest_batch_sources_added: 1,
    latest_batch_claims_added: 1, latest_batch_group_events_added: 1, latest_batch_completed_member_topics: 4,
    latest_batch_scheduled_only_member_candidates: 0, latest_batch_member_names: names.map((row) => row.name),
    latest_batch_member_year_pairs: names.map((row) => row.name + '@2009'),
  },
});

let validatorText = readFileSync(path.resolve(root, paths.validator), 'utf8');
const replacements = [
  [/sources\.length\s*===\s*1362/g, 'sources.length===1363'],
  [/claims\.length\s*===\s*1371/g, 'claims.length===1372'],
  [/groupEvents\.length\s*===\s*1069/g, 'groupEvents.length===1070'],
  [/memberEvents\.length\s*===\s*3985/g, 'memberEvents.length===3989'],
  [/source_member_event_candidate_rows\s*===\s*3985/g, 'source_member_event_candidate_rows===3989'],
  [/historyMatrix\.counts\.rows\s*===\s*302/g, 'historyMatrix.counts.rows===303'],
  [/historyMatrix\.counts\.checks\s*===\s*301/g, 'historyMatrix.counts.checks===302'],
  [/historyMatrix\.counts\.gap\s*===\s*285/g, 'historyMatrix.counts.gap===286'],
];
for (const [pattern, replacement] of replacements) {
  const before = validatorText;
  validatorText = validatorText.replace(pattern, replacement);
  if (validatorText === before) throw new Error('H314 expected validator aggregate token missing: ' + pattern);
}
const marker = 'const result = {';
const checkName = "check('H314 verifies the shared agency-announcement topic without implying effective dates or attendance'";
if (!validatorText.includes(marker) || validatorText.includes(checkName)) throw new Error('H314 validator insertion point missing or duplicate.');
const testStart = `
check('H314 verifies the shared agency-announcement topic without implying effective dates or attendance', () => {
 const source=sources.find(x=>x.id==='AKB15-S1364'), claim=claims.find(x=>x.id==='AKB15-C1372'), event=groupEvents.find(x=>x.id==='akb-2009-team-a-agency-affiliation-announcements'), row=historyMatrix.rows.find(x=>x.id==='H314');
 const expected=[['高城亜樹','ワタナベエンターテインメント','akb-person:fe5dc9d9c394',3],['佐藤すみれ','ホリプロ','akb-person:4677fcfefb2e',3],['中田ちさと','Mousa','akb-person:f000fa7cb0c4',3],['仲谷明香','Mousa','akb-person:fcb20afe6315',2]];
 const candidates=memberEvents.filter(x=>x.topic_group==='akb_2009_agency_affiliation_announcements'), report=readFileSync(resolve(root,'docs/research/akb-2009-team-a-agency-affiliation-announcements-h314.md'),'utf8');
 requireValue(source?.url==='https://www.akb48.co.jp/news/detailpage/5993'&&source?.source_level==='A_contemporaneous_official_announcement_directly_opened'&&source?.observed_via.includes('Directly opened AKB48 official'),'H314 must cite the directly opened first-party announcement');
 requireValue(claim?.event_date==='2009-12-07'&&expected.every(([name,agency])=>claim.claim.includes(name)&&claim.claim.includes(agency))&&claim.claim.includes('不證明合約或法律上的生效日'),'H314 must preserve the four agency pairings and distinguish announcement from effective date');
 requireValue(event?.member_ids.length===0&&event?.announced_member_names_ja.join('|')==='高城亜樹|佐藤すみれ|中田ちさと|仲谷明香'&&event?.actual_attendance.includes('does not provide an attendance roster'),'H314 must model named people as announcement subjects, not assert performance attendance');
 requireValue(candidates.length===4&&expected.every(([name,agency,id,count])=>{const row=candidates.find(x=>x.member_name_ja===name),year=coverage.member_years.find(x=>x.member_id===id&&x.year===2009);return row?.member_year_counted===true&&row.member_id===id&&row.related_event_id===event.id&&year?.counted_topic_count===count&&year.counted_topic_ids.includes('akb_2009_agency_affiliation_announcements')&&year.reference_topic_count===5&&year.target_is_mandatory===false;}),'H314 must count one shared topic for each already verified 2009 member-year without making targets mandatory');
 requireValue(coverage.counts.source_member_event_candidate_rows===3989&&coverage.counts.known_verified_member_year_records===989&&coverage.counts.member_years_with_at_least_two_topics_legacy_baseline===693&&coverage.counts.member_years_meeting_assigned_topic_target===490&&coverage.counts.member_years_below_assigned_topic_target===499&&coverage.counts.verified_member_year_denominator===null,'H314 must update only four topic rows and keep the full year denominator unknown');
 requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.claim_ids.join('|')==='AKB15-C1372'&&row.evidence.some(x=>x.includes('AKB15-S1364')),'H314 matrix acceptance must remain a research-only runtime gap');
 requireValue(historyMatrix.counts.rows===303&&historyMatrix.counts.checks===302&&historyMatrix.counts.gap===286&&sources.length===1363&&claims.length===1372&&groupEvents.length===1070&&memberEvents.length===3989&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H314 aggregate counts must reconcile without identities, new member-years or lifecycle dates');
 requireValue(report.includes('生效')&&report.includes('出席')&&report.includes('research-only')&&report.includes('AKB48官方'),'H314 report must bound claims and distinguish research from implementation');
});
`;
validatorText = validatorText.replace(marker, testStart + marker);
writeFileSync(path.resolve(root, paths.validator), validatorText, 'utf8');

const report = `# H314｜2009 Team A公演公布四名成員所屬事務所移籍

## 官方公告所能確認的事

AKB48官方新聞頁「事務所移籍発表」標示日期為2009年12月7日。公告寫「先程のチームA公演にて」，即公告發出前稍早的Team A公演中，分別宣布高城亜樹移籍至ワタナベエンターテインメント、佐藤すみれ移籍至ホリプロ，以及中田ちさと、仲谷明香移籍至Mousa。公告正文稱所屬事務所後「活躍機會會增加」是官方期待，並非已核實的職涯結果。

本批把2009年12月7日記為公開公告日期。原文沒有標出公演編號、四人是否親身出席、合約內容或移籍在合約／法律上的生效日期，因此不以公告日期填補上述資料，也不推定簽約後的收入、工作量、經紀安排或個人感受。

## 成員與人年連結

| 成員 | 公告所述事務所 | 已核2009人年原題材數 | 本批後 |
|---|---|---:|---:|
| 高城亜樹（6期） | ワタナベエンターテインメント | 2 | 3 |
| 佐藤すみれ（7期） | ホリプロ | 2 | 3 |
| 中田ちさと（4期） | Mousa | 2 | 3 |
| 仲谷明香（3期） | Mousa | 1 | 2 |

四人都已有來源支持的2009人年。本批各加一個相同的公開職涯公告topic；沒有新增人年、身份、效期或履歷日期資料。5題材與歷代神8的8題材仍為研究參考線，並非硬性配額或完成宣稱。

## 可供遭遇創作使用的角度（尚未實作）

- 住在東京、外地或海外的玩家，可能在劇場消息、新聞摘要、同學討論或稍後的成員回顧中得知此事；也可能錯過或不在意。
- 學生、打工者、輪班員工或已工作的玩家，可以把「獲得事務所支持」當作一次職涯消息來討論，也可以只關心歌曲、公演或其他興趣。
- 玩家可以期待更多演藝工作，或保留觀望；公告的「機會增加」只屬官方展望，後續結果須另找資料核對。
- 上述為可選的虛構玩家反應，不代表真實粉絲共識，也不暗示成員對玩家有私人好感；目前沒有事件觸發、數值、記憶或存檔實作。

## 入庫與驗收

- 新增1份直讀AKB48官方公告（S1364）、1項主張（C1372）、1個團體公告事件與4個共享個人題材列。
- 新增0人年、身份或履歷日期。高城亜樹、佐藤すみれ、中田ちさと2009題材數2→3；仲谷明香1→2。
- corpus：1,363來源／1,372主張／1,070團體事件／3,989成員候選；989已核人年、完整分母unknown、2,586日期事實。
- History matrix：303列／302檢查／286 gap／16 partial／1 reference／0 full。
- research-only；runtime、存檔、replay與凍結0.11未改。
`;
writeFileSync(path.resolve(root, 'docs/research/akb-2009-team-a-agency-affiliation-announcements-h314.md'), report, 'utf8');
write('sources', sources); write('claims', claims); write('events', events); write('members', memberEvents);
write('coverage', coverage); write('matrix', matrix); write('summary', summary);
console.log(JSON.stringify({ batch: 'H314', sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, matrix: matrix.counts, topicCounts: Object.fromEntries(people.map((row) => [row.name, row.year.counted_topic_count])), backupDir }, null, 2));
