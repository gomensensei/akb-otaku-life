import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataDir = 'data/research/2026-10-25-akb-milestones';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(`${dataDir}/sources.json`);
const claims = readJson(`${dataDir}/claims.json`);
const events = readJson(`${dataDir}/events.json`);
const memberEvents = readJson(`${dataDir}/member-events.json`);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const duplicateIds = ['AKB15-S1198', 'AKB15-S1199', 'AKB15-S1200', 'AKB15-C1189', 'AKB15-C1190', 'AKB15-C1191', 'akb-2024-18th-first-anniversary-fan-meeting', 'H215'];
if (duplicateIds.some((id) => [...sources, ...claims, ...events, ...memberEvents, ...matrix.rows].some((row) => row.id === id))) {
  throw new Error('H215 records already exist; recovery snapshot and one-shot guard prevent duplicate application.');
}

const sourceRows = [
  {
    id: 'AKB15-S1198',
    title: 'AKB48官方：18期研究生一週年粉絲見面會與一次售票公告',
    url: 'https://www.akb48.co.jp/news/detailpage/269815434',
    published_at: '2024-02-27',
    publication_date_status: 'dated official advance event and ticket notice',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_event_schedule_and_ticket_rules',
    observed_via: 'The official notice schedules the 18期 first fan meeting for Tuesday April 9, 2024 at 全電通労働会館 in Tokyo, doors 18:00/start 19:00/end expected around 20:30. It lists all eight 18期研究生, subject to lineup change; seat and wheelchair tickets were 5,500 JPY, applications required 柱の会 membership linked to AKB48 ticket center, up to two tickets per application, preschool children not admitted, paper ticketing, and lottery if applications exceed capacity. It establishes planned terms, not applications, selection, final lineup, travel, or attendance.',
    content_sensitivity: 'public_group_event_and_ticket_metadata',
    claims: ['AKB15-C1189'],
  },
  {
    id: 'AKB15-S1199',
    title: 'AKB48官方：18期一週年粉絲見面會拍攝時間與螢光棒企劃預告',
    url: 'https://www.akb48.co.jp/news/detailpage/278005305',
    published_at: '2024-04-03',
    publication_date_status: 'dated official advance audience-guideline notice',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_advance_event_guidelines',
    observed_via: 'The official notice says the meeting was due the following week and announces a photo-taking segment for some songs, requests SNS sharing with #今咲く, bans flash and certain equipment, and says a penlight activity is planned with eight listed usable colors. These are advance plans and rules; the notice alone does not confirm that the photo or penlight activities occurred, how colors mapped to individuals, or what any player did.',
    content_sensitivity: 'public_event_rules_and_fan_participation_metadata',
    claims: ['AKB15-C1190'],
  },
  {
    id: 'AKB15-S1200',
    title: 'AKB48 Official Blog：18期一週年初次粉絲見面會的影像倉庫配信開始',
    url: 'https://ameblo.jp/akihabara48/entry-12855084388.html',
    published_at: '2024-06-07',
    publication_date_status: 'dated official archive-release notice with retrospective confirmation',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_archive_release_and_event_retrospective',
    observed_via: 'The official blog announces the archive release of 今、私たちの花が咲く。-1周年ファンミ 18期いくぞ！- and describes it as footage of the 18期研究生 first fan meeting held on their anniversary. It also links a short preview and describes the then-current Eizo service as a 1,078 JPY/month subscription with more than 1,000 titles. Archive listing confirms the cohort-level event took place and the release route; it does not confirm each named member’s individual stage attendance, user access, subscription, or viewing.',
    content_sensitivity: 'public_group_event_and_archive_metadata',
    claims: ['AKB15-C1191'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C1189',
    claim: 'AKB48於2024-02-27預告18期研究生初次一週年粉絲見面會，安排於2024-04-09星期二在東京都全電通労働会館舉行，18:00開場、19:00開演、預計20:30左右結束。公告列秋山由奈、新井彩永、工藤華純、久保姫菜乃、迫由芽実、成田香姫奈、八木愛月、山口結愛為預定出演者，並註明名單可能因健康等原因變更。指定席及輪椅席均為5,500円；申請者須為「柱の会」會員並先連結票務中心帳戶，每次最多申請兩張；若申請超額則抽選，入場另有紙票及身份核對規則。',
    source_ids: ['AKB15-S1198'],
    event_date: '2024-04-09',
    known_since: '2024-02-27',
    date_precision: 'dated advance event schedule and ticket terms',
    verification_status: 'verified_official_scheduled_event_and_ticket_rules; final lineup and player participation unknown',
    scope: 'This is a schedule and eligibility record, not an application, win, attendance, turnout, or probability record. If applications exceeded capacity an unspecified lottery would decide; no odds or ticket supply are known. The announced member list may change. Do not infer overseas eligibility, account availability, local travel cost, seat inventory, or refund outcomes beyond the notice.',
  },
  {
    id: 'AKB15-C1190',
    claim: 'AKB48於2024-04-03公布4月9日18期粉絲見面會的預定觀眾企劃：部分歌曲設拍攝時段，鼓勵以#今咲く標籤分享到SNS；螢光棒企劃預定使用水色、黃色、綠色、粉紅色、白色、紫色、紅色、橙色。公告另限制閃光燈及器材尺寸等。該頁是演前規則，不單獨證明當日活動項目實際執行，也沒有列出顏色與個別成員的對應。',
    source_ids: ['AKB15-S1199'],
    event_date: '2024-04-09',
    known_since: '2024-04-03',
    date_precision: 'dated advance audience-guideline notice',
    verification_status: 'verified_official_advance_photo_and_penlight_plan_only',
    scope: 'The event had not yet happened when this notice was published. Keep the listed activities as a plan unless separate completion evidence is found. The eight colors are not a member-color map. No player camera, post, lightstick, or participation is inferred.',
  },
  {
    id: 'AKB15-C1191',
    claim: 'AKB48官方Blog於2024-06-07公布「今、私たちの花が咲く。-1周年ファンミ 18期いくぞ！-」開始於映像倉庫配信，稱影片呈現18期研究生一週年當天舉行的初次粉絲見面會。公告亦提供短版預覽，並將當時映像倉庫描述為月費1,078円、超過1,000部影片的訂閱服務。這證明18期層級的活動已舉行及有後續影像入口，不證明預告名單八人逐一完成上台、玩家可及性、訂閱或觀看。',
    source_ids: ['AKB15-S1200'],
    event_date: '2024-04-09/2024-06-07',
    known_since: '2024-06-07',
    date_precision: 'archive release dated June 7; retrospective identifies April 9 event date',
    verification_status: 'verified_cohort_event_occurred_and_official_archive_release; individual_final_cast_unknown',
    scope: 'The archive notice is retrospective evidence that the cohort meeting took place; it is not proof that every announced performer attended. The 1,078 JPY value is the historical monthly library price in that notice, not a per-event charge or current-price claim. A short preview is separate from the paid full archive. Geographic/device access and player viewing remain unknown.',
  },
];

sources.push(...sourceRows);
claims.push(...claimRows);

const members = [
  ['秋山由奈', 'akb-person:416ae0480c35'],
  ['新井彩永', 'akb-person:7d0da387c052'],
  ['工藤華純', 'akb-person:7a14efe3f42d'],
  ['久保姫菜乃', 'akb-person:fb7feb93e20c'],
  ['迫由芽実', 'akb-person:b338dab0d025'],
  ['成田香姫奈', 'akb-person:10def5e42822'],
  ['八木愛月', 'akb-person:21b6ceb35b80'],
  ['山口結愛', 'akb-person:0eab45b41303'],
];
const event = {
  id: 'akb-2024-18th-first-anniversary-fan-meeting',
  generation: 18,
  member_ids: [],
  member_names_ja: members.map(([name]) => name),
  event_date: '2024-04-09',
  known_since: '2024-02-27',
  kind: '18th_generation_first_anniversary_fan_meeting_and_later_archive',
  source_ids: ['AKB15-S1198', 'AKB15-S1199', 'AKB15-S1200'],
  claim_ids: ['AKB15-C1189', 'AKB15-C1190', 'AKB15-C1191'],
  verification_status: 'verified_18th_generation_cohort_meeting_occurred_by_official_retrospective_archive_release; announced_eight_member_cast_subject_to_change; individual_final_cast_unknown',
  actual_attendance: 'The February 27 notice scheduled this event and named eight 18期 research students subject to change; the April 3 photo and penlight details were advance plans. The June 7 official archive notice retrospectively confirms that the 18期 first fan meeting was held on the anniversary. No located completion source independently confirms the final individual cast or that every announced member took the stage.',
  playability: 'research_only; sourced historical event and original player paths are not implemented in runtime',
  scope_note: 'One shared 18期 cohort topic, not eight individual performance credits. The scheduled list can support who the event was about, but not personal attendance. Event-day access required 柱の会 membership, linked ticket-center account and lottery if oversubscribed; the announced ticket price was 5,500 JPY, on a Tuesday evening in Tokyo. A later official short preview and paid full archive were listed on June 7 at the then-current 1,078 JPY/month all-library rate. No ticket odds, foreign eligibility, player membership, application, selection, attendance, access or viewing are inferred. The eight planned penlight colors are not mapped to individual members; photography was limited to a planned segment.',
  timeline_stages: [
    { date: '2024-02-27', stage: 'scheduled', known_since: '2024-02-27', claim_id: 'AKB15-C1189' },
    { date: '2024-04-03', stage: 'advance_photo_and_penlight_plan', known_since: '2024-04-03', claim_id: 'AKB15-C1190' },
    { date: '2024-04-09', stage: 'cohort_event_occurred_confirmed_retrospectively', known_since: '2024-06-07', claim_id: 'AKB15-C1191' },
    { date: '2024-06-07', stage: 'official_archive_release_and_short_preview_notice', known_since: '2024-06-07', claim_id: 'AKB15-C1191' },
  ],
};
events.push(event);

for (const [name, memberId] of members) {
  const suffix = memberId.split(':')[1].slice(0, 8);
  memberEvents.push({
    id: `akb15-member-h215-18th-first-fan-meeting-${suffix}`,
    generation: 18,
    cohort: '18期',
    member_id: memberId,
    member_name_ja: name,
    event_date: '2024-04-09',
    known_since: '2024-06-07',
    kind: 'member_shared_18th_cohort_first_anniversary_fan_meeting_topic',
    topic_group: '18th_generation_first_anniversary_fan_meeting',
    related_event_ids: [event.id],
    source_ids: ['AKB15-S1198', 'AKB15-S1200'],
    claim_ids: ['AKB15-C1189', 'AKB15-C1191'],
    verification_status: 'shared_cohort_topic_confirmed; name appeared in advance lineup; individual_final_cast_and_stage_attendance_not_confirmed',
    content_sensitivity: 'public_group_work; no invented individual reaction, attendance or private bond',
    member_year_counted: true,
    playability: 'research_only; shared cohort context and player branches are not implemented in runtime',
    date_precision: 'cohort event date confirmed retrospectively; not a date-bounded individual appearance claim',
    scope_note: 'This is one shared topic for the 18期 cohort, consistent with the official description of its first fan meeting. It does not claim this named person personally appeared: the advance roster was subject to change, and final individual attendance was not independently established. Do not write a solo highlight or member-specific reaction from this shared event.',
  });
}

matrix.rows.push({
  id: 'H215',
  subject: '2024年18期生：一週年粉絲見面會、票務門檻與後來官方回看',
  year_range: '2024',
  claim_ids: ['AKB15-C1189', 'AKB15-C1190', 'AKB15-C1191'],
  claim_source: `${dataDir}/claims.json`,
  research_status: 'Official February schedule establishes event date, named planned lineup and ticket conditions; April audience camera/penlight activities remain advance plans; the June 7 official archive notice retrospectively confirms the cohort event took place and supplies a later video route. The final individual cast, each member’s attendance, ticket applications/outcome, actual photography/penlight execution and player access/viewing remain unverified.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the 2024-02-27 announcement, 2024-04-03 advance activity plan, 2024-04-09 cohort event and 2024-06-07 archive release as distinct knowledge states. Model the Tuesday evening Tokyo trip, existing 柱の会 eligibility, linked account, paper ticket/ID rules, 5,500 JPY seat cost and lottery-if-oversubscribed without inventing lottery odds or fan-club costs. Preserve decline, ineligibility, wait, work/school/transport conflict, free short-preview, later paid full archive, no-subscription and never-viewed branches. Do not make all eight announced names individual stage appearances; the member rows are one shared cohort topic, not individual performance credits. Do not map the eight listed light colors to members or claim photo-time execution from the advance notice alone. All designs remain research-only; do not alter runtime, saves, replay compatibility or frozen v0.11.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1198',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1199',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1200',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1189',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1190',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1191',
    `data/research/2026-10-25-akb-milestones/events.json#${event.id}`,
    ...members.map(([, memberId]) => `data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-h215-18th-first-fan-meeting-${memberId.split(':')[1].slice(0, 8)}`),
    'docs/research/akb-2024-18th-first-anniversary-fan-meeting-h215.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only historical synthesis and original branching-life design. Adds 3 sources, 3 claims, 1 group event and 8 shared cohort-topic candidates, but no claim about each candidate member’s personal attendance. Full membership/event access denominator remains unknown; no runtime behavior is implemented or playtested.',
});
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
console.log(JSON.stringify({ sources: sources.length, claims: claims.length, events: events.length, member_event_candidates: memberEvents.length, added_member_names: members.map(([name]) => name), matrix: matrix.counts }, null, 2));
