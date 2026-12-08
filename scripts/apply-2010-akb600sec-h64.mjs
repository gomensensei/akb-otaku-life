import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => [...new Map([...rows, ...additions].map((row) => [row.id, row])).values()];

const sources = [
  {
    id: 'AKB15-S443',
    title: 'MANTANWEB：AKB600sec.播出預告、每日跟拍格式與microSD商品安排',
    url: 'https://mantan-web.jp/article/20100701dog00m200035000c.html',
    published_at: '2010-07-02',
    publication_date_status: 'Contemporaneous advance report published 2010-07-02 07:00; previews a July 5 start and one-month, 16-episode run.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_program_preview_and_product_terms',
    observed_via: 'MANTANWEB reports that 「AKB600sec.」 would start on Nippon TV on July 5 for a one-month, 16-episode weekday late-night run. It describes a selected member followed through a day spanning public work and off-duty situations, edited into a 600-second segment with a short interview. The preview says the featured members would be disclosed during broadcast. It also announces a 90-minute long version on microSD sold through NTV Shop for ¥2,625 plus shipping, with a per-title campaign drawing event participation and signed goods. These are advance terms, not proof of every episode, purchase, lottery outcome, audience access, or unmediated private life.',
    content_sensitivity: 'public_program_preview_and_commercial_product_schedule',
    claims: ['AKB15-C423', 'AKB15-C425'],
  },
  {
    id: 'AKB15-S444',
    title: 'MANTANWEB：AKB600sec.首四位專題成員及高橋みなみ剪髮預告',
    url: 'https://mantan-web.jp/article/20100712dog00m200011000c.html',
    published_at: '2010-07-12',
    publication_date_status: 'Contemporaneous article published 2010-07-12 12:00, before the article’s advertised late-night episode slot.',
    retrieved_at: '2026-10-26',
    source_level: 'B_contemporaneous_episode_preview_and_completed_run_summary',
    observed_via: 'MANTANWEB says that by July 12 the first four featured members had appeared: 板野友美, 小嶋陽菜, 柏木由紀 and 大島優子. The article previews a Takahashi Minami episode for that night and reports that she would be shown cutting her hair after roughly two years, as well as shampooing, checking a phone between work and ordering food. This is a report about a produced television segment, not proof that the episode was broadcast as scheduled, universal reception, or access to the members’ private lives.',
    content_sensitivity: 'named_public_television_coverage_and_scheduled_episode_preview',
    claims: ['AKB15-C424', 'AKB15-C426'],
  },
];

const claims = [
  {
    id: 'AKB15-C423',
    claim: 'MANTANWEB於2010-07-02預告日本テレビ《AKB600sec.》由7月5日開始一個月期間，星期一至四深夜播出全16回；每回跟拍一名AKB48成員一天，將素材剪成600秒段落，並以短訪談作結。文章稱成員名單會隨播出逐次公開。這是節目預告中的製作格式，不等於無剪輯的私人生活紀錄，也不能推出每地都收到日本テレビ訊號。',
    source_ids: ['AKB15-S443'], event_date: '2010-07-05', known_since: '2010-07-02',
    date_precision: 'A contemporaneous advance report states the planned July 5 start, one-month run and 16 weekday late-night episodes; local carriage and later schedule changes are not mapped.',
    verification_status: 'contemporaneous_advance_report_of_format_and_run; geographic_reception_unknown',
    scope: 'Use as a possible late-night media discovery. A player may watch where reception is available, miss it due to sleep or obligations, or encounter later coverage; do not infer nationwide or overseas reception.',
  },
  {
    id: 'AKB15-C424',
    claim: 'MANTANWEB於2010-07-12回顧《AKB600sec.》首四位已登場的專題成員為板野友美、小嶋陽菜、柏木由紀及大島優子。報道未在該文逐一列出四人的單集播出日期，因此只記為截至7月12日已播出的首段節目集合，不為個人填入逐集日期或嘉賓名單。',
    source_ids: ['AKB15-S444'], event_date: '2010-07', known_since: '2010-07-12',
    date_precision: 'The article names four members already featured by July 12 but does not assign an individual broadcast date to each in its text.',
    verification_status: 'contemporaneous_report_confirms_four_named_completed_features; individual_episode_dates_unresolved',
    scope: 'These four members may be linked to a shared early-run media topic. Do not infer that any fictional player watched a specific episode or that these were the only members in the full series.',
  },
  {
    id: 'AKB15-C425',
    claim: 'MANTANWEB於2010-07-02預告，節目600秒版以外，90分鐘長版本將自播出當日起透過日本テレビ販售網站，以每張2,625円加送料的方式受注；文章稱16種商品各自附有抽選參加成員活動及直筆簽名商品的宣傳機會。此為已公布的販售／抽選安排，不是購買結果、入選率、確定活動舉行或參加權保證。',
    source_ids: ['AKB15-S443'], event_date: '2010-07-05', known_since: '2010-07-02',
    date_precision: 'The article announces sales beginning on the planned broadcast start date; later fulfillment and lottery outcomes are not verified here.',
    verification_status: 'contemporaneous_advance_product_and_lottery_plan; outcome_unknown',
    scope: 'Model free broadcast discovery separately from the priced long-form product. A purchase can enable a draw only as announced; do not model it as guaranteed contact or affection.',
  },
  {
    id: 'AKB15-C426',
    claim: 'MANTANWEB於2010-07-12 12:00預告，當日深夜安排高橋みなみ的《AKB600sec.》專題，並稱節目會呈現她約兩年後剪髮的場面，以及洗髮、工作間隙查看手機和叫外賣等片段。該文是播出前報道；本批沒有找到播後來源確認實際播出時間或版本內容，因此只保存為「公開預告已發生、電視播出仍待核」的題材。',
    source_ids: ['AKB15-S444'], event_date: '2010-07-12', known_since: '2010-07-12',
    date_precision: 'A same-day 12:00 preview schedules the episode for late night; date conventions for the overnight slot and actual transmission are not independently reconciled.',
    verification_status: 'contemporaneous_episode_preview_confirmed; actual_broadcast_completion_unverified',
    scope: 'The dated press preview itself can be encountered as a fan-media story. Never convert the preview into confirmed broadcast, assume the player saw the haircut, or treat edited television as complete access to private life.',
  },
];

const memberIndex = new Map(read('data/research/2026-10-25-member-chronology/staged-members.json').map((row) => [row.name_ja, row]));
const earlyNames = ['板野友美', '小嶋陽菜', '柏木由紀', '大島優子'];
const takahashiName = '高橋みなみ';
const names = [...earlyNames, takahashiName];
const members = Object.fromEntries(names.map((name) => {
  const row = memberIndex.get(name);
  if (!row?.id) throw new Error(`Missing canonical member identity for ${name}`);
  return [name, { id: row.id, cohort: row.cohort, generation: Number.parseInt(row.cohort, 10) }];
}));

const events = [
  {
    id: 'akb-2010-akb600sec-early-run', generation: null,
    member_ids: earlyNames.map((name) => members[name].id), member_names_ja: earlyNames,
    event_date: '2010-07', known_since: '2010-07-12', kind: 'early_run_four_named_member_daily_follow_features',
    source_ids: ['AKB15-S443', 'AKB15-S444'], claim_ids: ['AKB15-C423', 'AKB15-C424'],
    verification_status: 'contemporaneous_source_says_four_named_members_had_appeared; individual_dates_unresolved',
    actual_attendance: 'The source reports their television appearances; it gives no evidence about any fictional player’s reception or viewing.',
    playability: 'research_only; possible late-night TV exposure depends on location, local carriage, sleep, school/work and household access; later media recap and no exposure remain valid.',
    scope_note: 'The four named members had already appeared by the July 12 report. Exact individual dates and further series members are not established by these two reports.',
  },
  {
    id: 'akb-2010-akb600sec-microsd-sales-draw-plan', generation: null,
    member_ids: [], member_names_ja: [], event_date: '2010-07-05', known_since: '2010-07-02',
    kind: 'scheduled_90_minute_microSD_sales_and_per_title_draw_campaign',
    source_ids: ['AKB15-S443'], claim_ids: ['AKB15-C425'],
    verification_status: 'contemporaneous_advance_product_and_campaign_announcement; fulfillment_unknown',
    actual_attendance: 'This is a commercial announcement, not proof of purchase, drawing result, or event attendance.',
    playability: 'research_only; separate free broadcast from priced extended product and preserve purchase refusal, budget limits and unknown lottery outcome.',
    scope_note: 'The preview reports ¥2,625 plus shipping for the 90-minute microSD version and a per-title drawing campaign; it does not state the player wins or attends.',
  },
  {
    id: 'akb-2010-takahashi-akb600sec-haircut-preview', generation: 1,
    member_ids: [members[takahashiName].id], member_names_ja: [takahashiName],
    event_date: '2010-07-12', known_since: '2010-07-12', kind: 'same_day_preview_of_scheduled_takahashi_haircut_episode',
    source_ids: ['AKB15-S444'], claim_ids: ['AKB15-C426'],
    verification_status: 'public_preview_reported; episode_transmission_not_independently_confirmed',
    actual_attendance: 'A media preview reports the planned television content; it does not establish that a player watched it or that the scheduled episode aired unchanged.',
    playability: 'research_only; the player may encounter the preview, stay up if plausible, learn the item later, or miss it without losing a fan path.',
    scope_note: 'Count the dated public preview as a media topic, not the scheduled telecast as a confirmed completed broadcast. Do not model private access or member response to the player.',
  },
];

const tierByMember = new Map(read(`${base}/member-priority-tiers.json`).historical_kami8.member_names_ja.map((name) => [name, 'historical_kami8_priority_8_topics']));
const memberEvents = [
  ...earlyNames.map((name) => ({
    id: `akb15-member-akb600sec-2010-${name}-early_run_topic`, generation: members[name].generation, cohort: members[name].cohort,
    member_id: members[name].id, member_name_ja: name, event_date: '2010-07', announcement_date: '2010-07-02', known_since: '2010-07-12',
    kind: 'akb600sec_early_run_feature_topic', participation_role: 'Named as a member whose feature had appeared by the contemporaneous July 12 report',
    topic_group: 'akb-2010-akb600sec-early-run', related_event_id: 'akb-2010-akb600sec-early-run', related_event_ids: ['akb-2010-akb600sec-early-run'],
    source_ids: ['AKB15-S443', 'AKB15-S444'], claim_ids: ['AKB15-C423', 'AKB15-C424'],
    verification_status: 'contemporaneous_public_report_confirms_feature; exact_episode_date_unverified',
    content_sensitivity: 'publicly_reported_edited_television_feature', member_year_counted: true,
    research_target_tier: tierByMember.has(name) ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
    playability: 'research_only; a member’s public edited-TV topic does not prove player access, real-life intimacy or player-directed dialogue.',
    date_precision: 'The July 12 contemporaneous article names this member among the first four features already aired, but does not give that member’s episode date.',
    scope_note: `${name} is named only as a featured member in the reported early run. Do not infer which scenes the player saw, reception in their region, or private personality from the program edit.`,
  })),
  {
    id: `akb15-member-akb600sec-2010-${takahashiName}-haircut_preview`, generation: members[takahashiName].generation, cohort: members[takahashiName].cohort,
    member_id: members[takahashiName].id, member_name_ja: takahashiName, event_date: '2010-07-12', announcement_date: '2010-07-12', known_since: '2010-07-12',
    kind: 'same_day_akb600sec_haircut_episode_preview', participation_role: 'Subject of a contemporaneous preview for a scheduled episode; broadcast completion is not independently verified',
    topic_group: 'akb-2010-takahashi-akb600sec-haircut-preview', related_event_id: 'akb-2010-takahashi-akb600sec-haircut-preview', related_event_ids: ['akb-2010-takahashi-akb600sec-haircut-preview'],
    source_ids: ['AKB15-S444'], claim_ids: ['AKB15-C426'], verification_status: 'public_preview_completed; scheduled_episode_only',
    content_sensitivity: 'publicly_reported_edited_television_preview', member_year_counted: true,
    research_target_tier: tierByMember.has(takahashiName) ? 'historical_kami8_priority_8_topics' : 'generation_1_to_7_5_topics',
    playability: 'research_only; count the public article, not an assumed successful broadcast or private member access.',
    date_precision: 'The article was published at 12:00 on July 12 and previews a late-night time slot; the actual transmission and overnight date convention remain unresolved.',
    scope_note: 'Only the public haircut preview and its reported program context are represented. Do not infer a personal explanation, fan consensus or a private interaction.',
  },
];

write(`${base}/sources.json`, upsert(read(`${base}/sources.json`), sources));
write(`${base}/claims.json`, upsert(read(`${base}/claims.json`), claims));
write(`${base}/events.json`, upsert(read(`${base}/events.json`), events));
write(`${base}/member-events.json`, upsert(read(`${base}/member-events.json`), memberEvents));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.date = '2026-10-26';
matrix.rows = upsert(matrix.rows, [{
  id: 'H64', subject: '2010年《AKB600sec.》：個人日常剪輯、深夜播出、microSD商品與高橋みなみ剪髮預告', year_range: '2010',
  claim_ids: claims.map((row) => row.id),
  research_status: 'Two contemporaneous MANTANWEB reports establish the one-month, 16-episode format, ¥2,625 plus shipping extended microSD plan, four named early features already aired by July 12, and a same-day Takahashi Minami haircut episode preview. The preview is not treated as proof the advertised telecast completed; exact early episode dates and later members are unresolved.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the 600-second edited television segment distinct from its 90-minute microSD version and the purchase-based prize draw. Use the four members explicitly named by the July 12 report as already featured, but do not invent their individual episode dates. Count Takahashi’s dated public preview as the media topic; retain the late-night telecast itself as unconfirmed. Do not claim every region could receive Nippon TV or that edited coverage reveals unmediated private life. Player routes must allow local viewing where accessible, school/shift/care/sleep conflict, the lower-cost free/press route, expensive extended media, no purchase, no win and no exposure. All creative routes remain research-only; runtime unchanged.',
  evidence: [`${base}/sources.json`, `${base}/claims.json`, `${base}/events.json`, `${base}/member-events.json`, 'docs/research/akb-2010-akb600sec-and-microSD.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Region-by-region network carriage, complete 16-member lineup, exact feature dates after the first four, original viewer ratings and draw results are not established.',
}]);
matrix.counts = {
  ...matrix.counts,
  checks: matrix.rows.length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length,
};
write(matrixPath, matrix);

console.log(JSON.stringify({ sources_upserted: sources.length, claims_upserted: claims.length, group_events_upserted: events.length, member_candidates_upserted: memberEvents.length, counted_member_topics_added: memberEvents.filter((row) => row.member_year_counted).length, matrix: matrix.counts }, null, 2));
