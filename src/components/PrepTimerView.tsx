import { Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import type { Participant, Topic } from '../types';
import { formatTime } from '../utils/wheelMath';

export const DEFAULT_PREP_MINUTES = 20;
const PREP_PRESET_MINUTES = [10, 15, 20, 25, 30];

interface PrepTimerViewProps {
  participants: Participant[];
  topicsById: Map<number, Topic>;
  prepMinutes: number;
  remainingSeconds: number;
  isRunning: boolean;
  onChangePrepMinutes: (minutes: number) => void;
  onToggleRun: () => void;
  onReset: () => void;
}

export function PrepTimerView({
  participants,
  topicsById,
  prepMinutes,
  remainingSeconds,
  isRunning,
  onChangePrepMinutes,
  onToggleRun,
  onReset
}: PrepTimerViewProps) {
  const totalSeconds = prepMinutes * 60;
  const progressRatio = totalSeconds > 0 ? 1 - remainingSeconds / totalSeconds : 0;
  const warningThreshold = Math.min(120, Math.floor(totalSeconds * 0.2));
  const isWarning = remainingSeconds > 0 && remainingSeconds <= warningThreshold;
  const isFinished = remainingSeconds === 0;
  const count = participants.length;

  return (
    <section className="prep-layout phase-enter" aria-label="Preparation Timer">
      <div className="duration-toolbar">
        <div>
          <h1 className="section-heading">Preparation Time</h1>
          <p className="section-sub">
            Select preparation duration in minutes — explain simply, as if teaching someone younger
          </p>
        </div>

        <div className="duration-presets" role="group" aria-label="Select preparation duration in minutes">
          <span className="duration-label">Quick set:</span>
          {PREP_PRESET_MINUTES.map((min) => (
            <button
              key={min}
              type="button"
              className="preset-btn tabular-nums"
              onClick={() => onChangePrepMinutes(min)}
            >
              {min}m
            </button>
          ))}

          <div className="stepper-group" aria-label="Active preparation duration in minutes">
            <button
              type="button"
              className="stepper-btn"
              onClick={() => onChangePrepMinutes(prepMinutes - 1)}
              disabled={prepMinutes <= 1}
              aria-label="Decrease preparation minutes"
            >
              <Minus size={16} />
            </button>
            <span className="stepper-value tabular-nums">{prepMinutes} min</span>
            <button
              type="button"
              className="stepper-btn"
              onClick={() => onChangePrepMinutes(prepMinutes + 1)}
              disabled={prepMinutes >= 60}
              aria-label="Increase preparation minutes"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>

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
                  ? 'Final stretch — wrap up your speaking outline'
                  : isRunning
                    ? `${prepMinutes}-minute preparation active${count > 1 ? ` for all ${count} participants` : ''}`
                    : `Preparation timer ready (${prepMinutes} min)`}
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
              {isRunning
                ? 'Pause Clock'
                : remainingSeconds === totalSeconds
                  ? 'Start Clock'
                  : 'Resume Clock'}
            </button>
            <button type="button" className="clock-secondary-btn" onClick={onReset}>
              <RotateCcw size={18} />
              Reset {prepMinutes}:00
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
