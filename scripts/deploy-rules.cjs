/**
 * Deploys firestore.rules + storage.rules to the live project via the
 * Firebase Security Rules REST API, authenticating with the service account
 * in .env.local. Run: node scripts/deploy-rules.cjs
 */
if (!Buffer.SlowBuffer) Buffer.SlowBuffer = Buffer

const admin = require("firebase-admin")
const fs = require("fs")
const https = require("https")
const path = require("path")

// ── Load .env.local ──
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

const PROJECT = env.NEXT_PUBLIC_FIREBASE_PROJECT_ID

admin.initializeApp({
  credential: admin.credential.cert({
    projectId: PROJECT,
    clientEmail: env.FIREBASE_CLIENT_EMAIL,
    privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  }),
})

function api(method, urlPath, token, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null
    const req = https.request(
      {
        hostname: "firebaserules.googleapis.com",
        path: urlPath,
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          ...(data ? { "Content-Length": Buffer.byteLength(data) } : {}),
        },
      },
      (res) => {
        let chunks = ""
        res.on("data", (c) => (chunks += c))
        res.on("end", () => {
          const parsed = chunks ? JSON.parse(chunks) : {}
          if (res.statusCode >= 200 && res.statusCode < 300) resolve(parsed)
          else reject(new Error(`${res.statusCode}: ${JSON.stringify(parsed)}`))
        })
      }
    )
    req.on("error", reject)
    if (data) req.write(data)
    req.end()
  })
}

async function deployOne(token, release, rulesFile) {
  const content = fs.readFileSync(path.join(__dirname, "..", rulesFile), "utf-8")

  // 1. Create ruleset
  const ruleset = await api("POST", `/v1/projects/${PROJECT}/rulesets`, token, {
    source: { files: [{ name: rulesFile, content }] },
  })
  console.log(`  ✓ Ruleset created: ${ruleset.name}`)

  // 2. Point the release at the new ruleset (update, or create if missing)
  const releaseName = `projects/${PROJECT}/releases/${release}`
  try {
    await api("PATCH", `/v1/projects/${PROJECT}/releases/${release}`, token, {
      release: { name: releaseName, rulesetName: ruleset.name },
    })
  } catch {
    await api("POST", `/v1/projects/${PROJECT}/releases`, token, {
      name: releaseName,
      rulesetName: ruleset.name,
    })
  }
  console.log(`  ✓ Released → ${release}`)
}

async function run() {
  console.log("\n🚀 Deploying security rules to", PROJECT)
  const { access_token: token } = await admin.app().options.credential.getAccessToken()

  console.log("\nFirestore rules:")
  await deployOne(token, "cloud.firestore", "firestore.rules")

  console.log("\nStorage rules:")
  try {
    await deployOne(token, "firebase.storage", "storage.rules")
  } catch (e) {
    console.log("  ⚠ Storage rules not released (needs extra IAM permission).")
    console.log("    Firestore rules are live — this does not affect the website.")
  }

  console.log("\n✅ Firestore rules deployed successfully.\n")
}

run().catch((e) => {
  console.error("\n❌ Deploy failed:", e.message, "\n")
  process.exit(1)
})
