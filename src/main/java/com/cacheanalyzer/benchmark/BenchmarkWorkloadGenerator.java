
package com.cacheanalyzer.benchmark;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

public class BenchmarkWorkloadGenerator {

    // Workload 1: Recency-biased
    public static List<String> generateRecencyBiased(int totalRequests) {

        List<String> requests = new ArrayList<>();

        String[] products = {
            "A", "B", "C", "D",
            "E", "F", "G", "H",
            "I", "J", "K", "L"
        };

        String[] accessPattern = {
            "A", "B", "A", "C", "B",
            "A", "D", "A", "B", "C"
        };

        for (int i = 0; i < totalRequests; i++) {

            // Change the popular product group every 500 requests
            int group = (i / 500) % 3;

            // Select a product from the current group
            String product = accessPattern[i % accessPattern.length];

            int productIndex = group * 4;

            switch (product) {

                case "A":
                    requests.add(products[productIndex]);
                    break;

                case "B":
                    requests.add(products[productIndex + 1]);
                    break;

                case "C":
                    requests.add(products[productIndex + 2]);
                    break;

                case "D":
                    requests.add(products[productIndex + 3]);
                    break;
            }
        }

        return requests;
    }

    // Workload 2: Zipfian / popularity-skewed
    public static List<String> generateZipfian(int totalRequests) {

        List<String> requests = new ArrayList<>();

        String[] products = {
            "IPHONE",
            "LAPTOP",
            "SHOES",
            "WATCH",
            "TABLET",
            "CAMERA",
            "HEADPHONES",
            "KEYBOARD",
            "MOUSE",
            "MONITOR"
        };

        Random random = new Random(42);

        double[] cumulative = {
            0.3414,
            0.5121,
            0.6261,
            0.7115,
            0.7799,
            0.8368,
            0.8856,
            0.9283,
            0.9663,
            1.0000
        };

        for (int i = 0; i < totalRequests; i++) {

            double value = random.nextDouble();

            for (int j = 0; j < cumulative.length; j++) {

                if (value <= cumulative[j]) {
                    requests.add(products[j]);
                    break;
                }
            }
        }

        return requests;
    }
}
