# Neon Lemonade Syndicate (web)

Next.js App Router app — deploy with **Vercel root directory = `web`**.

**Production:** [https://lemonade-stand-psi.vercel.app](https://lemonade-stand-psi.vercel.app)

Copy to `.env.local` (or start from `.env.example`). Current Base deployment:

```
NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS=0xbef04DF4c9307a2FE8B3E8436f16842135336Dfb
```

Full template:

```
NEXT_PUBLIC_SITE_URL=https://lemonade-stand-psi.vercel.app
NEXT_PUBLIC_CHAIN_ID=8453
NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS=0xbef04DF4c9307a2FE8B3E8436f16842135336Dfb
NEXT_PUBLIC_BASE_APP_ID=69fc3ea9bced645c370bd8b6
NEXT_PUBLIC_BUILDER_CODE=bc_9xlalxi5
# Optional: raw hex suffix instead of ox derivation
# NEXT_PUBLIC_BUILDER_CODE_SUFFIX=0x...
# NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=...
```

`NEXT_PUBLIC_BASE_APP_ID` matches `<meta name="base:app_id" />` for Base domain verification. The app also falls back to this ID in code if the env var is unset.

For new contract deploys, replace `NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS` with the new `forge script` output.

Verify `<meta name="base:app_id" />` via **View Source** on production.

## Scripts

- `npm run dev` — local dev
- `npm run build` — production build
- `npm run lint` — ESLint
