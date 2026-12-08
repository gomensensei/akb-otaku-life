import { age, monthsBetween, type State } from './engine';
import { experiencePerson, type ExperienceMemory, type ExperienceOffer } from './experience-types';

type Person = ExperienceOffer['actor'];

// Reuse an earlier narrator only while that person can actually meet the protagonist.
function present(s:State, old:Person):Person|undefined {
  if(old.id==='household' || old.id==='family')return {id:old.id,name:'家人'};
  const partner=s.annual?.fanHousehold?.partner;
  if(old.id==='partner')return partner && !partner.apart && partner.name===old.name ? old : undefined;
  const friend=s.friends.find(f=>f.id===old.id && f.available);
  return friend ? {id:friend.id,name:friend.name.replace(/（虛構）/gu,'')} : undefined;
}

export function exchangeExperiences(s:State,history:readonly ExperienceMemory[]):ExperienceOffer[] {
  if(!s.annual || s.ended)return [];
  const offers:ExperienceOffer[]=[];
  const years=age(s), person=experiencePerson(s);
  const scenes=s.fanLife?.scenes;
  const records=Object.values(scenes?.loans??{}).filter(r=>monthsBetween(r.date,s.date)>=2 && present(s,r));
  const loan=records.sort((a,b)=>b.date.localeCompare(a.date))[0];
  if(years>=10 && loan){
    const actor=present(s,loan)!, who=actor.name;
    const object='手寫的點心做法';
    offers.push({id:'exchange-loan',title:'這本簿怎樣還',actor,place:'廚房門旁',item:object,
      text:(loan.unopened?'你還記得《'+loan.disc+'》還回來時，連封口也沒有開過。':who+'上次把《'+loan.disc+'》還給你時，還提起了裏面自己喜歡的地方。')+
        '今天輪到'+who+'把一本簿遞給你。你剛問起那種點心怎樣做，對方便連整本手寫做法也帶來了。封面一角已經翻軟，你不敢順手塞進袋裏。',
      options:[
        {label:'只抄今天要做的一步',approach:'keep',habit:'copy-one-step',hours:0.5,change:{knowledge:3,relationships:1},
          text:'你在廚房門旁抄下「揉到不黏手」，把原簿當面還給'+who+'。真正動手時才明白，那幾個字比材料的份量還難拿準。',
          echo:'你手上那張沾了粉的小紙只有一步。上回沒有把原簿帶走，你反而多了一個再去問'+who+'的理由。'},
        {label:'請對方留一次時間，兩個人一起試',approach:'ask',habit:'try-side-by-side',hours:2,bond:2,change:{relationships:3,condition:-1},
          text:'你請'+who+'留下來，兩人輪流碰一碰麵糰。簿上沒有畫手指陷進去有多深，這一刻你終於看見了。',
          echo:'有人問你怎樣才叫不黏手，你想起'+who+'當日沒有搶過麵糰，便也留了一小塊，讓對方自己碰。'}
      ]});
  }

  const missed=s.fanLife?.recall.filter(r=>r.kind==='miss' && r.letter && monthsBetween(r.date,s.date)>=3).at(-1)?.letter;
  if(years>=12 && missed){
    const who=person.name, place='聚會散場後的門邊';
    offers.push({id:'exchange-absent',title:'留給沒來的那個人',actor:person,place,item:'散場後的小卡',
      text:'你原本想帶去'+missed.place+'的那句話仍記得。如今一場小聚散了，'+who+'手上有張空卡，想留點東西給今天來不了的人。你記得自己缺席時，最怕收到一句「你錯過了」。',
      options:[
        {label:'只記一件自己親眼見到的小事',approach:'show',habit:'firsthand-detail',hours:0.5,change:{knowledge:2,happiness:1},
          text:'你寫下散場時杯底在紙上印了一個圓，'+who+'在旁邊畫了一圈。小卡上沒有替缺席的人寫下他應該有多可惜。',
          echo:'後來收到的回話只有一句，問那個杯底怎會那麼大。原來讓人接得下去的，正是你和'+who+'留下的那個圓。'},
        {label:'先留白，請對方自己出題',approach:'entrust',habit:'receiver-question',hours:0.5,bond:2,change:{relationships:3},
          text:'你和'+who+'只在卡上寫：「下次見面，你最想我從哪裏說起？」寄出時你有點不安，第一次沒有替人安排好應該記住哪一幕。',
          echo:who+'把對方的問題帶回來，問的是散場後誰留到最後。你才發現自己準備了半天的開場白，原來可以全部收起。'}
      ]});
  }

  const track=scenes?.lastHeard;
  const training=s.learning?.domain==='music' && s.learning.completed>0;
  if(years>=12 && (track || training) && (s.job || s.education==='secondary' || s.education==='college')){
    const who=person.name, situation=s.job?'上班時的口頭交接':'在課堂上讀給別人聽';
    offers.push({id:'exchange-tempo',title:'這裏可以換一口氣',actor:person,place:'放着兩杯水的小桌',item:'畫了換氣記號的便箋',
      text:(track?'上回聽過《'+track+'》，今天再想起那段副歌，你才留意到兩句之間的一點空白。':'這陣子的音樂練習，令你愈來愈留意哪裏要換氣。')+
        '你為了'+situation+'，在'+who+'面前試念一小段。開頭明明背熟了，最後幾個字卻一口氣黏在一起。',
      options:[
        {label:'請聽的人敲一下跟不上的地方',approach:'ask',habit:'listener-signal',hours:1,bond:2,change:{knowledge:3,relationships:2},
          text:who+'的手指敲在桌邊，比你打算停的地方早了好幾個字。你從那裏再讀一次，這回抬頭時，對方還跟得上。',
          echo:'你後來再和'+who+'排練，先把手從桌邊挪開，把決定何時叫停的位置留給對方。'},
        {label:'把最難讀的一句拆開，試兩種節奏',approach:'adapt',habit:'two-tempos',hours:0.5,change:{knowledge:3,condition:1},
          text:'你把同一句試了兩遍，第二遍慢在開頭，結尾反而有氣。'+who+'聽完，終於說得出你最想人記住的那幾個字。',
          echo:'那張便箋的斜線還在。你記得和'+who+'試過，緊張時可以換一種說法，毋須每次都把原句硬背到底。'}
      ]});
  }

  const ordinary=s.annual.personal?.ordinaryYears, yard=ordinary?.active.yard;
  const yards:Partial<Record<NonNullable<typeof yard>,string>>={
    bench:'留在場邊看別人怎樣玩',wall:'約另一個人靠牆練球',ran:'跑入場接球',refused:'想加入時沒有輪到自己',
  };
  const detail=yard && yards[yard], since=yard && ordinary?.threads[yard]?.since;
  if(years>=12 && detail && since!==undefined && Number(s.date.slice(0,4))>=since+2){
    const who=person.name;
    offers.push({id:'exchange-sketch',title:'那道門究竟在哪一邊',actor:person,place:'攤開白紙的桌邊',item:'童年球場的草圖',
      text:'你想把小時候'+detail+'的那個球場畫給'+who+'看。你一路講，對方一路畫。第一筆就把門畫到了另一邊，你伸手想改，又怕改完便不知道自己漏講了甚麼。',
      options:[
        {label:'先讓對方畫完，再從那道門問起',approach:'entrust',habit:'parallel-sketch',hours:1,bond:2,change:{knowledge:2,relationships:3},
          text:who+'從那道門畫了一條走入場內的路。你這才發現，一直只說自己站在哪裏，沒講過來的時候從哪邊走。兩個人各用一角，畫了兩次入口。',
          echo:'再打開球場草圖，'+who+'那道畫錯方向的門還在。如今你由任何一邊開始講，都記得把進門的那段路也算進去。'},
        {label:'只圈自己確實記得站過的位置',approach:'keep',habit:'mark-certain',hours:0.5,change:{knowledge:3,happiness:1},
          text:'你在落腳的地方畫了一個實心圈，請'+who+'把門先用鉛筆輕輕畫着。你想念那個場地，也願意承認有些地方已經記不清。',
          echo:'紙上的門後來淡了，那個實心圈卻還看得見。你記得向'+who+'圈出那一點時，比勉強填滿整幅圖踏實。'}
      ]});
  }

  const gift=s.annual.gifts?.records.filter(r=>r.reply && r.gesture!=='visit' && present(s,r.person)).at(-1);
  if(years>=12 && gift){
    const actor=present(s,gift.person)!, who=actor.name;
    const item=gift.gesture==='note'?'有回信的舊便條':gift.name+'的手繪小卡';
    const cue=gift.gesture==='note'?'那天放下'+gift.name+'，寫了一張便條。'+who+'後來在背面回了信。':
      '那次你送了'+gift.name+'，後來'+who+'又提起當日的事。今天你照着記憶畫了一張小卡。';
    offers.push({id:'exchange-caption',title:'要替這一天取甚麼名字',actor,place:'家中的抽屜旁',item,
      text:'你記得'+cue+'你們想替這一天留一個題目。'+who+'下筆寫的第一個字，竟然跟你預備的完全不同。',
      options:[
        {label:'把兩個題目並排留下',approach:'keep',habit:'paired-caption',hours:0.5,change:{knowledge:2,relationships:2},
          text:'你們輪流寫。你記得自己出門前反覆練過甚麼，'+who+'只記得你到了以後把手放在哪裏。兩個題目擠在同一行，誰也沒有擦掉誰的字。',
          echo:'重看'+item+'，你先看見兩種筆迹。少了'+who+'那幾個字，你還是只會記得自己出門前的心情。'},
        {label:'請對方替這一頁定題，自己在背面記日期',approach:'entrust',habit:'narrator-title',hours:0.5,bond:2,change:{relationships:4,happiness:1},
          text:'你把紙轉向'+who+'，等到對方寫完才動筆。那個題目沒有提到你花過多少心思，讀起來卻像重新站在收件人的位置。',
          echo:'你翻到'+item+'背面的日期，想起把筆交給'+who+'的那一下。原來送出去之後，這一天便可以由另一個人命名。'}
      ]});
  }

  // A returning narrator gets a say in what happens to the jointly made material.
  const page=history.filter(m=>m.recalled && monthsBetween(m.date,s.date)>=12 &&
    ['parallel-sketch','mark-certain','paired-caption','narrator-title'].includes(m.habit) && present(s,m.actor)).at(-1);
  if(page){
    const actor=present(s,page.actor)!, who=actor.name;
    offers.push({id:'exchange-permission',title:'這一頁可以讓別人看嗎',transferable:false,actor,place:'相約交稿的小桌',item:page.item,
      text:'早前你們在'+page.place+'留下了'+page.item+'。'+(page.habit==='narrator-title'?'當年題目由'+who+'落筆。':
        page.habit==='mark-certain'?'紙上只有你當日肯定記得的那一點。':page.habit==='parallel-sketch'?'兩道方向不同的門還在。':'兩個人寫的題目還排在一起。')+
        '如今有人邀你們在小聚上講一段。'+who+'想了一陣，說有一句只想留給你知道。',
      options:[
        {label:'一起另寫一張可以帶出去的短版',approach:'adapt',habit:'agreed-excerpt',hours:1.5,bond:2,change:{relationships:3,knowledge:2},
          text:'你收起原頁，拿一張白紙。'+who+'讀了一遍你們另寫的三行，把最後一個字改掉，才親手把短版放進你袋裏。',
          echo:'後來有人追問那段故事，你記得'+who+'改過的最後一個字，只把那三行再說一次。剩下的仍是你們兩人的。'},
        {label:'把原頁交回，只說自己那天的感受',approach:'pause',habit:'private-original',hours:0.5,bond:2,change:{relationships:3,condition:1},
          text:who+'收好原頁。輪到你說時，你只講當日自己為甚麼遲遲沒有動筆。沒有拿出那張紙，這段話還是你真心想說的。',
          echo:'大家後來記得你說到一半停下的那一刻。'+who+'知道原頁一直收好，下次再碰面時，仍然肯把未寫完的話講給你聽。'}
      ]});
  }

  const child=s.annual.fanHousehold?.child;
  const source=history.filter(m=>m.recalled && ['firsthand-detail','receiver-question','agreed-excerpt','private-original'].includes(m.habit)).at(-1);
  if(child && monthsBetween(child,s.date)>=60 && source && monthsBetween(source.date,s.date)>=12){
    const actor={id:'child',name:'孩子'};
    offers.push({id:'exchange-next-reader',title:'孩子把紙翻過來',actor,place:'家中的矮桌',item:'孩子畫的小冊',
      text:'孩子聽你講起'+source.item+'，想做一本自己的小冊。你記得當年那一頁和'+source.actor.name+'有關，便先拿一疊白紙，只說自己記得的感受。孩子畫的第一樣東西，竟是你說話時一直摸着的桌角。',
      options:[
        {label:'讓孩子定次序，你來翻頁',approach:'entrust',habit:'child-edits',hours:1,change:{relationships:3,happiness:2},
          text:'孩子把你以為應該放最後的桌角移到封面。你照着這個次序翻頁，才發現孩子記住的，是你坐下來講故事的一刻。',
          echo:'重翻孩子畫的小冊，你仍從那個桌角開始講起。那天話是你說的，開頭卻是孩子親手放上去的。'},
        {label:'各畫一頁，輪流問一個問題',approach:'ask',habit:'two-generations',hours:1,change:{relationships:2,knowledge:3},
          text:'你畫自己記得的一個動作，孩子畫桌角，再各問一個問題。原來自己每逢想不起一個字，就會用手指在桌上畫圈。',
          echo:'後來你說到一半轉着手指，孩子便笑了。你們一起畫過的兩頁還沒翻開，那個問題已經回來。'}
      ]});
  }
  return offers;
}
