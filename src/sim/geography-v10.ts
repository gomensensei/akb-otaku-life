import config from '../../config/geo-weights.json';
import { draw, weighted, type RandomState } from './random-v10';
import {catalog} from '../world/geography-catalog';
type Area={name:string;geonameId:string};
export type City=[string,string,string|null,string|null,number,number,number];
type CountryCatalog={admin1:Record<string,Area>;admin2:Record<string,Area>;cities:City[]};
export const GEOGRAPHY=catalog as unknown as {version:string;countries:Record<string,CountryCatalog>};
const jpEnglish=['Hokkaido','Aomori','Iwate','Miyagi','Akita','Yamagata','Fukushima','Ibaraki','Tochigi','Gunma','Saitama','Chiba','Tokyo','Kanagawa','Niigata','Toyama','Ishikawa','Fukui','Yamanashi','Nagano','Gifu','Shizuoka','Aichi','Mie','Shiga','Kyoto','Osaka','Hyogo','Nara','Wakayama','Tottori','Shimane','Okayama','Hiroshima','Yamaguchi','Tokushima','Kagawa','Ehime','Kochi','Fukuoka','Saga','Nagasaki','Kumamoto','Oita','Miyazaki','Kagoshima','Okinawa'];
const ascii=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
// Codes/names: https://nlftp.mlit.go.jp/ksj/gml/codelist/PrefCd.html (body reviewed 2026-10-23).
// Uniform sampling and the coarse travel tiers are game assumptions, never population/cost estimates.
const prefectureRows = [
  ['北海道',4],['青森県',3],['岩手県',3],['宮城県',3],['秋田県',3],['山形県',3],['福島県',3],
  ['茨城県',1],['栃木県',1],['群馬県',1],['埼玉県',1],['千葉県',1],['東京都',0],['神奈川県',1],
  ['新潟県',2],['富山県',2],['石川県',2],['福井県',2],['山梨県',2],['長野県',2],['岐阜県',2],['静岡県',2],['愛知県',2],
  ['三重県',2],['滋賀県',2],['京都府',2],['大阪府',2],['兵庫県',2],['奈良県',2],['和歌山県',2],
  ['鳥取県',3],['島根県',3],['岡山県',3],['広島県',3],['山口県',3],['徳島県',3],['香川県',3],['愛媛県',3],['高知県',3],
  ['福岡県',4],['佐賀県',4],['長崎県',4],['熊本県',4],['大分県',4],['宮崎県',4],['鹿児島県',4],['沖縄県',5]
] as const;
export const PREFECTURES = prefectureRows.map(([name, tier], i) => ({id: `JP-${String(i+1).padStart(2,'0')}`, name, tier}));
export const JP_ADMIN:Record<string,string>=Object.fromEntries(PREFECTURES.map((p,i)=>[p.id,Object.entries(GEOGRAPHY.countries.JP.admin1).find(([,a])=>ascii(a.name)===jpEnglish[i])![0]]));
export const COUNTRIES: Record<string,string> = {JP:'日本',CN:'中國內地',TW:'台灣',HK:'香港',KR:'韓國',ID:'印尼',TH:'泰國',MY:'馬來西亞',VN:'越南',PH:'菲律賓',SG:'新加坡',US:'美國',FR:'法國',PL:'波蘭',BR:'巴西',GB:'英國',DE:'德國',CA:'加拿大',AU:'澳洲',IN:'印度',MX:'墨西哥'};
export type Place = {country: string; prefecture: string | null; urbanicity: 'urban' | 'regional' | 'rural';admin1?:string|null;admin2?:string|null;locality?:string|null;geoBasis?:'current_reference'};
export type Preset = keyof typeof config.presets;
export {config as GEO_CONFIG};
export function sampleCountry(r: RandomState, preset: Preset): string {
  const group = weighted(r, 'origin.country', config.presets[preset]);
  const child = config.children[group as keyof typeof config.children];
  return child ? weighted<string>(r, 'origin.country.child', child) : group;
}
export function generatePlace(r: RandomState, preset: Preset, country?: string, prefecture?: string,detail:{admin1?:string;locality?:string}={},prefix='origin'): Place {
  const chosen = country ?? sampleCountry(r,preset);
  if (!Object.hasOwn(COUNTRIES,chosen)) throw new Error('未知出生地');
  if (prefecture && (chosen !== 'JP' || !PREFECTURES.some(p=>p.id===prefecture))) throw new Error('都道府縣不適用');
  const data=GEOGRAPHY.countries[chosen];
  const pref=chosen==='JP'?prefecture??PREFECTURES[Math.floor(draw(r,`${prefix}.prefecture`)*47)].id:null;
  let a1=chosen==='JP'?JP_ADMIN[pref!]:detail.admin1;
  if(a1&&!Object.hasOwn(data.admin1,a1))throw new Error('第一級地域不屬於所選國家／地區');
  if(!a1){const pool=Object.keys(data.admin1).sort();a1=pool.length?pool[Math.floor(draw(r,`${prefix}.admin1`)*pool.length)]:undefined;}
  const urbanicity=weighted(r,`${prefix}.settlement`,{urban:4,regional:4,rural:2});
  let city:City|undefined;
  if(detail.locality){city=data.cities.find(c=>c[0]===detail.locality);if(!city||city[2]!==a1&&!!a1)throw new Error('城鎮不屬於所選地域');}
  const pool=data.cities.filter(c=>!a1||c[2]===a1);
  if(!city&&urbanicity!=='rural'&&pool.length)city=pool[Math.floor(draw(r,`${prefix}.locality`)*pool.length)];
  const a2pool=Object.keys(data.admin2).filter(code=>code.startsWith(a1+'.')).sort();
  const a2=city?city[3]:a2pool.length?a2pool[Math.floor(draw(r,`${prefix}.admin2`)*a2pool.length)]:null;
  return {country:chosen,prefecture:pref,urbanicity,admin1:a1??null,admin2:a2,locality:city?.[0]??null,geoBasis:'current_reference'};
}
export function areaOptions(country:string):{id:string;name:string}[] {return country==='JP'?PREFECTURES.map(p=>({id:p.id,name:p.name})):Object.entries(GEOGRAPHY.countries[country]?.admin1??{}).map(([id,a])=>({id,name:a.name})).sort((a,b)=>a.name.localeCompare(b.name));}
export function cityOptions(country:string,area:string):City[] {const a1=country==='JP'?JP_ADMIN[area]:area;return (GEOGRAPHY.countries[country]?.cities??[]).filter(c=>!a1||c[2]===a1);}
export function placeName(p: Place): string {
  const data=GEOGRAPHY.countries[p.country];const parts=[COUNTRIES[p.country],p.prefecture?PREFECTURES.find(x=>x.id===p.prefecture)?.name:p.admin1?data?.admin1[p.admin1]?.name:null,p.admin2?data?.admin2[p.admin2]?.name:null,p.locality?data?.cities.find(c=>c[0]===p.locality)?.[1]:null,{urban:'都市',regional:'地方城鎮',rural:'郊外／鄉村'}[p.urbanicity]];
  return [...new Set(parts.filter(Boolean))].join('・');
}
export function travelTier(p: Place): number {
  if(p.country==='JP')return (PREFECTURES.find(x=>x.id===p.prefecture)?.tier??3)+(p.urbanicity==='rural'?1:0);
  const city=GEOGRAPHY.countries[p.country]?.cities.find(c=>c[0]===p.locality);
  if(!city)return ['HK','TW','CN','KR'].includes(p.country)?7:10;
  const rad=(n:number)=>n*Math.PI/180,lat=rad(city[4]),tokyo=rad(35.7),dy=lat-tokyo,dx=rad(city[5]-139.75);
  const km=6371*2*Math.asin(Math.sqrt(Math.sin(dy/2)**2+Math.cos(lat)*Math.cos(tokyo)*Math.sin(dx/2)**2));
  return km<2500?5:km<5000?6:km<8500?7:km<12000?8:10;
}
