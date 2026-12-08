export const JOURNAL_127_VERSION = 'growth-0.127.0';
export const JOURNAL_128_VERSION = 'growth-0.128.0';

export const JOURNAL_129_VERSION = 'growth-0.129.0';

export const JOURNAL_130_VERSION = 'growth-0.130.0';
export const JOURNAL_131_VERSION = 'growth-0.131.0';
export const JOURNAL_132_VERSION = 'growth-0.132.0';
export const JOURNAL_133_VERSION='growth-0.133.0';
export const JOURNAL_134_VERSION='growth-0.134.0';
export const JOURNAL_135_VERSION='growth-0.135.0';
export const JOURNAL_136_VERSION='growth-0.136.0';
export const JOURNAL_137_VERSION='growth-0.137.0';
export const JOURNAL_138_VERSION='growth-0.138.0';
export const JOURNAL_139_VERSION='growth-0.139.0';
export const JOURNAL_140_VERSION='growth-0.140.0';
export const JOURNAL_141_VERSION='growth-0.141.0';
export const JOURNAL_142_VERSION='growth-0.142.0';
export const JOURNAL_143_VERSION='growth-0.143.0';
export const JOURNAL_144_VERSION='growth-0.144.0';
export const JOURNAL_145_VERSION='growth-0.145.0';
export const JOURNAL_146_VERSION='growth-0.146.0';
export const JOURNAL_147_VERSION='growth-0.147.0';
export const JOURNAL_148_VERSION='growth-0.148.0';
export const hasRememberedYears=(version:string)=>version===JOURNAL_148_VERSION;
export const hasLightYears=(version:string)=>version===JOURNAL_147_VERSION || hasRememberedYears(version);
export const hasPairedYears=(version:string)=>version===JOURNAL_146_VERSION || hasLightYears(version);
export const hasAppointmentPages=(version:string)=>version===JOURNAL_145_VERSION || hasPairedYears(version);
export const hasResponsePages=(version:string)=>version===JOURNAL_144_VERSION || hasAppointmentPages(version);
export const hasChoicePages=(version:string)=>version===JOURNAL_143_VERSION || hasResponsePages(version);
export const hasErrandPages=(version:string)=>version===JOURNAL_142_VERSION || hasChoicePages(version);
export const hasLaterPages=(version:string)=>version===JOURNAL_141_VERSION || hasErrandPages(version);
export const hasPersonalScenes=(version:string)=>version===JOURNAL_140_VERSION || hasLaterPages(version);
export const hasLostShifts=(version:string)=>version===JOURNAL_139_VERSION || hasPersonalScenes(version);
export const hasOldFriends=(version:string)=>version===JOURNAL_138_VERSION || hasLostShifts(version);
export const hasAttachments=(version:string)=>version===JOURNAL_137_VERSION || hasOldFriends(version);
export const hasRegions=(version:string)=>version===JOURNAL_136_VERSION || hasAttachments(version);
export const hasGeneration=(version:string)=>version===JOURNAL_135_VERSION || hasRegions(version);
export const hasSupper=(version:string)=>version===JOURNAL_134_VERSION || hasGeneration(version);
export const hasCrossings=(version:string)=>version===JOURNAL_133_VERSION || hasSupper(version);
export const hasExperiences=(version:string)=>version===JOURNAL_132_VERSION || hasCrossings(version);
export const hasEveryday=(version:string)=>version===JOURNAL_131_VERSION || hasExperiences(version);
export function hasFanPaths(version:string):boolean {
  return version===JOURNAL_130_VERSION || hasEveryday(version);
}
export function hasOrigins(version:string):boolean {
  return version===JOURNAL_129_VERSION || hasFanPaths(version);
}

export function hasMidlifeJournal(version: string): boolean {
  return version === JOURNAL_128_VERSION || hasOrigins(version);
}

export function hasStoryJournal(version: string): boolean {
  return version === JOURNAL_127_VERSION || hasMidlifeJournal(version);
}

export function heavyStoriesAllowed(s:{version:string;config:{healthStories:boolean};annual?:{heavyHealthConsent?:boolean}}):boolean{
  return hasEveryday(s.version)?s.annual?.heavyHealthConsent??s.config.healthStories:s.config.healthStories;
}
