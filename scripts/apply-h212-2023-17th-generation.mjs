import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const dir = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${dir}/sources.json`);
const claims = read(`${dir}/claims.json`);
const events = read(`${dir}/events.json`);
const matrix = read('config/qa/history-interaction-matrix.json');
const summary = read('output/r15-summary.json');
const addedSources = [
  {
    id: 'AKB15-S1188',
    title: 'AKB48官方：「ロケロケ!!2」播出及17期研究生SHOWROOM伴看公告',
    url: 'https://www.akb48.co.jp/news/detailpage/184924448',
    published_at: '2023-02-23',
    publication_date_status: 'Official news article dated 2023-02-23.',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_broadcast_and_watchalong_announcement',
    observed_via: 'Directly opened official AKB48 notice. It schedules the CS broadcast for 2023-02-24 and a 21:45 SHOWROOM viewing program with 佐藤綺星, 水島美結 and 山﨑空. It describes 17期 research students appearing with Team 8 in the recorded program. The notice is not proof of an individual player viewing, regional access, or the broadcast having been received.',
    content_sensitivity: 'public_group_program_and_schedule',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1181'],
  },
  {
    id: 'AKB15-S1189',
    title: 'AKB48官方Blog：9月23日17期研究生「ただいま 恋愛中」17研究所！会員限定公演公告',
    url: 'https://ameblo.jp/akihabara48/entry-12819083198.html',
    published_at: '2023-09-04',
    publication_date_status: 'Official blog article displayed as published on 2023-09-04.',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_theater_ticket_and_stream_notice',
    observed_via: 'Directly opened official AKB48 blog. Schedules the 2023-09-23 18:00 17期「ただいま 恋愛中」公演 for paid 17研究所！ members; names eight performers; lists the stated ticket price categories, 250-seat capacity, application window, and DMM / VR SQUARE streams with a 30-day DMM archive. This is a notice and does not establish a player application, lottery result, attendance, stream access or view.',
    content_sensitivity: 'public_theater_schedule_and_historical_ticket_terms',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1182'],
  },
  {
    id: 'AKB15-S1190',
    title: 'AKB48官方Blog：9月23日「ただいま 恋愛中」兩場公演出演名單與申請規則',
    url: 'https://ameblo.jp/akihabara48/entry-12820792143.html',
    published_at: '2023-09-21',
    publication_date_status: 'Official blog article displayed as published on 2023-09-21.',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_theater_schedule_and_access_notice',
    observed_via: 'Directly opened official AKB48 blog update. Lists both 13:30 and 18:00 2023-09-23 performances, the same eight-member roster, application windows and categories, ticket terms, and DMM / VR SQUARE streaming options. The post is a schedule and availability notice; it does not prove who ultimately performed or which route a player could access.',
    content_sensitivity: 'public_theater_schedule_and_historical_ticket_terms',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1182'],
  },
  {
    id: 'AKB15-S1191',
    title: 'AKB48官方NEWS索引：9月23日兩場「ただいま 恋愛中」配信項目',
    url: 'https://www.akb48.co.jp/news/?date=2023-09-24',
    published_at: '2023-09-24',
    publication_date_status: 'Official news index is filtered to and dated 2023-09-24.',
    retrieved_at: '2026-10-29',
    source_level: 'A_official_next_day_stream_listing',
    observed_via: 'Directly opened official AKB48 news index. The 2023-09-24 list contains two theater-stream entries for the preceding day’s 13:30 performance and 18:00 17研究所！ limited performance. This confirms the official listings, not individual access, viewing, archive retention, or a final on-stage roster.',
    content_sensitivity: 'public_stream_listing',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    claims: ['AKB15-C1183'],
  },
];
const addedClaims = [
  {
    id: 'AKB15-C1181',
    claim: 'AKB48官方2023-02-23公告預告「AKB48の17期研究生がロケロケ!!2」於2月24日22:00在テレ朝チャンネル1播出，並預告21:45由佐藤綺星、水島美結、山﨑空參與SHOWROOM伴看節目；公告描述節目內容包含17期研究生與Team 8前輩共演。這是節目安排與內容介紹，不能推定玩家當時收看、可取得CS訊號或實際看到伴看配信。',
    source_ids: ['AKB15-S1188'],
    event_date: '2023-02-23/2023-02-24',
    known_since: '2023-02-23',
    date_precision: 'dated official schedule notice one day before the announced broadcast',
    verification_status: 'verified_official_scheduled_broadcast_and_watchalong; player access and viewing unknown',
    scope: 'The announced CS programme offers a Team 8/17期 connection; SHOWROOM is a separate access route. Do not infer regional carriage, free access, actual player viewing or universal fan reaction.',
  },
  {
    id: 'AKB15-C1182',
    claim: 'AKB48官方公告安排2023-09-23「ただいま 恋愛中」兩場17期研究生公演（13:30及18:00），預告出演名單為太田有紀、佐藤綺星、橋本恵理子、畠山希美、布袋百椛、正鋳真優、水島美結、山﨑空。18:00場設17研究所！付費會員限定申請；一般場按公告列出不同票務申請枠，兩場均另列DMM及VR SQUARE配信。這些是公告名單和參與／配信選項，不等於最終出演、玩家申請中選、到場或觀看。',
    source_ids: ['AKB15-S1189', 'AKB15-S1190'],
    event_date: '2023-09-23',
    known_since: '2023-09-21',
    date_precision: 'initial member-only show notice 2023-09-04; the 13:30 public show, paired schedule and updated application terms were listed by 2023-09-21',
    verification_status: 'verified_official_scheduled_two_show_day_and_access_routes; actual roster and individual access not inferred',
    scope: 'Venue capacity, paid plan, lottery windows, travel, school/work schedule and streaming device can affect a character route; applications and attendance are not guaranteed.',
  },
  {
    id: 'AKB15-C1183',
    claim: 'AKB48官方2023-09-24 NEWS索引列出兩項前一日「ただいま 恋愛中」公演配信項目，分別對應13:30一般場及18:00 17研究所！會員限定場；此為官方後續配信索引，不證明個別觀眾已可連線、實際觀看或配信長期保存。',
    source_ids: ['AKB15-S1191'],
    event_date: '2023-09-23',
    known_since: '2023-09-24',
    date_precision: 'official index listing dated the day after both announced performances',
    verification_status: 'verified_official_next_day_stream_listings; individual stream access and view unknown',
    scope: 'Enables a documented later online discovery route in the archive listing; does not overwrite the advance cast notice with a verified completed cast.',
  },
];
const addedEvents = [
  {
    id: 'akb-2023-17th-rokero2-watchalong',
    generation: 17,
    member_ids: [],
    member_names_ja: ['佐藤綺星', '水島美結', '山﨑空', '17期研究生', 'チーム8'],
    event_date: '2023-02-24',
    known_since: '2023-02-23',
    kind: '17th_generation_and_team8_cs_program_watchalong_schedule',
    source_ids: ['AKB15-S1188'],
    claim_ids: ['AKB15-C1181'],
    verification_status: 'verified_official_program_and_watchalong_notice; announced schedule only',
    actual_attendance: 'The official notice describes programme content and schedules broadcast/watchalong; individual television reception and player viewing unknown.',
    playability: 'research_only; source evidence is not implemented in runtime',
    scope_note: 'Treat CS broadcast and SHOWROOM watchalong as separate routes. Keep cross-generation familiarity, region, household access and schedule fit conditional; no private member dialogue or player reaction is asserted.',
  },
  {
    id: 'akb-2023-17th-theater-two-shows',
    generation: 17,
    member_ids: [],
    member_names_ja: ['太田有紀', '佐藤綺星', '橋本恵理子', '畠山希美', '布袋百椛', '正鋳真優', '水島美結', '山﨑空'],
    event_date: '2023-09-23',
    known_since: '2023-09-04',
    kind: '17th_generation_two_theater_shows_and_next_day_stream_listing',
    source_ids: ['AKB15-S1189', 'AKB15-S1190', 'AKB15-S1191'],
    claim_ids: ['AKB15-C1182', 'AKB15-C1183'],
    verification_status: 'verified_official_schedule_and_next_day_stream_index; no final cast or player access inferred',
    actual_attendance: 'Two shows were announced and both received next-day official stream listings; no player attendance or viewing evidence.',
    playability: 'research_only; source evidence is not implemented in runtime',
    scope_note: 'The 18:00 show required a paid 17研究所！ plan for its lottery; the 13:30 show used separate ticket application categories. DMM and VR SQUARE were announced. An archive listing is not proof of access or viewing.',
  },
];
function appendUnique(current, additions, label) {
  const ids = new Set(current.map((row) => row.id));
  const present = additions.filter((row) => ids.has(row.id));
  if (present.length && present.length !== additions.length) throw new Error(`${label}: partial batch already present; stop and inspect`);
  if (!present.length) current.push(...additions);
}
appendUnique(sources, addedSources, 'sources');
appendUnique(claims, addedClaims, 'claims');
appendUnique(events, addedEvents, 'events');
const matrixRow = {
  id: 'H212',
  subject: '2023年17期生：Team 8共演、社群入口、單獨LIVE、劇場／配信分流與握手復辦',
  year_range: '2023',
  claim_ids: ['AKB15-C204', 'AKB15-C208', 'AKB15-C209', 'AKB15-C210', 'AKB15-C211', 'AKB15-C212', 'AKB15-C216', 'AKB15-C217', 'AKB15-C1181', 'AKB15-C1182', 'AKB15-C1183'],
  claim_source: `${dir}/claims.json`,
  research_status: 'Synthesizes official 2023 social account, partial SPARK roster, 17期 solo live and ¥3,500 stream/archive, 62nd single and handshake return, MV, and regional CS notices with new official sources for the Team 8 watchalong and the September two-show theater/next-day streaming index. The existing 30 dated member-topic candidates cover ten members across three shared topics; H212 adds no member rows because scheduled cast/listing alone is not a new individual completed event.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the Feb 23 RokeRoke!!2 schedule and separate SHOWROOM watchalong as announced access options; do not infer CS reception, broadcast completion, region availability, or individual viewing. Retain the Apr 10 ten-member Instagram/TikTok account listing without inferring a follow. Keep the Jul 15 SPARK notice at six named 17期 plus six named 18期 rather than a full-generation cast; ticket tiers, travel and player presence are individual conditions. Separate the Aug 6 paid-plan live lottery from the later ¥3,500 stream and its Sep 5 deadline. The Jul 28 62nd announcement, Sep 27 release, member selection and 3-year-10-month handshake return lead to a physical event or smartphone online-talk option only through ticket application, drawing, payment, schedule and device access. The Sep 23 two-show cast is advance notice; 9/24 entries prove two official stream listings, not the final roster or a player view. The Sep 29 Nikko broadcast is an announcement for three named members, not proof of local access or viewing. Keep the Sep 25 「Do the dance!」 MV as one shared topic. Allow previous Team 8 fans, first-time listeners, social discovery, song-only interest, delayed viewing, offline/work conflicts, local travel, no purchase, no ticket, no oshi yet, and later discovery to merge or remain separate. No member reaction or audience consensus is fabricated. All content remains research-only; runtime/save/replay and frozen v0.11 stay unchanged.',
  evidence: [
    ...['AKB15-S209', 'AKB15-S213', 'AKB15-S214', 'AKB15-S215', 'AKB15-S216', 'AKB15-S217', 'AKB15-S218', 'AKB15-S223', 'AKB15-S224', 'AKB15-S1188', 'AKB15-S1189', 'AKB15-S1190', 'AKB15-S1191'].map((id) => `${dir}/sources.json#${id}`),
    ...['AKB15-C204', 'AKB15-C208', 'AKB15-C209', 'AKB15-C210', 'AKB15-C211', 'AKB15-C212', 'AKB15-C216', 'AKB15-C217', 'AKB15-C1181', 'AKB15-C1182', 'AKB15-C1183'].map((id) => `${dir}/claims.json#${id}`),
    ...['akb-2023-17th-social-launch', 'akb-2023-17th-first-solo-live', 'akb-2023-17th-solo-live-stream', 'akb-2023-do-the-dance', 'akb-2023-17th-nikko-tv', 'akb-2023-62nd-single', 'akb-2023-17th-rokero2-watchalong', 'akb-2023-17th-theater-two-shows'].map((id) => `${dir}/events.json#${id}`),
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only synthesis and narrative design. Two newly documented shared group routes; zero new member candidates and person-years. Player branches are original hypotheses, not historical fan testimony or tested gameplay.',
};
const existingMatrix = matrix.rows.find((row) => row.id === 'H212');
if (existingMatrix && JSON.stringify(existingMatrix) !== JSON.stringify(matrixRow)) throw new Error('H212 matrix row already exists with different data; inspect before changing');
if (!existingMatrix) matrix.rows.push(matrixRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.latest_research_batch = 'H212';
summary.latest_research_batch_note = 'H212 adds four official sources, three claims and two group event rows for 2023 17期 links; no member candidates, member-years or runtime data. The existing 30 dated 17期 candidates remain three shared topics for ten names. Full roster/year denominator remains unknown; H212 is research-only.';
summary.h212_matrix_rows_added = existingMatrix ? 0 : 1;
summary.h212_sources_added = existingMatrix ? 0 : addedSources.length;
summary.h212_claims_added = existingMatrix ? 0 : addedClaims.length;
summary.h212_group_events_added = existingMatrix ? 0 : addedEvents.length;
summary.h212_member_event_candidates_added = 0;
summary.h212_new_member_years_added = 0;
summary.h212_runtime_changed = false;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
write(`${dir}/sources.json`, sources);
write(`${dir}/claims.json`, claims);
write(`${dir}/events.json`, events);
write('config/qa/history-interaction-matrix.json', matrix);
write('output/r15-summary.json', summary);
console.log(JSON.stringify({ batch: 'H212', sources: addedSources.length, claims: addedClaims.length, groupEvents: addedEvents.length, memberCandidates: 0, memberYears: 0, matrixRows: matrix.counts.rows, checks: matrix.counts.checks, gaps: matrix.counts.gap }, null, 2));
