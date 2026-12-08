import {circleAction,circleEntry,circleMenu,saveShared,startCircleTurn,type CircleBook} from './old-fan-friends';
import {hasOldFriends} from './journal-editions';
import {departureFor, hasPerspectives, perspectiveOptions, rememberRelation, takePerspective, type PerspectiveBook} from './fan-perspectives';
import {meetAtVenue} from './venue-neighbours';
import {recordEncounter} from './encounter-pages';
import {fanLens,fanPractices,pathWay} from './fan-crossings';
import {hasGeneration,hasCrossings} from './journal-editions';
import type { Choice, LogEntry, State } from './engine';
import { recordOrdinaryRecall } from './ordinary-years';
import { originFanPage } from './origin-years';
import { handshakeAccommodation } from './fan-relationships';
import { adjustAnnualVitals, formatLifeMoney } from './annual-life';
import { hash } from './random';
import { healthContextLine } from './everyday-health';
import { hasFanPaths } from './journal-editions';
import { AKB_MEMBERS, akbMember } from '../world/akb-members-v52';
import { AKB_MOMENTS, akbMoment } from '../world/akb-moments-v108';
import { FAN_HANDSHAKES, type FanHandshake } from '../world/fan-handshakes';
import { contactLine, hasFanScenes, lendLines, listener, makeLetter, mark, messageFor, missedAnswer, recordMotive, replyToLoan, returnDisc, type FanScenes, type SchoolLoan, type Unsent } from './fan-scenes';
export { ending as fanEndingMemory } from './fan-scenes';

type Page = 'home' | 'records' | 'members' | 'event' | 'recall' | 'circle';
type Keepsake = { title: string; date: string; kind: 'disc' | 'oshi' | 'show' | 'miss' | 'note'; used?: boolean; letter?: Unsent };
export type FanLife = {
  heat: number | null; page: Page; pageNumber: number; mode: 'pick' | 'add' | 'switch';
  main: string | null; others: string[]; copies: Record<string, number>; tickets: Record<string, number>;
  disc: string | null; event: string | null; reserved: string | null; requestedTickets?: number; finished: string[]; shiftEarnings?: number;
  recall: Keepsake[]; recalled?: {title: string; date: string}; last: Record<string, string>; nextMeet?: string; loan?: {disc: string; person: string; personId?: string; member?: string; school?: SchoolLoan}; story: string;
  scenes?: FanScenes;
  perspectives?: PerspectiveBook;
  circle?: CircleBook;
};
type FanState = State & {fanLife?: FanLife};
export type FanOption = {id: string; label: string; detail: string; blocked?: string};
export type FanDesk = {heat: number | null; summary: string; prompt: string; actions: FanOption[]};
const heatActivities=[
  {id:'fan-shortlist',label:'在手帳圈出想再聽的一句',hours:0.5,way:'listen',why:'這陣子，你只想聽完一小段。'},
  {id:'fan-curate',label:'跟人交換一張兩段式節目表',hours:1,way:'share',why:'聽熟了幾段，你想知道別人會怎樣排。'},
  {id:'fan-volunteer',label:'替歌迷自辦聚會編一張收尾更表',hours:2,way:'plan',why:'大家慣了找你幫忙，你想把散場後的時間也算進去。'},
] as const;
const heatActivity=(f:FanLife)=>heatActivities[(f.heat??0)<40?0:(f.heat??0)<70?1:2];
const unitPrice = 0.8;
const ym = (d: string) => d.slice(0, 7);
const monthNo = (d: string) => Number(d.slice(0, 4)) * 12 + Number(d.slice(5, 7));
const monthsSince = (a: string, b: string) => monthNo(b) - monthNo(a);
const year = (s: State) => Number(s.date.slice(0, 4)) - Number(s.origin.birthDate.slice(0, 4)) - Number(s.date.slice(5) < s.origin.birthDate.slice(5));
const rounded = (n: number) => Math.round(n * 100) / 100;
const openingStage = new Set(['前田敦子', '高橋みなみ', '小嶋陽菜', '峯岸みなみ', '板野友美']);
// First-generation public stage credits, independent of participation in any handshake lineup.
// https://www.akb48.co.jp/studio_recordings_collection/a1/index.php
const releases = AKB_MOMENTS.filter(m => m.kind === 'release' && !('playerOnly' in m && m.playerOnly) && /單曲|シングル|CD|唱片|桜の花びらたち/.test(m.title) && !/DVD|映像|公演盤/.test(m.title));

const reached = (s: FanState) => s.date >= '2005-12-08' && year(s) >= 6 &&
  !!(s.fan.aware || s.fan.active || s.akb?.memories.length || s.akb?.cds.length || s.fanLife);

export function fanHeat(s: FanState): number | null {
  return s.fanLife?.heat ?? (s.fan.active && reached(s) ? Math.max(15, Math.min(100, s.fan.interest)) : null);
}
function discTitle(id: string): string {
  const title = akbMoment(id)?.title ?? id;
  return title.match(/[「『《]([^」』》]+)[」』》]/)?.[1] ?? title;
}
function initial(s: FanState): FanLife {
  const copies: Record<string, number> = {};
  for (const id of s.akb?.cds ?? []) copies[discTitle(id)] = (copies[discTitle(id)] ?? 0) + 1;
  const memories = s.akb?.memories ?? [];
  return { heat: fanHeat(s), page: 'home', pageNumber: 0, mode: 'pick', main: null, others: [],
    copies, tickets: {}, disc: Object.keys(copies).at(-1) ?? null, event: null, reserved: null,
    finished: [], recall: memories.slice(-8).map(m => ({title: discTitle(m.id), date: m.observed, kind: 'note'})),
    last: {}, story: '' };
}
const stored = (s: FanState) => s.fanLife ?? (s.fanLife = initial(s));
export function pauseFanPlans(s: FanState): void {
  if (!s.fan.active) return;
  const f = stored(s);
  s.fan.active = false;
  f.last.pause = ym(s.date);
  if(hasPerspectives(s))f.last.pausedOn=s.date;
  heatChange(f,-10);
  if (f.reserved) pauseReservation(s,f);
  f.page = 'home';
}
function returningStory(f: FanLife): string {
  const heard = f.scenes?.lastHeard;
  if (heard) return '隔了一陣，你又找來《' + heard + '》。旋律在耳邊響起來，連上回在哪裏停下，也一起想起來了。';
  const owned = f.disc && f.copies[f.disc] > 0 ? f.disc : Object.keys(f.copies).reverse().find(title => f.copies[title] > 0);
  if (owned) return '手指沿着唱片架慢慢移過去，停在自己買下的《' + owned + '》。你重新按下播放，這次沒急着揀下一首。';
  if (f.loan) return '你忽然想起《' + f.loan.disc + '》還在' + f.loan.person + '手裡。你在手帳記下一句：「等還回來，一起聽吧。」';
  return '你又翻開手帳，看到當時留白的那一頁。今晚先把想聽甚麼記下來，慢慢再找自己的第一首歌。';
}
const clampHeat = (n: number) => Math.max(0, Math.min(100, n));
export function adjustExperienceHeat(s:State,amount:number):void {
  if(fanHeat(s)!==null)heatChange(stored(s),amount);
}
function heatChange(f: FanLife, n: number): void { if (f.heat !== null) f.heat = clampHeat(f.heat + n); }
function tell(s: FanState, f: FanLife, text: string, valence: LogEntry['valence'] = 'positive', date = s.date): void {
  f.story = text;
  s.log.push({id: date + ':fan:' + s.log.length, date, kind: 'choice', valence, text, causes: ['我的推し活'], sourceIds: []});
}
function remember(f: FanLife, m: Keepsake): void {
  if (!f.recall.some(k => k.title === m.title && k.kind === m.kind && k.date === m.date)) f.recall.push(m);
}
const eventById = (id: string | null) => FAN_HANDSHAKES.find(e => e.id === id);
const isOpen = (s: State, e: FanHandshake) => e.known <= s.date && e.sale <= s.date && s.date < (e.postponed?.notice ?? e.date);
function openEvents(s: State, f: FanLife) { return FAN_HANDSHAKES.filter(e => isOpen(s,e) && !f.finished.includes(e.id)); }
/** Settle a dated reservation with the money and leave actually available that day. */
export function fanCheckpoint(s: FanState, from: string, fullMonth: string): string | null {
  if (!s.annual) return null;
  const letters = hasFanScenes(s) ? s.fanLife?.recall.flatMap(m => m.letter?.folded ? [m.letter.opens] : []) ?? [] : [];
  if (!s.fan.active && !letters.length) return null;
  const booked = eventById(s.fanLife?.reserved ?? null);
  const dates = booked ? [booked.postponed?.notice ?? booked.date] :
    s.fan.active ? FAN_HANDSHAKES.filter(e => !s.fanLife?.finished.includes(e.id)).map(e => e.sale > e.known ? e.sale : e.known) : [];
  const main=s.fanLife?.main;
  const farewell=hasPerspectives(s) && s.fan.active && main?departureFor(main):undefined;
  return [...dates,...letters,...(farewell?[farewell.date]:[])].filter(d => from < d && d < fullMonth).sort()[0] ?? null;
}
export function fanInvitationDue(s: FanState, previousDate: string): boolean {
  if (hasFanScenes(s) && s.fanLife?.recall.some(m => m.letter && !m.used && previousDate < m.letter.opens && m.letter.opens <= s.date)) return true;
  const departure=hasPerspectives(s) && s.fan.active && s.fanLife?.main?departureFor(s.fanLife.main):undefined;
  if(departure && previousDate<departure.date && s.date>=departure.date)return true;
  if (!s.fan.active || !reached(s) || s.fanLife?.reserved) return false;
  return FAN_HANDSHAKES.some(e => isOpen(s,e) && (previousDate < e.known || previousDate < e.sale));
}
function pickedDisc(s: State, f: FanLife): string | null {
  if (f.disc) return f.disc;
  const latest = [...releases].reverse().find(m => m.available <= s.date && m.date <= s.date);
  return latest ? discTitle(latest.id) : null;
}
function memberPool(s: State): {id: string; name: string; from: string; known: boolean}[] {
  const known = new Set(s.akb?.memberFocus?.map(m => m.memberId));
  return AKB_MEMBERS.flatMap(m => {
    if ('identityStatus' in m && m.identityStatus === 'candidate') return [];
    const scopes = m.eventScopes?.filter(e => e.identityStatus === 'resolved' && e.evidenceFrom <= s.date);
    const evidence = [
      ...(scopes ?? []).map(e => e.evidenceFrom),
      ...(m.publiclyIntroduced && m.identityEvidenceFrom <= s.date && m.publiclyIntroduced <= s.date ? [m.identityEvidenceFrom] : []),
      ...(openingStage.has(m.nameJa) && s.date >= '2005-12-08' ? ['2005-12-08'] : []),
    ].sort().at(-1);
    return evidence ? [{id:m.id,name:m.nameJa,from:evidence,known:known.has(m.id)}] : [];
  }).sort((a,b) => Number(b.known) - Number(a.known) || b.from.localeCompare(a.from) || a.name.localeCompare(b.name,'ja'));
}
const nameOf = (id: string) => akbMember(id)?.nameJa ?? id;
const option = (id: string, label: string, detail = '', blocked?: string): FanOption => ({id,label,detail,...(blocked ? {blocked} : {})});
const back = () => option('fan-home','回到我的推し活');
const balance = (s: State, n: number) => formatLifeMoney(s,n);
const spendable = (s: State) => Math.max(0,s.savings - (year(s) >= 18 ? s.livingCost : 0));
function cannotBuy(s: State, cost: number, hours = 1): string | undefined {
  const funds = spendable(s);
  if (funds + 0.0001 < cost) return '先留起生活費，還差 ' + balance(s,cost - funds) + '。先聽歌，等手頭寬鬆些再買。';
  if (s.freeHours < hours) return '今天連一個空檔也擠不出來，下一個月再看。';
  return discBudgetBlock(s,cost);
}
export function discBudgetBlock(s:State,cost:number):string|undefined {
  const plan=s.annual?.fanEconomy;
  if(plan?.boundary==='budget' && (cost>unitPrice || plan.discBoughtMonth===ym(s.date)))
    return '你替自己定了每月一張碟的上限，普通盤和附券版合計。可等下個月，或回到推し活重訂預算。';
}
function charge(s: State, amount: number, hours = 0) {
  s.savings = rounded(s.savings - amount); s.freeHours -= hours;
}
function travel(s: State, e: FanHandshake) {
  const home = Number(s.residence.prefecture?.slice(3));
  const blocks = [[1],[2,3,4,5,6,7],[8,9,10,11,12,13,14],[15,16,17,18,19,20,21,22,23,24],[25,26,27,28,29,30],[31,32,33,34,35,36,37,38,39],[40,41,42,43,44,45,46,47]];
  const band = s.residence.country !== 'JP' ? 3 : home === e.prefecture ? 0 : blocks.some(b => b.includes(home) && b.includes(e.prefecture)) ? 1 : 2;
  return {cost:[0.8,2.4,14,52][band]!, hours:[4,6,14,30][band]!, leave:[0,0,1,3][band]!, band};
}
function tripBlock(s: State, e: FanHandshake): string | undefined {
  const t = travel(s,e);
  if (year(s) < 16 && (s.household?.support ?? s.origin.family.support) < 50 && t.band >= 2) return '家人抽不到時間陪我走這麼遠。把想說的話留起來，或等近一點的場。';
  const funds = spendable(s);
  if (funds + 0.0001 < t.cost) return '車程查好了，' + (t.band === 3 ? '來回機票和留宿' : '往返車費') + '要 ' + balance(s,t.cost) + '。預留下月生活費後，還差 ' + balance(s,t.cost - funds) + '。';
  if (s.freeHours < t.hours || (s.job && s.leave < t.leave)) {
    const detail = hasFanScenes(s) ? '手上有 ' + s.freeHours + ' 小時' + (s.job && t.leave ? '和 ' + s.leave + ' 日假' : '') + '。' : '';
    return '我算了去程，也算了回程。來回要 ' + t.hours + ' 小時' + (s.job && t.leave ? '和 ' + t.leave + ' 日空檔' : '') + '，目前排不開。' + detail;
  }
  if (s.energy < 24) return '站一會已經覺得累。先歇一個月，出發前再看自己的狀態。';
  if (hasFanScenes(s) && (s.annual?.health ?? 100) < 30) return s.annual?.fanHousehold?.mobility==='chair' ? '查過來回的路程，這幾天連轉車也吃力。你可以留下想說的話，等精神好一點再決定。' : '排隊要久站，這幾天身體連來回一程也吃力。先給自己一晚好好休息。';
}
function shiftOffer(s: State, f: FanLife): FanOption[] {
  if (year(s) < 18 || !s.job || s.employment?.arrangement !== 'standard') return [];
  const blocked = f.last.shift === ym(s.date) ? '這個月已多接了一更。先留時間歇息。' : s.freeHours < 5 ? '這更要五小時，這個月的空檔不夠。' : s.energy < 40 ? '今日走幾步已經累。先休息，等有力氣再接更。' : undefined;
  return [option('fan-shift','為下次旅費多接一更','5 小時 · 額外工資 ' + balance(s,shiftPay(s)) + ' · 少一晚休息',blocked)];
}
const shiftPay = (s: State) => rounded(Math.max(1.5,Math.min(8,s.income / 32)));
function memoryToUse(f: FanLife, date: string): Keepsake | undefined {
  if (f.recalled) {
    const selected = f.recall.find(m => !m.used && m.title === f.recalled!.title && m.date === f.recalled!.date);
    if (selected) return selected;
  }
  const due = f.recall.find(m => !m.used && m.letter && !m.letter.folded && m.letter.opens <= date);
  if (due) return due;
  // Value older callbacks first so frequently collected new records never starve yesterday's story.
  return f.recall.find(m => !m.used && !m.letter && monthsSince(m.date,date) >= 2);
}
function rememberMiss(s: State, f: FanLife, e: FanHandshake, reason: string | undefined, date: string): Keepsake {
  const memory: Keepsake = {title:e.place + '沒走成的那一站',date,kind:'miss'};
  if (hasFanScenes(s)) memory.letter = makeLetter(s,e,reason,f.main ? f.scenes?.motives?.[f.main]?.key : undefined);
  remember(f,memory);
  return memory;
}
function pauseReservation(s: State, f: FanLife): void {
  const booked = eventById(f.reserved);
  if (booked && hasFanScenes(s)) {
    rememberMiss(s,f,booked,tripBlock(s,booked) ?? '那個月決定先休息，把晚上的時間留給自己。',s.date);
    f.finished.push(booked.id);
  }
  f.reserved = null;
}
function membersPage(s: State, f: FanLife): FanOption[] {
  const pool = memberPool(s).filter(m => m.id !== f.main && (f.mode !== 'add' || !f.others.includes(m.id)));
  const lens=hasCrossings(s.version)?fanLens(s):undefined;
  if(lens && f.last.discovery!=='all'){
    const distance=(from:string)=>Math.abs(Number(from.slice(0,4))-Number(lens.date.slice(0,4)));
    pool.sort((a,b)=>lens.way==='plan'?b.from.localeCompare(a.from):lens.way==='share'?Number(b.known)-Number(a.known)||distance(a.from)-distance(b.from):distance(a.from)-distance(b.from));
  }
  const page = Math.min(f.pageNumber, Math.max(0,Math.ceil(pool.length / 6) - 1));
  const items = pool.slice(page * 6,page * 6 + 6).map(m => option('fan-member:' + m.id, m.name,
    hasPerspectives(s) && (departureFor(m.id)?.date??'9999')<=s.date ? '從當年的公開作品認識她' : m.known ? '之前在手帳圈過的名字' : m.from.slice(0,4) + ' 年公開作品中認識的名字'));
  if(lens)items.push(option('fan-discovery',f.last.discovery==='all'?'沿着自己的經歷找名字':'翻回全部名字的原來次序',lens.why));
  if (page > 0) items.push(option('fan-prev','上一頁'));
  if ((page + 1) * 6 < pool.length) items.push(option('fan-more','再看看其他名字'));
  items.push(back()); return items;
}
function eventPage(s: State, f: FanLife, e: FanHandshake): FanOption[] {
  const tickets = f.tickets[e.single] ?? 0, t = travel(s,e);
  const options = [1,3].map(qty => option('fan-ticket:' + qty,'買 ' + qty + ' 張附券版本',
    e.edition + ' · ' + balance(s,unitPrice * qty) + ' · 1 小時', cannotBuy(s,unitPrice * qty)));
  const obstacle = tripBlock(s,e);
  options.push(option('fan-book', '留一張券，排好握手會行程',
    '往返約 ' + balance(s,t.cost) + ' · ' + t.hours + ' 小時' + (s.job && t.leave ? ' · ' + t.leave + ' 日空檔' : ''),
    [!tickets ? '摸摸碟盒，這裡沒有適用的券。普通盤可以繼續聽，附券版要另外買。' : '',obstacle].filter(Boolean).join(' ') || undefined),
    ...shiftOffer(s,f),
    option('fan-stay','這一場留在家裡','把當天留給自己，也可以找人一起聽。'), back());
  if (tickets >= 3 && (e.id === 'makuhari-2016' || e.id.endsWith('-2024'))) {
    options.splice(3,0,option('fan-book-three','帶三張券到同一條隊伍','想說的話可以預先寫下。當天能用幾張仍要看隊伍與現場安排。',obstacle));
  }
  return options;
}
export function fanDesk(s: FanState): FanDesk | null {
  if (!reached(s)) return null;
  const f = s.fanLife ?? initial(s);
  const total = Object.values(f.copies).reduce((a,b) => a + b,0);
  const summary = [f.main ? '本命 ' + nameOf(f.main) : '', ...f.others.map(id => '加推 ' + nameOf(id)),total ? 'CD ' + total + ' 張' : '', f.shiftEarnings ? '接更收入合計 ' + balance(s,f.shiftEarnings) : ''].filter(Boolean).join(' · ');
  const result = (prompt: string, actions: FanOption[]) => ({heat:fanHeat(s),summary,
    prompt: f.last.feedback === f.page + s.date ? f.story + ' ' + prompt : prompt,actions});
  if (s.ended) return result(f.story,[]);
  if(f.page==='circle' && hasOldFriends(s.version))return result(f.story,circleMenu(s,f));
  const current = eventById(f.event);
  if (f.page==='members'){
    const prompt=f.mode === 'switch' ? '近來第一眼找的是另一個名字。你想把誰放到手帳第一頁？' : f.mode === 'add' ? '本命還在第一頁，旁邊也有位置。你最近還留意誰？' : '你說起哪個名字時，會忍不住多講兩句？';
    const lens=hasCrossings(s.version) && f.last.discovery!=='all'?fanLens(s):undefined;
    const clue=lens?{listen:'你先翻那段日子前後的公開作品，看看會在哪個名字停下。',share:'你先找自己曾在手帳圈過、可以跟人談起的名字，再看同時期的作品。',plan:'這次時間有限，你先看最近有公開紀錄的名字。'}[lens.way]:'';
    return result(prompt+(clue?' '+clue:''),membersPage(s,f));
  }
  if (f.page === 'event' && current && isOpen(s,current) && !f.reserved && !f.finished.includes(current.id)) {
    const travelWarning = tripBlock(s,current);
    return result(current.date + '　' + current.place + '握手會。可用《' + current.single + '》' + current.edition + '的券，手上有 ' + (f.tickets[current.single] ?? 0) + ' 張。' + (travelWarning ? ' ' + travelWarning : '') + healthContextLine(s,'read'), eventPage(s,f,current));
  }
  const disc = pickedDisc(s,f);
  if (f.page === 'records' && disc) {
    const qty = f.copies[disc] ?? 0;
    const options = [1,3].map(n => option('fan-buy:' + n, '買 ' + n + ' 張普通收藏盤', balance(s,unitPrice*n) + ' · 1 小時',cannotBuy(s,unitPrice*n)));
    if (qty) options.push(option('fan-lend','借一張給身邊的人','借出一張，再等對方聽過後聊聊。',f.nextMeet ? '上一張還在對方手上。' : s.freeHours < 1 ? '等有空把唱片交給對方。' : undefined));
    options.push(option('fan-listen','留一首歌給自己','留半小時，暫時把手上的事放下。',s.freeHours < 0.5 || f.last.listen === ym(s.date) ? '這個月已留過這段空檔，待下一個月再聽。' : undefined));
    options.push(...shiftOffer(s,f),back());
    return result('《' + disc + '》' + (qty ? '在架上有 ' + qty + ' 張。今次想留下來聽，還是讓另一個人也聽到？' : '的封面就在眼前。想先聽聽，還是把它帶回家？'),options);
  }
  const memory = memoryToUse(f,s.date);
  if (f.page === 'recall' && memory?.letter) {
    const l = memory.letter;
    return result('那張沒帶到' + l.place + '的紙條' + (l.inDiary ? '還夾在手帳裡。' : '還夾在碟盒。') + l.reason + ' 你當時寫的是' + l.words,[
      option('fan-tell','把這句話讀給' + listener(s).name + '聽','一起聽《' + l.disc + '》 · 1 小時',s.freeHours < 1 ? '等有一小時能坐下來聽。' : undefined),
      option('fan-keep','摺好紙條，今晚留給自己','在碟盒裡留着親手寫的那一頁。'),back()]);
  }
  if (f.page === 'recall' && memory) return result(memory.date + ' 留下的「' + memory.title + '」。如今再翻到這頁，當時的自己好像就坐在旁邊。',[
    option('fan-tell','拿給身邊的人看','約一段時間把這件事說完。',s.freeHours < 1 ? '還要留一小時坐下來談。' : undefined),
    option('fan-keep','把當時想說的話補上','整理這份記憶，給自己一點喘息。'),back()]);
  const actions: FanOption[] = perspectiveOptions(s,f);
  if(hasPerspectives(s) && s.fan.active && f.perspectives?.pages.at(-1)?.prompted)return result(f.story,actions);
  actions.push(...circleEntry(s,f));
  const response = f.scenes?.replyTo ? f.scenes.loans?.[f.scenes.replyTo] : undefined;
  if (response) actions.push(option('fan-loan-listen',response.unopened ? '問' + response.name + '最近睡得好不好' : '聽' + response.name + '最想播哪一段','留一小時，讓對方把話說完。',s.freeHours < 1 ? '等有一小時能慢慢談。' : undefined),
    option('fan-loan-space',response.unopened ? '收下碟，讓對方好好休息' : '把這首記住，這次不推下一首','這次把空間留給對方。'));
  const motive = f.scenes?.consider;
  if (motive && s.fan.active) actions.push(
    option('fan-motive:sound','寫下重播' + motive.name + '的那一刻','有一段，你總捨不得讓它播過去。'),
    option('fan-motive:company','記低第一次想向人介紹' + motive.name + '的晚上','把那陣子的自己也寫進去。'));
  if (!s.fan.active) {
    actions.push(option('fan-join',f.heat === null ? '開始做粉絲' : '再聽一次，重新追起來','為這份喜歡留個位置。',f.last.pause === ym(s.date) ? '先好好歇一個月。' : undefined));
    if (memory) actions.push(option('fan-recall','翻開「' + memory.title + '」','即使現在很少聽，這頁也是自己走過的日子。'));
    return result(f.story || '又一次留意到這個名字。你想多走近一步嗎？',actions);
  }
  const lens=hasCrossings(s.version)?fanLens(s):undefined;
  if(lens && f.main){
    const ways=[lens.way,...(lens.other?[pathWay(lens.other[0],lens.other[1].choice!)]:[])];
    for(const way of ways)actions.push(option('fan-practice:'+way,fanPractices[way],way===lens.way?lens.why:lens.other![1].memory,
      s.freeHours<(way==='share'?1:0.5)?'今天剩下的時間不夠。':f.last.practice===ym(s.date)?'這個月已為這份喜歡留過時間。':undefined));
  }
  if(hasGeneration(s.version) && f.main){
    const a=heatActivity(f);
    actions.push(option(a.id,a.label,a.why+' · '+a.hours+' 小時',f.last.fanClub===ym(s.date)?'這個月已經留過時間。':s.freeHours<a.hours?'今次空檔太短，可以下個月再看。':undefined));
  }
  const events = openEvents(s,f);
  const reserved = eventById(f.reserved);
  if (f.main && f.last.reconsider === f.main) {
    if(hasPerspectives(s))actions.push(option('fan-empty','把本命一欄留白','保留舊作，也給自己一段不用選人的日子。'));
    actions.push(option('fan-hold','保留本命，回到喜歡的舊作','把這段心情留下來，讓日後的自己也能翻到。'));
  }
  if (reserved) actions.push(option('fan-cancel','取消這趟行程','把外出的時間留給生活，參加券留在手上。'));
  else for (const e of events) actions.push(option('fan-event:' + e.id,e.place + '握手會',e.date + ' · 《' + e.single + '》'));
  if (memory) actions.push(option('fan-recall','翻開「' + memory.title + '」','以前留下的事，今日可以跟人分享。'));
  if (!f.main) actions.push(option('fan-pick',f.perspectives?.blank?'想好了，重新選本命':'選我的第一位推し','找出你最想繼續認識的名字。'));
  if (disc) actions.push(option('fan-records',total ? '打開唱片架 · 買碟或借碟' : '逛唱片架','《' + disc + '》'));
  const plan=s.annual?.fanEconomy;
  if(hasFanPaths(s.version) && plan){
    if(plan.boundary==='budget')actions.push(option('fan-unbudget','重新決定買碟預算','目前每個月普通盤和附券版合計最多一張。'));
    if(plan.priority && !plan.sleeve)actions.push(option('fan-sleeve',plan.priority==='visit'?'今次改買收藏冊，把行程再推後':'買一本收藏用的票根冊',balance(s,1.6)+' · 1 小時 · 不附活動資格',
      spendable(s)<1.6?'先留足生活費，還差 '+balance(s,1.6-spendable(s))+'。':s.freeHours<1?'這個月沒有一小時去挑選。':undefined));
  }
  if (f.main) {
    actions.push(option('fan-add','加推一位成員','留住本命，也慢慢認識另一個人。',(f.heat ?? 0) < 20 ? '暫時只記得本命。再聽一回作品，熟悉了再來。' : f.last.add === ym(s.date) ? '今個月先慢慢認識剛剛加推的人。' : undefined),
      option('fan-switch','轉推','以後，會先找另一個人的名字。',f.last.member === ym(s.date) ? '先給這個選擇一點時間，下個月再決定。' : undefined));
  }
  if ((f.heat ?? 0) >= 48) actions.push(option('fan-invite','辦一晚小小的聽歌聚會','花三小時揀歌、寫邀請。',f.last.party === ym(s.date) || s.freeHours < 3 ? '今個月已經抽不出另一晚。' : undefined));
  actions.push(option('fan-pause','暫時放低追星','留些時間休息，唱片和回憶都留著。'));
  const prompt = reserved ? reserved.date + ' 到 ' + reserved.place + '。你把券放進銀包，等待那天。'
    : f.story || (f.main ? '下一次聽到喜歡的歌，想和誰一起聽？' : '會先記住一個人的名字，還是先把歌帶回家？');
  return result(prompt,actions);
}

/** Validate against the same dated choices shown on screen, including when another life choice is pending. */
export function applyFanAction(s: FanState, id: string): void {
  const selected = fanDesk(s)?.actions.find(a => a.id === id);
  if (!selected) throw new Error('這個推し活選擇已經過期。');
  if (selected.blocked) throw new Error(selected.blocked);
  const f = stored(s);
  delete f.last.feedback;
  if(id==='fan-circle'){f.page='circle';return;}
  const feeling=circleAction(s,f,id)??takePerspective(s,f,id);
  if(feeling){adjustAnnualVitals(s,feeling.change);tell(s,f,feeling.text,'mixed');return;}
  if(hasGeneration(s.version) && s.annual && f.main && id===heatActivity(f).id){
    const a=heatActivity(f),name=nameOf(f.main),person=listener(s);
    s.freeHours-=a.hours;f.last.fanClub=ym(s.date);heatChange(f,2);
    if(a.way==='share')saveShared(s,f,person,f.main,'music',a.label);
    const rows=s.annual.fanCrossings??=[];
    rows.push({name,way:a.way,date:s.date,why:a.why,action:a.label,...(a.way==='share'?{person}:{})});
    if(rows.length>36)rows.shift();
    const line=a.way==='listen'?'你把筆停在最想再聽的那句，其他格子今天都留白。':a.way==='share'?'你把第二段讓給'+person.name+'選。對方用鉛筆在兩首之間畫了一個小停頓。':'你先在收尾欄寫下兩個人的休息時段，最後才填自己的名字。這次散場終於有人接手。';
    adjustAnnualVitals(s,a.way==='listen'?{happiness:2}:a.way==='share'?{relationships:3,knowledge:1}:{knowledge:3,condition:-2});
    remember(f,{title:name+' · '+a.label,date:s.date,kind:'note'});
    tell(s,f,'翻到'+name+'那一頁。'+line);return;
  }
  if(id==='fan-discovery'){f.last.discovery=f.last.discovery==='all'?'life':'all';f.pageNumber=0;return;}
  const lens=hasCrossings(s.version)?fanLens(s):undefined;
  if(lens && f.main && s.annual){
    const way=id.startsWith('fan-practice:')?id.slice(13) as keyof typeof fanPractices:id==='fan-listen'?'listen':id==='fan-lend'?'share':id==='fan-book'?'plan':undefined;
    if(way){
      const name=nameOf(f.main),action=id.startsWith('fan-practice:')?fanPractices[way]:selected.label;
      const why=way!==lens.way && lens.other && pathWay(lens.other[0],lens.other[1].choice!)===way?lens.other[1].memory:lens.why;
      const rows=s.annual.fanCrossings??=[]; rows.push({date:s.date,name,way,action,why,...(way==='share'?{person:listener(s)}:{})});if(rows.length>36)rows.shift();
      if(id.startsWith('fan-practice:')){
        if(way==='share')saveShared(s,f,listener(s),f.main,'music',action);
        s.freeHours-=way==='share'?1:0.5;f.last.practice=ym(s.date);heatChange(f,2);
        adjustAnnualVitals(s,way==='share'?{relationships:2,happiness:1}:way==='plan'?{knowledge:2}:{condition:2});
        tell(s,f,why+' '+(way==='share'?'你跟'+listener(s).name+'各挑了一段，聽對方說為甚麼會停在那裏。':way==='plan'?'你在日曆上找出半小時，寫下想重看的那一段。':'這半小時你留給自己，翻回手帳那一頁。')+' 頁首寫着'+name+'。');return;
      }
    }
  }
  if (id === 'fan-home') { f.page = 'home'; return; }
  if (id === 'fan-more' || id === 'fan-prev') { f.pageNumber += id === 'fan-more' ? 1 : -1; return; }
  if (id === 'fan-records' || id === 'fan-recall') { f.page = id === 'fan-records' ? 'records' : 'recall'; return; }
  if (id === 'fan-add' || id === 'fan-switch' || id === 'fan-pick') {
    f.page = 'members'; f.pageNumber = 0; f.mode = id === 'fan-add' ? 'add' : id === 'fan-switch' ? 'switch' : 'pick'; return;
  }
  if (id.startsWith('fan-event:')) { f.page = 'event'; f.event = id.slice('fan-event:'.length); return; }
  const date = s.date;
  f.last.activity = ym(date);
  if(id==='fan-unbudget'){
    delete s.annual!.fanEconomy!.boundary;
    tell(s,f,'你把每月一張那行擦掉，重新看看今次的餘額。從今天起，每次買幾張都自己再決定。','neutral');
  } else if(id==='fan-sleeve'){
    charge(s,1.6,1);
    const plan=s.annual!.fanEconomy!;plan.priority='share';plan.sleeve=true;
    remember(f,{title:'原本想留給旅費的票根冊',date,kind:'note'});
    adjustAnnualVitals(s,{happiness:2});
    tell(s,f,'你用 '+balance(s,1.6)+' 買下那本空冊。店員遞回找續，你承認這次確實比較想把一件東西帶回家。第一頁留着，等自己真的去過一場再放入票根。','mixed');
  } else if (id.startsWith('fan-motive:')) {
    const scenes = f.scenes!;
    const text = recordMotive(s,scenes,id.slice('fan-motive:'.length));
    adjustAnnualVitals(s,id === 'fan-motive:sound' ? {knowledge:1} : {happiness:1});
    tell(s,f,text);
  } else if (id === 'fan-loan-listen' || id === 'fan-loan-space') {
    const listen = id === 'fan-loan-listen', scenes = f.scenes!;
    const reply = replyToLoan(s,scenes,listen), who = s.friends.find(p => p.id === reply.id);
    if (listen) { s.freeHours--; if (who) who.closeness = Math.min(100,who.closeness + 3); }
    adjustAnnualVitals(s,listen ? {relationships:3,knowledge:1} : {condition:2});
    tell(s,f,reply.line,listen ? 'positive' : 'mixed');
  } else if (id === 'fan-join') {
    const returning = f.heat !== null;
    s.fan.active = s.fan.aware = true;
    f.heat = returning ? Math.max(20,f.heat!) : Math.max(18, Math.min(45,s.fan.interest));
    adjustAnnualVitals(s,{happiness:3});
    const away=hasPerspectives(s) && returning && f.main && f.last.pause?departureFor(f.main):undefined;
    if(away && f.main && (f.last.pausedOn??f.last.pause)<away.date && away.date<=s.date && f.last.departure!==f.main+away.date){
      f.last.departure=f.main+away.date;f.last.reconsider=f.main;
      tell(s,f,'你重新翻開手帳，才看到休息期間錯過的消息。'+nameOf(f.main)+'的'+away.kind+'旁邊，還是你離開前放下的那張書籤。','mixed');return;
    }
    tell(s,f,returning ? (hasFanScenes(s) ? returningStory(f) : '你把那張熟悉的碟放回機裡。原來隔了這麼久，還是會在同一句跟著唱。') : '本來只想聽完一首。回過神來，你已經在紙上寫下 AKB48，想看看明天還能聽到甚麼。');
  } else if (id === 'fan-pause') {
    pauseFanPlans(s);
    adjustAnnualVitals(s,{condition:4,health:2});
    tell(s,f,'今晚沒有再翻日程。你把手帳闔起來，早早上床。那些名字還在，只是這一陣子想把晚上還給自己。','mixed');
  } else if (id.startsWith('fan-member:')) {
    const member = id.slice('fan-member:'.length), name = nameOf(member), oldName = f.main ? nameOf(f.main) : null;
    const returningToPick=f.mode==='pick' && !!f.perspectives?.blank;
    const newlyWritten = !f.recall.some(m => m.kind === 'oshi' && m.title === name);
    const friends=startCircleTurn(s,f,member,f.main??f.perspectives?.blank,returningToPick?'return':f.mode);
    rememberRelation(s,f,member,f.mode,f.main??undefined);
    if (f.mode === 'add') { f.others.push(member); f.last.add = ym(date); }
    else { f.others = f.others.filter(x => x !== member); f.main = member; delete f.last.reconsider; }
    const text = returningToPick?'本命欄留過白。今天你重新翻開手帳，在空着的位置親手寫上'+name+'。':f.mode === 'add' ? '翻到' + oldName + '那頁，你在旁邊寫上' + name + '。同一首歌，忽然多了一個想留意的地方。'
      : oldName ? '以前總是先找' + oldName + '，最近卻會倒帶找' + name + '。你沒有擦掉舊名字，只把新的一頁翻到最前面。'
        : '你試著說了一次：「我推' + name + '。」名字本來寫得很小，想了想，又在下面劃了條線。';
    f.last.member = ym(date); f.page = 'home';
    if (hasFanScenes(s)) (f.scenes ??= {}).consider = {id:member,name,...(oldName && f.mode === 'switch' ? {old:oldName} : {}),...(oldName && f.mode === 'add' ? {alongside:oldName} : {})};
    if (newlyWritten) { heatChange(f,4); adjustAnnualVitals(s,{happiness:2}); }
    remember(f,{title:name,date,kind:'oshi'}); tell(s,f,text+friends+(lens?' 翻到這個名字前，你想起一件自己的事。'+lens.why:''),oldName && f.mode === 'switch' ? 'mixed' : 'positive');
  } else if(id==='fan-empty' && f.main){
    const former=nameOf(f.main);rememberRelation(s,f,f.main,'empty');
    f.main=null;delete f.last.reconsider;if(f.scenes)delete f.scenes.consider;
    adjustAnnualVitals(s,{condition:2,happiness:-1});
    tell(s,f,'你把寫着'+former+'的書籤抽起，夾回舊頁。有人問下一位是誰，你第一次答得出口：「我想先空着。」','mixed');
  } else if (id === 'fan-hold' && f.main) {
    rememberRelation(s,f,f.main,'hold');
    delete f.last.reconsider;
    remember(f,{kind:'oshi',date,title:nameOf(f.main) + '留下的舞台'});
    adjustAnnualVitals(s,{condition:2,happiness:2});
    tell(s,f,'你沒有把' + nameOf(f.main) + '的名字移走。翻回最早的那一頁，你第一次認出她時的雀躍，過了這天依然是真的。');
  } else if (id.startsWith('fan-ticket:') || id.startsWith('fan-buy:')) {
    const qty = Number(id.split(':')[1]);
    const event = id.startsWith('fan-ticket:') ? eventById(f.event) : undefined;
    const title = event?.single ?? pickedDisc(s,f)!;
    charge(s,unitPrice * qty,1);
    recordEncounter(s,event?'ticket':'disc',title);
    if(hasFanPaths(s.version) && s.annual)(s.annual.fanEconomy??={}).discBoughtMonth=ym(date);
    f.disc = title; f.copies[title] = (f.copies[title] ?? 0) + qty;
    if (event) f.tickets[title] = (f.tickets[title] ?? 0) + qty;
    const first = !f.recall.some(m => m.kind === 'disc' && m.title === title);
    if (first) { heatChange(f,4); adjustAnnualVitals(s,{happiness:3}); }
    remember(f,{title,date,kind:'disc'});
    const nearLimit = s.savings < unitPrice * 3 || s.livingCost > 0 && s.savings < s.livingCost / 5;
    if (nearLimit && qty > 1) adjustAnnualVitals(s,{condition:-2,happiness:-1});
    const feeling = nearLimit && qty > 1 ? '看到銀包裡的餘額，剛才的興奮裡多了一點心疼。' :
      qty > 1 ? '一張放上架，一張在手裡翻來翻去。原來同一首歌買回來幾次，心跳也只在第一下最快。' :
        first ? '拆開膠膜那一下，你連唱片上的細字也從頭讀了一遍。' : '你已經會哼第一句了。這次想找個人，把喜歡這首歌的理由也說給對方聽。';
    tell(s,f,'買了 ' + qty + ' 張《' + title + '》，用了 ' + balance(s,unitPrice*qty) + '。' + (event ? '你從盒內取出 ' + qty + ' 張活動券，跟行程表放在一起。' : '') + feeling,nearLimit && qty > 1 ? 'mixed' : 'positive');
    f.last.feedback = f.page + date;
  } else if (id === 'fan-shift') {
    const pay = shiftPay(s);
    s.savings = rounded(s.savings + pay); s.freeHours -= 5; f.last.shift = ym(date);
    f.shiftEarnings = rounded((f.shiftEarnings ?? 0) + pay);
    adjustAnnualVitals(s,{condition:-6,health:-1,happiness:-1});
    tell(s,f,'收工時街上的燈已經熄了大半。你把這一更的 ' + balance(s,pay) + ' 放進旅費袋，回到家沒有力氣再播歌。下次看行程，少了一點要湊的錢。','mixed');
    f.last.feedback = f.page + date;
  } else if (id === 'fan-book' || id === 'fan-book-three') {
    const e = eventById(f.event)!; f.reserved = e.id; f.page = 'home';
    f.requestedTickets = id === 'fan-book-three' ? 3 : 1;
    tell(s,f,'你在 ' + e.date + ' 圈了一個圓。去' + e.place + '的來回車程都寫好了，出發那天還要看班表、身體和銀包。','positive');
  } else if (id === 'fan-stay' || id === 'fan-cancel') {
    const e = eventById(id === 'fan-cancel' ? f.reserved : f.event)!;
    f.finished.push(e.id); f.reserved = null; f.page = 'home'; heatChange(f,-2);
    const reason = tripBlock(s,e);
    adjustAnnualVitals(s,{condition:2,happiness:-1});
    const memory = rememberMiss(s,f,e,reason,date);
    tell(s,f,(reason ?? '你盯著出發時間看了一陣，決定把這天留給眼前的生活。') + ' 收起行程表時有點失落，於是把本來想在隊伍裡練習的那句話寫下來。' + (memory.letter ? memory.letter.words : ''),'mixed');
  } else if (id === 'fan-listen') {
    s.freeHours -= .5; f.last.listen = ym(date); heatChange(f,4); adjustAnnualVitals(s,{condition:2,happiness:2,knowledge:1});
    const track = pickedDisc(s,f);
    if (hasFanScenes(s) && track) (f.scenes ??= {}).lastHeard = track;
    const motiveLine = f.main && f.scenes?.motives?.[f.main]?.line;
    f.page = 'home'; tell(s,f,(hasFanScenes(s) && track ? '把《' + track + '》播了一次。' : '') + (motiveLine || (f.main ? '這次你特別留心' + nameOf(f.main) + '讓你開始追星的原因。' : '你在回程反覆哼著副歌。')) + ' 半小時過去，壓在心頭的事也鬆開了一點。' + healthContextLine(s,'rest'));
  } else if (id === 'fan-lend') {
    const title = pickedDisc(s,f)!; const person = s.friends.find(p => p.available)?.name ?? '家人';
    s.freeHours -= 1; f.copies[title]--; f.nextMeet = date; f.loan = {disc:title,person,...(hasOldFriends(s.version) && f.main?{member:f.main}:{})}; f.page = 'home';
    if (hasFanScenes(s)) {
      const c = listener(s); f.loan.personId = c.id;
      if (s.last.schoolLoanDay === date && s.last.schoolLoanRecipient === c.id && !f.scenes?.loans?.[c.id]) {
        f.loan.school = c.id === 'household' ? 'home' : 'exchanged';
      }
      tell(s,f,lendLines(s,f.scenes?.loans,c,title));
    } else tell(s,f,'你把《' + title + '》遞給' + person + '，差點忍不住從第一首講到最後一首。最後只說：「聽完，告訴我你最喜歡哪首。」');
  } else if (id === 'fan-tell' || id === 'fan-keep') {
    const m = memoryToUse(f,date)!; m.used = true; delete f.recalled; f.page = 'home';
    const originEcho=originFanPage(s,id==='fan-tell');
    recordEncounter(s,id==='fan-tell'?'show':'keep',m.title);
    recordOrdinaryRecall(s,m.title,id==='fan-tell',m.letter ? 'letter' : 'page');
    if (id === 'fan-tell') {
      s.freeHours -= 1; const who = s.friends.find(p => p.available);
      if (who) who.closeness = Math.min(100,who.closeness + 3);
      adjustAnnualVitals(s,{relationships:4,happiness:2}); heatChange(f,3);
      const line = m.letter ? missedAnswer(s,(f.scenes ??= {}),m.letter,true) : '你把「' + m.title + '」那頁推到' + (who?.name ?? '家人') + '面前。' + (hasFanScenes(s) ? contactLine(s,listener(s),f.scenes?.loans) : '') + '原本以為要解釋整個團，聊到最後，對方記得的卻是那年你為甚麼想去。';
      if (hasFanScenes(s) && !m.letter) {
        const scenes=f.scenes ??= {};
        if (!scenes.sharedPage) {
          const knownRelease = s.akb?.memories.slice().reverse().find(item =>
            ['listen','buy','note'].includes(item.response) && akbMoment(item.id)?.kind === 'release');
          scenes.sharedPage = {...listener(s),title:m.title,date,...(knownRelease ? {release:discTitle(knownRelease.id)} : {})};
        }
        mark(scenes,date,line);
      }
      tell(s,f,line+originEcho);
    } else {
      adjustAnnualVitals(s,{condition:3,knowledge:2}); heatChange(f,1);
      const line=m.letter ? missedAnswer(s,(f.scenes ??= {}),m.letter,false) : '你在「' + m.title + '」下面補了一句給當年的自己。' + (m.kind === 'miss' ? '沒去成的那天也值得記下來。下次安排遠行，你會先留好回程的時間。' : '重新讀完，原本糾在一起的感受總算有了名字。');
      tell(s,f,line+originEcho);
    }
  } else if (id === 'fan-invite') {
    f.page = 'home'; s.freeHours -= 3; f.last.party = ym(date);
    const who = s.friends.find(p => p.available);
    if (who) {
      who.closeness = Math.min(100,who.closeness + 3); adjustAnnualVitals(s,{relationships:4,happiness:3}); heatChange(f,3);
      saveShared(s,f,who,f.main,'music','聽歌聚會');
      tell(s,f,who.name + '來了，帶來一首你沒聽過的歌。你原本排好的歌單只播了一半，另一半晚上都在聊天。');
    } else {
      adjustAnnualVitals(s,{happiness:-2,knowledge:2}); heatChange(f,-2);
      tell(s,f,'把歌單排好，約的人卻都抽不開身。你對著空凳子有點洩氣，把最好的一首圈起來，留待下次。','mixed');
    }
  }
}

/** Original history choices seed the same shelf, memories and invitations as the fan desk. */
export function observeFanChoice(s: FanState, c: Choice): void {
  if (hasFanScenes(s) && c.effect.schoolTopic === 'HK-EVENT-2011') {
    // School exchange affects the first classmate in the life engine. The lender may pick a different available friend.
    const peer = s.friends[0];
    const recipient = c.id === 'rest' ? 'household' : c.id === 'school-exchange' && peer?.available ? peer.id : undefined;
    if (recipient) { s.last.schoolLoanDay = s.date; s.last.schoolLoanRecipient = recipient; }
  }
  const a = c.effect.akb;
  if (!a && !c.effect.joinFan && !c.effect.pauseFan) return;
  if (!reached(s)) return;
  const hadState = !!s.fanLife;
  const f = stored(s), date = s.date;
  if (s.fan.active && f.heat === null) f.heat = Math.max(18,Math.min(45,s.fan.interest));
  if (c.effect.joinFan) { f.heat ??= Math.max(18,Math.min(45,s.fan.interest)); f.last.activity = ym(date); }
  if (c.effect.pauseFan) { f.last.pause = ym(date); pauseReservation(s,f); f.page = 'home'; heatChange(f,-8); }
  if (!a) return;
  if(hasFanPaths(s.version) && a.type==='react' && /(?:^|-)(?:pass|skip|ignore|decline)$/.test(a.response))return;
  if (a.type === 'react' && a.response === 'buy') {
    if(hasFanPaths(s.version) && s.annual)(s.annual.fanEconomy??={}).discBoughtMonth=ym(date);
    const title = discTitle(a.id);
    // initial() already imported this purchase if it is the first time the desk exists.
    if (hadState) f.copies[title] = (f.copies[title] ?? 0) + 1;
    f.disc = title; f.page = 'home'; f.last.activity = ym(date); heatChange(f,3);
    remember(f,{title,date,kind:'disc'});
    tell(s,f,'回到家才發現，《' + title + '》的膠膜還捏在手裡。你把唱片放到架上最當眼的位置。下次會想多買一張，還是先借給別人聽？');
  } else if (a.type === 'echo') {
    const memories = [...(s.akb?.memories ?? [])].reverse();
    const entry = memories.find(m => m.id === a.id) ?? memories.find(m => m.echoed);
    if (entry) {
      const title = discTitle(entry.id);
      remember(f,{title,date:entry.observed,kind:'note'});
      f.recalled = {title,date:entry.observed};
      f.page = f.recall.some(m => !m.used && m.title === title && m.date === entry.observed) ? 'recall' : 'home';
      f.story = '以前留下的「' + title + '」又出現了。連當年坐在哪裡讀這則消息，你也突然想起來。';
    }
  } else if (a.type === 'member_focus') {
    f.page = 'home'; f.last.activity = ym(date); heatChange(f,3);
    f.story = '名單那麼長，你卻回頭再看了一次' + nameOf(a.memberId) + '。想把這個名字寫成自己的推嗎？';
  } else if (a.type === 'react' && s.akb?.memories.some(m => m.id === a.id && m.observed === date)) {
    const m = akbMoment(a.id); const title = discTitle(a.id);
    remember(f,{title,date,kind:'note'});
    if (m?.kind === 'release' && m.date <= date) f.disc = title;
    heatChange(f,1); f.last.activity = ym(date);
    const focus = f.main && m && (m.memberIds?.includes(f.main) || m.text.includes(nameOf(f.main))) ? f.main : null;
    if (focus && f.last.mainWork !== a.id) {
      f.last.mainWork = a.id; heatChange(f,3); adjustAnnualVitals(s,{happiness:2});
      tell(s,f,'剛要把消息翻過去，「' + nameOf(focus) + '」幾個字卻把你勾了回來。以前得逐行找，現在一眼就看到自己在等的名字。');
    }
  }
}

function observeDeparture(s:FanState,f:FanLife,previousDate:string):void {
  if (s.fan.active && f.main) {
    const member = akbMember(f.main);
    const event=hasPerspectives(s)?departureFor(f.main):undefined;
    const notice = event?.date ?? member?.publiclyUnavailableFrom ?? member?.publiclyActiveThrough;
    if (notice && previousDate < notice && s.date >= notice && f.last.departure !== f.main + notice) {
      if(hasPerspectives(s)){
        const picked=f.perspectives?.pages.filter(p=>p.member===f.main && ['pick','switch','return'].includes(p.relation)).at(-1);
        if(picked && picked.date>=notice)return;
        f.page='home';const last=f.perspectives?.pages.at(-1);if(last)delete last.prompted;
      }
      f.last.departure = f.main + notice;
      f.last.reconsider = f.main;
      const change = (f.heat ?? 0) >= 48 ? -6 : -3;
      heatChange(f,change); adjustAnnualVitals(s,{happiness:change});
      tell(s,f,(event?.kind==='劇場畢業公演'?'到了劇場畢業公演這一天':member!.publiclyUnavailableFrom ? '看到活動休止的消息' : '看到這段團體活動走到最後一天') + '，你在' + member!.nameJa + '的名字上停了很久。以後想怎樣喜歡她，可以過幾天才決定。','negative',notice);
    }
  }
}

export function settleFanReservation(s: FanState, previousDate: string): void {
  if (!s.fanLife || previousDate >= s.date) return;
  const f = s.fanLife, e = eventById(f.reserved);
  if(hasPerspectives(s))observeDeparture(s,f,previousDate);
  if (hasFanScenes(s)) for (const m of f.recall) {
    const l = m.letter;
    if (!l?.folded || l.opens > s.date || m.used) continue;
    l.folded = false; f.recalled = {title:m.title,date:m.date}; f.page = 'home';
    tell(s,f,'到了' + l.place + '原本想去的那一天。' + (l.inDiary ? '打開手帳' : '打開《' + l.disc + '》') + '，那張折起的紙落到膝上。' + l.words,'mixed',l.opens);
  }
  if (e?.postponed && s.date >= e.postponed.notice) {
    f.finished.push(e.id); f.reserved = null; f.page = 'home';
    adjustAnnualVitals(s,{happiness:-2}); heatChange(f,-2);
    tell(s,f,'颱風吹亂了横浜那天的安排。握手會改到 ' + e.postponed.newDate + '，參加券還在，原來排好的假卻要再想辦法。你可以重新安排這一站，或把星期天留給自己。','mixed',e.postponed.notice);
  } else if (e && previousDate < e.date && s.date >= e.date) {
    const t = travel(s,e), blocked = tripBlock(s,e);
    f.finished.push(e.id); f.reserved = null; f.page = 'home';
    if (blocked || !(f.tickets[e.single] > 0)) {
      heatChange(f,-4); adjustAnnualVitals(s,{happiness:-3,condition:-1});
      const reason = blocked ?? '出門時翻遍碟盒，才發現沒有適用的券。';
      const m = rememberMiss(s,f,e,reason,e.date);
      if (m.letter) { m.letter.folded = false; f.recalled = {title:m.title,date:m.date}; }
      tell(s,f,reason + ' 終究沒趕上' + e.place + '。你把原本背熟的那句話輕輕唸了一次。' + (m.letter?.words ?? ''),'negative',e.date);
    } else {
      charge(s,t.cost,t.hours); if (s.job) s.leave -= t.leave;
      const requested = Math.min(f.tickets[e.single],f.requestedTickets ?? 1);
      const used = requested > 1 ? Math.min(requested,1 + hash(s.config.seed + e.id + ':queue') % 3) : 1;
      f.tickets[e.single] -= used; heatChange(f,9);
      adjustAnnualVitals(s,{happiness:8,condition:-3,health:t.band >= 2 ? -2 : -1,knowledge:1});
      remember(f,{title:e.place + '的第一句話',date:e.date,kind:'show'});
      const extra = requested > 1 ? (used < requested ? '隊伍比想像中長，餘下的券只好收回袋裡。' : '出門前寫的短句，終於有機會一口氣說完。') : '';
      const words = hasFanScenes(s) ? messageFor(e.single,s,f.main ? f.scenes?.motives?.[f.main]?.key : undefined) : '';
      const accommodation = handshakeAccommodation(s,e.id,e.date);
      const line = '在' + e.place + '，你把 ' + used + ' 張券遞了出去。' + (accommodation
        ? accommodation + (used < requested ? '時間到了，你把餘下的券收好。' : '') + '來回花了 ' + balance(s,t.cost) + '。'
        : ((f.heat ?? 0) > 55 ? '排隊時練足十次，站到面前還是心跳得很快。' : '前面的人一個個走過，輪到自己，手心竟全是汗。') + words + extra + ' 來回花了 ' + balance(s,t.cost) + '，雙腿很累，卻一直在笑。');
      if (accommodation) mark((f.scenes ??= {}),e.date,accommodation);
      else if (words) mark((f.scenes ??= {}),e.date,'翻到' + e.place + '的參加券，你還記得自己站在隊伍最前面，終於說了這一句。' + words);
      tell(s,f,line+meetAtVenue(s,e.id,e.date),'positive',e.date);
    }
  }
}

export function advanceFanLife(s: FanState, previousDate: string): void {
  if (!reached(s) || previousDate >= s.date || !s.fanLife && !s.fan.active) return;
  settleFanReservation(s,previousDate);
  const f = stored(s);
  const shared = f.scenes?.sharedPage;
  if (hasFanScenes(s) && shared && monthsSince(shared.date,s.date) >= 12) {
    const distant = shared.id !== 'household' && !s.friends.some(person => person.id === shared.id && person.available);
    const line = distant
      ? '翻到「' + shared.title + '」，你想起上次把這頁推到' + shared.name + '面前。最近很少碰面，那天對方肯多坐一會，你到現在還記得。'
      : shared.name + '看見你拿出手帳，問起那回你講過的「' + shared.title + '」。你才知道，那晚收起本子以後，故事還留在另一個人那裏。';
    const extra = shared.release && shared.release !== shared.title ? '你沿着書籤翻回去，也找到了當時讀過的《' + shared.release + '》。' : '';
    mark(f.scenes!,s.date,line + extra);
    tell(s,f,line + extra,distant ? 'mixed' : 'positive');
    delete f.scenes!.sharedPage;
  }
  if (f.nextMeet && f.loan && monthsSince(f.nextMeet,s.date) >= 2) {
    const {disc,person} = f.loan; f.copies[disc] = (f.copies[disc] ?? 0) + 1;
    const friend = s.friends.find(p => f.loan!.personId ? p.id === f.loan!.personId : p.name === person);
    const scene = hasFanScenes(s) ? returnDisc(s,(f.scenes ??= {}),{id:f.loan.personId ?? friend?.id ?? 'household',name:person},disc,!!friend && !friend.available,f.loan.school) : '';
    if (friend && !friend.available) {
      tell(s,f,scene || person + '把《' + disc + '》還你，抱歉地說這陣子連拆盒也沒時間。你有點失落，還是先問對方最近睡得好不好。','mixed');
      adjustAnnualVitals(s,{relationships:2,happiness:-1});
    } else {
      tell(s,f,scene || person + '把《' + disc + '》還你，最喜歡的竟然不是你原本推介的那首。你們又拿出耳機，這次換你聽對方解釋。');
      adjustAnnualVitals(s,{relationships:3,happiness:3,knowledge:1}); heatChange(f,2);
      if (friend) friend.closeness = Math.min(100,friend.closeness + 3);
    }
    if(friend?.available && f.loan.member)saveShared(s,f,friend,f.loan.member,'disc',disc);
    delete f.nextMeet; delete f.loan;
  }
  if(!hasPerspectives(s))observeDeparture(s,f,previousDate);
  if (f.heat !== null && ym(s.date) !== ym(previousDate) && f.last.cooled !== ym(s.date) && (!f.last.activity || monthsSince(f.last.activity,s.date) >= 3)) {
    f.last.cooled = ym(s.date);
    const was = f.heat; heatChange(f,s.fan.active ? -1 : -2);
    if (was >= 48 && f.heat < 48) tell(s,f,'最近幾個晚上都忙別的事。再想約一班人聽歌，暫時有點提不起勁；倒是很想獨自重聽喜歡的那一首。','mixed');
  }
}
