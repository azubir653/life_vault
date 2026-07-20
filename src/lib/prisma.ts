import { PrismaClient } from "@/generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

// Prisma 7 requires a driver adapter for the connection.
// XAMPP runs MariaDB, so we use the mariadb adapter (also speaks MySQL).
const adapter = new PrismaMariaDb(process.env.DATABASE_URL as string);

// Singleton — Next.js dev hot-reloads modules, so cache on globalThis
// to avoid exhausting DB connections.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
