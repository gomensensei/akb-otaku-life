import type {Pending,State} from './engine';
import type {VitalChange} from './annual-stories';
import {formatLifeMoney} from './annual-life';

export type FanHousehold = {
  partner?:{name:string; since:string; apart:boolean};
  married?:string; child?:string; visitDate?:string;
  contact?:'club'|'correspondent'; border?:'requested'|'respected';
  club?:'friends'|'introduced'|'boundary'|'repaired'|'left';
  hearing?:'book'|'card'|'quiet'; mobility?:'chair'|'home';
  visits?:{event:string; date:string; mode:'chair'|'writing'|'both'}[];
  plans?:Partial<Record<HouseholdStage,string>>;
  evenings?:'rotating'|'at-home'; farewellDate?:string;
};

export function householdStory(s:State):FanHousehold {
  if(!s.annual)throw new Error('這段關係需要人生手記');
  return s.annual.fanHousehold??={};
}

type HouseholdStage='meeting'|'wedding'|'child'|'repair'|'visit';
type Response={label:string;text:string;change:VitalChange};
type Meeting={stage:HouseholdStage;title:string;prompt:string;yes:Response;no:Response;blocked?:string};
const yearsFrom=(s:State,date:string)=>Number(s.date.slice(0,4))-Number(date.slice(0,4))-
  Number(s.date.slice(5)<date.slice(5));

function nextMeeting(s:State):Meeting|undefined {
  if(!s.annual||s.ended)return;
  const h=s.annual.fanHousehold, p=h?.partner;
  const available=(key:HouseholdStage)=>!h?.plans?.[key] || yearsFrom(s,h.plans[key]!)>=3;
  if(h?.club==='boundary' && available('repair'))return {
    stage:'repair',title:'交回名單以後',prompt:'小岑寫來一行字：往後還肯不肯來貼海報，由你自己決定。活動用的聯絡資料已由另一人保管。你再見到上次說不舒服的組員，可以怎樣做？',
    yes:{label:'向組員道歉，往後只經小組聯絡',text:'你只說自己上次做錯了，沒有要求對方接受。小岑等你貼好最後一張海報，才問你下星期還來不來。名單仍然交給別人。',change:{relationships:3,knowledge:3}},
    no:{label:'交還識別證，離開這個小組',text:'小岑收好識別證，沒有再追問。再收到公開活動通知，你自己決定要不要去。',change:{condition:2}},
  };
  if(p && !h?.married && yearsFrom(s,p.since)>=2 && available('wedding')) return {
    stage:'wedding',title:'兩個人的緊急聯絡人',prompt:p.name+'把一張聯絡表轉過來，問你願不願意結婚。'+(p.apart?'你們仍住在兩地，連哪個週末能見面都要先商量。':'你們一起收過晾乾的衣服，也試過因誰要留下等修理工而吵架。')+'這次對方願意聽你說出真心話。',
    yes:{label:'一起辦婚事，把費用和日子寫下',text:'你們刪了好幾樣旁人建議要做的事，把儀式改到兩人都能請假的日子。簽名那天，你最記得'+p.name+'堅持讓你先用自己的筆。',change:{relationships:6,happiness:4}},
    no:{label:'暫時維持伴侶關係',text:p.name+'問你哪一件事還沒有想好，你說怕一簽名就替對方決定了今後住哪裏。兩人把這個問題留給另一天。',change:{relationships:3,condition:2}},
  };
  if(h?.married && !h.child && !p?.apart && yearsFrom(s,h.married)>=2 && available('child'))return {
    stage:'child',title:'原先排好的日子以外',prompt:'你和伴侶原本把明年幾個週末留給出遊。成為照顧孩子的大人這件事，比你們預想中早來。你可以讓這段育兒經歷進入人生，或繼續兩人的生活。',
    yes:{label:'一起迎接孩子，重新安排每天的照顧',text:'孩子住進來那天，兩人都不熟練。你抱着孩子來回踱步，伴侶在飯桌旁吃完第一碗熱湯；下次輪到你坐下來。',change:{relationships:5,condition:-3}},
    no:{label:'這次繼續過兩個人的生活',text:'你和伴侶收好那張週末行程，先約好下次哪一晚能一起坐下吃飯。',change:{condition:3}},
  };
  if(p?.apart && h?.border==='requested' && !h.visitDate && s.residence.country!=='JP' &&
    yearsFrom(s,p.since)>=1 && available('visit')){
    const blocked=s.savings-s.livingCost<52?'預留下月生活費後，暫時未夠往返旅費。':s.freeHours<30?'這個月排不出來回兩程的時間。':s.job&&s.leave<3?'現有假期未夠來回探訪。':undefined;
    return {stage:'visit',title:'這次能否真的一起吃飯',prompt:'小夕挑了兩人都方便的日子，想在一間普通的小店吃飯。往返需要 '+formatLifeMoney(s,52)+' 和 30 小時'+(s.job?'，要請 3 天假':'')+'。'+(blocked??'算過預算和時間，你可以負擔這次探訪。')+'兩人仍可以留在各自的城市繼續通信。',
      yes:{label:'付往返旅費，安排這次探訪',text:'你自己付清來回旅費，在約好的小店等。小夕一坐下就畫了隻蛋給你看。你第一次發現，她畫到最後一筆會皺眉。',change:{happiness:5,relationships:4,condition:-2}},
      no:{label:'今次不出發，約在兩地同一晚吃飯',text:'你坦白說出自己的安排，小夕也把晚飯的時間留起來。兩張桌子相隔很遠，碗裏卻都是你們商量好的那一道菜。',change:{relationships:3}},blocked};
  }
  // A marriage can arise in ordinary life, including before first hearing AKB48.
  if(!p && !h?.contact && yearsFrom(s,s.origin.birthDate)>=23 && available('meeting') &&
    !h?.plans?.meeting && s.friends.some(f=>f.available&&f.closeness>=35))return {
    stage:'meeting',title:'散席時還想再見的人',prompt:'朋友帶來的阿言與你幫忙洗完最後兩隻杯。散席前對方先開口，問你想不想找一天，兩個人去吃飯。',
    yes:{label:'答應赴約，試着做彼此的伴侶',text:'阿言把一隻普通飯碗放到你面前，盛得太滿，兩人笑了很久。你們約定，哪天想一個人過，仍可以直接說。',change:{relationships:5,happiness:3}},
    no:{label:'留在朋友聚會時再見',text:'你坦白說自己喜歡現在的相處。阿言點點頭，下回在朋友家碰面，還是一人洗碗一人抹乾。',change:{relationships:2}},
  };
}

export function relationshipDecision(s:State):Pending|null {
  const m=nextMeeting(s);if(!m)return null;
  return {id:'personal-household:'+m.stage,rule:'annual_life',origin:'composite_fiction',
    causes:['兩個人以前的決定'],title:m.title,text:m.prompt,
    choices:([['yes',m.yes],['no',m.no]] as const).map(([key,r])=>({id:'household:'+m.stage+':'+key,label:r.label,description:'',cost:0,time:0,leave:0,effect:{}}))};
}

export function householdBlock(s:State,id:string):string|undefined {
  if(!id.startsWith('household:')||!s.pending?.id.startsWith('personal-household:'))return;
  const m=nextMeeting(s);
  if(!m||s.pending.id!=='personal-household:'+m.stage)return '兩人的安排已經改變。';
  if(id==='household:'+m.stage+':yes')return m.blocked;
}

export function resolveRelationship(s:State,id:string):Response|undefined {
  if(!id.startsWith('household:') || !s.pending?.id.startsWith('personal-household:'))return;
  const m=nextMeeting(s);
  if(!m || s.pending.id!=='personal-household:'+m.stage || !s.pending.choices.some(c=>c.id===id) || householdBlock(s,id))return;
  const yes=id==='household:'+m.stage+':yes',h=householdStory(s);
  (h.plans??={})[m.stage]=s.date;
  if(m.stage==='meeting' && yes)h.partner={name:'阿言',since:s.date,apart:false};
  if(m.stage==='wedding' && yes)h.married=s.date;
  if(m.stage==='child' && yes){
    h.child=s.date;
    if(s.household)s.household.careLoad+=4;
  }
  if(m.stage==='repair')h.club=yes?'repaired':'left';
  if(m.stage==='visit' && yes){
    h.visitDate=s.date;s.savings=Math.round((s.savings-52)*100)/100;s.freeHours-=30;
    if(s.job)s.leave-=3;
  }
  return yes?m.yes:m.no;
}

/** Called only in the paid, admitted branch of the real dated reservation. */
export function handshakeAccommodation(s:State,event:string,date:string):string {
  const h=s.annual?.fanHousehold;
  const chair=h?.mobility==='chair',book=h?.hearing==='book',card=h?.hearing==='card';
  if(!h||!chair&&!book&&!card)return '';
  const visits=h.visits??=[];
  if(visits.some(v=>v.event===event))return '';
  const repeatChair=visits.some(v=>v.mode==='chair'||v.mode==='both');
  const repeatWriting=visits.some(v=>v.mode==='writing'||v.mode==='both');
  visits.push({event,date,mode:chair&&(book||card)?'both':chair?'chair':'writing'});
  const lines:string[]=[];
  if(chair)lines.push(repeatChair?'這次你先把想休息的時間告訴同行者，自己轉動輪椅走到約好的會合處。':'今天你坐輪椅到了會場，先和同行者約好走散時在哪裏會合。對方等你示意，才走到你旁邊。');
  if(book)lines.push(repeatWriting?'你把白色畫簿翻到新一頁。以往寫給自己的提示還留在上面，這次等候時，你把想表達的幾個字寫大了一點。':'輪到你時，你把白色畫簿上自己寫的字轉向面前的人。手指還在抖，卻終於把想講的那句完整遞了出去。');
  if(card)lines.push('你拿出記下自己溝通需要的小卡，先讓工作人員看。人聲混在一起時，你指一指卡上的字，等對方寫下下一步。');
  return lines.join('');
}
