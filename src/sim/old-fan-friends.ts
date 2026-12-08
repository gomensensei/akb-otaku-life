import type {State} from './engine';
import type {VitalChange} from './annual-stories';
import type {FanLife,FanOption} from './fan-life';
import {hasOldFriends} from './journal-editions';
import {akbMember} from '../world/akb-members-v52';

type Person={id:string;name:string};
type Moment='music'|'seat'|'disc';
type Reply='swap'|'table'|'apart'|'note';
type Shared=Person & {member:string;date:string;item:string;moment:Moment};
type Pal=Shared & {answer?:Reply;answered?:string;later?:string;laterDate?:string;reported?:string};
type Turn={old:string;member:string;added:boolean;date:string;pals:Pal[];introduced?:boolean};
export type CircleBook={shared:Shared[];turns:Turn[]};
const who=(id:string)=>akbMember(id)?.nameJa??id;
const option=(id:string,label:string,detail:string,blocked?:string):FanOption=>({id,label,detail,...(blocked?{blocked}:{})});
const year=(d:string)=>Number(d.slice(0,4));
const months=(a:string,b:string)=>(year(b)-year(a))*12+Number(b.slice(5,7))-Number(a.slice(5,7));
const live=(s:State,p:Person)=>s.friends.find(x=>x.id===p.id && x.available);
const book=(f:FanLife)=>f.circle??={shared:[],turns:[]};
function sharedWith(s:State,f:FanLife,p:Person,member:string,moment:Moment,item:string){
  if(!s.friends.some(friend=>friend.id===p.id))return;
  const b=book(f),seen=b.shared.find(v=>v.id===p.id && v.member===member);
  if(seen)return;
  b.shared.push({id:p.id,name:p.name.replace(/（虛構）/gu,''),member,moment,item,date:s.date});
}
export function saveShared(s:State,f:FanLife,p:Person|undefined,member:string|null,moment:Moment,item:string){
  if(hasOldFriends(s.version) && p && member)sharedWith(s,f,p,member,moment,item);
}
export function startCircleTurn(s:State,f:FanLife,member:string,old:string|undefined,mode:string):string{
  if(!hasOldFriends(s.version)||!old||old===member||!['add','switch','return'].includes(mode))return '';
  // On continuation, old-format shared listening sessions already carry a dated participant and artist.
  for(const r of s.annual?.fanCrossings??[]){
    if(r.name!==who(old)||r.way!=='share'||!r.person||!['跟人交換一張兩段式節目表','約一個人，各挑一段本命的作品來談'].includes(r.action))continue;
    if(f.circle?.shared.some(p=>p.id===r.person!.id && p.member===old))continue;
    sharedWith(s,f,r.person,old,'music',r.action);
    const imported=f.circle?.shared.find(p=>p.id===r.person!.id && p.member===old);if(imported)imported.date=r.date;
  }
  const pals=f.circle?.shared.filter(p=>p.member===old).map(p=>({...p}));
  if(!pals?.length)return '';
  const t={old,member,added:mode==='add',date:s.date,pals};book(f).turns.push(t);
  return ' 你想起'+pals.map(p=>p.name).join('、')+'。以前說起'+who(old)+'，你們不用解釋半天。下次提起'+who(member)+'，你想怎樣開口？';
}
function origin(p:Shared){return p.moment==='disc'?'那張借出去又還回來的《'+p.item+'》':p.moment==='seat'?'聽歌那晚替你留住的座位':'兩人各選一段的那張歌單';}
const availableFriends=(s:State)=>s.friends.filter(p=>p.available);
export function circleEntry(s:State,f:FanLife):FanOption[]{
  if(!hasOldFriends(s.version))return [];
  const turns=f.circle?.turns;
  if(!turns?.length && !(s.fan.active && f.main && availableFriends(s).length))return [];
  const last=turns?.at(-1);
  return [option('fan-circle',last?'跟以前一起追的朋友談談':'約朋友一起聽歌',last?last.pals.map(p=>p.name).join('、')+'還在那段應援的記憶裏。':'留一段時間，輪流選歌。')];
}
function due(turn:Turn,p:Pal,s:State){return !!p.answer && !p.later && months(p.answered??turn.date,s.date)>=24;}
function firstWords(t:Turn,p:Pal){
  if(t.added)return p.moment==='seat'?'你還想留着以前那個座位。今次多喜歡一個人，想怎樣約？':p.moment==='disc'?'手上還記得那個碟盒的厚度。這回想介紹另一把聲音嗎？':'你們聽慣同一段。這回第一首仍然照舊嗎？';
  return p.moment==='seat'?'以前散場總有人等。以後看的場次不同，在哪裏碰面好？':p.moment==='disc'?'借過的舊碟還在，先說新本命，還是先說從前那一張？':'以後重播時會先找不同的名字。還想一起聽甚麼？';
}
export function circleMenu(s:State,f:FanLife):FanOption[]{
  const options:FanOption[]=[],turns=f.circle?.turns??[];
  const latestPair=new Set<string>();
  for(let i=turns.length-1;i>=0;i--){
    const t=turns[i];
    t.pals.forEach((p,j)=>{
      const newer=latestPair.has(p.id);
      latestPair.add(p.id);
      const prefix='fan-pal:'+i+':'+j+':',present=!!live(s,p);
      const detail=who(t.old)+' → '+who(t.member)+'。你記得'+origin(p)+'。'+firstWords(t,p);
      if(due(t,p,s)){
        if(present)options.push(option(prefix+'again','再約'+p.name+'，聽對方怎樣記得那晚',detail,s.freeHours<1?'要留一小時談。':undefined));
        return;
      }
      if(p.answer||newer)return;
      if(!present){options.push(option(prefix+'note','把想對'+p.name+'說的話先留起來','最近碰不到面。'+detail));return;}
      const time=s.freeHours<1?'等有一小時坐下來再約。':undefined;
      options.push(option(prefix+'swap','跟'+p.name+(t.added?'各揀一段，兩個名字一起播':'交換一首，讓對方先播舊本命'),detail,time),
        option(prefix+'table',t.added?'跟'+p.name+'約回原本那一晚':'問'+p.name+'，看完不同場次還一起吃飯嗎？',detail,time),
        option(prefix+'apart','坦白跟'+p.name+'說，今次想分開追',detail));
    });
  }
  if(s.fan.active && f.main){
    const people=availableFriends(s);
    const spent=f.last.circleNight===s.date.slice(0,7)?'這個月已約過一次。':s.freeHours<1?'這個月未能騰出一小時。':undefined;
    for(const p of people)options.push(option('fan-pal-listen:'+p.id,'跟'+p.name.replace(/（虛構）/gu,'')+'各選一段',who(f.main)+' · 一小時',spent));
    if(people.length>=2)options.push(option('fan-pal-night','約'+people.slice(0,3).map(p=>p.name.replace(/（虛構）/gu,'')).join('、')+'同桌聽歌','為'+who(f.main)+'排一晚歌單 · 兩小時',spent??(s.freeHours<2?'今次空檔只夠約一位。':undefined)));
  }
  options.push(option('fan-home','回到我的推し活',''));return options;
}
function memory(t:Turn,p:Pal){
  const n=p.name,old=who(t.old),next=who(t.member);
  switch(p.answer){
    case 'swap':return p.moment==='seat'?n+'還記得你特意挪開袋子留了半張椅子。你以為最要緊的是播過'+next+'，對方記住的卻是自己仍有位坐。':n+'一聽見'+old+'那段就敲了敲桌。你還記得自己當時急着播'+next+'，差一點蓋過對方等了整首的那一句。';
    case 'table':return t.added?'你以為'+n+'會記得你怎樣介紹'+next+'。對方倒記得你先問哪一晚照舊，連原本給'+old+'的時間也一併保住。':'你記得'+n+'當晚沒有跟你去看'+next+'。對方記得的卻是看完'+old+'的舊作之後，你還在飯桌替人多留了一雙筷子。';
    case 'apart':return '說好分開追之後，你曾覺得跟'+n+'連開場白也沒有了。如今想起'+origin(p)+'，才發現你懷念的還有說完一首、等對方接下一首的那一點安靜。';
    default:return '寫給'+n+'的紙一直沒有交出去。你把'+old+'和'+next+'兩個名字都留在上面，以後若再見面，還有一句話能從這裏開始。';
  }
}
export function circleAction(s:State,f:FanLife,id:string):{text:string;change:VitalChange}|undefined{
  if(!hasOldFriends(s.version))return;
  if(id.startsWith('fan-pal-listen:')||id==='fan-pal-night'){
    const group=id==='fan-pal-night',people=group?availableFriends(s).slice(0,3):availableFriends(s).filter(p=>p.id===id.slice('fan-pal-listen:'.length));
    const member=f.main!;s.freeHours-=group?2:1;f.last.circleNight=s.date.slice(0,7);
    const lines=people.map((p,i)=>{saveShared(s,f,p,member,i===1?'seat':'music','歌單');p.closeness=Math.min(100,p.closeness+2);
      return p.name.replace(/（虛構）/gu,'')+['挑了副歌前的一段，等你接下去','把袋子放到地上，給遲來的人騰出半張椅子','說最想聽收尾，把最後一段留在紙背'][i];});
    return {text:'你們為'+who(member)+'坐在同一桌。'+lines.join('。')+'。',change:{relationships:2,happiness:1}};
  }
  if(!id.startsWith('fan-pal:'))return;
  const [,i,j,key]=id.split(':'),t=f.circle!.turns[Number(i)],p=t.pals[Number(j)],friend=live(s,p);
  if(key==='again'){
    s.freeHours--;const n=p.name;
    p.later=p.answer==='apart'?n+'應約時只帶了飯盒。你記得那次之後靜了好久，對方卻說：「你肯早點講，我就不用每次都替你留位。」這頓飯吃到最後才提了一句歌名。':
      p.answer==='note'?'再見到'+n+'，你才把那張留了很久的紙拿出來。對方記得的仍是'+origin(p)+'，今天才知道你當時為甚麼安靜下來。':
      p.answer==='table'?(t.added?n+'拿出新的日曆，問你還想圈哪一晚。你一直記得兩個名字怎樣排，對方卻說：「頭一回你先問我幾時得閒，我才知道以後還會見。」':'重約那頓飯，'+n+'把筷子遞給你。你以為那晚自己在等對方散場，對方卻一直以為是自己在等你。這回你們約好，誰先到就先叫菜。'):
      p.moment==='seat'?n+'如今會自己搬開椅上的袋子。你問是不是已經喜歡上'+who(t.member)+'，對方笑說：「有幾首還分不清，但我想來坐。」這句話比答對歌名更讓你高興。':
      n+'隔了這麼久還能接上你當年按停的那半句。你記得的是把'+who(t.member)+'放進歌單，對方記得的卻是你肯讓'+who(t.old)+'那一段先唱完。這回你等對方挑好才按播放。';
    p.laterDate=s.date;if(friend)friend.closeness=Math.min(100,friend.closeness+2);return {text:p.later,change:{relationships:3}};
  }
  p.answer=key as Reply;p.answered=s.date;
  if(key==='note')return {text:'你把寫給'+p.name+'的那句摺好。這次的話先留在你這邊。',change:{condition:1}};
  if(key==='apart'){if(friend)friend.closeness=Math.max(0,friend.closeness-1);
    return {text:'你告訴'+p.name+'，今次會自己追'+who(t.member)+'，不用互相留位。對方回了個「好」。你等了一會，才發現這回真的沒有人再問幾點見。',change:{happiness:-1,condition:2}};}
  s.freeHours--;if(friend)friend.closeness=Math.min(100,friend.closeness+2);
  if(key==='table')return {text:t.added?p.name+'先問：「以前聽'+who(t.old)+'那晚還算數嗎？」你把那晚圈好，才在旁邊另找一天給'+who(t.member)+'。對方終於把自己的日曆也打開。':
    p.name+'說這次還想回去聽'+who(t.old)+'。你把會合的地點改到飯桌，拿多一雙筷子。這回不用看同一場，照樣可以等人回來。',change:{relationships:3}};
  return {text:p.moment==='seat'?p.name+'說還叫不出'+who(t.member)+'的名字。你移開椅上的袋子，說：「坐一陣，喜歡哪段再告訴我。」那晚對方真的留到最後。':
    '你讓'+p.name+'先播'+who(t.old)+'，等對方聽完最在意的一句，才接上'+who(t.member)+'。播完兩個人都在笑，原來大家按停的地方差了半拍。',change:{knowledge:2,relationships:2}};
}
export function circleAnnual(s:State):string[]{
  const turns=s.fanLife?.circle?.turns??[];
  for(const t of [...turns].reverse()){
    const changed=t.pals.filter(p=>(p.laterDate??p.answered) && (p.laterDate??p.answered)!.slice(0,4)<s.date.slice(0,4) && p.reported!==(p.laterDate??p.answered));
    if(changed.length){
      for(const p of changed)p.reported=p.laterDate??p.answered;
      return [changed.map(p=>p.later??memory(t,p)).join(' ')];
    }
    if(!t.introduced && year(t.date)<year(s.date)){t.introduced=true;
      if(t.pals.every(p=>p.answer))continue;
      const p=t.pals.find(p=>!p.answer)!;
      return ['提到'+who(t.member)+'，你先想起和'+p.name+'追'+who(t.old)+'時的'+origin(p)+'。你還沒決定要怎樣把新的喜歡說給對方聽。'];}
  }
  return [];
}
export function circleClosing(s:State,from:string):string|undefined{
  const turns=s.fanLife?.circle?.turns??[];
  const memories=turns.flatMap(t=>t.pals.filter(p=>p.answer && (p.laterDate??p.answered)!>=from).map(p=>({t,p,date:p.laterDate??p.answered!})));
  const latest=memories.sort((a,b)=>a.date.localeCompare(b.date)).at(-1);if(!latest)return;
  return latest.t.pals.filter(p=>p.answer).map(p=>p.later??memory(latest.t,p)).join(' ');
}
