import * as THREE from "three";
import { DESK, DESK_OBJECTS } from "@/data/desk";
import { makeMaterials, makeStudio, tint } from "./materials";
import { SHAPES, type ObjectName, type Part } from "./shapes";

export const VIEW_HEIGHT = 10;

/** The shade of every point, baked by `npm run bake`. Without the file everything is evenly lit. */
async function loadShade() {
  const answer = await fetch("/assets/models/shade.bin");
  return answer.ok ? new Uint8Array(await answer.arrayBuffer()) : null;
}

/** The dressed objects in their light. The opening shows them live, and scripts/render-desk.mjs takes their pictures. */
export async function makeDesk(renderer: THREE.WebGLRenderer, font: string, touch: boolean) {
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  // Asking for shader errors makes the browser wait for every shader, one after the other.
  renderer.debug.checkShaderErrors = false;
  const [baked] = await Promise.all([loadShade(), document.fonts.load(`700 100px ${font}`)]);

  const scene = new THREE.Scene();
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(-5, 11, 11);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(touch ? 1024 : 2048);
  sun.shadow.radius = 9;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.025;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 8, bottom: -8, near: 1, far: 34 });
  scene.add(sun);

  const materials = makeMaterials(font);
  /** The light and the colours of the theme. */
  const light = (dark: boolean) => {
    const studio = new THREE.PMREMGenerator(renderer);
    scene.environment?.dispose();
    scene.environment = studio.fromScene(makeStudio(dark), 0.015).texture;
    studio.dispose();
    tint(materials, dark);
  };

  let used = 0;
  const dress = (parts: Part[]) => {
    const group = new THREE.Group();
    parts.forEach(({ material, geometry }) => {
      const { count } = geometry.attributes.position;
      const shade = baked && used + count <= baked.length ? baked.slice(used, used + count) : new Uint8Array(count).fill(255);
      used += count;
      geometry.setAttribute("shade", new THREE.BufferAttribute(shade, 1, true));
      const mesh = new THREE.Mesh(geometry, materials[material]);
      mesh.castShadow = mesh.receiveShadow = !(mesh.material as THREE.Material).transparent;
      group.add(mesh);
    });
    return group;
  };

  const models = {} as Record<ObjectName, THREE.Group>;
  let lid = new THREE.Group();
  // In the order of SHAPES, which is the order of the baked file.
  for (const name of Object.keys(SHAPES) as ObjectName[]) {
    const pieces = SHAPES[name]().map(dress);
    if (name === "laptop") [, lid] = pieces;
    const [x, y, z] = DESK[name].middle;
    pieces.forEach((piece) => piece.position.set(-x, -y, -z));
    models[name] = new THREE.Group().add(...pieces);
    scene.add(models[name]);
    // One object at a time, so a slow phone still answers in between.
    await new Promise((resolve) => setTimeout(resolve));
  }

  const dispose = () => {
    scene.traverse((node) => node instanceof THREE.Mesh && node.geometry.dispose());
    Object.values(materials).forEach((material) => {
      Object.values(material).forEach((value) => value instanceof THREE.Texture && value.dispose());
      material.dispose();
    });
    scene.environment?.dispose();
    renderer.dispose();
  };

  return { scene, names: DESK_OBJECTS, models, lid, materials, light, dispose };
}
