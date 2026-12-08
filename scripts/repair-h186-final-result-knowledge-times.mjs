import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const memberEvents = read(`${pack}/member-events.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const topic = '2011_22nd_single_senbatsu_election_results';
const rows = memberEvents.filter((row) => row.topic_group === topic);
if (rows.length !== 35 || new Set(rows.map((row) => row.member_id)).size !== 35) {
  throw new Error(`Expected the 35 mapped final-result identities; found ${rows.length}`);
}

for (const row of rows) {
  const rank = Number(row.participation_role.match(/Final published rank (\d+)/)?.[1]);
  if (!Number.isInteger(rank) || rank < 1 || rank > 40) throw new Error(`Unparseable final rank for ${row.member_name_ja}`);
  row.known_since = rank <= 21 ? '2011-06-09T20:25:00+09:00' : '2011-06-10';
  if (rank <= 21) row.source_ids = [...new Set([...(row.source_ids ?? []), 'AKB15-S962'])];
  row.date_precision = rank <= 21
    ? 'ORICON contemporaneous report published 2011-06-09 20:25 JST lists the rank and ballot total; the official full table followed on June 10.'
    : 'ORICON contemporaneous report published 2011-06-09 20:25 JST lists the rank but not this ballot total; the official full table dated June 10 supports both.';
}

const claim = claims.find((row) => row.id === 'AKB15-C72');
if (!claim) throw new Error('Existing final-results claim AKB15-C72 missing');
claim.claim = 'AKB48官方2011-06-10結果頁完整列出第3回選抜総選挙第1至40位及票數，活動日期／會場由官方歷史頁交叉核對為2011-06-09日本武道館。同期ORICON在2011-06-09 20:25已刊出第1至40位名次（並列出前21位票數），所以前21名的名次與票數可由此時間戳支持；第22至40位的票數仍以官方6月10日結果頁為日期依據。ORICON另報150名立候補者；官方4月11日公告的候選數為152，差異原因未在兩來源交代。名次與票數只記公開結果，票數不等於獨立投票者，也不延伸成成員或粉絲的私人感受。';
claim.source_ids = [...new Set([...(claim.source_ids ?? []), 'AKB15-S962'])];
claim.scope = 'One shared June 9 final-results topic. The result page lists 40 names, but five names do not yet map to a canonical member identity in this chronology ledger: 松井玲奈, 高柳明音, 大矢真那, 秦佐和子, 須田亜香里. ORICON published ranks 1–40 and ballot totals through rank 21 at 20:25 JST on June 9; the official June 10 result page supports ballot totals for ranks 22–40. Do not infer the reason for the 152-versus-150 report difference, unique voters, player voting, attendance or universal reactions.';

const finalEvent = events.find((row) => row.id === 'akb-3rd-senbatsu-election-result-2011-06-09');
if (!finalEvent) throw new Error('Existing final-results group event missing');
const marker = 'H186 source-aware public knowledge time: 20:25 JST June 9 for ranks 1–21; June 10 official-page date for rank 22–40 ballot totals.';
if (!finalEvent.scope_note.includes(marker)) finalEvent.scope_note = `${finalEvent.scope_note} ${marker}`;

write(`${pack}/member-events.json`, memberEvents);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
console.log(JSON.stringify({ repaired_member_rows: rows.length, timestamp_rows: rows.filter((row) => row.known_since === '2011-06-09T20:25:00+09:00').length, official_next_day_rows: rows.filter((row) => row.known_since === '2011-06-10').length }));
