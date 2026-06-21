import config from "@payload-config";
import { getPayload } from "payload";
import { mapCryptoCardToPayloadData } from "@/lib/cardMapper.local-to-payload";
import { getAllLocalCards, loadLocalCardsFromFile } from "@/lib/cardRepository.local";
import { criticalFieldsComplete } from "@/payload/cardPublishing";

const argv = process.argv.slice(2);
const args = new Set(argv);
const dryRun = args.has("--dry-run");
const updateExisting = args.has("--update-existing");
const useSeed = args.has("--seed");
const publishEligible = args.has("--publish-eligible");
const fileFlagIndex = argv.findIndex((arg) => arg === "--file");
const filePath = fileFlagIndex >= 0 ? argv[fileFlagIndex + 1] : useSeed ? "data/cards.seed.json" : null;
const supportedFlags = new Set(["--dry-run", "--update-existing", "--seed", "--file", "--publish-eligible"]);

function validateArguments() {
  const unknown = argv.filter((arg, index) => {
    if (supportedFlags.has(arg)) return false;
    if (argv[index - 1] === "--file") return false;
    return true;
  });
  if (unknown.length) throw new Error(`Unknown argument(s): ${unknown.join(", ")}`);
  if (dryRun && updateExisting) throw new Error("Use --dry-run or --update-existing, not both.");
  if (fileFlagIndex >= 0 && !filePath) throw new Error("Missing value for --file");
}

async function main() {
  validateArguments();
  const cards = filePath ? loadLocalCardsFromFile(filePath) : getAllLocalCards();
  const duplicateSlugs = cards
    .map((card) => card.slug)
    .filter((slug, index, slugs) => slugs.indexOf(slug) !== index);
  if (duplicateSlugs.length) throw new Error(`Duplicate local slugs: ${[...new Set(duplicateSlugs)].join(", ")}`);

  const mapped = cards.map((card) => {
    const sourceData = mapCryptoCardToPayloadData(card);
    const complete = criticalFieldsComplete(sourceData);
    const shouldPublish = publishEligible && card.status === "published" && complete;
    const data = {
      ...sourceData,
      _status: shouldPublish ? "published" as const : "draft" as const,
      lifecycleStatus: card.status === "archived"
        ? "archived" as const
        : card.status === "stale" ? "stale" as const : "active" as const,
    };
    return { card, complete, data, shouldPublish };
  });
  const lifecycleCounts = mapped.reduce<Record<string, number>>((counts, { card }) => {
    counts[card.status] = (counts[card.status] ?? 0) + 1;
    return counts;
  }, {});

  if (dryRun) {
    console.log(`Validated ${mapped.length} local cards.`);
    console.log("Lifecycle counts:", lifecycleCounts);
    console.log(`Publication-eligible: ${mapped.filter(({ complete }) => complete).length}.`);
    console.log(`Will publish: ${mapped.filter(({ shouldPublish }) => shouldPublish).length}.`);
    console.log("No database writes were performed.");
    return;
  }

  const payload = await getPayload({ config });
  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const { card, data } of mapped) {
    const existing = await payload.find({
      collection: "cards",
      where: { slug: { equals: card.slug } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
      draft: true,
    });

    if (existing.docs[0] && !updateExisting) {
      skipped += 1;
      console.log(`skip   ${card.slug}`);
      continue;
    }

    const publishDocument = data._status === "published";
    if (existing.docs[0]) {
      await payload.update({
        collection: "cards",
        id: existing.docs[0].id,
        data,
        draft: !publishDocument,
        overrideAccess: true,
        context: { cardImport: true },
      });
      updated += 1;
      console.log(`update ${card.slug}`);
    } else {
      await payload.create({
        collection: "cards",
        data,
        draft: !publishDocument,
        overrideAccess: true,
        context: { cardImport: true },
      });
      created += 1;
      console.log(`create ${card.slug}`);
    }
  }

  console.log(`Import complete: ${created} created, ${updated} updated, ${skipped} skipped.`);
}

await main();
