import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const chronology = 'data/research/2026-10-25-member-chronology';
const output = chronology + '/h919-2022-theater-17th-anniversary-as-run-crosswalk.json';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));

const groups = [
  { team: 'Team A', names: ['岩立沙穂','大竹ひとみ','岡田奈々','岡部麟','込山榛香','齋藤陽菜','清水麻璃亜','髙橋彩香','千葉恵里','中西智代梨','永野芹佳','福岡聖菜','本田仁美','馬嘉伶','道枝咲','向井地美音','武藤小麟','吉橋柚花'] },
  { team: 'Team K', names: ['市川愛美','上見天乃','大西桃香','小田えりな','小林蘭','下口ひなな','髙橋彩音','田口愛佳','服部有菜','濵咲友菜','武藤十夢','茂木忍','山内瑞葵','山根涼羽','山邊歩夢','湯本亜美'] },
  { team: 'Team B', names: ['石綿星南','稲垣香織','大盛真歩','小栗有以','柏木由紀','坂口渚沙','篠崎彩奈','鈴木くるみ','徳永羚海','永野恵','橋本陽菜','左伴彩佳','平野ひかる','藤園麗','山田杏華'] },
  { team: 'Team 4', names: ['歌田初夏','大森美優','岡田梨奈','川原美咲','倉野尾成美','黒須遥香','佐々木優佳里','佐藤妃星','下尾みう','高岡薫','多田京加','谷口めぐ','長友彩海','村山彩希','吉川七瀬','吉田華恋'] },
  { team: '17期研究生', names: ['太田有紀','小濱心音','佐藤綺星','橋本恵理子','畠山希美','平田侑希','布袋百椛','正鋳真優','水島美結','山﨑空'] },
];
const names = groups.flatMap((group) => group.names);
if (names.length !== 75 || new Set(names).size !== 75) throw new Error('Expected a unique 75-person as-run roster.');

const coverage = read(chronology + '/member-year-coverage.json');
const identities = read(chronology + '/identity-resolutions.json');
const tiers = read('data/research/2026-10-25-akb-milestones/member-priority-tiers.json');
const yearRows = new Set(coverage.member_years.filter((row) => row.year === 2022).map((row) => row.member_id + '@2022'));
const canonicalize = new Map((identities.resolutions || []).map((row) => [row.source_member_id, row.canonical_member_id]));
const canonicalId = (id) => canonicalize.get(id) || id;
const membersByName = new Map();
for (const member of coverage.members) {
  const list = membersByName.get(member.name_ja) || [];
  list.push(member);
  membersByName.set(member.name_ja, list);
}
const historicalKami8 = new Set(tiers.historical_kami8.member_names_ja);
const floorFor = (name, cohort) => historicalKami8.has(name) ? 8 : /^([1-7])期$|^1\.5期$/.test(cohort || '') ? 5 : 3;

const missing = names.filter((name) => !membersByName.has(name));
const ambiguous = names.filter((name) => (membersByName.get(name) || []).length !== 1);
if (missing.length || ambiguous.length) throw new Error('Roster identities unresolved: ' + JSON.stringify({ missing, ambiguous }));

const source = {
  id: 'H919-S01',
  url: 'https://news.kingrecords.co.jp/2022/12/8933/',
  publisher: 'KING RECORDS TODAY',
  published_at: '2022-12-09',
  title: 'AKB48劇場17周年特別記念公演レポート',
  language: 'ja',
  source_type: 'contemporaneous_label_live_report',
  accessed_at: '2026-12-01',
  role: 'Confirms the event was held on 2022-12-08 and gives a 75-person as-run team/17th-generation cast breakdown.',
};
const claim = {
  id: 'H919-C01',
  source_ids: [source.id],
  event_date: '2022-12-08',
  statement: 'The contemporaneous KING RECORDS TODAY report states that 75 current members gathered for the AKB48 Theater 17th anniversary performance and names them by team and generation; Team 8 performed 「47の素敵な街へ」 and 「10年桜」.',
  verification_status: 'source_linked_research_only',
  limits: ['The cited report is a contemporaneous label report, not a complete 2022 active-roster census.', 'Only the report’s 75-person as-run team/generation breakdown is mapped below.', 'Footnoted or pre-event roster names without a clear as-run role are not added as attendees.'],
};
const eventId = 'akb-2022-theater-17th-anniversary-as-run-roster';
const memberEvents = [];
const pointOnlyYearRows = [];
let sequence = 0;
for (const group of groups) {
  for (const name of group.names) {
    sequence += 1;
    const member = membersByName.get(name)[0];
    const memberId = canonicalId(member.id);
    const hasCanonicalYear = yearRows.has(memberId + '@2022');
    const eventRow = {
      id: 'h919-member-17th-anniversary-' + String(sequence).padStart(3, '0'),
      member_id: memberId,
      member_name_ja: name,
      event_date: '2022-12-08',
      kind: 'named_as_run_member_in_theater_17th_anniversary_report',
      member_year_counted: hasCanonicalYear,
      topic_group: 'akb48_2022_theater_17th_anniversary_as_run_performance',
      related_event_id: eventId,
      source_ids: [source.id],
      claim_ids: [claim.id],
      roster_group: group.team,
      coverage_treatment: hasCanonicalYear ? 'Add one distinct shared topic to the existing canonical 2022 member-year.' : 'Preserve as a dated point-only appearance; do not infer a continuous 2022 membership interval or add a canonical year row.',
    };
    memberEvents.push(eventRow);
    if (!hasCanonicalYear) {
      pointOnlyYearRows.push({
        member_id: memberId,
        year: 2022,
        name_ja: name,
        cohort_label: member.cohort_labels?.[0] || group.team,
        activity_presence_at: '2022-12-08',
        interval_type: 'named_as_run_performer_at_one_group_event; point_only',
        valid_from: null,
        valid_to: null,
        source_ids: [source.id],
        claim_ids: [claim.id],
        topic_id: 'akb48_2022_theater_17th_anniversary_as_run_performance',
        reference_floor: floorFor(name, member.cohort_labels?.[0] || group.team),
        known_shared_topics_from_this_sidecar: 1,
        canonical_member_year_created: false,
      });
    }
  }
}

const summary = {
  schema: 1,
  batch: 'H919',
  status: 'source_linked_point_roster_and_canonical_year_owner_overlay_research_only',
  event_date: '2022-12-08',
  canonical_ledgers_modified: false,
  source_records: [source],
  claim_records: [claim],
  central_event_records: [{
    id: eventId,
    event_date: '2022-12-08',
    kind: 'theater_17th_anniversary_performance_as_run',
    title_ja: 'AKB48劇場17周年特別記念公演',
    source_ids: [source.id],
    claim_ids: [claim.id],
    member_ids: memberEvents.map((row) => row.member_id),
    member_names_ja: names,
  }],
  member_events: memberEvents,
  point_only_member_year_rows: pointOnlyYearRows,
  roster_exceptions: {
    notes: 'The KING RECORDS report separately footnotes 御供茉白 and 奥原妃奈子 alongside the team lists without making their as-run role clear in that breakdown; these are not credited here. It explicitly marks 行天優莉奈 and 坂川陽香 as absent. The official pre-event scheduled list is not substituted for the as-run report.',
    not_credited_ambiguous: ['御供茉白','奥原妃奈子'],
    explicitly_absent: ['行天優莉奈','坂川陽香'],
  },
  counts: {
    as_run_named_members: memberEvents.length,
    current_canonical_2022_year_overlap: memberEvents.filter((row) => row.member_year_counted).length,
    point_only_owner_year_observations: pointOnlyYearRows.length,
    canonical_member_year_rows_added: 0,
    member_event_rows_to_overlay: memberEvents.length,
    new_topics_for_existing_2022_rows: memberEvents.filter((row) => row.member_year_counted).length,
  },
};

if (summary.counts.current_canonical_2022_year_overlap !== 10 || summary.counts.point_only_owner_year_observations !== 65) {
  throw new Error('Unexpected overlap with current 2022 rows: ' + JSON.stringify(summary.counts));
}
if (process.argv.includes('--verify-existing')) {
  const saved = read(output);
  if (JSON.stringify(saved) !== JSON.stringify(summary)) throw new Error('Saved H919 anniversary supplement differs from a fresh reconstruction.');
  console.log(JSON.stringify({ status: 'H919_anniversary_supplement_matches', as_run_members: 75, canonical_year_overlay: 10, point_only_owners: 65, canonical_year_rows_added: 0, output }, null, 2));
  process.exit(0);
}
if (!process.argv.includes('--write-once')) throw new Error('Use --write-once to create the H919 sidecar once, or --verify-existing for read-only verification.');
if (fs.existsSync(path.join(root, output))) throw new Error('Refusing to overwrite existing H919 sidecar: ' + output);
fs.mkdirSync(path.dirname(path.join(root, output)), { recursive: true });
fs.writeFileSync(path.join(root, output), JSON.stringify(summary, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ status: 'H919_anniversary_supplement_written_once', as_run_members: 75, canonical_year_overlay: 10, point_only_owners: 65, canonical_year_rows_added: 0, output }, null, 2));
