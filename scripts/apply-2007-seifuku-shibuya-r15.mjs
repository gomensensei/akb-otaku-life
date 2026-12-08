import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const upsert = (rows, additions) => {
  const map = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) map.set(row.id, row);
  return [...map.values()];
};

const dir = 'data/research/2026-10-25-akb-milestones';
const sources = [
  {
    id: 'AKB15-S321',
    title: 'Sony Music Discography: 「制服が邪魔をする」初回生産限定盤',
    url: 'https://www.sonymusic.co.jp/artist/Akb48/discography/buy/DFCL-1335',
    published_at: null,
    publication_date_status: 'catalog page carries release date 2007-01-31; page publication date unknown',
    retrieved_at: '2026-10-25',
    source_level: 'A_official_label_catalog',
    observed_via: 'Opened and read the official Sony Music product page. It lists 2007-01-31 release, identifies the product as a single, and describes the track as re-recorded by 14 selected members from Team A and Team K. The page does not enumerate those 14 names in the text captured here.',
    content_sensitivity: 'public_discography_metadata',
    claims: ['AKB15-C312'],
  },
  {
    id: 'AKB15-S322',
    title: 'ORICON同期報道：AKB48が秋葉原から渋谷に制服で登場',
    url: 'https://www.oricon.co.jp/news/41796/full/',
    published_at: '2007-02-01',
    publication_date_status: 'dated contemporary event report; page timestamp 2007-02-01 19:00',
    retrieved_at: '2026-10-25',
    source_level: 'B_contemporary_event_report',
    observed_via: 'Opened and read the contemporary ORICON report. It states that AKB48 held a street performance in Shibuya on the 2007-01-31 release day for 「制服が邪魔をする」, that 14 selected members performed the song, that the music video was shown on three large screens, and that the venue became unsettled during the guerrilla performance. It quotes 前田敦子 discussing her public excitement about performing in Shibuya because the video had been filmed there. The report does not name the other 13 performers or establish broad audience reach.',
    content_sensitivity: 'public_group_event_history',
    claims: ['AKB15-C312'],
  },
];

const claim = {
  id: 'AKB15-C312',
  claim: 'Sony Musicの公式商品頁はAKB48「制服が邪魔をする」を2007-01-31発売のシングルと記載し、Team A・Team K選抜14人による音源と説明する。ORICONの同期報道は同日の渋谷街頭パフォーマンス、3つの大型ビジョンでのMV放映、選抜14人の披露と会場の騒然を記録し、前田敦子の公開コメントを掲載する。他の出演者13人の個人名や全国的な認知度はこの報道からは確定しない。',
  source_ids: ['AKB15-S321', 'AKB15-S322'],
  event_date: '2007-01-31',
  known_since: '2007-02-01',
  date_precision: 'official product metadata gives release date; contemporary ORICON report published next day and records completed event',
  verification_status: 'verified_official_release_metadata_and_contemporary_report_of_completed_shibuya_street_performance',
  scope: '可作為東京生活圈的CD／街頭宣傳接觸題材；不能假定玩家到場、從全日本都看見MV、買到CD或因此入坑。前田公開發言是同期媒體引述，不推私人性格。',
};

const event = {
  id: 'akb-2007-seifuku-release-shibuya-street-performance',
  member_names_ja: ['前田敦子'],
  event_date: '2007-01-31',
  known_since: '2007-02-01',
  kind: 'second_major_single_release_and_shibuya_street_promotion',
  source_ids: ['AKB15-S321', 'AKB15-S322'],
  claim_ids: ['AKB15-C312'],
  verification_status: 'official_release_date_and_contemporary_completed_event_report_verified',
  actual_attendance: 'ORICON reports the 14-member selected lineup performed in Shibuya on release day and that the area became unsettled; the report does not list the 14 names or estimate attendance. No player presence is inferred.',
  scope_note: 'The official catalog identifies the release as a single and describes a Team A / Team K selected recording. The contemporary report quotes 前田敦子 by name; only her individual topic is added. No nationwide exposure or all-member reaction is inferred.',
  playability: 'research_only_not_runtime_verified',
  generation: 1,
  member_ids: ['akb-person:6df6b6046973'],
};

const memberEvent = {
  id: 'akb15-member-seifuku-release-shibuya-2007-前田敦子',
  generation: 1,
  cohort: '1期',
  member_id: 'akb-person:6df6b6046973',
  member_name_ja: '前田敦子',
  event_date: '2007-01-31',
  known_since: '2007-02-01',
  kind: 'named_member_public_comment_at_completed_single_release_promotion',
  topic_group: 'second_major_single_release_shibuya_street_promotion',
  related_event_id: event.id,
  source_ids: ['AKB15-S35', 'AKB15-S321', 'AKB15-S322'],
  claim_ids: ['AKB15-C312'],
  verification_status: 'verified_contemporary_named_public_comment_and_officially_verified_active_interval_for_2007',
  content_sensitivity: 'public_member_event_metadata; no private relationship inferred',
  member_year_counted: true,
  playability: 'research_only; no runtime choice or player participation implemented',
  date_precision: 'release and performance on 2007-01-31; report published 2007-02-01',
  scope_note: 'ORICON quotes 前田敦子 in a public report about the release-day Shibuya performance. Her stated excitement is a sourced public comment, not a player-directed reaction. The other 13 performers are not individually named in this report and are not added as personal topics.',
};

write(`${dir}/sources.json`, upsert(read(`${dir}/sources.json`), sources));
write(`${dir}/claims.json`, upsert(read(`${dir}/claims.json`), [claim]));
write(`${dir}/events.json`, upsert(read(`${dir}/events.json`), [event]));
write(`${dir}/member-events.json`, upsert(read(`${dir}/member-events.json`), [memberEvent]));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const acceptance = {
  id: 'H27',
  subject: '2007 second major single release and Shibuya street performance',
  year_range: '2007',
  claim_ids: ['AKB15-C312'],
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Sony Music官方商品頁核「制服が邪魔をする」為2007-01-31單曲發售；ORICON同期報道核同日渋谷街頭演出、三個大型螢幕播MV及14名選拔演出，並只具名引述前田敦子。報道未列其餘13人姓名、無人數估算，不能推成全國曝光或其他成員個人事件。玩家可因地域、媒體、學校／工作、預算而接觸或錯過；仍未接runtime或browser驗收。',
};
matrix.rows = upsert(matrix.rows, [acceptance]);
matrix.counts.checks = matrix.rows.length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified').length;
write(matrixPath, matrix);

console.log(JSON.stringify({ source_ids: sources.map((row) => row.id), claim: claim.id, group_event: event.id, member_candidate: memberEvent.id, member_year_counted: memberEvent.member_year_counted, acceptance: acceptance.id }, null, 2));
