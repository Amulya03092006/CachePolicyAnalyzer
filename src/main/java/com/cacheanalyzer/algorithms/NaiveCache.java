
package com.cacheanalyzer.algorithms;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class NaiveCache implements CachePolicy {

    private static class Entry {
        String key;
        String value;

        Entry(String key, String value) {
            this.key = key;
            this.value = value;
        }
    }

    private final int capacity;

    private final List<Entry> cache = new ArrayList<>();
    private final List<String> evictions = new ArrayList<>();

    private int hits = 0;
    private int misses = 0;

    public NaiveCache(int capacity) {
        if (capacity < 1) {
            throw new IllegalArgumentException(
                    "Cache capacity must be at least 1."
            );
        }

        this.capacity = capacity;
    }

    // Linear search for a product
    @Override
    public String get(String key) {

        for (Entry entry : cache) {

            if (entry.key.equals(key)) {
                hits++;
                return entry.value;
            }
        }

        misses++;
        return null;
    }

    // Linear search before inserting or updating
    @Override
    public void put(String key, String value) {

        for (Entry entry : cache) {

            if (entry.key.equals(key)) {
                entry.value = value;
                return;
            }
        }

        // Remove the oldest product when full
        if (cache.size() >= capacity) {
            Entry removed = cache.remove(0);
            evictions.add(removed.key);
        }

        cache.add(new Entry(key, value));
    }

    @Override
    public int getHits() {
        return hits;
    }

    @Override
    public int getMisses() {
        return misses;
    }

    @Override
    public int getEvictionCount() {
        return evictions.size();
    }

    @Override
    public List<String> getEvictions() {
        return new ArrayList<>(evictions);
    }

    @Override
    public double getHitRate() {

        int total = hits + misses;

        if (total == 0) {
            return 0;
        }

        return (hits * 100.0) / total;
    }

    @Override
    public Map<String, String> snapshot() {

        Map<String, String> result = new LinkedHashMap<>();

        for (Entry entry : cache) {
            result.put(entry.key, entry.value);
        }

        return result;
    }
}
