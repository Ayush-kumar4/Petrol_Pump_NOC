// Creates .env.local with a session secret and a hashed admin password.
import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";

const file = ".env.local";
const rl = createInterface({ input: process.stdin, output: process.stdout });
const password = (
  await rl.question("Choose an admin password (at least 10 characters): ")
).trim();
rl.close();
if (password.length < 10) {
  console.error("That password is too short. Nothing was changed.");
  process.exit(1);
}
const salt = randomBytes(16).toString("hex");
const hash = `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;

let env = readFileSync(existsSync(file) ? file : ".env.example", "utf8");
const set = (key, value) => {
  const line = new RegExp(`^${key}=.*$`, "m");
  env = line.test(env)
    ? env.replace(line, `${key}=${value}`)
    : `${env.trimEnd()}\n${key}=${value}\n`;
};
if (!/^SESSION_SECRET=.+$/m.test(env))
  set("SESSION_SECRET", randomBytes(32).toString("hex"));
set("ADMIN_PASSWORD_HASH", hash);
writeFileSync(file, env, { mode: 0o600 });
console.log(`Saved to ${file}. Start the site, then sign in at /admin.`);
