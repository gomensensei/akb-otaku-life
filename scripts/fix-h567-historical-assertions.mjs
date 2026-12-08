import { readFileSync, writeFileSync } from 'node:fs';
const path = 'scripts/validate-r15-research.mjs';
const lines = readFileSync(path, 'utf8').split(/\r?\n/);
const replaceOnLine = (needle, oldText, newText) => {
  const index = lines.findIndex((line) => line.includes(needle));
  if (index < 0) throw new Error('Missing assertion: ' + needle);
  if (!lines[index].includes(oldText)) throw new Error('Missing baseline expression in: ' + needle);
  lines[index] = lines[index].replace(oldText, newText);
};
const h564Old = '(persistedSources.length === 2170 && persistedClaims.length === 2272 && persistedGroupEvents.length === 1611 && persistedHistoryMatrix.counts.rows === 551 && persistedHistoryMatrix.counts.checks === 550 && persistedHistoryMatrix.counts.gap === 533)';
const h564New = '(persistedSources.length === 2173 && persistedClaims.length === 2274 && persistedGroupEvents.length === 1613 && persistedHistoryMatrix.counts.rows === 552 && persistedHistoryMatrix.counts.checks === 551 && persistedHistoryMatrix.counts.gap === 534)';
replaceOnLine('H564 totals must add only', h564Old, h564Old + ' || ' + h564New);
const h565Old = "persistedLatestResearchBatch === 'H566' && persistedSources.length === 2170 && persistedClaims.length === 2272 && persistedGroupEvents.length === 1611 && persistedMemberEvents.length === 5617 && persistedCoverageRaw.members.length === 421 && persistedCoverageRaw.member_years.length === 1304 && persistedCoverageRaw.counts.verified_member_year_denominator === null && persistedMemberRosterRegister.date_evidence.length === 3735 && persistedHistoryMatrix.counts.rows === 551 && persistedHistoryMatrix.counts.checks === 550 && persistedHistoryMatrix.counts.gap === 533";
const h565New = "persistedLatestResearchBatch === 'H567' && persistedSources.length === 2173 && persistedClaims.length === 2274 && persistedGroupEvents.length === 1613 && persistedMemberEvents.length === 5619 && persistedCoverageRaw.members.length === 421 && persistedCoverageRaw.member_years.length === 1304 && persistedCoverageRaw.counts.verified_member_year_denominator === null && persistedMemberRosterRegister.date_evidence.length === 3737 && persistedHistoryMatrix.counts.rows === 552 && persistedHistoryMatrix.counts.checks === 551 && persistedHistoryMatrix.counts.gap === 534";
replaceOnLine('H565 totals and frozen-runtime boundary must match.', h565Old, h565Old + ' || (' + h565New + ')');
writeFileSync(path, lines.join('\n'), 'utf8');
console.log('Extended H564/H565 historical assertions through H567.');
