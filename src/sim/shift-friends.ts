import type {State} from './engine';
import {fictionalName} from './generation-life';
import {hasOldFriends,hasPersonalScenes} from './journal-editions';

type Start = 'margin'|'chair'|'key';
export type ShiftFriend = {post:string; name:string; start:Start; met:string; favour?:string; covered?:string; compared?:string; last?:string};
function current(s:State){
  return s.annual?.shiftFriends?.find(b=>b.post===s.workplace?.startedAt);
}

export function shiftIntroduction(s:State):string|undefined{
  const a=s.annual,t=a?.personal?.workYears;
  if(!hasOldFriends(s.version)||!a||!t||!s.job||t.job!==s.job||t.startedAt!==s.workplace?.startedAt||
    t.role!=='lead'||t.since!==s.date||!t.previous||!t.seen.includes('question:lead')||t.seen.includes('try:lead')||current(s))return;
  const school=a.personal?.ordinaryYears?.active;
  const start:Start=school?.teams==='scores'||school?.yard==='bench'?'margin':school?.teams==='invitation'||school?.yard==='wall'?'chair':'key';
  const id='coworker-'+t.startedAt;
  const n=a.experiences?.memories.find(m=>m.actor.id===id)?.actor.name??fictionalName(s,id);
  (a.shiftFriends??=[]).push({post:t.startedAt,name:n,start,met:s.date});
  if(start==='margin')return '大家拿了更表便散開，只有'+n+'還在找地方寫字。你把尺移開，替對方壓住紙角。空白處寫的是「我要走的時間」。你也在旁邊寫下自己的。對方把兩個時刻念了一遍才把紙摺好。收工走到門口，你才想起問對方平時搭哪班車。';
  if(start==='chair')return '交班桌只剩一把椅子，'+n+'站在門邊等。你搬了另一把過來，兩個人並排核對明天要交的東西。這樣坐過幾回，你才知道對方不是愛留下來，只是人一走，桌上沒人認領的東西便全歸最後那個人。';
  return '你搶先接過收尾的鑰匙，走到門邊才發現不知道交給誰。'+n+'陪你走回去，找到下一個接手的人才離開。下回你拿起鑰匙，先往門邊看了一眼；對方也在看你。';
}
export function smallFavour(s:State):string|undefined{
  const b=current(s);if(!b||b.favour||b.covered||s.employment?.arrangement==='leave')return;
  const elapsed=(Number(s.date.slice(0,4))-Number(b.met.slice(0,4)))*12+Number(s.date.slice(5,7))-Number(b.met.slice(5,7));
  if(elapsed<2)return;
  b.favour=s.date;const n=b.name;
  if(b.start==='margin')return '到你寫在紙角的時間了，末欄還沒核完。'+n+'把尺壓在那一行：「你上回寫了要走，這格留給我。」你已穿好外套，手卻還按在椅背。對方朝門口點點頭，你才真的走了。下次同更，你帶了兩支鉛筆來。';
  if(b.start==='chair')return '你剛坐下吃第一口，門邊便有人叫。'+n+'從那把搬來的椅子站起身，把還要交代的一疊先接過去。你吃完才換手，對方連你吃得慢也沒有提。';
  return n+'把鑰匙交到接更的人手上，特意拿交接簿回來給你看。出了門你一直沒有回頭；原來知道後面有人接住，兩隻手真的可以空下來。';
}
export function coverShift(s:State):string|undefined{
  const b=current(s);if(!b||b.covered)return;
  b.covered=s.date;const n=b.name;
  if(b.start==='margin')return '你和'+n+'就是從更表紙角熟起來的。'+(b.favour?'你記得上回是對方用尺壓住末欄，叫已穿好外套的你先走。那天以後你帶來兩支鉛筆，給對方留了一支。':'上回你們一人寫下一個要走的時刻。')+'今天紙角又出現那個時刻，偏偏末欄還空着。'+(hasPersonalScenes(s.version)?'你把自己那支鉛筆移到空格，抬頭才看見對方已把外套搭在手臂上。':'你想起以前在場邊記住誰漏接的習慣，這回抬頭看清了是誰。')+'你說：「這一欄我來，你趕得上。」'+n+'走到門邊才把攥着的車票放回袋裏。';
  if(b.start==='chair')return '那把挪給'+n+'的椅子又空了，椅背卻還掛着外套。這回你沒催對方快一點，把桌角那疊沒人認領的工作移到自己面前：「今晚這一疊算我的。」對方坐下來把交接講完，終於穿着那件外套走了。';
  return '你拿着鑰匙，看見'+n+'還站在門邊。第一次是對方陪你走回去找接手的人。今天你在交接簿上簽名，把鑰匙收到自己袋裏：「有事找我。你走吧。」等門關上，你才知道原來那疊事要做這麼久。';
}
export function compareShift(s:State,stage:number):string|undefined{
  const b=current(s);if(!b?.covered)return;
  const n=b.name;
  if(stage===1 && !b.compared){b.compared=s.date;
    if(b.start==='margin')return n+'今天把一張紙壓在你手下，問：「你還記得我那晚趕甚麼嗎？」你猜是趕車。對方說只想守住跟家裏說好的開飯時間，最怕的是剛穿好外套又被人叫回去。你才告訴對方，自己一直記得的是'+(b.favour?'對方第一次替你填好末欄，讓你走得安心。':'兩人第一次壓住紙角，終於敢寫明幾點要走。');
    if(b.start==='chair')return '你記得的是替'+n+'做完那一疊後，自己錯過了晚飯。對方卻記得那把椅子：「以前別人說幫忙，都是站在門口等我快點。你真的坐下來了。」你們頭一次把兩邊的事拼在一起。';
    return n+'忽然問起交接簿。你記得那晚鎖門前又折回去看了一次；對方記得的卻是你簽了名，自己第一次敢走，半路也不用摸口袋找鑰匙。';
  }
  if(stage>1 && b.compared && !b.last){b.last=s.date;
    if(b.start==='margin')return '輪到'+n+'帶人，新更表特意留下寬闊的紙邊。你以為對方只是習慣那把尺。這回先落筆的是新人，填了自己答應回家吃飯的時間。'+n+'問他：「還有哪一格要交給我，你才走得安心？」你認得這一次是誰在替誰壓紙角。';
    if(b.start==='chair')return n+'如今也要教別人交班，桌邊卻沒放椅子。你正想問，對方已把椅子搬到最後走的同事身旁。看見那人肯坐下把事情講清，你才笑着先走了。';
    return '新來的人拿着鑰匙愣在門口。'+n+'沒有把鑰匙收走，只把交接簿翻開，請下一班親自簽收。你在一旁等到名字寫好，今次你們三個都不用折回去。';
  }
}
export function callAfterLeaving(s:State):string[]{
  const b=s.annual?.shiftFriends?.find(b=>b.covered&&!b.compared && b.post!==s.workplace?.startedAt && Number(s.date.slice(0,4))-Number(b.covered.slice(0,4))>=3);
  if(!b)return [];
  b.compared=s.date;const n=b.name;
  return [b.start==='margin'?'離開舊職後，'+n+'打來問你還用不用那把尺。你記得兩人第一次壓住紙角；對方記得的卻是穿好外套走到門口，你肯接住那一更，保住了家裏那頓飯。':
    b.start==='chair'?'電話裏，'+n+'說起你從前搬過去的椅子。你一直記得那晚收尾有幾累。對方記得的是：自己終於可以坐下，把還差甚麼慢慢說完。':
    n+'來電問你記不記得那串鑰匙。你記得收工前折回去檢查；對方記得你肯在交接簿上署名，讓已下班的人安心走。'];
}
