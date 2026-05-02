const config = require("./config.json");
const { runCycle } = require("./watcher");

console.log("=================================");
console.log("  xpBet Bot Service Started");
console.log(`  Polling every ${config.pollIntervalMs}ms`);
console.log(`  Deposit API: ${config.depositUrl}`);
console.log(`  Withdraw API: ${config.withdrawPollUrl}`);
console.log("=================================");

async function main() {
  await runCycle(config);
  setInterval(() => runCycle(config), config.pollIntervalMs);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
