import type { User } from "@prisma/client";

import { prisma } from "./prisma";

export type GraphQLContext = {
  user: User | null;
};

export async function buildContext(req: Request): Promise<GraphQLContext> {
  const userId = req.headers.get("x-user-id");

  if (!userId) {
    return { user: null };
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  return { user };
}
