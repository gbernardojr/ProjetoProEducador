import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany();
  console.log('--- USERS IN DATABASE ---');
  console.log(users.map(u => ({ id: u.id, email: u.email, name: u.name })));
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
