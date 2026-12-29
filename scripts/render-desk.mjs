/**
 * Takes the pictures of the opening's objects, one for each theme, with the very models and light that the site uses, and
 * those of the characters (figures.mjs), layer by layer in the same light. `npm run render` after a change to
 * src/data/desk.ts, src/data/figures.ts, src/lib/shapes.ts, src/lib/materials.ts or figures.mjs.
 * It needs Chrome or Edge. Set CHROME to its path if it is not found.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const OUT = path.join(ROOT, "public/assets");
const PIXELS = 640;

const browser = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((file) => file && existsSync(file));
if (!browser) throw new Error("No Chrome or Edge found. Set CHROME to its path.");

async function takePictures(pixels) {
  const THREE = await import("three");
  const { makeDesk } = await import("@/lib/deskModels");
  const { DESK, DISTANCE } = await import("@/data/desk");
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  // Twice as large and then made smaller, which smooths the threads of the cloth.
  renderer.setSize(pixels * 2, pixels * 2, false);
  const { scene, names, models, light } = await makeDesk(renderer, '"Bricolage Grotesque"', false);
  for (const theme of ["light", "dark"]) {
    light(theme === "dark");
    for (const name of names) {
      const { frame, turn } = DESK[name];
      const camera = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * Math.atan(frame / 2 / DISTANCE)), 1, 1, 60);
      camera.position.z = DISTANCE;
      names.forEach((other) => (models[other].visible = other === name));
      models[name].rotation.set(...turn);
      renderer.render(scene, camera);
      const small = new OffscreenCanvas(pixels, pixels);
      const pen = small.getContext("2d");
      pen.imageSmoothingQuality = "high";
      pen.drawImage(canvas, 0, 0, pixels, pixels);
      const { data } = pen.getImageData(0, 0, pixels, pixels);
      let edge = pixels;
      for (let at = 3; at < data.length; at += 4) {
        if (data[at] < 40) continue;
        const [x, y] = [((at - 3) / 4) % pixels, Math.floor((at - 3) / 4 / pixels)];
        edge = Math.min(edge, x, y, pixels - 1 - x, pixels - 1 - y);
      }
      const picture = await small.convertToBlob({ type: "image/webp", quality: 0.84 });
      await fetch(`/save?name=desk/${name}-${theme}&free=${edge}`, { method: "POST", body: picture });
    }
  }

  // The characters. Each layer is taken alone, but the others still throw their shadows on it.
  const { MODELS } = await import("/scripts/figures.mjs");
  const { FIGURES, FIGURE_EDGE } = await import("@/data/figures");
  const { makeStudio } = await import("@/lib/materials");
  const TILE = 288;
  renderer.setSize(TILE * 3, TILE * 3, false);
  const stage = new THREE.Scene();
  stage.environment = new THREE.PMREMGenerator(renderer).fromScene(makeStudio(false), 0.015).texture;
  const sun = new THREE.DirectionalLight(0xffffff, 1.7);
  sun.position.set(-50, 110, 110);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 6;
  sun.shadow.normalBias = 0.35;
  sun.shadow.bias = -0.0008;
  Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 400 });
  stage.add(sun);
  const eye = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * Math.atan((48 + FIGURE_EDGE) / 400)), 1, 10, 900);
  eye.position.z = 400;
  for (const [name, layers] of Object.entries(FIGURES)) {
    const parts = MODELS[name]();
    if (Object.keys(parts).sort().join() !== [...layers].sort().join()) throw new Error(`${name}: the layers of figures.mjs and figures.ts differ.`);
    const figure = new THREE.Group();
    figure.rotation.set(0.22, -0.24, 0);
    const groups = layers.map((layer) => {
      const group = new THREE.Group().add(...parts[layer]);
      group.traverse((node) => {
        if (!node.isMesh) return;
        node.material = node.material.clone();
        node.castShadow = node.receiveShadow = true;
      });
      figure.add(group);
      return group;
    });
    stage.add(figure);
    const strip = new OffscreenCanvas(TILE * layers.length, TILE);
    const pen = strip.getContext("2d");
    pen.imageSmoothingQuality = "high";
    let edge = TILE;
    groups.forEach((shown, tile) => {
      groups.forEach((group) => group.traverse((node) => node.isMesh && Object.assign(node.material, { colorWrite: group === shown, depthWrite: group === shown })));
      renderer.render(stage, eye);
      pen.drawImage(canvas, tile * TILE, 0, TILE, TILE);
      const { data } = pen.getImageData(tile * TILE, 0, TILE, TILE);
      for (let at = 3; at < data.length; at += 4) {
        if (data[at] < 40) continue;
        const [x, y] = [((at - 3) / 4) % TILE, Math.floor((at - 3) / 4 / TILE)];
        edge = Math.min(edge, x, y, TILE - 1 - x, TILE - 1 - y);
      }
    });
    stage.remove(figure);
    await fetch(`/save?name=figures/${name}&free=${edge}`, { method: "POST", body: await strip.convertToBlob({ type: "image/webp", quality: 0.9 }) });
  }
  await fetch("/done", { method: "POST" });
}

const page = `<!doctype html><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@700">
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/examples/jsm/":"/node_modules/three/examples/jsm/","@/":"/src/"}}</script>
<script type="module">(${takePictures})(${PIXELS}).catch((error) => fetch("/done", { method: "POST", body: String(error.stack) }));</script>`;

const profile = mkdtempSync(path.join(tmpdir(), "render-desk-"));
for (const folder of ["desk", "figures"]) mkdirSync(path.join(OUT, folder), { recursive: true });
const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  if (request.method === "POST") {
    const body = Buffer.concat(await Array.fromAsync(request));
    response.end();
    if (url.pathname === "/done") {
      if (body.length) console.error(body.toString());
      process.exitCode = body.length ? 1 : 0;
      chrome.kill();
      server.close();
      return;
    }
    const [name, free] = [url.searchParams.get("name"), Number(url.searchParams.get("free"))];
    if (!/^(desk|figures)\/[a-z-]+$/.test(name)) return;
    writeFileSync(path.join(OUT, `${name}.webp`), body);
    console.log(`${name.padEnd(24)} ${(body.length / 1024).toFixed(0)} KB, ${free} px free${free < 3 ? "  TOO TIGHT, raise its frame" : ""}`);
    return;
  }
  if (url.pathname === "/") return response.setHeader("content-type", "text/html").end(page);
  const file = [ROOT, path.join(ROOT, "public")].flatMap((base) => [path.join(base, url.pathname), path.join(base, `${url.pathname}.ts`)]).find((at) => path.extname(at) && existsSync(at));
  if (!file || !file.startsWith(ROOT)) return response.writeHead(404).end();
  const script = /\.(ts|js|mjs)$/.test(file);
  response.setHeader("content-type", script ? "text/javascript" : "application/octet-stream");
  response.end(file.endsWith(".ts") ? stripTypeScriptTypes(readFileSync(file, "utf8")) : readFileSync(file));
});
let chrome;
server.listen(0, "127.0.0.1", () => {
  const address = `http://127.0.0.1:${server.address().port}/`;
  chrome = spawn(browser, ["--headless=new", "--no-first-run", `--user-data-dir=${profile}`, "--enable-gpu", "--ignore-gpu-blocklist", ...(process.platform === "win32" ? ["--use-angle=d3d11"] : []), address], { stdio: "ignore" });
  chrome.once("exit", () => setTimeout(() => rmSync(profile, { recursive: true, force: true, maxRetries: 5 }), 500));
});
setTimeout(() => (console.error("Gave up after two minutes."), chrome.kill(), process.exit(1)), 120_000).unref();
