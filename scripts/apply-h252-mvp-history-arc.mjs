import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
};
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
if (sources.length !== 1270 || claims.length !== 1267 || events.length !== 1017 || memberEvents.length !== 3804) {
  throw new Error('H252 data is not at the expected H251 checkpoint.');
}

const sourceChronicle = sources.find((row) => row.id === 'AKB15-S01');
if (!sourceChronicle || sourceChronicle.url !== 'https://www.akb48.co.jp/about/chronicle/') throw new Error('Expected official Chronicle source missing.');
const additions = [
  {
    id: 'AKB15-S1272',
    title: 'AKB48 Official Blog：MVPネームプレートについて',
    url: 'https://ameblo.jp/akihabara48/entry-11829068069.html',
    published_at: '2014-04-21',
    publication_date_status: 'official blog entry date; day precision retained, clock time unused',
    retrieved_at: '2026-11-06',
    source_level: 'A_official_primary',
    observed_via: 'Directly opened the official AKB48 Blog article on 2026-11-06. It says MVP nameplates previously displayed in the theater corridor would move to the official website, with display to begin when ready; it offered an opt-out request. It states the group-photo and priority-entry benefits continue and defines MVP as 100 theater performances with tickets submitted at theater information. The post does not date when priority entry was originally added or establish individual player eligibility/participation.',
    claims: ['AKB15-C1269'],
    retrieval_status: 'directly_opened',
  },
  {
    id: 'AKB15-S1273',
    title: 'AKB48公式サイト：AKB48劇場 MVP（現行案内）',
    url: 'https://org.akb48.co.jp/theater/mvp.php',
    published_at: null,
    publication_date_status: 'not established; current official policy page read directly on 2026-11-06',
    retrieved_at: '2026-11-06',
    source_level: 'A_official_current_policy',
    observed_via: 'Directly opened the current official AKB48 Theater MVP page on 2026-11-06. It defines MVP as 100 theater performances and says tickets must be submitted to theater information to apply. It lists priority entry and group photo with the performing members (research students excluded); special performances/events excluded; five people per performance; a draw if capacity fills within 24 hours after cast announcement; one use per person; and the two benefits may be used at different performances. The page does not state the policy start date, individual application outcomes, or player access during earlier years.',
    claims: ['AKB15-C1270'],
    retrieval_status: 'directly_opened',
  },
];
for (const source of additions) {
  if (sources.some((row) => row.id === source.id || row.url === source.url)) throw new Error(`Source ${source.id} or URL already exists; inspect before applying.`);
  sources.push(source);
}

const newClaims = [
  {
    id: 'AKB15-C1268',
    claim: 'AKB48現行官方Chronicle將MVP制度公布列於2005-12-31：觀看100場公演後可成為MVP，並記有MVP T恤及與全體成員合照；括號特別標示「最優先入場券」是現行追加權益。這是後來官方年表對制度公布的回顧，不是原始2005公告，也不證玩家當時已知、符合資格或能計算每次入場。',
    source_ids: ['AKB15-S01'],
    event_date: '2005-12-31',
    known_since: null,
    date_precision: 'Exact date as listed in the current retrospective Chronicle; original announcement publication, exposure and priority-entry introduction dates are not established.',
    verification_status: 'verified_current_official_retrospective_mvp_system_announcement; contemporaneous_announcement_and_player_awareness_unknown',
    claim_type: 'OFFICIAL_RETROSPECTIVE_FAN_RECOGNITION_SYSTEM_ANNOUNCEMENT',
    module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Keep initial 100-performance milestone and later priority-entry benefit separate; no individual audience or player eligibility inferred.',
  },
  {
    id: 'AKB15-C1269',
    claim: 'AKB48官方Blog於2014-04-21公告：劇場走廊內展示的MVP達成者名牌將改為刊於官方網站，申請者可選擇不公開；當時公告說公演成員合照及最優先入場券仍會持續。文章仍將MVP定義為觀看100場劇場公演，並要求向劇場information提交觀劇票申請。這記錄展示方式及該時點權益，不追溯最優先入場券的加入年份。',
    source_ids: ['AKB15-S1272'],
    event_date: '2014-04-21',
    known_since: '2014-04-21',
    date_precision: 'Official blog publication date; no earlier effective date is assigned to the existing benefits.',
    verification_status: 'verified_contemporaneous_official_notice_of_mvp_nameplate_display_change_and_continuing_benefits',
    claim_type: 'OFFICIAL_FAN_RECOGNITION_DISPLAY_POLICY_CHANGE',
    module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Do not reproduce names or imply each MVP recipient agreed to online display; the notice gives an opt-out path.',
  },
  {
    id: 'AKB15-C1270',
    claim: 'AKB48官方劇場MVP頁於2026-11-06直接檢視時列明：100場劇場公演後可提交觀劇票申請；現行頁面列優先入場及與出演成員合照（研究生不參加）、特別公演／活動不適用、每場最多5人、cast公布後24小時內滿額則抽選、每人限用一次，兩項權益可分開於不同公演使用。頁面未標條款生效日期，因此只作當下規則快照，不倒填至2005、2006、2014或2024。',
    source_ids: ['AKB15-S1273'],
    event_date: null,
    known_since: null,
    date_precision: 'Current policy snapshot directly retrieved 2026-11-06; original publication/effective dates unknown.',
    verification_status: 'verified_current_official_mvp_policy_snapshot; historical_effective_date_unknown',
    claim_type: 'CURRENT_OFFICIAL_MVP_POLICY_SNAPSHOT',
    module: 'PLAYER_ACCESS_AND_MILESTONE_RULES',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Current rules only. Do not apply present capacity, lottery, research-student exclusion or one-time use retroactively to earlier years.',
  },
];
for (const claim of newClaims) {
  if (claims.some((row) => row.id === claim.id)) throw new Error(`Claim ${claim.id} already exists; inspect before applying.`);
  claims.push(claim);
}

const newEvents = [
  {
    id: 'akb-2005-mvp-system-announcement',
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2005-12-31',
    known_since: null,
    kind: 'official_retrospective_100_performance_mvp_system_announcement',
    source_ids: ['AKB15-S01'],
    claim_ids: ['AKB15-C1268'],
    group_relation: '現行官方Chronicle回顧MVP制度公布，100場劇場公演成為其早期長期參與門檻；最優先入場被原文標成後來追加。',
    verification_status: 'Current official retrospective states the announcement date and original milestone; source publication and real-time fan awareness are unknown.',
    actual_attendance: 'No individual fan is named. The historical threshold does not establish eligible ticket-counting rules, prize application, exact cost or the player’s access.',
    playability: 'research_only; no 2005 real-time source/access path or runtime progress counter is implemented',
    scope_note: 'Keep the 100-performance threshold and earliest photo/T-shirt recognition separate from later priority-entry rules. Do not reward spending, infer member affection or assume the player reaches 100.',
  },
  {
    id: 'akb-2014-mvp-nameplate-publication-moved-online',
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2014-04-21',
    known_since: '2014-04-21',
    kind: 'official_mvp_nameplate_display_channel_change',
    source_ids: ['AKB15-S1272'],
    claim_ids: ['AKB15-C1269'],
    group_relation: 'MVP達成者名牌由AKB48劇場走廊改為官方網站刊載；公告設有不公開聯絡途徑，並確認當時合照及最優先入場權益持續。',
    verification_status: 'Directly opened same-day official notice; display switch timing is conditional on preparation and individual recipients can opt out.',
    actual_attendance: 'This is an information/display-policy change, not a theater show. No recipient identity, personal choice or player MVP achievement is inferred.',
    playability: 'research_only; individual exposure, name display choice and player eligibility remain conditional',
    scope_note: 'Do not expose or invent MVP usernames. Treat opting out as a valid privacy choice; do not interpret continued benefits as guaranteed access to any particular cast.',
  },
];
for (const event of newEvents) {
  if (events.some((row) => row.id === event.id)) throw new Error(`Group event ${event.id} already exists; inspect before applying.`);
  events.push(event);
}

sourceChronicle.claims = [...new Set([...(sourceChronicle.claims ?? []), 'AKB15-C1268'])];
sourceChronicle.observed_via = `${sourceChronicle.observed_via ?? ''} H252 directly reopened the 2005 section on 2026-11-06: the 2005-12-31 entry says the MVP system was announced, with a 100-performance threshold, MVP T-shirt and full-member photo; the parenthetical explicitly marks priority entry as a later/current addition. It is a current retrospective, not the original announcement or evidence of what a 2005 player knew.`.trim();

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.memberEvents, memberEvents);
console.log(JSON.stringify({
  batch: 'H252 research-only',
  sources_added: ['AKB15-S1272', 'AKB15-S1273'],
  claims_added: newClaims.map((row) => row.id),
  group_events_added: newEvents.map((row) => row.id),
  reused_existing: ['AKB15-C517 (2006 first MVP)', 'AKB15-C599/C600/C601/C602 (2009 MVP tiers/event)', 'AKB15-C1195 (2024 ticket-history rules)'],
  new_member_topics_or_years: 0,
  runtime_behavior_added: false,
}, null, 2));
