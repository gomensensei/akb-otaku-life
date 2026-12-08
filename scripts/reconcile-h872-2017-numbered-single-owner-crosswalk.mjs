import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const chrono = 'data/research/2026-10-25-member-chronology';
const milestone = 'data/research/2026-10-25-akb-milestones';
const prewriteDir = 'output/h872/prewrite-2026-11-30';
const postwriteDir = 'output/h872/postwrite-2026-11-30';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const digest = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').toUpperCase();
const need = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const normalize = (value) => String(value || '').replace(/\s+/g, '').trim();

const releaseDefs = [
  {
    key: '47th-shoot-sign',
    eventId: 'akb-2017-shoot-sign-graduation-song-release-2017-03-15',
    sourceId: 'AKB15-S2384',
    claimIds: ['AKB15-C2379'],
    topicId: 'akb_2017_47th_shoot_sign_single_release',
    date: '2017-03-15',
    knownSince: '2017-03-14',
    title: '47th Single「シュートサイン」',
    url: 'https://www.akb48.co.jp/news/detailpage/11479759',
    sourceTitle: 'AKB48公式ニュース：47th Single「シュートサイン」発売告知與選抜名單',
    sourceLevel: 'A_official_website_news_directly_opened',
    observedVia: 'AKB48公式ニュースを2026-11-30に直接開き、記事日2017-03-14、3月15日発売告知、主題曲「シュートサイン」のAll Stars 32名とセンター印を確認。これは作品参加名單であり、個人の購入・聴取・握手会参加を示さない。',
    rosterGroups: [
      {
        track: 'シュートサイン',
        claimId: 'AKB15-C2379',
        names: ['市川美織','入山杏奈','大西桃香','大家志津香','岡田奈々','小栗有以','柏木由紀','加藤玲奈','川本紗矢','木﨑ゆりあ','北原里英','小嶋陽菜','小嶋真子','兒玉 遥','込山榛香','後藤楽々','指原莉乃','白間美瑠','須田亜香里','高橋朱里','中井りか','松井珠理奈','松岡はな','峯岸みなみ','宮脇咲良','向井地美音','武藤十夢','山本彩加','山本 彩','横山由依','吉田朱里','渡辺麻友']
      }
    ]
  },
  {
    key: '48th-negaigoto',
    eventId: 'akb-2017-48th-single-release-catalogue',
    sourceId: 'AKB15-S2385',
    claimIds: ['AKB15-C2380'],
    topicId: 'akb_2017_48th_negaigoto_single_release',
    date: '2017-05-31',
    knownSince: '2017-05-31',
    title: '48th Single「願いごとの持ち腐れ」',
    url: 'https://www.kingrecords.co.jp/cs/g/gNMAX-1276/',
    sourceTitle: 'キングレコード公式商品頁：「願いごとの持ち腐れ」劇場盤與All Stars歌唱成員',
    sourceLevel: 'A_official_record_label_product_page_directly_opened',
    observedVia: 'キングレコード公式商品頁を2026-11-30に直接開き、発売日2017-05-31、主題曲「願いごとの持ち腐れ」及び35名All Stars歌唱名單を確認。商品頁同時列出投票券與握手會資訊；本crosswalk只用歌唱credit，不推定購買或活動参加。',
    rosterGroups: [
      {
        track: '願いごとの持ち腐れ',
        claimId: 'AKB15-C2380',
        names: ['市川美織','入山杏奈','大家志津香','岡田奈々','小栗有以','小田えりな','柏木由紀','加藤玲奈','川本紗矢','木﨑ゆりあ','北原里英','久保怜音','小嶋真子','兒玉遥','後藤楽々','込山榛香','指原莉乃','白間美瑠','須田亜香里','高橋朱里','高柳明音','朝長美桜','中井りか','古畑奈和','松井珠理奈','松岡はな','峯岸みなみ','宮脇咲良','向井地美音','武藤十夢','山本彩加','山本彩','横山由依','吉田朱里','渡辺麻友']
      }
    ]
  },
  {
    key: '49th-sukinanda',
    eventId: 'akb-2017-49th-single-release-catalogue',
    sourceId: 'AKB15-S2386',
    claimIds: ['AKB15-C2381','AKB15-C2382'],
    topicId: 'akb_2017_49th_sukinanda_single_release',
    date: '2017-08-30',
    knownSince: '2017-08-30',
    title: '49th Single「#好きなんだ」',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/media_id-357/po-8/',
    sourceTitle: 'AKB48公式ディスコグラフィー：「#好きなんだ」選抜與アンダーガールズ歌唱名單',
    sourceLevel: 'A_official_discography_directly_opened',
    observedVia: 'AKB48公式ディスコグラフィーを2026-11-30に直接開き、発売日2017-08-30、表題曲「#好きなんだ」選抜16名と「だらしない愛し方」アンダーガールズ16名を確認。二つの楽曲 roster は同じ numbered single release family に統合して数え、同一人が複数欄に現れても二重計上しない。',
    rosterGroups: [
      {
        track: '#好きなんだ',
        claimId: 'AKB15-C2381',
        names: ['指原莉乃','渡辺麻友','松井珠理奈','宮脇咲良','荻野由佳','須田亜香里','横山由依','惣田紗莉渚','岡田奈々','北原里英','高橋朱里','白間美瑠','本間日陽','古畑奈和','高柳明音','吉田朱里']
      },
      {
        track: 'だらしない愛し方',
        claimId: 'AKB15-C2382',
        names: ['向井地美音','松村香織','峯岸みなみ','須藤凜々花','加藤玲奈','大矢真那','中井りか','小嶋真子','高倉萌香','大場美奈','太田夢莉','田中美久','川本紗矢','倉野尾成美','森保まどか','福岡聖菜']
      }
    ]
  },
  {
    key: '50th-november-anklet',
    eventId: 'akb-2017-50th-single-release-catalogue',
    sourceId: 'AKB15-S2387',
    claimIds: ['AKB15-C2383'],
    topicId: 'akb_2017_50th_november_anklet_single_release',
    date: '2017-11-22',
    knownSince: '2017-11-22',
    title: '50th Single「11月のアンクレット」',
    url: 'https://www.akb48.co.jp/about/discography/detail_cd/media_id-367/po-4/',
    sourceTitle: 'AKB48公式ディスコグラフィー：50th Single「11月のアンクレット」表題曲選抜',
    sourceLevel: 'A_official_discography_directly_opened',
    observedVia: 'AKB48公式ディスコグラフィーを2026-11-30に直接開き、発売日2017-11-22、AKB48、SKE48、NMB48、HKT48、NGT48、STU48に分けて記載された28名の表題曲選抜を確認。同頁は一部の初選抜者に★印を付けるが、本crosswalkでは初選抜属性を別項目としては記録しない。',
    rosterGroups: [
      {
        track: '11月のアンクレット',
        claimId: 'AKB15-C2383',
        names: ['入山杏奈','岡田奈々','岡部麟','小栗有以','柏木由紀','加藤玲奈','小嶋真子','高橋朱里','峯岸みなみ','向井地美音','横山由依','渡辺麻友','小畑優奈','須田亜香里','松井珠理奈','白間美瑠','山本彩加','山本彩','吉田朱里','兒玉遥','指原莉乃','田中美久','松岡はな','宮脇咲良','荻野由佳','北原里英','中井りか','瀧野由美子']
      }
    ]
  }
];

const dataFiles = [
  milestone + '/sources.json',
  milestone + '/claims.json',
  milestone + '/events.json',
  milestone + '/member-events.json',
  'config/qa/history-interaction-matrix.json'
];
const crosswalkFile = chrono + '/member-year-owner-topic-crosswalk-h872.json';

if (fs.existsSync(path.join(root, crosswalkFile))) {
  const saved = read(crosswalkFile);
  need(saved.id === 'H872' && saved.counts.shared_event_families === 4 &&
    saved.counts.unique_owner_topic_links_added === 17 && saved.after.rows_meeting_floor === 774 &&
    saved.after.minimum_assignment_gap_slots === 1237 && saved.after.preferred_assignment_gap_slots === 2598,
    'Existing H872 artifact is partial or has drift; inspect before any write.');
  const events = read(milestone + '/events.json');
  const sources = read(milestone + '/sources.json');
  const claims = read(milestone + '/claims.json');
  const memberEvents = read(milestone + '/member-events.json');
  const matrix = read('config/qa/history-interaction-matrix.json');
  need(releaseDefs.every((d) => events.some((x) => x.id === d.eventId &&
    d.sourceId && x.source_ids.includes(d.sourceId) && d.claimIds.every((c) => x.claim_ids.includes(c)))),
    'Saved H872 central release evidence links drift.');
  const sourceIds = new Set(sources.map((x) => x.id));
  const claimIds = new Set(claims.map((x) => x.id));
  need(releaseDefs.every((d) => sourceIds.has(d.sourceId) && d.claimIds.every((id) => claimIds.has(id))),
    'Saved H872 source or claim row is missing.');
  need(releaseDefs.every((d) => {
    const source = sources.find((x) => x.id === d.sourceId);
    return d.claimIds.every((id) => source.claims.includes(id) &&
      claims.find((x) => x.id === id).source_ids.includes(d.sourceId));
  }), 'Saved H872 source-to-claim provenance is incomplete.');
  need(saved.owner_credits.every((x) => memberEvents.some((m) => m.related_event_id === x.event_family_id &&
    m.member_id === x.member_id && m.topic_group === x.topic_id && m.member_year_counted)),
    'Saved H872 owner rows are not all present.');
  need(saved.owner_credits.every((x) => x.source_ids.every((id) => sourceIds.has(id)) &&
    x.claim_ids.every((id) => claimIds.has(id))), 'Saved H872 owner row references an absent source or claim.');
  need(matrix.counts.rows === 652 && matrix.counts.checks === 650 &&
    matrix.rows.some((x) => x.id === 'H872' && x.runtime_status === 'reference_study_only'),
    'Saved H872 history-matrix row or counters drift.');
  console.log(JSON.stringify({ id: 'H872', status: 'already_applied_read_only_verified',
    sources: 4, claims: 5, existing_release_families_enriched: 4, owner_topic_links: 17,
    floor_crossings: 4, known_rows_meeting_floor: '774/1412', minimum_gap: 1237, preferred_gap: 2598,
    source_count: sources.length, claim_count: claims.length, member_event_count: memberEvents.length,
    no_rewrite: true }, null, 2));
  process.exit(0);
}

need(!fs.existsSync(path.join(root, prewriteDir)), 'H872 prewrite backup already exists without its crosswalk; inspect partial state.');

const sources = read(milestone + '/sources.json');
const claims = read(milestone + '/claims.json');
const events = read(milestone + '/events.json');
const memberEvents = read(milestone + '/member-events.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const coverage = read(chrono + '/member-year-coverage.json');
const census = read(chrono + '/member-year-priority-census-h784.json');
const h826 = read(chrono + '/member-year-owner-topic-overlay-reconciliation-h826.json');
const h766 = read(chrono + '/member-year-overlay-rebase-h766.json');
const tiers = read(milestone + '/member-priority-tiers.json');
const priorCrosswalks = ['h828','h829','h830','h831','h857','h858','h862','h863','h864','h865','h866','h867','h868','h869','h870']
  .map((id) => read(chrono + '/member-year-owner-topic-crosswalk-' + id + '.json'));
const h860 = read(chrono + '/member-year-owner-topic-crosswalk-h860.json');
const h861 = read(chrono + '/member-year-owner-topic-opportunity-scan-h861.json');

need(Math.max(...sources.map((x) => Number((x.id.match(/^AKB15-S(\d+)$/) || [])[1] || 0))) === 2383 &&
  Math.max(...claims.map((x) => Number((x.id.match(/^AKB15-C(\d+)$/) || [])[1] || 0))) === 2378,
  'Source or claim sequence changed; select new IDs after reviewing the ledgers.');
need(matrix.counts.rows === 651 && matrix.counts.checks === 649 &&
  matrix.counts.reference_study_only === 37 && matrix.counts.runtime_verified_contracts === 0 &&
  matrix.counts.code_wired_unverified === 21, 'History matrix baseline changed: ' + JSON.stringify(matrix.counts));
for (const def of releaseDefs) {
  need(events.some((x) => x.id === def.eventId), 'Existing release-family event is missing: ' + def.eventId);
  need(!sources.some((x) => x.id === def.sourceId), 'New source id already exists: ' + def.sourceId);
  for (const claimId of def.claimIds) need(!claims.some((x) => x.id === claimId), 'New claim id already exists: ' + claimId);
}
need(!events.some((x) => x.id === 'H872') && !matrix.rows.some((x) => x.id === 'H872') &&
  !memberEvents.some((x) => String(x.id).includes('h872-single-')), 'H872 partial rows already exist.');

const memberYears = new Map(coverage.member_years.map((row) => [row.member_id + '@' + row.year, row]));
const nameRows = new Map();
for (const row of coverage.member_years.filter((x) => x.year === 2017)) {
  const key = normalize(row.name_ja);
  if (!nameRows.has(key)) nameRows.set(key, []);
  nameRows.get(key).push(row);
}
const kami8 = new Set(tiers.historical_kami8.member_names_ja);
const isFocus = (row) => kami8.has(row.name_ja) || /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '');
const floorFor = (row) => kami8.has(row.name_ja) ? 8 : /^([1-7])期$|^1\.5期$/.test(row.cohort_label || '') ? 5 : 3;
const topicSets = new Map();
const addTopic = (memberId, year, topicId) => {
  const key = memberId + '@' + year;
  if (!topicSets.has(key)) topicSets.set(key, new Set());
  topicSets.get(key).add(topicId);
};
for (const row of census.complete_rows) for (const topicId of row.counted_topic_group_ids || []) addTopic(row.member_id, row.year, topicId);
for (const row of coverage.member_years) for (const topicId of row.counted_topic_ids || []) addTopic(row.member_id, row.year, topicId);
for (const row of h826.credits) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h766.links) addTopic(row.member_id, row.year, row.topic_id);
for (const crosswalk of priorCrosswalks) for (const row of crosswalk.owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);
for (const row of h860.added_owner_credits || []) {
  const [memberId, year] = row.member_year_id.split('@');
  addTopic(memberId, Number(year), row.topic_id);
}
for (const row of h861.projected_new_owner_credits || []) addTopic(row.member_id, row.year, row.topic_id);

const rollup = () => {
  let meeting = 0;
  let minimumGap = 0;
  let preferredGap = 0;
  for (const [key, row] of memberYears) {
    const count = topicSets.get(key)?.size || 0;
    const floor = floorFor(row);
    if (count >= floor) meeting += 1;
    minimumGap += Math.max(0, floor - count);
    preferredGap += Math.max(0, Math.max(5, floor) - count);
  }
  return { rows: memberYears.size, rows_meeting_floor: meeting, rows_below_floor: memberYears.size - meeting,
    minimum_assignment_gap_slots: minimumGap, preferred_assignment_gap_slots: preferredGap,
    known_row_meeting_rate_percent: Number(((meeting / memberYears.size) * 100).toFixed(1)) };
};
const before = rollup();
need(before.rows === 1412 && before.rows_meeting_floor === 770 &&
  before.minimum_assignment_gap_slots === 1247 && before.preferred_assignment_gap_slots === 2608,
  'Effective owner baseline changed: ' + JSON.stringify(before));

const focusRowsBefore = coverage.member_years.filter((row) => row.year === 2017 && isFocus(row));
const underfloorBefore = focusRowsBefore.filter((row) => (topicSets.get(row.member_id + '@2017')?.size || 0) < floorFor(row));
need(underfloorBefore.length === 8, 'The 2017 known-row focus underfloor baseline changed: ' + underfloorBefore.map((x) => x.name_ja).join(', '));
const targetOwnerIds = new Set(underfloorBefore.filter((row) => row.member_id.startsWith('akb-person:')).map((row) => row.member_id));
const underfloorById = new Map(underfloorBefore.map((row) => [row.member_id, row]));
const sourceById = new Map(sources.map((row) => [row.id, row]));
const claimById = new Map(claims.map((row) => [row.id, row]));

const sourceRowsToAdd = [];
const claimRowsToAdd = [];
const ownerCredits = [];
const existingFamilyCredits = [];
const excludedCandidateAppearances = [];
const sourceRosterUnmapped = [];
const releaseSummaries = [];
const eventUpdates = [];
let rosterNamePlacements = 0;

for (const def of releaseDefs) {
  const event = events.find((row) => row.id === def.eventId);
  const unionNames = unique(def.rosterGroups.flatMap((group) => group.names));
  const normalizedRosterNames = new Set(unionNames.map(normalize));
  rosterNamePlacements += def.rosterGroups.reduce((n, group) => n + group.names.length, 0);
  const resolvedRows = [];
  for (const name of unionNames) {
    const matches = nameRows.get(normalize(name)) || [];
    const uniqueIds = unique(matches.map((row) => row.member_id));
    if (uniqueIds.length === 1) resolvedRows.push(matches.find((row) => row.member_id === uniqueIds[0]));
    else sourceRosterUnmapped.push({ event_family_id: def.eventId, name_ja: name,
      reason: uniqueIds.length === 0 ? 'no_existing_2017_member_year_identity' : 'ambiguous_2017_member_year_identity',
      candidate_member_ids: uniqueIds });
  }
  const byMemberId = new Map();
  for (const group of def.rosterGroups) {
    for (const name of group.names) {
      const match = (nameRows.get(normalize(name)) || []);
      const resolved = match.length === 1 ? match[0] : null;
      if (resolved && targetOwnerIds.has(resolved.member_id)) {
        if (!byMemberId.has(resolved.member_id)) byMemberId.set(resolved.member_id, { row: resolved, names: [], claims: [], roles: [] });
        const owner = byMemberId.get(resolved.member_id);
        owner.names.push(name);
        owner.claims.push(group.claimId);
        owner.roles.push(group.track);
      }
    }
  }
  const rosterMemberIds = unique(resolvedRows.map((row) => row.member_id));
  const claimsForRelease = unique(def.claimIds);
  const newSource = {
    id: def.sourceId, title: def.sourceTitle, url: def.url, published_at: def.key === '47th-shoot-sign' ? '2017-03-14' : null,
    publication_date_status: def.key === '47th-shoot-sign'
      ? 'Official article date 2017-03-14; the page says the numbered single releases on 2017-03-15.'
      : 'The official product/discography page states the release date; its original page publication/update date is unknown.',
    retrieved_at: '2026-11-30', source_level: def.sourceLevel, observed_via: def.observedVia,
    content_sensitivity: 'public_group_release_and_singer_roster; no purchase, audience exposure, attendance or private response inferred',
    claims: claimsForRelease, current_retrieval_status: 'official_roster_page_directly_opened_2026-11-30',
    last_retrieval_attempt_at: '2026-11-30',
    rights_status: 'Facts and concise paraphrase only; no artwork, lyrics, audio, video or full page copied.'
  };
  sourceRowsToAdd.push(newSource);
  for (const group of def.rosterGroups) {
    const claimText = def.key === '49th-sukinanda'
      ? 'AKB48公式ディスコグラフィーは49th Single「#好きなんだ」の2017-08-30発売と歌唱メンバー欄を掲載し、' + group.track + 'の選抜名單を記録する。これは楽曲の公的参加creditであり、個人の購入、投票、会場来場、視聴又はファン接触を示さない。'
      : '官方唱片／新聞頁將' + def.title + '的發售日列為' + def.date + '，並列出歌曲「' + group.track + '」的歌唱／選抜名單：' + group.names.join('、') + '。名單只支持作品參與credit，不推定玩家購買、投票、聆聽、到場或個別曝光。';
    claimRowsToAdd.push({
      id: group.claimId, claim: claimText, source_ids: [def.sourceId],
      event_date: def.date, known_since: def.knownSince, valid_from: def.date, valid_to: def.date,
      date_precision: 'Official product or discography page gives the release date; this batch does not infer individual recording dates or earliest public announcement except the dated 2017-03-14 official 47th-single news post.',
      verification_status: 'verified_official_release_roster_direct_fetch_2026-11-30',
      claim_type: 'AKB48_NUMBERED_SINGLE_RELEASE_AND_NAMED_SONG_PARTICIPANTS',
      module: 'GROUP_DISCOGRAPHY_AND_MEMBER_YEAR_OWNER_CROSSWALK',
      sensitivity: 'normal', content_sensitivity: 'Public group release and named performer metadata.',
      rights_status: 'Factual metadata and concise paraphrase only; no protected artwork, lyrics, audio, video or full page copied.',
      scope: 'One numbered single release family is one member-year topic even if multiple tracks/editions list a participant. This is not proof of audience exposure or participation in release events.'
    });
  }

  const allClaimIds = unique([...event.claim_ids, ...claimsForRelease]);
  const allSourceIds = unique([...event.source_ids, def.sourceId]);
  const allMemberIds = unique([...(event.member_ids || []), ...rosterMemberIds]);
  const allMemberNames = unique([...(event.member_names_ja || []).filter((name) => name !== 'AKB48'), ...unionNames]);
  const existingCreditsForRelease = [];
  for (const [memberId, owner] of byMemberId) {
    const row = owner.row;
    const existingEventOwner = memberEvents.find((x) => x.member_id === memberId &&
      (x.related_event_id === def.eventId || (x.related_event_ids || []).includes(def.eventId)) && x.member_year_counted);
    if (existingEventOwner) {
      existingCreditsForRelease.push({ member_id: memberId, name_ja: row.name_ja,
        existing_topic_id: existingEventOwner.topic_group, existing_member_event_id: existingEventOwner.id,
        reason: 'same_numbered_single_release_family_already_has_a_source_linked_member_topic; no duplicate assignment added' });
      continue;
    }
    const key = memberId + '@2017';
    need(!topicSets.get(key)?.has(def.topicId), 'Duplicate topic already counted for ' + row.name_ja + ' in ' + def.title);
    const topicsBefore = topicSets.get(key)?.size || 0;
    const ownerClaims = unique(owner.claims);
    ownerCredits.push({
      member_id: memberId, member_year_id: key, year: 2017, name_ja: row.name_ja,
      cohort_label: row.cohort_label, existing_topic_count: topicsBefore, target_floor: floorFor(row),
      topic_id: def.topicId, event_family_id: def.eventId, source_ids: [def.sourceId], claim_ids: ownerClaims,
      counted_scope: 'One source-named singer credit for this dated numbered-single release family. Multiple tracks, participant lists or product editions within the same release are deduplicated to one member-year topic.'
    });
    addTopic(memberId, 2017, def.topicId);
  }
  for (const row of underfloorBefore) {
    if (row.member_id.startsWith('akb-candidate:') && normalizedRosterNames.has(normalize(row.name_ja))) {
      excludedCandidateAppearances.push({ event_family_id: def.eventId, name_ja: row.name_ja,
        candidate_member_id: row.member_id, reason: 'source_names_member_but_identity_is_still_candidate; no_canonical_owner_year_credit_added' });
    }
  }
  const updatedEvent = {
    ...event,
    source_ids: allSourceIds,
    claim_ids: allClaimIds,
    member_ids: allMemberIds,
    member_names_ja: allMemberNames,
    roster_credit_scope: unique([...(event.roster_credit_scope || []), def.topicId]).map((topicId) => ({
      topic_id: topicId, source_ids: [def.sourceId], claim_ids: claimsForRelease,
      tracks: unique(def.rosterGroups.map((x) => x.track)),
      note: 'The roster is a source-published singer/selection credit. It does not imply personal listening, purchase, vote, ticket access, attendance or a member response.'
    })),
    verification_status: event.verification_status + '; official singer/selection roster directly verified 2026-11-30',
    scope_note: event.scope_note + ' H872 adds the directly sourced single-family singer roster and deduplicated owner-topic links; official roster credit is not player exposure or attendance.'
  };
  if (def.key === '47th-shoot-sign') updatedEvent.known_since = '2017-03-14';
  eventUpdates.push(updatedEvent);
  existingFamilyCredits.push(...existingCreditsForRelease.map((x) => ({ ...x, event_family_id: def.eventId, topic_id: def.topicId })));
  releaseSummaries.push({
    key: def.key, event_id: def.eventId, date: def.date, title: def.title, topic_id: def.topicId,
    source_id: def.sourceId, claim_ids: claimsForRelease,
    roster_name_placements: def.rosterGroups.reduce((n, group) => n + group.names.length, 0),
    unique_roster_names: unionNames.length, existing_2017_identity_ids_resolved: rosterMemberIds.length,
    unlinked_roster_names: sourceRosterUnmapped.filter((x) => x.event_family_id === def.eventId).length,
    target_underfloor_owner_links_added: ownerCredits.filter((x) => x.event_family_id === def.eventId).length,
    target_rows_already_covered_by_same_release_family: existingCreditsForRelease
  });
}

need(sourceRowsToAdd.length === 4 && claimRowsToAdd.length === 5,
  'Unexpected source/claim batch size: ' + sourceRowsToAdd.length + '/' + claimRowsToAdd.length);
need(ownerCredits.length === 17 && existingFamilyCredits.length === 1 &&
  existingFamilyCredits[0].name_ja === '小嶋陽菜' && excludedCandidateAppearances.length === 4,
  'Unexpected owner/candidate dedup totals: ' + JSON.stringify({ owners: ownerCredits.length, existing: existingFamilyCredits, candidates: excludedCandidateAppearances }));
need(sourceRosterUnmapped.length === unique(sourceRosterUnmapped.map((x) => x.event_family_id + '|' + normalize(x.name_ja))).length,
  'Unexpected duplicate unresolved roster identities in diagnostics.');

const after = rollup();
const focusRowsAfter = focusRowsBefore.map((row) => {
  const beforeCount = census.complete_rows.find((x) => x.member_id === row.member_id && x.year === row.year)?.distinct_counted_topic_groups ??
    (coverage.member_years.find((x) => x.member_id === row.member_id && x.year === row.year)?.counted_topic_count || 0);
  const afterCount = topicSets.get(row.member_id + '@2017')?.size || 0;
  return { member_id: row.member_id, name_ja: row.name_ja, cohort_label: row.cohort_label,
    before: beforeCount, after: afterCount, floor: floorFor(row),
    gap_before: Math.max(0, floorFor(row) - beforeCount), gap_after: Math.max(0, floorFor(row) - afterCount) };
});
const focusUnderBefore = focusRowsAfter.filter((x) => x.gap_before > 0);
const focusUnderAfter = focusRowsAfter.filter((x) => x.gap_after > 0);
const focusCrossings = focusRowsAfter.filter((x) => x.gap_before > 0 && x.gap_after === 0);
need(after.rows_meeting_floor === 774 && after.rows_below_floor === 638 &&
  after.minimum_assignment_gap_slots === 1237 && after.preferred_assignment_gap_slots === 2598 &&
  focusCrossings.length === 4 && focusUnderAfter.length === 4,
  'H872 expected rollup differs: ' + JSON.stringify({ after, focusCrossings, focusUnderAfter }));

const sourceFacts = [
  {
    id: 'AKB15-S2384', title: releaseDefs[0].sourceTitle, url: releaseDefs[0].url, published_at: '2017-03-14',
    publication_date_status: 'Official article date 2017-03-14; it announces the 2017-03-15 release.',
    retrieved_at: '2026-11-30', source_level: releaseDefs[0].sourceLevel, observed_via: releaseDefs[0].observedVia,
    content_sensitivity: 'public_group_release_and_singer_roster; no purchase, audience exposure, attendance or private response inferred',
    claims: ['AKB15-C2379'], current_retrieval_status: 'official_roster_page_directly_opened_2026-11-30',
    last_retrieval_attempt_at: '2026-11-30', rights_status: 'Facts and concise paraphrase only; no artwork, lyrics, audio, video or full page copied.'
  },
  ...releaseDefs.slice(1).map((def) => ({
    id: def.sourceId, title: def.sourceTitle, url: def.url, published_at: null,
    publication_date_status: 'The official product/discography page states the release date; its original page publication/update date is unknown.',
    retrieved_at: '2026-11-30', source_level: def.sourceLevel, observed_via: def.observedVia,
    content_sensitivity: 'public_group_release_and_singer_roster; no purchase, audience exposure, attendance or private response inferred',
    claims: def.claimIds, current_retrieval_status: 'official_roster_page_directly_opened_2026-11-30',
    last_retrieval_attempt_at: '2026-11-30', rights_status: 'Facts and concise paraphrase only; no artwork, lyrics, audio, video or full page copied.'
  }))
];
need(sourceFacts.length === 4, 'Source definitions malformed.');
const claimsToWrite = claimRowsToAdd;
for (let i = 0; i < sourceRowsToAdd.length; i++) Object.assign(sourceRowsToAdd[i], sourceFacts[i]);

const newMemberEvents = ownerCredits.map((owner) => {
  const def = releaseDefs.find((x) => x.eventId === owner.event_family_id);
  const roles = unique(def.rosterGroups.filter((group) =>
    group.names.some((name) => normalize(name) === normalize(owner.name_ja))).map((group) => group.track));
  return {
    id: 'akb15-member-h872-single-' + def.key + '-' + owner.member_id.split(':').pop(),
    generation: 2, cohort: owner.cohort_label, member_id: owner.member_id, member_name_ja: owner.name_ja,
    event_date: def.date, member_year: 2017, known_since: def.knownSince,
    kind: 'official_numbered_single_named_singer_credit', topic_group: owner.topic_id,
    related_event_id: owner.event_family_id, related_event_ids: [owner.event_family_id],
    source_ids: owner.source_ids, claim_ids: owner.claim_ids,
    verification_status: 'official_product_or_discography_page_directly_names_member_for_track; one_numbered_release_family_counts_once',
    content_sensitivity: 'public_group_release_credit; no personal response or player exposure inferred',
    member_year_counted: true, research_target_tier: kami8.has(owner.name_ja) ? 'historical_kami8' : 'early_1_to_7',
    participation_role: '官方唱片頁列名為「' + roles.join('／') + '」歌唱／選抜成員；此記錄只對應作品credit。',
    date_precision: 'Dated single release; individual recording date and personal listening date are unknown.',
    playability: 'research_only; no new runtime encounter, purchase, ballot, ticket or attendance mechanic is implemented in H872.',
    scope_note: 'One member-year assignment for one numbered single family. Distinct editions, repeated roster appearances and multiple tracks on the same single are deduplicated.'
  };
});

const topicOwners = new Set(ownerCredits.map((x) => x.event_family_id + '|' + x.member_id + '|' + x.topic_id));
need(topicOwners.size === ownerCredits.length, 'H872 has duplicate owner links.');
for (const row of ownerCredits) need(row.member_id.startsWith('akb-person:') &&
  memberYears.has(row.member_id + '@2017') && targetOwnerIds.has(row.member_id),
  'Owner link does not resolve to one existing canonical 2017 focus member-year: ' + JSON.stringify(row));

const crosswalk = {
  schema: 'akb-member-year-owner-topic-crosswalk-v1',
  id: 'H872',
  created_at: '2026-11-30',
  status: 'four_existing_2017_numbered_single_families_roster_verified_and_underfloor_early_kami8_owners_linked_research_only',
  baseline: { artifact: 'H871 effective owner-topic union', ...before },
  batch_rule: 'Mandatory numbered single title roster topics are sourced from official AKB48 or King Records pages. Each numbered single release family is one member-year topic; multiple tracks, editions, roster pages or repeated performer names do not multiply it. Only underfloor canonical 2017 rows in 1期–7期, 1.5期 or the project historical Kami8 tier receive new owner links. Existing same-release owner credits and unresolved candidate identities are preserved without duplicate counting.',
  events: releaseSummaries,
  owner_credits: ownerCredits,
  existing_same_release_family_credits_not_duplicated: existingFamilyCredits,
  excluded_candidate_appearances: excludedCandidateAppearances,
  source_roster_unresolved_names: sourceRosterUnmapped,
  focus_2017: {
    known_focus_rows: focusRowsBefore.length,
    underfloor_before: focusUnderBefore.length,
    underfloor_after: focusUnderAfter.length,
    floor_crossings: focusCrossings,
    rows: focusRowsAfter,
    unknown_full_member_year_denominator: true
  },
  after,
  gap_reduction: {
    global_known_row_minimum: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
    global_known_row_preferred: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
    '2017_focus_minimum': focusUnderBefore.reduce((n, x) => n + x.gap_before, 0) - focusUnderAfter.reduce((n, x) => n + x.gap_after, 0)
  },
  counts: {
    shared_event_families: 4, official_sources_added: 4, claims_added: 5,
    existing_central_release_events_enriched: 4, new_central_events: 0,
    source_roster_name_placements: rosterNamePlacements,
    unique_owner_topic_links_added: ownerCredits.length,
    same_family_owner_links_not_duplicated: existingFamilyCredits.length,
    candidate_identity_appearances_excluded: excludedCandidateAppearances.length,
    canonical_member_year_rows_added: 0,
    floor_crossings: focusCrossings.length,
    runtime_moments_added: 0, playable_routes_added: 0, runtime_verified: false
  },
  source_boundary: 'Four directly opened first-party official sources list release dates and singer/selection names. The March 14 news post supports 47th single lineup knowledge that day. For the 48th, 49th and 50th official archived product pages, the first announcement date is unknown; release date is used as the conservative encounter boundary. No audience exposure, purchase, vote, attendance, actual recording date or member response is inferred.',
  archive_boundary: 'The full member-year denominator remains unknown; the 2017 focus numbers cover only the existing known rows. 渡辺麻友 is named in the official rosters but remains a candidate identity in the canonical ledger, so no canonical owner-year link is added. 小嶋陽菜 already has a linked topic on the same 47th single release event; it is retained and not duplicated.',
  runtime_verified: false
};

const matrixRow = {
  id: 'H872',
  subject: '2017年47th–50th編號單曲：官方歌唱名單與早期期別／歷代神8 underfloor人年補聯',
  year_range: '2017-03-14/2017-11-22',
  source_ids: sourceFacts.map((x) => x.id),
  claim_ids: claimRowsToAdd.map((x) => x.id),
  claim_source: 'AKB48公式新聞、AKB48公式ディスコグラフィー及キングレコード官方商品頁，直接列明各編號單曲發售日期及歌曲歌唱／選抜名單。',
  research_status: 'Four existing numbered-single release families were re-opened and their official singer rosters directly checked. Seventeen new owner-topic links connect source-named canonical 2017 member-year rows below their 1–7期/1.5期 or historical Kami8 reference floor. One existing 小嶋陽菜 47th-release family credit and four 渡辺麻友 candidate appearances are not duplicated or resolved by inference. Multiple tracks within the 49th numbered single remain one release family.',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: 'Assert 4 directly verified official sources, 5 claims, 4 enriched existing single release events, no new central events or member-year rows, 17 unique canonical underfloor owner links, one same-family existing 小嶋陽菜 link not duplicated, four 渡辺麻友 candidate appearances excluded, four 2017 focus floor crossings, known-row aggregate 774/1,412 and gaps 1,239/2,600. Treat the 49th title and undergirls rosters as one numbered release family. Do not infer fan exposure, purchase, voting, attendance, recording dates, or private reactions. Runtime remains unchanged.',
  evidence: [milestone + '/sources.json', milestone + '/claims.json', milestone + '/events.json', milestone + '/member-events.json',
    chrono + '/member-year-coverage.json', chrono + '/member-year-priority-budget-h814.json',
    chrono + '/member-year-owner-topic-crosswalk-h872.json',
    'https://www.akb48.co.jp/news/detailpage/11479759',
    'https://www.kingrecords.co.jp/cs/g/gNMAX-1276/',
    'https://www.akb48.co.jp/about/discography/detail_cd/media_id-357/po-8/',
    'https://www.akb48.co.jp/about/discography/detail_cd/media_id-367/po-4/'],
  known_member_year_rows_reconciled: after.rows,
  shared_event_families: 4,
  candidate_families_reviewed: 4,
  source_roster_name_placements: rosterNamePlacements,
  canonical_owner_assignments_added: ownerCredits.length,
  same_family_duplicates_prevented: existingFamilyCredits.length,
  unresolved_candidate_identity_appearances: excludedCandidateAppearances.length,
  minimum_deficit_slots_reduced: before.minimum_assignment_gap_slots - after.minimum_assignment_gap_slots,
  preferred_deficit_slots_reduced: before.preferred_assignment_gap_slots - after.preferred_assignment_gap_slots,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
  validation_status: 'Static data reconciliation only; official release and singer rosters are sourced, with the release-family deduplication and identity exclusions enforced.',
  validation_diff: 'docs/qa/h872-2017-numbered-singles-static-acceptance.md'
};

const matrixBefore = { ...matrix.counts };
matrix.rows.push(matrixRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
matrix.date = '2026-11-30';
need(matrix.counts.rows === 652 && matrix.counts.checks === 650 &&
  matrix.counts.reference_study_only === 38 && matrix.counts.runtime_verified_contracts === 0 &&
  matrix.counts.code_wired_unverified === 21,
  'H872 matrix rollup differs: ' + JSON.stringify(matrix.counts));

const prewriteFiles = [...dataFiles];
fs.mkdirSync(path.join(root, prewriteDir), { recursive: true });
const backupRows = [];
for (const file of prewriteFiles) {
  const target = path.join(root, prewriteDir, file.replaceAll('/', '__'));
  fs.copyFileSync(path.join(root, file), target);
  backupRows.push({ file, backup: path.relative(root, target).replaceAll('\\', '/'), sha256: digest(file) });
}
fs.writeFileSync(path.join(root, prewriteDir, 'manifest.json'), JSON.stringify({
  id: 'H872', created_at: '2026-11-30', purpose: 'Prewrite backup of all canonical JSON ledgers modified by H872.',
  files: backupRows
}, null, 2) + '\n', 'utf8');

const updatedSources = [...sources, ...sourceRowsToAdd];
const updatedClaims = [...claims, ...claimsToWrite];
const updatedEvents = events.map((row) => eventUpdates.find((x) => x.id === row.id) || row);
const updatedMemberEvents = [...memberEvents, ...newMemberEvents];
const crosswalkWrite = { ...crosswalk, matrix_counts_before: matrixBefore, matrix_counts_after: { ...matrix.counts },
  prewrite_manifest: prewriteDir + '/manifest.json' };
const writes = [
  [milestone + '/sources.json', updatedSources],
  [milestone + '/claims.json', updatedClaims],
  [milestone + '/events.json', updatedEvents],
  [milestone + '/member-events.json', updatedMemberEvents],
  [chrono + '/member-year-owner-topic-crosswalk-h872.json', crosswalkWrite],
  ['config/qa/history-interaction-matrix.json', matrix]
];
for (const [file, value] of writes) {
  const target = path.join(root, file);
  const temp = target + '.h872-tmp';
  fs.writeFileSync(temp, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(temp, target);
}

fs.mkdirSync(path.join(root, postwriteDir), { recursive: true });
const postwriteFiles = [...dataFiles, crosswalkFile];
fs.writeFileSync(path.join(root, postwriteDir, 'manifest.json'), JSON.stringify({
  id: 'H872', created_at: '2026-11-30', purpose: 'Postwrite hash manifest for canonical H872 research artifacts.',
  files: postwriteFiles.map((file) => ({ file, sha256: digest(file) }))
}, null, 2) + '\n', 'utf8');

console.log(JSON.stringify({
  id: 'H872', status: 'applied',
  sources_added: sourceRowsToAdd.length, claims_added: claimRowsToAdd.length,
  release_families_enriched: eventUpdates.length, new_central_events: 0,
  owner_topic_links_added: ownerCredits.length, existing_same_family_links_not_duplicated: existingFamilyCredits.length,
  candidate_identity_appearances_excluded: excludedCandidateAppearances.length,
  source_roster_name_placements: rosterNamePlacements,
  floor_crossings: focusCrossings.map((x) => ({ name: x.name_ja, before: x.before, after: x.after, floor: x.floor })),
  focus_underfloor_rows: String(focusUnderBefore.length) + '->' + focusUnderAfter.length,
  global_before: before, global_after: after,
  matrix_before: matrixBefore, matrix_after: matrix.counts,
  prewrite_manifest: prewriteDir + '/manifest.json', postwrite_manifest: postwriteDir + '/manifest.json'
}, null, 2));
