# Hosted BuffMatch

[Open the public app](https://buffmatch-group-a.jaxonrileycombs.chatgpt.site).

The local project runs with Next.js. The hosted copy uses the Sites Vinext compatibility build on Cloudflare Workers, with the same application, catalog and artwork. The hosting adapter lives in `maintenance/website-worker.mjs`. It applies a best-effort limit of 60 Finder requests per IP per minute per Worker instance. This is not a global quota across instances.

Chat and embedding credentials are stored as server-side Sites secrets. Image generation remains a development operation; the public app serves cached illustrations. Live requests depend on the course services and fall back to labeled baseline suggestions after service failures.

## Publish later changes

GitHub pushes do **not** automatically update the hosted copy.

1. Open the existing Site's source checkout using the Sites workflow. Reuse project ID `appgprj_6b0f2bcc43e481919a4bb4bc694bebb4`; do not create another Site.
2. From the current GitHub checkout, sync the application:

   ```bash
   node maintenance/sync-website-source.mjs /path/to/Sites-checkout
   ```

   The script verifies the target Site and preserves its framework helpers. It replaces application, data and artwork directories, then installs the tracked Worker adapter.

3. Use the Sites build/package workflow to push the exact source, save a version and deploy it. Preserve public access and existing secrets. Never copy `.env.local` or credentials into source or a deployment archive.
4. Verify the published home page, a club detail, artwork, a live Finder request and phone layout. Update the dated evidence if behavior changes.

To preview the hosted Worker locally on macOS, use checkout-local `XDG_CONFIG_HOME` and `CHOKIDAR_USEPOLLING=1` if Wrangler encounters preferences-directory or file-watcher restrictions. These settings apply only to that preview process.
