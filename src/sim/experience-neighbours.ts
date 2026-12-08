import {fictionalName} from './generation-life';
import {hasGeneration} from './journal-editions';
import { age, monthsBetween, type State } from './engine';
import { experienceHome, type ExperienceMemory, type ExperienceOffer } from './experience-types';

const names={
  JP:['千尋','直人','美緒'], HK:['阿葵','阿鴻','阿霞'], TW:['小葵','阿宏','宜芳'],
  other:['米卡','阿里','安娜'],
};
// Fictional acquaintances. Names are selected for a particular character, independently of ancestry.
export function neighbourExperiences(s:State,memories:readonly ExperienceMemory[]):ExperienceOffer[]{
  if(!s.annual)return [];
  const country=s.residence.country;
  const who=names[country==='JP'||country==='HK'||country==='TW'?country:'other'];
  const years=age(s);
  const offers:ExperienceOffer[]=[];
  const person=(index:number)=>{
    const id='neighbour-'+index;
    const prior=memories.find(m=>m.actor.id===id)?.actor ?? s.friends.find(f=>f.id===id);
    return {id,name:hasGeneration(s.version)?(prior?.name??fictionalName(s,id)):who[index]};
  };
  if(years>=12 && years<=19 && s.annual.knowledge>=18){
    const actor=person(0),n=actor.name;
    offers.push({id:'noticeboard',actor,place:'放學路上的告示板',item:'角落摺起的謎題紙',title:'答案寫在摺痕裏',
      text:'你經過告示板，見到一張手畫謎題。旁邊有個跟你差不多年紀的人，伸手想把它撕下來：「掛了幾天，好像沒人玩。」你說自己剛解了一半。對方愣了一下，才告訴你叫'+n+'。',
      options:[
        {label:'約好各出一題，下次交換',habit:'swap-riddles',approach:'ask',befriend:true,hours:1,bond:3,change:{relationships:3,knowledge:2},
         text:n+'把紙對摺遮住答案。你們互相答應，下星期哪怕只想到一題很傻的，也帶來給對方。',
         echo:'你還記得'+n+'慌忙遮住答案的手。後來你真的出過一道很傻的謎題，第一個笑出來的是你自己。'},
        {label:'解完這一題，把位置留給下一個人',habit:'leave-riddle',approach:'pause',change:{knowledge:3,happiness:1},
         text:'你把答案悄悄講給'+n+'聽。對方把想撕掉的紙壓平，你沒有約下次，走了幾步仍為猜中那一格高興。',
         echo:'後來見人停在告示板前，你會想起那張差點被撕走的紙。你替下一個人留下了猜一次的機會。'}
      ]});
  }
  if(years>=18 && s.job && (s.workplace?.schedule==='rotating'||s.workplace?.schedule==='seasonal'||s.freeHours<24)){
    const actor=person(1),n=actor.name;
    offers.push({id:'late-supper',actor,place:'收工路上的小店',item:'寫着飯餸的紙袋',title:'原來有人也在這個時候吃飯',
      text:'你收工去買飯，前面那個人拿了跟你一樣的紙袋。兩個人都在門口拆開，再一起笑着換回來。對方叫'+n+'，也剛下班，提議下回時間碰得上就同桌。',
      options:[
        {label:'互留稱呼，約定碰得上才同桌',habit:'share-late-table',approach:'adapt',befriend:true,bond:3,hours:0.5,change:{relationships:4,happiness:1},
         text:'你給'+n+'看下星期的空檔，只有半晚對得上。你們決定到時各點各的，誰先到誰留座。',
         echo:'後來你記得的，是'+n+'曾經替你把隔壁那張凳轉了過來。那晚的飯沒有吃得特別快。'},
        {label:'今晚一起吃，保留收工後獨處的習慣',habit:'one-supper',approach:'pause',hours:0.5,change:{condition:2,happiness:2},
         text:'你坦白說下班後喜歡自己慢慢走。'+n+'點點頭，把桌上的水倒成兩杯。你們吃完才各自回家。',
         echo:'紙袋上的字早就忘了。有一次獨自吃飯，你忽然記起那晚有人倒了兩杯水，陪你把今天收好。'}
      ]});
  }
  if(years>=16 && (s.household?.careLoad??s.origin.family.careLoad)>=4){
    const actor=person(2),n=actor.name;
    offers.push({id:'waiting-bench',actor,place:'買餸路上的長凳',item:'兩張有摺痕的購物單',title:'各自還有一轉要走',
      text:'你提着日用品坐下。隔壁那人把清單攤在膝上，你一眼就懂，那是怕回到家才發現漏買一樣的摺法。對方自稱'+n+'，說今天也替家裏多跑了一轉。',
      options:[
        {label:'問對方願不願意下回結伴走一段',habit:'walk-errands',approach:'ask',befriend:true,bond:3,hours:1,change:{relationships:4,condition:-1},
         text:n+'把清單收起來才答應。你們只約走到路口，再各自辦事。有些事情有人同行一小段，已經容易開口得多。',
         echo:'再聽見購物袋輕輕相撞，你會想起和'+n+'走到路口便分開的那一小段。誰也不必交代家裏每一件事。'},
        {label:'各看自己的單，把長凳讓出一半',habit:'share-rest',approach:'pause',change:{condition:3,knowledge:1},
         text:'你把袋挪到腳邊。'+n+'伸展了一下雙腿，沒再問甚麼。兩人都多坐了一會才起身。',
         echo:'後來你在那張長凳坐下時，總會把袋放到腳邊。那一天，你知道旁邊有人可以安靜坐着，是件好事。'}
      ]});
  }
  const known=memories.filter(m=>m.actor.id.startsWith('neighbour-') && !m.carriedFrom &&
    monthsBetween(m.date,s.date)>=12 && s.friends.some(f=>f.id===m.actor.id && f.ownCare<6));
  for(const old of known){
    const n=old.actor.name,far=old.home!==experienceHome(s);
    if(far || s.friends.some(f=>f.id===old.actor.id && f.available)){
      const place=far?'寫回信的桌邊':'住處附近的路口';
      offers.push({id:'second-address-'+old.actor.id+(far?'-away':'-near'),transferable:!far,actor:old.actor,place,item:far?'從舊街區寄來的信封':'一張寫着兩個名字的紙',title:far?'這次隔着一個信封':'這次輪到對方有事想說',
        text:'在'+old.place+'認識'+n+'那天，你選了「'+old.label+'」。'+(far?'搬家後，你們最近一次聯絡是一封信。這次信上寫着：「還記得我們第一次碰面的地方嗎？」':'這次再遇上，是對方先叫住你，想講一件一直記得、你卻可能沒有留心的事。'),
        options:[
          {label:far?'把新住處一天的聲音寫給對方':'請對方由記得最清楚的一處講起',habit:'compare-days',approach:'ask',hours:1,bond:7,change:{relationships:4,knowledge:2},
           text:far?'你寫了幾次才把地址寫順。信裏沒放照片，只講了新住處早上最先聽到的聲音。':n+'講到一半，你才發現第一次遇見時，對方比你更緊張。你坐下來，把沒聽過的那一半也聽完。',
           echo:(far?'你和'+n+'隔着兩個地址，卻各自知道對方清早聽到甚麼。':'你和'+n+'記得同一個路口，卻是由兩邊走到那裏。')+'這件事要到第二次才知道。'},
          {label:far?'只寫一句掛念，讓回信慢慢來':'陪對方走一段，讓那件事遲些再談',habit:'unhurried-contact',approach:'pause',hours:0.5,bond:3,change:{condition:2,relationships:2},
           text:'你只說仍記得那天，' +(far?'把寫好的信封貼好。這一次不用夾進誰欠誰一封回信的心事。':'便跟'+n+'往前走。走到分開的地方，對方說這樣已經很好。'),
           echo:'想到'+n+'，你還記得自己有一次沒追問。下次再見，可以由那裏重新說起。'}
        ]});
    }
  }
  return offers;
}
