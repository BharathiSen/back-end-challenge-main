import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.restaurant.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.createMany({
    data: [
      { id: "u-nick", name: "Nick Fury", role: "ADMIN", country: "AMERICA", paymentMethod: "CARD" },
      { id: "u-marvel", name: "Captain Marvel", role: "MANAGER", country: "INDIA", paymentMethod: "UPI" },
      { id: "u-america", name: "Captain America", role: "MANAGER", country: "AMERICA", paymentMethod: "CARD" },
      { id: "u-thanos", name: "Thanos", role: "MEMBER", country: "INDIA", paymentMethod: "UPI" },
      { id: "u-thor", name: "Thor", role: "MEMBER", country: "INDIA", paymentMethod: "UPI" },
      { id: "u-travis", name: "Travis", role: "MEMBER", country: "AMERICA", paymentMethod: "PAYPAL" }
    ]
  });

  await prisma.restaurant.createMany({
    data: [
      { id: "r-ind-1", name: "Mumbai Bites", country: "INDIA" },
      { id: "r-ind-2", name: "Delhi Spice Hub", country: "INDIA" },
      { id: "r-us-1", name: "Brooklyn Grill", country: "AMERICA" },
      { id: "r-us-2", name: "Texas Smokehouse", country: "AMERICA" }
    ]
  });

  await prisma.menuItem.createMany({
    data: [
      { id: "m-1", restaurantId: "r-ind-1", name: "Paneer Wrap", price: 8.5 },
      { id: "m-2", restaurantId: "r-ind-1", name: "Masala Fries", price: 4.0 },
      { id: "m-3", restaurantId: "r-ind-2", name: "Butter Chicken Bowl", price: 10.0 },
      { id: "m-4", restaurantId: "r-ind-2", name: "Mango Lassi", price: 3.5 },
      { id: "m-5", restaurantId: "r-us-1", name: "Cheese Burger", price: 11.0 },
      { id: "m-6", restaurantId: "r-us-1", name: "Onion Rings", price: 5.0 },
      { id: "m-7", restaurantId: "r-us-2", name: "BBQ Brisket Plate", price: 14.0 },
      { id: "m-8", restaurantId: "r-us-2", name: "Coleslaw", price: 3.0 }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
