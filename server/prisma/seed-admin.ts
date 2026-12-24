import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { hashPassword } from '../src/auth/password.js';
import { PrismaClient } from '../src/generated/prisma/client.js';

const requireEnv = (name: string) => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Set ${name} in .env (see .env.example)`);
  return value;
};

const url = requireEnv('DATABASE_URL');
const schema = new URL(url).searchParams.get('schema') ?? undefined;

export const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: url }, { schema }),
});

/** Creates the admin from .env, or gives an existing one the password from .env. */
export async function seedAdmin() {
  const email = requireEnv('ADMIN_EMAIL').toLowerCase();
  const password = requireEnv('ADMIN_PASSWORD');
  if (password.length < 10) {
    throw new Error('ADMIN_PASSWORD must have at least 10 characters');
  }

  const passwordHash = await hashPassword(password);
  await prisma.admin.upsert({
    where: { email },
    create: { email, passwordHash },
    update: { passwordHash },
  });
  console.log(`Admin: ${email} can log in with the password from .env`);
}
