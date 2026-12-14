
# Cache Policy Analyzer

A Java Spring Boot web application that simulates and compares cache replacement algorithms for an e-commerce product catalog.

## Features

- Simulate product requests with configurable cache capacity.
- Compare FIFO, LRU and LFU replacement policies.
- Compare a naive linear-search cache against optimized implementations.
- Display cache hits, misses, hit rate and evictions.
- Run automated benchmarks using Recency-Biased and Zipfian workloads.
- Recommend the best replacement policy based on workload hit rate.

## Technologies Used

- Java 25
- Spring Boot
- Maven
- HTML
- CSS
- JavaScript
- Git and GitHub

## Cache Implementations

| Implementation | Description |
|---|---|
| NAIVE | ArrayList-based linear-search cache with FIFO-style eviction |
| FIFO | First In, First Out |
| LRU | Least Recently Used |
| LFU | Least Frequently Used |

## Benchmark Configuration

| Parameter | Value |
|---|---|
| Cache Capacity | 3 |
| Requests per Workload | 10,000 |
| Warmup Runs | 3 |
| Measured Runs | 7 |
| Timing | System.nanoTime() |
| Reported Time | Median execution time |

## Benchmark Results

### Recency-Biased Workload

| Algorithm | Hit Rate | Execution Time (ms) |
|---|---:|---:|
| NAIVE | 59.40% | 5.1151 |
| FIFO | 59.40% | 2.3374 |
| LRU | 79.40% | 1.8776 |
| LFU | 27.91% | 8.9362 |

Best policy: LRU.

### Zipfian Workload

| Algorithm | Hit Rate | Execution Time (ms) |
|---|---:|---:|
| NAIVE | 44.26% | 4.4662 |
| FIFO | 44.26% | 2.8124 |
| LRU | 47.00% | 3.3058 |
| LFU | 57.81% | 10.8874 |

Best policy: LFU.

## Complexity Analysis

Let C represent cache capacity.

| Implementation | Lookup | Space |
|---|---|---|
| NAIVE | O(C) | O(C) |
| FIFO | Expected O(1) | O(C) |
| LRU | Expected O(1) | O(C) |
| LFU | Expected O(1) | O(C) |

## Run the Application

Make sure Java 25 and Maven are installed.

```bash
mvn spring-boot:run
```

Open:

```text
http://localhost:8080
```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Check backend status |
| POST | /api/simulate | Run manual simulation |
| POST | /api/benchmark | Run automated benchmarks |

## Benchmark Note

Benchmark timings represent in-memory simulation measurements, not actual database query latency. Execution times may vary between runs and machines.

For detailed results, see [BENCHMARK-REPORT.md](BENCHMARK-REPORT.md).
