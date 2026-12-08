import type { Domain, Pending, State } from './engine';
import type { VitalChange } from './annual-stories';
import { hasEveryday } from './journal-editions';

type Person = {id:string; name:string};
type Frame = {
  age:number; ties:number; trust:number; knowledge:number; mood:number; moodDrop:number; energy:number; health:number;
  hours:number; care:number; income:number; cost:number; reserve:number; debt:number; paid:boolean;
  active:boolean; heat:number; person:Person; topic:string; disc:string; home:string; job:string; earlier?:Memory;
};
type Reply = {
  label:string; line:string; later:string; change:VitalChange; time?:number; cost?:number; bond?:number;
};
type Scene = {title:string; setup:string; replies:Reply[]};
type Rule = {
  id:string; matches:(f:Frame)=>boolean; scene:(f:Frame)=>Scene;
  transition?:'home'|'job';
};
type Crossing = {id:string; date:string};
type Offer = Scene & {key:string; rule:string; person:Person};
type Memory = {date:string; person:Person; label:string; later:string; told:boolean};
export type EverydaySocial = {
  eligible:string[]; home:string; job:string; queue:Crossing[]; lastSeen:Record<string,string>;
  last?:string; offer?:Offer; memories:Memory[];
};
const month=(d:string)=>Number(d.slice(0,4))*12+Number(d.slice(5,7));

const activities:Record<Domain,string>={
  music:'替一首歌畫出拍子',language:'把一句難懂的話講明白',digital:'找出兩份記錄差在哪裏',
  craft:'摺一個站得穩的紙座',care:'把一件費力的事分成兩個人能做的份量',movement:'畫一條能慢慢走完的路線',
};
const domains=Object.keys(activities) as Domain[];
function frame(s:State):Frame {
  const a=s.annual!;
  const age=Number(s.date.slice(0,4))-Number(s.origin.birthDate.slice(0,4))-Number(s.date.slice(5)<s.origin.birthDate.slice(5));
  const friend=s.friends.filter(f=>f.available).sort((x,y)=>y.closeness-x.closeness || x.id.localeCompare(y.id))[0];
  const partner=a.fanHousehold?.partner;
  const person=friend ? {id:friend.id,name:friend.name}
    : partner && !partner.apart ? {id:'partner',name:partner.name} : {id:'household',name:'家人'};
  const best=domains.reduce((x,y)=>s.skills[x]>=s.skills[y]?x:y);
  const home=s.residence;
  const fan=s.fanLife;
  const priorYear=Number(s.date.slice(0,4))-1;
  const lastDecember=a.history.slice(-2).find(row=>row.year===priorYear);
  const disc=fan?.disc && fan.copies[fan.disc]>0 ? fan.disc : Object.entries(fan?.copies??{}).find(([,copies])=>copies>0)?.[0];
  return {age,ties:a.relationships,trust:friend?.closeness??s.household?.support??s.origin.family.support,
    knowledge:a.knowledge,mood:s.wellbeing,moodDrop:(lastDecember?.happiness??s.wellbeing)-s.wellbeing,
    energy:s.energy,health:a.health,hours:s.freeHours,
    care:s.household?.careLoad??0,income:s.income,cost:Math.max(1,s.livingCost),reserve:s.savings,
    debt:s.debt,paid:!!s.job||!!s.studentWork?.planned,active:s.fan.active,heat:s.fanLife?.heat??s.fan.interest,
    person,topic:activities[best],disc:disc??'',job:s.job??'',
    earlier:a.everydaySocial?.memories.filter(m=>m.person.id===person.id && m.told && month(s.date)-month(m.date)>=24).at(-1),
    home:[home.country,home.prefecture,home.admin1,home.admin2,home.locality].filter(Boolean).join('/')};
}

const rules:Rule[]=[
  {
    id:'playground',matches:f=>f.age>=6 && f.age<12 && f.ties>=32 && f.trust>=30,
    scene:({person:p})=>({
      title:'地上的最後一格',setup:p.name+'陪你在地上排石子。剩下最後一格時，兩隻手同時伸了過去。誰來定這個遊戲怎樣玩？',
      replies:[
        {label:'輪流改一條規矩',line:'你加了一格，'+p.name+'偏要把它移到另一頭。等你照那個走法玩過一次，才發現原來也走得通。',later:'你仍記得那堆石子。輪到'+p.name+'排的那一局，你第一次發現自己的規矩也可以給人改。',change:{knowledge:2,relationships:3},time:1,bond:2},
        {label:'先看一局，記住卡在哪裏',line:'你把手放回膝上。'+p.name+'走到最後也卡住，兩個人望着那一格一起笑了。',later:'你記得'+p.name+'在最後一格停下的手。後來有人看了很久才肯玩，你也願意替對方留個位置。',change:{knowledge:3,happiness:2},bond:1}
      ]})
  },
  {
    id:'joint-page',matches:f=>f.age>=12 && f.age<18 && f.knowledge>=22 && f.ties>=35,
    scene:({person:p,topic})=>({
      title:'一張紙，兩個人的筆迹',setup:p.name+'指着你紙上那句「'+topic+'」，在旁邊畫了個問號。你本來只打算自己試，現在多了一個有主意的人。',
      replies:[
        {label:'一人做半頁，再交換試一次',line:'你和'+p.name+'各在紙上佔一邊。換手後你照着對方的步驟做，笑出來的地方剛好和對方畫圈的位置相同。',later:'翻到寫着「'+topic+'」的半張紙，'+p.name+'那個歪歪的圈仍在。你還能指出，哪一步是交到對方手裏才改的。',change:{knowledge:3,relationships:3},time:2,bond:2},
        {label:'只請對方指出最難明的一句',line:p.name+'只讀了一句便停下來。你差點想搶過紙解釋，最後把那個停頓也畫在紙上。',later:'重讀「'+topic+'」時，你一看到'+p.name+'畫的問號就懂得在哪裏停。那句說明後來只剩半行，倒容易跟上。',change:{knowledge:4,condition:1},bond:1}
      ]})
  },
  {
    id:'after-work',transition:'job',matches:f=>f.age>=16 && !!f.job && f.trust>=30,
    scene:({person:p,hours})=>({
      title:'收工之後，在哪裏等',setup:'你要為眼前這份工作重新安排日子，'+p.name+'問以後約在甚麼時候。'+(hours<24?'你看着不多的空檔，知道答一句「隨時」會讓人白等。':'這個月還排得出空檔，你想先試一次能夠如約的時間。'),
      replies:[
        {label:'試一次收工後的短聚',line:'你給'+p.name+'一個自己趕得到的時間。坐下來時只夠喝一杯水，對方卻記得問今天那件新工作順不順。',later:'在新班表旁，你還留着和'+p.name+'坐下喝水的時間。那天最想記住的，原來是有人知道你第一天有點緊張。',change:{happiness:3,relationships:3,condition:-1},time:2,bond:2},
        {label:'說好先各自吃飯，有空才約',line:p.name+'把原來留給你的飯盒收起。你告訴對方，寧願有了可以守住的時間再邀請。',later:'你記得和'+p.name+'說過不用等飯。忙起來時，少了一個人拿着飯盒等到涼，也少了一句匆忙說的對不起。',change:{condition:3,knowledge:2}}
      ]})
  },
  {
    id:'care-clock',matches:f=>f.age>=12 && f.care>=4 && (f.hours<28||f.energy<53),
    scene:()=>({
      title:'吃到一半的飯',setup:'家裏要人照應，熱飯剛盛好又有人起身。你看着桌上的兩張凳，想起大家總是說「你先吃」，卻很少有人能坐到最後。',
      replies:[
        {label:'這次我來收尾，讓對方先吃完',line:'你留下來收拾飯後還要做的事。家人坐着吃完才把碗遞來，飯沒有再翻熱第二次。',later:'家人說起那頓終於吃得完的飯，先記得的是你把桌邊的凳拉回去，沒有催人起身。',change:{relationships:4,happiness:2,condition:-2},time:2},
        {label:'一起寫下哪個時段要換手',line:'家人負責說，你負責寫，連你需要坐下歇一會的時間也寫上。那張紙沒有人偷偷收起來。',later:'那張輪流吃飯的紙沾了醬汁。你仍認得家人替你圈過的那一格，提醒你也可以坐定吃完。',change:{knowledge:3,condition:2,relationships:2},time:1}
      ]})
  },
  {
    id:'listen',matches:f=>f.age>=10 && (f.mood<45 || (f.mood<70 && f.moodDrop>=6)) && f.trust>=42 && f.ties>=30,
    scene:({person:p})=>({
      title:'先坐一會好嗎',setup:'今天你說了半句便停了很久。'+p.name+'把旁邊那張椅子拉過來，問你想有人聽，還是想一起靜坐一陣。',
      replies:[
        {label:'只說今天最難開口的半句',line:p.name+'沒有接着替你說完。你捏着椅邊，等到自己找得到那個字，才把半句話講完。',later:'你忘了那天先講甚麼，還記得'+p.name+'讓那半句話懸着，一直等到你自己把它講完。',change:{relationships:4,happiness:2},time:1,bond:3},
        {label:'請對方陪自己靜坐一會',line:p.name+'把椅子轉向和你相同的方向。兩個人聽着外面的聲音，沒有人要你交代理由。',later:'你還認得和'+p.name+'一同靜坐時椅腳挪動的聲音。有人在旁，同樣可以少說幾句。',change:{condition:3,happiness:2},time:1,bond:2}
      ]})
  },
  {
    id:'short-walk',matches:f=>f.age>=8 && (f.energy<39||f.health<48) && f.ties>=38,
    scene:({person:p})=>({
      title:'回程可以短一點',setup:p.name+'邀你出去走一圈。今天想見對方，卻不想把剩下的體力都花在回程。你用手指在路線上比劃了一下。',
      replies:[
        {label:'只走到第一個轉角',line:'你和'+p.name+'到了轉角就折返。路短了一截，對方倒有時間講完一件一直想告訴你的小事。',later:'那次和'+p.name+'折返的轉角，比許多走到終點的路都清楚。你聽完了那件小事，也留得夠力回家。',change:{happiness:3,relationships:2,condition:-1},time:1,bond:2},
        {label:'今天坐下聊，讓腿歇一歇',line:p.name+'收好路線紙，在你身旁坐下。你們聊起小時候走錯路的笑話，這次連鞋都沒有換。',later:'你記得那張始終沒有打開的路線紙。原來和'+p.name+'約見，也可以選擇坐着度過。',change:{condition:4,relationships:2},bond:1}
      ]})
  },
  {
    id:'learning-pair',matches:f=>f.age>=18 && f.knowledge>=48 && f.ties>=42,
    scene:({person:p,topic})=>({
      title:'這回由誰拿筆',setup:'你提到「'+topic+'」，'+p.name+'把筆放到你們中間。兩人都想知道，這件事換一雙手還能怎樣做。',
      replies:[
        {label:'把筆交給對方，讓對方試',line:'你忍住沒有伸手。'+p.name+'自己試完，在你一向略過的地方畫了記號。',later:'再碰到「'+topic+'」，你仍會去找'+p.name+'親手畫下的記號。你在那天學到的是甚麼時候不必接過對方的筆。',change:{knowledge:3,relationships:4},time:2,bond:2},
        {label:'自己示範，請對方找一步可省的地方',line:'你動手做了一遍。'+p.name+'沒有照抄，只把兩個重複步驟摺到同一頁，讓你重新試一次。',later:'講到「'+topic+'」，你仍會把那一頁摺起來。這個省力的方法，是'+p.name+'看過你的手勢才發現的。',change:{knowledge:5,happiness:1},time:1,bond:1}
      ]})
  },
  {
    id:'low-cost-company',matches:f=>f.age>=18 && (f.debt>0||f.income<f.cost) && f.reserve<3*f.cost && f.trust>=35,
    scene:({person:p})=>({
      title:'邀約紙背後的地圖',setup:p.name+'說想見面，地點還沒有定。你把原先想到的收費活動劃走，在紙背畫了附近一條不用買票的路。',
      replies:[
        {label:'坦白說預算，一起走免費的路',line:'你指着那個被劃走的價錢說了實話。'+p.name+'接過筆，補上路邊一張可以坐的長椅。',later:'你還留着'+p.name+'畫的長椅。以後約人時，先問想坐哪裏這句話，比報一個價錢容易說出口。',change:{relationships:4,knowledge:2},time:2,bond:2},
        {label:'今天留家，把地圖留給對方',line:'你在每個轉角旁添了小字，交給'+p.name+'。今天沒有出門，那張紙卻終於有了收件人。',later:'你畫的路線一度以為只會用來計錢。後來想起'+p.name+'，最清楚的仍是你親手添上的那幾個轉角。',change:{condition:2,knowledge:2},bond:1}
      ]})
  },
  {
    id:'supper',matches:f=>f.age>=18 && !f.debt && f.income>=f.cost && f.reserve>=3*f.cost && f.ties>=48 && f.hours>=2,
    scene:({person:p})=>({
      title:'多留一個碗',setup:'付完日常開支，這個月還有餘裕。'+p.name+'說上次只顧着趕路，連一頓飯也沒有坐定吃。你望見架上剛好還有一個碗。',
      replies:[
        {label:'添一份材料，請對方吃飯',line:'你另買了一份材料，將那個碗拿下來。'+p.name+'吃到一半講漏了半句，笑了好久才肯接下去。',later:'把多出來的碗放回架上，你想起'+p.name+'在飯桌上笑得講不完那句話。那筆花費後來只記得這個聲音。',change:{happiness:4,relationships:3},time:2,cost:1,bond:3},
        {label:'先把家常做法寫給對方',line:'你把自己慣常省略的步驟也寫了下來。'+p.name+'讀到「憑手感」時抬起頭，你趕緊拿起匙羹比給對方看。',later:'你記得'+p.name+'看着「憑手感」三個字發愣。那張做法最有用的一行，後來只畫了一隻匙羹。',change:{knowledge:3,relationships:2},bond:1}
      ]})
  },
  {
    id:'listening-side',matches:f=>f.age>=9 && f.active && f.heat>=48 && !!f.disc && f.trust>=32,
    scene:({person:p,disc})=>({
      title:'耳機的另一邊',setup:'你正在聽《'+disc+'》，講到一半才發現'+p.name+'一直等你把耳機放下。對方想知道，你究竟在等哪一秒。',
      replies:[
        {label:'讓對方先停在喜歡的地方',line:p.name+'按停時還未到副歌。你原本急着講那句歌詞，這次先聽對方說為甚麼選了這裏。',later:'再想起《'+disc+'》，你記得兩個停頓，一個是自己一直等的，另一個是'+p.name+'親手按停的地方。',change:{knowledge:2,relationships:4},time:1,bond:3},
        {label:'挑一句講給對方聽，然後聊聊別的',line:'你把《'+disc+'》收起，只說了最掛心的一句。'+p.name+'也說起今天想講的一件事，終於輪到你安靜地聽。',later:'《'+disc+'》的名字還在。你記得那次最捨不得剪短自己的話，卻因此聽見'+p.name+'一直想講的另一件事。',change:{happiness:2,relationships:3},bond:2}
      ]})
  },
  {
    id:'new-address',transition:'home',matches:f=>f.age>=9 && f.ties>=32,
    scene:({person:p})=>({
      title:'新地址旁邊留一行',setup:'搬到新的地方後，你給'+p.name+'看住處附近的手繪圖。地名抄得很整齊，卻還少了自己認得這裏的理由。',
      replies:[
        {label:'畫一個自己認得的轉角',line:'你在圖上添了一個不按比例的彎位。'+p.name+'看了問，你是不是每天都走過那裏。這才像一張你自己的地圖。',later:'你給'+p.name+'看的那個彎位，後來成了你認新住處的第一個記號。地名忘得掉，那道歪線還認得。',change:{knowledge:3,happiness:2},time:1,bond:1},
        {label:'請對方補一句熟悉的招呼',line:p.name+'沒改地址，只在下方補了一句平日見面的招呼。你把紙摺起來，正好放得進衣袋。',later:'衣袋裏那張舊地址摺痕很深。展開時你先讀到'+p.name+'的招呼，才看見自己當初端正抄的地名。',change:{relationships:4,happiness:2},bond:2}
      ]})
  },
  {
    id:'same-page',matches:f=>f.age>=40 && f.age<60 && f.ties>=45 && !!f.earlier,
    scene:({person:p,earlier})=>({
      title:'原來你也記得那一天',setup:'你和'+p.name+'翻出從前那一頁。當時你在旁邊寫過「'+earlier!.label+'」。隔了這些年，對方先認出了字迹，問你還會不會這樣選。',
      replies:[
        {label:'問對方還記得甚麼，補在紙邊',line:p.name+'記得的是你開口之前停下來的那一刻。原來你以為空着沒發生甚麼的地方，對方也有話想添。',later:'「'+earlier!.label+'」旁多了一行'+p.name+'的字。你再翻那一年，已經可以由兩個人的眼睛看同一天。',change:{relationships:4,knowledge:3},time:1,bond:3},
        {label:'留下當年的字，另寫今天的回答',line:'你沒有把「'+earlier!.label+'」擦掉。'+p.name+'看着你另開一頁，這次你可以坦白說，如今想留住的時光已經有點不同。',later:'兩頁之間夾着許多日子。一頁有你寫給'+p.name+'的「'+earlier!.label+'」，另一頁容得下如今的你。',change:{knowledge:3,happiness:3},bond:1}
      ]})
  },
  {
    id:'old-method',matches:f=>f.age>=60 && f.knowledge>=40 && f.ties>=38,
    scene:({person:p,topic})=>({
      title:'這張卡留給誰',setup:p.name+'想把「'+topic+'」的做法抄下來。你拿出一張空卡片，卻發現自己最熟練的一步，反而最難用字講清楚。',
      replies:[
        {label:'留白讓對方用自己的字補上',line:p.name+'寫的詞跟你慣用的不同。你讀了一遍，發現照着也能做，便沒有把它改回來。',later:'再看「'+topic+'」那張卡，你認得'+p.name+'補上的最後幾個字。能一直用下去的做法，原來也容得下別人的筆迹。',change:{relationships:4,knowledge:2},time:1,bond:2},
        {label:'親手畫下容易漏掉的一步',line:'你沒抄整套做法，只畫一隻放慢動作的手。'+p.name+'把紙轉正，原來單是那個角度就看得懂。',later:'想到「'+topic+'」，你會記起那張只畫手勢的卡片。'+p.name+'那時把它轉過來，終於看清了你堅持要留下的角度。',change:{knowledge:4,happiness:2},bond:1}
      ]})
  }
];

/** On migration the present conditions establish a baseline; only later transitions can invite. */
export function observeEverydaySocial(s:State):void {
  if(!s.annual || s.ended || !hasEveryday(s.version))return;
  const f=frame(s), eligible=rules.filter(r=>r.matches(f)).map(r=>r.id);
  const h=s.annual.everydaySocial;
  if(!h){
    s.annual.everydaySocial={eligible,home:f.home,job:f.job,queue:[],lastSeen:{},memories:[]};
    return;
  }
  h.queue=h.queue.filter(q=>eligible.includes(q.id) && month(s.date)-month(q.date)<12);
  for(const r of rules){
    if(!eligible.includes(r.id))continue;
    const crossed=r.transition==='home'?h.home!==f.home:r.transition==='job'?h.job!==f.job:!h.eligible.includes(r.id);
    if(crossed && (!h.lastSeen[r.id] || month(s.date)-month(h.lastSeen[r.id])>=36)
      && !h.queue.some(q=>q.id===r.id))h.queue.push({id:r.id,date:s.date});
  }
  h.eligible=eligible;h.home=f.home;h.job=f.job;
  if(h.offer && s.pending?.id===h.offer.key && !eligible.includes(h.offer.rule)){
    delete h.offer;s.pending=null;
  }
}

export function socialDecision(s:State):Pending|null {
  const h=s.annual?.everydaySocial;
  if(s.ended || !hasEveryday(s.version) || !h)return null;
  if(!h.offer){
    if(h.last && month(s.date)-month(h.last)<4)return null;
    const q=h.queue[0];
    if(!q)return null;
    const rule=rules.find(r=>r.id===q.id)!;
    const f=frame(s);
    if(!rule.matches(f))return null;
    const person=rule.id==='care-clock'?{id:'household',name:'家人'}:f.person;
    h.offer={...rule.scene(f),key:'everyday-social:'+q.id+':'+q.date,rule:q.id,person};
  }
  const {key,rule,person,title,setup,replies}=h.offer;
  const last=h.memories.filter(m=>m.person.id===person.id && m.told).at(-1);
  const choices=replies.map((r,i)=>({id:key+':'+i,label:r.label,description:'',time:r.time??0,cost:r.cost??0,leave:0,effect:{}}));
  choices.push({id:key+':pass',label:'今天先放下，照自己的步調過',description:'',time:0,cost:0,leave:0,effect:{}});
  const recalled=last && rule!=='same-page'?' 你們上回也留過一頁，寫的是「'+last.label+'」。':'';
  return {id:key,rule:'annual_life',origin:'composite_fiction',title,text:setup+recalled,choices,causes:[rule==='care-clock'?'家中照應與可用時間':'日常安排與身邊的人']};
}

export function chooseEverydaySocial(s:State,id:string):{text:string;change:VitalChange;label:string}|undefined {
  const h=s.annual?.everydaySocial, o=h?.offer;
  if(!hasEveryday(s.version) || !h || !o || s.pending?.id!==o.key)return;
  const choice=s.pending.choices.find(c=>c.id===id);
  if(!choice)return;
  const r=o.replies.find((_,i)=>id===o.key+':'+i);
  if(!r && id!==o.key+':pass')return;
  h.last=s.date;h.lastSeen[o.rule]=s.date;
  h.queue=h.queue.filter(q=>q.id!==o.rule);
  delete h.offer;
  if(!r)return {text:'你把這一頁合上。今天的時間暫時留白。',change:{},label:choice.label};
  const friend=s.friends.find(p=>p.id===o.person.id);
  if(friend && r.bond)friend.closeness=Math.min(100,friend.closeness+r.bond);
  h.memories.push({date:s.date,person:o.person,label:r.label,later:r.later,told:false});
  if(h.memories.length>12)h.memories.shift();
  return {text:r.line,change:r.change,label:r.label};
}

export function socialPages(s:State):string[]{
  if(s.ended || !hasEveryday(s.version))return [];
  const ready=s.annual?.everydaySocial?.memories.filter(m=>!m.told && month(s.date)-month(m.date)>=6)??[];
  for(const m of ready)m.told=true;
  return ready.map(m=>m.later);
}

export function socialEnding(s:State,from?:string):string|undefined {
  return s.annual?.everydaySocial?.memories.filter(m=>m.told && (!from || m.date>=from)).at(-1)?.later;
}
