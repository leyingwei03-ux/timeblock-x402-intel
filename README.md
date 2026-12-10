# TimeBlock x402 Crypto Intelligence API & MCP Server

> **Zero API Keys · Zero Subscriptions · Pay-Per-Call Base USDC (`x402 v2`)**
> Live Mainnet Gateway: **https://api.timeblock.network**

Autonomous AI trading agents shouldn't juggle 5 expensive `$99/mo` SaaS subscriptions just to check if a token is a honeypot, verify smart-money netflow, compare Polymarket CLOB odds against breaking news, or read cross-exchange funding rates.

**TimeBlock x402** aggregates and **cross-verifies 3 live independent sources per request** into strict, hallucination-free JSON — paid per call via gasless EIP-3009 USDC micropayments on Base (`eip155:8453`) through Coinbase CDP Facilitator.

---

## Live Mainnet Endpoints (`https://api.timeblock.network`)

| Endpoint | Price (Base USDC) | Cross-Verified Live Sources | Best For |
| :--- | :---: | :--- | :--- |
| `GET /v1/intel/token-audit/:chain/:address` | **$0.03** | GoPlus Security + Honeypot.is Sim + DexScreener | Pre-trade rug-pull, honeypot, tax & LP lock screening (Base, ETH, Solana, Arbitrum, BSC, Polygon) |
| `GET /v1/intel/smart-money/:chain/:address` | **$0.06** | DexScreener Multi-Pool + GeckoTerminal + GoPlus | Wash-trade filtered 24h netflow, active buyers & holder concentration |
| `GET /v1/intel/alpha-brief/:symbol` | **$0.05** | Binance Futures + OKX Perps + Hyperliquid Perps | Consensus price, 8h funding rate, L/S ratio & market regime (`BTC`, `ETH`, `SOL`, etc.) |
| `GET /v1/intel/polymarket-edge/:marketSlug` | **$0.08** | Polymarket Gamma + CLOB Depth + Breaking News RSS | Real-time orderbook depth skew & fair-value odds divergence |

Inspect live x402 v2 Bazaar metadata anytime (free):
```bash
curl -s https://api.timeblock.network/bazaar/catalog | jq
```

---

## Quickstart (3 Steps, Zero API Keys)

```bash
git clone https://github.com/leyingwei03-ux/timeblock-x402-intel.git
cd timeblock-x402-intel
npm install
EVM_PRIVATE_KEY=0xYOUR_BASE_AGENT_KEY npm run demo
```

Or test the HTTP 402 quote immediately with `curl`:
```bash
curl -i https://api.timeblock.network/v1/intel/token-audit/base/0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913
```

---

## 1-Click MCP Integration (Claude Desktop / Cursor / OpenClaw)

Run directly from GitHub with `npx` (no manual clone needed), or use [mcp/claude_desktop_config.json](./mcp/claude_desktop_config.json):

```json
{
  "mcpServers": {
    "timeblock-x402-intel": {
      "command": "npx",
      "args": ["-y", "github:leyingwei03-ux/timeblock-x402-intel"],
      "env": {
        "X402_BASE_URL": "https://api.timeblock.network",
        "EVM_PRIVATE_KEY": "0xYOUR_DEDICATED_AGENT_WALLET_KEY"
      }
    }
  }
}
```

Exposes 4 tools automatically: `token_audit`, `smart_money`, `alpha_brief`, `polymarket_edge`.
*(Uses gasless EIP-3009 Base USDC signatures — `0 ETH` required for gas!)*

---

## Two-Phase SLA Protection
We verify your payment authorization off-chain first, cross-verify live upstream data, and **only settle USDC after output meets confidence SLA**. If upstream sources fail, you are never charged.

*Disclaimer: Objective multi-source data synthesis and deterministic risk heuristics only. Not Financial Advice (NFA).*
