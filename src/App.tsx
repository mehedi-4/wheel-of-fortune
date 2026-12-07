import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Pencil,
  RefreshCw,
  RotateCcw,
  Shuffle,
  UserPlus,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { TOPICS, drawRandomTopics } from './data/topics';
import type { Participant, SessionPhase, Topic } from './types';
import { FortuneWheel } from './components/FortuneWheel';
import { TopicsDrawer } from './components/TopicsDrawer';
import { AssignmentsView } from './components/AssignmentsView';
import { DEFAULT_PREP_MINUTES, PrepTimerView } from './components/PrepTimerView';
import { StageTimerView } from './components/StageTimerView';
import { playPrepWarningChime, playTimerCompleteChime } from './utils/sound';
import { dequeueActiveSpinner, formatTime, requeueForRespin } from './utils/wheelMath';

const NAMES_STORAGE_KEY = 'speakcircle:participants:v2';
const MAX_PARTICIPANTS = 8;

function loadInitialNames(): string[] {
  try {
    const raw = window.localStorage.getItem(NAMES_STORAGE_KEY);
    if (!raw) return ['Participant 1'];
    const parsed = JSON.parse(raw);
    if (
      Array.isArray(parsed) &&
      parsed.length >= 1 &&
      parsed.length <= MAX_PARTICIPANTS &&
      parsed.every((item) => typeof item === 'string' && item.trim().length > 0)
    ) {
      return parsed.map((s) => s.trim());
    }
  } catch {
    // Fallback cleanly when storage is unavailable
  }
  return ['Participant 1'];
}

function createInitialParticipants(): Participant[] {
  return loadInitialNames().map((name, idx) => ({
    id: idx + 1,
    name,
    topicId: null,
    spinOrder: null
  }));
}

export default function App() {
  const [phase, setPhase] = useState<SessionPhase>('wheel');
  const [drawnTopics, setDrawnTopics] = useState<Topic[]>(() => drawRandomTopics(TOPICS, 20));
  const [participants, setParticipants] = useState<Participant[]>(() => createInitialParticipants());
  const [spinQueue, setSpinQueue] = useState<number[]>(() =>
    participants.map((p) => p.id)
  );
  const nextIdRef = useRef<number>(
    participants.reduce((max, p) => Math.max(max, p.id), 0) + 1
  );
  const nextSpinOrderRef = useRef<number>(1);
  const [editingIds, setEditingIds] = useState<Set<number>>(() => new Set());
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [lastResult, setLastResult] = useState<{ participantName: string; topic: Topic } | null>(null);
  const [confirmRedraw, setConfirmRedraw] = useState<boolean>(false);

  // Persistent Prep timer state (defaults to 20 minutes; started manually)
  const [prepMinutes, setPrepMinutes] = useState<number>(DEFAULT_PREP_MINUTES);
  const [prepRemaining, setPrepRemaining] = useState<number>(DEFAULT_PREP_MINUTES * 60);
  const [prepRunning, setPrepRunning] = useState<boolean>(false);
  const prepDeadlineRef = useRef<number>(Date.now() + DEFAULT_PREP_MINUTES * 60 * 1000);
  const prepWarnedRef = useRef<boolean>(false);
  const prepCompletedRef = useRef<boolean>(false);

  // Persistent Stage timer state
  const [stageMinutes, setStageMinutes] = useState<number>(5);
  const [stageActiveIdx, setStageActiveIdx] = useState<number>(0);
  const [stageCompletedIds, setStageCompletedIds] = useState<Set<number>>(() => new Set());
  const [stageRemaining, setStageRemaining] = useState<number>(5 * 60);
  const [stageRunning, setStageRunning] = useState<boolean>(false);
  const stageDeadlineRef = useRef<number>(Date.now() + 5 * 60 * 1000);
  const stageWarnedRef = useRef<boolean>(false);
  const stageCompletedRef = useRef<boolean>(false);

  const soundEnabledRef = useRef<boolean>(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const redrawTimerRef = useRef<number | null>(null);

  const topicsById = useMemo(() => {
    const map = new Map<number, Topic>();
    for (const topic of TOPICS) {
      map.set(topic.id, topic);
    }
    return map;
  }, []);

  const claimedByTopicId = useMemo(() => {
    const map = new Map<number, { participantName: string; order: number }>();
    participants.forEach((p, idx) => {
      if (p.topicId !== null) {
        map.set(p.topicId, {
          participantName: p.name.trim() || `Participant ${idx + 1}`,
          order: p.spinOrder ?? idx + 1
        });
      }
    });
    return map;
  }, [participants]);

  const assignedCount = useMemo(
    () => participants.filter((p) => p.topicId !== null).length,
    [participants]
  );

  const allDone = participants.length >= 1 && assignedCount === participants.length;
  const activeParticipantId = spinQueue[0] ?? null;
  const activeParticipant = useMemo(
    () =>
      activeParticipantId !== null
        ? participants.find((p) => p.id === activeParticipantId) ?? null
        : null,
    [participants, activeParticipantId]
  );

  useEffect(() => {
    try {
      const names = participants.map((p, i) => p.name.trim() || `Participant ${i + 1}`);
      window.localStorage.setItem(NAMES_STORAGE_KEY, JSON.stringify(names));
    } catch {
      // Ignore storage failures
    }
  }, [participants]);

  useEffect(() => {
    return () => {
      if (redrawTimerRef.current !== null) window.clearTimeout(redrawTimerRef.current);
    };
  }, []);

  // Prep countdown interval
  useEffect(() => {
    if (!prepRunning) return;
    prepDeadlineRef.current = Date.now() + prepRemaining * 1000;
    const warningThreshold = Math.min(120, Math.floor(prepMinutes * 60 * 0.2));

    const tick = () => {
      const msLeft = Math.max(0, prepDeadlineRef.current - Date.now());
      const nextSeconds = Math.ceil(msLeft / 1000);
      setPrepRemaining(nextSeconds);

      if (nextSeconds <= warningThreshold && nextSeconds > 0 && !prepWarnedRef.current) {
        prepWarnedRef.current = true;
        if (soundEnabledRef.current) playPrepWarningChime();
      }
      if (nextSeconds === 0 && !prepCompletedRef.current) {
        prepCompletedRef.current = true;
        setPrepRunning(false);
        if (soundEnabledRef.current) playTimerCompleteChime();
      }
    };

    const interval = window.setInterval(tick, 200);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prepRunning, prepMinutes]);

  // Stage countdown interval
  useEffect(() => {
    if (!stageRunning) return;
    stageDeadlineRef.current = Date.now() + stageRemaining * 1000;

    const tick = () => {
      const msLeft = Math.max(0, stageDeadlineRef.current - Date.now());
      const nextSeconds = Math.ceil(msLeft / 1000);
      setStageRemaining(nextSeconds);

      if (nextSeconds <= 30 && nextSeconds > 0 && !stageWarnedRef.current) {
        stageWarnedRef.current = true;
        if (soundEnabledRef.current) playPrepWarningChime();
      }
      if (nextSeconds === 0 && !stageCompletedRef.current) {
        stageCompletedRef.current = true;
        setStageRunning(false);
        if (soundEnabledRef.current) playTimerCompleteChime();
      }
    };

    const interval = window.setInterval(tick, 200);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageRunning]);

  useEffect(() => {
    const baseTitle = 'SpeakCircle — IELTS & Scholarship Speaking Wheel';
    if (prepRunning) {
      document.title = `${formatTime(prepRemaining)} · Prep — SpeakCircle`;
    } else if (stageRunning) {
      const safeIdx = Math.min(stageActiveIdx, Math.max(0, participants.length - 1));
      const speakerName = participants[safeIdx]?.name || 'Stage';
      document.title = `${formatTime(stageRemaining)} · ${speakerName} — SpeakCircle`;
    } else {
      document.title = baseTitle;
    }
  }, [prepRunning, prepRemaining, stageRunning, stageRemaining, stageActiveIdx, participants]);

  const resetAllTimers = useCallback(() => {
    setPrepRunning(false);
    prepWarnedRef.current = false;
    prepCompletedRef.current = false;
    setPrepRemaining(prepMinutes * 60);

    setStageRunning(false);
    setStageActiveIdx(0);
    setStageCompletedIds(new Set());
    stageWarnedRef.current = false;
    stageCompletedRef.current = false;
    setStageRemaining(stageMinutes * 60);
  }, [prepMinutes, stageMinutes]);

  const handleNameChange = (id: number, value: string) => {
    setParticipants((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name: value } : p))
    );
  };

  const handleNameBlur = (id: number, idx: number) => {
    setParticipants((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, name: p.name.trim() || `Participant ${idx + 1}` } : p
      )
    );
  };

  const toggleEditName = (id: number) => {
    setEditingIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAddParticipant = () => {
    if (isSpinning || participants.length >= MAX_PARTICIPANTS) return;
    const id = nextIdRef.current++;
    const nextNumber = participants.length + 1;
    setParticipants((prev) => [
      ...prev,
      { id, name: `Participant ${nextNumber}`, topicId: null, spinOrder: null }
    ]);
    setSpinQueue((prev) => [...prev, id]);
    setEditingIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handleRemoveParticipant = (id: number) => {
    if (isSpinning || participants.length <= 1) return;
    setParticipants((prev) => prev.filter((p) => p.id !== id));
    setSpinQueue((prev) => prev.filter((qId) => qId !== id));
    setEditingIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setLastResult(null);
  };

  const handleRespinParticipant = (id: number) => {
    if (isSpinning) return;
    const clearedParticipant = participants.find((p) => p.id === id);
    if (!clearedParticipant || clearedParticipant.topicId === null) return;

    setParticipants((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, topicId: null, spinOrder: null } : p
      )
    );
    setSpinQueue((prev) => requeueForRespin(prev, id));
    setLastResult((prev) =>
      prev && prev.topic.id === clearedParticipant.topicId ? null : prev
    );
    resetAllTimers();
  };

  const handleSpinStart = useCallback(() => {
    setConfirmRedraw(false);
    setEditingIds(new Set());
    setIsSpinning(true);
    setParticipants((prev) =>
      prev.map((p, idx) => ({
        ...p,
        name: p.name.trim() || `Participant ${idx + 1}`
      }))
    );
  }, []);

  const handleSpinComplete = useCallback(
    (topic: Topic) => {
      setIsSpinning(false);
      const targetId = spinQueue[0];
      if (targetId === undefined) return;

      const orderNum = nextSpinOrderRef.current++;
      setSpinQueue((prev) => dequeueActiveSpinner(prev));

      setParticipants((prev) => {
        const idx = prev.findIndex((p) => p.id === targetId);
        if (idx === -1) return prev;

        const targetName = prev[idx].name.trim() || `Participant ${idx + 1}`;
        setLastResult({ participantName: targetName, topic });

        return prev.map((p) =>
          p.id === targetId
            ? { ...p, name: targetName, topicId: topic.id, spinOrder: orderNum }
            : p
        );
      });
    },
    [spinQueue]
  );

  const startFreshRound = useCallback(() => {
    setConfirmRedraw(false);
    setIsSpinning(false);
    setLastResult(null);
    nextSpinOrderRef.current = 1;
    setDrawnTopics(drawRandomTopics(TOPICS, 20));
    setParticipants((prev) => {
      const reset = prev.map((p, idx) => ({
        id: p.id,
        name: p.name.trim() || `Participant ${idx + 1}`,
        topicId: null,
        spinOrder: null
      }));
      setSpinQueue(reset.map((p) => p.id));
      return reset;
    });
    setEditingIds(new Set());
    resetAllTimers();
    setPhase('wheel');
  }, [resetAllTimers]);

  const resetCurrentSpinsOnly = () => {
    if (isSpinning) return;
    setLastResult(null);
    nextSpinOrderRef.current = 1;
    setParticipants((prev) => {
      const reset = prev.map((p) => ({ ...p, topicId: null, spinOrder: null }));
      setSpinQueue(reset.map((p) => p.id));
      return reset;
    });
    resetAllTimers();
    setPhase('wheel');
  };

  const handleDrawNew20Click = () => {
    if (isSpinning) return;
    if (assignedCount === 0 || confirmRedraw) {
      startFreshRound();
      return;
    }
    setConfirmRedraw(true);
    if (redrawTimerRef.current !== null) window.clearTimeout(redrawTimerRef.current);
    redrawTimerRef.current = window.setTimeout(() => setConfirmRedraw(false), 3500);
  };

  const navigatePhase = (nextPhase: SessionPhase) => {
    if (isSpinning) return;
    if (nextPhase !== 'wheel' && !allDone) return;
    setPhase(nextPhase);
  };

  const handleResetPrep = () => {
    setPrepRunning(false);
    prepWarnedRef.current = false;
    prepCompletedRef.current = false;
    setPrepRemaining(prepMinutes * 60);
  };

  const handleChangePrepMinutes = (nextMin: number) => {
    const clamped = Math.min(60, Math.max(1, nextMin));
    setPrepMinutes(clamped);
    setPrepRunning(false);
    prepWarnedRef.current = false;
    prepCompletedRef.current = false;
    setPrepRemaining(clamped * 60);
  };

  const handleChangeStageMinutes = (nextMin: number) => {
    const clamped = Math.min(30, Math.max(1, nextMin));
    setStageMinutes(clamped);
    setStageRunning(false);
    stageWarnedRef.current = false;
    stageCompletedRef.current = false;
    setStageRemaining(clamped * 60);
  };

  const handleSelectSpeaker = (index: number) => {
    setStageActiveIdx(index);
    setStageRunning(false);
    stageWarnedRef.current = false;
    stageCompletedRef.current = false;
    setStageRemaining(stageMinutes * 60);
  };

  const handleToggleStageRun = () => {
    if (stageRemaining === 0) {
      stageWarnedRef.current = false;
      stageCompletedRef.current = false;
      setStageRemaining(stageMinutes * 60);
      setStageRunning(true);
    } else {
      setStageRunning((prev) => !prev);
    }
  };

  const handleResetSpeaker = () => {
    setStageRunning(false);
    stageWarnedRef.current = false;
    stageCompletedRef.current = false;
    setStageRemaining(stageMinutes * 60);
  };

  const handleDoneAndNext = () => {
    const safeIdx = Math.min(stageActiveIdx, Math.max(0, participants.length - 1));
    const speaker = participants[safeIdx];
    if (!speaker) return;
    setStageCompletedIds((prev) => {
      const next = new Set(prev);
      next.add(speaker.id);
      return next;
    });
    if (safeIdx < participants.length - 1) {
      setStageActiveIdx(safeIdx + 1);
      setStageRunning(false);
      stageWarnedRef.current = false;
      stageCompletedRef.current = false;
      setStageRemaining(stageMinutes * 60);
    } else {
      setStageRunning(false);
    }
  };

  const getBottomBar = () => {
    if (phase === 'wheel') {
      const remainingSpins = participants.length - assignedCount;
      return {
        prevLabel: null,
        onPrev: null,
        note: allDone
          ? participants.length === 1
            ? 'Participant has a topic. Click View Assignment to review.'
            : `All ${participants.length} participants have their topics. Click View Assignment to review.`
          : `${remainingSpins} spin${remainingSpins === 1 ? '' : 's'} remaining from the 20 selected topics.`,
        nextLabel: 'View Assignment',
        nextDisabled: !allDone || isSpinning,
        onNext: () => navigatePhase('assignments')
      };
    }
    if (phase === 'assignments') {
      return {
        prevLabel: 'Previous',
        onPrev: () => navigatePhase('wheel'),
        note: 'Review your assignments, then click Next to choose preparation time and start the clock.',
        nextLabel: 'Next: Prep Time',
        nextDisabled: false,
        onNext: () => navigatePhase('prep')
      };
    }
    if (phase === 'prep') {
      return {
        prevLabel: 'Previous',
        onPrev: () => navigatePhase('assignments'),
        note: 'When preparation wraps up, click Next to choose stage minutes and time each speaker.',
        nextLabel: 'Next: Stage Time',
        nextDisabled: false,
        onNext: () => navigatePhase('stage')
      };
    }
    return {
      prevLabel: 'Previous',
      onPrev: () => navigatePhase('prep'),
      note: 'After presentations finish, discuss and evaluate each other directly offline.',
      nextLabel: 'Start Fresh Round',
      nextDisabled: false,
      onNext: startFreshRound
    };
  };

  const bottomBar = getBottomBar();

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand-group">
          <div className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="12" r="9" />
              <line x1="12" y1="3" x2="12" y2="12" />
              <line x1="12" y1="12" x2="18.5" y2="16" />
              <circle cx="12" cy="12" r="2" fill="currentColor" />
            </svg>
          </div>
          <div>
            <div className="brand-title">SpeakCircle</div>
            <div className="brand-subtitle">{TOPICS.length}-Topic IELTS &amp; Scholarship Forum</div>
          </div>
        </div>

        <nav className="phase-nav" aria-label="Practice phases">
          <button
            type="button"
            className={`phase-step${phase === 'wheel' ? ' is-active' : allDone ? ' is-complete' : ''}`}
            onClick={() => navigatePhase('wheel')}
            disabled={isSpinning}
          >
            Wheel Draw
          </button>
          <button
            type="button"
            className={`phase-step${phase === 'assignments' ? ' is-active' : allDone ? ' is-complete' : ''}`}
            onClick={() => navigatePhase('assignments')}
            disabled={!allDone || isSpinning}
          >
            Assignments
          </button>
          <button
            type="button"
            className={`phase-step${phase === 'prep' ? ' is-active' : allDone ? ' is-complete' : ''}`}
            onClick={() => navigatePhase('prep')}
            disabled={!allDone || isSpinning}
          >
            {prepMinutes}:00 Prep
          </button>
          <button
            type="button"
            className={`phase-step${phase === 'stage' ? ' is-active' : allDone ? ' is-complete' : ''}`}
            onClick={() => navigatePhase('stage')}
            disabled={!allDone || isSpinning}
          >
            Stage Time
          </button>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className={`shell-btn${confirmRedraw ? ' is-confirm' : ''}`}
            onClick={handleDrawNew20Click}
            disabled={isSpinning}
            title={`Select 20 fresh random topics from the ${TOPICS.length}-topic bank`}
          >
            <Shuffle size={16} />
            {confirmRedraw ? 'Confirm Draw New 20?' : 'Draw New 20'}
          </button>

          <button
            type="button"
            className="shell-btn"
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute wheel ticks and chimes' : 'Enable wheel ticks and chimes'}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            {soundEnabled ? 'Sound On' : 'Muted'}
          </button>
        </div>
      </header>

      <main className="workspace">
        {phase === 'wheel' && (
          <div className="wheel-layout phase-enter">
            <FortuneWheel
              drawnTopics={drawnTopics}
              totalPoolSize={TOPICS.length}
              claimedByTopicId={claimedByTopicId}
              activeParticipant={activeParticipant}
              totalParticipants={participants.length}
              allDone={allDone}
              isSpinning={isSpinning}
              soundEnabled={soundEnabled}
              lastResult={lastResult}
              onSpinStart={handleSpinStart}
              onSpinComplete={handleSpinComplete}
              onOpenTopicsDrawer={() => setDrawerOpen(true)}
            />

            <section className="roster-panel" aria-label="Participants">
              <div className="panel-header-row">
                <div>
                  <h2 className="section-heading">Participants</h2>
                  <p className="section-sub">
                    Add 1 to 8 participants, click a name to edit, then spin in turn
                  </p>
                </div>
                <span className="pool-pill tabular-nums">
                  {assignedCount} / {participants.length} Spun
                </span>
              </div>

              <div className="roster-list">
                {participants.map((participant, idx) => {
                  const topic = participant.topicId ? topicsById.get(participant.topicId) : null;
                  const queuePos = spinQueue.indexOf(participant.id);
                  const isActive = !allDone && queuePos === 0;
                  const isClaimed = topic !== null && topic !== undefined;
                  const isEditing = editingIds.has(participant.id);

                  return (
                    <article
                      key={participant.id}
                      className={`participant-card${isActive ? ' is-active' : ''}${isClaimed ? ' is-claimed' : ''}`}
                    >
                      <div className="participant-badge tabular-nums">
                        {isClaimed ? <Check size={17} strokeWidth={2.5} /> : idx + 1}
                      </div>

                      <div className="participant-body">
                        <div className="participant-name-row">
                          {isEditing && !isSpinning ? (
                            <input
                              type="text"
                              className="name-input"
                              value={participant.name}
                              maxLength={28}
                              autoFocus
                              placeholder={`Participant ${idx + 1}`}
                              aria-label={`Participant ${idx + 1} name`}
                              onChange={(e) => handleNameChange(participant.id, e.target.value)}
                              onFocus={(e) => e.currentTarget.select()}
                              onBlur={() => {
                                handleNameBlur(participant.id, idx);
                                setEditingIds((prev) => {
                                  const next = new Set(prev);
                                  next.delete(participant.id);
                                  return next;
                                });
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === 'Escape') {
                                  handleNameBlur(participant.id, idx);
                                  toggleEditName(participant.id);
                                }
                              }}
                            />
                          ) : (
                            <button
                              type="button"
                              className="name-trigger"
                              disabled={isSpinning}
                              onClick={() => toggleEditName(participant.id)}
                              aria-label={`Edit ${participant.name} name`}
                            >
                              <span className="name-display">{participant.name}</span>
                              {!isSpinning && <Pencil size={14} className="name-pencil" aria-hidden="true" />}
                            </button>
                          )}
                        </div>

                        {topic ? (
                          <p className="participant-topic-line is-assigned-topic" title={topic.wheelLabel}>
                            <strong className="participant-topic-name">{topic.wheelLabel}</strong>
                            <span className="participant-topic-cat"> · {topic.category}</span>
                          </p>
                        ) : (
                          <p className="participant-topic-line">
                            {isActive
                              ? 'Your turn on the wheel — click Spin'
                              : `Queued #${queuePos + 1} in spin order`}
                          </p>
                        )}
                      </div>

                      <div className="participant-actions">
                        <span className="status-chip">
                          {isClaimed
                            ? 'Assigned'
                            : isActive
                              ? isSpinning
                                ? 'Spinning'
                                : 'Up Next'
                              : 'Waiting'}
                        </span>
                        {isClaimed && !isSpinning && (
                          <button
                            type="button"
                            className="respin-icon-trigger"
                            onClick={() => handleRespinParticipant(participant.id)}
                            aria-label={`Re-spin topic for ${participant.name}`}
                            title={`Clear topic and re-spin for ${participant.name}`}
                          >
                            <RotateCcw size={14} />
                          </button>
                        )}
                        {participants.length > 1 && !isSpinning && (
                          <button
                            type="button"
                            className="remove-participant-btn"
                            onClick={() => handleRemoveParticipant(participant.id)}
                            aria-label={`Remove ${participant.name}`}
                            title={`Remove ${participant.name}`}
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              <button
                type="button"
                className="add-participant-btn"
                onClick={handleAddParticipant}
                disabled={isSpinning || participants.length >= MAX_PARTICIPANTS}
              >
                <UserPlus size={17} />
                {participants.length >= MAX_PARTICIPANTS
                  ? 'Maximum 8 Participants Reached'
                  : `Add Participant (${participants.length} / ${MAX_PARTICIPANTS})`}
              </button>

              <div className="roster-footer-tools">
                <button
                  type="button"
                  className="subtle-btn"
                  onClick={resetCurrentSpinsOnly}
                  disabled={assignedCount === 0 || isSpinning}
                >
                  <RotateCcw size={15} />
                  Re-spin Same 20 Topics
                </button>

                <button
                  type="button"
                  className="subtle-btn"
                  onClick={() =>
                    setEditingIds((prev) =>
                      prev.size === participants.length
                        ? new Set()
                        : new Set(participants.map((p) => p.id))
                    )
                  }
                  disabled={isSpinning}
                >
                  <Pencil size={15} />
                  {editingIds.size === participants.length ? 'Done Editing' : 'Edit All Names'}
                </button>
              </div>
            </section>
          </div>
        )}

        {phase === 'assignments' && (
          <AssignmentsView participants={participants} topicsById={topicsById} />
        )}

        {phase === 'prep' && (
          <PrepTimerView
            participants={participants}
            topicsById={topicsById}
            prepMinutes={prepMinutes}
            remainingSeconds={prepRemaining}
            isRunning={prepRunning}
            onChangePrepMinutes={handleChangePrepMinutes}
            onToggleRun={() => {
              if (prepRemaining > 0) setPrepRunning((prev) => !prev);
            }}
            onReset={handleResetPrep}
          />
        )}

        {phase === 'stage' && (
          <StageTimerView
            participants={participants}
            topicsById={topicsById}
            stageMinutes={stageMinutes}
            activeIdx={stageActiveIdx}
            completedIds={stageCompletedIds}
            remainingSeconds={stageRemaining}
            isRunning={stageRunning}
            onChangeStageMinutes={handleChangeStageMinutes}
            onSelectSpeaker={handleSelectSpeaker}
            onToggleRun={handleToggleStageRun}
            onResetSpeaker={handleResetSpeaker}
            onDoneAndNext={handleDoneAndNext}
            onStartFreshRound={startFreshRound}
          />
        )}
      </main>

      <footer className="bottom-bar">
        <div className="bottom-bar-left">
          {bottomBar.prevLabel && bottomBar.onPrev && (
            <button
              type="button"
              className="prev-corner-btn"
              onClick={bottomBar.onPrev}
            >
              <ArrowLeft size={17} />
              {bottomBar.prevLabel}
            </button>
          )}
          <span className="bottom-note">{bottomBar.note}</span>
        </div>
        <button
          type="button"
          className="next-corner-btn"
          onClick={bottomBar.onNext}
          disabled={bottomBar.nextDisabled}
        >
          {bottomBar.nextLabel}
          {phase === 'stage' ? <RefreshCw size={18} /> : <ArrowRight size={18} />}
        </button>
      </footer>

      <TopicsDrawer
        open={drawerOpen}
        drawnTopics={drawnTopics}
        totalPoolSize={TOPICS.length}
        claimedByTopicId={claimedByTopicId}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
