package com.cacheanalyzer.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TestController {

    @GetMapping("/api/health")
    public String checkHealth() {
        return "Cache Policy Analyzer Backend is Running!";
    }
}