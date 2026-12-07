import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ListFilter, RotateCw } from 'lucide-react';
import type { Participant, Topic } from '../types';
import {
  computeSpinTargetRotation,
  easeOutQuint,
  pickRandomUnclaimedSlice
} from '../utils/wheelMath';
import { playPegTick, playWinChime } from '../utils/sound';

interface FortuneWheelProps {
  drawnTopics: Topic[];
  totalPoolSize: number;
  claimedByTopicId: Map<number, { participantName: string; order: number }>;
  activeParticipant: Participant | null;
  totalParticipants: number;
  allDone: boolean;
  isSpinning: boolean;
  soundEnabled: boolean;
  lastResult: { participantName: string; topic: Topic } | null;
  onSpinStart: () => void;
  onSpinComplete: (topic: Topic) => void;
  onOpenTopicsDrawer: () => void;
  onGoToAssignments: () => void;
}

const SLICE_COUNT = 20;
const SLICE_DEG = 360 / SLICE_COUNT;
const CENTER = 300;
const SLICE_RADIUS = 266;
const RIM_OUTER = 290;

const SLICE_PALETTE: Array<{ fill: string; text: string }> = [
  { fill: '#1D4268', text: '#FFFFFF' },
  { fill: '#0D7362', text: '#FFFFFF' },
  { fill: '#49749C', text: '#FFFFFF' },
  { fill: '#C87A19', text: '#0F2131' }
];

function polarToCartesian(cx: number, cy: number, r: number, wheelAngleDeg: number) {
  const rad = ((wheelAngleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  };
}

function createWedgePath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  return `M ${cx} ${cy} L ${start.x.toFixed(3)} ${start.y.toFixed(3)} A ${r} ${r} 0 0 1 ${end.x.toFixed(3)} ${end.y.toFixed(3)} Z`;
}

export function FortuneWheel({
  drawnTopics,
  totalPoolSize,
  claimedByTopicId,
  activeParticipant,
  totalParticipants,
  allDone,
  isSpinning,
  soundEnabled,
  lastResult,
  onSpinStart,
  onSpinComplete,
  onOpenTopicsDrawer,
  onGoToAssignments
}: FortuneWheelProps) {
  const rotatorRef = useRef<HTMLDivElement | null>(null);
  const rotationRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const tickTimeoutRef = useRef<number | null>(null);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const [pointerTicking, setPointerTicking] = useState(false);

  soundEnabledRef.current = soundEnabled;

  const claimedIndices = new Set<number>();
  drawnTopics.forEach((topic, idx) => {
    if (claimedByTopicId.has(topic.id)) {
      claimedIndices.add(idx);
    }
  });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (tickTimeoutRef.current !== null) window.clearTimeout(tickTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isSpinning && claimedByTopicId.size === 0 && rotatorRef.current) {
      rotationRef.current = 0;
      rotatorRef.current.style.transform = 'rotate3d(0, 0, 1, 0deg)';
    }
  }, [drawnTopics, claimedByTopicId.size, isSpinning]);

  const handleSpin = () => {
    if (isSpinning || allDone || !activeParticipant) return;

    const targetIdx = pickRandomUnclaimedSlice(drawnTopics.length, claimedIndices);
    if (targetIdx === null) return;

    const targetTopic = drawnTopics[targetIdx];
    const startRotation = rotationRef.current;
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const extraTurns = reduceMotion ? 1 : 6 + Math.floor(Math.random() * 2);
    const jitter = 0.22 + Math.random() * 0.56;
    const targetRotation = computeSpinTargetRotation(
      startRotation,
      targetIdx,
      SLICE_COUNT,
      extraTurns,
      jitter
    );
    const durationMs = reduceMotion ? 650 : 4300;

    onSpinStart();

    const startTime = performance.now();
    let lastSliceBoundary = Math.floor(startRotation / SLICE_DEG);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = easeOutQuint(progress);
      const currentRot = startRotation + (targetRotation - startRotation) * eased;

      rotationRef.current = currentRot;
      if (rotatorRef.current) {
        rotatorRef.current.style.transform = `rotate3d(0, 0, 1, ${currentRot.toFixed(3)}deg)`;
      }

      const boundary = Math.floor(currentRot / SLICE_DEG);
      if (boundary > lastSliceBoundary && progress < 0.995) {
        lastSliceBoundary = boundary;
        if (!reduceMotion) {
          setPointerTicking(true);
          if (tickTimeoutRef.current !== null) window.clearTimeout(tickTimeoutRef.current);
          tickTimeoutRef.current = window.setTimeout(() => setPointerTicking(false), 75);
        }
        if (soundEnabledRef.current) {
          playPegTick(1 - progress);
        }
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        setPointerTicking(false);
        if (soundEnabledRef.current) {
          playWinChime();
        }
        onSpinComplete(targetTopic);
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const remainingCount = drawnTopics.length - claimedByTopicId.size;
  const spinNumber = Math.min(totalParticipants, claimedByTopicId.size + 1);

  return (
    <section className="wheel-panel" aria-label="20-Topic Wheel of Fortune">
      <div className="panel-header-row wheel-header-row">
        <div>
          <h1 className="section-heading">Round Wheel</h1>
          <p className="section-sub">20 selected from {totalPoolSize} topics</p>
        </div>
        <div className="wheel-header-tools">
          <span className="pool-pill tabular-nums">
            {remainingCount} / 20 left
          </span>
          <button
            type="button"
            className="subtle-btn"
            onClick={onOpenTopicsDrawer}
            aria-label="Inspect all 20 drawn topics"
          >
            <ListFilter size={16} />
            Inspect 20
          </button>
        </div>
      </div>

      <div className="wheel-stage">
        <div className="wheel-pointer-mount" aria-hidden="true">
          <svg
            width="44"
            height="54"
            viewBox="0 0 44 54"
            className={`wheel-pointer-arm${pointerTicking ? ' is-ticking' : ''}`}
          >
            <circle cx="22" cy="12" r="10" fill="#13293D" />
            <path d="M 12 14 L 32 14 L 22 48 Z" fill="#C87A19" stroke="#13293D" strokeWidth="2.5" />
            <circle cx="22" cy="12" r="4" fill="#F2F4F7" />
          </svg>
        </div>

        <div ref={rotatorRef} className="wheel-rotator">
          <svg viewBox="0 0 600 600" className="wheel-svg" role="img" aria-label="20-slice speaking topic wheel">
            <circle cx={CENTER} cy={CENTER} r={RIM_OUTER} fill="#13293D" />

            {Array.from({ length: 60 }, (_, idx) => {
              const deg = idx * 6;
              const inner = polarToCartesian(CENTER, CENTER, idx % 3 === 0 ? 270 : 275, deg);
              const outer = polarToCartesian(CENTER, CENTER, 284, deg);
              return (
                <line
                  key={`tick-${deg}`}
                  x1={inner.x}
                  y1={inner.y}
                  x2={outer.x}
                  y2={outer.y}
                  stroke={idx % 3 === 0 ? '#C87A19' : 'rgba(242,244,247,0.32)'}
                  strokeWidth={idx % 3 === 0 ? '2' : '1'}
                />
              );
            })}

            {drawnTopics.map((topic, index) => {
              const startDeg = index * SLICE_DEG;
              const endDeg = (index + 1) * SLICE_DEG;
              const midDeg = startDeg + SLICE_DEG / 2;
              const claimInfo = claimedByTopicId.get(topic.id);
              const isClaimed = Boolean(claimInfo);
              const isJustWon = lastResult?.topic.id === topic.id;
              const paletteEntry = SLICE_PALETTE[index % SLICE_PALETTE.length];
              const fill = isClaimed ? '#CFD7E0' : paletteEntry.fill;
              const textColor = isClaimed ? '#495E73' : paletteEntry.text;
              const isRightHemisphere = midDeg < 180;
              const textRotation = isRightHemisphere ? midDeg - 90 : midDeg - 270;
              const textX = isRightHemisphere ? CENTER + 172 : CENTER - 172;

              return (
                <g key={topic.id}>
                  <path
                    d={createWedgePath(CENTER, CENTER, SLICE_RADIUS, startDeg, endDeg)}
                    fill={fill}
                    stroke={isJustWon ? '#FFFFFF' : '#F2F4F7'}
                    strokeWidth={isJustWon ? '3' : '1.5'}
                  />
                  <g transform={`rotate(${textRotation}, ${CENTER}, ${CENTER})`}>
                    <text
                      x={textX}
                      y={CENTER}
                      fill={textColor}
                      fontSize="11.6"
                      fontWeight="700"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {topic.wheelLabel}
                    </text>
                  </g>
                  {claimInfo && (
                    <g>
                      {(() => {
                        const markerPos = polarToCartesian(CENTER, CENTER, 256, midDeg);
                        return (
                          <circle
                            cx={markerPos.x}
                            cy={markerPos.y}
                            r="5.5"
                            fill="#0D7362"
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                          />
                        );
                      })()}
                    </g>
                  )}
                </g>
              );
            })}

            {drawnTopics.map((topic, index) => {
              const pinPos = polarToCartesian(CENTER, CENTER, SLICE_RADIUS, index * SLICE_DEG);
              return (
                <circle
                  key={`pin-${topic.id}`}
                  cx={pinPos.x}
                  cy={pinPos.y}
                  r="4"
                  fill="#F2F4F7"
                  stroke="#13293D"
                  strokeWidth="1.5"
                />
              );
            })}
          </svg>
        </div>

        <button
          type="button"
          className="wheel-hub-btn"
          onClick={handleSpin}
          disabled={isSpinning || allDone}
          aria-label={
            allDone
              ? `All ${totalParticipants} topics assigned`
              : isSpinning
                ? 'Wheel is spinning'
                : `Spin wheel for ${activeParticipant?.name || 'current participant'}`
          }
        >
          <span className="wheel-hub-main">
            {allDone ? 'DONE' : isSpinning ? 'SPIN...' : 'SPIN'}
          </span>
          <span className="wheel-hub-sub tabular-nums">
            {allDone ? `${totalParticipants} / ${totalParticipants}` : `Turn ${spinNumber}/${totalParticipants}`}
          </span>
        </button>
      </div>

      <div className="spin-footer-box" aria-live="polite">
        <div className="spin-reveal-info">
          {lastResult ? (
            <>
              <div className="reveal-meta-row">
                <span className="winner-badge">{lastResult.participantName}</span>
                <span className="category-badge">{lastResult.topic.category}</span>
                <strong style={{ fontSize: '0.9rem' }}>{lastResult.topic.wheelLabel}</strong>
              </div>
              <p className="reveal-prompt-text">{lastResult.topic.prompt}</p>
            </>
          ) : (
            <>
              <div className="reveal-meta-row">
                <span className="category-badge">Ready</span>
                <strong style={{ fontSize: '0.92rem' }}>
                  {activeParticipant?.name || 'Participant 1'} spins first
                </strong>
              </div>
              <p className="reveal-prompt-text">
                Add 1 to 8 participants on the right, then spin in turn from these 20 drawn topics.
              </p>
            </>
          )}
        </div>

        {allDone ? (
          <button type="button" className="spin-cta-btn" onClick={onGoToAssignments}>
            {totalParticipants === 1 ? 'View Assignment' : 'View Assignments'}
            <ArrowRight size={18} />
          </button>
        ) : (
          <button
            type="button"
            className="spin-cta-btn"
            onClick={handleSpin}
            disabled={isSpinning}
          >
            <RotateCw size={18} />
            {isSpinning
              ? 'Spinning...'
              : `Spin for ${activeParticipant?.name || `Participant ${spinNumber}`}`}
          </button>
        )}
      </div>
    </section>
  );
}
