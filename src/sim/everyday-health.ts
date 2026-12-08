import {hasAppointmentPages} from './journal-editions';
import type { Pending, State } from './engine';
import { hash } from './random';
import type { VitalChange } from './annual-stories';
import { hasGeneration, hasEveryday, heavyStoriesAllowed } from './journal-editions';

type Pain='migraine'|'tension'|'back';
type Kind=Pain|'colour'|'teeth'|'near'|'cold'|'flu'|'appendix';
type Occurrence={kind:Kind; month:string};
type Encounter=Occurrence & {person:string; item:string; context:'school'|'job'|'fan'|'home'; helper?:{id:string;name:string}};
type Memory={month:string; action:string; person:string};
type Reply={action:string; label:string; text:string; change:VitalChange; later:string};
type Scene={title:string; text:string; choices:Reply[]};

export type EverydayHealth={
  month:string;
  colourVision:boolean;
  childhoodCaries:boolean;
  nearAge:number;
  queue:Occurrence[];
  seen:Partial<Record<Kind,string>>;
  memories:Partial<Record<Kind,Memory>>;
  offered?:Encounter;
  echoes:{month:number;kind:Kind;text:string}[];
  lastPage?:string;
};

// Rates, units, eligible populations and the separate journal sampling rules
// are documented in docs/research/everyday-health-0.131.md.
const roll=(seed:string,birth:string,tag:string,period='')=>
  hash(JSON.stringify(['everyday-health-v1',seed,birth,tag,period]))/4294967296;
const ym=(date:string)=>date.slice(0,7);
const serial=(m:string)=>Number(m.slice(0,4))*12+Number(m.slice(5,7))-1;
const age=(s:State)=>Number(s.date.slice(0,4))-Number(s.origin.birthDate.slice(0,4))-Number(s.date.slice(5)<s.origin.birthDate.slice(5));

const isCurrent=(s:State)=>hasEveryday(s.version) && !!s.annual && !s.ended;

export function healthAtBirth(seed:string,birth:string) {
  return {
    colourVision:roll(seed,birth,'colour')<0.0259,
    childhoodCaries:roll(seed,birth,'teeth')<0.43,
    nearAge:46+Math.floor(roll(seed,birth,'near')*12),
  };
}

export function monthlyIllnessChances(ageYears:number) {
  // At least one episode in a month for an annual mean rate (Poisson);
  // at least one affected month in a year for an annual probability.
  return {
    cold:1-Math.exp(-(ageYears<18?4:2.5)/12),
    flu:1-Math.pow(1-(ageYears<18?0.25:0.075),1/12),
    appendix:1-Math.exp(-214/100_000/12),
  };
}

/** Called after monthly settlement and journal start. No simulation of missed years on migration. */
export function observeEverydayHealth(s:State):void {
  if(!isCurrent(s))return;
  const a=s.annual!,month=ym(s.date);
  if(!a.everydayHealth){
    a.everydayHealth={...healthAtBirth(s.config.seed,s.origin.birthDate),month,seen:{},memories:{},queue:[],echoes:[]};
    return;
  }
  const h=a.everydayHealth;
  if(h.month===month)return;
  h.month=month;
  // The common illness pages are recollections of a particular short spell.
  h.queue=h.queue.filter(o=>o.kind==='appendix'?heavyStoriesAllowed(s):serial(month)-serial(o.month)<=2);
  const years=age(s);
  if(years<6)return;
  const chances=monthlyIllnessChances(years);
  for(const kind of ['appendix','flu','cold'] as const){
    if(kind==='appendix' && (!heavyStoriesAllowed(s)||h.seen.appendix))continue;
    const gap=kind==='cold'?24:36;
    if(h.seen[kind] && serial(month)-serial(h.seen[kind]!)<gap)continue;
    if(h.queue.some(o=>o.kind===kind))continue;
    if(roll(s.config.seed,s.origin.birthDate,kind,month)>=chances[kind])continue;
    // Only a fraction of ordinary episodes become memorable journal pages.
    if(kind==='cold' && roll(s.config.seed,s.origin.birthDate,'cold-page',month)>=0.2)continue;
    h.queue.push({kind,month});
  }
}

function surroundings(s:State):Omit<Encounter,keyof Occurrence> {
  const partner=s.annual?.fanHousehold?.partner;
  const friend=s.friends.filter(f=>f.available).sort((a,b)=>b.closeness-a.closeness)[0];
  const friendName=friend?.name.replace(/（虛構）/gu,'');
  const person=partner&&!partner.apart?partner.name:friendName??'家人';
  const helper=friend && friendName && friend.closeness>=55?{id:friend.id,name:friendName}:undefined;
  if(s.fan.active && s.fanLife?.reserved)return {person,helper,context:'fan',item:'出門用的行程紙'};
  if(s.job)return {person,helper,context:'job',item:'當值表'};
  if(['school','secondary','college'].includes(s.education))return {person,helper,context:'school',item:'課堂時間表'};
  return {person,helper,context:'home',item:'家裏的日曆'};
}

const reply=(action:string,label:string,text:string,change:VitalChange,later:string):Reply=>({action,label,text,change,later});

function scene(s:State,o:Encounter,h:EverydayHealth):Scene {
  const {person,item,context,kind}=o;
  switch(kind){
    case 'migraine':
    case 'tension':
    case 'back':{
      const details={
        migraine:['亮着的屏幕','偏頭痛發作那天下午，屏幕的光讓你很難繼續看。','請人把今天要看的那段記下來'],
        tension:['勒緊的一個下午','那陣緊張型頭痛像有帶子箍住額頭。輪到你讀手上的紙時，你停了一下。','把急着交代的一件事寫下來'],
        back:['門邊那張凳','腰痛那陣子，光是站着等人到齊已用掉不少精神。','先約一個能坐下的地方'],
      }[kind];
      return {title:details[0],text:details[1]+person+'看見你收起'+item+'，問今天怎麼安排。',
        choices:[reply('adapt',details[2],person+'跟你把最想保留的那一件事另圈起來。改了安排，還是由你自己決定做到哪裏。',{condition:-2,knowledge:2},'你還記得'+person+'沒有催你。那次為了'+details[0]+'改過的安排，後來又幫另一個人留住了一點餘地。'),
          reply('rest','今天先休息，留一句話給對方','你說今天想先回去。'+person+'把你的話聽完，沒有再往你手裏塞事情。',{health:-1,condition:2},'後來你會在忙之前問一句，今天還撐得住嗎。你知道可以先開口，是從'+person+'那次肯等你說完開始。')]};
    }
    case 'colour':return {
      title:'兩個顏色之間',
      text:'這些顏色從小就很難分開。視力檢查時，你才知道這種差異叫色覺辨別障礙。回去再看'+item+'，兩個同樣深淺的記號各有意思。你想給自己留甚麼線索？',
      choices:[
        reply('shapes','替兩個記號加上不同的形狀','你在一格畫圓，在另一格畫三角。'+person+'借過去看，也一眼找到了等你的那一格。',{knowledge:3,relationships:1},'再遇到只有顏色的安排，你先在紙角畫了圓和三角。那兩筆是當初由你自己想出來的。'),
        reply('words','把兩種意思寫在顏色旁邊','你請'+person+'讀一次圖例，然後自己把兩個意思寫在格子裏。下一行你看懂了，筆也留在自己手上。',{knowledge:2,relationships:2},'以前要開口問的是顏色。現在你習慣先找格子旁的字，還把這個讀法介紹給借紙的人。'),
      ],
    };
    case 'teeth':return {
      title:'診症椅旁那張矮凳',
      text:'檢查時，牙醫在牙齒圖上圈起一顆蛀了的乳齒，約好下一步怎樣處理。你望着圖，發現自己其實最在意的，是沒有人告訴你輪到哪一顆。'+person+'在門邊等你。',
      choices:[
        reply('ask','自己問牙醫圈起那一處的原因','你拿着圖指給牙醫看，等對方說完才點頭。走出去時，是你先把那一格解釋給'+person+'聽。',{knowledge:3,happiness:1},'下次進診症室，你記得那張被圈過的圖，坐穩後才把想問的事說出來。'),
        reply('seat','請對方把凳搬近，陪你一起聽','你拍了拍身旁的凳。'+person+'坐下來，把問題留給你自己答。回家路上，你還記得那張凳挪過來時的聲音。',{relationships:3,condition:1},'後來輪到你陪人等候，你先問對方想你坐哪裏。當初有人把凳搬近時，你也盼過能自己作主。'),
      ],
    };
    case 'near':return {
      title:'把手裏那張紙拿遠一點',
      text:'你把'+item+'拿遠一點，小字清楚了些。眼睛檢查後，驗眼人員解釋了隨年齡出現的近距離對焦變化，也就是老花。你想怎樣收拾平日最常用的那一頁？',
      choices:[
        reply('large','留一份大字的常用時間','你挑出最常看錯的一行，用大字抄在旁邊。'+person+'正想替你唸，你已自己讀出了時間。',{knowledge:3,condition:1},'有人遞來密密麻麻的字，你想起自己抄過的那份大字時間表。如今你曉得先把最要緊的一行另寫出來。'),
        reply('light','換個光線舒服的位置再看','你將椅子搬到燈旁。這才看到原來兩行中間還有小字，於是把紙轉過來，和'+person+'慢慢讀完。',{condition:2,happiness:2},'在另一張桌子坐下來，你先找燈的位置。當年那張拿得愈來愈遠的紙，教會你開口說自己怎樣看得舒服。'),
      ],
    };
    case 'appendix':return {
      title:'出院後，門匙放在哪裏',
      text:'因為闌尾炎留院接受治療後，你帶着醫護人員交代的安排回家。'+person+'問起可以替你做甚麼。最難開口的，竟是那些原先自己順手就做到的小事。',
      choices:[
        reply('help','請對方幫忙拿一次日用品','你把清單縮到自己真的需要的幾樣，再指給'+person+'看東西放在哪裏。有人肯依你的方法收好，家裏忽然熟悉了些。',{relationships:4,condition:-2},'翻出那張短短的清單，你仍記得'+person+'沒有把整個家接管，只替你做了當時最想有人接手的一件事。'),
        reply('quiet','留一段安靜時間，約好何時再來','你約好下一次見面的時間，又說自己今天想先靜一會。'+person+'輕輕帶上門，你聽着熟悉的屋聲坐了一會。',{happiness:2,condition:-2},'後來有人需要照應，你想起出院那天的門聲，先問對方想有人坐坐，還是想留一陣安靜。'),
      ],
    };
    default:{
      const flu=kind==='flu',previous=h.memories[kind];
      const duty={job:'原來輪到你當值的那一格',school:'本來要交的一頁功課',fan:'你原先圈起的出門時間',home:'本來答應替家裏做的一件事'}[context];
      const support=(s.annual?.relationships??0)>=60;
      const message=support?'你們已熟到可以只講一句實話。':'你在紙上來回改了好幾次，才敢說明自己的安排。';
      const diary=hasAppointmentPages(s.version) && context==='school' && s.friends.some(f=>f.available && f.name.replace(/（虛構）/gu,'')===person) ? s.annual?.personal?.ordinaryYears?.active.diary : undefined;
      const absence=flu?'患流感要留在家裏':'傷風，抄一行便要停下來擤鼻子';
      let noteEcho=person+'後來再約你時，讓你自己挑日子。你把那張改期的字條留在手帳裏，才發現坦白也可以是守約的一部分。';
      if(diary==='private')noteEcho='那天你'+absence+'，約好帶去的功課還攤在桌上。你寫給朋友的字條只有一句「我交不來」。想一起走回家的那句，你留在自己本子裏。隔了幾天，朋友在門邊問：「今天還欠我甚麼？」你以為他來拿那頁紙，他卻把書包甩到背後：「欠我一段路呀。」後來你們各自忙，偶爾仍一起走回去，那句話一直只有你自己讀過。';
      if(diary==='told')noteEcho='那天你'+absence+'，沒法把約好帶給朋友看的那一頁交到他手上。你在改期字條末尾問他，下回可不可以也帶一樣自己喜歡的東西。重約那天，你把手帳翻到原來要給他看的一頁。他從書包取出耳機，自己先戴一邊，另一邊遞給你：「這段你聽完，我再讀。」後來誰有東西想分享，就先把旁邊的位置留空。';
      const past=previous?.action==='note'?'上次你寫過一張改期的字條，這次想起收到回覆時的那口氣。':previous?.action==='rest'?'上次把行程收起來的那晚，你記得自己睡得格外沉。':previous?.action==='news'?'上次缺席時，'+previous.person+'替你留了一件想說的小事。':'';
      return {
        title:flu?'錯過那天之後':'那包用了一半的紙巾',
        text:(flu?'那次患流感，你按醫護人員的安排在家休息。':'那次傷風，鼻水從早上流到下午。')+duty+'還留在'+item+'上。'+past,
        choices:[
          reply('note','把改期的原因寫給'+person,'你把原來答應的事交代清楚，另約一日再談。'+message,{relationships:2,condition:flu?-3:-1},noteEcho),
          reply('rest','留下一句交代，那晚安心歇息','你讓'+person+'知道這次要缺席，把'+item+'摺好。那個晚上，你終於不用一面歇息，一面猜大家會怎樣想。',{condition:1,happiness:1},'後來再攤開'+item+'，你還認得那個空位。當初答應自己好好歇息，也是認真過完了那一天。'),
          ...(o.helper?[reply('news','請'+o.helper.name+'下次講一件你錯過的小事','「留一件好笑的事給我，下次見面才講。」'+o.helper.name+'答了聲好。缺席的那一天，忽然也有了下一頁。',{relationships:3,happiness:1},o.helper.name+'還記得你缺席時的約定。你們見面時，對方先說了那件當日忍住沒有告訴你的小事。')]:[]),
        ],
      };
    }
  }
}

export function healthDecision(s:State):Pending|null {
  const h=s.annual?.everydayHealth;
  if(!isCurrent(s)||!h)return null;
  const years=age(s),month=ym(s.date);
  if(h.offered?.kind==='appendix' && !heavyStoriesAllowed(s))delete h.offered;
  if(!h.offered){
    const severe=heavyStoriesAllowed(s)?h.queue.find(o=>o.kind==='appendix'):undefined;
    if(!severe && h.lastPage && serial(month)-serial(h.lastPage)<6)return null;
    let first:Occurrence|undefined=severe;
    if(!first && years>=6 && years<=9 && h.childhoodCaries && !h.seen.teeth)first={kind:'teeth',month};
    if(!first && years>=6 && h.colourVision && !h.seen.colour)first={kind:'colour',month};
    if(!first && years>=h.nearAge && !h.seen.near)first={kind:'near',month};
    if(!first && hasGeneration(s.version)){
      // One seeded narrative opportunity per condition; these are not annual incidence rates.
      const seed=s.config.seed,birth=s.origin.birthDate;
      for(const [kind,weight,from,span] of [['migraine',0.142,13,25],['tension',0.248,16,25],['back',1/13,28,30]] as const){
        const eligibleAge=from+Math.floor(roll(seed,birth,kind+'-age')*span);
        if(years>=eligibleAge && !h.seen[kind] && roll(seed,birth,kind+'-page')<weight){first={kind,month};break;}
      }
    }
    first??=h.queue.find(o=>o.kind==='flu')??h.queue.find(o=>o.kind==='cold');
    if(!first)return null;
    h.offered={...first,...surroundings(s)};
  }
  const o=h.offered,content=scene(s,o,h),id='health-life:'+o.kind+':'+o.month;
  const choices=[...content.choices.map(r=>({key:r.action,label:r.label})),{key:'skip',label:'這一頁先略過'}];
  return {id,rule:'annual_life',title:content.title,text:content.text,origin:'composite_fiction',causes:['這段日子的生活安排'],
    choices:choices.map(c=>({id:id+':'+c.key,label:c.label,description:'',cost:0,time:0,leave:0,effect:{}}))};
}

export function chooseEverydayHealth(s:State,id:string):{label:string;text:string;change:VitalChange}|undefined {
  const h=s.annual?.everydayHealth,o=h?.offered;
  if(!isCurrent(s)||!h||!o)return;
  const prefix='health-life:'+o.kind+':'+o.month;
  if(s.pending?.id!==prefix || !s.pending.choices.some(c=>c.id===id) || !id.startsWith(prefix+':'))return;
  const key=id.slice(prefix.length+1),r=scene(s,o,h).choices.find(row=>row.action===key);
  if(!r && key!=='skip')return;
  const month=ym(s.date);
  h.lastPage=month;h.seen[o.kind]=month;
  h.queue=h.queue.filter(row=>row.kind!==o.kind);
  delete h.offered;
  if(!r || (o.kind==='appendix' && !heavyStoriesAllowed(s)))return {label:'這一頁先略過',text:'你把手帳合上，這一頁留給自己。',change:{}};
  const helper=r.action==='news'?o.helper:undefined;
  const friend=helper && s.friends.find(f=>f.id===helper.id);
  if(friend)friend.closeness=Math.min(100,friend.closeness+2);
  h.memories[o.kind]={action:r.action,person:helper?.name??o.person,month};
  h.echoes.push({month:serial(month)+6,kind:o.kind,text:r.later});
  return {label:r.label,text:r.text,change:r.change};
}

/** One later entry about a real choice. An imported save starts without past echoes. */
export function healthPages(s:State):string[] {
  const h=s.annual?.everydayHealth;
  if(!isCurrent(s)||!h)return [];
  const now=serial(s.date);
  const due=h.echoes.filter(e=>e.month<=now && (e.kind!=='appendix'||heavyStoriesAllowed(s)));
  h.echoes=h.echoes.filter(e=>e.month>now && (e.kind!=='appendix'||heavyStoriesAllowed(s)));
  return due.map(e=>e.text);
}

export function healthContextLine(s:State,task:'mark'|'read'|'rest'):string {
  const m=s.annual?.everydayHealth?.memories;
  if(!m || !hasEveryday(s.version))return '';
  if(task==='mark' && m.colour)return m.colour.action==='shapes'?'你在記號旁畫上自己慣用的圓和三角。':'你依自己的習慣，在顏色旁把意思寫出來。';
  if(task==='read' && m.near)return m.near.action==='large'?'你把最細的一行另抄成大字，自己再核對一次。':'你把紙移到燈旁，慢慢看清最細的那一行。';
  if(task==='rest' && (m.flu?.action==='rest'||m.cold?.action==='rest'))return '你記得那晚早些歇下的滋味，先把今晚的空檔留在日曆上。';
  return '';
}

export function healthNotes(s:State):string[] {
  return (['mark','read','rest'] as const).map(task=>healthContextLine(s,task)).filter(Boolean);
}
