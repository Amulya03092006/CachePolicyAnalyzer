package com.cacheanalyzer.algorithms;

import java.util.*;

public class LRU implements CachePolicy {

    private int capacity;

    // Access-order LinkedHashMap keeps least recently used first
    private LinkedHashMap<String, String> cache;

    private int hits = 0;
    private int misses = 0;

    private List<String> evictions = new ArrayList<>();

    public LRU(int capacity) {

        this.capacity = Math.max(0, capacity);

        cache = new LinkedHashMap<>(16, 0.75f, true);
    }

    public String get(String key) {

        if (cache.containsKey(key)) {
            hits++;
            return cache.get(key);
        }

        misses++;
        return null;
    }

    public void put(String key, String value) {

        if (capacity == 0) {
            return;
        }

        // Update existing key
        if (cache.containsKey(key)) {
            cache.put(key, value);
            return;
        }

        // Remove least recently used entry
        if (cache.size() >= capacity) {

            String oldest = cache.keySet().iterator().next();

            cache.remove(oldest);
            evictions.add(oldest);
        }

        cache.put(key, value);
    }

    public int getHits() {
        return hits;
    }

    public int getMisses() {
        return misses;
    }

    public int getEvictionCount() {
        return evictions.size();
    }

    public List<String> getEvictions() {
        return new ArrayList<>(evictions);
    }

    public double getHitRate() {

        int total = hits + misses;

        if (total == 0) {
            return 0.0;
        }

        return (double) hits / total * 100;
    }

    public Map<String, String> snapshot() {
        return new LinkedHashMap<>(cache);
    }
}