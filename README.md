# RKFashion House — customer storefront

This is the Next.js customer storefront for RKFashion House.

## Local setup

1. Install Node.js supported by the project's Next.js version.
2. Install dependencies:

   ```bash
   npm ci --legacy-peer-deps
   ```

3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL` to the backend origin (default local value: `http://localhost:5000`).
4. Start the development server:

   ```bash
   npm run dev
   ```

Open http://localhost:3000.

## Validation

```bash
npm run lint
npm run build
```

## Checkout and payment safety

- The checkout uses the backend as the source of truth for product prices, stock, shipping, coupon eligibility and final totals.
- COD is available independently of Razorpay configuration.
- Online payments use Razorpay Checkout in test mode only. The browser never receives the Razorpay Key Secret or webhook secret.
- Payment success is displayed only after backend signature and provider capture verification.
- If the payment window is dismissed or the network fails, check the order detail page before retrying. Do not treat a client-side modal result as the payment ledger.
- Razorpay methods (UPI, cards, net banking, wallets and others) depend on the merchant account's enabled instruments.

See the backend repository's `docs/STAGING_AND_LAUNCH.md` for environment setup, webhook configuration, the staging test matrix and pre-launch blockers.

## Production note

This repository's companion backend intentionally rejects live Razorpay credentials. Do not enable live payments until staging tests, dependency remediation, refund reconciliation, inventory expiry handling, legal/compliance review and an explicitly approved production change are complete.
