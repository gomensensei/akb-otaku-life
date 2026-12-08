import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v60';
import {NAEBA_TOUR_NOTICE,NAEBA_PLANNED_MEMBER_IDS} from './akb-members-v33';

export const NAEBA_TOUR_RETROSPECTIVE='akb-2015-naeba-fan-tour-retrospective';
export const NAEBA_TOUR_MOMENTS=[NAEBA_TOUR_NOTICE,NAEBA_TOUR_RETROSPECTIVE] as const;

const sourceAdditions=[
  {id:'AKB15-S2116',title:'AKB48 Official Blog：『AKB48と慰安旅行☆in苗場』參加成員公告',url:'https://ameblo.jp/akihabara48/entry-10050540018.html'},
  {id:'AKB15-S2117',title:'墨田ペトリ堂の身辺雑記：出發前苗場旅行價格與預約觀察（直開未取回）',url:'https://petri.tdiary.net/20071006.html'},
  {id:'AKB15-S2118',title:'Nicheee／livedoor：AKB48歷史回顧（轉述2010年EX大衆）',url:'https://news.livedoor.com/article/detail/9876669/'},
];
const sourceIds=new Set(PREVIOUS_SOURCES.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(source=>!sourceIds.has(source.id))];

const additions:AkbMoment[]=[
  {
    id:NAEBA_TOUR_NOTICE,kind:'notice',date:'2007-10',available:'2007-10-11',
    publiclyKnownFrom:'AKB48 Official Blog文章本體未顯示發布時間；搜尋索引標示10月10日，文中所連旅行詳情網站預告於10月11日早上更新。遊戲以10月11日作模擬接觸日，不視為已核實的原文發布日期。',
    availabilityNote:'官方公告列19名參加予定成員，並稱名單可能更改；三人預定10月20日晚才加入。行程是一泊二日，頁面連到近鐵旅行詳情，但原頁無法取回。遊戲不推定玩家看見頁面、買到名額、支付費用、請假、出發或出席。',
    title:'苗場一泊二日巴士旅行：劇場以外的一條追星路',
    text:'你翻到AKB48 Official Blog的旅行公告：標題是「AKB48と行く慰安旅行　１泊２日 苗場バスツアー」，列出19名「參加予定メンバー」。公告說板野友美、大島麻衣、河西智美預定因フットサル於10月20日晚加入，並提醒名單可能更改。這是一趟過夜旅行的預告；公告沒有證明最後出席名單、玩家可否報名或任何粉絲曾與成員交談。你可以讀名單、存起一泊二日的日期線索，或先按自己的學校、工作、家庭和生活預算考慮是否值得再查。',
    sources:['AKB15-S2116'],mode:'news',exposureChance:0.18,memberIds:[...NAEBA_PLANNED_MEMBER_IDS],
  },
  {
    id:NAEBA_TOUR_RETROSPECTIVE,kind:'report',date:'2015-03-11',available:'2015-03-12',
    publiclyKnownFrom:'Nicheee!文章由livedoor於2015-03-11 17:00刊出；苗場段落明確轉述2010年1月號《EX大衆》，該期原刊本輪未能獨立查閱。',
    availabilityNote:'此為多年後的二手回顧，不是2007年官方售票文件。文章轉述的39,800円、定員200及30分鐘售罄不構成官方票價、實際報名成功率或實到人數；同期個人網誌直開失敗，不能作獨立佐證。',
    title:'多年後再讀苗場旅行：留下的數字來自哪裏？',
    text:'你在2015年的回顧文章中看到苗場旅行再被提起。文章稱2007年10月的旅行曾舉行，並轉述2010年1月號《EX大衆》的說法：團費39,800円、定員200、約30分鐘預約額滿。這些數字不是官方旅行合約或實際出席統計；原刊未能直接查閱，當年的一篇個人網誌雖有相近說法，本次亦未能打開全文。你可以把它當作一段經多年轉述的飯圈記憶，也可以只記下資料層級、保留疑問；沒有必要用消費額或是否參加衡量自己算不算粉絲。',
    sources:['AKB15-S2118'],mode:'news',exposureChance:0.12,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
