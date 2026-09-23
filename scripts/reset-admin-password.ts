import config from "@payload-config";
import { getPayload } from "payload";
import { createInterface } from "node:readline/promises";

// No email adapter is required in production, so this replaces the admin
// "forgot password" email. Point DATABASE_URI at the target database first.
const email = process.argv.slice(2).find((arg) => arg !== "--")?.trim().toLowerCase();

async function main() {
  if (!email) throw new Error("Usage: npm run reset:admin-password -- you@example.com");

  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const password = (await rl.question("New password (min 12 chars): ")).trim();
  rl.close();
  if (password.length < 12) throw new Error("Password must be at least 12 characters.");

  const payload = await getPayload({ config });
  const existing = await payload.find({ collection: "users", where: { email: { equals: email } }, limit: 1, overrideAccess: true });
  if (existing.docs.length === 0) throw new Error(`No user with email ${email}.`);

  // Clearing the lockout fields also undoes any failed-login lock.
  await payload.update({
    collection: "users",
    id: existing.docs[0].id,
    data: { password, loginAttempts: 0, lockUntil: null },
    overrideAccess: true,
  });
  console.log(`Password reset for ${email}.`);
}

await main();
process.exit(0);
