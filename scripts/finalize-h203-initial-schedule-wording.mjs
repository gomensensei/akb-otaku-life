import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(`${pack}/sources.json`);
const claims = readJson(`${pack}/claims.json`);
const events = readJson(`${pack}/events.json`);
const memberEvents = readJson(`${pack}/member-events.json`);
const source = sources.find((row) => row.id === 'AKB15-S1107');
const claim = claims.find((row) => row.id === 'AKB15-C1101');
const event = events.find((row) => row.id === 'akb-2015-takahashi-graduation-date-set-2015-11-23');
const member = memberEvents.find((row) => row.id === 'akb15-member-h203-7993382b2679');
if (sources.length !== 1121 || claims.length !== 1113 || events.length !== 925 || memberEvents.length !== 3478 ||
    !source || !claim || !event || !member || !claim.claim.includes('公布2016-03-26、27畢業演唱會及3月28日AKB48劇場畢業公演')) {
  throw new Error('H203 initial-schedule wording guard failed; no data was changed.');
}
source.title = '日刊スポーツ同期報道：高橋みなみ公布當時原定2016-03-28畢業安排';
source.observed_via = 'Reports the 2016-03-26/27 graduation concerts and 2016-03-28 theater graduation performance as the schedule announced at the 2015-11-23 Fukuoka handshake event. The 2016-01-01 official post later rescheduled the theater performance to 2016-04-08 (AKB15-S1121); the 2015 date is preserved as the original plan, not as the event that occurred.';
claim.claim = '日刊スポーツ報道指高橋みなみ於2015-11-23福岡握手活動公布當時安排：2016-03-26、27舉行畢業演唱會，3月28日舉行AKB48劇場畢業公演。這是原定日期；AKB48官方Blog於2016-01-01公告劇場公演改至4月8日，故3月28日不可當作實際最後公演日。同篇報道另稱團體的實質活動以2015年底為限，並預測年末電視出演；與報道同時列出的2016年3月行程存在文字張力，保留為媒體歸因，不自行調和。以上不證明玩家請假、購票或到場。';
claim.verification_status = 'contemporaneous_report_of_original_graduation_schedule_later_rescheduled_by_official_notice';
claim.module = 'Keep the original 2015 announcement in player knowledge history, then allow the official 2016 date change to arrive later.';
event.actual_attendance = 'The contemporaneous report places the announcement at the Fukuoka handshake event and gives 2016-03-26/27 concert dates plus 2016-03-28 as the planned theater graduation date. The official 2016-01-01 notice later rescheduled the theater performance to 2016-04-08; actual occurrence is separately supported by AKB15-S41.';
event.verification_status = 'source-backed original schedule announcement; later official reschedule and event occurrence are separately recorded';
event.scope_note = 'The 2015-11-23 report announces a plan, not the final performed date. The official 2016-01-01 post changes it to 2016-04-08; individual attendance is not inferred. The report’s separate phrase about substantive group activity ending in 2015 is attributed and not used to erase its own 2016 schedule.';
member.participation_role = 'Named in the 2015 contemporaneous report as part of the then-planned graduation schedule; the theater date was later changed by official notice, and no player attendance is inferred.';
member.scope_note = 'Shared source-backed topic with the 2016-01-01 schedule-change candidate. Preserve the original announcement and the later change as separate knowledge states; source naming proves neither player exposure nor attendance.';

for (const [path, value] of [[`${pack}/sources.json`, sources], [`${pack}/claims.json`, claims], [`${pack}/events.json`, events], [`${pack}/member-events.json`, memberEvents]]) writeJson(path, value);
console.log(JSON.stringify({ updated: ['AKB15-S1107', 'AKB15-C1101', event.id, member.id], chronology: ['2015-11-23 original plan', '2016-01-01 official reschedule', '2016-04-08 actual performance'] }, null, 2));
