# Payload migrations

Generate the initial Postgres migration after installing dependencies and setting
`DATABASE_URI`:

```bash
npm run migrate:create -- initial-payload
```

Commit the generated migration files in this directory, then apply them with:

```bash
npm run migrate
```
