import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const rootDirectory = dirname(dirname(fileURLToPath(import.meta.url)));
const nextBinary = join(
  rootDirectory,
  "node_modules",
  "next",
  "dist",
  "bin",
  "next",
);
const args = process.argv.slice(2);
const environment = { ...process.env };

if (process.platform === "win32") {
  environment.NEXT_TEST_WASM_DIR = join(
    rootDirectory,
    "node_modules",
    "@next",
    "swc-wasm-nodejs",
  );
  if (
    (args[0] === "build" || args[0] === "dev") &&
    !args.includes("--webpack")
  ) {
    args.splice(1, 0, "--webpack");
  }
}

const child = spawn(process.execPath, [nextBinary, ...args], {
  cwd: process.cwd(),
  env: environment,
  stdio: "inherit",
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});
