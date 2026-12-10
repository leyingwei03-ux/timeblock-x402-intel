/**
 * Minimal x402 v2 Quickstart Client -> https://api.timeblock.network
 * Zero API keys, zero monthly subscription, gasless EIP-3009 Base USDC micropayments.
 *
 * Run:
 *   EVM_PRIVATE_KEY=0x... npx tsx examples/quickstart.ts
 */
import crypto from "node:crypto";
import { privateKeyToAccount } from "viem/accounts";

const ENDPOINT =
  process.env.ENDPOINT_URL ||
  "https://api.timeblock.network/v1/intel/token-audit/base/0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

async function main() {
  // 1. Probe endpoint -> receive HTTP 402 + PAYMENT-REQUIRED (Base64 x402 v2 quote)
  const challengeRes = await fetch(ENDPOINT);
  const challenge = JSON.parse(
    Buffer.from(challengeRes.headers.get("payment-required")!, "base64").toString("utf-8")
  );
  const reqs = challenge.accepts[0];
  console.log(`Quote: $${(Number(reqs.amount) / 1e6).toFixed(4)} USDC on ${reqs.network}`);

  const rawPk = process.env.EVM_PRIVATE_KEY?.trim();
  if (!rawPk) {
    console.log("Set EVM_PRIVATE_KEY (Base USDC, 0 ETH needed) to complete payment.");
    return;
  }

  // 2. Sign gasless EIP-3009 TransferWithAuthorization on Base Mainnet
  const account = privateKeyToAccount((rawPk.startsWith("0x") ? rawPk : `0x${rawPk}`) as `0x${string}`);
  const now = Math.floor(Date.now() / 1000);
  const nonce = `0x${crypto.randomBytes(32).toString("hex")}` as `0x${string}`;
  const signature = await account.signTypedData({
    domain: { name: "USD Coin", version: "2", chainId: 8453, verifyingContract: reqs.asset },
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
      from: account.address,
      to: reqs.payTo,
      value: BigInt(reqs.amount),
      validAfter: BigInt(now - 60),
      validBefore: BigInt(now + reqs.maxTimeoutSeconds),
      nonce
    }
  });

  // 3. Retry with PAYMENT-SIGNATURE -> receive cross-verified JSON + on-chain receipt
  const paymentHeader = Buffer.from(
    JSON.stringify({
      x402Version: 2,
      accepted: reqs,
      payload: {
        signature,
        authorization: {
          from: account.address,
          to: reqs.payTo,
          value: reqs.amount,
          validAfter: String(now - 60),
          validBefore: String(now + reqs.maxTimeoutSeconds),
          nonce
        }
      },
      resource: challenge.resource,
      extensions: challenge.extensions
    })
  ).toString("base64");

  const paidRes = await fetch(ENDPOINT, {
    headers: { "PAYMENT-SIGNATURE": paymentHeader }
  });
  console.log(JSON.stringify(await paidRes.json(), null, 2));
}

main().catch(console.error);
