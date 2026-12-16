/**
 * Vercel AI SDK / LangChain compatible tool definitions for TimeBlock x402 API.
 * Uses zod schemas already included in package.json.
 */
import { z } from "zod";
import { callTimeBlockX402, type TimeBlockAgentKitConfig } from "../agentkit/timeblockActionProvider.js";

export function createTimeBlockAiTools(config: TimeBlockAgentKitConfig) {
  return {
    fundingExtremes: {
      description:
        "Scan Binance + Hyperliquid perpetual funding extremes & cross-venue arbitrage APR ($0.01 via x402 or Prepaid API Key).",
      parameters: z.object({
        limit: z.number().int().min(1).max(10).default(5)
      }),
      execute: async ({ limit }: { limit: number }) =>
        callTimeBlockX402(`/v1/intel/funding-extremes?limit=${limit}`, config)
    },
    polymarketTopEdges: {
      description:
        "Scan Top 5 active Polymarket markets for CLOB orderbook depth-skew edges ($0.02 via x402 or Prepaid API Key).",
      parameters: z.object({
        limit: z.number().int().min(1).max(10).default(5)
      }),
      execute: async ({ limit }: { limit: number }) =>
        callTimeBlockX402(`/v1/intel/polymarket-top-edges?limit=${limit}`, config)
    },
    trendingTokens: {
      description:
        "Get trending DEX pools on base/solana/ethereum with GoPlus rug-pull screening ($0.02 via x402 or Prepaid API Key).",
      parameters: z.object({
        chain: z.enum(["base", "solana", "ethereum", "arbitrum", "bsc"]),
        limit: z.number().int().min(1).max(10).default(5)
      }),
      execute: async ({ chain, limit }: { chain: string; limit: number }) =>
        callTimeBlockX402(`/v1/intel/trending-tokens/${chain}?limit=${limit}`, config)
    },
    tokenAudit: {
      description:
        "3-source token security, honeypot, sell-tax & LP-lock audit ($0.02 via x402 or Prepaid API Key).",
      parameters: z.object({
        chain: z.enum(["base", "ethereum", "solana", "arbitrum", "bsc", "polygon"]),
        address: z.string().min(20)
      }),
      execute: async ({ chain, address }: { chain: string; address: string }) =>
        callTimeBlockX402(`/v1/intel/token-audit/${chain}/${address}`, config)
    },
    defiYields: {
      description:
        "Risk-filtered DeFi yields (TVL >= $1M) with organic vs reward APY split ($0.02 via x402 or Prepaid API Key).",
      parameters: z.object({
        chain: z.enum(["base", "ethereum", "arbitrum", "solana", "optimism", "polygon", "bsc"]),
        stablecoinOnly: z.boolean().default(false)
      }),
      execute: async ({ chain, stablecoinOnly }: { chain: string; stablecoinOnly: boolean }) =>
        callTimeBlockX402(`/v1/intel/defi-yields/${chain}?stablecoinOnly=${stablecoinOnly}`, config)
    }
  };
}
