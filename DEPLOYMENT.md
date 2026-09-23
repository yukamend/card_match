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

## 2. Email (Resend)

Production builds fail fast without email configured (password resets, admin
invites).

1. In Resend, add and verify your domain (it gives you DNS records: SPF/DKIM).
2. Create an API key.

## 3. Vercel project

1. **Add New → Project**, import `yukamend/card_match`. The framework, install and
   build commands come from `vercel.json`. Node 22 comes from `package.json` `engines`.
2. Environment variables (Settings → Environment Variables):

| Variable | Production | Preview | Notes |
| --- | --- | --- | --- |
| `DATABASE_URI` or `DATABASE_URL` | ✅ | ✅ (different DB) | Set automatically by the Neon integration |
| `PAYLOAD_SECRET` | ✅ | ✅ (different value) | `openssl rand -hex 32` |
| `SERVER_URL` | ✅ `https://yourdomain.com` | ❌ leave unset | Previews derive their own URL |
| `RESEND_API_KEY` | ✅ | ✅ | |
| `EMAIL_FROM_ADDRESS` | ✅ | ✅ | Must be on the Resend-verified domain |
| `EMAIL_FROM_NAME` | optional | optional | Defaults to "Card Match" |
| `CARD_REPOSITORY` | leave unset | leave unset | Defaults to `payload` |

   Do **not** set `CARD_REPOSITORY_FALLBACK` in any Vercel environment.
3. Deploy.

## 4. Custom domain

1. Vercel → Project → Settings → **Domains** → add `yourdomain.com` and
   `www.yourdomain.com`. Choose one as primary and redirect the other to it.
2. At your registrar, add the DNS records Vercel shows. Usually:
   - apex `yourdomain.com`: `A` → `76.76.21.21`
   - `www`: `CNAME` → `cname.vercel-dns.com`

   Alternatively, point the domain's nameservers at Vercel.
3. Wait for the domains to show "Valid Configuration". Vercel issues TLS certificates automatically.
4. Make sure `SERVER_URL` (Production) exactly matches the primary domain,
   including `https://` and without a trailing slash, then redeploy.

## 5. First launch

1. **Immediately** open `https://yourdomain.com/admin` and create the first
   administrator. Until a user exists, anyone who reaches `/admin` can register
   as the first admin.
2. Import card data against production (from your machine, with
   production `DATABASE_URI` exported in your shell, not in `.env`):
   `npm run import:cards` and then publish in the admin, or use
   `npm run import:cards -- --publish-eligible`.
3. Check `/`, `/cards`, `/robots.txt`, `/sitemap.xml`.

## 6. GitHub hardening (recommended)

- Settings → Branches → protect `main`: require the **CI / verify** check and a PR.
- Vercel deploys independently of CI. Branch protection is what stops a red build from reaching `main`.

## Notes

- Vercel's Hobby plan is for non-commercial use. If the site earns referral
  revenue, use Pro.
- Preview deployments are served with `X-Robots-Tag: noindex` by Vercel.
  `robots.txt` excludes `/admin`, `/cms-api`, `/api` and `/results`.
- Rollback: Vercel → Deployments → *Promote* a previous deployment. Migrations
  are not rolled back automatically, so keep them backwards-compatible.
