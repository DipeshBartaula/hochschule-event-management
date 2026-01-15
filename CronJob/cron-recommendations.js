require("dotenv").config();

const API_URL = process.env.API_URL || "http://localhost:5000";
const CRON_API_KEY = process.env.CRON_API_KEY;
const CRON_INTERVAL_MINUTES = parseInt(
  process.env.CRON_INTERVAL_MINUTES || "60",
  10
);

if (!CRON_API_KEY) {
  console.error("Error: CRON_API_KEY environment variable is required");
  process.exit(1);
}

async function runRecommendations() {
  const endpoint = `${API_URL}/coffee-buddies/cron/run-recommendations`;

  console.log(`[${new Date().toISOString()}] Running batch recommendations...`);
  console.log(`Endpoint: ${endpoint}`);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-cron-api-key": CRON_API_KEY,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    const result = await response.json();
    console.log(`[${new Date().toISOString()}] Success!`);
    console.log(`  Processed: ${result.processed} profiles`);
    console.log(`  New matches: ${result.newMatches}`);

    return result;
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error:`, error.message);
    throw error;
  }
}

async function main() {
  const isBackground = process.argv.includes("--background");

  if (isBackground) {
    console.log(
      `Background cron daemon (interval: ${CRON_INTERVAL_MINUTES} minutes)`
    );

    // Run immediately
    await runRecommendations().catch(() => {});

    // Then run on interval
    const intervalMs = CRON_INTERVAL_MINUTES * 60 * 1000;
    setInterval(async () => {
      await runRecommendations().catch(() => {});
    }, intervalMs);
  } else {
    // Run once
    try {
      await runRecommendations();
      process.exit(0);
    } catch (error) {
      process.exit(1);
    }
  }
}

main();
