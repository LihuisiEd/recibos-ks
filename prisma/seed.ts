import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL!;
  if (!email) throw new Error('ADMIN_EMAIL no definido');
  await prisma.user.upsert({
    where: { email },
    update: { rol: 'ADMIN' },
    create: { email, nombre: email, rol: 'ADMIN' },
  });
  console.log('ADMIN listo:', email);
}
main().finally(()=>prisma.$disconnect());
