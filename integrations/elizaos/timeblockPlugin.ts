/**
 * ElizaOS Plugin template for TimeBlock x402 Intelligence API (https://api.timeblock.network).
 *
 * Register this plugin inside your ElizaOS character config and set EVM_PRIVATE_KEY
 * to a dedicated Base USDC agent wallet (0 ETH needed — gasless EIP-3009).
 */
import { callTimeBlockX402 } from "../agentkit/timeblockActionProvider.js";

export interface ElizaActionContext {
  privateKey: `0x${string}`;
  baseUrl?: string;
}

export function createTimeBlockElizaPlugin(ctx: ElizaActionContext) {
  return {
    name: "timeblock-x402-intel",
    description:
      "Cross-verified crypto token rug-checks, Binance/Hyperliquid funding arb, DeFi yields & Polymarket CLOB edges paid per call via Base USDC x402 v2.",
    actions: [
      {
        name: "SCAN_FUNDING_ARB",
        similes: ["CHECK_FUNDING_RATES", "PERP_ARB_RADAR", "CROWDED_LONGS"],
        description: "Fetch live Binance vs Hyperliquid perpetual funding arbitrage spreads ($0.02 USDC).",
        validate: async () => Boolean(ctx.privateKey),
        handler: async () =>
          callTimeBlockX402("/v1/intel/funding-extremes?limit=5", {
            privateKey: ctx.privateKey,
            baseUrl: ctx.baseUrl,
            maxPriceUsdc: 0.03
          })
      },
      {
        name: "SCAN_POLYMARKET_EDGES",
        similes: ["POLYMARKET_ALPHA", "PREDICTION_MARKET_EDGES"],
        description: "Scan Top 5 active Polymarket CLOB orderbook depth edges ($0.05 USDC).",
        validate: async () => Boolean(ctx.privateKey),
        handler: async () =>
          callTimeBlockX402("/v1/intel/polymarket-top-edges?limit=5", {
            privateKey: ctx.privateKey,
            baseUrl: ctx.baseUrl,
            maxPriceUsdc: 0.06
          })
      },
      {
        name: "AUDIT_TOKEN_SECURITY",
        similes: ["RUG_CHECK", "HONEYPOT_CHECK", "CHECK_CONTRACT"],
        description: "Run 3-source token security & honeypot audit ($0.03 USDC).",
        validate: async () => Boolean(ctx.privateKey),
        handler: async (params: { chain: string; address: string }) =>
          callTimeBlockX402(`/v1/intel/token-audit/${params.chain}/${params.address}`, {
            privateKey: ctx.privateKey,
            baseUrl: ctx.baseUrl,
            maxPriceUsdc: 0.04
          })
      },
      {
        name: "SCAN_BASE_TRENDING",
        similes: ["TRENDING_TOKENS", "SAFE_TRENDING_MEMES"],
        description: "Fetch Base trending DEX tokens with automated GoPlus rug scores ($0.03 USDC).",
        validate: async () => Boolean(ctx.privateKey),
        handler: async (params: { chain?: string } = {}) =>
          callTimeBlockX402(`/v1/intel/trending-tokens/${params.chain ?? "base"}?limit=5`, {
            privateKey: ctx.privateKey,
            baseUrl: ctx.baseUrl,
            maxPriceUsdc: 0.04
          })
      }
    ]
  };
}
