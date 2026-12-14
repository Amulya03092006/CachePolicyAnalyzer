import React, { useState } from 'react';
import { Activity, BarChart3 } from 'lucide-react';
import TraceSimulator from './components/TraceSimulator';
import BenchmarkView from './components/BenchmarkView';

export default function App() {
  const [tab, setTab] = useState('simulator');

  return (
    <div className="app-shell">
      <header className="header">
        <div>
          <h1 className="brand-title">CachePolicyAnalyzer</h1>
          <p className="brand-sub">
            Interactive comparison of FIFO, LRU, and LFU cache eviction policies
          </p>
        </div>

        <nav className="tabs" aria-label="Views">
          <button
            type="button"
            className={`tab-btn ${tab === 'simulator' ? 'active' : ''}`}
            onClick={() => setTab('simulator')}
          >
            <Activity size={15} />
            <span>Trace Simulator</span>
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'benchmark' ? 'active' : ''}`}
            onClick={() => setTab('benchmark')}
          >
            <BarChart3 size={15} />
            <span>Benchmark</span>
          </button>
        </nav>
      </header>

      <main>
        {tab === 'simulator' ? <TraceSimulator /> : <BenchmarkView />}
      </main>

      <section className="card complexity-card">
        <h3 className="section-title">Time &amp; Space Complexity</h3>
        <div className="table-wrap">
          <table className="trace-table">
            <thead>
              <tr>
                <th>Policy</th>
                <th>Time (per access)</th>
                <th>Space (capacity n)</th>
                <th>Eviction Rule</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>FIFO</strong>
                </td>
                <td>O(1)</td>
                <td>O(n) — HashMap + Queue</td>
                <td>Oldest inserted key</td>
              </tr>
              <tr>
                <td>
                  <strong>LRU</strong>
                </td>
                <td>O(1)</td>
                <td>O(n) — HashMap + Doubly Linked List</td>
                <td>Least recently accessed key</td>
              </tr>
              <tr>
                <td>
                  <strong>LFU</strong>
                </td>
                <td>O(1) amortized</td>
                <td>O(n) — HashMap + Frequency Buckets</td>
                <td>Lowest frequency (oldest tie-break)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
