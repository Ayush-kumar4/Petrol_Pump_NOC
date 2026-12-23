// Creates .env.local with a session secret and a hashed admin password.
import { randomBytes, scryptSync } from "node:crypto";
import { ask, closePrompt, readEnv, saveEnv } from "./env.mjs";

let password = await ask("Choose an admin password (at least 10 characters): ");
while (password.length < 10) {
  console.error("That password is too short. Please try again.");
  password = await ask("Choose an admin password (at least 10 characters): ");
}
closePrompt();
const salt = randomBytes(16).toString("hex");
saveEnv({
  SESSION_SECRET: readEnv("SESSION_SECRET") || randomBytes(32).toString("hex"),
  ADMIN_PASSWORD_HASH: `${salt}:${scryptSync(password, salt, 64).toString("hex")}`,
});
console.log("Saved to .env.local. Start the site, then sign in at /admin.");
