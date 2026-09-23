type Env = Record<string, string | undefined>;

function withoutTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

/**
 * Public origin of the running deployment.
 *
 * An explicit SERVER_URL always wins; set it for Production only (the custom
 * domain). On Vercel without SERVER_URL, production deployments use the
 * project's production domain and previews use their own branch URL, so the
 * Payload admin's CSRF origin check matches the host being visited.
 */
export function resolveSiteUrl(env: Env = process.env): string | undefined {
  const explicit = env.SERVER_URL?.trim();
  if (explicit) return withoutTrailingSlash(explicit);

  const productionHost = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (env.VERCEL_ENV === "production" && productionHost) return `https://${productionHost}`;

  const deploymentHost = env.VERCEL_BRANCH_URL?.trim() || env.VERCEL_URL?.trim();
  if (deploymentHost) return `https://${deploymentHost}`;

  return undefined;
}
