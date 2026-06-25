import { pathToFileURL } from "url";
import { resolve } from "path";
import config from "@payload-config";
import { getPayload } from "payload";
import type { Card } from "@/payload-types";

/**
 * Apply a verified-fill fixture as a Payload DRAFT version.
 *
 * Usage:
 *   payload run scripts/apply-verified-card.ts -- <slug> [--dry-run] [--publish]
 *
 * Reads data/import/<slug>.verified.ts (default export = Partial<Card>) and
 * runs payload.update(..., draft:<true unless --publish>, overrideAccess:true,
 * context:{cardImport:true}). Defaults to a DRAFT overlay. Pass --publish only
 * to correct a card that is ALREADY published (writes the live main row). See
 * the card-verified-fill playbook memory for the full workflow.
 *
 * NOTE: this file ends with top-level `await main()` on purpose — `payload run`
 * tears down the process as soon as module evaluation finishes, so a floating
 * `main().catch()` would exit 0 *before* getPayload/update resolve (silent no-op).
 */
const argv = process.argv.slice(2);
const dryRun = argv.includes("--dry-run");
const publish = argv.includes("--publish");
const slug = argv.find((a) => !a.startsWith("--"));

async function main() {
  if (!slug) throw new Error("Usage: payload run scripts/apply-verified-card.ts -- <slug> [--dry-run]");

  const fixturePath = resolve(process.cwd(), `data/import/${slug}.verified.ts`);
  const mod = (await import(pathToFileURL(fixturePath).href)) as { default?: Partial<Card> };
  const data = mod.default;
  if (!data) throw new Error(`No default export in ${fixturePath}`);

  const payload = await getPayload({ config });
  const existing = await payload.find({
    collection: "cards",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    draft: true,
    overrideAccess: true,
  });
  const card = existing.docs[0];

  // No preexisting record: create the base draft row from the fixture. Only
  // valid for a draft fill — refuse to first-publish a card that never existed.
  if (!card) {
    if (publish) throw new Error(`Card not found for slug "${slug}"; cannot --publish a card that has no draft yet.`);
    if (dryRun) {
      console.log(`[dry-run] would CREATE new draft card (slug ${slug}) with keys:`, Object.keys(data).join(", "));
      return;
    }
    const created = await payload.create({
      collection: "cards",
      data,
      draft: true,
      overrideAccess: true,
      context: { cardImport: true },
    });
    console.log(`Created (draft) for "${slug}" (card id ${created.id}); _status=${created._status}, lifecycle=${created.lifecycleStatus}.`);
    return;
  }

  const mode = publish ? "publish" : "draft";
  if (dryRun) {
    console.log(`[dry-run] would ${mode}-update card id ${card.id} (slug ${slug}) with keys:`, Object.keys(data).join(", "));
    return;
  }

  const updated = await payload.update({
    collection: "cards",
    id: card.id,
    // The fixture carries _status:"draft"; when publishing, that field would
    // otherwise keep the card a draft, so override it explicitly.
    data: publish ? { ...data, _status: "published" as const } : data,
    draft: !publish,
    overrideAccess: true,
    context: { cardImport: true },
  });
  console.log(`Applied (${mode}) for "${slug}" (card id ${card.id}); _status=${updated._status}, lifecycle=${updated.lifecycleStatus}.`);
}

await main();
