import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};

const base = 'data/research/2026-10-25-akb-milestones/';
const sources = [{
  id: 'AKB15-S550', title: 'AKB48 Official Blog：「チームＫ上村彩子について」',
  url: 'https://ameblo.jp/akihabara48/entry-10013705673.html',
  published_at: '2006-06-17T12:00:00+09:00',
  publication_date_status: 'Direct article JSON-LD datePublished gives 2006-06-17 12:00 JST.',
  retrieved_at: '2026-10-26', source_level: 'A_contemporary_official_blog_directly_accessed',
  observed_via: 'Direct official post identifies 上村彩子 as a Team K member, says she had recently missed performances due to poor health and was recuperating at home, and reports that she concluded voice-actor study and theater performances were physically difficult to balance; AKB48 activity ended effective that date. This is the organization’s public explanation. No diagnosis, exact last stage appearance, join date, or independent private motive is established.',
  content_sensitivity: 'publicly disclosed health-related departure; do not infer diagnosis or dramatize illness',
  claims: ['AKB15-C538'],
}];
const claims = [{
  id: 'AKB15-C538',
  claim: 'AKB48官方Blog於2006-06-17確認上村彩子當時為Team K成員；官方說她此前因健康不佳缺席公演並在家療養，之後判斷聲優目標的學習與劇場公演在體力上難以兼顧，並於公告當日退出AKB48。原文採「脱退」，不改寫成畢業；此為官方公開說明，不推醫療診斷、最後一次實際登台日、正式加入日或所有成員的工作情形。',
  source_ids: ['AKB15-S550'], event_date: '2006-06-17', known_since: '2006-06-17',
  date_precision: 'Direct official blog JSON-LD dates the public notice to 2006-06-17 12:00 JST; the notice says departure is effective that day.',
  verification_status: 'direct_contemporary_official_withdrawal_notice_and_publicly_stated_career_goal; no medical diagnosis or last performance date',
  scope: 'Use the exact departure wording 脱退 and separate the official explanation from private experience. Do not turn health issues into spectacle, reward, or a cause inferred for another member. A player may learn the notice, notice a schedule gap later, or skip it; actual individual attendance is unknown.',
}];
const events = [{
  id: 'akb-2006-team-k-uemura-ayako-withdrawal-notice', generation: 2,
  member_ids: ['akb-person:1ec4e3da2b47'], member_names_ja: ['上村彩子'],
  event_date: '2006-06-17', known_since: '2006-06-17', kind: 'official_member_withdrawal_notice',
  source_ids: ['AKB15-S550'], claim_ids: ['AKB15-C538'],
  verification_status: 'direct_contemporary_official_notice; stated reason attributed to organization; exact last performance unknown',
  actual_attendance: 'The post confirms the member’s status and same-day departure decision; no fan presence or last-stage appearance is established.',
  playability: 'research_only; no health-related event, attendance, or team-roster transition implemented',
  scope_note: 'A player may notice the official post, discuss the change as a personal impression, continue following Team K, take a break, or miss it. Do not infer a diagnosis, member-to-player relationship, group-wide workload, or a gameplay reward for illness.',
}];
const memberEvents = [{
  id: 'akb15-member-2006-h91-uemura-withdrawal-and-voice-actor-goal',
  generation: 2, cohort: '2期', member_id: 'akb-person:1ec4e3da2b47', member_name_ja: '上村彩子',
  event_date: '2006-06-17', announcement_date: '2006-06-17', known_since: '2006-06-17',
  kind: 'official_withdrawal_notice_and_public_career_goal',
  topic_group: '2006_uemura_ayako_team_k_withdrawal_and_voice_actor_goal',
  related_event_id: 'akb-2006-team-k-uemura-ayako-withdrawal-notice',
  source_ids: ['AKB15-S550'], claim_ids: ['AKB15-C538'],
  verification_status: 'one counted public member topic; official wording is 脱退; no diagnosis, last show attendance, join date, or private dialogue inferred',
  content_sensitivity: 'publicly disclosed health-related departure; portray neutrally and allow skip',
  member_year_counted: true, research_target_tier: 'generation_1_to_7_5_topics',
  playability: 'research_only; no runtime appearance, member response, or health mechanic implemented',
  date_precision: 'Direct post published June 17 at noon JST and says the departure is effective that date.',
  scope_note: 'The official explanation connects a publicly stated voice-actor study goal and the physical demands of theater performance. Preserve the source attribution and exact departure term. The member’s last stage performance and formal join date are not established.',
}];

const pack = Object.fromEntries(['sources.json', 'claims.json', 'events.json', 'member-events.json'].map((name) => [name, readJson(base + name)]));
pack['sources.json'] = upsert(pack['sources.json'], sources);
pack['claims.json'] = upsert(pack['claims.json'], claims);
pack['events.json'] = upsert(pack['events.json'], events);
pack['member-events.json'] = upsert(pack['member-events.json'], memberEvents);
for (const [name, rows] of Object.entries(pack)) writeJson(base + name, rows);

const stagedPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const staged = readJson(stagedPath);
const uemura = staged.find((row) => row.id === 'akb-person:1ec4e3da2b47' && row.name_ja === '上村彩子');
if (!uemura || uemura.cohort !== '2期') throw new Error('Expected the shared canonical 2期 identity for 上村彩子.');
uemura.source_ids = [...new Set([...(uemura.source_ids ?? []), 'AKB15-S550'])];
uemura.membership_years_verified = [...new Set([...(uemura.membership_years_verified ?? []), 2006])].sort((a, b) => a - b);
uemura.departure_type = 'withdrew';
uemura.last_enrolled_at = '2006-06-17';
uemura.last_enrolled_original = '2006年6月17日（公式公告の用語：脱退）';
uemura.valid_to = '2006-06-17';
uemura.valid_from = null;
uemura.verification_status = `${uemura.verification_status ?? ''}; H91 official notice directly sets departure effective 2006-06-17 and preserves 脱退; join date and last stage appearance unknown`.replace(/^; /, '');
uemura.membership_intervals_verified ??= [];
if (!uemura.membership_intervals_verified.some((row) => row.activity_presence_at === '2006-06-17' && row.source_ids?.includes('AKB15-S550'))) {
  uemura.membership_intervals_verified.push({
    valid_from: null, valid_to: '2006-06-17', activity_presence_at: '2006-06-17',
    interval_type: 'official notice identifies her as Team K member and gives same-day withdrawal effective date; formal join date and last stage appearance remain unknown',
    source_ids: ['AKB15-S550'],
    verification_status: 'direct_official_member_status_and_departure_date_slice; no inferred full interval',
  });
}
writeJson(stagedPath, staged);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = readJson(matrixPath);
const h91 = {
  id: 'H91', title: '2006 Team K member 上村彩子 withdrawal notice and publicly stated voice-actor goal',
  year_range: '2006', claim_ids: ['AKB15-C538'],
  research_status: 'A contemporaneous official post states 上村彩子 had recently been absent from performances for health reasons, was recuperating at home, and chose to leave AKB48 effective June 17 after concluding she could not physically balance voice-actor study and theater performances. Official term is 脱退. This is organizational public wording, not a medical record or independent account. No exact last stage, formal join date, fan presence, or later individual response is inferred. Player routes are optional and may focus on continuing Team K, pausing, learning later, or skipping; no illness reward or private member dialogue.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Preserve the exact date and public wording 脱退; map it to a neutral departure type without changing it to 卒業. Add only one 2006 source-backed topic and an end-date slice with unknown start. Keep the stated voice-actor goal and difficulty balancing it with theater attributed to the official post; do not infer diagnosis, last performance attendance, private feelings, fan consensus, or the same workload for other members. Health-related content must remain neutral, skippable, and unrewarded. Research-only; no runtime, save, replay, or browser change.',
  evidence: [
    `${base}sources.json#AKB15-S550`, `${base}claims.json#AKB15-C538`,
    `${base}events.json#akb-2006-team-k-uemura-ayako-withdrawal-notice`,
    `${base}member-events.json#akb15-member-2006-h91-uemura-withdrawal-and-voice-actor-goal`,
    'docs/research/akb-2006-uemura-ayako-withdrawal-and-career-goal-h91.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. One official source, one group event, one counted member topic, and one date-specific 2006 member-year slice. The formal join date and last performance remain unknown; no runtime or saved-play changes.',
};
matrix.rows = upsert(matrix.rows, [h91]);
matrix.counts = {
  ...matrix.counts, rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
};
writeJson(matrixPath, matrix);

const report = [
  '# H91：2006年Team K上村彩子退出公告與聲優目標', '',
  '## 研究焦點', '',
  'H90回看二期甄選與Team K排程後，沿著成員的生活階段、工作方向及舞台負荷補一條來源完整但範圍很窄的離隊路徑。此例保留當時官方用語，並示範玩家故事可以談取捨與記憶，而不把健康狀況做成獎勵。',
  '', '## 已核事實', '',
  '- AKB48 Official Blog於2006-06-17 12:00 JST直接刊出上村彩子消息。文章稱她此前因健康不佳而缺席公演、在家療養，並由官方轉述她認為聲優學習與劇場公演在體力上難以兼顧；AKB48活動於公告當日結束。原文使用「脱退」，不改寫為「卒業」。[官方公告](https://ameblo.jp/akihabara48/entry-10013705673.html)',
  '- 文章沒有列出特定診斷、此前最後一次實際演出日期、正式加入日期，也沒有提供她往後個人工作的更新。這裡的原因只能以官方公開說明方式引用；不將其外推到其他成員或整體工作制度。',
  '', '## 玩家遭遇草稿（未接runtime）', '',
  '**剛認識Team K的玩家**：6月中讀到公告後，可以繼續留意下一場可行的Team K公演，或因自己要上課、輪班、照顧家人而先放下追場；若同時有其他興趣，亦可暫時轉向音樂、聲優節目或普通生活。無論哪條路，都不改變成員既定選擇，也不獲健康事件獎勵。',
  '', '**較晚才入坑的玩家**：幾年後從團史認識這段公告時，可把它當成一個成員公開追求不同職涯、以及玩家自己曾否為興趣調整生活節奏的記憶節點；不假定2006年的粉絲即時全都看到或同樣解讀。',
  '', '**可略過或不追**：不開公告、不出席、不討論都應是正常分支；健康內容可略過。敘事只保留官方公告可知的事實，不編寫上村彩子對玩家說話、粉絲集體反應或最後演出。',
  '', '## 成員軸與資料缺口', '',
  '沿用既有canonical ID `akb-person:1ec4e3da2b47`及2期路徑。新增2006年一項公開成員topic；記錄6月17日公告及活動終止切片，formal join date與最後舞台仍null／unknown。結構保存官方「脱退」用語，資料分類採withdrew以免誤報為畢業。',
  '', '## 驗收狀態', '',
  '新增1筆來源、1項主張、1筆團體事件、1筆成員topic及1個已核2006人年。研究only，沒有接runtime；完整成員年度分母仍unknown。',
].join('\n');
writeFileSync(resolve(root, 'docs/research/akb-2006-uemura-ayako-withdrawal-and-career-goal-h91.md'), report + '\n', 'utf8');

const timelinePath = resolve(root, 'docs/research/akb-2005-2008-timeline.md');
let timeline = readFileSync(timelinePath, 'utf8');
if (!timeline.includes('H91 research-only')) {
  const row = '| 2006-06-17 | AKB48官方Blog公告Team K成員上村彩子因聲優學習與劇場公演難以兼顧，當日以「脱退」結束AKB48活動 | [AKB48官方Blog](https://ameblo.jp/akihabara48/entry-10013705673.html) | 官方提及健康不佳、自宅療養，但未公開具體診斷；最後舞台與正式加入日未知。健康內容不作獎勵或戲劇化。H91 research-only，見[研究稿](akb-2006-uemura-ayako-withdrawal-and-career-goal-h91.md) |';
  const rows = timeline.split(/\r?\n/);
  const index = rows.findIndex((line) => line.includes('H90 research-only'));
  if (index < 0) throw new Error('Could not position H91 after the H90 timeline row.');
  rows.splice(index + 1, 0, row);
  timeline = rows.join(timeline.includes('\r\n') ? '\r\n' : '\n');
  writeFileSync(timelinePath, timeline, 'utf8');
}

console.log(JSON.stringify({ batch: 'H91 research-only', sources_added: 1, claims_added: 1, group_events_added: 1, member_topics_added: 1, new_member_year: '上村彩子 2006', runtime_changed: false }, null, 2));
