import { pauseFanPlans } from './fan-life';
import type { State } from './engine';
import type { FanPath } from './fan-path-types';
import { travelTier } from './geography';
import { formatLifeMoney } from './annual-life';
import { listener } from './fan-scenes';
import { akbMember } from '../world/akb-members-v52';

export type FanEconomy = {
  advance?: number; firstTripPlan?: string; priority?: 'visit'|'share';
  meals?: 'diverted'|'protected'; boundary?: 'pause'|'budget';discBoughtMonth?:string;sleeve?:boolean;
  witnesses?:Record<string,string>;firstOshi?:string;
};
const account=(s:State):FanEconomy=>s.annual!.fanEconomy??={};
const round=(x:number)=>Math.round(x*100)/100;
const owned=(s:State)=>Object.values(s.fanLife?.copies??{}).reduce((a,b)=>a+b,0);
const show=(s:State)=>s.fanLife?.recall.find(m=>m.kind==='show');
const attendedSincePlan=(s:State)=>s.fanLife?.recall.find(m=>m.kind==='show' && m.date>=(s.annual?.fanEconomy?.firstTripPlan??s.date));
const album=(s:State)=>s.fanLife?.disc??'那張唱片';
const tight=(s:State)=>s.savings<Math.max(1,s.livingCost)*2 || s.income<s.livingCost || s.debt>0;
const followFan=(s:State)=>s.fan.active && s.date>='2005-12-08';
const beside=(s:State,id:string)=>s.annual?.fanEconomy?.witnesses?.[id]??listener(s).name;
function keepWitness(s:State,id:string){(account(s).witnesses??={})[id]=listener(s).name;}

function farmMemory(s:State):string {
  const visit=attendedSincePlan(s),start=s.annual?.fanEconomy?.firstTripPlan;
  if(!visit || !start)return '那一頁旁邊仍未有第一次入場的日期。你把下一趟可動用的錢算好，等正式消息。日曆上的圈，始終替不了一張真的參加券。';
  const thirdYear=String(Number(start.slice(0,4))+3)+start.slice(4);
  const early=visit.date<thirdYear?'原定要等幾季，後來竟提早成行。':'';
  return early+'你在農務日曆旁補上 '+visit.date+'。手帳裏的「'+visit.title+'」真的有了日期。昔日畫圈只問換不換到更，這次你也記得替你等過消息的人。';
}

export const fanPathsC:FanPath[]=[
  {
    id:'F10',title:'已拆封的碟，未還的錢',
    eligible:(s,age)=>age>=18 && followFan(s) && owned(s)>0 && tight(s),
    setup:s=>'你翻着買過的唱片想，當初花的錢已經花了。'+beside(s,'F10')+'提出先代墊其中一張的錢，讓你手上鬆一點。帳上會多出 '+formatLifeMoney(s,0.8)+' 現金，也會多出同額欠款。下次有盈餘便先還。',
    join:'收下這筆墊款，記下欠他的款項',enter:'朋友把錢轉過來。你本想把金額寫在碟盒裏，最後另開一頁，寫下欠的是誰。一張早已在架上的碟，忽然多了一件要掛心的事。',
    onJoin:s=>{keepWitness(s,'F10');s.savings=round(s.savings+.8);s.debt=round(s.debt+.8);account(s).advance=.8;},
    wait:'朋友把錢收回去。你們還是坐下聽完了那張已經買回來的碟。',
    years:1,later:s=>'那張寫了「還給'+beside(s,'F10')+'」的墊款字條一直夾在帳簿裏。下次再有新活動，你想怎樣處理「已經買了這麼多」的那份不甘？',
    choices:[
      {label:'跟朋友說，這一陣先停下追星',line:'你請朋友暫時別替你留新碟。話說出口有點難堪；他只是把兩隻茶杯拿出來，說今天也可以只談近況。',effect:{condition:4,relationships:3,happiness:-2},after:'再看到那張字條，你記得的是朋友肯把新碟收起的那頓茶。往後回不回去聽，終於可以由你自己決定。'},
      {label:'一起對數，以餘額決定下次去不去',line:'你們從下一個月的生活費開始計。已經花在舊碟的錢沒有填進新行程那欄。你第一次敢當着他的面，坦白承認有一趟負擔不起。',effect:{knowledge:5,relationships:3},after:s=>s.debt>0?'翻帳時欠款仍在。朋友再提起活動，你把能負擔的數目告訴他。你們並排看日期，這次他先問哪天可以只約吃飯。':'翻帳時已沒有未償還的款項。你把墊款那頁留着，等自己又想用昨天花過的錢替今天拿主意時再讀。'},
    ],
    onChoice:(s,i)=>{if(i===0)pauseFanPlans(s);account(s).boundary=i===0?'pause':'budget';},
    exit:'你將帳簿收好，先照顧眼前的開支。留在帳上的欠款仍會跟每月收支一同結算。',
    returnLine:'再打開那頁，你沒有先數唱片，只看了尚欠多少，以及今天可否安心留一點給自己。',
  },
  {
    id:'F11',title:'把預算留給見面的那一天',
    eligible:(s,age)=>age>=12 && followFan(s) && !!s.fanLife?.main,
    setup:s=>beside(s,'F11')+'約你一同看新周邊。你把購物清單翻到背面，寫下想親口對'+(akbMember(s.fanLife!.main!)?.nameJa??'本命')+'說的一句話。手上有 '+formatLifeMoney(s,s.savings)+'，但能否到場還要算生活費、車程和當天的時間。',
    join:'把見面的花費排在周邊前面',enter:'朋友把一件商品推近，你請他拿回去。把預算留下的一刻沒有拿到任何東西；倒是那句想說的話，回程又練了一遍。',
    wait:'你把商品放回架上，先走一圈。今天還可以等到真的喜歡一件東西，才決定把錢放在哪裏。',
    onJoin:s=>{keepWitness(s,'F11');const e=account(s);e.priority='visit';e.firstOshi=akbMember(s.fanLife!.main!)?.nameJa??'本命';},years:1,
    later:s=>beside(s,'F11')+'問，你當年想親口告訴'+(account(s).firstOshi??'本命')+'的話，後來怎樣了。你把原來的清單拿出來，摺白的地方恰好壓住第一個字。',
    choices:[
      {label:'仍把預算留給合資格的場次',line:'你把版本、車程和可請假的日子分開寫，留下一格給正式的參加券。朋友這才知道，原來想見一次面，有幾件事要剛好對得上。',effect:{knowledge:4,happiness:2},after:s=>show(s)?'舊清單旁多了一次真正到過現場的日期。你記得排隊時手心出的汗，店裏當年那件商品倒已想不起顏色。':'清單上仍留着入場那一格。這些日子你並沒有因為省下周邊費就得到一張券；只是在下一次消息來時，已知道自己要先看甚麼。'},
      {label:'今次只把喜歡的作品帶給朋友',line:'你把本來要練給別人聽的那句話說給朋友聽。對方聽完才問，哪一段讓你有這種感覺。你們花了一晚找那幾秒。',effect:{relationships:5,happiness:3},after:'過後朋友把歌播到那幾秒才轉頭看你。你喜歡的東西，連沒有排隊見過面的人也能聽明白。'},
    ],onChoice:(s,i)=>{account(s).priority=i===0?'visit':'share';},
    exit:'你把清單收起，等遇上真想去的一場才拿出來。',returnLine:'翻到那句想說的話時，你在旁邊補上了現在最想聽見的那首歌。',
  },
  {
    id:'F12',title:'午飯錢也算進去嗎',
    eligible:(s,age)=>age>=16 && s.livingCost>0 && followFan(s) && tight(s) && owned(s)>0,
    setup:s=>'你重看《'+album(s)+'》的碟盒，把下一次活動想花的錢算了又算。連原先已在生活費裏預留的飯錢，你也想過挪走。一起吃飯的人把多一雙筷子放在桌上。',
    join:'把飯錢和追星開支攤開來看',enter:'你第一次把兩筆錢寫在同一頁上。旁邊的人問你今天想吃甚麼；你望了菜單很久，才發現整個星期都在算另一件事。',
    wait:'你把計算紙折好，先留下來吃這頓飯。',years:1,onJoin:s=>keepWitness(s,'F12'),
    later:'又到一次想多買一張券的時候。舊帳上原本給一頓飯的數目還看得見；省下來也只是一張普通盤的遊戲價格，不能自行變成活動券。',
    choices:[
      {label:'承認這頓飯吃得太草率，留下實際省款',line:'你把這一次從伙食挪出的錢放回銀包。下午精神散了，平日聽一遍便記得的歌詞也一再漏掉。那一點餘額買不回這個下午。',effect:{health:-4,condition:-5,happiness:-2},after:'再翻到伙食那欄，你記得自己當天只想快些坐下歇息。有人問你多一張券值不值得，你說先別把一頓飯算成多餘。'},
      {label:'保留正常午飯，把下一次買碟延後',line:s=>'你劃掉的是原來想多買的那一份。剛開始還是捨不得，飯後與'+beside(s,'F12')+'多坐了一會，才聽見對方最近也有件煩惱。',effect:{health:4,condition:4,relationships:2},after:s=>'下一張清單攤在桌上，飯菜已經端來。你這次先把筷子拆開，讓'+beside(s,'F12')+'講完那天沒說出口的事。'},
    ],onChoice:(s,i)=>{account(s).meals=i===0?'diverted':'protected';if(i===0 && s.livingCost>0)s.savings=round(s.savings+Math.min(.8,s.livingCost/30));},
    exit:'你把兩欄留在紙上，這幾天先照常吃飯。',returnLine:'這回重看預算，你先把自己需要的生活列好，再看看還能為喜歡的事留多少。',
  },
  {
    id:'F13',title:'農忙之後，才輪到那張車票',
    eligible:(s,age)=>age>=16 && followFan(s) && s.job==='farmworker' && !show(s) && (s.residence.urbanicity==='rural' || travelTier(s.residence)>=2),
    setup:s=>'季節工的日子有時忙得連午飯也要輪流吃。你想為第一次握手會儲旅費，把可出門的月份寫在種植日曆旁。今次先記低銀包裏的 '+formatLifeMoney(s,s.savings)+'，以後可以靠出糧、接更或少買一件東西慢慢預備。',
    join:'從這一季開始記下第一趟旅費',enter:'你把那頁日曆攤給一個收工的夥伴看。他沒有答應一定替你換更，只圈起收成後通常能喘息的那段日子。',
    onJoin:s=>{account(s).firstTripPlan??=s.date;},years:3,
    wait:'你看着這一季的工作，把日曆貼回牆上。先不作約定，不代表往後沒有位置。',
    later:'三年過去，夥伴問當初圈起的那段日子可曾派上用場。你把舊頁翻開，才發現記得最清楚的，竟是每次差一點能安排好的心情。',
    choices:[
      {label:'保留那頁農務日曆，對照真正的場次',line:'你把收工時間、回程、生活費和參加券分開核對。這次你最想記住的，是哪一步終於行得通，哪一步仍然要等。',effect:{knowledge:5,happiness:2},after:farmMemory},
      {label:'暫時不再為遠行留假，約收工後聽歌',line:'你把舊日曆翻轉，寫上這星期哪天一起收工。夥伴說他不懂你喜歡的團，但願意聽聽到底是哪首歌讓你惦記這麼久。',effect:{relationships:5,condition:3},after:'又一季過去，收工時身旁的人自己哼起那段旋律。你沒有把這一晚算進遠征紀錄，卻把日子寫了在日曆的背面。'},
    ],exit:'你合上農務日曆，今年先不預留出門的日子。',returnLine:'夥伴沒有替你答應下一季的更，只將新日曆遞來。你們把如今真正有空的月份重新看了一遍。',
  },
  {
    id:'F16',title:'票根背面的問號',
    eligible:(s,age)=>age>=13 && followFan(s) && !!s.fanLife?.main && (owned(s)>=3 || !!show(s)),
    setup:()=> '你把買過的唱片和手記排在一起，忽然希望自己的投入在對方心中也有特別意思。朋友問：「哪一件是你親身經歷的，哪一句是你希望她會說的？」',
    join:'把自己的猜想也寫在票根紙旁',enter:s=>'你寫了「也許她會記得」，筆停在「也許」上很久。'+beside(s,'F16')+'沒有取笑你，只說那份開心得由你替自己保管。',onJoin:s=>keepWitness(s,'F16'),
    wait:'你先將票根紙收好。此刻未想談這種心情，也不需要為了證明甚麼而多買一份。',
    years:1,later:'又看到公開發出的問候。那句話確實讓你高興，但你也記得當初那個「也許」。你想把甚麼留給未來再讀？',
    choices:[
      {label:'分開寫「公開看見」和「我當時希望」',line:'你保留了自己的高興，也把猜測留在寫着自己名字的那一欄。再有人說買得多便會得到例外，你第一次能說出自己為甚麼不打算跟。',effect:{knowledge:6,condition:3},after:'朋友再翻那頁，先問起你那天的心情。你終於不用代任何人回答，就可以好好說完真正發生在自己身上的事。'},
      {label:'把下次花費封頂，請朋友一起對數',line:'你請朋友在自己又想拿收據數目換一句保證時提醒一聲。對方說願意陪你聽歌，但那份情緒最後仍由你自己決定怎樣放下。',effect:{relationships:5,knowledge:3},after:'下次談起那份支持，你先提一首讓自己捱過忙碌日子的歌。朋友等你講完，整晚也沒有人需要拿收據出來。'},
    ],onChoice:(s,i)=>{if(i===1)account(s).boundary='budget';},
    exit:'你將那頁翻過去，今天先不替這份心情找答案。',returnLine:'回看那個問號，你把「她會怎樣想」改成「我後來怎樣過」。這次筆尖沒有再停在半途。',
  },
];
