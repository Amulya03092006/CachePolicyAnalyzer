
package com.cacheanalyzer.service;

import com.cacheanalyzer.algorithms.CachePolicy;
import com.cacheanalyzer.algorithms.NaiveCache;
import com.cacheanalyzer.algorithms.FIFO;
import com.cacheanalyzer.algorithms.LRU;
import com.cacheanalyzer.algorithms.LFU;
import com.cacheanalyzer.benchmark.BenchmarkWorkloadGenerator;

import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class BenchmarkService {

    private static final int CAPACITY = 3;
    private static final int TOTAL_REQUESTS = 10000;
    private static final int WARMUP_RUNS = 3;
    private static final int MEASURED_RUNS = 7;

    public Map<String, Object> runBenchmarks() {

        List<String> recencyRequests =
                BenchmarkWorkloadGenerator.generateRecencyBiased(
                        TOTAL_REQUESTS
                );

        List<String> zipfianRequests =
                BenchmarkWorkloadGenerator.generateZipfian(
                        TOTAL_REQUESTS
                );

        Map<String, Object> output = new LinkedHashMap<>();

        output.put("capacity", CAPACITY);
        output.put("totalRequests", TOTAL_REQUESTS);

        output.put("recencyBiased",
                benchmarkWorkload(recencyRequests));

        output.put("zipfian",
                benchmarkWorkload(zipfianRequests));

        return output;
    }

    // Compare all four implementations
    private Map<String, Object> benchmarkWorkload(
            List<String> requests) {

        Map<String, Object> results = new LinkedHashMap<>();

        results.put("NAIVE", benchmarkPolicy(requests, 0));
        results.put("FIFO", benchmarkPolicy(requests, 1));
        results.put("LRU", benchmarkPolicy(requests, 2));
        results.put("LFU", benchmarkPolicy(requests, 3));

        // Recommend among the three optimized policies
        results.put("recommendation", recommend(results));

        return results;
    }

    // Benchmark one policy
    private Map<String, Object> benchmarkPolicy(
            List<String> requests, int policy) {

        // Warm-up runs
        for (int i = 0; i < WARMUP_RUNS; i++) {
            simulate(requests, policy);
        }

        List<Long> times = new ArrayList<>();
        CachePolicy finalCache = null;

        // Measured runs
        for (int i = 0; i < MEASURED_RUNS; i++) {

            long start = System.nanoTime();

            finalCache = simulate(requests, policy);

            long end = System.nanoTime();

            times.add(end - start);
        }

        Collections.sort(times);

        long medianTime = times.get(times.size() / 2);

        Map<String, Object> result = new LinkedHashMap<>();

        result.put("hits", finalCache.getHits());
        result.put("misses", finalCache.getMisses());
        result.put("hitRate", finalCache.getHitRate());
        result.put("evictions", finalCache.getEvictionCount());

        result.put(
                "executionTimeMs",
                medianTime / 1_000_000.0
        );

        return result;
    }

    // Run requests through selected cache
    private CachePolicy simulate(
            List<String> requests, int policy) {

        CachePolicy cache;

        if (policy == 0) {
            cache = new NaiveCache(CAPACITY);
        } else if (policy == 1) {
            cache = new FIFO(CAPACITY);
        } else if (policy == 2) {
            cache = new LRU(CAPACITY);
        } else {
            cache = new LFU(CAPACITY);
        }

        for (String key : requests) {

            if (cache.get(key) == null) {
                cache.put(key, "Product: " + key);
            }
        }

        return cache;
    }

    // Recommend the best optimized policy by hit rate
    private Map<String, Object> recommend(
            Map<String, Object> results) {

        double highestRate = -1;

        List<String> winners = new ArrayList<>();

        for (String policy : Arrays.asList(
                "FIFO", "LRU", "LFU")) {

            Map<String, Object> result =
                    (Map<String, Object>) results.get(policy);

            double hitRate =
                    ((Number) result.get("hitRate")).doubleValue();

            if (hitRate > highestRate) {
                highestRate = hitRate;
                winners.clear();
                winners.add(policy);
            } else if (Double.compare(
                    hitRate, highestRate) == 0) {
                winners.add(policy);
            }
        }

        Map<String, Object> recommendation =
                new LinkedHashMap<>();

        recommendation.put(
                "policy",
                String.join(" and ", winners)
        );

        recommendation.put("hitRate", highestRate);

        recommendation.put(
                "reason",
                "This policy achieved the highest hit rate among FIFO, LRU and LFU for this workload."
        );

        return recommendation;
    }
}
