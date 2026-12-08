import postal from '../../data/verified/geography/jp-postal-neighbourhoods.json';
import {generatePlace, type Place, type Preset} from './regional-geography';
import {draw, weighted, type RandomState} from './random';

// Table 1, Jin (2020), counts in 10,000 views. The unpublished remainder has 11 supported destinations.
const reported = {JP:1010, TH:153, KR:110, ID:85, TW:39, US:38, PH:31, VN:23, HK:18, MY:15};
const remaining = ['CN','SG','FR','PL','BR','GB','DE','CA','AU','IN','MX'];
export const audienceWeights:Record<string,number> = Object.fromEntries([
  ...Object.entries(reported).map(([code,count])=>[code,count*remaining.length] as const),
  ...remaining.map(code=>[code,98] as const),
]);
// Statistics Bureau, population on 2024-10-01, thousands, in JIS prefecture order.
const population = [5043,1165,1145,2248,897,1011,1743,2806,1885,1890,7332,6251,14178,9225,
  2099,997,1098,739,791,1987,1916,3527,7460,1711,1402,2520,8757,5337,1285,880,
  531,642,1831,2714,1281,685,917,1276,656,5092,788,1252,1697,1085,1033,1532,1466];
export const prefectureWeights = Object.fromEntries(population.map((count,i)=>['JP-'+String(i+1).padStart(2,'0'),count]));

export function regionalBirthplace(rng:RandomState, preset:Preset):Place {
  const country=weighted(rng,'regional-birth.country',audienceWeights);
  if(country!=='JP')return generatePlace(rng,preset,country);
  const prefecture=weighted(rng,'regional-birth.prefecture',prefectureWeights) as keyof typeof postal;
  const place=generatePlace(rng,preset,country,prefecture);
  const municipalities=postal[prefecture];
  const row=municipalities[Math.floor(draw(rng,'regional-birth.municipality')*municipalities.length)];
  const town=row[1+Math.floor(draw(rng,'regional-birth.town')*(row.length-1))];
  // Postal and GeoNames identifiers belong to different reference systems.
  const municipality=row[0];
  const settlement=municipality.endsWith('村')?'rural':municipality.endsWith('区') && place.urbanicity==='rural'?'regional':
    municipality.endsWith('町') && place.urbanicity==='urban'?'regional':place.urbanicity;
  return {...place,urbanicity:settlement,admin2:null,locality:null,postalMunicipality:row[0],postalTown:town};
}
