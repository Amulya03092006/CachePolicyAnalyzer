
const runButton = document.getElementById("runBtn");
const sampleButton = document.getElementById("sampleBtn");

const message = document.getElementById("message");
const results = document.getElementById("results");
const chart = document.getElementById("comparisonChart");

const resultsSection = document.getElementById("resultsSection");
const comparisonSection = document.getElementById("comparisonSection");
const bestPolicy = document.getElementById("bestPolicy");

// Load sample data
sampleButton.addEventListener("click", function () {
    document.getElementById("capacity").value = 3;

    document.getElementById("requests").value =
        "IPHONE, LAPTOP, IPHONE, SHOES, WATCH, IPHONE, LAPTOP";

    message.textContent = "Sample data loaded. Click Run Simulation.";
    message.className = "message loading";
});

// Run simulation
async function runSimulation() {

    const capacity = Number(document.getElementById("capacity").value);

    const requestText =
        document.getElementById("requests").value.trim();

    message.textContent = "";
    message.className = "message";

    // Input validation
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

    // Hide old results while a new simulation runs
    resultsSection.hidden = true;
    comparisonSection.hidden = true;

    runButton.disabled = true;
    runButton.innerHTML = "<span>Running...</span>";

    showMessage("Running cache simulation...", "loading");

    try {

        // Send request to Spring Boot backend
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

        // Check backend response
        policies.forEach(policy => {
            if (!data[policy]) {
                throw new Error("Missing " + policy + " results.");
            }
        });

        // Display algorithm results
        displayResults(data, policies);

        // Display performance chart
        displayChart(data, policies);

        // Display best hit rate
        displayBestPolicy(data, policies);

        // Show sections only after successful simulation
        resultsSection.hidden = false;
        comparisonSection.hidden = false;

        // Success message appears after the result sections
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


// Display FIFO, LRU and LFU result cards
function displayResults(data, policies) {

    results.innerHTML = "";

    policies.forEach(policy => {

        const result = data[policy];

        const card = document.createElement("div");
        card.className = "result-card";

        const title = document.createElement("h3");
        title.textContent = policy + " Algorithm";

        card.appendChild(title);

        // Hit rate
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

        // Metrics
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

        // Final cache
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


// Display performance comparison chart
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


// Identify the algorithm with the highest hit rate
function displayBestPolicy(data, policies) {

    const highestRate = Math.max(
        ...policies.map(policy => Number(data[policy].hitRate))
    );

    const winners = policies.filter(
        policy => Number(data[policy].hitRate) === highestRate
    );

    if (winners.length === policies.length) {
        bestPolicy.textContent =
            "All three algorithms have the same cache hit rate.";
    } else {
        bestPolicy.textContent =
            "Best Hit Rate: " + winners.join(" and ") +
            " with " + highestRate.toFixed(2) + "%.";
    }
}


// Display messages
function showMessage(text, type) {

    message.textContent = text;
    message.className = "message " + type;
}


// Connect button
runButton.addEventListener("click", runSimulation);
