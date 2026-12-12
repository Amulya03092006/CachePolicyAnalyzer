# Cache Policy Analyzer

### Compare FIFO, LRU and LFU Cache Replacement Algorithms

A Java Spring Boot web application that simulates and compares three cache replacement algorithms — FIFO, LRU and LFU — using product request sequences inspired by high-traffic e-commerce platforms.

## 1. Project Overview

In e-commerce applications, thousands of users access product information simultaneously. Caching frequently requested data helps reduce database access and improve application performance.

However, when the cache becomes full, an item must be removed to make space for a new one. Different cache replacement algorithms use different strategies to decide which item should be removed.

This project implements and compares FIFO, LRU and LFU to identify which policy performs better under different request patterns.

## 2. Objectives

- Implement FIFO, LRU and LFU cache replacement algorithms.
- Simulate product requests using configurable cache capacity.
- Calculate cache hits, misses, hit rate and evictions.
- Compare algorithm performance.
- Measure execution time using Java's `System.nanoTime()`.
- Generate standardized recency-biased and Zipfian workloads.
- Recommend a suitable cache policy based on workload performance.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| Java 21 | Core programming language |
| Spring Boot | Backend development |
| HTML | Web page structure |
| CSS | User interface styling |
| JavaScript | Frontend functionality |
| Maven | Project management and dependencies |
| Git and GitHub | Version control and collaboration |
| VS Code | Development environment |

## 4. Cache Replacement Algorithms

### FIFO – First In First Out
Removes the item that entered the cache earliest, regardless of how recently it was accessed.

### LRU – Least Recently Used
Removes the item that has not been accessed for the longest time.

### LFU – Least Frequently Used
Removes the item with the lowest access frequency. When frequencies are equal, the implementation uses insertion order as the tie-breaker.

## 5. Application Features

### Manual Simulation
- Configure cache capacity.
- Enter product names as a request sequence.
- Run all three cache algorithms.
- View hits, misses, hit rate, evictions and final cache contents.
- Get an automatic policy recommendation.

### Automated Benchmark Analysis

The application compares all three algorithms using two workloads:

**Recency-Biased Workload**

Simulates requests where recently accessed products are likely to be requested again.

**Zipfian Workload**

Simulates popularity-skewed requests where a small number of products receive a larger share of requests.

Each benchmark uses:
- Cache capacity: 3
- Requests per workload: 10,000
- Warm-up runs: 3
- Measured runs: 7
- Execution-time metric: Median execution time

## 6. Sample Benchmark Findings

| Workload | FIFO | LRU | LFU | Best Policy |
|---|---:|---:|---:|---|
| Recency-biased | 59.40% | 79.40% | 27.91% | LRU |
| Zipfian | 44.26% | 47.00% | 57.81% | LFU |

*Hit rates are from the current benchmark configuration. Execution times may vary between runs.*

The results demonstrate that the most suitable cache replacement policy depends on the access pattern.

## 7. Project Structure

```text
CachePolicyAnalyzer/
│
├── src/
│   └── main/
│       ├── java/com/cacheanalyzer/
│       │   ├── algorithms/
│       │   │   ├── CachePolicy.java
│       │   │   ├── FIFO.java
│       │   │   ├── LRU.java
│       │   │   └── LFU.java
│       │   │
│       │   ├── benchmark/
│       │   │   ├── BenchmarkRunner.java
│       │   │   └── BenchmarkWorkloadGenerator.java
│       │   │
│       │   ├── controller/
│       │   │   ├── TestController.java
│       │   │   └── CacheController.java
│       │   │
│       │   ├── service/
│       │   │   ├── CacheService.java
│       │   │   └── BenchmarkService.java
│       │   │
│       │   └── CachePolicyAnalyzerApplication.java
│       │
│       └── resources/static/
│           ├── index.html
│           ├── style.css
│           └── script.js
│
├── pom.xml
├── README.md
└── .gitignore
```

## 8. How to Run the Project

### Prerequisites
- Java 21 or compatible version
- Maven
- Visual Studio Code or another Java IDE

### Step 1: Clone the Repository

```bash
git clone https://github.com/Amulya03092006/CachePolicyAnalyzer.git
```

### Step 2: Open the Project

```bash
cd CachePolicyAnalyzer
```

### Step 3: Start the Spring Boot Application

```bash
mvn spring-boot:run
```

### Step 4: Open the Application

Visit:

http://localhost:8080

## 9. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Checks backend status |
| POST | `/api/simulate` | Runs manual cache simulation |
| POST | `/api/benchmark` | Runs automated benchmarks |

### Manual Simulation Request Example

```json
{
  "capacity": 3,
  "requests": [
    "IPHONE",
    "LAPTOP",
    "IPHONE",
    "SHOES",
    "WATCH",
    "IPHONE",
    "LAPTOP"
  ]
}
```

## 10. Future Enhancements

- Add more cache workloads and configurable benchmark settings.
- Support larger cache capacities.
- Add graphical performance visualizations.
- Explore database integration.
- Evaluate performance under larger request volumes.
- Add downloadable benchmark reports.

## 11. Conclusion

Cache Policy Analyzer demonstrates how different cache replacement strategies behave under different access patterns. Through manual simulation and automated benchmarking, the application helps users understand the trade-offs between FIFO, LRU and LFU and identify a suitable policy for a given workload.

---

**Project:** Cache Policy Analyzer  
**Domain:** Data Structures and Algorithms / Software Development  
**Backend:** Java Spring Boot  
**Repository:** https://github.com/Amulya03092006/CachePolicyAnalyzer
