# TimeBlock x402 Crypto Intelligence API & MCP Server

[![npm version](https://img.shields.io/npm/v/timeblock-x402-intel)](https://www.npmjs.com/package/timeblock-x402-intel)
[![Buy $9 Credit Pack](https://img.shields.io/badge/Prepaid_Pack-$9_($10_Balance)-10b981)](https://buy.stripe.com/eVqfZhcnj9lGgDG9lW5wI00)
[![leyingwei03-ux/timeblock-x402-intel MCP server](https://glama.ai/mcp/servers/leyingwei03-ux/timeblock-x402-intel/badges/score.svg)](https://glama.ai/mcp/servers/leyingwei03-ux/timeblock-x402-intel)

> **Dual-Rail Pay-Per-Call (`$0.01–$0.03`/call) · Gasless Base USDC (`x402 v2`) OR Prepaid API Key (`X-API-Key`)**
> Live Mainnet Gateway: **https://api.timeblock.network** · Indexed on Coinbase x402 Bazaar (8 Endpoints)

Autonomous AI trading agents shouldn't juggle 5 expensive `$99/mo` SaaS subscriptions just to scan trending Base/Solana tokens safely, pull cross-exchange funding arbitrage spreads, find Polymarket CLOB depth edges, or screen DeFi yields.

**TimeBlock x402** aggregates and **cross-verifies multiple live independent sources per request** into strict, hallucination-free JSON — paid per call via gasless EIP-3009 USDC micropayments on Base (`eip155:8453`) through Coinbase CDP Facilitator.

---

## Live Mainnet Endpoints (`https://api.timeblock.network`)

### Discovery Radars (Zero-Friction & Leaderboard Scans)
| Endpoint | Price (Base USDC) | Cross-Verified Live Sources | Best For |
| :--- | :---: | :--- | :--- |
| `GET /v1/intel/funding-extremes` | **$0.01** | Binance Futures + Hyperliquid Perps | Zero-param scan of crowded longs, crowded shorts & cross-venue funding arb APR |
| `GET /v1/intel/trending-tokens/:chain` | **$0.02** | GeckoTerminal + DexScreener Boosts + GoPlus | Live trending DEX tokens with automated rug-pull & honeypot screening (`base`, `solana`, `ethereum`, `arbitrum`, `bsc`) |
| `GET /v1/intel/defi-yields/:chain` | **$0.02** | DefiLlama Yields (TVL ≥ `$1M`) + Chain TVL | Risk-filtered organic vs reward APY leaderboard with blue-chip protocol tiering |
| `GET /v1/intel/polymarket-top-edges` | **$0.02** | Polymarket Gamma + Live CLOB Orderbooks | Zero-param Top 5 active prediction markets with strongest CLOB depth skew & edge |

### Deep-Dive Target Audits & Alpha
| Endpoint | Price (Base USDC) | Cross-Verified Live Sources | Best For |
| :--- | :---: | :--- | :--- |
| `GET /v1/intel/token-audit/:chain/:address` | **$0.02** | GoPlus Security + Honeypot.is Sim + DexScreener | Deep rug-pull, honeypot, tax, LP lock & canonical asset verification |
| `GET /v1/intel/alpha-brief/:symbol` | **$0.02** | Binance Futures + OKX Perps + Hyperliquid Perps | 3-venue consensus price, 8h funding rate, L/S ratio & market regime |
| `GET /v1/intel/smart-money/:chain/:address` | **$0.03** | DexScreener Multi-Pool + GeckoTerminal + GoPlus | Wash-trade filtered 24h netflow, active buyers & holder concentration |
| `GET /v1/intel/polymarket-edge/:marketSlug` | **$0.03** | Polymarket Gamma + CLOB Depth + Breaking News RSS | Targeted market orderbook vs cross-verified news fair-probability edge |

Inspect live x402 v2 metadata or try free 15-min delayed redacted demos anytime (zero wallet required):
```bash
# Developer Portal & Interactive Docs
open https://api.timeblock.network

# Free Delayed Redacted JSON Previews
curl -s https://api.timeblock.network/v1/demo/funding-extremes | jq
curl -s https://api.timeblock.network/v1/demo/polymarket-top-edges | jq

# AI Agent Discovery Specs
curl -s https://api.timeblock.network/llms.txt
curl -s https://api.timeblock.network/openapi.json | jq
curl -s https://api.timeblock.network/bazaar/catalog | jq
```

---

## Agent Framework Integrations

Drop-in templates included in [`integrations/`](./integrations/):
- **OpenClaw / Claude Code Skill**: [`integrations/openclaw/SKILL.md`](./integrations/openclaw/SKILL.md)
- **Coinbase AgentKit ActionProvider**: [`integrations/agentkit/timeblockActionProvider.ts`](./integrations/agentkit/timeblockActionProvider.ts)
- **ElizaOS Plugin**: [`integrations/elizaos/timeblockPlugin.ts`](./integrations/elizaos/timeblockPlugin.ts)
- **Vercel AI SDK / LangChain Tools**: [`integrations/vercel-ai/timeblockTools.ts`](./integrations/vercel-ai/timeblockTools.ts)

---

## Quickstart (3 Steps, Zero API Keys)

```bash
git clone https://github.com/leyingwei03-ux/timeblock-x402-intel.git
cd timeblock-x402-intel
npm install
EVM_PRIVATE_KEY=0xYOUR_BASE_AGENT_KEY npm run demo
```

Or probe any endpoint's live x402 v2 quote immediately with `curl`:
```bash
curl -i https://api.timeblock.network/v1/intel/funding-extremes
```

---

## 1-Click MCP Integration (Claude Desktop / Cursor / OpenClaw)

Run directly from npm with `npx` (no manual clone needed), or use [mcp/claude_desktop_config.json](./mcp/claude_desktop_config.json):

### Option A — Autonomous Crypto Rail (x402 Base USDC, Zero API Keys)
```json
{
  "mcpServers": {
    "timeblock-x402-intel": {
      "command": "npx",
      "args": ["-y", "timeblock-x402-intel"],
      "env": {
        "X402_BASE_URL": "https://api.timeblock.network",
        "EVM_PRIVATE_KEY": "0xYOUR_DEDICATED_AGENT_WALLET_KEY"
      }
    }
  }
}
```

### Option B — Prepaid Credit Pack API Key (No Crypto Wallet Required)
Works across both `api.timeblock.network` (Crypto Intel) and `shield.timeblock.network` (Cybersecurity Shield):
```json
{
  "mcpServers": {
    "timeblock-x402-intel": {
      "command": "npx",
      "args": ["-y", "timeblock-x402-intel"],
      "env": {
        "X402_BASE_URL": "https://api.timeblock.network",
        "TIMEBLOCK_API_KEY": "tb_live_YOUR_PREPAID_KEY"
      }
    }
  }
}
```

Exposes all **8 tools** automatically: `funding_extremes`, `trending_tokens`, `defi_yields`, `polymarket_top_edges`, `token_audit`, `alpha_brief`, `smart_money`, `polymarket_edge`.
*(Uses gasless EIP-3009 Base USDC signatures — `0 ETH` required for gas!)*

### Inspect & Test Online on Glama

Browse the server's 8 MCP tools, view its quality score, or test it directly in your browser using [MCP Inspector](https://glama.ai/mcp/inspector) via our [Glama MCP Server listing](https://glama.ai/mcp/servers/leyingwei03-ux/timeblock-x402-intel):

<a href="https://glama.ai/mcp/servers/leyingwei03-ux/timeblock-x402-intel">
  <img width="380" height="200" src="https://glama.ai/mcp/servers/leyingwei03-ux/timeblock-x402-intel/badge" alt="TimeBlock x402 Intelligence MCP server" />
</a>

---

## Two-Phase SLA Protection
We verify your payment authorization off-chain first, cross-verify live upstream data, and **only settle USDC after output meets confidence SLA**. If upstream sources fail, you are never charged.

*Disclaimer: Objective multi-source data synthesis and deterministic risk heuristics only. Not Financial Advice (NFA).*
