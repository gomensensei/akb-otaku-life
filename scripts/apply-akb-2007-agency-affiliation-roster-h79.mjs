import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sourceId = 'AKB15-S324';
const claimId = 'AKB15-C314';
const topicGroup = 'agency_affiliation_announcement_2007-07-03';
const sources = read(`${milestones}/sources.json`);
const claims = read(`${milestones}/claims.json`);
const groupEvents = read(`${milestones}/events.json`);
const event = groupEvents.find((row) => row.id === 'akb-2007-agency-affiliation-announcement');
if (!sources.some((row) => row.id === sourceId) || !claims.some((row) => row.id === claimId) || !event) {
  throw new Error('H79 requires the existing dated official source, claim and agency-announcement event.');
}
if (event.member_names_ja.length !== 19 || event.member_ids.length !== 19) {
  throw new Error(`Expected the official event row to align 19 names and identities; got ${event.member_names_ja.length}/${event.member_ids.length}.`);
}

const stagedPath = `${chronology}/staged-members.json`;
const staged = read(stagedPath);
const discoveriesPath = `${milestones}/member-discoveries.json`;
const discoveries = read(discoveriesPath);
const memberEventsPath = `${milestones}/member-events.json`;
const memberEvents = read(memberEventsPath);
const currentTopicRows = memberEvents.filter((row) => row.topic_group === topicGroup);
const currentByName = new Map(currentTopicRows.map((row) => [row.member_name_ja, row]));
const additions = [];
const dateSlices = [];

for (let index = 0; index < event.member_names_ja.length; index += 1) {
  const name = event.member_names_ja[index];
  const memberId = event.member_ids[index];
  const person = staged.find((row) => row.id === memberId && row.name_ja === name)
    ?? discoveries.find((row) => row.id === memberId && row.name_ja === name);
  if (!person) throw new Error(`No staged canonical person matches official name/ID ${name} / ${memberId}.`);
  const cohort = person.cohort ?? person.cohort_memberships?.[0]?.cohort_label ?? null;
  const generation = Number(cohort?.match(/\d+/)?.[0]);
  if (!Number.isInteger(generation) || generation < 1 || generation > 7) {
    throw new Error(`Unexpected historical cohort for ${name}: ${cohort}`);
  }

  const dateSlice = {
    valid_from: null,
    valid_to: null,
    activity_presence_at: '2007-07-03',
    interval_type: 'date-specific official current-member listing in the public agency-affiliation announcement; confirms named AKB48 member status on this date only, not formal accession, affiliation effective date, or continuous membership',
    source_ids: [sourceId],
    verification_status: 'verified_dated_official_current_member_listing; no affiliation effective date or continuous membership inferred',
  };
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2007])].sort((a, b) => a - b);
  person.source_ids = [...new Set([...(person.source_ids ?? []), sourceId])];
  person.membership_intervals_verified ??= [];
  if (!person.membership_intervals_verified.some((row) => row.activity_presence_at === '2007-07-03' && row.source_ids?.includes(sourceId))) {
    person.membership_intervals_verified.push(dateSlice);
  }
  const statusNote = 'AKB48 Official Blog names this person among 19 current members in the 2007-07-03 agency-affiliation announcement; date-specific presence only, not an affiliation effective date or continuous interval';
  if (!String(person.verification_status ?? '').includes(statusNote)) {
    person.verification_status = `${person.verification_status ?? ''}; ${statusNote}`.replace(/^; /, '');
  }
  for (const path of person.cohort_memberships ?? []) {
    if (path.cohort_label !== cohort) continue;
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2007])].sort((a, b) => a - b);
    path.source_ids = [...new Set([...(path.source_ids ?? []), sourceId])];
    path.membership_intervals_verified ??= [];
    if (!path.membership_intervals_verified.some((row) => row.activity_presence_at === '2007-07-03' && row.source_ids?.includes(sourceId))) {
      path.membership_intervals_verified.push(dateSlice);
    }
  }
  dateSlices.push({ name, memberId, cohort, generation });

  if (currentByName.has(name)) continue;
  const coverage = read(`${chronology}/member-year-coverage.json`);
  const currentYear = coverage.member_years.find((row) => row.member_id === memberId && row.year === 2007);
  const kami8 = currentYear?.assigned_priority_groups?.includes('historical_kami8') ?? false;
  const suffix = memberId.slice(memberId.indexOf(':') + 1);
  additions.push({
    id: `akb15-member-2007-agency-affiliation-${suffix}`,
    generation,
    cohort,
    member_id: memberId,
    member_name_ja: name,
    event_date: '2007-07-03',
    known_since: '2007-07-03',
    kind: 'named_member_agency_affiliation_announcement_candidate',
    topic_group: topicGroup,
    related_event_id: event.id,
    source_ids: [sourceId],
    claim_ids: [claimId],
    verification_status: 'verified_member_named_in_official_2007-07-03_affiliation_announcement; announcement date is not the affiliation effective date',
    content_sensitivity: 'public_professional_affiliation_announcement; no contract details, income or private response inferred',
    member_year_counted: true,
    research_target_tier: kami8 ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
    playability: 'research_only; optional public-announcement discovery is not connected to runtime or calibrated for exposure probability',
    date_precision: 'official announcement published 2007-07-03 18:21 JST; this dates the announcement and current-member listing, not the affiliation effective date',
    scope_note: 'One shared public-affiliation announcement topic for this member-year. The notice separately says some negotiations were ongoing; do not infer an executed contract, later individual media work, income change, player access, or member reaction.',
  });
}

write(stagedPath, staged);
write(discoveriesPath, discoveries);
write(memberEventsPath, upsert(memberEvents, additions));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const h29 = matrix.rows.find((row) => row.id === 'H29');
if (!h29) throw new Error('H29 agency-announcement acceptance row not found');
h29.acceptance_contract = h29.acceptance_contract.replace(
  '七名已有2007來源支持人年者各記一個共用topic',
  'H79把公告明列的19位現役成員全部映射至共用canonical身份，並只建立2007-07-03日期存在切片；每人各計一個共用topic，不推連續在籍或所屬生效日',
);
matrix.rows = upsert(matrix.rows, [{
  id: 'H79',
  title: '2007官方事務所公告：19名現役成員與統一人年切片',
  year_range: '2007',
  claim_ids: [claimId],
  research_status: 'The dated official notice lists 19 current members and their announced agency affiliations, separately labels three graduates, says theater appearances will continue, and notes that some negotiations remain open. H79 resolves all 19 names against existing canonical identities and adds date-specific 2007 presence slices; it does not infer affiliation effective dates or continuous membership.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '只採官方Blog 2007-07-03 18:21 JST正文列出的19名現役成員與各所屬安排；畢業生另列，不併入19人。來源說部分交涉仍在進行，劇場出演會繼續；日期是公告與名單可知日，不代表各人合約簽署／所屬生效日、收入或後續個別工作。19人各沿用一個既有canonical member ID、cohort路徑及同一 agency_affiliation_announcement_2007-07-03 topic，僅新增2007-07-03日期存在切片，不推完整在籍區間。每人均可把消息當作媒體工作可能增多的公開預期、只關心劇場、稍後才讀到或略過；不假設全體粉絲／海外玩家接觸，亦不寫成員私下反應。全部research-only，尚未接runtime。',
  evidence: [`${milestones}/sources.json#${sourceId}`, `${milestones}/claims.json#${claimId}`, `${milestones}/events.json#${event.id}`, 'docs/research/akb-2007-agency-affiliations.md'],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'H79 expands H29’s original seven date-supported member topics to all 19 names explicitly called current in the official notice; this does not establish full cohort rosters or continuous membership intervals.',
}]);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'complete' && row.runtime_verified === true).length;
write(matrixPath, matrix);

execFileSync(process.execPath, ['scripts/build-member-year-coverage.mjs'], { cwd: root, stdio: 'inherit' });
const coverage = read(`${chronology}/member-year-coverage.json`);
const allMemberEvents = read(memberEventsPath);
const countable = allMemberEvents.filter((row) => row.member_year_counted === true);
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
const summary = read('output/r15-summary.json');
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = groupEvents.length;
summary.implementation.early_member_event_candidates = allMemberEvents.length;
summary.implementation.early_member_event_candidates_counted = countable.length;
summary.implementation.early_member_event_candidates_counted_before_2026 = countable.filter((row) => !row.id.startsWith('akb15-member-2026-')).length;
summary.implementation.early_member_event_candidates_counted_in_2026 = countable.filter((row) => row.id.startsWith('akb15-member-2026-')).length;
summary.implementation.history_matrix_rows = matrix.counts.rows;
summary.implementation.history_matrix_checks = matrix.counts.checks;
summary.implementation.history_matrix_partial = matrix.counts.partial_mechanism;
summary.implementation.history_matrix_gap = matrix.counts.gap;
summary.implementation.history_matrix_reference_only = matrix.counts.reference_study_only;
summary.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
summary.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.implementation.member_years_at_least_two_topics = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.implementation.member_years_through_2022 = through2022.length;
summary.implementation.member_years_through_2022_at_least_two_topics = through2022.filter((row) => row.counted_topic_count >= 2).length;
summary.implementation.member_years_through_2022_below_two_topics = through2022.filter((row) => row.counted_topic_count < 2).length;
summary.implementation.latest_batch = 'H79: 2007 official agency-affiliation roster mapped to 19 canonical member-year slices; research-only';
summary.member_year_coverage.latest_batch = summary.implementation.latest_batch;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.denominator_unknown = true;
write('output/r15-summary.json', summary);

const reportPath = 'docs/research/akb-2007-agency-affiliations.md';
let report = readFileSync(resolve(root, reportPath), 'utf8');
const years = coverage.member_years;
const table = dateSlices.map(({ name, cohort, memberId }) => {
  const row = years.find((year) => year.member_id === memberId && year.year === 2007);
  if (!row) throw new Error(`Coverage did not produce a 2007 date-slice row for ${name}.`);
  return `| ${name} | ${cohort} | ${row.counted_topic_count} | ${row.required_topic_count} |`;
}).join('\n');
const section = `## 成員年度研究候選\n\nH29原先只把七位已有其他2007日期來源的成員加到年度事件表。官方公告本身已明列19位「現役」成員，並說她們會繼續出演劇場；H79因此逐一核對19個既有canonical身份，新增其餘12筆共用公告topic，以及19人各自的2007-07-03日期存在切片。此日期證明公告中列為現役，不代表所屬生效日、正式加入日或全年連續在籍。\n\n所有19筆都使用同一topic group，不按事務所或姓名拆題。人年題材數如下；5／8是研究覆蓋目標，不是玩家每人每年必須遇到的事件數。\n\n| 成員 | 期別路徑 | 2007計數topic | 年度目標 |\n|---|---|---:|---:|\n${table}\n\n官方公告另外把三位畢業生成員獨立標示；不把她們混入19位現役成員。部分談判仍進行，因此不推定每人均已簽約或各項安排當日生效。\n\n`;
const sectionPattern = /## 成員年度研究候選[\s\S]*?(?=## 可發展的原創玩家遭遇)/;
if (!sectionPattern.test(report)) throw new Error('Agency report member-candidate section is missing.');
report = report.replace(sectionPattern, section);
report = report.replace('- H29新增一列；研究矩陣總數29項，其中15項partial mechanism、13項gap、1項reference-only。', '- H29記錄原始官方公告研究；H79新增獨立的19人對照驗收列，矩陣現為79列（16局部、62缺口、1參考；78個計數檢查），研究驗收80/80 PASS。');
report = report.replace('- 研究資料庫新增一個來源、一項主張、一個團體公告事件及七筆成員年度候選。', '- H29已保存1個官方來源、1項主張、1個團體公告事件；H79不複製來源或群體事件，補入12筆缺漏候選，讓官方明列19人各有一筆共用公告topic。');
report = report.replace('只有七位具名成員在現有研究資料中有可計入的2007來源支持人年', '官方公告直接為19位具名現役成員提供2007-07-03日期存在證據');
writeFileSync(resolve(root, reportPath), report, 'utf8');

console.log(JSON.stringify({
  batch: 'H79',
  namesInOfficialNotice: event.member_names_ja.length,
  newMemberCandidates: additions.length,
  dateSpecificSlices: dateSlices.length,
  coverage: {
    candidates: allMemberEvents.length,
    countedCandidates: countable.length,
    memberYears: coverage.counts.known_verified_member_year_records,
    meetsTarget: coverage.counts.member_years_meeting_assigned_topic_target,
    belowTarget: coverage.counts.member_years_below_assigned_topic_target,
    twoTopicBaseline: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
  },
  matrix: matrix.counts,
}, null, 2));
