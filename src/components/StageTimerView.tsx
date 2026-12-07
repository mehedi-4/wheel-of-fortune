import { ArrowRight, Check, Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import type { Participant, Topic } from '../types';
import { formatTime } from '../utils/wheelMath';

interface StageTimerViewProps {
  participants: Participant[];
  topicsById: Map<number, Topic>;
  stageMinutes: number;
  activeIdx: number;
  completedIds: Set<number>;
  remainingSeconds: number;
  isRunning: boolean;
  onChangeStageMinutes: (minutes: number) => void;
  onSelectSpeaker: (index: number) => void;
  onToggleRun: () => void;
  onResetSpeaker: () => void;
  onDoneAndNext: () => void;
  onStartFreshRound: () => void;
}

const PRESET_MINUTES = [2, 3, 5, 7, 10];

export function StageTimerView({
  participants,
  topicsById,
  stageMinutes,
  activeIdx,
  completedIds,
  remainingSeconds,
  isRunning,
  onChangeStageMinutes,
  onSelectSpeaker,
  onToggleRun,
  onResetSpeaker,
  onDoneAndNext,
  onStartFreshRound
}: StageTimerViewProps) {
  const totalSeconds = stageMinutes * 60;
  const safeIdx = Math.min(activeIdx, Math.max(0, participants.length - 1));
  const activeSpeaker = participants[safeIdx] ?? participants[0];
  const activeTopic =
    activeSpeaker?.topicId !== null && activeSpeaker?.topicId !== undefined
      ? topicsById.get(activeSpeaker.topicId)
      : null;

  const allCompleted = completedIds.size >= participants.length;
  const isWarning = remainingSeconds > 0 && remainingSeconds <= 30;
  const isDone = remainingSeconds === 0;
  const progressRatio = totalSeconds > 0 ? 1 - remainingSeconds / totalSeconds : 0;

  return (
    <section className="stage-layout phase-enter" aria-label="Speaker Stage Timers">
      <div className="duration-toolbar">
        <div>
          <h1 className="section-heading">Stage Presentation</h1>
          <p className="section-sub">
            Select speaking duration in minutes, then run each participant’s turn on stage
          </p>
        </div>

        <div className="duration-presets" role="group" aria-label="Select stage duration in minutes">
          <span className="duration-label">Quick set:</span>
          {PRESET_MINUTES.map((min) => (
            <button
              key={min}
              type="button"
              className="preset-btn tabular-nums"
              onClick={() => onChangeStageMinutes(min)}
            >
              {min}m
            </button>
          ))}

          <div className="stepper-group" aria-label="Active stage duration in minutes">
            <button
              type="button"
              className="stepper-btn"
              onClick={() => onChangeStageMinutes(stageMinutes - 1)}
              disabled={stageMinutes <= 1}
              aria-label="Decrease stage minutes"
            >
              <Minus size={16} />
            </button>
            <span className="stepper-value tabular-nums">{stageMinutes} min</span>
            <button
              type="button"
              className="stepper-btn"
              onClick={() => onChangeStageMinutes(stageMinutes + 1)}
              disabled={stageMinutes >= 30}
              aria-label="Increase stage minutes"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="speaker-tabs-grid" role="tablist" aria-label="Speaker queue">
        {participants.map((participant, index) => {
          const topic = participant.topicId ? topicsById.get(participant.topicId) : null;
          const isCurrent = index === safeIdx;
          const isSpeakerDone = completedIds.has(participant.id);
          return (
            <button
              key={participant.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              className={`speaker-tab${isCurrent ? ' is-current' : ''}${isSpeakerDone ? ' is-done' : ''}`}
              onClick={() => onSelectSpeaker(index)}
            >
              <div className="speaker-tab-top">
                <span>
                  {index + 1}. {participant.name}
                </span>
                {isSpeakerDone && <Check size={16} aria-label="Finished" />}
              </div>
              <span className="speaker-tab-topic">
                {topic ? topic.wheelLabel : 'No topic'}
              </span>
            </button>
          );
        })}
      </div>

      {activeSpeaker && (
        <div className="stage-spotlight">
          <div className="stage-prompt-panel">
            <h2 className="spotlight-speaker-name">{activeSpeaker.name} on Stage</h2>
            {activeTopic && (
              <>
                <div className="stage-prompt-meta">
                  <span className="category-badge">{activeTopic.category}</span>
                </div>
                <h3 className="spotlight-topic-title">{activeTopic.wheelLabel}</h3>
                <p className="spotlight-prompt">{activeTopic.prompt}</p>
              </>
            )}
          </div>

          <div
            className={`stage-clock-box${isWarning ? ' is-warning' : ''}${isDone ? ' is-done' : ''}`}
          >
            <div className="stage-digits tabular-nums">{formatTime(remainingSeconds)}</div>
            <div className="clock-status-text">
              {isDone
                ? 'Stage time complete'
                : isWarning
                  ? '30 seconds remaining — begin closing point'
                  : isRunning
                    ? `Speaking turn in progress (${stageMinutes} min)`
                    : `Ready for ${activeSpeaker.name} (${stageMinutes} min)`}
            </div>

            <div className="progress-track" aria-hidden="true">
              <div
                className="progress-fill"
                style={{ transform: `scaleX(${Math.min(1, Math.max(0, progressRatio))})` }}
              />
            </div>

            <div className="stage-clock-controls">
              <button
                type="button"
                className="clock-primary-btn"
                onClick={onToggleRun}
              >
                {isRunning ? <Pause size={18} /> : <Play size={18} />}
                {isRunning
                  ? 'Pause'
                  : remainingSeconds === totalSeconds
                    ? 'Start Timer'
                    : remainingSeconds === 0
                      ? 'Restart'
                      : 'Resume'}
              </button>

              <button
                type="button"
                className="clock-secondary-btn"
                onClick={onResetSpeaker}
              >
                <RotateCcw size={18} />
                Reset
              </button>

              <button
                type="button"
                className="clock-secondary-btn"
                onClick={onDoneAndNext}
              >
                {safeIdx < participants.length - 1 ? 'Next Speaker' : 'Finish Stage'}
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
      )}

      {allCompleted && (
        <div className="offline-eval-banner" role="status">
          <p>
            {participants.length === 1
              ? 'Presentation complete. Review your speaking performance offline, or start a fresh round when ready.'
              : `All ${participants.length} presentations are complete. Continue with your offline peer evaluation together, or start a fresh round when ready.`}
          </p>
          <button type="button" className="spin-cta-btn" onClick={onStartFreshRound}>
            Start Fresh Round (New 20 Topics)
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
