import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = 'data/research/2026-10-25-member-chronology/';
const B = 'data/research/2026-10-25-akb-milestones/';
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const write = (p, value) => {
  const target = path.join(root, p);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(value, null, 2) + '\n', 'utf8');
};
const writeText = (p, value) => fs.writeFileSync(path.join(root, p), value, 'utf8');
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase();
const uniq = (items) => [...new Set(items)];
const replaceBlock = (source, id, body) => {
  const start = '<!-- ' + id + '-BEGIN -->';
  const end = '<!-- ' + id + '-END -->';
  const a = source.indexOf(start), b = source.indexOf(end);
  const block = start + '\n' + body.trim() + '\n' + end + '\n\n';
  return a >= 0 && b >= a
    ? source.slice(0, a) + block + source.slice(b + end.length).replace(/^\r?\n+/, '')
    : block + source.replace(/^\r?\n+/, '');
};

const batch = 'H776';
const backupRoot = 'output/h776/prewrite-2026-11-26';
const backupFiles = [
  B + 'sources.json', B + 'claims.json', B + 'events.json', B + 'member-events.json',
  'scripts/validate-r15-research.mjs',
  'config/qa/history-interaction-matrix.json', 'config/qa/content-budget-matrix.json',
  'output/r15-summary.json', 'output/r15/research-validation.json',
  'README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
];
if (fs.existsSync(path.join(root, backupRoot))) throw new Error('H776 prewrite archive already exists; inspect it before continuing.');
const summary = read('output/r15-summary.json');
const previousValidation = read('output/h775/r15-current-after-h775.json');
if (summary.latest_research_batch !== 'H775' || previousValidation.passed !== 470 || previousValidation.failed !== 188 || previousValidation.checks.length !== 658) {
  throw new Error('H776 requires the finalized H775 baseline.');
}
const sourcePath = B + 'sources.json', claimPath = B + 'claims.json';
const eventPath = B + 'events.json', memberEventPath = B + 'member-events.json';
const sources = read(sourcePath), claims = read(claimPath), events = read(eventPath), memberEvents = read(memberEventPath);
const coverage = read(C + 'member-year-coverage.json');
const priorCensus = read(C + 'member-year-priority-census-h775.json');
const gapDetail = read(C + 'member-year-priority-census-h767-2013-gaps.json');
const priorElectionOverlay = read(C + 'member-year-overlay-rebase-h767.json');
const uzaOverlay = read(C + 'member-year-overlay-rebase-h772.json');
const officialRankCrosswalk = priorElectionOverlay.roster.rows;
const newSourceIds = ['AKB15-S2333', 'AKB15-S2334'];
const newClaimIds = ['AKB15-C2330', 'AKB15-C2331', 'AKB15-C2332'];
const newEventIds = [
  'akb-2013-31st-single-sayonara-crawl-selection-announcement',
  'akb-2013-32nd-single-koi-fortune-cookie-release-lineup',
  'akb-2013-33rd-single-heart-eleki-lineup-debut',
];
const topicIds = [
  '2013_31st_single_sayonara_crawl_selection_announcement',
  '2013_32nd_single_koi_fortune_cookie_release_lineup',
  '2013_33rd_single_heart_eleki_lineup_debut',
];
if (newSourceIds.some((id) => sources.some((x) => x.id === id)) ||
    newClaimIds.some((id) => claims.some((x) => x.id === id)) ||
    newEventIds.some((id) => events.some((x) => x.id === id)) ||
    topicIds.some((topic) => memberEvents.some((x) => x.topic_group === topic))) {
  throw new Error('An H776 source, claim, event, or topic already exists.');
}
if (coverage.counts.known_verified_member_year_records !== 1332 ||
    priorCensus.known_lower_bound.minimum.slots !== 1379 ||
    priorCensus.known_lower_bound.preferred.slots !== 2751 ||
    priorCensus.full_member_year_denominator !== null ||
    priorCensus.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2013)?.minimum?.slots !== 121) {
  throw new Error('H776 baseline member-year census has drifted.');
}
const event32Release = events.find((x) => x.id === 'akb-2013-32nd-single-release-catalogue');
const event31Release = events.find((x) => x.id === 'akb-2013-31st-single-release-catalogue');
const event33Release = events.find((x) => x.id === 'akb-2013-33rd-single-release-catalogue');
if (!event31Release || !event32Release || !event33Release) throw new Error('Official 2013 single catalogue entries are missing.');
if (officialRankCrosswalk.filter((x) => x.rank <= 16).length !== 16) throw new Error('H767 election crosswalk must provide the already-counted 32nd top-16 names.');

const manifest = [];
for (const rel of backupFiles) {
  const bytes = fs.readFileSync(path.join(root, rel));
  const target = path.join(root, backupRoot, rel.replaceAll('/', '__'));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, bytes);
  manifest.push({ path: rel, sha256: sha256(bytes), size: bytes.length });
}
write(backupRoot + '/manifest.json', manifest);

const aliases = new Map([['児玉遥', '兒玉遥'], ['宮沢佐江', '宮澤佐江']]);
const members = coverage.members;
const memberYears = coverage.member_years.filter((x) => x.year === 2013);
const resolveName = (sourceName) => {
  const canonicalName = aliases.get(sourceName) || sourceName;
  const matches = members.filter((x) => x.name_ja === canonicalName);
  if (matches.length > 1) throw new Error('Non-unique current identity for ' + sourceName);
  const person = matches[0] || null;
  const yearRow = person ? memberYears.find((x) => x.member_id === person.id) || null : null;
  return { source_name_ja: sourceName, canonical_name_ja: person?.name_ja || canonicalName, member_id: person?.id || null, year_row: yearRow };
};
const canonicalForArrays = (crosswalk) => crosswalk.filter((x) => x.member_id && !x.member_id.startsWith('akb-candidate:'));
const buildCrosswalk = (entries, family) => entries.map((entry, index) => {
  const sourceName = typeof entry === 'string' ? entry : entry.name;
  const resolved = resolveName(sourceName);
  const person = resolved.member_id ? members.find((x) => x.id === resolved.member_id) : null;
  const yearRow = resolved.year_row;
  let status = 'no_unique_canonical_identity';
  if (person && person.id.startsWith('akb-candidate:')) status = 'candidate_identity_withheld_no_owner_link';
  else if (person && !yearRow) status = 'canonical_identity_but_no_verified_2013_member_year_record';
  else if (person && yearRow) status = 'canonical_2013_member_year_topic_link_added';
  return {
    roster_position: index + 1,
    source_name_ja: sourceName,
    canonical_name_ja: resolved.canonical_name_ja,
    member_id: resolved.member_id,
    generation: yearRow?.generation ?? person?.cohort_memberships?.find((x) => x.cohort_type === 'numbered_generation')?.generation ?? null,
    cohort_label: yearRow?.cohort_label ?? null,
    group_at_source: typeof entry === 'string' ? null : (entry.group || null),
    team_at_source: typeof entry === 'string' ? null : (entry.team || null),
    stage_alias_ja: typeof entry === 'string' ? null : (entry.stage_alias || null),
    member_year_record_exists: Boolean(yearRow),
    member_year_owner_added: Boolean(person && !person.id.startsWith('akb-candidate:') && yearRow),
    family,
    status,
  };
});
const sayonaraNames = [
  {name:'入山杏奈',group:'AKB48'},{name:'川栄李奈',group:'AKB48'},{name:'菊地あやか',group:'AKB48'},
  {name:'篠田麻里子',group:'AKB48'},{name:'高橋みなみ',group:'AKB48'},{name:'横山由依',group:'AKB48'},
  {name:'渡辺麻友',group:'AKB48'},{name:'阿部マリア',group:'AKB48'},{name:'板野友美',group:'AKB48'},
  {name:'大島優子',group:'AKB48'},{name:'北原里英',group:'AKB48'},{name:'永尾まりや',group:'AKB48'},
  {name:'柏木由紀',group:'AKB48'},{name:'加藤玲奈',group:'AKB48'},{name:'小嶋陽菜',group:'AKB48'},
  {name:'島崎遥香',group:'AKB48'},{name:'藤江れいな',group:'AKB48'},
  {name:'木崎ゆりあ',group:'SKE48'},{name:'松井珠理奈',group:'SKE48'},{name:'松井玲奈',group:'SKE48'},{name:'木本花音',group:'SKE48'},
  {name:'山田菜々',group:'NMB48'},{name:'山本彩',group:'NMB48'},{name:'渡辺美優紀',group:'NMB48'},{name:'矢倉楓子',group:'NMB48'},
  {name:'児玉遥',group:'HKT48'},{name:'指原莉乃',group:'HKT48'},{name:'宮脇咲良',group:'HKT48'},{name:'田島芽瑠',group:'HKT48'},{name:'朝長美桜',group:'HKT48'},
  {name:'高城亜樹',group:'JKT48'},{name:'宮沢佐江',group:'SNH48'},
];
const sayonaraCrosswalk = buildCrosswalk(sayonaraNames, topicIds[0]);
const electionTop16 = officialRankCrosswalk.filter((x) => x.rank <= 16).sort((a,b) => a.rank - b.rank).map((x) => ({
  name: x.name_ja_source,
  group: null,
  team: null,
  rank: x.rank,
}));
const kfcCrosswalk = electionTop16.map((entry, index) => ({
  ...buildCrosswalk([entry], topicIds[1])[0],
  roster_position: index + 1,
  election_rank: entry.rank,
}));
const heartEntries = [
  {name:'小嶋陽菜',stage_alias:'ミッシェル'},{name:'入山杏奈',stage_alias:'ヴェロニカ'},
  {name:'川栄李奈',stage_alias:'カワエー'},{name:'高橋みなみ',stage_alias:'リンダ'},
  {name:'横山由依',stage_alias:'メアリー'},{name:'渡辺麻友',stage_alias:'エリザベス'},
  {name:'大島優子',stage_alias:'ルーシー'},{name:'柏木由紀',stage_alias:'キャサリン'},
  {name:'島崎遥香',stage_alias:'アンジェリーナ'},{name:'峯岸みなみ',stage_alias:'バーバラ'},
  {name:'松井珠理奈',stage_alias:'キャロライン'},{name:'松井玲奈',stage_alias:'サンディ'},
  {name:'山本彩',stage_alias:'ロザンナ'},{name:'渡辺美優紀',stage_alias:'ジョセフィーヌ'},
  {name:'多田愛佳',stage_alias:'マーガレット'},{name:'指原莉乃',stage_alias:'ローラ'},
];
const heartCrosswalk = buildCrosswalk(heartEntries, topicIds[2]);
if (sayonaraCrosswalk.length !== 32 || kfcCrosswalk.length !== 16 || heartCrosswalk.length !== 16 ||
    sayonaraCrosswalk.filter((x) => x.member_year_owner_added).length !== 23 ||
    kfcCrosswalk.filter((x) => x.member_year_owner_added).length !== 13 ||
    heartCrosswalk.filter((x) => x.member_year_owner_added).length !== 14) {
  throw new Error('H776 source roster mapping counts drifted: ' + JSON.stringify({
    sayonara:[sayonaraCrosswalk.length,sayonaraCrosswalk.filter((x)=>x.member_year_owner_added).length],
    kfc:[kfcCrosswalk.length,kfcCrosswalk.filter((x)=>x.member_year_owner_added).length],
    heart:[heartCrosswalk.length,heartCrosswalk.filter((x)=>x.member_year_owner_added).length],
  }));
}

const newSources = [
  {
    id:'AKB15-S2333',
    title:'日刊スポーツ同期報道：31st單曲「さよならクロール」32人選拔公布',
    url:'https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20130428-1119225.html',
    published_at:'2013-04-28T15:19:00+09:00',
    source_level:'B_contemporary_national_entertainment_report_directly_opened',
    observed_via:'直接閱讀2013-04-28同期報道。正文列出32名選拔成員，按AKB48、SKE48、NMB48、HKT48、JKT48、SNH48分組；報道提到矢倉楓子首次進入AKB48單曲選拔，以及HKT48有五名。原文沒有逐人列出所有Team，不從其他時點補Team。',
    claims:['AKB15-C2330'],
    publication_date_status:'The article publication date is stored separately from the event date and later release date.',
    retrieved_at:'2026-11-26',
    content_sensitivity:'Public selection roster and member work; no private response inferred.',
  },
  {
    id:'AKB15-S2334',
    title:'ORICON同期報道：33rd單曲「ハート・エレキ」初披露、小嶋陽菜初任Center及16人名單',
    url:'https://www.oricon.co.jp/news/2028798/full/',
    published_at:'2013-09-18T20:00:00+09:00',
    source_level:'B_contemporary_entertainment_report_directly_opened',
    observed_via:'直接閱讀ORICON全文。報道列出16名選拔及舞台用暱稱，稱歌曲於第4回じゃんけん大会開場初披露；小嶋陽菜自2005年12月劇場出道後首次擔任單曲Center。文章記下當晚的公開自我介紹與成員間舞台對話；這些只按當次公開演出記錄。',
    claims:['AKB15-C2332'],
    publication_date_status:'The event and report publication are both dated 2013-09-18.',
    retrieved_at:'2026-11-26',
    content_sensitivity:'Public performance and attributed stage dialogue; no private personality inferred.',
  },
];
const newClaims = [
  {
    id:'AKB15-C2330',
    claim:'日刊スポーツ同期報道記錄2013-04-28於日本武道館公布第31張單曲「さよならクロール」的32人選拔名單，並逐名列出當時所屬團體。此批只把名單視為一個共享單曲工作topic；來源沒有逐人Team資料、玩家得知時間、實際出席或收看證據。',
    source_ids:['AKB15-S2333'],
    event_date:'2013-04-28',
    known_since:'2013-04-28T15:19:00+09:00',
    valid_from:null,valid_to:null,
    date_precision:'The roster announcement is reported on April 28; the numbered single release is separately catalogued for May 22.',
    verification_status:'Contemporary report directly opened; all 32 source-listed names preserved; no attendance or player exposure inferred.',
    claim_type:'NAMED_GROUP_SINGLE_SELECTION_ROSTER',
    module:'GROUP_SINGLE_AND_MEMBER_WORK',
    sensitivity:'normal',
    content_sensitivity:'Public group selection announcement.',
    rights_status:'Factual metadata and concise paraphrase only; no photographs, lyrics, music, or full article reproduced.',
    scope:'One shared roster topic. Count member-year credit only for canonical identities already supported by an existing 2013 member-year row; identity and year gaps stay explicit.',
  },
  {
    id:'AKB15-C2331',
    claim:'AKB48官方2013年第五回總選概要把32nd單曲選拔與三組c/w選拔共64個席位交由投票結果決定；同期ORICON完整表列1–64名，官方現行唱片目錄將32nd「恋するフォーチュンクッキー」列為2013-08-21發售。因此本記錄把16名第一至第16位連結到該作品的發行陣容topic，與6月選舉名次／速報topic分開；不複製有差異的票數。',
    source_ids:['AKB15-S690','AKB15-S701','AKB15-S2178'],
    event_date:'2013-08-21',
    known_since:'2013-08-21',
    valid_from:null,valid_to:null,
    date_precision:'Release date follows the official catalogue; the lineup follows the first sixteen final election ranks.',
    verification_status:'Official election rules, directly opened contemporary 1–64 result list and official discography support the song-credit link; vote totals are excluded.',
    claim_type:'NAMED_SINGLE_RELEASE_LINEUP_CROSSWALK',
    module:'GROUP_SINGLE_AND_MEMBER_WORK',
    sensitivity:'normal',
    content_sensitivity:'Public selection result and musical work metadata.',
    rights_status:'Factual title, date, rank, and roster metadata only; no lyrics, audio, artwork, or full article reproduced.',
    scope:'This is the later released work credited to the elected top sixteen, not another copy of their ballot result. It does not infer that a player bought, watched, voted, attended, or danced.',
  },
  {
    id:'AKB15-C2332',
    claim:'ORICON同期報道列出33rd單曲「ハート・エレキ」16名選拔，並記錄2013-09-18於第4回じゃんけん大会開場初披露；小嶋陽菜在劇場出道後首次擔任單曲Center。各成員舞台暱稱及小嶋的自我修正只屬當場公開演出，不推導私人性格或所有觀眾反應。',
    source_ids:['AKB15-S2334','AKB15-S2178'],
    event_date:'2013-09-18',
    known_since:'2013-09-18T20:00:00+09:00',
    valid_from:null,valid_to:null,
    date_precision:'The first performance and lineup announcement are dated September 18; the catalogue release date is October 30.',
    verification_status:'Contemporary ORICON full report directly opened and lists all sixteen names and stage aliases; official catalogue independently lists the later release date.',
    claim_type:'NAMED_SINGLE_SELECTION_AND_DEBUT_PERFORMANCE',
    module:'GROUP_SINGLE_AND_MEMBER_WORK',
    sensitivity:'normal',
    content_sensitivity:'Public song-selection and stage-performance details.',
    rights_status:'Short factual paraphrase only; no photography, lyrics, music, or full article reproduced.',
    scope:'One shared song-and-stage topic. Any player joke, delight, confusion, or delayed discovery is a fictional player reaction, never an authentic private conversation.',
  },
];
sources.push(...newSources);
claims.push(...newClaims);

const familyDefinitions = [
  {
    id:newEventIds[0],topic:topicIds[0],date:'2013-04-28',sourceIds:['AKB15-S2333','AKB15-S2178'],claimIds:['AKB15-C2330','AKB15-C2294'],
    kind:'named_32_member_31st_single_selection_roster_announcement',crosswalk:sayonaraCrosswalk,
    eventNames:'さよならクロール 32人選拔公布',evidence:'The report lists a 32-person lineup by group. The roster announcement is confirmed; physical attendance by each named member is not inferred.',
    gameNote:'Spring announcement: a new fan sees the 32-name list in a newspaper, on a friend’s phone, or only later. The first AKB single selection for one sister-group member may open curiosity, but the player can skip, forget, or revisit it.',
  },
  {
    id:newEventIds[1],topic:topicIds[1],date:'2013-08-21',sourceIds:['AKB15-S690','AKB15-S701','AKB15-S2178'],claimIds:['AKB15-C2331','AKB15-C2295'],
    kind:'32nd_single_release_credited_to_election_top_sixteen',crosswalk:kfcCrosswalk,
    eventNames:'恋するフォーチュンクッキー release lineup',evidence:'The first sixteen final election ranks form the main-single selection; official discography lists the August 21 release.',
    gameNote:'After the election season, the released song reaches a student, a shift worker, or an overseas listener through different channels. It may become a school dance, a private playlist, a work break conversation, or a song noticed months later; buying a CD or joining a dance is optional.',
  },
  {
    id:newEventIds[2],topic:topicIds[2],date:'2013-09-18',sourceIds:['AKB15-S2334','AKB15-S2178'],claimIds:['AKB15-C2332','AKB15-C2296'],
    kind:'33rd_single_heart_eleki_senbatsu_debut_performance',crosswalk:heartCrosswalk,
    eventNames:'ハート・エレキ 初披露與Center首次',evidence:'ORICON reports a 16-member first performance at the janken event and Kojima Haruna’s first single-center position since theater debut.',
    gameNote:'A fan catching the live report hears that 小嶋陽菜 is Center for the first time and sees the band-role nicknames. A player who misses the broadcast can meet the story through a later clip, a co-worker’s retelling, or a title listing; no member speaks privately to the player.',
  },
];
const linkRows = [];
const rosterAudits = [];
for (const [familyIndex, family] of familyDefinitions.entries()) {
  const canonical = canonicalForArrays(family.crosswalk);
  const ownerRows = family.crosswalk.filter((x) => x.member_year_owner_added);
  if (memberEvents.some((x) => x.topic_group === family.topic)) throw new Error('Existing event topic would be duplicated: ' + family.topic);
  const event = {
    id:family.id,generation:null,member_ids:canonical.map((x) => x.member_id),member_names_ja:canonical.map((x) => x.canonical_name_ja),
    event_date:family.date,known_since:family.date,kind:family.kind,
    source_ids:family.sourceIds,claim_ids:family.claimIds,verification_status:family.evidence,
    actual_attendance:familyIndex === 0
      ? 'Selection roster unveiled in the concert report; do not treat the named roster as proof that every member physically attended the announcement.'
      : familyIndex === 1
        ? 'The selected sixteen are credited to the released title; no player purchase, listening, or attendance is established.'
        : 'The contemporary report describes the song’s first performance and lists sixteen selection members; this is the reported stage lineup.',
    playability:'research_only; member link and historical facts only; no player exposure, purchase, ballot, attendance, or private response implemented',
    named_member_crosswalk:family.crosswalk,
    source_named_roster:family.crosswalk.map((x) => ({name_ja:x.source_name_ja,group:x.group_at_source,team:x.team_at_source,stage_alias_ja:x.stage_alias_ja,member_id:x.member_id,status:x.status})),
    scope_note:family.gameNote + ' One shared work topic. Source-name and identity gaps remain in named_member_crosswalk; only existing verified 2013 member-year rows receive owner assignments.',
  };
  events.push(event);
  for (const person of ownerRows) {
    const yearRow = memberYears.find((x) => x.member_id === person.member_id);
    const tier = gapDetail.rows.find((x) => x.member_id === person.member_id)?.tier ||
      (yearRow?.assigned_priority_groups?.includes('historical_kami8') ? 'historical_kami8' :
       yearRow?.assigned_priority_groups?.includes('early_1_to_7_and_1_5') ? 'early_1_to_7_and_1_5' : 'general_other_paths');
    const idSuffix = person.member_id.split(':').at(-1);
    const row = {
      id:'akb15-member-h776-' + family.topic + '-' + idSuffix,
      generation:yearRow.generation ?? null,cohort:yearRow.cohort_label ?? null,
      member_id:person.member_id,member_name_ja:person.canonical_name_ja,event_date:family.date,known_since:family.date,
      kind:'member_shared_single_work_selection_or_performance_credit',
      topic_group:family.topic,related_event_id:family.id,related_event_ids:[family.id],
      source_ids:family.sourceIds,claim_ids:family.claimIds,
      verification_status:'Source-backed public single selection, title credit, or debut performance; this does not assert the member’s private view, universal fan response, or any player’s access.',
      content_sensitivity:'public_group_work_and_member_metadata; no private relationship inferred',
      member_year_counted:true,research_target_tier:tier,
      participation_role:family.crosswalk.find((x) => x.member_id === person.member_id)?.status || 'named public song-work participant',
      playability:'research_only; no player purchase, listening, viewing, attendance, dance, ballot, or private contact implemented',
      date_precision:'Event date is the source-reported lineup announcement, release, or first-performance date; catalogue release dates remain separate.',
      scope_note:'Count once as one shared ' + family.topic + ' work topic. Song selection and release are distinct from the 2013 election-rank topic; player discovery is not inferred.',
    };
    linkRows.push({family_index:familyIndex,topic_id:family.topic,event_id:family.id,event_date:family.date,source_name_ja:person.source_name_ja,member_id:person.member_id,member_name_ja:person.canonical_name_ja,tier,rank:person.election_rank ?? null,source_ids:family.sourceIds,claim_ids:family.claimIds,row});
    memberEvents.push(row);
  }
  rosterAudits.push({
    family:family.eventNames,event_id:family.id,topic_id:family.topic,event_date:family.date,
    source_roster_names:family.crosswalk.length,canonical_identity_mappings:canonical.length,
    existing_2013_member_year_rows:ownerRows.length,owner_topic_links_added:ownerRows.length,
    candidate_or_unmapped_or_year_missing:family.crosswalk.length-ownerRows.length,
    minimum_gap_reduced:0,preferred_gap_reduced:0,source_ids:family.sourceIds,claim_ids:family.claimIds,
    source_named_crosswalk:family.crosswalk,
  });
}
if (linkRows.length !== 50) throw new Error('Expected fifty unique family-by-member topic assignments, received ' + linkRows.length);

const state = new Map(gapDetail.rows.map((x) => [x.member_id, {
  min: x.minimum_gap, pref: x.preferred_gap, effective: x.effective_topic_count,
  tier: x.tier, minTarget: x.minimum_target, prefTarget: x.preferred_target,
}]));
const h772Ids = new Set(uzaOverlay.links.map((x) => x.member_id));
for (const id of h772Ids) {
  const existing = state.get(id);
  if (existing) {
    existing.min = Math.max(0, existing.min - 1);
    existing.pref = Math.max(0, existing.pref - 1);
    existing.effective += 1;
  }
}
const initialState = new Map([...state.entries()].map(([id,x]) => [id,{...x}]));
const reductions = {minimum:0,preferred:0,crossings_minimum:0,crossings_preferred:0,by_tier:{}};
const familyEffects = rosterAudits.map((audit) => ({...audit}));
for (const link of linkRows) {
  const current = state.get(link.member_id);
  const minBefore = current?.min ?? 0, prefBefore = current?.pref ?? 0;
  const reduceMin = minBefore > 0 ? 1 : 0, reducePref = prefBefore > 0 ? 1 : 0;
  if (current) {
    current.min -= reduceMin; current.pref -= reducePref; current.effective += 1;
  }
  const tier = link.tier;
  if (!reductions.by_tier[tier]) reductions.by_tier[tier] = {minimum_slots:0,preferred_slots:0,minimum_crossings:0,preferred_crossings:0};
  reductions.minimum += reduceMin; reductions.preferred += reducePref;
  reductions.by_tier[tier].minimum_slots += reduceMin;
  reductions.by_tier[tier].preferred_slots += reducePref;
  if (reduceMin && minBefore === 1) {
    reductions.crossings_minimum += 1; reductions.by_tier[tier].minimum_crossings += 1;
  }
  if (reducePref && prefBefore === 1) {
    reductions.crossings_preferred += 1; reductions.by_tier[tier].preferred_crossings += 1;
  }
  link.minimum_gap_before = minBefore; link.minimum_gap_after = minBefore - reduceMin;
  link.preferred_gap_before = prefBefore; link.preferred_gap_after = prefBefore - reducePref;
  const effect = familyEffects[link.family_index];
  effect.minimum_gap_reduced += reduceMin;
  effect.preferred_gap_reduced += reducePref;
}
if (reductions.minimum !== 12 || reductions.preferred !== 18) {
  throw new Error('H776 actual gap reduction changed: ' + JSON.stringify(reductions));
}

for (const link of linkRows) delete link.row;
const enrichedRows = memberEvents.filter((x) => x.id.startsWith('akb15-member-h776-'));
if (enrichedRows.length !== 50 || new Set(enrichedRows.map((x) => x.member_id + '@' + x.event_date + '@' + x.topic_group)).size !== 50) {
  throw new Error('H776 member-event uniqueness audit failed.');
}
write(sourcePath,sources);write(claimPath,claims);write(eventPath,events);write(memberEventPath,memberEvents);

const overlayPath=C+'member-year-overlay-rebase-h776.json';
const censusPath=C+'member-year-priority-census-h776.json';
const auditPath=C+'member-year-h776-single-work-crosswalk-audit.json';
const currentCensus=structuredClone(priorCensus);
currentCensus.id='member-year-priority-census-h776';
currentCensus.created_at='2026-11-26';
currentCensus.status='three_single_work_rosters_reconciled_pending_research_validation';
currentCensus.source_snapshot='H775 validated research census plus three source-backed 2013 single-work rosters; no new member-year rows; full denominator still unknown.';
currentCensus.known_lower_bound.minimum.slots-=reductions.minimum;
currentCensus.known_lower_bound.minimum.meet+=reductions.crossings_minimum;
currentCensus.known_lower_bound.minimum.below-=reductions.crossings_minimum;
currentCensus.known_lower_bound.preferred.slots-=reductions.preferred;
currentCensus.known_lower_bound.preferred.meet+=reductions.crossings_preferred;
currentCensus.known_lower_bound.preferred.below-=reductions.crossings_preferred;
const year2013=currentCensus.year_buckets_descending_by_minimum_assignment_slots.find((x)=>x.year===2013);
if (!year2013 || year2013.minimum.slots!==121 || year2013.preferred.slots!==191) throw new Error('H775 2013 bucket did not match the H772 rebased gap detail.');
year2013.minimum.slots-=reductions.minimum;
year2013.minimum.meet+=reductions.crossings_minimum;
year2013.minimum.below-=reductions.crossings_minimum;
year2013.preferred.slots-=reductions.preferred;
year2013.preferred.meet+=reductions.crossings_preferred;
year2013.preferred.below-=reductions.crossings_preferred;
for (const [tier, delta] of Object.entries(reductions.by_tier)) {
  const tierRow=year2013.by_tier.find((x)=>x.tier===tier);
  if (!tierRow) throw new Error('Missing 2013 census tier ' + tier);
  tierRow.minimum.slots-=delta.minimum_slots;tierRow.minimum.meet+=delta.minimum_crossings;tierRow.minimum.below-=delta.minimum_crossings;
  tierRow.preferred.slots-=delta.preferred_slots;tierRow.preferred.meet+=delta.preferred_crossings;tierRow.preferred.below-=delta.preferred_crossings;
}
const updatePriorityTier=(rows,tier) => {
  const row=rows.find((x)=>x.year===2013&&x.tier===tier);
  if (!row) return;
  const delta=reductions.by_tier[tier]||{minimum_slots:0,preferred_slots:0,minimum_crossings:0,preferred_crossings:0};
  row.minimum.slots-=delta.minimum_slots;row.minimum.meet+=delta.minimum_crossings;row.minimum.below-=delta.minimum_crossings;
  row.preferred.slots-=delta.preferred_slots;row.preferred.meet+=delta.preferred_crossings;row.preferred.below-=delta.preferred_crossings;
  const active = new Set([...state.entries()].filter(([,x])=>x.tier===tier&&x.min>0).map(([id])=>id+'@2013'));
  row.member_year_ids_below_minimum=row.member_year_ids_below_minimum.filter((id)=>active.has(id));
};
updatePriorityTier(currentCensus.early_cohort_highest_gap,'early_1_to_7_and_1_5');
updatePriorityTier(currentCensus.historical_kami8_highest_gap,'historical_kami8');
currentCensus.highest_priority_years=currentCensus.year_buckets_descending_by_minimum_assignment_slots
  .slice().sort((a,b)=>b.minimum.slots-a.minimum.slots||b.preferred.slots-a.preferred.slots||a.year-b.year)
  .slice(0,10).map((x)=>x.year);
const nextYear=currentCensus.highest_priority_years[0];
const nextBucket=currentCensus.year_buckets_descending_by_minimum_assignment_slots.find((x)=>x.year===nextYear);
currentCensus.next_research_entry={
  priority_year:nextYear,minimum_slots:nextBucket.minimum.slots,
  reason:'H776 closed the bounded 2013 31st–33rd single lineup batch after three source families. Re-rank the remaining measured years by actual minimum and preferred gap; do not continue treating 2013 as top priority after its 12-slot reduction.',
};
currentCensus.search_budget.latest_batch_families_reviewed=3;
currentCensus.search_budget.latest_batch_selected_families=3;
currentCensus.search_budget.latest_batch_candidate_links_added=50;
currentCensus.search_budget.latest_batch_deficit_slots_reduced_each_band={minimum:reductions.minimum,preferred:reductions.preferred};
currentCensus.owner_target_sources=uniq([...currentCensus.owner_target_sources,overlayPath]);
currentCensus.validation={status:'pending',runtime_verified:false};
currentCensus.overlay_rebase=overlayPath;
const overlay={
  schema:'akb_member_year_owner_overlay_rebase_v1',id:'member-year-overlay-rebase-h776',created_at:'2026-11-26',
  status:'pending_research_validator',runtime_verified:false,baseline_census:'data/research/2026-10-25-member-chronology/member-year-priority-census-h775.json',
  scope:{year:2013,candidate_source_families_compared:3,source_families_selected:3,open_ended_search:false,existing_member_year_rows_only:true,full_member_year_denominator:null,overall_completion_percent:null},
  source_ids:newSourceIds,claim_ids:newClaimIds,event_ids:newEventIds,topic_ids:topicIds,
  candidate_comparison:familyEffects.map(({family,event_id,topic_id,event_date,source_roster_names,canonical_identity_mappings,existing_2013_member_year_rows,owner_topic_links_added,candidate_or_unmapped_or_year_missing,minimum_gap_reduced,preferred_gap_reduced,source_ids,claim_ids})=>({family,event_id,topic_id,event_date,source_roster_names,canonical_identity_mappings,existing_2013_member_year_rows,owner_topic_links_added,candidate_or_unmapped_or_year_missing,minimum_gap_reduced,preferred_gap_reduced,source_ids,claim_ids})),
  selected_topics:familyDefinitions.map((x)=>({event_id:x.id,topic_id:x.topic,date:x.date,reason:x.evidence})),
  totals:{
    h775:{known_rows:1332,minimum_slots:1379,preferred_slots:2751,year_2013_minimum_slots:121,year_2013_preferred_slots:191},
    h776:{known_rows:1332,minimum_slots:currentCensus.known_lower_bound.minimum.slots,preferred_slots:currentCensus.known_lower_bound.preferred.slots,year_2013_minimum_slots:year2013.minimum.slots,year_2013_preferred_slots:year2013.preferred.slots},
    delta:{new_sources:2,new_claims:3,new_group_events:3,member_event_rows_added:50,member_year_rows_added:0,canonical_owner_topic_links_added:50,unique_owner_topics_added:3,minimum_slots:-reductions.minimum,preferred_slots:-reductions.preferred,target_floor_crossings_minimum:reductions.crossings_minimum,target_floor_crossings_preferred:reductions.crossings_preferred,runtime_moments_added:0,playable_events_added:0},
    by_tier:reductions.by_tier,
  },
  family_effects:familyEffects,
  links:linkRows.map(({family_index,row,...x})=>x),
  source_name_gaps:familyDefinitions.flatMap((f)=>f.crosswalk.filter((x)=>!x.member_year_owner_added).map((x)=>({event_id:f.id,source_name_ja:x.source_name_ja,member_id:x.member_id,status:x.status}))),
  no_fabrication_rules:['Do not create member-year rows from family resemblance or expected group status.','Candidate and unmapped identities remain name-only.','For each single, use one shared work topic; do not count release-date metadata, election ranks, MV variants, and chart snapshots as several member topics.'],
  validation:{status:'pending',runtime_verified:false},
};
write(overlayPath,overlay);write(censusPath,currentCensus);
const audit={
  id:'member-year-h776-single-work-crosswalk-audit',status:'source_names_crosswalked_research_only_pending_validation',
  year:2013,baseline_census:'data/research/2026-10-25-member-chronology/member-year-priority-census-h775.json',
  full_member_year_denominator:null,overall_completion_percent:null,
  candidate_families_reviewed:familyEffects,totals:overlay.totals,source_name_gaps:overlay.source_name_gaps,
  duplicate_election_guard:'The 2013 fifth election ranks 1–64 were already crosswalked in H767. The 32nd release lineup reuses the top-sixteen election selection only as the later August single-work credit; its vote-rank topic is not repeated.',
  works_in_progress:{
    sayonara_crawl:'The 31st selection announcement is 2013-04-28; official single catalogue lists the later 2013-05-22 release. No member Team is inferred from the report where it gives only group.',
    koi_suru_fortune_cookie:'The top sixteen of the official election results provide the single’s selected lineup; the official catalogue gives 2013-08-21 release.',
    heart_eleki:'The reported selection performance/announcement is 2013-09-18; official catalogue separately lists the 2013-10-30 release.',
  },
  player_story_notes:familyDefinitions.map((x)=>({event_id:x.id,topic_id:x.topic,note:x.gameNote,status:'research_only_not_runtime'})),
  compatibility:{runtime_moments_added:0,playable_events_added:0,save_schema_changed:false,replay_schema_changed:false,engine_version_changed:false,rng_changed:false,member_roster_mutated:false},
};
write(auditPath,audit);

const qaRow={
  id:'H776',subject:'2013 31st–33rd single selection and release member-year crosswalk',year_range:'2013',
  source_ids:newSourceIds.concat(['AKB15-S690','AKB15-S701','AKB15-S2178']),claim_ids:newClaimIds.concat(['AKB15-C2294','AKB15-C2295','AKB15-C2296']),
  research_status:'Three direct source families establish the 31st selection announcement, 32nd elected lineup/release credit, and 33rd debut lineup. Added 50 canonical member-year topic assignments from existing 2013 year rows; retain name/identity/year gaps.',
  runtime_status:'reference_study_only',runtime_verified:false,partial_mechanism_verified:false,
  tested_engine:'not run; frozen growth-0.90.0 / moments v79 / members v43 / schema1',
  acceptance_contract:'Use no more than three source families. Preserve the full source-name rosters in crosswalks; create owner links only for canonical identities with an existing verified 2013 member-year row; reuse the previously counted H767 election-rank topic without duplicating the rank event; add three single-work topics and 50 member-event rows; reduce 2013 minimum/preferred gaps by exactly 12/18; preserve 1,332 known rows, null denominator, and runtime/save/replay freeze.',
  evidence:[overlayPath,censusPath,auditPath,'docs/qa/h776-report.md','docs/research/akb-2013-single-work-rosters-h776.md',backupRoot+'/manifest.json'],
  known_member_year_rows_reconciled:1332,shared_event_families:3,owner_assignments_added:50,member_event_rows_added:50,
  member_event_rows_enriched:0,minimum_deficit_slots_reduced:reductions.minimum,preferred_deficit_slots_reduced:reductions.preferred,
  runtime_moments_added:0,new_playable_events:0,runtime_verified_contracts:0,
  full_member_year_denominator:null,overall_completion_percent:null,
  validation_result:'pending R15 research validator only',validation_status:'pending',validation_diff:null,
};
const matrix=read('config/qa/history-interaction-matrix.json');
if (matrix.rows.some((x)=>x.id==='H776')) throw new Error('H776 already exists in history interaction matrix.');
matrix.rows.unshift(qaRow);
matrix.counts.rows+=1;matrix.counts.checks+=1;matrix.counts.gap+=1;matrix.counts.reference_study_only+=1;
matrix.date='2026-11-26';write('config/qa/history-interaction-matrix.json',matrix);
const budget=read('config/qa/content-budget-matrix.json');
if (budget.latest_2013_single_rosters_h776) throw new Error('H776 budget row already exists.');
budget.latest_2013_single_rosters_h776={
  id:'H776',status:'pending_research_validation',year:2013,baseline_census:'H775',
  families_reviewed:3,families_selected:3,source_roster_names:64,canonical_owner_topic_links_added:50,
  unique_work_topics:3,member_event_rows_added:50,minimum_gap_slots_reduced:reductions.minimum,
  preferred_gap_slots_reduced:reductions.preferred,target_floor_crossings_minimum:reductions.crossings_minimum,
  target_floor_crossings_preferred:reductions.crossings_preferred,member_year_rows_added:0,
  full_member_year_denominator:null,overall_completion_percent:null,runtime_verified:false,
  rebase:overlayPath,census:censusPath,audit:auditPath,report:'docs/qa/h776-report.md',
  controls:['Existing H767 election topic not repeated','No names with unresolved identity promoted to canonical','No member-year row fabricated','No runtime playable-event acceptance'],
};
write('config/qa/content-budget-matrix.json',budget);

summary.latest_research_batch='H776';
summary.latest_research_batch_note='H776 source-bounded 2013 single-work crosswalk: 50 canonical member-year links across three selection/release topics, reducing the minimum gap by 12 and preferred gap by 18; no new member-year rows or runtime events.';
summary.h776={
  sources_added:2,claims_added:3,group_events_added:3,member_event_rows_added:50,owner_topic_links_added:50,
  source_roster_names:64,unique_work_topics:3,year_2013_minimum_slots:year2013.minimum.slots,year_2013_preferred_slots:year2013.preferred.slots,
  minimum_slots_reduced:reductions.minimum,preferred_slots_reduced:reductions.preferred,
  global_minimum_slots:currentCensus.known_lower_bound.minimum.slots,global_preferred_slots:currentCensus.known_lower_bound.preferred.slots,
  known_member_year_rows:1332,full_member_year_denominator:null,overall_completion_percent:null,
  runtime_moments_added:0,playable_events_added:0,runtime_verified:false,validation:'pending',
};
write('output/r15-summary.json',summary);

const result='Validation pending. H776 is research-only; no runtime, browser, gameplay, save/load or replay acceptance.';
const status=[
  '# H776｜2013年三張主線單曲的選拔與作品陣容',
  '',
  '- **基線 → 本輪新增：**H775 已知人年 1,332 列；全庫 minimum 欠 1,379、preferred 欠 2,751；2013 年分別欠 121／191，完整分母 unknown。',
  '- **必納來源封頂：**比較三個明確作品入口：31st「さよならクロール」32 人選拔公布、32nd「恋するフォーチュンクッキー」發行陣容、33rd「ハート・エレキ」初披露及小嶋陽菜首次擔任單曲 Center。完整名單分別為 32／16／16 人。',
  '- **本輪新增：**2 個同期來源、3 項主張、3 個群體作品事件、50 個既有 canonical 成員年作品連結；沒有新增人年列。三個 topic 分別保留，總選 rank 仍沿用 H767，不重複計算。',
  '- **實際缺口收益：**三組中有可靠 2013 人年列的成員才獲連結。minimum 實減 12 格、preferred 實減 18 格；2013 由 121／191 降至 ' + year2013.minimum.slots + '／' + year2013.preferred.slots + '。全庫降至 ' + currentCensus.known_lower_bound.minimum.slots + '／' + currentCensus.known_lower_bound.preferred.slots + '。已知列數 1,332 不變；完整分母及整體完成率仍 null。',
  '- **未解身份／年代缺口：**每個來源名單完整保留於 audit；候補身份、未映射成員、或無已核 2013 人年列者不新增 owner link，不由歌曲名單推斷完整在籍區間。',
  '- **實際驗證：**' + result,
  '- **下一入口：**按更新後的 priority census 排序，2013 不再是最高 minimum gap 年；下一個 measured year 為 ' + nextYear + '（minimum 欠 ' + nextBucket.minimum.slots + '）。',
  '- [H776 QA](docs/qa/h776-report.md) · [研究稿](docs/research/akb-2013-single-work-rosters-h776.md) · [audit](' + auditPath + ') · [overlay](' + overlayPath + ') · [census](' + censusPath + ')',
].join('\n');
for (const file of ['README.md','RESEARCH_REPORT.md','PROGRESS.md']) writeText(file,replaceBlock(fs.readFileSync(path.join(root,file),'utf8'),'H776-STATUS',status));
writeText('docs/qa/h776-report.md',status + '\n');

const research=[
  '# H776｜2013 年 31st–33rd 主線單曲選拔與成員年索引',
  '',
  '## 範圍與基線',
  '',
  'H775 census 的 known lower bound 為 1,332 列；minimum 欠 1,379、preferred 欠 2,751；2013 年欠 121／191。完整成員年分母 unknown。H767 已把第 5 回總選 1–64 位做過完整結果 crosswalk，因此本批不重做選舉排名。',
  '',
  '## 三個封頂作品 family',
  '',
  '1. **31st「さよならクロール」**：2013-04-28 同期報道列出 32 名選拔成員及團體分布。這是選拔名單公布，不等於 32 人逐一出席或玩家當日收看；官方單曲目錄另列 2013-05-22 發售。',
  '2. **32nd「恋するフォーチュンクッキー」**：官方選舉規則說明第一組 16 位進入表題曲選拔；ORICON 64 名列表給出姓名，官方目錄列 2013-08-21 發售。本記錄計為後續作品 credit，而不是再計一次投票、速報或開票名次。不同票數表不被複製。',
  '3. **33rd「ハート・エレキ」**：ORICON 於 2013-09-18 報道歌曲在第 4 回じゃんけん大会初披露，列出 16 名及舞台暱稱，並記錄小嶋陽菜首次成為單曲 Center。ORICON 記錄當場公開的成員表演與主持互動；不把它推成成員私人性格或觀眾一致反應。官方目錄另列 2013-10-30 發售。',
  '',
  '## 玩家遭遇寫作草稿（未接 runtime）',
  '',
  '春季消息可以從放學後的同學手機、輪班休息室的報紙、當地唱片行或多年後回顧進入；32 人完整名單裡第一次出現的團體名稱，可以成為慢慢認識姊妹團的入口。投票參與與購買都不是必經條件。',
  '',
  '夏末，曾追過選舉的玩家可能在「恋するフォーチュンクッキー」正式作品出來時認出前 16 名；新入坑者只可能先記住旋律或朋友練舞。學生、海外觀眾、輪班者可以分別跳過、在家聽、只看社群版本，或幾個月後才接上；本紀錄不把「社會現象」擴大成人人接觸。',
  '',
  '初秋的「ハート・エレキ」公開舞台提供一個不同畫面：資深一期生小嶋陽菜首次擔任單曲 Center，16 名成員以樂隊設定與演出用暱稱登場。玩家可能笑出聲、只想知道主唱是誰、錯過直播後再補，或根本不感興趣。小嶋與其他成員的反應只按 ORICON 記錄的公開舞台呈現，不寫成對玩家說話。',
  '',
  '以上只有歷史內容和遭遇草稿，沒有接到 event runtime，沒有驗證玩家時間、地域、收入、假期選項或存檔回放。',
  '',
  '## 身份與缺口界線',
  '',
  '三份來源名單共 64 個姓名；依現有 2013 member-year 資料，新增 50 個 canonical 身份×topic 連結。未有唯一身份、身份仍是候補，或沒有可用 2013 人年列者，保留在 source-name crosswalk 並標示原因。沒有從團體名單擴寫連續在籍區間。',
  '',
  '50 個 owner links 實際關閉 12 格 minimum 及 18 格 preferred 缺口，沒有新增 member-year row。2013 欠額 121／191 → ' + year2013.minimum.slots + '／' + year2013.preferred.slots + '。全庫 known rows 1,332；global minimum／preferred ' + currentCensus.known_lower_bound.minimum.slots + '／' + currentCensus.known_lower_bound.preferred.slots + '；完整 denominator 與 overall completion percent 仍 null。',
  '',
  '## Sources',
  '',
  '- AKB15-S2333: [日刊スポーツ同期報道：さよならクロール32人選拔](https://www.nikkansports.com/entertainment/akb48/news/f-et-tp0-20130428-1119225.html)',
  '- AKB15-S690: [AKB48 官方第五回總選概要與64個結果席位](https://www.akb48.co.jp/news/detailpage/10874)',
  '- AKB15-S701: [ORICON 同期第五回總選 1–64 位名單](https://contents.oricon.co.jp/news/2025436/full/)。僅取名次／姓名，不取已知存在差異的票數欄。',
  '- AKB15-S2178: [AKB48 官方單曲目錄](https://cdn.akb48.co.jp/about/discography/category-1/)',
  '- AKB15-S2334: [ORICON 同期「ハート・エレキ」初披露與16人名單](https://www.oricon.co.jp/news/2028798/full/)',
  '',
  'Artifacts: ' + overlayPath + '; ' + censusPath + '; ' + auditPath + '; docs/qa/h776-report.md.',
].join('\n');
writeText('docs/research/akb-2013-single-work-rosters-h776.md',research + '\n');

const sourcesDoc=[
  '# H776 來源增補｜2013 三張單曲選拔與作品',
  '',
  '- AKB15-S2333｜2013-04-28 日刊スポーツ，31st「さよならクロール」32 人名單。同期新聞；逐名列團體，不列全員 Team。',
  '- AKB15-S2334｜2013-09-18 ORICON，33rd「ハート・エレキ」初披露、16 人名單、舞台暱稱及小嶋陽菜首次單曲 Center。',
  '- 重用 AKB15-S690／S701／S2178 串接 32nd 總選前16、同期名單及官方作品發行日；不複製有差異票數。',
  '- 本批只新增2個source records、3 claims；所有新故事保持research-only。',
].join('\n');
writeText('SOURCE_INVENTORY.md',replaceBlock(fs.readFileSync(path.join(root,'SOURCE_INVENTORY.md'),'utf8'),'H776-SOURCES',sourcesDoc));
const tasks=[
  '# 最新任務 H776｜2013 年三張主線單曲作品陣容 crosswalk',
  '',
  '- [x] 由 H767 已完成的第5回總選 1–64 名交叉表去重，移往三張作品入口。',
  '- [x] 直讀 31st「さよならクロール」32人同期報道；以選舉結果與官方目錄核 32nd「恋するフォーチュンクッキー」前16與發售日；直讀 33rd「ハート・エレキ」16人初披露報道。',
  '- [x] 完整保留64個來源姓名；僅連結現有canonical 2013人年列，候補／未映射／缺year record不新增人年。',
  '- [x] 新增3個shared work topics、50個member-event rows；minimum／preferred缺額各實減12／18。',
  '- [x] 更新census、驗收矩陣、budget、source inventory、progress與交接；runtime與save/replay不變。',
  '- [ ] 執行唯一允許研究驗收器，逐項與H775比較，封存實際結果。',
  '- [ ] 驗證後按priority census直接進入下一個最高yield年份／必納來源family。',
].join('\n');
writeText('TASKS.md',replaceBlock(fs.readFileSync(path.join(root,'TASKS.md'),'utf8'),'H776-TASKS',tasks));
const handoff=[
  '# 最新交接 H776｜2013年三張主線單曲作品陣容',
  '',
  '- Baseline H775: 1,332 known member-year rows; global minimum 1,379, preferred 2,751; full denominator null. 2013 minimum 121, preferred 191.',
  '- H767 already crosswalked 2013 fifth-election ranks 1–64; this batch does not duplicate that election topic.',
  '- Added two source records, three claims, three single-work group events and 50 member-event owner links across 31st「さよならクロール」(32 names), 32nd「恋するフォーチュンクッキー」(top sixteen) and 33rd「ハート・エレキ」(sixteen names).',
  '- Only existing canonical 2013 member-year rows are owner-linked. Source-name crosswalk retains candidate, unmapped and missing-year identities. Added zero member-year rows.',
  '- Actual reduction: minimum 12 slots and preferred 18; global minimum 1,367 / preferred 2,733; 2013 minimum 109 / preferred 173; known rows 1,332, denominator null.',
  '- Research only; runtime moments 0; playable events 0; save/replay/schema/engine/RNG/member roster unchanged.',
  '- Validator pending. Allowed command: node scripts/validate-r15-research.mjs. Compare to output/h775/r15-current-after-h775.json; no build, gameplay, browser, unit, save/replay tests.',
  '- Next measured priority after update: ' + nextYear + ' with minimum gap ' + nextBucket.minimum.slots + '.',
  '- Artifacts: ' + overlayPath + '; ' + censusPath + '; ' + auditPath + '; docs/qa/h776-report.md; docs/research/akb-2013-single-work-rosters-h776.md.',
].join('\n');
for (const [file,marker] of [['CODEX_HANDOFF.md','H776-CODEX'],['DEBUG_HANDOFF.md','H776-DEBUG']]) {
  writeText(file,replaceBlock(fs.readFileSync(path.join(root,file),'utf8'),marker,handoff));
}
console.log(JSON.stringify({
  status:'composed_research_only_pending_validator',
  counts:{sources:sources.length,claims:claims.length,group_events:events.length,member_events:memberEvents.length,known_member_year_rows:coverage.counts.known_verified_member_year_records},
  added:{sources:2,claims:3,group_events:3,source_roster_names:64,member_event_owner_links:50,member_year_rows:0},
  reduction:{minimum:reductions.minimum,preferred:reductions.preferred,crossings_minimum:reductions.crossings_minimum,crossings_preferred:reductions.crossings_preferred,by_tier:reductions.by_tier},
  totals:{global_minimum:currentCensus.known_lower_bound.minimum.slots,global_preferred:currentCensus.known_lower_bound.preferred.slots,year2013_minimum:year2013.minimum.slots,year2013_preferred:year2013.preferred.slots},
  next:{year:nextYear,minimum_slots:nextBucket.minimum.slots},
  prewrite:backupRoot+'/manifest.json',
},null,2));
