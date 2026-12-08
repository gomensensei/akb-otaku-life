import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const path = resolve(import.meta.dirname, 'validate-r15-research.mjs');
let text = readFileSync(path, 'utf8');
const footer = text.indexOf('const result = {');
const block = text.indexOf("check('H480 voluntary audition stages and member evidence remain research-only'");
if (footer < 0 || block <= footer || !text.includes("check('H481 enriches the 18周年 award night with sourced member and theater roles'")) {
  throw new Error('Expected H480/H481 checks after the validator footer were not found.');
}
const checks = text.slice(block).trim();
const head = text.slice(0, block).trimEnd();
const insertAt = head.indexOf('const result = {');
if (insertAt < 0) throw new Error('Validator result block missing after extraction.');
text = `${head.slice(0, insertAt)}${checks}\n\n${head.slice(insertAt)}`;
writeFileSync(path, text, 'utf8');
console.log('Moved H480 and H481 acceptance checks before validator result generation.');
