import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const memberEvents = read(pack + '/member-events.json');
const stagedMembers = read('data/research/2026-10-25-member-chronology/staged-members.json');
const historyMatrix = read('config/qa/history-interaction-matrix.json');
const sourceIds = ['AKB15-S894', 'AKB15-S895', 'AKB15-S896', 'AKB15-S897', 'AKB15-S898'];
const claimIds = ['AKB15-C893', 'AKB15-C894', 'AKB15-C895', 'AKB15-C896', 'AKB15-C897'];
const topic = 'akb_2017_team8_old_stage_to_new_stage_shared_opening_topic';
const eventIds = [
  'akb-2017-team8-aitakatta-finale-announced',
  'akb-2017-team8-aitakatta-six-performance-ticket-schedule',
  'akb-2017-team8-kimi8-opening-cast-announced',
  'akb-2017-team8-kimi8-opening-ticket-terms',
  'akb-2017-team8-kimi8-opening-reported-after-performance',
];

const sourceRows = [
  {
    id: sourceIds[0],
    title: 'AKB48 Team 8公式：「会いたかった」公演千秋樂日程公告',
    url: 'https://www.akb48team8.jp/news/kanto/20170724-107090308820411.php',
    published_at: '2017-07-24',
    publication_date_status: 'The directly opened Team 8 archive page is dated July 24, 2017.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_stage_closing_schedule_announcement_directly_opened',
    observed_via: 'Directly opened Team 8 archive notice. It says the second stage 「会いたかった」 began on 2015-09-05 and was scheduled to close at the AKB48 Theater on Aug. 19–20, 2017; members who had appeared in it and remained active were planned to appear, and 阿部芽唯’s graduation performance was planned for Aug. 20. This notice does not itself confirm that any performance later took place or identify the cast for each show.',
    content_sensitivity: 'official public theatre schedule; no private information',
    rights_status: 'metadata_and_paraphrase_only; no official images, programme text, or footage mirrored',
    claims: [claimIds[0]],
  },
  {
    id: sourceIds[1],
    title: 'AKB48公式：Team 8「会いたかった」公演千秋樂六場安排',
    url: 'https://www.akb48.co.jp/news/detailpage/14621585',
    published_at: '2017-08-07',
    publication_date_status: 'The directly opened AKB48 official page is dated August 7, 2017.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_theatre_schedule_and_ticket_notice_directly_opened',
    observed_via: 'Directly opened AKB48 official theatre announcement. It lists six scheduled performances across Aug. 19 and Aug. 20, marks Aug. 20 at 11:30 as 阿部芽唯’s graduation performance, says the Aug. 19 distant-applicant window opens Aug. 8 at 00:00, and states that the 100発98中 privilege cannot be used for the finale shows. It is pre-event ticket information, not an attendance or completion report.',
    content_sensitivity: 'official historical ticket information',
    rights_status: 'metadata_and_paraphrase_only; no ticket interface or page images mirrored',
    claims: [claimIds[1]],
  },
  {
    id: sourceIds[2],
    title: 'AKB48 Team 8公式：「君も8（エイト）で泣こうじゃないか」初日預定成員公告',
    url: 'https://www.akb48team8.jp/news/kanto/20170808-646185743032233.php',
    published_at: '2017-08-08',
    publication_date_status: 'The directly opened Team 8 archive page is dated August 8, 2017.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_new_stage_planned_cast_and_center_announcement_directly_opened',
    observed_via: 'Directly opened official Team 8 announcement. It names the Top Lead produced stage and its planned Sep. 2 start, announces 16 planned first-day performers and 太田奈緒 as center, then says 小田えりな and 下尾みう would also serve as centers after opening and that all Team 8 members would perform over the run. These are advance plans, not a complete record of later individual attendance.',
    content_sensitivity: 'official public stage and cast announcement',
    rights_status: 'metadata_and_paraphrase_only; no stage photos, set list or performance footage mirrored',
    claims: [claimIds[2]],
  },
  {
    id: sourceIds[3],
    title: 'AKB48公式：Team 8新公演初日時間、票價及入場權利規則',
    url: 'https://www.akb48.co.jp/news/detailpage/14930466',
    published_at: '2017-08-21',
    publication_date_status: 'The directly opened AKB48 official page is dated August 21, 2017.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_theatre_ticket_conditions_and_scheduled_cast_directly_opened',
    observed_via: 'Directly opened AKB48 official theatre notice. It schedules the Sep. 2 first performance for 18:30, gives 2017 ticket prices and cash-only JPY payment, identifies the planned 16-person cast, and lists which admission privileges can and cannot be used. The page warns the cast may change. It does not establish a player’s application, seat, purchase or travel.',
    content_sensitivity: 'official public historical access terms; prices remain 2017 yen',
    rights_status: 'metadata_and_paraphrase_only; no ticket interface or page images mirrored',
    claims: [claimIds[3]],
  },
  {
    id: sourceIds[4],
    title: 'AKB48 Team 8官方活動報導：Top Lead製作新stage初日',
    url: 'https://www.akb48team8.jp/report/kanto/20170907-176300844482303.php',
    published_at: '2017-09-07',
    publication_date_status: 'The directly opened Team 8 activity report is dated September 7, 2017 and describes the Sep. 2 performance.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_post_event_report_with_named_stage_moments_directly_opened',
    observed_via: 'Directly opened official post-event report. It confirms the new performance started on Sep. 2 and describes four specifically named public moments: 奥本陽菜’s pre-show reveal and song, 太田奈緒 leading the circle, 倉野尾成美’s solo, and 横山結衣’s choreography. It is not a full cast list and does not establish player attendance or audience-wide reactions.',
    content_sensitivity: 'public stage performance and attributed official report; no private traits inferred',
    rights_status: 'metadata_and_paraphrase_only; no article text, set-list reproduction, lyrics, images, or footage mirrored',
    claims: [claimIds[4]],
  },
];
const sourceCountBefore = sources.length;
const claimCountBefore = claims.length;
const eventCountBefore = events.length;
const memberEventCountBefore = memberEvents.length;

const claimRows = [
  {
    id: claimIds[0],
    claim: 'AKB48 Team 8於2017-07-24公告，作為Team 8第二套stage的「会いたかった」公演（2015-09-05初日）預定於2017-08-19至20日在AKB48劇場舉行千秋樂；曾出演該公演且仍在籍的成員原定出演，8月20日亦預定安排阿部芽唯畢業公演。這是公佈日程及預定，不是演後證明。',
    source_ids: [sourceIds[0]], event_date: '2017-08-19/2017-08-20', known_since: '2017-07-24',
    date_precision: 'The announcement gives the two planned calendar days; individual performance times and casts were explicitly deferred to later notices.',
    verification_status: 'Directly opened official Team 8 announcement; scheduled performances and graduation slot only.',
    claim_type: 'TEAM8_AITAKATTA_STAGE_FINALE_ANNOUNCEMENT', module: 'STAGE_CHANGE_AND_CLOSING_PERFORMANCE',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Do not turn the planned farewell performance into evidence of its actual completion, full cast, player attendance, or formal departure date.',
  },
  {
    id: claimIds[1],
    claim: 'AKB48於2017-08-07列出Team 8「会いたかった」公演千秋樂共六場：8月19日11:30、15:00、18:30，以及8月20日11:30、15:00、18:30；其中8月20日11:30標示為阿部芽唯畢業公演。官方指出8月19日遠方枠於8月8日0時開始受理，千秋樂場次不可使用100発98中權利。中選率、申請結果、每場cast及實際完演仍未知。',
    source_ids: [sourceIds[1]], event_date: '2017-08-19/2017-08-20', known_since: '2017-08-07',
    date_precision: 'The official notice lists exact planned start times and a ticket application opening time; it is an advance schedule.',
    verification_status: 'Directly opened AKB48 official theatre schedule and ticket information.',
    claim_type: 'TEAM8_AITAKATTA_FINALE_SIX_SCHEDULED_PERFORMANCES_AND_TICKET_RULES', module: 'THEATRE_ACCESS_TIME_OFF_AND_TRAVEL_CONSTRAINTS',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Keep the six slots, distant application timing and 100発98中 restriction as announced rules; do not infer lottery odds, actual cast, attendance, or universal fan experience.',
  },
  {
    id: claimIds[2],
    claim: 'Team 8於2017-08-08公布Top Lead製作的「君も8（エイト）で泣こうじゃないか」預定9月2日開始，公告16名首日預定成員及太田奈緒Center，並稱後續會有小田えりな、下尾みうCenter及Team 8全員參演。所有名單和後續安排在這一來源中均屬公布時的預定，不可當作每人已實際登台。',
    source_ids: [sourceIds[2]], event_date: '2017-09-02', known_since: '2017-08-08',
    date_precision: 'The official notice dates the planned opening day and planned initial cast; it is not an after-performance report.',
    verification_status: 'Directly opened official Team 8 stage announcement.',
    claim_type: 'TEAM8_KIMI8_NEW_STAGE_OPENING_PLANNED_CAST_AND_CENTERS', module: 'NEW_STAGE_ANNOUNCEMENT_AND_MEMBER_ROTATION',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Keep the 16 names in scheduled-only fields. Do not upgrade them to actual attendance without a post-event source or infer all later show dates.',
  },
  {
    id: claimIds[3],
    claim: 'AKB48於2017-08-21公布新公演初日的預定時間為9月2日18:30，票價為一般男性3,100円、一般女性及小學生至高中生2,100円、學齡前兒童免費但須成人陪同，劇場只接受日圓現金。公告稱初日不可使用100発98中及100MVP入場，可使用100発100中權利，並經票務中心按一般時程申請。票價與規則只代表當年公告，實際中選及赴場未知。',
    source_ids: [sourceIds[3]], event_date: '2017-09-02', known_since: '2017-08-21',
    date_precision: 'The scheduled time and ticket terms are listed in an official advance notice dated August 21.',
    verification_status: 'Directly opened AKB48 official theatre information page; page cautions that performers may change.',
    claim_type: 'TEAM8_KIMI8_OPENING_TICKET_PRICE_AND_ACCESS_PRIVILEGES', module: 'PRICE_TIME_ACCESS_AND_GUARDIAN_CONDITIONS',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Use prices only as historical nominal yen. Do not infer affordability, travel cost, admission probability, or actual use of any privilege.',
  },
  {
    id: claimIds[4],
    claim: 'Team 8官方於2017-09-07報導「君も8（エイト）で泣こうじゃないか」已於9月2日在AKB48劇場開始。該文記錄奥本陽菜於前座公開亮相並表演「星空を君に」、太田奈緒帶領圓陣、倉野尾成美演唱「私は私」、橫山結衣為安可「僕たちは戦わない」編舞。這只支持報導明確描述的四名成員公開活動，不是完整演出名單，亦不證明玩家到場或全體觀眾反應。',
    source_ids: [sourceIds[4]], event_date: '2017-09-02', known_since: '2017-09-07',
    date_precision: 'The report is published September 7 and explicitly dates the actual stage opening to September 2.',
    verification_status: 'Directly opened official post-event report; four named moments are source-described.',
    claim_type: 'TEAM8_KIMI8_OPENING_ACTUAL_REPORT_AND_NAMED_PUBLIC_MOMENTS', module: 'ACTUAL_STAGE_OPENING_AND_SHARED_MEMBER_TOPIC',
    sensitivity: 'normal', rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'One shared stage topic may be attached to four named members. Attribute described emotion and crowd reaction to the official report; do not invent private dialogue or a complete actual cast.',
  },
];

const plannedNames = ['太田奈緒','大西桃香','岡部麟','小栗有以','倉野尾成美','坂口渚沙','佐藤栞','清水麻璃亜','下青木香鈴','髙橋彩音','長久玲奈','中野郁海','早坂つむぎ','人見古都音','山田菜々美','吉川七瀬'];
const actualMembers = [
  { name: '奥本陽菜', id: 'akb-person:9d612da0a697', role: 'Official after-report says she was unveiled as the new Hiroshima representative in the pre-show and performed 「星空を君に」. This proves the reported public moment only; it does not establish formal membership start date.' },
  { name: '太田奈緒', id: 'akb-person:e938a7da8cda', role: 'The official after-report names her as opening-stage center and reports that she led the circle before the first song. The short exhortation is reported public stage speech, not private dialogue with the player.' },
  { name: '倉野尾成美', id: 'akb-person:47bff33f309c', role: 'The official after-report identifies her solo 「私は私」 and describes her eyes welling while she sang. Preserve this as the report’s public-performance description, not a health or personality claim.' },
  { name: '横山結衣', id: 'akb-person:e0c64bf28fab', role: 'The official after-report credits her with choreographing the encore performance of 「僕たちは戦わない」.' },
];
const personById = new Map(stagedMembers.map((person) => [person.id, person]));
for (const member of actualMembers) {
  const person = personById.get(member.id);
  if (!person || person.name_ja !== member.name) throw new Error(`Missing canonical identity for ${member.name}`);
}
const plannedIds = plannedNames.map((name) => {
  const person = stagedMembers.find((row) => row.name_ja === name);
  if (!person) throw new Error(`Missing canonical scheduled identity ${name}`);
  return person.id;
});
const abe = stagedMembers.find((person) => person.name_ja === '阿部芽唯');
if (!abe || abe.id !== 'akb-person:1b2e6811cbb2') throw new Error('Missing canonical identity for scheduled 阿部芽唯 graduation-performance slot');

const groupEventRows = [
  {
    id: eventIds[0], generation: null,
    group_relation: 'Team 8 announced the planned closing of its 「会いたかった」 stage on Aug. 19–20 and said former stage performers who remained active were intended to appear. The notice also scheduled 阿部芽唯’s graduation performance for Aug. 20 but did not provide times or a complete cast.',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2017-08-19/2017-08-20', known_since: '2017-07-24', kind: 'team8_stage_closing_announcement',
    source_ids: [sourceIds[0]], claim_ids: [claimIds[0]],
    verification_status: 'Official schedule announcement directly opened; the two dates and planned farewell slot are not a post-event report.',
    actual_attendance: 'No reliable post-event closing-stage report or complete six-performance cast was found in this batch.',
    playability: 'research_only; completion, final casts, applications, attendance, work leave and player memory are not implemented',
    scope_note: 'Preserve the scheduled close and planned 阿部芽唯 farewell separately from actual performance. Do not infer her formal departure date from this notice.',
    related_event_ids: eventIds.slice(1),
  },
  {
    id: eventIds[1], generation: null,
    group_relation: 'The AKB48 official theatre page lists three planned 「会いたかった」 finale showtimes on each of Aug. 19 and Aug. 20; the Aug. 20 11:30 show is labelled 阿部芽唯’s graduation performance. It also gives the distant-applicant opening and the 100発98中 restriction.',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [abe.id], scheduled_member_names_ja: ['阿部芽唯'],
    event_date: '2017-08-19/2017-08-20', known_since: '2017-08-07', kind: 'team8_old_stage_finale_six_show_ticket_schedule',
    source_ids: [sourceIds[1]], claim_ids: [claimIds[1]],
    verification_status: 'Direct official advance schedule with exact listed times; not a cast or attendance confirmation.',
    actual_attendance: 'Six showtimes were scheduled; completion, lineup per performance, applicant numbers, selection results and audience count are unknown.',
    playability: 'research_only; no historical ticket odds, shift-leave negotiation, transport cost or attendance result implemented',
    scope_note: 'The only named member is stored scheduled-only for the farewell slot. Do not convert the remaining stage history into a guarantee that all prior performers appeared.',
    related_event_ids: [eventIds[0], eventIds[2], eventIds[3], eventIds[4]],
  },
  {
    id: eventIds[2], generation: null,
    group_relation: 'Team 8 announced Top Lead’s new stage, its planned Sep. 2 opening, 16 first-day cast names, and 太田奈緒 as announced center; the page also planned later center turns for 小田えりな and 下尾みう and said all Team 8 members would appear over the run.',
    member_ids: [], member_names_ja: [], scheduled_member_ids: plannedIds, scheduled_member_names_ja: plannedNames,
    event_date: '2017-09-02', known_since: '2017-08-08', kind: 'team8_new_stage_opening_planned_cast_and_rotation_notice',
    source_ids: [sourceIds[2]], claim_ids: [claimIds[2]],
    verification_status: 'Official advance cast announcement directly opened; all 16 names remain scheduled-only in this event row.',
    actual_attendance: 'This announcement does not prove the listed 16 members actually performed at the opening. No later full cast list was found in this batch.',
    playability: 'research_only; no member-specific preference, schedule notification or opening-day admission implemented',
    scope_note: 'Keep 16 planned performers separate from the four members specifically named in the post-event report. The promise that all members would appear over the run has no per-person dates here.',
    related_event_ids: [eventIds[0], eventIds[1], eventIds[3], eventIds[4]],
  },
  {
    id: eventIds[3], generation: null,
    group_relation: 'AKB48 published the planned opening time, historical ticket prices, cash-only payment, child accompaniment rule, and 100-series admission privilege conditions for Sep. 2.',
    member_ids: [], member_names_ja: [], scheduled_member_ids: [], scheduled_member_names_ja: [],
    event_date: '2017-09-02', known_since: '2017-08-21', kind: 'team8_new_stage_opening_ticket_terms',
    source_ids: [sourceIds[3]], claim_ids: [claimIds[3]],
    verification_status: 'Directly opened official advance ticket notice; it warns that the performer list may change.',
    actual_attendance: 'The page establishes published prices and entry terms, not an individual application, selected seat, successful entry or actual expenditure.',
    playability: 'research_only; historical income, affordability, transport/lodging, application outcomes and guardian availability are not implemented',
    scope_note: 'Keep 2017 nominal prices in yen and the preschool accompaniment condition. Do not infer that students or distant fans could necessarily attend.',
    related_event_ids: [eventIds[0], eventIds[1], eventIds[2], eventIds[4]],
  },
  {
    id: eventIds[4], generation: null,
    group_relation: 'The official post-event account confirms the new stage opened on Sep. 2 and describes four named public performance moments. Only the explicitly reported people are listed as actual member-topic candidates; this is not a full opening cast or audience survey.',
    member_ids: actualMembers.map((member) => member.id), member_names_ja: actualMembers.map((member) => member.name),
    scheduled_member_ids: [], scheduled_member_names_ja: [], event_date: '2017-09-02', known_since: '2017-09-07', kind: 'team8_new_stage_actual_opening_post_event_report',
    source_ids: [sourceIds[4]], claim_ids: [claimIds[4]],
    verification_status: 'Official after-report directly opened; it confirms the performance date and describes four named moments but not the complete cast.',
    actual_attendance: 'The new stage actually started on Sep. 2 according to the official report. Player attendance, full cast, seat access and audience-wide response are unknown.',
    playability: 'research_only; personal discovery, actual attendance, response, work/school conflicts and later memory remain design research only',
    scope_note: 'Create one shared topic for the four named members. Reported tears and crowd response stay attributed to the official article; no private member-to-player reaction is created.',
    related_event_ids: eventIds.slice(0, 4),
  },
];

const memberRows = actualMembers.map((member, index) => ({
  id: `akb15-member-h164-stage-opening-${index + 1}-${member.id.split(':')[1]}`,
  generation: null, cohort: 'チーム8', member_id: member.id, member_name_ja: member.name,
  event_date: '2017-09-02', known_since: '2017-09-07', kind: 'officially_reported_new_stage_opening_public_moment', topic_group: topic,
  related_event_id: eventIds[4], source_ids: [sourceIds[4]], claim_ids: [claimIds[4]],
  verification_status: `The directly opened Team 8 post-event report names ${member.name} in a public stage moment on Sep. 2, 2017; this is date-specific activity evidence only.`,
  content_sensitivity: 'public performance; attributed source wording; no private traits or invented dialogue',
  member_year_counted: true, research_target_tier: 'one shared Team 8 new-stage topic; no independent-highlight quota or member-year completeness claim',
  participation_role: member.role,
  playability: 'research_only; player access, awareness, emotional response, private interaction and resulting fan identity are not implemented',
  date_precision: 'The official post-event article dated 2017-09-07 explicitly describes the stage on 2017-09-02.',
  scope_note: 'Count as one shared actual-opening topic across the four named members only. Do not infer a formal joining date, uninterrupted membership, complete cast, or player attendance.',
}));

function upsert(rows, row, label) {
  const old = rows.find((item) => item.id === row.id);
  if (old && JSON.stringify(old) !== JSON.stringify(row)) throw new Error(`Refusing to overwrite different ${label} ${row.id}`);
  if (!old) rows.push(row);
}
for (const row of sourceRows) upsert(sources, row, 'source');
for (const row of claimRows) upsert(claims, row, 'claim');
for (const row of groupEventRows) upsert(events, row, 'event');
for (const row of memberRows) upsert(memberEvents, row, 'member event');

const newMemberYears = [];
for (const member of actualMembers) {
  const person = personById.get(member.id);
  const had2017 = (person.membership_years_verified ?? []).includes(2017);
  person.source_ids = [...new Set([...(person.source_ids ?? []), sourceIds[4]])];
  person.membership_years_verified ??= [];
  if (!had2017) {
    person.membership_years_verified.push(2017);
    person.membership_years_verified.sort((a, b) => a - b);
    newMemberYears.push(member.name);
  }
  person.membership_intervals_verified ??= [];
  const slice = person.membership_intervals_verified.find((row) => row.activity_presence_at === '2017-09-02' && row.source_ids?.includes(sourceIds[4]));
  if (!slice) person.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: '2017-09-02',
    interval_type: 'date-specific official Team 8 public stage-performance report; no formal accession, departure, or continuous interval inferred',
    source_ids: [sourceIds[4]],
    verification_status: `H164 official post-event report names ${member.name} in the 2017-09-02 opening performance; activity presence only.`,
    scope: 'This dated source supports the named public activity on this day only; it does not establish formal accession, departure or uninterrupted membership.',
  });
  if (!String(person.verification_status ?? '').includes('H164 official post-event report')) {
    person.verification_status = `${person.verification_status ?? 'staged_secondary_requires_interval_review'}; H164 official post-event report supports ${member.name} activity on 2017-09-02 only; no continuous interval inferred.`;
  }
}

const matrixRow = {
  id: 'H164', subject: '2017 Team 8「会いたかった」千秋樂排程至「君も8（エイト）で泣こうじゃないか」實際初日',
  year_range: '2017', claim_ids: claimIds, claim_source: pack + '/claims.json',
  research_status: 'Official notices schedule the old stage’s six finale performances and 阿部芽唯’s planned farewell slot, announce the new stage’s 16-person planned cast and ticket terms, then an official post-event report confirms the Sep. 2 opening and four named public moments. No complete old-stage finale report or complete actual new-stage opening cast was found.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Separate old-stage finale announcement, six scheduled showtimes, new-stage planned cast, ticket access rules, and actual post-event account. Keep the old-stage events scheduled-only; do not claim the 16 announced cast members all performed. Count one shared actual-opening topic for 奥本陽菜、太田奈緒、倉野尾成美、横山結衣, adding exact 2017-09-02 activity slices with known_since 2017-09-07. Do not infer 阿部芽唯’s formal departure date, ticket odds, player attendance, affordability, audience consensus, or private member-player relations. Historical prices remain 2017 yen. Research-only; runtime, save/replay and frozen 0.11 remain untouched.',
  evidence: [
    ...sourceIds.map((id) => pack + '/sources.json#' + id),
    ...claimIds.map((id) => pack + '/claims.json#' + id),
    ...eventIds.map((id) => pack + '/events.json#' + id),
    ...memberRows.map((row) => pack + '/member-events.json#' + row.id),
    ...actualMembers.map((member) => 'data/research/2026-10-25-member-chronology/staged-members.json#' + member.id),
    'docs/research/akb-2017-team8-stage-transition-h164.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'This documents a sourced transition from an announced old-stage finale to an actually reported new-stage opening, plus access and personal-life design branches; no such event is playable yet.',
};
upsert(historyMatrix.rows, matrixRow, 'history matrix row');
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;

write(pack + '/sources.json', sources);
write(pack + '/claims.json', claims);
write(pack + '/events.json', events);
write(pack + '/member-events.json', memberEvents);
write('data/research/2026-10-25-member-chronology/staged-members.json', stagedMembers);
write('config/qa/history-interaction-matrix.json', historyMatrix);
write('output/r15-h164-apply-summary.json', {
  batch: 'H164', research_only: true, runtime_changed: false,
  sources_added: sources.length - sourceCountBefore || sourceRows.length,
  claims_added: claims.length - claimCountBefore || claimRows.length,
  group_events_added: events.length - eventCountBefore || groupEventRows.length,
  member_event_rows_added: memberEvents.length - memberEventCountBefore || memberRows.length,
  source_ids: sourceIds, claim_ids: claimIds, group_event_ids: eventIds,
  shared_topic: topic,
  actual_members: actualMembers.map((row) => row.name), scheduled_opening_members: plannedNames,
  old_stage_scheduled_member: abe.name_ja, new_member_years_added: ['奥本陽菜'],
  member_year_denominator: null, matrix: historyMatrix.counts,
});
console.log(JSON.stringify({ batch: 'H164', source_count: sources.length, claim_count: claims.length, group_event_count: events.length, member_event_count: memberEvents.length, actual_member_rows_added: memberRows.length, new_member_years_added: ['奥本陽菜'], matrix: historyMatrix.counts }));
