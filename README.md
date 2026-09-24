# Card Match

Next.js frontend with Payload CMS and PostgreSQL-backed card data.

## Local setup

1. Use Node 22: `nvm use` or add `/opt/homebrew/opt/node@22/bin` to `PATH`.
2. Create a PostgreSQL database named `card_match`.
3. Copy `.env.example` to `.env` and replace all placeholder values.
4. Install dependencies with `npm install`.
5. Apply migrations with `npm run migrate`.
6. Import local records as drafts with `npm run import:cards`.
7. Start the application with `npm run dev` and create the first administrator at `/admin`.

Payload is the default card repository. Local JSON fallback is only enabled when
`CARD_REPOSITORY_FALLBACK=local` is explicitly set. GraphQL is disabled; the CMS
uses the Local and REST APIs.

## Publishing workflow

Imported records remain drafts unless they satisfy the publication gate. Complete
the required sources, verification date, availability, top-up, network, custody,
and tier fields in Payload before publishing. `npm run import:cards --
--publish-eligible` only publishes records that pass the same gate.

## Verification

Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`. Production
deployments should use `npm run ci`, which applies migrations before verification
and rejects high or critical dependency advisories.

## Deployment

GitHub → Vercel with a custom domain: see [DEPLOYMENT.md](DEPLOYMENT.md).
