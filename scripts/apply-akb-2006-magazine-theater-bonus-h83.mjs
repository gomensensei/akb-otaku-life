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

const dataDir = 'data/research/2026-10-25-akb-milestones';
const chronologyDir = 'data/research/2026-10-25-member-chronology';
const ids = {
  sony: 'AKB15-S315',
  blog: 'AKB15-S523',
  claim: 'AKB15-C508',
  event: 'akb-2006-uptoboy-vol177-theater-exclusive-photo-bonus',
};
const names = ['小嶋陽菜', '篠田麻里子', '秋元才加', '大島優子', '小野恵令奈', '野呂佳代', '宮澤佐江'];
const source = {
  id: ids.blog,
  title: 'AKB48 Official Blog：特典付「Up to boy」最新号発売のお知らせ',
  url: 'https://ameblo.jp/akihabara48/entry-10018663513.html',
  published_at: null,
  publication_date_status: 'The fetched article body states the Oct. 23 issue release and Oct. 24 theater sale, but the page publication timestamp was not exposed in this retrieval; do not infer an announcement/knowledge date.',
  retrieved_at: '2026-10-26',
  source_level: 'A_official_group_blog_notice_for_magazine_and_theater_bonus',
  observed_via: 'Directly opened AKB48 Official Blog article. It states that UP to boy Vol.177 would be released nationwide in bookstores on Oct. 23 for ¥980, with AKB48 color gravure and a making DVD; theater sales begin Oct. 24 at 17:00 and include one 2L print from unused gravure cuts. It lists nine choices: 小嶋陽菜, 篠田麻里子, their two-shot, 秋元才加, 大島優子, 小野恵令奈, 野呂佳代, 宮澤佐江, and a five-shot of 秋元・大島・小野・野呂・宮澤. Prints are limited; buyer quantity depends on whether a line has formed. The notice gives no sales-completion record, remaining-stock history, ticket/admission rule, or player access evidence.',
  content_sensitivity: 'public_professional_media_metadata; no image copied and no private member-player relation inferred',
  claims: [ids.claim],
};
const claim = {
  id: ids.claim,
  claim: 'AKB48公式ブログ「特典付『Up to boy』最新号発売のお知らせ」は、UP to boy 177号が2006-10-23に全国書店で発売予定、価格980円、AKB48カラー特写グラビアとメイキングDVD掲載と案内する。AKB48劇場での販売は10-24 17:00開始予定で、劇場限定特典はグラビア未使用カットの2Lプリント写真1枚、全9種類から番号で選び、在庫限りと説明する。種類には小嶋陽菜、篠田麻里子、2人写、秋元才加、大島優子、小野恵令奈、野呂佳代、宮澤佐江、および秋元・大島・小野・野呂・宮澤の5人写がある。列の有無で購入上限も異なる。記事の公開時刻、実売状況、各特典の在庫推移、入場券の要否および個々の読者の入手可能性はこの資料だけでは確定しない。',
  source_ids: [ids.blog, ids.sony],
  event_date: '2006-10-23/2006-10-24',
  known_since: null,
  date_precision: 'Official notice states the magazine release date and theater-sale start time; article publication timestamp and actual sales are unknown.',
  verification_status: 'official_group_blog_lists_release_and_nine_theater_photo_options; article_publication_time_and_sales_completion_unknown',
  scope: 'Count one shared media/retail topic per individually named member, not one topic per photo variant. Group-photo options duplicate named members and do not add extra topic counts. Do not infer member personality, reader attendance, product availability at a particular later time, or a ticket rule.',
};
const event = {
  id: ids.event,
  generation: null,
  member_ids: [],
  member_names_ja: names,
  event_date: '2006-10-23/2006-10-24',
  known_since: null,
  kind: 'magazine_release_and_theater_exclusive_photo_bonus_offer',
  source_ids: [ids.blog, ids.sony],
  claim_ids: [ids.claim],
  verification_status: 'official_blog_notice_documents_magazine_release_and_limited_nine_choice_theater_bonus; notice_timestamp_and_sales_outcome_unknown',
  actual_attendance: 'The notice describes a retail offer only. There is no evidence here that a player or any named reader bought or attended, that stock remained at a later time, or that a performance ticket was required or unnecessary.',
  scope_note: 'The notice names seven individuals across nine print choices; the two-shot and five-shot choices repeat those people. Nationwide bookstore release and next-day 17:00 theater sale are distinct access routes. Preserve the conditional quantity limits and limited-stock note; the sales announcement time and actual stock are unknown.',
  playability: 'research_only; may inform an optional bookstore discovery or a time-and-travel constrained theater retail choice, but is not a runtime event and does not guarantee any item, encounter or fan conversion',
};

const staged = read(`${chronologyDir}/staged-members.json`);
const discoveries = read(`${dataDir}/member-discoveries.json`);
const people = [...staged, ...discoveries];
const byName = new Map(people.map((person) => [person.name_ja, person]));
const generationOf = (person) => Number(String(person.cohort).match(/^([\d.]+)期$/)?.[1] ?? 0);
const presence = {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2006-10-24',
  interval_type: 'date-specific public magazine/theater-retail media record; the official notice names this person among the offered photo options; no continuous membership interval inferred',
  source_ids: [ids.blog],
  verification_status: 'official_AKB48_blog_names_person_as_one_of_the_magazine_theater_bonus_photo_options; one-date public work/product record only',
  scope: 'This is a date-specific public media offer and not a statement about a private interaction, the actual photo-session date, or continuous membership dates.',
};
const mergePresence = (intervals, addition) => {
  const matching = intervals.filter((row) => row.activity_presence_at === addition.activity_presence_at);
  if (!matching.length) return [...intervals, addition];
  const merged = {
    ...matching[0],
    source_ids: [...new Set([...matching.flatMap((row) => row.source_ids ?? []), ...addition.source_ids])],
    verification_status: [...new Set([...matching.map((row) => row.verification_status).filter(Boolean), addition.verification_status])].join('; '),
    scope: [...new Set([...matching.map((row) => row.scope).filter(Boolean), addition.scope])].join('; '),
  };
  return [...intervals.filter((row) => row.activity_presence_at !== addition.activity_presence_at), merged];
};
const candidates = names.map((name) => {
  const person = byName.get(name);
  if (!person) throw new Error(`Missing canonical/source-discovered member identity: ${name}`);
  const generation = generationOf(person);
  if (!generation) throw new Error(`No generation for ${name} (${person.cohort})`);
  const priority = (person.research_priority_groups ?? []).includes('historical_kami8');
  const suffix = person.id.split(':')[1];
  const row = {
    id: `akb15-member-2006-uptoboy-${suffix}`,
    generation,
    cohort: person.cohort,
    member_id: person.id,
    member_name_ja: name,
    event_date: '2006-10-24',
    known_since: null,
    kind: 'member_named_in_official_magazine_theater_bonus_notice',
    topic_group: 'uptoboy_vol177_theater_photo_bonus_2006-10-24',
    related_event_id: ids.event,
    source_ids: [ids.blog, ids.sony],
    claim_ids: [ids.claim],
    verification_status: 'official_AKB48_notice_lists_member_as_individual_photo_choice_or_in_the_named_group_photo; one_shared_media_topic; publication_timestamp_unknown',
    content_sensitivity: 'public_professional_media_metadata; no image copied and no private member-player relation inferred',
    member_year_counted: true,
    research_target_tier: priority ? 'historical_kami8_priority_8_topics' : generation >= 1 && generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
    playability: 'research_only; no runtime trigger, purchase, stock, travel, ticket or attendance behavior is implemented or verified',
    date_precision: 'Official notice states that theater sales start 2006-10-24 at 17:00; notice publication time is unknown. This is a date-specific public media record, not a continuous membership interval.',
    scope_note: 'One shared UP to boy Vol.177 release/theater-bonus topic for this named member-year. The nine choices include two- and five-person prints, so repeated appearances are not counted as separate topics. Do not infer actual purchase, availability, private fan response or member attitude.',
  };
  person.membership_intervals_verified = mergePresence(person.membership_intervals_verified ?? [], presence);
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2006])].sort((a, b) => a - b);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ids.blog])];
  person.verification_status = [...new Set([person.verification_status, 'H83 official notice provides date-specific 2006 public magazine/retail media presence; no continuous interval inferred'].filter(Boolean))].join('; ');
  for (const path of person.cohort_memberships ?? []) {
    if (path.cohort_label !== person.cohort) continue;
    path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2006])].sort((a, b) => a - b);
    path.membership_intervals_verified = mergePresence(path.membership_intervals_verified ?? [], presence);
    path.source_ids = [...new Set([...(path.source_ids ?? []), ids.blog])];
    path.verification_status = [...new Set([...(Array.isArray(path.verification_status) ? path.verification_status : path.verification_status ? [path.verification_status] : []), 'H83 date-specific official magazine/retail media presence; no continuous interval inferred'])];
  }
  return row;
});
event.member_ids = candidates.map((row) => row.member_id);

const sources = read(`${dataDir}/sources.json`);
const sony = sources.find((row) => row.id === ids.sony);
if (!sony) throw new Error('H83 requires official Sony Music media source S315.');
sony.claims = [...new Set([...(sony.claims ?? []), ids.claim])];
write(`${chronologyDir}/staged-members.json`, staged);
write(`${dataDir}/member-discoveries.json`, discoveries);
write(`${dataDir}/sources.json`, upsert(sources, [source]));
write(`${dataDir}/claims.json`, upsert(read(`${dataDir}/claims.json`), [claim]));
write(`${dataDir}/events.json`, upsert(read(`${dataDir}/events.json`), [event]));
write(`${dataDir}/member-events.json`, upsert(read(`${dataDir}/member-events.json`), candidates));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
matrix.rows = upsert(matrix.rows, [{
  id: 'H83',
  title: '2006 UP to boy Vol.177 release and limited theater photo choice',
  year_range: '2006',
  claim_ids: [ids.claim],
  research_status: 'The official AKB48 blog notice names seven people across nine UP to boy Vol.177 theater-only photo options and says bookstore release is Oct. 23, 2006; theater sales start Oct. 24 at 17:00. It states a ¥980 price, one 2L print per issue, limited stock and queue-dependent per-customer quantity. The notice publication timestamp and actual sales/stock are unknown. Seven one-date presence slices and one shared counted topic per named member-year are added; no continuous membership dates are inferred.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Represent the nationwide bookstore issue release and next-day theater retail option separately. Preserve the exact 17:00 time, nine options, named people, limited-stock note and queue-dependent quantity rule. Do not infer publication/knowledge time, actual purchase, stock at later hours, a theater-entry ticket requirement, member attitude, or player access. Count one shared topic per named member; duplicate two-shot/five-shot appearances do not add topics. Allow no-purchase, bookstore-only, missed-time and other-interest outcomes in any later design. Research-only.',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${ids.blog}`,
    `data/research/2026-10-25-akb-milestones/sources.json#${ids.sony}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${ids.claim}`,
    'docs/research/akb-2006-magazine-theater-photo-bonus.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only. This batch adds seven dated member topics from one official retail notice and no runtime choice or purchase system.',
}]);
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.id !== 'H19').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => ['full', 'fully_verified'].includes(row.runtime_status)).length;
write(matrixPath, matrix);

console.log(JSON.stringify({
  acceptance: 'H83',
  sources_added: [source.id],
  claims_added: 1,
  group_events_added: 1,
  member_event_candidates_added: candidates.length,
  counted_member_topics_added: candidates.filter((row) => row.member_year_counted).length,
  date_presence_slices_added: candidates.length,
  named_members: names,
  matrix: matrix.counts,
}, null, 2));
