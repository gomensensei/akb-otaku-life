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
  validation: 'output/r15/research-validation.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const backup = 'output/r15/backups/H477-2026-11-18-preapply';
const reportPath = 'docs/research/akb-2021-2022-17th-generation-audition-reveal-h477.md';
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
must(summary.latest_research_batch === 'H476' && summary.h476_validated === true, 'H477 requires finalized H476.');
must(sources.length === 2013 && claims.length === 2115 && events.length === 1522 && memberEvents.length === 5352, 'H477 baseline changed; reconcile before applying.');
must(coverage.members.length === 421 && coverage.member_years.length === 1282 && coverage.counts.verified_member_year_denominator === null && roster.date_evidence.length === 3552, 'H477 member-year/date-evidence baseline changed.');
must(matrix.counts.rows === 464 && matrix.counts.checks === 463 && matrix.counts.gap === 446, 'H477 matrix baseline changed.');
must(!existsSync(resolve(root, backup)) && !existsSync(resolve(root, reportPath)), 'H477 backup or report already exists; inspect before retry.');

const revealId = 'akb-2022-17th-theater-reveal-stream';
const reveal = events.find((x) => x.id === revealId);
must(reveal && reveal.member_names_ja.length === 11 && reveal.claim_ids.includes('AKB15-C188') && reveal.claim_ids.includes('AKB15-C190'), 'Existing 17期 reveal record missing or changed.');
const revealRows = memberEvents.filter((x) => x.topic_group === '17th_generation_public_introduction' && x.related_event_ids?.includes(revealId));
must(revealRows.length === 11 && revealRows.every((x) => x.member_year_counted === false), 'Expected the 11 existing non-counted reveal candidates; preserve the annual-topic sample.');

const backupRoot = resolve(root, backup);
mkdirSync(backupRoot, { recursive: true });
for (const p of touched) {
  if (!existsSync(resolve(root, p))) continue;
  const dst = resolve(backupRoot, p);
  mkdirSync(dirname(dst), { recursive: true });
  copyFileSync(resolve(root, p), dst);
}

const sourceDefs = [
  {
    id: 'AKB15-S2016', title: '48Times：AKB48劇場16周年公演公布17期生單獨徵選',
    url: 'https://48times.com/free/newsDetail/1440', published_at: '2021-12-08',
    publication_date_status: 'Same-day report dated 2021-12-08; directly opened.',
    retrieval_status: 'directly_opened_same_day_report', retrieved_at: '2026-11-18',
    source_level: 'B_contemporaneous_group_news_report',
    observed_via: '48Times reports that the 2021-12-08 AKB48 Theater 16th-anniversary performance announced a standalone 17期生 audition and that applications would start on December 15. Its "5 years 4 months" interval refers to a standalone AKB audition, not every Team 8, draft, or group-member intake. It reports post-show comments from 向井地美音 and new team captains; the reported remarks are attributed, not universal fan sentiment or official eligibility rules.',
    content_sensitivity: 'public_audition_announcement_and_attributed_member_comments',
    rights_status: 'Factual metadata and paraphrase only; no photos or article text copied.', claims: ['AKB15-C2123'],
  },
  {
    id: 'AKB15-S2017', title: 'ORICON：AKB48第17期研究生11人於劇場公開亮相',
    url: 'https://www.oricon.co.jp/news/2233494/full/', published_at: '2022-05-04',
    publication_date_status: 'Same-day report published 2022-05-04 17:30; directly opened.',
    retrieval_status: 'directly_opened_same_day_reveal_report', retrieved_at: '2026-11-18',
    source_level: 'B_contemporaneous_named_reveal_and_interview_report',
    observed_via: 'ORICON reports 11 named 17期研究生 were introduced at AKB48 Theater on May 4. It retrospectively gives the recruitment period as 2021-12-15 through 2022-02-07 and describes the screening as document, online, then third/final interview. It attributes public introduction remarks to the named cohort, including 佐藤綺星 describing theater performances as her reason for applying and saying she omitted her sister’s name, 橋本恵理子 describing long-standing AKB interest, and 山崎空 describing AKB as changing her life. The report establishes public statements at the event, not private facts or every applicant’s path.',
    content_sensitivity: 'public_member_profiles_and_attributed_statements',
    rights_status: 'Factual metadata and short paraphrases only; no photos, full article text, or video copied.',
    claims: ['AKB15-C2124', 'AKB15-C2125', 'AKB15-C2126'],
  },
  {
    id: 'AKB15-S2018', title: 'MANTANWEB：17期生お披露目取材會、募集期間與佐藤綺星公開說法',
    url: 'https://mantan-web.jp/article/20220504dog00m200016000c.html', published_at: '2022-05-04',
    publication_date_status: 'Same-day report published 2022-05-04 17:31; directly opened.',
    retrieval_status: 'directly_opened_same_day_reveal_report', retrieved_at: '2026-11-18',
    source_level: 'B_contemporaneous_named_reveal_and_interview_report',
    observed_via: 'MANTANWEB independently reports the May 4 theater introduction of all 11 17期 members and the 2021-12-15 to 2022-02-07 recruitment period. Its process wording says first through third screenings plus a final interview, which is not segmented identically to ORICON’s "third/final" phrasing; exact stage count and dated schedule stay unresolved. It independently attributes 佐藤綺星’s statement about withholding her older sister’s name during the audition. No applicant count, odds, full eligibility text, or individual player access is established.',
    content_sensitivity: 'public_member_profiles_and_attributed_statements',
    rights_status: 'Factual metadata and paraphrase only; no photographs or article text copied.',
    claims: ['AKB15-C2124', 'AKB15-C2125', 'AKB15-C2126'],
  },
  {
    id: 'AKB15-S2019', title: '日刊スポーツ：17期研究生11人亮相時的年齡與出生地資料',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/202205040000694.html', published_at: '2022-05-04',
    publication_date_status: 'Same-day reveal/profile report dated 2022-05-04 17:30; directly opened.',
    retrieval_status: 'directly_opened_same_day_profile_report', retrieved_at: '2026-11-18',
    source_level: 'B_contemporaneous_member_profile_report',
    observed_via: 'The report names the same 11 people and gives each a date of birth and prefecture of birth as profile details. The ages are a 2022 report-time snapshot; birth prefecture is not asserted to be current residence, audition location, or the only place a member lived. Some nicknames are outlet-reported profile material, not a universal fan name.',
    content_sensitivity: 'public_biographical_profile_metadata',
    rights_status: 'Only factual names, age/date/place metadata and paraphrase; no article images or text copied.',
    claims: ['AKB15-C2125', 'AKB15-C2127'],
  },
];
for (const s of sourceDefs) must(!sources.some((x) => x.id === s.id), `Duplicate source ${s.id}`);
sources.push(...sourceDefs);

const claimDefs = [
  {
    id: 'AKB15-C2123', claim: '48Times的2021-12-08同期報道記錄AKB48在劇場16周年特別記念公演公布第17期生徵選，報名預定於2021-12-15開始。報道所稱「單獨」徵選相隔5年4個月，範圍是AKB48單獨審查，不等於這段期間完全沒有Team 8、選秀或其他新成員路徑。',
    source_ids: ['AKB15-S2016'], event_date: '2021-12-08/2021-12-15', known_since: '2021-12-08',
    date_precision: 'same-day announcement with later stated application opening date',
    verification_status: 'contemporaneous media report; opening date attributed to report',
    scope: 'Announcement and application opening are distinct from selection, membership, and the 2022 public introduction. No player application or outcome inferred.',
    content_sensitivity: 'public_audition_announcement',
  },
  {
    id: 'AKB15-C2124', claim: 'ORICON及MANTANWEB均記錄第17期徵選期為2021-12-15至2022-02-07。ORICON將流程寫成書面、線上、第三／最終面談；MANTANWEB寫成第1至第3次審查及最終面試。兩篇報道的階段切分不完全相同，官方原始徵選頁目前回傳404；各階段確切日期、地點、申請總數及中選率保持unknown。',
    source_ids: ['AKB15-S2017', 'AKB15-S2018'], event_date: '2021-12-15/2022-02-07', known_since: '2022-05-04',
    date_precision: 'retrospective same-day profile reports of the application window',
    verification_status: 'two contemporaneous reveal reports agree on application window; screening-stage segmentation differs',
    scope: 'Do not use the unresolved stage segmentation as exact timed game gates or infer every candidate’s personal experience.',
    content_sensitivity: 'public_audition_process_metadata',
  },
  {
    id: 'AKB15-C2125', claim: '2022-05-04，AKB48劇場公開介紹11名第17期研究生：太田有紀、小濱心音、佐藤綺星、橋本恵理子、長谷川新奈、畠山希美、平田侑希、布袋百椛、正鋳真優、水島美結、山﨑空。官方已於2022-04-30公告17:00起由劇場直播；同期報道確認了亮相活動，個別玩家可否觀看及是否看過仍不明。',
    source_ids: ['AKB15-S188', 'AKB15-S2017', 'AKB15-S2018', 'AKB15-S2019'], event_date: '2022-04-30/2022-05-04', known_since: '2022-04-30',
    date_precision: 'official schedule announcement and same-day as-run coverage',
    verification_status: 'official scheduled stream plus three same-day reports naming the cohort and confirming public introduction',
    scope: 'Count one cohort introduction, not eleven group events. Do not infer a formal membership start date, complete archive access, territory eligibility or individual viewing.',
    content_sensitivity: 'public_cohort_introduction',
  },
  {
    id: 'AKB15-C2126', claim: '同期亮相報道中，佐藤綺星將劇場公演歸為自己報考AKB48的契機，並公開說她在面試時沒有提及姐姐佐藤妃星的名字；橋本恵理子回述自己自小喜歡AKB48，山﨑空則表示AKB48曾大幅改變她的人生。這些均是成員於公開採訪中的個人說法，並非玩家必然認同、所有17期共同經歷，亦不是私下對粉絲的回應。',
    source_ids: ['AKB15-S2017', 'AKB15-S2018'], event_date: '2022-05-04', known_since: '2022-05-04',
    date_precision: 'public statements reported at the introduction-day press event',
    verification_status: 'attributed statements in contemporaneous reporting; MANTAN separately corroborates the Airi/Sister detail',
    scope: 'Keep each statement attached to its named speaker; do not infer a private family conversation, universal member motivation or player relationship.',
    content_sensitivity: 'public_attributed_member_motivation',
  },
  {
    id: 'AKB15-C2127', claim: '日刊スポーツ在2022-05-04的17期報道列出11人的出生年月日與出生都道府縣；當時報道年齡介乎14至20歲，出生地分布於北海道、東京都、神奈川県、埼玉県、千葉県、大阪府及兵庫県。這只是該次報道的出生資料快照，不等於居住地、報考地或現時住所，也不代表所有地方都同樣容易接觸AKB。',
    source_ids: ['AKB15-S2019'], event_date: '2022-05-04', known_since: '2022-05-04',
    date_precision: 'age at contemporary report and stated birthplace prefecture',
    verification_status: 'same-day named profile metadata; scope limited to reported birthplace and age snapshot',
    scope: 'Do not convert profile birthplaces into travel, home-address, audition-venue or media-access claims.',
    content_sensitivity: 'public_biographical_profile_metadata',
  },
];
for (const c of claimDefs) must(!claims.some((x) => x.id === c.id), `Duplicate claim ${c.id}`);
claims.push(...claimDefs);

const announcementId = 'akb-2021-17th-generation-audition-announcement';
must(!events.some((x) => x.id === announcementId), 'H477 announcement event already exists.');
const announcementEvent = {
  id: announcementId, generation: 17, member_ids: [], member_names_ja: [],
  event_date: '2021-12-08/2021-12-15', known_since: '2021-12-08',
  title: '劇場16周年で第17期生オーディション発表、翌週受付開始',
  kind: 'standalone_akb_audition_announcement_and_application_open',
  source_ids: ['AKB15-S2016'], claim_ids: ['AKB15-C2123'],
  verification_status: 'same-day group-news report supports announcement and stated application opening; detailed official entry terms not recovered',
  actual_attendance: 'The audition announcement was reported at the anniversary performance. No applicant, player participation, acceptance or reveal is implied.',
  access: {
    announcement_date: '2021-12-08',
    application_open_date: '2021-12-15',
    application_close_date: '2022-02-07 (reported retrospectively; see linked selection-window record)',
    official_audition_page_status: 'https://www.akb48.co.jp/lp/audition17th/ returned 404 when checked 2026-11-18; archived original terms not verified',
    applicant_count: 'unknown', acceptance_rate: 'unknown', detailed_round_dates: 'unknown',
    eligibility_rules_used_as_runtime_gate: false,
  },
  playability: 'research_only; a player may hear the announcement from a same-day report, official group channel, school or fan discussion, or may never encounter it. Seeing the notice does not imply that the player is eligible, applies, passes, or joins AKB48.',
  scope_note: 'The reported five-years-four-months interval refers to a standalone AKB48 audition. It does not erase Team 8, draft or other routes in the intervening years. This event links to the later 17期 reveal but does not make the players or candidates the same people.',
  related_event_ids: [revealId],
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    premise: 'An announcement can arrive as a passing headline; the reveal arrives months later as a cohort with different ages and publicly stated relationships to AKB48.',
    routes: [
      { id: 'same_day_notice', condition: 'The player already follows AKB news or has a reachable school/work/fan-media route.', outcome: 'The player hears a new audition is coming, then may follow the later outcome.' },
      { id: 'young_spectator', condition: 'The player is in a school-age life stage and notices the announcement.', outcome: 'The player may imagine an entertainment path, discuss it with family, decide it is not for them, or simply watch as a fan; eligibility is not assumed.' },
      { id: 'work_care_or_distance', condition: 'Work shifts, exams, family care, home region or weak network interrupt the campaign.', outcome: 'The player may catch only a later profile, hear the story from a friend, or miss it.' },
      { id: 'late_entry_or_return', condition: 'The player first meets AKB48 in 2022 or returns after time away.', outcome: 'The 17期 cohort can be the first doorway; prior 2005–2021 fandom is optional.' },
      { id: 'no_trigger_or_skip', condition: 'The player has no current AKB interest or declines the scene.', outcome: 'No forced attachment or penalty; life continues.' },
    ],
    deferred_fan_choice: {
      options: ['choose a favorite from the full 11-person public cohort list', 'receive a temporary small random shortlist and keep browsing later', 'wait for later public activities before choosing', 'follow the group without a 推し', 'skip'],
      rule: 'Offer only after the player has actually encountered the public introduction or a later report. Keep a full-list option and a no-choice path; shortlist size/probability is not researched or implemented here.',
    },
    proposed_memory_badge: {
      title: '劇場から次の一頁へ',
      unlock_basis: 'The player learns both the audition announcement and the later cohort introduction, live or through later public reporting.',
      reward_policy: 'Memory only; never tied to application, spending, access luck, sleeplessness or a member’s private affection.',
    },
  },
};
events.push(announcementEvent);

reveal.source_ids = [...new Set([...reveal.source_ids, 'AKB15-S2017', 'AKB15-S2018', 'AKB15-S2019'])];
reveal.claim_ids = [...new Set([...reveal.claim_ids, 'AKB15-C2124', 'AKB15-C2125', 'AKB15-C2126', 'AKB15-C2127'])];
reveal.verification_status = 'Official 2022-04-30 scheduled 17:00 theater stream (S188), with three same-day reports confirming all 11 named 17期研究生 were publicly introduced on 2022-05-04. ORICON and MANTAN differ in how screening stages are segmented; detailed round dates, individual viewing and full archived access remain unknown.';
reveal.actual_attendance = 'ORICON, MANTANWEB and Nikkan Sports report the public cohort introduction at AKB48 Theater. Reports identify the 11 members; no complete individual fan attendance or viewing record is implied.';
reveal.playability = 'research_only; the player may meet the cohort via the scheduled 17:00 theater stream if reachable, same-day news, a later profile, or not at all. School, work, care, region, network and prior fandom shape possible contact; no actual player access or selection odds are established.';
reveal.access = {
  ...(reveal.access ?? {}),
  event_confirmed_by_same_day_reports: true,
  exact_scheduled_stream_start_jst: '17:00 on 2022-05-04 (official notice)',
  cohort_member_count: 11,
  screening_period: '2021-12-15 to 2022-02-07 (reported retrospectively)',
  screening_stage_segmentation: 'ORICON: document, online, third/final interview; MANTAN: first through third screenings plus final interview; exact reconciliation unknown',
  screening_round_dates_and_venues: 'unknown',
  applicant_count_and_acceptance_rate: 'unknown',
  detailed_official_eligibility: 'unknown; original audition page returned 404 on 2026-11-18; secondary listings are not used as hard rules',
  birth_and_age_profile: {
    as_of: 'contemporary 2022-05-04 reporting',
    ages_reported: '14–20',
    birth_prefectures: ['北海道', '東京都', '神奈川県', '埼玉県', '千葉県', '大阪府', '兵庫県'],
    interpretation: 'Birthplace only, not residence, audition location, or proof of equal access.',
  },
  member_public_motivation_samples: [
    { member_name_ja: '佐藤綺星', source_ids: ['AKB15-S2017', 'AKB15-S2018'], paraphrase: 'Reported theater performances as her application inspiration and said she did not name her sister during the audition.' },
    { member_name_ja: '橋本恵理子', source_ids: ['AKB15-S2017'], paraphrase: 'Described having liked AKB48 since early childhood.' },
    { member_name_ja: '山崎空', source_ids: ['AKB15-S2017'], paraphrase: 'Publicly credited AKB48 with changing her life and shaping her interest in idols.' },
  ],
  individual_viewing: 'unknown', territory_access: 'unknown',
};
reveal.related_event_ids = [...new Set([...(reveal.related_event_ids ?? []), announcementId])];
reveal.scope_note = 'A player may discover AKB48 through this new cohort instead of following the group since 2005. The 11 people form one public cohort introduction, not 11 separate group events. Their reported age and birth-prefecture details are a dated profile snapshot; no formal joining date, current residence, audition geography, or player access is inferred. The audition and reveal are separate dated events.';
reveal.narrative_design_candidate = {
  implementation_status: 'not_implemented_research_only',
  entry_paths: ['2021 audition announcement followed across the application season', 'a student hears about 17期 in a school conversation', 'an overseas or regional fan meets the cohort through later reporting', 'a returning fan compares a remembered AKB stage with a new generation', 'no trigger, delayed discovery or skip'],
  choice_design: 'If interest has accumulated after actual exposure, offer a random shortlist only as one route alongside all 11 names, postpone choice until later public work, follow the group without a 推し, or skip. Never set a member’s private affection or guarantee access.',
  accessibility_unknowns: ['audition applicant eligibility and full original terms', 'applicant count and pass rate', 'exact screening dates and venues', 'live stream and archive access by territory', 'individual player viewing'],
  social_scope: 'Attributed member statements are public source material; any player recognition, surprise, nostalgia or identification is fictional player experience, not fan consensus.',
};

const memberToAiri = memberEvents.find((x) => x.member_name_ja === '佐藤綺星' && x.topic_group === '17th_generation_public_introduction');
must(memberToAiri, 'Missing canonical 佐藤綺星 reveal candidate.');
const roleNotes = {
  '佐藤綺星': '同期報道另記她以劇場公演作為報考契機，並公開說明面試時沒有提姐姐佐藤妃星的名字；僅限本人公開說法。',
  '橋本恵理子': 'ORICON亮相報道記其回述自小喜歡AKB48；僅記公開自述，不推成全部成員共有背景。',
  '山﨑空': 'ORICON亮相報道記其公開表示AKB48曾影響她的人生與偶像興趣；僅記公開自述。',
};
for (const row of revealRows) {
  row.source_ids = [...new Set([...row.source_ids, 'AKB15-S2017', 'AKB15-S2018', 'AKB15-S2019'])];
  row.claim_ids = [...new Set([...row.claim_ids, 'AKB15-C2125', 'AKB15-C2127'])];
  if (roleNotes[row.member_name_ja]) {
    row.claim_ids.push('AKB15-C2126');
    row.source_ids.push('AKB15-S2017');
    if (row.member_name_ja === '佐藤綺星') row.source_ids.push('AKB15-S2018');
  }
  row.source_ids = [...new Set(row.source_ids)];
  row.claim_ids = [...new Set(row.claim_ids)];
  row.participation_role = `${row.participation_role ? `${row.participation_role} ` : ''}ORICON、MANTANWEB及日刊スポーツ同期報道確認該成員於2022-05-04作為17期研究生公開亮相。${roleNotes[row.member_name_ja] ?? ''}`.trim();
  row.verification_status = 'same-day reporting confirms the named member was publicly introduced as one of the 11 17期研究生; formal membership start date remains unknown';
  row.scope_note = 'One shared cohort-introduction candidate only; retained as non-counted in the preferred annual-topic sample because the 2022 member-year already has other sourced public topics. This does not negate the dated public introduction.';
}

for (const row of revealRows) {
  const already = roster.date_evidence.some((x) => x.member_id === row.member_id && x.date_value === '2022-05-04' && x.fact_type === 'date_specific_public_cohort_introduction_presence');
  must(!already, `Duplicate H477 date evidence for ${row.member_name_ja}`);
  roster.date_evidence.push({
    member_id: row.member_id, cohort_label: '17期', cohort_path_labels: ['17期'],
    fact_type: 'date_specific_public_cohort_introduction_presence', date_value: '2022-05-04', date_precision: 'day',
    source_ids: ['AKB15-S2017', 'AKB15-S2018', 'AKB15-S2019'],
    status: 'Contemporaneous reports name this person as one of the 11 17期研究生 publicly introduced at AKB48 Theater on 2022-05-04.',
    interpretation: 'Dated public introduction only; not a formal membership start date, continuous interval, audition place or individual fan-viewing fact.',
  });
}

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;

const stat = '2017來源／2120主張／1523團體事件／5352成員候選；421身份／1282點狀人年（完整分母unknown）／3563日期證據；矩陣465列／464 checks／447 gap。';
const reportLines = [
  '# H477｜一張公告到十一個名字：17期生的招募季與劇場亮相',
  '',
  '驗收待跑；本批research-only，沒有runtime、存檔或replay改動。',
  '',
  '## 核實時間線',
  '',
  '- 48Times在2021-12-08的同期報道記錄，AKB48劇場16周年特別記念公演公布第17期生徵選，申請於12月15日開始。它把先前AKB單獨徵選間隔說成5年4個月；這個口徑只限單獨徵選，不能理解為五年間沒有Team 8、選秀或其他新人入口。',
  '- ORICON及MANTANWEB在2022-05-04的報道都記錄招募期為2021-12-15至2022-02-07。遴選階段寫法有差異：ORICON寫書面、線上、第三／最終面談；MANTANWEB寫第1至第3次審查再加最終面試。AKB原徵選頁現回傳404；本批保留差異，不自行拼出完整階段表，也不補每輪日期、地點、申請者總數或中選率。',
  '- 2022-05-04，AKB48劇場公開介紹11名17期研究生；AKB48官方4月30日公告過17:00劇場直播。三份同期新聞都確認亮相及11人名單；這只能證明公開活動與報道中的人名，不證明個別玩家看過，也不等於每人的正式在籍起始日。',
  '- 日刊スポーツ的同日成員簡介記載該批成員報道年齡14至20歲，出生地涵蓋北海道、東京都、神奈川県、埼玉県、千葉県、大阪府、兵庫県。出生地不等於居住地或報考地；不能由此推斷誰能到場、申請或接收直播。',
  '- 這場介紹也留下幾個有名字、可追來源的「粉絲成為成員」入口：佐藤綺星公開說劇場公演是她報考的契機，並說面試時沒有提姐姐佐藤妃星；橋本恵理子回述自小喜歡AKB48；山﨑空說AKB48曾改變她的人生與偶像興趣。這些是各人公開自述，不可推成所有17期共同經歷、成員私人性格或粉絲共識。',
  '',
  '## 可玩寫法候選（未實作）',
  '',
  '這條線不把玩家鎖在2005年起追團。有人在2021年看到招募新聞時仍是學生，有人忙於輪班、照顧家人或考試；有人只在2022年看到新成員姓名，第一次認AKB就是17期。玩家可以先跟一則消息、只看亮相後的報道，幾個月後因歌曲或劇場而開始認人，也可以完全沒遇到這條新聞。以上是不同玩家生命線，不是記錄史實中的粉絲人口比例。',
  '',
  '長期玩家可以把「劇場公演吸引人加入」當成代際回聲；新飯可能先由11人的年齡與地域輪廓認識團體，再慢慢找到喜歡的舞台或成員。若玩家同時接觸公告與後來亮相，回顧可以留下「劇場から次の一頁へ」一類的原創紀念記錄。它不要求玩家申請、花錢、到秋葉原或熬夜。',
  '',
  '當玩家真的看過亮相或後續報道，才可開啟推し選擇：完整11人名單自選、暫時抽出少量候選但可再看全名單、稍後等更多公開工作再選、暫不推任何人，或略過。隨機候選的名額與概率屬尚待系統設計；本批沒有實作，也不讓曝光或消費替成員決定私下感情。',
  '',
  '生活條件可改變玩家接觸到哪一段，而不是替他們指定命運：課堂、夜班、家務和網絡狀況可讓直播變成翌日新聞；家庭與地域影響玩家能否想像參加徵選，但官方完整資格頁不可用，所以不設年齡／性別／搬遷硬門檻，不提供玩家必過或必敗的假結果。保留不申請、未觸發、延後認人、回坑與日後改推。',
  '',
  '## 更新、驗收與缺口',
  '',
  '- 新增4來源／5主張／1個2021徵選公告事件；補強既有2022亮相直播事件及11名既存、非計入年度topic的成員候選列；新增11筆日期限定公開亮相證據，0身份、0人年。',
  '- 17期2022年度既有題材不重複計數；11條候選仍保留`member_year_counted:false`，理由是此批新增亮相用作有日期的共享候選／來源鏈，而非硬湊超出既有年度樣本。',
  '- 不完整資格頁、逐輪審查日、報考人數／通過率、直播地區及個別收看情況均為unknown。人物訪談是公開歸屬說法；玩家對此的感受屬虛構提案。',
  `- ${stat}`,
  '- Research-only；runtime／存檔／replay／凍結v0.11未改。指定驗收只證研究資料與凍結檔完整性，不代表玩法已接入或實玩。',
  '- [48Times同期公告報道](https://48times.com/free/newsDetail/1440) · [ORICON亮相報道](https://www.oricon.co.jp/news/2233494/full/) · [MANTANWEB亮相採訪](https://mantan-web.jp/article/20220504dog00m200016000c.html) · [日刊スポーツ成員簡介](https://www.nikkansports.com/entertainment/akb48/news/202205040000694.html) · [AKB48官方直播公告（已索引、現連結404）](https://www.akb48.co.jp/news/detailpage/116298345)',
];
write(reportPath, `${reportLines.join('\n')}\n`);

const evidence = [
  ...sourceDefs.map((x) => `${P.sources}#${x.id}`),
  ...claimDefs.map((x) => `${P.claims}#${x.id}`),
  `${P.events}#${announcementId}`, `${P.events}#${revealId}`,
  ...revealRows.map((x) => `${P.members}#${x.id}`),
  `${P.roster}#2022-05-04-public-cohort-introduction-17th`,
];
matrix.rows.unshift({
  id: 'H477', subject: '2021–2022 AKB48第17期：周年徵選公告、跨月招募與11人劇場亮相',
  year_range: '2021-12-08/2022-05-04', claim_ids: claimDefs.map((x) => x.id), claim_source: P.claims,
  research_status: '4 new contemporaneous reports / 5 claims / 1 audition-announcement event / 1 existing cohort-reveal event enriched / 11 existing non-counted candidate rows updated / 11 date-specific public-introduction facts / 0 new identities or point-years.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Keep 2021-12-08 announcement, 2021-12-15 application opening, 2021-12-15 to 2022-02-07 reported window and 2022-05-04 public reveal separate. Preserve ORICON/MANTAN screening-stage wording difference and current 404 of official audition page. Count one cohort event, update but do not count the 11 existing annual-topic candidates, add date-limited public reveal evidence only; do not infer formal start dates, eligibility, applicant odds, audition geography, residence, live/archive territory access or individual viewing. Attribute member motivations to their named public statements. Player routes stay optional, non-applicant spectators included, delay/full list/no推し/skip/no-trigger allowed; research-only, runtime/save/replay/frozen v0.11 unchanged.',
  evidence, note: 'Unknown: original full audition terms, exact round dates/venues and stage segmentation, applicant/acceptance totals, current member residence, audition paths, archive and territory access, individual viewer history.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

let validator = read(P.validator);
const allowToken = "'H476'].includes(researchSummary.latest_research_batch)";
const allowCount = validator.split(allowToken).length - 1;
must(allowCount >= 70, `Expected cumulative H476 latest-batch guards, found ${allowCount}.`);
validator = validator.replaceAll(allowToken, "'H476','H477'].includes(researchSummary.latest_research_batch)");
const marker = "const result = {\n  scope: 'R15 research-data integrity and frozen-version checks; not simulation tests or browser playthrough',";
must(validator.includes(marker) && !validator.includes("check('H477 "), 'H477 validator insertion point missing or already present.');
const h477Check = `check('H477 records the sourced 17期 audition-to-reveal path without making it a player eligibility or membership claim',()=>{
 const src=['AKB15-S2016','AKB15-S2017','AKB15-S2018','AKB15-S2019'],cs=['AKB15-C2123','AKB15-C2124','AKB15-C2125','AKB15-C2126','AKB15-C2127'],ann=groupEvents.find(x=>x.id==='akb-2021-17th-generation-audition-announcement'),rev=groupEvents.find(x=>x.id==='akb-2022-17th-theater-reveal-stream'),r=historyMatrix.rows.find(x=>x.id==='H477'),rows=memberEvents.filter(x=>x.topic_group==='17th_generation_public_introduction'&&x.related_event_ids?.includes(rev?.id)),dates=memberRosterRegister.date_evidence.filter(x=>x.fact_type==='date_specific_public_cohort_introduction_presence'&&x.date_value==='2022-05-04'),report=readFileSync(resolve(root,'docs/research/akb-2021-2022-17th-generation-audition-reveal-h477.md'),'utf8');
 requireValue(src.every(id=>sourceIds.has(id))&&cs.every(id=>claimIds.has(id))&&ann&&rev&&rows.length===11,'H477 sources, claims, linked events and all 11 shared member candidates exist.');
 requireValue(ann.access.application_open_date==='2021-12-15'&&ann.access.eligibility_rules_used_as_runtime_gate===false&&ann.related_event_ids.includes(rev.id)&&rev.related_event_ids.includes(ann.id),'H477 separates announcement and application opening from later cohort reveal and avoids unverified eligibility gates.');
 requireValue(rev.member_names_ja.length===11&&rev.access.cohort_member_count===11&&rev.access.screening_stage_segmentation.includes('ORICON')&&rev.access.screening_stage_segmentation.includes('MANTAN')&&rev.access.detailed_official_eligibility.includes('unknown'),'H477 preserves 11-person as-run scope and unresolved sources/access conditions.');
 requireValue(rows.every(x=>x.member_year_counted===false&&x.claim_ids.includes('AKB15-C2125')&&x.claim_ids.includes('AKB15-C2127'))&&dates.length===11&&new Set(dates.map(x=>x.member_id)).size===11,'H477 adds dated cohort-presence evidence without manufacturing counted annual topics.');
 requireValue(rev.narrative_design_candidate.implementation_status==='not_implemented_research_only'&&rev.narrative_design_candidate.choice_design.includes('all 11 names')&&rev.narrative_design_candidate.choice_design.includes('skip')&&r.runtime_status==='gap'&&r.runtime_verified===false&&historyMatrix.counts.rows>=465&&historyMatrix.counts.checks>=464&&historyMatrix.counts.gap>=447&&researchSummary.h477_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&report.toLowerCase().includes('research-only')&&report.includes('unknown'),'H477 remains a research-only, optional delayed推し candidate.');
 requireValue(coverageRaw.members.length===421&&coverageRaw.member_years.length===1282&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3563,'H477 does not inflate identity or point-year denominators.');
});
`;
validator = validator.replace(marker, `${h477Check}${marker}`);

const statLine = stat;
const sections = {
  'PROGRESS.md': `## H477｜一張公告到十一個名字：17期招募季與劇場亮相（驗收待跑）\n\n- 新增4來源／5主張／1個徵選公告團體事件；補強既有2022劇場亮相事件；更新11名非計入年度topic候選；新增11筆日期限定公開亮相證據，0身份／0人年。${statLine}\n- ORICON與MANTAN對遴選階段的切分不同；AKB原徵選頁現404，逐輪日期、資格全文、申請／通過數、居住地和個人收看均unknown。\n- 17期候選仍不計入年度topic；共享亮相只做一筆團體事件及逐人有來源的日期證據。推し可延後、全名單自選、小型隨機候選或略過僅為設計草稿。\n- 指定研究驗收器待跑；Research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H477研究稿](${reportPath})。\n\n`,
  'TASKS.md': `## H477｜17期徵選公告到劇場亮相的代際接力（研究驗收待跑）\n\n- [x] 以48Times同期報道核2021周年公演公布徵選與12月15日開放；區分AKB單獨徵選口徑。\n- [x] 以ORICON、MANTAN及日刊スポーツ核11人公開亮相、招募期、不同階段表述、成員公開動機與年齡／出生地快照。\n- [x] 更新既有亮相事件與11個非計入年度候選；只新增日期限定公開亮相事實，正式在籍日與完整資格未知。\n- [x] 寫入新飯、回坑者、學生、輪班／照顧、遠方及無觸發路線；保留完整名單、自選、延遲推し及跳過，未接runtime。\n- [ ] 只跑 node scripts/validate-r15-research.mjs；不跑build/game/browser tests。\n\n`,
  'README.md': `## Latest research checkpoint — H477 (research applied; validator pending)\n\nH477 adds the 2021-12-08 17期 audition announcement and links it to the verified 2022-05-04 public introduction of all 11 17期研究生. It records the source disagreement about screening-stage segmentation, 11 dated public-introduction facts, and optional delayed 推し routes. Four new sources / five claims; zero identities or point-years. Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H477](${reportPath}).\n\n`,
  'SOURCE_INVENTORY.md': `## H477新增來源\n\n| ID | 來源 | URL | 範圍 |\n|---|---|---|---|\n| AKB15-S2016 | 48Times同期徵選公告報道 | https://48times.com/free/newsDetail/1440 | B；確認周年公演公布徵選及12月15日開放；「5年4個月」只限單獨徵選。 |\n| AKB15-S2017 | ORICON 17期亮相報道 | https://www.oricon.co.jp/news/2233494/full/ | B；11人、招募期間、遴選文字與成員公開自述。 |\n| AKB15-S2018 | MANTANWEB 亮相採訪 | https://mantan-web.jp/article/20220504dog00m200016000c.html | B；交叉核對亮相／招募期間，並保留階段切分差異。 |\n| AKB15-S2019 | 日刊スポーツ17期成員簡介 | https://www.nikkansports.com/entertainment/akb48/news/202205040000694.html | B；報道年齡與出生都道府縣，不等居住地或報考地。 |\n\n`,
  'RESEARCH_REPORT.md': `# H477研究摘要｜17期招募公告至公開亮相\n\n4 new sources / 5 claims / 1 audition-announcement event / 1 existing reveal event enriched / 11 existing member candidates updated / 11 dated public-introduction facts / 0 identities or point-years. ${statLine} Research-only; validator pending. See [H477](${reportPath}).\n\n`,
  'CODEX_HANDOFF.md': `## Latest checkpoint — H477 (research applied; validator pending)\n- Backup: ${backup}.\n- The 2021-12-08 17期 audition notice and 2021-12-15 application opening link to the 2022-05-04 theater introduction of 11 trainees. ORICON/MANTAN screening-stage labels differ; official audition page returned 404.\n- Existing 11 member candidate rows remain non-counted annual sample entries; add 11 dated public-introduction facts only. Formal member start dates, eligibility detail, applicant totals, location/residency, and individual viewing remain unknown.\n- Narrative design supports first-time/returning fans, students, work/care constraints, full list, delayed/random shortlist selection, no推し and skip; research-only.\n- Run only node scripts/validate-r15-research.mjs; no runtime/save/replay changes or game/browser tests.\n\n`,
  'DEBUG_HANDOFF.md': `## Current checkpoint — H477 (research applied; validator pending)\n- Backup: ${backup}; no runtime edits.\n- One new audition-announcement event links to the existing 17期 reveal event. Keep the 11 report-confirmed names and one shared cohort introduction; do not turn the applicant count, screening odds, official eligibility or individual access into known facts.\n- Do not count duplicate 2022 member topics. Dated introduction facts do not establish formal join dates.\n- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests.\n\n`,
};
for (const [p, block] of Object.entries(sections)) write(p, block + read(p));

Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.member_years.length, member_date_evidence_facts: roster.date_evidence.length,
  latest_research_batch: 'H477',
  latest_research_batch_note: 'H477 links the 2021 announcement and application opening to the source-confirmed May 2022 public introduction of 11 17期 trainees; screening-stage differences, access unknowns, and non-counted shared member candidates are preserved.',
  latest_batch_sources_added: 4, latest_batch_sources_reused: 1, latest_batch_claims_added: 5,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_rows_updated: 11,
  latest_batch_member_event_candidates_added: 0, latest_batch_member_event_candidates_counted: 0,
  latest_batch_member_years_added: 0, latest_batch_member_years_updated: 0, latest_batch_identities_added: 0,
  latest_batch_date_presence_facts_added: 0, latest_batch_date_evidence_rows_added: 11,
  latest_batch_runtime_changed: false, latest_batch_member_year_names: revealRows.map((x) => `${x.member_name_ja} (既有17期共享亮相候選更新、不另計年度topic)`),
  latest_batch_new_member_year_names: [], latest_batch_member_year_names_updated: [],
  latest_research_batch_counts: { sources: 4, sources_reused: 1, claims: 5, group_events_added: 1, group_events_updated: 1, member_event_rows_added: 0, member_event_rows_updated: 11, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 11, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  h477_sources_added: 4, h477_sources_reused: 1, h477_claims_added: 5, h477_group_events_added: 1, h477_group_events_updated: 1,
  h477_member_rows_added: 0, h477_member_rows_updated: 11, h477_member_rows_counted: 0,
  h477_point_years_added: 0, h477_point_years_updated: 0, h477_date_facts_added: 11, h477_identities_added: 0,
  h477_runtime_changed: false, h477_backup: backup, h477_validated: false,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap, history_matrix_gap: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_partial_mechanism: matrix.counts.partial_mechanism,
  history_matrix_reference_only: matrix.counts.reference_study_only, history_matrix_reference_study_only: matrix.counts.reference_study_only,
  history_matrix_full: matrix.counts.fully_verified_contracts, current_history_matrix: { ...matrix.counts },
});
summary.research_validation_passed = null; summary.research_validation_failed = null;
summary.research_validation_note = 'Pending H477; research-data and frozen-v0.11 integrity only, not runtime or gameplay.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
summary.member_year_coverage.known_verified_member_year_records = coverage.member_years.length;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;

put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.members, memberEvents);
put(P.coverage, coverage); put(P.roster, roster); put(P.summary, summary); put(P.matrix, matrix); write(P.validator, validator);
console.log(JSON.stringify({ batch: 'H477', backup, sources_added: 4, claims_added: 5, group_events_added: 1, group_events_updated: 1, member_rows_updated: 11, member_rows_counted: 0, point_years_added: 0, point_years_updated: 0, date_evidence_rows_added: 11, identities_added: 0, totals: { sources: sources.length, claims: claims.length, events: events.length, member_events: memberEvents.length, identities: coverage.members.length, point_years: coverage.member_years.length, date_evidence: roster.date_evidence.length, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gap: matrix.counts.gap }, validator: 'pending', research_only: true, runtime_changed: false }, null, 2));
