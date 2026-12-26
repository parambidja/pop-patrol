import { build } from "esbuild";
import { readFile, writeFile } from "node:fs/promises";

const { outputFiles } = await build({
  entryPoints: ["src/game.js"],
  bundle: true,
  minify: true,
  write: false,
});
const html = await readFile("src/template.html", "utf8");
const license = await readFile("node_modules/three/LICENSE", "utf8");
const script = `<script>\n/*${license}*/\n${outputFiles[0].text}</script>`;
await writeFile("index.html", html.replace("<!-- GAME -->", () => script));
