package com.cacheanalyzer;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CachePolicyAnalyzerApplication {

    public static void main(String[] args) {

        SpringApplication.run(
            CachePolicyAnalyzerApplication.class,
            args
        );

        System.out.println("Cache Policy Analyzer Started!");
    }
}