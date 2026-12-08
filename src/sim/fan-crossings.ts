import type { State } from './engine';
import {monthsBetween} from './engine';
import type {ExperienceOffer} from './experience-types';
import {hasCrossings} from './journal-editions';

type Way='listen'|'share'|'plan';
const routes:Record<string,[Way,Way]>={
 F18:['plan','share'],F19:['share','listen'],F20:['listen','share'],F21:['plan','listen'],
 F22:['share','plan'],F23:['share','listen'],F24:['plan','share'],F25:['listen','plan'],
 F26:['share','listen'],F27:['plan','share'],F28:['listen','share'],F29:['share','plan'],
 F30:['listen','share'],F31:['share','listen'],F32:['plan','share'],F33:['share','plan'],F34:['listen','share'],
 F01:['listen','share'],F02:['plan','share'],F03:['share','listen'],F04:['share','listen'],
 F05:['plan','share'],F06:['listen','listen'],F07:['plan','share'],F08:['listen','share'],
 F09:['share','share'],F10:['listen','plan'],F11:['plan','share'],F12:['plan','listen'],
 F13:['plan','listen'],F14:['plan','listen'],F15:['share','listen'],F16:['listen','plan'],F17:['share','plan'],
};
export const pathWay=(id:string,index:0|1)=>routes[id][index];
export type Crossing={name:string; way:Way; date:string; why:string; action:string;person?:{id:string;name:string}};
export function fanLens(s:State){
 const records=Object.entries(s.annual?.fanPaths?.records??{}).filter(([id,r])=>routes[id] && r.choice!==undefined && (r.phase==='closed'||r.phase==='decided')).sort((a,b)=>b[1].date.localeCompare(a[1].date)||a[0].localeCompare(b[0]));
 const latest=records[0];
 const returnVisit=s.annual?.experiences?.memories.filter(m=>m.id.startsWith('fan-back-') && !m.carriedFrom).at(-1);
 if(returnVisit && (!latest || returnVisit.date>latest[1].date)){
   const way:Way=returnVisit.habit.startsWith('reserve-')?'listen':returnVisit.approach==='adapt'?'plan':'share';
   return {way,why:'上回在'+returnVisit.place+'，你選了「'+returnVisit.label+'」。',date:returnVisit.date,
     other:records.find(([id,r])=>routes[id][r.choice!]!==way)};
 }
 if(latest){const [id,r]=latest;return {way:routes[id][r.choice!],why:r.memory,date:r.entered??r.date,other:records.slice(1).find(([id,b])=>routes[id][b.choice!]!==routes[latest[0]][r.choice!])};}
 const work=s.annual?.personal?.workYears;
 if(work)return {way:work.role==='lead'?'plan' as const:'share' as const,why:work.role==='lead'?'你記得接下帶班後，別人都在等你開口安排。':'教新人時，你試過把手收回來，讓人自己摸索。',date:work.since};
 const past=s.annual?.experiences?.memories.at(-1);
 if(past)return {way:past.approach==='entrust'||past.approach==='ask'?'share' as const:'listen' as const,why:'那次跟'+past.actor.name+'在'+past.place+'，你選了「'+past.label+'」。',date:past.date};
}
export const fanPractices={listen:'留半小時重讀本命的公開作品紀錄',share:'約一個人，各挑一段本命的作品來談',plan:'把想看的公開作品排進下一個空檔'};
export function workHomeFriends(s:State):ExperienceOffer[]{
 if(!hasCrossings(s.version) || !s.annual)return [];
 const all:ExperienceOffer[]=[];
 for(const target of ['work','home','friend'] as const){
 const x=s.annual.fanCrossings?.filter(r=>monthsBetween(r.date,s.date)>=3).at(-1);
 if(!x)continue;
 const friend=s.friends.find(f=>f.available && f.id===x.person?.id)??s.friends.find(f=>f.available);
 if(target==='work' && (!s.job || s.employment?.arrangement==='leave') || target==='friend' && !friend)continue;
 const actor=target==='work'?{id:'workmate',name:'同事'}:target==='home'?(s.annual.fanHousehold?.partner && !s.annual.fanHousehold.partner.apart?{id:'partner',name:s.annual.fanHousehold.partner.name}:{id:'family',name:'家人'}):{id:friend!.id,name:friend!.name.replace(/（虛構）/gu,'')};
 const n=actor.name,subject=x.name;
 const context=x.why+' 後來你為'+subject+'做過一件事：「'+x.action+'」。';
 const setting={work:['交更前的工作枱','交接紙','下一班要從哪裏開始','你快要離開，同事還卡在一道工序。'],home:['晚飯後的飯桌','家裏的日曆','哪一晚是留給你的','家人指着日曆問，怎麼每逢想約你，總要等你先翻一次行程。'],friend:['相約的長凳','摺起的紙條','輪到你聽我的那一段',n+'帶了一件想談的事來，見你打開手帳，話又吞了回去。']}[target];
 const positive={work:{listen:'請同事指出最難明的一行，重新寫過',share:'把交接紙給同事，讓對方示範一次',plan:'一起把最吃力的工序排到有人手的時段'},home:{listen:'先聽家人說最近最想留住的一晚',share:'交出日曆，請家人先圈自己的日子',plan:'排好兩人各自想出門的晚上'},friend:{listen:'收起手帳，等對方把那件事講完',share:'一人選一段，這次讓對方先講',plan:'先定下次能碰面的日子，再談想做甚麼'}}[target][x.way];
 const line={work:'你把班交出去，這次留意的是對方在哪裏停手。同事改了紙上一行，你走到門口才發現，自己真的不用折回去。',home:'那一格填進去時，你才知道家人其實也等了一個月。你替對方把那晚空出來，自己的安排挪到另一頁。',friend:n+'說的事原來跟音樂一點關係也沒有。你聽到最後才明白，對方今次想帶給你的是一句近況。'}[target];
 all.push({id:'fan-back-'+target+'-'+x.way,actor,place:setting[0],item:setting[1],title:setting[2],text:context+' '+setting[3],options:[
 {label:positive,approach:x.way==='plan'?'adapt':x.way==='listen'?'ask':'entrust',habit:'return-'+target,hours:1,bond:2,change:{knowledge:2,relationships:4,condition:-1},text:line,echo:'再讀到'+subject+'的名字，你想到的竟是'+setting[1]+'。'+{work:'同事後來在交接紙上添的一筆，是你以前從來不會留意的地方。',home:n+'圈起的那一晚一直留在日曆上。現在輪到你想外出，你也會先找找另一個人的圈。',friend:'你仍記得'+n+'那天說的近況。下次再約，是你先問起後來怎樣。'}[target]},
 {label:{work:'寫好自己這班的部分，收工後才聽歌',home:'講清楚想留給自己的晚上，另約一餐',friend:'坦白說今天未能專心，約好再聽'}[target],approach:'pause',habit:'reserve-'+target,change:{condition:3,relationships:1},text:'你先跟'+n+'講清楚自己能答應多少。'+({work:'收工鈴響後，你把交接紙留下，耳機這時才拿出來。',home:'兩個日子分開寫。家人又問了一次吃飯那天，你才把它圈實。',friend:'對方把紙條放回衣袋，只問：「那下次記得由我先講？」你點了頭。'}[target]),echo:'你仍記得當時對'+n+'許下的那個分寸。再翻到'+subject+'的名字，旁邊也留着你為另一個人空出的時間。'}]});
 }
 return all;
}
