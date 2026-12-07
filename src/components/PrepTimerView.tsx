import { Pause, Play, RotateCcw } from 'lucide-react';
import type { Participant, Topic } from '../types';
import { formatTime } from '../utils/wheelMath';

export const PREP_DURATION_SECONDS = 20 * 60;

interface PrepTimerViewProps {
  participants: Participant[];
  topicsById: Map<number, Topic>;
  remainingSeconds: number;
  isRunning: boolean;
  onToggleRun: () => void;
  onReset: () => void;
}

export function PrepTimerView({
  participants,
  topicsById,
  remainingSeconds,
  isRunning,
  onToggleRun,
  onReset
}: PrepTimerViewProps) {
  const progressRatio = 1 - remainingSeconds / PREP_DURATION_SECONDS;
  const isWarning = remainingSeconds > 0 && remainingSeconds <= 120;
  const isFinished = remainingSeconds === 0;
  const count = participants.length;

  return (
    <section className="prep-layout phase-enter" aria-label="20-Minute Preparation Timer">
      <div
        className={`clock-hero${isWarning ? ' is-warning' : ''}${isFinished ? ' is-finished' : ''}`}
      >
        <div className="clock-main-row">
          <div className="clock-readout-block">
            <div className="clock-digits tabular-nums" aria-live="off">
              {formatTime(remainingSeconds)}
            </div>
            <div className="clock-status-text">
              {isFinished
                ? 'Preparation time complete — press Next in the bottom corner for stage speeches'
                : isWarning
                  ? 'Final two minutes — wrap up your speaking outline'
                  : isRunning
                    ? `20-minute preparation active${count > 1 ? ` for all ${count} participants` : ''} — practice explaining simply, as if teaching someone younger`
                    : 'Preparation timer paused'}
            </div>
          </div>

          <div className="clock-controls">
            <button
              type="button"
              className="clock-primary-btn"
              onClick={onToggleRun}
              disabled={isFinished}
            >
              {isRunning ? <Pause size={18} /> : <Play size={18} />}
              {isRunning ? 'Pause Clock' : 'Resume Clock'}
            </button>
            <button type="button" className="clock-secondary-btn" onClick={onReset}>
              <RotateCcw size={18} />
              Reset 20:00
            </button>
          </div>
        </div>

        <div className="progress-track" aria-hidden="true">
          <div
            className="progress-fill"
            style={{ transform: `scaleX(${Math.min(1, Math.max(0, progressRatio))})` }}
          />
        </div>
      </div>

      <div className={`prep-reference-grid${count === 1 ? ' is-single' : ''}`}>
        {participants.map((participant, idx) => {
          const topic = participant.topicId ? topicsById.get(participant.topicId) : null;
          return (
            <article key={participant.id} className="prep-ref-card">
              <div className="prep-ref-head">
                <span className="prep-ref-name">
                  {idx + 1}. {participant.name}
                </span>
                {topic && <span className="category-badge">{topic.category}</span>}
              </div>
              {topic && (
                <>
                  <div className="prep-ref-title">{topic.wheelLabel}</div>
                  <p className="prep-ref-prompt">{topic.prompt}</p>
                </>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
