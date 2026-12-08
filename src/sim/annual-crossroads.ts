import {lostShiftWords,lossOffer} from './lost-shifts';
import {hasSupper} from './journal-editions';
import type { Choice, State } from './engine';
import { workplaceReunion } from './workplace-years';
import { originReunion } from './origin-years';
import { JOBS } from './jobs';
import type { VitalChange } from './annual-stories';

export type Crossroad = 'yard' | 'teams' | 'class' | 'club' | 'exam' | 'student' | 'household' | 'rest' |
  'promotion' | 'hours' | 'layoff' | 'return' | 'reconnect' | 'older';
export type Circle = 'new' | 'popular' | 'outside' | 'friend';
export type Payoff = { text: string; change: VitalChange; circle?: Circle; promote?: boolean };
type Reply = {
  label: string; hint: string; result: Payoff; later?: Payoff; hours?: number; cost?: number; effect?: Choice['effect'];
};
export type CrossroadScene = { title: string; text: string; replies: Record<string, Reply> };
const reply = (label: string, hint: string, text: string, change: VitalChange, other: Omit<Reply,'label'|'hint'|'result'> = {}): Reply =>
  ({label, hint, result:{text,change}, ...other});

function baseCrossroad(s: State, cue: Crossroad): CrossroadScene {
  const job = s.job ? JOBS[s.job].name : '工作';
  switch(cue) {
    case 'yard': return {
      title:'操場上還差一個人',
      text:'領頭的同學把球拍了兩下，問有沒有人來玩。你剛踏出一步，旁邊也有人想加入。',
      replies:{
        play:reply('跑進去接球','想擠進那個圈子，也可能接不住。','',{}),
        pair:reply('邀旁邊的人一起練','先和一個人熟起來。','你倆在牆邊互相傳球。放學時，對方問你明天還來不來。',{relationships:6,health:3,happiness:3},
          {later:{text:'那個陪你在牆邊傳球的同學，這次先替你留了位。原來有人還記得。',change:{relationships:4,happiness:3}}}),
        watch:reply('先坐下來看他們怎樣玩','看懂規則，午休也能歇一會。','你發現喊得最大聲的人其實一直漏接。回家後你比劃了一遍，下次知道站哪裏了。',{knowledge:5,condition:3}),
      }};
    case 'teams': return {
      title:'分隊時誰站在你旁邊',
      text:s.annual?.circle==='outside'?'上次站到最後的感覺還在。今天大家又開始分隊，你想先做點甚麼。':'分隊分到最後，還有一個同學獨自站着。你想起自己也試過不知道該站哪邊。',
      replies:{
        invite:reply('先叫對方的名字','一起組隊，可能要從頭磨合。','你先喊了那個名字。你們輸得狼狽，卻在校門前擊掌說好下次再來。',{relationships:7,happiness:4,health:2},
          {later:{text:'以前和你一起輸過比賽的人，這次在你一個人吃午飯時坐了過來。',change:{relationships:5,happiness:4}}}),
        lead:reply('試着替大家分隊','站出來帶頭，有人會歡迎，也有人不服。','',{}),
        learn:reply('替比賽記分','留在場邊也可以參與。','你畫的記分表讓兩隊少吵了一次架。下課前，隊長特意走來跟你說了一聲多謝。',{knowledge:4,relationships:3}),
      }};
    case 'class': return {
      title:'你解得出，別人還未懂',
      text:'同桌想借你剛寫好的答案。鈴聲快響了，你還沒做完最後一題。',
      replies:{
        show:reply('把解法講給同桌','讓出一點自己的時間。','你們一起畫了張歪歪斜斜的圖。自己漏了最後一題，對方卻終於敢自己說一次答案。',{relationships:6,knowledge:4,condition:-3},
          {later:{text:'曾經問你借答案的同桌寄來一張解好的難題。你看到那張熟悉的圖，一眼就認出來。',change:{knowledge:4,happiness:3}}}),
        finish:reply('約好下課再教','先守住自己的節奏。','你交卷時手還在抖，但最後一題是自己解出來的。放學後你果然回到那張書桌旁。',{knowledge:7,happiness:2}),
      }};
    case 'club': return {
      title:'社團名單上有一個空格',
      text:'一邊是熟悉的同學，一邊是你偷偷留意很久、卻一個人都不認識的興趣小組。',
      replies:{
        try:reply('走向沒有人認識你的那桌','重新學一項東西。','第一次聚會，你弄錯了最基本的步驟。散場時，有人把自己的筆記借給了你。',{knowledge:7,happiness:2,relationships:2},
          {later:{text:'興趣小組當年借來的那頁筆記已有摺痕。今天有人問起入門的方法，輪到你把它借出去。',change:{relationships:5,knowledge:3}}}),
        stay:reply('和老朋友組隊','在熟悉的人面前試着帶頭。','你本來只打算陪着朋友，最後倒成了第一個把計劃寫下來的人。別人開始問你的意見。',{relationships:6,happiness:3}),
      }};
    case 'exam': return {
      title:'考前還有一個空下午',
      text:'你把那幾道一直做錯的題目圈起來，窗外已經有人喊你下去。坐在桌前，心思卻在樓下。',
      replies:{
        study:reply('把那幾題弄懂才走','多練一次，晚上會累。','弄通最後一道題時天已黑了。你錯過了那場球，下一次碰到相同問法，手上卻有了把握。',{knowledge:8,condition:-5,relationships:-2},
          {later:{text:'有人拿一道難題來問，你認出那是當年留下來研究過的問法，竟然順口就解釋清楚。',change:{knowledge:3,happiness:4}}}),
        play:reply('下去跑一場再回來','換換心情，把難題留待明天。','跑到滿頭汗，你索性把那幾道題講給朋友聽。大家沒解出來，但你已經沒那麼怕它。',{health:5,happiness:5,relationships:3}),
      }};
    case 'student': return {
      title:'下課後的空課室',
      text:'同學想留在課室合力整理材料。你很想去，桌上還壓着那份自己沒做完的作業。',
      replies:{
        group:reply('留低一起做','用一個晚上換個搭檔。','你做得最慢，卻記得最多細節。散場時大家約你下次再來。',{relationships:6,knowledge:4,condition:-3},{hours:2}),
        own:reply('借走一本薄薄的參考書','先把自己的功課做好。','你帶着那本書回家，在一直卡住的地方寫出第一行。沒有人看見，你還是偷偷笑了。',{knowledge:7,happiness:3}),
      }};
    case 'household': return {
      title:'飯桌上那張待辦清單',
      text:'幾個人的空檔恰好對不上。如果你肯多跑一趟，家裏會鬆動很多，但原本留給自己的下午也就沒了。',
      replies:{
        go:reply('把那一趟接下來','這次多跑一程。','你回來時晚飯已替你留好。腿很痠，看見桌上那碗還熱的湯，心裏軟了下來。',{relationships:7,happiness:3,condition:-6},{hours:3}),
        split:reply('一起把事情拆開來做','可以幫一部分，也可以說明自己何時要休息。',hasSupper(s.version)?(s.annual?.personal?.ordinaryYears?.threads.divided?.supperWithCousin?'表姐阿綾又把那支藍筆推到碗旁。這回你們先問誰想坐下吃飯，才在空格裏寫名字。':'你把椅子往旁邊移，先問一直沒出聲的表姐阿綾想做哪一段。她接過藍筆，在「晚飯時到店裏取明天要用的菜」下面寫了自己的名字。「你上回回來，湯面已經結皮了。」這晚門鈴一響，是她帶匙出門。你把飯吃到碗底，替她把湯蓋好。'):'清單最後換成三個人的筆跡。你第一次不用默默把事情全扛下來。',{relationships:3,health:3,knowledge:3},
          {later:{text:'今年家裏再有事情要辦，大家直接拿出那張分工表。上一次說出口的安排留了下來。',change:{condition:4,relationships:3}}}),
      }};
    case 'rest': return {
      title:'行程表上最後一格空白',
      text:'撐過最忙的幾天，連你喜歡的事也覺得累。有人又來約那個空着的晚上。',
      replies:{
        sleep:reply('留一晚好好睡','把安靜的時間留給身體。','你在鬧鐘響起前醒來，窗外還有鳥聲。原來早上也可以沒有那種被催着走的感覺。',{health:7,condition:12,happiness:2}),
        friend:reply('改約一段短短的散步','說清楚自己只留半小時。','你們只繞了短短一圈，終於說到去年擱下的那件事。回家時既沒有太累，心事也輕了。',{relationships:6,health:3,happiness:4},{hours:1}),
      }};
    case 'promotion': return {
      title:s.annual?.personal?.promotions?'再向前一步，這回要交給誰？':'輪到你帶新人',
      text:s.annual?.personal?.promotions
        ? `在${job}，新一輪調整把更多決定交到你手上。以前帶過人，你知道加薪的另一面是下班後誰來接電話。這次怎樣分工？`
        : `在${job}做了這一段時間，上司肯把一組人交給你。薪酬會調高，出事時第一個被叫到的也會是你。`,
      replies:{
        take:reply('接下帶班的位置','加薪，並承擔帶班的壓力。','',{}),
        teach:reply('只答應教會新人','保留現有職務，把經驗傳下去。','看着新人獨立做完，你比自己做好還開心。你保住了下班的時間，也多了一個信得過的人。',{relationships:7,knowledge:4,happiness:3},
          {later:{text:'曾由你帶過的同事主動換來一段空檔。你才發覺，當初多教的幾步，有人一直記得。',change:{relationships:5,condition:4}}}),
      }};
    case 'hours': return {
      title:'手上的工作越做越多',
      text:`在${job}，棘手的事漸漸都交到你手上。今天有人問，下個月還能否多接一點。`,
      replies:{
        take:reply('爭取有津貼的帶班試任','多收入，也多一份責任。','',{}),
        cap:reply('把自己能做的時段寫清楚','守住下班時間。','對方看完你的時段表才去找第二個人。你這次準時離開，走出門口還有點不習慣。',{condition:7,health:4,happiness:3}),
      }};
    case 'layoff': return {
      title:'下個月的班表沒有你的名字',
      text:'人手縮減的通知來得很晚。你翻開行事曆，看着原本以為穩定的收入一下子空出來。',
      replies:{
        network:reply('找以前一起工作的人','把失去工作的事親口說出來。','你原本寫了很長的解釋，最後只說正在找工作。聽到對方認真問你想做甚麼，你才肯鬆一口氣。',{relationships:8,happiness:3},
          {later:{text:'失去工作時聯絡過的舊同事又來訊息，問你近況。那次說出口，換來一段留到現在的交情。',change:{relationships:4,happiness:4}}}),
        plan:reply('重新列一星期的支出','先守住生活，整理下一份申請。','你把必要支出另寫一張，又列出上份工做過的事。錢仍然緊，明天要做甚麼卻清楚了一點。',{knowledge:6,condition:3,happiness:2}),
      }};
    case 'return': return {
      title:'再把名字寫在申請表上',
      text:'前幾次問到的工作都沒下文。這次有人願意讓你先從基礎職務做起，你也可以留點時間，繼續找更合適的安排。',
      replies:{
        start:reply('接下服務業的職位','從下次結算開始按這份工作領薪。','你重新在出勤表找到自己的名字。雖然要從頭學，口袋裏終於又有了一個能靠的日子。',{happiness:8,condition:-3,relationships:3},{effect:{career:'service'}}),
        train:reply('借材料，練習面試和實務','先累積技能，暫時仍要應付生活費。','你把最不想被問到的那個問題練了三遍。還沒有新工作，但下一次你知道怎樣開口。',{knowledge:7,happiness:2},{effect:{practice:'craft'}}),
      }};
    case 'reconnect': return {
      title:'有一個名字，已經很久沒有叫過',
      text:'翻找舊東西時，你碰見一張熟悉的字條。當年甚麼都可以談的人，如今連近況也不清楚了。',
      replies:{
        call:reply('約對方找天見面','重拾聯絡，先聽聽對方的近況。','隔着很久的日子，第一句有點生硬。聽見那熟悉的笑聲，一下子又有了話題。',{relationships:8,happiness:5},{hours:1}),
        letter:reply('寫下當時最想說的話','用文字整理自己的心情。','你寫完，把那張紙摺回原處。那份當年沒能說好的心意，今天終於有了一個去處。',{knowledge:3,happiness:4,condition:3}),
      }};
    case 'older': return {
      title:'未來的週末想怎樣過',
      text:'最近有人問你，要不要帶幾個後輩一起做事。你心裏還想學別的東西，也珍惜那些不用看鐘的早晨。',
      replies:{
        guide:reply('留一點時間帶後輩','將自己的方法教給別人。','有個人做事跟年輕時的你一樣急。你忍着沒替他做完，後來他自己找到方法，還特地跑來告訴你。',{relationships:8,happiness:4,condition:-3},{hours:2}),
        walk:reply('把週末留給自己','慢慢走一條還未熟悉的路。','你原以為自己走不遠。那天分幾段走到一個新地方，還替回程選了條更喜歡的小路。',{health:6,condition:5,knowledge:3}),
      }};
  }
}

export function crossroadScene(s: State, cue: Crossroad): CrossroadScene {
  const scene=baseCrossroad(s,cue);
  const history=s.annual?.personal;
  if(!history)return scene;
  if(cue==='layoff'){
    const lines=lostShiftWords(s);
    if(lines){
      scene.text=lines.setup;
      scene.replies.network.hint='打給'+lines.name+'，問清楚甚麼時候才有準話。';
      scene.replies.plan.hint='攤開一星期的開支，看看下一趟來回要留起多少。';
      scene.replies.network.result.text=lines.call;
      scene.replies.plan.result.text=lines.plan;
      scene.replies.network.later={text:lines.laterCall,change:{relationships:4,happiness:4}};
    }
  }
  if(cue==='return'){
    const lost=history.openLoss;
    scene.title=lost?'班表空了以後，下一份工':'一張新的服務業招聘單';
    scene.text=lost?`離開${JOBS[lost.job].name}之後，你終於收到回覆。這份服務業工作可以很快上班，也可以再找更合適的時段。`:
      '招聘單列明了上班時間。這份服務業工作可以很快開工，繼續預備下一次面試也是一個選擇。';
    scene.replies.start.result.text=lost?
      `上次${JOBS[lost.job].name}的班表刪去了你的名字。今天領到新班表，你把報到時間寫在紙上，貼在鬧鐘旁邊。`:
      '你把報到時間抄好，看了一遍去工作的路線。下個月要做甚麼終於有了準，今晚反而有點睡不着。';
  }
  if(cue==='club' && history.latestSchool){
    const routes: Record<typeof history.latestSchool.kind,Reply>={
      score:reply('帶記分紙去試做活動記錄','以前留在場邊記的東西，台前以外也用得着。','你攤開那張折過的記分紙，替小組記下誰還沒試過。活動完了，最後才報名的同學特地過來多謝你。',{knowledge:5,relationships:4},{hours:2,effect:{practice:'craft'},later:{text:'社團要你再做活動記錄。這次你在表格多添一欄，記下平日沒人留意的準備工作。',change:{knowledge:3,relationships:3}}}),
      pair:reply('先和一個人試一次','用當年兩人傳球的辦法，從一次小練習開始。','你把兩把椅子排到桌邊。對面的同學說自己也怕出錯，你們才笑着把第一步試完。',{happiness:4,relationships:6},{hours:1,effect:{practice:'care'},later:{text:'上回陪你逐步試的社團同學，今天自己帶了一個新人來。你又為桌邊多拉出一把椅子。',change:{relationships:4,knowledge:3}}}),
      outside:reply('替還未找到一組的人留座','你記得被說人數已夠是甚麼滋味。','大家忙着移桌，你把一張空椅留在身旁。最後進門的人看見你的手勢，終於不用站到門外。',{relationships:7,happiness:3},{hours:1,effect:{practice:'care'},later:{text:'社團要重新分組，上次坐你旁邊的人先抬起手，拍了拍身旁那張空椅。這次輪到他留位。',change:{relationships:4,happiness:3}}}),
      lead:reply('把第一次帶隊讓給新人','在操場上學會叫人加入，這次讓別人先開口。','你扶住門，讓抱着材料的新人先介紹做法。散場前他把剩下的材料交給你，說下次一起帶。',{knowledge:5,relationships:4},{hours:1,effect:{practice:'care'}}),
      observe:reply('做一場旁聽，替大家記難處','從場邊練來的眼力，可以先用來找出誰跟不上。','所有人都在埋頭示範，你看到最後一桌落後了兩步。你把漏掉的地方記下交還給導師，他願意再示範一次。',{knowledge:6,relationships:3},{hours:1,effect:{practice:'craft'}}),
    };
    scene.replies.history=routes[history.latestSchool.kind];
  }
  if(cue==='hours' && history.promotions>0){
    scene.replies.delegate=reply('交出一項值班決定','用上次帶班學會的交接方法，把工作分出去。','你真的讓同事簽下交接欄，等他自己處理。走到門口時電話沒有響，你第一次留意到這原來也是帶班的一部分。',{knowledge:5,condition:5,relationships:3},{hours:1,effect:{practice:'care'}});
  }
  if(cue==='hours'||cue==='promotion'||cue==='reconnect'){
    const reunion=workplaceReunion(s);
    if(reunion)scene.replies.reunion=reply(reunion.label,reunion.hint,reunion.line,reunion.change,{hours:1});
  }
  if(cue==='reconnect'){
    const page=originReunion(s);
    if(page)scene.replies.originpage=reply('把那一頁帶去見面','帶上自己的手記，給舊友看看當年留下的那一頁。',page.line,{relationships:5,knowledge:2});
  }
  const extra=lossOffer(s,cue);
  if(extra)scene.replies.followloss=reply(extra.label,extra.hint,extra.line,extra.change,{hours:extra.hours});
  return scene;
}
