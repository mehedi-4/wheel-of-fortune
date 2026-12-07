import { describe, expect, it } from 'vitest';
import { TOPICS, drawRandomTopics } from './topics';
import {
  computeSpinTargetRotation,
  dequeueActiveSpinner,
  formatTime,
  getSliceIndexAtPointer,
  pickRandomUnclaimedSlice,
  requeueForRespin
} from '../utils/wheelMath';

describe('275-topic speaking bank', () => {
  it('contains exactly 275 unique topics across 10 categories', () => {
    expect(TOPICS).toHaveLength(275);

    const ids = new Set(TOPICS.map((t) => t.id));
    expect(ids.size).toBe(275);
    for (let id = 1; id <= 275; id++) {
      expect(ids.has(id)).toBe(true);
    }

    const categories = new Set(TOPICS.map((t) => t.category));
    expect(categories.size).toBe(10);

    const prompts = new Set(TOPICS.map((t) => t.prompt.trim()));
    expect(prompts.size).toBe(275);

    const labels = new Set(TOPICS.map((t) => t.wheelLabel.trim()));
    expect(labels.size).toBe(275);

    for (const topic of TOPICS) {
      expect(topic.wheelLabel.length).toBeGreaterThan(3);
      expect(topic.wheelLabel.length).toBeLessThanOrEqual(24);
      expect(topic.prompt.length).toBeGreaterThan(25);
    }

    // Verify user-supplied niche & Bangladesh collections are included
    const joined = TOPICS.map((t) => `${t.wheelLabel} ${t.prompt}`).join(' ');
    expect(joined).toContain('Begum Rokeya');
    expect(joined).toContain('Language Movement of 1952');
    expect(joined).toContain('Point Nemo');
    expect(joined).toContain('Bangladesh Become a Developed Country by 2050');
  });

  it('draws 20 unique random topics for a round', () => {
    const drawn = drawRandomTopics(TOPICS, 20);
    expect(drawn).toHaveLength(20);
    const uniqueIds = new Set(drawn.map((t) => t.id));
    expect(uniqueIds.size).toBe(20);
  });
});

describe('wheel spin alignment and unique claiming math', () => {
  it('lands accurately inside every target slice across arbitrary start rotations', () => {
    for (let start = 0; start < 1440; start += 37) {
      for (let target = 0; target < 20; target++) {
        for (const jitter of [0.18, 0.5, 0.82]) {
          const endRot = computeSpinTargetRotation(start, target, 20, 6, jitter);
          expect(endRot).toBeGreaterThan(start + 5 * 360);
          expect(getSliceIndexAtPointer(endRot, 20)).toBe(target);
        }
      }
    }
  });

  it('never returns an already claimed slice index', () => {
    const claimed = new Set<number>([0, 3, 7, 15]);
    for (let trial = 0; trial < 50; trial++) {
      const picked = pickRandomUnclaimedSlice(20, claimed);
      expect(picked).not.toBeNull();
      expect(claimed.has(picked!)).toBe(false);
    }
  });

  it('formats countdown seconds cleanly', () => {
    expect(formatTime(1200)).toBe('20:00');
    expect(formatTime(65)).toBe('01:05');
    expect(formatTime(0)).toBe('00:00');
  });

  it('queues respin participants behind already-pending participants (1,2,3 -> respin 1 -> 4 then 1)', () => {
    let queue = [1, 2, 3, 4];
    expect(queue[0]).toBe(1);
    queue = dequeueActiveSpinner(queue);
    expect(queue[0]).toBe(2);
    queue = dequeueActiveSpinner(queue);
    expect(queue[0]).toBe(3);
    queue = dequeueActiveSpinner(queue);
    expect(queue).toEqual([4]);

    // Respin participant 1 after 1, 2, 3 spun: 4 goes first, then 1
    queue = requeueForRespin(queue, 1);
    expect(queue).toEqual([4, 1]);
    expect(queue[0]).toBe(4);
    queue = dequeueActiveSpinner(queue);
    expect(queue).toEqual([1]);
    expect(queue[0]).toBe(1);
    queue = dequeueActiveSpinner(queue);
    expect(queue).toEqual([]);
  });
});
