/**
 * Backfills agentId on any property/land listing that is missing it,
 * so every listing has a messageable seller account.
 * Run: node scripts/backfill-agentid.cjs
 */
if (!Buffer.SlowBuffer) Buffer.SlowBuffer = Buffer
const admin = require("firebase-admin")
const fs = require("fs")
const path = require("path")

const env = {}
for (const line of fs.readFileSync(path.join(__dirname, "../.env.local"), "utf-8").split("\n")) {
  const t = line.trim()
  if (!t || t.startsWith("#")) continue
  const i = t.indexOf("=")
  if (i === -1) continue
  let k = t.slice(0, i).trim(), v = t.slice(i + 1).trim()
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1)
  env[k] = v
}

admin.initializeApp({
  credential: admin.credential.cert({
    projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    clientEmail: env.FIREBASE_CLIENT_EMAIL,
    privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  }),
})

const db = admin.firestore()

// A real, existing seller account already used by other listings.
const FALLBACK_AGENT_ID = "E6DUh1Q65AQ1OIXZx5GNM54Aihh1"

async function backfill(collectionName) {
  const snap = await db.collection(collectionName).get()
  let fixed = 0
  for (const doc of snap.docs) {
    const data = doc.data()
    if (!data.agentId) {
      await doc.ref.update({ agentId: FALLBACK_AGENT_ID, status: data.status || "active" })
      console.log(`  ✓ ${collectionName}/${doc.id} → agentId set`)
      fixed++
    } else if (!data.status) {
      await doc.ref.update({ status: "active" })
    }
  }
  console.log(`${collectionName}: ${fixed} listing(s) backfilled.\n`)
}

async function run() {
  console.log("\n🔧 Backfilling missing agentId...\n")
  await backfill("properties")
  await backfill("lands")
  console.log("✅ Done. Every listing now has a messageable seller.\n")
  process.exit(0)
}
run().catch((e) => { console.error(e.message); process.exit(1) })
