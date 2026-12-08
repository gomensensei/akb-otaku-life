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
  report: 'docs/research/akb-2020-theater-15th-anniversary-stream-asrun-h468.md',
};
const backup = 'output/r15/backups/H468-2026-11-17-preapply';
const otherFiles = ['PROGRESS.md', 'TASKS.md', 'README.md', 'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
const allTouched = [...Object.values(P), ...otherFiles];
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const put = (p, value) => writeFileSync(resolve(root, p), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };
const add = (list, item) => { if (!list.includes(item)) list.push(item); };

const sources = json(P.sources), claims = json(P.claims), events = json(P.events), members = json(P.members);
const coverage = json(P.coverage), roster = json(P.roster), summary = json(P.summary), matrix = json(P.matrix);
must(summary.latest_research_batch === 'H467' && sources.length === 1978 && claims.length === 2066 && events.length === 1505 && members.length === 5328, 'H468 expected the validated H467 baseline; stop if data changed.');
must(coverage.members.length === 421 && coverage.member_years.length === 1272 && roster.date_evidence.length === 3528 && matrix.counts.rows === 455 && matrix.counts.checks === 454 && matrix.counts.gap === 437, 'H468 point-year, date, or matrix baseline changed.');
must(!existsSync(resolve(root, backup)), 'H468 pre-apply backup already exists; inspect it before retrying.');
const backupRoot = resolve(root, backup);
mkdirSync(backupRoot, { recursive: true });
for (const file of allTouched) {
  if (!existsSync(resolve(root, file))) continue;
  mkdirSync(dirname(resolve(backupRoot, file)), { recursive: true });
  copyFileSync(resolve(root, file), resolve(backupRoot, file));
}
writeFileSync(resolve(backupRoot, 'new-files.txt'), `${P.report}\n`, 'utf8');

const sourceDefs = [
  {
    id: 'AKB15-S1981', title: 'AKB48官方：劇場15周年記念配信公布7名研究生升格',
    url: 'https://www.akb48.co.jp/news/detailpage/44699861', published_at: '2020-12-08',
    publication_date_status: 'Official news date and complete text are retained in search index; detail endpoint returned 404 during this retrieval.',
    retrieval_status: 'official_search_index_full_text_direct_detail_404_crosschecked_with_same_day_Nikkan',
    source_level: 'A_official_member_status_notice_indexed_not_currently_fetchable',
    observed_via: 'Search indexed the full dated official notice listing promotions to Team A, Team K and Team 4; Nikkan Sports independently reports the same seven names and event date. The official notice endpoint was not directly retrievable on 2026-11-17.',
  },
  {
    id: 'AKB15-S1982', title: 'Pop’n’Roll：AKB48劇場15周年記念配信當日官方活動報告',
    url: 'https://popnroll.tv/articles/13337', published_at: '2020-12-08',
    publication_date_status: 'Same-day report date displayed on the page.',
    retrieval_status: 'directly_opened_same_day_report_identifies_itself_as_official_report',
    source_level: 'B_same_day_report_republishing_official_event_report',
    observed_via: 'Directly opened; page says it carries the official report. It records the stream as held, five team representatives at the theater, remote connections, one anniversary tape on one pillar, the trainee promotions and the later concert announcement. Not an independent fan survey.',
  },
  {
    id: 'AKB15-S1983', title: '日刊スポーツ：AKB研究生7人正規成員升格與周年配信報道',
    url: 'https://www.nikkansports.com/entertainment/akb48/news/202012080000870.html', published_at: '2020-12-08',
    publication_date_status: 'Same-day report date and time displayed on the page.',
    retrieval_status: 'directly_opened_contemporaneous_report',
    source_level: 'B_contemporaneous_news_report',
    observed_via: 'Directly opened same-day report names all seven promoted research students, describes the online event and attributes brief public reactions to 本田そら, 石綿星南 and 村山彩希. No private fan interaction is inferred.',
  },
].map((source) => ({
  ...source, retrieved_at: '2026-11-17', content_sensitivity: 'public_group_anniversary_and_member_career',
  rights_status: 'Factual metadata and brief attributed paraphrase only; no photograph, full interview, stream recording or lyrics mirrored.', claims: [],
}));
must(sourceDefs.every((source) => !sources.some((row) => row.id === source.id)), 'H468 source IDs already exist.');

const claimDefs = [
  {
    id: 'AKB15-C2074',
    claim: '2020年11月15日公布的劇場15周年「98曲ソロ歌唱メドレー」屬原定方案；12月4日公告延期該公演，12月8日周年日改為18時遠端記念談話配信。同期官方活動報告及日刊スポーツ確認談話配信當日舉行；98曲接力不可寫成當日實演。',
    source_ids: ['AKB15-S161', 'AKB15-S162', 'AKB15-S1982', 'AKB15-S1983'], event_date: '2020-12-08', known_since: '2020-12-08',
    date_precision: 'separates the November plan, December 4 schedule change and December 8 as-run event',
    verification_status: 'initial plan and schedule change are official; same-day report confirms replacement stream took place',
    scope: 'Keep the original 98-song solo relay as a superseded plan. Do not infer its performance or the personal attendance of a viewer.',
  },
  {
    id: 'AKB15-C2075',
    claim: '12月8日的記念配信以劇場內各Team代表與日本各地成員遠端連線的談話形式進行；同期報告記錄宮崎美穂、込山榛香、岩立沙穂、浅井七海及大西桃香在劇場。官方事前公告所列99名是預定規模，不能單憑該數字斷言99人全部實際參與。',
    source_ids: ['AKB15-S162', 'AKB15-S1982', 'AKB15-S1983'], event_date: '2020-12-08', known_since: '2020-12-08',
    date_precision: 'same-day report of an event held; five named theater representatives only',
    verification_status: 'official schedule plus same-day report; full remote as-run roster remains unknown',
    scope: 'Five named theater representatives are distinguished from the 99-person advance announcement and the unknown actual full remote roster.',
  },
  {
    id: 'AKB15-C2076',
    claim: '同期官方活動報告記錄，大西桃香在劇場兩根象徵柱之一貼上第15條周年粉紅膠帶，並把另一根柱的貼帶留待成員日後能再次聚集時完成。這是當次報道記錄的象徵場面，不推作所有粉絲共同記憶。',
    source_ids: ['AKB15-S1982'], event_date: '2020-12-08', known_since: '2020-12-08',
    date_precision: 'event report dated the same day', verification_status: 'paraphrased from the same-day report carrying the official event report',
    scope: 'Attribute this moment to the event report; do not invent a member-private message or a universal fan reaction.',
  },
  {
    id: 'AKB15-C2077',
    claim: '2020年12月8日周年配信公布7名研究生升格：古川夏凪及本田そら至Team A、永野恵至Team K、石綿星南／蔵本美結／本間麻衣／吉橋柚花至Team 4。官方公告日期與同期日刊報道互相核對；只記公告日的公開職涯里程碑，不把它當成每人的正式加入日或全年在籍證明。',
    source_ids: ['AKB15-S1981', 'AKB15-S1983'], event_date: '2020-12-08', known_since: '2020-12-08',
    date_precision: 'dated announcement; exact administrative effective date and full-year membership interval are not asserted',
    verification_status: 'official notice indexed but detail endpoint unavailable; cross-checked against a directly opened same-day Nikkan Sports report',
    scope: 'Each named person receives one sourced shared group-work topic in a dated point-year. This does not imply player exposure, a complete year record, private interaction or affection.',
  },
];
must(claimDefs.every((claim) => !claims.some((row) => row.id === claim.id)), 'H468 claim IDs already exist.');
for (const claim of claimDefs) {
  for (const sourceId of claim.source_ids) {
    const source = sourceDefs.find((row) => row.id === sourceId) ?? sources.find((row) => row.id === sourceId);
    must(source, `${claim.id} refers to a missing source ${sourceId}.`);
    add(source.claims, claim.id);
  }
}
sources.push(...sourceDefs);
claims.push(...claimDefs);

const plan = events.find((row) => row.id === 'akb-2020-theater-15th-anniversary-remote-change');
const originalPlan = events.find((row) => row.id === 'akb-2020-theater-15th-planned-98-song-medley');
must(plan && originalPlan, 'H468 requires both the existing schedule-change and original 98-song plan rows.');
for (const sourceId of ['AKB15-S1982', 'AKB15-S1983']) add(plan.source_ids, sourceId);
add(plan.claim_ids, 'AKB15-C2074');
plan.verification_status = 'official_schedule_change plus same-day as-run reporting; replacement event held; full remote member roster remains unknown';
plan.actual_attendance = 'A same-day report says the online anniversary talk stream took place on December 8; five theater representatives are named, but the complete remote roster and an individual player’s access are not established.';
plan.scope_note = 'The announced 99-person count is scheduled scope, not proof that every member appeared. The original 98-song relay remains superseded and was not performed on this date.';

const eventId = 'akb-2020-theater-15th-anniversary-stream-as-run-and-promotions';
must(!events.some((row) => row.id === eventId), 'H468 as-run event row already exists.');
const streamEvent = {
  id: eventId, event_date: '2020-12-08', known_since: '2020-12-08',
  title: '劇場15周年日：遠端記念配信、一本だけの周年膠帶與研究生升格',
  kind: '15th_anniversary_remote_talk_event_as_run_and_trainee_promotions', member_ids: [], member_names_ja: ['AKB48'],
  member_names_scope: 'Same-day report names five representatives at the theater; the official advance notice announced 99 members, but the complete individual remote as-run roster is not established.',
  source_ids: ['AKB15-S162', 'AKB15-S163', 'AKB15-S1982', 'AKB15-S1983'],
  claim_ids: ['AKB15-C2074', 'AKB15-C2075', 'AKB15-C2076', 'AKB15-C2077'],
  verification_status: 'replacement stream held according to same-day event reporting; official notice confirms later archive access; exact individual remote roster unknown',
  actual_attendance: 'Contemporaneous report records the 18:00 talk stream, five named theater representatives and remote connections. The 99 figure was announced in advance; it is not promoted to a confirmed full as-run count. No individual player attendance is implied.',
  playability: 'research_only; a long-time fan can compare the canceled 98-song plan with the remote anniversary, a newer fan may first meet the group through the stream or trainee promotion news, and a shift-bound or overseas player may see only a later report or skip. Access is conditional; no purchase, member response or private affection is guaranteed.',
  scope_note: 'The second pillar tape, trainee promotions, schedule change and stream are sourced public events. Player memories and feelings are fictional. Keep the future 2021 concert announcement scheduled-only until separately researched.',
  access: {
    scheduled_stream_start: '2020-12-08 18:00 JST',
    announced_platforms: ['YouTube AKB48 / OUC48 official LIVE channel', 'DMM AKB48 LIVE!! ON DEMAND', 'SoftBank VR SQUARE'],
    DMM_archive_notice_date: '2020-12-09', DMM_archive_window_days: 30,
    DMM_price_and_overseas_eligibility: 'unknown', youtube_geo_availability: 'unknown',
    original_98_song_solo_relay: 'announced plan later postponed; not as-run on 2020-12-08',
    advance_announced_member_count: 99, all_99_as_run_confirmed: false,
    theater_representatives_as_reported: ['宮崎美穂', '込山榛香', '岩立沙穂', '浅井七海', '大西桃香'],
    other_remote_members_full_roster: 'unknown', reported_event_duration: 'about 2.5 hours in the same-day official-report reproduction',
    anniv_pillar_tape: '大西桃香 placed the 15th pink tape on one pillar; the second was left for a later gathering, per the report',
    promotions_announced: ['古川夏凪', '本田そら', '永野恵', '石綿星南', '蔵本美結', '本間麻衣', '吉橋柚花'],
    individual_fan_access_and_viewing: 'unknown',
  },
};
events.push(streamEvent);

const memberSpecs = [
  ['古川夏凪', 'furukawa-nazuna', 'Team A'],
  ['本田そら', 'honda-sora', 'Team A'],
  ['永野恵', 'nagano-megumi', 'Team K'],
  ['石綿星南', 'ishiwata-sena', 'Team 4'],
  ['蔵本美結', 'kuramoto-miyu', 'Team 4'],
  ['本間麻衣', 'homma-mai', 'Team 4'],
  ['吉橋柚花', 'yoshihashi-yuka', 'Team 4'],
];
const topic = 'akb48_2020_theater_15th_anniversary_stream_and_trainee_promotions';
const newMemberYears = [];
const memberRows = memberSpecs.map(([name, slug, team]) => {
  const person = coverage.members.find((row) => row.name_ja === name);
  must(person, `H468 canonical member identity missing for ${name}; do not create a duplicate identity.`);
  const existingYear = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2020);
  let year = existingYear;
  if (!year) {
    const cohort = person.cohort_labels?.[0] ?? person.cohort_label ?? 'unknown';
    const numbered = /^([1-7])期$/.exec(cohort);
    const required = numbered ? 5 : 2;
    year = {
      member_id: person.id, name_ja: name, year: 2020,
      interval_source_ids: [], preserved_evidence_record_ids: [], supporting_date_facts: [],
      cohort_label: cohort, counted_topic_count: 0, counted_topic_ids: [],
      generation: cohort === '16期' ? 16 : (numbered ? Number(numbered[1]) : null),
      assigned_priority_groups: [], reference_topic_count: required, required_topic_count: required,
      target_is_mandatory: false, coverage_status: 'below_minimum_no_forced_followup',
      assigned_target_status: 'below_assigned_target_no_forced_search',
      id: `${person.id}@2020`, cohort_labels: person.cohort_labels ?? [cohort],
    };
    must(!coverage.member_years.some((row) => row.id === year.id), `H468 point-year ID collision for ${name}.`);
    coverage.member_years.push(year);
    newMemberYears.push(name);
  }
  must(!year.counted_topic_ids.includes(topic), `H468 topic already counted for ${name}.`);
  const factType = 'date_specific_public_announcement_of_promotion_to_regular_member';
  const dateFact = {
    member_id: person.id, cohort_label: year.cohort_label, cohort_path_labels: year.cohort_labels ?? [year.cohort_label],
    fact_type: factType, date_value: '2020-12-08', date_precision: 'dated public announcement; formal effective date not asserted',
    source_ids: ['AKB15-S1981', 'AKB15-S1983'],
    status: 'official notice indexed; exact promotion names and date cross-checked against a directly opened same-day Nikkan Sports report',
    interpretation: `Supports one shared public group-work topic for ${name} in 2020 only; it does not prove a continuous membership interval, full-year activity, player exposure or private interaction.`,
  };
  must(!roster.date_evidence.some((row) => row.member_id === person.id && row.date_value === dateFact.date_value && row.fact_type === factType), `H468 duplicate date evidence for ${name}.`);
  year.counted_topic_ids.push(topic);
  year.counted_topic_count = year.counted_topic_ids.length;
  year.supporting_date_facts ||= [];
  year.supporting_date_facts.push({ fact_type: factType, date_value: dateFact.date_value, date_precision: dateFact.date_precision, source_ids: dateFact.source_ids, status: dateFact.status, interpretation: dateFact.interpretation });
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  roster.date_evidence.push(dateFact);
  person.coverage_status_by_year ||= {};
  person.coverage_status_by_year['2020'] = year.coverage_status;
  const teamPhrase = team === 'Team A' ? 'チームA' : team === 'Team K' ? 'チームK' : 'チーム4';
  return {
    id: `akb15-member-h468-promotion-${slug}`, generation: year.generation ?? null,
    cohort: year.cohort_label, member_id: person.id, member_name_ja: name,
    event_date: '2020-12-08', event_year: 2020, announcement_date: '2020-12-08', known_since: '2020-12-08',
    kind: 'research_student_promotion_to_regular_member_announced_at_theater_anniversary_stream',
    topic_group: topic, related_event_id: eventId, related_event_ids: ['akb-2020-theater-15th-anniversary-remote-change', eventId],
    source_ids: ['AKB15-S1981', 'AKB15-S1983'], claim_ids: ['AKB15-C2077'],
    verification_status: 'Official dated notice is indexed but its detail page was not fetchable; a directly opened same-day Nikkan Sports report confirms the name and announced team. This is an announcement date, not a continuous membership interval.',
    content_sensitivity: 'public_member_career_milestone', member_year_counted: true,
    research_target_tier: 'one sourced shared group-work topic in a point-year; non-mandatory reference target',
    participation_role: `官方公告公布${name}昇格為${teamPhrase}正規成員；本列記錄的是公開宣布，並非把公告前後的每項舞台工作都推定為已完成。`,
    playability: 'research_only; a player may first meet this career milestone through the anniversary stream, discover the member through a later report, remember a different era, or skip. No personal member-player response or affection is inferred.',
    date_precision: 'same-day announcement and contemporaneous report; exact administrative effective date not asserted',
    scope_note: 'One shared announcement topic, not an individual performance, complete-year record, proof of continuous membership, or a mandatory fan route.',
  };
});
members.push(...memberRows);

for (const id of ['akb-person:3c064194a64e', 'akb-person:cba459b213ea', 'akb-person:7ecbe619eba0', 'akb-person:9f2d0881f8d7', 'akb-person:8d9a6d99d4bc', 'akb-person:02b629da2281', 'akb-candidate:draft3-yoshihashi-yuka']) {
  must(coverage.members.some((row) => row.id === id), `H468 expected existing canonical member ID ${id}.`);
}
coverage.counts.source_member_event_candidate_rows = members.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.verified_member_year_denominator = null;
coverage.updated_at = '2026-11-17';
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_evidence_records = roster.date_evidence.length;
roster.updated_at = '2026-11-17';

const matrixRow = {
  id: 'H468', subject: '2020劇場15周年：98曲接力方案延期後的遠端記念配信與7名研究生升格',
  year_range: '2020-11-15 to 2020-12-08', claim_ids: claimDefs.map((claim) => claim.id), claim_source: P.claims,
  research_status: 'Three new sources / four claims / one as-run group event; seven named promotion candidates added, six new point-years and one updated point-year; full cohort-year denominator remains unknown. Research-only.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Separate the planned 98-song relay from the postponed performance and the held remote anniversary talk. Count only five named theater representatives as reported, not all 99 announced members. Record seven promotions on the announcement date without inventing formal join dates or full-year spans. Player paths include live stream, eligible later archive if available, public reports, no exposure, shift conflict, skip and delayed discovery; platform price/geo eligibility and individual player outcomes remain unknown. Research-only; runtime/save/replay/frozen-v0.11 unchanged.',
  evidence: [...sourceDefs.map((source) => `${P.sources}#${source.id}`), ...claimDefs.map((claim) => `${P.claims}#${claim.id}`), `${P.events}#akb-2020-theater-15th-planned-98-song-medley`, `${P.events}#akb-2020-theater-15th-anniversary-remote-change`, `${P.events}#${eventId}`, ...memberRows.map((row) => `${P.members}#${row.id}`)],
  note: 'Unknown: full 99-person as-run roster, exact remote participants, player viewing and geographic access, DMM price/eligibility, exact administrative effective dates, and complete member-year denominator. The 2021 concert announcement remains scheduled-only and is outside this batch.',
};
matrix.rows.unshift(matrixRow);
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

let validator = read(P.validator);
must(validator.includes("'H467'].includes(researchSummary.latest_research_batch)"), 'H468 cannot find the latest-batch allowlist.');
validator = validator.replaceAll("'H467'].includes(researchSummary.latest_research_batch)", "'H467','H468'].includes(researchSummary.latest_research_batch)");
validator = validator.replaceAll('coverageRaw.member_years.length===1272', 'coverageRaw.member_years.length>=1272');
validator = validator.replaceAll('memberRosterRegister.date_evidence.length===3528', 'memberRosterRegister.date_evidence.length>=3528');
validator = validator.replaceAll('historyMatrix.counts.rows===455', 'historyMatrix.counts.rows>=455');
validator = validator.replaceAll('historyMatrix.counts.checks===454', 'historyMatrix.counts.checks>=454');
validator = validator.replaceAll('historyMatrix.counts.gap===437', 'historyMatrix.counts.gap>=437');
const h468Check = [
  "check('H468 distinguishes the theater 15th-anniversary plan, held remote event, symbolic report and seven promotion point-years',()=>{",
  ` const planned=groupEvents.find(x=>x.id==='akb-2020-theater-15th-planned-98-song-medley'),changed=groupEvents.find(x=>x.id==='akb-2020-theater-15th-anniversary-remote-change'),live=groupEvents.find(x=>x.id==='${eventId}'),rows=memberEvents.filter(x=>x.id.startsWith('akb15-member-h468-promotion-')),row=historyMatrix.rows.find(x=>x.id==='H468'),report=readFileSync(resolve(root,'${P.report}'),'utf8');`,
  ` requireValue(Array.from({length:3},(_,i)=>sourceIds.has('AKB15-S'+(1981+i))).every(Boolean)&&Array.from({length:4},(_,i)=>claimIds.has('AKB15-C'+(2074+i))).every(Boolean)&&planned&&changed&&live&&rows.length===7,'H468 sources, claims, original plan, schedule change, as-run event and seven member candidates exist.');`,
  ` requireValue(planned.verification_status.includes('superseded')&&planned.actual_attendance.includes('postponed')&&live.access.original_98_song_solo_relay.includes('not as-run')&&live.access.advance_announced_member_count===99&&live.access.all_99_as_run_confirmed===false&&live.access.theater_representatives_as_reported.length===5,'H468 keeps the planned 98-song show, replacement stream and 99-person announcement distinct from bounded as-run evidence.');`,
  ` requireValue(rows.every(x=>x.member_year_counted===true&&x.member_id&&x.member_year_count_reason===undefined&&x.topic_group==='akb48_2020_theater_15th_anniversary_stream_and_trainee_promotions')&&rows.every(x=>coverage.member_years.find(y=>y.member_id===x.member_id&&y.year===2020)?.counted_topic_ids.includes(x.topic_group))&&rows.every(x=>memberRosterRegister.date_evidence.some(d=>d.member_id===x.member_id&&d.date_value==='2020-12-08'&&d.fact_type==='date_specific_public_announcement_of_promotion_to_regular_member')),'H468 links seven sourced promotion topics to canonical member IDs and dated point-year evidence.');`,
  ` requireValue(rows.every(x=>!coverage.member_years.find(y=>y.member_id===x.member_id&&y.year===2020)?.interval_source_ids.includes('AKB15-S1981'))&&live.access.individual_fan_access_and_viewing==='unknown'&&row.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&researchSummary.h468_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1278&&memberRosterRegister.date_evidence.length===3535&&historyMatrix.counts.rows===456&&historyMatrix.counts.checks===455&&historyMatrix.counts.gap===438&&report.includes('research-only'),'H468 records dated promotion topics without claiming continuous membership, complete access, or runtime implementation.');`,
  '});',
].join('\n');
const marker = '\nconst result = {';
must(validator.lastIndexOf(marker) >= 0 && !validator.includes("check('H468 distinguishes"), 'H468 validator insertion point is missing or already applied.');
validator = validator.slice(0, validator.lastIndexOf(marker)) + `\n${h468Check}\n` + validator.slice(validator.lastIndexOf(marker) + 1);

const total = { sources: sources.length, claims: claims.length, groups: events.length, memberRows: members.length, years: coverage.member_years.length, dates: roster.date_evidence.length, matrix: matrix.counts };
const report = `# H468｜AKB48劇場15周年：延期的98曲接力、遠端周年配信與7名研究生升格\n\n## 已核實事件層\n\n- 2020-11-15，官方最初方案是有限舞台人數、分散休息空間下的98曲個人接力；這是後來被取代的計劃，不是12月8日實演。12月4日官方公告延期特別記念公演，改在劇場15周年日18:00舉行遠端談話配信。\n- 12月8日的同期活動報告確認配信舉行：劇場內有宮崎美穂、込山榛香、岩立沙穂、浅井七海、大西桃香五位Team代表，並與日本各地成員遠端連線。事前公告的99人是預定出演數；本批沒有完整的遠端實演點名紀錄。翌日官方另宣布DMM回看限30日，不能推成免費、海外可用或任何玩家實際看過。\n- 同一報告記錄，大西桃香在劇場兩根象徵柱之一貼上第15條粉紅周年膠帶，另一根留待日後成員再次聚集時完成。這是報道記錄的具體場景；不宣稱每位粉絲都知道或有同一種感受。\n- 12月8日官方公告與日刊スポーツ同日報道確認7位研究生升格：古川夏凪、本田そら至Team A；永野恵至Team K；石綿星南、蔵本美結、本間麻衣、吉橋柚花至Team 4。官方詳頁在本次存取時回傳404，故保留官方搜尋索引與直接開啟的同期報道交叉核對。升格公告日期不等同正式加入日期或完整在籍區間。\n- 日刊スポーツ把本田そら、石綿星南、村山彩希的公開反應歸名報道；本稿不把採訪內容改成玩家與成員的虛構對話。七位升格者各新增一項共享團體題材；其他人沒有獨立個人工作時可另用有來源的團體工作，不需要硬造名場面。\n\n## 玩家遭遇草稿（research-only，未接入runtime）\n\n### 18:00的周年日，畫面裡少了一根膠帶\n\n角色原本等候周年公演與98首歌的接力企劃，幾天前看到「延期」，周年日則收到遠端談話配信資訊。故事觸發取決於角色何時開始關注AKB、是否看見通知，以及可用的時間與平台；沒有「從2005一路追到現在」的身份鎖。\n\n- **老飯剛好有空**：看見劇場代表與遠端成員連線，會把周年日期與舊劇場回憶接起來。玩家可以注意大西桃香只貼上一根柱的膠帶，也可以只記得一場改為遠端的周年活動。\n- **剛入坑的學生或新飯**：可能由推薦影片、同學轉發或新聞第一次遇到配信；七人升格消息成為一個新入口。若沒有接觸、沒看完、或更關心學校和其他興趣，都不會被自動判定為粉絲。\n- **輪班者、照顧者或海外玩家**：18:00可與工作、家庭、時差或連線條件衝突。可放棄直播、稍後看公開報道，或在官方限時回看窗口內確認平台資格；平台價格與海外使用條件未核實，不能直接寫成保證可回看。\n- **只看到後來新聞的人**：可從升格名單、周年配信或那根未貼膠帶的柱子延後認識這段歷史；後來選擇支持一位成員、關注劇場、看歌單，或不再追，都可自然合流。\n- **完全錯過或略過**：不扣忠誠、不耗虛構金錢、不失去未來入坑資格。周年節目不必是每位角色都經歷的必經事件。\n\n同一史實可以因入坑年份、年齡、家中設備、工作班表和地區而產生不同玩家記憶。成員升格是公開職涯進展；消費或觀看不會換取個人好感或私人回應。色彩、情緒和數值變化仍待runtime設計及實玩驗收。\n\n## 入庫數與未知\n\n- 新增3來源／4主張／1筆完成的團體as-run事件；更新原公告事件，原98曲方案仍保持延期前計劃。新增7個具名成員事件候選，7項均計為各自2020人年一個共享題材；其中6個新增點狀人年、吉橋柚花為既有人年更新；新增0身份及7筆日期證據。\n- 累計：${total.sources}來源／${total.claims}主張／${total.groups}群體事件／${total.memberRows}成員候選；${coverage.members.length}身份／${total.years}已知點狀人年（完整分母unknown）／${total.dates}日期證據；矩陣${total.matrix.rows}/${total.matrix.checks}/${total.matrix.gap} gap。\n- 未知：99名預定者的完整實際遠端名單、每位玩家能否觀看、直播地域限制、DMM費用／資格、所有成員完整活動年份、升格的精確行政生效時點。1–22期的年度母數仍unknown。\n- 本批為research-only。\`node scripts/validate-r15-research.mjs\`只檢查研究庫及凍結版本；runtime、存檔、replay未改，也未做遊戲實玩。\n\n## 新增來源\n\n${sourceDefs.map((source) => `- ${source.id}｜${source.title}：${source.url}（${source.source_level}）`).join('\n')}\n\n## 沿用的官方來源\n\n- AKB15-S161：${sources.find((source) => source.id === 'AKB15-S161').url}（11月15日原計劃）\n- AKB15-S162：${sources.find((source) => source.id === 'AKB15-S162').url}（12月4日延期／配信公告）\n- AKB15-S163：${sources.find((source) => source.id === 'AKB15-S163').url}（12月9日DMM 30日回看公告）\n`;
put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.members, members);
put(P.coverage, coverage); put(P.roster, roster); put(P.summary, summary); put(P.matrix, matrix); write(P.validator, validator); write(P.report, report);

Object.assign(summary, {
  latest_research_batch: 'H468', latest_batch: 'H468', latest_research_batch_date: '2026-11-17', latest_batch_runtime_changed: false, h468_runtime_changed: false,
  h468_sources_added: 3, h468_claims_added: 4, h468_group_events_added: 1, h468_group_events_updated: 1,
  h468_member_rows_added: 7, h468_identities_added: 0, h468_point_years_added: newMemberYears.length,
  h468_point_years_updated: memberSpecs.length - newMemberYears.length, h468_date_facts_added: memberSpecs.length,
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: members.length, known_verified_member_year_records: coverage.member_years.length,
  member_date_evidence_facts: roster.date_evidence.length, latest_batch_sources_added: 3, latest_batch_claims_added: 4,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 1,
  latest_batch_member_event_rows: 7, latest_batch_member_event_rows_added: 7,
  latest_batch_member_event_candidates_added: 7, latest_batch_member_event_candidates_counted: 7,
  latest_batch_member_years_added: newMemberYears.length, latest_batch_member_years_updated: memberSpecs.length - newMemberYears.length,
  latest_batch_member_names: memberSpecs.map(([name]) => name), latest_batch_new_member_year_names: newMemberYears,
  latest_batch_member_year_names_updated: memberSpecs.map(([name]) => name).filter((name) => !newMemberYears.includes(name)),
  latest_batch_date_presence_facts_added: 0, latest_batch_date_evidence_rows_added: 7,
  latest_batch_identity_records_added: 0, latest_batch_member_event_rows_promoted: 0,
  latest_batch_scheduled_only_member_candidates: 0, latest_batch_identity_unresolved_name_only_candidates: 0,
  latest_batch_counts: { sources: 3, claims: 4, group_events_added: 1, group_events_updated: 1, member_event_rows_added: 7, member_event_candidates_added: 7, member_event_candidates_counted: 7, member_years_added: newMemberYears.length, member_years_updated: memberSpecs.length - newMemberYears.length, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 7, matrix_rows_added: 1, annual_topic_counts_added: 7 },
  latest_research_batch_counts: { sources: 3, claims: 4, group_events_added: 1, group_events_updated: 1, member_event_rows_added: 7, member_event_candidates_added: 7, member_event_candidates_counted: 7, member_years_added: newMemberYears.length, member_years_updated: memberSpecs.length - newMemberYears.length, identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 7, matrix_rows_added: 1, annual_topic_counts_added: 7 },
  latest_batch_note: 'H468 separates the planned 98-song anniversary relay, the postponement and the held remote talk stream; seven promotion announcements are shared dated member topics, not continuous membership or a mandatory fan route.',
  latest_research_batch_note: 'H468 uses an official dated promotion notice indexed but not directly fetchable, same-day media reporting and an official event-report reproduction; no full 99-person as-run roster or player viewing outcome is invented.',
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'Pending H468; research-data and frozen-v0.11 integrity only, not gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' },
});
summary.member_year_coverage.known_verified_member_year_records = coverage.member_years.length;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
put(P.roster, roster);
put(P.summary, summary);

const prepend = (path, text) => write(path, `${text}\n${read(path)}`);
prepend('PROGRESS.md', `## H468｜劇場15周年遠端配信與7名研究生升格（研究已寫入，驗收待跑）\n\n- 3來源／4主張／1新增as-run群體事件＋1公告事件更新；新增7個成員題材，6新人年、1既有人年更新；0身份、7日期證據。\n- 累計${total.sources}來源／${total.claims}主張／${total.groups}群體事件／${total.memberRows}成員候選；421身份／${total.years}點狀人年（分母unknown）／${total.dates}日期；矩陣${total.matrix.rows}/${total.matrix.checks}/${total.matrix.gap} gap。\n- 研究資料research-only；指定驗收器待跑。詳見[H468研究稿](${P.report})。\n`);
prepend('TASKS.md', `## H468｜劇場15周年延期方案與遠端配信實演（驗收待跑）\n\n- [x] 區分98曲原計劃、延期公告、周年日遠端配信完成紀錄及限期DMM回看。\n- [x] 加入7名研究生升格的來源題材與公告日點狀人年；不推定正式加入日或連續在籍。\n- [x] 分出五位劇場代表、99名預告人數與未知完整遠端實演名單；保留工作／時差／錯過／略過路線。\n- [ ] 跑唯一指定研究驗收器，核對累積索引及凍結版本邊界，再更新交接。\n- [ ] runtime、存檔、replay與玩家實玩仍未驗；本批不得標示為已可玩。\n`);
prepend('SOURCE_INVENTORY.md', `## H468來源｜劇場15周年配信實演與研究生升格（AKB15-S1981–S1983）\n\n| ID | 來源 | URL | 層級與限制 |\n|---|---|---|---|\n${sourceDefs.map((source) => `| ${source.id} | ${source.title} | ${source.url} | ${source.source_level}；S1981官方詳頁目前不可直取，以同期日刊報道交叉核對。 |`).join('\n')}\n\n`);
prepend('RESEARCH_REPORT.md', `# H468研究進度｜劇場15周年遠端配信、象徵場景與升格公告\n\n3 sources / 4 claims / 1 as-run group row and 1 plan row enriched; 7 member topic rows, 6 new point-years and 1 updated point-year; 0 identities / 7 date facts. ${total.sources}/${total.claims}/${total.groups}/${total.memberRows}; 421 identities / ${total.years} point-years (denominator unknown) / ${total.dates} date facts; matrix ${total.matrix.rows}/${total.matrix.checks}/${total.matrix.gap}. Research-only; validator pending. See [H468 report](${P.report}).\n\n`);
let readme = read('README.md');
const firstLine = readme.indexOf('\n');
must(firstLine >= 0, 'README heading separator missing.');
readme = readme.slice(0, firstLine + 1) + `\n## Latest research checkpoint — H468 (validator pending)\n2020 theater 15th anniversary: planned 98-song relay was postponed; a remote anniversary stream was held and seven research-student promotions were announced. Research-only.\n\n` + readme.slice(firstLine + 1);
write('README.md', readme);
prepend('CODEX_HANDOFF.md', `## Latest checkpoint — H468 (research applied; validator pending)\n- Backup: ${backup}.\n- S1981–S1983 / C2074–C2077; one group as-run row, one prior announcement row enriched; seven member topics / six new point-years / one updated / seven date facts; 0 identities.\n- Totals ${total.sources}/${total.claims}/${total.groups}/${total.memberRows}; 421 identities / ${total.years} point-years (denominator unknown) / ${total.dates} date facts; matrix ${total.matrix.rows}/${total.matrix.checks}/${total.matrix.gap}.\n- Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n`);
prepend('DEBUG_HANDOFF.md', `## Current checkpoint — H468 (research applied; validator pending)\n- Backup: ${backup}.\n- Seven public promotion announcements are dated topics only; do not infer full-year membership. The 99-person announced cast is not a confirmed complete as-run roster.\n- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n`);
console.log(JSON.stringify({ batch: 'H468', backup, totals: { ...total, identities: coverage.members.length }, newSources: sourceDefs.map((row) => row.id), newClaims: claimDefs.map((row) => row.id), newMemberRows: memberRows.map((row) => row.id), newPointYearNames: newMemberYears, researchOnly: true }, null, 2));
