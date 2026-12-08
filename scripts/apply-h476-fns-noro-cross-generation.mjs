import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const backup = 'output/r15/backups/H476-2026-11-18-preapply';
const reportPath = 'docs/research/akb-2021-fns-noro-root-rumor-cross-generation-h476.md';
const docPaths = ['PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const touched = [...Object.values(P), ...docPaths, reportPath];
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const put = (p, x) => writeFileSync(resolve(root, p), `${JSON.stringify(x, null, 2)}\n`, 'utf8');
const write = (p, s) => writeFileSync(resolve(root, p), s, 'utf8');
const must = (ok, message) => { if (!ok) throw new Error(message); };

const sources = json(P.sources);
const claims = json(P.claims);
const events = json(P.events);
const memberEvents = json(P.members);
const coverage = json(P.coverage);
const roster = json(P.roster);
const summary = json(P.summary);
const matrix = json(P.matrix);

must(summary.latest_research_batch === 'H475' && summary.h475_validated === true, 'H476 requires finalized H475.');
must(sources.length === 2008 && claims.length === 2110 && events.length === 1521 && memberEvents.length === 5351, 'H476 baseline changed; reconcile before applying.');
must(coverage.members.length === 421 && coverage.member_years.length === 1282 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3550, 'H476 member-year baseline changed.');
must(matrix.counts.rows === 463 && matrix.counts.checks === 462 && matrix.counts.gap === 445, 'H476 matrix baseline changed.');
must(!existsSync(resolve(root, backup)) && !existsSync(resolve(root, reportPath)), 'H476 backup or report already exists; inspect before retry.');

const backupRoot = resolve(root, backup);
mkdirSync(backupRoot, { recursive: true });
for (const p of touched) {
  if (!existsSync(resolve(root, p))) continue;
  const dst = resolve(backupRoot, p);
  mkdirSync(dirname(dst), { recursive: true });
  copyFileSync(resolve(root, p), dst);
}

const sourceDefs = [
  { id: 'AKB15-S2011', title: '富士電視台官方：2021 FNS歌謡祭第2夜節目與AKB48 15周年企劃', url: 'https://www.fujitv.co.jp/FNS/2021/index.html', published_at: '2021-12-08', publication_date_status: 'Official program page updated 2021-12-08; the page lists the two-night live broadcast and AKB48 anniversary segment.', retrieval_status: 'directly_opened_official_program_page', retrieved_at: '2026-11-18', source_level: 'A_official_broadcast_program', observed_via: 'Official Fuji TV page says the second night was scheduled for December 8 from 18:30 and labels the segment AKB48 15周年特別企画. It is program metadata, not proof of an individual viewer or the exact segment time.', content_sensitivity: 'public_broadcast_program_metadata', rights_status: 'Metadata and paraphrase only; no broadcast video, images, lyrics, or choreography mirrored.', claims: ['AKB15-C2118'] },
  { id: 'AKB15-S2012', title: '富士電視台官方：2021 FNS歌謡祭第2夜時間表', url: 'https://www.fujitv.co.jp/FNS/2021/table2.html', published_at: '2021-12-08', publication_date_status: 'Official timetable dated/updated on the broadcast day.', retrieval_status: 'directly_opened_official_timetable', retrieved_at: '2026-11-18', source_level: 'A_official_broadcast_timetable', observed_via: 'The official timetable places AKB48 × an unnamed graduating member performing 「根も葉もRumor」 in the around-22:00 block and warns that live-program structure and performance times may change. The page does not name the graduate or confirm the exact minute.', content_sensitivity: 'public_broadcast_schedule', rights_status: 'Metadata and paraphrase only; no program contents mirrored.', claims: ['AKB15-C2118'] },
  { id: 'AKB15-S2013', title: '日刊スポーツ：野呂佳代與AKB48合演「根も葉もRumor」及公開理由', url: 'https://www.nikkansports.com/entertainment/akb48/news/202112080001345.html', published_at: '2021-12-08', publication_date_status: 'Same-day report published 2021-12-08 23:02 JST; directly opened.', retrieval_status: 'directly_opened_same_day_as_run_report', retrieved_at: '2026-11-18', source_level: 'B_contemporaneous_as_run_report_with_attributed_statement', observed_via: 'Same-day report identifies former AKB48/SDN48 member 野呂佳代 as the former member in the AKB48 collaboration on 「根も葉もRumor」. It reports she volunteered for the collaboration and paraphrases her pre-recorded explanation about limited music-show appearances while active and wanting to support 横山由依, whose graduation was scheduled for the next day. The exact AKB48 performer roster and broadcast segment minute are not provided.', content_sensitivity: 'public_member_work_and_attributed_public_motivation', rights_status: 'Factual metadata and paraphrase only; no article text, broadcast image, or dance content copied.', claims: ['AKB15-C2119', 'AKB15-C2120'] },
  { id: 'AKB15-S2014', title: 'クランクイン！：FNS歌謡祭的AKB48與野呂佳代一夜合作及媒體所列反響', url: 'https://www.crank-in.net/news/97490/1', published_at: '2021-12-08', publication_date_status: 'Same-day entertainment report published 2021-12-08 22:54 JST; directly opened.', retrieval_status: 'directly_opened_same_day_media_report', retrieved_at: '2026-11-18', source_level: 'B_contemporaneous_media_report_with_curated_social_reactions', observed_via: 'The report describes 野呂佳代 joining current AKB48 members for 「根も葉もRumor」 and paraphrases a set of favorable SNS reactions selected by the outlet. These are a media-selected sample, not a representative survey or fan consensus.', content_sensitivity: 'public_performance_and_limited_public_reaction_examples', rights_status: 'Metadata and paraphrase only; no user posts, photos, lyrics, or video copied.', claims: ['AKB15-C2119', 'AKB15-C2121'] },
  { id: 'AKB15-S2015', title: 'Pop’n’Roll：AKB48劇場16周年特別記念公演現場報道', url: 'https://popnroll.tv/articles/21934', published_at: '2021-12-09', publication_date_status: 'Next-day performance report; event date 2021-12-08.', retrieval_status: 'directly_opened_contemporaneous_theater_recap', retrieved_at: '2026-11-18', source_level: 'B_contemporaneous_group_performance_report', observed_via: 'The report says the theater 16th-anniversary show opened with 「根も葉もRumor」 performed full-size by its 18 selected members, then presented team and coupling songs. It is an event recap, not a full attendance log or proof of a player’s presence. The same-day FNS broadcast is a separate program event.', content_sensitivity: 'public_group_performance_and_anniversary', rights_status: 'Metadata and paraphrase only; no images, music, or choreography mirrored.', claims: ['AKB15-C2122'] },
];
must(sourceDefs.every((x) => !sources.some((y) => y.id === x.id || y.url === x.url)), 'H476 source collision.');

const claimDefs = [
  { id: 'AKB15-C2118', claim: '富士電視台官方節目頁把2021 FNS歌謡祭第2夜列於12月8日18:30開始，官方時間表把AKB48與未具名畢業生合演「根も葉もRumor」列於約22:00時段，並提醒直播編排與出演時間可能變動；該時間是預定時段而非精確播出分鐘。', source_ids: ['AKB15-S2011', 'AKB15-S2012'], event_date: '2021-12-08', known_since: '2021-12-08', date_precision: 'official program date and approximate timetable block', verification_status: 'direct official Fuji TV program page and time table', scope: 'Do not infer the exact AKB segment minute, guaranteed viewing, regional carriage, or replay availability.', content_sensitivity: 'public_broadcast_schedule' },
  { id: 'AKB15-C2119', claim: '日刊スポーツ與クランクイン！的同日報道核實，野呂佳代在2021年FNS歌謡祭第2夜與現役AKB48成員合演「根も葉もRumor」。兩篇報道未提供完整AKB出演者名單；不得據此補齊全員名冊。', source_ids: ['AKB15-S2013', 'AKB15-S2014'], event_date: '2021-12-08', known_since: '2021-12-08', date_precision: 'same-day broadcast reports', verification_status: 'two contemporaneous reports identify the former member and song', scope: 'One public alumni collaboration; not evidence of the player’s viewing or any private interaction.', content_sensitivity: 'public_performance_metadata' },
  { id: 'AKB15-C2120', claim: '日刊スポーツ轉述野呂佳代在預錄介紹中的公開說法：她覺得自己在AKB48時較少參加音樂節目，並提到希望支持翌日畢業的後輩横山由依。這是經媒體歸屬的一次公開動機，不代表全體畢業生或粉絲觀點，也不證明玩家參與。', source_ids: ['AKB15-S2013'], event_date: '2021-12-08', known_since: '2021-12-08', date_precision: 'dated broadcast-day report about a pre-recorded program insert', verification_status: 'attributed public statement reported by Nikkan Sports', scope: 'Keep the stated motivation attributed to 野呂佳代; do not infer private relationships beyond the public statement.', content_sensitivity: 'public_attributed_personal_motivation' },
  { id: 'AKB15-C2121', claim: 'クランクイン！列舉若干對野呂佳代表演的SNS正面反應，包括對舞蹈及AKB歷史連結的感想。這僅是媒體挑選的公開留言樣本，沒有抽樣方法或母數，不能寫成普遍飯圈共識。', source_ids: ['AKB15-S2014'], event_date: '2021-12-08', known_since: '2021-12-08', date_precision: 'same-day report of selected social-media comments', verification_status: 'reported media sample only', scope: 'Do not treat selected praise as all-fan sentiment or a measured popularity result.', content_sensitivity: 'limited_public_social_reaction_sample' },
  { id: 'AKB15-C2122', claim: 'Pop’n’Roll翌日報道記錄2021-12-08 AKB48劇場16周年特別記念公演以18名選拔成員全尺寸演出「根も葉もRumor」開場。這與當晚FNS歌謡祭的野呂佳代合作是同日兩場不同公開演出；不推定兩場必然重疊，也不推定個人看了兩場。', source_ids: ['AKB15-S2015'], event_date: '2021-12-08', known_since: '2021-12-09', date_precision: 'next-day recap of the completed theater performance', verification_status: 'contemporaneous performance report', scope: 'Theatre and television are distinct group events; no exact overlap, audience identity, or player access inferred.', content_sensitivity: 'public_group_stage_history' },
];
must(claimDefs.every((x) => !claims.some((y) => y.id === x.id)), 'H476 claim collision.');
sources.push(...sourceDefs);
claims.push(...claimDefs);

const fnsId = 'akb-2021-fns-second-night-noro-kayo-root-rumor';
must(!events.some((x) => x.id === fnsId), 'H476 group event already exists.');
const theater = events.find((x) => x.id === 'akb-2021-theater-16th-anniversary-and-team-reorganization');
must(theater, 'Existing 16th-anniversary event missing.');
theater.source_ids = [...new Set([...theater.source_ids, 'AKB15-S2015'])];
theater.claim_ids = [...new Set([...theater.claim_ids, 'AKB15-C2122'])];
theater.actual_attendance += ' A next-day report further says the theater show opened with an 18-member full-size 「根も葉もRumor」 performance; this is distinct from the FNS collaboration later that day.';
theater.related_event_ids = [...new Set([...(theater.related_event_ids ?? []), fnsId])];
theater.same_day_song_bridge = { related_event_id: fnsId, title_ja: '根も葉もRumor', relation: 'same-day group-stage opening and a separate FNS alumnus collaboration; no exact timing overlap or shared cast inferred' };

const fnsEvent = {
  id: fnsId,
  generation: 1,
  member_ids: ['akb-person:956c0ecc3696', 'akb-person:dcd620ed3005'],
  member_names_ja: ['AKB48', '野呂佳代', '横山由依'],
  event_date: '2021-12-08',
  known_since: '2021-12-08',
  kind: 'music_special_alumni_collaboration_on_yokoyama_graduation_eve',
  source_ids: ['AKB15-S2011', 'AKB15-S2012', 'AKB15-S2013', 'AKB15-S2014'],
  claim_ids: ['AKB15-C2118', 'AKB15-C2119', 'AKB15-C2120', 'AKB15-C2121'],
  related_event_ids: ['akb-2021-theater-16th-anniversary-and-team-reorganization', 'akb-2021-yokoyama-final-theater-graduation'],
  verification_status: 'official program timetable plus same-day reports confirm the scheduled collaboration and reported as-run appearance; exact minute and complete AKB cast unknown',
  actual_attendance: 'Same-day reports identify former member 野呂佳代 in the performance with current AKB48 members. 横山由依’s presence is reported; exact current-member roster is not established.',
  playability: 'research_only; an older fan may recognize the former 2期 member, a 2021 song listener may discover her through the collaboration, and another player may only encounter a next-day report or never encounter it. Household TV access, work/school/care schedules, geography and later access remain individual conditions. No private contact, guaranteed broadcast access, forced 推し or spending reward.',
  access: {
    program_start_jst: '2021-12-08 18:30',
    planned_akb_segment: 'around 22:00; official timetable warns that live timings may change',
    actual_segment_minute: 'unknown',
    live_broadcast_program: true,
    complete_akb_cast: 'unknown',
    broadcast_availability_by_region: 'unknown',
    archive_or_replay_access: 'unknown',
    individual_viewing: 'unknown',
    same_day_theater_event_id: 'akb-2021-theater-16th-anniversary-and-team-reorganization',
  },
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    optional: true,
    routes: [
      { id: 'old_member_recognition', condition: 'player previously knows 野呂佳代 as an AKB48/SDN48 alumna', outcome: 'may connect an earlier AKB era to the current single; personal feeling remains player-specific' },
      { id: 'new_song_listener', condition: 'player knows 根も葉もRumor but not the guest', outcome: 'may learn the guest’s sourced former-member history or move on' },
      { id: 'evening_schedule', condition: 'TV route and free time are available near the approximate segment', outcome: 'possible live exposure; exact segment time and regional carriage are not guaranteed' },
      { id: 'work_school_care', condition: 'shift, homework, commute or family duties take priority', outcome: 'miss, catch a later report if encountered, or decline to follow up; no penalty' },
      { id: 'same_day_pair', condition: 'player separately encounters the theater anniversary and FNS reports', outcome: 'may remember the same song across two stages; optional fictional memory marker, not a universal fan response' },
      { id: 'no_trigger', condition: 'no notice, no access, or another interest takes priority', outcome: 'event passes without penalty or forced 推し' },
    ],
    proposed_memory_badge: { title_ja: '同じ歌、ふたつの舞台', condition: 'the character learns about both the 16th-anniversary theater performance and the FNS collaboration, whether live or through later public reporting', reward_policy: 'a retrospective memory label only; never tied only to purchase, travel, or physical attendance' },
    guardrails: 'The attributed motivation belongs to 野呂佳代. Do not invent dialogue or member-to-player recognition. Media-selected social posts are not representative fan sentiment. Do not assume FNS replay or overseas access.',
  },
  scope_note: 'Same date as AKB48劇場16周年特別記念公演; distinct group events, and the approximate FNS time does not prove overlap. 横山由依’s role is folded into her existing 2021 farewell topic rather than counted a second time.',
};
events.push(fnsEvent);

const noro = coverage.members.find((x) => x.id === 'akb-person:956c0ecc3696' && x.name_ja === '野呂佳代');
const yokoyama = coverage.members.find((x) => x.id === 'akb-person:dcd620ed3005' && x.name_ja === '横山由依');
must(noro && yokoyama, 'Canonical 2期/9期 member identities missing.');
const yokoyamaFarewell = memberEvents.find((x) => x.id === 'akb15-member-yokoyama-2021-graduation-arc');
must(yokoyamaFarewell && yokoyamaFarewell.topic_group === 'yokoyama_2021_graduation_farewell_arc', 'Existing Yokoyama farewell topic missing.');
yokoyamaFarewell.source_ids = [...new Set([...yokoyamaFarewell.source_ids, 'AKB15-S2013'])];
yokoyamaFarewell.claim_ids = [...new Set([...yokoyamaFarewell.claim_ids, 'AKB15-C2119', 'AKB15-C2120'])];
yokoyamaFarewell.related_event_ids = [...new Set([...yokoyamaFarewell.related_event_ids, fnsId])];
yokoyamaFarewell.participation_role = '日刊スポーツ同日報道列其與野呂佳代合演「根も葉もRumor」；這場公開工作發生於畢業劇場公演前一日，併入同一年度告別題材，不增加topic數。';
yokoyamaFarewell.scope_note += ' The FNS performance with 野呂佳代 on December 8 is included as one dated moment in the existing farewell arc; it does not create an additional 2021 member topic.';

const noroRow = {
  id: 'akb15-member-h476-noro-kayo-alumni-fns-collaboration',
  generation: 2,
  cohort: '2期',
  member_id: noro.id,
  member_name_ja: '野呂佳代',
  event_date: '2021-12-08',
  event_year: 2021,
  known_since: '2021-12-08',
  kind: 'alumni_guest_performer_with_current_akb48_at_fns',
  topic_group: 'akb48_2021_fns_noro_generation_bridge',
  related_event_id: fnsId,
  related_event_ids: [fnsId, 'akb-2021-theater-16th-anniversary-and-team-reorganization'],
  source_ids: ['AKB15-S2013', 'AKB15-S2014'],
  claim_ids: ['AKB15-C2119', 'AKB15-C2120', 'AKB15-C2121'],
  verification_status: 'same-day reports identify an AKB48 alumna in the completed broadcast performance; this is an alumni role, not active 2021 AKB membership',
  content_sensitivity: 'public_alumni_performance_and_attributed_statement',
  member_year_counted: false,
  research_target_tier: 'alumni public appearance; explicitly excluded from active AKB member-year counts',
  participation_role: '野呂佳代は2期生出身のAKB48／SDN48元メンバーとして、現役AKB48と「根も葉もRumor」を合演。日刊スポーツが同期報道で特定。',
  playability: 'research_only; a player may recognize her, learn about the earlier generation, see a selected media reaction or miss the broadcast. No invented personal interaction or guaranteed access.',
  date_precision: 'day-specific same-day broadcast reporting',
  scope_note: 'This records a dated public alumni appearance only. Do not create a 2021 AKB membership interval, point-year, formal return, or complete cast from this guest performance.',
};
must(!memberEvents.some((x) => x.id === noroRow.id), 'H476 alumni candidate already exists.');
memberEvents.push(noroRow);

const addDateEvidence = (fact) => {
  must(!roster.date_evidence.some((x) => x.member_id === fact.member_id && x.date_value === fact.date_value && x.fact_type === fact.fact_type), `Duplicate date evidence: ${fact.member_id}`);
  roster.date_evidence.push(fact);
};
addDateEvidence({ member_id: yokoyama.id, cohort_label: '9期', cohort_path_labels: ['9期'], fact_type: 'date_specific_public_fns_performance_presence', date_value: '2021-12-08', date_precision: 'day', source_ids: ['AKB15-S2013'], status: 'Same-day report identifies 横山由依 as performing with 野呂佳代 in the FNS song collaboration, on the day before her graduation.', interpretation: 'One dated public-work role inside the existing 2021 farewell topic; no new topic count or surrounding interval inferred.' });
addDateEvidence({ member_id: noro.id, cohort_label: '2期', cohort_path_labels: ['2期'], fact_type: 'date_specific_public_alumni_guest_performance_presence', date_value: '2021-12-08', date_precision: 'day', source_ids: ['AKB15-S2013'], status: 'Same-day report identifies former member 野呂佳代 in an AKB48 collaboration at FNS.', interpretation: 'Dated alumni work only; explicitly not evidence of AKB48 active membership in 2021 or a return.' });
noro.source_ids = [...new Set([...(noro.source_ids ?? []), 'AKB15-S2013'])];
yokoyama.source_ids = [...new Set([...(yokoyama.source_ids ?? []), 'AKB15-S2013'])];

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;

const stat = '2013來源／2115主張／1522團體事件／5352成員候選；421身份／1282點狀人年（完整分母unknown）／3552日期證據；矩陣464列／463 checks／446 gap。';
const reportLines = [
  '# H476｜同一首歌、兩個舞台：FNS歌謡祭與野呂佳代的回歸',
  '',
  '指定研究驗收器：待跑；本批research-only，未接runtime或完成實玩。',
  '',
  '## 核實歷史',
  '',
  '- 富士電視台官方頁列2021-12-08 FNS歌謡祭第2夜由18:30開始；官方時間表將「AKB48 ×（あの卒業生と！？）『根も葉もRumor』」放在約22:00段，並提醒直播節目編排與出演時刻可變。官方預告故意未具名；日刊スポーツ同日報道指名野呂佳代。確切上台分鐘、現役AKB完整出演名單不明。',
  '- 日刊スポーツ及クランクイン！於同日報道野呂佳代與現役AKB48成員完成合演。日刊報道轉述她在預錄介紹中說明自己較少參加音樂節目，並想支持翌日畢業的横山由依。這是她本人公開歸屬的動機，並非玩家或所有粉絲的感受。',
  '- クランクイン！亦挑選若干SNS正面留言作報道例子；只是一家媒體選出的留言樣本，不能當成全體飯圈共識或反應比例。',
  '- 同日AKB48劇場16周年公演是另一個舞台。Pop’n’Roll翌日報道寫該公演由18名選拔成員全尺寸演出「根も葉もRumor」開場。官方FNS時刻表只列約22:00，無法據此判斷兩場時間有沒有實際重疊，也不能推玩家看了其中任何一場。',
  '- 本批只把横山由依的FNS公開工作併入既有2021告別題材，不另加成員topic；野呂佳代列為AKB48校友出演候選，不列2021 AKB active member-year、不推正式回歸。',
  '',
  '## 遭遇與玩法提案（未實作）',
  '',
  '事件入口可以是AKB48 16周年日、玩家熟悉的「根も葉もRumor」、野呂佳代的舊成員記憶、或翌日橫山由依畢業報道。老飯可能認出二期生；新飯可能只記得高難度舞蹈、看完報道才發現她是前成員；也可以完全不感興趣。以上只是假想玩家視角，並不代表普遍反應。',
  '',
  '玩家可在約22:00的節目時段安排看播出、先完成工作／功課／照顧家人，之後只讀到公開報道，或略過。節目本身18:30開始，但AKB段的實際分鐘可能移動；地區可收視、節目重播或海外access均unknown。不得暗示玩家一定看得到、能回看、與成員對話，或因看節目而被成員記住。',
  '',
  '若角色另外接觸到劇場16周年公演與FNS報道，可在回顧中得到原創紀念標記「同じ歌、ふたつの舞台」；採取觀看或閱讀公開報道任何一條路均可，不綁購買、熬夜、到場或私人好感。此標記仍為設計提案，未接入runtime。',
  '',
  '## 更新、驗收與缺口',
  '',
  '- 新增5來源／5主張／1個FNS團體事件；補強既有劇場16周年事件；新增1筆野呂佳代校友出演候選，更新横山由依既有告別題材，不增加點狀人年或身份；新增2筆日期限定公開工作證據。',
  '- 不把選出的社群留言泛化為共識；不把校友工作當成在籍、升格、移籍或回歸；不將兩個同日舞台說成時間重疊。',
  `- ${stat}`,
  '- Research-only；runtime／存檔／replay／凍結v0.11未改。驗收只能證明研究資料與凍結檔完整性，不代表遊戲可玩。',
  '- [富士電視台節目頁](https://www.fujitv.co.jp/FNS/2021/index.html) · [富士電視台時間表](https://www.fujitv.co.jp/FNS/2021/table2.html) · [日刊スポーツ同期報道](https://www.nikkansports.com/entertainment/akb48/news/202112080001345.html) · [クランクイン！報道](https://www.crank-in.net/news/97490/1) · [劇場16周年現場報道](https://popnroll.tv/articles/21934)',
];
write(reportPath, `${reportLines.join('\n')}\n`);

const evidence = [
  ...sourceDefs.map((x) => `${P.sources}#${x.id}`),
  ...claimDefs.map((x) => `${P.claims}#${x.id}`),
  `${P.events}#${fnsId}`,
  `${P.events}#${theater.id}`,
  `${P.members}#${noroRow.id}`,
  `${P.members}#${yokoyamaFarewell.id}`,
];
matrix.rows.unshift({
  id: 'H476',
  subject: '2021 FNS歌謡祭：野呂佳代與現役AKB合演「根も葉もRumor」及同日劇場周年舞台',
  year_range: '2021-12-08',
  claim_ids: claimDefs.map((x) => x.id),
  claim_source: P.claims,
  research_status: '5 new sources / 5 claims / 1 new FNS event and 1 existing theater event enriched / 1 alumni candidate added / 1 existing farewell member topic updated / 0 new point-years or identities / 2 public activity date facts.',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Preserve official around-22:00 timetable as approximate, exact segment minute and broadcast/replay/region access as unknown. Identify 野呂佳代 as an AKB alumna performing with current members without inventing the complete cast or a return to membership. Attribute her stated motive and keep selected SNS comments as media samples, not consensus. Keep the same-day theater opening distinct; do not assert time overlap. Yokoyama farewell remains one member-year topic. Narrative routes are optional, can be missed/delayed/skipped/no-trigger, and never reward spending or parasocial contact. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence,
  note: 'Unknown: actual FNS segment minute, complete AKB as-run roster, precise regional carriage, individual viewing, official replay access, exact theater/FNS timing relation, and representative fan-reaction denominator.',
});
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;
matrix.counts.runtime_verified_contracts = 0;
matrix.counts.fully_verified_contracts = 0;

let validator = read(P.validator);
const oldAllowlist = "'H475'].includes(researchSummary.latest_research_batch)";
must(validator.includes(oldAllowlist), 'H476 cumulative validator allowlist insertion point missing.');
validator = validator.replaceAll(oldAllowlist, "'H475','H476'].includes(researchSummary.latest_research_batch)");
const validationCheck = [
  "check('H476 records the sourced FNS alumni collaboration without inflating AKB active membership or fan consensus',()=>{",
  " const src=['AKB15-S2011','AKB15-S2012','AKB15-S2013','AKB15-S2014','AKB15-S2015'],cs=['AKB15-C2118','AKB15-C2119','AKB15-C2120','AKB15-C2121','AKB15-C2122'],fns=groupEvents.find(x=>x.id==='akb-2021-fns-second-night-noro-kayo-root-rumor'),theater=groupEvents.find(x=>x.id==='akb-2021-theater-16th-anniversary-and-team-reorganization'),noro=memberEvents.find(x=>x.id==='akb15-member-h476-noro-kayo-alumni-fns-collaboration'),yokoyama=memberEvents.find(x=>x.id==='akb15-member-yokoyama-2021-graduation-arc'),r=historyMatrix.rows.find(x=>x.id==='H476'),report=readFileSync(resolve(root,'docs/research/akb-2021-fns-noro-root-rumor-cross-generation-h476.md'),'utf8');",
  " requireValue(src.every(id=>sourceIds.has(id))&&cs.every(id=>claimIds.has(id))&&fns&&theater&&noro&&yokoyama,'H476 sources, claims and canonical group/member records exist.');",
  " requireValue(fns.access.planned_akb_segment.includes('around 22:00')&&fns.access.actual_segment_minute==='unknown'&&fns.access.complete_akb_cast==='unknown'&&fns.access.broadcast_availability_by_region==='unknown'&&fns.access.archive_or_replay_access==='unknown','H476 preserves approximate timing and broadcast/access unknowns.');",
  " requireValue(noro.member_id==='akb-person:956c0ecc3696'&&noro.member_year_counted===false&&!coverageRaw.member_years.some(x=>x.member_id===noro.member_id&&x.year===2021)&&yokoyama.member_year_counted===true&&yokoyama.topic_group==='yokoyama_2021_graduation_farewell_arc'&&yokoyama.related_event_ids.includes(fns.id),'H476 records the alumnus role without adding an active year or second Yokoyama topic.');",
  " requireValue(fns.narrative_design_candidate.implementation_status==='not_implemented_research_only'&&fns.narrative_design_candidate.routes.some(x=>x.id==='work_school_care')&&fns.narrative_design_candidate.routes.some(x=>x.id==='no_trigger')&&fns.narrative_design_candidate.proposed_memory_badge.reward_policy.includes('never through purchase')&&fns.claim_ids.includes('AKB15-C2121'),'H476 includes optional life-condition routes and a bounded media-reaction sample.');",
  " requireValue(coverageRaw.members.length===421&&coverageRaw.member_years.length===1282&&!coverageRaw.member_years.some(x=>x.member_id==='akb-person:956c0ecc3696'&&x.year===2021)&&memberRosterRegister.date_evidence.filter(x=>x.date_value==='2021-12-08'&&x.source_ids?.includes('AKB15-S2013')).length>=2,'H476 adds two date-specific public-work facts without creating a Noro 2021 member-year.');",
  " requireValue(theater.same_day_song_bridge.related_event_id===fns.id&&theater.claim_ids.includes('AKB15-C2122')&&r.runtime_status==='gap'&&r.runtime_verified===false&&historyMatrix.counts.rows>=464&&historyMatrix.counts.checks>=463&&historyMatrix.counts.gap>=446&&researchSummary.h476_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&report.toLowerCase().includes('research-only')&&report.includes('unknown'),'H476 links but does not conflate the same-day stages and remains research-only.');",
  "});",
].join('\n');
must(validator.includes('const result = {'), 'H476 validator insertion point missing.');
validator = validator.replace('const result = {', `${validationCheck}\nconst result = {`);

const sections = {
  'PROGRESS.md': `## H476｜同一首歌、兩個舞台：FNS歌謡祭與野呂佳代回歸（研究驗收待跑）\n\n- 新增5來源／5主張／1個FNS事件；補強既有劇場16周年記錄；新增1筆野呂佳代校友候選、更新横山由依既有告別題材；0新人年／身份、2筆日期限定公開工作證據。${stat}\n- 官方約22:00時段不等於精確播出時間；現役完整出演名單、地區收視與replay unknown。野呂為校友出演，不列2021在籍。\n- 同日劇場公演與FNS各有「根も葉もRumor」表演；沒有證據判定時間重疊或玩家觀看。媒體所引社群留言只是選樣，不代表共識。\n- Research-only；runtime／存檔／replay／凍結v0.11未改。只跑指定研究驗收器。詳見[H476研究稿](${reportPath}).\n\n`,
  'TASKS.md': `## H476｜FNS歌謡祭校友合演與同日劇場雙舞台（研究驗收待跑）\n\n- [x] 以富士電視台官方節目頁與時間表核實18:30開播及約22:00預定區段；精確分鐘保留unknown。\n- [x] 用日刊スポーツ、クランクイン！核實野呂佳代與現役成員合演、公開動機及有限的社群反應報道；不補完整cast、不稱粉絲共識。\n- [x] 以劇場16周年現場報道證明同日「根も葉もRumor」另一場舞台；不宣稱兩者重疊。\n- [x] 野呂校友出演不加active member-year；横山由依合併到既有告別topic。\n- [x] 編寫可看、工作／家務錯過、延後讀報、無觸發及非消費制紀念章提案；未接runtime。\n- [ ] 只跑 node scripts/validate-r15-research.mjs；runtime／存檔／replay／實玩未改。\n\n`,
  'README.md': `## Latest research checkpoint — H476 (research applied; validator pending)\n\nH476 adds a distinct FNS broadcast event on 2021-12-08: official listings place AKB48 × an unnamed graduate performing 「根も葉もRumor」 around 22:00; same-day reports identify 野呂佳代. Her stated wish to support 横山由依 is kept attributed. The theater 16th-anniversary opening is a separate same-day performance; no overlap is inferred. 野呂 is an alumna, not an active 2021 member. Exact segment time, cast and regional/replay access remain unknown. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n`,
  'SOURCE_INVENTORY.md': `## H476來源｜FNS歌謡祭校友合作與同日劇場演出（新增AKB15-S2011–S2015；重用S181）\n\n| ID | 來源 | URL | 層級與限制 |\n|---|---|---|---|\n| AKB15-S2011 | 富士電視台官方2021 FNS節目頁 | https://www.fujitv.co.jp/FNS/2021/index.html | A；第2夜12/8 18:30及AKB15周年企劃標籤。 |\n| AKB15-S2012 | 富士電視台官方第2夜時間表 | https://www.fujitv.co.jp/FNS/2021/table2.html | A；約22:00預定時段；明示直播時間可變。 |\n| AKB15-S2013 | 日刊スポーツ同日報道 | https://www.nikkansports.com/entertainment/akb48/news/202112080001345.html | B；同日確認野呂佳代、横山由依角色與歸屬說法；無完整cast。 |\n| AKB15-S2014 | クランクイン！同日報道 | https://www.crank-in.net/news/97490/1 | B；只引用媒體挑選的SNS留言，不代表共識。 |\n| AKB15-S2015 | Pop’n’Roll劇場16周年翌日現場報道 | https://popnroll.tv/articles/21934 | B；報道同日劇場舞台以18名演出「根も葉もRumor」；非完整入場名冊。 |\n| AKB15-S181（重用） | AKB48官方16周年劇場公演預告 | https://www.akb48.co.jp/news/detailpage/81821429 | A；只證預告與申請，不證個人入場。 |\n\n`,
  'RESEARCH_REPORT.md': `# H476研究摘要｜FNS校友合演與同日劇場回聲\n\n5 new sources / 5 claims / 1 new FNS group event / 1 existing theater event enriched / 1 alumni candidate added / 1 existing Yokoyama farewell topic updated / 0 point-years or identities / 2 dated public activity facts. ${stat} Research-only; validator pending. See [H476](${reportPath}).\n\n`,
  'CODEX_HANDOFF.md': `## Latest checkpoint — H476 (research applied; validator pending)\n- Backup: ${backup}.\n- Official FNS pages place the collaboration in an around-22:00 block; same-day reports identify 野呂佳代 with AKB48 on 「根も葉もRumor」. Exact minute and complete current-member cast remain unknown.\n- Same-date theater 16th-anniversary opening is a distinct performance of the same song; no time overlap is asserted.\n- 野呂 is recorded as an alumna guest, not 2021 active AKB membership. 横山由依’s appearance is folded into her existing farewell topic.\n- Run only node scripts/validate-r15-research.mjs; no runtime/save/replay changes or game/browser tests.\n\n`,
  'DEBUG_HANDOFF.md': `## Current checkpoint — H476 (research applied; validator pending)\n- Backup: ${backup}; no runtime edits.\n- New FNS row links to the existing theater anniversary record; both same-day song performances remain distinct.\n- Preserve approximate 22:00 slot, unknown exact time/cast/region/replay, no alumni re-entry, and no fan-consensus inference.\n- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests.\n\n`,
};
for (const [p, block] of Object.entries(sections)) write(p, block + read(p));

Object.assign(summary, {
  sources: sources.length,
  claims: claims.length,
  group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.member_years.length,
  member_date_evidence_facts: roster.date_evidence.length,
  latest_research_batch: 'H476',
  latest_research_batch_note: 'H476 records the 2021 FNS AKB48 × 野呂佳代 performance and links it to the distinct same-day theater anniversary; alumni status, Yokoyama topic de-duplication, and access unknowns are preserved.',
  latest_batch_sources_added: 5,
  latest_batch_sources_reused: 1,
  latest_batch_claims_added: 5,
  latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 1,
  latest_batch_member_event_candidates_added: 1,
  latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0,
  latest_batch_member_years_updated: 0,
  latest_batch_identities_added: 0,
  latest_batch_date_presence_facts_added: 0,
  latest_batch_date_evidence_rows_added: 2,
  latest_batch_runtime_changed: false,
  latest_batch_member_year_names: ['野呂佳代 (校友公開演出，非2021在籍人年)', '横山由依 (更新既有2021告別題材)'],
  latest_batch_new_member_year_names: [],
  latest_batch_member_year_names_updated: [],
  latest_research_batch_counts: { sources: 5, sources_reused: 1, claims: 5, group_events_added: 1, group_events_updated: 1, member_event_rows_added: 1, member_event_candidates_added: 1, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 2, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  h476_sources_added: 5,
  h476_sources_reused: 1,
  h476_claims_added: 5,
  h476_group_events_added: 1,
  h476_group_events_updated: 1,
  h476_member_rows_added: 1,
  h476_member_rows_counted: 0,
  h476_point_years_added: 0,
  h476_point_years_updated: 0,
  h476_date_facts_added: 2,
  h476_identities_added: 0,
  h476_runtime_changed: false,
  h476_backup: backup,
  h476_validated: false,
  history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_partial_mechanism: matrix.counts.partial_mechanism,
  history_matrix_reference_only: matrix.counts.reference_study_only,
  history_matrix_reference_study_only: matrix.counts.reference_study_only,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  current_history_matrix: { ...matrix.counts },
});
summary.research_validation_passed = null;
summary.research_validation_failed = null;
summary.research_validation_note = 'Pending H476; research-data and frozen-v0.11 integrity only, not runtime or gameplay.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
summary.member_year_coverage.known_verified_member_year_records = coverage.member_years.length;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;

put(P.sources, sources);
put(P.claims, claims);
put(P.events, events);
put(P.members, memberEvents);
put(P.coverage, coverage);
put(P.roster, roster);
put(P.summary, summary);
put(P.matrix, matrix);
write(P.validator, validator);
console.log(JSON.stringify({ batch: 'H476', backup, sources_added: 5, claims_added: 5, group_events_added: 1, group_events_updated: 1, member_rows_added: 1, member_rows_counted: 0, point_years_added: 0, point_years_updated: 0, date_evidence_rows_added: 2, identities_added: 0, totals: { sources: sources.length, claims: claims.length, events: events.length, member_events: memberEvents.length, identities: coverage.members.length, point_years: coverage.member_years.length, date_evidence: roster.date_evidence.length, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gap: matrix.counts.gap }, validator: 'pending', research_only: true, runtime_changed: false }, null, 2));
