# Shop connector (Cloudflare Worker)

`worker.js` is the code for the Cloudflare Worker **unmasked-shop**, which connects the site to Printful.

- **Printful:** a "Manual order platform / API" store named The Unmasked Zodiac, with a store-level private token (scopes: view and manage orders, view store products, view and manage webhooks). Tokens expire after at most two years; when that happens, create a new one with the same scopes and replace the secret.
- **Secret:** the token lives only in Cloudflare as the encrypted secret `PRINTFUL_TOKEN`. Never commit it, paste it into the site or send it to the browser.
- **Deploying changes:** paste `worker.js` into the Worker's code editor in the Cloudflare dashboard and click Deploy.
- **Check:** `/health` on the Worker's workers.dev address returns `{"ok": true, ...}` when Printful accepts the token.
- **Still to build (when products exist):** a products endpoint for the Shop page, Stripe checkout, and an order hand-off to Printful after payment, plus a shipping webhook.
