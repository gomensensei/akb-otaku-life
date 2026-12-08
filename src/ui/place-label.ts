import {COUNTRIES,GEOGRAPHY,JP_ADMIN,PREFECTURES,placeName as referencePlaceName,type Place} from '../sim/regional-geography';
import native from '../../data/verified/geography/jp-native-labels.json';
const labels:Record<string,string>=native.labels;
// Presentation only. Frozen simulation logs and birthplace IDs are never rewritten.
export function placeName(p:Place):string {
  if(p.country!=='JP')return referencePlaceName(p);
  const data=GEOGRAPHY.countries.JP;
  const area=(kind:'admin1'|'admin2',code:string|null|undefined)=>code?labels[data[kind][code]?.geonameId]??data[kind][code]?.name:null;
  const parts=[COUNTRIES.JP,p.prefecture?PREFECTURES.find(x=>x.id===p.prefecture)?.name:area('admin1',p.admin1),p.postalMunicipality,p.postalTown,area('admin2',p.admin2),p.locality?labels[p.locality]??data.cities.find(c=>c[0]===p.locality)?.[1]:null,{urban:'都市',regional:'地方城鎮',rural:'郊外／鄉村'}[p.urbanicity]];
  return [...new Set(parts.filter(Boolean))].join('・');
}


let recordedJapanesePlaces: Map<string, string | null> | undefined;

function japanesePlaceIndex(): Map<string, string | null> {
  if (recordedJapanesePlaces) return recordedJapanesePlaces;
  const index = new Map<string, string | null>();
  const data = GEOGRAPHY.countries.JP;
  const prefectures = new Map(PREFECTURES.map(p => [JP_ADMIN[p.id], p.name]));
  const join = (parts: (string | null | undefined)[]) => [...new Set(parts.filter(Boolean))].join('・');

  function add(admin1: string, admin2?: string | null, city?: {id: string; name: string}) {
    const pref = prefectures.get(admin1);
    if (!pref) return;
    const area = admin2 ? data.admin2[admin2] : undefined;
    const stored = join(['日本', pref, area?.name, city?.name]);
    const displayed = join(['日本', pref, area && (labels[area.geonameId] ?? area.name),
      city && (labels[city.id] ?? city.name)]);
    // Two identical spellings in different townships may have different kanji.
    // Only replace a whole geographic path when it identifies one display name.
    if (index.has(stored) && index.get(stored) !== displayed) index.set(stored, null);
    else index.set(stored, displayed);
  }

  for (const code of Object.keys(data.admin2)) add(code.slice(0, code.lastIndexOf('.')), code);
  for (const [id, name, admin1, admin2] of data.cities) {
    if (admin1) add(admin1, admin2, {id, name});
  }
  recordedJapanesePlaces = index;
  return index;
}

/** Resolve the location written at the time, including past homes after a move. */
export function displayRecordedPlaces(text: string): string {
  if (!text.includes('日本・')) return text;
  return text.replace(/日本・[^。；，：\n]{1,160}?(?=・(?:都市|地方城鎮|郊外／鄉村))/gu,
    place => japanesePlaceIndex().get(place) ?? place);
}
