import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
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
import { PREP_DURATION_SECONDS, PrepTimerView } from './components/PrepTimerView';
import { StageTimerView } from './components/StageTimerView';
import { playPrepWarningChime, playTimerCompleteChime } from './utils/sound';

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
  const nextIdRef = useRef<number>(
    participants.reduce((max, p) => Math.max(max, p.id), 0) + 1
  );
  const [editingIds, setEditingIds] = useState<Set<number>>(() => new Set());
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [lastResult, setLastResult] = useState<{ participantName: string; topic: Topic } | null>(null);
  const [confirmRedraw, setConfirmRedraw] = useState<boolean>(false);

  // Persistent 20:00 Prep timer state
  const [prepRemaining, setPrepRemaining] = useState<number>(PREP_DURATION_SECONDS);
  const [prepRunning, setPrepRunning] = useState<boolean>(false);
  const [prepStartedOnce, setPrepStartedOnce] = useState<boolean>(false);
  const prepDeadlineRef = useRef<number>(Date.now() + PREP_DURATION_SECONDS * 1000);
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

  const autoAdvanceRef = useRef<number | null>(null);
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
  const activeTurnIndex = useMemo(
    () => participants.findIndex((p) => p.topicId === null),
    [participants]
  );
  const activeParticipant = activeTurnIndex >= 0 ? participants[activeTurnIndex] : null;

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
      if (autoAdvanceRef.current !== null) window.clearTimeout(autoAdvanceRef.current);
      if (redrawTimerRef.current !== null) window.clearTimeout(redrawTimerRef.current);
    };
  }, []);

  // Prep countdown interval
  useEffect(() => {
    if (!prepRunning) return;
    prepDeadlineRef.current = Date.now() + prepRemaining * 1000;

    const tick = () => {
      const msLeft = Math.max(0, prepDeadlineRef.current - Date.now());
      const nextSeconds = Math.ceil(msLeft / 1000);
      setPrepRemaining(nextSeconds);

      if (nextSeconds <= 120 && nextSeconds > 0 && !prepWarnedRef.current) {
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
  }, [prepRunning]);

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

  const clearAutoAdvance = () => {
    if (autoAdvanceRef.current !== null) {
      window.clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
  };

  const resetAllTimers = useCallback(() => {
    setPrepRunning(false);
    setPrepStartedOnce(false);
    prepWarnedRef.current = false;
    prepCompletedRef.current = false;
    setPrepRemaining(PREP_DURATION_SECONDS);

    setStageRunning(false);
    setStageActiveIdx(0);
    setStageCompletedIds(new Set());
    stageWarnedRef.current = false;
    stageCompletedRef.current = false;
    setStageRemaining(stageMinutes * 60);
  }, [stageMinutes]);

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
    clearAutoAdvance();
    const id = nextIdRef.current++;
    const nextNumber = participants.length + 1;
    setParticipants((prev) => [
      ...prev,
      { id, name: `Participant ${nextNumber}`, topicId: null, spinOrder: null }
    ]);
    setEditingIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handleRemoveParticipant = (id: number) => {
    if (isSpinning || participants.length <= 1) return;
    clearAutoAdvance();
    setParticipants((prev) => {
      const filtered = prev.filter((p) => p.id !== id);
      return filtered.map((p, idx) => ({
        ...p,
        spinOrder: p.topicId !== null ? idx + 1 : null
      }));
    });
    setEditingIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setLastResult(null);
  };

  const handleSpinStart = useCallback(() => {
    clearAutoAdvance();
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

  const handleSpinComplete = useCallback((topic: Topic) => {
    setIsSpinning(false);
    setParticipants((prev) => {
      const idx = prev.findIndex((p) => p.topicId === null);
      if (idx === -1) return prev;

      const targetName = prev[idx].name.trim() || `Participant ${idx + 1}`;
      setLastResult({ participantName: targetName, topic });

      const updated = prev.map((p, i) =>
        i === idx
          ? { ...p, name: targetName, topicId: topic.id, spinOrder: idx + 1 }
          : p
      );

      const completedAll = updated.every((p) => p.topicId !== null);
      if (completedAll) {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        autoAdvanceRef.current = window.setTimeout(
          () => setPhase('assignments'),
          reduceMotion ? 500 : 1400
        );
      }

      return updated;
    });
  }, []);

  const startFreshRound = useCallback(() => {
    clearAutoAdvance();
    setConfirmRedraw(false);
    setIsSpinning(false);
    setLastResult(null);
    setDrawnTopics(drawRandomTopics(TOPICS, 20));
    setParticipants((prev) =>
      prev.map((p, idx) => ({
        id: p.id,
        name: p.name.trim() || `Participant ${idx + 1}`,
        topicId: null,
        spinOrder: null
      }))
    );
    setEditingIds(new Set());
    resetAllTimers();
    setPhase('wheel');
  }, [resetAllTimers]);

  const resetCurrentSpinsOnly = () => {
    if (isSpinning) return;
    clearAutoAdvance();
    setLastResult(null);
    setParticipants((prev) =>
      prev.map((p) => ({ ...p, topicId: null, spinOrder: null }))
    );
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
    clearAutoAdvance();
    if (nextPhase !== 'wheel' && !allDone) return;

    if (nextPhase === 'prep' && !prepStartedOnce) {
      setPrepStartedOnce(true);
      setPrepRunning(true);
    }
    setPhase(nextPhase);
  };

  const handleResetPrep = () => {
    prepWarnedRef.current = false;
    prepCompletedRef.current = false;
    setPrepRemaining(PREP_DURATION_SECONDS);
    setPrepStartedOnce(true);
    setPrepRunning(true);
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

  const getBottomAction = () => {
    if (phase === 'wheel') {
      const remainingSpins = participants.length - assignedCount;
      return {
        note: allDone
          ? participants.length === 1
            ? 'Participant has a topic. Proceed to start the 20-minute prep timer.'
            : `All ${participants.length} participants have their topics. Proceed to start the shared 20-minute prep timer.`
          : `${remainingSpins} spin${remainingSpins === 1 ? '' : 's'} remaining from the 20 selected topics.`,
        label: 'Next: Start 20:00 Prep',
        disabled: !allDone || isSpinning,
        onClick: () => navigatePhase('prep')
      };
    }
    if (phase === 'assignments') {
      return {
        note:
          participants.length === 1
            ? 'Ready? Clicking Next begins the 20:00 preparation clock.'
            : `Everyone ready? Clicking Next begins the 20:00 preparation clock for all ${participants.length} participants.`,
        label: 'Next: Start 20:00 Prep',
        disabled: false,
        onClick: () => navigatePhase('prep')
      };
    }
    if (phase === 'prep') {
      return {
        note: 'When preparation wraps up, click Next to choose stage minutes and time each speaker.',
        label: 'Next: Stage Time',
        disabled: false,
        onClick: () => navigatePhase('stage')
      };
    }
    return {
      note: 'After presentations finish, discuss and evaluate each other directly offline.',
      label: 'Start Fresh Round',
      disabled: false,
      onClick: startFreshRound
    };
  };

  const bottomAction = getBottomAction();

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
            20:00 Prep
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
              onGoToAssignments={() => navigatePhase('assignments')}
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
                  const isActive = !allDone && idx === activeTurnIndex;
                  const isClaimed = topic !== null && topic !== undefined;
                  const isEditing = editingIds.has(participant.id);

                  return (
                    <article
                      key={participant.id}
                      className={`participant-card${isActive ? ' is-active' : ''}${isClaimed ? ' is-claimed' : ''}`}
                    >
                      <div className="participant-badge tabular-nums">
                        {isClaimed ? <Check size={20} strokeWidth={2.5} /> : idx + 1}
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
                          <p className="participant-topic-line">
                            <span className="participant-topic-title">
                              {topic.wheelLabel} · {topic.category}
                            </span>
                            {topic.prompt}
                          </p>
                        ) : (
                          <p className="participant-topic-line">
                            {isActive
                              ? 'Your turn on the wheel — click Spin'
                              : `Queued for spin ${idx + 1}`}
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
                        {participants.length > 1 && !isSpinning && (
                          <button
                            type="button"
                            className="remove-participant-btn"
                            onClick={() => handleRemoveParticipant(participant.id)}
                            aria-label={`Remove ${participant.name}`}
                            title={`Remove ${participant.name}`}
                          >
                            <X size={15} />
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
            remainingSeconds={prepRemaining}
            isRunning={prepRunning}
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
        <span className="bottom-note">{bottomAction.note}</span>
        <button
          type="button"
          className="next-corner-btn"
          onClick={bottomAction.onClick}
          disabled={bottomAction.disabled}
        >
          {bottomAction.label}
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
