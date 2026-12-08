import {age, monthsBetween, type State} from './engine';
import {lifeVitals} from './annual-life';
import {fanHeat} from './fan-life';
import {fictionalName, serviceYears} from './generation-life';
import {akbMember} from '../world/akb-members-v52';
import {hasRegions} from './journal-editions';
import {experiencePerson, type Approach, type ExperienceMemory, type ExperienceOffer, type ExperienceOption} from './experience-types';

type Context={s:State; years:number; health:number; mood:number; energy:number; heat:number; working:boolean; margin:number; copies:number; far:boolean; tenure:number};
type Action=[label:string, result:string, echo:string, approach:Approach, change:ExperienceOption['change'], hours:number, cost?:number, pay?:number, heat?:number];
type Page={id:string; when:(c:Context)=>boolean; title:string; place:string; item:string; scene:string; options:[Action,Action]};
function province(s:State,low:number,high:number):boolean {
  const n=Number(s.residence.prefecture?.slice(3));
  return s.residence.country==='JP' && n>=low && n<=high;
}
const winter=(s:State)=>[12,1,2].includes(Number(s.date.slice(5,7)));
const pages:Page[] = [
  {id:'snow-map', when:c=>province(c.s,1,7) && c.years>=10 && winter(c.s), title:'鞋印去到路口便不見了', place:'{街}的路口', item:'一張給雪弄濕的街圖',
   scene:'雪剛蓋過昨晚的鞋印。你跟@各自認得回家的路，今天第一個看見的路標卻不同。', options:[
    ["走一趟短路，在街圖加上避風處","@等你畫完才翻過街圖，把你站着畫圖時沒看見的轉角也補上。","@還記得街圖上那塊水漬。每次說起雪天相約，先問哪裏可以站着等。","show",{"knowledge":4,"health":1},1],
    ["在屋內等，約好雪停後才一起走","你把濕圖攤開晾。@聽見你說今天不急着出去，終於把一直穿着的外套脫下來。","那張街圖後來乾了，紙邊翹起來，你還記得兩人那天為甚麼沒有出門。","pause",{"condition":4,"relationships":2},0.5]
   ]},
  {id:'platform', when:c=>province(c.s,8,14) && c.years>=12, title:'散開的人群擋住了出口', place:'站外街口', item:'一張寫錯出口的便條',
   scene:'@站在另一個出口。有人經過時，你才看清便條上的方向，是你平日慣走的那一邊。', options:[
    ["先回頭找對方，一起重寫便條","你在兩人的便條各畫了一個箭嘴，這才發現同一個出口要從兩個方向去指。","@後來約第一次來的人，仍會問對方是從哪個方向到。","ask",{"relationships":3,"knowledge":3},1],
    ["留在出口，描述一件不會走動的東西","你等到行人散開，才找到一面有缺角的牆。@跟着描述過來，一眼就找到了你。","人多的地方最先看見甚麼，@後來也學你先找固定的東西。","adapt",{"knowledge":4,"condition":1},0.5]
   ]},
  {id:'rain-wrap', when:c=>province(c.s,15,20) && c.health<75, title:'雨從布袋一角滲進來', place:'回家路上的屋簷', item:'一條包乾衣服的方巾',
   scene:'一陣雨把你和@困在屋簷下。你覺得有點冷，布袋裏的乾衣只夠一個人換。', options:[
    ["先換乾衣，請對方替你拿袋","你以前總說不用，這次把袋遞了出去。@等你整理好，才把包住乾衣的方巾還給你。","後來你見@淋濕，遞出的也是同一條摺得方正的巾。","entrust",{"health":4,"relationships":2},0.5],
    ["借地方坐一會，一起等雨收細","兩人坐下來把布袋墊高。@指着一排雨點落空的位置，讓你看見雨勢已經變小了。","那條方巾包住的是沒換上的乾衣，你們卻因此記得坐着等雨的聲音。","pause",{"condition":4,"happiness":2},0.5]
   ]},
  {id:'closing-bell', when:c=>province(c.s,21,30) && c.working, title:'店舖關門前最後一張單', place:'商店門前', item:'一張待領紙',
   scene:'輪到你收工，剛好也快到約定的取件時間。@特意留下，問你是否趕得上。', options:[
    ["請對方代領，明天自己走去道謝","你把待領紙交出去，明早親自把東西接回來。@笑你把道謝說得像交更一樣認真。","@此後接到你的代辦紙，知道第二天一定會親耳聽見一句多謝。","entrust",{"condition":3,"relationships":3},0.5],
    ["改約下一天，今晚各自準時收工","你先請店家重新寫下領取時間，@也終於可以離開。這晚誰都沒有替誰多等。","那張紙上改過的時間，後來提醒了你工作以外也可以重新約定。","adapt",{"health":2,"knowledge":3},0.5]
   ]},
  {id:'parcel-card', when:c=>province(c.s,31,39) && c.heat>=15, title:'紙箱底藏着另一行字', place:'{街}的桌旁', item:'一張寄件卡',
   scene:'@正在封一包要寄給遠方同好的小物。你在最底下看見一張卡，還有空位能寫上自己那一行。', options:[
    ["把自己喜歡的那一段也寫進去","你只寫了一句。@替你把它放在拆箱時一定看得見的位置，兩人都開始期待回音。","日後@一說起那包小物，你就想起那句原先差點壓到箱底的話。","keep",{"happiness":3,"relationships":3},1,1,0,2],
    ["留下回郵位置，讓收到的人自己選怎樣回","你聽@講完，才把本來寫滿的格子擦空。對方要畫一幅畫也夠位置。","後來你寄東西給人，總會給收件的人留一小塊空白。","ask",{"knowledge":3,"relationships":2},0.5]
   ]},
  {id:'fare-sheet', when:c=>province(c.s,40,46) && c.heat>=20, title:'車費寫滿紙的一面', place:'家中桌旁', item:'一張來回車費草稿',
   scene:'你想去遠方看一次{推}的演出。@翻過你的草稿，才發現背面連散場後怎樣回家都未寫。', options:[
    ["補上回程，超出預算便暫且放低","你把最後一段車費補上，這次沒有訂票。@跟你一起圈住下次至少要留起的金額。","@後來跟人商量遠行，第一步也把紙翻到寫回程那面。","adapt",{"knowledge":4,"condition":2},0.5,0,0,-1],
    ["留在本地，約一個也沒有出門的人","你和@把預計出門的那天留了出來，各帶一段想談的演出。紙上最終寫的是兩個人的時間。","談起那次沒有成行的遠征，你們記得的不只是一張算過的車費紙。","entrust",{"relationships":4,"happiness":2},1,0,0,2]
   ]},
  {id:'island-envelope', when:c=>province(c.s,47,47) && c.years>=12, title:'把機程也寫進邀請', place:'{街}的家中', item:'一個給遠方朋友的信封',
   scene:'你想請遠方朋友來一趟。@看過信封的地址，問你如果對方這次未能成行，還想跟對方一起做甚麼。', options:[
    ["把第二個約定也寫在信裏","你補上一句，可以同一天各看各自窗外的天空。@讀到這一行，說這樣自己也敢回信。","你後來收到過很多種天空。@最記得的是信封還未封口時你加上的那一行。","keep",{"relationships":4,"happiness":2},0.5],
    ["先寄一張街景，等對方挑想看的地方","你和@走到街口畫了兩筆，留一個空格請對方勾選。那封信比原先的邀請多了一點期待。","過了很久，你和@看見那條街，還會想起遠方的人曾經選過哪一處。","show",{"knowledge":3,"happiness":3},1,1]
   ]},
  {id:'bench', when:c=>c.health<55 || c.energy<45, title:'折凳借給誰', place:'街口', item:'一張摺凳',
   scene:'還差一段路才到家。你開始只看腳尖，@把手上的摺凳打開，坐墊只有一個人的闊度。', options:[
    ["說想坐到聽完一個故事","你先坐下。@說起上回在這裏把兩個長得很像的人認錯，你笑到捨不得站起來。","以後說累了，@總會問你，要聽那個認錯人的故事嗎？","ask",{"health":3,"happiness":3},1],
    ["停在這裏，請對方替你交回東西","你在凳上等，請@代走最後一段。你留意到抬起頭原來看得見對面窗裏有人澆花。","那張凳折起來的聲音，至今還讓你想起有人肯替你走的一段。","entrust",{"condition":5,"relationships":2},0.5]
   ]},
  {id:'off-key', when:c=>c.mood<50, title:'有人把最後一個音唱錯', place:'家中', item:'一頁空白歌紙',
   scene:'@問你今天過得如何。你把紙角捲了又放開，實在想不到一句能答的話。', options:[
    ["請對方哼，你只敲拍子","@唱錯最後一個音，你第一次抬頭。你敲了兩下桌沿，示意再來。","@一走音，你的手指還是會自己找桌沿。那天你一句近況也沒講，對方卻聽見你敲的兩下。","pause",{"happiness":4,"relationships":2},0.5],
    ["寫一句現在想聽的話","你寫的是「不用今天就好起來」。@讀完，把歌紙壓在杯底，陪你喝完一杯水。","那句話一直是你自己的字。@後來遇到難過的事，問你可不可以借去用一天。","keep",{"condition":3,"relationships":3},0.5]
   ]},
  {id:'sunprint', when:c=>c.mood>=68 && c.energy>=42, title:'讓影子入畫', place:'家門外', item:'半截粉筆',
   scene:'你今天走得比平時快。@還在後面綁鞋帶，地上的影子已經追上你。', options:[
    ["在地上替影子畫一頂帽","@從地上站起來，帽子立刻滑到腳邊。你們試了三次才笑着停手。","後來遇到下雨天，@還會指着那塊濕地問你的帽子去了哪裏。","show",{"happiness":4,"condition":-1},1],
    ["分開半截粉筆，請對方留下一半","兩人各畫一隻手，指尖之間留了剛好一個鞋尖的位置。","@認得那處空隙。粉筆早給雨沖走，兩個人再經過，還是會把鞋尖放回去。","entrust",{"relationships":4,"knowledge":1},0.5]
   ]},
  {id:'quiet-cup', when:c=>c.energy<55 && c.mood>=48, title:'只夠兩隻杯的位置', place:'家中飯桌', item:'兩個茶杯',
   scene:'今天有好消息想講，身體卻想先坐下來。@已經把第三張椅子搬出來，等你決定要不要再約人。', options:[
    ["只留兩個杯，現在就講","你把椅子推回去。@坐下才知道你一直忍着笑，講到一半還替你接着茶壺。","往後@見你只拿兩個杯，會自動坐下來，等一件值得小聲說的好事。","ask",{"health":2,"happiness":3},0.5],
    ["寫下開場白，先回房歇一會","你把紙條反扣在杯口。起來時@果然沒有偷看，你自己把第一句讀了出來。","那隻反扣的杯成了你們的記號。有話要說的人，可以晚些才開口。","pause",{"condition":5,"relationships":1},0.5]
   ]},
  {id:'breakfast', when:c=>c.health<72 && c.years>=12, title:'輪到你打開飯盒', place:'廚房', item:'一個分格飯盒',
   scene:'早上時間緊，你又打算空着手出門。@把空飯盒放在鞋旁，裏面只留了一張紙，問你最想吃哪一格。', options:[
    ["一起預備一份可以帶走的早餐","@準備你最喜歡的那格，你替對方留了最後一口。翌日你記得把洗好的盒放回鞋旁。","再忙的早上，你還記得@替你把飯盒扣好時，多按了哪個角。","show",{"health":4,"relationships":2},1,1],
    ["約定在家先坐下吃一口","你把飯盒移回桌上，坐到@對面。第一次早了些出門，只為留夠坐下的時間。","@以後記得給你留桌角的位置。那份早餐不用帶走，也有人陪着吃。","adapt",{"condition":2,"happiness":3},0.5]
   ]},
  {id:'lamp', when:c=>c.mood<66 && c.years>=10, title:'熄燈前還有一件事', place:'房門邊', item:'一盞小燈',
   scene:'@經過房門，你叫住對方，卻忘了原本要說甚麼。手還搭在燈掣上。', options:[
    ["請對方講一件今天最小的好事","@記得有人替自己扶住一道沉門。你聽完，忽然也想起今天有件事值得講。","在那盞燈下，你們慢慢習慣把小事留到睡前，誰也不用想個像樣的開場白。","ask",{"relationships":4,"happiness":2},0.5],
    ["留一張明早才拆的紙條","@離開後你才想到那句。明早對方拿到的紙條，只有「多坐一會也好」。","@把那張字條夾進書裏。以後遲了回家，也知道門邊那盞燈可以亮一會。","keep",{"condition":3,"knowledge":1},0.5]
   ]},
  {id:'walk-back', when:c=>c.health>=62 && c.energy>=58, title:'同一條路可以有兩個終點', place:'附近街道', item:'一張手繪回程圖',
   scene:'你很想再走遠一點。@在分岔路口停下來，看了看自己的鞋。', options:[
    ["各走自己舒服的一圈，在門口碰面","重逢時@從短路帶回一片奇形的葉子，你的長路只帶回一身汗。你請對方先講。","@記得你畫了兩個大小不同的圈，回家的箭嘴卻落在同一點。","adapt",{"health":4,"knowledge":1},1],
    ["陪對方慢慢走回來","你在圖上擦掉多畫的一圈。走慢些才發現，@一路在數牆上雀鳥的影子。","你們後來想起那次散步，記得的都是同一面牆。","pause",{"happiness":3,"relationships":3},0.5]
   ]},
  {id:'repair', when:c=>c.mood>=62 && c.health<65, title:'窗台上的鬆線', place:'家中窗邊', item:'一枚布章',
   scene:'有精神想做點事，身體卻還想歇一歇。@拿來一枚邊緣翹起的布章。', options:[
    ["坐着教對方收好最後一針","你用兩隻手指比出線圈，@拉緊時打了個歪結，兩人決定就這樣留下。","那個歪結後來比布章更容易認，@一摸便知道是哪一天一起補的。","show",{"knowledge":3,"happiness":3},0.5],
    ["請對方縫，你替布章想名字","@低頭穿線，你一連想了三個名字。最後選中的是穿線失敗時脫口而出的那個。","每次聽見那個名字，你都想起原來坐着歇息，也可以參與把一件東西做好。","entrust",{"condition":3,"relationships":3},0.5]
   ]},
  {id:'notice', when:c=>c.years>=18 && !c.s.job, title:'牆上最後一張招工紙', place:'街坊告示板', item:'一張撕口招工紙',
   scene:'你讀到最後一行，只寫着「時間面議」。@問你，打電話時第一句想問甚麼。', options:[
    ["借一張紙，先寫自己能上的時段","@扮作接電話的人。你講了兩次，終於敢把不能上的日子也讀出來。","那張紙的摺痕正好落在空下來的日子。@還記得你第二次才肯把它讀出來。","show",{"knowledge":4,"condition":-1},1],
    ["請對方先陪你走一次上班路","你們依照招工紙上的地址走了一次。回程@沒有替你作決定，只問這段路你願不願意每天走。","往後看見「時間面議」，你會想起和@走過那條路，連回程也算進去。","ask",{"knowledge":3,"relationships":3},1.5]
   ]},
  {id:'relief', when:c=>c.working && c.margin<32, title:'替人頂一晚盤點', place:'下班後的店裏', item:'一張盤點紙',
   scene:'店裏有人臨時請假，多上一晚有額外工錢。你原先答應跟@吃飯，菜已經買了。', options:[
    ["接下盤點，把額外工錢帶回去","下班時紙角都磨軟了。@把飯留在鍋裏，你把工錢收好，自己洗了已經冷透的鍋。","@記得那晚只留了一盞廚房燈。你摸到盤點紙，記起的是鍋底已經乾掉的那一圈飯。","keep",{"condition":-5,"happiness":-1},3,0,6],
    ["如約回家，讓別人接這一更","@把剛起鍋的菜分到你碗裏。你還是有點掛念那份工錢，但第一口是熱的。","你和@都記得，那餐端上桌時還冒着熱氣。","pause",{"relationships":4,"health":2},1]
   ]},
  {id:'first-pay', when:c=>c.working && c.tenure<3, title:'第一次把車費算到月底', place:'飯桌', item:'一封車資信封',
   scene:'@看見你數了三遍零錢。領到工錢以前，你每天要來回一趟，新工作的第一個月比想像中長。', options:[
    ["把下星期的車費先分袋","你將車費逐日分開。@在最後一袋畫了一個歪掉的笑臉，你數到那天，終於笑出來。","@還記得那個歪臉。你後來教人算第一個月開支，也會把最後一天單獨留出來。","keep",{"knowledge":4,"condition":1},0.5],
    ["問對方第一個月最容易漏算甚麼","@答「回程」，講的是從前做得太晚錯過平日那班車。你把空信封翻面，再算一次。","每次看到信封背面的鉛筆字，你就聽見@說的「回程」。","ask",{"relationships":3,"knowledge":3},0.5]
   ]},
  {id:'handover', when:c=>c.working && c.tenure>=3, title:'新人把次序寫反了', place:'上班的地方', item:'一張交接卡',
   scene:'你一眼就看見兩行對調了。新來的@拿着交接卡站在桌旁，等你把它收回去。', options:[
    ["讓對方照卡說一遍，自己找出問題","你握着筆沒改。新人說到第三步停住，第一次在你面前親手把兩個箭嘴調轉。","@後來交接也會把筆留給下一個人。原來當年那幾秒的安靜，是可以學走的。","entrust",{"knowledge":3,"relationships":4},1],
    ["另畫一張示範，把舊卡留作對照","你在新卡補上容易漏的一步。新人把兩張卡疊起來對光看，發現原來只差一個箭嘴。","@在自己的抽屜裏仍留了兩張卡。後來有人問起，就拿出來對光。","show",{"knowledge":5,"condition":-2},1.5]
   ]},
  {id:'leave-bid', when:c=>c.working && c.s.workplace?.notice==="short", title:'哪一更可以確實答應', place:'上班的地方', item:'一張更紙副本',
   scene:'更表還沒定，空白的一晚已經有人來問。@把副本推過來，要你把自己打算留起的時間圈住。', options:[
    ["圈一晚給自己，現在就交還","@照着你的圈抄了一遍。那個晚上第一次早早定下，你回家時已經知道怎樣開口約人。","後來再來問更，@先看你用筆圈過哪一晚。","keep",{"condition":4,"happiness":3},0.5],
    ["接一次額外執貨，請對方記得收尾","你同意一次，請@在紙上寫明到幾點。收尾時對方來接手，你領了這一更的工錢便走。","@還記得你當年指住更紙最右邊那格，先談好幾點走才答應留下。","ask",{"condition":-3,"relationships":2},2,0,4]
   ]},
  {id:'spare-seat', when:c=>c.working && c.margin>=32, title:'你請的是哪一餐', place:'飯堂', item:'第二張飯票',
   scene:'月底還有餘裕。@站在櫃前說隨便吃點，你記起對方早前說過很久沒吃一頓坐得定的午飯。', options:[
    ["買兩張飯票，一起坐到收碗","@原本想把飯錢留下，你只請對方挑位置。你們挑了最少人催着讓座的那張桌。","@後來再請你吃飯，花最多心思的是找一處可以慢慢坐的地方。","entrust",{"happiness":3,"relationships":4},1,3],
    ["各付各的，把一整個午休留給對方","你請@一起坐滿這頓飯。對方講到一半停下，發現你還在聽，便從頭把最想說的事講完。","你留給@的那次午休，後來成了對方敢把一件麻煩事講出口的原因。","pause",{"condition":2,"relationships":4},1]
   ]},
  {id:'short-hours', when:c=>c.working && (c.energy<58 || c.s.employment?.arrangement==="reduced"), title:'袋口的兩張紙條', place:'下班路上', item:'一張代辦清單',
   scene:'今天下班後還有一串小事要辦，你只想早些坐下。@問清單上哪件事一定要今晚做。', options:[
    ["留一件給自己，請對方代跑另一件","@接過紙條，你把剩下那件做完便回家。後來兩人碰面，才發現各自都買了同一種茶。","每次看到那種茶，@都記得你第一次把清單撕成兩半。","entrust",{"condition":4,"relationships":3},0.5],
    ["付一次送貨費，留低今晚的體力","你把送貨時間記在紙條上。@見你提早坐下，就把一直想問的事慢慢說完。","那次省下的腳程去了哪裏，你和@都答得出來。","adapt",{"health":3,"happiness":2},0.5,2]
   ]},
  {id:'interview', when:c=>c.years>=18 && (!c.s.job || c.margin<20), title:'一句說得出口的自我介紹', place:'家裏的鏡前', item:'一張履歷草稿',
   scene:'你寫了「善於合作」，讀出來卻不像自己會說的話。@拉開椅子，問你有沒有哪次真的幫上了忙。', options:[
    ["用一個具體例子換掉那句","你講起一次臨時補位，@追問誰接手了後半更。你終於寫下自己當時做的那一小段。","隔了許久，你仍記得@只問了「之後誰接手」，就把你從一句空話裏拉了出來。","show",{"knowledge":5,"happiness":1},1],
    ["先問自己希望下一份工留多少私人時間","你在履歷背面畫出想留給自己的時間。@幫你把一句難開口的問題讀了出來。","面對新的安排，你還會先翻到紙背。@當年讀過的那句話，後來變得很容易問。","ask",{"condition":3,"knowledge":3},0.5]
   ]},
  {id:'half-song', when:c=>c.heat>=0 && c.heat<35, title:'聽半首就夠了嗎', place:'家中', item:'一張摺角歌單',
   scene:'@把歌單推給你。你未想整晚都聽，只想知道自己會不會記住其中一段。', options:[
    ["只重聽令自己停手的一段","你把紙摺在那一行。@去收杯時，你自己又從開頭聽了一遍。","再見到那個摺角，你先想起的是那天放下手中東西的瞬間。","keep",{"happiness":2,"knowledge":2},0.5,0,0,3],
    ["請對方挑一段，聽完便去吃飯","你讓@先選。走到飯桌旁，你還在跟着對方剛才敲出的拍子。","@後來認出你敲的是哪一段，兩個人同時笑了。","ask",{"relationships":3,"condition":1},0.5,0,0,1]
   ]},
  {id:'two-names', when:c=>c.heat>=15 && c.heat<55, title:'原來看的是不同的人', place:'飯後桌旁', item:'兩張空白名牌',
   scene:'你和@談起同一段演出，講到一半才發現，兩個人記住的可能是不同的成員。', options:[
    ["輪流講一個動作才翻名牌","你聽@講完再翻牌，才懂得同一排人裏，別人的眼睛會停在哪一處。","@每次跟你聊到那段，還會先把手掌蓋住名字。","ask",{"knowledge":3,"relationships":2},1,0,0,3],
    ["留一張空白，等下一次自己再看","你把空白名牌帶走。@沒有提前把答案念出來，你竟有點期待自己會寫誰。","那張空白牌比寫滿字的更易認，你記得自己有段日子就是這樣慢慢開始留意人的。","pause",{"happiness":3,"condition":1},0.5,0,0,1]
   ]},
  {id:'sleeve', when:c=>c.heat>=25 && c.copies>0, title:'借碟以前換一個碟套', place:'家中', item:'一個透明碟套',
   scene:'@想借你手上的碟。你拿出來才發現，封套裏還夾着當初第一次聽完寫下的字。', options:[
    ["把那張字條也一起借出","@還碟時，在字條另一面補了一句。那隻碟從此有兩個人的第一次。","你不用拿出唱片，只翻一翻透明套，就認得哪一面屬於@。","entrust",{"relationships":4,"happiness":2},0.5,0,0,3],
    ["把字條留下，另寫給借碟的人","你寫下一個值得重聽的位置。@還碟時說自己早了一拍就停住，你們為那一拍談了好久。","@還記得那一拍。後來你寫推薦給人，開始留些空白讓對方自己發現。","keep",{"knowledge":3,"happiness":2},1,0,0,2]
   ]},
  {id:'postcard', when:c=>c.heat>=35 && c.heat<72, title:'明信片寫到最後一行', place:'家中書桌', item:'一張空白明信片',
   scene:'你想寫下{推}一次讓你多看一眼的瞬間，卻把前幾行全用來講自己的近況。@拿起空白的背面。', options:[
    ["留下自己的近況，把那一瞬寫在背面","你在背面只寫了一句。@把明信片轉了兩次，說兩面連起來才知道那天你為甚麼在意。","再翻那張卡，你先看到的仍是自己的近況，然後才明白一直喜歡那一段的理由。","keep",{"happiness":4,"knowledge":1},1,0,0,3],
    ["請對方問一句，把話說短","@問：「如果還有一次，你想再看到甚麼？」你第一次沒翻之前的筆記就答得出來。","多年後你還記得@問過那句，喜歡的對象就算有變，答案仍是自己的。","ask",{"knowledge":3,"relationships":2},0.5,0,0,2]
   ]},
  {id:'queue', when:c=>c.heat>=45 && c.heat<82, title:'輪到你時只剩一句', place:'家中門口', item:'一枚寫着提示的紙圈',
   scene:'想到有天參加交流活動，你想講的話突然太多。@站到門後，說可以陪你排練一次。', options:[
    ["留一句感謝，說完自己走出門","你終於把準備好的後半段吞回去。@從門後探出頭時，你自己已經笑了出來。","你一直記得，那句謝謝第一次順順說完，是在家門口。","show",{"happiness":3,"knowledge":3},1,0,0,4],
    ["請對方扮忘詞的人，你來接話","輪到@忽然安靜，你才知道等幾秒已經很夠。那些逼自己背熟的句子，回去後劃掉了一半。","日後跟初來的人談起緊張，你先想起@當時站在門口的表情。","entrust",{"relationships":4,"condition":2},0.5,0,0,2]
   ]},
  {id:'remote', when:c=>c.heat>=50 && (c.far || c.margin<20), title:'留一個不用趕車的晚上', place:'家中', item:'一張兩地日曆',
   scene:'看到活動消息，你先算回程和開支，今次很難親身到。@在日曆上圈起一晚，問在家還有甚麼想做。', options:[
    ["約定同一晚各自聽，再交換手記","你在紙上寫低聽到哪裏站了起來。@的回信卻在同一段寫了「坐下來」，你一下子想聽對方解釋。","你們第一次隔着路程爭論一個節拍，是從那張兩地日曆開始的。","keep",{"relationships":4,"happiness":3},1,0,0,3],
    ["把今次車費留下，只寫下一次出門的條件","你認真算了一次能負擔的回程。@幫你把「回家後還有錢吃飯」寫在第一行。","@一直記得你的第一條出門條件。後來每談遠征，兩人都先問回程。","adapt",{"knowledge":4,"condition":2},0.5,0,0,-2]
   ]},
  {id:'spare-light', when:c=>c.heat>=70, title:'應援會門邊的一個位', place:'歌迷自辦聚會', item:'一支借用的筆燈',
   scene:'你為了{推}來到自辦聚會。@留在門邊，手裏沒有道具，也不知道第一段要做甚麼。', options:[
    ["借出筆燈，讓對方決定幾時亮起","你沒有抓住@的手帶拍。光亮起來遲了半拍，正是你記得最清楚的一下。","@日後把燈借給別人，也會說亮遲一點沒有關係。","entrust",{"relationships":5,"happiness":2},2,1,0,3],
    ["把燈收進袋，兩人站在外圍聽","你們找了一個可以隨時離開的位置。不用忙着跟拍，你竟和@同時聽見換氣的一聲。","那晚筆燈一次也沒亮。你和@都記住了那聲換氣。","pause",{"health":2,"knowledge":3},1,0,0,-2]
   ]},
  {id:'afterparty', when:c=>c.heat>=82 && c.working, title:'散場後誰鎖門', place:'歌迷自辦聚會', item:'一條場地鎖匙',
   scene:'散場時大家都望着你。明早還要上班，@手上的摺椅才收好一半。', options:[
    ["把鎖匙交給對方，一起核對最後三件事","你說清楚鎖匙要還到哪裏便先離開。@翌日把收妥的字條拿給你看，你終於肯安心把手機放回袋。","@後來也把鎖匙交給另一個人，還沿用你留下的三項清單。","entrust",{"health":3,"relationships":4},1,0,0,-2],
    ["留下鎖門，請對方先把椅子帶走","你確認門鎖才走。翌日早起有點吃力，但@特意告訴你，那排椅子全都回到原位了。","摸到鎖匙的齒，你仍會想起那個早起的翌日，以及@替你收走的一排椅子。","keep",{"condition":-5,"happiness":3},2,0,0,2]
   ]},
  {id:'margin-note', when:c=>c.heat>=60 && c.mood<60, title:'把應援簿合上一晚', place:'桌旁', item:'一本密密寫滿的應援簿',
   scene:'翻到{推}那一頁，平時令你高興的字今晚有些刺眼。@問你想不想先把書合上。', options:[
    ["請對方保管到明早","你把簿交給@，那晚第一次沒有補寫漏掉的句子。翌日拿回來，空了一行，日子還是接得上。","@之後不再問你為甚麼有一行空白。你知道需要時，還有人肯替你保管一晚。","pause",{"health":3,"condition":4},0.5,0,0,-5],
    ["翻到空白頁，寫一句只給自己","你寫的是「今天也有點累」。@看見你把筆放下才起身，沒有問要不要擦走。","再次翻到那一頁，你發現當晚承認累，沒有把之前喜歡過的日子抹掉。","keep",{"happiness":3,"relationships":2},0.5,0,0,-1]
   ]},
  {id:'doorway', when:c=>c.s.residence.urbanicity==="urban", title:'放學後在哪一邊等', place:'{街}的街口', item:'一張畫了兩道門的紙',
   scene:'街上腳步很急。你跟@原本約在門外，原來你們各自站在不同的出口。', options:[
    ["一起畫兩個出口，圈定一邊","你畫箭嘴，@畫門邊一格缺了角的磚。以後認不出方向，就認那格磚。","隔了幾年，兩個人講起{街}，@的手指還會在空中畫出那個缺角。","keep",{"knowledge":3,"relationships":2},0.5],
    ["約定走散就回到第一個碰面的地方","你回頭走。@果然也正從相反方向回來，沒有人需要跑去追誰。","@一直記得你從人群裏走回來的樣子。那次以後，走失也有地方可等。","adapt",{"relationships":4,"condition":1},0.5]
   ]},
  {id:'last-stop', when:c=>c.s.residence.urbanicity==="regional", title:'錯過約定的時間', place:'{街}的小店門前', item:'一張店家的包裝紙',
   scene:'你回到{街}時遲了一步。@還在小店門前，拿着一包原先打算趁熱分給你的東西。', options:[
    ["坐在店外，一人分一半","你扳開已經涼了的小食，把包裝紙墊在兩人中間。@這才肯講等你的時候看見了誰。","@後來談起那間店，記住的是包裝紙上的油漬，還有一人一半的形狀。","pause",{"happiness":4,"relationships":2},0.5],
    ["替對方跑一趟原本趕着辦的事","你接過袋子，讓@先回家。那張包裝紙攤平了剛好寫得下要辦的兩件事。","@日後請你幫忙，仍會先找一張可以攤開來寫的紙。","show",{"relationships":4,"condition":-1},1]
   ]},
  {id:'porch', when:c=>c.s.residence.urbanicity==="rural", title:'回去時給門外留個記號', place:'{街}的家門外', item:'一條打結的布帶',
   scene:'你跟@在{街}分開走，回來的時間卻說不準。屋裏聽不清門外有人經過。', options:[
    ["讓先到的人在門邊繫一個結","@回到時，在你打的結旁邊又加了一圈。你後來一眼便認得哪個是哪個。","多年後收到@綁的東西，你先看看繩頭，當年門邊那個結又回到眼前。","show",{"knowledge":2,"relationships":3},0.5],
    ["各自留一句，回家再一起拆開","你把紙摺進布帶裏。@回來以後，一展開就笑了，原來你們寫了同一句「我到了」。","@至今還能替你把那張紙念完。那天兩個人寫的，剛好是同一句。","keep",{"happiness":3,"relationships":2},0.5]
   ]},
];

export const isRegionalFanActivity=(id:string)=>fanPages.has(id);
const fanPages=new Set(['half-song','two-names','sleeve','postcard','queue','remote','spare-light','afterparty','margin-note','parcel-card','fare-sheet','meeting-note','venue-note'].map(id=>'region-'+id));
const staffScenes = new Set(['handover','leave-bid']);
const localSceneIds = new Set(['doorway','last-stop','porch']);
function neighbourhood(s:State):string {
  return s.residence.postalTown ?? (s.residence.urbanicity==='urban'?'市區':s.residence.urbanicity==='regional'?'鎮上':'鄉間');
}

export function regionalExperiences(s:State, past:ExperienceMemory[]):ExperienceOffer[] {
  if(!hasRegions(s.version) || !s.annual || age(s)<6)return [];
  const v=lifeVitals(s);
  const context:Context={s,years:age(s),health:v.health,mood:v.happiness,energy:v.condition,tenure:serviceYears(s),
    working:!!s.job && s.employment?.arrangement!=='leave',margin:s.income-s.livingCost,
    heat:s.date>='2005-12-08'?(fanHeat(s)??-1):-1,far:s.residence.country!=='JP' || s.residence.prefecture!=='JP-13',
    copies:Object.values(s.fanLife?.copies??{}).reduce((n,v)=>n+v,0) || s.akb?.cds.length || 0};
  const who=experiencePerson(s);
  const offers:ExperienceOffer[]=[];
  for(const p of pages){
    if(!p.when(context))continue;
    const id='region-'+p.id;
    const actor=staffScenes.has(p.id)?{id:'colleague-'+s.workplace?.startedAt+'-'+p.id,name:fictionalName(s,'work-'+s.workplace?.startedAt+'-'+p.id)}:who;
    const main=s.fanLife?.main;
    const fill=(line:string)=>line.replaceAll('@',actor.name).replaceAll('{街}',neighbourhood(s)).replaceAll('{推}',main?(akbMember(main)?.nameJa??main):'喜歡的演出');
    const action=([label,result,echo,approach,change,hours,cost,pay,heat]:Action):ExperienceOption=>({
      label,text:fill(result),echo:fill(echo),approach,habit:label,change,hours,bond:2,
      ...(cost?{cost}:{}),...(pay?{pay}:{}),...(heat?{heat}:{})});
    offers.push({id,title:p.title,place:fill(p.place),item:p.item,text:fill(p.scene),actor,
      options:[action(p.options[0]),action(p.options[1])]});
  }
  const origin=past.find(m=>localSceneIds.has(m.id.replace(/^region-/u,'')) && monthsBetween(m.date,s.date)>=24);
  if(origin && (context.heat>=25 || context.working)){
    const fan=context.heat>=25;
    const name=origin.actor.name, item=origin.item, place=origin.place;
    offers.push({id:'region-'+(fan?'meeting-note':'work-note'),actor:origin.actor,place:'寫信的桌旁',item,
      title:fan?'第一次去聚會的人問在哪裏等':'新同事問第一天從哪裏進去',
      text:'你收到'+name+'的一句問候，忽然記起在'+place+'，你選了「'+origin.label+'」。'+
        (fan?'剛好有個第一次去歌迷聚會的人問，遲了到應該找誰。':'剛好有位新同事問起，第一天在外面找不到門要怎麼辦。'),
      options:[
        {label:'把當年那個辦法寫給新來的人',text:'你把「'+origin.label+'」改寫成一句給初來的人的話，再把副本寄給'+name+'。',
         echo:name+'認得你從哪裏學來這個辦法。過了這些年，原本只屬於兩個人的'+item+'，竟也讓別人找到路。',habit:'把相約的方法傳下去',approach:'show',hours:1,change:{knowledge:3,relationships:4}},
        {label:'先回信問對方當年是怎樣等的',text:'你寫給'+name+'，第一次問起那天自己還沒到時，對方站在哪裏。收到回覆後，你把集合說明多補了一句。',
         echo:'往後再跟人約地方，你會記起'+name+'回信裏說的，是等人的那一邊看得見甚麼。',habit:'從等人的一邊畫路',approach:'ask',hours:0.5,change:{happiness:3,relationships:4}}
      ]});
  }
  const encounter=s.annual.venueMemories?.at(-1);
  if(encounter && monthsBetween(encounter.date,s.date)>=1){
    const area=encounter.area;
    offers.push({id:'region-venue-note',actor:who,item:'一張寫下回程的便條',place:'家裏的桌旁',
      title:'散場後聊起的那一段路',text:'翻回散場那一頁，你對'+who.name+'提起當時身旁住在'+area+'的人。隔了些日子，你還記得兩個人怎樣談起回家的路。',
      options:[
        {label:'先在紙上畫出對方說過的地方',approach:'show',habit:'從別人的回程說起',hours:0.5,change:{knowledge:3,relationships:2},
         text:'你只畫到當天親耳聽過的位置，其餘留白。'+who.name+'指着空下來的那段問，你們當時講了甚麼。',echo:'那張圖裏有一截始終留白。想到'+area+'，你先記起散場時有人肯跟你慢慢講。'},
        {label:'把自己當晚想趕回去的原因講完',approach:'keep',habit:'把自己的回程也留在手帳',hours:0.5,change:{happiness:3,relationships:2},
         text:'你一直只說路遠，這次跟'+who.name+'談起為甚麼當時那樣在意回程。說完，你把便條翻過來補了一句。',echo:who.name+'後來再跟你約散場時間，還記得那張便條背面寫的是你的事。'}
      ]});
  }
  return offers;
}

// When an uneventful family year recalls an errand, let an actual earlier financial choice colour it.
export function regionalHouseholdMemory(s:State,story:string):string|undefined {
  const a=s.annual;
  if(!hasRegions(s.version) || !a || !/家人|家裏|回來吃飯|替下班時間/u.test(story))return;
  const year=Number(s.date.slice(0,4));
  if(year-(a.seen['region-household-recall']??0)<5)return;
  const plan='重新列一星期的支出', network='找以前一起工作的人';
  const row=s.log.slice().reverse().find(entry=>entry.date<s.date && (entry.causes[0]===plan || entry.causes[0]===network));
  if(!row || monthsBetween(row.date,s.date)<6 || a.seen['region-return-'+row.date])return;
  a.seen['region-household-recall']=year;
  a.seen['region-return-'+row.date]=year;
  const loss=a.lostShifts?.find(p=>p.date===row.date && p.choice==='network' && !p.legacy);
  if(loss)return '那次斷班，'+loss.contact.name+'連沒有更也打來說一聲。今天家人託你辦件事，臨出門你折回來問：「最遲幾點要我答覆？」對方看了一眼鐘，把原本打算坐着等你的那張凳推回桌底。';
  return row.causes[0]===plan ?
    '那次排班忽然斷了，你在紙上逐項列過一星期的支出。如今家裏再開清單，你先看有哪兩件能放在同一趟辦。摺紙的時候，你發現自己還留着當年用來分開車費的那道摺痕。':
    '失去排班那陣子，你曾經拿起電話找以前的同事，第一句很難說出口。如今家裏再有人需要幫忙，你記得當時對面沒有急着出主意，只問你希望怎樣。這次你也先這樣問。';
}
