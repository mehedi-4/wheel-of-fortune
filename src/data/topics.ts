import { TOPICS_PART_1 } from './topicsPart1';
import { TOPICS_PART_2 } from './topicsPart2';
import type { Topic } from '../types';

export const TOPICS: Topic[] = [...TOPICS_PART_1, ...TOPICS_PART_2];

/**
 * Fisher-Yates shuffle returning `count` unique random topics from the 250-topic bank.
 */
export function drawRandomTopics(pool: Topic[], count = 20): Topic[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy.slice(0, count);
}
