import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v57';

export const SEIBU_DOME_NOTICE='akb-2011-seibu-dome-three-day-advance-notice';
export const SEIBU_DOME_OVERSEAS='akb-2011-seibu-dome-overseas-special-route';
export const SEIBU_DOME_GUIDE='akb-2011-seibu-dome-day-of-safety-guide';
export const SEIBU_DOME_DAY1='akb-2011-seibu-dome-july22-next-day-photo-report';
export const SEIBU_DOME_TEAM4='akb-2011-seibu-dome-team4-captain-and-promotions-notice';
export const SEIBU_DOME_FINAL='akb-2011-seibu-dome-final-day-oricon-report';

const additions:AkbMoment[]=[
  {
    id:SEIBU_DOME_NOTICE,kind:'announcement',date:'2011-07-22',available:'2011-06-24',
    publiclyKnownFrom:'AKB48官方「柱の会」先行抽選頁日期為2011-06-23；本作以翌日模擬可讀。',
    availabilityNote:'官方公告列出2011年7月22至24日三場，均15:00開場、17:00開演，並公布柱の会會員先行抽選期間及票價。資格只按公告描述；未有玩家會員身分、中籤率、結果或一般售票證據。',
    title:'西武ドーム三日公演：先把日期和生活排程放在一起',
    text:'AKB48官方公告排定「よっしゃぁ～行くぞぉ～！in西武ドーム」於2011年7月22、23、24日舉行，各日15:00開場、17:00開演。公告所列柱の会會員先行窗口為6月24日18:00至26日23:59，每個會員ID可分別申請三日、每場最多兩張；指定席與見切席標價6,800円、四人長椅位27,200円。公告沒有中選率或你的會員／中選結果。三個周末日子可以先放進行事曆，也可以留給課業、輪班、家庭和休息。',
    sources:['AKB15-S580'],mode:'news',exposureChance:0.24,
  },
  {
    id:SEIBU_DOME_OVERSEAS,kind:'announcement',date:'2011-07-22',available:'2011-07-05',
    publiclyKnownFrom:'AKB48官方英文頁日期為2011-07-04；本作以翌日模擬可讀。',
    availabilityNote:'英文公告描述一條海外居住者專用的限量電郵抽選路徑：申請者需證明一個月內入境日本、能在日本收發電郵並以日圓付款；居日外國人不符合這條特殊類別。頁面沒有列容量、票價、中選率或結果，亦不等於其他售票方式。',
    title:'遠方的另一條路：官方海外申請條件',
    text:'官方英文頁另列「Super long distance category」：居於海外並能證明一個月內入境日本者，可在7月4至9日按公演日以電郵分別申請；超出容量時抽選，中選通知需在日本收取，當日14:00至15:00到西武ドーム以日圓購票並核對護照簽證。公告明言居住日本的外國人不屬這條特殊類別。它沒有列票價、名額、中選率或實際結果，也沒有說明其他票路。你可以只核對條件與自己的地域、簽證和時間，不必把查詢變成出發承諾。',
    sources:['AKB15-S581'],mode:'news',exposureChance:0.18,
  },
  {
    id:SEIBU_DOME_GUIDE,kind:'report',date:'2011-07-22',available:'2011-07-22',
    publiclyKnownFrom:'AKB48官方場館指南標示2011-07-22；沒有個別讀取時間。',
    availabilityNote:'官方首日指南提醒觀眾預備防暑、列出救護點與配合公演時間的臨時列車，並公布16:00至16:30一側入口的限制與另一入口方案。這些是安全及動線指引，不代表個別玩家到場、搭車或發生身體不適。',
    title:'演出日提醒：熱、入口和回程都要算進去',
    text:'7月22日的AKB48官方場館指南提醒觀眾自行準備防暑與補水，列出救護點、配合開演／終演安排的臨時列車，以及16:00至16:30三壘側入口限制；一壘側入口仍可使用。這是當日場館安全與動線公告，不是有人中暑或交通事故的紀錄，也不證明你買到票、前往或到場。若你正在上課、輪班、照顧家人，或住在遠方，留意指引、只讀新聞、選擇休息都可以是完整的一種參與。',
    sources:['AKB15-S583'],mode:'news',exposureChance:0.20,
  },
  {
    id:SEIBU_DOME_DAY1,kind:'report',date:'2011-07-22',available:'2011-07-23',
    publiclyKnownFrom:'AKB48官方於2011-07-23刊出7月22日相片回顧。',
    availabilityNote:'官方相片回顧記錄首日已舉行，並挑選部分曲目與unit，包括Team 4／研究生，以及SKE48、NMB48、SDN48表演。這不是完整歌單、全體出演者或觀眾感受調查。',
    title:'第一晚的舞台剪影：跨隊伍相片回顧',
    text:'AKB48官方於翌日刊出7月22日西武ドーム首場相片回顧，列出部分舞台順序與演出片段，選例包括Team 4和研究生、SKE48、NMB48及SDN48。這份相片回顧只呈現選出的節目內容，不是完整曲目／出演名單，也沒有代表每位觀眾的反應。你可以從一首熟悉的歌認出時代，也可以只存下「首場已經唱完」這個新聞日期。',
    sources:['AKB15-S584'],mode:'news',exposureChance:0.20,
  },
  {
    id:SEIBU_DOME_TEAM4,kind:'report',date:'2011-07-23',available:'2011-07-23',
    publiclyKnownFrom:'AKB48官方「チーム4」公告日期為2011-07-23；公告說明相關人事在當日西武ドーム演出公布。',
    availabilityNote:'官方公告列大場美奈任チーム4キャプテン、阿部マリア與入山杏奈由研究生正式加入チーム4；並特別說明阿部在研究生預備戰時仍未正式升格。這是日期限定的公開工作資訊，不是完整在籍區間、三人完整名冊或對玩家的私人回應。',
    title:'同一個週末的隊伍新頁：チーム4公開人事',
    text:'AKB48官方於7月23日公布，大場美奈擔任チーム4キャプテン，研究生阿部マリア和入山杏奈正式加入チーム4。公告並補充阿部參加猜拳研究生預備戰時尚未正式升格，所以不追溯計作チーム4本戰資格。這是一則明確的人事新聞，三人只按公告日期列為公開工作題材；不代表整隊完整名單、逐人連續在籍起點或她們對任何粉絲的私人反應。第一次認識、早已留意、只記下新隊伍名字，或暫時略過都可以。',
    sources:['AKB15-S585'],mode:'news',exposureChance:0.18,
    memberIds:['akb-person:929437455f6b','akb-person:9eaa4a1b979b','akb-person:f8804114dac9'],
  },
  {
    id:SEIBU_DOME_FINAL,kind:'report',date:'2011-07-24',available:'2011-07-26',
    publiclyKnownFrom:'ORICON於2011-07-25 07:37 JST刊出7月24日最終日報道；本作以翌日模擬可讀。',
    availabilityNote:'ORICON稱這是AKB48首次巨蛋公演，報道三日合計約9萬人次，並記最終日45曲、約3個半小時及江口愛実登場。約9萬是ORICON的三日合計口徑，不能拆作每場人數、獨立觀眾數或玩家在場證明。',
    title:'三日巨蛋之後：ORICON記下最後一場的規模',
    text:'ORICON在7月25日報道西武ドーム最後一場，稱這是AKB48首次巨蛋公演，三日合計約9萬人次；7月24日最終場則記有45曲、約3個半小時，以及江口愛実登台。標題和現場描述屬該篇媒體報道的敘述；約9萬不可拆成每場人數或不同觀眾數。你可以把它讀成團體規模的一次躍升，也可以只把這個數字留在報紙剪報旁——不需要曾到場才有自己的回憶。',
    sources:['AKB15-S586'],mode:'news',exposureChance:0.22,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const sourceAdditions=[
  {id:'AKB15-S580',title:'AKB48官方ニュース：西武ドーム「柱の会」會員先行抽選申込み',url:'https://www.akb48.co.jp/news/detailpage/3786'},
  {id:'AKB15-S581',title:'AKB48 Official News: “Super long distance category” for Seibu Dome',url:'https://www.akb48.co.jp/news/detailpage/4673'},
  {id:'AKB15-S583',title:'AKB48官方ニュース：西武ドーム コンサート當日案內',url:'https://www.akb48.co.jp/news/detailpage/4627'},
  {id:'AKB15-S584',title:'AKB48官方ニュース：西武ドームライブ 0722',url:'https://www.akb48.co.jp/news/detail.php?c2=24&id=6269'},
  {id:'AKB15-S585',title:'AKB48官方ニュース：「チーム４」キャプテン＆正式加入',url:'https://www.akb48.co.jp/news/detailpage/4622'},
  {id:'AKB15-S586',title:'ORICON：CGのはずが…“リアル江口”登場にAKBファン騒然',url:'https://www.oricon.co.jp/news/2000118/'},
];
const sourceIds=new Set(PREVIOUS_SOURCES.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(source=>!sourceIds.has(source.id))];
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
