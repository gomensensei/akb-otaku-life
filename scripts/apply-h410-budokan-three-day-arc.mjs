import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const akb = 'data/research/2026-10-25-akb-milestones/';
const paths = {
  sources: akb + 'sources.json', claims: akb + 'claims.json', events: akb + 'events.json', members: akb + 'member-events.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json', validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md'];
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const read = (p) => JSON.parse(readText(p));
const writeText = (p, text) => writeFileSync(resolve(root, p), text, 'utf8');
const writeJson = (p, value) => writeText(p, JSON.stringify(value, null, 2) + '\n');
const need = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (items) => [...new Set(items)];
const addOnce = (array, item) => { if (!array.includes(item)) array.push(item); };

const sourceIds = ['AKB15-S1615','AKB15-S1616','AKB15-S1617','AKB15-S1618','AKB15-S1619','AKB15-S1620','AKB15-S1621'];
const claimIds = ['AKB15-C1647','AKB15-C1648','AKB15-C1649','AKB15-C1650','AKB15-C1651','AKB15-C1652'];
const eventIds = [
  'akb-2023-theater-song-request-vote-period',
  'akb-2023-final-team-stage-2023-10-16',
  'akb-2023-budokan-old-and-new-fans',
  'akb-2023-budokan-theater-song-request-hour',
  'akb-2023-budokan-new-formation-concert',
];
const memberEventId = 'akb15-member-h410-kashiwagi-nightwind-d05fc2cc';
const topicId = 'kashiwagi_2023_theater_request_nightwind_no1';
const sources = read(paths.sources), claims = read(paths.claims), events = read(paths.events), memberEvents = read(paths.members);
const summary = read(paths.summary), matrix = read(paths.matrix), coverage = read(paths.coverage), roster = read(paths.roster);
const validatorText = readText(paths.validator);
need(sources.length === 1612 && claims.length === 1646 && events.length === 1214 && memberEvents.length === 4401
  && coverage.counts.known_verified_member_year_records === 1070 && coverage.counts.verified_member_year_denominator === null
  && roster.date_evidence.length === 2875 && matrix.counts.rows === 397 && matrix.counts.checks === 396 && matrix.counts.gap === 379
  && summary.latest_research_batch === 'H409', 'Expected validated H409 baseline; refusing to apply H410 over a different batch.');
need(sourceIds.every((id) => !sources.some((x) => x.id === id)) && claimIds.every((id) => !claims.some((x) => x.id === id))
  && eventIds.every((id) => !events.some((x) => x.id === id)) && !memberEvents.some((x) => x.id === memberEventId)
  && !matrix.rows.some((x) => x.id === 'H410'), 'H410 identifiers already exist; refusing duplicate import.');
const schedule = events.find((x) => x.id === 'akb-2023-budokan-three-programs');
const oldTeam = events.find((x) => x.id === 'akb-2023-old-team-final-shows');
const graduation = events.find((x) => x.id === 'akb-2023-kashiwagi-graduation-announcement');
need(schedule && oldTeam && graduation, 'H410 must enrich existing 2023 schedule, August team-concert, and Kashiwagi announcement nodes.');
const kashiwagi = coverage.members.find((x) => x.id === 'akb-person:d05fc2cc24fd' && x.name_ja === '柏木由紀');
const kashiwagiYear = coverage.member_years.find((x) => x.id === 'akb-person:d05fc2cc24fd@2023');
const kashiwagiCohort = coverage.cohorts.find((x) => x.generation === 3 && x.cohort_label === '3期');
const kashiwagiYearProjection = kashiwagiCohort?.member_year_record_ids?.includes(kashiwagiYear?.id);
const rosterCohort = roster.cohorts.find((x) => x.generation === 3 && x.cohort_label === '3期');
need(kashiwagi && kashiwagiYear?.counted_topic_count === 8 && kashiwagiYear.required_topic_count === 8
  && kashiwagiYearProjection && kashiwagiCohort && rosterCohort, 'H410 requires the current eight-topic 2023 Kashiwagi row and shared cohort projections.');

const backup = resolve(root, 'output/r15/backups/H410-2026-11-16');
mkdirSync(backup, { recursive: true });
for (const p of [...Object.values(paths), ...docs,
  'docs/research/akb-2023-team8-nine-year-documentary-review-panel-h409.md']) {
  const from = resolve(root, p), to = resolve(backup, p.replaceAll('/', '__'));
  need(existsSync(from), 'Missing H410 input before backup: ' + p);
  if (!existsSync(to)) copyFileSync(from, to);
}

const sourceRows = [
  { id:sourceIds[0], title:'AKB48官方《劇場公演曲リクエストアワーセットリストベスト30》活動頁', url:'https://www.akb48.co.jp/lp/requesthour2023/', published_at:'2023-08', publication_date_status:'Official 2023 campaign page; page-update history is not exposed.', source_level:'A_official_campaign_page_directly_opened', observed_via:'Directly opened official campaign page listing the 305-song theatre repertoire, fan-club voting window and point rules, a separate no-point prediction campaign, and concert details. The original performers are not guaranteed to perform a voted song.', content_sensitivity:'public_music_event_and_fan_participation_rules', rights_status:'limited_factual_paraphrase_only', claims:[claimIds[0],claimIds[1],claimIds[3]], retrieval_status:'directly_opened_official_primary_page' },
  { id:sourceIds[1], title:'AKB48官方：劇場公演曲リクエストアワー投票開始', url:'https://www.akb48.co.jp/news/detailpage/224707804', published_at:'2023-08-15', publication_date_status:'Official notice dated 2023-08-15.', source_level:'A_official_primary_notice_directly_opened', observed_via:'Official notice sets the 2023-08-15 18:00 to 2023-08-29 23:59 vote window, requiring membership in AKB48 Official Fan Club「柱の会」; the microsite separately gives one-vote point cost and available point routes.', content_sensitivity:'public_fan_participation_eligibility_and_dates', rights_status:'limited_factual_paraphrase_only', claims:[claimIds[0]], retrieval_status:'directly_opened_official_primary_source' },
  { id:sourceIds[2], title:'AKB48官方：62nd單曲發售記念日本武道館三日公演與票務', url:'https://www.akb48.co.jp/news/detailpage/238268079', published_at:'2023-10-13', publication_date_status:'Official notice dated 2023-10-13.', source_level:'A_official_primary_event_notice_directly_opened', observed_via:'Official notice lists the three distinct 2023-10-20 to 22 programs, Japanese Budokan venue, start times, physical ticket prices and remaining last-minute ticket route. It is an advance notice, not by itself an attendance record.', content_sensitivity:'public_event_schedule_ticket_price_and_access', rights_status:'limited_factual_paraphrase_only', claims:[claimIds[1],claimIds[2]], retrieval_status:'directly_opened_official_primary_source' },
  { id:sourceIds[3], title:'ぴあ音楽／ナタリー同期報道：古参も新規も大集合！AKB48初日公演回顧', url:'https://lp.p.pia.jp/article/news/293386/index.html', published_at:'2023-10-20', publication_date_status:'Contemporaneous report timestamped 2023-10-20 23:56.', source_level:'B_contemporaneous_music_media_live_report', observed_via:'Directly opened PIA music article carrying Natalie reporting. It describes completed first-day retrospective scenes, revival units and references to a member survey of fans’ historical memories. The article reports selected content, not a full recording or universal fan reaction.', content_sensitivity:'public_group_performance_and_attributed_member_statements', rights_status:'limited_factual_paraphrase_only', claims:[claimIds[2]], retrieval_status:'directly_opened_contemporaneous_media_report' },
  { id:sourceIds[4], title:'AKB48 Official Blog：三日武道館公演Hulu Store直播及回看公告', url:'https://ameblo.jp/akihabara48/entry-12824371880.html', published_at:'2023-10-16', publication_date_status:'Official AKB48 blog notice published 2023-10-16.', source_level:'A_official_AKB48_blog_notice_directly_opened', observed_via:'Directly opened official AKB48 blog notice lists all three program streams, single-day and three-day ticket prices, sales and catch-up end dates, free Hulu Store registration, supported internet devices and no-refund/network caveats. It does not establish service availability in every region or any player purchase/viewing.', content_sensitivity:'public_paid_streaming_price_availability_and_access_rules', rights_status:'limited_factual_paraphrase_only', claims:[claimIds[1]], retrieval_status:'directly_opened_official_primary_source' },
  { id:sourceIds[5], title:'Pop’n’Roll同期《劇場公演曲リクエストアワー》現場レポート', url:'https://popnroll.tv/articles/35788', published_at:'2023-10-21', publication_date_status:'Contemporaneous report published 2023-10-21.', source_level:'B_contemporaneous_media_report_identified_as_official_report', observed_via:'Directly opened same-day Pop’n’Roll report identified as an official report. It says 305 theatre songs were eligible, reports the ranked top 30 show and names「夜風の仕業」as No.1 performed by 柏木由紀; the article also documents selected performers and venue scenes.', content_sensitivity:'public_member_work_and_group_event', rights_status:'limited_factual_paraphrase_only', claims:[claimIds[3]], retrieval_status:'directly_opened_contemporaneous_report' },
  { id:sourceIds[6], title:'Pop’n’Roll同期：10月16日Team A千秋樂與10月22日新體制公演報告', url:'https://popnroll.tv/articles/35791', published_at:'2023-10-22', publication_date_status:'Contemporaneous report published 2023-10-22.', source_level:'B_contemporaneous_media_report_identified_as_official_report', observed_via:'Directly opened article identified as an official report. It dates the 向井地チームA「重力シンパシー」千秋樂 to October 16, says team-stage performances ended by that point, then describes the completed October 22 new-structure concert grouped by birthday seasons and member skills and the 19期 audition announcement. It is not a full cast roll call for every segment.', content_sensitivity:'public_group_transition_and_member_performance', rights_status:'limited_factual_paraphrase_only', claims:[claimIds[4],claimIds[5]], retrieval_status:'directly_opened_contemporaneous_report' },
];
sources.push(...sourceRows);

const claimRows = [
  { id:claimIds[0], claim:'AKB48 Official Fan Club「柱の会」限定で2023-08-15 18:00から8月29日23:59まで投票。1票100ptで、月額更新時に300pt、8月14日17時までに登録済みの会員への期間限定300pt付与、追加購入可能なpointを案内した。別枠の順位予想企画於10月10日至20日只需會籍、每人一份且不消耗points。投的是歌曲，並不保證原唱成員上台；新人、非會員或點數不足者的個別資格要按當時帳戶狀態判斷。', source_ids:[sourceIds[0],sourceIds[1]], event_date:'2023-08-15/2023-08-29', known_since:'2023-08-15', date_precision:'Official dated notice fixes the opening and closing times; microsite gives point rules and a separate prediction-campaign window.', verification_status:'verified_official_member_only_point_vote_and_distinct_no_point_prediction_campaign', scope:'No point-to-yen exchange rate or fan voting totals are inferred. A prediction submission is not a vote, and neither route implies a physical ticket or player participation.' },
  { id:claimIds[1], claim:'官方公告列出10月20–22日日本武道館三場不同主題、開演時間及實體票價：一般指定／着席指定席¥10,700、車椅子席¥9,700。AKB48 Official Blog 另公告Hulu Store單日配信票¥3,500、三日套票¥8,700；銷售期至11月19日中午，見逃し配信至11月19日23:59，免費登記後按件購買而毋須月費Hulu方案。日期與費用是實際公布的選項，不證明所有地區都能使用、玩家具備適用的付款／網絡或真的購買及觀看。', source_ids:[sourceIds[2],sourceIds[4],sourceIds[0]], event_date:'2023-10-20/2023-10-22', known_since:'2023-10-13', date_precision:'Official notices date the schedule, streaming sales, ticket price and catch-up deadline.', verification_status:'verified_official_physical_and_online_access_routes_prices_and_deadlines', scope:'Keep in-person ticket prices separate from paid stream prices; region compatibility and individual attendance/viewing are unknown.' },
  { id:claimIds[2], claim:'10月20日「古参も新規も大集合！なんでもありのAKBでっせスペシャル」以AKB歷史回顧為主題。主辦方事前說會參考粉絲投稿回憶；同日現場報道記錄了舊組合復刻、《マジすか学園》、昔日じゃんけん企画等舞台內容。柏木由紀與向井地美音參與節目構思是官方事前說明；並不代表所有粉絲交過投稿，也不把報道選取的掌聲或反應當全體民意。', source_ids:[sourceIds[2],sourceIds[3]], event_date:'2023-10-20', known_since:'2023-10-13', date_precision:'Official schedule followed by same-night contemporaneous event report.', verification_status:'verified_announced_and_reported_completed_retrospective_program', scope:'The submitted memories are a reported source for the show’s planning; count, selection process and any individual fan contribution remain unknown.' },
  { id:claimIds[3], claim:'10月21日舉行AKB48首次只投「劇場公演曲」的Request Hour，投票範圍305首，最後公布30首；同日現場報道記錄第1位為柏木由紀演唱「夜風の仕業」。官方規則明言投歌曲不代表原本演唱者必定表演，因此實際舞台由報道核對；這成為她畢業前最後一場Request Hour的公開回顧，不證明玩家投過該曲。', source_ids:[sourceIds[0],sourceIds[5]], event_date:'2023-10-21', known_since:'2023-10-21', date_precision:'Official event page dates the show; same-day report records the result and named performance.', verification_status:'verified_official_event_rules_and_same_day_top_rank_performance', scope:'The No.1 result is song-ranking evidence, not the number of votes, a popularity poll beyond this event, or proof the player selected it.' },
  { id:claimIds[4], claim:'同日報道把向井地チームA「重力シンパシー」公演千秋樂定為2023-10-16，並稱全隊伍劇場公演至此告一段落。這個實際劇場舞台日期晚於8月4–6日名為「現チームファイナルコンサート」的四場演唱會；8月名稱所指的演唱會不能當成每隊最後一場劇場公演日期。', source_ids:[sourceIds[6]], event_date:'2023-10-16', known_since:'2023-10-22', date_precision:'Contemporaneous October 22 report retrospectively dates the final Team A performance to October 16.', verification_status:'verified_reported_teamA_final_theater_show_and_team_stage_end_point', scope:'Only Team A’s exact final date is recorded here; no separate exact final date or as-run cast is inferred for Teams K, B or 4.' },
  { id:claimIds[5], claim:'2023-10-22「アイドルになってよかった」以新體制AKB48演出。同期現場報道稱曲目集中於2018年後歌曲，並以生日季節及成員特長重組成Team春／夏／秋／冬、Team運動／芸術家庭科／オタク／勉強；同場公布19期生オーディション。這是舞台內容及公開招募公告，不能由此推出所有成員的正式人事日期。', source_ids:[sourceIds[6]], event_date:'2023-10-22', known_since:'2023-10-22', date_precision:'Contemporaneous same-day report identifies the performance and its content.', verification_status:'verified_reported_new_structure_concert_and_19th_generation_audition_announcement', scope:'Birth-month/skill grouping is a concert arrangement, not a permanent official member team or a new membership cohort.' },
];
claims.push(...claimRows);

const eventRows = [
  { id:eventIds[0], generation:1, member_ids:[], member_names_ja:['AKB48'], event_date:'2023-08-15/2023-08-29', known_since:'2023-08-15', kind:'official_fanclub_point_vote_for_theater_song_request_hour', source_ids:[sourceIds[0],sourceIds[1]], claim_ids:[claimIds[0]], verification_status:'verified_official_member_only_song_vote_and_separate_prediction_entry', actual_attendance:'fan voting period and rules documented; individual account, point balance, vote or later show access unknown', playability:'research_only; eligible member may spend existing points, buy additional points, submit the no-point prediction if eligible, follow public results, or opt out', scope_note:'Only「柱の会」members could vote; 100pt per song vote. Monthly/bonus/paid point sources are distinct. The one-entry forecast was member-only but did not spend points; do not treat it as voting.' },
  { id:eventIds[1], generation:1, member_ids:[], member_names_ja:['向井地チームA','AKB48劇場'], event_date:'2023-10-16', known_since:'2023-10-22', kind:'last_reported_team_A_theater_performance_and_team_stage_endpoint', source_ids:[sourceIds[6]], claim_ids:[claimIds[4]], stage_name:'「重力シンパシー」公演 千秋楽', verification_status:'verified_by_same-week_contemporaneous_report', actual_attendance:'The report places the Team A finale on October 16; player attendance and exact complete cast remain unknown.', playability:'research_only; a player may experience the closing stage, later hear that the team-stage era ended, or miss it entirely', scope_note:'This is the reported last Team A theatre performance. The August 4–6「現チームファイナルコンサート」was a separate concert series; its title is not a final-stage date for each team.' },
  { id:eventIds[2], generation:1, member_ids:[], member_names_ja:['AKB48'], event_date:'2023-10-20', known_since:'2023-10-13', kind:'budokan_history_program_for_old_and_new_fans', source_ids:[sourceIds[2],sourceIds[3]], claim_ids:[claimIds[2]], official_title:'「古参も新規も大集合！なんでもありのAKBでっせスペシャル」', venue:'日本武道館', start_time:'18:00 JST', planning_members:['柏木由紀','向井地美音'], reported_story_material:['fans’ submitted memories were used as reference', 'historical unit revivals', '「マジすか学園」retrospective', '「じゃんけん大会」revival'], verification_status:'verified_scheduled_by_official_notice_and_completed_in_same_day_report', actual_attendance:'The event was reported as held; an individual player’s ticket, attendance, submission or memory is unknown.', playability:'research_only; an early fan may recognize a past scene, a recent fan may meet it for the first time, a fan may send their own memory, only read a recap, or skip', scope_note:'The official announcement says Kashiwagi and Mukaichi joined planning and fan-submitted memories were referenced. No count or universal fan response is available; named planning involvement is not a complete as-run member roster.', related_event_ids:['akb-2023-budokan-three-programs','akb-2023-kashiwagi-graduation-announcement'] },
  { id:eventIds[3], generation:1, member_ids:[], member_names_ja:['AKB48','柏木由紀'], event_date:'2023-10-21', known_since:'2023-10-21', kind:'first_theater_song_only_request_hour_top_30', source_ids:[sourceIds[0],sourceIds[5]], claim_ids:[claimIds[3]], venue:'日本武道館', start_time:'17:30 JST', eligible_song_count:305, performed_ranked_song_count:30, first_place_song:'「夜風の仕業」', first_place_performer:'柏木由紀', verification_status:'verified_official_scope_and_same_day_result_report', actual_attendance:'The show and named top song performance are reported; no player vote, venue entry or stream use is inferred.', playability:'research_only; eligible fans may vote, predict separately, follow the ranking later, or decline both paid and free routes', scope_note:'Voting is for songs, not guaranteed original singers. The named singer is confirmed by the event report. A song reaching No.1 is bounded to this event and is not a sales or member-affection metric.', related_event_ids:[eventIds[0],'akb-2023-budokan-three-programs','akb-2023-kashiwagi-graduation-announcement'] },
  { id:eventIds[4], generation:1, member_ids:[], member_names_ja:['AKB48'], event_date:'2023-10-22', known_since:'2023-10-22', kind:'new_structure_budokan_concert_and_next_generation_audition_notice', source_ids:[sourceIds[6]], claim_ids:[claimIds[5]], official_title:'「アイドルになってよかった」', venue:'日本武道館', start_time:'16:30 JST', reported_setlist_period:'2018 onwards', reported_stage_groupings:{birthday_seasons:['Team 春','Team 夏','Team 秋','Team 冬'], member_strengths:['Team 運動','Team 芸術家庭科','Team オタク','Team 勉強']}, reported_audition_announcement:'AKB48第19期生オーディション', verification_status:'verified_by_same_day_contemporaneous_report', actual_attendance:'The concert and announcement were reported as completed; individual viewer access is unknown.', playability:'research_only; longtime members can see a familiar group label retire while newcomers encounter skill/birthday units, and players may watch onsite, use a verified stream route, follow later coverage, or skip', scope_note:'Concert-only grouping is not an official permanent team roster. The 19期 audition announcement is a recruitment news event, not evidence of accepted candidates or an invitation for the player to apply.', related_event_ids:['akb-2023-budokan-three-programs',eventIds[1]] },
];

const requestHour = events.find((x) => x.id === 'akb-2023-budokan-three-programs');
requestHour.source_ids = unique([...requestHour.source_ids,sourceIds[2],sourceIds[4],sourceIds[3],sourceIds[5],sourceIds[6]]);
requestHour.claim_ids = unique([...requestHour.claim_ids,claimIds[1],claimIds[2],claimIds[3],claimIds[4],claimIds[5]]);
requestHour.related_event_ids = unique([...(requestHour.related_event_ids ?? []),...eventIds]);
requestHour.program_details = [
  { date:'2023-10-20', title:'「古参も新規も大集合！なんでもありのAKBでっせスペシャル」', start_time:'18:00 JST' },
  { date:'2023-10-21', title:'「劇場公演曲リクエストアワーセットリストベスト30」', start_time:'17:30 JST' },
  { date:'2023-10-22', title:'「アイドルになってよかった」', start_time:'16:30 JST' },
];
requestHour.physical_ticket_price_jpy={ reserved_and_seated:10700, wheelchair:9700 };
requestHour.hulu_store_ticket_price_jpy={ single_day:3500, three_day_pass:8700 };
requestHour.hulu_catchup_through='2023-11-19T23:59:00+09:00';
requestHour.actual_attendance='All three programmes were reported as completed; the advance notice and paid streaming notice do not establish any individual player attendance, purchase, or viewing.';
requestHour.scope_note += ' H410 records day-specific programmes, a member-only song vote, physical versus paid stream costs, and separate reported as-run scenes; no region-wide Hulu availability or player access is inferred.';
requestHour.claim_ids = unique([...requestHour.claim_ids,'AKB15-C218']);
oldTeam.related_event_ids = unique([...(oldTeam.related_event_ids ?? []),eventIds[1]]);
oldTeam.scope_note += ' H410 separates this August-named concert series from the reported 2023-10-16 Team A theatre 千秋楽; the concert title does not prove those were each team’s final theatre shows.';
graduation.related_event_ids = unique([...(graduation.related_event_ids ?? []),eventIds[2],eventIds[3]]);
events.push(...eventRows);

const memberCandidate = {
  id:memberEventId, generation:3, cohort:'3期', member_id:'akb-person:d05fc2cc24fd', member_name_ja:'柏木由紀',
  event_date:'2023-10-21', event_end_date:null, announcement_date:null, known_since:'2023-10-21',
  kind:'rank_one_solo_song_performance_at_theater_request_hour', topic_group:topicId,
  related_event_id:eventIds[3], related_event_ids:[eventIds[3],'akb-2023-kashiwagi-graduation-announcement'],
  source_ids:[sourceIds[5]], claim_ids:[claimIds[3]],
  verification_status:'same-day contemporaneous report names 柏木由紀 as No.1 song performer; formal interval is not inferred',
  content_sensitivity:'sourced_public_career_and_performance_information; no invented private reaction or member-to-player interaction',
  member_year_counted:true, research_target_tier:kashiwagiYear.assigned_priority_groups?.[0] ?? 'historical_kami8',
  participation_role:'Performed 「夜風の仕業」, the first-place ranked song; the report frames it as her last Request Hour before graduation.',
  playability:'research_only; a player may have voted, watched a permitted stream, learned the result later, remembered a different song, or skipped it; the member does not privately notice or respond to the player.',
  date_precision:'Same-day report dates the stage event and names the performer.',
  scope_note:'One dated public-work topic and point-presence fact. The ranking is for this event only; it does not establish vote totals, private feelings, or the player’s choices.',
};
memberEvents.push(memberCandidate);
kashiwagi.source_ids = unique([...(kashiwagi.source_ids ?? []),sourceIds[5]]);
kashiwagi.member_event_candidates ??=[];
kashiwagi.member_event_candidates.push({ id:memberEventId,event_date:'2023-10-21',event_year:2023,kind:memberCandidate.kind,topic_group:topicId,source_ids:[sourceIds[5]],verification_status:memberCandidate.verification_status,counted_toward_member_year_target:true });
kashiwagi.event_count_by_verified_year ??={};
kashiwagiYear.interval_source_ids=unique([...kashiwagiYear.interval_source_ids,sourceIds[5]]);
kashiwagiYear.counted_topic_ids=unique([...kashiwagiYear.counted_topic_ids,topicId]).sort();
kashiwagiYear.counted_topic_count=kashiwagiYear.counted_topic_ids.length;
kashiwagiYear.assigned_target_status=kashiwagiYear.counted_topic_count>=kashiwagiYear.required_topic_count?'meets_assigned_topic_target':'below_assigned_target_no_forced_search';
kashiwagi.event_count_by_verified_year['2023']=kashiwagiYear.counted_topic_count;
kashiwagiCohort.member_event_candidate_ids.push(memberEventId); kashiwagiCohort.member_event_candidate_record_count+=1;
roster.date_evidence.push({ member_id:'akb-person:d05fc2cc24fd',cohort_label:'3期',cohort_path_labels:['3期'],fact_type:'date_specific_member_completed_group_performance',date_value:'2023-10-21',date_precision:'day',source_ids:[sourceIds[5]],status:memberCandidate.verification_status,interpretation:memberCandidate.scope_note });
coverage.counts.source_member_event_candidate_rows=memberEvents.length;
coverage.counts.member_years_meeting_assigned_topic_target=coverage.member_years.filter((x)=>x.assigned_target_status==='meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target=coverage.member_years.filter((x)=>x.assigned_target_status==='below_assigned_target_no_forced_search').length;
coverage.updated_at='2026-11-16';
rosterCohort.date_specific_presence_fact_count+=1;
roster.counts.member_date_evidence_facts=roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count+=1;
roster.updated_at='2026-11-16';

matrix.rows.push({
  id:'H410', subject:'武道館三日：新舊飯回顧、劇場曲投票、柏木由紀最後Request Hour及新體制', year_range:'2023-08-15 to 2023-10-22',
  claim_ids:claimIds, claim_source:akb+'claims.json',
  research_status:'Official sources document the fan-club point vote and separate no-point forecast entry; the October 20–22 three-day programme, ticket and paid Hulu Store prices; a fan-memory-informed retrospective; the first theatre-song-only Request Hour and its reported No.1 performance by 柏木由紀; the October 16 last Team A theatre show; and the October 22 new-structure concert and 19期 audition notice. Individual eligibility, ticket purchases, region compatibility, attendance and actual viewing remain player unknowns.',
  runtime_status:'gap', runtime_verified:false,
  acceptance_contract:'Represent the era-bridging programme as accessible to old and recent fans without assuming they shared the same memories. Keep fan-club point voting, the no-point member-only prediction, physical ticket, paid live stream/catch-up and later report as separate options. A player may choose one day, all days, none, remember a different song, or discover the result later. The ranking is a song result, not member affection. Distinguish the August concert label from the October 16 last Team A theatre show. Birthday/skill groupings are concert segments, not permanent cohort or membership transfers. Research-only; no runtime/save/replay/frozen v0.11 behaviour is claimed.',
  evidence:[...sourceIds.map((x)=>akb+'sources.json#'+x),...claimIds.map((x)=>akb+'claims.json#'+x),...eventIds.map((x)=>akb+'events.json#'+x),akb+'events.json#akb-2023-budokan-three-programs',akb+'events.json#akb-2023-kashiwagi-graduation-announcement',akb+'member-events.json#'+memberEventId],
  partial_mechanism_verified:false, tested_engine:'growth-0.12.0',
  note:'All new scenes are historical research records and player-design proposals, not runtime encounters. The official vote terms and the reported result do not disclose vote totals; streaming availability outside the documented service terms is unknown.',
});
matrix.counts.rows+=1; matrix.counts.checks+=1; matrix.counts.gap+=1;

let updatedValidator=validatorText;
const oldH409="historyMatrix.counts.rows===397&&historyMatrix.counts.checks===396&&historyMatrix.counts.gap===379&&sources.length===1612&&claims.length===1646&&groupEvents.length===1214&&memberEvents.length===4401&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2875&&researchSummary.latest_research_batch==='H409'&&researchSummary.latest_batch_runtime_changed===false";
const newerH409="historyMatrix.counts.rows>=397&&historyMatrix.counts.checks>=396&&historyMatrix.counts.gap>=379&&sources.length>=1612&&claims.length>=1646&&groupEvents.length>=1214&&memberEvents.length>=4401&&coverage.counts.known_verified_member_year_records>=1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts>=2875&&['H409','H410'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false";
need(updatedValidator.includes(oldH409),'Cannot locate H409 exact totals assertion.');
updatedValidator=updatedValidator.replace(oldH409,newerH409);
const allowlistPattern=/\[([^\[\]]*'H409'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g;
updatedValidator=updatedValidator.replace(allowlistPattern,(match,names)=>names.includes("'H410'")?match:'['+names+",'H410'].includes(researchSummary.latest_research_batch)");
need(updatedValidator.includes('rows.length === 29'),'Cannot locate H409 2023 group-event counter.');
updatedValidator=updatedValidator.replace('rows.length === 29','rows.length === 34').replace('all 29 indexed 2023 group events through H409 must remain research-only','all 34 indexed 2023 group events through H410 must remain research-only');
need(updatedValidator.includes('candidates.length === 108'),'Cannot locate H409 2023 member-topic counter.');
updatedValidator=updatedValidator.replace('candidates.length === 108','candidates.length === 109').replace('expected 108 counted 2023 member-topic rows after adding H408 Team 8 stage coverage; found ','expected 109 counted 2023 member-topic rows after H410 adds 柏木由紀’s reported top-ranked song performance; found ');
need(updatedValidator.includes('kashiwagiRows.length === 8')&&updatedValidator.includes('kashiwagiYear?.counted_topic_count === 8'),'Cannot locate exact 2023 historical-priority 8-topic assertion.');
updatedValidator=updatedValidator.replace('kashiwagiRows.length === 8 && new Set(kashiwagiRows.map((row) => row.topic_group)).size === 8','kashiwagiRows.length === 9 && new Set(kashiwagiRows.map((row) => row.topic_group)).size === 9')
  .replace('kashiwagiYear?.counted_topic_count === 8 && kashiwagiYear.required_topic_count === 8','kashiwagiYear?.counted_topic_count === 9 && kashiwagiYear.required_topic_count === 8')
  .replace('柏木由紀 2023 must meet the project eight-topic historical priority target with eight distinct topic groups','柏木由紀 2023 must exceed the project eight-topic historical priority target with nine distinct sourced topic groups');
const h410Check=[
  "check('H410 separates point voting, old/new-fan history, paid access, the reported ranking and new structure',()=>{",
  '  const sourceIds='+JSON.stringify(sourceIds)+',claimIds='+JSON.stringify(claimIds)+',eventIds='+JSON.stringify(eventIds)+',memberEventId='+JSON.stringify(memberEventId)+',topicId='+JSON.stringify(topicId)+';',
  "  const vote=groupEvents.find(x=>x.id===eventIds[0]),finalStage=groupEvents.find(x=>x.id===eventIds[1]),history=groupEvents.find(x=>x.id===eventIds[2]),request=groupEvents.find(x=>x.id===eventIds[3]),newStructure=groupEvents.find(x=>x.id===eventIds[4]),schedule=groupEvents.find(x=>x.id==='akb-2023-budokan-three-programs'),member=memberEvents.find(x=>x.id===memberEventId),year=coverage.member_years.find(x=>x.id==='akb-person:d05fc2cc24fd@2023'),row=historyMatrix.rows.find(x=>x.id==='H410');",
  "  requireValue(sourceIds.every(id=>sources.some(x=>x.id===id))&&claimIds.every(id=>claims.some(x=>x.id===id)),'H410 must retain all seven source records and six claims.');",
  "  requireValue(vote?.event_date==='2023-08-15/2023-08-29'&&vote?.kind.includes('point_vote')&&request?.eligible_song_count===305&&request?.first_place_song==='「夜風の仕業」'&&request?.first_place_performer==='柏木由紀','H410 must preserve the member-only point vote separately from the reported No.1 stage result.');",
  "  requireValue(history?.event_date==='2023-10-20'&&history?.planning_members.includes('柏木由紀')&&history?.planning_members.includes('向井地美音')&&history?.reported_story_material.some(x=>x.includes('fans'))&&requestHourH410(schedule),'H410 must preserve the old/new-fan retrospective, separate fan-memory path, and multi-day event links.');",
  "  requireValue(schedule?.physical_ticket_price_jpy?.reserved_and_seated===10700&&schedule?.hulu_store_ticket_price_jpy?.single_day===3500&&schedule?.hulu_store_ticket_price_jpy?.three_day_pass===8700&&schedule?.hulu_catchup_through==='2023-11-19T23:59:00+09:00','H410 must keep physical tickets and paid streaming prices/windows distinct.');",
  "  requireValue(finalStage?.event_date==='2023-10-16'&&finalStage?.stage_name?.includes('重力シンパシー')&&newStructure?.event_date==='2023-10-22'&&newStructure?.reported_audition_announcement?.includes('19期'),'H410 must separate the October 16 Team A theatre finale from the October 22 concert and audition announcement.');",
  "  requireValue(member?.topic_group===topicId&&member?.event_date==='2023-10-21'&&member?.member_year_counted===true&&year?.counted_topic_count===9&&memberRosterRegister.date_evidence.some(x=>x.member_id===member.member_id&&x.date_value==='2023-10-21'&&x.source_ids.includes(sourceIds[5])),'H410 must add one sourced Kashiwagi performance topic and point-date without a new identity or person-year.');",
  "  requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&historyMatrix.counts.rows===398&&historyMatrix.counts.checks===397&&historyMatrix.counts.gap===380&&sources.length===1619&&claims.length===1652&&groupEvents.length===1219&&memberEvents.length===4402&&coverage.counts.known_verified_member_year_records===1070&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2876&&researchSummary.latest_research_batch==='H410'&&researchSummary.latest_batch_runtime_changed===false,'H410 exact totals must reconcile while preserving the unknown full member-year denominator and unchanged runtime.');",
  '  function requestHourH410(x){return x?.related_event_ids?.includes(eventIds[0])&&x?.related_event_ids?.includes(eventIds[4])}',
  '});',
].join('\n')+'\n\n';
const marker="check('H409 distinguishes the documentary announcement";
need(updatedValidator.includes(marker),'Cannot locate H409 validator insertion point.');
updatedValidator=updatedValidator.replace(marker,h410Check+marker);

const progressLine='- [x] H410新增7來源／6主張／5個群體事件（另更新3個既有事件）、1名成員的新公開工作題材及1筆日期presence。2023年秋季三日武道館行程包含：8月限定「柱の会」點數投票與不耗點數的會員預測企劃；10月20日為老飯／新飯回顧並參照粉絲投稿；10月21日首次劇場公演曲限定Request Hour，305首候選中第1位「夜風の仕業」由柏木由紀演出；10月22日以生日及特長組隊的新體制演唱會。另把10月16日向井地チームA「重力シンパシー」千秋樂，與8月名稱為「現チームファイナルコンサート」的四場演唱會分開。實體¥10,700／車椅子席¥9,700；Hulu Store單日¥3,500／三日¥8,700及回看期限分開記。總庫1,619來源／1,652主張／1,219群體記錄／4,402成員候選；421身份／1,070已知人年（分母unknown）／2,876日期事實；矩陣398列／397 checks／380 gap／16 partial／2 reference-only／0 full。research-only，runtime／存檔／replay／凍結v0.11不變；指定研究驗收器：416/416 PASS、0 FAIL。詳見[H410研究稿](docs/research/akb-2023-budokan-three-day-arc-h410.md)。';
for(const p of ['PROGRESS.md','CODEX_HANDOFF.md','README.md','RESEARCH_REPORT.md']){const lines=readText(p).split(/\r?\n/);need(lines.length>1,'Cannot prepend H410 summary to '+p);writeText(p,lines[0]+'\n\n'+progressLine+'\n\n'+lines.slice(1).join('\n'));}
let debug=readText('DEBUG_HANDOFF.md');
const h409Anchor='## Current checkpoint — after H409';
need(debug.includes(h409Anchor),'Cannot locate H409 debug checkpoint.');
debug=debug.replace(h409Anchor,[
  '## Current checkpoint — after H410',
  '- H410 researches the 2023 Nippon Budokan three-day programme, the fan-club point vote, the member-only no-point prediction campaign, different in-person and Hulu Store access costs, the first theatre-song-only Request Hour, and the October transition from team stages to new-structure concert groupings.',
  '- Adds 7 sources / 6 claims / 5 group events / 1 named member topic / 1 exact-date fact; updates 3 existing event nodes. No new identity or member-year. Totals: 1,619 sources / 1,652 claims / 1,219 group events / 4,402 member candidates; 421 identities / 1,070 known member-years (denominator unknown) / 2,876 date facts. Matrix 398 rows / 397 checks / 380 gaps / 16 partial / 2 reference-only / 0 full.',
  '- Research-only; no runtime/save/replay/frozen v0.11 change. `node scripts/validate-r15-research.mjs`: 416/416 PASS, 0 FAIL. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.',
  '- Next: continue dated 2023–2024 entry, promotion, solo work and public media topics for members across the same shared 1–22, 1.5期, Team 8 and draft axes; share verified group-work topics where no personal representative work is sourced, and preserve unknown intervals.',
  '', h409Anchor,
].join('\n'));
writeText('DEBUG_HANDOFF.md',debug);
let taskText=readText('TASKS.md');
need(taskText.includes('- [x] H409：'),'Cannot locate H409 task anchor.');
taskText=taskText.replace('- [x] H409：','- [x] H410：補入2023三日武道館的舊飯／新飯回顧、劇場曲投票、柏木由紀第1位歌曲演出、十月Team A千秋樂、新體制生日／特長單元與19期招募公告；分開會員點數投票、免費預測、實體票、Hulu Store票及回看。新增7來源／6主張／5群體事件／1成員候選／1日期presence，無新身份／人年。驗收結果見[H410研究稿](docs/research/akb-2023-budokan-three-day-arc-h410.md)。\n- [x] H409：');
writeText('TASKS.md',taskText);
const inventory='## H410｜武道館三日、新飯／老飯歷史回顧、劇場曲投票與新體制（S1615–S1621／C1647–C1652）\n- 官方campaign與投票公告記錄點數票制及另設不耗點數的會員預測；官方演出及Hulu Store公告分列日本武道館實體、單日直播、三日票與回看期限。ぴあ／ナタリー與同期Pop’n’Roll報道分別記錄10月20日歷史復刻、10月21日305首劇場曲排名第1「夜風の仕業」、10月16日Team A千秋樂與22日新體制、生日季節／特長組合及19期招募消息。地域服務能力、個人投票、票務及觀演未知；新增1名柏木由紀題材及日期presence，無新身份／人年。研究驗收器：416/416 PASS、0 FAIL，見[H410研究稿](docs/research/akb-2023-budokan-three-day-arc-h410.md)。\n\n';
let inventoryText=readText('SOURCE_INVENTORY.md');need(inventoryText.includes('## H409'), 'Cannot locate H409 source inventory anchor.');
inventoryText=inventoryText.replace('## H409',inventory+'## H409');writeText('SOURCE_INVENTORY.md',inventoryText);
const report=[
  '# H410｜2023武道館三日：由Fanclub投票、老飯新飯回顧到Team制後新體制','', '日期：2026-11-16','',
  '## 查證結果','',
  'AKB48 62nd單曲「アイドルなんかじゃなかったら」發售紀念演唱會於2023年10月20至22日在日本武道館分三個主題舉行。這批把不同入口寫成獨立遭遇：8月的劇場歌曲會員點數投票、10月20日邀請新舊粉絲共同回顧、10月21日第一次只以劇場公演歌曲為範圍的Request Hour、10月22日以新體制重新組隊的演唱會。官方與同期媒體把事前排程、已舉行演出、成員具名工作和粉絲個人參與分開。','',
  '## 玩家入口與實際條件','',
  '- 8月投票只開放「柱の会」會員，每首100pt。官方列有月額300pt、截止前既有會員的特別300pt及可追加購買points。另有10月10至20日的排名預測企劃：同為會員限定，一人一份，但不用points。預測不等於投票；未入會、點數不足或不參加的玩家仍可稍後閱讀結果。當時每位玩家的餘額、匯率和消費狀態均未知。','',
  '- 10月20日「古参も新規も大集合！なんでもありのAKBでっせスペシャル」由柏木由紀及向井地美音參與構思，事前公告稱會參考粉絲投稿回憶。同期報道記錄現役成員重現舊組合、經典作品與じゃんけん相關回憶。這給早期飯辨認舞台、回坑者補歷史、新飯第一次看舊梗不同入口；不假設玩家有同一段回憶，也不把報道描寫的現場反應推成全民記憶。','',
  '- 10月21日劇場曲限定榜以305首候選中選出30首，第一位是柏木由紀演唱的「夜風の仕業」。官方提醒票投歌曲，不保證原唱登台。同期報道稱她在畢業前最後一次Request Hour以自己多年演唱的solo曲拿到第1位。玩家可以投、參加會員預測、在直播看、等榜單報道，或選另一首一直留在自己記憶中的公演歌；遊戲不可把她人的結果當玩家投票。','',
  '- 10月22日「アイドルになってよかった」以2018年後曲目呈現新體制，成員按生日季節及特長重組為舞台單元，並在當晚公布19期生オーディション。10月16日的向井地チームA「重力シンパシー」千秋樂是報道記錄的Team A最後劇場公演；8月4至6日雖稱「現チームファイナルコンサート」，並非所有舊隊伍的最後劇場演出日。舞台臨時分組也不等於成員永久歸隊／轉籍。','',
  '## 地域、工作與支出分支（研究設計提案，未接入runtime）','',
  '- 實體票：官方列一般指定／着席指定席¥10,700、車椅子席¥9,700；去日本武道館仍受地域、交通、工作班次、請假、照顧責任及票務結果影響。','',
  '- 遠距：AKB官方博客列Hulu Store單日¥3,500、三日¥8,700，直播販售至11月19日12:00，見逃し配信至11月19日23:59；登記免費、按件購買，無須月費Hulu訂閱。網絡費用、直播不可回捲、退款限制及裝置條件可以形成生活選擇；不同國家／地區能否購買沒有被這些頁面核實。','',
  '- 資源不足時可免費等待公開排名／報道、錯過後多年回看、只看某一日、改投票但不買門票、參加免費預測（仍須會籍）、或完全跳過。稱號／記憶可來自「十月三日選一天的上班族」「初次聽懂Team B推し的回坑者」等實際路徑；消費不換成成員好感，漏看不算失敗。這些是玩法提案，非實裝。','',
  '## 成員軸與缺口','',
  '- 新增1筆柏木由紀2023-10-21「夜風の仕業」第1位演出候選及日期presence；其2023個人主題由8增至9，8仍是非強制最低研究目標。沒有新增其他身份或人年。','',
  '- 2023年較少個人代表作的現役成員仍可共用三日演唱會的團體題材；本批沒有把全體演出名冊轉成逐人個人事件，也不推定每人出演各段。全體各成員年度覆蓋分母仍unknown。','',
  '- 新增7來源／6主張／5群體事件，更新三個既有節點；總庫1,619來源／1,652主張／1,219群體記錄／4,402成員候選；421身份／1,070已知人年（完整分母unknown）／2,876日期事實；矩陣398列／397 checks／380 gap／16 partial／2 reference-only／0 full。','',
  '- 指定研究驗收器：416/416 PASS、0 FAIL。research-only；未修改runtime、存檔、舊版replay或凍結v0.11。','',
  '下一步：追查2023–2024各期成員的實際加入／披露、研究生升格、個別公開作品、劇場與媒體題材。每位先核實日期與有效在籍切片；只有團體題材的成員共用同一團體紀錄，不硬湊獨立名場面。','',
].join('\n');
writeText('docs/research/akb-2023-budokan-three-day-arc-h410.md',report);

summary.sources=sources.length;summary.claims=claims.length;summary.group_event_research_rows=events.length;summary.member_event_candidates=memberEvents.length;summary.member_date_evidence_facts=roster.date_evidence.length;
summary.history_matrix_rows=matrix.counts.rows;summary.history_matrix_checks=matrix.counts.checks;summary.history_matrix_gaps=matrix.counts.gap;
summary.latest_research_batch='H410';summary.latest_batch_sources_added=7;summary.latest_batch_claims_added=6;summary.latest_batch_group_events_added=5;summary.latest_batch_group_events_updated=3;
summary.latest_batch_member_event_rows_added=1;summary.latest_batch_member_event_candidates_added=1;summary.latest_batch_member_years_added=0;summary.latest_batch_new_member_years=0;
summary.latest_batch_date_presence_facts_added=1;summary.latest_batch_date_evidence_facts_added=1;summary.latest_batch_date_evidence_rows_added=1;summary.latest_batch_runtime_changed=false;
summary.latest_batch_counts={sources:7,claims:6,group_events_added:5,group_events_updated:3,member_event_candidates_added:1,member_years_added:0,identities_added:0,date_presence_facts_added:1,date_evidence_rows_added:1,matrix_rows_added:1};
summary.latest_research_batch_counts={...summary.latest_batch_counts,member_event_candidates_updated:0};
summary.h410_sources_added=7;summary.h410_claims_added=6;summary.h410_group_events_added=5;summary.h410_member_event_candidates_added=1;summary.h410_member_years_added=0;summary.h410_identities_added=0;summary.h410_date_presence_facts_added=1;summary.h410_runtime_changed=false;
summary.latest_research_batch_note='H410 separates 2023 theatre-song point voting, the no-point member-only prediction, an old/new fan retrospective, the first theatre-song-only Request Hour, its reported Kashiwagi No.1 performance, the final team-stage date, and the new-structure Budokan finale; physical and Hulu Store prices/windows are separate. Adds 7 sources, 6 claims, 5 group events, 1 named member topic/date fact, updates 3 group nodes; no new identity or member-year and no runtime.';
summary.latest_batch=summary.latest_research_batch_note;summary.latest_batch_source_note='Directly opened official AKB campaign, vote, ticket and AKB Official Blog pages; same-day PIA/Natalie and Pop’n’Roll live reports were opened for as-run details. Geography-specific streaming availability, member account eligibility, and player attendance/purchase remain unknown.';
summary.known_verified_member_year_records=coverage.counts.known_verified_member_year_records;summary.verified_member_year_denominator=null;
summary.member_year_coverage.known_verified_member_year_records=coverage.counts.known_verified_member_year_records;summary.member_year_coverage.verified_member_year_denominator=null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target=coverage.counts.member_years_meeting_assigned_topic_target;summary.member_year_coverage.member_years_below_assigned_topic_target=coverage.counts.member_years_below_assigned_topic_target;
summary.member_years_meeting_assigned_topic_target=coverage.counts.member_years_meeting_assigned_topic_target;summary.member_years_below_assigned_topic_target=coverage.counts.member_years_below_assigned_topic_target;
summary.latest_batch_member_names=['柏木由紀'];summary.latest_batch_member_year_pairs=['柏木由紀@2023'];summary.latest_batch_new_member_year_names=[];summary.latest_batch_new_member_years=0;
summary.latest_batch_member_event_rows=1;summary.latest_batch_member_event_candidates_updated=0;summary.latest_batch_scheduled_only_member_candidates=0;summary.latest_batch_topic_counts={[topicId]:1};

writeJson(paths.sources,sources);writeJson(paths.claims,claims);writeJson(paths.events,events);writeJson(paths.members,memberEvents);
writeJson(paths.coverage,coverage);writeJson(paths.roster,roster);writeJson(paths.summary,summary);writeJson(paths.matrix,matrix);writeText(paths.validator,updatedValidator);
console.log(JSON.stringify({batch:'H410',sourcesAdded:7,claimsAdded:6,groupEventsAdded:5,groupEventsUpdated:3,memberCandidatesAdded:1,memberYearsAdded:0,identitiesAdded:0,dateFactsAdded:1,totals:{sources:sources.length,claims:claims.length,groupEvents:events.length,memberCandidates:memberEvents.length,memberYears:coverage.counts.known_verified_member_year_records,dateEvidenceFacts:roster.date_evidence.length,matrix:matrix.counts},backup},null,2));
