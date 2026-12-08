import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const B = 'data/research/2026-10-25-akb-milestones/';
const C = 'data/research/2026-10-25-member-chronology/';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};
const writeText = (file, value) => fs.writeFileSync(path.join(root, file), value, 'utf8');
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();
const unique = (values) => [...new Set(values)];
const upsertBlock = (text, id, body) => {
  const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`<!-- ${escaped}-BEGIN -->[\\s\\S]*?<!-- ${escaped}-END -->\\s*`, 'g');
  const clean = text.replace(pattern, '').replace(/^\r?\n+/, '');
  return `<!-- ${id}-BEGIN -->\n${body.trim()}\n<!-- ${id}-END -->\n\n${clean}`;
};

const sourcePath = B + 'sources.json';
const claimPath = B + 'claims.json';
const memberEventPath = B + 'member-events.json';
const coveragePath = C + 'member-year-coverage.json';
const censusBeforePath = C + 'member-year-priority-census-h778.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const budgetPath = 'config/qa/content-budget-matrix.json';
const summaryPath = 'output/r15-summary.json';
const auditPath = C + 'member-year-h779-2013-election-roster-audit.json';
const overlayPath = C + 'member-year-overlay-rebase-h779.json';
const censusPath = C + 'member-year-priority-census-h779.json';
const gapPath = C + 'member-year-priority-census-h779-2013-gaps.json';
const reportPath = 'docs/qa/h779-report.md';
const researchPath = 'docs/research/akb-2013-final-election-roster-h779.md';
const archiveRoot = 'output/h779/prewrite-2026-11-26';
const newSourceId = 'AKB15-S2343';
const newClaimId = 'AKB15-C2340';
const eventId = 'akb-2013-senbatsu-election-final-results-and-center-transition';
const topicId = '2013_32nd_single_senbatsu_election_final_results';

if (fs.existsSync(path.join(root, archiveRoot)) || fs.existsSync(path.join(root, auditPath)) ||
    fs.existsSync(path.join(root, overlayPath)) || fs.existsSync(path.join(root, censusPath)) || fs.existsSync(path.join(root, gapPath))) {
  throw new Error('An H779 artifact or prewrite archive already exists; inspect it before continuing.');
}

const summary = read(summaryPath);
const h778Baseline = read('output/h778/r15-current-after-h778.json');
if (summary.latest_research_batch !== 'H778' || h778Baseline.passed !== 473 || h778Baseline.failed !== 188 || h778Baseline.checks.length !== 661) {
  throw new Error('H779 requires the finalized H778 baseline.');
}
const sources = read(sourcePath);
const claims = read(claimPath);
const events = read(B + 'events.json');
const memberEvents = read(memberEventPath);
const coverage = read(coveragePath);
const priorCensus = read(censusBeforePath);
const gapDetail = read(C + 'member-year-priority-census-h767-2013-gaps.json');
const h772Overlay = read(C + 'member-year-overlay-rebase-h772.json');
const h776Overlay = read(C + 'member-year-overlay-rebase-h776.json');
const matrix = read(matrixPath);
const budget = read(budgetPath);
const event = events.find((row) => row.id === eventId);
if (!event || !sources.some((row) => row.id === 'AKB15-S696') || !sources.some((row) => row.id === 'AKB15-S690') || !claims.some((row) => row.id === 'AKB15-C688')) {
  throw new Error('The existing 2013 official result event/source/claim is missing.');
}
if (sources.some((row) => row.id === newSourceId) || claims.some((row) => row.id === newClaimId) || memberEvents.some((row) => row.id.startsWith('akb15-member-h779-'))) {
  throw new Error('An H779 source, claim or owner row already exists.');
}
if (coverage.counts.known_verified_member_year_records !== 1332 || priorCensus.known_lower_bound.minimum.slots !== 1350 ||
    priorCensus.known_lower_bound.preferred.slots !== 2707 || priorCensus.full_member_year_denominator !== null ||
    priorCensus.year_buckets_descending_by_minimum_assignment_slots.find((row) => row.year === 2013)?.minimum?.slots !== 109 ||
    priorCensus.year_buckets_descending_by_minimum_assignment_slots.find((row) => row.year === 2013)?.preferred?.slots !== 173) {
  throw new Error('H779 H778 member-year baseline drifted.');
}

const roster = [
  { rank: 1, name: '指原 莉乃', affiliation: 'HKT48 Team H / HKT48劇場支配人兼務' },
  { rank: 2, name: '大島 優子', affiliation: 'AKB48 Team K' },
  { rank: 3, name: '渡辺 麻友', affiliation: 'AKB48 Team A' },
  { rank: 4, name: '柏木 由紀', affiliation: 'AKB48 Team B' },
  { rank: 5, name: '篠田 麻里子', affiliation: 'AKB48 Team A' },
  { rank: 6, name: '松井 珠理奈', affiliation: 'SKE48 Team S / AKB48 Team K 兼任' },
  { rank: 7, name: '松井 玲奈', affiliation: 'SKE48 Team E' },
  { rank: 8, name: '高橋 みなみ', affiliation: 'AKB48 Team A' },
  { rank: 9, name: '小嶋 陽菜', affiliation: 'AKB48 Team B' },
  { rank: 10, name: '宮澤 佐江', affiliation: 'SNH48' },
  { rank: 11, name: '板野 友美', affiliation: 'AKB48 Team K' },
  { rank: 12, name: '島崎 遥香', affiliation: 'AKB48 Team B' },
  { rank: 13, name: '横山 由依', affiliation: 'AKB48 Team A' },
  { rank: 14, name: '山本 彩', affiliation: 'NMB48 Team N' },
  { rank: 15, name: '渡辺 美優紀', affiliation: 'NMB48 Team N / AKB48 Team B 兼任' },
  { rank: 16, name: '須田 亜香里', affiliation: 'SKE48 Team KII' },
  { rank: 17, name: '柴田 阿弥', affiliation: 'SKE48 Team KII' },
  { rank: 18, name: '峯岸 みなみ', affiliation: 'AKB48 研究生' },
  { rank: 19, name: '梅田 彩佳', affiliation: 'AKB48 Team B' },
  { rank: 20, name: '高城 亜樹', affiliation: 'JKT48 Team J / AKB48 Team B 兼任' },
  { rank: 21, name: '北原 里英', affiliation: 'AKB48 Team K' },
  { rank: 22, name: '木崎 ゆりあ', affiliation: 'SKE48 Team S' },
  { rank: 23, name: '高柳 明音', affiliation: 'SKE48 Team KII' },
  { rank: 24, name: '松村 香織', affiliation: 'SKE48 研究生' },
  { rank: 25, name: '川栄 李奈', affiliation: 'AKB48 Team A' },
  { rank: 26, name: '宮脇 咲良', affiliation: 'HKT48 Team H' },
  { rank: 27, name: '古川 愛李', affiliation: 'SKE48 Team KII' },
  { rank: 28, name: '山田 菜々', affiliation: 'NMB48 Team M' },
  { rank: 29, name: '大矢 真那', affiliation: 'SKE48 Team S' },
  { rank: 30, name: '入山 杏奈', affiliation: 'AKB48 Team A' },
  { rank: 31, name: '木本 花音', affiliation: 'SKE48 Team E' },
  { rank: 32, name: '藤江 れいな', affiliation: 'AKB48 Team B' },
  { rank: 33, name: '佐藤 亜美菜', affiliation: 'AKB48 Team K' },
  { rank: 34, name: '片山 陽加', affiliation: 'AKB48 Team B' },
  { rank: 35, name: '永尾 まりや', affiliation: 'AKB48 Team K' },
  { rank: 36, name: '倉持 明日香', affiliation: 'AKB48 Team K' },
  { rank: 37, name: '兒玉 遥', affiliation: 'HKT48 Team H / AKB48 Team A 兼任' },
  { rank: 38, name: '田野 優花', affiliation: 'AKB48 Team A' },
  { rank: 39, name: '梅本 まどか', affiliation: 'SKE48 Team E' },
  { rank: 40, name: '上西 恵', affiliation: 'NMB48 Team N' },
  { rank: 41, name: '松本 梨奈', affiliation: 'SKE48 Team KII' },
  { rank: 42, name: '斉藤 真木子', affiliation: 'SKE48 Team S' },
  { rank: 43, name: '多田 愛佳', affiliation: 'HKT48 Team H' },
  { rank: 44, name: '矢倉 楓子', affiliation: 'NMB48 Team M / AKB48 Team A 兼任' },
  { rank: 45, name: '武藤 十夢', affiliation: 'AKB48 Team K' },
  { rank: 46, name: '石田 晴香', affiliation: 'AKB48 Team B' },
  { rank: 47, name: '小林 亜実', affiliation: 'SKE48 Team KII' },
  { rank: 48, name: '大場 美奈', affiliation: 'AKB48 Team B / SKE48 Team KII 兼任' },
  { rank: 49, name: '薮下 柊', affiliation: 'NMB48 Team BII' },
  { rank: 50, name: '吉田 朱里', affiliation: 'NMB48 Team N' },
  { rank: 51, name: '菊地 あやか', affiliation: 'AKB48 Team A' },
  { rank: 52, name: '佐藤 すみれ', affiliation: 'AKB48 Team A' },
  { rank: 53, name: '前田 亜美', affiliation: 'AKB48 Team K' },
  { rank: 54, name: '小笠原 茉由', affiliation: 'NMB48 Team N' },
  { rank: 55, name: '田島 芽瑠', affiliation: 'HKT48 研究生' },
  { rank: 56, name: '岩佐 美咲', affiliation: 'AKB48 Team B' },
  { rank: 57, name: '市川 美織', affiliation: 'AKB48 Team B / NMB48 Team N 兼任' },
  { rank: 58, name: '磯原 杏華', affiliation: 'SKE48 Team S' },
  { rank: 59, name: '朝長 美桜', affiliation: 'HKT48 研究生' },
  { rank: 60, name: '松井 咲子', affiliation: 'AKB48 Team A' },
  { rank: 61, name: '山内 鈴蘭', affiliation: 'AKB48 Team B' },
  { rank: 62, name: '平嶋 夏海', affiliation: '卒業メンバー' },
  { rank: 63, name: '金子 栞', affiliation: 'SKE48 Team E' },
  { rank: 64, name: '中西 優香', affiliation: 'SKE48 Team S' },
];
if (roster.length !== 64 || new Set(roster.map((row) => row.rank)).size !== 64 || roster.some((row, i) => row.rank !== i + 1)) {
  throw new Error('H779 rank source table is not exactly 1–64.');
}
const normalizeName = (value) => value.replace(/[\s　]/g, '');
const people = coverage.members;
const years2013 = coverage.member_years.filter((row) => row.year === 2013);
const byTopicAndMember = new Set(memberEvents.filter((row) => row.topic_group === topicId && row.member_year_counted === true).map((row) => row.member_id));
const mapped = roster.map((sourceRow) => {
  const matches = people.filter((person) => normalizeName(person.name_ja) === normalizeName(sourceRow.name));
  if (matches.length > 1) throw new Error('Non-unique canonical identity for source name ' + sourceRow.name);
  const person = matches[0] || null;
  const year = person ? years2013.find((row) => row.member_id === person.id) || null : null;
  const hasAkbAffiliation = sourceRow.affiliation.includes('AKB48');
  const existing = person && byTopicAndMember.has(person.id);
  let status;
  if (!person) status = 'source_name_has_no_unique_canonical_AKB_identity';
  else if (existing) status = 'existing_final_result_topic_link_reused';
  else if (!hasAkbAffiliation) status = year ? 'other_group_at_result_even_if_year_row_exists' : 'other_group_and_no_AKB_2013_year_row';
  else if (!year) status = 'AKB_affiliation_at_result_but_no_verified_2013_member_year_row';
  else status = 'new_source_backed_AKB_2013_member_year_topic_link';
  return {
    rank: sourceRow.rank,
    source_name_ja: sourceRow.name,
    source_affiliation: sourceRow.affiliation,
    result_band: sourceRow.rank <= 16 ? '32ndシングル選抜メンバー' : sourceRow.rank <= 32 ? 'アンダーガールズ' : sourceRow.rank <= 48 ? 'ネクストガールズ' : 'フューチャーガールズ',
    canonical_name_ja: person?.name_ja ?? null,
    member_id: person?.id ?? null,
    member_year_id: year?.id ?? null,
    member_year_record_exists: Boolean(year),
    cohort_label: year?.cohort_label ?? null,
    group_at_result_includes_AKB48: hasAkbAffiliation,
    existing_topic_link: Boolean(existing),
    owner_link_added: status === 'new_source_backed_AKB_2013_member_year_topic_link',
    identity_source_ids: [ 'AKB15-S696', newSourceId ],
    status,
  };
});
const ownerRows = mapped.filter((row) => row.owner_link_added);
const existingRows = mapped.filter((row) => row.existing_topic_link);
const akbNamed = mapped.filter((row) => row.group_at_result_includes_AKB48);
const yearRows = mapped.filter((row) => row.member_year_record_exists);
const uniqueCanonical = mapped.filter((row) => row.member_id);
if (uniqueCanonical.length !== 44 || yearRows.length !== 36 || akbNamed.length !== 35 || existingRows.length !== 5 || ownerRows.length !== 27 || mapped.filter((row) => row.group_at_result_includes_AKB48 && !row.member_year_record_exists).length !== 3) {
  throw new Error('H779 roster ownership totals drifted: ' + JSON.stringify({ canonical: uniqueCanonical.length, yearRows: yearRows.length, akbNamed: akbNamed.length, existing: existingRows.length, newOwners: ownerRows.length, akbNoYear: mapped.filter((row) => row.group_at_result_includes_AKB48 && !row.member_year_record_exists).length }));
}

// Rebuild the latest 2013 exact gap state from its preserved row ledger and the H772/H776 overlays.
const gapState = new Map(gapDetail.rows.map((row) => [row.member_id, {
  ...row,
  minimum_gap: row.minimum_gap,
  preferred_gap: row.preferred_gap,
} ]));
for (const id of unique(h772Overlay.links.map((row) => row.member_id))) {
  const state = gapState.get(id);
  if (state) {
    state.minimum_gap = Math.max(0, state.minimum_gap - 1);
    state.preferred_gap = Math.max(0, state.preferred_gap - 1);
    state.effective_topic_count += 1;
  }
}
for (const link of h776Overlay.links) {
  const state = gapState.get(link.member_id);
  if (state) {
    state.minimum_gap = Math.max(0, state.minimum_gap - 1);
    state.preferred_gap = Math.max(0, state.preferred_gap - 1);
    state.effective_topic_count += 1;
  }
}
const beforeGap = [...gapState.values()].reduce((sum, row) => ({ minimum: sum.minimum + row.minimum_gap, preferred: sum.preferred + row.preferred_gap }), { minimum: 0, preferred: 0 });
if (beforeGap.minimum !== 109 || beforeGap.preferred !== 173) throw new Error('H767→H772→H776 exact gap reconstruction does not reconcile to H778 2013 baseline: ' + JSON.stringify(beforeGap));
const reductions = { minimum: 0, preferred: 0, crossings_minimum: 0, crossings_preferred: 0, by_tier: {} };
const linkDetails = [];
for (const owner of ownerRows) {
  const state = gapState.get(owner.member_id);
  const minBefore = state?.minimum_gap ?? 0;
  const prefBefore = state?.preferred_gap ?? 0;
  const reduceMin = minBefore > 0 ? 1 : 0;
  const reducePref = prefBefore > 0 ? 1 : 0;
  const tier = state?.tier ?? (coverage.member_years.find((row) => row.member_id === owner.member_id && row.year === 2013)?.assigned_priority_groups?.[0]) ?? 'general_other_paths';
  const tierDelta = reductions.by_tier[tier] ||= { minimum_slots: 0, preferred_slots: 0, minimum_crossings: 0, preferred_crossings: 0 };
  reductions.minimum += reduceMin;
  reductions.preferred += reducePref;
  tierDelta.minimum_slots += reduceMin;
  tierDelta.preferred_slots += reducePref;
  if (reduceMin && minBefore === 1) { reductions.crossings_minimum += 1; tierDelta.minimum_crossings += 1; }
  if (reducePref && prefBefore === 1) { reductions.crossings_preferred += 1; tierDelta.preferred_crossings += 1; }
  if (state) {
    state.minimum_gap -= reduceMin;
    state.preferred_gap -= reducePref;
    state.effective_topic_count += 1;
  }
  linkDetails.push({ member_id: owner.member_id, member_name_ja: owner.canonical_name_ja, rank: owner.rank, tier, minimum_gap_before: minBefore, minimum_gap_after: minBefore - reduceMin, preferred_gap_before: prefBefore, preferred_gap_after: prefBefore - reducePref });
}
const afterGap = [...gapState.values()].reduce((sum, row) => ({ minimum: sum.minimum + row.minimum_gap, preferred: sum.preferred + row.preferred_gap }), { minimum: 0, preferred: 0 });
if (afterGap.minimum !== 109 - reductions.minimum || afterGap.preferred !== 173 - reductions.preferred) throw new Error('H779 row-level gap math failed to reconcile.');

const newMemberEventRows = ownerRows.map((owner) => {
  const person = people.find((row) => row.id === owner.member_id);
  const year = years2013.find((row) => row.member_id === owner.member_id);
  return {
    id: 'akb15-member-h779-2013-election-final-' + owner.member_id.split(':').at(-1),
    generation: person.generation ?? year.generation ?? null,
    cohort: year.cohort_label ?? person.cohort_label ?? null,
    member_id: owner.member_id,
    member_name_ja: owner.canonical_name_ja,
    event_date: '2013-06-08',
    known_since: '2013-06-08',
    kind: 'member_2013_election_final_result_rank_candidate',
    topic_group: topicId,
    related_event_id: eventId,
    result_rank: owner.rank,
    result_band: owner.result_band,
    source_affiliation_at_result: owner.source_affiliation,
    source_ids: ['AKB15-S696', newSourceId],
    claim_ids: [newClaimId],
    verification_status: 'Official final result and same-day report cross-check the result rank and source affiliation; link only to an existing verified 2013 AKB member-year row.',
    content_sensitivity: 'normal',
    member_year_counted: true,
    playability: 'research_only; no player purchase, ballot, application, viewing, travel, attendance, emotional response, member response or private relationship is inferred',
    date_precision: 'exact_day',
    scope_note: 'One shared 2013 final-election topic. The roster crosswalk preserves result rank and published affiliation; it does not turn a ranking into the member’s personality or a private player relationship.',
  };
});
if (new Set(newMemberEventRows.map((row) => row.member_id + '@' + row.topic_group)).size !== ownerRows.length || new Set(newMemberEventRows.map((row) => row.id)).size !== ownerRows.length) {
  throw new Error('H779 member-event owner rows are not unique.');
}

const newSource = {
  id: newSourceId,
  title: 'ORICON同期報道：第5回AKB48選拔總選舉最終1–64位名單與當時所屬欄',
  url: 'https://contents.oricon.co.jp/news/2025436/full/',
  published_at: '2013-06-08T21:21:00+09:00',
  source_level: 'B_contemporary_entertainment_report_directly_opened',
  observed_via: 'Directly opened ORICON report published 2013-06-08 21:21. The table names ranks 1–64 and their group/team affiliation text. Use this contemporaneous table only to cross-check names and affiliation labels; earlier comparison with AKB48 primary results found vote-count discrepancies at ranks 36, 52, 54, 56, 59 and 61. Do not copy its vote totals; the official AKB48 S696 result page controls ranks and spelling.',
  claims: [newClaimId],
  publication_date_status: 'The article page displays 2013-06-08 21:21; publication time is separate from the June 8 result event.',
  retrieved_at: '2026-11-26',
  content_sensitivity: 'Public election result and contemporary group/team labels; no private behavior inferred.',
};
const newClaim = {
  id: newClaimId,
  claim: 'The AKB48 official June 8, 2013 final-result source records 64 ranked places across four result bands of sixteen; the directly opened same-day ORICON table cross-checks the names and published group/team labels. The official result page controls the crosswalk. This claim excludes vote totals, attendance, player voting/purchases, and any inference that a listed sister-group member belonged to AKB48 during 2013 unless the source explicitly lists AKB48 concurrent affiliation.',
  source_ids: ['AKB15-S696', newSourceId, 'AKB15-S690'],
  event_date: '2013-06-08',
  known_since: '2013-06-08T21:21:00+09:00',
  valid_from: null,
  valid_to: null,
  date_precision: 'The final count and result are dated June 8, 2013; the contemporary report publication time is stored separately.',
  verification_status: 'Official primary result controls all ranks and spellings; same-day report directly opened for cross-check. Vote counts are deliberately excluded because the existing source audit found discrepancies.',
  claim_type: 'ELECTION_FINAL_RANK_AND_AFFILIATION_ROSTER',
  module: 'MEMBER_PUBLIC_WORK_AND_GROUP_HISTORY',
  sensitivity: 'normal',
  content_sensitivity: 'Public election result and group affiliation; no private response inferred.',
  rights_status: 'Factual metadata and brief paraphrase only; no article text, image, music or vote totals reproduced.',
  scope: 'One shared final-result topic across 64 ranks. Add member-year owner links only for a canonical identity with an existing verified 2013 AKB48 row and a source-published AKB48 affiliation at the result. Keep other groups, graduated members, candidate identities and missing years out of the AKB owner denominator.',
};

const countsBefore = {
  sources: sources.length,
  claims: claims.length,
  group_events: events.length,
  member_events: memberEvents.length,
  known_member_year_rows: coverage.counts.known_verified_member_year_records,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  global_minimum_slots: priorCensus.known_lower_bound.minimum.slots,
  global_preferred_slots: priorCensus.known_lower_bound.preferred.slots,
  year_2013_minimum_slots: 109,
  year_2013_preferred_slots: 173,
};
const countsAfter = {
  sources: sources.length + 1,
  claims: claims.length + 1,
  group_events: events.length,
  member_events: memberEvents.length + newMemberEventRows.length,
  known_member_year_rows: coverage.counts.known_verified_member_year_records,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  global_minimum_slots: priorCensus.known_lower_bound.minimum.slots - reductions.minimum,
  global_preferred_slots: priorCensus.known_lower_bound.preferred.slots - reductions.preferred,
  year_2013_minimum_slots: afterGap.minimum,
  year_2013_preferred_slots: afterGap.preferred,
};

const updatedSources = [...sources, newSource];
const updatedClaims = [...claims, newClaim];
const updatedMemberEvents = [...memberEvents, ...newMemberEventRows];
const rosterCounts = {
  source_names: mapped.length,
  unique_canonical_identities: uniqueCanonical.length,
  source_affiliation_includes_AKB48: akbNamed.length,
  existing_2013_member_year_rows: yearRows.length,
  qualifying_AKB_2013_owner_identities: akbNamed.filter((row) => row.member_year_record_exists).length,
  existing_topic_links_reused: existingRows.length,
  new_owner_links: ownerRows.length,
  AKB_affiliation_without_verified_2013_year: mapped.filter((row) => row.group_at_result_includes_AKB48 && !row.member_year_record_exists).length,
  non_AKB_affiliation_with_2013_year: mapped.filter((row) => !row.group_at_result_includes_AKB48 && row.member_year_record_exists).length,
  names_without_unique_canonical_AKB_identity: mapped.filter((row) => !row.member_id).length,
};
const audit = {
  id: 'member-year-h779-2013-election-final-roster-audit',
  status: 'source_crosswalked_research_only_pending_validation',
  year: 2013,
  event_id: eventId,
  topic_group: topicId,
  baseline_census: censusBeforePath,
  exact_gap_reconstruction_sources: [gapPath.replace('-h779-2013-gaps', '-h767-2013-gaps'), C + 'member-year-overlay-rebase-h772.json', C + 'member-year-overlay-rebase-h776.json'],
  full_member_year_denominator: null,
  overall_completion_percent: null,
  controlling_official_source: 'AKB15-S696',
  official_overview_source: 'AKB15-S690',
  directly_opened_same_day_crosscheck: newSourceId,
  vote_total_policy: 'No vote totals copied. Existing source audit found six ORICON vote-count discrepancies; official S696 controls the rank table.',
  current_official_url_recheck: 'Official result URL returned 404 when reopened on 2026-11-26; S696 retains the project record of its direct opening on 2026-10-27. The same-day ORICON table was directly opened on 2026-11-26 for names and affiliation cross-check only; official source remains controlling.',
  source_rank_band_counts: { senbatsu: 16, undergirls: 16, nextgirls: 16, futuregirls: 16 },
  candidate_family_comparison: [{
    family: '第5回選拔總選舉最終1–64位名單與公開結果',
    event_id: eventId,
    topic_group: topicId,
    source_roster_names: 64,
    unique_canonical_identities: rosterCounts.unique_canonical_identities,
    qualifying_AKB_2013_owner_identities: rosterCounts.qualifying_AKB_2013_owner_identities,
    existing_topic_links_reused: existingRows.length,
    new_owner_links: ownerRows.length,
    minimum_gap_reduced: reductions.minimum,
    preferred_gap_reduced: reductions.preferred,
    source_ids: ['AKB15-S696', 'AKB15-S690', newSourceId],
    claim_ids: ['AKB15-C688', newClaimId],
    status: 'selected_existing_official_shared_event_roster_crosswalked',
  }],
  roster_counts: rosterCounts,
  source_name_crosswalk: mapped,
  owner_link_gap_effects: linkDetails,
  exact_gap_reconstruction: {
    original_gap_detail: C + 'member-year-priority-census-h767-2013-gaps.json',
    applied_prior_overlay_ids: ['H772', 'H776'],
    baseline_h778_gap: beforeGap,
    H779_reduction: reductions,
    after_h779_gap: afterGap,
    remaining_rows_with_any_gap: [...gapState.values()].filter((row) => row.minimum_gap > 0 || row.preferred_gap > 0).length,
  },
  group_event_reconciliation: {
    existing_group_event_preserved: true,
    raw_group_event_rows_added: 0,
    existing_key_story_names_unchanged: true,
    rank_table_is_stored_in_this_audit_not_copied_into_the_existing_narrative_name_list: true,
  },
  budget_stopline: {
    unique_families_selected: 1,
    source_pool_open_ended: false,
    'independent_event_demand_after_shared-topic-deduplication': null,
    candidate_target_at_two_times: null,
    candidate_hard_cap_at_three_times: null,
    reason: 'The 109/173 member-year assignment gap is not a count of independent missing events. One mandatory existing result roster supplied 27 new eligible owner links; the batch closed after this selected source family instead of inventing a candidate denominator.',
  },
  compatibility: {
    runtime_moments_added: 0,
    playable_events_added: 0,
    save_schema_changed: false,
    replay_schema_changed: false,
    engine_version_changed: false,
    rng_changed: false,
    member_roster_mutated: false,
    known_member_year_rows_added: 0,
  },
  validation: { status: 'pending', runtime_verified: false },
};

const census = structuredClone(priorCensus);
census.id = 'member-year-priority-census-h779';
census.created_at = '2026-11-26';
census.status = 'bounded_2013_final_election_roster_crosswalk_pending_validation';
census.source_snapshot = 'H778 validated research census plus one official 2013 final-election roster owner crosswalk; no member-year rows added; full denominator remains unknown.';
census.known_lower_bound.minimum.slots -= reductions.minimum;
census.known_lower_bound.minimum.meet += reductions.crossings_minimum;
census.known_lower_bound.minimum.below -= reductions.crossings_minimum;
census.known_lower_bound.preferred.slots -= reductions.preferred;
census.known_lower_bound.preferred.meet += reductions.crossings_preferred;
census.known_lower_bound.preferred.below -= reductions.crossings_preferred;
const year2013 = census.year_buckets_descending_by_minimum_assignment_slots.find((row) => row.year === 2013);
if (!year2013 || year2013.minimum.slots !== 109 || year2013.preferred.slots !== 173) throw new Error('H778 2013 gap bucket does not match the reconstructed ledger.');
year2013.minimum.slots -= reductions.minimum;
year2013.minimum.meet += reductions.crossings_minimum;
year2013.minimum.below -= reductions.crossings_minimum;
year2013.preferred.slots -= reductions.preferred;
year2013.preferred.meet += reductions.crossings_preferred;
year2013.preferred.below -= reductions.crossings_preferred;
for (const [tier, delta] of Object.entries(reductions.by_tier)) {
  const targetTier = year2013.by_tier.find((row) => row.tier === tier);
  if (!targetTier) throw new Error('Missing H779 census tier ' + tier);
  targetTier.minimum.slots -= delta.minimum_slots;
  targetTier.minimum.meet += delta.minimum_crossings;
  targetTier.minimum.below -= delta.minimum_crossings;
  targetTier.preferred.slots -= delta.preferred_slots;
  targetTier.preferred.meet += delta.preferred_crossings;
  targetTier.preferred.below -= delta.preferred_crossings;
}
const updateTierPriority = (rows, tier) => {
  const row = rows.find((candidate) => candidate.year === 2013 && candidate.tier === tier);
  if (!row) return;
  const delta = reductions.by_tier[tier] ?? { minimum_slots: 0, preferred_slots: 0, minimum_crossings: 0, preferred_crossings: 0 };
  row.minimum.slots -= delta.minimum_slots;
  row.minimum.meet += delta.minimum_crossings;
  row.minimum.below -= delta.minimum_crossings;
  row.preferred.slots -= delta.preferred_slots;
  row.preferred.meet += delta.preferred_crossings;
  row.preferred.below -= delta.preferred_crossings;
  row.member_year_ids_below_minimum = row.member_year_ids_below_minimum.filter((id) => {
    const memberId = id.replace(/@2013$/, '');
    return (gapState.get(memberId)?.minimum_gap ?? 0) > 0;
  });
};
updateTierPriority(census.early_cohort_highest_gap, 'early_1_to_7_and_1_5');
updateTierPriority(census.historical_kami8_highest_gap, 'historical_kami8');
census.highest_priority_years = census.year_buckets_descending_by_minimum_assignment_slots.slice()
  .sort((a, b) => b.minimum.slots - a.minimum.slots || b.preferred.slots - a.preferred.slots || a.year - b.year)
  .slice(0, 10).map((row) => row.year);
census.search_budget.completed_year_batches = [...new Set([...(census.search_budget.completed_year_batches ?? []), 2016, 2013])];
census.search_budget.latest_batch_families_reviewed = 1;
census.search_budget.latest_batch_selected_families = 1;
census.search_budget.latest_batch_candidate_links_added = ownerRows.length;
census.search_budget.latest_batch_deficit_slots_reduced_each_band = { minimum: reductions.minimum, preferred: reductions.preferred };
census.owner_target_sources = unique([...census.owner_target_sources, overlayPath]);
census.overlay_rebase = overlayPath;
census.validation = { status: 'pending', runtime_verified: false };
census.next_research_entry = {
  priority_year: 2009,
  minimum_slots: census.year_buckets_descending_by_minimum_assignment_slots.find((row) => row.year === 2009)?.minimum?.slots ?? null,
  reason: 'H778 closed its selected 2016 result-roster family and H779 closed one high-yield 2013 final-result roster family. Continue the existing descending-priority sweep at the next unclosed year; do not reopen 2016 or 2013 merely to exhaust assignment gaps.',
};

const updatedGapRows = [...gapState.values()]
  .filter((row) => row.minimum_gap > 0 || row.preferred_gap > 0)
  .map(({ member_year_id, member_id, name_ja, cohort_label, tier, effective_topic_count, minimum_target, minimum_gap, preferred_target, preferred_gap }) => ({ member_year_id, member_id, name_ja, cohort_label, tier, effective_topic_count, minimum_target, minimum_gap, preferred_target, preferred_gap }))
  .sort((a, b) => a.name_ja.localeCompare(b.name_ja, 'ja'));
const gapLedger = {
  schema: gapDetail.schema,
  id: 'member-year-priority-census-h779-2013-gaps',
  year: 2013,
  status: 'exact_gap_ledger_rebased_through_h779_research_only',
  census: censusPath,
  known_rows: 81,
  minimum: { slots: afterGap.minimum, below: updatedGapRows.filter((row) => row.minimum_gap > 0).length, meet: 81 - updatedGapRows.filter((row) => row.minimum_gap > 0).length },
  preferred: { slots: afterGap.preferred, below: updatedGapRows.filter((row) => row.preferred_gap > 0).length, meet: 81 - updatedGapRows.filter((row) => row.preferred_gap > 0).length },
  full_member_year_denominator: null,
  overall_completion_percent: null,
  rows: updatedGapRows,
};
const byTier = new Map();
for (const row of gapState.values()) {
  const tier = byTier.get(row.tier) ?? { minimum: 0, preferred: 0 };
  tier.minimum += row.minimum_gap;
  tier.preferred += row.preferred_gap;
  byTier.set(row.tier, tier);
}
if (byTier.get('general_other_paths')?.minimum !== 39 - reductions.by_tier.general_other_paths?.minimum_slots ||
    afterGap.minimum !== census.year_buckets_descending_by_minimum_assignment_slots.find((row) => row.year === 2013)?.minimum?.slots ||
    afterGap.preferred !== census.year_buckets_descending_by_minimum_assignment_slots.find((row) => row.year === 2013)?.preferred?.slots) {
  throw new Error('H779 exact gap detail does not reconcile to the updated census.');
}

const overlay = {
  schema: 'akb_member_year_owner_overlay_rebase_v1',
  id: 'member-year-overlay-rebase-h779',
  created_at: '2026-11-26',
  status: 'pending_research_validator',
  runtime_verified: false,
  baseline_census: censusBeforePath,
  baseline_gap_detail: C + 'member-year-priority-census-h767-2013-gaps.json',
  baseline_reconciliation: [C + 'member-year-overlay-rebase-h772.json', C + 'member-year-overlay-rebase-h776.json'],
  scope: {
    year: 2013,
    candidate_source_families_compared: 1,
    source_families_selected: 1,
    open_ended_search: false,
    existing_member_year_rows_only: true,
    full_member_year_denominator: null,
    overall_completion_percent: null,
    independent_event_demand_after_shared_topic_deduplication: null,
    candidate_pool_target_at_two_times: null,
    candidate_pool_hard_cap_at_three_times: null,
  },
  source_ids: [newSourceId, 'AKB15-S696', 'AKB15-S690'],
  claim_ids: [newClaimId, 'AKB15-C688'],
  event_ids: [eventId],
  topic_ids: [topicId],
  candidate_comparison: audit.candidate_family_comparison,
  selected_topics: [{ event_id: eventId, topic_id: topicId, date: '2013-06-08', reason: 'An already indexed official result contains the complete 64-rank roster; the shared topic supports multiple distinct member-year owner links without adding a runtime card.' }],
  totals: {
    h778: {
      known_rows: 1332,
      minimum_slots: 1350,
      preferred_slots: 2707,
      year_2013_minimum_slots: 109,
      year_2013_preferred_slots: 173,
    },
    h779: {
      known_rows: 1332,
      minimum_slots: countsAfter.global_minimum_slots,
      preferred_slots: countsAfter.global_preferred_slots,
      year_2013_minimum_slots: countsAfter.year_2013_minimum_slots,
      year_2013_preferred_slots: countsAfter.year_2013_preferred_slots,
    },
    delta: {
      new_sources: 1,
      new_claims: 1,
      new_group_events: 0,
      source_roster_names: 64,
      canonical_owner_topic_links: existingRows.length + ownerRows.length,
      prior_owner_topic_links_reused: existingRows.length,
      owner_topic_links_added: ownerRows.length,
      member_event_rows_added: newMemberEventRows.length,
      member_year_rows_added: 0,
      minimum_slots: -reductions.minimum,
      preferred_slots: -reductions.preferred,
      target_floor_crossings_minimum: reductions.crossings_minimum,
      target_floor_crossings_preferred: reductions.crossings_preferred,
      runtime_moments_added: 0,
      playable_events_added: 0,
    },
    by_tier: reductions.by_tier,
  },
  ranked_member_crosswalk: mapped,
  owner_link_gap_effects: linkDetails,
  no_fabrication_rules: [
    'Official S696 controls the complete 1–64 ranking and source spellings; do not copy vote totals.',
    'Cross-check names and published group/team text against the directly opened same-day ORICON page; preserve its known vote-count discrepancies as excluded data.',
    'Only add a member-year owner link when a canonical identity, existing 2013 member-year row and published AKB48 affiliation at result all exist.',
    'Other-group candidates, former AKB participants, unmatched names and missing year rows remain explicit and do not become AKB activity or denominator entries.',
    'One shared final-result topic covers the event; ranks do not become 64 independent playable scenes.',
    'No player vote, purchase, attendance, universal fan reaction or member-to-player interaction is inferred.',
  ],
  compatibility: audit.compatibility,
  validation: { status: 'pending', runtime_verified: false },
};

const matrixRow = {
  id: 'H779',
  subject: '2013 fifth AKB48 election final 1–64 roster and canonical member-year crosswalk',
  year_range: '2013',
  source_ids: [newSourceId, 'AKB15-S696', 'AKB15-S690'],
  claim_ids: [newClaimId, 'AKB15-C688'],
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: 'not run; frozen growth-0.90.0 / moments v79 / members v43 / schema1',
  research_status: `Official final results preserve 64 ranks and four 16-person bands. ${ownerRows.length} new owner links are supported by an existing 2013 AKB member-year row and source-published AKB affiliation; five prior links are reused.`,
  acceptance_contract: 'Keep the 64-rank table as one shared result topic. Preserve source spelling and group/team affiliation, exclude vote totals, sister-group-only identities, graduated members, and missing AKB year rows from the AKB owner denominator. Keep runtime, save, replay and browser acceptance false.',
  evidence: [overlayPath, censusPath, gapPath, auditPath, reportPath, researchPath, archiveRoot + '/manifest.json'],
  known_member_year_rows_reconciled: 1332,
  shared_event_families: 1,
  candidate_families_reviewed: 1,
  source_roster_names: 64,
  owner_assignments_in_roster: existingRows.length + ownerRows.length,
  owner_assignments_added: ownerRows.length,
  owner_assignments_reused: existingRows.length,
  member_event_rows_added: newMemberEventRows.length,
  minimum_deficit_slots_reduced: reductions.minimum,
  preferred_deficit_slots_reduced: reductions.preferred,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  validation_result: 'Research validator pending; roster and owner crosswalk only. No runtime, save, replay or browser acceptance.',
  validation_status: 'pending',
  validation_diff: null,
};
const budgetRow = {
  id: 'H779',
  status: 'pending_research_validation',
  year: 2013,
  unique_source_families_compared: 1,
  unique_source_families_selected: 1,
  source_roster_names: 64,
  unique_canonical_identities: rosterCounts.unique_canonical_identities,
  existing_2013_AKB_year_owner_identities: rosterCounts.qualifying_AKB_2013_owner_identities,
  prior_owner_links_reused: existingRows.length,
  new_owner_links: ownerRows.length,
  member_event_rows_added: newMemberEventRows.length,
  member_year_rows_added: 0,
  minimum_gap_slots_reduced: reductions.minimum,
  preferred_gap_slots_reduced: reductions.preferred,
  global_minimum_slots: countsAfter.global_minimum_slots,
  global_preferred_slots: countsAfter.global_preferred_slots,
  year_2013_minimum_slots: countsAfter.year_2013_minimum_slots,
  year_2013_preferred_slots: countsAfter.year_2013_preferred_slots,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  independent_event_need_after_deduplication: null,
  candidate_target_2x: null,
  candidate_cap_3x: null,
  stopline_reason: 'Assignment slots are not independent missing event families. One mandatory existing 64-rank event supplied a source-backed owner crosswalk; the bounded pass stops after this family and leaves any remaining member-level gap explicit.',
  runtime_verified: false,
  overlay: overlayPath,
  census: censusPath,
  gap_detail: gapPath,
  audit: auditPath,
  report: reportPath,
  controls: [
    'Treat the 64 final ranks as one shared event family and keep the 16/16/16/16 bands.',
    'Reuse five existing final-result owner links; add only 27 canonical, verified 2013 AKB member-year links.',
    'Keep 3 AKB-affiliated roster names with no verified 2013 year row, four other-group year rows, and 20 unmatched identities out of the new AKB owner set.',
    'Do not copy vote totals; the direct contemporary report has known numerical discrepancies against the official source.',
    'No runtime, playable event, save/replay/schema, engine, RNG or member roster changes.',
  ],
};

const reportBody = [
  '# H779｜2013年第5回選拔總選舉最終1–64名次對照',
  '',
  `- **基線：**H778已知人年1,332列；全庫最低／偏好參考欠1,350／2,707；2013年欠109／173。完整人年分母unknown。`,
  `- **本輪來源與名單：**重用AKB48官方結果S696及概要S690，新增一筆可直接開啟的ORICON同期名單S2343及一項限定主張C2340；保留64個名次、四組各16人與來源列出的團體／Team。官方舊結果URL本輪重開為404，但專案保留2026-10-27直接開頁紀錄；ORICON全文於本輪重開作姓名／所屬欄交叉核對。`,
  `- **成員交叉：**64名中44名可對到目前canonical AKB身份；36名有已知2013年列，其中35名於來源明列AKB48／AKB兼任。重用5條既有同topic連結，只新增${ownerRows.length}條既有2013 AKB人年owner link；3名AKB標籤無可核年份、4名其他團體人年及20名無唯一AKB canonical身份均不新增。`,
  `- **實際缺口收益：**按H767逐列gap ledger依序折入H772與H776，重建並對上H778的2013最低／偏好109／173；本輪實減${reductions.minimum}／${reductions.preferred}格，2013變為${afterGap.minimum}／${afterGap.preferred}，全庫變為${countsAfter.global_minimum_slots}／${countsAfter.global_preferred_slots}。已知行數仍1,332；完整分母與總體完成率仍null。`,
  '- **來源限制：**ORICON同期表部分票數與官方結果有差異（rank36、52、54、56、59、61）；本批不存票數，順位和姓名以官方S696控制，不用異常票數重新排序。參加／投票／到場不推定。',
  '- **預算停線：**選取一個已存在的mandatory總選結果topic後即封閉本批。109／173是人年assignment gap，不能當作獨立事件數；獨立事件需求及2×／3×候選分母unknown，所以不杜撰候選配額、不追加開放式搜尋。沒有新group event或runtime moment。',
  '- **玩法研究界線：**這份交叉表只為日後可按時代、所在地域、上課／工作安排選擇「即時追結果、遲些從新聞得知、略過或只記得某位成員」等虛構玩家入口提供身份索引；不是2013粉絲人口統計，也沒有個人到場／投票證據。',
  '- **實際驗證：**研究validator待跑；research-only，沒有runtime、存檔、replay、browser或實玩驗收。',
  `- [QA](docs/qa/h779-report.md) · [研究稿](docs/research/akb-2013-final-election-roster-h779.md) · [audit](${auditPath}) · [overlay](${overlayPath}) · [census](${censusPath}) · [gap ledger](${gapPath}) · [official result](https://www.akb48.co.jp/sousenkyo/32ndsingle/result.php) · [official overview](https://www.akb48.co.jp/news/detailpage/10874) · [same-day ORICON cross-check](https://contents.oricon.co.jp/news/2025436/full/)`,
].join('\n');

const taskBlock = [
  '# 最新任務 H779｜2013年第5回總選舉最終名次對照',
  '',
  '- [x] 按H778 census下一順位，從既有來源選一個高確定性2013題材：官方第5回總選舉最終64名結果。',
  '- [x] 以官方S696/S690控制結果，直讀ORICON同期表作姓名及所屬欄核對；忽略已知不同的票數欄，不搬票數。',
  `- [x] 64名全數保存對照；重用5條既有同topic links，只新增${ownerRows.length}條canonical且有2013 AKB人年列的連結；缺身份／缺年份／其他團體清楚留缺。`,
  `- [x] 以H767逐列gap、H772及H776 overlays重建目前基線；本輪實減最低／偏好${reductions.minimum}/${reductions.preferred}，不新增人年列。`,
  '- [x] 更新來源、claim、名冊對照、gap ledger、census、驗收矩陣、budget、summary、進度及交接；維持runtime凍結。',
  '- [ ] 跑唯一允許的R15研究validator，與H778逐項對照並封存；若沒有狀態回歸，直接按既有排序進入2009的下一個獨立source-backed family。',
].join('\n');

const handoff = [
  '# 最新交接 H779｜2013年第5回總選舉最終名次對照',
  '',
  '- Baseline H778: 1,332 known member-year rows; global minimum/preferred gaps 1,350/2,707; 2013 gaps 109/173; denominator null.',
  '- Reuses official S696/S690. Adds one directly opened same-day ORICON cross-check S2343 and scoped claim C2340. Official source controls ranks/spellings; known six vote-count discrepancies in ORICON are excluded.',
  `- Crosswalks all 64 ranks/four 16-person bands; 44 canonical AKB identities, 36 rows with a 2013 known year, and 35 source affiliations including AKB. Reuses 5 prior result links and adds ${ownerRows.length} eligible existing-year owner rows. No member-year records added.`,
  `- Exact gap ledger rebuild: H767 row gaps -> H772 -> H776 reconciles exactly to H778 109/173; H779 reduces ${reductions.minimum}/${reductions.preferred}, yielding 2013 ${afterGap.minimum}/${afterGap.preferred} and global ${countsAfter.global_minimum_slots}/${countsAfter.global_preferred_slots}.`,
  '- Research-only. Runtime moment/playable event additions 0; save/replay/schema/engine/RNG/member roster unchanged. Full member-year denominator and overall completion percentage remain null.',
  '- Next year in the already-ranked bounded sweep: 2009. Search no more than one source family at a time; after one source-backed family is selected and exact owner/gap math is reconciled, close and continue. Do not treat assignment gaps as independent missing event candidates.',
  '- Allowed validator: node scripts/validate-r15-research.mjs. Do not run build, gameplay, browser, unit, save/load or replay tests.',
  `- Artifacts: ${overlayPath}; ${censusPath}; ${gapPath}; ${auditPath}; ${reportPath}; ${researchPath}; ${archiveRoot}/manifest.json.`,
].join('\n');

const archiveFiles = [
  sourcePath, claimPath, B + 'events.json', memberEventPath,
  'scripts/validate-r15-research.mjs', matrixPath, budgetPath, summaryPath,
  'output/r15/research-validation.json',
  'README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
];
fs.mkdirSync(path.join(root, archiveRoot), { recursive: true });
const manifest = [];
for (const file of archiveFiles) {
  const bytes = fs.readFileSync(path.join(root, file));
  const target = path.join(root, archiveRoot, file.replaceAll('/', '__'));
  fs.writeFileSync(target, bytes);
  manifest.push({ path: file, sha256: sha256(bytes), size: bytes.length });
}
write(archiveRoot + '/manifest.json', manifest);

sources.push(newSource);
claims.push(newClaim);
memberEvents.push(...newMemberEventRows);
write(sourcePath, sources);
write(claimPath, claims);
write(memberEventPath, memberEvents);
write(auditPath, audit);
write(overlayPath, overlay);
write(censusPath, census);
write(gapPath, gapLedger);

matrix.rows.unshift(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
write(matrixPath, matrix);
budget.latest_2013_final_election_result_roster_h779 = budgetRow;
write(budgetPath, budget);

summary.latest_research_batch = 'H779';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates += newMemberEventRows.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_batch_member_event_rows = newMemberEventRows.length;
summary.latest_batch_new_member_years = 0;
summary.h779 = {
  sources_added: 1,
  claims_added: 1,
  group_events_added: 0,
  source_roster_names: 64,
  canonical_identities: uniqueCanonical.length,
  existing_2013_year_rows_in_roster: yearRows.length,
  akb_affiliated_identities_in_roster: akbNamed.length,
  owner_topic_links_added: ownerRows.length,
  owner_topic_links_reused: existingRows.length,
  member_event_rows_added: newMemberEventRows.length,
  member_year_rows_added: 0,
  minimum_slots_reduced: reductions.minimum,
  preferred_slots_reduced: reductions.preferred,
  global_minimum_slots: countsAfter.global_minimum_slots,
  global_preferred_slots: countsAfter.global_preferred_slots,
  year_2013_minimum_slots: countsAfter.year_2013_minimum_slots,
  year_2013_preferred_slots: countsAfter.year_2013_preferred_slots,
  known_member_year_rows: 1332,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_moments_added: 0,
  playable_events_added: 0,
  runtime_verified: false,
  validation: 'pending',
};
write(summaryPath, summary);

for (const file of ['README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md']) {
  writeText(file, upsertBlock(fs.readFileSync(path.join(root, file), 'utf8'), 'H779-STATUS', reportBody));
}
writeText(reportPath, reportBody + '\n');
writeText(researchPath, reportBody + '\n\n## Content design note\n\nA player in 2013 may learn the final result from the scheduled broadcast, an after-work or next-day report, a school/work conversation, or may deliberately skip the election. These are fictional access routes; the historical result does not establish the player’s voting, viewing, attendance, location, or emotional reaction. Rank reveals and member choices remain player-specific, and no individual ranking is treated as proof of private personality.\n');

let tasks = fs.readFileSync(path.join(root, 'TASKS.md'), 'utf8');
tasks = tasks.replace('- [ ] 以2016既有單曲／solo／寫真作品owner索引去重，計算仍未計入的實際人年topic差額；下一批最多比較三個高確定性來源family，按新增gap收益封頂。', '- [x] 按H600盤點，2016 mandatory核心已有15張runtime卡並超過約5–10張軟帶，optional capacity為0；H778已選一個來源family後依bounded closure轉至下一順位2013。');
writeText('TASKS.md', upsertBlock(tasks, 'H779-TASKS', taskBlock));

let inventory = fs.readFileSync(path.join(root, 'SOURCE_INVENTORY.md'), 'utf8');
writeText('SOURCE_INVENTORY.md', upsertBlock(inventory, 'H779-SOURCES', [
  '# H779 來源新增｜2013年第5回總選舉最終名次',
  '',
  '- 重用AKB15-S696官方最終結果（專案記錄2026-10-27直接開頁；本輪官方舊URL回404）與S690官方概要。',
  '- 新增AKB15-S2343：ORICON同日報道，2013-06-08 21:21；直接開頁核對順位姓名及團體／Team欄。',
  '- 新增AKB15-C2340：官方來源控制64名最終順位及四組各16人；ORICON只交叉核對姓名／所屬。六個已知票數差異排除，不抄票數。',
  '- canonical crosswalk: reuse 5 prior final-result links; add 27 existing-year AKB owner links. Sisters, graduated member, unresolved identities and missing years stay outside the AKB owner set.',
].join('\n')));

for (const [file, marker] of [['CODEX_HANDOFF.md', 'H779-CODEX'], ['DEBUG_HANDOFF.md', 'H779-DEBUG']]) {
  writeText(file, upsertBlock(fs.readFileSync(path.join(root, file), 'utf8'), marker, handoff));
}

console.log(JSON.stringify({
  batch: 'H779',
  roster_counts: rosterCounts,
  member_rows_added: newMemberEventRows.length,
  gap_reductions: reductions,
  gaps_after: afterGap,
  global_after: [countsAfter.global_minimum_slots, countsAfter.global_preferred_slots],
  year2013_after: [countsAfter.year_2013_minimum_slots, countsAfter.year_2013_preferred_slots],
  matrix: [matrix.counts.rows, matrix.counts.checks, matrix.counts.gap, matrix.counts.reference_study_only],
  backup_files: manifest.length,
  runtime_verified: false,
}, null, 2));
