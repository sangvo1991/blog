# Shared guest reactions

GitHub Pages cannot accept votes. This Cloudflare Worker stores one reaction per browser identifier and post in D1, returns shared counts, and limits new votes from the same network to 10 per post per day. A guest can change their existing choice. The Worker stores a daily HMAC hash of the network address, never the raw address. Anonymous limits can still be bypassed by clearing browser storage and changing networks.

## Set up Cloudflare

Run these commands from `reactions-api/` after signing in to a Cloudflare account:

```sh
cp wrangler.toml.example wrangler.toml
npx wrangler login
npx wrangler d1 create sangs-journal-reactions
```

Copy the `database_id` printed by the create command into `wrangler.toml`. Then create the tables and deploy the Worker:

```sh
npx wrangler d1 execute sangs-journal-reactions --remote --file=schema.sql
npx wrangler deploy
openssl rand -hex 32
npx wrangler secret put IP_HASH_KEY
```

Paste the random value printed by `openssl` into the secret prompt. Do not put it in the repository. Wrangler prints a `workers.dev` URL after deployment; the Worker begins accepting votes once the secret is set. New votes are accepted only for post URLs that exist on the blog.

In the GitHub repository, open **Settings → Secrets and variables → Actions → Variables** and add `REACTIONS_API_URL` with that Worker URL, without a trailing slash. Then rerun the **Deploy blog** workflow. The build uses the variable as `PUBLIC_REACTIONS_API_URL`; the URL is public, while `IP_HASH_KEY` stays in Cloudflare. Once deployed, the blog shows guest reactions and disables the sign-in-only Giscus reactions. Comments continue to use Giscus.

The Worker accepts write requests only from `https://sangvo1991.github.io` in browsers. This origin check is not authentication; server-side vote limits provide the abuse control. To test the blog locally, add a local origin to `ALLOWED_ORIGINS` in your untracked `wrangler.toml` and set `PUBLIC_REACTIONS_API_URL` when building the site.
