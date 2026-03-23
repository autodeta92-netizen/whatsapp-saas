const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUsers() {
  const users = await prisma.user.findMany();
  console.log('Users:', users);
  const orgs = await prisma.organization.findMany();
  console.log('Orgs:', orgs);
}

checkUsers().catch(console.error).finally(() => prisma.$disconnect());