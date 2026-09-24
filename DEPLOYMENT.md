# Deploying Card Match (GitHub → Vercel, custom domain)

Pushes to `main` deploy to production; every other branch/PR gets a preview
deployment. GitHub Actions (`.github/workflows/ci.yml`) runs `npm run ci`
(migrate, lint, typecheck, test, audit, build) against a throwaway Postgres on
every PR and push to `main`.

On Vercel the build runs `npm run vercel-build`, which applies pending Payload
migrations to that environment's database and then builds.

## 1. Database (Postgres)

Use a hosted Postgres close to your Vercel function region. The simplest route
is **Vercel → Storage → Neon** (Marketplace):

- Connect it to the project. It injects `DATABASE_URL`, which the app uses when
  `DATABASE_URI` is not set. Prefer the **pooled** connection string for
  runtime traffic.
- Enable **a separate branch/database for Preview**. Previews run migrations
  during their build, so a preview must never point at the production database.
- Set the project's Function Region (Settings → Functions) to the database's region.

Any other Postgres works too: set `DATABASE_URI` per environment instead.

## 2. Vercel project

1. **Add New → Project**, import `yukamend/card_match`. The framework, install and
   build commands come from `vercel.json`. Node 22 comes from `package.json` `engines`.
2. Environment variables (Settings → Environment Variables):

| Variable | Production | Preview | Notes |
| --- | --- | --- | --- |
| `DATABASE_URI` or `DATABASE_URL` | ✅ | ✅ (different DB) | Set automatically by the Neon integration |
| `PAYLOAD_SECRET` | ✅ | ✅ (different value) | `openssl rand -hex 32` |
| `SERVER_URL` | ✅ `https://cardmatch.bimlabs.xyz` | ❌ leave unset | Previews derive their own URL |
| `CARD_REPOSITORY` | leave unset | leave unset | Defaults to `payload` |

   Do **not** set `CARD_REPOSITORY_FALLBACK` in any Vercel environment.
3. Deploy.

## 3. Custom domain

1. Vercel → Project → Settings → **Domains** → add `cardmatch.bimlabs.xyz`.
2. In Namecheap → `bimlabs.xyz` → Advanced DNS, add the record Vercel shows,
   usually `CNAME` host `cardmatch` → `cname.vercel-dns.com` (use the exact
   value Vercel displays if it differs). The bare domain is unaffected.
3. Wait for the domain to show "Valid Configuration". Vercel issues the TLS certificate automatically.
4. Make sure `SERVER_URL` (Production) exactly matches the primary domain,
   including `https://` and without a trailing slash, then redeploy.

## 4. First launch

1. **Immediately** open `https://cardmatch.bimlabs.xyz/admin` and create the first
   administrator. Until a user exists, anyone who reaches `/admin` can register
   as the first admin.
2. Import card data against production (from your machine, with
   production `DATABASE_URI` exported in your shell, not in `.env`):
   `npm run import:cards` and then publish in the admin, or use
   `npm run import:cards -- --publish-eligible`.
3. Check `/`, `/cards`, `/robots.txt`, `/sitemap.xml`.

## 5. GitHub hardening (recommended)

- Settings → Branches → protect `main`: require the **CI / verify** check and a PR.
- Vercel deploys independently of CI. Branch protection is what stops a red build from reaching `main`.

## Admin password reset

No email service is configured, so the admin "Forgot password?" link doesn't
send anything. To reset, export the production `DATABASE_URI` in your shell and run
`npm run reset:admin-password -- you@example.com`. This also clears any login lockout.
To enable email later, set `RESEND_API_KEY` and `EMAIL_FROM_ADDRESS` in Vercel.

## Notes

- Vercel's Hobby plan is for non-commercial use. If the site earns referral
  revenue, use Pro.
- Preview deployments are served with `X-Robots-Tag: noindex` by Vercel.
  `robots.txt` excludes `/admin`, `/cms-api`, `/api` and `/results`.
- Rollback: Vercel → Deployments → *Promote* a previous deployment. Migrations
  are not rolled back automatically, so keep them backwards-compatible.
