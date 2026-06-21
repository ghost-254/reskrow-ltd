/**
 * One-time script to create the Reskrow super admin account.
 * Run with: node scripts/create-super-admin.mjs
 *
 * Requires .env.local to be populated with Firebase Admin credentials.
 */

import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Load .env.local manually (no dotenv dependency needed) ─────────────────
const envPath = resolve(__dirname, '../.env.local');
const envContent = readFileSync(envPath, 'utf-8');
const env = {};
for (const line of envContent.split('\n')) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const idx = trimmed.indexOf('=');
  if (idx === -1) continue;
  const key = trimmed.slice(0, idx).trim();
  let value = trimmed.slice(idx + 1).trim();
  // Strip surrounding quotes
  if ((value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  }
  env[key] = value;
}

// ── Init Firebase Admin ─────────────────────────────────────────────────────
initializeApp({
  credential: cert({
    projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    clientEmail: env.FIREBASE_CLIENT_EMAIL,
    privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
  }),
});

const adminAuth = getAuth();

const SUPER_ADMIN_EMAIL = 'nevilleotieno0@gmail.com';
const SUPER_ADMIN_PASSWORD = '@@Neville203030';

async function run() {
  console.log(`\n🔐 Reskrow Super Admin Setup`);
  console.log(`───────────────────────────`);

  let uid;

  // Check if user already exists
  try {
    const existing = await adminAuth.getUserByEmail(SUPER_ADMIN_EMAIL);
    uid = existing.uid;
    console.log(`✓ User already exists: ${SUPER_ADMIN_EMAIL} (uid: ${uid})`);

    // Update password in case it changed
    await adminAuth.updateUser(uid, { password: SUPER_ADMIN_PASSWORD });
    console.log(`✓ Password updated`);
  } catch (err) {
    if (err.code === 'auth/user-not-found') {
      // Create new user
      const newUser = await adminAuth.createUser({
        email: SUPER_ADMIN_EMAIL,
        password: SUPER_ADMIN_PASSWORD,
        emailVerified: true,
        displayName: 'Neville Otieno',
      });
      uid = newUser.uid;
      console.log(`✓ Created new user: ${SUPER_ADMIN_EMAIL} (uid: ${uid})`);
    } else {
      throw err;
    }
  }

  // Set custom claims: role = superAdmin
  await adminAuth.setCustomUserClaims(uid, { role: 'superAdmin' });
  console.log(`✓ Custom claim set: { role: "superAdmin" }`);

  // Verify the claims were applied
  const updated = await adminAuth.getUser(uid);
  console.log(`\n✅ Super admin configured successfully!`);
  console.log(`   Email:  ${updated.email}`);
  console.log(`   UID:    ${updated.uid}`);
  console.log(`   Claims: ${JSON.stringify(updated.customClaims)}`);
  console.log(`\n⚠️  The user must sign out and back in for the new claims to take effect.`);
  console.log(`   Delete this script after running — do not commit it.\n`);
}

run().catch((err) => {
  console.error('\n❌ Error:', err.message);
  process.exit(1);
});
