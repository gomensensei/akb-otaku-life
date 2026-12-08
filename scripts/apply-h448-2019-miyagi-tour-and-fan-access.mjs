import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const m = 'data/research/2026-10-25-akb-milestones/';
const c = 'data/research/2026-10-25-member-chronology/';
const f = {
  sources: m + 'sources.json', claims: m + 'claims.json', events: m + 'events.json', members: m + 'member-events.json',
  coverage: c + 'member-year-coverage.json', roster: c + 'member-roster-register.json', summary: 'output/r15-summary.json',
  matrix: 'config/qa/history-interaction-matrix.json', validator: 'scripts/validate-r15-research.mjs',
  report: 'docs/research/akb-2019-miyagi-tour-and-fan-access-h448.md', readme: 'README.md', progress: 'PROGRESS.md',
  tasks: 'TASKS.md', index: 'RESEARCH_REPORT.md', inventory: 'SOURCE_INVENTORY.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md'
};
const backup = 'output/r15/backups/H448-2026-11-17-preapply';
const sourceIds = ['AKB15-S1866', 'AKB15-S1867', 'AKB15-S1868'];
const claimIds = Array.from({ length: 6 }, (_, i) => 'AKB15-C' + (1928 + i));
const eventIds = {
  performance: 'akb-2019-national-tour-miyagi-performance-as-reported',
  intro: 'akb-2019-miyagi-tour-local-introduction-mc-as-reported',
  camera: 'akb-2019-miyagi-47-machie-camera-and-fan-post-as-reported',
  games: 'akb-2019-miyagi-onechance-pre-show-game-notice',
  photos: 'akb-2019-miyagi-local-photo-goods-and-prize-draw-notice'
};
const topics = {
  performance: 'akb48_2019_miyagi_tour_daytime_performance',
  intro: 'akb48_2019_miyagi_local_introduction_mc',
  camera: 'akb48_2019_miyagi_47_machie_filming_segment'
};
const read = p => readFileSync(resolve(root, p), 'utf8');
const json = p => JSON.parse(read(p));
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const writeJson = (p, value) => write(p, JSON.stringify(value, null, 2) + '\n');
const must = (condition, message) => { if (!condition) throw Error(message); };
const add = (array, value) => { if (!array.includes(value)) array.push(value); };
const replaceBetween = (text, start, end, replacement, label) => {
  const a = text.indexOf(start), b = text.indexOf(end, a + start.length);
  must(a >= 0 && b > a, label + ' anchors missing.');
  return text.slice(0, a) + replacement + text.slice(b);
};

const sources = json(f.sources), claims = json(f.claims), events = json(f.events), members = json(f.members);
const coverage = json(f.coverage), roster = json(f.roster), summary = json(f.summary), matrix = json(f.matrix);
let validator = read(f.validator);
const mutable = [f.sources, f.claims, f.events, f.members, f.coverage, f.roster, f.summary, f.matrix,
  f.validator, f.readme, f.progress, f.tasks, f.index, f.inventory, f.handoff, f.debug];
const backupPath = resolve(root, backup);
const backupReady = existsSync(backupPath);
must(summary.latest_research_batch === 'H447' && summary.research_validation_passed === 455 && summary.research_validation_failed === 0 &&
  sources.length === 1863 && claims.length === 1920 && events.length === 1412 && members.length === 4736 &&
  coverage.members.length === 421 && coverage.member_years.length === 1197 && roster.date_evidence.length === 3172 &&
  matrix.counts.rows === 435 && matrix.counts.checks === 434 && matrix.counts.gap === 417,
  'H448 baseline mismatch; refusing apply.');
must(!matrix.rows.some(x => x.id === 'H448') && !sourceIds.some(id => sources.some(x => x.id === id)) &&
  !claimIds.some(id => claims.some(x => x.id === id)) && Object.values(eventIds).every(id => !events.some(x => x.id === id)),
  'H448 appears partially or fully applied.');
for (const p of mutable) must(existsSync(resolve(root, p)), 'Missing file: ' + p);
if (!backupReady) {
  mkdirSync(backupPath, { recursive: true });
  for (const p of mutable) {
    const dest = resolve(root, backup, p); mkdirSync(dirname(dest), { recursive: true }); copyFileSync(resolve(root, p), dest);
  }
} else {
  for (const p of mutable) must(existsSync(resolve(root, backup, p)), 'Existing H448 backup is incomplete: ' + p);
}

const source = (id, title, url, publishedAt, dateStatus, level, retrieval) => ({
  id, title, url, published_at: publishedAt, publication_date_status: dateStatus,
  retrieved_at: '2026-11-17', retrieval_status: retrieval, source_level: level, observed_via: url,
  content_sensitivity: 'public_event_or_product_metadata',
  rights_status: 'Metadata and limited factual paraphrase only; no photos, video, music or full transcript copied.', claims: []
});
const claim = (i, text, date, knownSince, status, scope, sourceIndexes) => ({
  id: claimIds[i], claim: text, source_ids: sourceIndexes, event_date: date, known_since: knownSince,
  date_precision: 'day', verification_status: status, scope
});
const officialGameUrl = 'https://ameblo.jp/akihabara48/entry-12494671385.html';
const goodsUrl = 'https://www.akb48.co.jp/news/detailpage/36278099';
const fanReportUrl = 'https://ameblo.jp/hirutana/entry-12501977813.html';
const addedSources = [
  source(sourceIds[0], 'AKB48官方Blog：宮城場「チャン玉／チャングラ」參加資格與限定獎品', officialGameUrl, null,
    'Original posting date not established in the retrieved article view', 'A_official_event_rules_notice', 'official_blog_directly_opened'),
  source(sourceIds[1], 'AKB48官方：宮城會場商品、生寫真及購入者抽選公告', goodsUrl, '2019-07-18',
    'Publication date shown on article', 'A_official_merchandise_and_access_terms', 'official_article_directly_opened'),
  source(sourceIds[2], '仙台觀眾第一身Blog：宮城日場名單、曲目與個人觀演回憶', fanReportUrl, null,
    'Original posting date not established in the retrieved article view', 'C_single_firsthand_fan_report_named_roster_and_personal_memory',
    'firsthand_report_directly_opened')
];
const addedClaims = [
  claim(0, 'AKB48現行官方Chronicle將2019-07-20列為「AKB48 Tour 2019（Miyagi Performance）」；先前官方巡演公告把仙台サンプラザホール列為宮城站。Chronicle屬事後官方年表，證明年表記錄了該日公演，不等於完整官方as-run名冊或每場演出細節。',
    '2019-07-20', null, 'verified_official_retrospective_and_announcement', 'Official retrospective confirms the Miyagi tour event date; the later detailed performance account is separately attributed.', ['AKB15-S01', 'AKB15-S1860']),
  claim(1, 'AKB官方宮城場活動預告說明：當日購買500円的AKB48特製貼紙可玩ワンチャン玉入れ或ワンチャングライダー；貼紙隨機分為Team A、K、B、4及研究生五類，每人每次交易最多四張。日場前可不持演唱會票參加，夜場前只限持夜場票者；場外／會場練習區則公告任何人可用。預告沒有提供實際完成、獎品售出、命中率或各玩家結果。',
    '2019-07-20', null, 'official_advance_game_terms_directly_opened', 'This is an advance notice, not proof every game ran as announced or any player won.', [sourceIds[0]]),
  claim(2, '同一官方預告列出9:30–11:30及16:30–17:50兩個遊戲商品窗口、有限量獎品與排隊／提前結束限制。投球數與購入張數的換算不同：四張貼紙對應五球，三張對應四球。公告稱有30名經Mobile抽選取得的一次性「黄金のプロペラ」，並以「staff調查」宣稱成功率提升33.3%；此宣稱未獨立核驗，不能當成真實遊戲機率。',
    '2019-07-20', null, 'official_advance_game_terms_directly_opened', 'Preserve organizer wording for the unverified 33.3% claim; no odds or actual results inferred.', [sourceIds[0]]),
  claim(3, 'AKB官方7月18日公告列出宮城限定隨機生寫真5張組，16名×3款、共48款，售價1,050円，每品項每次交易最多10組。每組另有抽選券，獎項列16名A4照、16名簽名留言照、5套48張完整組；另列球入れ換領券只限9:30–11:30窗口，夜場前不可使用，且不保證實際參加遊戲。獎項庫存、抽中率、實際銷售與個人結果未知。',
    '2019-07-20', '2019-07-18', 'official_product_notice_directly_opened', 'Official planned sales and prize quantities only; no sell-through, draw odds, photo image or player purchase inferred.', [sourceIds[1]]),
  claim(4, '一篇仙台觀眾的第一身Blog列出16名宮城日場ツアー選抜，並回憶自己只抽中日場、原定同行的職場同事未能出席，後來與一位從秋田駕車前來的NGT粉絲同行。作者列有日場27曲編號歌單、約兩個半小時演出、終演後お見送り與分流；這些是單一觀眾報告，未找到完整官方日場／夜場as-run歌單或獨立完整出演名單核對。',
    '2019-07-20', null, 'single_firsthand_fan_account_as_run_daytime', 'Attribute all seat, travel, setlist and send-off details to one fan account; do not generalize or treat as official transcript.', [sourceIds[2]]),
  claim(5, '同一觀眾Blog把自我介紹MC中的三個地方連結細節分別記在込山榛香、佐々木優佳里及坂口渚沙名下，並回憶「47の素敵な街へ」段落開放拍攝、成員走近觀眾席，以及作者其後上載影片獲得近200個喜歡。這些是單一觀眾的現場轉述與個人社群回憶，不是官方逐字稿、普遍成員人設或一般貼文觸及率；不推真實成員認知／好感。',
    '2019-07-20', null, 'single_firsthand_fan_account_public_scene_and_subjective_reaction', 'Paraphrase attributed eyewitness notes only; no invented member response, private affinity, official media rule or typical social reach inferred.', [sourceIds[2]])
];
for (const row of addedSources) { must(!sources.some(x => x.id === row.id), 'Duplicate source ' + row.id); sources.push(row); }
for (const row of addedClaims) { must(!claims.some(x => x.id === row.id), 'Duplicate claim ' + row.id); claims.push(row); }
for (const id of ['AKB15-S01', 'AKB15-S1860']) {
  const existing = sources.find(x => x.id === id); must(existing, 'Missing reused source ' + id); add(existing.claims, claimIds[0]);
}
for (const row of addedClaims) for (const sourceId of row.source_ids) {
  const sourceRow = sources.find(x => x.id === sourceId); must(sourceRow, 'Missing claim source ' + sourceId); add(sourceRow.claims, row.id);
}

const namedMembers = ['岡部麟','小栗有以','西川怜','向井地美音','久保怜音','倉野尾成美','込山榛香','武藤十夢',
  '岩立沙穂','柏木由紀','佐々木優佳里','福岡聖菜','岡田奈々','坂口渚沙','村山彩希','山内瑞葵'];
const personByName = new Map();
for (const name of namedMembers) {
  const person = coverage.members.find(x => x.name_ja === name);
  must(person, 'Canonical identity missing for ' + name); personByName.set(name, person);
  const year = coverage.member_years.find(x => x.member_id === person.id && x.year === 2019);
  must(year && year.counted_topic_ids.includes('akb48_2019_national_tour_2019_osaka_opening'), 'H447 2019 point-year missing for ' + name);
  must(!members.some(x => x.member_id === person.id && x.topic_group === topics.performance), 'H448 main topic already exists for ' + name);
}
const dateFacts = [];
const memberRows = [];
const sourceScope = 'Single first-person attendee report names this member in the Miyagi daytime tour selection; this is not an official complete roster and does not establish the night-show cast or continuous membership interval.';
const role = (name, topic, eventId, kind, sourceIx, claimIx, participation, scope) => {
  const person = personByName.get(name); must(person, 'Missing resolved person ' + name);
  const year = coverage.member_years.find(x => x.member_id === person.id && x.year === 2019); must(year, 'Missing verified 2019 point-year for ' + name);
  const sourceRefs = sourceIx.map(i => sourceIds[i]), claimRefs = claimIx.map(i => claimIds[i]);
  const id = 'akb15-member-h448-miyagi-' + person.id.split(':').at(-1) + '-' + topic.split('_').at(-1);
  must(!members.some(x => x.id === id), 'Duplicate H448 member row ' + id);
  const verification = topic === topics.performance ? sourceScope : scope;
  const row = { id, generation: year.generation ?? null, cohort: person.cohort_labels.join('／'), member_id: person.id,
    member_name_ja: name, event_date: '2019-07-20', announcement_date: null, known_since: null, kind, topic_group: topic,
    related_event_id: eventId, related_event_ids: [eventId], source_ids: sourceRefs, claim_ids: claimRefs,
    verification_status: verification, content_sensitivity: 'public_member_work_or_public_statement_metadata',
    member_year_counted: true, participation_role: participation,
    playability: 'research_only; player attendance, memory, contact, affinity, purchase and outcome remain conditional; no response is invented.',
    research_target_tier: year.generation !== null && year.generation <= 7 ? 'generation_1_to_7_5_topics' :
      person.research_priority_groups?.includes('historical_kami8') ? 'historical_kami8_8_topics' : 'historical_member_topic_reference_non_mandatory',
    date_precision: 'Day-specific role in one first-hand fan report; no continuous membership interval inferred.',
    scope_note: topic === topics.performance ? sourceScope : scope };
  members.push(row); memberRows.push(row);
  person.member_event_candidates.push({ id, member_id: person.id, member_name_ja: name, event_date: row.event_date,
    topic_group: topic, related_event_id: eventId, kind, source_ids: sourceRefs, claim_ids: claimRefs,
    member_year_counted: true, verification_status: verification });
  add(person.source_ids, sourceIds[2]);
  add(year.counted_topic_ids, topic); year.counted_topic_count = year.counted_topic_ids.length;
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup';
  year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  person.coverage_status_by_year['2019'] = year.coverage_status;
  if (topic === topics.performance) {
    const factType = 'date_specific_member_role_in_single_firsthand_miyagi_2019_national_tour_report';
    must(!roster.date_evidence.some(x => x.member_id === person.id && x.date_value === row.event_date && x.fact_type === factType), 'Duplicate H448 date fact for ' + name);
    const fact = { member_id: person.id, cohort_label: person.cohort_labels[0], cohort_path_labels: person.cohort_labels,
      fact_type: factType, date_value: row.event_date, date_precision: 'day', source_ids: sourceRefs,
      status: sourceScope, interpretation: '2019-07-20 AKB48全国ツアー2019宮城昼場；單一現場Blog具名列出。' };
    roster.date_evidence.push(fact); dateFacts.push(fact);
    add(year.supporting_date_facts, { date_value: fact.date_value, date_precision: fact.date_precision, fact_type: fact.fact_type,
      source_ids: fact.source_ids, status: fact.status, interpretation: fact.interpretation });
    add(year.interval_source_ids, sourceIds[2]);
  }
};
for (const name of namedMembers) role(name, topics.performance, eventIds.performance,
  'named_member_role_in_single_firsthand_miyagi_daytime_tour_report', [2], [4],
  'One fan report names this member in the Miyagi daytime tour selection; no individual spotlight or player interaction inferred.', sourceScope);
for (const name of ['込山榛香','佐々木優佳里','坂口渚沙']) role(name, topics.intro, eventIds.intro,
  'member_named_in_single_fan_reported_local_introduction_mc', [2], [5],
  'A single fan report attributes one local-context self-introduction anecdote to this member; no official transcript or stable personality fact inferred.',
  'One fan report paraphrases this member’s public self-introduction in the daytime show. It is event-level testimony, not an official transcript or general biography.');
for (const name of ['岡田奈々','佐々木優佳里']) role(name, topics.camera, eventIds.camera,
  'member_named_in_single_fan_reported_47_machie_camera_segment', [2], [5],
  'One attendee report names this member in its account of the 47街 filming segment; the account does not establish a direct personal relationship or typical online reach.',
  'A single fan report describes these members moving near that author during a camera-permitted song segment. No official permission notice or fan-member relationship is inferred.');

const groups = [
  { id: eventIds.performance, date: '2019-07-20', kind: 'completed_tour_event_with_single_fan_as_run_report',
    title: '仙台の日場：舊歌、劇場曲與當代推し在同一張歌單相遇', sourceIx: [2], claimIx: [0,4],
    status: 'The official retrospective chronology records a Miyagi performance on this date. A single fan account describes the daytime run, its 16-name list and 27 numbered songs; full official as-run lists and the night cast remain unknown.',
    access: { venue_ja: '仙台サンプラザホール', prefecture_ja: '宮城県', city_ja: '仙台市', scheduled_shows: 2,
      performance_times_from_fan_report: ['2019-07-20T12:00 doors','2019-07-20T13:00 start'],
      firsthand_reported_show_scope: 'daytime performance only; author says they did not obtain the night show',
      single_report_member_list_ja: namedMembers, reported_numbered_song_count: 27,
      reported_opening_8_song_run: ['真夏のSounds good !','Everyday、カチューシャ','君だけにchu!chu!chu','そばかすのキス','ただいま恋愛中','彼女になれますか？','2人乗りの自転車','RUNRUNRUN'],
      other_reported_scenes: ['self-introduction MC with local references','unit songs','47の素敵な街へ filming segment','two send-off lanes'],
      full_official_as_run_cast_and_setlist: 'not located; one fan account only', player_ticket_and_attendance: 'unknown outside the attributed author account' } },
  { id: eventIds.intro, date: '2019-07-20', kind: 'single_fan_reported_local_public_introduction_mc',
    title: '自己紹介MC把人物與地方短暫接上：一段宮城日場觀眾回憶', sourceIx: [2], claimIx: [5],
    status: 'A single eyewitness blog paraphrases local/context details attributed to three named members; no official transcript or cross-source biography confirmation was located.',
    memberList: ['込山榛香','佐々木優佳里','坂口渚沙'],
    access: { location_specific_audience_memory: true, reported_topics: { 込山榛香: 'author recounts a backstage ひょうたん揚げ anecdote',
      佐々木優佳里: 'author recounts a self-introduction reference to living in 仙台市若林区 at age three',
      坂口渚沙: 'author recounts remarks about liking 牛タン and 宮城' }, transcript: 'not found',
      interpretation: 'use as attributed one-show fan memory only; not verified stable biography, member persona or universal audience response' } },
  { id: eventIds.camera, date: '2019-07-20', kind: 'single_fan_reported_song_filming_and_social_post',
    title: '「47の素敵な街へ」拍攝段落：現場記憶可能成為之後的社群回顧', sourceIx: [2], claimIx: [5],
    status: 'A single attendee describes the song segment as camera-permitted, names two members near their seat, and reports their own post response; official filming rules and independent post metrics were not located.',
    memberList: ['岡田奈々','佐々木優佳里'],
    access: { song_ja: '47の素敵な街へ', filming_permission: 'reported by one attendee only; official notice not found',
      named_members_near_reporter: ['岡田奈々','佐々木優佳里'], personal_post_reaction: 'author claims nearly 200 likes; unverified and not a typical reach rate',
      audience_choice: 'sing and watch / record if locally permitted / stay offline / enjoy without posting' } },
  { id: eventIds.games, date: '2019-07-20', kind: 'official_advance_notice_optional_pre_show_skill_game',
    title: '不一定要先有演唱會票：日場前的「チャン玉／チャングラ」挑戰', sourceIx: [0], claimIx: [1,2],
    status: 'Official advance notice; no as-run evidence, prize stock outcome, player result or actual success probability established.',
    access: { venue_ja: '仙台サンプラザホール 1F lobby', product: 'AKB48特製ステッカー（game entry included）', price_yen: 500,
      random_categories_ja: ['Team A','Team K','Team B','Team 4','研究生'], max_stickers_per_transaction: 4,
      sticker_to_throws: [{ stickers: 1, balls: 1, gliders: 1 },{ stickers: 2, balls: 2, gliders: 2 },
        { stickers: 3, balls: 4, gliders: 3 },{ stickers: 4, balls: 5, gliders: 4 }],
      morning_window: ['09:30','11:30'], evening_window: ['16:30','17:50'],
      morning_game_concert_ticket_required: false, evening_game_ticket_required: 'night-show ticket',
      free_practice_area: 'official notice says anyone may participate; queue order may change',
      win_prizes: ['first-row seat priority purchase right','AKB48 theatre 100発98中権','birthday-show ticket priority purchase right',
        'signed instant photo','message card','off-shot photo','Sendai-only gyutan bento for glider game'],
      all_prizes_limited_or_may_end_early: true, golden_propeller: { winners_by_mobile_lottery: 30, use_count: 1,
        organizer_claimed_success_rate_increase_percent: 33.3, independently_verified: false },
      any_priority_right_still_requires_purchase_or_ticket_cost: true, individual_result: 'unknown' } },
  { id: eventIds.photos, date: '2019-07-20', kind: 'official_miyagi_limited_random_photo_and_prize_lottery_notice',
    title: '地方限定生寫真：隨機封入、抽選獎品與清晨物販窗口', sourceIx: [1], claimIx: [3],
    status: 'Official pre-event product and purchase terms; actual sales, inventory, draw results and player access remain unknown.',
    access: { sale_notice_date: '2019-07-18', venue_ja: '仙台サンプラザホール', local_random_photo_set: { members: 16,
      cuts_per_member: 3, total_cuts: 48, photos_per_set: 5, price_yen: 1050, max_sets_per_item_per_transaction: 10 },
      prize_draw: { announced_prize_slots_total: 37, categories: { individual_A4_photos: 16, signed_comment_photos: 16, complete_48_photo_sets: 5 },
        odds: 'unknown', stock: 'limited' },
      photo_purchase_game_voucher: { one_ball_per_photo_set: true, usable_window: ['09:30','11:30'],
        usable_at_evening_game: false, guarantees_game_entry: false },
      other_access: 'goods have separate pre-sale, in-show and post-show windows; in-venue entry sales require that show ticket' } }
];
for (const spec of groups) {
  must(!events.some(x => x.id === spec.id), 'Duplicate group event ' + spec.id);
  const memberNames = spec.memberList || [];
  events.push({ id: spec.id, generation: null, member_ids: memberNames.map(n => personByName.get(n).id), member_names_ja: memberNames,
    event_date: spec.date, known_since: spec.date === '2019-07-20' && spec.sourceIx[0] === 2 ? null :
      spec.sourceIx[0] === 1 ? '2019-07-18' : null, kind: spec.kind, title: spec.title,
    source_ids: spec.sourceIx.map(i => sourceIds[i]), claim_ids: spec.claimIx.map(i => claimIds[i]),
    verification_status: spec.status, actual_attendance: 'unknown',
    playability: 'research_only; player awareness, age, location, time, budget, local eligibility, purchase, draw, travel and attendance are conditional. Preserve free practice, skip, miss, no-trigger and later discovery.',
    access: spec.access, scope_note: 'Official advance terms, retrospective timeline and one fan account remain distinct evidence states.' });
}

coverage.member_years.sort((a,b) => a.year - b.year || a.name_ja.localeCompare(b.name_ja,'ja'));
coverage.counts.unique_member_identity_records = coverage.members.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.source_member_event_candidate_rows = members.length;
coverage.counts.verified_member_year_denominator = null;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter(x => x.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter(x => x.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter(x => x.counted_topic_count >= 2).length;
roster.date_evidence.sort((a,b) => a.date_value.localeCompare(b.date_value) || a.member_id.localeCompare(b.member_id));
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.full_member_year_denominator = null; roster.counts.full_roster_denominator = null;
coverage.updated_at = '2026-11-17'; roster.updated_at = '2026-11-17'; matrix.date = '2026-11-17';

const matrixRow = { id: 'H448', subject: '2019-07-20宮城巡演：現場粉絲記憶、地方限定遊戲與入場成本',
  year_range: '2019-07-18 to 2019-07-20', claim_ids: claimIds, claim_source: f.claims,
  research_status: 'Three new sources / six claims / five group rows. The official retrospective records the July 20 Miyagi performance; one fan account supplies a partial named daytime cast, reported set and personal travel / seat narrative. Separate official notices preserve the pre-show game and local random-photo sale mechanics. Sixteen shared stage-work rows plus three reported public-introduction anecdotes and two reported camera-segment roles create 21 sourced member-topic candidates; all 16 existing 2019 point-years updated, zero new identities or years, sixteen day-specific facts. The fan account is not an official transcript or complete cast; actual game outcomes and online reach remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep official Chronicle completion, the earlier tour schedule, advance game rules, goods terms and one fan as-run account distinct. The morning skill games are announced as open without a concert ticket, while the evening games require a night-show ticket; the 500-yen sticker is optional, throw counts are not linear, prizes are limited and the organizer’s 33.3% propeller claim is unverified. The 1,050-yen Miyagi photo set is random; its 37 announced prize slots do not establish odds, sell-through or a player win. Count the 16 named performers as a shared daytime topic on one first-hand source only; attribute three MC anecdotes and two 47街 scene roles to that blogger, never convert them into stable biographies, direct player-member affection or universal social reach. No full official setlist, night cast, filming notice, or event/game result established. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...sourceIds.map(x => f.sources + '#' + x), 'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S01',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1860', ...claimIds.map(x => f.claims + '#' + x),
    ...Object.values(eventIds).map(x => f.events + '#' + x), f.members + '#H448 21 attributed member-topic rows',
    c + 'member-year-coverage.json#H448 2019 topic updates', c + 'member-roster-register.json#H448 date-presence facts'],
  partial_mechanism_verified: false, tested_engine: null,
  note: 'Unknown: original source publication dates for two blogs, official full daytime and evening as-run casts/setlists, game operation and prize stock/results, exact draw odds, selected winners, actual merchandise sales, official filming permission, attendee and post reach outside one author’s claim, all other players’ jobs/leave/travel outcomes and the complete 2019 member-year denominator.' };
matrix.rows.unshift(matrixRow); matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++;

const batchNote = 'H448 researches the 2019-07-20 Miyagi tour performance through the official retrospective chronology, the official pre-show game and Miyagi merchandise rules, and one first-person attendee report. Three new sources, six claims, five group rows, 21 member-topic rows (16 shared daytime roles, three attributed local-introduction anecdotes, two attributed 47街 filming-segment roles), 16 updated 2019 point-years, 16 date facts, zero new identities or point-years. Game outcomes, odds, full as-run cast, official filming notice and other players’ access remain unknown. Research-only; runtime/save/replay/frozen v0.11 unchanged.';
Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: members.length,
  known_verified_member_year_records: coverage.member_years.length, verified_member_year_denominator: null,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial_mechanism: matrix.counts.partial_mechanism, history_matrix_reference_study_only: matrix.counts.reference_study_only,
  history_matrix_full: matrix.counts.fully_verified_contracts, member_date_evidence_facts: roster.date_evidence.length,
  latest_research_batch: 'H448', latest_research_batch_date: '2026-11-17', latest_batch_sources_added: 3, latest_batch_claims_added: 6,
  latest_batch_group_events_added: 5, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 21,
  latest_batch_member_event_candidates_added: 21, latest_batch_member_event_candidates_updated: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_years: 0, latest_batch_member_years_updated: 16,
  latest_batch_identity_records_added: 0, latest_batch_identities_added: 0, latest_batch_date_presence_facts_added: 16,
  latest_batch_date_evidence_facts_added: 16, latest_batch_date_evidence_rows_added: 16, latest_batch_runtime_changed: false,
  latest_batch_runtime_changes: 0, latest_batch_completed_member_topics: 21,
  latest_batch_completed_member_topic_names: namedMembers.join('、') + '；込山榛香、佐々木優佳里、坂口渚沙；岡田奈々、佐々木優佳里',
  latest_batch_topic_counts: { [topics.performance]: 16, [topics.intro]: 3, [topics.camera]: 2 },
  latest_batch_member_event_candidates_counted: 21, latest_batch_member_event_candidates_count: 21,
  latest_batch_non_counted_selection_candidates: 0, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_note: batchNote, latest_batch_source_note: batchNote, latest_research_batch_note: batchNote, latest_batch: batchNote,
  latest_batch_member_year_names_added: '', latest_batch_member_year_names_updated: namedMembers.join('、'),
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: null, failed: null,
    scope: 'pending H448 research-data and frozen-v0.11 integrity checks; not gameplay' }
});
summary.latest_batch_counts = { sources: 3, claims: 6, group_events_added: 5, group_events_updated: 0,
  member_event_rows_added: 21, member_event_candidates_added: 21, member_event_candidates_updated: 0,
  member_event_candidates_counted: 21, member_years_added: 0, member_years_updated: 16, identities_added: 0,
  date_presence_facts_added: 16, date_evidence_rows_added: 16, date_facts_enriched: 0, matrix_rows_added: 1, annual_topic_counts_added: 21 };
summary.latest_research_batch_counts = summary.latest_batch_counts;
summary.member_year_coverage = { ...(summary.member_year_coverage || {}),
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  verified_member_year_denominator: null };

const counts = `${sources.length}/${claims.length}/${events.length}/${members.length}; ${coverage.members.length} identities / ${coverage.member_years.length} point-years (denominator unknown) / ${roster.date_evidence.length} date facts; matrix ${matrix.counts.rows}/${matrix.counts.checks}/${matrix.counts.gap} gap`;
const shortAcceptance = `3來源／6主張／5個群體事件／21筆成員題材（16名共享日場出演、3筆MC轉述、2筆拍攝段落轉述）；新增0人年、更新16年、16筆日期presence、0身份。總庫${counts}。research-only；runtime／存檔／replay／凍結v0.11未改。`;
const report = [
  '# H448｜2019年仙台巡演：地方限定遊戲、粉絲記憶與另一種入坑入口', '',
  '## 研究界線', '',
  '官方Chronicle把2019年7月20日列為宮城公演；官方預告與商品公告記錄的是計劃及規則，不等於完成細節。演出內容和部分成員名單來自一篇單一觀眾Blog，文中個人座位、同行、抽選與社群反應只代表該作者的回憶。沒有找到完整官方日場／夜場歌單、夜場完整出演名單、官方拍攝許可公告或遊戲當日結果。', '',
  '## 不是只有買票才有故事：午場前的兩種遊戲', '',
  'AKB官方預告安排「ワンチャン玉入れ」與「ワンチャングライダー」；買一張500円特製貼紙才有一球／一架的挑戰資格，但日場前公告為免演唱會票可玩，練習區則任何人可參加。夜場前的正式遊戲限定夜場持票者。窗口只在09:30–11:30與16:30–17:50；排隊可能改變先後，獎品售罄或遊戲結束後資格會失效。', '',
  '抽數與商品數不是直線關係：買三張貼紙可獲四球，四張則五球；每次交易最多四張。公告列出的頭獎包含最前列優先購買權、劇場100發98中權、生誕祭票優先購買權；其他獎品包括簽名チェキ、訊息卡和宮城限定牛タン便當。這些優先權不等於免費入場；公告沒有提供玩家命中率。官方稱30名Mobile抽選者可獲一次性「黄金のプロペラ」，並宣傳成功率增加33.3%（staff調查）；此數字未獨立驗證，不應直接成為遊戲機率。', '',
  '## 生寫真與抽獎：地方限定不代表必須集齊', '',
  '7月18日官方物販公告列出1,050円的宮城版隨機5張組，16名成員各3款、共48款；每次交易每項最多10組。抽選券對應37個公告獎項名額，分成16張個人A4照、16張簽名留言照與5套48張完全套組。實際勝率、存貨與售出數未知。購入生寫真換球只適用上午09:30–11:30，不能帶去夜場遊戲；官方也明言換券不保證能排到遊戲。玩家可只玩免票練習區、買一張、完全不購買，或把錢留給交通／生活支出。', '',
  '## 一篇現場Blog如何把不同年代接在一起', '',
  '單一仙台觀眾Blog列出16名日場出演者，報告自己只抽中日場、原定同行的職場同事不能來，最後和一位從秋田駕車來的NGT粉絲同行。作者寫到當晚自己坐在二樓，開場連續8首歌把舊歌與新成員排在一起；其中「真夏のSounds good !」令他想起前推し岩田華怜，劇場曲「ただいま恋愛中」「RUNRUNRUN」又喚回當年看劇場的記憶。這是作者的個人時間線：新入坑者可以只記住眼前歌單，老飯可能在同一首歌中想起已離隊成員，回坑者也可能先因一首舊歌回到現場。', '',
  '同一篇文章轉述自我介紹MC把成員和宮城短暫連起來：込山榛香談到ひょうたん揚げ，佐々木優佳里的童年仙台生活成為作者的新發現，坂口渚沙談及牛タン與宮城。這些只列作該觀眾對一次公開MC的轉述；不是官方逐字稿、永久成員人設或經過第二來源核實的完整傳記。', '',
  '該Blog又把「47の素敵な街へ」描述成拍攝許可段落，回憶岡田奈々與佐々木優佳里走近其所在樓層，並稱自己上載後收到近200個喜歡。沒有找到官方拍攝規則或原帖數據，因此只記錄為一位作者的現場與社群回憶。玩法可以提供「跟唱、按當時允許的規則拍一段、事後分享、不發文」等選項；曝光高低由情境決定，不會保證爆紅，也不會推導任何成員對玩家的私人好感。', '',
  '## 可生成的玩家遭遇（創作提案，非史實玩家）', '',
  '> 你住在宮城附近，早上還有兩小時才開門。通知寫着貼紙500円、日場前可無演唱會票參加。你可以先到免費練習區看看，買一張貼紙玩一次，或者留在車站附近吃早餐；夜班剛下的你也可以直接回家補眠。', '',
  '> 你抽中日場，卻發現原本同行的同事臨時要上班。抽票不保證同伴都能來；可以改約下一站、問另一位朋友、獨自去、賣票規則符合時按正式方式處理，或留在家看後來的報道。', '',
  '> 一首舊歌令你想起中學時期第一次聽AKB；身旁第一次看巡演的朋友只問下一首是甚麼。你可以講一段回憶、專心看現在的成員、或者兩者都不做。若你在47街段落拍了片，網上反應可能普通、完全沒有，或在小圈子傳開；那不會改變成員對你的真實感情。', '',
  '以上是由已查來源延伸的原創玩家例子，未接入runtime。可用家庭同行、地域距離、工作交班、假期、手機流量、可支配支出與是否認識舊歌決定遭遇，但不把本篇粉絲的經歷複製成固定主角。', '',
  '## 成員軸與計數', '',
  '日場16名出演名單只由一篇第一身Blog支持，故作同一共享出演題材並保留非官方、非完整名單標籤；沒有把該名單延伸到夜場。另將三筆MC地方轉述及兩筆拍攝段落轉述連到具名成員的2019點狀人年。16名均已在H447有2019年記錄，本批新增不同日期／題材，不新增人年或身份。其餘成員沒有本批新增獨立個人工作證據，留待查而不硬湊。', '',
  '## 驗收與實裝狀態', '',
  `${shortAcceptance} 指定研究驗收器待跑；矩陣列H448標示runtime gap。`, '',
  '## Sources', '',
  '- [AKB48官方Chronicle：2019-07-20宮城公演（事後年表）](https://www.akb48.co.jp/about/chronicle/)',
  '- [AKB48官方巡演十地公告](https://www.akb48.co.jp/news/detailpage/35654402)',
  '- [AKB48 Official Blog：宮城場チャン玉／チャングラ公告](https://ameblo.jp/akihabara48/entry-12494671385.html)',
  '- [AKB48官方：宮城物販與生寫真公告（2019-07-18）](https://www.akb48.co.jp/news/detailpage/36278099)',
  '- [仙台觀眾第一身Blog：宮城場回憶](https://ameblo.jp/hirutana/entry-12501977813.html)',
  '- [先前H447票務與場次研究](akb-2019-national-tour-launch-and-osaka-opening-h447.md)'
].join('\n');

const check = [
  "check('H448 separates Miyagi tour facts, announced game and goods access, and attributed fan scenes',()=>{",
  " const row=historyMatrix.rows.find(x=>x.id==='H448'),performance=groupEvents.find(x=>x.id==='akb-2019-national-tour-miyagi-performance-as-reported'),game=groupEvents.find(x=>x.id==='akb-2019-miyagi-onechance-pre-show-game-notice'),photos=groupEvents.find(x=>x.id==='akb-2019-miyagi-local-photo-goods-and-prize-draw-notice'),intro=groupEvents.find(x=>x.id==='akb-2019-miyagi-tour-local-introduction-mc-as-reported'),camera=groupEvents.find(x=>x.id==='akb-2019-miyagi-47-machie-camera-and-fan-post-as-reported'),topicRows=memberEvents.filter(x=>x.id.includes('h448-miyagi-')),report=readFileSync(resolve(root,'docs/research/akb-2019-miyagi-tour-and-fan-access-h448.md'),'utf8');",
  " requireValue(['AKB15-S1866','AKB15-S1867','AKB15-S1868'].every(id=>sources.some(x=>x.id===id))&&Array.from({length:6},(_,i)=>'AKB15-C'+(1928+i)).every(id=>claims.some(x=>x.id===id))&&['akb-2019-national-tour-miyagi-performance-as-reported','akb-2019-miyagi-tour-local-introduction-mc-as-reported','akb-2019-miyagi-47-machie-camera-and-fan-post-as-reported','akb-2019-miyagi-onechance-pre-show-game-notice','akb-2019-miyagi-local-photo-goods-and-prize-draw-notice'].every(id=>groupEvents.some(x=>x.id===id)),'H448 sources, claims and five distinct group rows exist.');",
  " requireValue(performance?.event_date==='2019-07-20'&&performance.access.venue_ja==='仙台サンプラザホール'&&performance.access.single_report_member_list_ja.length===16&&performance.access.full_official_as_run_cast_and_setlist.includes('not located')&&intro?.member_ids.length===3&&camera?.member_ids.length===2,'H448 keeps the one-report roster and scene scope explicit.');",
  " requireValue(game?.access.price_yen===500&&game.access.morning_game_concert_ticket_required===false&&game.access.evening_game_ticket_required==='night-show ticket'&&game.access.sticker_to_throws[2].balls===4&&game.access.golden_propeller.independently_verified===false&&photos?.access.local_random_photo_set.total_cuts===48&&photos.access.prize_draw.announced_prize_slots_total===37&&photos.access.photo_purchase_game_voucher.guarantees_game_entry===false,'H448 retains the official optional-game and random-goods conditions without invented odds.');",
  " requireValue(topicRows.length===21&&topicRows.every(x=>x.member_year_counted===true&&x.source_ids.includes('AKB15-S1868'))&&memberRosterRegister.date_evidence.length===3188&&coverageRaw.member_years.length===1197&&coverageRaw.members.length===421,'H448 adds 21 attributed member topics and only 16 sourced date-presence rows.');",
  " requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&row.claim_ids.length===6&&historyMatrix.counts.rows===436&&historyMatrix.counts.checks===435&&historyMatrix.counts.gap===418&&researchSummary.latest_research_batch==='H448'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('未接入runtime')&&report.includes('單一觀眾')&&report.includes('33.3%'),'H448 remains research-only and preserves attribution limits.');",
  "});"
].join('\n');
must(validator.includes("check('H447 preserves the 2019 national-tour schedule"), 'H447 validator anchor missing.');
validator = validator.replace("check('H447 preserves the 2019 national-tour schedule",
  check + "\n\ncheck('H447 preserves the 2019 national-tour schedule");
validator = validator.replace("researchSummary.latest_research_batch==='H447'&&researchSummary.latest_batch_runtime_changed===false",
  "researchSummary.latest_research_batch==='H448'&&researchSummary.latest_batch_runtime_changed===false");
validator = validator.replace('historyMatrix.counts.rows===435&&historyMatrix.counts.checks===434&&historyMatrix.counts.gap===417',
  'historyMatrix.counts.rows>=436&&historyMatrix.counts.checks>=435&&historyMatrix.counts.gap>=418');
validator = validator.replace('memberRosterRegister.date_evidence.length===3172', 'memberRosterRegister.date_evidence.length===3188');
validator = validator.replace('historyMatrix.counts.rows===435&&historyMatrix.counts.checks===434&&historyMatrix.counts.gap===417',
  'historyMatrix.counts.rows>=436&&historyMatrix.counts.checks>=435&&historyMatrix.counts.gap>=418');
validator = validator.replace(/(\[[^\]]*)'H447'(\]\.includes\(researchSummary\.latest_research_batch\))/g, (match, before, after) =>
  before.includes("'H448'") ? match : before + "'H447','H448'" + after);
must(validator.includes("researchSummary.latest_research_batch==='H448'"), 'H448 latest-batch validator assertion missing.');

const acceptance = `${shortAcceptance} 詳見[H448研究稿](docs/research/akb-2019-miyagi-tour-and-fan-access-h448.md)。`;
let progress = read(f.progress);
progress = replaceBetween(progress, '## H447研究批次', '## H446研究批次',
  `## H448研究批次\n\n- 驗收待跑。${acceptance}\n- 下一步：延續2019巡演時間線，核對廣島8月3日的現場報道與官方回看路線；不能把巡演公告當成每站實演或玩家有票。\n\n## H447研究批次\n\n- H447 455/455 PASS、0 FAIL；十站公告、大阪首場與廣島追加席分開。H448接續7月20日仙台。`, 'PROGRESS');
let tasks = read(f.tasks);
tasks = replaceBetween(tasks, '## H447完成／已驗收', '## H446完成／已驗收',
  `## H448已整理／驗收待跑\n\n- [x] ${acceptance}\n- [ ] 執行唯一指定研究驗收器；其後查2019-08-03廣島場as-run報道與回看。\n\n## H447完成／已驗收\n\n- H447：六來源／六主張、五個群體事件、16個共享成員題材、3新人年、13年更新、16筆日期事實；455/455 PASS。`, 'TASKS');
let readme = read(f.readme);
readme = replaceBetween(readme, '## 最新研究批次｜H447', '\n\n- [x] H442',
  `## 最新研究批次｜H448\n\n- [x] ${acceptance}\n\n> 指定研究驗收器待跑。H448仍為research-only；runtime／存檔／replay／凍結v0.11未改。`, 'README');
let index = read(f.index);
must(index.includes('### H447｜'), 'RESEARCH_REPORT H447 anchor missing.');
index = index.replace('### H447｜', `### H448｜仙台巡演、地方限定遊戲與粉絲現場回憶\n\n- ${acceptance}\n\n### H447｜`);
let inventory = read(f.inventory);
must(inventory.startsWith('# R15 Source Inventory'), 'Source inventory header missing.');
const inventoryBlock = `\n> H448新增仙台巡演地方路線：官方活動預告記錄500円貼紙遊戲、日／夜場票務差異、練習區與宮城限定獎品；官方物販列隨機生寫真及購入者抽選；單一仙台觀眾Blog補充日場具名名單、演出記憶、MC與拍攝段落。兩篇官方Blog的原刊日期在目前擷取視圖未確立；粉絲名單、拍攝許可與社群觸及仍是單一作者轉述。\n| ID | Source | URL | Evidence scope |\n|---|---|---|---|\n| ${sourceIds[0]} | AKB48官方Blog：宮城場チャン玉／チャングラ規則 | ${officialGameUrl} | A_official_event_rules_notice |\n| ${sourceIds[1]} | AKB48官方：宮城物販與購入者抽選 | ${goodsUrl} | A_official_merchandise_and_access_terms |\n| ${sourceIds[2]} | 仙台觀眾第一身Blog：宮城日場回憶 | ${fanReportUrl} | C_single_firsthand_fan_report_named_roster_and_personal_memory |\n\n`;
inventory = inventory.replace('# R15 Source Inventory\n', '# R15 Source Inventory\n' + inventoryBlock);
let handoff = read(f.handoff);
handoff = replaceBetween(handoff, '## Latest checkpoint — H447', '## Previous checkpoint — H446',
  `## Latest checkpoint — H448\n- ${shortAcceptance}\n- Official Chronicle and schedule support the Miyagi event/date; all individual performance details, the 16-name daytime list, local MC anecdotes, filming segment and near-200-like post are attributed to one fan report. Do not present it as a full/official cast, transcript, typical reach or member response.\n- Official pre-show game: morning participation without concert ticket, night-game ticket restriction, optional 500-yen sticker; the 33.3% propeller boost is an organizer claim only. Photo-lottery odds, inventory and actual results unknown.\n- Validator pending; research-only; runtime/save/replay/frozen v0.11 unchanged.\n- Next: verify the 2019-08-03 Hiroshima performance and later viewing route; scheduled does not mean as-run.`, 'CODEX_HANDOFF');
let debug = read(f.debug);
debug = replaceBetween(debug, '## Current checkpoint — after H447', '## Previous checkpoint — after H446',
  `## Current checkpoint — after H448\n- ${shortAcceptance}\n- Added one check to the required research validator; validator pending. It covers source links, event separation, optional-game mechanics, one-report attribution, member-year/date evidence and frozen-runtime boundary.\n- No code/runtime implementation or gameplay/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n- Next: verify the 2019-08-03 Hiroshima as-run and replay routes.`, 'DEBUG_HANDOFF');

write(f.report, report + '\n'); write(f.progress, progress); write(f.tasks, tasks); write(f.readme, readme);
write(f.index, index); write(f.inventory, inventory); write(f.handoff, handoff); write(f.debug, debug);
writeJson(f.sources, sources); writeJson(f.claims, claims); writeJson(f.events, events); writeJson(f.members, members);
writeJson(f.coverage, coverage); writeJson(f.roster, roster); writeJson(f.summary, summary); writeJson(f.matrix, matrix); write(f.validator, validator);
console.log(JSON.stringify({ batch: 'H448', sources_added: 3, claims_added: 6, group_events_added: 5,
  member_topic_rows_added: memberRows.length, new_member_years: 0, existing_member_years_updated: 16,
  date_facts_added: dateFacts.length, identities_added: 0,
  totals: { sources: sources.length, claims: claims.length, group_events: events.length, member_rows: members.length,
    identities: coverage.members.length, known_member_years: coverage.member_years.length, date_facts: roster.date_evidence.length,
    matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap }, backup }, null, 2));
