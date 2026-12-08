import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const rosterPath = 'data/research/2026-10-25-member-chronology/member-roster-register.json';
const coverage = JSON.parse(readFileSync(resolve(root, coveragePath), 'utf8'));
const roster = JSON.parse(readFileSync(resolve(root, rosterPath), 'utf8'));
const labels = ['1期', '1.5期', '2期', '3期', '4期'];
const years = [2005, 2006, 2007, 2008];

function countBuckets(rows) {
  return {
    zero_topics: rows.filter((row) => row.counted_topic_count === 0).length,
    one_topic: rows.filter((row) => row.counted_topic_count === 1).length,
    two_to_four_topics: rows.filter((row) => row.counted_topic_count >= 2 && row.counted_topic_count <= 4).length,
    five_or_more_topics: rows.filter((row) => row.counted_topic_count >= 5).length,
  };
}

const cohorts = labels.map((label) => {
  const definition = coverage.cohorts.find((row) => row.cohort_label === label);
  const rosterDefinition = roster.cohorts.find((row) => row.cohort_label === label);
  if (!definition || !rosterDefinition) throw new Error(`Missing shared cohort path: ${label}`);
  const members = coverage.members.filter((member) => (member.cohort_labels ?? []).includes(label));
  const memberIds = new Set(members.map((member) => member.id));
  if (memberIds.size !== definition.candidate_unique_name_count) {
    throw new Error(`${label}: member identity count does not reconcile with the cohort index`);
  }
  const memberYears = coverage.member_years.filter((row) =>
    memberIds.has(row.member_id) && row.year >= years[0] && row.year <= years.at(-1),
  );
  const byYear = years.map((year) => {
    const rows = memberYears.filter((row) => row.year === year);
    const topicMembers = new Map();
    for (const row of rows) {
      if (row.counted_topic_count !== row.counted_topic_ids.length) {
        throw new Error(`${row.id}: counted topic total does not match unique topic IDs`);
      }
      for (const topic of row.counted_topic_ids) {
        const assigned = topicMembers.get(topic) ?? new Set();
        assigned.add(row.member_id);
        topicMembers.set(topic, assigned);
      }
    }
    return {
      year,
      indexed_member_year_rows: rows.length,
      identities_represented: new Set(rows.map((row) => row.member_id)).size,
      counted_member_topic_assignments: rows.reduce((sum, row) => sum + row.counted_topic_count, 0),
      distinct_source_backed_topic_groups: topicMembers.size,
      topic_count_buckets: countBuckets(rows),
      zero_topic_member_years: rows.filter((row) => row.counted_topic_count === 0).map((row) => ({ member_id: row.member_id, name_ja: row.name_ja })),
      topic_groups: [...topicMembers.entries()].map(([topicGroup, ids]) => ({ topic_group: topicGroup, member_count: ids.size })),
    };
  });
  const exactIntervalMembers = members.filter((member) =>
    (member.membership_intervals_verified ?? []).some((interval) => interval.valid_from && interval.valid_to),
  ).length;
  return {
    cohort_label: label,
    cohort_type: definition.cohort_type,
    candidate_identity_count: definition.candidate_unique_name_count,
    staged_name_count: definition.staged_unique_name_count,
    source_discovered_name_count: definition.source_discovered_name_count,
    verified_roster_denominator: definition.verified_roster_denominator,
    roster_evidence_status: rosterDefinition.roster_evidence_status,
    all_time_known_verified_member_year_records: definition.known_verified_member_year_count,
    joined_at_field_populated_count: members.filter((member) => member.joined_at).length,
    last_enrolled_at_field_populated_count: members.filter((member) => member.last_enrolled_at).length,
    reviewed_bounded_public_activity_span_count: exactIntervalMembers,
    early_period_member_year_rows: memberYears.length,
    early_period_counted_member_topic_assignments: memberYears.reduce((sum, row) => sum + row.counted_topic_count, 0),
    by_year: byYear,
  };
});

const snapshot = {
  id: 'H355',
  generated_on: new Date().toISOString().slice(0, 10),
  data_cutoff: coverage.data_cutoff,
  derivation_only: true,
  input_files: [coveragePath, rosterPath],
  complete_roster_denominators_known: false,
  complete_member_year_denominator: coverage.counts.verified_member_year_denominator,
  indexed_identity_count: coverage.counts.unique_member_identity_records,
  known_verified_member_year_records_all_paths: coverage.counts.known_verified_member_year_records,
  cohorts,
};

const report = [
  '# H355 — 共用成員表1–4期／1.5期早期覆蓋盤點',
  '',
  `盤點生成：${snapshot.generated_on}；研究資料截止：${snapshot.data_cutoff}。`,
  '',
  '## 範圍與判讀',
  '',
  '本稿從共用 `member-year-coverage.json` 與 `member-roster-register.json` 衍生統計，不新增來源、主張、事件、成員身份、人年或日期事實。1期、1.5期、2期、3期、4期仍指向同一 canonical 身份／人年系統；1.5期只是同一索引中的履歷標籤，不另建人物表。',
  '',
  '列數是目前可由來源支持並已索引的人年下限。探索姓名／身份候選不等於官方完整名冊；空白年代表目前沒有符合規則的已核人年記錄，不是證實未在籍或未工作。每個「topic assignment」可能是多人共享的一項團體工作；「distinct topic groups」才是該期別年度內不同題材群組數，兩者不可混為獨立名場面數。',
  '',
  '## 期別總覽（2005–2008）',
  '',
  '| 共用履歷標籤 | 索引身份候選 | 來源支持人年列 | 人年題材指派數 | 完整期別分母 | 全期已核人年下限 | `joined_at`欄有值 | `last_enrolled_at`欄有值 | 已審核有界公開活動區間 |',
  '|---|---:|---:|---:|---|---:|---:|---:|---:|',
  ...cohorts.map((cohort) => `| ${cohort.cohort_label} | ${cohort.candidate_identity_count} | ${cohort.early_period_member_year_rows} | ${cohort.early_period_counted_member_topic_assignments} | unknown | ${cohort.all_time_known_verified_member_year_records} | ${cohort.joined_at_field_populated_count} | ${cohort.last_enrolled_at_field_populated_count} | ${cohort.reviewed_bounded_public_activity_span_count} |`),
  '',
  '`joined_at`／`last_enrolled_at`是登錄欄位統計，不保證代表合約或正式加入／離隊生效日；有界區間是已審核的公開活動區間，不等同完整任職合約。正式日期仍需逐來源判讀。',
  '',
  '## 年度覆蓋切片',
  '',
  '| 期別 | 年份 | 已核人年列／列內身份 | topic指派數 | 不同topic群組 | 0題 | 1題 | 2–4題 | 5題以上 |',
  '|---|---:|---:|---:|---:|---:|---:|---:|---:|',
  ...cohorts.flatMap((cohort) => cohort.by_year.map((row) => `| ${cohort.cohort_label} | ${row.year} | ${row.indexed_member_year_rows}／${row.identities_represented} | ${row.counted_member_topic_assignments} | ${row.distinct_source_backed_topic_groups} | ${row.topic_count_buckets.zero_topics} | ${row.topic_count_buckets.one_topic} | ${row.topic_count_buckets.two_to_four_topics} | ${row.topic_count_buckets.five_or_more_topics} |`)),
  '',
  '## 觀察與缺口',
  '',
  `- **2005年1期：**${cohorts[0].by_year[0].indexed_member_year_rows}個索引人年列共有${cohorts[0].by_year[0].counted_member_topic_assignments}次題材指派，但只分屬${cohorts[0].by_year[0].distinct_source_backed_topic_groups}個topic群組。其中特定開幕舞台出席名單來自一名前成員回憶的二手轉載，覆蓋該來源列出的具名群體；「あなたとクリスマスイブ」是另外兩名成員的公演期題材。這不是${cohorts[0].by_year[0].indexed_member_year_rows}段互不相同的個人名場面。`,
  `- **1.5期：**篠田麻里子以同一 canonical 身份保留1.5期標籤；2006、2007、2008分別有${cohorts[1].by_year[1].counted_member_topic_assignments}、${cohorts[1].by_year[2].counted_member_topic_assignments}、${cohorts[1].by_year[3].counted_member_topic_assignments}項已計數題材。2005目前沒有已核人年列，不能由此推斷她不存在於任何非AKB活動或正式身份開始日。`,
  `- **2期：**2006–2008已有46個來源支持的人年列、${cohorts[2].early_period_counted_member_topic_assignments}次題材指派；多個公演、唱片與團體題材由有來源支持的成員共享，並非每人一個獨立逸聞。`,
  `- **3期：**2007–2008共${cohorts[3].by_year[2].indexed_member_year_rows + cohorts[3].by_year[3].indexed_member_year_rows}個已核人年列；2007有${cohorts[3].by_year[2].zero_topic_member_years.length}個列（${cohorts[3].by_year[2].zero_topic_member_years.map((row) => row.name_ja).join('、')}）的可計數題材為0。該列只表示目前索引缺少可計數topic，不是證實成員沒有團體工作。`,
  `- **4期：**2007只有${cohorts[4].by_year[2].indexed_member_year_rows}個人年列，2008有${cohorts[4].by_year[3].indexed_member_year_rows}列；少列反映已核來源範圍，不等於完整4期名冊或活動母數。`,
  '- **名冊與日期：**全部五個路徑的 `verified_roster_denominator` 仍為 `null`。2005年官方「24人最終甄選合格」、Team A 1st Stage「20個錄音credit」、公開舞台／周年名單各有不同母體與用途，不能互相相減或拼成完整名冊。加入、升格、公開亮相、活動休止、畢業發表及最後公演各自保存，不用單一日期推定完整在籍區間。',
  '',
  '## 可重現統計',
  '',
  '- 輸入：[member-year-coverage.json](../../data/research/2026-10-25-member-chronology/member-year-coverage.json)、[member-roster-register.json](../../data/research/2026-10-25-member-chronology/member-roster-register.json)。',
  '- 衍生快照：`data/research/2026-10-25-member-chronology/early-cohort-coverage-audit-h355.json`。',
  '- 重建命令：`node scripts/build-h355-early-cohort-audit.mjs`。',
  '- 此盤點不是事件玩法、runtime覆蓋或完整逐人／逐年研究完成聲明；所有內容為research-only。凍結0.11、舊存檔及replay未改。',
].join('\n');

writeFileSync(resolve(root, 'data/research/2026-10-25-member-chronology/early-cohort-coverage-audit-h355.json'), `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
writeFileSync(resolve(root, 'docs/research/akb-early-cohort-coverage-audit-h355.md'), `${report}\n`, 'utf8');
console.log(JSON.stringify({ id: snapshot.id, generated_on: snapshot.generated_on, cohort_summaries: cohorts.map(({ cohort_label, candidate_identity_count, early_period_member_year_rows, early_period_counted_member_topic_assignments, verified_roster_denominator }) => ({ cohort_label, candidate_identity_count, early_period_member_year_rows, early_period_counted_member_topic_assignments, verified_roster_denominator })), output_files: ['data/research/2026-10-25-member-chronology/early-cohort-coverage-audit-h355.json', 'docs/research/akb-early-cohort-coverage-audit-h355.md'] }, null, 2));
