import type { Access, FieldAccess } from "payload";

type CmsUser = { id: string | number; role?: "admin" | "editor" } | null;

export function isAdmin(user: unknown): boolean {
  return Boolean(user && typeof user === "object" && "role" in user && (user as CmsUser)?.role === "admin");
}

export const authenticated: Access = ({ req }) => Boolean(req.user);
export const adminsOnly: Access = ({ req }) => isAdmin(req.user);
export const adminsOnlyField: FieldAccess = ({ req }) => isAdmin(req.user);
