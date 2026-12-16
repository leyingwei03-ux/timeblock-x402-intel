/**
 * Coinbase AgentKit ActionProvider template for TimeBlock x402 Intelligence API.
 *
 * Uses gasless EIP-3009 Base USDC x402 v2 micropayments ($0.01-$0.03/call) or Prepaid API Key.
 * Two-phase SLA guarantees no charge on upstream failure.
 */
import crypto from "node:crypto";
import { privateKeyToAccount } from "viem/accounts";

const DEFAULT_BASE_URL = "https://api.timeblock.network";
const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" as const;

export interface TimeBlockAgentKitConfig {
  apiKey?: string;
  privateKey?: `0x${string}`;
  baseUrl?: string;
  maxPriceUsdc?: number;
}

export async function callTimeBlockX402<T = Record<string, unknown>>(
  path: string,
  config: TimeBlockAgentKitConfig
): Promise<T> {
  const baseUrl = (config.baseUrl ?? DEFAULT_BASE_URL).replace(/\/$/, "");
  const url = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const maxPrice = config.maxPriceUsdc ?? 0.10;

  if (config.apiKey?.trim()) {
    const res = await fetch(url, {
      headers: { "X-API-Key": config.apiKey.trim() }
    });
    if (!res.ok) {
      throw new Error(`TimeBlock API Key call failed (${res.status}): ${await res.text()}`);
    }
    return (await res.json()) as T;
  }
  if (!config.privateKey) {
    throw new Error("Configure either apiKey (TIMEBLOCK_API_KEY) or privateKey (EVM_PRIVATE_KEY).");
  }

  // Step 1: Fetch HTTP 402 quote (free, $0 cost)
  const quoteRes = await fetch(url);
  if (quoteRes.status === 200) {
    return (await quoteRes.json()) as T;
  }
  if (quoteRes.status !== 402) {
    throw new Error(`Unexpected status ${quoteRes.status} from ${url}`);
  }

  const reqHeader = quoteRes.headers.get("payment-required");
  if (!reqHeader) throw new Error("Missing PAYMENT-REQUIRED header");

  const quote = JSON.parse(Buffer.from(reqHeader, "base64").toString("utf8"));
  const accept = quote.accepts?.[0];
  if (!accept) throw new Error("Empty accepts array in x402 quote");

  const amountUsdc = Number(accept.amount) / 1e6;
  if (amountUsdc > maxPrice) {
    throw new Error(`Quoted $${amountUsdc} exceeds safety cap $${maxPrice}`);
  }

  // Step 2: Sign gasless EIP-3009 TransferWithAuthorization on Base Mainnet
  const account = privateKeyToAccount(config.privateKey);
  const nowSec = Math.floor(Date.now() / 1000);
  const authorization = {
    from: account.address,
    to: accept.payTo as `0x${string}`,
    value: String(accept.amount),
    validAfter: String(nowSec - 60),
    validBefore: String(nowSec + Number(accept.maxTimeoutSeconds ?? 300)),
    nonce: `0x${crypto.randomBytes(32).toString("hex")}` as `0x${string}`
  };

  const signature = await account.signTypedData({
    domain: {
      name: accept.extra?.name ?? "USD Coin",
      version: accept.extra?.version ?? "2",
      chainId: 8453,
      verifyingContract: (accept.asset ?? BASE_USDC_ADDRESS) as `0x${string}`
    },
    types: {
      TransferWithAuthorization: [
        { name: "from", type: "address" },
        { name: "to", type: "address" },
        { name: "value", type: "uint256" },
        { name: "validAfter", type: "uint256" },
        { name: "validBefore", type: "uint256" },
        { name: "nonce", type: "bytes32" }
      ]
    },
    primaryType: "TransferWithAuthorization",
    message: {
      from: authorization.from,
      to: authorization.to,
      value: BigInt(authorization.value),
      validAfter: BigInt(authorization.validAfter),
      validBefore: BigInt(authorization.validBefore),
      nonce: authorization.nonce
    }
  });

  const paymentPayload = {
    x402Version: 2,
    resource: quote.resource,
    accepted: accept,
    payload: { signature, authorization },
    ...(quote.extensions ? { extensions: quote.extensions } : {})
  };

  // Step 3: Submit PAYMENT-SIGNATURE & receive verified JSON intelligence
  const paidRes = await fetch(url, {
    headers: {
      "PAYMENT-SIGNATURE": Buffer.from(JSON.stringify(paymentPayload)).toString("base64")
    }
  });
  if (!paidRes.ok) {
    throw new Error(`Paid x402 call failed (${paidRes.status}): ${await paidRes.text()}`);
  }
  return (await paidRes.json()) as T;
}

/**
 * Drop-in AgentKit Action definitions ready to register inside your AgentKit runtime.
 */
export function createTimeBlockAgentKitActions(config: TimeBlockAgentKitConfig) {
  return [
    {
      name: "timeblock_funding_extremes",
      description:
        "Scan Binance + Hyperliquid perpetual funding extremes & cross-venue arb APR ($0.01 Base USDC).",
      invoke: (args: { limit?: number } = {}) =>
        callTimeBlockX402(`/v1/intel/funding-extremes?limit=${args.limit ?? 5}`, config)
    },
    {
      name: "timeblock_trending_tokens",
      description:
        "Get trending DEX tokens on base/solana/ethereum with automated GoPlus rug-pull screening ($0.02 Base USDC).",
      invoke: (args: { chain: string; limit?: number }) =>
        callTimeBlockX402(`/v1/intel/trending-tokens/${args.chain}?limit=${args.limit ?? 5}`, config)
    },
    {
      name: "timeblock_token_audit",
      description:
        "3-source honeypot, tax, LP lock & canonical-asset security audit for a token ($0.02 Base USDC).",
      invoke: (args: { chain: string; address: string }) =>
        callTimeBlockX402(`/v1/intel/token-audit/${args.chain}/${args.address}`, config)
    },
    {
      name: "timeblock_polymarket_top_edges",
      description:
        "Scan Top 5 active Polymarket markets for CLOB orderbook depth-skew edges ($0.02 Base USDC).",
      invoke: (args: { limit?: number } = {}) =>
        callTimeBlockX402(`/v1/intel/polymarket-top-edges?limit=${args.limit ?? 5}`, config)
    },
    {
      name: "timeblock_defi_yields",
      description:
        "Risk-filtered DeFi yields (TVL >= $1M) with base vs reward APY breakdown ($0.02 Base USDC).",
      invoke: (args: { chain: string; stablecoinOnly?: boolean }) =>
        callTimeBlockX402(
          `/v1/intel/defi-yields/${args.chain}?stablecoinOnly=${Boolean(args.stablecoinOnly)}`,
          config
        )
    }
  ];
}
