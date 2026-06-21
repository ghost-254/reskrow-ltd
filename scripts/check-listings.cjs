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

async function run() {
  const snap = await admin.firestore().collection("properties").get()
  console.log(`\nProperties: ${snap.size}\n`)
  snap.docs.forEach((d) => {
    const x = d.data()
    console.log(`• ${x.title || "(no title)"}`)
    console.log(`    agentId: ${x.agentId || "❌ MISSING"}`)
    console.log(`    agentName: ${x.agentName || "(none)"}  | status: ${x.status ?? "(none)"}`)
  })
  const lands = await admin.firestore().collection("lands").get()
  console.log(`\nLands: ${lands.size}\n`)
  lands.docs.forEach((d) => {
    const x = d.data()
    console.log(`• ${x.name || x.title || "(no name)"} — agentId: ${x.agentId || "❌ MISSING"}`)
  })
  process.exit(0)
}
run().catch((e) => { console.error(e.message); process.exit(1) })
