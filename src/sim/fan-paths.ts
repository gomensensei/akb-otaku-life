import type {Choice,Pending,State} from './engine';
import {fanPathsGeneration} from './fan-paths-generation';
import {hasFanPaths,hasEveryday,JOURNAL_135_VERSION, hasGeneration} from './journal-editions';
import {hash} from './random';
import type {FanPath,FanPathRecord,FanPathText} from './fan-path-types';
import {fanPathsA} from './fan-paths-a';
import {fanPathsB} from './fan-paths-b';
import {fanPathsC} from './fan-paths-c';

let catalog:readonly FanPath[]|undefined;
let currentCatalog:readonly FanPath[]|undefined;
let generationCatalog:readonly FanPath[]|undefined;
export function fanPaths(version:string=JOURNAL_135_VERSION):readonly FanPath[]{
  catalog??=[...fanPathsA,...fanPathsB,...fanPathsC].sort((a,b)=>a.id.localeCompare(b.id));
  if(!hasEveryday(version))return catalog;
  currentCatalog??=catalog.map(p=>p.id!=='F09'?p:{
    ...p,
    later:'散隊後，小岑主動問你願不願意兩個人一起吃飯。你也喜歡跟大家一起貼海報的下午，得想清楚自己想怎樣相處。',
    choices:[p.choices[0],{
      label:'告訴小岑想做朋友，下次再一起幫忙',
      line:'你沒有匆忙答應約會。小岑想了一會，把手上剩的半卷膠紙遞給你：「下回貼另一邊，記得帶來。」',
      effect:{relationships:3,knowledge:2},
      after:state=>state.annual?.fanHousehold?.club==='friends'?'下次貼海報時，你帶回了那半卷膠紙。小岑順手從你掌心拿走。現在你們知道，散隊後各自回家，也不會失去這個朋友。':read(state,p.choices[1].after),
    }],
    onChoice:(state,i)=>{if(i===0)p.onChoice?.(state,i);else state.annual!.fanHousehold!.club='friends';},
  });
  if(hasGeneration(version))return generationCatalog??=[...currentCatalog,...fanPathsGeneration];
  return currentCatalog;
}
const read=(s:State,t:FanPathText)=>typeof t==='string'?t:t(s);
const month=(date:string)=>Number(date.slice(0,4))*12+Number(date.slice(5,7));
const age=(s:State)=>Number(s.date.slice(0,4))-Number(s.origin.birthDate.slice(0,4))-Number(s.date.slice(5)<s.origin.birthDate.slice(5));
const elapsed=(from:string,to:string)=>month(to)-month(from)-Number(to.slice(8)<from.slice(8));
const due=(s:State,p:FanPath,r:FanPathRecord)=>elapsed(r.entered??r.date,s.date)>=p.years*12 && (p.followEligible?.(s)??true);

function available(s:State,p:FanPath,manual:boolean):boolean{
  const r=s.annual?.fanPaths?.records[p.id];
  if(!r)return p.eligible(s,age(s));
  if(r.phase==='active')return manual || due(s,p,r);
  if(r.phase==='paused'||r.phase==='deferred')
    return (manual || elapsed(r.date,s.date)>=24) && (r.entered!==undefined || p.eligible(s,age(s)));
  return false;
}
export function fanPathDecision(s:State,requested?:string):Pending|null {
  if(!hasFanPaths(s.version) || !s.annual || s.ended || (s.date<'2005-12-08' && !hasGeneration(s.version)))return null;
  const history=s.annual.fanPaths;
  if(!requested && history?.last && elapsed(history.last,s.date)<3)return null;
  const paths=fanPaths(s.version).filter(p=>(s.date>='2005-12-08' || p.id>='F18') && (!requested||p.id===requested) && available(s,p,!!requested));
  const weight=(p:FanPath)=>{
    const r=history?.records[p.id];
    if(r?.phase==='active')return -200;
    if(r)return -Math.min(50,elapsed(r.date,s.date)-24);
    return 0;
  };
  const salt=s.config.seed+s.date.slice(0,7);
  const p=paths.sort((a,b)=>weight(a)-weight(b)||hash(salt+a.id)-hash(salt+b.id))[0];
  if(!p)return null;
  const r=history?.records[p.id];
  const make=(id:string,label:string,description=''):Choice=>({id:'path:'+p.id+':'+id,label,description,cost:0,time:0,leave:0,effect:{}});
  let text:string,choices:Choice[];
  if(r?.phase==='active'){
    if(due(s,p,r)){
      text=read(s,p.later);
      choices=p.choices.map((c,i)=>make(String(i),c.label,c.blocked?.(s)??''));
    }else{
      text=p.waiting?read(s,p.waiting):r.memory;
      choices=[make('keep','讓這件事繼續，等下一次機會')];
    }
    choices.push(make('pause','暫時退出，把時間留給生活'));
  }else{
    text=r?.entered?r.memory:p.setup(s);
    choices=[make('join',r?.entered?'從上次停下的地方接續':p.join),make('later','今次先放下'),make('no','不再邀請我參與這件事')];
  }
  return {id:'fanpath:'+p.id,rule:'annual_life',title:p.title,text,origin:'composite_fiction',causes:['眼前的人與事'],choices};
}

export function fanPathBlock(s:State,id:string):string|undefined {
  if(!id.startsWith('path:'))return;
  const [,key,action]=id.split(':');
  const p=fanPaths(s.version).find(p=>p.id===key),r=s.annual?.fanPaths?.records[key];
  if(!p)return;
  if(action==='join' && r?.entered)return p.rejoinBlocked?.(s);
  if(action==='join' && !r?.entered && !p.eligible(s,age(s)))return '眼前的安排已有變，這次可以先放下。';
  if(action==='0'||action==='1'){
    if(!r || !due(s,p,r))return p.waiting?read(s,p.waiting):'條件已有變，可以暫時退出。';
    return p.choices[action==='0'?0:1].blocked?.(s);
  }
}
export function chooseFanPath(s:State,id:string){
  if(!s.annual || !hasFanPaths(s.version) || !s.pending?.id.startsWith('fanpath:'))return;
  const offered=s.pending.choices.find(c=>c.id===id);
  if(!offered)return;
  const [,key,action]=id.split(':'),p=fanPaths(s.version).find(p=>p.id===key)!;
  const h=s.annual.fanPaths??={last:'',records:{}};
  const r=h.records[key]??={phase:'deferred',date:s.date,memory:''};
  h.last=s.date;r.date=s.date;
  let line:string,change={};
  if(action==='join'){
    if(r.entered){line=read(s,p.returnLine);p.onReturn?.(s);}
    else {r.entered=s.date;line=read(s,p.enter);p.onJoin?.(s);}
    r.phase='active';
  }else if(action==='0'||action==='1'){
    const i=action==='0'?0:1;
    r.phase='decided';r.choice=i;
    line=read(s,p.choices[i].line);change=p.choices[i].effect;p.onChoice?.(s,i);
  }else if(action==='pause'){
    r.phase='paused';line=read(s,p.exit);p.onExit?.(s);
  }else if(action==='keep'){
    line=p.waiting?read(s,p.waiting):'你把這一頁夾好，讓接下來的日子慢慢寫。';
  }else {
    r.phase=action==='no'?'declined':r.entered?'paused':'deferred';line=read(s,r.entered?p.exit:p.wait);
  }
  r.memory=line;
  return {text:line,change,label:offered.label};
}
export function fanPathPages(s:State):string[]{
  const h=s.annual?.fanPaths;
  if(!hasFanPaths(s.version) || !h || s.ended)return [];
  const pages:string[]=[];
  for(const p of fanPaths(s.version)){
    const r=h.records[p.id];
    if(r?.phase!=='decided'||r.choice===undefined||elapsed(r.date,s.date)<(p.delay??1)*12)continue;
    r.memory=read(s,p.choices[r.choice].after);r.phase='closed';r.date=s.date;
    pages.push(r.memory);p.onAfter?.(s,r.choice);
    if(s.ended)break;
  }
  return pages;
}
