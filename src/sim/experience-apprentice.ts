import { age, monthsBetween, type State } from './engine';
import { experiencePerson, type ExperienceMemory, type ExperienceOffer } from './experience-types';
import { JOBS } from './jobs';

type Person = ExperienceOffer['actor'];
type Options = ExperienceOffer['options'];

const schoolDoor = {
  ran:'小時候你會第一個跑進去接球。今天你也想快一步，卻連該站在哪裏都不知道。',
  refused:'小時候你跑去接球，兩邊都說人夠了。眼前這道門明明開着，你還是站在門檻外多等了一會。',
  wall:'從前你會約場邊的同學到牆邊傳球。眼前的人都坐成一圈，你一時找不到可以兩人先試的位置。',
  bench:'從前你喜歡先坐在球場旁看一局。這裏連椅子也收在桌下，你得開口問，才有地方慢慢看。',
  captain:'小時候是你替大家分隊。今天大家各自落座，你才發現，等別人叫到自己時，這幾步路有點長。',
  sidelined:'你小時候試過站出去分隊，別人沒有等你把話講完。聽到房裏有人叫下一位，你幾乎又把手放下。',
  invitation:'小時候分隊，是你先叫落單同學的名字。今天沒有人知道你叫甚麼，你的第一句話反而卡住了。',
  scores:'你曾坐在場邊替比賽記分。這裏也有人站着看，你留意到看的人一直沒有輪到。'
} as const;

function drawingGroup(s:State,actor:Person):ExperienceOffer|undefined {
  const h=s.annual?.personal?.ordinaryYears;
  const school=h?.active.teams??h?.active.yard;
  const years=age(s);
  if(years<10 || years>19 || !school || !(school in schoolDoor) || !h?.threads[school] ||
    Number(s.date.slice(0,4))<=h.threads[school]!.since)return;
  return {id:'ap-door',actor,place:'街坊畫班門口',item:'畫架旁的木凳',title:'還有誰未畫第一筆',
    text:actor.name+'陪你找到了街坊畫班。大家輪流在一張大紙上畫附近的街道，鉛筆傳到門邊，又折回去了。'+schoolDoor[school as keyof typeof schoolDoor],
    options:[
      {label:'問誰也未畫過，兩人一起接筆',approach:'ask',habit:'door-pencil',hours:1,bond:2,change:{relationships:3,happiness:2},
        text:'你問了一聲，旁邊也有一隻手舉了起來。你畫巴士前輪，那個孩子給巴士添上一隻大得多的後輪。你們笑到握不穩筆。',
        echo:'後來在紙上畫巴士，你很難把兩個輪畫成一樣大。'+actor.name+'陪你去的那堂畫班，有人跟你各畫一個輪才肯坐下。'},
      {label:'借一張凳看完，等想畫才開口',approach:'pause',habit:'door-seat',change:{condition:2,knowledge:2},
        text:'你把木凳拉到紙旁。坐着看的人也可以留下來，這件事令你鬆了一口氣。快散班時，你才指着空處問能不能補一個車站。',
        echo:'你記得那張沒有催你起來的木凳。車站是最後才添的，那一筆卻完全是自己想畫的。'}
    ]};
}

function bookExchange(s:State,actor:Person):ExperienceOffer|undefined {
  const past=s.annual?.personal?.ordinaryYears?.active.desk;
  if(age(s)<16 || (past!=='diagram' && past!=='later'))return;
  const before=past==='diagram'?'你從前試過把一道題的解法畫給同桌看。紙上那個箭嘴當時很管用，現在這裏卻有兩條路。':
    '你從前答應同桌下課再教。現在後面也有人在等，你還記得說一句「等一等」以後，要真的回頭找那個人。';
  return {id:'ap-reader',actor,place:'街坊換書日',item:'攤位上的舊書籤',title:'一本送出，一本留下',
    text:'你和'+actor.name+'到換書日幫手。有人抱着兩本舊書，一本想送出，一本只想給大家看，走到兩張桌中間停住了。'+before,
    options:[
      {label:'用兩面書籤畫出書的去向',approach:'show',habit:'bookmark',hours:1,change:{knowledge:3,relationships:1},
        text:'你找來一條舊書籤，一面畫書回到袋裏，一面畫書走進別人的手。來者翻到回家的那面，輕輕夾進捨不得送走的那本。',
        echo:'想起換書日，你先記起舊書籤的兩面。有人把心愛的書帶回家，臨走還轉過身，讓你看書頁上露出的那一角。'},
      {label:'陪對方坐下來，聽完才分開兩本書',approach:'ask',habit:'book-story',hours:2,bond:2,change:{relationships:4,condition:-1},
        text:'對方翻到有鉛筆字的一頁。字是以前借書的人留下的，擦了捨不得，送了也捨不得。'+actor.name+'把隔壁一疊書接過去，你終於可以安心坐完那幾分鐘。',
        echo:'你記得那行快被擦掉的鉛筆字，也記得'+actor.name+'接走旁邊那疊書。有人把桌面騰出來，你才有時間聽見一本書為甚麼要留下。'}
    ]};
}

function fanVolunteer(s:State,actor:Person):ExperienceOffer|undefined {
  const work=s.annual?.personal?.workYears;
  if(!work || !s.fan.active || s.date<'2005-12-08' || monthsBetween(work.since,s.date)<6)return;
  const lead=work.role==='lead';
  const before=lead?'在'+JOBS[work.job].name+'帶班時，別人等你決定誰先做哪一項。你把鉛筆放進口袋，今天連紙要朝哪一面都得問。':
    '你在'+JOBS[work.job].name+'答應過教新人。輪到自己做新人，摺錯了第一張，你也悄悄用手肘遮住那道摺痕。';
  const options:Options=lead?[
    {label:'請熟手先排次序，自己跟一次',approach:'entrust',habit:'fan-follow',hours:2,change:{knowledge:4,condition:-1},
      text:'熟手先數空盒，再分紙。你本來想叫大家同時開工，看到最後一疊剛好放得進去，才明白剛才那段等待省了甚麼。',
      echo:'你記得自己帶過班，卻在摺卡那天把次序交給熟手。後來有人做事比你慢半拍，你也會想起那個剛好裝滿的盒。'},
    {label:'接下點算，請摺卡的人決定節奏',approach:'adapt',habit:'fan-count',hours:1,bond:2,change:{relationships:3,knowledge:2},
      text:'你答應只報每盒還差多少張。'+actor.name+'摺到一半停下喝水，你沒有催。那天第一盒封好，蓋上寫的是大家都趕得上的數字。',
      echo:'那天你只管點算，沒有替人訂交卡的時間。'+actor.name+'停下喝水時盒子還是開着的，直到今天你仍記得那段空檔。'}
  ]:[
    {label:'把摺錯的一張攤開，請人指給你看',approach:'ask',habit:'fan-mistake',hours:1,bond:2,change:{knowledge:3,relationships:3},
      text:'你把手肘移開。熟手沒換過一張好紙，只讓你把原來那道摺痕反過來。你又摺了一次，終於肯把第一張放進盒裏。',
      echo:'後來遇到不肯拿作品出來的人，你會想起自己也曾用手肘遮住那張卡。摺痕留在原處，翻過來就成了做得到的第一步。'},
    {label:'同伴先說一步，自己試完再換手',approach:'show',habit:'fan-swap',hours:2,bond:3,change:{relationships:4,condition:-1},
      text:actor.name+'讀出第一步，你照着摺；輪到你讀，才發現「向內」原來要先說清楚由哪邊看。兩人把紙轉正，總算摺出一模一樣的角。',
      echo:'你跟'+actor.name+'換手摺過祝福卡。之後一聽見有人說「向內」，你總會先看雙方坐在哪一邊。'}
  ];
  return {id:'ap-fan-desk',actor,place:'歌迷自辦的祝福卡聚會',item:'未摺好的祝福卡',title:'今天你坐到新人的位置',
    text:actor.name+'和你一同參加歌迷自辦的聚會。桌上的人把祝福卡摺開又合起來，很熟練地分進小盒。'+before,options};
}

function mend(s:State,actor:Person):ExperienceOffer|undefined {
  const practical=s.job && JOBS[s.job].skill==='craft';
  if(age(s)<12 || (s.skills.craft<7 && !practical))return;
  const before=practical?'你在'+JOBS[s.job!].name+'工作時常要動手。': '你平日已經做過一些手作。';
  return {id:'ap-mend',actor,place:'街坊借用的修補角',item:'布袋上磨薄的提帶',title:'再多用幾次的布袋',
    text:before+actor.name+'把一個提帶快磨穿的布袋放到修補桌上。袋子其實還可以用，只有提帶上印着的小花，補布一蓋就看不到了。你先停手，聽對方怎樣想。',
    options:[
      {label:'把針線交回物主，一起留下原來的小花',approach:'entrust',habit:'mend-flower',hours:2,bond:3,change:{relationships:4,condition:-1},
        text:actor.name+'自己把兩塊布對齊。你一直扶着最滑的那邊，等最後一針穿過去，才把手抽走。小花還在，只是旁邊多了幾針不太直的線。',
        echo:'那個印花布袋讓你記住的，是兩雙手各做了哪一半。歪的那幾針是'+actor.name+'親手縫的，你很高興那時沒有接過來。'},
      {label:'在舊布上試一小段，讓物主揀舒服的闊度',approach:'adapt',habit:'mend-width',hours:1,bond:1,change:{knowledge:4,relationships:2},
        text:'你把兩條不同闊度的舊布交給'+actor.name+'，請對方各握一會。原來提帶最要緊的是拿久了不勒手。最後加上去的那段比你起初想剪的闊。',
        echo:'你記得那次明明只是補提帶，卻要先讓'+actor.name+'握着兩段舊布。後來再做要拿上手的東西，你都會留意用的人怎樣握。'}
    ]};
}

function firstVisit(past:ExperienceMemory,actor:Person):ExperienceOffer {
  const waited=past.habit==='door-seat';
  const detail=waited?'當年你坐在畫架旁看了很久，最後才敢添上車站。':
    past.habit==='door-pencil'?'從前你開口問誰還未畫過，有個孩子跟你一人畫了一個巴士輪。':
    '當年你和'+past.actor.name+'站在畫班門口，最後選了「'+past.label+'」。';
  return {id:'ap-second-turn',actor,place:'街坊活動的器材室',item:'器材室的借用牌',title:'門外的人要不要進來',
    text:actor.name+'跟你在器材室整理球具。門外有兩個人探頭，其中一人一邊說想試，一邊往後退。'+detail+'這回是你站在門內。',
    options:[
      {label:waited?'搬張凳到門邊，讓對方按自己的步調看':'問兩人想不想一起試同一個球',approach:waited?'pause':'ask',habit:'door-welcome',hours:1,bond:1,change:{relationships:4,happiness:1},
        text:waited?'你把凳搬到門邊，繼續收球。那人坐了好一會，後來自己站起來，問起架上最細的球。':'你問了才知道，兩個人其實也想試，只是怕對方嫌自己慢。你把球放在兩人中間，先讓他們商量。',
        echo:waited?'看見空凳，你會想起那天有人坐夠了，自行站起來揀球。那張凳留了多久，你從沒看過鐘。':'你記得器材室門口的兩個人，互相讓來讓去，終於由他們自己商量誰先開球。'},
      {label:'問甚麼令他卻步，請對方改借用方法',approach:'entrust',habit:'door-sign',hours:2,bond:2,change:{knowledge:3,relationships:3},
        text:'對方指着牆上的牌。原來他以為要加入整隊才可以借。你把牌取下，請他把自己想借用的時間寫在上面，然後才一起商量怎樣歸還。',
        echo:'那天想起畫班門口的自己，你差點以為已經知道別人為甚麼不肯進來。多問的一句，才讓你看見那張容易令人誤會的借用牌。'}
    ]};
}

function packTable(past:ExperienceMemory,actor:Person):ExperienceOffer {
  const memory:Record<string,string>={
    'fan-follow':'你想起初到歌迷聚會時，自己曾跟着熟手先數盒、後分卡。',
    'fan-count':'你記得以前幫歌迷點算祝福卡，大家可以按自己的速度逐盒填滿。',
    'fan-mistake':'你想起那張摺錯了又被你攤開的祝福卡，熟手沒有把它丟掉。',
    'fan-swap':'你想起跟'+past.actor.name+'交換讀步驟的那天。「向內」從桌子兩邊看，原來是兩回事。'
  };
  return {id:'ap-hand-back',actor,place:'社區物資分享桌',item:'未封口的紙箱',title:'把箱子留在誰手裏',
    text:'在物資分享桌，'+actor.name+'拿着封箱紙問你放學時段那一箱要不要先封。箱內沒有寫清楚領取者需要哪些東西。'+
      (memory[past.habit]??'你想起歌迷聚會那天，自己和'+past.actor.name+'在祝福卡旁選了「'+past.label+'」。'),
    options:[
      {label:'留下箱口，問領取的人怎樣分開拿',approach:'ask',habit:'box-open',hours:2,bond:2,change:{relationships:4,condition:-1},
        text:'有人說自己要牽着孩子，只空得出一隻手。你和'+actor.name+'等到對方來，把原先的一大箱分成兩次可帶走的小份。',
        echo:'你記得那隻要牽孩子的手。當日箱口沒有封死，裏頭的東西才可以照領取的人拿得走的份量分開。'},
      {label:'先標明已點過的部分，留一格給下一班',approach:'keep',habit:'box-note',hours:1,change:{knowledge:4,condition:1},
        text:'你把已數過的項目寫在紙皮內側，空着最後一格。下一班到時知道哪部分已經妥當，也知道要等誰開口，才可以封箱。',
        echo:'想到那個沒有立刻封好的箱子，你最滿意的是留空的最後一格。後來的人懂得接手，也懂得有一件事還要問過。'}
    ]};
}

function borrowedBox(past:ExperienceMemory,actor:Person):ExperienceOffer {
  const detail=past.habit==='mend-flower'?'你記起扶住舊布，讓'+past.actor.name+'親手縫好提帶的那幾針。':
    past.habit==='mend-width'?'你記得'+past.actor.name+'握過兩段舊布，才找得到不勒手的闊度。':
    '想到手裏的布，你又記起那天和'+past.actor.name+'在街坊修補角選了「'+past.label+'」。';
  return {id:'ap-handle',actor,place:'社區借物櫃',item:'借物箱的布提手',title:'另一雙手拿得動嗎',
    text:'借物櫃有一箱剛收回來的桌上遊戲。紙箱側面只剩一個扁扁的手孔，'+actor.name+'試了幾下都不好拿。'+detail,
    options:[
      {label:'讓下一位借用者先試拿，再定提手的位置',approach:'adapt',habit:'handle-fit',hours:2,bond:2,change:{relationships:3,knowledge:3},
        text:'借用的人習慣用前臂托着箱底，提手應該偏到旁邊。你原本量好的中央位置用不上，索性把紙樣留下，讓不同的人都試一試。',
        echo:'借物箱上那個偏到一旁的提手，一直提醒你，拿着東西過門檻的人，未必跟做箱的人站在同一邊。'},
      {label:'教對方用兩條舊布分裝，保留兩種拿法',approach:'show',habit:'handle-two',hours:1,bond:1,change:{knowledge:3,happiness:2},
        text:actor.name+'把重量分成兩份，你幫手把兩條舊布繞好。有人一手拿一份，也有人留下其中一份再回來，借物時再不用勉強抱起整箱。',
        echo:'你沒有再收到一個做得很漂亮的大箱。留在借物櫃裏的是兩小份遊戲，連小一點的手也能自己帶走一份。'}
    ]};
}

export function apprenticeExperiences(s:State,history:readonly ExperienceMemory[]):ExperienceOffer[]{
  if(!s.annual || s.ended)return [];
  const actor=experiencePerson(s);
  const offers=[drawingGroup(s,actor),bookExchange(s,actor),fanVolunteer(s,actor),mend(s,actor)]
    .filter((value):value is ExperienceOffer=>value!==undefined);
  for(const past of history){
    if(monthsBetween(past.date,s.date)<12)continue;
    if(past.id==='ap-door' && age(s)>=16)offers.push(firstVisit(past,actor));
    if(past.id==='ap-fan-desk')offers.push(packTable(past,actor));
    if(past.id==='ap-mend' && age(s)>=16)offers.push(borrowedBox(past,actor));
  }
  return offers;
}

