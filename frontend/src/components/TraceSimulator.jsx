import React, { useEffect, useMemo, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { simulateTrace } from '../engine/cachePolicies';

const PRESETS = [
  {
    id: 'fifo-vs-lru',
    label: 'FIFO vs LRU (A, B, A, C)',
    capacity: 2,
    sequence: 'A, B, A, C',
  },
  {
    id: 'lru-vs-lfu',
    label: 'LRU vs LFU (A, A, A, B, C, D)',
    capacity: 2,
    sequence: 'A, A, A, B, C, D',
  },
  {
    id: 'exercise',
    label: 'Exercise (X, Y, X, Z, X, W)',
    capacity: 2,
    sequence: 'X, Y, X, Z, X, W',
  },
];

const POLICY_META = [
  {
    key: 'fifo',
    name: 'FIFO',
    color: 'var(--fifo)',
    orderHint: 'Oldest → Newest',
    structure: 'HashMap + Queue',
  },
  {
    key: 'lru',
    name: 'LRU',
    color: 'var(--lru)',
    orderHint: 'LRU → MRU',
    structure: 'LinkedHashMap',
  },
  {
    key: 'lfu',
    name: 'LFU',
    color: 'var(--lfu)',
    orderHint: 'Min Freq → Max Freq',
    structure: 'Freq Buckets',
  },
];

function parseSequence(raw) {
  return raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function TraceSimulator() {
  const [capacity, setCapacity] = useState(2);
  const [sequenceInput, setSequenceInput] = useState('A, A, A, B, C, D');
  const [activePreset, setActivePreset] = useState('lru-vs-lfu');
  const [stepIdx, setStepIdx] = useState(5);
  const [playing, setPlaying] = useState(false);

  const keys = useMemo(() => parseSequence(sequenceInput), [sequenceInput]);

  const steps = useMemo(() => {
    const safeCap = Math.max(1, Math.min(12, Number(capacity) || 1));
    return simulateTrace(keys, safeCap);
  }, [keys, capacity]);

  // Keep stepIdx within bounds when sequence changes
  useEffect(() => {
    setStepIdx(steps.length > 0 ? steps.length - 1 : 0);
    setPlaying(false);
  }, [steps.length]);

  useEffect(() => {
    if (!playing) return;
    if (stepIdx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
    }, 650);
    return () => clearTimeout(timer);
  }, [playing, stepIdx, steps.length]);

  const applyPreset = (preset) => {
    setActivePreset(preset.id);
    setCapacity(preset.capacity);
    setSequenceInput(preset.sequence);
    setPlaying(false);
  };

  const currentStep = steps[stepIdx] || null;
  const safeCap = Math.max(1, Math.min(12, Number(capacity) || 1));

  return (
    <div>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="controls-bar">
          <div className="field">
            <label className="field-label" htmlFor="cap-input">
              Capacity
            </label>
            <input
              id="cap-input"
              type="number"
              min={1}
              max={12}
              className="input input-sm"
              value={capacity}
              onChange={(e) => {
                setActivePreset(null);
                setCapacity(Math.max(1, Math.min(12, Number(e.target.value) || 1)));
              }}
            />
          </div>

          <div className="field grow">
            <label className="field-label" htmlFor="seq-input">
              Access Sequence (comma or space separated)
            </label>
            <input
              id="seq-input"
              type="text"
              className="input"
              placeholder="e.g. A, B, A, C"
              value={sequenceInput}
              onChange={(e) => {
                setActivePreset(null);
                setSequenceInput(e.target.value);
              }}
            />
          </div>
        </div>

        <div className="presets-row" style={{ marginBottom: 0 }}>
          <span className="presets-label">Presets:</span>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`chip ${activePreset === p.id ? 'active' : ''}`}
              onClick={() => applyPreset(p)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {steps.length > 0 && (
        <>
          <div className="playback-bar">
            <div className="playback-controls">
              <button
                type="button"
                className="icon-btn"
                title="Reset to step 1"
                onClick={() => {
                  setPlaying(false);
                  setStepIdx(0);
                }}
              >
                <RotateCcw size={14} />
              </button>
              <button
                type="button"
                className="icon-btn"
                disabled={stepIdx <= 0}
                title="Previous step"
                onClick={() => {
                  setPlaying(false);
                  setStepIdx((i) => Math.max(0, i - 1));
                }}
              >
                <SkipBack size={14} />
              </button>
              <button
                type="button"
                className="icon-btn"
                title={playing ? 'Pause' : 'Play'}
                onClick={() => {
                  if (stepIdx >= steps.length - 1) setStepIdx(0);
                  setPlaying((p) => !p);
                }}
              >
                {playing ? <Pause size={14} /> : <Play size={14} />}
                <span>{playing ? 'Pause' : 'Play'}</span>
              </button>
              <button
                type="button"
                className="icon-btn"
                disabled={stepIdx >= steps.length - 1}
                title="Next step"
                onClick={() => {
                  setPlaying(false);
                  setStepIdx((i) => Math.min(steps.length - 1, i + 1));
                }}
              >
                <SkipForward size={14} />
              </button>
            </div>

            <div className="scrubber">
              <input
                type="range"
                min={0}
                max={steps.length - 1}
                value={stepIdx}
                onChange={(e) => {
                  setPlaying(false);
                  setStepIdx(Number(e.target.value));
                }}
              />
              <span className="step-counter">
                Step {currentStep.index}/{steps.length} · Key{' '}
                <strong>{currentStep.key}</strong>
              </span>
            </div>
          </div>

          <div className="policy-grid">
            {POLICY_META.map((meta) => {
              const state = currentStep[meta.key];
              const emptySlots = Math.max(0, safeCap - state.entries.length);

              return (
                <div className="card" key={meta.key}>
                  <div className="policy-header">
                    <div className="policy-title">
                      <span
                        className="policy-dot"
                        style={{ backgroundColor: meta.color }}
                      />
                      <span>{meta.name}</span>
                    </div>
                    <span className="policy-sub">{meta.structure}</span>
                  </div>

                  <div className="metrics-row">
                    <div className="metric-cell">
                      <span className="metric-val">
                        {state.hitRate.toFixed(1)}%
                      </span>
                      <span className="metric-lbl">Hit Rate</span>
                    </div>
                    <div className="metric-cell">
                      <span className="metric-val">
                        {state.hits} / {state.misses}
                      </span>
                      <span className="metric-lbl">Hits / Misses</span>
                    </div>
                    <div className="metric-cell">
                      <span className="metric-val">{state.evictions.length}</span>
                      <span className="metric-lbl">Evictions</span>
                    </div>
                  </div>

                  <div className="badges-row">
                    <span
                      className={`badge ${
                        state.hit ? 'badge-hit' : 'badge-miss'
                      }`}
                    >
                      {state.hit ? 'HIT' : 'MISS'}
                    </span>
                    {state.evicted && (
                      <span className="badge badge-evict">
                        EVICTED {state.evicted}
                      </span>
                    )}
                  </div>

                  <div className="slots-label">
                    <span>Cache State</span>
                    <span>{meta.orderHint}</span>
                  </div>
                  <div className="slots-list">
                    {state.entries.map((entry, idx) => (
                      <div
                        key={entry.key}
                        className={`slot-pill ${
                          idx === 0 && state.entries.length >= safeCap
                            ? 'next-evict'
                            : ''
                        }`}
                        title={
                          idx === 0
                            ? 'Next candidate for eviction when full'
                            : undefined
                        }
                      >
                        <span>{entry.key}</span>
                        {entry.freq !== undefined && (
                          <span className="slot-freq">f={entry.freq}</span>
                        )}
                      </div>
                    ))}
                    {Array.from({ length: emptySlots }).map((_, i) => (
                      <div key={`empty-${i}`} className="slot-empty">
                        empty
                      </div>
                    ))}
                  </div>

                  <div className="eviction-log">
                    Evicted:{' '}
                    {state.evictions.length > 0
                      ? state.evictions.join(' → ')
                      : 'none'}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card">
            <h3 className="section-title">Step-by-Step Trace</h3>
            <div className="table-wrap">
              <table className="trace-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Key</th>
                    <th>FIFO</th>
                    <th>LRU</th>
                    <th>LFU</th>
                  </tr>
                </thead>
                <tbody>
                  {steps.map((s, idx) => (
                    <tr
                      key={s.index}
                      className={idx === stepIdx ? 'active-row' : ''}
                      onClick={() => {
                        setPlaying(false);
                        setStepIdx(idx);
                      }}
                    >
                      <td>{s.index}</td>
                      <td>
                        <strong>{s.key}</strong>
                      </td>
                      <td>
                        <TraceCell state={s.fifo} />
                      </td>
                      <td>
                        <TraceCell state={s.lru} />
                      </td>
                      <td>
                        <TraceCell state={s.lfu} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function TraceCell({ state }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span className={`badge ${state.hit ? 'badge-hit' : 'badge-miss'}`}>
        {state.hit ? 'HIT' : 'MISS'}
      </span>
      {state.evicted && (
        <span className="badge badge-evict">-{state.evicted}</span>
      )}
    </span>
  );
}
