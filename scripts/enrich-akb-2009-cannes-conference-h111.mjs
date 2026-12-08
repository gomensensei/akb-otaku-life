import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataRoot = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, data) => writeFileSync(resolve(root, path), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
const source = {
  id: 'AKB15-S623',
  title: 'World Screen：MIPCOM Unveils Talent Roster',
  url: 'https://worldscreen.com/mipcom-unveils-talent-roster/',
  published_at: '2009-09-17',
  publication_date_status: 'The directly accessed World Screen page is dated September 17, 2009.',
  retrieved_at: '2026-10-27',
  source_level: 'B_contemporaneous_international_trade_press_advance_notice_directly_accessed',
  observed_via: 'Directly read the event announcement. It says AKB48 would perform at the opening-night soirée and that producer Yasushi Akimoto would explain what goes into the concept. It is pre-event schedule copy, not a transcript, proof of the delivered content, a licensing agreement, or a report of business results.',
  content_sensitivity: 'Trade-press event preview; distinguish announced session purpose from the later press summary and any business outcome',
  claims: ['AKB15-C614'],
};
const claim = {
  id: 'AKB15-C614',
  claim: '同期業界媒體World Screen於2009-09-17預告，秋元康會在MIPCOM說明AKB48成功構想的組成；アニメ！アニメ！將10月6日列為相關conference日期。Livedoor於10月7日事後摘要稱，簡報介紹「会いに行けるアイドル」、專用劇場每日公演、三隊並行，以及由粉絲投票決定選拔和演出曲目等團體格式。這是新聞對簡報的轉述，不是逐字稿；不證明當日達成海外授權、交易或投資結果。',
  source_ids: ['AKB15-S620', 'AKB15-S621', 'AKB15-S623'],
  event_date: '2009-10-06',
  known_since: '2009-10-07',
  date_precision: 'The July preview and October post-event account date the conference on Oct. 6; the separate opening-party date remains disputed.',
  verification_status: 'contemporaneous_trade_preview_and_post_event_media_summary; no transcript_or_deal_outcome_verified',
  valid_from: '2009-10-06',
  valid_to: null,
  content_sensitivity: 'Public producer presentation as summarized by media; no private opinions or commercial deal inferred',
  scope: 'Keep this conference separate from the opening-party date disagreement. Attribute format details to the Livedoor reporter; do not infer that every attendee agreed, that the pitch succeeded, or that a specific overseas license was signed.',
};

const sourcesPath = `${dataRoot}/sources.json`;
const sources = read(sourcesPath);
const sourceIndex = sources.findIndex((row) => row.id === source.id);
if (sourceIndex < 0) sources.push(source);
else if (JSON.stringify(sources[sourceIndex]) !== JSON.stringify(source)) throw new Error('AKB15-S623 already exists with different content; refusing overwrite.');
for (const id of ['AKB15-S620', 'AKB15-S621']) {
  const row = sources.find((candidate) => candidate.id === id);
  if (!row) throw new Error(`Missing required source ${id}`);
  if (!row.claims.includes(claim.id)) row.claims.push(claim.id);
}
write(sourcesPath, sources);

const claimsPath = `${dataRoot}/claims.json`;
const claims = read(claimsPath);
const claimIndex = claims.findIndex((row) => row.id === claim.id);
if (claimIndex < 0) claims.push(claim);
else if (JSON.stringify(claims[claimIndex]) !== JSON.stringify(claim)) throw new Error('AKB15-C614 already exists with different content; refusing overwrite.');
write(claimsPath, claims);

const eventsPath = `${dataRoot}/events.json`;
const events = read(eventsPath);
const event = events.find((row) => row.id === 'akb-2009-cannes-mipcom-trade-show-engagement');
if (!event) throw new Error('Missing H111 Cannes group event');
for (const id of ['AKB15-S623']) if (!event.source_ids.includes(id)) event.source_ids.push(id);
if (!event.claim_ids.includes(claim.id)) event.claim_ids.push(claim.id);
write(eventsPath, events);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const h111 = matrix.rows.find((row) => row.id === 'H111');
if (!h111) throw new Error('Missing H111 matrix row');
if (!h111.claim_ids.includes(claim.id)) h111.claim_ids.push(claim.id);
for (const evidence of [`${dataRoot}/sources.json#AKB15-S623`, `${dataRoot}/claims.json#${claim.id}`]) {
  if (!h111.evidence.includes(evidence)) h111.evidence.push(evidence);
}
const researchAddition = ' A separate Oct. 6 conference preview and post-event media summary identify the public format pitch; these are summaries, not a transcript or proof of an overseas deal.';
const contractAddition = ' Keep the Oct. 6 business conference distinct from the disputed opening-party date. Attribute its format summary to contemporary press; never infer a signed license, transaction, audience consensus, or private participant reaction.';
if (!h111.research_status.includes(researchAddition)) h111.research_status += researchAddition;
if (!h111.acceptance_contract.includes(contractAddition)) h111.acceptance_contract += contractAddition;
if (!h111.note.includes('conference content is press-summary only')) h111.note += ' The conference content is press-summary only, with no transcript or deal outcome.';
write(matrixPath, matrix);

const reportPath = resolve(root, 'docs/research/akb-2009-cannes-mipcom-industry-showcase-h111.md');
let report = readFileSync(reportPath, 'utf8');
const conference = '- 2009-09-17，World Screen預告秋元康會在MIPCOM說明AKB48成功構想；アニメ！アニメ！安排10月6日conference，Livedoor事後摘要列出「会いに行けるアイドル」、專用劇場每日公演、三隊並行及粉絲投票決定選拔／曲目。這是媒體摘要，不是講稿，不證明海外合作成交。';
if (!report.includes(conference)) {
  const anchor = '- 同一篇Livedoor前段稱10月5日晚開幕派對';
  const index = report.indexOf(anchor);
  if (index < 0) throw new Error('Missing H111 date-conflict paragraph insertion point');
  report = `${report.slice(0, index)}${conference}\n${report.slice(index)}`;
}
const sourceLine = '- [World Screen：MIPCOM Unveils Talent Roster](https://worldscreen.com/mipcom-unveils-talent-roster/)（2009-09-17，預告秋元康的conference內容）';
if (!report.includes(sourceLine)) {
  const anchor = '- [ライブドアニュース：新しいアイドルグループの形、AKB48がフランス上陸]';
  const index = report.indexOf(anchor);
  if (index < 0) throw new Error('Missing H111 Livedoor source insertion point');
  report = `${report.slice(0, index)}${sourceLine}\n${report.slice(index)}`;
}
writeFileSync(reportPath, report, 'utf8');
console.log(JSON.stringify({ source: source.id, claim: claim.id, group_event: event.id, member_rows_added: 0, report_updated: true }, null, 2));
