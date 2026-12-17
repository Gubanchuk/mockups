# YBG mockups on Cloudflare

The `cloudflare` branch contains a standalone copy of the static catalog. The `main` branch remains independent.

Edit the deployable files under `public/`. Keep drafts, build tools and local settings outside that folder. There is no build step. Workers Builds runs `npx wrangler deploy` from the repository root.

- Catalog at `/`
- A2 at `/a2-members/review/preview?layout=map` and `/a2-members/review/preview?layout=study`
- Thank You at `/thank-you/compare`

Keep old links in `public/_redirects`. Test navigation, desktop and phone layouts after publishing.
