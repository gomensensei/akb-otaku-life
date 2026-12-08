import {AKB_MOMENTS as V74,KAMIKYOKUTACHI_ALBUM_NO1,KAMIKYOKUTACHI_ALBUM_NO1_MOMENT,SKE_EXCLUSIVE_ANNOUNCEMENT,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT} from './akb-moments-v74';
import type {AkbMoment} from './akb-moments-v12';
export {KAMIKYOKUTACHI_ALBUM_NO1,KAMIKYOKUTACHI_ALBUM_NO1_MOMENT,SKE_EXCLUSIVE_ANNOUNCEMENT,SKE_EXCLUSIVE_ANNOUNCEMENT_MOMENT};

export const ELECTION_APPEAL_ROSTER_2010='akb-2010-election-appeal-roster-and-streaming-conditions';
export const ELECTION_APPEAL_ROSTER_2010_MOMENT:AkbMoment={
  id:ELECTION_APPEAL_ROSTER_2010,
  kind:'report',
  available:'2010-05-19',
  date:'2010-05-19',
  publiclyKnownFrom:'2010-05-19',
  title:'總選舉倒數中的每日名單：五月十九日アピールコメント配信',
  text:'AKB48官方於2010年5月19日列出當日四位「アピールコメント」配信成員：AKB48チームA 松原夏海、頁面原文標作「SKE48チームK 米沢 瑠美」、AKB48チームB 渡辺 麻友、SKE48チームKⅡ 若林 倫香。此處保留官方頁面的隊伍標字，不把它當成已核實的米沢瑠美身份或在籍隊伍，也不補寫影片中的任何對白。',
  sources:['AKB15-S1393'],
  mode:'news',
  exposureChance:0.14,
  availabilityNote:'2010年5月19日官方頁列出三種登記路徑，稱符合所列路徑者可免費觀看；其中包括月額見放題會員、DMM免費會員及選舉專頁郵件註冊。公告寫明1MB串流、不提供3MB或下載。這只轉述頁面條件，不代表角色已登記、所在地可用、播放器相容、成功播放或取得投票權。0.14是遊戲抽選假設，不是歷史觸及率。官方頁未說明境外可達性。'
};

export const AKB_MOMENTS:AkbMoment[]=[...V74,ELECTION_APPEAL_ROSTER_2010_MOMENT];
export const akbMoment=(id:string)=>AKB_MOMENTS.find(moment=>moment.id===id);
