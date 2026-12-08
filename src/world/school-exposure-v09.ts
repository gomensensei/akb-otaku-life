import data from '../../data/verified/exposure/school-local-news-r12.json';
export const SCHOOL_EXPOSURE=data;
export function schoolTopics(country:string,date:string,seen:readonly string[]=[]){
  return data.topics.filter(t=>{
    const until=new Date(`${t.available_from}T00:00:00Z`);until.setUTCMonth(until.getUTCMonth()+data.game_assumptions.news_relevance_months);
    return t.country===country&&t.available_from<=date&&date<until.toISOString().slice(0,10)&&!seen.includes(t.id);
  });
}
export function schoolTopic(id:string){return data.topics.find(t=>t.id===id);}
export function schoolSourceLink(id:string):{url:string;title:string}|undefined{return data.sources.find(s=>s.source_id===id);}
