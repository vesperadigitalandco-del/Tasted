// Builds src/engine (TypeScript) into one browser file, engine/career-dna.js, that index.html loads.
import { build } from "esbuild";
await build({ entryPoints: ["src/engine/index.ts"], bundle: true, minify: true, format: "iife", target: "es2019", outfile: "engine/career-dna.js", legalComments: "none",
  banner: { js: "/* TastED Career DNA engine. Built from src/engine by tools/build-engine.mjs. Do not edit by hand. */" } });
console.log("built engine/career-dna.js");
