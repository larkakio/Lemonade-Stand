# Lemonade Stand · Base

Monorepo for **Neon Lemonade Syndicate**:

- **`contracts/`** — Foundry `CheckIn` contract (daily UTC check-in, `msg.value` rejected). Run `forge test` locally. Deploy with `forge script` (see `contracts/README.md`).
- **`web/`** — Next.js 16 app (Vercel root = `web`): mobile-first game + wagmi/viem + optional ERC-8021 builder suffix via `ox` on check-in. See `web/README.md` for env vars.

**Live app:** https://lemonade-stand-psi.vercel.app

**CheckIn (deployed):** `0xbef04DF4c9307a2FE8B3E8436f16842135336Dfb` — set as `NEXT_PUBLIC_CHECK_IN_CONTRACT_ADDRESS` in `web/.env.local` / Vercel.

## Assets

Raster marketing assets live in `web/public/`:

- `app-icon.jpg` — 1024×1024, square, &lt; 1 MB  
- `app-thumbnail.jpg` — 1910×1000 (1.91∶1), &lt; 1 MB  
