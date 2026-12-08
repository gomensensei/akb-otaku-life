import type { State } from './engine';
import type { FanPath } from './fan-path-types';
import { AKB_START } from '../world/history';

function ageOn(birth:string,date:string):number {
  return Number(date.slice(0,4))-Number(birth.slice(0,4))-Number(date.slice(5)<birth.slice(5));
}

function knowsGroup(s:State):boolean {
  return s.date>=AKB_START && (s.fan.aware || s.fan.active || (s.familyCulture?.childhoodImpressions??0)>0);
}

// A newspaper headline on the world calendar does not establish an earlier interest.
function contacts(s:State):string[] {
  const dates=(s.akb?.memories??[]).filter(m=>/(^|[-_])(listen|buy|note|attend|watch|save|share|focus)$/.test(m.response)).map(m=>m.observed);
  for(const m of s.fanLife?.recall??[])if(m.kind==='disc'||m.kind==='oshi'||m.kind==='show')dates.push(m.date);
  return dates;
}
function teenageContact(s:State):string|undefined {
  return contacts(s).find(date=>{const age=ageOn(s.origin.birthDate,date);return age>=12 && age<=18;});
}

function canReturn(s:State,age:number):boolean {
  if(age<22 || !s.job || s.fan.active || !knowsGroup(s))return false;
  const first=teenageContact(s);
  if(!first)return false;
  const last=s.fanLife?.last.activity;
  return ageOn(first,s.date)>=10 && (!last || ageOn(last+'-01',s.date)>=10) &&
    contacts(s).every(date=>ageOn(date,s.date)>=10);
}

function becomeFan(s:State):void {
  s.fan.aware=true;
  if(s.fan.active)return;
  s.fan.active=true;
  s.fan.memories++;
  if(s.fanLife){
    s.fanLife.heat=Math.max(s.fanLife.heat??0,20);
    s.fanLife.last.activity=s.date.slice(0,7);
  }
}

function hasShared(s:State):boolean {
  return !!(s.fanLife?.scenes?.sharedPage || s.fanLife?.last.party || s.last['fanpath.f04.contact']);
}

export const fanPathsA:FanPath[]=[
  {
    id:'F01',title:'歌未唱完，家人已把聲音收細',
    eligible:(s,age)=>s.date>=AKB_START && age>=6 && age<18 && !!s.familyCulture?.presentAtBirth && !!s.familyCulture.akbInterest,
    setup:()=> '你還未出世，家中已有人喜歡 AKB48。今天家人收拾飯桌時哼起一段旋律，聽見你的腳步便停了。你不知道歌名，卻知道下一拍他會用筷子輕敲哪一隻碗。',
    join:'敲出下一拍，請他從頭唱一遍',
    enter:'他聽見你敲對了，笑得頭一句也唱不出。你們在廚房站了一會，他才把歌名寫在那張記着晚飯材料的紙背。',
    onJoin:s=>{s.fan.aware=true;s.fan.encounters++;if(s.familyCulture){s.familyCulture.sharedMoments++;s.familyCulture.childhoodImpressions++;}},
    wait:'你把碗疊好，沒有追問。家人去晾布時又哼起來，這次你只在心裏接了那一拍。',
    years:2,later:'家人找回那張飯單，字被水洇開了一半。他問想不想把這首介紹給人。你發現他等着聽的，是你自己的講法。',
    choices:[
      {label:'把家人的介紹錄下來，先給他自己聽',line:'你按下錄音，家人卻先講起當晚那碗煮過火的湯。播回去時他想重錄，你問可否把笑聲也留着。他點頭，叫你多存一份給他。',effect:{relationships:5,knowledge:2},after:'家人忘了自己怎樣介紹那首歌，倒能在錄音裏準時接上你笑的地方。這次他按停，讓你講那道湯究竟是甚麼味道。'},
      {label:'挑一段自己喜歡的，把筆交還給他',line:'你記得的是伴奏停下來那一下。他很意外，自己一向只等主唱開口。你們合用一張飯單，在同一個歌名下面各畫了一個圈。',effect:{knowledge:5,happiness:3},after:'家人再播那首歌時，把你圈的地方留給你講。等你說完，他才說自己仍然最喜歡另一段。你們各自有喜歡的理由，也仍坐在同一張桌旁。'}],
    exit:'你說最近想聽自己的歌單。家人把飯單夾回食譜，週末來電仍會問你想吃甚麼。',
    returnLine:'你問起那張飯單，家人先問你如今想聽哪一首，這回由你決定從哪面翻開。'
  },
  {
    id:'F02',title:'報名紙背面那一行車費',
    eligible:(s,age)=>age>=18 && s.education==='college' && knowsGroup(s) &&
      (s.debt>0 || s.savings<s.livingCost || (s.household?.resources??s.origin.family.resources)==='limited'),
    setup:s=>s.debt>0?'同學傳來看現場的打算。你打開帳簿，還有未清的欠款。室友拿着行程紙在等，沒有人知道你把回程車費加進去後，已經算了三遍。':s.savings<s.livingCost?'同學邀你一起去看現場，紙上只寫了票價。你加上回程和這個月的生活費，發現就算剛好買到票，往後的日子也排不下。':'同學把出發日期圈好。你帳上有錢，卻知道家中能再幫的有限。去一次和跟足每一場是兩個承諾，你拿起筆，先把回程的價錢寫上去。',
    join:'告訴室友預算，把報名紙留下',
    enter:'你第一次明講：「我很想去，但這張紙我今天交不了。」室友在報名紙背面記下校內有薪當值的聯絡方式，又留下一行給不用出門的人寫觀後感。',
    wait:'你把報名紙交還室友，沒有為難自己應承。想起那首歌時，仍可以在宿舍播一次。',
    years:1,later:'當年留下聯絡方式的同學，現在替校友音樂小組整理自己的錄音。一份是有酬的資料整理，一份是自願為錄音補上文字介紹。兩邊都只需要一個下午。',
    choices:[
      {label:'接有酬整理，把第一筆旅費記進帳簿',blocked:s=>s.freeHours<3?'這次要有連續三小時。留待有空，或先把安排放下。':undefined,
       line:'你把錄音日期逐個核對，做完才收工錢。回家在旅費那格寫下一筆，旁邊補了一句：有需要時仍可先用來生活。',effect:{knowledge:3,condition:-2},
       after:s=>s.debt>0?'翻到那次賺工錢的一格，你沒再責怪自己未能出發。現在有欠款要處理，你把下一趟的資料收好，先讓這個月過得穩一些。':'同學再約你時，你先問回程和散場時間。上次自己做了一個下午才看見帳上多出一筆，如今你知道要留幾個下午，才可以安心去一次。'},
      {label:'在家為他們自己的錄音補文字',line:'你把聽不清的名字圈起，請錄音的人親口確認。稿子放上去，有位沒法開聲音的同學留話，說第一次知道大家笑在甚麼地方。',effect:{knowledge:5,relationships:4},
       after:'有人問你能否再看一份稿。你先替自己留起要交功課或工作的時間，再把有空幫忙的那段寫清楚。那個靠文字跟上笑聲的讀者，這次也來替你核對名字。'}],
    onChoice:(s,i)=>{if(i===0){s.freeHours-=3;s.savings+=3;}else s.skills.language=Math.min(100,s.skills.language+2);},
    exit:'你把當值聯絡單摺好。室友約你在附近吃飯，這次你不必為一張車票解釋自己。',
    returnLine:'你翻回報名紙，先用今天的價錢重算一次，再聯絡那位願意一起算回程的同學。'
  },
  {
    id:'F03',title:'打卡以後，還坐在門外的長凳',
    eligible:(s,age)=>s.date>=AKB_START && age>=18 && !!s.workplace && !!s.job &&
      ageOn(s.workplace.startedAt,s.date)<3 && (s.energy<65 || s.wellbeing<60 || !!s.workload?.active),
    setup:()=> '適應這份工作的日子，收工比想像中難。今天在門外坐了很久，旁邊的人收起耳機時提到 AKB48 的一首歌。你反而想知道，他是怎樣讓工作在一天之中有個盡頭。',
    join:'問歌名，也講講今天最累的一刻',
    enter:'對方把歌名寫給你，又聽你講那次手忙腳亂的交接。這首歌沒有替你解決明天的班，你卻在到家之前，把想向人問清楚的那件事寫了下來。',
    onJoin:s=>{s.fan.aware=true;s.fan.encounters++;s.fan.interest=Math.min(100,s.fan.interest+4);},
    wait:'今天沒有心力多說。你把電話收好，慢慢走回去，到家先找了個能讓你喘口氣的位置。',
    years:1,later:'當時抄歌名那張紙還在。有人問你，後來日子怎樣捱過去。你想到的除了那首歌，還有第一次肯說自己做不來的晚上。',
    choices:[
      {label:'把寫過的難處講給一個肯聽的人',line:'你挑了當中最具體的一件講。對方沒有叫你振作，只問：「下次要我怎樣知道，你已經很吃力？」你們約好，到時只要先發一句短訊。',effect:{relationships:6,condition:3},after:'那句約好的短訊沒有日日用。直到有天你真的發了，對方只回了「我在」。你把耳機暫且摘下，先把那天最難的事說完。'},
      {label:'留一道收工後才播的歌單',line:'你把那首歌排在第一格。播完便關掉通知，替自己煮一碗熱的東西。那晚心裏仍亂，但至少吃飯時沒有同時重做一整天的交接。',effect:{health:3,happiness:4},after:'有一天你在第一首的一半按停。窗外正下雨，你發現今天想聽雨聲。那張歌單仍在，而把晚上留給自己的方法已經多了一種。'}],
    exit:'你把紙收進抽屜，這陣子先跟肯坐下來聽你講的人保持聯絡。',
    returnLine:'你又讀到那張抄歌名的紙，這次願意停下來問自己，最近究竟是甚麼讓你疲倦。'
  },
  {
    id:'F04',title:'聽歌會門邊多了一張凳',
    eligible:(s,age)=>age>=10 && knowsGroup(s) && !s.friends.some(f=>f.closeness>=55) &&
      (s.friends.length===0 || s.annual?.personal?.school?.kind==='outside' || s.annual?.circle==='outside'),
    setup:()=> '一場飯友間的小聚會，桌上的人都像已很熟。你拿着寫過歌名的紙，在門邊站了一會。一個叫阿衡的人沒有催你入座，只把自己身旁的凳轉了一點角度。',
    join:'坐到那張凳上，問他剛才聽的是哪首',
    enter:'阿衡把時間抄給你。大家走了以後，你們合力把那張凳疊回去。他問能否下次再約，你們才互相留下聯絡方法。',
    onJoin:s=>{if(!s.friends.some(f=>f.id==='fanpath-f04-hang'))s.friends.push({id:'fanpath-f04-hang',name:'阿衡',closeness:34,available:true,ownCare:0});s.last['fanpath.f04.contact']=s.date;},
    wait:'你在門邊聽完便回家。阿衡把凳放回原位，沒有追問你的聯絡方法。',
    years:2,later:'阿衡發來一張空桌子的相，說自己近來少聽歌。有一晚他想約人吃麵，翻了半天通訊錄，才發現你們以前每次見面都要等一張活動通告。',
    choices:[
      {label:'約他吃麵，這次也聽他的近況',line:'阿衡起初還怕你失望，留了兩首歌做話題。吃到麵涼了，你們都沒提曲名，倒聊起兩個人各自最怕一個人做的那件事。',effect:{relationships:7,happiness:3},after:'新通告出來時，阿衡沒有買票。你們仍舊照約吃麵，這次他連預備好的歌單都忘了帶。那張原先要等活動才坐的凳，現在有了另一個約法。'},
      {label:'告訴他你仍喜歡聽歌，留一個容易回覆的約法',line:'你們約好，只在真的想分享時才發一首，不用立刻回答。阿衡先寄來的卻是掛在店門外的一段風鈴聲，你也從頭聽完了。',effect:{relationships:5,condition:3},after:'隔了很久，阿衡才回上一段聲音。你按下播放，發現他記得你以前最喜歡的並非副歌，而是眾人靜下來的那一拍。這個朋友不用和你追得一樣密。'}],
    onChoice:(s,i)=>{const friend=s.friends.find(f=>f.id==='fanpath-f04-hang');if(friend)friend.closeness=Math.min(100,friend.closeness+(i===0?9:6));},
    exit:'你說這陣子想自己走走。阿衡把活動通知關了，仍然留着你們的聯絡方法。',
    returnLine:'你再翻到阿衡那張空桌子的相，問他下次有空可否坐一會。他回了一間兩個人都去得到的小店。'
  },
  {
    id:'F05',title:'節目尾聲，那個十多年沒寫的名字',
    eligible:canReturn,
    setup:s=>'中學時你曾停下來留意 AKB48。'+(teenageContact(s)?'那一頁寫在 '+teenageContact(s)!.slice(0,4)+' 年。':'')+'如今你一面收拾工作用的東西，一面聽到節目介紹這個熟悉的團名。新一代的名字沒聽過多少，聽到報幕的那一瞬，你還是把手上的東西放下了。',
    join:'把節目聽完，重新打開推し活手帳',
    enter:'你把新舊兩頁攤開，先承認自己認不全名字，再問最近在籌備生日祝福的飯友，有沒有一件事是剛回來的人也幫得上。對方交給你一疊還未分類的留言。',
    onJoin:becomeFan,
    wait:'節目播完，你照樣把工作用品收起。原來認得一個舊名字，也可以只停在這一晚。',
    years:2,later:s=>(s.akb?.visits.length??0)>=2?'翻過幾次實際入場的日子，你開始記得每趟回程有幾累。生誕籌備的人把兩件事交給你選：統籌整個飯友小組，還是帶熟一個可以接手的人。':'你從分類留言做到可以讀出哪張卡漏了署名。這晚飯友小組請你選，要不要接任生誕委員長；另一疊外地寄來的祝福也需要有人專心整理。',
    choices:[
      {label:'接任飯友生誕委員長，讓別人也有否決權',blocked:s=>s.freeHours<3?'這次交接需要三小時。可稍後再約，或只接一項能做完的工作。':undefined,line:'你沒有先收錢或訂花。你把可用的時間和預算攤開，請負責每一項的人自己說哪裏做不來。那晚最遲散場，反而是因為終於有人敢說想少做一件。',effect:{relationships:6,knowledge:5,condition:-4},after:'到下一次籌備，有位新人劃掉你提議的一項開支，改給遠方的飯友留時間交卡。以前你怕別人說自己回來得太遲，今天卻很高興有人敢在你主持的桌上說不。'},
      {label:'留在通信組，教下一個人接手',line:'你和新來的人逐封核對外地寄來的祝福。最末一封趕不及署名，你留了空位，把聯絡方式寫給接班的人。這次統籌的位置由別人接去。',effect:{relationships:5,knowledge:4,condition:2},after:'下一批生日卡也有一行沒署名。接手的人沒有急着替對方填上，而是像你當年那樣留下一格。你在另一頭過自己的晚上，一樣收到完成後那張相。'}],
    onChoice:(s,i)=>{s.last[i===0?'fanpath.f05.chair':'fanpath.f05.correspondence']=s.date;if(i===0)s.freeHours-=3;},
    exit:'你把整理好的卡和清單交給下一位，先把工作以外的晚上還給自己。',
    returnLine:'回到籌備桌，你沒有立即取回原來那疊卡。你先問這一輪是誰在等人幫忙。'
  },
  {
    id:'F17',title:'上載以後，有人按了暫停',
    eligible:(s,age)=>age>=16 && s.fan.active && s.date>=AKB_START && (hasShared(s) || s.skills.digital>=12 || s.skills.language>=15),
    setup:()=> '你試錄了一段自己的追星手記，講的是回家以後怎樣想起一個鏡頭。重播時你嫌自己停頓太久，身旁的人卻在同一處按停，說這裏最想問你一句。你開始想，會不會也有人願意這樣慢慢聽。',
    join:'用自己的聲音和手繪圖開一個 YouTube 頻道',
    enter:'第一段只用了你自己的錄音和圖。幾天後有一條留言，指出你把回憶裏的次序記反了。你在片下補了更正，第一次感到上載只是事情的一半。',
    onJoin:s=>{s.last['fanpath.f17.channel']=s.date;s.skills.digital=Math.min(100,s.skills.digital+2);},
    wait:'你把試錄留在私人資料夾，先回覆了那個在你身旁按停的人。',
    years:1,later:'新片放了一週，留言比上一段少。偏偏有讀者想付費聽你怎樣整理一集，也有人怕往後連勘誤都看不到。桌上只有一個下午，你要用來做哪件事？',
    choices:[
      {label:'保留免費正片，試辦一次收費製作筆記',blocked:s=>s.freeHours<3?'還需要三小時整理原稿。待有空再開，或先把勘誤公開。':undefined,line:'你先把勘誤留在所有人都能看到的位置，再跟一位讀者約好這期製作筆記的費用。他看完轉來稿酬，問下次可否指定結論。你退回那個要求，只收這一期原先談好的費用。',effect:{knowledge:5,condition:-3},after:'下期沒有預訂。你翻到第一筆稿酬的記錄，決定先不承諾每月更新。那位付過費的讀者仍能在免費頁看到更正，這次也照樣挑出了一個日期問題。'},
      {label:'把勘誤和下集取捨公開，暫緩收費',line:'你把本來可以剪掉的錯處留下，講清楚如何從自己的回憶查回公開紀錄。留言沒有突然變多，卻有個一直只看的讀者把你漏掉的出處送了來。',effect:{knowledge:4,relationships:5},after:'有讀者傳來一幅自己畫的時間表，問是否方便附名分享。你先回信確認署名，再添上自己的更正。這個頻道到今天還由你定調，卻已有別人願意幫你把事情說準。'}],
    onChoice:(s,i)=>{s.last[i===0?'fanpath.f17.paid':'fanpath.f17.open']=s.date;if(i===0){s.freeHours-=3;s.savings+=3;}else s.skills.digital=Math.min(100,s.skills.digital+2);},
    exit:'你把下一次更新改成未定，將已承諾的更正貼好，才把鏡頭收回盒裏。',
    returnLine:'你開回那段最初的試錄，沒有刪掉停頓。這次想先回答的，仍是那個沒問完的問題。'
  },
];
