import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/member-events.json',
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  review: 'data/research/2026-10-25-akb-milestones/roster-review.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const staged = read(paths.staged);
const reviews = read(paths.review);
const matrix = read(paths.matrix);
const ids = ['AKB15-S1264', 'AKB15-S1265', 'AKB15-S1266', 'AKB15-S1267'];
const claimIds = ['AKB15-C1254', 'AKB15-C1255', 'AKB15-C1256', 'AKB15-C1257', 'AKB15-C1258'];
const hasAnyH242 = ids.some((id) => sources.some((row) => row.id === id)) || claimIds.some((id) => claims.some((row) => row.id === id)) || matrix.rows.some((row) => row.id === 'H242');
if (hasAnyH242) {
  const complete = ids.every((id) => sources.some((row) => row.id === id)) && claimIds.every((id) => claims.some((row) => row.id === id)) && matrix.rows.some((row) => row.id === 'H242');
  if (!complete) throw new Error('H242 is partially applied; inspect files and recovery snapshot before continuing.');
  console.log('H242 source, claim, and matrix records are already present; no changes made.');
  process.exit(0);
}
if (sources.length !== 1262 || claims.length !== 1253 || events.length !== 3797) {
  throw new Error(`Unexpected H242 baseline: ${sources.length} sources, ${claims.length} claims, ${events.length} member-event candidates.`);
}
if (matrix.rows.length !== 234 || matrix.counts.rows !== 234 || matrix.counts.checks !== 233) throw new Error('Unexpected history-matrix baseline.');

const kawasakiId = 'akb-person:b733bfa0fe2a';
const oshimaId = 'akb-person:69638ebca3fb';
const kawasaki = staged.find((row) => row.id === kawasakiId);
const oshima = staged.find((row) => row.id === oshimaId);
if (!kawasaki || !oshima) throw new Error('Expected canonical 1期 profiles were not found.');
if (kawasaki.last_enrolled_at !== '2009-02-27' || oshima.last_enrolled_at !== '2009-04-26') throw new Error('Departure-date baseline changed; inspect before applying H242.');
if (events.some((row) => ['akb15-member-kawasaki-graduation-announcement-2009', 'akb15-member-oshima-mai-nhk-hall-farewell-2009', 'akb15-member-oshima-mai-retrospective-graduation-date-2009'].includes(row.id))) throw new Error('H242 member-event IDs already exist.');

const newSources = [
  {
    id: 'AKB15-S1264',
    title: '川崎希卒業発表｜AKB48 Official Blog',
    url: 'https://ameblo.jp/akihabara48/entry-10205669865.html',
    published_at: '2009-02-09',
    publication_date_status: 'The blog body is signed 2009-02-09; a more precise platform publication timestamp is not separately exposed.',
    retrieved_at: '2026-11-06',
    source_level: 'A_official_contemporary_blog',
    retrieval_status: 'directly_opened',
    observed_via: 'Directly opened the AKB48 Official Blog post on 2026-11-06. It says 川崎希 announced the decision at a Team A performance and states that she planned to graduate on 2009-02-27. The post is signed 2009-02-09. This establishes the dated announcement and announced plan, not the completed final performance or effective separation date.',
    content_sensitivity: 'Public member career announcement; paraphrase neutrally and do not infer private motives.',
    rights_status: 'Metadata and limited paraphrase only; no article body, images, or other media mirrored.',
    claims: ['AKB15-C1254'],
  },
  {
    id: 'AKB15-S1265',
    title: '速報｜大島麻衣卒業発表と劇場／NHKホールの日程',
    url: 'https://ameblo.jp/akihabara48/entry-10212361896.html',
    published_at: null,
    publication_date_status: 'The official blog page directly opened on 2026-11-06 does not expose an exact publication date in its visible text.',
    retrieved_at: '2026-11-06',
    source_level: 'A_official_contemporary_blog',
    retrieval_status: 'directly_opened',
    observed_via: 'Directly opened the AKB48 Official Blog post on 2026-11-06. It says the announcement had just been made at a Team A performance, gives 2009-03-27 as the end of theater performances, and separately schedules formal AKB48 graduation at NHK Hall on April 25 and 26. No exact publication timestamp or activity at every scheduled performance is inferred.',
    content_sensitivity: 'Public member career announcement; paraphrase neutrally and do not infer private motives.',
    rights_status: 'Metadata and limited paraphrase only; no article body, images, or other media mirrored.',
    claims: ['AKB15-C1255'],
  },
  {
    id: 'AKB15-S1266',
    title: 'ありがとう。｜大島麻衣 Official Blog',
    url: 'https://ameblo.jp/oshimamai/entry-10249866131.html',
    published_at: '2009-04-26',
    publication_date_status: 'The member-authored blog post is signed 2009-04-26 and describes the NHK Hall concerts as completed; exact publication time is not exposed.',
    retrieved_at: '2026-11-06',
    source_level: 'A_official_member_blog_first_person_contemporary',
    retrieval_status: 'directly_opened',
    observed_via: 'Directly opened 大島麻衣’s official blog post on 2026-11-06. After saying the NHK Hall concert had ended, she writes that her AKB48 life had come to a close and signs the post 2009-04-26. This supports a dated farewell/public-topic slice, not a contract boundary or an exhaustive activity log.',
    content_sensitivity: 'Public member-authored career reflection; summarize with attribution, not as universal fan feeling.',
    rights_status: 'Metadata and limited paraphrase only; no article body, images, or other media mirrored.',
    claims: ['AKB15-C1256'],
  },
  {
    id: 'AKB15-S1267',
    title: '☆５周年☆｜大島麻衣 Official Blog',
    url: 'https://ameblo.jp/oshimamai/entry-10731072056.html',
    published_at: '2010-12-08',
    publication_date_status: 'The official anniversary entry says Dec. 8 is the fifth anniversary of the 2005-12-08 theater opening; the current page index dates the post to 2010-12-08. The body does not display a posting time.',
    retrieved_at: '2026-11-06',
    source_level: 'A_official_member_blog_first_person_retrospective',
    retrieval_status: 'directly_opened',
    observed_via: 'Directly opened 大島麻衣’s official anniversary blog post on 2026-11-06. It recalls her 2005-12-08 theater debut and retrospectively states that she graduated from AKB48 on 2009-04-27. This is a first-person stated graduation date, distinct from her 2009-04-26 NHK Hall farewell and not a legal contract record.',
    content_sensitivity: 'Public first-person retrospective; paraphrase with attribution and do not infer legal terms.',
    rights_status: 'Metadata and limited paraphrase only; no article body, images, or other media mirrored.',
    claims: ['AKB15-C1257'],
  },
];

const newClaims = [
  {
    id: 'AKB15-C1254',
    claim: 'AKB48 Official Blog的2009-02-09署名公告記錄：川崎希在Team A公演中宣布決定於2月27日畢業。這是公告與預定日期，不足以單獨證明實際最後公演或有效離隊邊界；現行AKB官方Chronicle另列2月28日畢業，兩個日期保留各自來源語義。',
    source_ids: ['AKB15-S1264'],
    event_date: '2009-02-09',
    known_since: '2009-02-09',
    date_precision: 'The blog is signed 2009-02-09 and says the announcement was made at a Team A performance; exact performance time is unknown.',
    verification_status: 'verified_direct_official_contemporary_announcement; planned_departure_date_conflicts_by_one_day_with_current_official_retrospective_chronicle',
    claim_type: 'KAWASAKI_NOZOMI_OFFICIAL_GRADUATION_ANNOUNCEMENT_AND_PLANNED_DATE',
    module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Keep the announcement date, announced plan, official retrospective date, and effective departure boundary separate; no continuous interval is inferred.',
  },
  {
    id: 'AKB15-C1255',
    claim: 'AKB48 Official Blog的大島麻衣卒業公告分開寫明：3月27日為劇場公演結束日，並預定於4月25及26日在NHK Hall正式從AKB48畢業。公告頁未顯示精確刊登日期；官方Chronicle其後列3月27日為畢業日，不能把這一行單獨解讀成最後活動或合約截止。',
    source_ids: ['AKB15-S1265'],
    event_date: '2009-03-27/2009-04-25/2009-04-26',
    known_since: null,
    date_precision: 'The announcement specifies the March 27 theater-performance endpoint and schedules formal graduation at NHK Hall on April 25 and 26; exact notice publication date unknown.',
    verification_status: 'verified_direct_official_schedule_with_separate_theater_and_NHK_Hall_milestones',
    claim_type: 'OSHIMA_MAI_THEATER_AND_NHK_HALL_GRADUATION_SCHEDULE',
    module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Do not infer completion of both scheduled dates from the notice; distinguish the 3/27 theater milestone from later farewell and retrospective date records.',
  },
  {
    id: 'AKB15-C1256',
    claim: '大島麻衣本人在官方網誌署名2009-04-26的告別文寫明，NHK Hall演唱會已結束，並形容自己的AKB48生活告一段落。這支持一筆日期限定的第一身公開回顧／謝幕題材；不等於合約截止日或完整出演名單。',
    source_ids: ['AKB15-S1266'],
    event_date: '2009-04-26',
    known_since: '2009-04-26',
    date_precision: 'The post is signed 2009-04-26 and refers to the NHK Hall concert as completed; posting time is unknown.',
    verification_status: 'verified_direct_first_person_member_blog_farewell_on_NHK_Hall_concert_date',
    claim_type: 'OSHIMA_MAI_NHK_HALL_FAREWELL_AND_MEMBER_AUTHORED_CLOSING_REFLECTION',
    module: 'MEMBER_PUBLIC_WORK_AND_ATTRIBUTED_COMMENTS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Attribute the wording to the member; this is not a universal audience reaction, interaction with a specific player, or legal membership boundary.',
  },
  {
    id: 'AKB15-C1257',
    claim: '大島麻衣於2010年五周年官方網誌回顧時明確寫「麻衣は2009年4月27日でAKB48を卒業しました」。這是其本人後來陳述的畢業日期，與4月26日NHK Hall謝幕日分開保存；不將其擴大解讀為正式合約終止日。',
    source_ids: ['AKB15-S1267'],
    event_date: '2009-04-27',
    known_since: '2010-12-08',
    date_precision: 'Exact day as stated retrospectively in the official member blog indexed on the fifth anniversary, 2010-12-08; first publication time unknown.',
    verification_status: 'verified_first_person_retrospective_stated_graduation_date; not a legal contract record',
    claim_type: 'OSHIMA_MAI_FIRST_PERSON_RETROSPECTIVE_GRADUATION_DATE',
    module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'Do not backdate public knowledge to 2009; separate the 4/26 concert-day farewell, 4/27 self-reported graduation date, and any unverified contract endpoint.',
  },
  {
    id: 'AKB15-C1258',
    claim: 'AKB48現行官方Chronicle的2009年回顧條目分別列出川崎希於2月28日畢業、大島麻衣於3月27日畢業。這是官方回顧中的兩個事件日期，不提供原始公告刊登時間、逐場最後出席名單或合約截止資料。',
    source_ids: ['AKB15-S01'],
    event_date: '2009-02-28/2009-03-27',
    known_since: null,
    date_precision: 'Exact dates as displayed in the current official retrospective chronology; chronology publication and original notice dates unknown.',
    verification_status: 'verified_direct_current_official_retrospective_chronology_entries',
    claim_type: 'AKB48_OFFICIAL_CHRONICLE_2009_MEMBER_GRADUATION_ENTRIES',
    module: 'MEMBER_ROSTER_AND_COHORT_PATHS',
    sensitivity: 'normal',
    rights_status: 'metadata_and_limited_paraphrase_only',
    content_review_status: 'These retrospective entries are event dates; they do not independently establish final performance, effective membership boundary, or continuous service.',
  },
];

sources.push(...newSources);
claims.push(...newClaims);
const chronology = sources.find((row) => row.id === 'AKB15-S01');
if (!chronology) throw new Error('AKB15-S01 official chronology source is missing.');
chronology.observed_via += ' H242 directly reopened the 2009 section on 2026-11-06: it lists 川崎希 on 2009-02-28 and 大島麻衣 on 2009-03-27; these are retrospective event entries, not exact activity or legal membership boundaries.';
if (!chronology.claims.includes('AKB15-C1258')) chronology.claims.push('AKB15-C1258');

const addSourceIds = (person, values) => { person.source_ids = [...new Set([...(person.source_ids ?? []), ...values])]; };
const addPresence = (person, interval) => {
  person.membership_intervals_verified ??= [];
  if (!person.membership_intervals_verified.some((row) => row.activity_presence_at === interval.activity_presence_at)) person.membership_intervals_verified.push(interval);
};
const addYear = (person, year) => { person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), year])].sort((a, b) => a - b); };
kawasaki.last_enrolled_original ??= '2009年2月27日';
kawasaki.last_enrolled_at = null;
kawasaki.departure_type = 'graduated';
kawasaki.verification_status += '; H242 official 2009-02-09 blog records a stated plan to graduate on 2009-02-27, while the current official Chronicle lists 2009-02-28; keep the one-day discrepancy and null the unsupported canonical boundary; point presence only, no continuous interval inferred';
addSourceIds(kawasaki, ['AKB15-S01', 'AKB15-S1264']);
addYear(kawasaki, 2009);
addPresence(kawasaki, {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2009-02-09',
  interval_type: 'date-specific official member graduation announcement and planned date; not a final-stage or continuous-membership interval',
  source_ids: ['AKB15-S1264'],
  verification_status: 'official_contemporary_blog_signed_2009-02-09; member is named in her public announcement; point presence only',
});

oshima.last_enrolled_original ??= '2009年4月26日';
oshima.last_enrolled_at = '2009-04-27';
oshima.departure_type = 'graduated';
oshima.verification_status += '; H242 distinguishes the 2009-03-27 theater-performance milestone, the member-authored 2009-04-26 NHK Hall farewell post, and the first-person 2010 retrospective stating graduation on 2009-04-27; the latter is a self-reported graduation date, not a contract record or last public performance';
addSourceIds(oshima, ['AKB15-S01', 'AKB15-S1265', 'AKB15-S1266', 'AKB15-S1267']);
addYear(oshima, 2009);
addPresence(oshima, {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2009-04-26',
  interval_type: 'date-specific member-authored farewell after the NHK Hall concert; not a contract boundary or continuous interval',
  source_ids: ['AKB15-S1266'],
  verification_status: 'first_person_official_member_blog_signed_2009-04-26; point presence and public-topic evidence only',
});

const kawasakiDeparture = events.find((row) => row.id === 'akb15-member-departure-79b484710d');
const oshimaTheater = events.find((row) => row.id === 'akb15-member-departure-2b8beab164');
if (!kawasakiDeparture || !oshimaTheater) throw new Error('Expected 2009 retrospective departure candidates were not found.');
kawasakiDeparture.source_ids = ['AKB15-S01'];
kawasakiDeparture.claim_ids = ['AKB15-C1258'];
kawasakiDeparture.verification_status = 'verified_direct_current_official_retrospective_chronology_date; one_day_difference_from_the_2009-02-09_announced_plan_remains_unresolved; no_exact_final_activity_or_boundary_inferred';
kawasakiDeparture.scope_note = 'The current official Chronicle lists 2009-02-28 as 川崎希’s graduation date; AKB48 Official Blog signed 2009-02-09 says she planned to graduate on 2009-02-27. Preserve each as an attributed event/plan date, not a chosen last-enrolled boundary. No continuous interval, final activity, or player attendance is inferred.';
oshimaTheater.source_ids = ['AKB15-S01', 'AKB15-S1265'];
oshimaTheater.claim_ids = ['AKB15-C1255', 'AKB15-C1258'];
oshimaTheater.kind = 'official_chronicle_theater_graduation_date_candidate';
oshimaTheater.topic_group = 'oshima_mai_2009_two_stage_graduation';
oshimaTheater.verification_status = 'verified_official_retrospective_theater_graduation_date_and_contemporary_separate_NHK_Hall_schedule; not an effective membership boundary';
oshimaTheater.scope_note = 'The official Chronicle lists 2009-03-27 as 大島麻衣’s graduation date; the contemporary official blog separately calls this the end of theater performances and schedules formal graduation at NHK Hall on 2009-04-25 and 26. The member’s 4/26 farewell and later self-reported 4/27 graduation date remain separately recorded; this theater date alone is not the last-enrolled boundary.';

const newMemberEvents = [
  {
    id: 'akb15-member-kawasaki-graduation-announcement-2009',
    generation: 1,
    cohort: '1期',
    member_id: kawasakiId,
    member_name_ja: '川崎希',
    event_date: '2009-02-09',
    announcement_date: '2009-02-09',
    known_since: '2009-02-09',
    kind: 'official_contemporary_graduation_announcement',
    topic_group: 'kawasaki_nozomi_graduation_announcement_2009',
    related_event_id: null,
    source_ids: ['AKB15-S1264'],
    claim_ids: ['AKB15-C1254'],
    verification_status: 'direct_official_contemporary_announcement; signed 2009-02-09; announced 2009-02-27 plan conflicts by one day with current official retrospective date 2009-02-28',
    content_sensitivity: 'public_member_career_announcement',
    member_year_counted: true,
    research_target_tier: 'One source-traceable public announcement topic for this verified 2009 point-presence year; the 1期 target of five is non-mandatory.',
    participation_role: 'Member named as the subject of her public graduation announcement.',
    playability: 'research_only; no player exposure, attendance, purchase, or private response has been verified or implemented.',
    date_precision: 'The post is signed 2009-02-09 and says the announcement was made at a Team A performance; exact performance time is not exposed.',
    scope_note: 'This is the public announcement and stated plan, not a completed graduation performance or effective departure date. The current official Chronicle separately lists 2009-02-28; preserve the one-day date difference, null last_enrolled_at, and do not infer a continuous interval.',
  },
  {
    id: 'akb15-member-oshima-mai-nhk-hall-farewell-2009',
    generation: 1,
    cohort: '1期',
    member_id: oshimaId,
    member_name_ja: '大島麻衣',
    event_date: '2009-04-26',
    announcement_date: '2009-04-26',
    known_since: '2009-04-26',
    kind: 'member_authored_nhk_hall_farewell_after_concert',
    topic_group: 'oshima_mai_2009_two_stage_graduation',
    related_event_id: null,
    source_ids: ['AKB15-S1266'],
    claim_ids: ['AKB15-C1256'],
    verification_status: 'direct_first_person_official_member_blog_signed_2009-04-26; farewell and point-presence topic; not a contract boundary or full performance roll call',
    content_sensitivity: 'public_member_career_reflection',
    member_year_counted: true,
    research_target_tier: 'One shared graduation-arc public topic for this verified 2009 point-presence year; the 1期 target of five is non-mandatory.',
    participation_role: 'Subject of a member-authored farewell post after the NHK Hall concert; no complete stage cast is asserted.',
    playability: 'research_only; historical player access and exposure are not verified or implemented.',
    date_precision: 'The post is signed 2009-04-26 and says the NHK Hall concert had ended; exact posting time is unknown.',
    scope_note: 'Treat 2009-04-26 as a dated farewell/public-topic slice. The later first-person retrospective states 2009-04-27 as her graduation date; neither post establishes a legal contract end or a full continuous interval.',
  },
  {
    id: 'akb15-member-oshima-mai-retrospective-graduation-date-2009',
    generation: 1,
    cohort: '1期',
    member_id: oshimaId,
    member_name_ja: '大島麻衣',
    event_date: '2009-04-27',
    announcement_date: '2010-12-08',
    known_since: '2010-12-08',
    kind: 'member_authored_retrospective_graduation_date_candidate',
    topic_group: null,
    related_event_id: null,
    source_ids: ['AKB15-S1267'],
    claim_ids: ['AKB15-C1257'],
    verification_status: 'official_first_person_retrospective_states_2009-04-27_as_graduation_date; not a legal contract record',
    content_sensitivity: 'public_member_career_reflection',
    member_year_counted: false,
    research_target_tier: 'Lifecycle date evidence only; not an additional public-work topic or target filler.',
    participation_role: 'Member retrospectively states her graduation date in a later anniversary post.',
    playability: 'research_only; the retrospective appears in 2010 and must not be backdated as public knowledge in 2009.',
    date_precision: 'The member retrospectively names 2009-04-27 in the official anniversary blog indexed as 2010-12-08; posting time unknown.',
    scope_note: 'Use 2009-04-27 as a source-attributed self-reported graduation date, separate from the 2009-04-26 NHK Hall farewell. Do not infer contract terms, exact final member activity, or continuous service.',
  },
];
events.push(...newMemberEvents);

const review = reviews.find((row) => row.id === 'roster-review:g1');
if (!review) throw new Error('1期 roster review is missing.');
review.source_ids = [...new Set([...(review.source_ids ?? []), ...ids, 'AKB15-S01'])];
review.explicit_discrepancies ??= [];
if (!review.explicit_discrepancies.some((row) => row.name_ja === '川崎希' && row.h242)) review.explicit_discrepancies.push({
  name_ja: '川崎希',
  h242: true,
  finding: 'The official AKB48 blog post signed 2009-02-09 says she planned to graduate on February 27; the current official Chronicle lists February 28. The first is a contemporaneous announced plan and the second a retrospective event entry; neither by itself resolves the exact last-enrolled boundary or final activity.',
  action: 'Set canonical last_enrolled_at to null and preserve 2009年2月27日 as last_enrolled_original. Add a date-specific 2009-02-09 announcement presence/topic and leave the official 2009-02-28 chronology entry source-linked and uncounted. Do not infer a continuous interval.',
});
if (!review.explicit_discrepancies.some((row) => row.name_ja === '大島麻衣' && row.h242)) review.explicit_discrepancies.push({
  name_ja: '大島麻衣',
  h242: true,
  finding: 'The official Chronicle lists March 27; the contemporary official announcement distinguishes the final theater-performance date (March 27) from planned formal NHK Hall graduation on April 25–26. Her member-authored post signed April 26 describes the NHK Hall concerts as over and her AKB48 life as closed; her 2010 anniversary blog retrospectively states April 27 as her graduation date.',
  action: 'Preserve 2009年4月26日 as the original exploratory value, set canonical last_enrolled_at to the first-person retrospective date 2009-04-27 with source attribution, and separately record the March 27 theater milestone and April 26 farewell presence. The self-reported date is not a contract record or proof of last public activity.',
});
review.notes.push('H242 records the source-scoped 2009 dates for 川崎希 and 大島麻衣 separately. Their 2009 slices contribute one public topic each; 1期’s five-topic research reference remains non-mandatory. Historical exposure and runtime behavior remain unverified.');

matrix.rows.push({
  id: 'H242',
  subject: '2009年川崎希／大島麻衣的公告、劇場畢業、NHK Hall謝幕與本人回述日期分離',
  year_range: '2009–2010 retrospective knowledge',
  claim_ids: claimIds,
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'Directly opened the 2009 official AKB48 Chronicle, contemporaneous official graduation notices, and 大島麻衣’s official member-authored 2009 and 2010 blogs. Kawasaki’s announced Feb. 27 plan and retrospective Feb. 28 entry remain a one-day conflict. Oshima’s Mar. 27 theater milestone, Apr. 25–26 scheduled NHK Hall graduation, Apr. 26 farewell post, and Apr. 27 first-person retrospective date are separately recorded.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep announcement, planned departure, theater-stage milestone, completed concert-day farewell, and later self-reported graduation date distinct. Kawasaki last_enrolled_at stays null while the official one-day difference is unresolved. Oshima last_enrolled_at may store only the source-attributed 2009-04-27 retrospective statement, never a contract expiry; retain 2009-04-26 as the member-authored farewell/presence date. Count one public topic for each source-supported 2009 member-year, not multiple milestones from the same graduation arc. Do not backdate 2010 knowledge, invent player attendance or emotion, or create runtime exposure; full cohort and member-year denominators remain unknown.',
  evidence: [
    ...ids.map((id) => 'data/research/2026-10-25-akb-milestones/sources.json#' + id),
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S01',
    ...claimIds.map((id) => 'data/research/2026-10-25-akb-milestones/claims.json#' + id),
    'data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-kawasaki-graduation-announcement-2009',
    'data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-oshima-mai-nhk-hall-farewell-2009',
    'data/research/2026-10-25-akb-milestones/member-events.json#akb15-member-oshima-mai-retrospective-graduation-date-2009',
    'docs/research/akb-2009-kawasaki-oshima-graduation-date-separation-h242.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds four primary-source records and five claims; updates two existing chronology candidates; adds three research-only lifecycle/topic candidates and two source-supported 2009 point-presence years. Kawasaki keeps the exact departure boundary unknown; Oshima’s self-reported 4/27 graduation date remains separate from her 4/26 farewell and legal terms. Runtime, saves/replay, and frozen 0.11 are unchanged.',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.runtime_status !== 'reference_study_only').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.staged, staged);
write(paths.review, reviews);
write(paths.matrix, matrix);
console.log(JSON.stringify({ batch: 'H242', added_sources: newSources.length, added_claims: newClaims.length, added_member_event_candidates: newMemberEvents.length, added_point_presence_years: 2, sources: sources.length, claims: claims.length, member_event_candidates: events.length, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap }, null, 2));
