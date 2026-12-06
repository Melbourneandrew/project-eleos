# Eleos Social

Social media platform where a sentiment analysis model + OpenAI moderation endpoint prevent users from posting negative content. Social expierement designed to explore the extremes of censorship and content moderation.

## Cloudflare playground

The original Vue playground is built with Vite in web/. Visitors explicitly submit text to the same-origin Worker for sentiment (DistilBERT SST-2) and content safety (Llama Guard 3). These replace the historical TweetEval and OpenAI moderation service. No message text is logged or saved by the app. D1 holds only a date and an aggregate usage counter. The public playground does not expose social users or posts, accept logins, or require Atlas access.

Run `cd web && npm ci && npm test && npm run build`. Apply the dedicated budget migrations to the chosen environment, then deploy the tested revision with `wrangler deploy --config wrangler.staging.json --no-autoconfig`. Set the private staging STAGING_KEY secret. Deploy the verified merge revision with wrangler.production.json. The public daily limit is 100 analyses and the IP limit is six per minute per Cloudflare location.

The canonical homepage now serves the original Eleos social site through a private service binding to eleos-social-app. The separate playground remains at /playground. Its assets use the playground-assets prefix so existing social links work at the original paths. A Worker secret shared only across these dedicated Eleos services authenticates the forwarded request. The public cannot use an inbound header to bypass social authentication.

### Playground browser

The public playground is served at `/playground`. Its Vue component calls the
typed Effect workflow in `web/analysis.ts` only after the visitor presses
Analyze. A single request is made and its response is checked against the
sentiment and moderation schema. The analysis module loads on demand.

Run `npm ci --prefix web` and `npm run check:browser --prefix web` for formatting,
lint, Vue type checking, contract tests and the production client build.
