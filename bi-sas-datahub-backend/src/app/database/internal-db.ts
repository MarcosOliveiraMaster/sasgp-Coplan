import { PrismaClient } from '@prisma/client';
const internalDB = new PrismaClient();

export { internalDB };
