#!/usr/bin/env node
/**
 * Deterministically transform raw Monarch GetBudget + GetTransactions JSON into
 * the strict 7-category /giovanna snapshot schema and push it to the AWS Lambda hook.
 *
 * Usage:
 *   node infra/giovanna-budget/build-and-push.mjs <budget.json> <transactions.json> [YYYY-MM]
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const stripBom = (s) => s.replace(/^\uFEFF/, "");

const GROUPS = [
  { id: "personal", label: "Personal", subtitle: "Your monthly spending budget" },
  { id: "shared", label: "Everyday Shared", subtitle: "Food, home, pets & outings together" },
  { id: "funds", label: "Monthly Funds", subtitle: "Set aside each month" },
];

const ALLOWLIST = [
  {
    id: "263919440479507150",
    monarchName: "Giovanna \u2013 Personal",
    label: "Giovanna Personal",
    group: "personal",
    variability: "flexible",
    note: "Clothes, skincare, coffee runs, personal shopping & solo treats",
  },
  {
    id: "187284251341345186",
    monarchName: "Groceries",
    label: "Groceries",
    group: "shared",
    variability: "flexible",
    note: "Food, snacks, drinks & everyday household staples (paper towels, soap, cleaning)",
  },
  {
    id: "187284251341345187",
    monarchName: "Restaurants & Bars",
    label: "Restaurants & Bars",
    group: "shared",
    variability: "flexible",
    note: "Date nights, dining out & takeout together",
  },
  {
    id: "187284251341345192",
    monarchName: "Pets",
    label: "Pets",
    group: "shared",
    variability: "flexible",
    note: "Cat food, litter & pet supplies",
  },
  {
    id: "187284251341345190",
    monarchName: "Entertainment & Recreation",
    label: "Entertainment & Recreation",
    group: "shared",
    variability: "flexible",
    note: "Movies, outings & shared fun",
  },
  {
    id: "187284251341345196",
    monarchName: "Furniture & Housewares",
    label: "Furniture & Housewares",
    group: "shared",
    variability: "flexible",
    note: "Home decor, wall calendar, kitchenware, frames & organizers",
  },
  {
    id: "187284251341345171",
    monarchName: "Gifts",
    label: "Gifts",
    group: "funds",
    variability: "non_monthly",
    note: "Birthdays & gifts ($50 each)",
  },
];

const AMEX_GOLD_ACCOUNT_ID = "261070858448655035";

const [budgetFile, txFile, monthArg] = process.argv.slice(2);
if (!budgetFile || !txFile) {
  console.error("Usage: node build-and-push.mjs <budget.json> <transactions.json> [YYYY-MM]");
  process.exit(1);
}

const budgetRaw = JSON.parse(stripBom(fs.readFileSync(budgetFile, "utf8")));
const txRaw = JSON.parse(stripBom(fs.readFileSync(txFile, "utf8")));

const rows = Array.isArray(budgetRaw.data) ? budgetRaw.data : [];
const firstMonth = (rows.find((r) => r && r.month) || {}).month || "";
const month = monthArg || (firstMonth ? firstMonth.slice(0, 7) : new Date().toISOString().slice(0, 7));

const [yr, mo] = month.split("-").map(Number);
const monthLabel = new Date(yr, mo - 1, 1).toLocaleString("en-US", {
  month: "long",
  year: "numeric",
});

const allowedIds = new Set(ALLOWLIST.map((c) => c.id));
const idToLabel = Object.fromEntries(ALLOWLIST.map((c) => [c.id, c.label]));
const nameToLabel = Object.fromEntries(ALLOWLIST.map((c) => [c.monarchName, c.label]));

const isAmexMonthlyDunkinCredit = (tx) => {
  if (!tx) return false;
  const merch = String(tx.merchant || "").toLowerCase();
  const isDunkin = merch === "dunkin'" || merch === "dunkin";
  const isSeven = Math.abs(Math.abs(Number(tx.amount)) - 7) < 0.005;
  const isAmexGold =
    tx.account_id === AMEX_GOLD_ACCOUNT_ID ||
    String(tx.account || "").toLowerCase().includes("gold card");
  return isDunkin && isSeven && isAmexGold;
};

const rawTxns = Array.isArray(txRaw.transactions) ? txRaw.transactions : [];
const recentTransactions = rawTxns
  .filter((tx) => {
    if (!tx || tx.hide_from_reports) return false;
    if (!allowedIds.has(String(tx.category_id || ""))) return false;
    if (isAmexMonthlyDunkinCredit(tx)) return false;
    return true;
  })
  .slice(0, 150)
  .map((tx) => ({
    date: String(tx.date || "").slice(0, 10),
    merchant: String(tx.merchant || "Purchase"),
    category: idToLabel[tx.category_id] || nameToLabel[tx.category] || String(tx.category || ""),
    categoryId: String(tx.category_id || ""),
    amount: Math.round(-Number(tx.amount || 0) * 100) / 100,
    pending: Boolean(tx.pending),
  }));

const categories = ALLOWLIST.map((meta) => {
  const row = rows.find((r) => r && r.category === meta.monarchName);
  return {
    id: meta.id,
    monarchName: meta.monarchName,
    label: meta.label,
    group: meta.group,
    variability: meta.variability,
    budget: row ? Math.round(Number(row.budget_amount || 0) * 100) / 100 : 0,
    spent: row ? Math.round(Number(row.actual_amount || 0) * 100) / 100 : 0,
    note: meta.note,
  };
});

const payload = {
  schemaVersion: 1,
  month,
  monthLabel,
  updatedAt: new Date().toISOString(),
  source: "Monarch Money",
  currency: "USD",
  groups: GROUPS,
  categories,
  recentTransactions,
};

const candidates = [
  process.env.GIOVANNA_HOOK_CONFIG,
  path.join(os.homedir(), ".giovanna-budget-hook.json"),
  path.join(os.homedir(), ".gemini", "config", "giovanna-budget-hook.json"),
].filter(Boolean);

const cfgPath = candidates.find((p) => fs.existsSync(p));
if (!cfgPath) {
  console.error(`Hook config not found. Checked: ${candidates.join(", ")}`);
  process.exit(1);
}

const { apiUrl, token } = JSON.parse(stripBom(fs.readFileSync(cfgPath, "utf8")));
if (!apiUrl || !token) {
  console.error("Hook config must include apiUrl and token.");
  process.exit(1);
}

const res = await fetch(apiUrl, {
  method: "PUT",
  headers: {
    "Content-Type": "application/json",
    "x-budget-hook-token": token,
  },
  body: JSON.stringify(payload),
});

const text = await res.text();
if (!res.ok) {
  console.error(`Hook PUT failed (${res.status}): ${text}`);
  process.exit(1);
}

console.log(text);
console.log(
  "Summary:",
  JSON.stringify({
    month,
    totalBudget: categories.reduce((s, c) => s + c.budget, 0),
    totalSpent: Math.round(categories.reduce((s, c) => s + c.spent, 0) * 100) / 100,
    recentCount: recentTransactions.length,
  })
);
