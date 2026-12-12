
package com.cacheanalyzer.service;

import com.cacheanalyzer.algorithms.CachePolicy;
import com.cacheanalyzer.algorithms.FIFO;
import com.cacheanalyzer.algorithms.LRU;
import com.cacheanalyzer.algorithms.LFU;

import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class CacheService {

    public Map<String, Object> simulate(
            int capacity, List<String> requests) {

        // Create all three cache policies
        CachePolicy fifo = new FIFO(capacity);
        CachePolicy lru = new LRU(capacity);
        CachePolicy lfu = new LFU(capacity);

        // Run the same requests through every policy
        for (String key : requests) {

            if (fifo.get(key) == null) {
                fifo.put(key, "Product: " + key);
            }

            if (lru.get(key) == null) {
                lru.put(key, "Product: " + key);
            }

            if (lfu.get(key) == null) {
                lfu.put(key, "Product: " + key);
            }
        }

        // Store individual results
        Map<String, Object> output = new LinkedHashMap<>();

        output.put("FIFO", createResult(fifo));
        output.put("LRU", createResult(lru));
        output.put("LFU", createResult(lfu));

        // Add automatic policy recommendation
        output.put("recommendation", recommendPolicy(
                fifo, lru, lfu
        ));

        return output;
    }

    // Prepare results for one algorithm
    private Map<String, Object> createResult(CachePolicy cache) {

        Map<String, Object> data = new LinkedHashMap<>();

        data.put("hits", cache.getHits());
        data.put("misses", cache.getMisses());
        data.put("hitRate", cache.getHitRate());
        data.put("evictionCount", cache.getEvictionCount());
        data.put("evictions", cache.getEvictions());
        data.put("finalCache", cache.snapshot());

        return data;
    }

    // Recommend the policy with the highest hit rate
    private Map<String, Object> recommendPolicy(
            CachePolicy fifo,
            CachePolicy lru,
            CachePolicy lfu) {

        double highestRate = Math.max(
                fifo.getHitRate(),
                Math.max(lru.getHitRate(), lfu.getHitRate())
        );

        List<String> winners = new ArrayList<>();

        if (Double.compare(fifo.getHitRate(), highestRate) == 0) {
            winners.add("FIFO");
        }

        if (Double.compare(lru.getHitRate(), highestRate) == 0) {
            winners.add("LRU");
        }

        if (Double.compare(lfu.getHitRate(), highestRate) == 0) {
            winners.add("LFU");
        }

        Map<String, Object> recommendation = new LinkedHashMap<>();

        if (winners.size() == 3) {

            recommendation.put("policy", "No clear winner");

            recommendation.put(
                    "reason",
                    "All three policies achieved the same hit rate."
            );

        } else {

            recommendation.put(
                    "policy",
                    String.join(" and ", winners)
            );

            recommendation.put(
                    "reason",
                    "This policy achieved the highest hit rate for the given request sequence."
            );
        }

        recommendation.put("hitRate", highestRate);

        return recommendation;
    }
}
