import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
const backupDir = resolve(root, 'output/r15/backups/H509-2026-11-18-prefinalize');
const backupPath = resolve(backupDir, 'scripts__validate-r15-research.mjs');
const oldTail = "researchSummary.latest_research_batch==='H508')&&researchSummary.latest_batch_runtime_changed";
const newTail = "researchSummary.latest_research_batch==='H508'||researchSummary.latest_research_batch==='H509')&&researchSummary.latest_batch_runtime_changed";

if (!existsSync(backupDir)) mkdirSync(backupDir, { recursive: true });
const validator = readFileSync(validatorPath, 'utf8');
if (!validator.includes("check('H509 separates the official Team K CAFE/SHOP surprise")) throw new Error('H509 validator check is missing.');
const replacements = validator.split(oldTail).length - 1;
if (replacements !== 12) throw new Error(`Expected 12 historical allowlists ending at H508; found ${replacements}.`);
if (!existsSync(backupPath)) copyFileSync(validatorPath, backupPath);
writeFileSync(validatorPath, validator.replaceAll(oldTail, newTail), 'utf8');
console.log(JSON.stringify({ repairedHistoricalRuntimeAllowlists: replacements, backup: 'output/r15/backups/H509-2026-11-18-prefinalize/scripts__validate-r15-research.mjs' }, null, 2));
