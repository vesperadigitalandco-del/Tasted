// Builds src/engine (TypeScript) into one browser file, engine/career-dna.js, that index.html loads.
import { build } from "esbuild";
await build({ entryPoints: ["src/engine/index.ts"], bundle: true, minify: true, format: "iife", target: "es2019", outfile: "engine/career-dna.js", legalComments: "none",
  banner: { js: "/* TastED Career DNA engine. Built from src/engine by tools/build-engine.mjs. Do not edit by hand. */" } });
// Inline the same code into index.html between the markers: no extra network request when the report opens.
import fs from "node:fs";
const js = fs.readFileSync("engine/career-dna.js", "utf8").replace(/<\/script/gi, "<\\/script");
const html = fs.readFileSync("index.html", "utf8");
const re = /(<!-- career-dna-engine:start[^>]*-->\n)<script>[\s\S]*?<\/script>(\n<!-- career-dna-engine:end -->)/;
if (!re.test(html)) throw new Error("engine markers not found in index.html");
fs.writeFileSync("index.html", html.replace(re, (_, a, b) => `${a}<script>${js}</script>${b}`));
console.log("built engine/career-dna.js and inlined it into index.html");
