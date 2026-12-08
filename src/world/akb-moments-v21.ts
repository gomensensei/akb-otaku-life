// H680: regional broadcast and official archive access around the AKBINGO! finale.
// v20 remains frozen for growth-0.30 saves and replays.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v20';

const MOMENT_ID='akb-2019-akbingo-finale';
const ARCHIVE_SOURCE='AKB15-S2317';
const archiveSource={id:ARCHIVE_SOURCE,title:'AKB48官方：2019年《AKBINGO!》映像倉庫逐週當日配信公告',url:'https://www.akb48.co.jp/news/detailpage/33679173'};

const moments:AkbMoment[]=PREVIOUS_MOMENTS.map(moment=>moment.id!==MOMENT_ID?moment:{
  ...moment,
  date:'2019-09-25',
  closes:'2019-09-25',
  text:'AKB48 Team 8在9月24日預告，日本テレビ系每週二24:59播出的《AKBINGO!》將迎來最終回，並註明部分地域除外；換算民用時鐘是9月25日凌晨00:59。日本テレビ官方節目檔案把它列在9月24日播出，回顧節目11年半的歷程，最後演播室Live由31人演唱「前しか向かねえ」。AKB48同年2月曾公告映像倉庫逐週於地上波播出當日配信節目，但沒有證明最終回在每個地域或海外可用，也沒有確認這一集實際上架。你可以核對自己所在地的電視表與官方服務條款、在已有合法途徑時選擇收看，或翌日只讀公開節目概要；不必熬夜或購買會員。',
  sources:[...moment.sources,ARCHIVE_SOURCE],
});

export const AKB_MOMENT_SOURCES=[...PREVIOUS_SOURCES,archiveSource];
export const AKB_MOMENTS:readonly AkbMoment[]=moments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(x=>x.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(x=>x.id===id);
