// H681: make the source-backed 2013 FAN Ver encounterable without inventing player participation.
import {AKB_MOMENTS as PREVIOUS_MOMENTS,AKB_MOMENT_SOURCES as PREVIOUS_SOURCES,type AkbMoment} from './akb-moments-v21';

const fanVideo:AkbMoment={
  id:'akb-2013-kfc-fan-version-global-submissions',
  kind:'report',
  available:'2013-08-16',
  date:'2013-08-14',
  publiclyKnownFrom:'2013-08-16',
  title:'14個國家、89位參與者：FAN Ver把一首歌剪成跨境合輯',
  text:'AKB48官方頻道於8月14日公開「恋するフォーチュンクッキー FAN Ver.」；ORICON在8月16日報道，影片集合14個國家、89人的片段。這是該支合輯的參與規模，不是各地粉絲人口、獨立觀看人數，也不證明每個地方都能連上影片。你可以在當時所在地可用的網絡下觀看、把官方連結分享給身邊的人，或只在私人空檔練習一小段；沒有投稿或公開表演的要求。',
  sources:['AKB15-S704','AKB15-S705'],
  mode:'news',
  exposureChance:0.11,
};

const moments=[...PREVIOUS_MOMENTS.filter(moment=>moment.id!==fanVideo.id),fanVideo];
export const AKB_MOMENT_SOURCES=PREVIOUS_SOURCES;
export const AKB_MOMENTS:readonly AkbMoment[]=moments.sort((a,b)=>a.available.localeCompare(b.available)||a.id.localeCompare(b.id));
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
export const akbSourceLink=(id:string)=>AKB_MOMENT_SOURCES.find(source=>source.id===id);
