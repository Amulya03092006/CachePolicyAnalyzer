package com.cacheanalyzer.algorithms;

import java.util.*;

public class FIFO implements CachePolicy {

    private int capacity;

    private Map<String, String> cache;
    private Queue<String> order;

    private int hits = 0;
    private int misses = 0;

    private List<String> evictions = new ArrayList<>();

    public FIFO(int capacity) {
        this.capacity = Math.max(0, capacity);
        cache = new HashMap<>();
        order = new LinkedList<>();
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

        // Update existing key without changing FIFO order
        if (cache.containsKey(key)) {
            cache.put(key, value);
            return;
        }

        // Remove oldest entry if cache is full
        if (cache.size() >= capacity) {

            String oldest = order.poll();

            if (oldest != null) {
                cache.remove(oldest);
                evictions.add(oldest);
            }
        }

        cache.put(key, value);
        order.offer(key);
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