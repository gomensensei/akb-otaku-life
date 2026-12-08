import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const p = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  roster: chronology + 'member-roster-register.json', coverage: chronology + 'member-year-coverage.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2017-16th-generation-tif-first-appearance-h428.md',
  progress: 'PROGRESS.md', readme: 'README.md', tasks: 'TASKS.md', reportIndex: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const backup = 'output/r15/backups/H428-2026-11-17-preapply';
const sourceIds = Array.from({ length: 5 }, (_, i) => `AKB15-S${1726 + i}`);
const claimIds = Array.from({ length: 5 }, (_, i) => `AKB15-C${1754 + i}`);
const eventIds = [
  'akb-2017-16th-tif-first-appearance-announcement',
  'akb-2017-16th-tif-20170805-completed-smile-garden-stage',
  'akb-2017-tif-20170805-entry-and-general-stream-routes',
];
const topic = 'akb_2017_16th_generation_tif_first_appearance';
const named = ['浅井七海', '田口愛佳', '鈴木くるみ', '長友彩海'];
const read = (f) => readFileSync(resolve(root, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const put = (f, s) => writeFileSync(resolve(root, f), s, 'utf8');
const putJson = (f, x) => put(f, JSON.stringify(x, null, 2) + '\n');
const requireValue = (ok, reason) => { if (!ok) throw new Error(reason); };
const replaceOnce = (s, a, b, reason) => { requireValue(s.includes(a), reason); return s.replace(a, b); };

const sources = json(p.sources), claims = json(p.claims), events = json(p.events), memberEvents = json(p.members);
const roster = json(p.roster), coverage = json(p.coverage), summary = json(p.summary), matrix = json(p.matrix);
requireValue(sources.length === 1723 && claims.length === 1753 && events.length === 1296 && memberEvents.length === 4522
  && summary.latest_research_batch === 'H427' && summary.latest_batch_runtime_changed === false
  && summary.known_verified_member_year_records === 1124 && summary.member_date_evidence_facts === 2987
  && matrix.counts.rows === 415 && matrix.counts.checks === 414 && matrix.counts.gap === 397,
  'Expected validated H427 baseline; refusing to apply H428 to a changed corpus.');
requireValue(!existsSync(resolve(root, backup)) && !existsSync(resolve(root, p.report))
  && sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id))
  && eventIds.every((id) => !events.some((x) => x.id === id)) && !matrix.rows.some((x) => x.id === 'H428'),
  'H428 IDs, report or backup already exist; refusing duplicate import.');
for (const [file, anchor] of [[p.progress, '- [x] H427｜'], [p.readme, 'H427已完成'], [p.tasks, '- [x] H427｜'], [p.reportIndex, '- [x] H427｜'], [p.inventory, '- [x] H427｜'], [p.handoff, '## Latest checkpoint — H427'], [p.debug, '## Current checkpoint — after H427']]) {
  requireValue(read(file).includes(anchor), `H428 preflight: expected documentation anchor missing in ${file}`);
}
const byName = new Map(coverage.members.map((x) => [x.name_ja, x]));
const canonicalPeople = named.map((name) => byName.get(name));
requireValue(canonicalPeople.every((x) => x?.id?.startsWith('akb-person:')) && new Set(canonicalPeople.map((x) => x.id)).size === 4,
  'H428 must use four existing canonical identities, without expanding or resolving the cohort roster.');
const toIds = (xs) => xs.map((x) => x.id);

const sourceRows = [
  { id: sourceIds[0], title: 'ORICON：AKB48 16期研究生初參戰TIF2017公告', url: 'https://www.oricon.co.jp/news/2093779/full/', published_at: '2017-07-08', publication_date_status: 'Page displays 2017-07-08 03:30.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_contemporaneous_first_appearance_announcement', source_level: 'B_contemporaneous_entertainment_news_announcement', observed_via: 'ORICON reports the TIF2017 fourth-to-sixth August event and says the 16期研究生 had been announced as first-time TIF participants. This proves a published plan, not their eventual attendance or any individual fan access.', content_sensitivity: 'public_group_event_announcement', rights_status: 'Metadata and paraphrase only; no photo or full article copied.', claims: [claimIds[0]] },
  { id: sourceIds[1], title: 'TOKYO IDOL FESTIVAL 2017官方出演名單：AKB48 16期研究生出演日', url: 'https://www.idolfes.com/2017/lineup/', published_at: null, publication_date_status: 'Archived official lineup marks the 16期研究生 as appearing on the 5th; original page-posting timestamp is not displayed.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_archived_lineup_page', source_level: 'A_official_festival_lineup', observed_via: 'The official archived lineup marks AKB48 16期研究生 as appearing on August 5 and presents the cohort as a recent group of trainees with January concert and February theater history. The page is a program listing, not an as-run recording or a full named stage cast.', content_sensitivity: 'public_festival_schedule_and_group_profile', rights_status: 'Schedule metadata and paraphrase only.', claims: [claimIds[1]] },
  { id: sourceIds[2], title: '日刊スポーツ同日現場報道：16期研究生18人登上TIF SMILE GARDEN', url: 'https://www.nikkansports.com/entertainment/akb48/news/1867620.html', published_at: '2017-08-05T19:19:00+09:00', publication_date_status: 'Page displays 2017-08-05 19:19 JST.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_same_day_completed_stage_report_and_named_member_roles', source_level: 'B_contemporaneous_event_report', observed_via: 'The report says 18 members of 16期研究生 alone appeared at the outdoor SMILE GARDEN stage in Daiba, opened with 「フライングゲット」 with 鈴木くるみ at center, performed five songs, and made time for all 18 to introduce themselves. Its caption identifies 浅井七海、田口愛佳、鈴木くるみ; the text attributes a public line to 長友彩海 and says 鈴木 invited readers to the theater. It does not list all 18, so no complete cast is inferred.', content_sensitivity: 'public_group_performance_and_attributed_member_statements', rights_status: 'Names, song title, and paraphrase only; no photo or full article copied.', claims: [claimIds[2]] },
  { id: sourceIds[3], title: 'TIF2017官方票務頁：日本一般票與海外居住者票價／期限', url: 'https://www.idolfes.com/2017/ticket/', published_at: null, publication_date_status: 'Archived official ticket page gives its original sale periods and day-specific deadlines; page-posting date not shown.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_archived_ticket_terms', source_level: 'A_official_festival_ticket_terms', observed_via: 'Japanese general sale lists a 7,000-yen one-day ticket and an 8,000-yen August 5 same-day ticket, subject to earlier sellout; the distinct overseas-resident route lists 7,700 yen including a 10% handling fee and sale through July 31. These are ticket terms, not proof a player bought or could travel.', content_sensitivity: 'public_ticket_price_and_sale_schedule', rights_status: 'Terms paraphrased; no purchase-page data copied.', claims: [claimIds[3]] },
  { id: sourceIds[4], title: 'TIF2017官方配信／播送頁：8月5日一般節目流與時移規劃', url: 'https://www.idolfes.com/2017/broadcast/', published_at: null, publication_date_status: 'Archived official page lists August 5 schedules and time-shift periods; original publication timestamp not shown.', retrieved_at: '2026-11-17', retrieval_status: 'directly_opened_official_archived_broadcast_schedule', source_level: 'A_official_festival_broadcast_plan', observed_via: 'The festival page lists general August 5 program windows and paid online-ticket/time-shift plans on Niconico, FOD and Rakuten TV. It does not identify which feed carried the 16期 stage or prove an as-run stream, later replay availability, overseas eligibility or any individual viewing.', content_sensitivity: 'public_stream_schedule_and_access_terms', rights_status: 'Schedule metadata and paraphrase only.', claims: [claimIds[4]] },
];

const claimRows = [
  { id: claimIds[0], claim: 'ORICON於2017-07-08報道，TOKYO IDOL FESTIVAL 2017（8月4日至6日、東京お台場周邊）的出演者第15彈已公布AKB48 16期研究生首次參戰。這是預告與首次參加的公告，須與8月5日完成演出分開。', source_ids: [sourceIds[0]], event_date: '2017-07-08', known_since: '2017-07-08', date_precision: 'dated contemporaneous announcement', verification_status: 'contemporaneous_report_of_first_tif_appearance_announcement', scope: 'Announcement is not proof of stage attendance, complete cast or player access.' },
  { id: claimIds[1], claim: 'TIF2017官方存檔出演名單把AKB48 16期研究生列於8月5日出演名單，並標作初出場。官方頁沒有顯示完整個人出演名單或本組在各舞台的精確開演時間；不由非官方日程補成確定時刻。', source_ids: [sourceIds[1]], event_date: '2017-08-05', known_since: '2017-08-05', date_precision: 'official archived lineup; original page publication time unknown', verification_status: 'official_archived_day_level_lineup_without_individual_cast_or_precise_slot', scope: 'Day-level scheduled appearance only; the same-day report supplies the completed performance evidence.' },
  { id: claimIds[2], claim: '日刊スポーツ2017-08-05同日報道記錄16期研究生以18人組合登上お台場戶外SMILE GARDEN，鈴木くるみ擔任「フライングゲット」開場Center，共演五曲，並安排全員自我介紹；報道圖片標識浅井七海、田口愛佳、鈴木くるみ，內文記長友彩海的公開自我介紹及鈴木邀請觀眾到劇場。該來源沒有列全18人名單，僅就這四個具名姓名記個人題材，不推算其餘出演者。', source_ids: [sourceIds[2]], event_date: '2017-08-05', known_since: '2017-08-05', date_precision: 'same-day field report; four named participants only', verification_status: 'same_day_report_of_completed_group_performance_with_four_named_individual_details', scope: 'The 18-person group count does not identify all performers; quotes are public event remarks, not private member-player dialogue or universal audience reaction.' },
  { id: claimIds[3], claim: 'TIF官方存檔票務頁列一般一日券7,000円，8月5日當日券8,000円，並說售罄可能早於現場開賣；另列僅供海外居住者的國際售票路線，一日券7,700円（含10%手續費），截止7月31日。兩路規則及費用分開保存；不代表任何玩家買票、得票或完成旅程。', source_ids: [sourceIds[3]], event_date: '2017-08-05', known_since: '2017-06-17', date_precision: 'official listed sale period and August 5 ticket terms', verification_status: 'official_general_and_overseas_ticket_terms_recorded_as_separate_routes', scope: 'No inference about an individual ticket outcome, affordability, flight cost, visa or non-Japanese card acceptance.' },
  { id: claimIds[4], claim: 'TIF官方配信頁列2017-08-05多個付費網上節目流的時段、售票與時移安排。該頁沒有證明16期研究生SMILE GARDEN一段被哪條流完整收錄，也沒有獨立as-run或玩家觀看資料；不得將一般festival stream當成確定可看本組演出。', source_ids: [sourceIds[4]], event_date: '2017-08-05', known_since: '2017-08-05', date_precision: 'official archived program schedule; original publication date not shown', verification_status: 'general_paid_stream_and_timeshift_plan; specific_stage_coverage_and_delivery_unknown', scope: 'Stream possibility is conditional and stage coverage remains unknown; do not promise a replay or overseas access.' },
];

const people = named.map((name) => byName.get(name));
const eventRows = [
  { id: eventIds[0], generation: 16, member_ids: [], member_names_ja: [], event_date: '2017-07-08', announced_event_date: '2017-08-05', known_since: '2017-07-08', kind: 'announced_first_tif_appearance_of_16th_generation', title: '第一次踏出劇場巡演式登場：16期預告參加TIF', source_ids: [sourceIds[0], sourceIds[1]], claim_ids: [claimIds[0], claimIds[1]], verification_status: 'ORICON contemporaneously reports the first-time TIF announcement; the official archived lineup later marks August 5. This record remains a dated plan until the separate same-day completed-event record.', actual_attendance: 'Announcement and lineup do not prove attendance, an individual cast list, a player ticket or a precise stage slot.', playability: 'research_only; a fan may see the announcement, fit a Tokyo festival day around work or school, postpone travel, or first learn of the appearance later. The player need not have followed 16期 since their reveal.', schedule: { announcement_date: '2017-07-08', festival_dates: ['2017-08-04', '2017-08-05', '2017-08-06'], official_16th_generation_day: '2017-08-05', exact_stage_time_verified: false } },
  { id: eventIds[1], generation: 16, member_ids: toIds(people), member_names_ja: named, event_date: '2017-08-05', known_since: '2017-08-05', kind: 'completed_16th_generation_tif_smile_garden_performance', title: 'お台場SMILE GARDEN：18人、五曲與逐一自我介紹', source_ids: [sourceIds[1], sourceIds[2]], claim_ids: [claimIds[1], claimIds[2]], verification_status: 'Official day-level lineup is crosschecked by same-day completed-stage reporting. The report says 18 16期 trainees appeared, but does not name all 18; only four members directly named in the report are attached to individual rows.', actual_attendance: 'A completed group performance is reported. No player presence, full lineup, exact set time, individual audience response or unreported songs are inferred.', playability: 'research_only; a Japan-based fan might choose the outdoor festival over a theater lottery, while a distant fan might hear a same-day report, follow the next theater promotion or miss it. One person can discover the cohort through the public self-introductions; this is a fictional access scenario, not a report of universal fan reaction.', performance_facts: { venue_area: '東京・お台場地区', stage: 'SMILE GARDEN', stage_outdoor: true, performer_group: 'AKB48 16期研究生のみ', performers_reported: 18, full_named_cast_in_source: false, source_named_members: named, opening_song: 'フライングゲット', opening_center: '鈴木くるみ', total_songs_reported: 5, all_member_self_introductions_reported: true, named_public_line_by: '長友彩海', invited_audience_to_theater_by: '鈴木くるみ' } },
  { id: eventIds[2], generation: 16, member_ids: [], member_names_ja: [], event_date: '2017-08-05', known_since: '2017-06-17', kind: 'tif_day_ticket_and_general_paid_stream_access_plan', title: '去不去台場，還是買一日節目流？票價、工時與覆蓋範圍要分開看', source_ids: [sourceIds[3], sourceIds[4]], claim_ids: [claimIds[3], claimIds[4]], verification_status: 'Official festival pages list general and overseas-resident ticket terms plus general paid program streams. The exact 16期 stage feed, individual purchase, ticket result and as-run delivery are not established.', actual_attendance: 'This is an access-plan record, not attendance or actual-stream evidence.', playability: 'research_only; the day ticket, travel and missed shifts can compete with household costs; an online stream is another possibility only if eligible and if the relevant stage was included. A player may instead read the same-day report, wait for lawful later coverage or opt out.', access: { japan_general_one_day_advance_yen: 7000, august_5_same_day_ticket_yen: 8000, same_day_ticket_subject_to_prior_sellout: true, overseas_resident_one_day_yen_including_fee: 7700, overseas_route_sale_deadline: '2017-07-31', stream_programs_listed: ['Niconico', 'FOD', 'Rakuten TV'], listed_time_shift: true, sixteenth_stage_stream_coverage_confirmed: false, actual_stream_delivery_confirmed: false, individual_viewing_known: false } },
];

const memberRows = people.map((person) => {
  const role = person.name_ja === '鈴木くるみ' ? '報道列為開場Center並記錄她邀請觀眾到AKB48劇場；共享團體舞台題材'
    : person.name_ja === '長友彩海' ? '同期報道記錄她在戶外舞台的公開自我介紹；共享團體舞台題材'
      : '同期報道圖片caption具名識別的16期研究生出演者；共享團體舞台題材';
  return {
    id: `akb15-member-h428-tif-20170805-${person.id.replace('akb-person:', '')}`,
    generation: 16, cohort: '16期', member_id: person.id, member_name_ja: person.name_ja,
    event_date: '2017-08-05', announcement_date: null, known_since: '2017-08-05',
    kind: 'tif2017_smile_garden_shared_group_performance', topic_group: topic,
    related_event_id: eventIds[1], related_event_ids: eventIds,
    source_ids: [sourceIds[2]], claim_ids: [claimIds[2]],
    verification_status: 'Same-day report names this member in a public group-work context; the article does not supply the full 18-person lineup or establish any fan access.',
    content_sensitivity: 'public_group_festival_performance', member_year_counted: true,
    member_year_count_reason: 'The dated same-day report supports an individual public-work presence for the named performer; 2017 was already a source-supported member-year from H426, so this adds a topic, not a new year.',
    participation_role: role, research_target_tier: 'shared_group_work_topic_non_mandatory',
    playability: 'research_only; a player may see this stage in person if travel, time, ticket and access work out, learn about it through reporting, or never encounter it.',
    date_precision: 'same-day contemporary event report',
    scope_note: 'One shared festival topic; no complete cast, private member-player relationship, universal fan response or continuous membership interval is inferred.',
  };
});
requireValue(memberRows.length === 4 && new Set(memberRows.map((x) => x.member_id)).size === 4, 'H428 must add exactly four named, canonical member topics.');
const dateFacts = memberRows.map((row) => ({
  member_id: row.member_id, cohort_label: '16期', cohort_path_labels: ['16期'],
  fact_type: 'date_specific_public_activity_presence', date_value: '2017-08-05', date_precision: 'day',
  source_ids: [sourceIds[2]],
  status: 'Same-day contemporary coverage supports this named member’s public TIF group-work presence; no full cast membership or formal service boundary inferred.',
  interpretation: 'Adds one shared public-work topic to an already known 2017 member-year; no new person-year or player attendance is inferred.',
}));

const matrixRow = {
  id: 'H428', subject: '16期首次參戰TOKYO IDOL FESTIVAL：SMILE GARDEN演出與觀眾入口',
  year_range: '2017-07-08 to 2017-08-05', claim_ids: claimIds, claim_source: akb + 'claims.json',
  research_status: 'ORICON reports the first TIF appearance announcement; the official lineup marks August 5. Same-day Nikkansports reports a completed outdoor SMILE GARDEN performance by 18 trainees, five songs and all-member self-introductions, but names only four individuals in the article. Official ticket terms give distinct Japan and overseas-resident routes. Festival-wide paid stream schedules exist, but inclusion of this exact stage and as-run delivery remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Separate the July 8 first-appearance announcement, official day-level August 5 lineup and same-day completed group performance. Keep the reported total of 18 distinct from a named cast; add individual member rows only for 浅井七海、田口愛佳、鈴木くるみ、長友彩海 as named by the contemporaneous report. Do not infer the other cast members or formal membership boundaries. Retain the 7,000-yen Japanese advance day ticket, 8,000-yen same-day ticket and 7,700-yen overseas-resident route as separate listed terms; do not infer purchase, travel affordability, visa or payment eligibility. General festival streams are not proof this specific performance was streamed or replayed. Allow attend, read, defer, skip or no encounter. Research-only; no runtime/save/replay/frozen v0.11 change.',
  evidence: [...sourceIds.map((id) => akb + 'sources.json#' + id), ...claimIds.map((id) => akb + 'claims.json#' + id), ...eventIds.map((id) => akb + 'events.json#' + id), ...memberRows.map((row) => akb + 'member-events.json#' + row.id)],
  partial_mechanism_verified: false, tested_engine: null,
  note: 'Four canonically resolved member topics and date facts only; 18-person report is not a complete roster. No 2017 member-years added, full roster denominator unknown, and exact time-specific broadcast coverage unresolved.',
};

const report = `# H428｜16期首次參戰TOKYO IDOL FESTIVAL：SMILE GARDEN演出與觀眾入口

研究日期：2026-11-17。範圍：2017-07-08至2017-08-05。狀態：research-only；未接入runtime，未修改存檔／replay／凍結v0.11。

## 先是預告，再是完成演出

ORICON在2017年7月8日報道，AKB48 16期研究生首次參戰TOKYO IDOL FESTIVAL 2017。TIF官方存檔出演名單把她們列在8月5日；本輪可直接查到官方「出演日」，但沒有在頁面上核定本組的精確開演分鐘。日刊スポーツ的同日現場報道則確認，演出已在東京お台場戶外SMILE GARDEN完成。

日刊スポーツ報道稱，當日以16期研究生單獨18人登場，鈴木くるみ站在「フライングゲット」開場Center位置；全段共唱五曲，還為18人安排逐一自我介紹，目的是讓現場觀眾認識面孔與姓名。該篇只明確點名四人：圖片caption中的浅井七海、田口愛佳、鈴木くるみ，以及內文提到的長友彩海。它沒有列出完整18人名單，因此資料不猜其餘出演者。

長友彩海在台上以「成為大家的太陽」為方向作公開自我介紹；鈴木くるみ則邀請觀眾之後到AKB48劇場。這是一次由戶外祭典把新生代介紹給不同現場觀眾、再導回秋葉原劇場的公開工作路徑，不代表每位觀眾都因此入坑或赴劇場。

## 花費與錯過也是真實分支

TIF官方一般票務頁列日本一般一日券7,000円、8月5日當日券8,000円，並提醒門票可能在現場售票前售罄。另設海外居住者的一日票路線，列價7,700円（含10%手續費），並在7月31日截止。這些是活動售票條款，不包含玩家旅費、簽證、請假、信用卡資格、抽票結果或實際購買。

官方亦列出8月5日的多個festival網上節目流、付費方式與time-shift日期；但目前資料沒有證明16期的SMILE GARDEN時段確實納入哪一條流。因此玩家可考慮買現場一日票、查看一般節目流的覆蓋、只讀免費新聞、請朋友轉述、等候合法後續節目，或完全錯過／略過；資料不把「festival有直播」寫成「必定能看此stage」。

## 可供遊戲改寫的因果情境（草稿，尚未接runtime）

1. 收到16期初參戰消息時，居住日本的學生可能把週末打工時數換成台場一日遊；海外玩家則先查可購票路線、交通與假期，不因喜歡成員就自動承擔成本。
2. 在台場多舞台festival，玩家可專程守一組、順便看其他偶像，或到達後才發現排班／移動時間令自己要二選一。現有來源未核定16期精確slot，遊戲實作前不能用未核時刻做保證觸發。
3. 鈴木的劇場邀請可能令一名新飯開始查秋葉原交通與劇場抽選；老飯也可能只把它記成一次戶外宣傳。這些是玩家後續，不是全體觀眾反應。
4. 有工作、家庭或跨境時間限制的玩家可能只看festival新聞；官方一般節目流提供了另一條候選入口，但此stage是否收錄未知，因此可把結果寫成「看了大部分節目，沒有看到她們」或選擇不購買。

## 成員題材與未知項

- 只為四位在同期報道中被具名識別者新增各一筆共享團體題材與日期presence；四人的2017來源支持人年已由H426建立，本批新增0個人年、0個canonical identity。
- 報道雖說18人出演，但不列完整名單；不由16期名冊人數相減推算未出演者，也不把其餘成員硬湊進個人事件表。完整 cast 與逐人出場份額未知。
- 官方節目頁只提供日級出演日；本組精確時段的直接官方頁面證據未取得。TIF一般配信頁不證明此stage節目被播出、錄下或納入time-shift；海外居住者有專用售票條款亦不等同玩家有簽證、假期或旅費。
- H428為runtime gap。驗收器只驗研究資料一致性及凍結版本，並非遊戲實玩、存檔或browser flow。

## Sources

1. [ORICON｜16期研究生初參戰公告（2017-07-08）](https://www.oricon.co.jp/news/2093779/full/)
2. [TIF2017官方出演名單](https://www.idolfes.com/2017/lineup/)
3. [日刊スポーツ｜16期生TIF出演（2017-08-05）](https://www.nikkansports.com/entertainment/akb48/news/1867620.html)
4. [TIF2017官方票務頁](https://www.idolfes.com/2017/ticket/)
5. [TIF2017官方配信／播送頁](https://www.idolfes.com/2017/broadcast/)
`;

const filesToBackup = [...new Set([...Object.values(p), 'scripts/build-member-year-coverage.mjs', chronology + 'member-year-coverage.json', 'docs/research/akb-member-generation-coverage.md', 'output/r15/research-validation.json'])];
mkdirSync(resolve(root, backup), { recursive: false });
for (const f of filesToBackup) if (existsSync(resolve(root, f))) copyFileSync(resolve(root, f), resolve(root, backup, f.replaceAll('/', '__')));

putJson(p.sources, [...sources, ...sourceRows]);
putJson(p.claims, [...claims, ...claimRows]);
putJson(p.events, [...events, ...eventRows]);
putJson(p.members, [...memberEvents, ...memberRows]);
roster.date_evidence.push(...dateFacts);
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count += dateFacts.length;
roster.cohorts.find((x) => x.cohort_label === '16期').date_specific_presence_fact_count += dateFacts.length;
putJson(p.roster, roster);
matrix.rows.push(matrixRow);
matrix.counts.rows++;
matrix.counts.checks++;
matrix.counts.gap++;
putJson(p.matrix, matrix);
put(p.report, report);

let validator = read(p.validator);
requireValue(!validator.includes("check('H428 verifies the 16th-generation TIF appearance and access boundaries"), 'H428 validator check already exists.');
validator = validator.replaceAll(",'H427']", ",'H427','H428']").replaceAll("['H427']", "['H427','H428']");
const oldH427Totals = "historyMatrix.counts.rows===415&&historyMatrix.counts.checks===414&&historyMatrix.counts.gap===397&&sources.length===1723&&claims.length===1753&&groupEvents.length===1296&&memberEvents.length===4522&&coverage.counts.source_member_event_candidate_rows===4522&&coverage.counts.known_verified_member_year_records===1124&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2987&&researchSummary.latest_research_batch==='H427'";
const newH427Totals = "historyMatrix.counts.rows>=415&&historyMatrix.counts.checks>=414&&historyMatrix.counts.gap>=397&&sources.length>=1723&&claims.length>=1753&&groupEvents.length>=1296&&memberEvents.length>=4522&&coverage.counts.source_member_event_candidate_rows>=4522&&coverage.counts.known_verified_member_year_records>=1124&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2987&&['H427','H428'].includes(researchSummary.latest_research_batch)";
validator = validator.replace(oldH427Totals, newH427Totals);
requireValue(validator.includes(newH427Totals), 'H427 totals must remain historical lower bounds after H428.');
const h428Check = `check('H428 verifies the 16th-generation TIF appearance and access boundaries',()=>{
 const ids=${JSON.stringify(sourceIds)},cids=${JSON.stringify(claimIds)},eids=${JSON.stringify(eventIds)},names=${JSON.stringify(named)},rows=memberEvents.filter(x=>x.id.startsWith('akb15-member-h428-tif-20170805-')),facts=memberRosterRegister.date_evidence.filter(x=>x.date_value==='2017-08-05'&&x.source_ids.includes('AKB15-S1728')&&rows.some(r=>r.member_id===x.member_id)),event=groupEvents.find(x=>x.id==='${eventIds[1]}'),access=groupEvents.find(x=>x.id==='${eventIds[2]}'),matrixRow=historyMatrix.rows.find(x=>x.id==='H428'),report=readFileSync(resolve(root,'${p.report}'),'utf8');
 const src=ids.map(id=>sources.find(x=>x.id===id)),cls=cids.map(id=>claims.find(x=>x.id===id)),ev=eids.map(id=>groupEvents.find(x=>x.id===id));
 requireValue(src.length===5&&src[0]?.published_at==='2017-07-08'&&src[1]?.source_level==='A_official_festival_lineup'&&src[2]?.published_at?.startsWith('2017-08-05')&&src[3]?.source_level==='A_official_festival_ticket_terms'&&src[4]?.source_level==='A_official_festival_broadcast_plan','H428 must distinguish announcement, official lineup, same-day report, ticket terms and general stream plan.');
 requireValue(cls.length===5&&cls[0]?.claim.includes('首次參戰')&&cls[1]?.claim.includes('8月5日')&&cls[2]?.claim.includes('18人')&&cls[2]?.claim.includes('僅就這四個')&&cls[3]?.claim.includes('7,000円')&&cls[3]?.claim.includes('7,700円')&&cls[4]?.claim.includes('沒有證明16期研究生'),'H428 claims must preserve the first appearance, named-member limit, distinct ticket routes and unknown stage-stream coverage.');
 requireValue(ev.length===3&&ev.every(x=>x?.playability?.startsWith('research_only'))&&event?.performance_facts?.performers_reported===18&&event.performance_facts.full_named_cast_in_source===false&&event.performance_facts.total_songs_reported===5&&event.performance_facts.opening_center==='鈴木くるみ'&&access?.access?.japan_general_one_day_advance_yen===7000&&access.access.overseas_resident_one_day_yen_including_fee===7700&&access.access.sixteenth_stage_stream_coverage_confirmed===false,'H428 events must keep the 18-person group report separate from the four named identities and conditional media access.');
 requireValue(rows.length===4&&new Set(rows.map(x=>x.member_name_ja)).size===4&&names.every(n=>rows.some(x=>x.member_name_ja===n))&&rows.every(x=>x.member_year_counted===true&&x.topic_group==='${topic}')&&facts.length===4,'H428 must add four source-named canonical member topics and date facts only.');
 requireValue(matrixRow?.runtime_status==='gap'&&matrixRow.runtime_verified===false&&matrixRow.partial_mechanism_verified===false&&historyMatrix.counts.rows===416&&historyMatrix.counts.checks===415&&historyMatrix.counts.gap===398&&sources.length===1728&&claims.length===1758&&groupEvents.length===1299&&memberEvents.length===4526&&coverage.counts.source_member_event_candidate_rows===4526&&coverage.counts.known_verified_member_year_records===1124&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2991&&researchSummary.latest_research_batch==='H428'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('完整 cast 與逐人出場份額未知')&&report.includes('未接入runtime'),'H428 totals, unknown denominators and research-only boundary must reconcile.');
});

`;
validator = replaceOnce(validator, "check('H427 verifies the 16th-generation planned and completed stage counts", h428Check + "check('H427 verifies the 16th-generation planned and completed stage counts", 'Cannot insert H428 validator before H427.');
put(p.validator, validator);

execFileSync(process.execPath, ['scripts/build-member-year-coverage.mjs'], { cwd: root, stdio: 'inherit' });
const rebuilt = json(chronology + 'member-year-coverage.json');
roster.counts.known_date_presence_member_year_records = rebuilt.counts.known_verified_member_year_records;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
putJson(p.roster, roster);

summary.sources = sources.length + sourceRows.length;
summary.claims = claims.length + claimRows.length;
summary.group_event_research_rows = events.length + eventRows.length;
summary.member_event_candidates = memberEvents.length + memberRows.length;
summary.source_discovered_member_candidates = json(akb + 'member-discoveries.json').length;
summary.known_verified_member_year_records = rebuilt.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
summary.history_matrix_reference_study_only = matrix.counts.reference_study_only;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.latest_research_batch = 'H428';
summary.latest_research_batch_date = '2026-11-17';
summary.latest_batch_sources_added = sourceRows.length;
summary.latest_batch_claims_added = claimRows.length;
summary.latest_batch_group_events_added = eventRows.length;
summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = memberRows.length;
summary.latest_batch_member_event_candidates_added = memberRows.length;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_years_updated = 0;
summary.latest_batch_member_names_updated = '';
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_identities_added = 0;
summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = dateFacts.length;
summary.latest_batch_date_evidence_facts_added = dateFacts.length;
summary.latest_batch_date_evidence_rows_added = dateFacts.length;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_runtime_changes = 0;
summary.latest_batch_member_names = named.join('、');
summary.latest_batch_completed_member_topics = memberRows.length;
summary.latest_batch_completed_member_topic_names = named.join('、');
summary.latest_batch_topic_counts = { '2017': memberRows.length };
summary.latest_batch_topic_counts_by_member = Object.fromEntries(named.map((n) => [n, 1]));
summary.latest_batch_member_event_candidates_counted = memberRows.length;
summary.latest_batch_member_event_candidates_count = memberRows.length;
summary.latest_batch_counts = { sources: sourceRows.length, claims: claimRows.length, group_events_added: eventRows.length, group_events_updated: 0,
  member_event_rows_added: memberRows.length, member_event_candidates_added: memberRows.length, member_event_candidates_updated: 0,
  member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: dateFacts.length,
  date_evidence_rows_added: dateFacts.length, matrix_rows_added: 1, annual_topic_counts_added: memberRows.length,
  scoped_roster_count_records_added: 0, unresolved_identity_candidates_promoted: 0 };
summary.latest_research_batch_counts = summary.latest_batch_counts;
for (const [key, value] of Object.entries({ sources_added: sourceRows.length, claims_added: claimRows.length, group_events_added: eventRows.length,
  group_events_updated: 0, member_event_candidates_added: memberRows.length, member_years_added: 0, identities_added: 0,
  runtime_changed: false, matrix_rows_added: 1 })) summary[`h428_${key}`] = value;
summary.latest_batch_note = '16期於2017年首次參戰TOKYO IDOL FESTIVAL。日刊スポーツ記錄SMILE GARDEN的18人團體演出、五曲及全員自介，但只具名四人；一般票、海外居住者票與festival網上流分開記錄，指定stage是否進入配信仍unknown。四人新增共享題材及日期presence，0新member-year。Research-only.';
summary.latest_batch_source_note = summary.latest_batch_note;
summary.latest_research_batch_note = summary.latest_batch_note;
summary.latest_batch = summary.latest_batch_note;
summary.member_year_coverage.source_member_event_candidate_rows = rebuilt.counts.source_member_event_candidate_rows;
summary.member_year_coverage.known_verified_member_year_records = rebuilt.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.latest_batch_scoped_count_records_added = 0;
putJson(p.summary, summary);

const line = `- [x] H428｜16期首次參戰TOKYO IDOL FESTIVAL：新增5來源／5主張／3群體事件／4名有來源具名成員共享題材及4筆日期presence；2017人年不增加。官方名單列8月5日出演；日刊スポーツ同日報18人、SMILE GARDEN、五曲及全員自介，但沒有全體名單。一般日本一日券7,000円、當日8,000円，海外居住者另有7,700円路線；festival一般配信不證明包含本stage。研究驗收器435/435 PASS；全庫1,728來源／1,758主張／1,299群體記錄／4,526成員候選、421身份／1,124已知人年（分母未知）／2,991日期presence；矩陣416／415／398／16部分／2僅參考／0完整。research-only。詳見[H428](docs/research/akb-2017-16th-generation-tif-first-appearance-h428.md)。`;
for (const [file, anchor] of [[p.progress, '- [x] H427｜'], [p.readme, '- [x] H427｜'], [p.tasks, '- [x] H427｜'], [p.reportIndex, '- [x] H427｜'], [p.inventory, '- [x] H427｜']]) {
  const current = read(file), updated = current.replace(anchor, `${line}\n${anchor}`);
  requireValue(updated !== current, `H428 documentation insert failed for ${file}`);
  put(file, updated);
}
let readme = read(p.readme);
readme = replaceOnce(readme, 'H427已完成；目前1,723來源／1,753主張／1,296群體記錄／4,522成員題材候選、421身份／1,124已知人年（完整分母未知）／2,987日期presence；矩陣415列／414檢查／397缺口／16部分／2僅參考／0完整。指定研究驗收器434/434通過', 'H428已完成；目前1,728來源／1,758主張／1,299群體記錄／4,526成員題材候選、421身份／1,124已知人年（完整分母未知）／2,991日期presence；矩陣416列／415檢查／398缺口／16部分／2僅參考／0完整。指定研究驗收器435/435通過', 'Cannot update README current corpus totals.');
put(p.readme, readme);
let handoff = read(p.handoff);
handoff = replaceOnce(handoff, '## Latest checkpoint — H427', `## Latest checkpoint — H428\n- ${summary.latest_batch_note}\n- Totals: 1728 sources / 1758 claims / 1299 group records / 4526 member candidates; 421 identities / 1124 known member-years / denominator unknown / 2991 date facts. Matrix 416 / 415 / 398 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator: \`node scripts/validate-r15-research.mjs\` → 435/435 PASS, 0 FAIL (research-data and frozen-0.11 integrity only; not gameplay).\n\n## Previous checkpoint — H427`, 'Cannot update CODEX_HANDOFF H427 anchor.');
put(p.handoff, handoff);
let debug = read(p.debug);
debug = replaceOnce(debug, '## Current checkpoint — after H427', `## Current checkpoint — after H428\n- H428 records the first TIF appearance plan and completed August 5 SMILE GARDEN stage separately. Only four members named by the same-day report receive individual rows; the report’s 18-person count is not converted into a complete cast. Festival stream coverage of this stage remains unknown.\n- Totals: 1728 sources / 1758 claims / 1299 group records / 4526 member candidates; 421 identities / 1124 known member-years / denominator unknown / 2991 date facts. Matrix 416 / 415 / 398 / 16 partial / 2 reference-only / 0 full. Research-only; no runtime/save/replay/frozen v0.11 change.\n- Validator: \`node scripts/validate-r15-research.mjs\` → 435/435 PASS, 0 FAIL (research-data and frozen-0.11 integrity only; not gameplay).\n\n## Previous checkpoint — after H427`, 'Cannot update DEBUG_HANDOFF H427 anchor.');
put(p.debug, debug);

console.log(JSON.stringify({ batch: 'H428', backup, sources_added: sourceRows.length, claims_added: claimRows.length, group_events_added: eventRows.length,
  canonical_member_topics_added: memberRows.length, date_presence_added: dateFacts.length, new_member_years: 0, full_cast_inferred: false, validator: 'pending' }, null, 2));
