import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  generateRecencyWorkload,
  generateZipfianWorkload,
  runPolicyBenchmark,
} from '../engine/cachePolicies';

const STORIES = [
  {
    id: 'cdn',
    label: 'CDN Edge Thumbnails',
    capacity: 12,
    requests: 1500,
    keyCount: 60,
  },
  {
    id: 'ecommerce',
    label: 'E-Commerce Query Cache',
    capacity: 20,
    requests: 2500,
    keyCount: 100,
  },
  {
    id: 'gateway',
    label: 'API Gateway Sessions',
    capacity: 16,
    requests: 2000,
    keyCount: 80,
  },
];

const POLICY_COLORS = {
  fifo: 'var(--fifo)',
  lru: 'var(--lru)',
  lfu: 'var(--lfu)',
};

export default function BenchmarkView() {
  const [storyId, setStoryId] = useState('cdn');
  const [capacity, setCapacity] = useState(12);
  const [requests, setRequests] = useState(1500);
  const [keyCount, setKeyCount] = useState(60);
  const [seed, setSeed] = useState(42);

  const selectStory = (story) => {
    setStoryId(story.id);
    setCapacity(story.capacity);
    setRequests(story.requests);
    setKeyCount(story.keyCount);
  };

  const results = useMemo(() => {
    const safeCap = Math.max(2, Math.min(50, Number(capacity) || 10));
    const safeReq = Math.max(100, Math.min(10000, Number(requests) || 1000));
    const safeKeys = Math.max(safeCap + 2, Math.min(300, Number(keyCount) || 50));

    const recencyKeys = generateRecencyWorkload(safeReq, safeKeys, safeCap, seed);
    const zipfKeys = generateZipfianWorkload(safeReq, safeKeys, seed);

    return {
      recency: runPolicyBenchmark(recencyKeys, safeCap),
      zipf: runPolicyBenchmark(zipfKeys, safeCap),
      safeReq,
    };
  }, [capacity, requests, keyCount, seed]);

  const recencyBest = [...results.recency].sort((a, b) => b.hitRate - a.hitRate)[0];
  const recencyFifo = results.recency.find((r) => r.id === 'fifo');
  const zipfBest = [...results.zipf].sort((a, b) => b.hitRate - a.hitRate)[0];
  const zipfFifo = results.zipf.find((r) => r.id === 'fifo');

  return (
    <div>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="presets-row">
          <span className="presets-label">Workload Preset:</span>
          {STORIES.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`chip ${storyId === s.id ? 'active' : ''}`}
              onClick={() => selectStory(s)}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="controls-bar" style={{ marginBottom: 0 }}>
          <div className="field">
            <label className="field-label" htmlFor="bm-cap">
              Capacity
            </label>
            <input
              id="bm-cap"
              type="number"
              min={2}
              max={50}
              className="input input-sm"
              value={capacity}
              onChange={(e) => {
                setStoryId('custom');
                setCapacity(Number(e.target.value));
              }}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="bm-req">
              Requests
            </label>
            <input
              id="bm-req"
              type="number"
              min={100}
              max={10000}
              step={100}
              className="input input-sm"
              style={{ width: 100 }}
              value={requests}
              onChange={(e) => {
                setStoryId('custom');
                setRequests(Number(e.target.value));
              }}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="bm-keys">
              Unique Keys
            </label>
            <input
              id="bm-keys"
              type="number"
              min={5}
              max={300}
              className="input input-sm"
              value={keyCount}
              onChange={(e) => {
                setStoryId('custom');
                setKeyCount(Number(e.target.value));
              }}
            />
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() => setSeed((s) => s + 1)}
          >
            <RefreshCw size={14} />
            <span>New Seed ({seed})</span>
          </button>
        </div>
      </div>

      <div className="callout">
        Across <strong>{results.safeReq.toLocaleString()}</strong> simulated requests:
        on the <strong>Recency-Biased</strong> workload,{' '}
        <strong>{recencyBest.name}</strong> leads at{' '}
        <strong>{recencyBest.hitRate.toFixed(1)}%</strong> (+
        {(recencyBest.hitRate - recencyFifo.hitRate).toFixed(1)} pts vs FIFO). On
        the <strong>Skewed / Zipfian</strong> workload,{' '}
        <strong>{zipfBest.name}</strong> leads at{' '}
        <strong>{zipfBest.hitRate.toFixed(1)}%</strong> (+
        {(zipfBest.hitRate - zipfFifo.hitRate).toFixed(1)} pts vs FIFO).
      </div>

      <div className="benchmark-grid">
        <WorkloadCard
          title="1. Recency-Biased Pattern"
          subtitle="Shifting working set — recently accessed keys are revisited"
          rows={results.recency}
          winnerId={recencyBest.id}
        />
        <WorkloadCard
          title="2. Skewed / Zipfian Pattern"
          subtitle="Power-law popularity — a small hot subset dominates traffic"
          rows={results.zipf}
          winnerId={zipfBest.id}
        />
      </div>
    </div>
  );
}

function WorkloadCard({ title, subtitle, rows, winnerId }) {
  return (
    <div className="card">
      <h3 className="section-title" style={{ marginBottom: 2 }}>
        {title}
      </h3>
      <p
        style={{
          margin: '0 0 16px',
          fontSize: '0.8rem',
          color: 'var(--text-secondary)',
        }}
      >
        {subtitle}
      </p>

      {rows.map((row) => (
        <div className="bar-row" key={row.id}>
          <div className="bar-header">
            <span style={{ fontWeight: 600 }}>
              {row.name}{' '}
              {row.id === winnerId && (
                <span className="badge badge-hit" style={{ marginLeft: 6 }}>
                  BEST
                </span>
              )}
            </span>
            <span style={{ fontFamily: 'var(--mono)', fontWeight: 600 }}>
              {row.hitRate.toFixed(1)}%
            </span>
          </div>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{
                width: `${Math.max(2, row.hitRate)}%`,
                backgroundColor: POLICY_COLORS[row.id],
              }}
            />
          </div>
          <div className="bar-meta">
            <span>Hits: {row.hits}</span>
            <span>Misses: {row.misses}</span>
            <span>Evictions: {row.evictions}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
