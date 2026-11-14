# Firebase Hosting for Static Export

Sources: [quickstart](https://firebase.google.com/docs/hosting/quickstart),
[configuration](https://firebase.google.com/docs/hosting/full-config),
[previews](https://firebase.google.com/docs/hosting/test-preview-deploy),
[domains](https://firebase.google.com/docs/hosting/custom-domain).

## This starter's web distribution

Build Next.js static output and set Hosting public to out. Inspect existing
firebase.json before firebase init hosting; do not overwrite application files.
The same static files can be embedded in Tauri independently of a hosted website.

```json
{
  "hosting": {
    "public": "out",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"]
  }
}
```

This minimal example intentionally leaves routing policy to the actual export shape.
Match cleanUrls/trailingSlash and generated HTML paths to Next configuration. Do not
blindly enable a catch-all rewrite to index.html for a multi-page Next static export.
Test nested routes, direct navigation, refresh, 404 and static assets.

## Headers and release workflow

Set caching according to file identity: immutable hashed assets can cache long;
HTML/runtime public config require an update strategy. Add CSP/headers matching actual
Firebase endpoints and scripts, not wildcard allowances copied from a tutorial.

Use Hosting emulator for local routing, then a preview channel for a requested shared
preview. Preview channels generally still talk to configured backend resources; they
are not isolated database environments. Keep project/site/target explicit.
Verify content and resource identity before deploying the live channel.

Custom domains require verified ownership, correct DNS and certificate provisioning.
Auth authorized domains and redirect helpers need separate configuration. A custom
Hosting domain is not automatically a configured OAuth provider callback.

Rewrites to Functions/Cloud Run provide a real remote server boundary. They do not
make Next Server Actions run inside a statically exported desktop application.
Rollback Hosting releases when appropriate, but remember it does not rollback rules,
database migrations, deployed functions or user data.
