import { Country, Role, type User } from "@prisma/client";
import { GraphQLError } from "graphql";

export type Action =
  | "VIEW_MENU"
  | "CREATE_ORDER"
  | "PLACE_ORDER"
  | "CANCEL_ORDER"
  | "UPDATE_PAYMENT";

const PERMISSIONS: Record<Action, Role[]> = {
  VIEW_MENU: ["ADMIN", "MANAGER", "MEMBER"],
  CREATE_ORDER: ["ADMIN", "MANAGER", "MEMBER"],
  PLACE_ORDER: ["ADMIN", "MANAGER"],
  CANCEL_ORDER: ["ADMIN", "MANAGER"],
  UPDATE_PAYMENT: ["ADMIN"]
};

export function requireAuth(user: User | null): asserts user is User {
  if (!user) {
    throw new GraphQLError("Missing or invalid user. Send x-user-id header.", {
      extensions: { code: "UNAUTHENTICATED" }
    });
  }
}

export function requirePermission(user: User, action: Action): void {
  if (!PERMISSIONS[action].includes(user.role)) {
    throw new GraphQLError(`Role ${user.role} cannot perform ${action}.`, {
      extensions: { code: "FORBIDDEN" }
    });
  }
}

export function enforceCountryScope(user: User, resourceCountry: Country): void {
  if (user.role === "ADMIN") {
    return;
  }

  if (user.country !== resourceCountry) {
    throw new GraphQLError("Country-scoped access denied.", {
      extensions: { code: "FORBIDDEN" }
    });
  }
}
