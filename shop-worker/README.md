# Shop connector (Cloudflare Worker)

`worker.js` is the code for the Cloudflare Worker **unmasked-shop** (https://unmasked-shop.shannon-1a8.workers.dev), which connects the site to Printful and Stripe.

## How an order flows
1. Product pages load sizes, colors, prices and mockups from `/products` (Printful, cached 5 minutes). Product copy lives in `assets/shop.json`, not in Printful.
2. The bag (in the visitor's browser) posts item ids and quantities to `/checkout`. The Worker looks up prices in Printful itself and opens a Stripe Checkout page.
3. After payment, Stripe calls `/stripe-webhook`. The Worker checks Stripe's signature and creates the Printful order, as a **draft** unless `PRINTFUL_CONFIRM` is `1`. The order number is made from the Stripe session, so a retried webhook can't make a duplicate.
4. Stripe emails the receipt. Printful emails tracking when it ships.

## Secrets (encrypted, set in Cloudflare: Worker > Settings > Variables and Secrets)
- `PRINTFUL_TOKEN`: Printful store-level private token (view and manage orders, view store products, view and manage webhooks). Tokens expire after at most two years.
- `STRIPE_SECRET_KEY`: Stripe secret key, `sk_test_...` while testing, `sk_live_...` when live.
- `STRIPE_WEBHOOK_SECRET`: signing secret (`whsec_...`) of the Stripe webhook pointed at `/stripe-webhook`, event `checkout.session.completed`.

Never commit these, paste them into the site or send them to the browser.

## Settings (plain text variables, optional)
`PRINTFUL_CONFIRM` (`1` = send paid orders straight to production), `SHIP_COUNTRIES` (default `US`), `SHIP_CENTS` (default `600`), `SHIP_FREE_OVER` (cents, off by default), `STRIPE_TAX` (`1` = Stripe Tax, set up in Stripe first). If you change shipping, also change `ship_note` in `assets/shop.json`.

## Deploying and checking
- Paste `worker.js` into the Worker's code editor in the Cloudflare dashboard and click Deploy.
- `/health` shows whether Printful accepts the token and whether the Stripe secrets are set.
- `/products?fresh=1` skips the cache.
- The site's checkout button stays off until `"checkout": true` in `assets/shop.json`.
