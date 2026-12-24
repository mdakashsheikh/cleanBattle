import { prisma, seedAdmin } from './seed-admin.js';

try {
  await seedAdmin();
} finally {
  await prisma.$disconnect();
}
