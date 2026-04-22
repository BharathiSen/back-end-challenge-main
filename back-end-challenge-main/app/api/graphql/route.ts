import { createYoga } from "graphql-yoga";

import { buildContext } from "@/lib/context";
import { schema } from "@/graphql/schema";

const yoga = createYoga({
  schema,
  graphqlEndpoint: "/api/graphql",
  graphiql: {
    defaultQuery: `# Provide x-user-id header to simulate a logged-in user\n# Example: u-nick, u-marvel, u-thanos\nquery WhoAmI {\n  me { id name role country paymentMethod }\n}`
  },
  context: async ({ request }) => buildContext(request)
});

export async function GET(request: Request): Promise<Response> {
  return yoga.handleRequest(request, {});
}

export async function POST(request: Request): Promise<Response> {
  return yoga.handleRequest(request, {});
}

export async function OPTIONS(request: Request): Promise<Response> {
  return yoga.handleRequest(request, {});
}
