import type { Choice, Pending, State } from './engine';
import { age, monthsBetween } from './engine';
import { regionalGift, type RegionalGift } from '../world/regional-gifts';
import { hasEveryday } from './journal-editions';
import { formatLifeMoney } from './annual-life';
import { healthContextLine } from './everyday-health';
import type { VitalChange } from './annual-stories';

type Recipient={id:string;name:string;role:'family'|'friend'|'partner'};
type Occasion='child'|'student'|'earnings'|'care'|'reunion'|'ordinary';
export type GiftOffer={person:Recipient;item:Pick<RegionalGift,'id'|'name'|'parcel'|'cost'|'kind'>;occasion:Occasion;signature:string;guest?:Recipient};
type Gesture='give'|'together'|'visit'|'note';
type GiftMemory={date:string;person:Recipient;gesture:Gesture;guest?:Recipient;name:string;kind:RegionalGift['kind'];line:string;reply?:string};
export type GiftJournal={last:string;signature:string;records:GiftMemory[]};

function recipients(s:State):Recipient[]{
  if(!s.annual || age(s)<8 || s.annual.relationships<36)return [];
  const people:Recipient[]=[];
  const partner=s.annual.fanHousehold?.partner;
  if(partner && !partner.apart && s.annual.relationships>=48)people.push({id:'partner',name:partner.name,role:'partner'});
  if(age(s)>=12 && s.annual.relationships>=42){
    for(const f of s.friends.filter(f=>f.available && f.closeness>=35).sort((a,b)=>b.closeness-a.closeness))
      people.push({id:f.id,name:f.name,role:'friend'});
  }
  if((s.household??s.origin.family).support>=30)people.push({id:'family',name:'家人',role:'family'});
  return people;
}
const previous=(s:State,id:string)=>s.annual?.gifts?.records.filter(r=>r.person.id===id).at(-1);
const occasionLine:Record<Occasion,string>={
  child:'你摸着口袋裏存下的零用錢，在店門前站了一會，想起平時總有人替你留下一份。',
  student:'散課時大家各自趕路。你在店門前停下，忽然想跟一個人好好坐一會。',
  earnings:'你重新算過出糧後剩下的錢。這一次，你想親手選些東西帶過去。',
  care:'近來大家只顧着問事情辦妥沒有。你想找一個晚上，坐下來聽對方慢慢講。',
  reunion:'有一陣子沒坐下來談了。經過店門時，你想起上次分別前，有一句話還未講完。',
  ordinary:'你從架前走過，又折回來看了一眼。想起一個人，比決定買甚麼還要早。',
};
function occasion(s:State,p:Recipient):Occasion{
  if(age(s)<13)return 'child';
  if((s.household?.careLoad??0)>=6 || s.annual?.fanHousehold?.child && p.role==='partner')return 'care';
  if(previous(s,p.id))return 'reunion';
  if(s.education==='college' || age(s)<18)return 'student';
  return s.income>0 && s.income>=s.livingCost?'earnings':'ordinary';
}
function signature(s:State,p:Recipient):string{
  const base=Math.max(1,s.livingCost);
  const band=(value:number,limits:number[])=>limits.filter(n=>value>=n).length;
  return [p.id,occasion(s,p),band(age(s),[13,18,25,40,60]),band(s.annual!.relationships,[42,55,70]),
    band(s.savings/base,[1,3,6]),band(s.income/base,[.8,1,1.5]),s.residence.prefecture??s.residence.country].join('|');
}
export function giftContacts(s:State):Recipient[]{
  if(!hasEveryday(s.version) || !s.annual || s.ended)return [];
  const past=s.annual.gifts;
  return past && monthsBetween(past.last,s.date)<4?[]:recipients(s);
}
function canHost(s:State):boolean{
  const monthly=Math.max(1,s.livingCost);
  return age(s)>=18 && s.annual!.relationships>=55 && s.income>=monthly && s.savings>=3*monthly && s.debt===0;
}
export function giftDecision(s:State,requested?:string):Pending|null{
  const people=giftContacts(s);
  const h=s.annual?.gifts;
  // Give each real relationship a turn, with the longest wait first.
  const person=requested?people.find(p=>p.id===requested):people.sort((a,b)=>
    (previous(s,a.id)?.date??'').localeCompare(previous(s,b.id)?.date??''))[0];
  if(!person)return null;
  const key=signature(s,person), since=h?monthsBetween(h.last,s.date):Infinity;
  if(!requested && (since<18 || h?.signature===key && since<36))return null;
  const product=regionalGift(s),{id,name,parcel,kind,cost}=product;
  const gift:GiftOffer={person,item:{id,name,parcel,kind,cost},occasion:occasion(s,person),signature:key};
  const guest=people.find(p=>p.id!==person.id && p.name!==person.name);
  if(guest && canHost(s))gift.guest=guest;
  const past=previous(s,person.id);
  const memory=past?((past.gesture==='give'||past.gesture==='together')?'上次你親手把'+past.name+'交給'+person.name+'。':past.gesture==='note'?'上次你沒帶東西，只留了一張寫給'+person.name+'的便條。':'上次你空手赴約，把一段時間留給了'+person.name+'。'):'';
  const known=person.name+'說：「'+(s.freeHours<6?'你有空才過來，不用趕。':'你來坐坐，我就很高興。')+'」';
  function option(id:string,label:string,description:string,cost=0,time=0):Choice{return {id:'gift:'+id,label,description,cost,time,leave:0,effect:{}};}
  return {id:'local-gift:'+s.date,rule:'annual_life',origin:'composite_fiction',gift,
    title:gift.guest?'把平常分開見的人約到一起':'想起'+person.name+'的時候',text:occasionLine[gift.occasion]+memory+'店裏有'+parcel+'。'+known+
      (gift.guest?'你和'+person.name+'提起'+gift.guest.name+'，忽然想到如今手上能多留一份，這回可以問問兩個人想不想一起來。':''),
    causes:['與'+person.name+'相處的日子','現居地的物產與手頭預算'],
    choices:[option('give','問'+person.name+'是否想收'+name,'獲對方答應才買下交收。花費 '+formatLifeMoney(s,cost)+'。',cost,1),
      ...(gift.guest?[option('together','約'+person.name+'和'+gift.guest.name+'，每人帶一份'+name,'兩人答應才準備。兩份共 '+formatLifeMoney(s,cost*2)+'，留三小時相聚。',cost*2,3)]:[]),
      option('visit','留一段時間給'+person.name,'留兩小時坐下來談。',0,2),
      option('note','寫一張便條給'+person.name,'不添購東西，把惦記的人和事寫下。',0,.5),
      option('pass','今天先照自己的安排','把時間和預算留在手上。')]};
}
export function giftReason(s:State,c:Choice):string|undefined{
  if(!['gift:give','gift:together'].includes(c.id) || !s.pending?.gift)return;
  const {person}=s.pending.gift;
  const reserve=age(s)>=18?s.livingCost:0;
  const available=s.savings-reserve;
  if(available<c.cost)return '預留日常開支後，還差 '+formatLifeMoney(s,c.cost-available)+'。也可寫便條或相約坐一會。';
  if(c.id==='gift:together' && !canHost(s))return '這次先留起三個月生活費，仍可單獨送一份或改為見面。';
  if(age(s)>=18 && s.income<s.livingCost && s.savings<3*Math.max(1,s.livingCost) && s.debt>0)
    return '這期收入未夠日常開支，亦有欠款。你決定先不用錢，仍可約'+person.name+'見面。';
}
const use:Record<RegionalGift['kind'],string>={
  food:'那天打開包裝，你還在說從哪裏買來，對方已把第一份留給了你。',
  drink:'你記得的反而是兩隻杯碰到桌面的聲音。那天你們坐了很久。',
  tableware:'對方把它放在常用的位置，說不用等特別的日子才拿出來。',
  paper:'對方後來用它寫了幾句給你。你認得那個落筆特別重的字。',
  textile:'你後來才看見對方把它帶了出門，摺起來的方式還是跟你那天一樣。',
  keepsake:'再見時，你在對方日常放東西的位置認出了它。原來對方還記得那天。',
};
export function chooseGift(s:State,id:string):{text:string;change:VitalChange;label:string}|undefined{
  const a=s.annual,offer=s.pending?.gift,c=s.pending?.choices.find(c=>c.id===id);
  if(!hasEveryday(s.version) || !a || !offer || !c || !id.startsWith('gift:'))return;
  const h=a.gifts??={last:s.date,signature:'',records:[]};
  const {person,item}=offer;
  h.last=s.date;h.signature=offer.signature;
  if(id==='gift:pass')return {text:'你在店門前停了一會便繼續走。今天沒有約人，也沒有多付一筆錢。',change:{},label:c.label};
  const gesture=id.slice(5) as Gesture;
  let line:string,change:VitalChange;
  if(gesture==='give'){
    line=person.name+'聽你講起'+item.name+'，說想收下。你才回去付錢，把'+item.parcel+'交到對方手裏。'+
      (offer.occasion==='child'?'找回來的零錢還在手心，你已經忍不住笑了。':offer.occasion==='earnings'?'這份禮物是你用這期出糧的錢揀的。你把收據收好，沒有連價錢一起遞出去。':'你原先練了一句很長的話，見到對方卻只說得出「給你的」。')+(healthContextLine(s,'mark')?'包裝上有一張手寫小卡。'+healthContextLine(s,'mark'):'');
    change={relationships:3,happiness:2};
  }else if(gesture==='together' && offer.guest){
    line='你分別問了'+person.name+'和'+offer.guest.name+'。兩個人都說想來，你才買下兩份'+item.name+'。三個人圍着桌坐下，你原本怕大家不熟，後來反而是你最少說話。';
    change={relationships:5,happiness:3,condition:-2};
    const guest=s.friends.find(f=>f.id===offer.guest!.id);
    if(guest)guest.closeness=Math.min(100,guest.closeness+2);
  }else if(gesture==='visit'){
    line='你把'+item.name+'留在店裏，問'+person.name+'哪天有空。坐下時對方說起最近一件小事；你沒有催着聽結局，讓對方從頭講完。';
    change={relationships:4,condition:-1,happiness:2};
  }else{
    line='你把原本想在店裏講的那句話寫在紙上。'+person.name+'接過便條時沒有立刻打開，只小心把它摺好，說想回去慢慢讀。'+healthContextLine(s,'mark');
    change={relationships:2,knowledge:1};
  }
  const friend=s.friends.find(f=>f.id===person.id);
  if(friend)friend.closeness=Math.min(100,friend.closeness+(gesture==='visit'?4:2));
  h.records.push({date:s.date,person,gesture,...(gesture==='together'?{guest:offer.guest}:{}),name:item.name,kind:item.kind,line});
  return {text:line,change,label:c.label};
}
export function giftPages(s:State):string[]{
  if(!hasEveryday(s.version) || s.ended)return [];
  const pages:string[]=[];
  for(const gift of s.annual?.gifts?.records??[]){
    if(gift.reply || monthsBetween(gift.date,s.date)<6)continue;
    const p=gift.person.name;
    gift.reply=gift.gesture==='together' && gift.guest?p+'再次提起'+gift.name+'。那天和'+gift.guest.name+'聊到一半的話題，兩人居然還都記得。這次由他們開口約你。':gift.gesture==='give'?p+'又提起那份'+gift.name+'。'+use[gift.kind]
      :gift.gesture==='visit'?p+'記得上次那兩小時。這趟輪到你講，對方也把椅子拉近，讓你把一句話說完。'
      :p+'把上次的便條翻到背面，在你那行字下面添了回信。你把自己的字和對方的字讀了兩遍。';
    pages.push(gift.reply);
  }
  return pages;
}
