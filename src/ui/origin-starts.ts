import type { Config } from '../sim/engine';
import { randomBirth } from './random-birth';

type FixedBirth = Pick<Config,'seed'|'birthYear'|'country'|'prefecture'>;

// Reuse the seed across the first pair so the same family and birthday can be
// played in either place. Each start still enters the ordinary birth simulation.
const sameFamily = {seed:'origin-start-4',birthYear:1981} as const;
export const originStarts = [
  {id:'tokyo',label:'1981 年 · 東京 · 大家庭協作',birth:{...sameFamily,country:'JP',prefecture:'JP-13'}},
  {id:'hong-kong',label:'1981 年 · 香港 · 大家庭協作',birth:{...sameFamily,country:'HK'}},
  {id:'yamanashi',label:'1981 年 · 山梨',birth:{...sameFamily,country:'JP',prefecture:'JP-19'}},
  {id:'fukui',label:'1981 年 · 福井',birth:{...sameFamily,country:'JP',prefecture:'JP-18'}},
  {id:'okinawa',label:'1995 年 · 沖繩 · 家庭資源較緊絀',birth:{seed:'origin-start-8',birthYear:1995,country:'JP',prefecture:'JP-47'}},
  {id:'uk',label:'2006 年 · 英國 · 一位主要照顧者',birth:{seed:'origin-start-15',birthYear:2006,country:'GB'}},
  {id:'hokkaido',label:'1962 年 · 北海道',birth:{seed:'generation-hokkaido',birthYear:1962,country:'JP',prefecture:'JP-01'}},
  {id:'osaka',label:'1976 年 · 大阪',birth:{seed:'generation-osaka',birthYear:1976,country:'JP',prefecture:'JP-27'}},
  {id:'fukuoka',label:'1989 年 · 福岡',birth:{seed:'generation-fukuoka',birthYear:1989,country:'JP',prefecture:'JP-40'}},
  {id:'miyagi',label:'2004 年 · 宮城',birth:{seed:'generation-miyagi',birthYear:2004,country:'JP',prefecture:'JP-04'}},
  {id:'taiwan',label:'1971 年 · 台灣',birth:{seed:'generation-taiwan',birthYear:1971,country:'TW'}},
  {id:'korea',label:'1985 年 · 韓國',birth:{seed:'generation-korea',birthYear:1985,country:'KR'}},
  {id:'singapore',label:'1992 年 · 新加坡',birth:{seed:'generation-singapore',birthYear:1992,country:'SG'}},
  {id:'malaysia',label:'1998 年 · 馬來西亞',birth:{seed:'generation-malaysia',birthYear:1998,country:'MY'}},
  {id:'france',label:'2003 年 · 法國',birth:{seed:'generation-france',birthYear:2003,country:'FR'}},
  {id:'canada',label:'2011 年 · 加拿大',birth:{seed:'generation-canada',birthYear:2011,country:'CA'}},
] as const satisfies readonly {id:string;label:string;birth:FixedBirth}[];

export function birthFromSelection(id: string, healthStories: boolean): Config {
  if (id === 'random') return randomBirth(crypto.randomUUID(),healthStories);
  const start = originStarts.find(item=>item.id===id);
  if (!start) throw new Error('找不到這個出生起點。');
  return {...start.birth,preset:'exploratory',healthStories,mode:'FAN_LIFE'};
}
