import { AKB_START } from '../world/history';
import type { Pending, State } from './engine';
import { hasOrigins } from './journal-editions';
import { familyOriginStory } from './origin-family-stories';
import { accessOriginStory } from './origin-access-stories';
import { eraOriginStory } from './origin-era-stories';
import type { OriginIndex, OriginThread } from './origin-story-types';

const threads = [
  {key:'family',cue:'originFamily',story:familyOriginStory,age:8,returnAfter:5},
  {key:'access',cue:'originAccess',story:accessOriginStory,age:16,returnAfter:4},
  {key:'era',cue:'originEra',story:eraOriginStory,age:10,returnAfter:3},
] as const;

const year = (date:string) => Number(date.slice(0,4));
function originAge(s:State):number {
  return year(s.date)-year(s.origin.birthDate)-Number(s.date.slice(5)<s.origin.birthDate.slice(5));
}

function originDue(s:State, thread:typeof threads[number]):boolean {
  const past=s.annual?.origins?.[thread.key];
  if(past) return past.second===undefined && !!past.bridged && year(s.date)-year(past.firstDate)>=thread.returnAfter;
  const age=originAge(s);
  if(age<thread.age)return false;
  if(thread.key!=='era')return age<=thread.age+2;
  // Older protagonists encountered this era as adults. A late chapter or
  // migration does not retroactively put them in a childhood scene.
  return year(s.date)>year(AKB_START) && (age<=thread.age+2 || year(s.date)<=year(AKB_START)+2);
}

export function originDecision(s:State):Pending|null {
  if(!hasOrigins(s.version) || !s.annual || s.ended)return null;
  const thread=threads.find(t=>originDue(s,t));
  if(!thread)return null;
  const story=thread.story(s);
  const previous=s.annual.origins?.[thread.key];
  const next=previous?story.later[previous.first]:undefined;
  return {id:'annual:'+s.annual.year+':'+thread.cue,rule:'annual_life',origin:'composite_fiction',
    title:story.title,text:next?.scene??story.setup,causes:[s.annual.year+' 年 · '+originAge(s)+' 歲'],
    choices:(next?.choices??story.choices).map((c,i)=>({id:'annual:'+thread.cue+':'+(i===0?'first':'second'),
      label:c.label,description:c.hint,cost:0,time:0,leave:0,effect:{}}))};
}

export function chooseOrigin(s:State,id:string) {
  if(!hasOrigins(s.version) || !s.annual || s.pending?.rule!=='annual_life')return;
  const thread=threads.find(t=>s.pending?.id.endsWith(':'+t.cue));
  if(!thread || !s.pending.choices.some(c=>c.id===id))return;
  const choice:OriginIndex=id==='annual:'+thread.cue+':first'?0:1;
  const world=thread.story(s), past=s.annual.origins?.[thread.key];
  if(past && (past.id!==world.id || past.second!==undefined))return;
  const reply=(past?world.later[past.first].choices:world.choices)[choice];
  if(past){past.second=choice;past.secondDate=s.date;}
  else {
    const history=s.annual.origins??={};
    history[thread.key]={id:world.id,first:choice,firstDate:s.date};
  }
  return reply;
}

/** A memory reaches the journal only after the relevant choice actually occurred. */
export function originPages(s:State):string[] {
  if(!hasOrigins(s.version) || !s.annual?.origins)return [];
  const pages:string[]=[];
  for(const t of threads){
    const p=s.annual.origins[t.key];
    if(!p)continue;
    const elapsed=year(s.date)-year(p.firstDate);
    if(!p.bridged && elapsed>=2){
      pages.push(t.story(s).bridge[p.first]);
      p.bridged=s.date;
    }else if(!p.closed && p.second!==undefined && p.secondDate && year(s.date)-year(p.secondDate)>=2){
      pages.push(t.story(s).closing[p.first][p.second]);
      p.closed=s.date;
    }
  }
  return pages;
}

// The same offer to an old friend has a different answer depending on which
// earlier relationship actually played out. One page can be shared only once.
export function originReunion(s:State):{key:OriginThread;line:string}|undefined {
  if(!hasOrigins(s.version) || originAge(s)<18)return;
  const history=s.annual?.origins;
  if(!history)return;
  const eligible=threads.filter(t=>{
    const p=history[t.key];
    return p?.closed && !p.reunion && year(s.date)-year(p.closed)>=3;
  }).sort((a,b)=>history[a.key]!.closed!.localeCompare(history[b.key]!.closed!));
  const thread=eligible[0];
  if(!thread)return;
  const p=history[thread.key]!;
  return {key:thread.key,line:thread.story(s).reunion[p.first][p.second!]};
}

export function originEnding(s:State,firstDay:string):string[] {
  if(!hasOrigins(s.version) || !s.annual?.origins)return [];
  const moments:{date:string;line:string}[]=[];
  for(const t of threads){
    const p=s.annual.origins[t.key];
    if(!p || p.firstDate<firstDay)continue;
    const story=t.story(s);
    const date=p.reunion??p.closed??p.secondDate??p.bridged??p.firstDate;
    let line=story.choices[p.first].line;
    if(p.second!==undefined){
      line=p.reunion?story.reunion[p.first][p.second]:p.closed?story.closing[p.first][p.second]:story.later[p.first].choices[p.second].line;
    }else if(p.bridged)line=story.bridge[p.first];
    moments.push({date,line});
  }
  // A young protagonist can close on their actual first afternoon. Older
  // protagonists get the relationship they most recently returned to.
  const last=moments.sort((a,b)=>a.date.localeCompare(b.date)).at(-1);
  return last?[last.date.slice(0,4)+' 年那一頁，你寫下了這件事。'+last.line]:[];
}

// Only an actual fan diary action can join a teenage encounter to this page.
// The original fan entry still identifies the event and, when shared, its recipient.
export function originFanPage(s:State,shared:boolean):string {
  const p=s.annual?.origins?.access;
  if(!hasOrigins(s.version) || !p || p.fanPage || p.firstDate>=s.date)return '';
  const lines:Record<string,readonly [string,string]>=shared ? {
    'access-door':['你講到自己在門外漏聽的第一首便停了。對方問起遲到的人有沒有找到入口。你沒料到，一個沒站在門外的人也想知道。','你原想從頭講完整場，想起當年自己那麼想聽開場，便問對方最想聽哪一段。兩個人終於由同一頁讀起。'],
    'access-return':['你拿筆在紙上劃了一條回程線。對方以為你在算錢，你說：「我其實是在想，哪一刻就得走。」對方這才把那頁翻回去再看。','你想起當年在地圖背面留下的小點，把手記翻過來，請對方也畫一個不用趕路便能碰頭的地方。'],
    'access-postcard':['講到紙上那個圈，你才發覺對方一直在看你的手指。「我想知你為甚麼圈這裏。」你把原先預備好介紹的名字全放在一旁。','讀完自己的那半頁，你把筆遞出去，像當年在節目單背面留下自己那一端的聲音。對方在另一行圈了幾個字：「我剛才最想問的，其實是這一句。」你坐回去，這次讓對方先讀。'],
    'access-duet':['你講起自己曾替阿岳填上一句招呼。對方把那句學了一遍，尾音跟你不一樣。你們從同一頁，聽出兩個人的家。','當年你問過阿岳散場後想找誰。這回你把同一句話問出口，對方先講了一個人的名字，過了一會才講到那首歌。'],
  } : {
    'access-door':['你本來想把漏聽的地方填滿，後來在空格旁畫了一支指路牌。手記裏終於也有了門外那個人的位置。','你在這頁開頭補了一句自己為何那樣想聽第一首。那次在門口肯開口，原來至今還影響你怎樣替自己留位。'],
    'access-return':['你在這頁下方畫了一道鉛筆線。想起當年和阿航留意的回程，你在旁邊寫低的是最捨不得停下的那一刻。','你在頁角畫了那張地圖背面的小點。就算沒把車票夾進來，你仍有一個想坐下來慢慢聽的地方。'],
    'access-postcard':['你照舊用指尖沿着紙上的圈行了一遍，卻沒急着寫下舞台的樣子。這次想留的是自己第一次看見那個圈時，手停在哪裏。','你在頁背寫下讀完那刻身旁的聲音。那次肯把自己一端的日常寄給阿晴，如今你也願意把它留給自己。'],
    'access-duet':['你在頁腳試寫家裏那句招呼，尾音還是拖出當年寄給阿岳的彎線。今天不必唱給誰聽，也記得怎樣唱。','你本來想填滿頁腳，筆尖停了一會，還是給它留一行空白。那次你和阿岳從留白裏說過的事，至今值得留一點位置。'],
  };
  const line=lines[p.id]?.[p.first];
  if(!line)return '';
  p.fanPage=s.date;
  return '\n'+line;
}
