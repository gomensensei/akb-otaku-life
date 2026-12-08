import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataDir = 'data/research/2026-10-25-akb-milestones';
const readJson = (relative) => JSON.parse(readFileSync(resolve(root, relative), 'utf8'));
const writeJson = (relative, value) => writeFileSync(resolve(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(`${dataDir}/sources.json`);
const claims = readJson(`${dataDir}/claims.json`);
const events = readJson(`${dataDir}/events.json`);
const memberEvents = readJson(`${dataDir}/member-events.json`);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const sourceIds = ['AKB15-S1195', 'AKB15-S1196', 'AKB15-S1197'];
const claimIds = ['AKB15-C1186', 'AKB15-C1187', 'AKB15-C1188'];
if (sourceIds.some((id) => sources.some((row) => row.id === id))) throw new Error('H214 sources already exist');
if (claimIds.some((id) => claims.some((row) => row.id === id))) throw new Error('H214 claims already exist');
if (events.some((row) => row.id === 'akb-2023-18th-100-no-koto')) throw new Error('H214 event already exists');
if (matrix.rows.some((row) => row.id === 'H214')) throw new Error('H214 matrix row already exists');

const roster = [
  ['秋山由奈', 'akb-person:416ae0480c35'],
  ['新井彩永', 'akb-person:7d0da387c052'],
  ['工藤華純', 'akb-person:7a14efe3f42d'],
  ['久保姫菜乃', 'akb-person:fb7feb93e20c'],
  ['迫由芽実', 'akb-person:b338dab0d025'],
  ['成田香姫奈', 'akb-person:10def5e42822'],
  ['八木愛月', 'akb-person:21b6ceb35b80'],
  ['山口結愛', 'akb-person:0eab45b41303'],
];
const episodeRows = [
  { name: '山口結愛', date: '2023-06-09', source: 'AKB15-S1195', claim: 'AKB15-C1186' },
  { name: '久保姫菜乃', date: '2023-06-09', source: 'AKB15-S1195', claim: 'AKB15-C1186' },
  { name: '秋山由奈', date: '2023-06-09', source: 'AKB15-S1195', claim: 'AKB15-C1186' },
  { name: '新井彩永', date: '2023-06-16', source: 'AKB15-S1196', claim: 'AKB15-C1187' },
  { name: '工藤華純', date: '2023-06-16', source: 'AKB15-S1196', claim: 'AKB15-C1187' },
  { name: '迫由芽実', date: '2023-06-16', source: 'AKB15-S1196', claim: 'AKB15-C1187' },
];
for (const { name } of episodeRows) {
  if (!roster.some(([candidate]) => candidate === name)) throw new Error(`Non-roster member in H214: ${name}`);
  if (memberEvents.some((row) => row.id === `akb15-member-h214-100-no-koto-${roster.find(([candidate]) => candidate === name)[1].split(':')[1]}`)) {
    throw new Error(`H214 member row already exists for ${name}`);
  }
}

sources.push(
  {
    id: 'AKB15-S1195',
    title: 'AKB48官方：18期「AKB48 100のコト」首批三名個人篇與配信條件',
    url: 'https://www.akb48.co.jp/news/detailpage/209307235',
    published_at: '2023-06-09',
    publication_date_status: 'dated official distribution notice',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_content_release_and_service_terms',
    observed_via: 'Official notice lists the June 9 releases for 山口結愛, 久保姫菜乃 and 秋山由奈, describes the series as presenting unexpected sides, drawing and profiles, links a free short-preview video, and states the library price was 1,078 JPY/month at that time. This verifies the release listing, not any player access or viewing.',
    content_sensitivity: 'public_member_media_metadata',
    claims: ['AKB15-C1186'],
  },
  {
    id: 'AKB15-S1196',
    title: 'AKB48官方：18期「AKB48 100のコト」第二批三名個人篇',
    url: 'https://www.akb48.co.jp/news/detailpage/210862969',
    published_at: '2023-06-16',
    publication_date_status: 'dated official distribution notice',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_content_release',
    observed_via: 'Official notice lists the June 16 releases for 新井彩永, 工藤華純 and 迫由芽実 and promotes reviewing the full 18期 set. It confirms these three named episode releases only; it does not establish publication dates for the other two 18期 members not named in the located release notices or any player access/viewing.',
    content_sensitivity: 'public_member_media_metadata',
    claims: ['AKB15-C1187'],
  },
  {
    id: 'AKB15-S1197',
    title: 'AKB48官方：18期「100のコト」全員回答色紙活動及參加規則',
    url: 'https://www.akb48.co.jp/news/detailpage/209288591',
    published_at: '2023-06-09',
    publication_date_status: 'dated official campaign rules',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_campaign_terms_and_full_cohort_roster',
    observed_via: 'Official campaign names all eight 18期 research students, says each member has an answer card in AKB48 100のコト, and offers three cards per member (24 total). Entry ran June 9–22 and required an Eizo content-page share, Twitter account and Japan domestic residence/delivery eligibility. It does not prove a player entered, won, or that an individual episode for 成田香姫奈 or 八木愛月 was released on a particular date.',
    content_sensitivity: 'public_member_campaign_metadata',
    claims: ['AKB15-C1188'],
  },
);

claims.push(
  {
    id: 'AKB15-C1186',
    claim: 'AKB48グループ映像倉庫於2023-06-09公布18期研究生「AKB48 100のコト」個人篇，當日列出山口結愛、久保姫菜乃及秋山由奈三篇；官方稱內容呈現成員不同面貌、繪畫與個人資料，並提供短版預覽。該服務當時公告月費為1,078円。',
    source_ids: ['AKB15-S1195'],
    event_date: '2023-06-09',
    known_since: '2023-06-09',
    date_precision: 'dated official distribution notice',
    verification_status: 'verified_official_three_member_episode_release_and_historical_subscription_price',
    scope: 'The 1,078 JPY price is the contemporary all-library subscription price, not a per-episode price or proof of purchase. The official short preview is a possible free route; availability by region, player access and viewing remain unknown. Do not invent or summarize answers not present in the notice.',
  },
  {
    id: 'AKB15-C1187',
    claim: 'AKB48グループ映像倉庫於2023-06-16公布18期研究生「AKB48 100のコト」個人篇，當日列出新井彩永、工藤華純及迫由芽実三篇；官方鼓勵回看完整18期內容。',
    source_ids: ['AKB15-S1196'],
    event_date: '2023-06-16',
    known_since: '2023-06-16',
    date_precision: 'dated official distribution notice',
    verification_status: 'verified_official_three_member_episode_release',
    scope: 'This notice verifies only the three named June 16 episodes. The campaign names all eight participants, but the located release notices do not establish individual release dates for 成田香姫奈 or 八木愛月. No player subscription, access or viewing is inferred.',
  },
  {
    id: 'AKB15-C1188',
    claim: '2023-06-09官方「18期生手書き回答色紙」活動將「AKB48 100のコト」列為18期八人均有回答色紙的內容；每位成員各有3份、共24份，參加期為6月9日至22日，需從映像倉庫內容頁分享並使用Twitter帳號，獎品寄送限日本國內居住及地址。',
    source_ids: ['AKB15-S1197'],
    event_date: '2023-06-09/2023-06-22',
    known_since: '2023-06-09',
    date_precision: 'dated official campaign period',
    verification_status: 'verified_official_campaign_rules_and_full_cohort_content_participation',
    scope: 'Campaign rules establish the eight-member project and eligibility, not that every player could enter, that any player did enter, or who won. They do not establish the publication date of an individual episode for 成田香姫奈 or 八木愛月.',
  },
);

const event = {
  id: 'akb-2023-18th-100-no-koto',
  generation: 18,
  member_ids: [],
  member_names_ja: episodeRows.map((row) => row.name),
  event_date: '2023-06-09/2023-06-16',
  known_since: '2023-06-09',
  kind: '18th_generation_member_profile_video_series_and_share_campaign',
  source_ids: sourceIds,
  claim_ids: claimIds,
  verification_status: 'verified_officially_released_episodes_for_six_named_members; full_cohort_campaign; two individual release dates not established',
  actual_attendance: 'Official pages list three named personal episodes released June 9 and three more June 16. A separate official campaign names all eight 18期 and each member’s answer card. The June announcements do not list a dated episode for 成田香姫奈 or 八木愛月.',
  playability: 'research_only; source evidence is not implemented in runtime',
  scope_note: 'Treat this as one individual-profile series, not 100 separate topics. A 2023 official short-preview route and a paid all-library subscription existed; the announced price was 1,078 JPY/month. No player region access, subscription, campaign entry, winnings or viewing is inferred. The campaign prize was limited to Japan residence and domestic delivery. Preserve the unlocated individual release dates as unknown.',
};
events.push(event);

for (const item of episodeRows) {
  const memberId = roster.find(([name]) => name === item.name)[1];
  const suffix = memberId.split(':')[1];
  memberEvents.push({
    id: `akb15-member-h214-100-no-koto-${suffix}`,
    generation: 18,
    cohort: '18期',
    member_id: memberId,
    member_name_ja: item.name,
    event_date: item.date,
    known_since: item.date,
    kind: 'member_named_100_no_koto_profile_episode_release',
    topic_group: '18th_generation_100_no_koto_profiles',
    related_event_ids: [event.id],
    source_ids: [item.source, 'AKB15-S1197'],
    claim_ids: [item.claim, 'AKB15-C1188'],
    verification_status: 'verified_official_individual_episode_release',
    content_sensitivity: 'public_member_work; do not invent personal answers or private traits',
    member_year_counted: true,
    playability: 'research_only; member content and player branches are not implemented in runtime',
    date_precision: 'official dated content release notice',
    scope_note: 'The named official release verifies this member’s profile episode. The service was subscription-based at the time; an official short preview existed. Do not infer player access, viewing, personal bond or the member’s answers beyond sourced text.',
  });
}

const matrixRow = {
  id: 'H214',
  subject: '2023年18期生：100のコト個人內容、映像倉庫門檻與八人活動規則',
  year_range: '2023',
  claim_ids: claimIds,
  claim_source: `${dataDir}/claims.json`,
  research_status: 'Official notices verify six individual 18期 100のコト releases in two dated batches and a short-preview route; a separate campaign names the whole cohort and confirms each member had an answer card. The historical library price, Twitter share conditions, campaign window and Japan-only prize eligibility are recorded. The release dates for 成田香姫奈 and 八木愛月 were not established by the located notices; no absence is inferred. Six member event rows are counted as one distinct shared topic per named episode, adding no new person-years.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep 100のコト separate from the audition documentary, weekly SHOWROOM schedule, theater work, public debut, Do the dance! and single-selection notice. Count only the six directly named June 9/16 episode releases as individual member topics; do not infer dates or absence for the other two. Use the contemporary 1,078 JPY/month price only as the service-wide subscription cost at that time; do not make payment the route to liking a member. Preserve free official short previews, no-subscription/no-viewing choices, work/school schedules, delayed discovery, overseas eligibility unknown, and the campaign’s Japan-only prize-delivery rule. No actual player access, subscription, sharing, entry, winning or viewing is inferred. All branches remain research-only; do not alter runtime, saves, replay compatibility or frozen v0.11.',
  evidence: [
    ...sourceIds.map((id) => `${dataDir}/sources.json#${id}`),
    ...claimIds.map((id) => `${dataDir}/claims.json#${id}`),
    `${dataDir}/events.json#${event.id}`,
    ...episodeRows.map((row) => `${dataDir}/member-events.json#akb15-member-h214-100-no-koto-${roster.find(([name]) => name === row.name)[1].split(':')[1]}`),
    'docs/research/akb-2023-18th-100-no-koto-h214.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only historical synthesis and original fan encounter design. One group event, three claims, and six named member-topic rows are added; all six already had a verified 2023 member-year, so the total remains 944 and the full denominator remains unknown. No content or branches are implemented or playtested.',
};
matrix.rows.push(matrixRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_verified === true).length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;

writeJson(`${dataDir}/sources.json`, sources);
writeJson(`${dataDir}/claims.json`, claims);
writeJson(`${dataDir}/events.json`, events);
writeJson(`${dataDir}/member-events.json`, memberEvents);
writeJson('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, events: events.length, member_event_candidates: memberEvents.length, added_member_rows: episodeRows.map((row) => row.name), matrix: matrix.counts }, null, 2));
