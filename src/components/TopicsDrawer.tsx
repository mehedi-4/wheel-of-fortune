import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Topic } from '../types';

interface TopicsDrawerProps {
  open: boolean;
  drawnTopics: Topic[];
  totalPoolSize: number;
  claimedByTopicId: Map<number, { participantName: string; order: number }>;
  onClose: () => void;
}

export function TopicsDrawer({
  open,
  drawnTopics,
  totalPoolSize,
  claimedByTopicId,
  onClose
}: TopicsDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <div
      className={`drawer-backdrop${open ? ' is-open' : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-hidden={!open}
    >
      <aside
        className="drawer-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="20 Drawn Topics for This Round"
      >
        <div className="drawer-head">
          <div>
            <h2 className="section-heading">20 Topics on the Wheel</h2>
            <p className="section-sub">
              Randomly selected from the {totalPoolSize}-topic IELTS &amp; scholarship bank
            </p>
          </div>
          <button
            type="button"
            className="subtle-btn"
            onClick={onClose}
            aria-label="Close drawn topics drawer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-list">
          {drawnTopics.map((topic, index) => {
            const claimed = claimedByTopicId.get(topic.id);
            return (
              <div
                key={topic.id}
                className={`drawer-topic-item${claimed ? ' is-taken' : ''}`}
              >
                <div className="drawer-topic-top">
                  <span className="tabular-nums">
                    Slice {index + 1} · {topic.category}
                  </span>
                  <span>
                    {claimed
                      ? `Assigned to ${claimed.participantName}`
                      : `Bank #${topic.id}`}
                  </span>
                </div>
                <div className="drawer-topic-title">{topic.wheelLabel}</div>
                <p className="drawer-topic-prompt">{topic.prompt}</p>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
