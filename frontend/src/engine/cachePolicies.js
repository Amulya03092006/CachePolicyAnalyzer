/**
 * Exact client-side port of the Java backend policies:
 * - src/main/java/com/cacheanalyzer/algorithms/FIFO.java
 * - src/main/java/com/cacheanalyzer/algorithms/LRU.java
 * - src/main/java/com/cacheanalyzer/algorithms/LFU.java
 */

export class FIFOCache {
  constructor(capacity) {
    this.capacity = Math.max(0, capacity);
    this.cache = new Map();
    this.order = [];
    this.hits = 0;
    this.misses = 0;
    this.evictions = [];
  }

  get(key) {
    if (this.cache.has(key)) {
      this.hits++;
      return this.cache.get(key);
    }
    this.misses++;
    return null;
  }

  put(key, value) {
    if (this.capacity === 0) return null;

    if (this.cache.has(key)) {
      this.cache.set(key, value);
      return null;
    }

    let evicted = null;
    if (this.cache.size >= this.capacity) {
      const oldest = this.order.shift();
      if (oldest !== undefined) {
        this.cache.delete(oldest);
        this.evictions.push(oldest);
        evicted = oldest;
      }
    }

    this.cache.set(key, value);
    this.order.push(key);
    return evicted;
  }

  getHitRate() {
    const total = this.hits + this.misses;
    return total === 0 ? 0 : (this.hits / total) * 100;
  }

  /** Returns ordered entries from oldest (next to evict) to newest */
  getEntries() {
    return this.order.map((key) => ({ key }));
  }
}

export class LRUCache {
  constructor(capacity) {
    this.capacity = Math.max(0, capacity);
    // JS Map preserves insertion order; delete+set moves entry to MRU end
    this.cache = new Map();
    this.hits = 0;
    this.misses = 0;
    this.evictions = [];
  }

  get(key) {
    if (this.cache.has(key)) {
      this.hits++;
      const val = this.cache.get(key);
      this.cache.delete(key);
      this.cache.set(key, val);
      return val;
    }
    this.misses++;
    return null;
  }

  put(key, value) {
    if (this.capacity === 0) return null;

    if (this.cache.has(key)) {
      this.cache.delete(key);
      this.cache.set(key, value);
      return null;
    }

    let evicted = null;
    if (this.cache.size >= this.capacity) {
      const oldest = this.cache.keys().next().value;
      if (oldest !== undefined) {
        this.cache.delete(oldest);
        this.evictions.push(oldest);
        evicted = oldest;
      }
    }

    this.cache.set(key, value);
    return evicted;
  }

  getHitRate() {
    const total = this.hits + this.misses;
    return total === 0 ? 0 : (this.hits / total) * 100;
  }

  /** Returns ordered entries from LRU (next to evict) to MRU */
  getEntries() {
    return Array.from(this.cache.keys()).map((key) => ({ key }));
  }
}

export class LFUCache {
  constructor(capacity) {
    this.capacity = Math.max(0, capacity);
    this.cache = new Map();
    this.frequency = new Map();
    // Map<number, Set<string>> — JS Set preserves insertion order like LinkedHashSet
    this.frequencyMap = new Map();
    this.minFrequency = 0;
    this.hits = 0;
    this.misses = 0;
    this.evictions = [];
  }

  get(key) {
    if (!this.cache.has(key)) {
      this.misses++;
      return null;
    }
    this.hits++;
    this.increaseFrequency(key);
    return this.cache.get(key);
  }

  increaseFrequency(key) {
    const oldFreq = this.frequency.get(key);
    const oldSet = this.frequencyMap.get(oldFreq);
    oldSet.delete(key);

    if (oldSet.size === 0) {
      this.frequencyMap.delete(oldFreq);
      if (this.minFrequency === oldFreq) {
        this.minFrequency++;
      }
    }

    const newFreq = oldFreq + 1;
    this.frequency.set(key, newFreq);
    if (!this.frequencyMap.has(newFreq)) {
      this.frequencyMap.set(newFreq, new Set());
    }
    this.frequencyMap.get(newFreq).add(key);
  }

  put(key, value) {
    if (this.capacity === 0) return null;

    if (this.cache.has(key)) {
      this.cache.set(key, value);
      return null;
    }

    let evicted = null;
    if (this.cache.size >= this.capacity) {
      const minSet = this.frequencyMap.get(this.minFrequency);
      const oldest = minSet.values().next().value;
      minSet.delete(oldest);
      if (minSet.size === 0) {
        this.frequencyMap.delete(this.minFrequency);
      }
      this.cache.delete(oldest);
      this.frequency.delete(oldest);
      this.evictions.push(oldest);
      evicted = oldest;
    }

    this.cache.set(key, value);
    this.frequency.set(key, 1);
    if (!this.frequencyMap.has(1)) {
      this.frequencyMap.set(1, new Set());
    }
    this.frequencyMap.get(1).add(key);
    this.minFrequency = 1;
    return evicted;
  }

  getHitRate() {
    const total = this.hits + this.misses;
    return total === 0 ? 0 : (this.hits / total) * 100;
  }

  /** Returns entries ordered by frequency ascending, then oldest in bucket (next to evict first) */
  getEntries() {
    const freqs = Array.from(this.frequencyMap.keys()).sort((a, b) => a - b);
    const entries = [];
    for (const freq of freqs) {
      for (const key of this.frequencyMap.get(freq)) {
        entries.push({ key, freq });
      }
    }
    return entries;
  }
}

/**
 * Runs a key sequence through FIFO, LRU, and LFU and returns per-step snapshots.
 */
export function simulateTrace(keys, capacity) {
  const fifo = new FIFOCache(capacity);
  const lru = new LRUCache(capacity);
  const lfu = new LFUCache(capacity);

  const steps = [];

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];

    const stepPolicy = (instance) => {
      const val = instance.get(key);
      const hit = val !== null;
      let evicted = null;
      if (!hit) {
        evicted = instance.put(key, key);
      }
      return {
        hit,
        evicted,
        hits: instance.hits,
        misses: instance.misses,
        hitRate: instance.getHitRate(),
        evictions: [...instance.evictions],
        entries: instance.getEntries(),
      };
    };

    steps.push({
      index: i + 1,
      key,
      fifo: stepPolicy(fifo),
      lru: stepPolicy(lru),
      lfu: stepPolicy(lfu),
    });
  }

  return steps;
}

/**
 * Deterministic PRNG (Mulberry32) so benchmarks are reproducible per seed.
 */
function createRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates a recency-biased workload (shifting working set).
 * Recently accessed keys are heavily revisited, while older hot keys cool down.
 */
export function generateRecencyWorkload(requests, keyCount, capacity, seed = 42) {
  const rand = createRng(seed);
  const keys = [];
  const windowSize = Math.max(2, Math.min(keyCount - 1, Math.floor(capacity * 0.85)));
  const phaseLength = Math.max(20, Math.floor(requests / 8));

  for (let i = 0; i < requests; i++) {
    const phase = Math.floor(i / phaseLength);
    const windowStart = (phase * Math.max(2, Math.floor(windowSize * 0.6))) % keyCount;

    if (rand() < 0.85) {
      const offset = Math.floor(rand() * windowSize);
      const k = (windowStart + offset) % keyCount;
      keys.push(`K${k + 1}`);
    } else {
      const k = Math.floor(rand() * keyCount);
      keys.push(`K${k + 1}`);
    }
  }
  return keys;
}

/**
 * Generates a Zipfian skewed workload where a small subset of keys dominates accesses,
 * interspersed with one-time/rare keys that would otherwise thrash LRU/FIFO.
 */
export function generateZipfianWorkload(requests, keyCount, seed = 42, exponent = 1.25) {
  const rand = createRng(seed + 101);
  const weights = [];
  let sum = 0;
  for (let r = 1; r <= keyCount; r++) {
    const w = 1 / Math.pow(r, exponent);
    weights.push(w);
    sum += w;
  }

  const cdf = [];
  let cumulative = 0;
  for (let i = 0; i < keyCount; i++) {
    cumulative += weights[i] / sum;
    cdf.push(cumulative);
  }

  const keys = [];
  for (let i = 0; i < requests; i++) {
    const u = rand();
    // Binary search on CDF
    let lo = 0;
    let hi = keyCount - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < u) lo = mid + 1;
      else hi = mid;
    }
    keys.push(`K${lo + 1}`);
  }
  return keys;
}

/**
 * Runs FIFO, LRU, and LFU on a given workload and returns summary metrics.
 */
export function runPolicyBenchmark(keys, capacity) {
  const policies = [
    { id: 'fifo', name: 'FIFO', instance: new FIFOCache(capacity) },
    { id: 'lru', name: 'LRU', instance: new LRUCache(capacity) },
    { id: 'lfu', name: 'LFU', instance: new LFUCache(capacity) },
  ];

  for (const key of keys) {
    for (const p of policies) {
      if (p.instance.get(key) === null) {
        p.instance.put(key, key);
      }
    }
  }

  return policies.map((p) => ({
    id: p.id,
    name: p.name,
    hits: p.instance.hits,
    misses: p.instance.misses,
    evictions: p.instance.evictions.length,
    hitRate: p.instance.getHitRate(),
  }));
}
