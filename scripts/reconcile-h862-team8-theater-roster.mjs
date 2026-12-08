import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const milestones = 'data/research/2026-10-25-akb-milestones';
const read = (relativePath) => JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
const write = (relativePath, value) => fs.writeFileSync(path.join(root, relativePath), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const coverage = read(`${chronology}/member-year-coverage.json`);
const census = read(`${chronology}/member-year-priority-census-h784.json`);
const h826 = read(`${chronology}/member-year-owner-topic-overlay-reconciliation-h826.json`);
const h766 = read(`${chronology}/member-year-overlay-rebase-h766.json`);
const crosswalks = ['h828', 'h829', 'h830', 'h831'].map((id) => read(`${chronology}/member-year-owner-topic-crosswalk-${id}.json`));
const h857 = read(`${chronology}/member-year-owner-topic-crosswalk-h857.json`);
const h858 = read(`${chronology}/member-year-owner-topic-crosswalk-h858.json`);
const h860 = read(`${chronology}/member-year-owner-topic-crosswalk-h860.json`);
const h861 = read(`${chronology}/member-year-owner-topic-opportunity-scan-h861.json`);
const tiers = read(`${milestones}/member-priority-tiers.json`);
const sources = read(`${milestones}/sources.json`);
const claims = read(`${milestones}/claims.json`);
const events = read(`${milestones}/events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');

const topicId = 'akb_2014_team8_three_theater_debut_named_cast';
const eventId = 'akb-2014-team8-theater-debut-route';
const sourceId = 'AKB15-S776';
const claimId = 'AKB15-C765';
const source = sources.find((row) => row.id === sourceId);
const claim = claims.find((row) => row.id === claimId);
const event = events.find((row) => row.id === eventId);
if (!source || !claim || !event || source.url !== 'https://www.akb48team8.jp/report/list/20140819-01.php' || !claim.source_ids.includes(sourceId) || !event.source_ids.includes(sourceId)) {
  throw new Error('H862 source/claim/existing event crosswalk missing or drifted.');
}
if (event.member_ids.length !== 0 || event.event_date !== '2014-08-05/2014-08-15') throw new Error('H862 expected the existing group theater event with an unexpanded member roster.');
if (source.retrieved_at !== '2026-11-28') throw new Error(`H862 S776 must be directly reopened this date; found ${source.retrieved_at}.`);

const memberYears = new Map(coverage.member_years.map((row) => [`${row.member_id}@${row.year}`, row]));
const topicSets = new Map();
const addTopic = (memberId, year, topic) => {
  const key = `${memberId}@${year}`;
  if (!topicSets.has(key)) topicSets.set(key, new Set());
  topicSets.get(key).add(topic);
};
for (const row of census.complete_rows) for (const id of row.counted_topic_group_ids ?? []) addTopic(row.member_id, row.year, id);
for (const row of coverage.member_years) for (const id of row.counted_topic_ids ?? []) addTopic(row.member_id, row.year, id);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const crosswalk of crosswalks) for (const row of crosswalk.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h766.links) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h857.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h858.owner_credits) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h860.added_owner_credits) {
  const [memberId, year] = row.member_year_id.split('@');
  addTopic(memberId, Number(year), row.topic_id);
}
const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (row) => kami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label ?? '') ? 5 : 3;
const rollup = () => {
  let meeting = 0;
  let minGap = 0;
  let preferredGap = 0;
  for (const [key, row] of memberYears) {
    const count = topicSets.get(key)?.size ?? 0;
    const floor = floorFor(row);
    if (count >= floor) meeting += 1;
    minGap += Math.max(0, floor - count);
    preferredGap += Math.max(0, (floor === 3 ? 5 : floor) - count);
  }
  return { rows: memberYears.size, rows_meeting_floor: meeting, rows_below_floor: memberYears.size - meeting, minimum_assignment_gap_slots: minGap, preferred_assignment_gap_slots: preferredGap, known_row_meeting_rate_percent: Number(((meeting / memberYears.size) * 100).toFixed(1)) };
};
const before = rollup();
if (before.rows !== 1412 || before.rows_meeting_floor !== 718 || before.minimum_assignment_gap_slots !== 1325 || before.preferred_assignment_gap_slots !== 2746 || h861.projected_new_owner_credits.length !== 0) {
  throw new Error(`H862 H860 baseline drift: ${JSON.stringify(before)}`);
}
const beforeCounts = new Map([...memberYears.keys()].map((key) => [key, topicSets.get(key)?.size ?? 0]));

const casts = [
  { dates: ['2014-08-05'], venue: 'AKB48劇場', names: '吉野未優 佐藤栞 下尾みう 行天優莉奈 中野郁海 吉川七瀬 岩﨑萌花 舞木香純 阿部芽唯 濵松里緒菜 倉野尾成美 下青木香鈴 高岡薫 谷優里 宮里莉羅 福地礼奈' },
  { dates: ['2014-08-05'], venue: 'SKE48劇場', names: '北玲名 廣瀬なつき 早坂つむぎ 長久玲奈 人見古都音 山本瑠香 山田菜々美 大西桃香 藤村菜月 山本亜依 近藤萌恵里 濵咲友菜 永野芹佳 谷口もか 橋本陽菜 横道侑里' },
  { dates: ['2014-08-06', '2014-08-07'], venue: 'AKB48劇場', names: '小田えりな 吉川七瀬 岡部麟 佐藤栞 佐藤七海 清水麻璃亜 舞木香純 佐藤朱 小栗有以 左伴彩佳 髙橋彩音 坂口渚沙 谷優里 横山結衣 本田仁美 谷川聖' },
  { dates: ['2014-08-06'], venue: 'SKE48劇場', names: '早坂つむぎ 藤村菜月 横道侑里 山本亜依 橋本陽菜 北玲名 長久玲奈 近藤萌恵里 山田菜々美 山本瑠香 大西桃香 濵咲友菜 中野郁海 人見古都音 廣瀬なつき 谷口もか' },
  { dates: ['2014-08-07'], venue: 'SKE48劇場', names: '早坂つむぎ 横道侑里 山本亜依 橋本陽菜 北玲名 長久玲奈 近藤萌恵里 山田菜々美 山本瑠香 大西桃香 濵咲友菜 中野郁海 人見古都音 廣瀬なつき 岩﨑萌花 谷口もか' },
  { dates: ['2014-08-12', '2014-08-13'], venue: 'AKB48劇場', names: '長久玲奈 太田奈緒 服部有菜 近藤萌恵里 藤村菜月 北玲名 吉川七瀬 人見古都音 山田菜々美 山本瑠香 橋本陽菜 濵咲友菜 永野芹佳 横道侑里 大西桃香 山本亜衣' },
  { dates: ['2014-08-12', '2014-08-14', '2014-08-15'], venue: 'HKT48劇場', names: '廣瀬なつき 下尾みう 行天優莉奈 岩﨑萌花 佐藤朱 吉野未優 谷口もか 阿部芽唯 宮里莉羅 濵松里緒菜 福地礼奈 谷優里 下青木香鈴 倉野尾成美 坂口渚沙 高岡薫' },
  { dates: ['2014-08-13'], venue: 'HKT48劇場', names: '坂口渚沙 佐藤朱 阿部芽唯 谷優里 下尾みう 濵松里緒菜 行天優莉奈 高岡薫 廣瀬なつき 森脇由衣 福地礼奈 岩崎萌花 倉野尾成美 吉野未優 谷口もか 下青木香鈴 宮里莉羅' },
  { dates: ['2014-08-14'], venue: 'AKB48劇場', names: '横山結衣 佐藤七海 早坂つむぎ 岡部鱗 本田仁美 清水麻璃亜 髙橋彩音 吉川七瀬 小栗有以 小田えりな 佐藤栞 左伴彩佳 山本瑠香 濵咲友菜 中野郁海' },
  { dates: ['2014-08-15'], venue: 'AKB48劇場', names: '横山結衣 谷川聖 佐藤七海 早坂つむぎ 岡部鱗 本田仁美 清水麻璃亜 髙橋彩音 吉川七瀬 小栗有以 小田えりな 佐藤栞 左伴彩佳 山本瑠香 中野郁海' },
];
const aliases = new Map([['岩崎萌花', '岩﨑萌花'], ['岡部鱗', '岡部麟'], ['山本亜衣', '山本亜依']]);
const ownerMap = new Map();
for (const cast of casts) for (const sourceName of cast.names.trim().split(/\s+/)) {
  const canonicalName = aliases.get(sourceName) ?? sourceName;
  const candidates = coverage.member_years.filter((row) => row.year === 2014 && row.cohort_label === 'チーム8' && row.name_ja === canonicalName);
  if (candidates.length !== 1) throw new Error(`H862 source name identity/year join failed: ${sourceName} -> ${canonicalName} (${candidates.length})`);
  const member = candidates[0];
  const entry = ownerMap.get(member.member_id) ?? { member_id: member.member_id, member_year_id: `${member.member_id}@2014`, year: 2014, name_ja: canonicalName, source_name_forms: new Set(), event_dates: new Set(), venues: new Set() };
  entry.source_name_forms.add(sourceName);
  for (const date of cast.dates) entry.event_dates.add(date);
  entry.venues.add(cast.venue);
  ownerMap.set(member.member_id, entry);
}
if (ownerMap.size !== 47 || new Set([...ownerMap.values()].map((row) => row.name_ja)).size !== 47) throw new Error(`H862 expected 47 unique named cast identities, found ${ownerMap.size}.`);
const duplicateSourceNames = [...ownerMap.values()].flatMap((row) => [...row.source_name_forms].filter((name) => name !== row.name_ja).map((source_name) => ({ member_id: row.member_id, year: 2014, source_name, canonical_name_ja: row.name_ja })));
const newCredits = [];
const duplicates = [];
const invalid = [];
for (const row of ownerMap.values()) {
  const key = row.member_year_id;
  const known = memberYears.get(key);
  if (!known || known.name_ja !== row.name_ja || known.cohort_label !== 'チーム8' || !row.venues.size || !row.event_dates.size) {
    invalid.push({ member_year_id: key, name_ja: row.name_ja });
    continue;
  }
  if (topicSets.get(key)?.has(topicId)) {
    duplicates.push({ member_year_id: key, topic_id: topicId });
    continue;
  }
  addTopic(row.member_id, 2014, topicId);
  newCredits.push({ member_id: row.member_id, member_year_id: key, year: 2014, name_ja: row.name_ja, topic_id: topicId, event_family_id: eventId, source_name_forms: [...row.source_name_forms].sort(), event_dates: [...row.event_dates].sort(), venues: [...row.venues].sort(), source_ids: [sourceId], claim_ids: [claimId], evidence_scope: 'Official Team 8 post-event report lists this member in at least one dated theater cast within the 2014-08-05 to 2014-08-15 three-theater debut run; no all-venue or player-attendance inference.' });
}
const after = rollup();
const crossings = [...memberYears].filter(([key, row]) => (beforeCounts.get(key) ?? 0) < floorFor(row) && (topicSets.get(key)?.size ?? 0) >= floorFor(row)).map(([key]) => key).sort();
if (newCredits.length !== 47 || duplicates.length !== 0 || invalid.length !== 0 || duplicateSourceNames.length !== 3) throw new Error(`H862 roster credit drift: ${JSON.stringify({ credits: newCredits.length, duplicates: duplicates.length, invalid, aliases: duplicateSourceNames })}`);
if (after.rows !== 1412 || after.rows_meeting_floor !== 754 || after.rows_below_floor !== 658 || after.minimum_assignment_gap_slots !== 1283 || after.preferred_assignment_gap_slots !== 2699 || after.known_row_meeting_rate_percent !== 53.4 || crossings.length !== 36) {
  throw new Error(`H862 final rollup drift: ${JSON.stringify({ after, crossings: crossings.length })}`);
}

const matrixBaseline = { ...matrix.counts };
const existingIndex = matrix.rows.findIndex((row) => row.id === 'H862');
if (existingIndex >= 0) {
  const prior = matrix.rows[existingIndex];
  if (prior.runtime_status !== 'reference_study_only' || prior.runtime_verified !== false) throw new Error('Existing H862 matrix row is not research-only.');
  matrixBaseline.rows -= 1;
  matrixBaseline.checks -= 1;
  matrixBaseline.reference_study_only -= 1;
}
const matrixRow = {
  id: 'H862',
  subject: '2014 Team 8三劇場公演出道報告的具名出演者共享人年題材crosswalk',
  year_range: '2014',
  source_ids: [sourceId],
  claim_ids: [claimId],
  claim_source: 'AKB48 Team 8 official post-event report dated 2014-08-19; existing group event and claim reused.',
  research_status: 'Transcribed all dated AKB48/SKE48/HKT48 theater cast sections from the official report, normalized three corroborated source-name variants to existing canonical IDs, and linked the 47-name unique union to existing 2014 Team 8 member-year rows. One shared run topic per member, regardless of number of performances or venues.',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Require official source S776, existing claim C765 and event akb-2014-team8-theater-debut-route; map every listed name to one existing 2014 Team 8 identity/year row; preserve source spelling aliases; deduplicate repeat casts to one topic per member; assert 47 unique owner links, 0 duplicates, 0 invalid joins, exact floor crossings and rollup. No per-venue universal attendance, player access, runtime, or gameplay claim.',
  evidence: [source.url, `${milestones}/sources.json`, `${milestones}/claims.json`, `${milestones}/events.json`, `${chronology}/member-year-owner-topic-crosswalk-h862.json`, 'scripts/reconcile-h862-team8-theater-roster.mjs', 'docs/research/akb-2014-team8-three-theater-debut-owner-crosswalk-h862.md', 'docs/qa/h862-team8-theater-roster-static-acceptance.md'],
  known_member_year_rows_reconciled: after.rows,
  shared_event_families: 1,
  candidate_families_reviewed: 0,
  source_roster_names: 47,
  owner_assignments_added: newCredits.length,
  minimum_deficit_slots_reduced: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
  preferred_deficit_slots_reduced: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
  full_2009_gap_ledger_rebuilt: false,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  validation_status: `Static roster crosswalk: ${newCredits.length} unique owner-topic links; ${crossings.length} floor crossings; ${duplicateSourceNames.length} source-name forms preserved; no new canonical source, claim, group event, member-event or member-year row.`,
  validation_diff: 'docs/qa/h862-team8-theater-roster-static-acceptance.md',
};
if (existingIndex >= 0) matrix.rows[existingIndex] = matrixRow;
else {
  matrix.rows.push(matrixRow);
  matrix.counts.checks += 1;
  matrix.counts.reference_study_only += 1;
}
matrix.counts.rows = matrix.rows.length;
if (matrixBaseline.rows !== 641 || matrixBaseline.checks !== 639 || matrix.counts.rows !== 642 || matrix.counts.checks !== 640 || matrix.counts.reference_study_only !== 30 || matrix.counts.runtime_verified_contracts !== 0) throw new Error(`H862 matrix count drift: ${JSON.stringify(matrix.counts)}`);

const artifact = {
  schema: 'akb-member-year-owner-topic-crosswalk-v1',
  id: 'H862',
  created_at: '2026-11-28',
  status: 'source_verified_shared_theater_cast_owner_crosswalk_research_only',
  baseline: { artifact: 'H860 plus H861 zero-yield scan', ...before },
  source: { source_id: sourceId, claim_id: claimId, event_id: eventId, url: source.url, published_at: source.published_at, retrieved_at: source.retrieved_at, report_scope: 'Official post-event report confirms Team 8 theater debuts at AKB48, SKE48 and HKT48 theaters starting August 5 and lists dated venue casts through August 15.' },
  event_topic: { topic_id: topicId, event_family_id: eventId, event_date: event.event_date, description: 'One shared owner topic per named member in the unique cast union across the three-theater debut run. Repeated dates and venues do not create additional yearly credits.' },
  cast_occurrences: casts.map((cast) => ({ dates: cast.dates, venue: cast.venue, source_name_ja: cast.names.trim().split(/\s+/) })),
  source_name_aliases: duplicateSourceNames,
  counts: { venue_cast_sections_transcribed: casts.length, cast_occurrences: casts.reduce((sum, cast) => sum + cast.names.trim().split(/\s+/).length, 0), unique_canonical_team8_members: ownerMap.size, existing_2014_member_year_rows_matched: newCredits.length, new_unique_owner_topic_links: newCredits.length, exact_topic_duplicates: duplicates.length, invalid_identity_or_year_joins: invalid.length, source_name_variants: duplicateSourceNames.length, floor_crossings: crossings.length, new_sources: 0, new_claims: 0, new_group_events: 0, new_member_events: 0, new_member_year_rows: 0, runtime_moments_added: 0, playable_events_added: 0, runtime_verified: false },
  after: { ...after, minimum_gap_reduction: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots, preferred_gap_reduction: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots, floor_crossings: crossings },
  owner_credits: newCredits,
  duplicate_links: duplicates,
  invalid_joins: invalid,
  status_boundary: 'Research-only owner-topic crosswalk against one existing group event. The official report supports each person appearing in at least one dated cast in the run, not each member performing at every theater; no player ticket, attendance, broadcast exposure, or member response is inferred. No runtime or gameplay validation.',
  prewrite_manifest: 'output/h862/prewrite-2026-11-28/manifest.json',
  runtime_verified: false,
  matrix_counts: matrix.counts,
};
if (matrixBaseline.rows !== 641 || matrixBaseline.checks !== 639) throw new Error(`H862 expected H861 matrix baseline 641/639; found ${JSON.stringify(matrixBaseline)}`);
write(`${chronology}/member-year-owner-topic-crosswalk-h862.json`, artifact);
write('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ id: 'H862', before, counts: artifact.counts, after: artifact.after, aliases: duplicateSourceNames, matrix: matrix.counts }, null, 2));
