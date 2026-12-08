import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const file = resolve(import.meta.dirname, 'validate-r15-research.mjs');
let text = readFileSync(file, 'utf8');
const marker = "\ncheck('H470 separates the cancelled anniversary venue series from the free member-selected home streams',()=>{";
const start = text.indexOf(marker);
if (start < 0) throw new Error('The appended H470 check block was not found.');
const block = text.slice(start + 1).trim();
if (!block.endsWith('});')) throw new Error('The H470 check block boundary is not the expected final block.');
text = text.slice(0, start);
const insertion = text.indexOf('const result = {');
if (insertion < 0) throw new Error('The validator result block was not found.');
if (text.includes("check('H470 separates the cancelled anniversary venue series from the free member-selected home streams'")) throw new Error('An H470 check already appears before the result block.');
text = `${text.slice(0, insertion)}${block}\n${text.slice(insertion)}`;
writeFileSync(file, text, 'utf8');
console.log('Moved H470 validator block before result aggregation.');
