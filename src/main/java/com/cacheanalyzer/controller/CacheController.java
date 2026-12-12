
package com.cacheanalyzer.controller;

import com.cacheanalyzer.algorithms.FIFO;
import com.cacheanalyzer.algorithms.LRU;
import com.cacheanalyzer.algorithms.LFU;

import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class CacheController {

    @PostMapping("/simulate")
    public Map<String, Object> simulate(
            @RequestBody Map<String, Object> request) {

        // Read cache capacity
        int capacity = ((Number) request.get("capacity")).intValue();

        // Read product request sequence
        List<?> rawRequests = (List<?>) request.get("requests");

        List<String> requests = new ArrayList<>();

        for (Object item : rawRequests) {
            if (!(item instanceof String) ||
                    ((String) item).trim().isEmpty()) {
                throw new IllegalArgumentException(
                    "Every request must be a non-empty string."
                );
            }
            requests.add(((String) item).trim());
        }

        if (capacity < 1) {
            throw new IllegalArgumentException(
                "Cache capacity must be at least 1."
            );
        }

        // Create cache objects
        FIFO fifo = new FIFO(capacity);
        LRU lru = new LRU(capacity);
        LFU lfu = new LFU(capacity);

        // Run all three algorithms on the same requests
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

        // Prepare output
        Map<String, Object> output = new LinkedHashMap<>();

        output.put("FIFO", result(
            fifo.getHits(),
            fifo.getMisses(),
            fifo.getHitRate(),
            fifo.getEvictions(),
            fifo.snapshot()
        ));

        output.put("LRU", result(
            lru.getHits(),
            lru.getMisses(),
            lru.getHitRate(),
            lru.getEvictions(),
            lru.snapshot()
        ));

        output.put("LFU", result(
            lfu.getHits(),
            lfu.getMisses(),
            lfu.getHitRate(),
            lfu.getEvictions(),
            lfu.snapshot()
        ));

        return output;
    }

    // Prepare individual algorithm results
    private Map<String, Object> result(
            int hits,
            int misses,
            double hitRate,
            List<String> evictions,
            Map<String, String> finalCache) {

        Map<String, Object> data = new LinkedHashMap<>();

        data.put("hits", hits);
        data.put("misses", misses);
        data.put("hitRate", hitRate);
        data.put("evictionCount", evictions.size());
        data.put("evictions", evictions);
        data.put("finalCache", finalCache);

        return data;
    }
}
