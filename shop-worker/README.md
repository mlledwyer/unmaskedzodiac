# Shop connector (Cloudflare Worker)

`worker.js` is the code for the Cloudflare Worker **unmasked-shop** (https://unmasked-shop.shannon-1a8.workers.dev), which connects the site to Printful and Stripe.

## How an order flows
1. Product pages load sizes, colors, prices and mockups from `/products` (Printful, cached 5 minutes). Product copy lives in `assets/shop.json`, not in Printful.
2. The bag (in the visitor's browser) leads to `/shop/checkout/`, which posts item ids and quantities to `/checkout`. The Worker looks up prices in Printful itself and starts a Stripe checkout shown as Stripe's embedded form on that page (`ui_mode=form`, Stripe.js `endive`).
3. When the customer finishes their address, the page calls `/shipping`. The Worker asks Printful's shipping rates API what shipping costs for that address and bag, and updates the Stripe session's shipping options (live shipping rates). The chosen Printful method is kept on the Stripe shipping rate's metadata.
4. After payment, Stripe calls `/stripe-webhook`. The Worker checks Stripe's signature and creates the Printful order, as a **draft** unless `PRINTFUL_CONFIRM` is `1`. The order number is made from the Stripe session, so a retried webhook can't make a duplicate.
5. Stripe emails the receipt. Printful emails tracking when it ships.

## Secrets (encrypted, set in Cloudflare: Worker > Settings > Variables and Secrets)
- `PRINTFUL_TOKEN`: Printful store-level private token (view and manage orders, view store products, view and manage webhooks). Tokens expire after at most two years.
- `STRIPE_SECRET_KEY`: Stripe secret key, `sk_test_...` while testing, `sk_live_...` when live.
- `STRIPE_WEBHOOK_SECRET`: signing secret (`whsec_...`) of the Stripe webhook pointed at `/stripe-webhook`, event `checkout.session.completed`.

- Optional, for test orders: `STRIPE_TEST_SECRET_KEY` and `STRIPE_TEST_WEBHOOK_SECRET` from the Stripe sandbox. Add `?test=1` to any shop page to check out against the sandbox for that visit (`?test=0` turns it off). Test orders always reach Printful as drafts named "TEST ORDER".

Never commit these, paste them into the site or send them to the browser.

## Public keys (plain text variables)
- `STRIPE_PUBLISHABLE_KEY` (`pk_live_...`) and, for test orders, `STRIPE_TEST_PUBLISHABLE_KEY` (`pk_test_...`). These are meant to be public: the checkout page needs them to show Stripe's form.

## Settings (plain text variables, optional)
`PRINTFUL_CONFIRM` (`1` = send paid orders straight to production), `SHIP_COUNTRIES` (default `US`), `SHIP_METHODS` (default `STANDARD`; adding `EXPRESS` also turns on phone collection, which Printful needs for express), `SHIP_EXTRA_CENTS` (added to Printful's shipping price, default 0), `SHIP_FREE_OVER` (cents, free standard shipping over this subtotal, off by default), `STRIPE_TAX` (`1` = Stripe Tax, set up in Stripe first). If you ship to more countries, also update the Shipping and returns page.

## Deploying and checking
- Paste `worker.js` into the Worker's code editor in the Cloudflare dashboard and click Deploy.
- `/health` shows whether Printful accepts the token, whether the Stripe secrets are set, the start of the publishable key, whether test orders are set up, and the code version (2 = embedded checkout with live shipping).
- `/products?fresh=1` skips the cache.
- The site's checkout button stays off until `"checkout": true` in `assets/shop.json`. The shop stays out of the menu, footer, FAQ and search until `SHOP_OPEN = True` in `tools/build.py`.

## Contact form
The Contact page (`/contact/`) posts to `/contact`. The Worker checks Cloudflare Turnstile, then emails the message through Resend to `CONTACT_TO` (default hello@unmaskedzodiac.com) with reply-to set to the sender, so no address appears on the site.
- Secrets: `RESEND_API_KEY`, `TURNSTILE_SECRET`.
- Variables (optional): `CONTACT_TO`, `CONTACT_FROM` (default `Unmasked Zodiac <contact@unmaskedzodiac.com>`, which needs unmaskedzodiac.com verified in Resend).
- The Turnstile site key (public) goes in `TURNSTILE_SITEKEY` in `tools/build.py`. Until it's set, the page says the form opens soon.
