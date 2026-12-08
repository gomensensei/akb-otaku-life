import type {State} from './engine';
import {monthsBetween} from './engine';
import {fictionalName} from './generation-life';
import {hasPerspectives} from './fan-perspectives';
import type {ExperienceMemory,ExperienceOffer,ExperienceOption,ExperiencePerson} from './experience-types';

function sceneChoice(label:string,habit:string,approach:ExperienceOption['approach'],text:string,echo:string,change:ExperienceOption['change'],hours=0.5):ExperienceOption {
  return {label,habit,approach,text,echo,change,hours};
}
function atWork(role:'lead'|'teach',actor:ExperiencePerson):ExperienceOffer {
  const n=actor.name;
  if(role==='lead')return {id:'colleague-lead',actor,place:'交班桌旁',item:'被劃掉的收尾更',transferable:false,title:n+'指着更表最底的一格',
    text:'你帶班後，'+n+'第一次當着大家叫住你。更表看似平均，收尾那半小時卻連着幾次落到同一個人身上。旁邊已有人穿好外套。要他們回來，還是你自己先坐低？',
    options:[sceneChoice('請大家回來，把收尾更也排進表裏','roster','ask','你請大家把外套掛回去。'+n+'在表底加了一格，第一個填名字的同事問：「這半小時以前算誰的？」你第一次要當眾回答。','每逢看到更表最底的格子，你都記起'+n+'先開了口，自己才敢叫已穿好外套的人回來。',{relationships:3,condition:-2},1),
      sceneChoice('今晚自己收尾，請對方明早和你核對','cover','adapt','你讓大家先走，自己留下來鎖門。翌日的核對時間，你寫在'+n+'手上的更表背面。那晚飯菜要翻熱，你才吃得上。','那頓翻熱的飯，讓你記起替全班收尾是甚麼滋味。更表背面還有你答應'+n+'一起核對的時間。',{knowledge:2,condition:-3},1)]};
  return {id:'colleague-teach',actor,place:'交班桌旁',item:'留白的交接卡',transferable:false,title:n+'把你教的那一步劃掉了',
    text:'你當時只答應教會新人。今天'+n+'拿來你寫的交接卡，有一步被鉛筆圈住：「你做的時候，手其實先去了另一邊。」你伸手去拿筆，對方還握着。',
    options:[sceneChoice('讓對方握着筆，照自己的次序再教你一次','pencil','entrust',n+'沒有把筆還你，改畫了一支向左的箭嘴。你坐到新人平日坐的地方，第一次照那張卡做到底。','看到紙上的左箭嘴，你仍記得'+n+'握住筆時，自己費了多少力氣才肯坐到學生的位置。',{knowledge:4,relationships:2}),
      sceneChoice('請對方看着你慢做，只在漏步時提醒','knock','show','你把交接卡反扣。輪到那一步，'+n+'用指節輕敲桌面，你才看見自己的手已經伸了出去。你們約好，下次也用這個暗號。','那兩下敲桌聲太輕，別人聽不出意思。只有你和'+n+'知道，那是讓師傅停下來的一種方法。',{knowledge:3,condition:1})]};
}
function reunion(p:ExperienceMemory):ExperienceOffer{
  const n=p.actor.name;
  const base={id:p.id+'-again',actor:p.actor,place:'通電話的晚上',item:p.item,transferable:false};
  if(p.habit==='roster')return {...base,title:n+'問你，還記得那件沒穿上的外套嗎？',
    text:n+'在電話裏笑說，現在輪到自己排班了。「我記得你叫人把外套掛回去。可是叫人回頭，第一句怎樣開口？」你還記得，以前先指着那格的人明明是對方。',
    options:[sceneChoice('請對方說說今次是誰先看見空格','credit','ask','你問是誰先發現。'+n+'靜了一會，說明天會請那個人先講，自己留下來解釋怎樣改。','後來想起帶班，最清楚的是'+n+'在電話裏忽然安靜。那個最先指着空格的人，也學會了先聽別人。',{relationships:3}),
      sceneChoice('一起練習由排班的人承擔第一句','own','show','你扮演已穿好外套的同事。'+n+'試了三遍，終於把「有人想改」說成「是我漏算了」。','你記得'+n+'第三遍才說得出的那四個字。這回承認漏算的人，聲音比當年的你還穩。',{knowledge:3})]};
  if(p.habit==='cover')return {...base,title:n+'仍記得你那頓冷飯',
    text:n+'打電話問：「你記得那晚收尾之後吃過甚麼嗎？我現在也成了最後走的那個。」你記得的只有翻熱的飯，還有更表背面那個核對時間。',
    options:[sceneChoice('問對方這星期真正想準時走哪一天','leave','ask','你忍住報自己的排班辦法。'+n+'說是星期三，家裏答應等吃飯。這才是對方今晚想說的話。','你替全班收尾那年，吃的是翻熱的飯。過了幾年你才聽見'+n+'最想留住的，是星期三那頓。',{relationships:4}),
      sceneChoice('把自己吃冷飯那段照實講完','meal','keep','你講了鎖門、翻熱飯菜，還有那晚其實很委屈。'+n+'說當時只見你拿起鑰匙，原來後面還有這一段。','想到那把鑰匙，你也記得'+n+'聽完後那句「那時我不知道」。這頓飯的故事終於有人聽全。',{condition:3,relationships:1})]};
  if(p.habit==='pencil')return {...base,title:n+'還留着那支向左的箭嘴',
    text:'電話那邊傳來翻紙聲。'+n+'如今也在教人，手裏是當年改過的交接卡。「今天輪到別人改我的箭嘴了。我是不是應該把舊的擦掉？」',
    options:[sceneChoice('請對方把兩支箭嘴都留下','arrows','keep',n+'在電話裏逐筆形容兩支方向不同的箭嘴。你竟能靠聲音想起第一次讓出座位的那一天。','你當年讓'+n+'握筆。後來那張交接卡上有兩支方向不同的箭嘴，各自留得住。',{knowledge:3,relationships:1}),
      sceneChoice('請這位昔日新人教你最新的畫法','reverse','entrust','你拿張白紙，請'+n+'從第一筆教起。昔日那個坐在旁邊看的人，今天等你說「畫好了」才繼續。','你留着一張後來自己畫的卡。那晚教你的人，是當年握着你的筆不放的'+n+'。',{knowledge:4})]};
  return {...base,title:n+'隔着電話敲了兩下',
    text:'電話那頭響了兩下。還未聽見名字，你已認出是'+n+'。對方如今也要教人，卻拿不準該讓新人做到哪一步才開口。',
    options:[sceneChoice('說出當年聽見暗號時你心裏的慌張','admit','keep','你頭一次告訴'+n+'，那兩下其實嚇了你一跳，幸好對方肯等。電話那邊輕輕應了一聲。','你和'+n+'曾用兩下敲桌聲提醒彼此。好多年後，對方才知道師傅當時也會慌。',{relationships:4}),
      sceneChoice('讓對方替下一個新人重新選暗號','signal','entrust',n+'想了一會，說想先問新人喜歡人家直接叫名字，還是敲桌。你答：「今次你們兩個來定。」','兩下敲桌聲是你和'+n+'的。後來那個新人可以自己選，因為你終於肯把這件小事也交出去。',{relationships:2,knowledge:2})]};
}
export function colleagueExperiences(s:State,past:ExperienceMemory[]):ExperienceOffer[]{
  if(!hasPerspectives(s))return [];
  const options=past.filter(p=>['colleague-lead','colleague-teach'].includes(p.id) && monthsBetween(p.date,s.date)>=36 && !past.some(q=>q.id===p.id+'-again')).map(reunion);
  const work=s.annual?.personal?.workYears;
  if(work && s.job===work.job && s.workplace?.startedAt===work.startedAt && !past.some(p=>p.id==='colleague-'+work.role)){
    const id='coworker-'+work.startedAt;
    const actor=past.find(p=>p.actor.id===id)?.actor??{id,name:fictionalName(s,id)};
    const scene=atWork(work.role,actor);
    const earlier=s.fanLife?.perspectives?.pages.filter(p=>!!p.practice).at(-1);
    if(work.role==='lead' && earlier?.view==='divide'){
      scene.text+=' 你記得自己曾為一段歌定下結束的時間。這張表少算的，恰好是誰有權準時走。';
      scene.options[0].echo+=' 當初給聽歌留個終點的習慣，你也替同事寫進了更表。';
    }
    if(work.role==='teach' && earlier?.view==='watch'){
      scene.text+=' 等一段演出唱完才拍手，你明明做得到。眼前這一筆，你也等得住嗎？';
      scene.options[0].echo+=' 看人親手做完才拍手的心情，你第一次從舞台帶到了交班桌。';
    }
    options.push(scene);
  }
  return options;
}
