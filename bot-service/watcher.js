const axios = require("axios");

let processedTrades = new Set();

async function pollTrades(config) {
  // TODO: Replace with real Roblox trade API polling
  // https://trades.roblox.com/v1/trades/completed?sortOrder=Desc&limit=10
  // Requires .ROBLOSECURITY cookie
  return [];
}

async function sendDeposit(config, deposit) {
  try {
    const res = await axios.post(config.depositUrl, {
      roblox_user_id: deposit.robloxUserId,
      item_name: deposit.itemName,
      roblox_transaction_id: deposit.tradeId || null,
      notes: `Bot deposit: ${deposit.itemName}`,
    }, {
      headers: {
        "Content-Type": "application/json",
        "x-api-key": config.botApiKey,
      },
    });
    console.log(`[DEPOSIT OK] ${deposit.itemName} for user ${deposit.robloxUserId}`, res.data);
  } catch (err) {
    console.error(`[DEPOSIT FAIL] ${deposit.itemName}:`, err.response?.data || err.message);
  }
}

async function pollWithdrawals(config) {
  try {
    const res = await axios.get(config.withdrawPollUrl, {
      headers: { "x-api-key": config.botApiKey },
    });
    const withdrawals = res.data?.withdrawals || [];
    for (const w of withdrawals) {
      console.log(`[WITHDRAW PENDING] txn=${w.id} user=${w.profiles?.roblox_username} amount=${w.amount}`);
      // TODO: Execute Roblox trade to send items to user
      // After trade completes, call completeWithdrawal()
    }
  } catch (err) {
    console.error("[WITHDRAW POLL ERROR]", err.response?.data || err.message);
  }
}

async function completeWithdrawal(config, transactionId, status = "completed", notes = "") {
  try {
    const res = await axios.post(config.withdrawCompleteUrl, {
      transaction_id: transactionId,
      status,
      notes,
    }, {
      headers: {
        "Content-Type": "application/json",
        "x-api-key": config.botApiKey,
      },
    });
    console.log(`[WITHDRAW ${status.toUpperCase()}] txn=${transactionId}`, res.data);
  } catch (err) {
    console.error(`[WITHDRAW COMPLETE FAIL] txn=${transactionId}:`, err.response?.data || err.message);
  }
}

async function runCycle(config) {
  try {
    // Poll for new deposits
    const trades = await pollTrades(config);
    for (const deposit of trades) {
      const key = `${deposit.robloxUserId}-${deposit.itemName}-${deposit.tradeId}`;
      if (processedTrades.has(key)) continue;
      processedTrades.add(key);
      await sendDeposit(config, deposit);
    }

    // Poll for pending withdrawals
    await pollWithdrawals(config);

    // Memory cleanup
    if (processedTrades.size > 1000) {
      const arr = [...processedTrades];
      processedTrades = new Set(arr.slice(arr.length - 500));
    }
  } catch (err) {
    console.error("[WATCHER ERROR]", err.message);
  }
}

module.exports = { runCycle, completeWithdrawal };
