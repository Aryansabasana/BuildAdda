import fs from "node:fs";
import path from "node:path";
import dns from "node:dns";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

function loadEnvFile(filename) {
  const fullPath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(fullPath)) return;
  const content = fs.readFileSync(fullPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const required = [
  "MONGODB_URI",
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
  "JUDGE_EMAIL",
  "JUDGE_PASSWORD",
];

const missing = required.filter((k) => !process.env[k] || !process.env[k].trim());
if (missing.length > 0) {
  console.error(
    `Missing required environment variables: ${missing.join(", ")}\n` +
      "Set them in .env.local or your shell environment before running init:accounts."
  );
  process.exit(1);
}

const adminEmail = process.env.ADMIN_EMAIL.toLowerCase().trim();
const judgeEmail = process.env.JUDGE_EMAIL.toLowerCase().trim();
const adminPassword = process.env.ADMIN_PASSWORD;
const judgePassword = process.env.JUDGE_PASSWORD;
const adminName = (process.env.ADMIN_NAME || "Platform Administrator").trim();
const judgeName = (process.env.JUDGE_NAME || "Lead Judge").trim();

if (adminEmail === judgeEmail) {
  console.error("ADMIN_EMAIL and JUDGE_EMAIL must be distinct email addresses.");
  process.exit(1);
}

if (adminPassword.length < 8 || judgePassword.length < 8) {
  console.error("ADMIN_PASSWORD and JUDGE_PASSWORD must each be at least 8 characters.");
  process.exit(1);
}

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["participant", "organizer", "judge", "admin"],
      default: "participant",
    },
    emailVerified: { type: Boolean, default: false },
    profileCompleted: { type: Boolean, default: false },
    bio: { type: String, default: "" },
    organization: { type: String, default: "" },
    title: { type: String, default: "" },
    skills: { type: [String], default: [] },
    githubUrl: { type: String, default: "" },
    portfolioUrl: { type: String, default: "" },
    status: { type: String, enum: ["active", "suspended"], default: "active" },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);

async function ensurePrivilegedUser({ email, password, name, role, title }) {
  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`[SKIP] ${role} account (${email}) already exists. Password preserved.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({
    name,
    email,
    passwordHash,
    role,
    emailVerified: true,
    profileCompleted: true,
    title,
    organization: "BuildAdda",
    status: "active",
  });
  console.log(`[CREATED] ${role} account (${email}) initialized.`);
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (uri.startsWith("mongodb+srv://")) {
    try {
      const host = new URL(uri.replace("mongodb+srv://", "https://")).hostname;
      await dns.promises.resolveSrv(`_mongodb._tcp.${host}`);
    } catch {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }
  }
  await mongoose.connect(uri, { bufferCommands: false });
  try {
    await ensurePrivilegedUser({
      email: adminEmail,
      password: adminPassword,
      name: adminName,
      role: "admin",
      title: "Platform Administrator",
    });

    await ensurePrivilegedUser({
      email: judgeEmail,
      password: judgePassword,
      name: judgeName,
      role: "judge",
      title: "Official Arena Judge",
    });
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error("Account initialization failed:", err.message);
  process.exit(1);
});
