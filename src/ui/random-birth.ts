import {draw} from '../sim/random';
import type {Config} from '../sim/engine';

// Only initial setup draws here. The resolved config is saved, so replay never re-rolls a birth.
export const BIRTH_DRAW_VERSION='random-birth-1';
export function randomBirth(seed:string,healthStories=false):Config {
  if(!seed.trim()||seed.length>100)throw new Error('無效人生種子');
  const rng={seed,counters:{}};
  return {seed,birthYear:1960+Math.floor(draw(rng,`${BIRTH_DRAW_VERSION}.year`)*53),
    preset:draw(rng,`${BIRTH_DRAW_VERSION}.preset`)<0.5?'conservative':'exploratory',
    healthStories,mode:'FAN_LIFE'};
}
