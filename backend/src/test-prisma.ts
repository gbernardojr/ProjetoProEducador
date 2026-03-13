import { PrismaClient } from '@prisma/client';
import 'dotenv/config';

console.log('DATABASE_URL:', process.env.DATABASE_URL);

const prisma = new PrismaClient();

async function main() {
  try {
    const users = await prisma.user.findMany();
    console.log('Users:', users);
  } catch (e) {
    console.error('Error during findMany:', e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
