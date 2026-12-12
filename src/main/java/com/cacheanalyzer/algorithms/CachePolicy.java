
package com.cacheanalyzer.algorithms;

import java.util.List;
import java.util.Map;

public interface CachePolicy {

    String get(String key);

    void put(String key, String value);

    int getHits();

    int getMisses();

    int getEvictionCount();

    List<String> getEvictions();

    double getHitRate();

    Map<String, String> snapshot();
}
