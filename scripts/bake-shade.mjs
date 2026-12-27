/**
 * Works out how much light from all around reaches every point of the opening's objects, and writes one byte per point in
 * the order of src/lib/shapes.ts. Run `npm run bake` after a change there. `--check` only compares the number of points.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { MeshBVH } from "three-mesh-bvh";
import { SHAPES } from "../src/lib/shapes.ts";

const FILE = new URL("../public/assets/models/shade.bin", import.meta.url);
const RAYS = 96;
/** Thinner layers than this do not count: what a plate or a key covers would otherwise stain the metal around it. */
const SKIP = 0.034;
/** Things further away than this take no light, so a crease is dark and a wide bend is not. */
const REACH = 1.1;

function bake(name) {
  const parts = SHAPES[name]().flat();
  const whole = mergeGeometries(parts.map(({ geometry }) => geometry));
  // The search sorts the triangles of its own copy, the points stay in order.
  const search = new MeshBVH(whole.clone());
  const [position, normal] = [whole.attributes.position, whole.attributes.normal];
  const [point, up, side, other, way] = Array.from({ length: 5 }, () => new THREE.Vector3());
  const ray = new THREE.Ray();
  const shade = new Uint8Array(position.count);
  for (let at = 0; at < position.count; at += 1) {
    up.fromBufferAttribute(normal, at);
    point.fromBufferAttribute(position, at).addScaledVector(up, 0.004);
    side.set(Math.abs(up.x) > 0.9 ? 0 : 1, Math.abs(up.x) > 0.9 ? 1 : 0, 0).cross(up).normalize();
    other.crossVectors(up, side);
    let light = 0;
    for (let step = 0; step < RAYS; step += 1) {
      const wide = Math.sqrt((step + 0.5) / RAYS);
      const angle = step * 2.399963;
      way.copy(up).multiplyScalar(Math.sqrt(1 - wide * wide)).addScaledVector(side, Math.cos(angle) * wide).addScaledVector(other, Math.sin(angle) * wide);
      ray.origin.copy(point);
      ray.direction.copy(way);
      const hit = search.raycastFirst(ray, THREE.DoubleSide, SKIP, REACH);
      light += hit ? (hit.distance / REACH) ** 0.7 : 1;
    }
    shade[at] = Math.round((light / RAYS) ** 1.15 * 255);
  }
  return shade;
}

if (!isMainThread) {
  parentPort.postMessage(bake(workerData));
} else if (process.argv.includes("--check")) {
  const points = Object.values(SHAPES).flatMap((make) => make().flat()).reduce((sum, { geometry }) => sum + geometry.attributes.position.count, 0);
  const baked = readFileSync(FILE).length;
  if (points !== baked) throw new Error(`The objects have ${points} points, the baked shade ${baked}. Run "npm run bake".`);
} else {
  const shades = await Promise.all(
    Object.keys(SHAPES).map((name) => new Promise((resolve, reject) => {
      new Worker(new URL(import.meta.url), { workerData: name }).once("message", resolve).once("error", reject);
    })),
  );
  writeFileSync(FILE, Buffer.concat(shades));
  console.log(`${shades.reduce((sum, { length }) => sum + length, 0)} points`);
}
