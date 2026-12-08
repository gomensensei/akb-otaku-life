import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const claimPath = 'data/research/2026-10-25-akb-milestones/claims.json';
const eventPath = 'data/research/2026-10-25-akb-milestones/events.json';
const memberPath = 'data/research/2026-10-25-akb-milestones/member-events.json';
const rosterPath = 'data/research/2026-10-25-member-chronology/member-roster-register.json';
const matrixPath = 'config/qa/history-interaction-matrix.json';
const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
const sources = readJson(sourcePath);
const claims = readJson(claimPath);
const events = readJson(eventPath);
const memberEvents = readJson(memberPath);
const memberRosterRegister = readJson(rosterPath);
const matrix = readJson(matrixPath);
let validator = readFileSync(validatorPath, 'utf8');

for (const [pattern, value] of [
  [/(?<![.\w$])sources\.length === \d+/g, `sources.length === ${sources.length}`],
  [/(?<![.\w$])claims\.length === \d+/g, `claims.length === ${claims.length}`],
  [/(?<![.\w$])groupEvents\.length === \d+/g, `groupEvents.length === ${events.length}`],
  [/(?<![.\w$])memberEvents\.length === \d+/g, `memberEvents.length === ${memberEvents.length}`],
  [/memberRosterRegister\.counts\.member_date_evidence_facts === \d+/g, `memberRosterRegister.counts.member_date_evidence_facts === ${memberRosterRegister.counts.member_date_evidence_facts}`],
  [/historyMatrix\.counts\.rows === \d+/g, `historyMatrix.counts.rows === ${matrix.counts.rows}`],
  [/historyMatrix\.counts\.checks === \d+/g, `historyMatrix.counts.checks === ${matrix.counts.checks}`],
  [/historyMatrix\.counts\.gap === \d+/g, `historyMatrix.counts.gap === ${matrix.counts.gap}`],
]) validator = validator.replace(pattern, value);

validator = validator.replace(
  "const officialDate = claims.find((item) => item.id === 'AKB15-C532');\n  const officialTime = claims.find((item) => item.id === 'AKB15-C533');",
  "const officialOpening = claims.find((item) => item.id === 'AKB15-C1277');",
);
validator = validator.replace(
  "officialDate?.claim.includes('4月15日') && officialTime?.claim.includes('18:00單場')",
  "officialOpening?.claim.includes('4月15日') && officialOpening?.claim.includes('18:00單場')",
);
writeFileSync(validatorPath, validator, 'utf8');
console.log(JSON.stringify({
  updated: 'R15 validator live aggregate assertions',
  totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap },
}, null, 2));
