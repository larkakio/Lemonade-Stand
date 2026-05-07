# CheckIn contract

Deploy to Base mainnet (after setting `PRIVATE_KEY` or Foundry wallet):

```bash
cd contracts
forge script script/Deploy.s.sol:Deploy --rpc-url "$BASE_RPC_URL" --broadcast
```

Copy the logged contract address into `NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS` in the Vercel / `web` environment (see also `web/.env.example`).

**Latest deploy (this repo):** `0xbef04DF4c9307a2FE8B3E8436f16842135336Dfb`

Local tests:

```bash
forge test
```
