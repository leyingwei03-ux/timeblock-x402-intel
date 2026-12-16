#!/usr/bin/env node
/**
 * Zero-API-Key MCP Server for TimeBlock x402 v2 Crypto Intelligence
 * Live Endpoint: https://api.timeblock.network
 *
 * Works with Claude Desktop, Cursor, OpenClaw, and Coinbase AgentKit.
 * - If EVM_PRIVATE_KEY is set: automatically signs gasless EIP-3009 Base USDC micropayments.
 * - If EVM_PRIVATE_KEY is omitted: returns the x402 v2 quote + Bazaar schema (HTTP 402).
 */
import crypto from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { privateKeyToAccount } from "viem/accounts";
import { z } from "zod";

const BASE_URL = (process.env.X402_BASE_URL || "https://api.timeblock.network").replace(/\/$/, "");
const API_KEY = process.env.TIMEBLOCK_API_KEY?.trim();
const RAW_PK = process.env.EVM_PRIVATE_KEY?.trim();

const EIP3009_TYPES = {
  TransferWithAuthorization: [
    { name: "from", type: "address" },
    { name: "to", type: "address" },
    { name: "value", type: "uint256" },
    { name: "validAfter", type: "uint256" },
    { name: "validBefore", type: "uint256" },
    { name: "nonce", type: "bytes32" }
  ]
};

async function callX402Endpoint(path) {
  const url = `${BASE_URL}${path}`;
  if (API_KEY) {
    const res = await fetch(url, { headers: { "X-API-Key": API_KEY } });
    const remaining = res.headers.get("x-credits-remaining-usdc");
    return {
      status: res.status,
      paymentRail: "prepaid-api-key",
      ...(remaining ? { remainingCreditsUsdc: remaining } : {}),
      data: await res.json().catch(() => null)
    };
  }
  const res402 = await fetch(url);

  if (res402.status !== 402) {
    return { status: res402.status, data: await res402.json() };
  }

  const prHeader = res402.headers.get("payment-required");
  const challenge = prHeader
    ? JSON.parse(Buffer.from(prHeader, "base64").toString("utf-8"))
    : await res402.json();

  if (!RAW_PK) {
    return {
      status: 402,
      note: "Set EVM_PRIVATE_KEY (Base USDC wallet, 0 ETH required) to auto-pay via x402 v2 EIP-3009.",
      paymentRequired: challenge
    };
  }

  const reqs = challenge.accepts[0];
  const pk = RAW_PK.startsWith("0x") ? RAW_PK : `0x${RAW_PK}`;
  const account = privateKeyToAccount(pk);
  const nowSec = Math.floor(Date.now() / 1000);
  const validAfter = BigInt(Math.max(0, nowSec - 60));
  const validBefore = BigInt(nowSec + (reqs.maxTimeoutSeconds || 60));
  const nonce = `0x${crypto.randomBytes(32).toString("hex")}`;

  const signature = await account.signTypedData({
    domain: {
      name: reqs.extra?.name || "USD Coin",
      version: reqs.extra?.version || "2",
      chainId: 8453,
      verifyingContract: reqs.asset
    },
    types: EIP3009_TYPES,
    primaryType: "TransferWithAuthorization",
    message: {
      from: account.address,
      to: reqs.payTo,
      value: BigInt(reqs.amount),
      validAfter,
      validBefore,
      nonce
    }
  });

  const payload = {
    x402Version: 2,
    accepted: reqs,
    payload: {
      signature,
      authorization: {
        from: account.address,
        to: reqs.payTo,
        value: reqs.amount,
        validAfter: validAfter.toString(),
        validBefore: validBefore.toString(),
        nonce
      }
    },
    resource: challenge.resource,
    extensions: challenge.extensions
  };

  const paidRes = await fetch(url, {
    headers: {
      "PAYMENT-SIGNATURE": Buffer.from(JSON.stringify(payload), "utf-8").toString("base64")
    }
  });

  return {
    status: paidRes.status,
    data: await paidRes.json()
  };
}

const server = new McpServer({
  name: "timeblock-x402-intel",
  version: "1.0.0"
});

server.tool(
  "token_audit",
  "Cross-verified token rug-pull & honeypot audit (GoPlus + Honeypot.is + DexScreener). $0.02 Base USDC via x402 v2 or Prepaid API Key.",
  {
    chain: z.enum(["base", "ethereum", "solana", "arbitrum", "bsc", "polygon"]),
    address: z.string().min(10)
  },
  async ({ chain, address }) => {
    const out = await callX402Endpoint(
      `/v1/intel/token-audit/${encodeURIComponent(chain)}/${encodeURIComponent(address)}`
    );
    return { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] };
  }
);

server.tool(
  "smart_money",
  "Multi-pool wash-trade-filtered smart money flow & whale accumulation (DexScreener + GeckoTerminal + GoPlus). $0.03 Base USDC.",
  {
    chain: z.enum(["base", "ethereum", "solana", "arbitrum"]),
    address: z.string().min(10)
  },
  async ({ chain, address }) => {
    const out = await callX402Endpoint(
      `/v1/intel/smart-money/${encodeURIComponent(chain)}/${encodeURIComponent(address)}`
    );
    return { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] };
  }
);

server.tool(
  "polymarket_edge",
  "Live Polymarket CLOB orderbook vs breaking news fair-probability edge detector. $0.03 Base USDC.",
  {
    marketSlug: z.string().min(3)
  },
  async ({ marketSlug }) => {
    const out = await callX402Endpoint(
      `/v1/intel/polymarket-edge/${encodeURIComponent(marketSlug)}`
    );
    return { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] };
  }
);

server.tool(
  "alpha_brief",
  "3-exchange cross-verified perp funding rate, L/S ratio & market regime (Binance + OKX + Hyperliquid). $0.02 Base USDC.",
  {
    symbol: z.string().min(1).max(16)
  },
  async ({ symbol }) => {
    const out = await callX402Endpoint(`/v1/intel/alpha-brief/${encodeURIComponent(symbol)}`);
    return { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] };
  }
);

server.tool(
  "polymarket_top_edges",
  "Zero-param Polymarket scanner ranking top active prediction markets by CLOB orderbook depth skew & momentum edge. $0.02 Base USDC.",
  {
    limit: z.number().int().min(1).max(10).optional()
  },
  async ({ limit }) => {
    const q = limit ? `?limit=${limit}` : "";
    const out = await callX402Endpoint(`/v1/intel/polymarket-top-edges${q}`);
    return { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] };
  }
);

server.tool(
  "funding_extremes",
  "Zero-param perpetual futures funding radar across Binance + Hyperliquid (crowded longs, crowded shorts & cross-venue arb spreads). $0.01 Base USDC.",
  {
    limit: z.number().int().min(1).max(10).optional()
  },
  async ({ limit }) => {
    const q = limit ? `?limit=${limit}` : "";
    const out = await callX402Endpoint(`/v1/intel/funding-extremes${q}`);
    return { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] };
  }
);

server.tool(
  "trending_tokens",
  "Live trending DEX tokens by chain (Base, Solana, ETH, Arbitrum, BSC) cross-checked with DexScreener boosts & GoPlus rug screening. $0.02 Base USDC.",
  {
    chain: z.enum(["base", "solana", "ethereum", "arbitrum", "bsc", "polygon"])
  },
  async ({ chain }) => {
    const out = await callX402Endpoint(`/v1/intel/trending-tokens/${encodeURIComponent(chain)}`);
    return { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] };
  }
);

server.tool(
  "defi_yields",
  "Risk-filtered DeFi yield leaderboard by chain (TVL >= $1M, outlier APYs removed, base vs reward APY split, blue-chip tiering). $0.02 Base USDC.",
  {
    chain: z.enum(["base", "ethereum", "arbitrum", "solana", "optimism", "polygon", "bsc"]),
    stablecoinOnly: z.boolean().optional()
  },
  async ({ chain, stablecoinOnly }) => {
    const q = stablecoinOnly ? "?stablecoinOnly=true" : "";
    const out = await callX402Endpoint(`/v1/intel/defi-yields/${encodeURIComponent(chain)}${q}`);
    return { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
