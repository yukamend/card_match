import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { resendAdapter } from "@payloadcms/email-resend";
import { buildConfig } from "payload";
import { Cards } from "./payload/collections/Cards";
import { Users } from "./payload/collections/Users";
import { resolveSiteUrl } from "./lib/siteUrl";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
const isProduction = process.env.NODE_ENV === "production";

function productionValue(name: string, developmentFallback: string): string {
  const value = process.env[name]?.trim();
  if (value) return value;
  if (!isProduction) return developmentFallback;
  throw new Error(`${name} must be configured in production.`);
}

const resendApiKey = process.env.RESEND_API_KEY?.trim();
const emailFromAddress = process.env.EMAIL_FROM_ADDRESS?.trim();

if (isProduction && (!resendApiKey || !emailFromAddress)) {
  throw new Error("RESEND_API_KEY and EMAIL_FROM_ADDRESS must be configured in production.");
}

const email = resendApiKey && emailFromAddress
  ? resendAdapter({
      apiKey: resendApiKey,
      defaultFromAddress: emailFromAddress,
      defaultFromName: process.env.EMAIL_FROM_NAME?.trim() || "Card Match",
    })
  : undefined;

export default buildConfig({
  serverURL: resolveSiteUrl() ?? productionValue("SERVER_URL", "http://localhost:3000"),
  secret: productionValue("PAYLOAD_SECRET", "development-only-payload-secret-change-me"),
  email,
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: dirname,
      importMapFile: path.resolve(dirname, "app/(payload)/admin/importMap.js"),
    },
  },
  routes: {
    admin: "/admin",
    api: "/cms-api",
  },
  graphQL: { disable: true },
  collections: [Users, Cards],
  db: postgresAdapter({
    pool: {
      // DATABASE_URL is what the Neon marketplace integration injects on Vercel.
      connectionString:
        process.env.DATABASE_URI?.trim() ||
        process.env.DATABASE_URL?.trim() ||
        productionValue(
          "DATABASE_URI",
          `postgresql://${process.env.USER ?? "postgres"}@localhost:5432/card_match`,
        ),
    },
    migrationDir: path.resolve(dirname, "migrations"),
  }),
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
});
