import type {State} from './engine';
import type {ExperienceOffer,ExperienceOption} from './experience-types';
import {experiencePerson} from './experience-types';
import {hasLightYears,hasPairedYears} from './journal-editions';

const stories=[
  {
    "id": "paired-note",
    "title": "飯後的短箋",
    "text": "長輩合上相簿時，你想問那晚送別以後的事。",
    "place": "飯桌",
    "item": "短箋",
    "paths": [
      [
        "把問題摺好，留給自己",
        "你把紙塞回口袋，只替長輩添茶。對方沒問。",
        "長輩又翻到那張相。口袋裏那句話你還背得出，這次也只替他扶住相簿。",
        "收拾抽屜時，長輩問這封沒地址的信要不要寄。你接回來：「這張留給我。」他把信封還你，改坐下來陪你揀相。",
        "如今你陪長輩整理舊照，總讓他自己決定哪張翻過去。那晚想問的話仍收在自己的抽屜，他從來沒有讀過。"
      ],
      [
        "把短箋交給長輩",
        "你把問題遞過桌面。長輩翻到背面畫了回家的路，畫到門前才說：「我那晚不想進去。」",
        "長輩把你那張紙拿出來，請你替他添一盞路燈。他說那晚是靠那點光才認得家門。",
        "走到舊路口，長輩自己停下，指給你看當年捨不得走的方向。上次他在你的字條背面畫給你，這回你陪他走了一段。",
        "小輩翻相簿問起送別，你正要答，長輩先把你交過去的短箋攤開：「這面他問，背面我答。」你把椅子讓給他。"
      ]
    ]
  },
  {
    "id": "paired-meal",
    "title": "晚飯要等誰",
    "text": "家人怕你遲回，飯一直沒盛。",
    "place": "廚房",
    "item": "飯蓋",
    "paths": [
      [
        "請家人先吃",
        "你揭開鍋蓋，請他趁熱先吃。自己的份量你自己留。",
        "家人不再守着爐火，倒把愛吃的那塊夾進你的飯盒。",
        "又有人晚歸，家人先動了筷，把留菜的小碟推給你。以前得你開口，如今他也敢餓了就吃。",
        "你推門時飯桌已收好。家人正看戲，只拍了拍身旁的位置；你端着留好的飯坐過去。"
      ],
      [
        "改約早飯",
        "你怕家人等到沒胃口，跟他約明早同桌。他把早餐的杯子先擺好。",
        "早晨你晚了，家人敲門說麵包快冷。你竟然開始期待這種催促。",
        "家人早起慢了，這次換你敲門。他笑你從前連晚飯都趕不上，現在卻懂得煎他愛吃的蛋。",
        "晚餐又撞了時間，你們都沒翻日曆。翌晨同一張桌，家人留下靠窗的一邊給你。"
      ]
    ]
  },
  {
    "id": "paired-cover",
    "title": "收工前的請託",
    "text": "同事的家人來電，他看看手上沒收好的東西。",
    "place": "交更處",
    "item": "匙圈",
    "paths": [
      [
        "替同事收尾",
        "你接過匙圈讓他先走。他在門口站了一下，才真正鬆手。",
        "今次輪到你有事，同事接過最後一件活：「你走吧，上次我也是這樣趕上的。」",
        "新來的人急着回去，同事已經伸手拿匙。他記得當年你沒有要他當眾解釋。",
        "多年後碰面，同事還記得趕回家時門沒關。你當初接走的只是收尾，他趕上的卻是家人的晚飯。"
      ],
      [
        "留下陪他交清楚",
        "你請他親口交代做到哪裏，等接更的人覆述一遍才一起離開。",
        "同事也開始等下一更覆述。他說以前人雖然走了，半夜仍怕漏了一件。",
        "有人說交給他就行，他卻拉張椅子給新人，請對方自己說要從哪裏接。那天你陪他聽完的最後一句，他一直記得。",
        "你再跟他同更，他說完便等你開口。你剛說錯一處，他馬上笑了：「幸好我們還有這一遍。」"
      ]
    ]
  },
  {
    "id": "paired-disc",
    "title": "缺席的一次聚會",
    "text": "朋友問你不能到場，要不要替你帶點甚麼回來。",
    "place": "門口",
    "item": "唱片",
    "paths": [
      [
        "借碟換一段感想",
        "你把碟交給朋友，只想聽他回來後會播哪首。",
        "朋友沒帶紀念品，卻能準確把歌停在想給你聽的位置。",
        "你又趕不及聚會，朋友乾脆留了一晚來你家。他先播你借過的歌，再播散場時最捨不得的一首。",
        "如今你們輪流帶碟上門，連最近一次誰去了現場都記不清，卻記得對方會把哪首重播。"
      ],
      [
        "請他只帶一句現場的話",
        "你沒遞唱片，只請他記下散場前最後聽到的一句。他把手機收好，說會留心聽。",
        "朋友來還那句話，連當時停頓也學給你聽。你聽完才敢說缺席其實很失落。",
        "他第一次缺席時你也替他留了一句。講到半途兩個人都笑了，原來他最掛住的是旁邊的人搭嘴。",
        "舊友各自忙，聚不到一起時，還會打電話學一遍那晚聽來的一句招呼。"
      ]
    ]
  },
  {
    "id": "paired-light",
    "title": "兩個人的燈",
    "text": "朋友第一次陪你聽歌，不知道該跟誰亮燈。",
    "place": "集合處",
    "item": "筆燈",
    "paths": [
      [
        "讓朋友自己選",
        "你把燈交給他，拇指避開開關。他等到自己喜歡的聲音才按亮。",
        "朋友拿燈來還，先問你認不認得那個獨唱的人。",
        "朋友開始追另一個人，仍帶你去聽那首初次自己亮燈的歌。你也學會陪他等。",
        "你換了喜歡的人，朋友沒有追問理由，只把燈柄轉過來，讓你自己選第一次亮起的時刻。"
      ],
      [
        "教他認你的應援句",
        "你跟朋友在門邊低聲練了一遍，他唱錯尾音，叫你再來。",
        "朋友記得那個唱錯的尾音，隔着人群也能把你逗笑。",
        "你追的人離開以後，他偶爾還會哼那半句。你們約好，想念的時候不用避開歌名。",
        "換了新的歌，你正怕他跟不上，他把當年學錯的尾音唱給你聽：「再教一次呀。」"
      ]
    ]
  },
  {
    "id": "paired-fare",
    "title": "回程的車費",
    "text": "朋友把兩人的車費先墊了，回去的路上你一直摸着口袋。",
    "place": "車站外",
    "item": "車票套",
    "paths": [
      [
        "說清楚能還的日子",
        "你說出要等出糧才還。他收好車票，只讓你記得到時找他。",
        "還錢那天朋友沒急着數，只說你依約出現，他已經放心。",
        "朋友手緊時先來找你，開口就是還錢的日子。你把錢遞過去，知道當初那句老實話沒有白說。",
        "如今約遠路，他會先問你哪天出糧。你也肯說這個月去不了，他把下一次見面的日子留下。"
      ],
      [
        "提議下回就近見面",
        "你還清自己那份，指着回家會經過的小店，問下次可否只走到那裏。",
        "朋友在小店門口等你，說省下的車程剛好夠坐一會。",
        "小店要關，朋友陪你走遍附近幾條街。你們挑新地方先看誰能步行回家。",
        "朋友搬遠了，再見仍堅持走最後一段：「當初你說約近一點，我才敢常來。」"
      ]
    ]
  },
  {
    "id": "paired-teach",
    "title": "新人伸手又縮回去",
    "text": "新人怕弄錯，把做到一半的工作推回你面前。",
    "place": "工作枱",
    "item": "練習紙",
    "paths": [
      [
        "陪他試完才放手",
        "你把東西推回去，在旁邊等他自己完成。他做完先望你的手，確認你一直沒替他做。",
        "新人帶另一個人來，這回他也把手放在身後站着。",
        "你碰上不熟的工序，那個新人拉張椅陪你坐。他安靜等你自己做完，才把當年害怕的地方說出來。",
        "交接那天他沒有留下你的示範紙，卻特意留下旁邊那張椅子，好讓下一個人也有人陪着試。"
      ],
      [
        "留下自己出錯的樣本",
        "你翻出自己當年做壞的那張。他鬆開拳頭，肯拿兩張並排找差別。",
        "新人拿着自己做壞的樣本來，問能不能也留下給別人看。",
        "你的舊樣本旁多了幾張，連新人也肯簽上自己的名字。有人從抽屜拿出一張，便知道可以找誰問。",
        "多年後他寄來一張沾了墨的紙。背面寫着：「我今天也讓人看了最差的那次。」你認得那是他第一次肯留下的筆跡。"
      ]
    ]
  }
] as const;

export function pairedOffers(s:State):ExperienceOffer[]{
  if(!hasPairedYears(s.version) || Number(s.date.slice(0,4))-Number(s.origin.birthDate.slice(0,4))<12)return [];
  return stories.flatMap(story=>{
    const work=story.id==='paired-cover' || story.id==='paired-teach';
    if(work && !s.job)return [];
    if(story.id==='paired-disc' && !Object.values(s.fanLife?.copies??{}).some(n=>n>0))return [];
    if(story.id==='paired-light' && !s.fan.active)return [];
    const family=story.id==='paired-meal' || story.id==='paired-note';
    const adult=story.id==='paired-note';
    const actor=family?{id:'family',name:adult?'家中長輩':'家人'}:work?{id:story.id+'-'+s.job,name:story.id==='paired-teach'?'新人':'同事'}:experiencePerson(s);
    if(!work && !family && !s.friends.some(f=>f.available && f.id===actor.id))return [];
    function option(index:0|1):ExperienceOption{
      const [label,text,echo]=story.paths[index];
      return {label,text,echo,habit:story.id+'-'+index,approach:index===0?'keep':'ask',change:{relationships:2},hours:0.5};
    }
    return [{...story,actor,options:[option(0),option(1)] as [ExperienceOption,ExperienceOption]}];
  });
}

export function pairedYearLines(s:State):string[]{
  if(!hasPairedYears(s.version))return [];
  const year=Number(s.date.slice(0,4));
  return (s.annual?.experiences?.memories??[]).flatMap(m=>{
    const story=stories.find(x=>x.id===m.id);
    const path=story?.paths.find(p=>p[0]===m.label);
    const elapsed=year-Number(m.date.slice(0,4));
    if(!path || ![1,3,6].includes(elapsed))return [];
    if(hasLightYears(s.version) && story?.id==='paired-light'){
      if(path===story.paths[0] && elapsed===1)return ['朋友還燈時，你說記得前奏都過了，他的手還垂着。「我在等她自己唱的那句。」他說他記得的是你鬆了手，連開關在哪邊也沒有替他按。下回他想再等那個聲音，你答應陪他站到那時。'];
      if(path===story.paths[1] && elapsed===3)return ['你喜歡的人已經離開。朋友在街口哼起你陪他練過的那句，偏偏又在尾音拐錯了彎。你記得當初自己拍着膝頭替他數拍，他卻記得你唱錯時也笑到要從頭來。他問今後還可不可以唱。你輕輕拍了拍膝頭，他就知道從哪裏接。'];
    }
    return [path[elapsed===1?2:elapsed===3?3:4]];
  });
}
