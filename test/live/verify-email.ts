/**
 * Live tests only: an account is created once the emailed code is entered, and
 * the code goes to a mailbox the test can't read. This completes the throwaway
 * "smoketest-mobile+" sign-up directly in the backend's database
 * (same approach as cleanup.js). Refuses any other address.
 */
import path from 'path';

export async function markTestAccountVerified(email: string): Promise<void> {
  if (!email.startsWith('smoketest-mobile+')) throw new Error('only throwaway smoke-test accounts');
  const backend = path.resolve(__dirname, '../../../backend');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require(path.join(backend, 'node_modules/dotenv')).config({ path: path.join(backend, '.env') });
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { PrismaClient } = require(path.join(backend, 'node_modules/@prisma/client'));
  const prisma = new PrismaClient();
  try {
    // What entering the code does: the waiting sign-up becomes a verified account.
    const p = await prisma.pendingSignup.findUniqueOrThrow({ where: { emailKey: email.toLowerCase() } });
    await prisma.user.create({ data: { email: p.email, name: p.name, password: p.passwordHash, role: p.role, emailVerifiedAt: new Date() } });
    await prisma.pendingSignup.delete({ where: { id: p.id } });
  } finally {
    await prisma.$disconnect();
  }
}
