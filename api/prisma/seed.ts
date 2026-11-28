import { PrismaClient, ProviderStatus, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const categoryNames = [
  'Plumbing',
  'Electrical',
  'Tutoring',
  'Cleaning',
  'Mechanic',
  'Tailoring',
];

const providers = [
  { name: 'John Kamau', email: 'john.kamau@example.com', category: 'Plumbing', area: 'Kilimani', hourlyRate: 800, callOutFee: 300, bio: 'Leak repairs and pipe fitting, 8 years experience.', status: ProviderStatus.VERIFIED },
  { name: 'Mary Wanjiru', email: 'mary.wanjiru@example.com', category: 'Plumbing', area: 'Westlands', hourlyRate: 900, callOutFee: 400, bio: 'Bathroom and kitchen installations.', status: ProviderStatus.VERIFIED },
  { name: 'Peter Otieno', email: 'peter.otieno@example.com', category: 'Electrical', area: 'Embakasi', hourlyRate: 1000, callOutFee: 500, bio: 'Wiring, sockets and lighting.', status: ProviderStatus.VERIFIED },
  { name: 'Grace Achieng', email: 'grace.achieng@example.com', category: 'Electrical', area: 'Kasarani', hourlyRate: 950, callOutFee: 400, bio: 'Certified electrician for homes and shops.', status: ProviderStatus.VERIFIED },
  { name: 'Daniel Mutua', email: 'daniel.mutua@example.com', category: 'Tutoring', area: 'Kilimani', hourlyRate: 1200, callOutFee: 0, bio: 'KCSE maths and physics tutor.', status: ProviderStatus.VERIFIED },
  { name: 'Faith Njeri', email: 'faith.njeri@example.com', category: 'Tutoring', area: "Lang'ata", hourlyRate: 1000, callOutFee: 0, bio: 'English and Kiswahili for primary school.', status: ProviderStatus.VERIFIED },
  { name: 'Lucy Akinyi', email: 'lucy.akinyi@example.com', category: 'Cleaning', area: 'Westlands', hourlyRate: 600, callOutFee: 200, bio: 'Home and office deep cleaning.', status: ProviderStatus.VERIFIED },
  { name: 'Samuel Kiptoo', email: 'samuel.kiptoo@example.com', category: 'Mechanic', area: 'Embakasi', hourlyRate: 1500, callOutFee: 800, bio: 'Engine and brake repairs, mobile service.', status: ProviderStatus.VERIFIED },
  { name: 'Esther Muthoni', email: 'esther.muthoni@example.com', category: 'Tailoring', area: "Lang'ata", hourlyRate: 700, callOutFee: 0, bio: 'Alterations and custom dresses.', status: ProviderStatus.VERIFIED },
  { name: 'Brian Ouma', email: 'brian.ouma@example.com', category: 'Plumbing', area: 'Kasarani', hourlyRate: 750, callOutFee: 250, bio: 'New provider awaiting verification.', status: ProviderStatus.PENDING },
];

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  await prisma.user.upsert({
    where: { email: 'admin@fundilink.test' },
    update: {},
    create: { email: 'admin@fundilink.test', name: 'Admin', passwordHash, role: Role.ADMIN },
  });

  await prisma.user.upsert({
    where: { email: 'customer@fundilink.test' },
    update: {},
    create: { email: 'customer@fundilink.test', name: 'Test Customer', passwordHash, role: Role.CUSTOMER },
  });

  const categoryIds: Record<string, number> = {};
  for (const name of categoryNames) {
    const category = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    categoryIds[name] = category.id;
  }

  for (const p of providers) {
    const user = await prisma.user.upsert({
      where: { email: p.email },
      update: {},
      create: { email: p.email, name: p.name, passwordHash, role: Role.PROVIDER },
    });

    await prisma.providerProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        categoryId: categoryIds[p.category],
        area: p.area,
        hourlyRate: p.hourlyRate,
        callOutFee: p.callOutFee,
        bio: p.bio,
        status: p.status,
      },
    });
  }

  console.log('Seed complete');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());