// Shared helpers for the setup scripts: ask questions and update .env.local.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

const file = ".env.local";
let hidden = false;
const output = new Writable({
  write(chunk, _, done) {
    // Hide pasted secrets, but keep line breaks so the window stays readable.
    process.stdout.write(hidden ? chunk.toString().replace(/[^\r\n]/g, "") : chunk);
    done();
  },
});
const rl = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
export async function ask(question, secret = false) {
  process.stdout.write(question);
  hidden = secret;
  const answer = (await rl.question("")).trim();
  hidden = false;
  return answer;
}
export const closePrompt = () => rl.close();

const load = () => readFileSync(existsSync(file) ? file : ".env.example", "utf8");
export const readEnv = (key) => load().match(new RegExp(`^${key}=(.*)$`, "m"))?.[1].trim() ?? "";
export function saveEnv(values) {
  let env = load();
  for (const [key, value] of Object.entries(values)) {
    const line = new RegExp(`^${key}=.*$`, "m");
    env = line.test(env) ? env.replace(line, () => `${key}=${value}`) : `${env.trimEnd()}\n${key}=${value}\n`;
  }
  writeFileSync(file, env, { mode: 0o600 });
}
