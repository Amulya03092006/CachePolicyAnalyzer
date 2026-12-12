
package com.cacheanalyzer.controller;

import com.cacheanalyzer.service.CacheService;

import org.springframework.web.bind.annotation.*;

import com.cacheanalyzer.service.BenchmarkService;

import java.util.*;

@RestController
@RequestMapping("/api")
public class CacheController {

    private final CacheService cacheService;
    private final BenchmarkService benchmarkService;

    // Connect CacheService to the controller
    public CacheController(CacheService cacheService, BenchmarkService benchmarkService) {

            this.cacheService = cacheService;
            this.benchmarkService = benchmarkService;
    }
    @PostMapping("/benchmark")
        public Map<String, Object> runBenchmark() {

        return benchmarkService.runBenchmarks();
    }

    @PostMapping("/simulate")
    public Map<String, Object> simulate(
            @RequestBody Map<String, Object> request) {

        // Validate cache capacity
        if (request == null ||
                !(request.get("capacity") instanceof Number)) {

            throw new IllegalArgumentException(
                    "Please provide a valid cache capacity."
            );
        }

        int capacity =
                ((Number) request.get("capacity")).intValue();

        if (capacity < 1) {
            throw new IllegalArgumentException(
                    "Cache capacity must be at least 1."
            );
        }

        // Validate product requests
        if (!(request.get("requests") instanceof List<?>)) {
            throw new IllegalArgumentException(
                    "Please provide a valid request sequence."
            );
        }

        List<?> rawRequests =
                (List<?>) request.get("requests");

        if (rawRequests.isEmpty()) {
            throw new IllegalArgumentException(
                    "Request sequence cannot be empty."
            );
        }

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

        // Send the request to CacheService
        return cacheService.simulate(capacity, requests);
    }
}
