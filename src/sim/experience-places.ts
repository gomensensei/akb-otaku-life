import { age, monthsBetween, type State } from './engine';
import { experiencePerson, type ExperienceMemory, type ExperienceOffer, type ExperiencePerson } from './experience-types';

const family:ExperiencePerson={id:'family',name:'家人'};

function library(s:State, actor:ExperiencePerson):ExperienceOffer {
  const name=actor.name;
  const rural=s.residence.urbanicity==='rural';
  const object=rural?'一冊鳥類圖鑑':'一本老街照片集';
  const detail=rural?'那隻鳥張開的尾巴':'街角那扇半圓的窗';
  return {
    id:'library-corner',title:'合上書以後還認得嗎',place:'圖書館窗邊',item:'一張雙面書籤',actor,
    text:`圖書館窗邊剩下兩個位。你和${name}同翻${object}，最想多看一眼的是${detail}。回去前，你手上還有一張兩面都是白色的書籤。`,
    options:[
      {label:'合上書，憑記憶畫出輪廓',approach:'keep',habit:'先認輪廓，再找名字',hours:1,change:{knowledge:3,happiness:2},
       text:`你把書合上，畫了又擦。再翻開時才看出自己漏了哪裏。${name}問要不要改，你把第一個樣子也留下了。`,
       echo:`別人未講出名字，你已憑書籤上的歪線認出${detail}。${name}記得你擦過好幾遍，最後卻捨不得擦走的那一筆。`},
      {label:'交換書籤兩面，各留一句線索',approach:'entrust',habit:'替下一個人留一句線索',hours:0.5,bond:2,change:{relationships:3,knowledge:1},
       text:`你形容${detail}，把書籤翻面交給${name}。「這句早就把答案說出來了。」你遮起一個詞，兩人才肯把書合上。`,
       echo:`你和${name}把書籤反轉，單看對方當時留下的半句。你故意遮住的那個詞，對方到現在還猜另一個。兩種答案你都捨不得刪。`}
    ]
  };
}

function afterMove(s:State, actor:ExperiencePerson):ExperienceOffer {
  const mark=s.residence.urbanicity==='urban'?'捲閘上顏色剝落的一角':'路旁一棵樹分出的兩枝椏';
  return {
    id:'wrong-turn',title:'有人先喊了你的名字',place:'搬家後的街口',item:'一張背面空白的收據',actor,
    text:`搬家以後，有一段路你只在去程走得順。這次回程又早轉了一個彎，${actor.name}從另一頭喊你。你摸到口袋裏有張收據，背面還可以畫。`,
    options:[
      {label:'用兩副眼睛認同一個轉角',approach:'ask',habit:'先問對方認得哪一處',hours:0.5,bond:2,change:{knowledge:2,relationships:3},
       text:`你畫了${mark}，${actor.name}卻把轉角畫在背向街口的位置。你把收據轉了半圈，才看懂對方平日從哪一頭來。`,
       echo:`後來你給${actor.name}指路，說到那個轉角便把收據轉給對方看。原來同一個地方，兩個人可以從不同方向認得。`},
      {label:'自己從另一頭走一次回來',approach:'adapt',habit:'換個方向重新認路',hours:1,change:{condition:-1,knowledge:4,happiness:2},
       text:`${actor.name}在原地等。你折返一小段，再走近${mark}。這次你先看見它，才聽見自己的名字。手上的收據可以留白了。`,
       echo:`經過${mark}時，你想起自己折返過的那小段路，再沒有急着從口袋摸紙。當初有人肯留在街口等的那份安心，你也記得。`}
    ]
  };
}

function breakfast(s:State, actor:ExperiencePerson):ExperienceOffer {
  const short=s.workplace?.notice==='short' && !s.workplace.advance;
  return {
    id:'split-breakfast',title:'早餐攤開檔那一刻',place:'清早的早餐攤',item:'一張沾着豆漿漬的輪班表',actor,
    text:`你和${actor.name}想一起吃頓飯，卡住的總是那句「幾點？」。${short?'你的班表常常到很遲才定，答得太早，對方反而要白等。':'你把輪班表攤開，空格常在別人還未起床的時候。'}這天早餐攤開檔，你們恰好同時經過。`,
    options:[
      {label:'買兩份早餐，在下個班前坐一會',approach:'keep',habit:'把相處放進兩班之間',hours:1,cost:0.5,bond:2,change:{relationships:4,happiness:2,condition:-2},
       text:`你買了兩份早餐，把輪班表壓在碗底。${actor.name}才講到一半，你已得起身。這回你知道下次要從哪一句接起。`,
       echo:`輪班表那圈豆漿漬已乾了。再有清晨能坐下，${actor.name}竟從上次沒說完的半句講起。你把碗移開，今次聽到了結尾。`},
      {label:'約一個散步碰頭的暗號',approach:'adapt',habit:'有空才出現，讓對方不用等',hours:0.5,bond:1,change:{knowledge:2,relationships:2,condition:1},
       text:`你們沿着回程走一小段，約好只有人在攤前揮手才停下。${actor.name}先試了一次，揮得很誇張，你隔着蒸氣也看得清。`,
       echo:`有天你下班只想回家，看見${actor.name}遠遠點頭，手仍插在袋裏。那個約定除了讓你們碰頭，也讓你偶爾累得不想說話時可以安心經過。`}
    ]
  };
}

function repair(s:State, actor:ExperiencePerson):ExperienceOffer {
  const tight=s.income<s.livingCost || s.debt>0;
  return {
    id:'bag-seam',title:'袋底露出一截白線',place:'家裏的飯桌',item:'一個開了線的布袋',actor,
    text:`你從布袋底下接住一個差點跌出去的橙。${actor.name}替你把東西倒在飯桌上，看見袋邊還留了半寸布。${tight?'本來已在算換新袋要花多少，現在你反倒想知道舊袋還能帶你走多遠。':'你沿着那道縫摸了一圈，只有那一小段鬆了，布身摸起來還結實。'}`,
    options:[
      {label:'用布帶托住袋底，縫一對新提手',approach:'adapt',habit:'把舊物改成更合手的樣子',hours:1.5,cost:0.18,change:{knowledge:3,condition:-1,happiness:3},
       text:`你請${actor.name}把新布帶從袋底繞上來，自己縫好鬆口和兩邊提手。重新裝橙時你用手托了托，這回才敢完全把手放開。`,
       echo:`那個布袋從人堆裏遞回來，你只摸一摸新布帶便知道是自己的。你給${actor.name}看，布帶邊已被你的指頭磨得很軟。`},
      {label:'用現成的線補好，留一個摸得到的結',approach:'keep',habit:'用指尖辨認自己留下的記號',hours:1,bond:2,change:{knowledge:2,relationships:3},
       text:`${actor.name}按住袋角，你用家裏剩下的線把鬆口縫合。最後留在袋邊的小結有點粗糙，兩個人閉上眼也能摸到。`,
       echo:`有一回幾個布袋擱在一起，你摸到袋邊那個粗結便拿對了。${actor.name}笑說當日還嫌縫得不夠齊整，原來這一點最有用。`}
    ]
  };
}

function careBasket(s:State,history:readonly ExperienceMemory[]):ExperienceOffer {
  const shift=history.find(m=>m.id==='split-breakfast');
  const day=s.job && s.employment?.arrangement!=='leave'?'當值前':'出門前';
  const breakfastMemory=shift?.habit==='把相處放進兩班之間'?'你想起那次趁兩班之間和'+shift.actor.name+'吃早餐。站在這裏，竟也有一小段可以慢慢揀的時間。'
    :shift?.habit==='有空才出現，讓對方不用等'?'你想起跟'+shift.actor.name+'約過的暗號。那次容許對方有空才停，今天家人似乎也在等你自己開口。':'';
  return {
    id:'care-basket',title:'籃底還有誰想買的東西',place:'買餸途中的街市',item:'一個買餸籃',actor:family,
    text:`${day}，你提着買餸籃，跟家人走到街市。這陣子常常趕着替大家辦妥事情，今日家人卻在一檔菜前停下，問你：「你自己想吃甚麼？」${breakfastMemory}`,
    options:[
      {label:'留一個空位，揀一樣自己想吃的',approach:'ask',habit:'照顧人時也講自己的喜好',hours:0.5,cost:0.25,change:{happiness:4,relationships:2},
       text:'你指着一小把青菜，問今晚可不可以留給你揀做法。家人把它放在籃面，回家先把砧板推到你面前。',
       echo:'後來家人拿着買餸籃出門，行到門口又回頭問你想點煮那把菜。你原本只是想多買一樣東西，竟替自己留住了決定晚飯的一晚。'},
      {label:'交換挽籃，讓家人揀回程',approach:'entrust',habit:'走一段由被照顧的人選的路',hours:1,bond:2,change:{condition:2,relationships:3,knowledge:1},
       text:'你把最輕那邊的挽手遞過去，說今日不必趕。家人帶你走了另一條回程，中途停一停，才告訴你剛才在菜檔其實想多站一會。',
       echo:'又到那個街口，家人沒問你要走哪邊，自己先轉了彎。你跟在旁邊，忽然記起這條慢一點的回程是誰揀的。'}
    ]
  };
}

function distance(s:State,actor:ExperiencePerson):ExperienceOffer|null {
  const partner=s.annual?.fanHousehold?.partner;
  const missed=s.fanLife?.recall.filter(r=>r.kind==='miss' && !!r.letter).at(-1);
  if(!partner?.apart && !missed?.letter)return null;
  const person=partner?.apart?{id:'partner',name:partner.name}:actor;
  const reason=partner?.apart?`你跟${person.name}住在兩地，傾過那麼多次交通和能見面的日子，對方卻從未聽過你每晚回家的街聲。`
    :`你沒去成${missed!.letter!.place}的活動，那張留着的紙上都是早已過去的出發時間。${person.name}問，那天你留下來的地方是甚麼樣子？`;
  return {
    id:'faraway-sounds',title:'信封裏有沒有聲音',place:'傍晚的窗邊',item:'一封寫街聲的信',actor:person,transferable:false,
    text:reason+'窗外有一下短促的吆喝，過了半晌又響一次。你忽然想試試把它放進一封信。',
    options:[
      {label:'只寫聽到的節奏，請對方猜',approach:'ask',habit:'留一個可以猜錯的位置',hours:0.5,bond:2,change:{knowledge:2,relationships:3},
       text:`你在紙上敲了兩下，照着停頓留下空白。${person.name}讀到那裏以為是車鈴。你原本想立即揭曉，後來更想聽對方講為甚麼。`,
       echo:`你和${person.name}又講起那封信，對方還堅持像車鈴。如今你走過窗邊聽見吆喝，竟連對方想像的那一下也聽得見。`},
      {label:'請對方也寄一小段傍晚回來',approach:'entrust',habit:'替遠處的人留半封信',hours:1,cost:partner?.apart?0.06:0,bond:1,change:{happiness:3,relationships:2},
       text:`你寫下吆喝從遠而近，又留半張紙給${person.name}。信回來時，下面只有一行，說是風吹門縫時那聲很輕的哨音。你把兩段一起讀出聲。`,
       echo:`那半封回信仍夾在窗邊。以前你只會告訴${person.name}錯過了甚麼，現在聽見風吹過門縫，也會想起對方替你補上的那行字。`}
    ]
  };
}

function firstVisitor(before:ExperienceMemory,actor:ExperiencePerson):ExperienceOffer {
  const name=actor.name, drew=before.approach==='keep';
  return {
    id:'first-visitor',title:'門口來了初次到訪的人',place:'圖書館入口',item:before.item,actor,
    text:`你陪${name}在圖書館入口等雨停。有人第一次來，問想找的書在哪一邊。你摸到當年和${before.actor.name}用過的書籤。${drew?'那筆歪掉的輪廓還在。':'兩面的線索還各自在等人猜。'}你會怎樣帶一個初來的人走這一段？`,
    options:drew?[
      {label:'沿着看到的形狀示範走法',approach:'show',habit:'用沿路看得見的東西指路',hours:0.5,change:{knowledge:3,relationships:2},
       text:'你沒有背出書架編號，只沿着高窗和矮櫃帶路。對方回來時能自己順着原路找到門口，你才鬆開捏着書籤的手。',
       echo:`在${name}面前，你第一次用書籤上留下的歪線帶人認路。後來有人問方向，你會先轉過身，看看對方從門口實際看得到甚麼。`},
      {label:'借書籤給對方，請他畫回來的路',approach:'entrust',habit:'把地圖的另一面交給初來的人',hours:1,change:{relationships:4,knowledge:1},
       text:'你把畫過的一面翻下，讓對方在仍有空位的邊沿加一個記號。他回來時畫的是地板上的光斑，你從來沒有低頭望過那裏。',
       echo:`書籤上有了你的歪線和別人添的光斑。${name}指着新添的一筆，你說那位第一次進門的人也替你認了一次路。`}
    ]:[
      {label:'像當年一樣，給一條可以猜的線索',approach:'ask',habit:'先讓初來的人自己認出目的地',hours:0.5,change:{knowledge:2,relationships:3},
       text:'你給了一條短線索，對方走了幾步卻回頭說想知道確實方向。你才發覺自己當年覺得好玩的猜謎，今天未必人人都有心情玩，便陪他走到書架。',
       echo:`後來${name}又說起那張雙面書籤，你想起的卻是有人敢回頭說不想猜。再帶人找東西，你會先問一句想自己找還是一起去。`},
      {label:'今次直接陪行，把找書留給對方',approach:'adapt',habit:'把猜線索的樂趣留待對方想試的時候',hours:1,change:{happiness:2,relationships:3},
       text:'你把書籤插回袋裏，陪對方走到書架前便停下。對方抽出一本，才轉身告訴你真正想找的是哪一頁，兩個人終於有了可以慢慢猜的話題。',
       echo:`當年你跟${before.actor.name}用線索猜書，如今你也記得把書籤收起的那一次。有人肯講想找哪一頁，是因為走到書架之前你一直沒有考他。`}
    ]
  };
}

function carriedAgain(before:ExperienceMemory,actor:ExperiencePerson,fan:boolean):ExperienceOffer {
  const handle=before.approach==='adapt';
  const place=fan?'飯友聚會散場的門口':'街市出口';
  const load=fan?'幾本節目冊':'幾個用紙裹好的梨';
  return {
    id:'carried-again',title:'今日輪到誰挽袋',place,item:before.item,actor,
    text:`在${place}，${actor.name}雙手拿着${load}。你帶着那天和${before.actor.name}補過的布袋，${handle?'新布帶剛好從外衣下面露出來。':'袋邊那個粗結碰到手背。'}當初你只想讓它繼續盛得住東西，今天又想怎樣用它？`,
    options:[
      {label:handle?'把軟帶調到對方慣用的長度':'請對方閉上眼摸認袋邊的結',approach:handle?'adapt':'show',habit:handle?'把合用的東西調到別人手上也舒服':'把自己的觸感記號教給別人',hours:0.5,bond:2,change:{knowledge:2,relationships:3},
       text:handle?`你把布帶摺短一截，讓${actor.name}親手試過才放入東西。看見對方不用再縮高肩膀，你才發覺「好挽」原來人人都不同。`
         :`你輕輕把袋轉過去。${actor.name}閉眼摸了兩次才碰到那個結，睜開眼就把它放在手心，笑說這樣待會也認得。`,
       echo:handle?`再見到那個布袋，你會想起${actor.name}放鬆了的肩膀。下次借東西給人，你先讓對方握一握，才算交到手。`
         :`幾個袋擺在一處，${actor.name}一摸便把你的拿回來。那個留給自己認的粗結，現在有人也知道是甚麼意思。`},
      {label:'把布袋留給對方，自己空手回去',approach:'entrust',habit:'把修好的舊物送去另一個人的生活',hours:0.5,bond:3,change:{relationships:4,happiness:1},
       text:`你陪${actor.name}裝好東西，手已伸出去要接回來，最後改為揮手。對方問哪天還，你說：「下次見面，講講你拿它裝過甚麼就好。」`,
       echo:`再碰見${actor.name}，你果然先問起那個袋。它已裝過一份要送人的早餐。你想不到比把它留在自己家更好的下一程。`}
    ]
  };
}

export function placeExperiences(s:State,history:readonly ExperienceMemory[]):ExperienceOffer[] {
  if(!s.annual || s.ended)return [];
  const years=age(s),actor=experiencePerson(s),offers:ExperienceOffer[]=[];
  if(years>=7 && years<=16)offers.push(library(s,actor));
  if(years>=12 && (s.rng.counters['life.move']??0)>0)offers.push(afterMove(s,actor));
  if(s.job && s.workplace && ['rotating','seasonal'].includes(s.workplace.schedule) && s.employment?.arrangement!=='leave')
    offers.push(breakfast(s,actor));
  const tight=s.livingCost>0 && (s.savings<s.livingCost*3 || s.debt>0);
  if(years>=14 && (s.skills.craft>=6 || tight))offers.push(repair(s,actor));
  if(years>=12 && (s.household?.careLoad??s.origin.family.careLoad)>=4)offers.push(careBasket(s,history));
  if(years>=12){
    const distant=distance(s,actor);
    if(distant)offers.push(distant);
  }
  const mature=(id:string)=>history.find(m=>m.id===id && monthsBetween(m.date,s.date)>=12);
  const bookmark=mature('library-corner'),bag=mature('bag-seam');
  if(bookmark && ['先認輪廓，再找名字','替下一個人留一句線索'].includes(bookmark.habit) && years>=14)offers.push(firstVisitor(bookmark,actor));
  if(bag && ['把舊物改成更合手的樣子','用指尖辨認自己留下的記號'].includes(bag.habit))offers.push(carriedAgain(bag,actor,s.fan.active && s.friends.some(f=>f.available)));
  return offers;
}
