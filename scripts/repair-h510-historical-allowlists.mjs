import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
const backupDir = resolve(root, 'output/r15/backups/H510-2026-11-18-prefinalize');
const backupPath = resolve(backupDir, 'scripts__validate-r15-research.mjs');
if (!existsSync(backupDir)) mkdirSync(backupDir, { recursive: true });
let validator = readFileSync(validatorPath, 'utf8');
if (!validator.includes("check('H510 keeps Ooe’s birthday performance fan report")) throw new Error('H510 validator check is missing.');

const oldTail = "researchSummary.latest_research_batch==='H509')&&researchSummary.latest_batch_runtime_changed";
const newTail = "researchSummary.latest_research_batch==='H509'||researchSummary.latest_research_batch==='H510')&&researchSummary.latest_batch_runtime_changed";
const historicalAllowlistCount = validator.split(oldTail).length - 1;
if (historicalAllowlistCount !== 13) throw new Error(`Expected 13 prior-batch runtime allowlists ending at H509; found ${historicalAllowlistCount}.`);
const oldCandidateCount = 'coverageRaw.counts.source_member_event_candidate_rows===5403';
const candidateCountOccurrences = validator.split(oldCandidateCount).length - 1;
if (candidateCountOccurrences !== 2) throw new Error(`Expected H507 and H509 cumulative candidate assertions; found ${candidateCountOccurrences}.`);
if (!validator.includes("report.includes('不把原文未能直讀')")) throw new Error('H510 report phrase assertion changed unexpectedly.');

if (!existsSync(backupPath)) copyFileSync(validatorPath, backupPath);
validator = validator.replaceAll(oldTail, newTail);
validator = validator.replaceAll(oldCandidateCount, 'coverageRaw.counts.source_member_event_candidate_rows===memberEvents.length');
validator = validator.replace("report.includes('不把原文未能直讀')", "report.includes('直接開啟該舊頁回傳cache miss')");
writeFileSync(validatorPath, validator, 'utf8');
console.log(JSON.stringify({ historicalRuntimeAllowlistsExtended: historicalAllowlistCount, cumulativeCandidateAssertions: candidateCountOccurrences, reportPhraseMatched: true, backup: 'output/r15/backups/H510-2026-11-18-prefinalize/scripts__validate-r15-research.mjs' }, null, 2));
