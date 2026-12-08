import type { Pending, State } from './engine';
import type { VitalChange } from './annual-stories';
import { formatLifeMoney } from './annual-life';
import { listener } from './fan-scenes';
import { hasFanPaths } from './journal-editions';
import { akbMember } from '../world/akb-members-v52';
import { FAN_HANDSHAKES } from '../world/fan-handshakes';

const cuts = {
  reserves:[1,3,6], wages:[0.8,1,1.5], costs:[30,60,90], debt:[0.000001,0.5,1,3],
  heat:[20,48,70,90], discs:[1,3,6,10],
};
type Factor = keyof typeof cuts | 'member' | 'company' | 'pass';
type Snapshot = Record<Factor,string>;
type Crossing = {factor:Factor;from:string;to:string;date:string};
type Action = 'cap'|'review'|'repay'|'rest'|'listen'|'compare'|'visit'|'share';
type Response = {action:Action;label:string;line:string;change:VitalChange};
type Scene = {title:string;text:string;options:Response[];person?:string};
export type SharedFanState = {
  snapshot:Snapshot; queue:Crossing[]; seen:Record<string,string>; last?:string;
  offer?:Scene & {id:string;crossing:Crossing}; echo?:string;
};
const age=(s:State)=>Number(s.date.slice(0,4))-Number(s.origin.birthDate.slice(0,4))-Number(s.date.slice(5)<s.origin.birthDate.slice(5));
const month=(d:string)=>Number(d.slice(0,4))*12+Number(d.slice(5,7));
const band=(value:number,limits:number[])=>String(limits.filter(c=>value>=c).length);
const key=(c:Crossing)=>[c.factor,c.from,c.to].join('|');
const name=(id:string)=>akbMember(id)?.nameJa??id;
const memberName=(s:State)=>s.fanLife?.main?name(s.fanLife.main):'自己最常留意的成員';
function heldEvents(s:State) {
  const f=s.fanLife;
  return !s.fan.active||!f?[]:FAN_HANDSHAKES.filter(e=>e.known<=s.date && e.sale<=s.date &&
    s.date<(e.postponed?.notice??e.date) && !f.finished.includes(e.id) && (f.tickets[e.single]??0)>0)
    .sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}
function snapshot(s:State):Snapshot {
  const f=s.fanLife, essentials=Math.max(1,s.livingCost);
  const heat=f?.heat??(s.fan.active?Math.max(15,Math.min(100,s.fan.interest)):0);
  const passes=heldEvents(s).map(e=>e.id+'@'+band(f!.tickets[e.single]!,[1,3]));
  return {reserves:band(s.savings/essentials,cuts.reserves),wages:band(s.income/essentials,cuts.wages),
    costs:band(s.livingCost,cuts.costs),debt:band(s.debt/essentials,cuts.debt),
    heat:band(s.fan.active?heat:0,cuts.heat),discs:band(Object.values(f?.copies??{}).reduce((a,b)=>a+b,0),cuts.discs),
    member:f?.main??'',company:(f?.others??[]).slice().sort().join('|'),pass:passes.join('|')};
}
const priority:Factor[]=['pass','debt','member','company','discs','heat','reserves','wages','costs'];
const financial=new Set<Factor>(['debt','wages','costs','reserves']);

/** A new journal (including a migrated one) starts from what its owner already has. */
export function observeSharedFan(s:State):void {
  if(!s.annual || !hasFanPaths(s.version))return;
  const next=snapshot(s), h=s.annual.sharedFan;
  if(!h){s.annual.sharedFan={snapshot:next,queue:[],seen:{}};return;}
  const old=h.snapshot;
  h.snapshot=next;
  h.queue=h.queue.filter(c=>month(s.date)-month(c.date)<6);
  for(const factor of priority){
    if(old[factor]===next[factor])continue;
    // If it rose and fell before we got round to discussing it, the old question no longer fits.
    h.queue=h.queue.filter(c=>c.factor!==factor);
    if(financial.has(factor)?age(s)<18:(!s.fan.active||s.date<'2005-12-08'||age(s)<6))continue;
    if((factor==='pass'||factor==='member'||factor==='company')&&!next[factor])continue;
    const c={factor,from:old[factor],to:next[factor],date:s.date};
    if(!h.seen[key(c)]||month(s.date)-month(h.seen[key(c)]!)>=24)h.queue.push(c);
  }
  // An open journal invitation can change while the player is using the fan desk.
  // Keep the pending choices in step with today's ticket, balance and favourite.
  if(h.offer && s.pending?.id===h.offer.id && priority.some(f=>old[f]!==next[f])){
    delete h.offer;
    s.pending=sharedFanDecision(s);
  }
}
const response=(action:Action,label:string,line:string,change:VitalChange):Response=>({action,label,line,change});
const reserveNames=['不夠一個月','夠一個月，未夠三個月','夠三個月，未夠半年','夠半年或以上'];
const wageNames=['連八成都未夠','夠八成以上，仍未完全應付','剛可應付，未到一倍半','已到一倍半或以上'];

// Each destination band has its own small incident. Cash amounts and the
// available replies below still come from the player's real accounts.
const incidents={
  reserves:[
    '你本想答應一頓飯，筷子已拿好，才想起下次出糧前還有一筆要付。',
    '你把下個月的生活費圈起來，第一次敢在圈外寫一件自己想做的事。',
    '有人問三個月後那個週末可不可約。你沒有像往常一樣立刻說到時再算，先去拿了日曆。',
    '你把半年的帳頁攤開，才發現自己一直為怕少一日工錢而推辭的那頓飯，現在可以重新約。',
  ],
  wages:[
    '在收銀台排隊時，你把購物籃裏最後放進去的東西拿了出來。',
    '欠的一角不大，卻剛好是你原本打算用來回家的那一程車。',
    '你用手指蓋住糧單的總數，一張一張對上帳單。這次最後一張也對得上。',
    '算過全部帳單後，糧單上還有一截空白。你忽然想起，那個等你約的人已經等過好幾個星期。',
  ],
  costs:[
    '把收據抄到最後一行，你抽出夾在簿底的那張，才發現今個月毋須再替那一項預留。',
    '雜貨和車費分開看都不多。你把兩張紙放在一起，才明白錢包為甚麼比想像中輕。',
    '你拿着週末的邀約，看了半天才回覆。每月必須先付的那一疊帳單，如今比活動單張厚。',
    '你將幾張帳單按到期日排好，飯桌幾乎沒有位置。今晚最想有人替你做的，只是陪你坐到計完。',
  ],
  debt:[
    '你在那筆還清的數字旁寫了日期。寫完仍多望了兩眼。',
    '你把第一次欠下的小數寫在收據背面，怕遲些連為甚麼欠也說不清。',
    '你拿半個月的日常開支來比，才明白一句「下次還」要從多少頓飯裏排出來。',
    '要用足足一個月的生活費才能填回這筆錢。有人約你出門，你第一次沒有立即說好。',
    '翻過幾頁，欠款已經相當於幾個月的生活。你把簿留在桌上，決定今天只先處理一筆。',
  ],
  heat:[
    '播放清單自己走完了。你收起耳機，發現今天想先聽身旁的人說話。',
    '你能哼完副歌，歌名卻還要翻碟背。你把喜歡的那幾秒記了下來。',
    '朋友說起某一段，你立刻能在歌裏找到。兩個人聽到的是同一句，在意的卻是不同的聲音。',
    '你早了一站下車也沒發覺，腦裏還在排下次見面想說哪一句。',
    '手機一亮你就伸手。這次你想了一會才打開通知，今晚要留多少時間給這份喜歡，由你來定。',
  ],
  discs:[
    '架上空出來時，那個原先擱着碟盒的位置仍然很顯眼。',
    '第一個碟盒有一道新指印。你把布拿出來，又覺得這樣才像是自己真的聽過。',
    '把幾張碟放在桌上，才看清自己反覆拿起的是哪一張。',
    '你要挪走一排書才能放下這幾張碟。騰出的空位令你想起，還有哪些自己沒仔細聽完。',
    '碟已多得要分兩疊放。你最想拿給別人聽的那一張，還得坐下來慢慢找。',
  ],
};
function financeScene(s:State,c:Crossing):Scene {
  const peer=listener(s), short=s.savings<s.livingCost || s.income<s.livingCost;
  const fan=s.fan.active, record=s.fanLife?.disc;
  const hasDebt=s.debt>0;
  let text='', title='';
  if(c.factor==='debt'){
    title=hasDebt?'欠款那頁愈揭愈慢':'鉛筆終於可以劃過的那行';
    text=hasDebt?'帳上的欠款還有 '+formatLifeMoney(s,s.debt)+'。你想在晚飯前把簿收起，手卻停在下一筆開支上。':'帳上那筆欠款終於歸零。你把簿翻回第一次寫下金額那頁，想起當時自己連餘額也不敢望。';
  }else if(c.factor==='reserves'){
    title=Number(c.to)>Number(c.from)?'看餘額時，那口氣':'今晚先計到下個月';
    text='你用現有儲蓄 '+formatLifeMoney(s,s.savings)+' 除以每月生活費，'+reserveNames[Number(c.to)]+'。'+(Number(c.to)>Number(c.from)?'原先看到邀約就準備推辭，這次你讓自己先聽完。':'上次說「下次再約」時，你以為那一天會來得容易一些。');
  }else if(c.factor==='wages'){
    title='把糧單擱在帳單旁邊';
    text='這期收入 '+formatLifeMoney(s,s.income)+'，對照生活費 '+wageNames[Number(c.to)]+'。你原本只看出糧那一行，今天才把兩張紙放在一起。';
  }else{
    title='生活費那一格換了數字';
    text='衣食住行每月要 '+formatLifeMoney(s,s.livingCost)+'。同樣一筆儲蓄，能撐的時間隨着開支一起變了。';
  }
  const factor=c.factor as 'reserves'|'wages'|'costs'|'debt';
  text+=' '+incidents[factor][Number(c.to)];
  if(fan && record)text+='《'+record+'》就擱在簿旁，下一次打算花多少也該放在這一頁。';
  const spare=Math.max(0,s.savings-s.livingCost);
  let first:Response;
  if(hasDebt && spare>=0.01){
    first=response('repay','用生活費以外的餘額還一部分','你把真的能還的那一筆劃過去，才肯把肩膀放鬆。',{condition:3,knowledge:2});
  }else if(fan){
    first=response('cap','買碟每月先以一張為限','你把價錢寫在唱片架旁。下一次選唱片時，普通盤和附券版要共用這一格。',{knowledge:4,condition:2});
  }else first=response('review','同人一起逐筆對清開支','你把兩張紙推給'+peer.name+'，請對方陪自己找出最容易漏掉的一筆。',{knowledge:4,relationships:2});
  const second=short?response('rest','今晚先歇一歇，留起手上現金','你收起收據，為自己好好做了一頓飯。要計的數還在，你決定明早精神好些再算。',{health:3,condition:3})
    :response('share','留一晚給身邊的人','你約'+peer.name+'一起吃平日那頓飯。沒有人要你交代今天賺了多少，你終於慢慢把心事說完。',{relationships:4,happiness:2});
  const options=[first,second];
  if(fan && !hasDebt && Number(s.annual?.sharedFan?.snapshot.reserves)>=2 && (s.fanLife?.heat??0)>=48){
    options.push(response('visit','把有餘裕的週末留給一次現場','你和'+peer.name+'攤開日曆，只圈起能請假的週末。你仍要等合用的券，但今晚第一次有空把回程也算好。',{knowledge:3,happiness:3}));
  }
  return {title,text,options,person:peer.id};
}
function fandomScene(s:State,c:Crossing):Scene {
  const f=s.fanLife, peer=listener(s), main=memberName(s), disc=f?.disc;
  const tight=s.debt>0||s.savings<Math.max(s.livingCost,1), hot=(f?.heat??s.fan.interest)>=48;
  const event=heldEvents(s)[0];
  if(c.factor==='pass' && event){
    const n=f!.tickets[event.single]!, place=event.place;
    const burden=tight?'你把銀包打開了一半便停下，餘下的旅費比想像中難儲。':s.residence.country!=='JP'?'你先查可以趕得上的回程，再算要空出幾天。':'你重看出門與回家的時間，想像要怎樣安排當天。';
    return {title:'從碟盒裏抽出另一張紙',text:'《'+event.single+'》有 '+n+' 張適用的券。'+event.date+' 的'+place+'場可以使用。'+(n>=3?'你攤開幾張券，開始想同一天有沒有體力等第二輪。':'你把這一張夾進碟盒，來回翻看應該在哪一天拿出來。')+burden,person:peer.id,options:[
      response('visit','把這場寫入行程草稿','你把「'+place+'」抄在票旁，再把日子留給確認。打開推し活時，可以親自核對生活費、假期和車程，決定是否預約。',{knowledge:4,happiness:2}),
      response('share','先問對方想不想一起聽這張碟','你把券收進封套，問'+peer.name+'能否陪你聽《'+event.single+'》。第一次有人問你，若只揀一段會播哪裡。',{relationships:4,happiness:2})]};
  }
  let title:string,text:string;
  if(c.factor==='member'){
    title=c.from?'舊名字還留在第一頁':'那個首先寫下的名字';
    text=c.from?'你把'+name(c.from)+'那頁留在原處，把'+main+'寫到最前。'+peer.name+'問起，你想先談哪一段日子？':'你寫下'+main+'的名字。'+peer.name+'問：「是在哪一刻開始，你會特別留意她？」';
  }else if(c.factor==='company'){
    title='同一首歌，兩個名字';const others=(f?.others??[]).map(name).join('、');
    text='手帳頭一頁有'+main+'，旁邊還寫着'+others+'。'+peer.name+'想知道，下次播到同一段，你的目光會先停在哪裏。';
  }else if(c.factor==='discs'){
    title='唱片架要騰一個位置';
    const total=Object.values(f?.copies??{}).reduce((a,b)=>a+b,0);
    text='你數清架上的 '+total+' 張唱片。'+(disc?'《'+disc+'》的盒邊剛好卡住手指。':'整理到最下面那張，你坐了下來。')+
      (tight?'下一筆生活費還懸着，你想起未必每次心動都要換成一張收據。':hot?'這些日子你一談起喜歡的段落就停不了口。':'架上添了位置，你反而想把一首歌從頭聽完。');
  }else{
    const rising=Number(c.to)>Number(c.from);
    title=rising?'這星期又按了重播':'播到副歌才想起來';
    text=(rising?'這陣子總會提早把耳機拿出來，等着自己最喜歡的幾秒。':'以前等着播到的那一句，今天過了才察覺。')+
      (f?.main?'你望望手帳裏'+main+'的名字，發現和初次寫下時，想從作品裏得到的東西變了。':'你還在摸索，這份喜歡該在生活裏佔多少時間。');
  }
  if(c.factor==='discs' || c.factor==='heat')text+=' '+incidents[c.factor][Number(c.to)];
  const tired=(s.annual?.health??80)<50 || s.energy<45 || !!s.workload?.active;
  if(tired && hot)text+=' 你想繼續聽，卻在同一段上打了兩次呵欠。';
  const first=tight && c.factor==='discs'?response('cap','先把下個月的買碟上限定成一張','你把盒子放回去，替下個月定下一張的上限。身旁的人沒有催你再添一張。',{knowledge:4,condition:2})
    :response('compare',f?.main?'在手帳替'+main+'記一段':'安靜聽完整首再寫下來','你把耳機戴好，記低自己在哪一段開始屏住呼吸。下回再翻，'+(f?.main?main+'旁邊':'曲名下面')+'就多了屬於你的一句。',{knowledge:3,happiness:3});
  const options=[first,
    response('listen','請'+peer.name+'先揀一段','你把播放鍵交給'+peer.name+'。對方按停的，偏偏是你以前總會跳過的地方。你決定這次等人講完。',{relationships:4,knowledge:2})];
  if(tired && hot)options.push(response('rest','把耳機收起，今晚先休息','你向'+peer.name+'說想留待明天再聽。把電話放遠一點時，才發現自己已經很久沒有這麼早熄燈。',{health:3,condition:4}));
  return {title,text,person:peer.id,options};
}

export function sharedFanDecision(s:State):Pending|null {
  const h=s.annual?.sharedFan;
  if(!h || !hasFanPaths(s.version))return null;
  if(!h.offer){
    if(h.last && month(s.date)-month(h.last)<3)return null;
    const c=priority.map(f=>h.queue.find(q=>q.factor===f && q.to===h.snapshot[f])).find(q=>!!q);
    if(!c)return null;
    const scene=financial.has(c.factor)?financeScene(s,c):fandomScene(s,c);
    if(h.echo)scene.text+=' '+h.echo;
    h.offer={...scene,crossing:c,id:'sharedfan:'+c.factor+':'+c.date};
  }
  const o=h.offer;
  return {id:o.id,rule:'annual_life',origin:'composite_fiction',title:o.title,text:o.text,causes:['生活手記'],
    choices:o.options.map((r,i)=>({id:o.id+':'+i,label:r.label,description:'',cost:0,time:0,leave:0,effect:{}}))};
}

export function chooseSharedFan(s:State,id:string):{line:string;change:VitalChange;label:string}|undefined {
  const h=s.annual?.sharedFan,o=h?.offer;
  if(!h || !o || s.pending?.id!==o.id || !hasFanPaths(s.version))return;
  const selected=o.options.find((_,i)=>id===o.id+':'+i);
  if(!selected)return;
  let line=selected.line;
  const econ=s.annual!.fanEconomy??={};
  if(selected.action==='cap')econ.boundary='budget';
  if(selected.action==='visit')econ.priority='visit';
  if(selected.action==='share')econ.priority='share';
  if(selected.action==='repay'){
    const sum=Math.floor(Math.min(s.debt,Math.max(0,s.savings-s.livingCost),Math.max(1,s.livingCost*.25))*100)/100;
    if(sum>0){
      s.savings=Math.round((s.savings-sum)*100)/100;s.debt=Math.round((s.debt-sum)*100)/100;
      line+=' 你交還 '+formatLifeMoney(s,sum)+'，帳上尚欠 '+formatLifeMoney(s,s.debt)+'。';
    }else line='你把今天的餘額再核一次，這刻沒有可另行撥去還款的數目。你決定先留起生活費。';
  }
  const person=s.friends.find(p=>p.id===o.person);
  if(person && (selected.action==='listen'||selected.action==='share'||selected.action==='review'))person.closeness=Math.min(100,person.closeness+2);
  const f=s.fanLife;
  if(f && f.heat!==null && ['compare','listen','visit'].includes(selected.action))f.heat=Math.min(100,f.heat+2);
  const label=selected.label;
  h.echo='翻到前一頁，你還記得當時決定「'+label+'」。';
  if(f && !financial.has(o.crossing.factor))f.recall.push({kind:'note',date:s.date,title:o.title+' · '+label});
  h.seen[key(o.crossing)]=s.date;h.last=s.date;
  h.queue=h.queue.filter(c=>!(c.factor===o.crossing.factor && c.date===o.crossing.date && c.to===o.crossing.to));
  delete h.offer;
  return {line,change:selected.change,label};
}
