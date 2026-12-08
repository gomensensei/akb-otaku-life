import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v51';
const NOTICE='akb-2010-janken-cinema-relay-announcement';
const RESULT='akb-2010-janken-tournament-oricon-and-roster-report';
const additions:AkbMoment[]=[
 {id:NOTICE,kind:'report',date:'2010-09-21',available:'2010-09-11',publiclyKnownFrom:'AKB48官方於2010-09-11刊出電影中繼預告；9月21日公演及中繼時段是預定安排。',availabilityNote:'官方公告稱17:30預定生中繼、19:00預定同日延遲中繼，29間影院／42銀幕及2,400円含稅；linked LiveSpire場館頁未能核實。這是模擬中可選媒體接觸，非地方實際覆蓋或個人入場證據。',title:'猜拳大會前：平日影院中繼有兩個預定時段',text:'AKB48官方9月11日公告，9月21日第19張單曲選拔猜拳大會預定安排17:30生中繼及19:00同日追っかけ中繼，列29間影院／42個銀幕與2,400円含稅票價，並稱預定9月13日開賣。場館清單連結未能核實；你所在生活圈有沒有影院、是否有餘裕或票券均未知。這一張只讓你讀消息、保存時間或略過，不模擬購票、觀看或入場。',sources:['AKB15-S413'],mode:'news',exposureChance:0.2},
 {id:RESULT,kind:'report',date:'2010-09-21',available:'2010-09-22',publiclyKnownFrom:'ORICON於2010-09-21 22:00 JST報道賽果；一份逐場轉錄於2010-09-22刊出。',availabilityNote:'ORICON列51人競逐16個選拔席，報內田眞由美奪冠及首次進入選拔、擔任Center，並點名石田晴香第二、小嶋陽菜第三。メモリスト次日逐場轉錄列出51名參賽者；AKB48官方DVD目錄另列51種參賽者照片變體，但不提供官方完整具名名單。',title:'51人爭16席：內田眞由美成為19th單曲Center',text:'ORICON 9月21日晚報道第19張單曲選拔由51人競逐16席，內田眞由美奪冠、首次入選選拔並擔任Center；石田晴香第二、小嶋陽菜第三。翌日的AKB48＠メモリスト逐場轉錄列出51位具名參賽者，官方DVD目錄則列有51種參賽者衣裝生寫真變體。逐場名單是次日個人網站的轉錄，並非官方完整成員名冊；一個未具名退賽空位不補成第52人。你可只讀結果、保存名單，或在熟悉度足夠後自選當時參賽者作為自己的追看方向。',sources:['AKB15-S414','AKB15-S480','AKB15-S482'],mode:'news',exposureChance:0.22}
];
const ids=new Set(additions.map(x=>x.id));
const sourceAdditions=[
  {id:'AKB15-S413',title:'AKB48官方：第19張單曲選拔猜拳大會電影中繼公告',url:'https://www.akb48.co.jp/news/detailpage/5374'},
  {id:'AKB15-S414',title:'ORICON：第1回選拔猜拳大會結果與第19張單曲選拔名單',url:'https://www.oricon.co.jp/news/80264/'},
  {id:'AKB15-S480',title:'AKB48官方唱片目錄：DVD MAGAZINE VOL.05及51種隨機照片',url:'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=194'},
  {id:'AKB15-S482',title:'AKB48＠メモリスト同期賽果轉錄：19th單曲猜拳大會逐場結果',url:'https://akb48.blog.fc2.com/blog-entry-3782.html'}
];
const sourceIds=new Set(PREVIOUS_SOURCES.map(x=>x.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,...sourceAdditions.filter(x=>!sourceIds.has(x.id))];
export const AKB_MOMENTS:readonly AkbMoment[]=[...PREVIOUS_MOMENTS.filter(m=>!ids.has(m.id)),...additions].sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(m=>m.id===id);
