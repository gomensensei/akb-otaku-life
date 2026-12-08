import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const validation = JSON.parse(fs.readFileSync(path.join(root, 'output/r15/research-validation.json'), 'utf8'));
if (validation.passed !== 483 || validation.failed !== 0 || !validation.checks?.some((c) => c.name.startsWith('H475 ') && c.status === 'PASS')) {
  throw new Error('Expected the saved H475 validation artifact with 483 PASS and 0 FAIL.');
}

function replaceSection(file, start, end, replacement) {
  const full = path.join(root, file);
  const text = fs.readFileSync(full, 'utf8');
  const begin = text.indexOf(start);
  const finish = text.indexOf(end, begin + start.length);
  if (begin < 0 || finish < 0) throw new Error(`Could not locate H475 section boundaries in ${file}`);
  fs.writeFileSync(full, `${text.slice(0, begin)}${replacement}\n\n${text.slice(finish)}`, 'utf8');
}

replaceSection('PROGRESS.md', '## H475｜', '## H474｜', `## H475｜Team 8在家Request Hour：兩種投票主體（研究驗收483/483 PASS）

- 新增3來源／6主張／補強H470既有事件／2筆具名成員角色；新增0身份／0人年，更新兩個2021點狀人年與2筆日期證據。總計2008來源／2110主張／1521團體事件／5351成員候選；421身份／1282點狀人年（完整分母unknown）／3550日期證據；矩陣463列／462 checks／445 gap。
- 官方預告的41名投票者與38名預定出演者分開；官方12:00與同期媒體11:45並存，完整實演cast、11:45涵義與海外可及性unknown。2019粉絲票與2021成員票分清。
- node scripts/validate-r15-research.mjs：483/483 PASS、0 FAIL，僅R15研究資料及凍結v0.11完整性，不代表runtime、存檔／replay遷移或遊戲實玩。
- Research-only；runtime／存檔／replay／凍結v0.11未改。詳見[H475研究稿](docs/research/akb-2021-team8-member-request-hour-h475.md).`);

replaceSection('TASKS.md', '## H475｜', '## H474｜', `## H475｜Team 8成員投票Request Hour與2019回聲（研究驗收483/483 PASS）

- [x] 核對官方投票規則、兩分類結果與實演角色；分開41位投票者和38位預定出演者。
- [x] 保留官方12:00／同期媒體11:45差異及回看、海外、完整實演名單unknown。
- [x] 重用H470事件與2019官方結果，不建重複事件、不稱玩家能影響2021投票。
- [x] 加入新飯、舊飯、工作／課業／家務、海外未知、略過與無觸發提案；未接runtime。
- [x] node scripts/validate-r15-research.mjs：483/483 PASS、0 FAIL；只驗研究資料與凍結v0.11完整性，非遊戲實玩。`);

replaceSection('README.md', '## Latest research checkpoint — H475', '## Latest research checkpoint — H474', `## Latest research checkpoint — H475 (research validator 483/483 PASS)

H475 enriches the existing 2021 Team 8 home Request Hour record with official member-ballot rules, two reported #1 songs, two named unit performers and an optional 2019 fan-vote callback. It distinguishes 41 reported voters from 38 scheduled performers and preserves official 12:00 versus same-day media 11:45. Complete as-run cast, timing meaning and overseas access remain unknown. Research-only; the 483/483 validator covers research data and frozen v0.11 integrity, not gameplay. Runtime/save/replay unchanged.`);

replaceSection('RESEARCH_REPORT.md', '# H475研究摘要｜', '# H474研究摘要｜', `# H475研究摘要｜Team 8成員票與同歌回聲

3 new sources / 6 claims / 0 new group events; one H470 event enriched / 2 named member rows / 2 point-years updated / 2 date facts / 0 identities. Totals: 2008 sources / 2110 claims / 1521 group events / 5351 member candidates; 421 identities / 1282 point-years (full denominator unknown) / 3550 date facts; matrix 463 rows / 462 checks / 445 gaps.
Research-only; node scripts/validate-r15-research.mjs 483/483 PASS, 0 FAIL (research-data and frozen-v0.11 integrity only; not runtime or gameplay). See [H475](docs/research/akb-2021-team8-member-request-hour-h475.md).`);

replaceSection('CODEX_HANDOFF.md', '## Latest checkpoint — H475', '## Latest checkpoint — H474', `## Latest checkpoint — H475 (research validator 483/483 PASS)
- Backup: output/r15/backups/H475-2026-11-17-preapply.
- H470 event enriched only; no duplicate group event. Official Team 8 notice: 41 voters, 10 votes per category, pools 77 + 60; 38 scheduled performers remain planned-only.
- Same-day report records two #1 songs and names 永野芹佳／藤園麗 in the unit #1; the 2019 #1 was fan-voted, while 2021 was member-voted.
- Official 12:00 versus media 11:45 retained; exact meaning, complete cast, all-seven as-run, overseas access and personal viewing unknown.
- node scripts/validate-r15-research.mjs: 483/483 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). Research-only; runtime/save/replay unchanged. Continue with another independently sourced 2021 topic; do not force individual highlights.`);

replaceSection('DEBUG_HANDOFF.md', '## Current checkpoint — H475', '## Current checkpoint — H474', `## Current checkpoint — H475 (research validator 483/483 PASS)
- Backup: output/r15/backups/H475-2026-11-17-preapply; no runtime changes.
- One H470 group event enriched; no duplicate event. Two named unit roles share one topic.
- Official schedule says 12:00; same-day media says 11:45; meaning unresolved. Do not promote scheduled names to complete cast.
- node scripts/validate-r15-research.mjs: 483/483 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build/game/browser tests.`);

const researchPath = path.join(root, 'docs/research/akb-2021-team8-member-request-hour-h475.md');
let research = fs.readFileSync(researchPath, 'utf8');
research = research.replace('指定研究驗收器：待跑；本批research-only，未接入runtime或完成實玩。', 'node scripts/validate-r15-research.mjs：483/483 PASS、0 FAIL；僅研究索引與凍結v0.11完整性，未接入runtime，未驗遊戲實玩。');
fs.writeFileSync(researchPath, research, 'utf8');

const summaryPath = path.join(root, 'output/r15-summary.json');
const summary = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));
Object.assign(summary, {
  h475_validated: true,
  h475_validation_passed: 483,
  h475_validation_failed: 0,
  h475_validation_scope: 'R15 research-data and frozen-v0.11 integrity only; not runtime, save/replay migration, or gameplay',
});
fs.writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log('H475 documents and summary finalized from the saved 483/483 PASS artifact.');
