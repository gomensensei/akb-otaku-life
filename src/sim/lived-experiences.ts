import {pairedOffers} from './paired-years';
import {hasLightYears,hasChoicePages} from './journal-editions';
import {keepInvitation} from './personal-scenes';
import {colleagueExperiences} from './colleague-pages';
import {regionalExperiences} from './regional-experiences';
import {adjustExperienceHeat} from './fan-life';
import type { Choice, Pending, State } from './engine';
import { monthsBetween } from './engine';
import { hash } from './random';
import { hasExperiences } from './journal-editions';
import { experienceHome } from './experience-types';
import {encounterInvitations} from './encounter-pages';
import {workHomeFriends} from './fan-crossings';
import { neighbourExperiences } from './experience-neighbours';
import { apprenticeExperiences } from './experience-apprentice';
import { placeExperiences } from './experience-places';
import { exchangeExperiences } from './experience-exchange';
import type { Approach, ExperienceDomain, ExperienceMemory, ExperienceOffer, ExperienceOption } from './experience-types';

type Opportunity = { scene:ExperienceOffer; domain:ExperienceDomain };
export type ExperiencePage = Opportunity & { transfer?:ExperienceOption; source?:string };
const catalogs = [
  ['exchange',colleagueExperiences], ['neighbourhood',regionalExperiences],
  ['exchange',workHomeFriends], ['exchange',encounterInvitations], ['neighbours',neighbourExperiences], ['craft', apprenticeExperiences], ['neighbourhood', placeExperiences], ['exchange', exchangeExperiences],
] as const;

function opportunities(s:State,manual:boolean):Opportunity[] {
  if(!s.annual || !hasExperiences(s.version) || s.ended)return [];
  const book=s.annual.experiences;
  if(book && monthsBetween(book.last,s.date)<4)return [];
  const past=book?.memories??[];
  const done=new Set(past.map(m=>m.id));
  const available:Opportunity[]=[];
  for(const [domain,catalog] of catalogs){
    for(const scene of catalog(s,past)){
      const deferred=book?.deferred[scene.id];
      if(done.has(scene.id))continue;
      const shelved=book?.onShelf?.includes(scene.id);
      if(shelved ? !manual : deferred && monthsBetween(deferred,s.date)<18)continue;
      available.push({scene,domain});
    }
  }
  if(manual)for(const scene of pairedOffers(s)){
    if(!done.has(scene.id))available.push({scene,domain:'exchange'});
  }
  return available;
}

type Practice = {label:string; start:(who:string)=>string; after:(who:string)=>string; change:ExperienceOption['change']; hours:number};
const practices:Record<Approach,Practice>={
  ask:{label:'先問對方最在意哪一點',start:p=>'你把本來想好的答案收起，請'+p+'先挑一件最在意的事。對方指的地方，偏偏是你剛才看漏的。',after:p=>'你還能指出'+p+'當時停下來的地方。若你先把自己的話說完，大概永遠不會聽見那句。',change:{relationships:3,knowledge:2},hours:1},
  show:{label:'先示範一小步，讓對方來改',start:p=>'你用手比了一遍，故意把最後一步空出來。'+p+'換了個次序；你照着試，真的順手一點。',after:p=>'至今你偶爾還會照'+p+'換過的次序來做。想起當時是自己先做給對方看，總有點好笑。',change:{knowledge:4,relationships:1},hours:1},
  entrust:{label:'把最後的決定交給對方',start:p=>'輪到作主時，你把手收了回來。'+p+'親自挑了做法。你差點開口糾正，話到嘴邊，終於願意看下去。',after:p=>'你以為自己會記住結果。過了這些日子，最清楚的反而是'+p+'發現真的可以自己決定時的神情。',change:{relationships:4,condition:-1},hours:1},
  adapt:{label:'跟對方把事情拆小，只試一部分',start:p=>'你問哪一小部分今天做得到，和'+p+'只試了那一段。事情沒有一次做完，兩個人卻都有力氣談起下一次。',after:p=>'那天和'+p+'只做了一小段。以後忙起來，你仍記得事情原來可以有一個比較小的開始。',change:{condition:3,knowledge:2},hours:0.5},
  keep:{label:'各留一句，先讓對方讀自己的那句',start:p=>'你和'+p+'各想了一句。對方先讀，你才發現兩個人留心的竟是不同細節。你把兩句並排寫下來。',after:p=>'你仍認得哪一句屬於'+p+'。兩句並排留着，翻看時才記得同一天原來可以有兩種講法。',change:{knowledge:3,happiness:2},hours:0.5},
  pause:{label:'留一段安靜，等對方自己開口',start:p=>'你沒有催。安靜了一陣，'+p+'終於講起剛才一直沒機會說的半句。你把手裏的事擱在一旁，聽到最後。',after:p=>'你對那天最深的印象，是'+p+'開口之前那段安靜。如今輪到自己想慢一點，也敢讓人等一會。',change:{relationships:3,condition:2},hours:0.5},
};

function transferable(s:State,{scene,domain}:Opportunity):ExperienceMemory|undefined {
  if(scene.transferable===false)return;
  const memories=s.annual?.experiences?.memories??[];
  const used=new Set(memories.map(m=>m.carriedFrom));
  return memories.filter(m=>m.domain!==domain && m.recalled && !used.has(m.id) && !m.carriedFrom &&
    !scene.options.some(option=>option.approach===m.approach)).at(-1);
}

export function experienceInvitations(s:State):ExperienceOffer[] {
  return opportunities(s,true).map(o=>o.scene);
}

export function experienceDecision(s:State,requested?:string):Pending|null {
  const choices=opportunities(s,requested!==undefined);
  if(!choices.length)return null;
  const salt=s.config.seed+'|'+s.date.slice(0,7)+'|';
  const picked=requested?choices.find(o=>o.scene.id===requested):
    choices.sort((a,b)=>hash(salt+a.scene.id)-hash(salt+b.scene.id))[0];
  if(!picked)return null;
  const {scene}=picked;
  const learned=transferable(s,picked);
  const page:ExperiencePage={...picked};
  let text=scene.text;
  if(learned){
    const practice=practices[learned.approach];
    const same=learned.actor.id===scene.actor.id;
    text+=' 看見'+scene.item+'，'+(same?'你忽然記起，上回也是你們兩個。':'你忽然想起另一個人，那次陪你的是'+learned.actor.name+'。')+'那天在'+learned.place+'，你選了「'+learned.label+'」。';
    page.source=learned.id;
    page.transfer={label:practice.label,text:practice.start(scene.actor.name),habit:'carry-'+learned.approach,approach:learned.approach,
      echo:'想起'+scene.item+'，另一件東西也跟着浮了上來：'+learned.item+'。你還記得那天在'+learned.place+'。'+practice.after(scene.actor.name),
      change:practice.change,hours:practice.hours,bond:2};
  }
  const actions=[...scene.options,...(page.transfer?[page.transfer]:[])];
  const options:Choice[]=actions.map((o,i)=>({id:'lived:'+scene.id+':'+i,label:o.label,description:i===2?'沿用「'+learned!.label+'」留下的做法':'',
    cost:o.cost??0,time:o.hours??0,leave:0,effect:{}}));
  const alreadyDeferred=!!s.annual?.experiences?.deferred[scene.id];
  options.push({id:'lived:'+scene.id+':pass',label:alreadyDeferred?'留在手帳，等我自己再約':'今次先放下',
    description:alreadyDeferred?'往後可在「際遇與舊事」主動赴約。':'',time:0,cost:0,leave:0,effect:{}});
  return {id:'lived:'+scene.id,rule:'annual_life',origin:'composite_fiction',title:scene.title,text,
    choices:options,causes:[scene.place],lived:page};
}

export function chooseExperience(s:State,id:string){
  const page=s.pending?.lived;
  if(!s.annual || !page || !s.pending?.choices.some(c=>c.id===id))return;
  const {scene}=page;
  const book=s.annual.experiences??={last:s.date,memories:[],deferred:{}};
  book.last=s.date;
  if(id.endsWith(':pass')){
    const shelved=!!book.deferred[scene.id];
    if(shelved && !book.onShelf?.includes(scene.id)){
      (book.onShelf??=[]).push(scene.id);
      keepInvitation(s,scene);
    }
    book.deferred[scene.id]=s.date;
    return shelved?{text:'你把這一頁摺起一角。想找對方時，你知道自己可以從哪裏再開始。',change:{},label:'留在手帳，等我自己再約'}
      :{text:'你聽完才說，今天想把時間留給自己。',change:{},label:'今次先放下'};
  }
  const index=Number(id.split(':').at(-1));
  const opt=index===2?page.transfer:scene.options[index];
  if(!opt)throw new Error('這個選擇現在無法使用。');
  if(opt.befriend && !s.friends.some(f=>f.id===scene.actor.id)){
    s.friends.push({...scene.actor,closeness:29,available:true,ownCare:0,home:experienceHome(s)});
  }
  const friend=s.friends.find(f=>f.id===scene.actor.id);
  if(friend && opt.bond)friend.closeness=Math.max(0,Math.min(100,friend.closeness+opt.bond));
  if(opt.pay)s.savings+=opt.pay;
  if(opt.heat)adjustExperienceHeat(s,opt.heat);
  delete book.deferred[scene.id];
  if(book.onShelf)book.onShelf=book.onShelf.filter(id=>id!==scene.id);
  book.memories.push({id:scene.id,domain:page.domain,date:s.date,home:experienceHome(s),actor:scene.actor,place:scene.place,item:scene.item,
    label:opt.label,habit:opt.habit,approach:opt.approach,text:opt.text,echo:opt.echo,...(index===2?{carriedFrom:page.source}:{})});
  return {label:opt.label,text:opt.text,change:opt.change};
}

export function experienceEchoes(s:State):string[]{
  const memories=s.annual?.experiences?.memories??[];
  const due=memories.filter(m=>!m.recalled && monthsBetween(m.date,s.date)>=6);
  for(const m of due)m.recalled=true;
  return due.map(m=>rememberedShift(s,m));
}

function memoryInYear(s:State):ExperienceMemory|undefined {
  const previous=Number(s.date.slice(0,4))-1;
  const rows=s.annual?.experiences?.memories.filter(m=>Number(m.date.slice(0,4))===previous)??[];
  return rows.filter(m=>m.carriedFrom).at(-1)??rows.at(-1);
}
function rememberedShift(s:State,row:ExperienceMemory):string{
  if(hasLightYears(s.version) && row.id==='colleague-lead' && row.habit==='roster')
    return '同事指着更表底那片空白，問昨晚留下的人到底算哪一更。你既然接了帶班，便叫住已穿好外套的幾個人，把自己的名字先填進收尾那格。隔週那位同事把表遞回來：「這次我肯換，因為看得見下一晚輪到誰。」你把改好的表掛回大家都看得到的位置。';
  if(hasChoicePages(s.version) && row.label==='圈一晚給自己，現在就交還'){
    const stock=s.annual?.experiences?.memories.find(m=>m.label==='接下盤點，把額外工錢帶回去' && m.date<row.date);
    if(stock)return '那回你自己接下盤點，把額外工錢帶回去，'+stock.actor.name+'留在鍋裏的飯已經冷了。後來'+row.actor.name+'問更，你圈起一晚，是想趕在家人吃完前回去。今天翻出那張更紙，你記得當時只向同事說「那晚有人等」，沒敢說自己也很想一起吃。你把後半句補在自己留下的副本上，摺好才回家。';
  }
  return row.echo;
}
export function previousYearExperience(s:State):string|undefined{
  const row=memoryInYear(s);
  if(!row)return;
  const from=row.carriedFrom && s.annual?.experiences?.memories.find(m=>m.id===row.carriedFrom);
  if(from)return '去年跟'+row.actor.name+'在'+row.place+'碰面時，你選了「'+row.label+'」。當初跟'+from.actor.name+'為了'+from.item+'聚在'+from.place+'，你還沒想過這個做法有一天會用在'+row.item+'上。';
  if(row.id.startsWith('colleague-'))return rememberedShift(s,row);
  return '舊日曆上，'+row.place+'旁邊寫着「'+row.label+'」。你一眼就認得，那是你和'+row.actor.name+'那天為了'+row.item+'留下的一行。';
}
export function experienceEnding(s:State,from:string):string|undefined {
  const records=s.annual?.experiences?.memories.filter(m=>m.date>=from)??[];
  const picked=records.filter(m=>m.carriedFrom && m.recalled).at(-1)??records.at(-1);
  return picked && (picked.recalled?picked.echo:picked.text);
}
