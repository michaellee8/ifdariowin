import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const glb = resolve(root, "src/room/apartment.glb");
const args = new Set(process.argv.slice(2));

if (args.has("--if-missing") && existsSync(glb)) {
  process.exit(0);
}

const blender = process.env.BLENDER || "blender";

function runBlender(script, extra = []) {
  const result = spawnSync(
    blender,
    [
      "-b",
      "--factory-startup",
      "-noaudio",
      "--python-exit-code",
      "1",
      "-P",
      resolve(here, script),
      ...(extra.length ? ["--", ...extra] : []),
    ],
    { stdio: "inherit" },
  );
  if (result.error) {
    if (result.error.code === "ENOENT") {
      console.error(
        `Could not find Blender ("${blender}"). Install Blender (https://www.blender.org/) or set BLENDER=/path/to/blender, then run: pnpm run build:room`,
      );
    } else {
      console.error(result.error.message);
    }
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const modelArgs = args.has("--bake")
  ? ["bake", ...(args.has("--draft") ? [] : ["final"])]
  : ["bake", "geoOnly"];

runBlender("model.py", modelArgs);

if (args.has("--wear")) {
  runBlender("material.py");
}
