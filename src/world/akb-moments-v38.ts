// H697: three dated encounters around AKB歌劇団「∞・Infinity」.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v37';

const additions:AkbMoment[]=[
  {
    id:'akb-2009-infinity-cast-and-schedule-notice',kind:'announcement',date:'2009-10-05',available:'2009-10-06',
    publiclyKnownFrom:'AKB48 Official Blog於2009年10月5日刊出演者、售票窗口、公演期間及兩組主角時段；遊戲按翌日日級呈現。',
    availabilityNote:'官方公告稱「∞・Infinity」為AKB48首次音樂劇，列出兩組W主演、其他公布演員、14個預定主角場次、シアターGロッソ、指定席5,500円與預售／一般發售日期。這是預定與售票資訊，不是票庫、中籤、完成演出或玩家行動紀錄。',
    title:'兩組主角、十四個預定時段：你會怎樣排自己的日程？',
    text:'AKB48 Official Blog公布歌劇團「∞・Infinity」的演員與時段：秋元才加・高橋みなみ是一組，宮澤佐江・柏木由紀是另一組；各有七個公告場次，整段公演期由10月30日至11月8日。公告列全席指定5,500円，並分別列出預售與一般發售日期。你可以先比較想看的主角組合與自己的課堂、輪班、工作或家庭日程，存下一個偏好，或不作安排。這不會替你申請、買票或請假；票量與個人結果不明。',
    sources:['AKB15-S1535'],mode:'news',exposureChance:0.28,
  },
  {
    id:'akb-2009-infinity-public-rehearsal-report',kind:'report',date:'2009-10-29',available:'2009-10-31',
    publiclyKnownFrom:'Ticket Pia於2009年10月30日20:00 JST刊出公開ゲネプロ及記者會報道；遊戲於翌日呈現。',
    availabilityNote:'Ticket Pia報道指公開ゲネプロ及記者會在10月29日舉行，列出秋元才加、高橋みなみ、宮澤佐江、柏木由紀與広井王子出席；並描述作品從AKB48劇場公演曲目中選曲重構。報道稱全14公演，沒有逐場實演清單或每場完整演員名單。',
    title:'開演前的記者會：劇場曲目被重新編成音樂劇',
    text:'Ticket Pia在10月30日晚報道前一日的公開ゲネプロ與記者會，文中列出四位W主演及構成、台本、演出者広井王子。報道介紹作品從AKB48劇場公演曲目挑選歌曲重新編排，也稱公演共14場。這是記者所報的公開彩排與作品介紹，不證明你看過彩排、每一場都照表演出，或四位主角以外的完整場次名單。',
    sources:['AKB15-S1536'],mode:'news',exposureChance:0.34,
  },
  {
    id:'akb-2009-infinity-single-attendee-diary',kind:'report',date:'2009-11-07',available:'2009-11-08',
    publiclyKnownFrom:'一位觀眾於2009年11月7日刊出觀劇日記；遊戲按翌日日級呈現。',
    availabilityNote:'一篇同日個人觀劇日記稱作者看了11月7日下午的宮澤佐江・柏木由紀組最後一場，並說這是作者第一次到シアターGロッソ。評論和感受只代表該作者；不外推到場者共識、完整場次名單或所有14場的完成狀況。',
    title:'一位觀眾的千秋樂日記：第一次走進Gロッソ',
    text:'一位觀眾在11月7日晚寫下觀劇日記，自述看了宮澤佐江・柏木由紀組當日下午的最後一場，也提到那是作者首次到シアターGロッソ。文中的舞台觀感屬個人評論，不是全體粉絲共識，也不是你的觀演證明。若你之前存過兩組時段，這次可以把他人的一場記錄與自己的日程筆記並列；沒有跟看前文亦可獨立讀這篇。',
    sources:['AKB15-S1537'],mode:'news',exposureChance:0.26,
  },
];
const addedIds=new Set(additions.map(moment=>moment.id));
const allMoments:AkbMoment[]=[...PREVIOUS_MOMENTS.filter(moment=>!addedIds.has(moment.id)),...additions];
const sources=[
  {id:'AKB15-S1535',title:'AKB48 Official Blog：AKB歌劇團「∞・Infinity」出演者・一般發售與公演時程',url:'https://ameblo.jp/akihabara48/entry-10357901137.html'},
  {id:'AKB15-S1536',title:'Ticket Pia同期報道：AKB歌劇團公開ゲネプロ與記者會',url:'https://ticket-news.pia.jp/pia/news.do?newsCd=200910300004'},
  {id:'AKB15-S1537',title:'一位觀眾的《∞・Infinity》觀劇日記（2009-11-07）',url:'https://kittens.hateblo.jp/entry/20091107/1257604267'},
];
const sourceIds=new Set(sources.map(source=>source.id));
export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES.filter(source=>!sourceIds.has(source.id)),...sources];
export const AKB_MOMENTS:readonly AkbMoment[]=allMoments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
