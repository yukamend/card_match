import assert from "node:assert/strict";
import test from "node:test";
import { resolveSiteUrl } from "../lib/siteUrl";

test("explicit SERVER_URL wins and loses its trailing slash", () => {
  assert.equal(
    resolveSiteUrl({ SERVER_URL: "https://cardmatch.example/", VERCEL_ENV: "preview", VERCEL_URL: "x.vercel.app" }),
    "https://cardmatch.example",
  );
});

test("Vercel production falls back to the project production domain", () => {
  assert.equal(
    resolveSiteUrl({ VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "cardmatch.example", VERCEL_URL: "abc.vercel.app" }),
    "https://cardmatch.example",
  );
});

test("Vercel previews use the branch URL, then the deployment URL", () => {
  assert.equal(
    resolveSiteUrl({ VERCEL_ENV: "preview", VERCEL_BRANCH_URL: "app-git-feat.vercel.app", VERCEL_URL: "abc.vercel.app", VERCEL_PROJECT_PRODUCTION_URL: "cardmatch.example" }),
    "https://app-git-feat.vercel.app",
  );
  assert.equal(resolveSiteUrl({ VERCEL_ENV: "preview", VERCEL_URL: "abc.vercel.app" }), "https://abc.vercel.app");
});

test("returns undefined outside Vercel without SERVER_URL", () => {
  assert.equal(resolveSiteUrl({ SERVER_URL: "  " }), undefined);
});
