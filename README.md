# YBG mockups on Cloudflare

The `cloudflare` branch contains a standalone copy of the static catalog. The `main` branch remains independent.

Edit the deployable files under `public/`. Keep drafts, build tools and local settings outside that folder. There is no build step. Workers Builds runs `npx wrangler deploy` from the repository root.

Push to `cloudflare` to update the live catalog. Check the commit in Workers & Pages → ybg-mockups → Deployments before sharing links.

- [Catalog](https://ybg-mockups.an-guban79.workers.dev/)
- [Course Map](https://ybg-mockups.an-guban79.workers.dev/a2-members/review/preview?layout=map)
- [Study & Progress](https://ybg-mockups.an-guban79.workers.dev/a2-members/review/preview?layout=study)
- [Thank You](https://ybg-mockups.an-guban79.workers.dev/thank-you) · [Earlier designs](https://ybg-mockups.an-guban79.workers.dev/thank-you/archive)

Keep old links in `public/_redirects`. Test navigation, desktop and phone layouts after publishing.
