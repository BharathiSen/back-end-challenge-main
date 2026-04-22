import { type Country, type OrderStatus, type PaymentMethod } from "@prisma/client";
import { createSchema } from "graphql-yoga";
import { GraphQLError } from "graphql";
import { z } from "zod";

import { enforceCountryScope, requireAuth, requirePermission } from "@/lib/auth";
import type { GraphQLContext } from "@/lib/context";
import { prisma } from "@/lib/prisma";

const createOrderInput = z.object({
  items: z
    .array(
      z.object({
        menuItemId: z.string().min(1),
        quantity: z.number().int().positive()
      })
    )
    .min(1)
});

export const schema = createSchema<GraphQLContext>({
  typeDefs: /* GraphQL */ `
    enum Role {
      ADMIN
      MANAGER
      MEMBER
    }

    enum Country {
      INDIA
      AMERICA
    }

    enum OrderStatus {
      CREATED
      PLACED
      CANCELED
    }

    enum PaymentMethod {
      CARD
      UPI
      PAYPAL
    }

    type User {
      id: ID!
      name: String!
      role: Role!
      country: Country!
      paymentMethod: PaymentMethod!
    }

    type Restaurant {
      id: ID!
      name: String!
      country: Country!
      menuItems: [MenuItem!]!
    }

    type MenuItem {
      id: ID!
      name: String!
      price: Float!
      restaurant: Restaurant!
    }

    type OrderItem {
      id: ID!
      quantity: Int!
      menuItem: MenuItem!
    }

    type Order {
      id: ID!
      status: OrderStatus!
      country: Country!
      total: Float!
      paidWith: PaymentMethod
      user: User!
      items: [OrderItem!]!
      createdAt: String!
      updatedAt: String!
    }

    input CreateOrderItemInput {
      menuItemId: ID!
      quantity: Int!
    }

    input CreateOrderInput {
      items: [CreateOrderItemInput!]!
    }

    type Query {
      me: User!
      restaurants: [Restaurant!]!
      menuItems(restaurantId: ID): [MenuItem!]!
      myOrders: [Order!]!
    }

    type Mutation {
      createOrder(input: CreateOrderInput!): Order!
      placeOrder(orderId: ID!): Order!
      cancelOrder(orderId: ID!): Order!
      updatePaymentMethod(userId: ID!, paymentMethod: PaymentMethod!): User!
    }
  `,
  resolvers: {
    Query: {
      me: async (_parent, _args, ctx) => {
        requireAuth(ctx.user);
        return ctx.user;
      },
      restaurants: async (_parent, _args, ctx) => {
        requireAuth(ctx.user);
        requirePermission(ctx.user, "VIEW_MENU");

        return prisma.restaurant.findMany({
          where: ctx.user.role === "ADMIN" ? {} : { country: ctx.user.country },
          orderBy: { name: "asc" }
        });
      },
      menuItems: async (_parent, args: { restaurantId?: string }, ctx) => {
        requireAuth(ctx.user);
        requirePermission(ctx.user, "VIEW_MENU");

        return prisma.menuItem.findMany({
          where: {
            restaurantId: args.restaurantId,
            restaurant: ctx.user.role === "ADMIN" ? undefined : { country: ctx.user.country }
          },
          orderBy: { name: "asc" }
        });
      },
      myOrders: async (_parent, _args, ctx) => {
        requireAuth(ctx.user);

        const where =
          ctx.user.role === "ADMIN"
            ? {}
            : {
                userId: ctx.user.id,
                country: ctx.user.country
              };

        return prisma.order.findMany({
          where,
          include: { items: { include: { menuItem: { include: { restaurant: true } } } }, user: true },
          orderBy: { createdAt: "desc" }
        });
      }
    },
    Mutation: {
      createOrder: async (_parent, args: { input: { items: { menuItemId: string; quantity: number }[] } }, ctx) => {
        requireAuth(ctx.user);
        requirePermission(ctx.user, "CREATE_ORDER");

        const parsed = createOrderInput.safeParse(args.input);
        if (!parsed.success) {
          throw new GraphQLError("Invalid createOrder input.", {
            extensions: { code: "BAD_USER_INPUT", issues: parsed.error.issues }
          });
        }

        const uniqueMenuItemIds = [...new Set(parsed.data.items.map((item) => item.menuItemId))];
        const menuItems = await prisma.menuItem.findMany({
          where: { id: { in: uniqueMenuItemIds } },
          include: { restaurant: true }
        });

        if (menuItems.length !== uniqueMenuItemIds.length) {
          throw new GraphQLError("One or more menu items were not found.", {
            extensions: { code: "BAD_USER_INPUT" }
          });
        }

        const countries = new Set(menuItems.map((item) => item.restaurant.country));
        if (countries.size !== 1) {
          throw new GraphQLError("All items in an order must belong to the same country.", {
            extensions: { code: "BAD_USER_INPUT" }
          });
        }

        const orderCountry = menuItems[0].restaurant.country as Country;
        enforceCountryScope(ctx.user, orderCountry);

        const menuById = new Map(menuItems.map((item) => [item.id, item]));
        const total = parsed.data.items.reduce((sum, line) => {
          const menu = menuById.get(line.menuItemId);
          return sum + (menu ? menu.price * line.quantity : 0);
        }, 0);

        const order = await prisma.order.create({
          data: {
            userId: ctx.user.id,
            country: orderCountry,
            total,
            items: {
              create: parsed.data.items.map((line) => ({
                menuItemId: line.menuItemId,
                quantity: line.quantity
              }))
            }
          },
          include: { items: { include: { menuItem: { include: { restaurant: true } } } }, user: true }
        });

        return order;
      },
      placeOrder: async (_parent, args: { orderId: string }, ctx) => {
        requireAuth(ctx.user);
        requirePermission(ctx.user, "PLACE_ORDER");

        const order = await prisma.order.findUnique({ where: { id: args.orderId }, include: { user: true } });
        if (!order) {
          throw new GraphQLError("Order not found.", { extensions: { code: "NOT_FOUND" } });
        }

        enforceCountryScope(ctx.user, order.country as Country);

        if (order.status !== "CREATED") {
          throw new GraphQLError("Only created orders can be placed.", {
            extensions: { code: "BAD_USER_INPUT" }
          });
        }

        return prisma.order.update({
          where: { id: args.orderId },
          data: {
            status: "PLACED" as OrderStatus,
            paidWith: order.user.paymentMethod as PaymentMethod
          },
          include: { items: { include: { menuItem: { include: { restaurant: true } } } }, user: true }
        });
      },
      cancelOrder: async (_parent, args: { orderId: string }, ctx) => {
        requireAuth(ctx.user);
        requirePermission(ctx.user, "CANCEL_ORDER");

        const order = await prisma.order.findUnique({ where: { id: args.orderId } });
        if (!order) {
          throw new GraphQLError("Order not found.", { extensions: { code: "NOT_FOUND" } });
        }

        enforceCountryScope(ctx.user, order.country as Country);

        if (order.status === "CANCELED") {
          throw new GraphQLError("Order is already canceled.", {
            extensions: { code: "BAD_USER_INPUT" }
          });
        }

        return prisma.order.update({
          where: { id: args.orderId },
          data: { status: "CANCELED" as OrderStatus },
          include: { items: { include: { menuItem: { include: { restaurant: true } } } }, user: true }
        });
      },
      updatePaymentMethod: async (
        _parent,
        args: { userId: string; paymentMethod: PaymentMethod },
        ctx
      ) => {
        requireAuth(ctx.user);
        requirePermission(ctx.user, "UPDATE_PAYMENT");

        return prisma.user.update({
          where: { id: args.userId },
          data: { paymentMethod: args.paymentMethod }
        });
      }
    },
    Restaurant: {
      menuItems: (parent: { id: string }) => prisma.menuItem.findMany({ where: { restaurantId: parent.id } })
    },
    MenuItem: {
      restaurant: (parent: { restaurantId: string }) =>
        prisma.restaurant.findUniqueOrThrow({ where: { id: parent.restaurantId } })
    },
    Order: {
      user: (parent: { userId: string }) => prisma.user.findUniqueOrThrow({ where: { id: parent.userId } }),
      items: (parent: { id: string }) =>
        prisma.orderItem.findMany({
          where: { orderId: parent.id },
          include: { menuItem: { include: { restaurant: true } } }
        }),
      createdAt: (parent: { createdAt: Date }) => parent.createdAt.toISOString(),
      updatedAt: (parent: { updatedAt: Date }) => parent.updatedAt.toISOString()
    },
    OrderItem: {
      menuItem: (parent: { menuItemId: string }) =>
        prisma.menuItem.findUniqueOrThrow({ where: { id: parent.menuItemId } })
    }
  }
});
