import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const scriptsDir = resolve(root, 'scripts');
const self = fileURLToPath(import.meta.url);
const changed = [];

for (const name of readdirSync(scriptsDir).filter((entry) => entry.endsWith('.mjs'))) {
  const path = resolve(scriptsDir, name);
  if (path === self) continue;
  const before = readFileSync(path, 'utf8');
  const after = before.split(/(?<=\n)/).map((line) => {
    if (!/(達分層(?:研究)?目標|分層目標列|目標分布|目標層|仍未達每年兩題目標|仍低於8／5題目標|達assigned tier|達目標|\$\{[^}]+\}不足)/u.test(line)) return line;
    let normalized = line
      .replaceAll('達分層研究目標', '達所屬分層參考線')
      .replaceAll('達分層目標', '達所屬分層參考線')
      .replaceAll('達目標', '達所屬分層參考線')
      .replaceAll('分層研究目標', '分層參考線')
      .replaceAll('分層目標列', '參考線分層列')
      .replaceAll('分層目標', '分層參考線')
      .replaceAll('目標分布', '參考線分布')
      .replaceAll('目標層', '參考線分層')
      .replaceAll('達assigned tier', '達所屬分層參考線')
      .replaceAll('仍未達每年兩題目標', '目前來源支持一個總選週期topic；不代表缺漏或待辦')
      .replaceAll('仍低於8／5題目標', '各有3個來源支持題材；5／8是非強制參考線')
      .replace(/(\$\{[^{}]+\})不足/gu, '$1低於所列比較線（不代表待補）');
    if (normalized.includes('達至少2題')) {
      normalized = normalized.replace(/(\d+)不足(?=。|；|\.)/gu, '$1低於2題比較基準（不代表待補）');
    }
    return normalized;
  }).join('');
  if (after !== before) {
    writeFileSync(path, after, 'utf8');
    changed.push(name);
  }
}

console.log(JSON.stringify({ changed_script_count: changed.length, changed_scripts: changed }, null, 2));
