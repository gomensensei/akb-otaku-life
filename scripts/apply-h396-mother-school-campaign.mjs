import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const files = {
  sources: `${base}sources.json`, claims: `${base}claims.json`, events: `${base}events.json`, members: `${base}member-events.json`,
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  coverage: `${chronology}member-year-coverage.json`, register: `${chronology}member-roster-register.json`,
  validator: 'scripts/validate-r15-research.mjs',
};
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const writeJson = (file, value) => write(file, `${JSON.stringify(value, null, 2)}\n`);
const need = (condition, message) => { if (!condition) throw new Error(message); };
const backupDir = resolve(root, 'output/r15/backups/H396-2026-11-16');
mkdirSync(backupDir, { recursive: true });
for (const file of [...Object.values(files), 'PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md']) {
  const from = resolve(root, file), to = resolve(backupDir, file.replaceAll('/', '__'));
  need(existsSync(from), `Required H396 input missing: ${file}`);
  if (!existsSync(to)) copyFileSync(from, to);
}

const sources = JSON.parse(read(files.sources));
const claims = JSON.parse(read(files.claims));
const events = JSON.parse(read(files.events));
const memberEvents = JSON.parse(read(files.members));
const summary = JSON.parse(read(files.summary));
const matrix = JSON.parse(read(files.matrix));
const coverage = JSON.parse(read(files.coverage));
const register = JSON.parse(read(files.register));
let validator = read(files.validator);
need(summary.latest_research_batch === 'H395' && sources.length === 1545 && claims.length === 1578
  && events.length === 1156 && memberEvents.length === 4191 && register.counts.member_date_evidence_facts === 2727
  && matrix.counts.rows === 383 && matrix.counts.checks === 382 && matrix.counts.gap === 365
  && coverage.counts.known_verified_member_year_records === 1011 && coverage.counts.verified_member_year_denominator === null,
  'Expected validated H395 baseline and unknown full member-year denominator.');

const sourceIds = ['AKB15-S1548', 'AKB15-S1549', 'AKB15-S1550'];
const claimIds = ['AKB15-C1579', 'AKB15-C1580', 'AKB15-C1581', 'AKB15-C1582'];
const sourceUrls = [
  'https://mantan-web.jp/article/20110211dog00m200044000c.html',
  'https://thetv.jp/news/detail/20389/',
  'https://www.akb48.co.jp/news/detailpage/4831',
];
const launchId = 'akb-2011-tsunagare-maboko-school-sns-campaign';
const cancellationId = 'akb-2011-tsunagare-maboko-campaign-cancellation';
const names = ['前田敦子', '大島優子', '板野友美', '渡辺麻友', '高橋みなみ', '小嶋陽菜', '篠田麻里子'];
const speakers = names.slice(0, 6);
const topicCampaign = '2011_tsunagare_maboko_school_sns_campaign';
const topicMemories = '2011_tsunagare_maboko_school_memories_and_generation_gap';
need(!sources.some((row) => sourceIds.includes(row.id) || sourceUrls.includes(row.url))
  && !claims.some((row) => claimIds.includes(row.id))
  && !events.some((row) => [launchId, cancellationId].includes(row.id))
  && !matrix.rows.some((row) => row.id === 'H396')
  && !memberEvents.some((row) => [topicCampaign, topicMemories].includes(row.topic_group)),
  'H396 source, claim, event, topic, or matrix records already exist; inspect before reuse.');

sources.push({
  id: sourceIds[0], title: 'MANTANWEB：AKB48×セレンド「つながれ母校選手権」開幕條件與預定回報',
  url: sourceUrls[0], published_at: '2011-02-12',
  publication_date_status: 'MANTANWEB displays 2011-02-12 12:00; it reports the campaign was announced on 2011-02-10.',
  retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_mainstream_press_campaign_rules_directly_opened',
  observed_via: 'Directly opened the contemporaneous MANTANWEB report. It describes the contest for current and former students across middle schools, high schools and universities; participation through named-school registration counts on Serend; planned free AKB48 lives at the top school in each of three categories; age-unrestricted alumni eligibility; registration through July 7; a July final announcement and earlier update dates; and an idea for a surprise for schools with a high registration rate relative to enrollment. These were launch-stage plans reported on Feb 12, before the May 16 cancellation. The report does not establish enrollments, ranking, winners, events, or actual delivery of any prize.',
  content_sensitivity: 'historical_school_social_network_promotion_and_planned_event_rules',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[0]],
  retrieval_status: 'directly_opened_contemporaneous_report',
});
sources.push({
  id: sourceIds[1], title: 'WEBザテレビジョン：母校選手権發表會、AKB成員學生回憶與世代差',
  url: sourceUrls[1], published_at: '2011-02-11',
  publication_date_status: 'WEBザテレビジョン displays 2011-02-11 15:19 and dates the press event to Feb 10 in Tokyo.',
  retrieved_at: '2026-11-16', source_level: 'B_contemporaneous_entertainment_press_named_event_and_interview_directly_opened',
  observed_via: 'Directly opened the contemporaneous report. It names 大島優子, 前田敦子, 篠田麻里子, 板野友美, 渡辺麻友, 高橋みなみ and 小嶋陽菜 in connection with the Feb 10 press event; reports group discussion of school memories, including commute/study recollections by 前田・高橋・板野, 渡辺’s graduation song, and a song-generation-gap exchange with 大島. It also records remote regional places mentioned in the members’ appeal. This is reported public speech, not a measure of fan opinion or private personality. MANTAN’s more specific account says six attended the press conference and 篠田 joined only the photo session; preserve that distinction.',
  content_sensitivity: 'named_public_press_event_and_school_memory_interview',
  rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [claimIds[1]],
  retrieval_status: 'directly_opened_contemporaneous_report',
});
sources.push({
  id: sourceIds[2], title: 'AKB48官方新聞：取消「つながれ母校選手権」並調整原校園Live預算用途',
  url: sourceUrls[2], published_at: '2011-05-16',
  publication_date_status: 'The official AKB48 news archive displays 2011-05-16.',
  retrieved_at: '2026-11-16', source_level: 'A_contemporaneous_official_cancellation_notice_with_partner_release_directly_opened',
  observed_via: 'Directly opened the official AKB48 cancellation notice, which reproduces Parmy’s release. It says the campaign launched Feb 10 was cancelled; attributes the decision to the March 11 Great East Japan Earthquake, the affected users’ inability to participate, and the decision to redirect the entire budget planned for a winning-school AKB48 live to recovery-support activity by AKB48 members. The notice also says a video letter was to be sent to the highest-participation school in each category as of May 31. These are announced reasons and planned reallocations/compensation, not proof that the budget was spent, a particular recovery activity occurred, or letters were delivered.',
  content_sensitivity: 'public_campaign_cancellation_and_disaster_recovery_notice; no disaster spectacle',
  rights_status: 'official_public_factual_paraphrase_only', claims: [claimIds[2], claimIds[3]],
  retrieval_status: 'directly_opened_official_announcement_and_embedded_partner_release',
});

claims.push({
  id: claimIds[0],
  claim: 'MANTANWEB於2011-02-12報道，AKB48與同級生SNS「セレンド」在2月10日公布「つながれ母校選手権」：中學、高中及大學分組，現役學生與不限年齡的畢業生可參與，按學校登錄人數競逐各組第一；原計劃在各組第一校舉行AKB48免費Live，登錄期至7月7日。報道列出當時涵蓋合併校在內的20,571所學校，並提及按全校人數計的登錄率獎勵構想。這些是5月16日取消前公布的競賽計劃，不代表實際參加數、中選學校或Live完成。',
  source_ids: [sourceIds[0]], event_date: '2011-02-10', known_since: '2011-02-12',
  date_precision: 'MANTANWEB report published 2011-02-12 says the contest was announced on 2011-02-10; planned registration through 2011-07-07 was later cancelled on 2011-05-16.',
  verification_status: 'contemporaneous_launch_report;_announced_rules_precede_official_cancellation;_participation_and_outcome_unknown',
  valid_from: null, valid_to: null, claim_type: '2011_TSUNAGARE_MABOKO_SCHOOL_COMPETITION_ANNOUNCED_RULES',
  module: 'AKB48_SCHOOL_COMMUNITY_AND_REGIONAL_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'public_school_campaign_rules_and_planned_free_live', rights_status: 'limited_factual_paraphrase_only',
  scope: 'The report describes the launch plan only. It does not establish schools’ actual registration totals, final rankings, winning schools, the exact ratio-based surprise prize, a live date, school permission, admission rules, or whether any event occurred.',
  content_review_status: 'Fictional player paths may begin as a current student, an alumnus of any age, or an observer outside the listed school categories. Treat the historical campaign as a choice to seek old classmates, decline real-name school linking, watch updates, or skip; do not prompt users to disclose identifying information. Outcomes remain unknown and must not award a fictional school a historical win.',
});
claims.push({
  id: claimIds[1],
  claim: 'WEBザテレビジョン的2011-02-11同期報道點名七名AKB48成員與2月10日母校企劃發表會相關，並記錄學生生活回憶及畢業歌曲的世代差異；報道將部分回憶分別歸於具名成員。MANTANWEB另明確指出前田敦子、大島優子、板野友美、渡辺麻友、高橋みなみ、小嶋陽菜六人參加發表會與會見，篠田麻里子因身體不適缺席會見、只參加攝影。故七人可列在活動公開紀錄中，但六人的談話與篠田的攝影出席不可混成七人都參與同一段訪談。',
  source_ids: [sourceIds[1], sourceIds[0]], event_date: '2011-02-10', known_since: '2011-02-11',
  date_precision: 'The contemporaneous reports were published Feb 11/12 and explicitly date the press event to Feb 10, 2011.',
  verification_status: 'two_contemporaneous_press_reports;_participant_scope_distinguishes_six_press_attendees_from_shinoda_photo_only',
  valid_from: null, valid_to: null, claim_type: '2011_MABOKO_PRESS_EVENT_AND_MEMBER_SCHOOL_MEMORIES',
  module: 'AKB48_MEMBER_SHARED_PUBLIC_WORK_AND_GENERATIONAL_MEMORY', sensitivity: 'normal',
  content_sensitivity: 'named_public_member_speech_and_event_presence', rights_status: 'limited_factual_paraphrase_only',
  scope: 'The reports document only this press event and the particular anecdotes attributed in the article. They do not establish members’ general personalities, school history beyond the quoted recollections, fan-wide interpretation, or player contact.',
  content_review_status: 'Preserve original Japanese names/song titles. Attribute the reported anecdotes to their named speakers; do not invent dialogue or assign every anecdote to every member. Player identification with school memories is fictional.',
});
claims.push({
  id: claimIds[2],
  claim: 'AKB48官方於2011-05-16公布「つながれ母校選手権」取消。公告所附Parmy聲明把決定連結至東日本大震災後受災用戶難以參與，並稱原定用於優勝校AKB48 Live的全部預算將改作AKB48成員復興支援活動。此處是當時公告的理由與預算用途決定，不證實款項已支出、具體活動項目／成員名單或玩家曾參與。',
  source_ids: [sourceIds[2]], event_date: '2011-05-16', known_since: '2011-05-16',
  date_precision: 'Official cancellation notice is dated 2011-05-16; it refers to the earlier earthquake and campaign period.',
  verification_status: 'direct_official_cancellation_and_embedded_parmy_release;_announced_redirect_not_expenditure_or_completed_activity',
  valid_from: null, valid_to: null, claim_type: '2011_MABOKO_CAMPAIGN_CANCELLATION_AND_ANNOUNCED_BUDGET_REDIRECTION',
  module: 'AKB48_GROUP_COMMUNITY_RESPONSE_AND_FAN_EXPECTATION', sensitivity: 'sensitive_context_non_sensational',
  content_sensitivity: 'earthquake_related_public_cancellation_notice; avoid disaster spectacle', rights_status: 'limited_factual_paraphrase_only',
  scope: 'The official notice gives the cancellation and stated rationale / intended budget destination. It does not identify individual performers, list support activities, establish completed spending, or quantify losses to any participating school.',
  content_review_status: 'A fictional player may feel disappointed, disengage from the contest, continue following songs, or notice the change in purpose. Do not force grief, assign real-member private feelings, gamify disaster harm, or reward spending / attendance.',
});
claims.push({
  id: claimIds[3],
  claim: '同一2011-05-16官方取消公告表示，將按5月31日時各中學、高中及大學類別中參加者數最多的學校寄送AKB48成員影片信作為致歉安排；這是預定寄送計劃，現有資料沒有確認實際發送日期、收件學校、影片內容或最終完成。',
  source_ids: [sourceIds[2]], event_date: '2011-05-31', known_since: '2011-05-16',
  date_precision: 'May 31 is the announced count snapshot date, not an independently verified delivery date.',
  verification_status: 'officially_announced_future_video_letter_plan;_actual_recipients_and_delivery_unknown',
  valid_from: null, valid_to: null, claim_type: '2011_MABOKO_CANCELLATION_VIDEO_LETTER_PLAN',
  module: 'AKB48_FAN_COMMUNITY_FOLLOW_UP_AND_EXPECTATION', sensitivity: 'normal',
  content_sensitivity: 'public_notice_of_planned_apology_video_message', rights_status: 'limited_factual_paraphrase_only',
  scope: 'The notice describes the proposed recipient rule and future snapshot date only. It does not prove a video message was sent, who appeared in it, which schools qualified or whether a particular player viewed it.',
  content_review_status: 'Keep the video letter as an announced follow-up with unknown delivery, not a guaranteed reward or personalized response to a fictional player.',
});

const campaignEvent = {
  id: launchId, generation: null, member_ids: [], member_names_ja: names,
  event_date: '2011-02-10', event_end_date: '2011-05-16', known_since: '2011-02-11',
  kind: '2011_school_alumni_sns_campaign_launch_and_later_cancellation',
  source_ids: sourceIds, claim_ids: [claimIds[0], claimIds[1], claimIds[2], claimIds[3]],
  verification_status: '2011-02-10 campaign announcement and press event are documented by contemporaneous reports; official notice confirms cancellation on 2011-05-16; real registrations, rankings, planned free lives and video-letter delivery remain unknown.',
  actual_attendance: 'WEBザテレビジョン names seven members in connection with the Feb 10 press event. MANTANWEB distinguishes six press/interview attendees from 篠田麻里子, who was unwell and joined only the photo session. Do not attribute the six members’ conversation to 篠田.',
  campaign_plan: {
    social_network: 'セレンド', school_categories: ['中学校', '高等学校', '大学'],
    announced_on: '2011-02-10', announced_registration_end: '2011-07-07',
    planned_reward: 'One planned free AKB48 live at the top-registered school in each of three categories; school-song CD was also reported as a planned gift.',
    eligible_people_reported: 'current students and graduates without an age limit',
    school_scope_reported: 20571,
    planned_checkpoints: ['2011-03-end first interim update', '2011-05-end second interim update', '2011-07-end final announcement'],
    later_actual_status: 'cancelled by official notice dated 2011-05-16 before the announced July 7 registration end; no winners or lives established',
  },
  cancellation_response: {
    source_id: sourceIds[2], date: '2011-05-16',
    announced_reason: 'Parmy release cited the earthquake, hardship and affected users’ inability to participate.',
    announced_budget_use: 'All budget earmarked for a winning-school live was to be used for recovery-support activity by AKB48 members.',
    planned_compensation: 'Video letter planned for the highest-participation school in each category based on 2011-05-31 counts.',
    completion_status: 'budget expenditure, specific recovery activity, recipient schools, video-letter dispatch and viewing are unknown',
  },
  playability: 'research_only; a fictional student or alumnus may notice the school campaign through a friend, school notice or contemporaneous media; opt into recruiting classmates, simply follow the updates, decline real-name school linking, or ignore it. On encountering the May 16 cancellation, the character may feel disappointed, pause, continue with music, or redirect attention to other life demands. The disaster is context for the public cancellation decision, never a spectacle or a rewarded harm event. Whether the character’s school registered or qualified is fictional and not a historical claim.',
  scope_note: 'A school-community campaign and public press event, distinct from a concert ticket lottery. Initial contest mechanics were prospective and were superseded by the May 16 cancellation. There are no verified registrations, winners, school lives, delivered video letters, actual recovery activity details, or fan-wide reactions. The school count and reporting milestones are contemporaneous launch-report figures, not complete census/participant outcomes.',
};
const cancelEvent = {
  id: cancellationId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2011-05-16', event_end_date: null, known_since: '2011-05-16',
  kind: '2011_school_alumni_sns_campaign_cancelled_and_budget_redirect_announced',
  source_ids: [sourceIds[2]], claim_ids: [claimIds[2], claimIds[3]],
  verification_status: 'Direct official notice of cancellation and announced budget redirection / video-letter plan; no evidence of completed expenditure, named recovery performances, ranking or message delivery.',
  actual_attendance: 'Not an AKB performance event; this is an official administrative announcement.',
  playability: 'research_only; an eligible fictional participant can receive the cancellation update, stop checking the competition, keep listening to 「桜の木になろう」, or simply move on. No grief response, consolation video, school rank, or personal member contact is guaranteed.',
  scope_note: 'The official release says the event is cancelled because affected users could not participate and that the planned live budget would be redirected to AKB48-member recovery-support activity. This does not verify a specific member, completed activity, expenditure, eligible school or delivery of the proposed apology video.',
};
events.push(campaignEvent, cancelEvent);

const memberRows = [];
const dateFacts = [];
for (const name of names) {
  const identity = coverage.members.find((x) => x.name_ja === name);
  need(identity, `Missing canonical member identity for ${name}.`);
  const year = coverage.member_years.find((x) => x.member_id === identity.id && x.year === 2011);
  need(year && !year.counted_topic_ids.includes(topicCampaign), `Missing 2011 member-year or duplicate campaign topic for ${name}.`);
  const cohort = year.cohort_labels?.[0] ?? year.cohort_label ?? identity.cohort_labels?.[0];
  const generation = year.generation ?? identity.cohort_memberships?.find((x) => x.cohort_label === cohort)?.generation;
  need(cohort && typeof generation === 'number' && Number.isFinite(generation), `Cannot resolve cohort for ${name}.`);
  const coverageCohort = coverage.cohorts.find((x) => x.cohort_label === cohort && x.generation === generation);
  const registerCohort = register.cohorts.find((x) => x.cohort_label === cohort && x.generation === generation);
  need(coverageCohort && registerCohort, `Cannot resolve cohort indexes for ${name}.`);
  const suffix = identity.id.split(':')[1];
  const status = speakers.includes(name)
    ? 'WEBザテレビジョン names this member in connection with the 2011-02-10 press event; MANTANWEB reports six attendees at the press/interview and limits the named school-memory discussion to this group. Public reported activity only.'
    : 'MANTANWEB reports this member was unwell, absent from the 2011-02-10 press conference/interview, and present only for the photo session; WEBザテレビジョン also lists the member in connection with the event. Photo-session presence only; no interview speech inferred.';
  const priority = year.assigned_priority_groups?.includes('historical_kami8')
    ? 'historical_kami8_priority_8_topics'
    : generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'shared_public_work_research';
  const definitions = [
    {
      topic: topicCampaign, kind: 'shared_2011_school_alumni_sns_campaign_press_event',
      role: speakers.includes(name) ? 'One of six members reported at the press conference/interview announcing the school-alumni SNS contest.' : 'Photo-session participation at the campaign press event; not a press-conference or interview attendee.',
      claim: claimIds[0],
      scope: 'One shared 2011 public-work topic. The launch plan was later cancelled; it does not show the member performed at a school, contacted a player, or that a player registered.',
    },
  ];
  if (speakers.includes(name)) definitions.push({
    topic: topicMemories, kind: 'shared_2011_school_memories_and_graduation_song_generation_gap_press_topic',
    role: `Named as one of six press/interview participants in a group discussion of school memories; only the anecdotes specifically attributed in the articles are assigned to their named speakers.`,
    claim: claimIds[1],
    scope: 'A distinct reported interview subject within the same press event, not a second appearance. Do not attribute another member’s personal anecdote or reaction to this member.',
  });
  for (const definition of definitions) {
    const id = `akb15-member-h396-maboko-${suffix}-${definition.topic === topicCampaign ? 'campaign' : 'school-memory'}-2011`;
    need(!memberEvents.some((x) => x.id === id), `Duplicate H396 member row ${id}.`);
    memberRows.push({
      id, generation, cohort, member_id: identity.id, member_name_ja: name,
      event_date: '2011-02-10', announcement_date: '2011-02-10', known_since: definition.topic === topicCampaign ? '2011-02-12' : '2011-02-11',
      kind: definition.kind, topic_group: definition.topic,
      related_event_id: launchId, related_event_ids: [launchId],
      source_ids: speakers.includes(name) ? [sourceIds[0], sourceIds[1]] : [sourceIds[0], sourceIds[1]],
      claim_ids: [definition.claim], verification_status: status,
      content_sensitivity: 'reported_public_event_only; no private disposition or member-to-player feeling inferred',
      member_year_counted: true, research_target_tier: priority,
      participation_role: definition.role,
      playability: 'research_only; a fictional player may recognize their own school memories, invite friends in a non-identifying way, choose not to use a real-name school SNS, or follow the campaign without registering. The later cancellation can change the character’s plans, but every player-school outcome, enrollment, reaction, recovery contact and member contact is fictional or unknown.',
      date_precision: 'Exact event date 2011-02-10 reported by contemporaneous media; for 篠田麻里子 the source-limited role is photo-session presence only.',
      scope_note: definition.scope,
    });
    year.counted_topic_ids = [...new Set([...year.counted_topic_ids, definition.topic])].sort();
  }
  year.counted_topic_count = year.counted_topic_ids.length;
  year.assigned_target_status = year.counted_topic_count >= (year.reference_topic_count ?? year.required_topic_count)
    ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  identity.event_count_by_verified_year ??= {};
  identity.event_count_by_verified_year['2011'] = year.counted_topic_count;
  identity.source_ids = [...new Set([...(identity.source_ids ?? []), sourceIds[0], sourceIds[1]])];
  identity.roster_source_status = `${identity.roster_source_status ?? ''}; H396: 2011-02-10 school-campaign event presence is reported by MANTANWEB and WEBザテレビジョン; 篠田麻里子 photo session only, six others press/interview. This does not extend membership dates.`;
  for (const row of memberRows.filter((x) => x.member_id === identity.id)) {
    identity.member_event_candidates.push({
      id: row.id, event_date: row.event_date, event_year: 2011, kind: row.kind, topic_group: row.topic_group,
      source_ids: row.source_ids, verification_status: row.verification_status, counted_toward_member_year_target: true,
    });
  }
  need(!identity.membership_intervals_verified.some((x) => x.activity_presence_at === '2011-02-10'), `Date-specific presence already exists for ${name}.`);
  identity.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: '2011-02-10',
    interval_type: speakers.includes(name) ? 'one-date contemporaneously reported press conference/interview presence; no continuous membership interval inferred' : 'one-date contemporaneously reported photo-session presence only; no continuous membership interval inferred',
    source_ids: [sourceIds[0], sourceIds[1]], verification_status: status,
    scope: speakers.includes(name) ? 'Press-event presence only; not continuous service or attendance at any campaign live.' : 'MANTANWEB distinguishes photo-session only; no press-conference interview or speech inferred.',
  });
  const presenceSourceIds = speakers.includes(name) ? [sourceIds[0], sourceIds[1]] : [sourceIds[0]];
  dateFacts.push({
    member_id: identity.id, cohort_label: cohort, cohort_path_labels: [cohort],
    fact_type: 'date_specific_public_activity_presence', date_value: '2011-02-10', date_precision: 'day',
    source_ids: presenceSourceIds, status,
    interpretation: speakers.includes(name)
      ? 'Contemporaneous press reports document press/interview event presence on this date only; no full-year membership interval or player interaction inferred.'
      : 'MANTANWEB says this member missed the press conference and interview but joined the event photo session; point presence only.',
  });
  coverageCohort.member_event_candidate_ids.push(...memberRows.filter((x) => x.member_id === identity.id).map((x) => x.id));
  coverageCohort.member_event_candidate_record_count = coverageCohort.member_event_candidate_ids.length;
  registerCohort.date_specific_presence_fact_count += 1;
}
need(memberRows.length === 13 && dateFacts.length === 7, 'H396 must add thirteen member topics and seven distinct point-presence facts.');
memberEvents.push(...memberRows);
register.date_evidence.push(...dateFacts);
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((x) => x.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.updated_at = '2026-11-16';
register.counts.member_date_evidence_facts = register.date_evidence.length;

campaignEvent.member_ids = names.map((n) => coverage.members.find((x) => x.name_ja === n).id);
matrix.rows.push({
  id: 'H396', subject: '「つながれ母校選手権」：校友SNS競賽、校園回憶與取消後回響',
  year_range: '2011-02-10 campaign launch and press conference; official cancellation announced 2011-05-16 before the reported 2011-07-07 registration close.',
  claim_ids: claimIds, claim_source: `${base}claims.json`,
  research_status: 'MANTANWEB describes the launch rules and school categories; WEBザテレビジョン reports the seven names connected to the Feb 10 press event and the school-memory / graduation-song discussion; MANTANWEB distinguishes six interview participants and 篠田麻里子’s photo-session-only presence. The official May 16 notice cancels the contest, cites affected users’ inability to participate after the earthquake and announces reallocation of the planned winning-school live budget to recovery support; it plans apology video letters based on May 31 counts. No registrations, winners, school concerts, completed support expenditure or video-letter delivery are verified.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the original July 7 registration period and planned free school lives as launch-stage rules, then supersede them with the official May 16 cancellation. Permit fictional current students, alumni, observers, non-registration and privacy-respecting opt-out; vary access by school/community and life stage without requiring real-name disclosure. The disaster is context for the public decision and not a spectacle, status gain, or forced emotional response. Keep six interview speakers separate from 篠田’s photo-only role. The May 31 video-letter notice is a future plan only. Preserve player disappointment/indifference/continued fandom as fictional branches; do not claim historical winners, actual delivery, attendance, member affection or runtime implementation. Research-only; no runtime, save, replay or frozen 0.11 change.',
  evidence: [
    ...sourceIds.map((id) => `${base}sources.json#${id}`), ...claimIds.map((id) => `${base}claims.json#${id}`),
    `${base}events.json#${launchId}`, `${base}events.json#${cancellationId}`,
    ...memberRows.map((x) => `${base}member-events.json#${x.id}`),
  ], partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H396 is research-only. One 2011 group promotion became an unfulfilled expectation and official cancellation; the member matrix captures six reported press/interview attendees and one photo-only participant. Nothing here claims runtime behavior or real school/player participation.',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

// Keep prior batch guards valid as the research corpus grows; H395 remains independently checked.
validator = validator.replace('memberRosterRegister.counts.member_date_evidence_facts===2727', 'memberRosterRegister.counts.member_date_evidence_facts>=2727')
  .replace('historyMatrix.counts.rows===383&&historyMatrix.counts.checks===382&&historyMatrix.counts.gap===365&&sources.length===1545&&claims.length===1578&&groupEvents.length===1156&&memberEvents.length===4191&&researchSummary.latest_research_batch===\'H395\'', 'historyMatrix.counts.rows>=383&&historyMatrix.counts.checks>=382&&historyMatrix.counts.gap>=365&&sources.length>=1545&&claims.length>=1578&&groupEvents.length>=1156&&memberEvents.length>=4191&&[\'H395\',\'H396\'].includes(researchSummary.latest_research_batch)');
validator = validator.replaceAll(",'H395'].includes(researchSummary.latest_research_batch)", ",'H395','H396'].includes(researchSummary.latest_research_batch)");
need(validator.includes("check('H395 separates NHK schedule, cinema access plan, same-day opening report and shared greeting attendees'"), 'H395 guard must be preserved.');
const h396Check = `check('H396 preserves the school SNS campaign launch, press-member scope, official cancellation, and unverified outcomes',()=>{
  const ids=${JSON.stringify(sourceIds)}, claimIds=${JSON.stringify(claimIds)},
    launch=groupEvents.find(x=>x.id==='${launchId}'), cancel=groupEvents.find(x=>x.id==='${cancellationId}'), row=historyMatrix.rows.find(x=>x.id==='H396');
  const campaignRows=memberEvents.filter(x=>x.topic_group==='${topicCampaign}'), memoryRows=memberEvents.filter(x=>x.topic_group==='${topicMemories}');
  const presence=memberRosterRegister.date_evidence.filter(x=>x.date_value==='2011-02-10'&&x.source_ids.some(id=>ids.includes(id)));
  const named=${JSON.stringify(names)}, speakers=${JSON.stringify(speakers)};
  requireValue(ids.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id)),'H396 must retain three directly opened sources and four claims.');
  requireValue(launch?.campaign_plan?.announced_registration_end==='2011-07-07'&&launch?.campaign_plan?.later_actual_status.includes('cancelled')&&launch?.campaign_plan?.school_scope_reported===20571,'H396 must distinguish launch-stage rules from the later cancellation.');
  requireValue(cancel?.event_date==='2011-05-16'&&cancel?.source_ids.includes('AKB15-S1550')&&launch?.cancellation_response?.completion_status.includes('unknown'),'H396 must preserve the official cancellation and unknown downstream completion.');
  requireValue(campaignRows.length===7&&memoryRows.length===6&&named.every(n=>campaignRows.some(x=>x.member_name_ja===n))&&speakers.every(n=>memoryRows.some(x=>x.member_name_ja===n)),'H396 must index the seven named event participants with six group discussion participants, without extending the interview to 篠田麻里子.');
  requireValue(campaignRows.find(x=>x.member_name_ja==='篠田麻里子')?.participation_role.includes('Photo-session')&&presence.length===7,'H396 must retain 篠田麻里子’s photo-only role and seven exact-date presence records.');
  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&historyMatrix.counts.rows===384&&historyMatrix.counts.checks===383&&historyMatrix.counts.gap===366&&sources.length===1548&&claims.length===1582&&groupEvents.length===1158&&memberEvents.length===4204&&memberRosterRegister.counts.member_date_evidence_facts===2734&&researchSummary.latest_research_batch==='H396'&&researchSummary.latest_batch_runtime_changed===false,'H396 corpus totals must reconcile as research-only with no runtime change.');
  requireValue(coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&coverage.counts.source_member_event_candidate_rows===memberEvents.length,'H396 must not invent a full member-year denominator and coverage index must match the candidate corpus.');
  requireValue(matrixCountsAreCoherent&&row?.evidence.some(x=>x.includes('AKB15-S1550')),'H396 matrix references must be internally coherent and cite the official cancellation.');
});
`;
need(!validator.includes("check('H396 preserves the school SNS campaign"), 'H396 validator check already exists.');
validator = validator.replace("check('H395 separates NHK schedule, cinema access plan, same-day opening report and shared greeting attendees'", `${h396Check}\ncheck('H395 separates NHK schedule, cinema access plan, same-day opening report and shared greeting attendees'`);

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = register.date_evidence.length;
summary.early_member_event_candidates += memberRows.length;
summary.latest_research_batch = 'H396';
summary.latest_batch_sources_added = 3; summary.latest_batch_claims_added = 4;
summary.latest_batch_group_events_added = 2; summary.latest_batch_group_events_updated = 0;
summary.latest_batch_member_event_rows_added = memberRows.length; summary.latest_batch_member_event_candidates_added = memberRows.length;
summary.latest_batch_date_presence_facts_added = dateFacts.length; summary.latest_batch_date_evidence_facts_added = dateFacts.length;
summary.latest_batch_date_evidence_rows_added = dateFacts.length; summary.latest_batch_new_member_years_added = 0; summary.latest_batch_runtime_changed = false;
summary.latest_batch_counts = { sources: 3, claims: 4, group_events_added: 2, group_events_updated: 0,
  member_event_candidates_added: 13, member_years_added: 0, identities_added: 0,
  date_presence_facts_added: 7, date_evidence_rows_added: 7, matrix_rows_added: 1 };
summary.latest_research_batch_counts = { ...summary.latest_batch_counts, member_event_candidates_updated: 0 };
summary.h396_sources_added = 3; summary.h396_claims_added = 4; summary.h396_group_events_added = 2;
summary.h396_member_event_candidates_added = 13; summary.h396_member_years_added = 0;
summary.h396_date_presence_facts_added = 7; summary.h396_date_evidence_facts_added = 7; summary.h396_runtime_changed = false;
summary.latest_research_batch_note = 'H396 records the 「つながれ母校選手権」 school-SNS launch, a reported AKB48 press event and school-memory discussion, the official May 16 cancellation, planned budget redirection and unverified video-letter follow-up. Adds 3 sources, 4 claims, 2 group records, 13 shared member-topic candidates, 7 date-presence facts and 1 research-only matrix row; no new identities/member-years and no runtime change.';
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_source_note = 'S1548 MANTANWEB and S1549 WEBザテレビジョン report the Feb 10 launch press event and contemporary contest plan; S1550 is the official May 16 cancellation notice with Parmy’s release reproduced. Actual registrations, winners, school lives, recovery activity execution and video-letter delivery remain unknown.';
summary.latest_batch_member_names = names; summary.latest_batch_member_year_pairs = names.map((name) => `${name}@2011`);
summary.latest_batch_new_member_year_names = []; summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_event_rows = memberRows.length; summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_topic_counts = { [topicCampaign]: 7, [topicMemories]: 6 };

const report = `# H396｜「つながれ母校選手権」：校友SNS競賽、校園回憶與取消後回響\n\n## 發表時的計劃（2011-02）\n\nMANTANWEB 2011年2月12日報道：AKB48與同級生SNS「セレンド」於2月10日公布「つながれ母校選手権」，讓中學、高中、大學分組競逐學校登錄人數；現役學生與不限年齡的畢業生均列入報道所述對象。當時計劃各組最高登錄學校可獲免費AKB48 Live，登錄期至7月7日，原訂3月底、5月底、7月底公布進度／結果。報道列出包含統廢合學校在內共20,571所學校，並提出地方或離島學校相對大型學校可能不利、可另考慮按學生人數比例安排驚喜；這是推出時描述的構想，不是正式獲獎規則或最終結果。[MANTANWEB同期報道](https://mantan-web.jp/article/20110211dog00m200044000c.html)\n\n## 成員軸：校園回憶與世代差異\n\nWEBザテレビジョン於2月11日報道，2月10日東京都內的發表會涉及大島優子、前田敦子、篠田麻里子、板野友美、渡辺麻友、高橋みなみ及小嶋陽菜。報道將不同校園回憶歸於不同成員：前田、高橋、板野談同校時的上學與讀書回憶；渡辺提及自己的畢業歌曲，大島回想另一代的畢業合唱曲；小嶋亦談及校園傳聞。這提供兩個不同公開題材——號召母校參加、以及校園生活／畢業歌曲的世代交會——但都是同一場發表會，不能當成多場出席或所有成員共享同一段私人回憶。[WEBザテレビジョン同期報道](https://thetv.jp/news/detail/20389/)\n\nMANTANWEB進一步區分：前田敦子、大島優子、板野友美、渡辺麻友、高橋みなみ、小嶋陽菜六人參與發表會與會見；篠田麻里子因身體不適缺席會見，只參與攝影。故名單保留七人的活動相關公開紀錄，但成員談話topic只記六人，篠田只記攝影出席。同期報道對「登場」的概括與較具體的出席層次以此方式分開；不把玩家或粉絲對成員形象的感受寫成真實性格。\n\n## 取消與實際結果界線（2011-05）\n\nAKB48官方於5月16日發布取消公告，轉載合作方株式会社Parmy的說明：受東日本大震災影響，公告稱東北等受災地用戶難以參與，遂取消競賽；原定用於優勝校Live的預算改作AKB48成員的復興支援活動。公告又提出以5月31日各校類別參加人數最高學校為對象，寄送成員影片信作為致歉。這些分別是官方公告所載的取消理由、預算用途決定與未來寄送安排；現有來源未確認款項已支出、實際支援活動項目／參與名單、最終排名、學校Live或影片信是否送達。[AKB48官方取消公告](https://www.akb48.co.jp/news/detailpage/4831)\n\n## 可玩故事草稿（未接runtime）\n\n- 青少年角色可能由班會、校內公告或同學得知「叫AKB來母校」的競賽，問幾位舊同學要不要一起參與；成年人也可能因畢業生不設年齡上限而重新聯絡同學。相遇管道與是否知情是模擬分支，不是普遍實況。\n- 玩家可以參與校友動員、只看更新、以自己的方式談畢業歌曲，也可以因轉校、升學／求職、朋友失聯、家庭預算或不想把真實姓名與母校資料登上SNS而拒絕／略過。遊戲不要求玩家輸入真實校名、朋友身份或社群帳戶。\n- 5月16日取消公告可在曾關注的玩家支線中改變期待：有人覺得失望，有人注意到計劃改向復興支援，也有人忙於考試或工作而沒有再追。這些是虛構角色的不同反應，不代表當年參加者的集體情緒。\n- 截止前已有沒有參加、學校曾否登錄、位列哪個名次都沒有可靠的最終資料；因此不能發「優勝校AKB演出」成就或保證收到影片信。真實群體可以選擇的成就應是「曾參與校友號召」或「等待到取消公告」，只在玩家經歷相符時出現。\n\n## 入庫、驗收與未查事項\n\n- 新增3來源（S1548–S1550）、4主張（C1579–C1582）、2筆group event、13筆成員topic候選；前田敦子、大島優子、板野友美、渡辺麻友、高橋みなみ、小嶋陽菜各2個共用公開topic，篠田麻里子1個攝影出席topic。新增7筆2011-02-10日期presence，0新身份、0人年；完整member-year分母仍unknown。\n- 總庫預期1,548來源／1,582主張／1,158群體事件／4,204成員候選／421身份／1,011已知來源人年（完整分母unknown）／2,734日期presence；矩陣384列／383 checks／366 gap／16 partial／2 reference-only／0 full。指定驗證器待本批資料完成後重跑；即使通過仍只代表研究資料一致性，並非runtime／存檔／replay／實玩。\n- 未查缺口：セレンド實際註冊與學校排名、取消前中間公布、各校是否參加、復興支援項目與成員名單、預算執行情況、5月31日計數結果及影片信發送／內容。活動未實作於遊戲。\n`;
write('docs/research/akb-2011-tsunagare-maboko-school-campaign-cancellation-h396.md', report);

const compact = '- [x] H396新增S1548–S1550／C1579–C1582、2筆group event、13筆member-topic候選、7筆日期presence與1列研究矩陣。MANTANWEB記競賽規則與20,571校報道口徑；WEBザテレビジョン詳述2月10日成員校園回憶，MANTANWEB區分六名會見參加者與篠田麻里子僅攝影。AKB48官方5月16日公告取消競賽、稱原Live預算改作復興支援，並計劃5月31日後寄出各學校類別最高參與校的影片信；實際登錄、排名、演出、支援活動執行與影片信送達均unknown。成員軸6人各新增2個分享topic、篠田新增1個攝影topic；0新身份／人年，完整人年分母unknown。總庫1,548來源／1,582主張／1,158群體記錄／4,204成員候選；421身份／1,011已知來源人年／2,734日期presence；矩陣384／383 checks／366 gap／16 partial／2 reference-only／0 full。research-only，runtime／存檔／replay／0.11不變。見[H396研究稿](docs/research/akb-2011-tsunagare-maboko-school-campaign-cancellation-h396.md)。';
for (const file of ['README.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'TASKS.md']) {
  let text = read(file);
  if (!text.includes('### H396｜')) {
    const lines = text.split(/\r?\n/); need(lines[0]?.startsWith('#'), `Cannot find document title in ${file}.`);
    text = `${lines[0]}\n\n### H396｜「つながれ母校選手権」校友SNS競賽與取消後回響（2026-11-16）\n${compact}\n\n${lines.slice(1).join('\n')}`;
  }
  text = text.replace('- [ ] H396：沿2011年事件索引續找一個與紀錄片上映不同類型、可呈現地域／生活階段／工作時間差異的有來源題材；如果只是相同上映／轉播故事就不重複建項，來源不足則保留unknown。', '- [x] H396已完成：完成母校SNS競賽的推出、成員校園記憶、官方取消及未核後續整理；細節見H396研究稿。');
  text = text.replace('- [ ] H395：檢視2011年既有事件索引，挑一項未重複、能呈現不同生活條件下接觸／錯過／延後回看路線的官方或同期題材；史實與後續實際結果分開，敏感事件保留跳過及非遊戲化處理。', '- [x] H395已完成：紀錄片NHK排程、影院計劃、同期上映報道與DVD路徑分層已記錄。');
  text = text.replace('H396檢視2011年不同於紀錄片上映的來源題材，拓展地域、人生階段、工作時間及延後接觸分支。', 'H397檢索2011年校園活動以外的成員個人／團體話題，優先找有同期來源的電視、單曲或地方活動，沿不同年齡、地域、工作日程寫可選遭遇；不把未核結果做成玩法。');
  if (!text.includes('H397')) text = text.replace('### H396｜「つながれ母校選手権」校友SNS競賽與取消後回響', '### H396｜「つながれ母校選手権」校友SNS競賽與取消後回響');
  write(file, text);
}

let progress = read('PROGRESS.md');
if (!progress.includes('### H396｜')) {
  const lines = progress.split(/\r?\n/); need(lines[0]?.startsWith('#'), 'Cannot find PROGRESS title.');
  progress = `${lines[0]}\n\n### H396｜「つながれ母校選手権」校友SNS競賽、成員校園回憶與取消後回響（2026-11-16）\n- **已完成**：官方取消公告與兩篇同期報道交叉整理；記錄競賽規則、成員校園生活／畢業歌曲討論、災後取消與公告的後續安排。七名成員活動角色分成六名會見出席及篠田麻里子攝影出席；前六人各有2項topic，篠田1項。\n- **證據／驗收**：新增3來源／4主張／2 group records／13 member-event候選／7日期presence／1矩陣列；總庫1,548／1,582／1,158／4,204；身份421、人年1,011（分母unknown）、日期2,734；矩陣384／383 checks／366 gap。指定研究validator待執行。\n- **未完成／缺漏**：實際校友註冊、排名、勝出校、校園Live、復興支援活動／預算執行及5月31日後影片信送達未知；runtime／舊存檔／replay未驗收。\n- **風險／待決策**：災害僅作官方取消決策的背景，不能遊戲化傷害；校名、真實身份及社群帳戶不得成為玩家必填。成員公開發言按同期媒體歸屬；篠田只列攝影出席。\n- **下一步**：H397檢索2011年校園活動以外的成員個人／團體話題，優先找有同期來源的電視、單曲或地方活動。\n${lines.slice(1).join('\n')}`;
}
progress = progress.replace('- [ ] H396：沿2011年事件索引續找一個與紀錄片上映不同類型、可呈現地域／生活階段／工作時間差異的有來源題材；如果只是相同上映／轉播故事就不重複建項，來源不足則保留unknown。', '- [x] H396已完成：母校SNS競賽、成員校園記憶、官方取消與未核後續已存檔。');
progress = progress.replace('H396檢視2011年不同於紀錄片上映的來源題材，拓展地域、人生階段、工作時間及延後接觸分支。', 'H397檢索2011年校園活動以外的成員個人／團體話題，優先找有同期來源的電視、單曲或地方活動。');
write('PROGRESS.md', progress);

let inventory = read('SOURCE_INVENTORY.md');
const inventoryBlock = `## H396｜「つながれ母校選手権」校友SNS競賽與官方取消（S1548–S1550／C1579–C1582）\n- [MANTANWEB同期報道](https://mantan-web.jp/article/20110211dog00m200044000c.html)：直讀2011-02-12版，記錄中學／高中／大學、現役／不限年齡畢業生、登錄人數競賽、三類別免費Live計劃、7月7日截止與20,571校等推出時資訊；實際註冊、排名及勝者未知。\n- [WEBザテレビジョン](https://thetv.jp/news/detail/20389/)：直讀2011-02-11報道，列2月10日發表會與成員校園回憶、畢業歌曲世代差異、地方遠距行動呼籲；同一場事件，不拆成多次出席。\n- [AKB48官方取消公告](https://www.akb48.co.jp/news/detailpage/4831)：直讀2011-05-16頁與Parmy公告，記錄取消、原校園Live預算改作復興支援的決定、5月31日後按學校類別寄影片信的計劃；支出／支援項目／發信結果均unknown。\n- 成員候選共13筆：前田敦子、大島優子、板野友美、渡辺麻友、高橋みなみ、小嶋陽菜各2項共用topic；篠田麻里子1項photocall-only。日期presence共7筆、無新增身份／人年。H396維持research-only，runtime／存檔／replay未驗。詳見[H396研究稿](docs/research/akb-2011-tsunagare-maboko-school-campaign-cancellation-h396.md)。\n\n`;
if (!inventory.includes('## H396｜')) inventory = inventory.replace(/^# R15 Source Inventory\s*\n/, (title) => `${title}\n${inventoryBlock}`);
write('SOURCE_INVENTORY.md', inventory);

let debug = read('DEBUG_HANDOFF.md');
const priorStart = debug.indexOf('## Current checkpoint — after H395');
const olderStart = debug.indexOf('## Current checkpoint — after H376');
need(priorStart >= 0 && olderStart > priorStart, 'Cannot locate H395 checkpoint boundaries in DEBUG_HANDOFF.');
const checkpoint = `## Current checkpoint — after H396\n- H396 indexes the 2011 「つながれ母校選手権」 launch plan, its school-alumni SNS mechanics and member press-event memories, then the official 2011-05-16 cancellation and announced budget / video-letter follow-ups.\n- Evidence: S1548 MANTANWEB, S1549 WEBザテレビジョン, S1550 official AKB48 cancellation notice; C1579–C1582. Actual registrations, ranks, school lives, recovery activity completion and video-letter delivery remain unknown.\n- Member candidates: six reported press/interview attendees each have two distinct shared topics; 篠田麻里子 is photo-session-only and receives one campaign topic. Seven date-presence rows, zero identities or new member-years.\n- Corpus: 1,548 sources / 1,582 claims / 1,158 group records / 4,204 member candidates; 421 identities / 1,011 known member-years (full denominator unknown) / 2,734 date facts. Matrix 384 rows / 383 checks / 366 gaps / 16 partial / 2 reference-only / 0 full.\n- H396 remains research-only. Approved validator must be run after content is finalized; do not run build, game, browser or playthrough tests. Runtime/save/replay/frozen-0.11 unchanged.\n- Next H397: research 2011 group/member topics beyond the school campaign, prioritizing sourced TV, single or regional-access threads.\n\n`;
debug = `${debug.slice(0, priorStart)}${checkpoint}${debug.slice(olderStart)}`;
write('DEBUG_HANDOFF.md', debug);

let tasks = read('TASKS.md');
tasks = tasks.replace('- [ ] H396：沿2011年事件索引續找一個與紀錄片上映不同類型、可呈現地域／生活階段／工作時間差異的有來源題材；如果只是相同上映／轉播故事就不重複建項，來源不足則保留unknown。', '- [x] H396完成：母校SNS競賽、成員校園記憶、官方取消與未核後續已存檔；見H396研究稿。');
tasks = tasks.replace('H396檢視2011年不同於紀錄片上映的來源題材，拓展地域、人生階段、工作時間及延後接觸分支。', 'H397檢索2011年校園活動以外的成員個人／團體話題，優先找有同期來源的電視、單曲或地方活動。');
write('TASKS.md', tasks);

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.member_date_evidence_facts = register.date_evidence.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks; summary.history_matrix_gaps = matrix.counts.gap;
writeJson(files.sources, sources); writeJson(files.claims, claims); writeJson(files.events, events);
writeJson(files.members, memberEvents); writeJson(files.summary, summary); writeJson(files.matrix, matrix);
writeJson(files.coverage, coverage); writeJson(files.register, register); write(files.validator, validator);
console.log(JSON.stringify({ batch: 'H396', sourcesAdded: 3, claimsAdded: 4, groupEventsAdded: 2, memberCandidatesAdded: memberRows.length,
  distinctMemberIdentities: names.length, newMemberYears: 0, datePresenceFactsAdded: dateFacts.length,
  topicCampaign: 7, topicMemories: 6, totals: { sources: sources.length, claims: claims.length, groupEvents: events.length,
    memberCandidates: memberEvents.length, datePresenceFacts: register.date_evidence.length, matrix: matrix.counts },
  backup: backupDir }, null, 2));
