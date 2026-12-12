
package com.cacheanalyzer.benchmark;

import com.cacheanalyzer.algorithms.CachePolicy;
import com.cacheanalyzer.algorithms.FIFO;
import com.cacheanalyzer.algorithms.LRU;
import com.cacheanalyzer.algorithms.LFU;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class BenchmarkRunner {

    private static final int CAPACITY = 3;
    private static final int TOTAL_REQUESTS = 10000;
    private static final int WARMUP_RUNS = 3;
    private static final int MEASURED_RUNS = 7;

    public static void main(String[] args) {

        List<String> recencyWorkload =
                BenchmarkWorkloadGenerator.generateRecencyBiased(TOTAL_REQUESTS);

        List<String> zipfianWorkload =
                BenchmarkWorkloadGenerator.generateZipfian(TOTAL_REQUESTS);

        System.out.println("==================================");
        System.out.println("CACHE POLICY BENCHMARK");
        System.out.println("==================================");

        runBenchmark("RECENCY-BIASED", recencyWorkload);
        runBenchmark("ZIPFIAN", zipfianWorkload);
    }

    private static void runBenchmark(
            String workloadName, List<String> requests) {

        System.out.println("\nWorkload: " + workloadName);
        System.out.println("Capacity: " + CAPACITY);
        System.out.println("Total Requests: " + requests.size());

        benchmarkPolicy("FIFO", requests, 0);
        benchmarkPolicy("LRU", requests, 1);
        benchmarkPolicy("LFU", requests, 2);
    }

    private static void benchmarkPolicy(
            String name, List<String> requests, int policy) {

        // Warm-up runs
        for (int i = 0; i < WARMUP_RUNS; i++) {
            simulate(requests, policy);
        }

        List<Long> times = new ArrayList<>();
        CachePolicy finalResult = null;

        // Actual measured runs
        for (int i = 0; i < MEASURED_RUNS; i++) {

            long start = System.nanoTime();

            finalResult = simulate(requests, policy);

            long end = System.nanoTime();

            times.add(end - start);
        }

        Collections.sort(times);

        long medianTime = times.get(times.size() / 2);

        System.out.println("\n" + name);
        System.out.println("Hits: " + finalResult.getHits());
        System.out.println("Misses: " + finalResult.getMisses());
        System.out.printf("Hit Rate: %.2f%%%n", finalResult.getHitRate());
        System.out.println("Evictions: " + finalResult.getEvictionCount());
        System.out.println("Median Execution Time: " +
                medianTime / 1_000_000.0 + " ms");
    }

    private static CachePolicy simulate(
            List<String> requests, int policy) {

        CachePolicy cache;

        if (policy == 0) {
            cache = new FIFO(CAPACITY);
        } else if (policy == 1) {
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
}
