import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };

const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
};
const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events);
const matrix = json(paths.matrix), summary = json(paths.summary);
const officialEvent = events.find((row) => row.id === 'akb-2005-hot-fantasy-odaiba-two-mini-live-appearances');
must(summary.latest_research_batch === 'H485' && summary.h485_validated === true, 'H487 requires finalized H485.');
must(sources.length === 2044 && claims.length === 2149 && events.length === 1533, 'H487 source corpus baseline changed.');
must(matrix.counts.rows === 473 && matrix.counts.checks === 472 && matrix.counts.gap === 455, 'H487 matrix baseline changed.');
must(officialEvent && !sources.some((row) => row.id === 'AKB15-S2047') && !claims.some((row) => row.id === 'AKB15-C2157') && !events.some((row) => row.id === 'akb-2005-hot-fantasy-odaiba-2005-12-18-fan-reported-stage-loop') && !matrix.rows.some((row) => row.id === 'H487'), 'H487 records already exist or the parent event is missing.');

const sourceId = 'AKB15-S2047';
sources.push({
  id: sourceId,
  title: 'tubokura Hatena 2005年年檔：HOT FANTASY ODAIBA現場與翌日行程摘錄',
  url: 'https://tubokura.hatenablog.com/archive/2005',
  published_at: null,
  publication_date_status: 'The opened year archive dates individual entries to 2005-12-17 and 2005-12-18; the linked full posts were not retrievable in this pass.',
  retrieval_status: 'directly_opened_year_archive_with_embedded_post_excerpts; individual_post_links_cache_miss',
  retrieved_at: '2026-11-18',
  source_level: 'C_contemporaneous_fan_archive_excerpt',
  observed_via: 'The directly opened 2005 archive displays a Dec 17 CX22F live-report excerpt with an 18:30 start and a comparison to the 15:30 setlist; a separate Dec 17 planning entry lists three intended Dec 18 Odaiba stages at 14:00, 16:00 and 17:30; a Dec 18 excerpt reports the 14:00 CX22F stage began on time and that the writer then hurried to the first-floor pond plaza. These are one fan’s attributed reports and plans, not official schedules or universal attendance evidence. The individual post pages returned cache-miss errors, so the excerpts are incomplete. No member names or admission terms are visible.',
  content_sensitivity: 'single_fan_testimony_and_personal_schedule',
  rights_status: 'Factual metadata and paraphrase only; no full post, images, song lyrics or member dialogue copied.',
  claims: ['AKB15-C2157', 'AKB15-C2158', 'AKB15-C2159'],
});

claims.push(
  {
    id: 'AKB15-C2157',
    claim: '一個日期標示為2005年12月17日的個人年檔摘錄，記錄該作者觀看的AKB48＠CX22F演出於18:30開始，並稱歌單與15:30場相同。這只是一位作者的同期報告；連結的完整原文未能取用，亦未證明CX22F可對應官方Chronicle所寫的「電車男」展區，沒有具名出演者、完整歌單、票務或普遍觀眾資料。',
    source_ids: [sourceId],
    event_date: '2005-12-17',
    known_since: '2005-12-17',
    date_precision: 'Date supplied by the archive entry; show start and setlist comparison appear in the embedded excerpt.',
    verification_status: 'single contemporaneous personal report visible in a directly opened archive excerpt; linked full post unavailable',
    scope: 'Treat as FAN_TESTIMONY for one reported CX22F show only. Do not map CX22F to the official Densha Otoko booth or use it to complete the official two-venue schedule, cast, admission, audience count or other fans’ access.',
    claim_type: 'FAN_TESTIMONY',
    module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'single_fan_testimony',
    rights_status: 'limited factual paraphrase only',
    content_review_status: 'No named members or runtime/player attendance are added; retain archive excerpt and full-post retrieval limits.',
  },
  {
    id: 'AKB15-C2158',
    claim: '同一個2005年12月17日個人年檔條目，預告作者翌日打算依次前往14:00的CX22F、16:00的一樓池廣場及17:30的CX22F三個AKB48活動時段。這是單一粉絲的預定路線，不證明三場全部完成、活動的官方排程、觀眾可及規則或其他人能否照行。',
    source_ids: [sourceId],
    event_date: '2005-12-18',
    known_since: '2005-12-17',
    date_precision: 'The archive entry is dated Dec 17 and describes a plan for the following day; planned times only.',
    verification_status: 'single-person next-day plan in a directly opened contemporaneous archive excerpt; execution must be checked separately',
    scope: 'Keep all three slots as that author’s plan, not an official timetable or confirmed as-run attendance. The linked full post was unavailable.',
    claim_type: 'FAN_TESTIMONY',
    module: 'GROUP_EVENTS_AND_PLAYER_TIME_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'single_fan_personal_schedule',
    rights_status: 'limited factual paraphrase only',
    content_review_status: 'Schedule intention is separate from completed events and any hypothetical player choice.',
  },
  {
    id: 'AKB15-C2159',
    claim: '一個日期標示為2005年12月18日的個人年檔摘錄，報告CX22F的14:00 AKB48演出準時開始、出演者與歌單和前一天首場相同，作者結束後趕往一樓池廣場。這是單一作者的現場敘述摘錄，未列成員姓名、完整場次結果或觀眾數；完整原文連結本次取用失敗。',
    source_ids: [sourceId],
    event_date: '2005-12-18',
    known_since: '2005-12-18',
    date_precision: 'Archive entry date and 14:00 start appear in the excerpt; individual post page unavailable.',
    verification_status: 'single contemporaneous personal report visible in a directly opened archive excerpt; linked full post unavailable',
    scope: 'Supports one attributed 14:00 CX22F report and the writer’s move to the first-floor pond plaza; does not establish the full event programme, named cast or the Dec 17 official venue crosswalk.',
    claim_type: 'FAN_TESTIMONY',
    module: 'GROUP_EVENTS_AND_PLAYER_TIME_ACCESS',
    sensitivity: 'normal',
    content_sensitivity: 'single_fan_testimony_and_route',
    rights_status: 'limited factual paraphrase only',
    content_review_status: 'No individual member or player profile inferred from the unnamed writer.',
  },
);

officialEvent.source_ids.push(sourceId);
officialEvent.claim_ids.push('AKB15-C2157');
officialEvent.fan_reported_observations = [{
  event_date: '2005-12-17', venue_as_reported: 'CX22F', start_time: '18:30',
  comparison: 'The author says the setlist matched the 15:30 performance.',
  claim_id: 'AKB15-C2157',
  evidence_scope: 'Single-person archive excerpt; linked original unavailable. CX22F-to-Densha-Otoko-Booth mapping is unknown.',
}];
officialEvent.actual_attendance = 'The official Chronicle does not report audience numbers. One contemporary fan-archive excerpt reports an 18:30 CX22F performance; this is an individual testimony only, and the linked full post was unavailable.';
officialEvent.playability = 'research_only; official venue-to-CX22F mapping, complete roster, complete setlist, admission route and player exposure remain unknown; no runtime implementation';
officialEvent.scope_note += ' A separate contemporaneous fan-archive excerpt reports one CX22F show at 18:30 and says it matched the earlier setlist. Do not equate CX22F with the Chronicle’s Densha Otoko booth without evidence.';

events.push({
  id: 'akb-2005-hot-fantasy-odaiba-2005-12-18-fan-reported-stage-loop',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2005-12-18',
  known_since: '2005-12-17',
  kind: 'fan_reported_next_day_odaiba_stage_and_route',
  venue: 'CX22F; the contemporaneous plan also names CX1F池広場',
  source_ids: [sourceId],
  claim_ids: ['AKB15-C2158', 'AKB15-C2159'],
  verification_status: 'single fan’s planned three-stage loop plus one excerpted as-run report; not an official full schedule or attendance record',
  actual_attendance: 'No audience count. One archive excerpt reports the author at the 14:00 CX22F show and then moving to the first-floor pond plaza.',
  reported_plan: { times_and_venues: ['14:00 CX22F', '16:00 CX1F池広場', '17:30 CX22F'], status: 'one person’s Dec 17 plan for Dec 18; not all slots verified as completed' },
  as_run_observations: [{ time: '14:00', venue: 'CX22F', report: 'The excerpt says the performance started on time and the writer moved to CX1F池広場 afterward.', claim_id: 'AKB15-C2159' }],
  playability: 'research_only; one person’s plan and partial report can inspire optional schedule choices, but no full programme, ticket terms, transport time or universal access is established; not implemented in runtime',
  scope_note: 'Keep the Dec 18 event separate from the official Chronicle’s dated Dec 17 two mini-live listing. The Dec 17 entry plans three Dec 18 visits, while only the Dec 18 14:00 report is recorded as as-run in this batch. No named cast or venue mapping to the Dec 17 Densha Otoko booth is inferred.',
});

matrix.rows.push({
  id: 'H487',
  subject: '2005 HOT☆FANTASY ODAIBA：一位粉絲的兩日行程計劃與現場摘錄',
  year_range: '2005-12-17/2005-12-18',
  claim_ids: ['AKB15-C2157', 'AKB15-C2158', 'AKB15-C2159'],
  claim_source: paths.claims,
  research_status: 'one contemporaneous fan-year archive source / three attributed testimony claims / one existing official Dec 17 group event enriched / one separate Dec 18 fan-reported group event / zero named member rows, member-years, date-presence facts or identities.',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Keep the official Dec 17 two-venue Chronicle listing distinct from one fan archive excerpt reporting an 18:30 CX22F performance, and from that fan’s planned Dec 18 three-stage loop. Treat the next-day 14:00 report as one attributed as-run excerpt only. Preserve unknown venue crosswalk, full cast, full setlist, admission, audience size, transport and other fans’ access. Stories may let a local or visiting player choose one stop, plan several, change plans, miss a transfer, leave early, or discover the account later; these are composite-fiction/game-design routes, not the blogger’s identity or universal fan behavior. Research-only; no runtime/save/replay/frozen v0.11 change.',
  evidence: [
    `${paths.sources}#${sourceId}`,
    `${paths.claims}#AKB15-C2157`,
    `${paths.claims}#AKB15-C2158`,
    `${paths.claims}#AKB15-C2159`,
    'data/research/2026-10-25-akb-milestones/events.json#akb-2005-hot-fantasy-odaiba-two-mini-live-appearances',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2005-hot-fantasy-odaiba-2005-12-18-fan-reported-stage-loop',
    'docs/research/akb-2005-hot-fantasy-odaiba-mini-lives-h250.md',
  ],
  note: 'The archive page is directly opened but linked post pages returned cache-miss errors. The account is a single fan testimony, not a complete as-run source. Member-level participation remains unsupported.',
});
matrix.date = '2026-11-18';
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

summary.latest_research_batch = 'H487';
summary.latest_research_batch_date = '2026-11-18';
summary.latest_research_batch_note = 'H487 adds a dated contemporaneous fan-archive excerpt for a Dec 17 18:30 CX22F report and a personal Dec 18 Odaiba route plan; it adds a distinct one-report Dec 18 group event, enriches the existing official Dec 17 event with an attributed observation, and adds no member rows or member-years. Research-only.';
summary.latest_research_batch_counts = {
  sources: 1, sources_reused: 1, claims: 3, group_events_added: 1, group_events_updated: 1,
  member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0,
  member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0,
  date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0,
};
summary.h487_runtime_changed = false;

put(paths.sources, sources);
put(paths.claims, claims);
put(paths.events, events);
put(paths.matrix, matrix);
put(paths.summary, summary);
console.log(JSON.stringify({ batch: 'H487', source: sourceId, claims: 3, events_added: 1, events_updated: 1, member_rows: 0, matrix: matrix.counts }, null, 2));
