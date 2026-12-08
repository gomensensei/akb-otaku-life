import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const memberId = 'akb-person:f9f105bde854';
const note = 'H241: the exploratory 2007-06-26 last_enrolled value is preserved as original text only; the canonical boundary is null. The official current retrospective Chronicle records the Team A 4th Stage finale and Hoshino Michiru graduation on 2007-06-29. This is retained as a dated graduation event, not proof of a final activity date or continuous interval; 2007 is not added as a verified member-year.';

const stagedPath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const staged = read(stagedPath);
const stagedMember = staged.find((row) => row.id === memberId);
if (!stagedMember) throw new Error('Hoshino canonical row not found in staged-members.');
if (stagedMember.last_enrolled_at !== '2007-06-26' && stagedMember.last_enrolled_at !== null) throw new Error(`Unexpected staged last_enrolled_at: ${stagedMember.last_enrolled_at}`);
stagedMember.last_enrolled_original ??= '2007年6月26日';
stagedMember.last_enrolled_at = null;
stagedMember.departure_type = 'graduated';
stagedMember.source_ids = [...new Set([...(stagedMember.source_ids ?? []), 'AKB15-S01'])];
if (!stagedMember.verification_status.includes('H241:')) stagedMember.verification_status += `; ${note}`;
write(stagedPath, staged);

const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const coverage = read(coveragePath);
const member = coverage.members.find((row) => row.id === memberId);
if (!member) throw new Error('Hoshino canonical row not found in member-year-coverage.');
if (member.last_enrolled_at !== '2007-06-26' && member.last_enrolled_at !== null) throw new Error(`Unexpected coverage last_enrolled_at: ${member.last_enrolled_at}`);
delete member.last_enrolled_original;
member.last_enrolled_at = null;
member.source_ids = [...new Set([...(member.source_ids ?? []), 'AKB15-S01'])];
if (!member.roster_source_status.includes('H241:')) member.roster_source_status += `; ${note}`;
const path = member.cohort_memberships.find((row) => row.cohort_label === '1期');
if (!path) throw new Error('Hoshino 1期 path not found.');
path.last_enrolled_at = null;
path.source_ids = [...new Set([...(path.source_ids ?? []), 'AKB15-S01'])];
path.verification_status = [...new Set([...(path.verification_status ?? []), note])];
const coverageDeparture = member.member_event_candidates.find((row) => row.id === 'akb15-member-departure-89c3ca85fb');
if (!coverageDeparture) throw new Error('Hoshino departure candidate missing from member-year coverage.');
coverageDeparture.source_ids = ['AKB15-S01'];
coverageDeparture.verification_status = 'official_retrospective_graduation_event_date; exact_final_activity_or_continuous_membership_boundary_not_independently_verified';
write(coveragePath, coverage);

const milestonesPath = 'data/research/2026-10-25-akb-milestones/member-events.json';
const memberEvents = read(milestonesPath);
const departure = memberEvents.find((row) => row.id === 'akb15-member-departure-89c3ca85fb');
if (!departure || departure.member_id !== memberId || departure.event_date !== '2007-06-29') throw new Error('Expected Hoshino dated graduation candidate is missing or changed.');
departure.source_ids = ['AKB15-S01'];
departure.verification_status = 'official_retrospective_graduation_event_date; exact_final_activity_or_continuous_membership_boundary_not_independently_verified';
departure.scope_note = 'AKB48 official current retrospective Chronicle records the 2007-06-29 Team A 4th Stage finale and says 星野みちる graduated from AKB48. This is a dated graduation event only; original notice timing, exact final member activity and continuous membership boundary are not independently established. The exploratory 2007-06-26 field remains preserved as unverified original text, not a canonical boundary. No player attendance or private reaction is inferred.';
write(milestonesPath, memberEvents);

const reviewPath = 'data/research/2026-10-25-akb-milestones/roster-review.json';
const review = read(reviewPath);
function visit(value) {
  if (Array.isArray(value)) { for (const item of value) visit(item); return; }
  if (!value || typeof value !== 'object') return;
  if (value.name_ja === '星野みちる' && typeof value.finding === 'string' && value.finding.includes('2007-06-26')) {
    value.finding = 'exploratory secondary last_enrolled field contains 2007-06-26, while AKB48 official retrospective Chronicle records the Team A 4th Stage finale and 星野みちる graduation on 2007-06-29; the two dates have different evidence status and neither proves the exact final member activity by itself';
    value.action = 'set canonical last_enrolled_at to null and preserve 2007年6月26日 in last_enrolled_original; retain 2007-06-29 only as a source-linked official graduation event date; do not infer exact final activity, a continuous interval, or 2007 member-year without additional interval evidence';
    return;
  }
  for (const child of Object.values(value)) visit(child);
}
visit(review);
if (!JSON.stringify(review).includes('last_enrolled_original')) throw new Error('Hoshino discrepancy review could not be updated.');
write(reviewPath, review);

const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const sources = read(sourcePath);
const chronicle = sources.find((row) => row.id === 'AKB15-S01');
if (!chronicle || chronicle.url !== 'https://www.akb48.co.jp/about/chronicle/') throw new Error('Official AKB48 Chronicle source row missing.');
const observation = 'H241 directly reopened the current retrospective timeline on 2026-11-06: the 2007-06-29 entry records the final day of Team A 4th Stage 「ただいま恋愛中」 and says 星野みちる graduated from AKB48. This supports the dated graduation event only; exact final member activity, original notice timing, and a continuous membership interval are not independently established.';
if (!chronicle.observed_via.includes('H241 directly reopened')) chronicle.observed_via += ` ${observation}`;
write(sourcePath, sources);

const timelinePath = 'docs/research/akb-2005-2008-timeline.md';
let timeline = readFileSync(resolve(root, timelinePath), 'utf8');
const oldTimeline = '星野みちる的次級資料候選日為2007-06-26，官方年表列2007-06-29；矩陣保留差異，使用官方事件日作為離隊事件候選，完整在籍區間仍未核實。';
const newTimeline = '探索名冊舊欄位將星野みちる `last_enrolled_at` 記作 2007-06-26，原字串保留審核但未證明是有效截止日，因此共用主表的標準欄位已降為null。AKB官方現行Chronicle於2007-06-29同列Team A 4th Stage千秋樂與她畢業；這只作有來源的畢業事件日期，不推定最後一次活動、正式在籍邊界、連續期間或2007人年。';
if (timeline.includes(oldTimeline)) timeline = timeline.replace(oldTimeline, newTimeline);
else if (!timeline.includes(newTimeline)) throw new Error('Expected Hoshino sentence was not found in early timeline.');
writeFileSync(resolve(root, timelinePath), timeline, 'utf8');

const reportPath = 'docs/research/akb-2007-hoshino-michiru-departure-date-h241.md';
writeFileSync(resolve(root, reportPath), `# H241 — 星野みちる 2007年畢業日期與在籍邊界分離\n\n日期：2026-11-06  \n範圍：早期成員日期索引資料校正；research-only\n\n## 已核證據\n\nAKB48官方現行回顧年表在2007年6月29日一列中，同時記載Team A 4th Stage「ただいま恋愛中」千秋樂，以及「星野みちるがAKB48を卒業」。來源為既有官方Chronicle記錄 AKB15-S01；本次直接重開確認，頁面沒有提供原公告時間或精確的最後一次成員活動細節。\n\n共用名冊先前的探索性次級資料欄位把 \`last_enrolled_at\` 記成 \`2007-06-26\`，但該日期的欄位級來源與語義沒有得到核實。它不能凌駕官方回顧，也不應被當成已證明的在籍截止日。\n\n## 校正\n\n- \`staged-members.json\` 與 \`member-year-coverage.json\` 的標準 \`last_enrolled_at\` 改為 \`null\`；舊字串 \`2007年6月26日\` 留在staged row及roster review的原文審核資料內。\n- 既有日期候選保留 \`2007-06-29\`，來源縮至直接支持該日期的 AKB15-S01；它明確標作官方回顧中的畢業事件日期。\n- 未推定最後一次演出／活動、合約有效截止、連續在籍期間或2007人年。星野みちる現有的2006單日／年度證據不變。\n- 無新增身份、來源、主張、團體事件、成員事件候選或已核人年；有值的 \`last_enrolled_at\` 欄位預期減一。\n- 未更動遊戲runtime、存檔／replay或0.11凍結；本資料仍不可視為已接入玩法。\n\n## 產物\n\n- 對照：[AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)（本次直讀之2007-06-29項目）\n- 登記表：\`data/research/2026-10-25-member-chronology/member-roster-register.json\`\n- 來源差異審核：\`data/research/2026-10-25-akb-milestones/roster-review.json#roster-review:g1\`\n- 驗收：\`scripts/validate-r15-research.mjs\` 加入H241一致性檢查；本報告不聲稱build、遊戲、存檔/replay或瀏覽器驗收。\n`, 'utf8');

console.log(JSON.stringify({ batch: 'H241', canonical_member: memberId, canonical_last_enrolled_at: null, preserved_original: stagedMember.last_enrolled_original, official_graduation_event_date: departure.event_date, added_sources: 0, added_claims: 0, added_group_events: 0, added_member_events: 0, added_member_years: 0 }, null, 2));
