import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const stagedPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const memberEvents = read(`${pack}/member-events.json`);
const groupEvents = read(`${pack}/events.json`);
const staged = read(stagedPath);
const h192 = memberEvents.filter((row) => row.id.startsWith('akb15-member-h192-'));
const main = groupEvents.find((row) => row.id === 'akb-2013-third-kouhaku-performance-2013-12-17');
const profile = staged.find((row) => row.name_ja === '中村麻里子');

if (h192.length !== 45 || !main || !profile || profile.membership_years_verified?.includes(2013)) {
  throw new Error(`H192 repair guard failed: ${JSON.stringify({ h192Rows: h192.length, mainEvent: Boolean(main), nakamuraProfile: Boolean(profile), nakamuraAlreadyHas2013: profile?.membership_years_verified?.includes(2013) })}`);
}

const nonAkb48YearOnlyNames = new Set(['朝長美桜', '木﨑ゆりあ', '矢倉楓子', '渋谷凪咲', '北川綾巴', '白間美瑠', '宮脇咲良']);
for (const row of h192) {
  if (nonAkb48YearOnlyNames.has(row.member_name_ja)) {
    row.member_year_counted = false;
    row.member_year_count_reason = 'H192 verifies this member’s named AKB48 Group performance, but the source does not establish AKB48 membership on this date; preserve the public-work row without counting an AKB48 member-year.';
  }
}

profile.membership_years_verified = [...new Set([...(profile.membership_years_verified ?? []), 2013])].sort((a, b) => a - b);
profile.membership_intervals_verified = [...(profile.membership_intervals_verified ?? []), {
  valid_from: null,
  valid_to: null,
  activity_presence_at: '2013-12-17',
  interval_type: 'date-specific named AKB48 Group red/white performance; no formal accession or continuous interval inferred',
  source_ids: ['AKB15-S1001'],
  verification_status: 'Billboard JAPAN contemporary setlist names AKB48 9th-generation member 中村麻里子 in「上からマリコ」; dated public work only, no formal membership interval inferred',
  scope: 'This source supports named public activity on 2013-12-17 only; it does not establish the exact join date, departure date, or continuous membership between other dated records.',
}];
profile.source_ids = [...new Set([...(profile.source_ids ?? []), 'AKB15-S1001'])];
profile.verification_status = `${profile.verification_status ?? ''}; H192 adds source-backed date-specific 2013-12-17 public performance only, with no continuous membership interval inferred`.replace(/^; /, '');

const nameOnlyPerformances = [
  ['2013_akb_3rd_kouhaku_naminori-kakigori', '田島芽瑠', '「波乗りかき氷」'],
  ['2013_akb_3rd_kouhaku_hashire-penguin', '吉田朱里', '「走れ! ペンギン」'],
  ['2013_akb_3rd_kouhaku_hashire-penguin', '松岡菜摘', '「走れ! ペンギン」'],
  ['2013_akb_3rd_kouhaku_hashire-penguin', '森保まどか', '「走れ! ペンギン」'],
  ['2013_akb_3rd_kouhaku_mujin-eki', '松井玲奈', '「無人駅」'],
  ['2013_akb_3rd_kouhaku_kimi-dake-ni-chu', '木本花音', '「君だけにChu!Chu!Chu!」'],
  ['2013_akb_3rd_kouhaku_kimi-dake-ni-chu', '薮下柊', '「君だけにChu!Chu!Chu!」'],
  ['2013_akb_3rd_kouhaku_yuuwaku-no-garter', '須田亜香里', '「誘惑のガーター」'],
  ['2013_akb_3rd_kouhaku_yoyaku-shita-christmas', '東李苑', '「予約したクリスマス」'],
  ['2013_akb_3rd_kouhaku_majisuka-rock-n-roll', '高柳明音', '「マジスカロックンロール」'],
  ['2013_akb_3rd_kouhaku_majisuka-rock-n-roll', '柴田阿弥', '「マジスカロックンロール」'],
];
const existingNames = new Set(h192.map((row) => row.member_name_ja));
for (const [, name] of nameOnlyPerformances) {
  if (existingNames.has(name)) throw new Error(`Name-only identity guard failed; ${name} already has an H192 row`);
}
const slug = (value) => ({
  '田島芽瑠': 'tajima-meru', '吉田朱里': 'yoshida-akari', '松岡菜摘': 'matsuoka-natsumi',
  '森保まどか': 'moriyasu-madoka', '松井玲奈': 'matsui-rena', '木本花音': 'kimoto-kanon',
  '薮下柊': 'yabushita-shu', '須田亜香里': 'suda-akari', '東李苑': 'azuma-rion',
  '高柳明音': 'takayanagi-akane', '柴田阿弥': 'shibata-aya',
}[value]);
const rowsToAdd = nameOnlyPerformances.map(([topic_group, member_name_ja, song]) => ({
  id: `akb15-member-h192-name-only-${slug(member_name_ja)}`,
  generation: null,
  cohort: null,
  member_id: null,
  member_name_ja,
  event_date: '2013-12-17',
  known_since: '2013-12-18T12:10:00+09:00',
  kind: 'member_named_in_contemporaneous_red_white_setlist_unresolved_identity',
  topic_group,
  related_event_id: main.id,
  source_ids: ['AKB15-S1001'],
  claim_ids: ['AKB15-C1008'],
  verification_status: `Billboard JAPAN’s contemporaneous setlist names ${member_name_ja} performing ${song}; the public work is sourced, but this row is name-only because no canonical member identity is resolved in the current chronology ledger.`,
  content_sensitivity: 'public group performance; no private relationship inferred',
  member_year_counted: false,
  member_year_count_reason: 'Name-only identity; no canonical member ID or AKB48 membership year is inferred.',
  research_target_tier: 'Name-only sourced event candidate; do not count or expand to a life story until the identity is resolved.',
  participation_role: `${member_name_ja} is named as a performer in ${song} for the white team.`,
  playability: 'research_only; retain the attributed public setlist detail without inventing a canonical identity, player access, reaction or member-player relationship.',
  date_precision: 'Billboard JAPAN published the named performance report on 2013-12-18 at 12:10 JST; the precise performance time is not sourced.',
  scope_note: 'This row records only the named song-level stage credit. The unresolved identity is not a verified absence, and no complete event cast is inferred.',
}));
memberEvents.push(...rowsToAdd);

const allH192Rows = memberEvents.filter((row) => row.id.startsWith('akb15-member-h192-'));
main.member_names_ja = [...new Set(allH192Rows.map((row) => row.member_name_ja))];
main.member_ids = [...new Set(allH192Rows.map((row) => row.member_id).filter(Boolean))];
main.actual_attendance = 'MANTAN reports 172 performers while Billboard Japan reports 129 members. This batch preserves the discrepancy and records 53 individually named AKB48 Group performers in the Billboard setlist: 42 names linked to existing or provisional IDs and 11 name-only identity candidates. This is not a complete roster or a resolved attendance total.';

write(`${pack}/member-events.json`, memberEvents);
write(`${pack}/events.json`, groupEvents);
write(stagedPath, staged);
console.log(JSON.stringify({
  h192_rows_before: h192.length,
  name_only_rows_added: rowsToAdd.length,
  h192_rows_after: allH192Rows.length,
  source_named_performer_names: main.member_names_ja.length,
  linked_member_ids: main.member_ids.length,
  non_akb48_membership_year_rows_uncounted: allH192Rows.filter((row) => nonAkb48YearOnlyNames.has(row.member_name_ja) && !row.member_year_counted).length,
  nakamura_2013_date_specific_year_added: profile.membership_years_verified.includes(2013),
}, null, 2));
