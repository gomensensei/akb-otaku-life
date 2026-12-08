import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};

const dir = 'data/research/2026-10-25-akb-milestones';
const source = {
  id: 'AKB15-S323',
  title: 'livedoor同期年末訪談：AKB48「他のアイドルがしないようなことをする」',
  url: 'https://news.livedoor.com/article/detail/3449581/',
  published_at: '2007-12-31',
  publication_date_status: 'article page timestamp is 2007-12-31 22:00; interview capture date is not stated',
  retrieved_at: '2026-10-25',
  source_level: 'B_contemporary_member_interview',
  observed_via: 'Opened and read pages 1–4 of the contemporaneously dated interview. Page 1 identifies 大島麻衣, 小嶋陽菜, and 篠田麻里子 as AKB48 member representatives in the context of the group’s first 58th NHK Kouhaku appearance. The interview records their public reflections on joining, early songs and group activity; 小嶋陽菜 describes noticing unfamiliar/new fans among the theater audience. Page 4 includes reflections on songs and an early Team A tour. The article publication date is known but the interview capture date is not. Its mention of a first album planned for 2008-01-01 is retained as the article’s statement, not independent proof of distribution or player access.',
  content_sensitivity: 'public_member_interview_metadata; summarize and do not infer private personality',
  claims: ['AKB15-C313'],
};

const claim = {
  id: 'AKB15-C313',
  claim: 'livedoorの同期記事は2007-12-31 22:00公開と表示され、第58回NHK紅白歌合戦への初出場を迎えたAKB48のメンバー代表として大島麻衣、小嶋陽菜、篠田麻里子を紹介する。記事内では3人が加入のきっかけや初期の活動・楽曲を振り返り、小嶋陽菜は劇場に新しく見かけるファンが増えたと述べている。記事の公開日は確認できるが、取材実施日や読者の範囲は示されない。',
  source_ids: ['AKB15-S323'],
  event_date: '2007-12-31',
  known_since: '2007-12-31',
  date_precision: 'dated online article at 22:00; interview capture date unknown',
  verification_status: 'verified_contemporary_publication_and_three_named_member_interview_participants',
  scope: 'This is one shared interview topic, not multiple events based on separate answers. The article reports one member’s observation about new theater audiences; do not generalize it to all fans or regions. Player access, reading, memory, and response are fictional conditions, not historical claims. The next-day album release is mentioned as a plan in the article and is not independently confirmed by this claim.',
};

const eventId = 'akb-2007-year-end-member-interview';
const event = {
  id: eventId,
  generation: null,
  member_ids: ['akb-person:69638ebca3fb', 'akb-person:d49b6f930135', 'akb-person:fa184c895afe'],
  member_names_ja: ['大島麻衣', '小嶋陽菜', '篠田麻里子'],
  event_date: '2007-12-31',
  known_since: '2007-12-31',
  kind: 'contemporary_year_end_interview_reflecting_on_early_group_history',
  source_ids: ['AKB15-S323'],
  claim_ids: ['AKB15-C313'],
  verification_status: 'verified_dated_contemporary_publication_and_named_interview_participants; interview_capture_date_unknown',
  actual_attendance: 'The published interview names three AKB48 members. No reader count, player access, player reading, or player attendance is inferred.',
  scope_note: 'One shared media interview is one topic group per named member. Paraphrase public recollections only; do not turn a single member’s observation into a universal fan trend or infer private traits.',
  playability: 'research_only_not_runtime_verified',
};

const memberDetails = [
  {
    id: 'akb15-member-2007-yearend-interview-大島麻衣',
    name: '大島麻衣',
    memberId: 'akb-person:69638ebca3fb',
    cohort: '1期',
    focus: 'The interview preserves her public recollection of joining and of early group songs and touring activity; it is one interview topic, not separate credits for each answer.',
  },
  {
    id: 'akb15-member-2007-yearend-interview-小嶋陽菜',
    name: '小嶋陽菜',
    memberId: 'akb-person:d49b6f930135',
    cohort: '1期',
    focus: 'The interview preserves her public recollection of the recruitment process, early songs, and noticing unfamiliar/new fans at the theater; the article does not establish the size or geography of that audience.',
  },
  {
    id: 'akb15-member-2007-yearend-interview-篠田麻里子',
    name: '篠田麻里子',
    memberId: 'akb-person:fa184c895afe',
    cohort: '1.5期',
    focus: 'The interview preserves her public recollection of joining and early group activity. Her source-backed 1.5期 label remains on the same canonical member record and does not require reclassification as a numbered cohort.',
  },
].map(({ id, name, memberId, cohort, focus }) => ({
  id,
  generation: 1,
  cohort,
  member_id: memberId,
  member_name_ja: name,
  event_date: '2007-12-31',
  known_since: '2007-12-31',
  kind: 'named_member_year_end_interview_reflecting_on_early_group_history',
  topic_group: '2007_year_end_interview_early_songs_and_theater_audience',
  related_event_id: eventId,
  source_ids: ['AKB15-S323'],
  claim_ids: ['AKB15-C313'],
  verification_status: 'verified_contemporary_named_interview_participation_at_publication_year; full interview date and continuous membership interval remain separate',
  content_sensitivity: 'public_member_interview_metadata; no private relationship or personality inferred',
  member_year_counted: true,
  playability: 'research_only; no runtime choice, player reading, or player participation implemented',
  date_precision: 'online article published 2007-12-31 22:00; interview capture date unknown',
  scope_note: `${focus} Any player reading or memory is fictional and conditional on era, location, media access, and choice.`,
}));

write(`${dir}/sources.json`, upsert(read(`${dir}/sources.json`), [source]));
write(`${dir}/claims.json`, upsert(read(`${dir}/claims.json`), [claim]));
write(`${dir}/events.json`, upsert(read(`${dir}/events.json`), [event]));
write(`${dir}/member-events.json`, upsert(read(`${dir}/member-events.json`), memberDetails));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const acceptance = {
  id: 'H28',
  subject: '2007 year-end interview: early group memory and theater audience',
  year_range: '2007',
  claim_ids: ['AKB15-C313'],
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'livedoor同期頁面顯示2007-12-31 22:00發布，具名訪問大島麻衣、小嶋陽菜、篠田麻里子，談加入契機、初期歌曲與活動；小嶋陽菜描述劇場觀眾中開始出現新面孔。三人共享同一訪問topic，每位只記一個年度候選，不按問答拆題；篠田以1.5期履歷路徑留在同一成員身份／人年表，不另存旁支。訪問實際採訪日、讀者地域與玩家接觸未知；任何遊戲閱讀／記憶為虛構條件。所有素材research-only，尚未接runtime／browser驗收。',
};
matrix.rows = upsert(matrix.rows, [acceptance]);
matrix.counts.checks = matrix.rows.length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;
write(matrixPath, matrix);

console.log(JSON.stringify({ source: source.id, claim: claim.id, group_event: eventId, member_candidates: memberDetails.map(({ id, member_name_ja, cohort }) => ({ id, member_name_ja, cohort })), acceptance: acceptance.id }, null, 2));
