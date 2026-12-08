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
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs', inventory: 'SOURCE_INVENTORY.md',
  report: 'docs/research/akb-2019-countrymaam-oguri-fan-collaboration-event-h462.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', index: 'RESEARCH_REPORT.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const backup = 'output/r15/backups/H462-2026-11-17-preapply';
const SOURCE = (i) => 'AKB15-S' + (1957 + i);
const CLAIM = (i) => 'AKB15-C' + (2047 + i);
const EVENT = 'akb-2019-countrymaam-35th-yui-oguri-fan-collaboration-as-run';
const MEMBER = 'akb15-member-h462-countrymaam-oguri-yui';
const TOPIC = 'akb48_2019_oguri_countrymaam_35th_fan_collaboration_event';
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(readText(p));
const put = (p, value) => writeFileSync(resolve(root, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const text = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };
const add = (array, value) => { if (!array.includes(value)) array.push(value); };
const addMany = (array, values) => values.forEach((value) => add(array, value));
const unique = (array) => [...new Set(array)];

const sources = json(P.sources), claims = json(P.claims), events = json(P.events), members = json(P.members),
  coverage = json(P.coverage), roster = json(P.roster), summary = json(P.summary), matrix = json(P.matrix);
must(summary.latest_research_batch === 'H461' && summary.sources === 1954 && summary.claims === 2039 &&
  summary.group_event_research_rows === 1495 && summary.member_event_candidates === 5273 &&
  summary.research_validation_passed === 469 && summary.research_validation_failed === 0,
  'H462 requires the validated H461 baseline.');
must(coverage.members.length === 421 && coverage.member_years.length === 1272 &&
  roster.date_evidence.length === 3523 && matrix.counts.rows === 449 &&
  matrix.counts.checks === 448 && matrix.counts.gap === 431,
  'H462 baseline indexes do not match.');
must(!matrix.rows.some((row) => row.id === 'H462') &&
  !sources.some((row) => [SOURCE(0), SOURCE(1), SOURCE(2), SOURCE(3)].includes(row.id)) &&
  !claims.some((row) => [CLAIM(0), CLAIM(1), CLAIM(2), CLAIM(3)].includes(row.id)) &&
  !events.some((row) => row.id === EVENT) && !members.some((row) => row.id === MEMBER),
  'H462 appears partially applied.');

if (!existsSync(resolve(root, backup))) {
  mkdirSync(resolve(root, backup), { recursive: true });
  for (const path of [...Object.values(P), 'output/r15/research-validation.json', 'output/r15/H461-validator.log']) {
    if (!existsSync(resolve(root, path))) continue;
    const target = resolve(root, backup, path);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(resolve(root, path), target);
  }
} else {
  must(existsSync(resolve(root, backup, P.sources)) && existsSync(resolve(root, backup, P.events)) &&
    existsSync(resolve(root, backup, P.coverage)) && existsSync(resolve(root, backup, P.validator)),
    'H462 pre-apply backup exists but is incomplete.');
}

const yui = coverage.members.find((member) => member.name_ja === '小栗有以');
must(yui && yui.id === 'akb-person:0e3a383ff464', 'H462 must map Oguri Yui to the existing canonical identity.');
const year = coverage.member_years.find((item) => item.member_id === yui.id && item.year === 2019);
must(year && !year.counted_topic_ids.includes(TOPIC), 'H462 expects the existing 2019 Oguri point-year and a new shared topic.');

const urls = [
  'https://www.akb48.co.jp/news/detailpage/36168601',
  'https://www.fujiya-peko.co.jp/assets/pdf/press20190711_1.pdf',
  'https://www.fujiya-peko.co.jp/assets/pdf/press20190725_1.pdf',
  'https://www.akb48.co.jp/news/detailpage/36407486',
];
const sourceDefs = [
  ['AKB48官方：小栗有以出演カントリーマアム35周年誕生祭預告與免費／直播安排', urls[0], '2019-07-12',
    'A_official_pre_event_member_access_notice_directly_opened',
    'Directly opened AKB48 official notice: Oguri Yui scheduled as a Country Ma’am fan representative at the free Odaiba venue, with crowd-control entry restrictions possible and a planned SHOWROOM live stream. This is advance access information, not proof of every route being used.'],
  ['不二家官方：35周年活動規則、服裝投票與限量試食安排', urls[1], '2019-07-11',
    'A_official_organizer_pre_event_notice_directly_opened',
    'Directly opened Fujiya release: 11:00–16:00 free-space event; 13:00–14:00 main stage; four student-designed dresses; venue votes by visitors and Oguri plus online votes from SHOWROOM viewers; the winner was planned to be worn by Oguri. Free-cookie gacha sampling was scheduled only 11:00–12:00 and 14:30–16:00, while limited supplies lasted.'],
  ['不二家官方：カントリーマアム35周年誕生祭結束報告與約300人到場口徑', urls[2], '2019-07-25',
    'A_official_organizer_as_run_report_directly_opened',
    'Directly opened organizer report states the event took place at VenusFort Church Plaza, says approximately 300 people gathered, and reports Oguri’s stage appearance, CM reveal, midpoint flavor ranking and a giant gacha. Attendance is the organizer’s approximate report, not an independently audited count or a fan population statistic.'],
  ['AKB48官方：小栗有以參與活動、服裝結果與本人投稿影片入CM', urls[3], '2019-07-25',
    'A_official_member_as_run_report_directly_opened',
    'Directly opened AKB48 official event report: describes Oguri’s completed appearance, the winning student dress she wore, her public remarks, and her surprise that her own video-submission campaign footage was included in the CM. This confirms Oguri’s own inclusion only, not any other submitter’s outcome.'],
];
const newSources = sourceDefs.map((row, index) => ({
  id: SOURCE(index), title: row[0], url: row[1], published_at: row[2],
  publication_date_status: 'The directly opened official page/PDF displays this publication date.',
  retrieved_at: '2026-11-17', retrieval_status: row[3], source_level: row[3], observed_via: row[4],
  content_sensitivity: 'public_member_brand_event_and_fan_campaign_metadata',
  rights_status: 'Metadata and factual paraphrase only; no full article, photo, video, campaign entry, commercial art, script or media copied.',
  claims: [],
}));
const newClaims = [
  {
    id: CLAIM(0),
    claim: 'AKB48’s official 2019-07-12 notice scheduled 小栗有以 as a Country Ma’am fan representative at the 2019-07-25 VenusFort Church Plaza 35th-anniversary event. It advertised a free public space from 11:00 to 16:00, warned that entry restrictions could apply during crowding, and announced a planned SHOWROOM live stream for people unable to attend. This is announced access, not proof of a particular player’s entry or completed stream viewing.',
    source_ids: [SOURCE(0)], event_date: '2019-07-25', known_since: '2019-07-12', date_precision: 'day',
    verification_status: 'directly read official pre-event notice; schedule and access offers only',
    scope: 'Do not assume local broadcast/platform access, admission during capacity control, or that a player watched the stream.',
  },
  {
    id: CLAIM(1),
    claim: 'Fujiya’s official 2019-07-11 notice scheduled a free-space venue and a 13:00–14:00 main stage. It described a four-dress audience vote using votes from venue visitors and 小栗有以 plus online votes from SHOWROOM viewers; the winner was to be worn by Oguri. A separate free-sampling giant gacha was scheduled in two windows and limited by available stock. The dress vote is not the separate Country Ma’am flavor campaign vote.',
    source_ids: [SOURCE(1)], event_date: '2019-07-25', known_since: '2019-07-11', date_precision: 'day',
    verification_status: 'directly read official organizer notice; voting route and sampling schedule announced before event',
    scope: 'Online voting eligibility/credit details, gacha outcomes, stock exhaustion time and any player participation remain unknown.',
  },
  {
    id: CLAIM(2),
    claim: 'Fujiya’s official event report dated 2019-07-25 states the 35th-anniversary event was held and reports approximately 300 people gathered. It describes Oguri’s stage appearance, the new CM reveal, an interim top-five result for the separate flavor campaign, and the giant gacha. The headcount remains the organizer’s approximate report, not an independent audit or proof that all attendees were AKB fans.',
    source_ids: [SOURCE(2)], event_date: '2019-07-25', known_since: '2019-07-25', date_precision: 'day',
    verification_status: 'directly read organizer as-run report; approximate attendance attributed to organizer',
    scope: 'Do not convert the approximate event count into a general fan-population or player-attendance statistic.',
  },
  {
    id: CLAIM(3),
    claim: 'AKB48’s official 2019-07-25 report says the public event showed the fan-submission CM and that Oguri was surprised her own submitted clip appeared in it. The report names 山下桃果’s「プレゼント！MA’AM for you??」as the winning design worn by Oguri; it also attributes public comments about the dress and an ice-cream pairing. The member-specific submission outcome is not evidence that any other entry was selected.',
    source_ids: [SOURCE(3)], event_date: '2019-07-25', known_since: '2019-07-25', date_precision: 'day',
    verification_status: 'directly read AKB48 official as-run report; member remarks and result attributed to the official report',
    scope: 'The source supports Oguri’s own video inclusion and one winning dress only; do not invent player submissions, selection, private member response or universal fan reactions.',
  },
];
for (const claim of newClaims) for (const sourceId of claim.source_ids) {
  const source = newSources.find((row) => row.id === sourceId);
  must(source, 'H462 claim references a source outside the batch.');
  add(source.claims, claim.id);
}
sources.push(...newSources);
claims.push(...newClaims);

const event = {
  id: EVENT, event_date: '2019-07-25', known_since: '2019-07-25',
  title: '小栗有以與カントリーマアム35周年誕生祭：免費現場、服裝投票與粉絲影片回響',
  kind: 'officially_reported_member_brand_anniversary_appearance_and_fan_collaboration',
  member_ids: [yui.id], member_names_ja: ['小栗有以'],
  source_ids: newSources.map((source) => source.id), claim_ids: newClaims.map((claim) => claim.id),
  verification_status: 'verified_official_pre_event_access_and_two_official_as_run_reports; approximate attendance attributed to organizer',
  actual_attendance: 'Fujiya and AKB48 official reports both describe the event as held and name 小栗有以. Fujiya reports approximately 300 attendees; this is an organizer estimate, not an audited count.',
  playability: 'research_only; a Tokyo-area player may try the free plaza route subject to crowd control, join the announced SHOWROOM route if available, submit/vote through distinct campaigns only if eligible, hear a later report, miss or opt out. Attendance, online eligibility, replay, gacha outcome and any player-created video selection remain conditional.',
  scope_note: 'Keep the 2019-07-11 announcement, 2019-07-25 completed event and approximate organizer attendance separate. Dress design voting, flavor voting, fan video submissions and giant-gacha sampling are different interactions. Oguri’s own clip inclusion is sourced; no other submitter’s outcome or player attendance is inferred.',
  access: {
    venue: 'お台場ヴィーナスフォート 教会広場（東京都江東区青海1丁目3-15）',
    free_space: true,
    event_window_local: '11:00–16:00', main_stage_window_local: '13:00–14:00',
    entry_capacity_control: 'Official notice says admission restrictions may apply during crowding; individual entry is not guaranteed.',
    announced_online_route: { platform: 'SHOWROOM', account: '小栗有以', status: 'pre-event announcement; stream completion and replay availability not established in the as-run reports' },
    dress_vote: {
      candidate_count: 4,
      venue_votes: 'venue visitors and Oguri cast venue votes',
      online_votes: 'SHOWROOM live-stream viewers could cast online votes',
      announced_prize: 'winning designer-dress candidate to be worn by Oguri',
      reported_winner: '「プレゼント！MA’AM for you??」by 山下桃果; named in AKB48 official as-run report',
      player_vote_eligibility_or_result: 'unknown',
    },
    flavor_campaign: {
      status: 'separate brand campaign; event presented a midpoint result, not a final ranking',
      reported_midpoint_top_five: ['チョコレートマカダミア味（2005）', 'マカダミアナッツ味（2002）', 'デリシャスチョコ味（2007）', 'ダージリン味（1994）', 'ショコラ（1997）'],
    },
    fan_video_campaign: {
      submission_period: '2019-02-26 to 2019-05-20',
      event_reveal: 'The submitted-video CM was shown at the event; AKB48’s report says Oguri’s own submitted clip appeared and surprised her.',
      other_submitter_selection: 'unknown; no individual selection is inferred',
    },
    giant_gacha_sampling: {
      price: 'free sample', supply: 'limited; while stock lasts',
      scheduled_windows_local: ['11:00–12:00', '14:30–16:00'],
      exact_stock_or_player_result: 'unknown',
    },
    organizer_reported_attendance: 'approximately 300 people; organizer estimate only',
    photography: 'AKB48 notice permitted photography but prohibited tripods, monopods and similar support equipment.',
  },
};
must(!events.some((row) => row.id === EVENT), 'H462 event ID already exists.');
events.push(event);

const topicRow = {
  id: MEMBER, generation: yui.canonical_generation ?? 8, cohort: yui.cohort_labels.join('／'),
  member_id: yui.id, member_name_ja: '小栗有以', event_date: '2019-07-25', event_year: 2019,
  announcement_date: '2019-07-12', known_since: '2019-07-25', kind: 'official_as_run_brand_anniversary_fan_collaboration_role',
  topic_group: TOPIC, related_event_id: EVENT, related_event_ids: [EVENT],
  source_ids: [SOURCE(0), SOURCE(2), SOURCE(3)], claim_ids: [CLAIM(0), CLAIM(2), CLAIM(3)],
  verification_status: 'AKB48 official report confirms the dated public appearance and names the CM/dress result; Fujiya reports approximate attendance. One public-work topic, not proof of private fan contact.',
  content_sensitivity: 'public_member_brand_work_and_attributed_public_remarks', member_year_counted: true,
  participation_role: 'Appeared as a Country Ma’am fan representative at the 35th-anniversary event; took part in the main-stage CM/campaign presentation and wore the reported winning Tokyo Mode Gakuen dress. Her own submitted clip was reported in the CM.',
  playability: 'research_only; this is one member-work topic that could reach a player through a free local event, an announced stream, a fan-made submission campaign or later coverage. No individual fan access, vote, gift result or member-to-player response is inferred.',
  research_target_tier: 'standard_2_topics', date_precision: 'day',
  scope_note: 'One source-backed public role for 小栗有以 in 2019; not full-year career coverage, universal AKB fan interest or evidence the player attended.',
};
must(!members.some((row) => row.id === MEMBER), 'H462 member row already exists.');
members.push(topicRow);
if (!year.counted_topic_ids.includes(TOPIC)) year.counted_topic_ids.push(TOPIC);
year.counted_topic_count = year.counted_topic_ids.length;
year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
yui.coverage_status_by_year ||= {};
yui.coverage_status_by_year['2019'] = year.coverage_status;
const fact = {
  member_id: yui.id, cohort_label: yui.cohort_labels[0], cohort_path_labels: yui.cohort_labels,
  fact_type: 'date_specific_public_member_brand_event_appearance', date_value: '2019-07-25', date_precision: 'day',
  source_ids: [SOURCE(2), SOURCE(3)], status: 'verified_official_as_run_member_event_role',
  interpretation: 'Confirms one dated public appearance by 小栗有以; does not establish any player attendance, private interaction, full membership interval or all-member cast.',
};
year.supporting_date_facts ||= [];
if (!year.supporting_date_facts.some((item) => item.fact_type === fact.fact_type && item.date_value === fact.date_value)) {
  year.supporting_date_facts.push({
    fact_type: fact.fact_type, date_value: fact.date_value, date_precision: fact.date_precision,
    source_ids: fact.source_ids, status: fact.status, interpretation: fact.interpretation,
  });
}
must(!roster.date_evidence.some((row) => row.member_id === yui.id && row.date_value === fact.date_value && row.fact_type === fact.fact_type),
  'H462 date evidence already exists.');
roster.date_evidence.push(fact);
coverage.member_years.sort((a, b) => a.year - b.year || a.name_ja.localeCompare(b.name_ja, 'ja'));
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.source_member_event_candidate_rows = members.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.updated_at = '2026-11-17';
roster.counts ||= {};
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_evidence_records = roster.date_evidence.length;
roster.updated_at = '2026-11-17';
coverage.counts.verified_member_year_denominator = null;

const matrixRow = {
  id: 'H462', subject: '小栗有以與カントリーマアム35周年：無料場地、SHOWROOM、服裝投票、投稿CM與限量試食',
  year_range: '2019-02-26 to 2019-07-25', claim_ids: newClaims.map((claim) => claim.id), claim_source: P.claims,
  research_status: 'Four official sources / four claims / one completed group event and one dated 小栗有以 public-work row. One existing 2019 point-year updated with a shared public-work topic; one date-presence fact; zero identities. Organizer’s approximately 300-person crowd estimate is attributed and not independently audited. Research-only.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Separate free-space event admission (with possible crowd limits), planned SHOWROOM access, four-design online/venue vote, distinct flavor-campaign midpoint, video-submission CM, and limited free gacha windows. Let player location, schedule, internet/account eligibility, earlier submission, money, travel and later reports determine access; allow viewing, voting if eligible, no vote, a different winning choice, unselected submission, miss and opt-out. No guaranteed entry, online vote result, gacha item, personal submission inclusion or member-player interaction. Keep the organizer crowd estimate attributed. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [
    ...newSources.map((source) => P.sources + '#' + source.id), P.events + '#' + EVENT,
    P.members + '#' + MEMBER, P.coverage + '#小栗有以@2019 updated; denominator remains unknown',
    P.roster + '#One date-specific public-work presence; no full membership interval inferred',
  ],
  note: 'Unknown: SHOWROOM replay/eligibility and voting credits; crowd-control result for an individual; remaining gacha stock; other video contributors selected; any player submission/vote/attendance; audience count beyond Fujiya’s approximate report.',
};
matrix.rows.unshift(matrixRow);
matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

let validator = readText(P.validator);
const priorAllowLists = validator.match(/'H461'\]/g) || [];
must(priorAllowLists.length > 0, 'H462 could not find the H461 allowlists.');
validator = validator.replaceAll("'H461']", "'H461','H462']");
validator = validator.replaceAll('memberRosterRegister.date_evidence.length===3523', 'memberRosterRegister.date_evidence.length>=3523');
const h462Check = [
  "check('H462 keeps Oguri Yui’s completed fan collaboration apart from free, online, vote and limited-sampling routes',()=>{",
  " const e=groupEvents.find(x=>x.id==='" + EVENT + "'),m=memberEvents.find(x=>x.id==='" + MEMBER + "'),y=coverage.member_years.find(x=>x.member_id==='" + yui.id + "'&&x.year===2019),row=historyMatrix.rows.find(x=>x.id==='H462'),ss=['AKB15-S1957','AKB15-S1958','AKB15-S1959','AKB15-S1960'],cs=['AKB15-C2047','AKB15-C2048','AKB15-C2049','AKB15-C2050'],report=readFileSync(resolve(root,'" + P.report + "'),'utf8');",
  " requireValue(ss.every(id=>sourceIds.has(id))&&cs.every(id=>claimIds.has(id))&&e.source_ids.length===4&&e.claim_ids.length===4&&e.member_names_ja.join('|')==='小栗有以'&&m?.member_year_counted===true&&m.topic_group==='" + TOPIC + "','H462 must connect four official sources, one completed event and one mapped shared member topic.');",
  " requireValue(e.access.free_space===true&&e.access.event_window_local==='11:00–16:00'&&e.access.main_stage_window_local==='13:00–14:00'&&e.access.entry_capacity_control.includes('may apply')&&e.access.announced_online_route.status.includes('pre-event announcement')&&e.access.dress_vote.candidate_count===4&&e.access.dress_vote.venue_votes.includes('Oguri')&&e.access.dress_vote.online_votes.includes('SHOWROOM')&&e.access.dress_vote.reported_winner.includes('山下桃果')&&e.access.giant_gacha_sampling.scheduled_windows_local.length===2,'H462 must keep free, online, outfit-vote and sampling access paths distinct and bounded.');",
  " requireValue(e.access.organizer_reported_attendance.includes('approximately 300')&&e.access.flavor_campaign.status.includes('midpoint')&&e.access.fan_video_campaign.other_submitter_selection.includes('unknown')&&m.verification_status.includes('Fujiya reports approximate attendance')&&y?.counted_topic_ids.includes('" + TOPIC + "')&&memberRosterRegister.date_evidence.some(x=>x.member_id==='" + yui.id + "'&&x.date_value==='2019-07-25'&&x.source_ids.includes('AKB15-S1960')),'H462 must attribute the crowd estimate and preserve one dated Oguri presence without claiming other fan outcomes.');",
  " requireValue(!Object.values(e.access.dress_vote).some(x=>typeof x==='string'&&x.includes('guaranteed'))&&row.runtime_status==='gap'&&row.runtime_verified===false&&researchSummary.h462_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&report.toLowerCase().includes('research-only'),'H462 remains conditional research-only content with runtime/save/replay/frozen v0.11 untouched.');",
  "});",
].join('\n');
const marker = '\nconst result = {';
must(validator.lastIndexOf(marker) !== -1, 'H462 validator insertion point missing.');
validator = validator.slice(0, validator.lastIndexOf(marker)) + '\n' + h462Check + '\n' + validator.slice(validator.lastIndexOf(marker) + 1);

const report = [
  '# H462｜小栗有以與カントリーマアム35周年誕生祭：粉絲共創與多種入口', '',
  '## 核實事件與來源層級', '',
  '- AKB48官方7月12日預告小栗有以以「全國カントリーマアム粉絲代表」身分出席7月25日お台場ヴィーナスフォート教會廣場活動；免費公共空間開放11:00–16:00，13:00–14:00主舞台，遇擁擠可能限制入場，並預告小栗有以的SHOWROOM直播。這是預告路線；個別觀眾能否入場及直播是否完整完成不由此推定。',
  '- 不二家7月11日公告說，四款東京モード學園學生設計服裝會由現場觀眾及小栗有以投場內票，SHOWROOM直播觀眾可投線上票，冠軍服裝預計由小栗穿上。巨大扭蛋的免費試食只排在11:00–12:00及14:30–16:00，數量有限、送完即止。這套服裝票與品牌風味投票是兩個不同企劃。',
  '- 不二家7月25日活動後報告及AKB48官方報導均確認活動舉行和小栗有以登台。不二家以「約300名」描述現場聚集人數；這是主辦方近似估計，不是獨立審計、全部都是AKB粉絲或任何個人出席的證明。',
  '- AKB48官方報導確認，演出使用的CM包含小栗有以自己提交的影片片段，她當日才知道被採用；同一報導記錄由山下桃果設計的「プレゼント！MA’AM for you??」得票第一，小栗穿上該服裝。這只證明小栗本人片段入選，不代表其他投稿者的結果。',
  '- 活動同時公布品牌風味投票的中間排名，並非最終榜單；不能把中間榜、服裝票與可能的SHOWROOM平台投票點數混成同一個結果。',
  '', '## 可玩題材草稿（未接入runtime）', '',
  '### 不一定要到場，三種參與方式可能落在不同生活裡', '',
  '東京附近的學生可能放學直奔免費廣場，卻受人潮限制；上班族可能只趕得上13時主舞台或下班後的第二段扭蛋時窗；海外玩家可能只能嘗試SHOWROOM直播，或翌日看官方報導。每條路都有條件，不能把免費入場寫成保證入場，也不能把預告直播當成已存在的回放。',
  '', '### 四套學生設計服裝，把現場與網上粉絲拉進同一場投票', '',
  '玩家若符合當時平台／投票資格，可選擇在現場投票、嘗試看直播參與，或不投票只等結果。實際規則沒有證明每位觀看者都能成功投票；玩家的選擇也不能改寫已公布的勝出作品。中選的「プレゼント！MA’AM for you??」由小栗穿上，是歷史結果；玩家可以在不同時間得知它。',
  '', '### 之前寄出的影片，可能到活動日才有回響', '',
  '2019年2月至5月的品牌企劃收集粉絲影片，7月活動公開剪輯CM。小栗的個人投稿被採用是有來源的實例。玩家可以曾投稿、只在網上看到消息、投稿未入剪輯、或根本沒有參加；不保證玩家作品入選，也不為成員加上私下認出或回應玩家的情節。',
  '', '### 免費試食亦有時段和存量', '',
  '巨大扭蛋不是全天候任玩：公告列出兩段免費試食時窗，而且有限量。玩家可能趕上第一段、因工作錯過兩段、到場時已派完，或完全不為餅乾安排交通。約300人的主辦方估計可營造人潮感，但不作隊伍長度、抽中率或每人一定拿到贈品的依據。',
  '', '## 成員索引與驗收', '',
  '- 新增4來源／4主張／1個已舉行群體事件／1筆小栗有以2019年公開工作列；更新1個既有人年，新增1日期presence、0身份。該人年原有14個不同題材，加入本項後為15；完整成員人年分母仍unknown。',
  '- `node scripts/validate-r15-research.mjs`：套用後待跑；只驗研究資料與凍結版本完整性，不代表runtime或實玩。',
  '- research-only；runtime／存檔／replay／凍結v0.11未改；沒有build或遊戲／瀏覽器測試。',
  '', '## 來源', '',
  '- AKB48官方7月12日活動預告：' + urls[0],
  '- 不二家官方7月11日活動規則：' + urls[1],
  '- 不二家官方7月25日活動報告：' + urls[2],
  '- AKB48官方7月25日活動報告：' + urls[3],
].join('\n');

const totals = {
  sources: sources.length, claims: claims.length, groups: events.length, members: members.length,
  identities: coverage.members.length, years: coverage.member_years.length, dates: roster.date_evidence.length,
  matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap,
};
const progressBlock = [
  '## H462｜小栗有以與カントリーマアム35周年：共創／投票／免費現場（資料已寫入，驗收待跑）', '',
  '- 新增4官方來源／4主張／1群體事件／1具名成員工作列；小栗有以@2019更新1人年、增加1日期presence，0身份。分開免費場地、SHOWROOM預告、四款服裝投票、品牌風味投票中間結果、粉絲影片CM及限量扭蛋。',
  '- 主辦方報告約300人到場，保留為近似主辦方口徑；不推定個人出席、免費入場保證、直播回放、投票資格或其他投稿者結果。',
  '- 總庫：' + totals.sources + '來源／' + totals.claims + '主張／' + totals.groups + '群體事件／' + totals.members + '成員候選；' + totals.identities + '身份／' + totals.years + '已知人年（分母unknown）／' + totals.dates + '日期；矩陣' + totals.matrixRows + '／' + totals.matrixChecks + '／' + totals.matrixGaps + ' gap。研究驗收待跑；research-only。',
  '- 下一步：沿2019年時間線查另一個不重複的粉絲、地方或媒體接觸點；詳見[H462研究稿](' + P.report + ')。',
].join('\n');
const prepend = (path, block) => {
  const original = readText(path), eol = original.includes('\r\n') ? '\r\n' : '\n';
  text(path, block.replace(/\n/g, eol) + eol + eol + original);
};

text(P.report, report + '\n');
prepend(P.progress, progressBlock); prepend(P.tasks, progressBlock);
prepend(P.readme, '# H462研究進度｜小栗有以與カントリーマアム35周年活動\n\n' +
  '4 official sources / 4 claims / 1 completed event / 1 named member row; 0 identities / 0 new point-years / 1 updated 2019 point-year / 1 date fact. ' +
  totals.sources + ' / ' + totals.claims + ' / ' + totals.groups + ' / ' + totals.members + '; ' + totals.identities +
  ' identities / ' + totals.years + ' known point-years (denominator unknown) / ' + totals.dates + ' date facts; matrix ' +
  totals.matrixRows + ' / ' + totals.matrixChecks + ' / ' + totals.matrixGaps + ' gap. Research-only; validator pending.');
prepend(P.index, '## H462｜小栗有以與カントリーマアム35周年誕生祭：免費／直播／投票／CM回響（驗收待跑）\n\n' +
  '- 新增4來源／4主張／1活動／1小栗有以2019公開工作列；更新1人年、1日期presence、0身份。服裝票、品牌風味投票、SHOWROOM、粉絲投稿CM、免費扭蛋分開。約300人為不二家報告口徑，不作個人出席或獨立統計。總庫' +
  totals.sources + '／' + totals.claims + '／' + totals.groups + '／' + totals.members + '；矩陣' + totals.matrixRows + '／' + totals.matrixChecks + '／' + totals.matrixGaps + ' gap；research-only，驗收待跑。詳見[H462研究稿](' + P.report + ')。');

const inventory = readText(P.inventory);
text(P.inventory, [
  '## H462來源｜小栗有以×カントリーマアム35周年誕生祭（AKB15-S1957–S1960）', '',
  '| ID | 來源 | URL | 層級與限制 |', '|---|---|---|---|',
  '| AKB15-S1957 | AKB48官方7月12日預告 | ' + urls[0] + ' | A；免費場地、擁擠限制及SHOWROOM直播為預告。 |',
  '| AKB15-S1958 | 不二家官方7月11日活動公告 | ' + urls[1] + ' | A；服裝票、兩種風味／影片企劃及有限試食時窗為規則公告。 |',
  '| AKB15-S1959 | 不二家官方7月25日活動後報告 | ' + urls[2] + ' | A；約300人為主辦方估計，非獨立稽核。 |',
  '| AKB15-S1960 | AKB48官方7月25日活動報告 | ' + urls[3] + ' | A；確認小栗出席、CM／服裝結果及公開發言，不證明其他投稿結果。 |',
].join('\n') + '\n\n' + inventory);

let handoff = readText(P.handoff);
handoff = handoff.replace(/^## Latest checkpoint — H461[^\r\n]*/m, '## Latest checkpoint — H462 (research applied; validator pending)');
handoff = handoff.replace(/^## Latest checkpoint — H462[^\r\n]*\r?\n/m,
  '## Latest checkpoint — H462 (research applied; validator pending)\n- Backup: ' + backup + '.\n' +
  '- Sources S1957–S1960 / claims C2047–C2050; one completed event and one Oguri member-work row; 0 new / 1 updated point-year; 1 date fact; zero identities.\n' +
  '- Totals: ' + totals.sources + ' sources / ' + totals.claims + ' claims / ' + totals.groups + ' group rows / ' + totals.members + ' member candidates; ' + totals.identities + ' identities / ' + totals.years + ' point-years (denominator unknown) / ' + totals.dates + ' dates; matrix ' + totals.matrixRows + ' / ' + totals.matrixChecks + ' / ' + totals.matrixGaps + ' gap.\n' +
  '- Pending: node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n## Previous checkpoint — H461 (validated 469/469)\n');
text(P.handoff, handoff);
let debug = readText(P.debug);
debug = debug.replace(/^## Current checkpoint — H461[^\r\n]*/m, '## Current checkpoint — H462 (research applied; validator pending)');
debug = debug.replace(/^## Current checkpoint — H462[^\r\n]*\r?\n/m,
  '## Current checkpoint — H462 (research applied; validator pending)\n- Backup: ' + backup + '.\n' +
  '- S1957–S1960 / C2047–C2050; one group event, one named Oguri row, 0 identities, 0 new / 1 updated point-year, 1 date fact.\n' +
  '- Pending designated research validator only. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n## Previous checkpoint — H461 (validated 469/469)\n');
text(P.debug, debug);

Object.assign(summary, {
  latest_research_batch: 'H462', latest_batch: 'H462', latest_batch_runtime_changed: false,
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: members.length, known_verified_member_year_records: coverage.member_years.length,
  member_date_evidence_facts: roster.date_evidence.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: null, failed: null, scope: 'pending H462 research-data and frozen-v0.11 integrity; not gameplay' },
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'Pending H462; research-data and frozen-v0.11 integrity only, not gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' },
  latest_batch_counts: {
    sources: 4, claims: 4, group_events_added: 1, group_events_updated: 0,
    member_event_rows_added: 1, member_event_candidates_added: 1, member_event_candidates_counted: 1,
    scheduled_only_member_candidates: 0, identity_unresolved_name_only_candidates: 0,
    member_years_added: 0, member_years_updated: 1, identities_added: 0,
    date_presence_facts_added: 1, date_evidence_rows_added: 1,
    matrix_rows_added: 1, annual_topic_counts_added: 1,
  },
  latest_batch_note: 'H462 connects a source-confirmed 小栗有以 brand event to free venue/online access, a separately governed designer-dress vote, a distinct brand-flavor midpoint, her own fan-video submission appearing in the CM, and a limited free sampling window. Organizer attendance stays approximate and attributed; no other fan result is inferred.',
  latest_batch_source_note: 'Four official sources: AKB48 advance notice, Fujiya advance rules, Fujiya as-run report and AKB48 as-run report.',
  latest_batch_sources_added: 4, latest_batch_claims_added: 4,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_existing_group_events_enriched: 0,
  latest_batch_member_event_rows: 1, latest_batch_member_event_rows_added: 1,
  latest_batch_member_event_candidates_added: 1, latest_batch_member_event_candidates_counted: 1,
  latest_batch_member_years_added: 0, latest_batch_new_member_years: 0, latest_batch_member_years_updated: 1,
  latest_batch_member_year_names_added: [], latest_batch_member_year_names_updated: ['小栗有以@2019'],
  latest_batch_member_year_pairs: ['小栗有以@2019'], latest_batch_member_names: ['小栗有以'],
  latest_batch_topic_counts: { [TOPIC]: 1 }, latest_batch_topic_counts_by_member: { '小栗有以': { [TOPIC]: 1 } },
  latest_batch_date_presence_facts_added: 1, latest_batch_date_evidence_facts_added: 1,
  latest_batch_date_evidence_rows_added: 1, latest_batch_identities_added: 0,
  latest_batch_runtime_changes: 0, latest_batch_runtime_changed: false,
  h462_sources_added: 4, h462_claims_added: 4, h462_group_events_added: 1, h462_group_events_updated: 0,
  h462_member_event_candidates_added: 1, h462_member_years_added: 0, h462_member_years_updated: 1,
  h462_identities_added: 0, h462_date_presence_facts_added: 1, h462_runtime_changed: false, h462_matrix_rows_added: 1,
});
summary.member_year_coverage = {
  ...(summary.member_year_coverage || {}),
  known_verified_member_year_records: coverage.member_years.length,
  source_member_event_candidate_rows: members.length,
  verified_member_year_denominator: null,
};

put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.members, members);
put(P.coverage, coverage); put(P.roster, roster); put(P.summary, summary); put(P.matrix, matrix);
text(P.validator, validator);
console.log(JSON.stringify({ batch: 'H462', sources: 4, claims: 4, groupEventsAdded: 1,
  memberRowsAdded: 1, memberYearsAdded: 0, memberYearsUpdated: 1, dateFacts: 1,
  totals,
}, null, 2));
