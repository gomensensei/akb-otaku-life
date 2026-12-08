import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const sources = readJson(`${milestones}/sources.json`);
const claims = readJson(`${milestones}/claims.json`);
const events = readJson(`${milestones}/events.json`);
const memberEvents = readJson(`${milestones}/member-events.json`);
const discoveries = readJson(`${milestones}/member-discoveries.json`);
const staged = readJson(`${chronology}/staged-members.json`);
const matrix = readJson('config/qa/history-interaction-matrix.json');

const byId = (rows, id, label) => {
  const row = rows.find((item) => item.id === id);
  if (!row) throw new Error(`Missing ${label}: ${id}`);
  return row;
};
const addUnique = (list, value) => [...new Set([...(list ?? []), value])];
const sourceRadio = byId(sources, 'AKB15-S521', 'radio-report source');
const sourceOverview = byId(sources, 'AKB15-S522', 'event-overview source');
const sonySource = byId(sources, 'AKB15-S315', 'Sony regional media page source');
const claimRadio = byId(claims, 'AKB15-C505', 'radio-report claim');
const claimOverview = byId(claims, 'AKB15-C506', 'event-overview claim');
const h81 = byId(matrix.rows, 'H81', 'H81 matrix row');
const radioEvent = byId(events, 'akb-2007-kbc-radio-festa-daimaru-public-broadcast', 'radio group event');
const overviewEvent = byId(events, 'akb-2007-kbc-canal-city-campaign-live-index-lead', 'event overview row');

const rosterNames = ['大島優子','秋元才加','大島麻衣','梅田彩佳','篠田麻里子','渡辺麻友','小野恵令奈','高橋みなみ','板野友美','河西智美','宮澤佐江','増田有華'];
const unresolvedSpellings = ['中里里菜','峰岸みなみ'];
const newlyCountedNames = ['大島優子','秋元才加','大島麻衣','篠田麻里子','板野友美','河西智美','宮澤佐江','増田有華'];

h81.research_status = 'The official Sony media page lists 13 regional TV slots and an Aug. 8 KBC schedule naming 梅田彩佳, but posting time and completed transmissions remain unknown. Indexed text from two contemporaneous Aug. 4 Fukuoka reports describes four named radio guests and an overall 14-name KBC campaign roster; twelve names are safely resolvable, two spellings are not. Eight additional canonical names share one campaign-day topic, without assigning them to a particular subevent. An 18-year-old Fukuoka high-school contributor says she had not yet visited the theater; keep this one personal perspective, not a population pattern. Direct report pages return 403; the 12:50/12:55 timing difference and local access rules remain unresolved.';
h81.acceptance_contract = 'Preserve the scheduled-only regional television and KBC Asadesu entries. The Aug. 4 Fukuoka KBC campaign has twelve safely mapped names on one shared, source-limited attendee-report topic; the four radio guests remain explicitly named for the Daimaru segment, while the other eight have no activity-specific cast assignment. Keep 「中里里菜」 and 「峰岸みなみ」 unresolved. Preserve both 12:35–12:50 and 12:35–12:55 report timings. The 18-year-old local high-school contributor’s not-yet-visited-theater perspective is one account only. Do not infer free entry, ticket rules, complete cast, broadcast completion, reception, player attendance or universal fan response. All content is research-only.';
h81.evidence = addUnique(h81.evidence, 'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C598');

sourceRadio.retrieved_at = '2026-10-27';
sourceRadio.observed_via = 'The page was directly opened in an earlier retrieval. On 2026-10-27, a web search result exposed the article heading, 2007-08-08 23:34 JST timestamp, contributor framing, venue, named radio guests and the 12:35–12:55 heading; a new direct open still returned HTTP 403. A separate indexed event overview shows 12:35–12:50. Preserve both reported end times and do not treat either fan account as an official station log or audited audience count.';
sourceOverview.retrieved_at = '2026-10-27';
sourceOverview.publication_date_status = 'The web search result exposes the article timestamp 2007-08-09 23:16 JST. Direct page opening returned HTTP 403 on 2026-10-26 and 2026-10-27; retrieved indexed text remains a contemporaneous contributor report, not a directly opened page.';
sourceOverview.observed_via = 'On 2026-10-27, a web search result returned extensive indexed text from this 2007-08-09 23:16 contributor report: an 18-year-old Fukuoka high-school student says she had not yet visited the AKB48 theater; the report lists 14 campaign-associated members, gives an event outline at Canal City Hakata, and describes a separate radio broadcast at Daimaru Passage Plaza. Twelve roster spellings map safely to existing canonical identities; 「中里里菜」 and 「峰岸みなみ」 remain unresolved. The index also exposes an 11:30 mini-live schedule and 10:50 rehearsal/song text, but not a reliable per-activity cast. Direct URL requests returned HTTP 403; keep all facts attributed to this one contributor and do not call the list a complete official lineup.';
sonySource.retrieved_at = '2026-10-27';
if (!String(sonySource.observed_via).includes('H107')) sonySource.observed_via = `${sonySource.observed_via} H107: on 2026-10-27 the current Sony-hosted media page was opened again and still listed the same 13 regional 「AKB48物語 Vol.2」 slots and 2007-08-08 KBC「アサデス。」 schedule; this confirms only what the page displays now, not its original 2006/2007 posting date, completed broadcast, or historical reception.`;

claimRadio.scope = 'Count one shared 2007 KBC campaign topic per named person, not a separate radio topic plus a separate overall-event topic. The article heading gives 12:35–12:55; a second contemporaneous indexed overview gives 12:35–12:50. Keep both attributed end times unresolved; the page is not an official broadcast log.';
claimOverview.claim = 'The 2007-08-09 23:16 article 「福岡イベント（8/4）その3」 is indexed with a report by an 18-year-old Fukuoka high-school student who says she had not yet visited the AKB48 theater. Its overall KBC Water and Green campaign roster names 14 people; twelve entries map unambiguously to existing AKB48 identities and 「中里里菜」「峰岸みなみ」 remain unresolved spellings. The report outlines the 2007-08-04 Canal City Hakata programme, including a scheduled 11:30 mini-live and an earlier rehearsal/song passage, but does not establish a complete official cast for each activity. It separately locates the public radio segment at Daimaru Passage Plaza. The account is one contributor’s contemporaneous perspective, not a population pattern or KBC log.';
claimOverview.known_since = '2007-08-09';
claimOverview.date_precision = 'The web search result displays the article date/time 2007-08-09 23:16 JST; event day is given as 2007-08-04. Direct source opening returned HTTP 403, so preserve the index-retrieval limitation.';
claimOverview.verification_status = 'extensive_indexed_text_of_one_contemporaneous_attendee_report; twelve_of_fourteen_roster_spellings_map_to_existing_identities; two_unresolved; activity_specific_cast_and_official_completeness_unknown';
claimOverview.scope = 'The roster supports one shared, source-limited KBC campaign participation topic for the twelve unambiguously named existing AKB identities. It does not support twelve separate individual highlights or a complete cast for every programme slot. Keep the two unresolved spellings unnormalized; do not infer free entry, ticket conditions, counts, or other Fukuoka fans’ experiences. The student’s not-yet-visited-theater perspective is one account only.';

const followupClaim = {
  id: 'AKB15-C598',
  claim: 'H81 source recheck: indexed text for the 2007-08-09 Fukuoka report provides one attributed 18-year-old Fukuoka high-school fan perspective and a 14-name campaign roster; twelve identities are resolvable and eight additional roster members beyond the four radio guests can share the same dated KBC campaign topic. It does not identify all 14 canonically or allocate every person to each activity. The report’s 12:35–12:50 overview and the other account’s 12:35–12:55 heading remain an unresolved difference.',
  source_ids: ['AKB15-S521','AKB15-S522'],
  event_date: '2007-08-04',
  known_since: '2007-08-09',
  date_precision: 'Search index exposes the second report’s 2007-08-09 23:16 JST timestamp and event-day roster; direct page retrieval still returns HTTP 403.',
  verification_status: 'source_recheck_of_two_contemporaneous_fan_reports_with_search_index_text; not an official complete cast or station record',
  scope: 'One topic per named person for the broader KBC campaign day. Keep individual fan voice attributed, preserve unresolved spellings and exact sub-event uncertainty, and do not infer that a simulated player attended or watched.'
};
const existingFollowupClaim = claims.find((row) => row.id === followupClaim.id);
if (existingFollowupClaim) Object.assign(existingFollowupClaim, followupClaim);
else claims.push(followupClaim);
for (const source of [sourceRadio, sourceOverview]) source.claims = addUnique(source.claims, followupClaim.id);

radioEvent.source_ids = addUnique(radioEvent.source_ids, 'AKB15-S522');
radioEvent.claim_ids = addUnique(radioEvent.claim_ids, 'AKB15-C598');
radioEvent.actual_attendance = 'One contemporaneous contributor report names four radio guests at Daimaru Passage Plaza and gives a 12:35–12:55 heading; a second indexed contributor overview gives 12:35–12:50. Both are attributed fan reports, not an official station log. Keep the end-time discrepancy unresolved.';
radioEvent.verification_status = 'two_contemporaneous_contributor_reports_support_four_named_radio_guests; indexed_overview_and_direct_report_differ_on_end_time; no_station_log';
radioEvent.scope_note = 'Daimaru Passage Plaza radio segment is separate from the Canal City Hakata campaign programme. The wider event overview supports a campaign-day roster, not each person’s exact radio appearance. Do not infer travel origin, player attendance, broadcast reception or universal fan response.';

overviewEvent.kind = 'source_limited_kbc_campaign_roster_and_programme_report';
overviewEvent.member_names_ja = rosterNames;
overviewEvent.member_ids = rosterNames.map((name) => {
  const person = [...staged, ...discoveries].find((entry) => entry.name_ja === name);
  if (!person) throw new Error(`No existing canonical/source-discovered identity for ${name}`);
  return person.id;
});
overviewEvent.claim_ids = addUnique(overviewEvent.claim_ids, 'AKB15-C598');
overviewEvent.known_since = '2007-08-09';
overviewEvent.verification_status = 'extensive_indexed_text_of_one_contemporaneous_report_lists_fourteen_campaign_roster_names; twelve_map_to_existing_ids_two_spellings_unresolved; subevent_casts_not_complete';
overviewEvent.actual_attendance = 'The contributor describes the 2007-08-04 KBC campaign programme at Canal City Hakata, including a scheduled 11:30 mini-live and a separate rehearsal/song passage. The 14-name overall roster is not an activity-by-activity cast. A distinct public radio segment took place at Daimaru Passage Plaza; its two attendee accounts report different end times.';
overviewEvent.scope_note = `One local high-school writer (aged 18 and not yet a theater visitor, according to the report) describes this campaign day. Twelve of the fourteen roster spellings map safely to existing AKB identities; ${unresolvedSpellings.join('／')} do not. Share one event topic among the twelve named identities, not an individual spotlight or complete live cast. The account is not a population pattern; access terms, full cast, and KBC station log remain unknown.`;
overviewEvent.playability = 'research_only; source-limited contributor account and story seed only, not a verified event trigger, ticket rule or player-access guarantee';

for (const name of rosterNames) {
  const person = [...staged, ...discoveries].find((entry) => entry.name_ja === name);
  person.source_ids = addUnique(person.source_ids, 'AKB15-S522');
  if (!String(person.verification_status ?? '').includes('H107')) {
    person.verification_status = [person.verification_status, 'H107 indexed contemporaneous Fukuoka campaign contributor report lists this canonical name in its overall event roster; date-specific presence only, not an activity-by-activity cast or continuous interval'].filter(Boolean).join('; ');
  }
  const interval = person.membership_intervals_verified.find((entry) => entry.activity_presence_at === '2007-08-04');
  if (interval) {
    interval.source_ids = addUnique(interval.source_ids, 'AKB15-S522');
    if (!String(interval.verification_status ?? '').includes('H107')) {
      interval.verification_status = `${interval.verification_status ?? ''}; H107 indexed report also lists this name in the overall campaign roster; no individual subevent or continuity inferred`.replace(/^; /, '');
    }
  } else {
    person.membership_years_verified = addUnique(person.membership_years_verified, 2007).sort((a, b) => a - b);
    person.membership_intervals_verified.push({
      valid_from: null,
      valid_to: null,
      activity_presence_at: '2007-08-04',
      interval_type: 'one-date named presence in an indexed contemporaneous contributor’s overall KBC campaign roster; no subevent cast or continuous membership inferred',
      source_ids: ['AKB15-S522'],
      verification_status: 'source_limited_contemporaneous_attendee_report_roster_presence; direct_page_http_403; subevent_activity_unresolved',
      scope: 'This date slice records only the contributor report’s overall event association. Do not infer the member performed in the mini-live, radio or fashion show unless a separate source names that activity.'
    });
  }
}

for (const member of memberEvents.filter((row) => row.id.startsWith('akb15-member-2007-kbc-'))) {
  if (newlyCountedNames.includes(member.member_name_ja)) {
    member.member_year_counted = true;
    member.known_since = '2007-08-09';
    member.source_ids = addUnique(member.source_ids, 'AKB15-S522');
    member.claim_ids = addUnique(member.claim_ids, 'AKB15-C598');
    member.kind = 'member_named_in_source_limited_contemporaneous_fukuoka_campaign_roster';
    member.verification_status = 'indexed_contemporaneous_contributor_report_names_member_in_overall_KBC_campaign_roster; subevent_cast_and_continuous_interval_not_inferred';
    member.date_precision = '2007-08-04 event date in indexed contemporaneous report; source page direct fetch returned 403; date-specific roster presence only';
    member.scope_note = 'Share the single 2007-08-04 KBC campaign-day topic already attached to the four radio guests. This row means the report lists the member in the overall event roster; it does not assert a particular performance, private interaction, player attendance, official full cast, or uninterrupted membership.';
  } else if (member.member_name_ja === '梅田彩佳' || member.member_name_ja === '渡辺麻友' || member.member_name_ja === '小野恵令奈' || member.member_name_ja === '高橋みなみ') {
    member.source_ids = addUnique(member.source_ids, 'AKB15-S522');
    member.claim_ids = addUnique(member.claim_ids, 'AKB15-C598');
    if (!String(member.verification_status ?? '').includes('H107')) member.verification_status = `${member.verification_status}; H107 indexed overview independently includes name in overall campaign roster`;
  }
}

for (const row of [
  ...sources,
  ...claims,
  ...events,
  ...memberEvents,
  ...discoveries
]) {
  if (Array.isArray(row.source_ids) && row.source_ids.includes('AKB15-S522') && !row.source_ids.every((id) => sources.some((source) => source.id === id))) {
    throw new Error(`Unresolved source reference on ${row.id ?? row.name_ja}`);
  }
}

for (const [path, value] of [
  ['data/research/2026-10-25-akb-milestones/sources.json', sources],
  ['data/research/2026-10-25-akb-milestones/claims.json', claims],
  ['data/research/2026-10-25-akb-milestones/events.json', events],
  ['data/research/2026-10-25-akb-milestones/member-events.json', memberEvents],
  ['data/research/2026-10-25-akb-milestones/member-discoveries.json', discoveries],
]) {
  writeJson(path, value);
}
writeJson(`${chronology}/staged-members.json`, staged);

if (!matrix.rows.some((row) => row.id === 'H107')) {
  matrix.rows.push({
    id: 'H107',
    title: 'H81 follow-up: 2007 Fukuoka local fan perspective and source-limited event roster',
    year_range: '2007',
    claim_ids: ['AKB15-C598'],
    research_status: 'The indexed text for one 2007-08-09 attendee report resolves twelve names from a fourteen-person campaign roster and records an 18-year-old Fukuoka high-school writer who had not yet visited the theater. It supports one shared KBC campaign topic per safely mapped person, with date-limited presence only. Two original spellings remain unresolved, activity-by-activity cast is incomplete, and both direct page URLs still return 403. The 12:50/12:55 radio end-time difference remains.' ,
    runtime_status: 'gap',
    runtime_verified: false,
    acceptance_contract: 'Count one shared campaign-day topic for each of the twelve resolvable roster names, including the eight previously uncounted names. Do not duplicate the four radio guests’ topic or assert a specific subevent for the eight. Keep 「中里里菜」 and 「峰岸みなみ」 unresolved; retain the contributor’s local high-school perspective as one account, not a regional population pattern. No ticket/access, complete-cast, TV/radio transmission or player-attendance guarantee. Research-only; no runtime/save/replay changes.',
    evidence: ['data/research/2026-10-25-akb-milestones/sources.json#AKB15-S521','data/research/2026-10-25-akb-milestones/sources.json#AKB15-S522','data/research/2026-10-25-akb-milestones/claims.json#AKB15-C598','docs/research/akb-2007-regional-broadcast-and-fukuoka-entry.md'],
    partial_mechanism_verified: false,
    tested_engine: 'growth-0.12.0',
    note: 'H81 source correction. Search-index text improves the reported fan pathway and roster; direct-page recovery and runtime playability remain unverified.'
  });
  matrix.counts.rows += 1;
  matrix.counts.checks += 1;
  matrix.counts.gap += 1;
}
matrix.date = '2026-10-27';
writeJson('config/qa/history-interaction-matrix.json', matrix);
console.log(JSON.stringify({sources:sources.length,claims:claims.length,groupEvents:events.length,memberEvents:memberEvents.length,rosterNames:rosterNames.length,newlyCountedNames:newlyCountedNames.length,matrixRows:matrix.counts.rows,matrixChecks:matrix.counts.checks}));
