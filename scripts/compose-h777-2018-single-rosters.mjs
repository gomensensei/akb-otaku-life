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
const replaceBlock = (text, id, body) => {
  const start = `<!-- ${id}-BEGIN -->`, end = `<!-- ${id}-END -->`;
  const a = text.indexOf(start), b = text.indexOf(end);
  const block = `${start}\n${body.trim()}\n${end}\n\n`;
  return a >= 0 && b >= a ? text.slice(0, a) + block + text.slice(b + end.length).replace(/^\r?\n+/, '') : block + text.replace(/^\r?\n+/, '');
};

const backupRoot = 'output/h777/prewrite-2026-11-26';
const backupFiles = [
  B + 'sources.json', B + 'claims.json', B + 'events.json', B + 'member-events.json',
  'scripts/validate-r15-research.mjs', 'config/qa/history-interaction-matrix.json', 'config/qa/content-budget-matrix.json',
  'output/r15-summary.json', 'output/r15/research-validation.json',
  'README.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
];
const existingBackup = fs.existsSync(path.join(root, backupRoot));
if (existingBackup) {
  const archivedManifest = read(backupRoot + '/manifest.json');
  for (const entry of archivedManifest) {
    const current = fs.readFileSync(path.join(root, entry.path));
    if (sha256(current) !== entry.sha256) throw new Error('H777 prewrite checkpoint differs from its backup; inspect before continuing: ' + entry.path);
  }
} else {
  const manifest = [];
  for (const rel of backupFiles) {
    const bytes = fs.readFileSync(path.join(root, rel));
    const target = path.join(root, backupRoot, rel.replaceAll('/', '__'));
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, bytes);
    manifest.push({ path: rel, sha256: sha256(bytes), size: bytes.length });
  }
  write(backupRoot + '/manifest.json', manifest);
}
const summary = read('output/r15-summary.json');
const previousValidation = read('output/h776/r15-current-after-h776.json');
if (summary.latest_research_batch !== 'H776' || previousValidation.passed !== 471 || previousValidation.failed !== 188 || previousValidation.checks.length !== 659) throw new Error('H777 requires the finalized H776 baseline.');

const sourcePath = B + 'sources.json', claimPath = B + 'claims.json', eventPath = B + 'events.json', memberEventPath = B + 'member-events.json';
const sources = read(sourcePath), claims = read(claimPath), events = read(eventPath), memberEvents = read(memberEventPath);
const coverage = read(C + 'member-year-coverage.json');
const priorCensus = read(C + 'member-year-priority-census-h776.json');
const sourceIds = ['AKB15-S2335', 'AKB15-S2336', 'AKB15-S2337', 'AKB15-S2338', 'AKB15-S2339', 'AKB15-S2340'];
const claimIds = ['AKB15-C2333', 'AKB15-C2334', 'AKB15-C2335', 'AKB15-C2336'];
const eventIds = [
  'akb-2018-52nd-single-teacher-teacher-selection-announcement',
  'akb-2018-53rd-single-sentimental-train-election-top16-release-credit',
  'akb-2018-54th-single-no-way-man-selection-and-izone-pause-announcement',
];
const topicIds = [
  '2018_52nd_single_teacher_teacher_selection_roster',
  '2018_53rd_single_sentimental_train_election_top16_work_roster',
  '2018_54th_single_no_way_man_selection_roster',
];
if (sourceIds.some((id) => sources.some((x) => x.id === id)) || claimIds.some((id) => claims.some((x) => x.id === id)) || eventIds.some((id) => events.some((x) => x.id === id)) || topicIds.some((topic) => memberEvents.some((x) => x.topic_group === topic))) throw new Error('An H777 source, claim, event, or topic already exists.');
const currentBucket = priorCensus.year_buckets_descending_by_minimum_assignment_slots.find((x) => x.year === 2018);
if (coverage.counts.known_verified_member_year_records !== 1332 || priorCensus.known_lower_bound.minimum.slots !== 1367 || priorCensus.known_lower_bound.preferred.slots !== 2733 || currentBucket?.known_rows !== 73 || currentBucket?.minimum.slots !== 111 || currentBucket?.preferred.slots !== 247 || priorCensus.full_member_year_denominator !== null) throw new Error('H777 H776-baseline census has drifted.');
for (const id of ['akb-2018-teacher-teacher-release', 'akb-2018-sentimental-train-incomplete-video', 'akb-2018-no-way-man-final_single_and_release', 'akb-2018-world-election-final-results']) if (!events.some((x) => x.id === id)) throw new Error('Expected existing 2018 event is missing: ' + id);

const aliases = new Map([['岡部 麟', '岡部麟'], ['山本 彩', '山本彩']]);
const members = coverage.members;
const yearRows = coverage.member_years.filter((x) => x.year === 2018);
const resolveName = (sourceName) => {
  const canonicalName = aliases.get(sourceName) || sourceName;
  const matches = members.filter((x) => x.name_ja === canonicalName);
  if (matches.length > 1) throw new Error('Non-unique current identity for ' + sourceName);
  const person = matches[0] || null;
  const yearRow = person ? yearRows.find((x) => x.member_id === person.id) || null : null;
  return { source_name_ja: sourceName, canonical_name_ja: person?.name_ja || canonicalName, member_id: person?.id || null, year_row: yearRow };
};
const buildCrosswalk = (entries, topic) => entries.map((entry, index) => {
  const sourceName = typeof entry === 'string' ? entry : entry.name;
  const resolved = resolveName(sourceName);
  const person = resolved.member_id ? members.find((x) => x.id === resolved.member_id) : null;
  const yearRow = resolved.year_row;
  let status = 'no_unique_canonical_identity';
  if (person?.id.startsWith('akb-candidate:')) status = 'candidate_identity_withheld_no_owner_link';
  else if (person && !yearRow) status = 'canonical_identity_but_no_verified_2018_member_year_record';
  else if (person && yearRow) status = 'canonical_2018_member_year_topic_link_added';
  const prefectures = { '岡部麟':'茨城県', '本田仁美':'栃木県', '小栗有以':'東京都', '下尾みう':'山口県', '倉野尾成美':'熊本県' };
  return {
    roster_position: index + 1,
    source_name_ja: sourceName,
    canonical_name_ja: resolved.canonical_name_ja,
    member_id: resolved.member_id,
    generation: yearRow?.generation ?? person?.generation ?? person?.cohort_memberships?.find((x) => x.cohort_type === 'numbered_generation')?.generation ?? null,
    cohort_label: yearRow?.cohort_label ?? null,
    group_at_source: typeof entry === 'string' ? null : (entry.group || null),
    team_at_source: typeof entry === 'string' ? null : (entry.team || null),
    regional_representative_prefecture: topic === topicIds[2] ? (prefectures[resolved.canonical_name_ja] || null) : null,
    member_year_record_exists: Boolean(yearRow),
    member_year_owner_added: Boolean(person && !person.id.startsWith('akb-candidate:') && person.id.startsWith('akb-person:') && yearRow),
    family: topic,
    status,
  };
});

const teacherNames = ['岡田奈々','岡部 麟','荻野由佳','小栗有以','小畑優奈','柏木由紀','加藤玲奈','久保怜音','小嶋真子','込山榛香','指原莉乃','白間美瑠','須田亜香里','高橋朱里','瀧野由美子','中井りか','福岡聖菜','松井珠理奈','松岡はな','宮脇咲良','向井地美音','村山彩希','矢吹奈子','山内瑞葵','山本彩加','山本 彩','横山由依','吉田朱里'];
const sentimentalNames = ['松井珠理奈','須田亜香里','宮脇咲良','荻野由佳','岡田奈々','横山由依','武藤十夢','大場美奈','矢吹奈子','田中美久','惣田紗莉渚','高橋朱里','向井地美音','吉田朱里','古畑奈和','本間日陽'];
const noWayNames = ['岡田奈々','岡部麟','荻野由佳','小栗有以','柏木由紀','倉野尾成美','指原莉乃','下尾みう','白間美瑠','菅原茉椰','須田亜香里','高橋朱里','瀧野由美子','竹内美宥','田中美久','中井りか','本田仁美','宮崎美穂','宮脇咲良','向井地美音','矢吹奈子','山内瑞葵','横山由依'];
const rosters = [
  buildCrosswalk(teacherNames, topicIds[0]),
  buildCrosswalk(sentimentalNames, topicIds[1]),
  buildCrosswalk(noWayNames, topicIds[2]),
];
const ownerCounts = rosters.map((x) => x.filter((row) => row.member_year_owner_added).length);
if (rosters.map((x) => x.length).join(',') !== '28,16,23' || ownerCounts.join(',') !== '14,6,11') throw new Error('H777 roster-to-2018-owner counts drifted: ' + JSON.stringify({ rosters: rosters.map((x) => x.length), ownerCounts }));

const newSources = [
  {
    id:'AKB15-S2335',title:'STU48官方：AKB48 52nd「Teacher Teacher」28人選拔完整名單',url:'https://sp.stu48.com/news/detail/1705',published_at:'2018-03-19T00:00:00+09:00',
    source_level:'A_official_sister_group_release_notice_directly_opened',observed_via:'直接閱讀STU48官方頁。頁面列出28名52nd選拔、Center標記、2018-05-30發售，並說明限期附上53rd總選投票序號卡；不把購買視為玩家必經或投票保證。',
    claims:['AKB15-C2333'],publication_date_status:'Official release notice; accessed directly.',retrieved_at:'2026-11-26',content_sensitivity:'Public group selection and product metadata only.',
  },
  {
    id:'AKB15-S2336',title:'日刊スポーツ同期報道：52nd選拔首次以SHOWROOM直播發表、小栗有以初任單曲Center',url:'https://www.nikkansports.com/entertainment/akb48/news/201803190000797.html',published_at:'2018-03-19T22:16:00+09:00',
    source_level:'B_contemporary_national_entertainment_report_directly_opened',observed_via:'直接閱讀同期全文。記錄支配人會議室同步直播、該形式首次使用、28人、東京都代表小栗有以首次單曲Center及三人初選拔；報導人物反應只作當次公開報導，不延伸成私下性格或玩家互動。',
    claims:['AKB15-C2333'],publication_date_status:'The selection announcement occurred and was reported on March 19, 2018.',retrieved_at:'2026-11-26',content_sensitivity:'Public announcement and attributed press account; no private response inferred.',
  },
  {
    id:'AKB15-S2337',title:'AKB48官方：53rd「センチメンタルトレイン」標題、上位16名及初次TV演出公告',url:'https://www.akb48.co.jp/news/detailpage/25556031',published_at:'2018-07-07T00:00:00+09:00',
    source_level:'A_group_official_notice_directly_opened',observed_via:'直接閱讀AKB48官方公告及完整歌唱名單。正文標題、名單與THE MUSIC DAY初演日期均可直接核對；同一頁的商品段落錯寫「2017年9月19日」，因此本批不採用該錯誤年份，發售日改用官方現行唱片目錄AKB15-S2178的2018-09-19。',
    claims:['AKB15-C2334'],publication_date_status:'Use page publication date 2018-07-07 for title/debut; ignore its internally mistyped 2017 release year.',retrieved_at:'2026-11-26',content_sensitivity:'Public election-derived song roster and broadcast metadata.',
  },
  {
    id:'AKB15-S2338',title:'ORICON同期報道：54th「NO WAY MAN」23人選拔及IZ*ONE專任前最後一張AKB Group單曲',url:'https://www.oricon.co.jp/news/2120184/full/',published_at:'2018-09-24T20:33:00+09:00',
    source_level:'B_contemporary_national_entertainment_report_directly_opened',observed_via:'直接閱讀ORICON全文。記錄23人名單、小嶋/矢吹/本田中心前列、選拔名單、三人同曲後將專任IZ*ONE並暫停AKB48 Group活動2年6個月；不把這段寫成畢業。文字擷取中指原與菅原兩個姓名出現編碼損壞，以官方MV說明AKB15-S2340校正原字。',
    claims:['AKB15-C2335','AKB15-C2336'],publication_date_status:'The lineup announcement and planned activity pause were announced September 24, 2018; catalogue confirms November 28 release.',retrieved_at:'2026-11-26',content_sensitivity:'Public group activity schedule; no private health or relationship inferred.',
  },
  {
    id:'AKB15-S2339',title:'AKB48 Team 8官方：NO WAY MAN選拔的五位都道府縣代表及首選拔',url:'https://www.akb48team8.jp/news/list/20180925-465967160265660.php',published_at:'2018-09-25T00:00:00+09:00',
    source_level:'A_official_team8_member_news_directly_opened',observed_via:'直接閱讀Team 8官方記事。列出岡部麟（茨城県）、本田仁美（栃木県）、小栗有以（東京都）、下尾みう（山口県）、倉野尾成美（熊本県）五位；記錄本田與下尾首次選拔、倉野尾復歸，並稱三人會專任IZ*ONE兩年半。只把縣代表標在這五人，不外推所有選拔地域。',
    claims:['AKB15-C2335','AKB15-C2336'],publication_date_status:'Official member news published September 25, 2018.',retrieved_at:'2026-11-26',content_sensitivity:'Public Team 8 representative and selection metadata.',
  },
  {
    id:'AKB15-S2340',title:'AKB48官方YouTube：54th「NO WAY MAN」官方影片說明的23人選拔署名',url:'https://www.youtube.com/watch?v=yMb0BLDlOwo',published_at:null,
    source_level:'A_group_official_video_metadata_directly_indexed',observed_via:'AKB48官方頻道的官方MV說明列出23名選拔者，為ORICON網頁文字擷取中兩個姓名的官方日文寫法交叉核對；不下載或複製影片、音樂、照片。說明另註指原莉乃未參與該MV拍攝，不把MV出演等同選拔資格。',
    claims:['AKB15-C2335'],publication_date_status:'The upload date is not used; the official channel description is cited only to cross-check Japanese roster spellings.',retrieved_at:'2026-11-26',content_sensitivity:'Public official video credits only.',
  },
];
const newClaims = [
  {
    id:'AKB15-C2333',claim:'2018-03-19公布的52nd「Teacher Teacher」選拔共28名，小栗有以首次擔任AKB48單曲Center；同期報道記錄這是首次以SHOWROOM直播選拔公布。STU48官方頁列出28名全員及2018-05-30發售，並說明產品限期附有53rd總選投票序號卡。',
    source_ids:['AKB15-S2335','AKB15-S2336','AKB15-S2178'],event_date:'2018-03-19',known_since:'2018-03-19T22:16:00+09:00',valid_from:null,valid_to:null,date_precision:'Selection announcement March 19; official catalogue release date May 30.',verification_status:'28 names directly listed by an official sister-group notice; center/first livestream cross-checked against contemporary report.',claim_type:'NAMED_SINGLE_SELECTION_ANNOUNCEMENT_ROSTER',module:'GROUP_SINGLE_AND_MEMBER_WORK',sensitivity:'normal',content_sensitivity:'Public single selection, center and product metadata.',rights_status:'Factual metadata and concise paraphrase only; no lyrics, music, photos, full report or video mirrored.',scope:'One shared single selection work topic. Announcement access is conditional; no player purchase, ballot, live viewing or member response is inferred.',
  },
  {
    id:'AKB15-C2334',claim:'AKB48官方2018-07-07公告列出第10回世界選拔總選舉上位16名為53rd「センチメンタルトレイン」表題曲成員，並稱當日在THE MUSIC DAY作電視初披露；官方現行唱片目錄確認歌曲於2018-09-19發售。公告商品段落把年份誤植為2017，故不以該段作日期證據。這是後續作品credit，不重複總選名次／投票題材。',
    source_ids:['AKB15-S2337','AKB15-S2178'],event_date:'2018-09-19',known_since:'2018-07-07T00:00:00+09:00',valid_from:null,valid_to:null,date_precision:'Song/title and top-16 lineup publicly listed July 7; release date independently catalogued as September 19, 2018.',verification_status:'Official name roster directly opened; release date from official catalogue; internal 2017 typo explicitly excluded.',claim_type:'ELECTION_DERIVED_SINGLE_WORK_ROSTER',module:'GROUP_SINGLE_AND_MEMBER_WORK',sensitivity:'normal',content_sensitivity:'Public song roster and broadcast/release metadata.',rights_status:'Names, title, dates and concise paraphrase only; no lyrics, music, artwork or full article reproduced.',scope:'The election rank is already indexed separately. No player vote, purchase, viewing, attendance, or all-sixteen performance is inferred.',
  },
  {
    id:'AKB15-C2335',claim:'2018-09-24公布的54th「NO WAY MAN」共23名選拔成員，由宮脇咲良Center；本田仁美、下尾みう與菅原茉椰首次入選。ORICON直接報道與AKB48官方MV說明的名單一致；Team 8官方另列五名縣代表及其縣別。',
    source_ids:['AKB15-S2338','AKB15-S2339','AKB15-S2340','AKB15-S2178'],event_date:'2018-09-24',known_since:'2018-09-24T20:33:00+09:00',valid_from:null,valid_to:null,date_precision:'Selection announced September 24; catalogue release date November 28, 2018.',verification_status:'23-name roster cross-checked against contemporary ORICON and official AKB48 video metadata; regional representatives verified against Team 8 official page.',claim_type:'NAMED_SINGLE_SELECTION_AND_REGIONAL_REPRESENTATIVE_ROSTER',module:'GROUP_SINGLE_AND_MEMBER_WORK',sensitivity:'normal',content_sensitivity:'Public selection, release and regional representative metadata.',rights_status:'Names, title, dates and factual paraphrase only; no images, lyrics, music or full article reproduced.',scope:'Only the five specifically named Team 8 prefecture representatives receive regional metadata; do not infer the player is local or that any member personally addresses them.',
  },
  {
    id:'AKB15-C2336',claim:'ORICON及Team 8官方公告說明，宮脇咲良、矢吹奈子與本田仁美在54th單曲後將專任IZ*ONE並暫停AKB48 Group活動2年6個月。這是當時公告的活動安排，不是卒業；不推定玩家必須跟團、付費或跨境投票。',
    source_ids:['AKB15-S2338','AKB15-S2339'],event_date:'2018-09-24',known_since:'2018-09-24T20:33:00+09:00',valid_from:'2018-11-28',valid_to:null,date_precision:'The public notice is dated September 24; the final AKB48 Group single was scheduled for November 28; the planned dedicated period was 2.5 years.',verification_status:'Contemporaneous article and official Team 8 notice agree on the three and the planned exclusive period; later actual end dates are outside this claim.',claim_type:'PUBLIC_ACTIVITY_PAUSE_ANNOUNCEMENT',module:'MEMBER_LIFECYCLE_AND_GROUP_ACTIVITY',sensitivity:'normal',content_sensitivity:'Public activity schedule; no health or private circumstances inferred.',rights_status:'Concise factual paraphrase only.',scope:'Preserve the announcement-time plan as a dated fact; do not encode as graduation, guarantee an actual return date, or infer private member feelings.',
  },
];
sources.push(...newSources);
claims.push(...newClaims);

const familyDefinitions = [
  {
    id:eventIds[0],topic:topicIds[0],date:'2018-03-19',knownSince:'2018-03-19T22:16:00+09:00',sourceIds:['AKB15-S2335','AKB15-S2336','AKB15-S2178'],claimIds:['AKB15-C2333'],crosswalk:rosters[0],
    kind:'52nd_single_teacher_teacher_28_member_selection_announced_on_showroom',label:'Teacher Teacher 28人選拔直播公布',
    evidence:'Official STU48 notice supplies the complete 28 names and voting-serial product context; contemporary Nikkansports confirms the first livestream announcement and Oguri Yui’s first single-center role.',
    gameNote:'A player may catch the SHOWROOM announcement live between classes or shifts, only hear that Tokyo Team 8 representative 小栗有以 became Center from a friend, find a next-day recap, or miss it entirely. 「Teacher Teacher」商品曾附上次回總選投票序號卡；買不買仍由收入、年齡、家庭規則與個人興趣決定，零消費也可追故事。',
    related:['akb-2018-teacher-teacher-release'],
  },
  {
    id:eventIds[1],topic:topicIds[1],date:'2018-09-19',knownSince:'2018-07-07T00:00:00+09:00',sourceIds:['AKB15-S2337','AKB15-S2178'],claimIds:['AKB15-C2334'],crosswalk:rosters[1],
    kind:'53rd_single_sentimental_train_top16_selection_work_credit',label:'センチメンタルトレイン 上位16名作品credit',
    evidence:'Official AKB48 notice names all sixteen, links the title to the election-selected rankers and reports July 7 TV debut; official discography gives the correct 2018-09-19 release date.',
    gameNote:'看過選舉的玩家會在歌曲發售時認出16位作品成員；新入坑者也可以先聽歌、只看15人版的空位編排，或隔一段時間才找到完整版本。已索引的選舉名次不重複計為新票選；作品credit是一段新題材。',
    related:['akb-2018-world-election-final-results','akb-2018-sentimental-train-incomplete-video'],
  },
  {
    id:eventIds[2],topic:topicIds[2],date:'2018-09-24',knownSince:'2018-09-24T20:33:00+09:00',sourceIds:['AKB15-S2338','AKB15-S2339','AKB15-S2340','AKB15-S2178'],claimIds:['AKB15-C2335','AKB15-C2336'],crosswalk:rosters[2],
    kind:'54th_single_no_way_man_23_member_selection_and_izone_activity_pause_announcement',label:'NO WAY MAN 23人選拔及IZ*ONE專任公告',
    evidence:'Contemporary ORICON and official MV credit give all 23 names; Team 8’s official article identifies five prefectural representatives and the announced dedicated activity period for three members.',
    gameNote:'握手會消息先在幕張メッセ現場宣布，再由電視、手機與朋友轉述抵達其他玩家。五位Team 8縣代表可成為玩家認識茨城県、栃木県、東京都、山口県、熊本県的入口；三位成員專任IZ*ONE的公告則讓追團方向出現分岔。學生、海外飯、輪班者可追看、不追、稍後補看或回到劇場路線；不把活動休止寫成畢業，也不設定私下感情。',
    related:['akb-2018-no-way-man-final_single_and_release','akb-2018-produce48-broadcast-run','akb-2018-produce48-finale-and-izone-selection'],
  },
];
const linkRows = [];
const audits = [];
for (const [familyIndex, family] of familyDefinitions.entries()) {
  if (memberEvents.some((x) => x.topic_group === family.topic)) throw new Error('Existing H777 topic would be duplicated: ' + family.topic);
  const canonical = family.crosswalk.filter((x) => x.member_id && x.member_id.startsWith('akb-person:'));
  const ownerRows = family.crosswalk.filter((x) => x.member_year_owner_added);
  const event = {
    id:family.id,generation:null,member_ids:canonical.map((x) => x.member_id),member_names_ja:canonical.map((x) => x.canonical_name_ja),
    event_date:family.date,known_since:family.knownSince,kind:family.kind,source_ids:family.sourceIds,claim_ids:family.claimIds,
    verification_status:family.evidence,actual_attendance:'Selection or title credit only; a named selection roster does not prove every member attended the announcement or appeared at every later performance.',
    related_event_ids:family.related,playability:'research_only; source-backed group single and member topic roster; no player exposure, purchase, ballot, viewing, attendance, or private response implemented.',
    named_member_crosswalk:family.crosswalk,
    source_named_roster:family.crosswalk.map((x) => ({name_ja:x.source_name_ja,group:x.group_at_source,team:x.team_at_source,prefecture:x.regional_representative_prefecture,member_id:x.member_id,status:x.status})),
    scope_note:family.gameNote + ' One shared single-work topic. The 2018 world-election rank topic remains separate; absent member-year identities do not receive links.',
  };
  events.push(event);
  for (const person of ownerRows) {
    const yearRow = yearRows.find((x) => x.member_id === person.member_id);
    const tier = person.research_target_tier;
    const row = {
      id:'akb15-member-h777-' + family.topic + '-' + person.member_id.split(':').at(-1),
      generation:yearRow.generation ?? null,cohort:yearRow.cohort_label ?? null,member_id:person.member_id,member_name_ja:person.canonical_name_ja,
      event_date:family.date,known_since:family.knownSince,kind:'member_shared_2018_single_selection_or_work_credit',
      topic_group:family.topic,related_event_id:family.id,related_event_ids:[family.id,...family.related],source_ids:family.sourceIds,claim_ids:family.claimIds,
      verification_status:'Source-backed public selection, work credit, or activity schedule. This is not evidence of individual stage attendance, player exposure, private views, or all-name performance.',
      content_sensitivity:'public_group_work_and_member_metadata; no private relationship or health detail inferred',member_year_counted:true,research_target_tier:tier,
      participation_role:'named selected member in source roster',playability:'research_only; no player purchase, listening, watching, voting, attendance, cross-border action, or member contact implemented.',
      date_precision:'Selection announcement or public work-credit date; related release dates remain separately sourced.',
      scope_note:'Count once as the shared topic ' + family.topic + '. Do not duplicate the 2018 world-election rank result, claim universal fan response, or infer personal member-player affection.',
    };
    linkRows.push({family_index:familyIndex,topic_id:family.topic,event_id:family.id,event_date:family.date,source_name_ja:person.source_name_ja,member_id:person.member_id,member_name_ja:person.canonical_name_ja,tier,source_ids:family.sourceIds,claim_ids:family.claimIds,row});
    memberEvents.push(row);
  }
  audits.push({
    family:family.label,event_id:family.id,topic_id:family.topic,event_date:family.date,source_roster_names:family.crosswalk.length,
    canonical_identity_mappings:canonical.length,existing_2018_member_year_rows:ownerRows.length,owner_topic_links_added:ownerRows.length,
    candidate_or_unmapped_or_year_missing:family.crosswalk.length-ownerRows.length,minimum_gap_reduced:0,preferred_gap_reduced:0,
    source_ids:family.sourceIds,claim_ids:family.claimIds,source_named_crosswalk:family.crosswalk,
  });
}
if (linkRows.length !== 31 || new Set(linkRows.map((x) => x.member_id + '@' + x.topic_id)).size !== 31) throw new Error('H777 must produce 31 unique member/topic owner links.');

const kami8 = new Set(read(B + 'member-priority-tiers.json').historical_kami8.member_names_ja);
const states = new Map();
for (const row of yearRows) {
  const person = members.find((x) => x.id === row.member_id);
  const labels = new Set([...(person?.cohort_labels ?? []),...(row.cohort_labels ?? []),row.cohort_label].filter(Boolean));
  const generation = Number(row.generation ?? person?.generation ?? 0);
  const isKami8 = kami8.has(row.name_ja) || row.assigned_priority_groups?.includes('historical_kami8');
  const isEarly = !isKami8 && (row.assigned_priority_groups?.includes('early_1_to_7_and_1_5') || [...labels].some((x) => /^([1-7])期$/.test(x) || x === '1.5期') || (generation >= 1 && generation <= 7));
  const tier = isKami8 ? 'historical_kami8' : isEarly ? 'early_1_to_7_and_1_5' : 'general_other_paths';
  const minTarget = isKami8 ? 8 : isEarly ? 5 : 3;
  const prefTarget = isKami8 ? 8 : 5;
  const count = Number(row.counted_topic_count ?? 0);
  states.set(row.member_id,{member_year_id:row.id||row.member_id+'@2018',name_ja:row.name_ja,tier,minimum_gap:Math.max(0,minTarget-count),preferred_gap:Math.max(0,prefTarget-count),minimum_target:minTarget,preferred_target:prefTarget,counted_topic_count:count});
}
const baseMin = [...states.values()].reduce((n,x)=>n+x.minimum_gap,0);
const basePref = [...states.values()].reduce((n,x)=>n+x.preferred_gap,0);
if (baseMin !== 111 || basePref !== 247) throw new Error('2018 per-member target reconstruction does not match the H776 census: '+baseMin+'/'+basePref);
const reductions={minimum:0,preferred:0,crossings_minimum:0,crossings_preferred:0,by_tier:{}};
const familyEffects=audits.map((x)=>({...x}));
for (const link of linkRows) {
  const state=states.get(link.member_id);
  if(!state) throw new Error('Missing census state for source-linked owner '+link.member_id);
  const minBefore=state.minimum_gap,prefBefore=state.preferred_gap;
  const reduceMin=minBefore>0?1:0,reducePref=prefBefore>0?1:0;
  const tier=state.tier;
  if(!reductions.by_tier[tier])reductions.by_tier[tier]={minimum_slots:0,preferred_slots:0,minimum_crossings:0,preferred_crossings:0};
  reductions.minimum+=reduceMin;reductions.preferred+=reducePref;
  reductions.by_tier[tier].minimum_slots+=reduceMin;reductions.by_tier[tier].preferred_slots+=reducePref;
  if(reduceMin&&minBefore===1){reductions.crossings_minimum++;reductions.by_tier[tier].minimum_crossings++;}
  if(reducePref&&prefBefore===1){reductions.crossings_preferred++;reductions.by_tier[tier].preferred_crossings++;}
  state.minimum_gap-=reduceMin;state.preferred_gap-=reducePref;state.counted_topic_count++;
  link.minimum_gap_before=minBefore;link.minimum_gap_after=state.minimum_gap;link.preferred_gap_before=prefBefore;link.preferred_gap_after=state.preferred_gap;
  const effect=familyEffects[link.family_index];effect.minimum_gap_reduced+=reduceMin;effect.preferred_gap_reduced+=reducePref;
  link.row.research_target_tier=tier;
}
if(reductions.minimum!==17||reductions.preferred!==26)throw new Error('H777 actual gap reduction changed: '+JSON.stringify(reductions));
for(const link of linkRows)delete link.row;

write(sourcePath,sources);write(claimPath,claims);write(eventPath,events);write(memberEventPath,memberEvents);
const currentCensus=structuredClone(priorCensus);
currentCensus.id='member-year-priority-census-h777';currentCensus.created_at='2026-11-26';currentCensus.status='three_2018_single_rosters_reconciled_pending_research_validation';
currentCensus.source_snapshot='H776 validated lower-bound census plus three directly source-backed 2018 single rosters; existing verified year rows only; denominator remains unknown.';
currentCensus.known_lower_bound.minimum.slots-=reductions.minimum;currentCensus.known_lower_bound.minimum.meet+=reductions.crossings_minimum;currentCensus.known_lower_bound.minimum.below-=reductions.crossings_minimum;
currentCensus.known_lower_bound.preferred.slots-=reductions.preferred;currentCensus.known_lower_bound.preferred.meet+=reductions.crossings_preferred;currentCensus.known_lower_bound.preferred.below-=reductions.crossings_preferred;
const year2018=currentCensus.year_buckets_descending_by_minimum_assignment_slots.find((x)=>x.year===2018);
year2018.minimum.slots-=reductions.minimum;year2018.minimum.meet+=reductions.crossings_minimum;year2018.minimum.below-=reductions.crossings_minimum;
year2018.preferred.slots-=reductions.preferred;year2018.preferred.meet+=reductions.crossings_preferred;year2018.preferred.below-=reductions.crossings_preferred;
for(const [tier,delta]of Object.entries(reductions.by_tier)){const row=year2018.by_tier.find((x)=>x.tier===tier);if(!row)throw new Error('Missing census tier '+tier);row.minimum.slots-=delta.minimum_slots;row.minimum.meet+=delta.minimum_crossings;row.minimum.below-=delta.minimum_crossings;row.preferred.slots-=delta.preferred_slots;row.preferred.meet+=delta.preferred_crossings;row.preferred.below-=delta.preferred_crossings;}
const updatePriorityTier=(rows,tier)=>{const row=rows.find((x)=>x.year===2018&&x.tier===tier);if(!row)return;const delta=reductions.by_tier[tier]||{minimum_slots:0,preferred_slots:0,minimum_crossings:0,preferred_crossings:0};row.minimum.slots-=delta.minimum_slots;row.minimum.meet+=delta.minimum_crossings;row.minimum.below-=delta.minimum_crossings;row.preferred.slots-=delta.preferred_slots;row.preferred.meet+=delta.preferred_crossings;row.preferred.below-=delta.preferred_crossings;const active=new Set([...states.entries()].filter(([,x])=>x.tier===tier&&x.minimum_gap>0).map(([id])=>id+'@2018'));row.member_year_ids_below_minimum=row.member_year_ids_below_minimum.filter((id)=>active.has(id));};
updatePriorityTier(currentCensus.early_cohort_highest_gap,'early_1_to_7_and_1_5');updatePriorityTier(currentCensus.historical_kami8_highest_gap,'historical_kami8');
currentCensus.highest_priority_years=currentCensus.year_buckets_descending_by_minimum_assignment_slots.slice().sort((a,b)=>b.minimum.slots-a.minimum.slots||b.preferred.slots-a.preferred.slots||a.year-b.year).slice(0,10).map((x)=>x.year);
const nextYear=currentCensus.highest_priority_years[0],nextBucket=currentCensus.year_buckets_descending_by_minimum_assignment_slots.find((x)=>x.year===nextYear);
currentCensus.next_research_entry={priority_year:nextYear,minimum_slots:nextBucket.minimum.slots,reason:'H777 closes the bounded 2018 52nd–54th single roster batch after three high-yield work families. Re-rank by measured residual; 2016 is expected to lead after the 2018 17-slot reduction.'};
currentCensus.search_budget.latest_batch_families_reviewed=3;currentCensus.search_budget.latest_batch_selected_families=3;currentCensus.search_budget.latest_batch_candidate_links_added=31;
currentCensus.search_budget.latest_batch_deficit_slots_reduced_each_band={minimum:reductions.minimum,preferred:reductions.preferred};
currentCensus.owner_target_sources=uniq([...currentCensus.owner_target_sources,C+'member-year-overlay-rebase-h777.json']);currentCensus.validation={status:'pending',runtime_verified:false};currentCensus.overlay_rebase=C+'member-year-overlay-rebase-h777.json';
const overlay={
  schema:'akb_member_year_owner_overlay_rebase_v1',id:'member-year-overlay-rebase-h777',created_at:'2026-11-26',status:'pending_research_validator',runtime_verified:false,baseline_census:C+'member-year-priority-census-h776.json',
  scope:{year:2018,candidate_source_families_compared:3,source_families_selected:3,open_ended_search:false,existing_member_year_rows_only:true,full_member_year_denominator:null,overall_completion_percent:null},
  source_ids:sourceIds,claim_ids:claimIds,event_ids:eventIds,topic_ids:topicIds,
  candidate_comparison:familyEffects.map(({family,event_id,topic_id,event_date,source_roster_names,canonical_identity_mappings,existing_2018_member_year_rows,owner_topic_links_added,candidate_or_unmapped_or_year_missing,minimum_gap_reduced,preferred_gap_reduced,source_ids,claim_ids})=>({family,event_id,topic_id,event_date,source_roster_names,canonical_identity_mappings,existing_2018_member_year_rows,owner_topic_links_added,candidate_or_unmapped_or_year_missing,minimum_gap_reduced,preferred_gap_reduced,source_ids,claim_ids})),
  selected_topics:familyDefinitions.map((x)=>({event_id:x.id,topic_id:x.topic,date:x.date,reason:x.evidence})),
  totals:{h776:{known_rows:1332,minimum_slots:1367,preferred_slots:2733,year_2018_minimum_slots:111,year_2018_preferred_slots:247},h777:{known_rows:1332,minimum_slots:currentCensus.known_lower_bound.minimum.slots,preferred_slots:currentCensus.known_lower_bound.preferred.slots,year_2018_minimum_slots:year2018.minimum.slots,year_2018_preferred_slots:year2018.preferred.slots},delta:{new_sources:6,new_claims:4,new_group_events:3,member_event_rows_added:31,member_year_rows_added:0,source_roster_names:67,canonical_owner_topic_links_added:31,unique_owner_topics_added:3,minimum_slots:-reductions.minimum,preferred_slots:-reductions.preferred,target_floor_crossings_minimum:reductions.crossings_minimum,target_floor_crossings_preferred:reductions.crossings_preferred,runtime_moments_added:0,playable_events_added:0},by_tier:reductions.by_tier},
  family_effects:familyEffects,links:linkRows.map(({family_index,row,...x})=>x),
  source_name_gaps:familyDefinitions.flatMap((f)=>f.crosswalk.filter((x)=>!x.member_year_owner_added).map((x)=>({event_id:f.id,source_name_ja:x.source_name_ja,member_id:x.member_id,status:x.status}))),
  no_fabrication_rules:['Do not create member-year rows from the selected single roster; link only canonical identities with verified 2018 rows.','Election ranks and selected-song credits are separate one-topic families; do not duplicate ballot snapshots or infer attendance.','A public activity pause announcement is not graduation and does not determine the player’s support choice.'],validation:{status:'pending',runtime_verified:false},
};
const auditPath=C+'member-year-h777-2018-single-roster-audit.json',overlayPath=C+'member-year-overlay-rebase-h777.json',censusPath=C+'member-year-priority-census-h777.json';
write(overlayPath,overlay);write(censusPath,currentCensus);
const audit={id:'member-year-h777-2018-single-roster-audit',status:'source_names_crosswalked_research_only_pending_validation',year:2018,baseline_census:C+'member-year-priority-census-h776.json',full_member_year_denominator:null,overall_completion_percent:null,candidate_families_reviewed:familyEffects,totals:overlay.totals,source_name_gaps:overlay.source_name_gaps,
  duplicate_topic_guard:'The 2018 world-election result and its 100-rank roster were indexed separately. These entries count later named single-work credits only; no ballot or rank topic is duplicated.',
  source_date_caveats:{sentimental_train:'Official page has a 2017 release-year typo in one product paragraph; official catalogue independently confirms 2018-09-19. The official page is used for title, roster, and July 7 TV debut only.',no_way_man:'ORICON HTML extraction garbles two names; the official AKB48 MV description cross-checks the Japanese spellings.'},
  player_story_notes:familyDefinitions.map((x)=>({event_id:x.id,topic_id:x.topic,note:x.gameNote,status:'research_only_not_runtime'})),compatibility:{runtime_moments_added:0,playable_events_added:0,save_schema_changed:false,replay_schema_changed:false,engine_version_changed:false,rng_changed:false,member_roster_mutated:false}};
write(auditPath,audit);

const qaRow={id:'H777',subject:'2018 AKB48 52nd–54th single selection rosters and canonical member-year crosswalk',year_range:'2018',source_ids:sourceIds.concat(['AKB15-S2178']),claim_ids:claimIds,runtime_status:'reference_study_only',runtime_verified:false,partial_mechanism_verified:false,tested_engine:'not run; frozen growth-0.90.0 / moments v79 / members v43 / schema1',
  research_status:'Six directly opened/official source records support 67 source-name roster entries across three 2018 singles; 31 canonical owner topics attached only to existing verified AKB 2018 year rows.',
  acceptance_contract:'Compare no more than three work families. Preserve all 67 source names; link only canonical identities with an existing 2018 member-year row. Keep 2018 election ranks distinct from later single credits, retain the 53rd official-page date typo caveat, and do not equate the three IZ*ONE exclusive activity pauses with graduation. Reconcile 31 links to exact minimum/preferred reductions of 17/26; preserve 1,332 known rows, unknown denominator, and runtime/save/replay freeze.',
  evidence:[overlayPath,censusPath,auditPath,'docs/qa/h777-report.md','docs/research/akb-2018-three-single-rosters-h777.md',backupRoot+'/manifest.json'],known_member_year_rows_reconciled:1332,shared_event_families:3,source_roster_names:67,owner_assignments_added:31,member_event_rows_added:31,member_event_rows_enriched:0,minimum_deficit_slots_reduced:17,preferred_deficit_slots_reduced:26,runtime_moments_added:0,new_playable_events:0,runtime_verified_contracts:0,full_member_year_denominator:null,overall_completion_percent:null,validation_result:'pending R15 research validator only',validation_status:'pending',validation_diff:null};
const matrix=read('config/qa/history-interaction-matrix.json');if(matrix.rows.some((x)=>x.id==='H777'))throw new Error('H777 history matrix row already exists.');matrix.rows.unshift(qaRow);matrix.counts.rows++;matrix.counts.checks++;matrix.counts.gap++;matrix.counts.reference_study_only++;matrix.date='2026-11-26';write('config/qa/history-interaction-matrix.json',matrix);
const budget=read('config/qa/content-budget-matrix.json');if(budget.latest_2018_three_single_rosters_h777)throw new Error('H777 budget row already exists.');budget.latest_2018_three_single_rosters_h777={id:'H777',status:'pending_research_validation',year:2018,baseline_census:'H776',families_reviewed:3,families_selected:3,source_roster_names:67,canonical_owner_topic_links_added:31,unique_work_topics:3,member_event_rows_added:31,minimum_gap_slots_reduced:17,preferred_gap_slots_reduced:26,target_floor_crossings_minimum:reductions.crossings_minimum,target_floor_crossings_preferred:reductions.crossings_preferred,member_year_rows_added:0,full_member_year_denominator:null,overall_completion_percent:null,runtime_verified:false,rebase:overlayPath,census:censusPath,audit:auditPath,report:'docs/qa/h777-report.md',controls:['Reuse existing 2018 world-election result without copying rank topic','Preserve all 67 source names and identity/year gaps','Use official catalogue for 2018 release dates where source page has an error','No player/member private dialogue or guaranteed response','No runtime/playable-event acceptance']};write('config/qa/content-budget-matrix.json',budget);

summary.latest_research_batch='H777';summary.latest_research_batch_note='H777 source-bounded 2018 52nd-54th single selection crosswalk: 31 links across three work topics reduce the current minimum gap by 17 and preferred by 26; no new member-year rows or runtime events.';summary.h777={sources_added:6,claims_added:4,group_events_added:3,member_event_rows_added:31,owner_topic_links_added:31,source_roster_names:67,unique_work_topics:3,year_2018_minimum_slots:year2018.minimum.slots,year_2018_preferred_slots:year2018.preferred.slots,minimum_slots_reduced:17,preferred_slots_reduced:26,global_minimum_slots:currentCensus.known_lower_bound.minimum.slots,global_preferred_slots:currentCensus.known_lower_bound.preferred.slots,known_member_year_rows:1332,full_member_year_denominator:null,overall_completion_percent:null,runtime_moments_added:0,playable_events_added:0,runtime_verified:false,validation:'pending'};write('output/r15-summary.json',summary);

const pending='R15 research validator pending; no runtime, browser, gameplay, save/load or replay acceptance.';
const status=[
  '# H777｜2018年52nd–54th三張單曲作品名單',
  '',
  '- **基線 → 本輪新增：**H776已知人年1,332列；全庫minimum／preferred欠1,367／2,733，2018年欠111／247；完整分母unknown。',
  '- **封頂來源與必納題材：**只比較2018三張主線單曲：52nd「Teacher Teacher」28名選拔及SHOWROOM直播公布、53rd「センチメンタルトレイン」總選上位16名的後續作品credit、54th「NO WAY MAN」23名選拔與三名成員專任IZ*ONE安排。',
  '- **本輪新增：**6筆來源、4項主張、3個群體單曲題材、67個來源姓名、31條已知canonical AKB人年topic連結；沒有新增人年列。選舉rank仍獨立於歌曲credit。',
  '- **預計差額收益：**現有2018人年可承接owner的姓名分別14／6／11。逐人按3／5／8及preferred 5／8目標重算後，minimum減17、preferred減26；2018預計降至94／221，全庫降至1350／2707。',
  '- **史實邊界：**第53張官方新聞把商品段落發售年份誤植為2017，本批只用其核標題和名單，使用官方唱片目錄核2018-09-19；54th名單以ORICON及官方MV署名交叉核對。專任安排用「活動暫停」而非「畢業」。',
  '- **實際驗證：**'+pending,
  '- **下一入口：**套用缺口收益後priority census預計改排2016（minimum欠111）；驗證後重排並立刻比較該年最多三個高確定性source family。',
  '- [H777 QA](docs/qa/h777-report.md) · [研究稿](docs/research/akb-2018-three-single-rosters-h777.md) · [audit]('+auditPath+') · [overlay]('+overlayPath+') · [census]('+censusPath+')',
].join('\n');
for(const file of ['README.md','RESEARCH_REPORT.md','PROGRESS.md'])writeText(file,replaceBlock(fs.readFileSync(path.join(root,file),'utf8'),'H777-STATUS',status));
writeText('docs/qa/h777-report.md',status+'\n');
const research=[
  '# H777｜2018年「Teacher Teacher」「センチメンタルトレイン」「NO WAY MAN」作品名單',
  '',
  '## 基線與封頂',
  '',
  'H776的known lower bound為1,332列；全庫minimum／preferred欠1,367／2,733，2018欠111／247；完整分母unknown。只選三個當年主線單曲family，依現有2018人年表核連結，不從其他姊妹團名單補造AKB在籍年。',
  '',
  '## 三個來源family',
  '',
  '1. **52nd「Teacher Teacher」**：2018-03-19透過SHOWROOM公布28人選拔；同年發售日為5月30日。同期報道稱這是首次直播公布單曲選拔，Team 8東京代表小栗有以首次單曲Center。官方STU頁列完整28人及投票序號卡商品資訊。玩家可以直播、同學／同事轉述、日後回看，也可以錯過；不買CD仍可繼續故事。',
  '2. **53rd「センチメンタルトレイン」**：AKB48官方頁把第10回世界選拔總選舉上位16名列為表題曲成員，並記錄2018-07-07電視初披露。該頁一段商品文字誤寫2017年9月19日；官方唱片目錄確認正確發售日為2018-09-19。這批只新增後續單曲credit，不重複已有的投票結果／排名topic。松井珠理奈未參與早期影像與公開表演的題材已在既有H系列event中建檔，這裡不把名單credit寫成全員出席。',
  '3. **54th「NO WAY MAN」**：2018-09-24公布23人選拔，由宮脇咲良Center，本田仁美、下尾みう與菅原茉椰初選拔；官方唱片目錄記2018-11-28發售。Team 8官方記事另核岡部麟（茨城県）、本田仁美（栃木県）、小栗有以（東京都）、下尾みう（山口県）、倉野尾成美（熊本県）五名縣代表。ORICON與官方MV說明交叉核對23人名單。三名IZ*ONE專任公告屬活動暫停安排，不是畢業，也不是對玩家的私人承諾。',
  '',
  '## 玩家遭遇草稿（research-only）',
  '',
  '新飯可能先從SHOWROOM直播或中心新聞認識小栗有以；輪班者可能只在翌日休息時間看到摘要；家庭限制或有限收入者可只看公開新聞。獎勵是連到新歌曲與後續成員，而非消費。',
  '',
  '追過總選舉的玩家可把16位ranker跟發售歌單連起來；新飯可以只記得歌名，日後才明白「センチメンタルトレイン」由哪些人唱。看到早期空位或未完成影像可形成玩家自身疑問；不把全體粉絲反應寫成一致。',
  '',
  '「NO WAY MAN」由幕張握手會現場公告後，消息可經新聞或社群抵達各縣與海外玩家。五個Team 8代表縣可以變成地方線索；三名成員將專任IZ*ONE的安排可導向追蹤、稍後再看、留在劇場或不跟進等分支。事件不要求購買、出席或跨國行程。',
  '',
  '上述只有研究資料與故事草稿，尚未接runtime；沒有實作收入、假期、地域觸發、粉絲度、選項回響或延後事件。',
  '',
  '## 來源及差額',
  '',
  '三份名單共67個來源姓名；現有canonical identity且有2018 member-year row者為31條：Teacher Teacher 14、センチメンタルトレイン6、NO WAY MAN 11。沒有新增member-year record。根據逐列既有topic count，minimum實減17、preferred實減26；2018降至94／221，全庫降至1,350／2,707；known rows仍1,332，完整分母與整體完成率仍null。',
  '',
  '## Sources',
  '',
  '- AKB15-S2335: [STU48官方Teacher Teacher商品及28人選拔名單](https://sp.stu48.com/news/detail/1705)',
  '- AKB15-S2336: [日刊スポーツSHOWROOM公布報導](https://www.nikkansports.com/entertainment/akb48/news/201803190000797.html)',
  '- AKB15-S2337: [AKB48官方53rd公告與選舉歌唱名單](https://www.akb48.co.jp/news/detailpage/25556031)；頁面2017發售年份誤植不採用。',
  '- AKB15-S2338: [ORICON同期NO WAY MAN 23人選拔報導](https://www.oricon.co.jp/news/2120184/full/)',
  '- AKB15-S2339: [AKB48 Team 8官方縣代表及首次選拔公告](https://www.akb48team8.jp/news/list/20180925-465967160265660.php)',
  '- AKB15-S2340: [AKB48官方NO WAY MAN MV及23人署名](https://www.youtube.com/watch?v=yMb0BLDlOwo)',
  '- AKB15-S2178: [AKB48官方唱片目錄](https://www.akb48.co.jp/about/discography/?category=1)',
  '',
  'Artifacts: '+overlayPath+'; '+censusPath+'; '+auditPath+'.',
].join('\n');
writeText('docs/research/akb-2018-three-single-rosters-h777.md',research+'\n');
const sourceDoc=['# H777 來源增補｜2018三張主線單曲選拔', '', '- AKB15-S2335／S2336｜Teacher Teacher官方全28名名單與SHOWROOM首次直播發表。', '- AKB15-S2337｜官方センチメンタルトレイン上位16人名單；發售年份段落誤植，日期改用官方目錄核。', '- AKB15-S2338／S2339／S2340｜NO WAY MAN 23人選拔及專任安排、Team 8五個縣代表與官方MV署名。', '- 重用AKB15-S2178核三張官方發售日；不複製2018世界選拔總選舉rank topic。', '- 本批6筆來源、4項主張；研究內容尚未接入runtime。'].join('\n');
writeText('SOURCE_INVENTORY.md',replaceBlock(fs.readFileSync(path.join(root,'SOURCE_INVENTORY.md'),'utf8'),'H777-SOURCES',sourceDoc));
const taskBlock=['# 最新任務 H777｜2018年三張主線單曲作品名單', '', '- [x] 以2018 priority census為入口，封頂比較三個必納主線單曲family。', '- [x] 直讀Teacher Teacher官方28名名單及同期SHOWROOM公布報道；直讀53rd官方16人名單並將發售年份筆誤分開處理；直讀NO WAY MAN ORICON報道、Team 8官方縣代表記事及官方MV署名。', '- [x] 保留67個來源姓名，只給現有canonical 2018人年列31個topic links；不新增member-year rows。', '- [x] 逐列重算缺口：minimum/preferred實減17/26；總選rank、已知姊妹團與活動休止資料不硬合併。', '- [x] 更新census、驗收矩陣、內容budget、source inventory、研究稿、progress及交接；runtime/save/replay維持凍結。', '- [ ] 執行唯一允許的R15研究驗證器，逐項與H776比較並封存結果。', '- [ ] 驗證後直接按priority census進入下一年，預計2016。'].join('\n');
writeText('TASKS.md',replaceBlock(fs.readFileSync(path.join(root,'TASKS.md'),'utf8'),'H776-TASKS',taskBlock).replaceAll('H776-TASKS','H777-TASKS'));
summary.latest_research_batch='H777';write('output/r15-summary.json',summary);
const handoff=['# 最新交接 H777｜2018年三張單曲作品名單','',
  '- Baseline H776: 1,332 known member-year rows; global minimum 1,367 / preferred 2,733; full denominator null. 2018 minimum 111 / preferred 247.',
  '- Selected three primary roster families: 52nd「Teacher Teacher」(28 names), 53rd「センチメンタルトレイン」(election-selected top sixteen), 54th「NO WAY MAN」(23 names). Six source records, four claims, 67 source names and 31 existing canonical AKB 2018 member-year links; zero new year rows.',
  '- H777 measured delta: minimum -17 / preferred -26; global 1,350 / 2,707; 2018 94 / 221; denominator unknown. H775 election-rank topic remains separate.',
  '- Important caveat: official 53rd notice has a 2017 release-year typo; use the 2018-09-19 official catalogue date. Three IZ*ONE dedicated periods are activity pauses, not graduations.',
  '- Research only; runtime moments 0; playable events 0; save/replay/schema/engine/RNG/member roster unchanged.',
  '- Allowed validation command: node scripts/validate-r15-research.mjs. Compare against output/h776/r15-current-after-h776.json; do not run build, gameplay, browser, unit, save/load or replay tests.',
  '- Next measured priority after rebase: '+nextYear+' minimum '+nextBucket.minimum.slots+'. Artifacts: '+overlayPath+'; '+censusPath+'; '+auditPath+'; docs/qa/h777-report.md; docs/research/akb-2018-three-single-rosters-h777.md.'].join('\n');
for(const [file,oldMarker,newMarker] of [['CODEX_HANDOFF.md','H776-CODEX','H777-CODEX'],['DEBUG_HANDOFF.md','H776-DEBUG','H777-DEBUG']])writeText(file,replaceBlock(fs.readFileSync(path.join(root,file),'utf8'),oldMarker,handoff).replaceAll(oldMarker,newMarker));
console.log(JSON.stringify({status:'composed_research_only_pending_validator',baseline:{known_rows:1332,global_minimum:1367,global_preferred:2733,year2018_minimum:111,year2018_preferred:247},added:{sources:6,claims:4,group_events:3,source_roster_names:67,member_event_owner_links:31,member_year_rows:0},reductions,next:{year:nextYear,minimum_slots:nextBucket.minimum.slots},prewrite:backupRoot+'/manifest.json'},null,2));
