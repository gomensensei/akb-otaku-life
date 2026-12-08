import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const replaceOnce = (text, oldText, newText, label) => {
  if (text.includes(newText)) return text;
  if (!text.includes(oldText)) throw new Error('Cannot find text to update: ' + label);
  return text.replace(oldText, newText);
};
const priorityPath = 'data/research/2026-10-25-akb-milestones/member-priority-tiers.json';
const tiers = read(priorityPath);
tiers.topic_target_rules.reference_semantics = 'The numeric tiers are topic-density planning references only. They are not minimum deliverables, individual-fame quotas, completion percentages, not automatic follow-up tasks. Accept sparse public records when no concrete reliable source lead exists; one sourced group topic may be shared by evidenced participants.';
tiers.topic_target_rules.target_is_mandatory = false;
tiers.topic_target_rules.requires_forced_follow_up = false;
tiers.owner_target_update.generation_1_to_7 = 'Use five distinct sourced public topics as a planning reference for verified active member-years of numbered 1期–7期 and the retained 1.5期 label. Do not force independent moments or mark a member-year pending just because it is below this reference; shared group work may count for evidenced participants.';
tiers.owner_target_update.historical_kami8 = 'Use eight distinct sourced public topics as a planning reference for the project-defined historical-priority roster. This is not a requirement to find a unique individual highlight for every person-year or to create automatic follow-up tasks.';
tiers.owner_target_update.scope = 'The numeric values are non-mandatory reference lines only. Apply identical source/evidence rules across numbered and special intake labels; do not infer membership continuity or invent facts. When individual material is sparse, accept sourced group work or retain only the supported record unless a concrete reliable source lead exists.';
write(priorityPath, tiers);

const stagedPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const staged = read(stagedPath);
const actions = new Map([
  ['有馬優茄', 'Verify formal accession dates, gaps and additional paths from reliable records when available. Topic numbers are non-mandatory references; do not force individual moments or create follow-up solely for sparse records.'],
  ['畑山亜梨紗', 'Verify formal accession dates, gaps and additional paths from reliable records when available. Topic numbers are non-mandatory references; do not force individual moments or create follow-up solely for sparse records.'],
  ['藤本紗羅', 'Verify formal accession dates, gaps and additional paths from reliable records when available. Topic numbers are non-mandatory references; do not force individual moments or create follow-up solely for sparse records.'],
  ['内田眞由美', 'Verify formal accession dates, gaps and additional paths from reliable records when available. Topic numbers are non-mandatory references; do not force individual moments or create follow-up solely for sparse records.'],
  ['大家志津香', 'Verify formal accession dates, gaps and additional paths from reliable records when available. Topic numbers are non-mandatory references; do not force individual moments or create follow-up solely for sparse records.'],
  ['村中聡美', 'Verify formal accession dates, gaps and additional paths from reliable records when available. Topic numbers are non-mandatory references; do not force individual moments or create follow-up solely for sparse records.'],
  ['峯岸みなみ', 'Verify membership chronology separately. Public topics are counted by distinct sourced topic group; below-reference years are not automatic follow-up. Add more only when a concrete reliable source lead exists; shared group work can count where participation is sourced.'],
  ['横山由依', 'Verify the 9期 disclosure/accession timeline separately. Public-topic counts are non-mandatory references; retain supported group work and add individual topics only when a concrete reliable source lead exists.'],
  ['松井珠理奈', 'Verify source-supported SKE48 active-status dates and any gaps; do not assume continuity. Independent individual topics are optional when a concrete reliable source lead exists; sourced group work may be shared by evidenced participants.'],
]);
for (const row of staged) if (actions.has(row.name_ja)) row.next_action = actions.get(row.name_ja);
write(stagedPath, staged);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const h19 = matrix.rows.find((row) => row.id === 'H19');
const optionalHighlightsRule = ' 個人名場面有可靠來源時收錄，沒有無須強行尋找或記成待找；5／8與其他題數只作非強制研究參考線，不自動建立逐人成員待辦。團體工作僅可由來源支持的相關參與／列名成員共享同一topic。';
if (!h19.acceptance_contract.includes('無須強行尋找或記成待找')) h19.acceptance_contract += optionalHighlightsRule;
write(matrixPath, matrix);

let generator = readFileSync(resolve(root, 'scripts/build-member-year-coverage.mjs'), 'utf8');
generator = replaceOnce(generator,
  'required_topic_count: assignedTopicTarget(person, generation),',
  'reference_topic_count: assignedTopicTarget(person, generation),\n      required_topic_count: assignedTopicTarget(person, generation),\n      target_is_mandatory: false,',
  'member-year reference field');
generator = replaceOnce(generator,
  'current.required_topic_count = Math.max(current.required_topic_count, row.required_topic_count);',
  'current.required_topic_count = Math.max(current.required_topic_count, row.required_topic_count);\n    current.reference_topic_count = current.required_topic_count;\n    current.target_is_mandatory = false;',
  'canonical member-year reference field during path merge');
writeFileSync(resolve(root, 'scripts/build-member-year-coverage.mjs'), generator, 'utf8');

let validator = readFileSync(resolve(root, 'scripts/validate-r15-research.mjs'), 'utf8');
validator = validator.replaceAll('uncovered Maeda years must remain open research, not verified absence', 'uncovered Maeda years must remain unverified, not verified absent, and not an automatic follow-up');
validator = validator.replaceAll('uncovered Oshima years must remain open research', 'uncovered Oshima years must remain unverified without an automatic follow-up');
validator = validator.replaceAll('uncovered Takahashi years must remain open research', 'uncovered Takahashi years must remain unverified without an automatic follow-up');
validator = validator.replaceAll('uncovered Kojima years must remain open research', 'uncovered Kojima years must remain unverified without an automatic follow-up');
validator = validator.replaceAll('other Itano active years must remain open research, not verified absence', 'other Itano active years must remain unverified, not verified absent or an automatic follow-up');
validator = validator.replaceAll('other Minegishi active years must remain open research, not verified absence', 'other Minegishi active years must remain unverified, not verified absent or an automatic follow-up');
const tierAnchor = "requireValue(priorityTiers.topic_target_rules.historical_kami8.verified_member_year_target === 8, 'historical-priority target must be eight topics');";
const tierCheck = tierAnchor + "\n  requireValue(priorityTiers.topic_target_rules.target_is_mandatory === false && priorityTiers.topic_target_rules.requires_forced_follow_up === false && priorityTiers.topic_target_rules.reference_semantics.includes('not automatic follow-up'), '5/8 topic tiers must be non-mandatory planning references');";
validator = replaceOnce(validator, tierAnchor, tierCheck, 'non-mandatory tier acceptance');
const yearCheckAnchor = "requireValue(years.every((row) => row.required_topic_count === (row.assigned_priority_groups.includes('historical_kami8') ? 8 : row.generation >= 1 && row.generation <= 7 ? 5 : 2)), 'member-year required_topic_count disagrees with tier rules');";
const yearCheck = yearCheckAnchor + "\n  requireValue(years.every((row) => row.reference_topic_count === row.required_topic_count && row.target_is_mandatory === false), 'member-year canonical reference count and compatibility alias must remain explicitly non-mandatory');";
validator = replaceOnce(validator, yearCheckAnchor, yearCheck, 'member-year reference data acceptance');
const followupCheckAnchor = "requireValue(expectedRoster.every((name) => priorityMembers.includes(name)), 'all eight project priority names need explicit tags within the unified matrix, including 篠田麻里子 under 1.5期');";
const sparseMarker = 'sparse individual-topic records must not generate automatic per-year research tasks';
if (!validator.includes(sparseMarker)) {
  const sparseAcceptance = "requireValue(staged.filter((row) => ['有馬優茄', '畑山亜梨紗', '藤本紗羅', '内田眞由美', '大家志津香', '村中聡美', '峯岸みなみ', '横山由依'].includes(row.name_ja)).every((row) => !/topics for each active year|topics for every active year|all other years remain open research/.test(row.next_action ?? '')), 'sparse individual-topic records must not generate automatic per-year research tasks');";
  validator = replaceOnce(validator, followupCheckAnchor, followupCheckAnchor + '\n  ' + sparseAcceptance, 'no forced individual topic task acceptance');
}
const matrixAcceptance = "requireValue(historyMatrix.rows.find((row) => row.id === 'H19')?.acceptance_contract.includes('無須強行尋找或記成待找') && historyMatrix.rows.find((row) => row.id === 'H19')?.acceptance_contract.includes('共享同一topic'), 'H19 must accept sparse individual records and only share group topics with sourced presence');";
if (!validator.includes('H19 must accept sparse individual records')) {
  const lines = validator.split(/\r?\n/);
  const sparseLine = lines.findIndex((line) => line.includes(sparseMarker));
  if (sparseLine < 0) throw new Error('Cannot add H19 sparse-topic matrix acceptance');
  lines.splice(sparseLine + 1, 0, '  ' + matrixAcceptance);
  validator = lines.join('\n');
}
writeFileSync(resolve(root, 'scripts/validate-r15-research.mjs'), validator, 'utf8');

const policyPath = 'RESEARCH_POLICY.md';
let policy = readFileSync(resolve(root, policyPath), 'utf8');
const policyNote = '- 成員年度矩陣中的 required_topic_count 是舊欄位名稱，語義以 reference_topic_count 為準；每列均標 target_is_mandatory: false。不可依此欄位自動生成個人待辦。';
if (!policy.includes(policyNote)) policy += '\n' + policyNote + '\n';
writeFileSync(resolve(root, policyPath), policy, 'utf8');
console.log('Updated tier definitions, member worklists, shared-topic acceptance, schema labels and validators.');
