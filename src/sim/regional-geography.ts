import {placeName as legacyName, type Place as LegacyPlace} from './geography';
export * from './geography';
export type Place=LegacyPlace & {postalMunicipality?:string;postalTown?:string};
export function placeName(p:Place):string {
  const label=legacyName(p);
  if(!p.postalTown)return label;
  const pieces=label.split('・');
  pieces.splice(-1,0,p.postalMunicipality!,p.postalTown);
  return pieces.join('・');
}
