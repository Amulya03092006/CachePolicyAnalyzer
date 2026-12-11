package com.cacheanalyzer.algorithms;

import java.util.*;

public class LFU implements CachePolicy {

    private int capacity;

    private Map<String, String> cache;

    private Map<String, Integer> frequency;

    // Stores keys grouped by their frequency
    // LinkedHashSet maintains insertion order
    private Map<Integer, LinkedHashSet<String>> frequencyMap;

    private int minFrequency = 0;

    private int hits = 0;
    private int misses = 0;

    private List<String> evictions = new ArrayList<>();

    public LFU(int capacity) {

        this.capacity = Math.max(0, capacity);

        cache = new HashMap<>();
        frequency = new HashMap<>();
        frequencyMap = new HashMap<>();
    }

    public String get(String key) {

        if (!cache.containsKey(key)) {
            misses++;
            return null;
        }

        hits++;

        increaseFrequency(key);

        return cache.get(key);
    }

    private void increaseFrequency(String key) {

        int oldFrequency = frequency.get(key);

        LinkedHashSet<String> oldSet =
                frequencyMap.get(oldFrequency);

        oldSet.remove(key);

        // Update minimum frequency
        if (oldSet.isEmpty()) {

            frequencyMap.remove(oldFrequency);

            if (minFrequency == oldFrequency) {
                minFrequency++;
            }
        }

        int newFrequency = oldFrequency + 1;

        frequency.put(key, newFrequency);

        frequencyMap
            .computeIfAbsent(
                newFrequency,
                k -> new LinkedHashSet<>()
            )
            .add(key);
    }

    public void put(String key, String value) {

        if (capacity == 0) {
            return;
        }

        // Update existing value
        if (cache.containsKey(key)) {
            cache.put(key, value);
            return;
        }

        // Evict least frequently used entry
        if (cache.size() >= capacity) {

            LinkedHashSet<String> minSet =
                    frequencyMap.get(minFrequency);

            String oldest = minSet.iterator().next();

            minSet.remove(oldest);

            if (minSet.isEmpty()) {
                frequencyMap.remove(minFrequency);
            }

            cache.remove(oldest);
            frequency.remove(oldest);

            evictions.add(oldest);
        }

        // Insert new entry with frequency 1
        cache.put(key, value);

        frequency.put(key, 1);

        frequencyMap
            .computeIfAbsent(
                1,
                k -> new LinkedHashSet<>()
            )
            .add(key);

        minFrequency = 1;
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
        return new HashMap<>(cache);
    }
}