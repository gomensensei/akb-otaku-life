import { heavyStoriesAllowed } from './journal-editions';
import type {State} from './engine';
import type {FanPath} from './fan-path-types';
import {householdStory} from './fan-relationships';
import {pauseFanPlans} from './fan-life';

const spouse=(s:State)=>s.annual?.fanHousehold?.partner?.name??'伴侶';
const single=(s:State)=>!s.annual?.fanHousehold?.partner;
const otherPartner=(s:State)=>single(s)?undefined:'你已經和另一人約定做伴侶。';
const recurringIllness=(s:State)=>s.log.filter(l=>l.kind==='health'&&l.text.startsWith('短期不適')).length>=2;
function visitCount(s:State,mode:'chair'|'writing'){
  return s.annual?.fanHousehold?.visits?.filter(v=>v.mode===mode||v.mode==='both').length??0;
}

export const fanPathsB:FanPath[]=[
  {
    id:'F06',title:'床頭那張歌單',years:2,
    eligible:(s,age)=>heavyStoriesAllowed(s)&&age>=18&&s.date>='2005-12-08'&&!!s.annual?.fanHousehold?.married&&recurringIllness(s),
    setup:s=>spouse(s)+'又把晾衣架移到你伸手可及的地方。幾次生病以後，兩人的話題漸漸只剩下吃過飯沒有、明天誰倒垃圾。這天收音機播到 AKB48，你卻想問對方：「你聽到剛才那一下鼓聲嗎？」',
    join:'留下婚後這段反覆生病、仍想聽歌的日子',
    enter:s=>'當晚你請'+spouse(s)+'找來歌名，約定以後聽到喜歡的一首，就輪流寫在床頭的小紙上。寫第一行時你很得意：這件事終於是自己提議的。',
    onJoin:s=>{s.fan.aware=true;s.fan.active=true;if(s.fanLife&&s.fanLife.heat===null)s.fanLife.heat=20;},
    wait:'你今晚想睡，先請對方把歌名留下來。',
    waiting:s=>spouse(s)+'在床邊問今天想聽甚麼。你說先等風扇轉回來，歌單夾在兩人看到一半的書裏，沒有誰要趕進度。',
    later:s=>'有一天你整日留在床上。'+spouse(s)+'搬來一張矮凳，以為你又要加歌，你卻叫對方先坐下：「這幾年，你有沒有很想做、一直沒說的事？」這頁可以接回日常，也可以寫進生命最後的日子。',
    choices:[
      {label:'留下兩人各自想做的事，繼續往後生活',line:s=>spouse(s)+'終於說想獨自去一趟書店。你等對方回來才放歌，先聽完那段書店裏發生的小事。',effect:{relationships:4,happiness:2},after:s=>'床頭紙背面多了'+spouse(s)+'抄來的兩行書名。現在也輪到你問對方想聽甚麼。偶爾兩人爭起哪首該先播，你還挺喜歡這樣。'},
      {label:'寫下病情漸重、自然離世的結局，於下一章完結此生',line:s=>'病情漸重的這段日子，你請'+spouse(s)+'將歌單留在床頭。你問對方還記不記得那聲鼓。兩人連是哪一首都記得不一樣，爭到後來，你還是笑了。',effect:{relationships:3},after:s=>'生命最後的日子，'+spouse(s)+'仍會坐到那張矮凳上，有時播歌，有時講街上見到的小事。你在這一年因病離世。後來收起歌單時，對方留住了第一張紙，連同背面兩人商量買菜的字。'},
    ],
    onAfter:(s,index)=>{if(index===1){householdStory(s).farewellDate=s.date;s.ended=true;s.pending=null;}},
    exit:'你把歌單收入抽屜。今晚你比較想聽對方講下班路上的事。',
    returnLine:'矮凳移回床邊時，抽屜裏第一張紙仍保留着兩個人的字跡。',
  },
  {
    id:'F07',title:'輪椅旁邊的位置',years:1,
    eligible:(s,age)=>heavyStoriesAllowed(s)&&age>=12&&s.health.supportNeeds&&s.fan.active,
    setup:()=> '一次談到未來，連你自己也說不準還有多少身體容許出門的日子。有人替你把「去握手會」劃掉，你按住那枝筆。你可以為這一段人生選擇以輪椅出門，自己決定哪些路值得試。',
    join:'試着為自己的輪椅行程做安排',enter:'你把紙攤開，決定先問無障礙入口、沿途哪裏可休息。同行的人伸手想推，你說：「等我開口先。」對方於是走到旁邊，和你一行一行看。',
    onJoin:s=>{householdStory(s).mobility='chair';},
    wait:'這回先休息，把想問的事情記下。',
    waiting:'紙上一直空着「什麼時候想回家」這格。同行的人起初想代填，後來懂得把筆遞回給你。',
    later:s=>visitCount(s,'chair')?'坐輪椅到過握手會之後，你發現記得最清楚的，竟是散場時能自己說「我想再坐一會」。同行的人拿出那張路線紙，問你下次想怎樣安排。':'目前還沒有一場以輪椅成行的握手會。桌上那張路線紙改過幾次，你要決定是繼續等待合適的場次，還是把本來預備出門的一晚用在家裏。',
    choices:[
      {label:'保留出門計劃，每一次重新決定',line:'你摺起路線紙，特意留下返程那一角。以後有合用的券和場次，再看當天體力、交通和假期。',effect:{knowledge:3,condition:1},after:s=>visitCount(s,'chair')>1?'第二次把輪椅轉向集合處時，你先停在自己想休息的位置。同行的人也停下了。這回你不用解釋。':visitCount(s,'chair')===1?'你把那次確實用過的路線紙留下來，背面畫上自己想多休息一會的地方。下一回仍由你決定。':'路線紙仍夾在手帳裏。你沒有把未發生的握手寫成回憶，倒把每一程哪裏能停下休息記熟了。'},
      {label:'暫停外出，把相聚的一晚移到家裏',line:'你開口說今晚想在家。朋友抱着一袋點心來，由你揀歌，也由你決定甚麼時候散。',effect:{health:2,relationships:3},after:'朋友後來會先問「想我來坐，還是想靜一晚？」你可以只回一句「坐」，也可以答「下次」。兩個字都有人明白。'},
    ],
    onChoice:(s,i)=>{if(i===1)householdStory(s).mobility='home';},
    onExit:s=>{householdStory(s).mobility='home';},onReturn:s=>{householdStory(s).mobility='chair';},
    exit:'這一輪遠行先擱下。你把要休息的時間告訴同行的人，沒有人替你訂票。',returnLine:'你再次展開路線紙，先找這次想在哪裏停低，再看有沒有合適的場次。',
  },
  {
    id:'F08',title:'白色畫簿上那一行字',years:1,
    eligible:(s,age)=>heavyStoriesAllowed(s)&&age>=9&&s.fan.active,
    setup:()=> '你可以選擇一段以聽障粉絲身分生活的經歷。幾個人同時說話時，你常常追不上嘴形。今天你在文具店翻開一本白色畫簿，試着用別人看得清楚的大小，寫下想傳達的一句話。',
    join:'用白色畫簿留下自己想說的話',enter:'第一頁寫得歪歪的，最後一個字幾乎跌出紙邊。你照樣留下來。在家試給朋友看時，對方伸手想替你念，你搖頭，把簿直接轉過去。',
    onJoin:s=>{householdStory(s).hearing='book';},wait:'你將畫簿的大小記下，等自己想寫的那天再來。',
    waiting:'朋友在看片時把字幕打開。他問那行字有沒有擋住舞步，你示意往下移一點，兩人才一起從頭看。',
    later:s=>visitCount(s,'writing')?'你翻回到過握手會用的那一頁，指尖摸到當天筆尖壓出的凹痕。下次要留下完整的一句，還是預先做一張方便溝通的小卡？':'你一頁頁試寫。場次、合用的券和交通還要另外安排；這一晚你先想清楚，希望別人怎樣同你說話。',
    choices:[
      {label:'繼續用畫簿，留白給當天才想到的一句',line:'你在下一頁只寫了開頭，把白色的地方留給將來面對的人。朋友忍住沒有替你想結尾。',effect:{happiness:3,knowledge:1},after:s=>visitCount(s,'writing')?'拿起那本用過的白色畫簿，你還記得把字轉出去的一刻，自己捨不得先放開那一頁。':'那格空白仍在。你後來用相同大小的字寫給朋友看，對方第一次等到你寫完才回應。'},
      {label:'做一張溝通卡，請對方直接寫給我看',line:'卡上只有「請讓我看清楚你的臉；也可以寫下來」。朋友把筆放回你手裏，你們用卡試完一次才收好。',effect:{knowledge:3,relationships:2},after:'後來有人望向身旁的人，想代你問。你把小卡轉向自己，再遞出一枝筆；這次你們直接對答。'},
    ],
    onChoice:(s,i)=>{householdStory(s).hearing=i===0?'book':'card';},
    onExit:s=>{householdStory(s).hearing='quiet';},onReturn:s=>{householdStory(s).hearing='book';},
    exit:'這陣子你只想安靜看有字幕的片。畫簿放回自己伸手拿得到的地方。',returnLine:'朋友將白色畫簿遞回給你。翻過那張寫歪的第一頁，你自己揀了下一句。',
  },
  {
    id:'F09',title:'散隊以後要不要一起吃飯',years:2,
    eligible:(s,age)=>age>=23&&s.fan.active&&single(s)&&!s.annual?.fanHousehold?.contact,
    setup:()=> '應援小組收工，大家把寫有聯絡方式的名單放回信封。你一個人過了好幾年，竟有點捨不得散隊。小岑蹲在地上收膠紙，問有沒有人願意下星期再來幫忙。',
    join:'留下來，一起把最後一張海報貼好',enter:'小岑拿着海報，你退後幾步看直不直。貼歪了，你們一起笑出聲。回家路上你想起的，是對方指頭黏着膠紙，還在認真數拍子。',
    onJoin:s=>{const h=householdStory(s);h.contact='club';h.club='introduced';},wait:'你替大家清走碎紙，今晚先自行回家。',
    waiting:'小岑學會在你戴着手套時把膠紙角摺起來。你也學會散隊前先問一句，對方當晚想不想有人同行。',
    later:()=> '小岑在散隊後主動說：「我想跟你兩個人吃飯，你有興趣嗎？」旁邊也有人把只供活動聯絡的名單託付給你。你想和人親近，接下來的一步會令人有很不同的感受。',
    choices:[
      {label:'接受小岑私下的邀請，問對方是否願意交往',blocked:otherPartner,line:'你只答應這一個邀請。吃飯時是小岑先開口說想再約，第二次是你問能不能試着交往。兩人都說好。',effect:{relationships:6,happiness:4},after:'和小岑爭過第一次架以後，是你們把海報貼歪那件小事打破了僵局。這回小岑直接問你想怎樣相處，也等你把話說完。'},
      {label:'用活動名單私下逐一邀約女組員',line:'幾個組員收到原本沒有同意的私訊。有人當面請你停止，有人選擇不再回覆。小岑請你交回名單，今晚由別人聯絡參加者。',effect:{relationships:-7,condition:-2},after:s=>s.annual?.fanHousehold?.club==='repaired'?'你現在幫忙貼海報時，只拿海報和膠紙。以前收到私訊的人仍有權決定要不要同你說話。':s.annual?.fanHousehold?.club==='left'?'還識別證那天，信封口已黏好。你走的時候把它留在桌上，組員繼續用自己的方式聯絡。':'下一次活動名單送到時，小岑當着你的面將信封交給另一人。能不能再一起做事，要從尊重別人說「停」開始。'},
    ],
    onChoice:(s,i)=>{const h=householdStory(s);if(i===0)h.partner={name:'小岑',since:s.date,apart:false};else h.club='boundary';},
    onExit:s=>{const h=householdStory(s);if(h.contact==='club')delete h.contact;},
    rejoinBlocked:s=>otherPartner(s)??(s.annual?.fanHousehold?.contact==='correspondent'?'另一段約定仍在進行，先跟對方談妥。':undefined),
    onReturn:s=>{householdStory(s).contact='club';},
    exit:'你跟小岑說先不參與私下聚會，下次再見仍可以一起貼海報。',returnLine:'回到小組時，你認出小岑摺膠紙角的手勢。兩人先把手上的一張海報貼完。',
  },
  {
    id:'F14',title:'日曆上誰的晚上',years:1,
    eligible:(s,age)=>age>=18&&s.fan.active&&!!s.annual?.fanHousehold?.married&&!!s.annual?.fanHousehold?.child,
    setup:s=>'孩子比你們原先計劃的早來。'+spouse(s)+'一手拍着孩子，一手翻開日曆：「你寫低了出碟的日子，我幾時可以出門？」你才發現，上星期讓對方食一頓熱飯的承諾仍未做到。',
    join:'今晚接手照顧，聽對方說哪一晚最累',enter:s=>'孩子好不容易睡着。你本以為'+spouse(s)+'會叫你把碟全部收起來，對方卻指着另一格：「那一晚，我連洗頭的時間也沒有。」',
    wait:'今晚你先接手哄睡，約好下次有精神時再談。',
    waiting:s=>'你又看見'+spouse(s)+'用一隻手吃麵。這次你把孩子接過來，等對方吃完最後一口才翻日曆。',
    later:s=>spouse(s)+'說：「你出門時，我想知道幾時輪到我。」日曆上還空着幾個晚上。孩子半夜醒來時，你們也要知道輪到誰起身。',
    choices:[
      {label:'兩個人輪流外出，也輪流接手夜裏的照顧',line:s=>'你讓'+spouse(s)+'先圈自己的晚上，才圈下你想留給推し活的一格。那天有人傳來新場次，你先對照家裏那張日曆。',effect:{relationships:5,condition:-1},after:s=>spouse(s)+'第一次照約出門時，你和孩子把同一首歌播了三次才哄睡。到你出門那晚，門邊也有一張寫着「不用趕」的紙。'},
      {label:'暫停追星和已約的場次，這段時間留在家裏',line:'你收起本來要帶出門的袋，將未出發的預約一併放下。孩子終於睡着時，群組已經聊完一輪，你默默把電話翻過來。',effect:{health:2,relationships:4,happiness:-2},after:s=>s.fan.active?'你重新聽歌以後，袋底還有那張育兒日曆。每次要出門，你都先問對方今晚想怎樣過。':'後來朋友發現座位旁少了一個熟悉的人。你傳回在家泡好的兩杯茶，那晚伴侶終於喝到熱的一杯。'},
    ],
    onChoice:(s,i)=>{householdStory(s).evenings=i===0?'rotating':'at-home';if(i===1)pauseFanPlans(s);},
    exit:'你把要討論的日子圈在日曆上。今晚先洗好兩個人的杯，別讓另一個人再執手尾。',returnLine:'冰箱上那張圈過的日曆還在。你們都記得，是誰上一次吃了一碗涼掉的麵。',
  },
  {
    id:'F15',title:'信裏那隻畫歪的煎蛋',years:1,
    eligible:(s,age)=>age>=18&&s.fan.active&&s.residence.country!=='JP'&&single(s)&&!s.annual?.fanHousehold?.contact,
    setup:()=> '住在日本的女飯小夕從公開討論區來信，說你留意到的那一小段和音，她也倒帶聽過。幾封信之後，話題從唱片換到兩人的晚飯。她先問你願不願意繼續私下通信。',
    join:'答應通信，交換一封寫自己的信',enter:'小夕沒有催你回覆。你收工後才寫下飯盒裏有甚麼，她隔天寄來一張畫歪了的煎蛋。你發現自己開始等她畫的東西。',
    onJoin:s=>{householdStory(s).contact='correspondent';},wait:'你先留在公開討論區，有合適話題才回覆。',
    waiting:'小夕信裏那隻煎蛋換成了一碗涼麵。她說那天加班，你也試過那樣。見面以前，兩個人已經聽過對方好些說了一半的晚飯故事。',
    later:s=>'小夕問你們是否有機會成為伴侶。你排過休假，也算過基本生活費和來回旅費。'+(s.savings-s.livingCost<52?'剔除生活費後，目前連一趟往返也負擔不起。':s.job&&s.leave<3?'手頭能負擔一程，但這一輪的假不夠。':'即使能安排一次探訪，長期住在哪裏、各自的工作怎麼辦，仍未談妥。')+'她希望你先說實話。',
    choices:[
      {label:'兩人同意先遠距交往，探訪另做打算',blocked:otherPartner,line:'你說現在能承諾的是認真交往，未能承諾搬過去。小夕也說想保留自己的工作。你們先約好，下次忙得寫不出一封長信，就畫一碗飯。',effect:{relationships:5,happiness:3},after:s=>s.annual?.fanHousehold?.visitDate?'一起吃過飯之後，你們仍要各自上班。那張真的放過兩副筷子的桌子，從此成了信裏只有兩人懂得的一句話。':'兩封信隔得很久時，你總會想起小夕那張煎蛋。住在哪裏仍待商量；但兩人已能開口說哪一段等待最難過。'},
      {label:'及早說清楚，結束曖昧並尊重對方想要的距離',line:'你沒有說「遲些一定搬來」。小夕沉默了一會，說她想要的是能一起吃平日晚飯的人。兩人同意把私人通信停在這裏。',effect:{happiness:-2,condition:3,relationships:1},after:'很久以後你又煎壞一隻蛋。你沒有拍照寄走，只在盛飯時想起，那時你們仍願意把各自能給的生活說清楚。'},
    ],
    onChoice:(s,i)=>{const h=householdStory(s);if(i===0){h.partner={name:'小夕',since:s.date,apart:true};h.border='requested';}else{h.border='respected';delete h.contact;}},
    onExit:s=>{const h=householdStory(s);if(h.contact==='correspondent')delete h.contact;},
    rejoinBlocked:s=>otherPartner(s)??(s.annual?.fanHousehold?.contact==='club'?'另一段約定仍在進行，先跟對方談妥。':undefined),
    onReturn:s=>{householdStory(s).contact='correspondent';},
    exit:'你告訴小夕這陣子只能偶爾在公開討論區見面。她把回郵地址收了起來。',returnLine:'再次來信前，你先問小夕還願不願意通信。她寄回一隻畫得歪斜的煎蛋。',
  },
];
