import { akbSourceLink } from '../world/akb-moments-v108';
import { sourceLink } from '../world/history';
import { schoolSourceLink } from '../world/school-exposure-v09';
import metadata from './playable-source-index.json';

const sources: Record<string, readonly string[]> = metadata;
const escape = (text: string) => text.replace(/[&<>"']/g, value =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[value]!);

export function lookupPlayableSource(id: string) {
  const item = Object.hasOwn(sources, id) ? sources[id] : undefined;
  return item?.length === 2 ? {title: item[0], url: item[1]} : akbSourceLink(id) ?? schoolSourceLink(id) ?? sourceLink(id);
}

export function renderSourceLinks(ids: readonly string[]): string {
  return [...new Set(ids)].map(id => {
    const source = lookupPlayableSource(id);
    if (!source || !/^https?:\/\//i.test(source.url)) return escape(id);
    return `<a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.title)}</a>`;
  }).join(' · ');
}
