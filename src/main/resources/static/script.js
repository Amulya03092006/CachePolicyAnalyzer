
const runButton = document.getElementById("runBtn");
const sampleButton = document.getElementById("sampleBtn");

const message = document.getElementById("message");
const results = document.getElementById("results");
const chart = document.getElementById("comparisonChart");

const resultsSection = document.getElementById("resultsSection");
const comparisonSection = document.getElementById("comparisonSection");
const bestPolicy = document.getElementById("bestPolicy");

// Benchmark elements
const benchmarkButton = document.getElementById("benchmarkBtn");
const benchmarkMessage = document.getElementById("benchmarkMessage");
const benchmarkResults = document.getElementById("benchmarkResults");


// LOAD SAMPLE DATA
sampleButton.addEventListener("click", function () {

    document.getElementById("capacity").value = 3;

    document.getElementById("requests").value =
        "IPHONE, LAPTOP, IPHONE, SHOES, WATCH, IPHONE, LAPTOP";

    message.textContent = "Sample data loaded. Click Run Simulation.";
    message.className = "message loading";
});


// RUN MANUAL SIMULATION
async function runSimulation() {

    const capacity = Number(
        document.getElementById("capacity").value
    );

    const requestText =
        document.getElementById("requests").value.trim();

    message.textContent = "";
    message.className = "message";

    if (!Number.isInteger(capacity) || capacity < 1) {
        showMessage("Enter a valid cache capacity.", "error");
        return;
    }

    if (!requestText) {
        showMessage("Please enter product requests.", "error");
        return;
    }

    const requests = requestText
        .split(/[,\s]+/)
        .filter(item => item.trim().length > 0);

    if (requests.length === 0) {
        showMessage("Please enter valid product requests.", "error");
        return;
    }

    resultsSection.hidden = true;
    comparisonSection.hidden = true;

    runButton.disabled = true;
    runButton.innerHTML = "<span>Running...</span>";

    showMessage("Running cache simulation...", "loading");

    try {

        const response = await fetch("/api/simulate", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                capacity: capacity,
                requests: requests
            })
        });

        if (!response.ok) {
            throw new Error("Server error: " + response.status);
        }

        const data = await response.json();

        const policies = ["FIFO", "LRU", "LFU"];

        policies.forEach(policy => {

            if (!data[policy]) {
                throw new Error("Missing " + policy + " results.");
            }
        });

        if (!data.recommendation) {
            throw new Error("Backend recommendation is missing.");
        }

        displayResults(data, policies);
        displayChart(data, policies);
        displayBestPolicy(data);

        resultsSection.hidden = false;
        comparisonSection.hidden = false;

        showMessage(
            "Simulation and comparison completed successfully!",
            "success"
        );

    } catch (error) {

        resultsSection.hidden = true;
        comparisonSection.hidden = true;

        showMessage(
            "Error: " + error.message +
            ". Check whether the Spring Boot backend is running.",
            "error"
        );

    } finally {

        runButton.disabled = false;

        runButton.innerHTML =
            "<span>Run Simulation</span><span>→</span>";
    }
}


// DISPLAY MANUAL RESULTS
function displayResults(data, policies) {

    results.innerHTML = "";

    policies.forEach(policy => {

        const result = data[policy];

        const card = document.createElement("div");
        card.className = "result-card";

        const title = document.createElement("h3");
        title.textContent = policy + " Algorithm";

        card.appendChild(title);

        const hitRate = document.createElement("div");
        hitRate.className = "hit-rate";

        const rateLabel = document.createElement("span");
        rateLabel.textContent = "Hit Rate";

        const rateValue = document.createElement("strong");
        rateValue.textContent =
            Number(result.hitRate).toFixed(2) + "%";

        hitRate.appendChild(rateLabel);
        hitRate.appendChild(rateValue);

        card.appendChild(hitRate);

        const metrics = [
            ["Cache Hits", result.hits],
            ["Cache Misses", result.misses],
            ["Evictions", result.evictionCount],
            [
                "Evicted Keys",
                result.evictions.length > 0
                    ? result.evictions.join(", ")
                    : "None"
            ]
        ];

        metrics.forEach(item => {

            const row = document.createElement("div");
            row.className = "metric";

            const label = document.createElement("span");
            label.textContent = item[0];

            const value = document.createElement("strong");
            value.textContent = item[1];

            row.appendChild(label);
            row.appendChild(value);

            card.appendChild(row);
        });

        const cacheDetails = document.createElement("div");
        cacheDetails.className = "cache-details";

        const cacheTitle = document.createElement("h4");
        cacheTitle.textContent = "Final Cache";

        const cacheContent = document.createElement("p");
        cacheContent.textContent =
            JSON.stringify(result.finalCache);

        cacheDetails.appendChild(cacheTitle);
        cacheDetails.appendChild(cacheContent);

        card.appendChild(cacheDetails);

        results.appendChild(card);
    });
}


// DISPLAY MANUAL COMPARISON CHART
function displayChart(data, policies) {

    chart.innerHTML = "";

    policies.forEach(policy => {

        const hitRate = Number(data[policy].hitRate);

        const row = document.createElement("div");
        row.className = "chart-row";

        const label = document.createElement("div");
        label.className = "chart-label";

        const name = document.createElement("span");
        name.textContent = policy;

        const percentage = document.createElement("span");
        percentage.textContent = hitRate.toFixed(2) + "%";

        label.appendChild(name);
        label.appendChild(percentage);

        const track = document.createElement("div");
        track.className = "chart-track";

        const bar = document.createElement("div");
        bar.className = "chart-bar " + policy.toLowerCase();

        bar.style.width =
            Math.max(0, Math.min(100, hitRate)) + "%";

        track.appendChild(bar);

        row.appendChild(label);
        row.appendChild(track);

        chart.appendChild(row);
    });
}


// DISPLAY MANUAL RECOMMENDATION
function displayBestPolicy(data) {

    if (!data.recommendation) {

        bestPolicy.textContent =
            "Recommendation is not available.";

        return;
    }

    const recommendation = data.recommendation;

    bestPolicy.textContent =
        "Recommended Policy: " + recommendation.policy +
        " | Hit Rate: " +
        Number(recommendation.hitRate).toFixed(2) + "%" +
        " | " + recommendation.reason;
}


// RUN AUTOMATED BENCHMARK
async function runBenchmark() {

    benchmarkButton.disabled = true;

    benchmarkButton.innerHTML =
        "<span>Running Benchmark...</span>";

    benchmarkResults.hidden = true;

    benchmarkMessage.textContent =
        "Running 10,000 requests across four cache implementations. Please wait...";

    benchmarkMessage.className = "message loading";

    try {

        const response = await fetch("/api/benchmark", {
            method: "POST"
        });

        if (!response.ok) {
            throw new Error("Server error: " + response.status);
        }

        const data = await response.json();

        if (!data.recencyBiased || !data.zipfian) {
            throw new Error("Benchmark results are incomplete.");
        }

        // Four implementations for automated benchmarking
        const policies = ["NAIVE", "FIFO", "LRU", "LFU"];

        validateBenchmark(data.recencyBiased, policies);
        validateBenchmark(data.zipfian, policies);

        // Display recency-biased results
        displayBenchmarkResults(
            data.recencyBiased,
            "recencyResults",
            "recencyRecommendation",
            policies
        );

        // Display Zipfian results
        displayBenchmarkResults(
            data.zipfian,
            "zipfianResults",
            "zipfianRecommendation",
            policies
        );

        document.getElementById("benchmarkSummary").textContent =
            "Benchmark completed using cache capacity " +
            data.capacity + " and " + data.totalRequests +
            " requests per workload. Four implementations were compared. " +
            "The best optimized policy depends on the workload pattern.";

        benchmarkResults.hidden = false;

        benchmarkMessage.textContent =
            "Automated benchmark completed successfully!";

        benchmarkMessage.className = "message success";

    } catch (error) {

        benchmarkResults.hidden = true;

        benchmarkMessage.textContent =
            "Benchmark error: " + error.message +
            ". Check whether the Spring Boot backend is running.";

        benchmarkMessage.className = "message error";

    } finally {

        benchmarkButton.disabled = false;

        benchmarkButton.innerHTML =
            "<span>Run Automated Benchmark</span><span>→</span>";
    }
}


// VALIDATE BENCHMARK DATA
function validateBenchmark(data, policies) {

    policies.forEach(policy => {

        if (!data[policy]) {
            throw new Error("Missing " + policy + " benchmark.");
        }

        const result = data[policy];

        if (
            !Number.isFinite(Number(result.hits)) ||
            !Number.isFinite(Number(result.misses)) ||
            !Number.isFinite(Number(result.hitRate)) ||
            !Number.isFinite(Number(result.evictions)) ||
            !Number.isFinite(Number(result.executionTimeMs))
        ) {
            throw new Error("Invalid benchmark metrics for " + policy);
        }
    });

    if (!data.recommendation) {
        throw new Error("Benchmark recommendation is missing.");
    }
}


// DISPLAY BENCHMARK TABLE AND RECOMMENDATION
function displayBenchmarkResults(
    data,
    tableId,
    recommendationId,
    policies
) {

    const tableContainer = document.getElementById(tableId);

    tableContainer.innerHTML = "";

    const highestRate = Math.max(
        ...policies
            .filter(policy => policy !== "NAIVE")
            .map(policy => Number(data[policy].hitRate))
    );

    const table = document.createElement("table");

    const header = document.createElement("thead");
    const headerRow = document.createElement("tr");

    [
        "Algorithm",
        "Hits",
        "Misses",
        "Hit Rate",
        "Evictions",
        "Time (ms)"
    ].forEach(title => {

        const th = document.createElement("th");
        th.textContent = title;
        headerRow.appendChild(th);
    });

    header.appendChild(headerRow);
    table.appendChild(header);

    const body = document.createElement("tbody");

    policies.forEach(policy => {

        const result = data[policy];

        const row = document.createElement("tr");

        // Highlight best optimized policy, excluding NAIVE
        if (
            policy !== "NAIVE" &&
            Number(result.hitRate) === highestRate
        ) {
            row.className = "best-result";
        }

        const values = [
            policy,
            result.hits,
            result.misses,
            Number(result.hitRate).toFixed(2) + "%",
            result.evictions,
            Number(result.executionTimeMs).toFixed(4)
        ];

        values.forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value;

            row.appendChild(cell);
        });

        body.appendChild(row);
    });

    table.appendChild(body);
    tableContainer.appendChild(table);

    // Display recommendation
    const recommendation =
        document.getElementById(recommendationId);

    recommendation.textContent =
        "Recommended Policy: " +
        data.recommendation.policy +
        " | Hit Rate: " +
        Number(data.recommendation.hitRate).toFixed(2) +
        "% | " +
        data.recommendation.reason;
}


// DISPLAY MESSAGES
function showMessage(text, type) {

    message.textContent = text;
    message.className = "message " + type;
}


// CONNECT BUTTONS
runButton.addEventListener("click", runSimulation);

benchmarkButton.addEventListener("click", runBenchmark);
// CLEAR INPUTS AND PREVIOUS RESULTS
const clearButton = document.getElementById("clearBtn");

clearButton.addEventListener("click", function () {

    // Reset input fields
    document.getElementById("capacity").value = 3;
    document.getElementById("requests").value = "";

    // Clear simulation results
    results.innerHTML = "";
    chart.innerHTML = "";
    bestPolicy.textContent = "";

    // Hide previous simulation results
    resultsSection.hidden = true;
    comparisonSection.hidden = true;

    // Clear simulation messages
    message.textContent = "";
    message.className = "message";

    // Clear benchmark results
    benchmarkResults.hidden = true;
    benchmarkMessage.textContent = "";
    benchmarkMessage.className = "message";

    // Clear benchmark tables and recommendations
    document.getElementById("recencyResults").innerHTML = "";
    document.getElementById("zipfianResults").innerHTML = "";

    document.getElementById("recencyRecommendation").textContent = "";
    document.getElementById("zipfianRecommendation").textContent = "";

    document.getElementById("benchmarkSummary").textContent = "";

});
