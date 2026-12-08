import type { Pending } from '../sim/engine';
import { akbMoment } from '../world/akb-moments-v108';
import { schoolTopic } from '../world/school-exposure-v09';

export interface DecisionHistory {
  label: string;
  dates: [string, string][];
  sources: string[];
  summary?: string;
}

export function decisionHistory(pending: Pending, playerDate: string): DecisionHistory | undefined {
  const topicId = pending.choices.find(choice => choice.effect.schoolTopic)?.effect.schoolTopic;
  const topic = topicId && schoolTopic(topicId);
  if (topic) {
    return {
      label: '同學帶來的本地消息',
      dates: [['消息公布或報道日期', topic.available_from], ['你與同學聊天的日期', playerDate]],
      sources: topic.source_ids,
      summary: topic.summary,
    };
  }

  const eventId = pending.akb?.moment ?? pending.akb?.pool?.moment ?? pending.akb?.echo;
  const moment = eventId && akbMoment(eventId);
  if (!moment) return undefined;
  const knownFrom = moment.publiclyKnownFrom ?? moment.available;
  const dates: [string, string][] = [['史料所列事件日期', moment.date]];
  if (knownFrom !== moment.date) dates.push(['消息可知日期', knownFrom]);
  dates.push(['你此刻的人生日期', playerDate]);
  return {
    label: '當時的公開消息',
    dates,
    sources: [...new Set([...moment.sources, ...(pending.akb?.pool?.sources ?? [])])],
    summary: moment.availabilityNote,
  };
}
