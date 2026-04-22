import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Slooze Take Home - Backend API",
  description: "Next.js + Prisma + GraphQL backend for RBAC food ordering"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
