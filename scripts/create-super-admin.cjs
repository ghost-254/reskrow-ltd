/**
 * Reskrow super admin setup — CommonJS version for Node.js v22+
 * Run: node scripts/create-super-admin.cjs
 */

// Patch: SlowBuffer was removed in Node v22; polyfill it for legacy deps
if (!Buffer.SlowBuffer) {
  Buffer.SlowBuffer = Buffer;
}

const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { readFileSync } = require('fs');
const { resolve } = require('path');

// ── Load .env.local ─────────────────────────────────────────────────────────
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
  console.log('\n🔐 Reskrow Super Admin Setup');
  console.log('───────────────────────────');

  let uid;

  try {
    const existing = await adminAuth.getUserByEmail(SUPER_ADMIN_EMAIL);
    uid = existing.uid;
    console.log(`✓ User already exists: ${SUPER_ADMIN_EMAIL} (uid: ${uid})`);
    await adminAuth.updateUser(uid, {
      password: SUPER_ADMIN_PASSWORD,
      emailVerified: true,
      displayName: 'Neville Otieno',
    });
    console.log('✓ Password & profile updated');
  } catch (err) {
    if (err.code === 'auth/user-not-found') {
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

  // Set superAdmin custom claim
  await adminAuth.setCustomUserClaims(uid, { role: 'superAdmin' });
  console.log('✓ Custom claim set: { role: "superAdmin" }');

  const updated = await adminAuth.getUser(uid);
  console.log('\n✅ Super admin configured successfully!');
  console.log(`   Email:  ${updated.email}`);
  console.log(`   UID:    ${updated.uid}`);
  console.log(`   Claims: ${JSON.stringify(updated.customClaims)}`);
  console.log('\n⚠️  Sign out & back in for claims to take effect.\n');
}

run().catch((err) => {
  console.error('\n❌ Error:', err.code || err.message);
  process.exit(1);
});
