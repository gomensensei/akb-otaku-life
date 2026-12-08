import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const historyMatrix = read('config/qa/history-interaction-matrix.json');

const sourceId = 'AKB15-S494';
const claimId = 'AKB15-C480';
const groupEventId = 'akb-2025-first-kohaku-member-recollections-retrospective';
const expectedMembers = [
  {
    name: '高橋みなみ',
    id: 'akb-person:b74d55ad9b06',
    cohort: '1期',
    generation: 1,
    rowId: 'akb15-member-first-kohaku-2007-takahashi-retrospective',
    citedMaterial: '2011年出版物',
    angle: 'The 2025 article attributes to a 2011 book her later recollection about the press framing; the underlying book was not directly reviewed.',
  },
  {
    name: '宮澤佐江',
    id: 'akb-person:6e30a19da54e',
    cohort: '2期',
    generation: 2,
    rowId: 'akb15-member-first-kohaku-2007-miyazawa-retrospective',
    citedMaterial: '2015年雜誌訪問',
    angle: 'The 2025 article attributes to a 2015 magazine interview her different recollection about members being excited during rehearsal; the underlying issue was not directly reviewed.',
  },
];

if (!sources.some((row) => row.id === sourceId) || !claims.some((row) => row.id === claimId)) throw new Error('H180 requires the existing source S494 and claim C480');
const groupEvent = events.find((row) => row.id === groupEventId);
if (!groupEvent || groupEvent.event_date !== '2025-12-31' || !groupEvent.claim_ids.includes(claimId)) throw new Error('H180 expected the existing dated retrospective group event');

const h72 = historyMatrix.rows.find((row) => row.id === 'H72');
if (!h72) throw new Error('H180 requires the existing H72 research row');
for (const item of expectedMembers) {
  const staged = stagedMembers.find((row) => row.name_ja === item.name);
  const existing = memberEvents.find((row) => row.id === item.rowId);
  if (!staged || staged.id !== item.id || staged.cohort !== item.cohort) throw new Error(`Canonical member identity mismatch for ${item.name}`);
  if (!existing || existing.member_id !== item.id || existing.event_date !== '2007-12-31' || existing.known_since !== '2025-12-31') throw new Error(`Expected H72 retrospective row missing or date-mismatched for ${item.name}`);
}

// Remove only the two duplicate rows introduced by the first H180 draft.
const duplicateIds = new Set([
  'akb15-member-h180-2025-kohaku-recollection-takahashi-minami-b74d55ad9b06',
  'akb15-member-h180-2025-kohaku-recollection-miyazawa-sae-6e30a19da54e',
]);
const beforeCandidateCount = memberEvents.length;
const retainedMemberEvents = memberEvents.filter((row) => !duplicateIds.has(row.id));
const removedDuplicateCount = beforeCandidateCount - retainedMemberEvents.length;

for (const item of expectedMembers) {
  const row = retainedMemberEvents.find((candidate) => candidate.id === item.rowId);
  row.cohort = item.cohort;
  row.related_event_id = groupEventId;
  row.claim_ids = [claimId];
  row.research_target_tier = 'Source-attributed retrospective only; not an active-member-year target and not a requirement to find an individual moment.';
  row.participation_role = `The 2025 retrospective attributes this distinct memory to ${item.citedMaterial}; the underlying publication was not directly reviewed.`;
  row.playability = 'research_only; a player can encounter this account only through the retrospective published on or after 2025-12-31; do not backdate knowledge to the 2007 broadcast or cited earlier publication without separate evidence';
  row.date_precision = 'event_date records the 2007 event being recalled; known_since records the currently verified secondary retrospective publication date, 2025-12-31.';
  row.scope_note = 'A later, separately attributed public memory linked to an existing AKB48 identity. It is not proof of complete 2007 broadcast attendance, not evidence of 2025 AKB48 activity status, and not a universal member or fan reaction.';
  row.member_year_counted = true;
}

groupEvent.member_ids = expectedMembers.map((item) => item.id);
groupEvent.member_names_ja = expectedMembers.map((item) => item.name);
groupEvent.actual_attendance = 'not_applicable; these are two attributed public recollections published in 2025 about the 2007 debut, not a 2025 AKB48 performance or evidence of player attendance.';
groupEvent.scope_note = 'Preserve the distinct attributed accounts: the article links 高橋みなみ to a 2011 book and 宮澤佐江 to a 2015 magazine interview, neither underlying publication directly reviewed in this batch. Do not backdate the 2025 article’s synthesis to 2007 or infer a universal member/fan reaction.';

const h72TailCandidates = [
  '新增2名成員候選都計在其2007在籍年',
  '兩名成員的公開回憶連到既有身份',
  '兩名成員回憶列保留為2007年度的成員topic候選',
];
const h72TailStart = h72TailCandidates.map((text) => h72.acceptance_contract.indexOf(text)).filter((index) => index >= 0).sort((a, b) => a - b)[0] ?? -1;
if (h72TailStart === -1) throw new Error('H72 member-recollection acceptance tail was not found');
h72.acceptance_contract = `${h72.acceptance_contract.slice(0, h72TailStart)}兩名成員回憶列保留為2007年度的成員topic候選，event_date標示被回憶事件、known_since為2025-12-31；它們不構成完整演出cast，亦不增加新的去重人年；底層2011／2015出版物未直接取回。`;
h72.evidence = [...new Set([
  ...h72.evidence,
  `${pack}/member-events.json#akb15-member-first-kohaku-2007-takahashi-retrospective`,
  `${pack}/member-events.json#akb15-member-first-kohaku-2007-miyazawa-retrospective`,
])];
h72.note = 'Research-only. Two source-attributed retrospective rows link to existing member identities and remain dated 2007 member-topic candidates with a 2025-12-31 knowledge gate. They do not establish the complete performance cast or add a new unique member-year.';

const matrixRow = {
  id: 'H180',
  subject: '2007初登紅白的兩種成員回憶：2025年媒體回顧及延後認識',
  year_range: '2007–2025',
  claim_ids: [claimId],
  claim_source: `${pack}/claims.json`,
  research_status: 'This batch corrects and reuses two existing H72 member-perspective rows, links them to canonical identities and the existing 2025-12-31 retrospective group event, and removes two duplicate rows from the first draft. The secondary article attributes 高橋みなみ’s account to a 2011 book and 宮澤佐江’s account to a 2015 magazine interview; neither underlying publication was directly reviewed. No source, claim, group-event row, or active member-year is added.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the remembered event date at 2007-12-31 and the currently verified retrospective knowledge date at 2025-12-31. These two source-attributed entries may count as 2007 member-topic candidates, but they do not establish the complete 2007 performance cast or prove a 2025 active AKB member-year. Do not backdate the article synthesis to 2007 or claim every viewer knew the “アキバ” framing. Preserve 高橋みなみ’s and 宮澤佐江’s separately attributed memories without declaring a dispute, contradiction, or universal member sentiment. The cited 2011 and 2015 publications remain unreviewed; do not quote or expand their contents from inference. Reuse the two existing H72 rows under their canonical 1期 and 2期 identities; do not add duplicate member-event candidates or a new unique member-year. A fictional player may encounter the 2025 article as an existing fan, a new fan, or not at all; later interpretation is player-specific. No invented member-to-player dialogue or intimacy. All player-facing content remains research-only until connected to runtime/save/replay and actually played.',
  evidence: [
    `${pack}/sources.json#${sourceId}`,
    `${pack}/claims.json#${claimId}`,
    `${pack}/events.json#${groupEventId}`,
    `${pack}/member-events.json#akb15-member-first-kohaku-2007-takahashi-retrospective`,
    `${pack}/member-events.json#akb15-member-first-kohaku-2007-miyazawa-retrospective`,
    'docs/research/akb-2007-kohaku-retrospective-two-member-perspectives-h180.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only linkage correction. No source, claim, event, active membership interval, duplicate member-event candidate, additional unique member-year, runtime, save, replay, or player branch was added or tested.',
};
const h180Index = historyMatrix.rows.findIndex((row) => row.id === 'H180');
if (h180Index === -1) historyMatrix.rows.push(matrixRow);
else historyMatrix.rows[h180Index] = matrixRow;
historyMatrix.rows.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.id !== 'H19').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/events.json`, events);
write(`${pack}/member-events.json`, retainedMemberEvents);
write('config/qa/history-interaction-matrix.json', historyMatrix);

console.log(JSON.stringify({
  batch: 'H180',
  sourcesAdded: 0,
  claimsAdded: 0,
  groupEventsAdded: 0,
  groupEventsUpdated: 1,
  memberEventCandidatesAdded: 0,
  duplicateDraftMemberRowsRemoved: removedDuplicateCount,
  existingH72RetrospectiveRowsCorrected: expectedMembers.length,
  activeMemberYearsAdded: 0,
  totalSources: sources.length,
  totalClaims: claims.length,
  totalGroupEvents: events.length,
  totalMemberEventCandidates: retainedMemberEvents.length,
  historyMatrixRows: historyMatrix.counts.rows,
  historyMatrixChecks: historyMatrix.counts.checks,
}, null, 2));
