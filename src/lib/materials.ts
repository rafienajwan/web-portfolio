import * as THREE from "three";
import { laptopScenes } from "@/data/laptopScenes";

/** Everything that gives the shapes their surface. All pictures are drawn here, so nothing has to be downloaded. */

function paint(width: number, height: number, draw: (pen: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d");
  if (pen) draw(pen);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** A tile that repeats `perUnit` times on ten centimetres. */
function tiled(texture: THREE.Texture, perUnit: number, down = perUnit) {
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(perUnit, down);
  return texture;
}

type Height = (x: number, y: number) => number;
/** Turns heights from 0 to 1 into a normal map, and a second picture that is darker in the hollows. */
function relief(size: number, height: Height, strength: number) {
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) heights[y * size + x] = height(x / size, y / size);
  // Plain loops over the bytes: a list per pixel would hold a phone up for seconds.
  const write = (fill: (bytes: Uint8ClampedArray) => void) =>
    paint(size, size, (pen) => {
      const image = pen.createImageData(size, size);
      fill(image.data);
      pen.putImageData(image, 0, 0);
    });
  const normal = write((bytes) => {
    for (let y = 0; y < size; y += 1) {
      // The canvas counts rows downwards, the texture upwards. The edges meet their opposite sides.
      const [row, above, below] = [y, (y + size - 1) % size, (y + 1) % size].map((line) => line * size);
      for (let x = 0; x < size; x += 1) {
        const dx = (heights[row + ((x + size - 1) % size)] - heights[row + ((x + 1) % size)]) * strength;
        const dy = (heights[below + x] - heights[above + x]) * strength;
        const short = 127 / Math.sqrt(dx * dx + dy * dy + 1);
        const at = (row + x) * 4;
        bytes[at] = dx * short + 128;
        bytes[at + 1] = dy * short + 128;
        bytes[at + 2] = short + 128;
        bytes[at + 3] = 255;
      }
    }
  });
  normal.colorSpace = THREE.NoColorSpace;
  const shade = (low: number, high: number) =>
    write((bytes) => {
      heights.forEach((value, pixel) => {
        bytes.fill(low + (high - low) * value, pixel * 4, pixel * 4 + 3);
        bytes[pixel * 4 + 3] = 255;
      });
    });
  return { normal, shade };
}

/** Repeatable grain without a seam: random dots, smoothed over `cells` across the tile. */
function grain(cells: number, seed: number): Height {
  let state = seed;
  const dots = new Float32Array(cells * cells);
  for (let dot = 0; dot < dots.length; dot += 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    dots[dot] = state / 4294967296;
  }
  const ease = (t: number) => t * t * (3 - 2 * t);
  return (x, y) => {
    const column = Math.floor(x * cells);
    const row = Math.floor(y * cells);
    const fx = ease(x * cells - column);
    const fy = ease(y * cells - row);
    const [left, right] = [column % cells, (column + 1) % cells];
    const [above, below] = [(row % cells) * cells, ((row + 1) % cells) * cells];
    return (dots[above + left] * (1 - fx) + dots[above + right] * fx) * (1 - fy) + (dots[below + left] * (1 - fx) + dots[below + right] * fx) * fy;
  };
}

/** Threads over and under each other. Every thread has its own thickness. */
const weave = (threads: number): Height => {
  const uneven = grain(threads, 11);
  return (x, y) => {
    const [cx, cy] = [x * threads, y * threads];
    const over = (Math.floor(cx) + Math.floor(cy)) % 2 === 0;
    const [across, along] = over ? [cy % 1, cx % 1] : [cx % 1, cy % 1];
    const round = Math.sqrt(Math.max(0, 1 - (2 * across - 1) ** 2)) * (0.55 + 0.45 * Math.sin(along * Math.PI));
    return round * (0.72 + 0.28 * uneven(x, y));
  };
};

/** The sleeve of a cord: strands that cross. */
const sleeve: Height = (x, y) => {
  const [a, b] = [(x + y) * 4, (x - y + 1) * 4];
  const over = (Math.floor(a) + Math.floor(b)) % 2 === 0;
  const across = over ? a % 1 : b % 1;
  return Math.sqrt(Math.max(0, 1 - (2 * across - 1) ** 2));
};

function screenPicture(font: string) {
  const [scene] = laptopScenes;
  return paint(1600, 1000, (pen) => {
    pen.fillStyle = "#0d1021";
    pen.fillRect(0, 0, 1600, 1000);
    pen.scale(1.25, 1.25);
    ["#ff5f56", "#ffbd2e", "#27c93f"].forEach((color, index) => {
      pen.fillStyle = color;
      pen.beginPath();
      pen.arc(62 + index * 32, 66, 10, 0, Math.PI * 2);
      pen.fill();
    });
    pen.fillStyle = "#fff";
    pen.font = `600 32px ${font}`;
    pen.fillText(scene.project, 160, 77);
    pen.font = "32px ui-monospace, Consolas, monospace";
    pen.textAlign = "right";
    pen.fillStyle = "#babcd9";
    pen.fillText(scene.file, 1230, 77);
    pen.textAlign = "left";
    pen.fillStyle = "rgba(255,255,255,0.12)";
    pen.fillRect(50, 104, 1180, 2);
    const colors = ["#57f287", "#9aa5ff", "#38bdf8"];
    scene.code.forEach((line, row) => {
      let x = 50;
      const y = 190 + row * 62;
      // Strings, keywords and calls in the colours that the hero's own screen has.
      for (const [word, string, keyword, call] of line.matchAll(/('[^']*')|\b(export|class|async|await|const|return|string)\b|([A-Za-z_]\w*(?=\())|[^A-Za-z_']+|\w+/g)) {
        pen.fillStyle = string ? colors[0] : keyword ? colors[1] : call ? colors[2] : "#e2e8f0";
        pen.fillText(word, x, y);
        x += pen.measureText(word).width;
      }
    });
    pen.fillStyle = "#1b1f30";
    pen.beginPath();
    pen.roundRect(50, 676, 1180, 76, 18);
    pen.fill();
    pen.fillStyle = "#57f287";
    pen.fillText(`✓ ${scene.status.en}`, 80, 725);
  });
}

function legendPicture(font: string) {
  const rows = [
    ["esc", ...Array.from({ length: 12 }, (_, key) => `F${key + 1}`), ""],
    ["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", "⌫"],
    ["tab", ..."QWERTYUIOP[]"],
    ["caps", ..."ASDFGHJKL;'", "enter"],
    ["shift", ..."ZXCVBNM,./", "shift"],
    ["fn", "ctrl", "alt", "", "", "", "alt", "◂", "▾", "▸"],
  ];
  const widths = [
    Array(14).fill(1),
    [...Array(13).fill(1), 1.05],
    [1.5, ...Array(12).fill(1), 0.55],
    [1.8, ...Array(11).fill(1), 1.25],
    [2.3, ...Array(10).fill(1), 1.75],
    [1, 1, 1, 1.25, 5, 1.25, 1, 1, 1, 0.55],
  ];
  return paint(2048, 754, (pen) => {
    const unit = 2048 / 14.05;
    pen.fillStyle = "rgba(255,255,255,0.8)";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    rows.forEach((row, line) => {
      const total = widths[line].reduce((sum, size) => sum + size, 0);
      let left = 0;
      // The picture's middle lies 0.66 behind the hinge, the rows where shapes.ts puts them.
      const z = line === 0 ? 0.262 : 0.306 + (line - 0.5) * 0.1742;
      row.forEach((word, key) => {
        const wide = ((widths[line][key] ?? 1) / total) * 14.05;
        pen.font = `${word.length > 1 ? 500 : 600} ${line === 0 ? 24 : word.length > 1 ? 30 : 50}px ${font}`;
        pen.fillText(word, (left + wide / 2) * unit, ((z - 0.66) / 0.9 + 0.5) * 754);
        left += wide;
      });
    });
  });
}

const metal = (color: number, roughness: number, more: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 1, ...more });
const matte = (color: number, roughness: number, more: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...more });
const bumpy = (normalMap: THREE.Texture, strength: number) => ({ normalMap, normalScale: new THREE.Vector2(strength, strength) });

export function makeMaterials(font: string) {
  const cloth = relief(256, weave(20), 2.6);
  const web = relief(128, (x, y) => (0.5 + 0.5 * Math.cos(y * Math.PI * 16)) * 0.7 + weave(16)(x, y) * 0.3, 2.2);
  const cord = relief(128, sleeve, 2.4);
  const braid = relief(128, sleeve, 2.8);
  const [fine, coarse, folds] = [grain(64, 5), grain(26, 21), grain(9, 33)];
  const skin = relief(256, (x, y) => {
    const cell = Math.abs(coarse(x, y) - 0.5) * 2;
    return Math.min(1, cell * 2.2) * 0.45 + fine(x, y) * 0.2 + folds(x, y) * 0.35;
  }, 1.6);
  const dust = relief(128, (x, y) => fine(x, y), 1);
  const net = relief(128, (x, y) => 1 - Math.max(0, Math.cos(x * Math.PI * 16) * Math.cos(y * Math.PI * 16)), 1.8);
  // Diagonal ridges that wander, like the cover of an outdoor drive.
  const ridge = relief(512, (x, y) => 0.5 + 0.5 * Math.sin((x * 11 + y * 9 + (coarse(x * 0.5, y * 0.5) - 0.5) * 0.9) * Math.PI * 2), 5);

  const heather = cloth.shade(120, 255);
  const materials: Record<string, THREE.Material> = {
    cloth: matte(0x5b5c62, 0.92, { map: tiled(heather, 2.6), ...bumpy(tiled(cloth.normal, 2.6), 0.85) }),
    webbing: matte(0x34353a, 0.82, bumpy(tiled(web.normal, 4, 4), 0.7)),
    mesh: matte(0x34353a, 0.95, bumpy(tiled(net.normal, 5), 0.9)),
    cord: matte(0xf26411, 0.72, { map: tiled(cord.shade(150, 255), 5.5), ...bumpy(tiled(cord.normal, 5.5), 0.8) }),
    braid: matte(0x55565d, 0.78, { map: tiled(braid.shade(60, 255), 5.8), ...bumpy(tiled(braid.normal, 5.8), 1) }),
    thread: matte(0x5a5b61, 0.8),
    leather: matte(0x2a2a2e, 0.5, bumpy(tiled(skin.normal, 1.7), 0.45)),
    soft: matte(0x303136, 0.55, bumpy(tiled(dust.normal, 4), 0.25)),
    rubber: matte(0x2c2d31, 0.74, bumpy(tiled(skin.normal.clone(), 3), 0.55)),
    plastic: matte(0x1f2023, 0.4),
    hollow: matte(0x050506, 0.7),
    well: matte(0x0c0d0f, 0.6),
    keyBlack: matte(0x17181b, 0.5),
    cream: matte(0xe9dcc4, 0.58, bumpy(tiled(dust.normal.clone(), 5), 0.2)),
    charcoal: matte(0x3b3d43, 0.58, bumpy(tiled(dust.normal.clone(), 5), 0.2)),
    orange: matte(0xf0701a, 0.52),
    blue: matte(0x1c55d8, 0.4),
    light: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    aluminium: metal(0x9a9ca3, 0.36, bumpy(tiled(dust.normal.clone(), 6), 0.16)),
    brushed: metal(0xa9a7a4, 0.3),
    steel: metal(0xd3d5da, 0.2),
    gunmetal: metal(0x5b5d63, 0.32),
    glass: matte(0x050507, 0.07),
    lens: matte(0x10162c, 0.1),
    ridges: matte(0x34353a, 0.55, { map: ridge.shade(110, 255), ...bumpy(ridge.normal, 0.9) }),
    screen: matte(0x000000, 0.09, { emissive: 0xffffff, emissiveMap: screenPicture(font) }),
    legends: new THREE.MeshBasicMaterial({ map: legendPicture(font), transparent: true, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -2 }),
    speaker: matte(0x0a0a0c, 0.8, {
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      map: paint(36, 384, (pen) => {
        for (let x = 0; x < 5; x += 1) {
          for (let y = 0; y < 54; y += 1) {
            pen.beginPath();
            pen.arc(4 + x * 7, 4 + y * 7, 1.7, 0, Math.PI * 2);
            pen.fill();
          }
        }
      }),
    }),
  };
  Object.values(materials).forEach((material) => {
    if (material instanceof THREE.MeshStandardMaterial) shadeCreases(material);
  });
  return materials;
}

/**
 * Lets the baked `shade` of every point (scripts/bake-shade.mjs) darken the light that comes from all around, the way
 * three.js does it with an ambient occlusion picture. Black things need it most: only their creases tell their shape.
 */
function shadeCreases(material: THREE.MeshStandardMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float shade;\nvarying float vShade;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvShade = shade;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vShade;")
      .replace(
        "#include <aomap_fragment>",
        `reflectedLight.indirectDiffuse *= vShade;
         reflectedLight.indirectSpecular *= mix( 0.25, 1.0, vShade ) * vShade;
         reflectedLight.directDiffuse *= mix( 0.55, 1.0, vShade );`,
      );
  };
}

/** Dark things on a dark page would sink into it, so there they are made of a lighter cloth, rubber and plastic. */
const ON_DARK: Record<string, number> = {
  cloth: 0xb7bac6,
  webbing: 0x6d7188,
  mesh: 0x7a7e95,
  braid: 0xa7abc0,
  leather: 0x62667c,
  soft: 0x6a6e84,
  rubber: 0x62667b,
  ridges: 0x7c8097,
  plastic: 0x45485a,
  charcoal: 0x62667c,
};

export function tint(materials: Record<string, THREE.Material>, dark: boolean) {
  Object.entries(ON_DARK).forEach(([name, color]) => {
    const material = materials[name] as THREE.MeshStandardMaterial;
    material.userData.color ??= material.color.getHex();
    material.color.setHex(dark ? color : material.userData.color);
  });
}

/**
 * The light of a photo studio that stands in the page: one large soft box above, two narrow ones at the sides that draw
 * the edges, and all around the colours of the page itself, teal on the left, violet and pink on the right.
 */
export function makeStudio(dark: boolean) {
  const studio = new THREE.Scene();
  const panel = (width: number, height: number, strength: number, at: [number, number, number], color: number) => {
    const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), glow);
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
  };
  const room = new THREE.MeshBasicMaterial({ color: new THREE.Color(dark ? 0x7479a4 : 0xe6e8f6).multiplyScalar(dark ? 0.85 : 0.62), side: THREE.BackSide });
  studio.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), room));
  panel(14, 9, 7.5, [-5, 15, 6], 0xffffff);
  panel(16, 10, dark ? 2 : 2.4, [5, 5, 18], dark ? 0xe4e6ff : 0xffffff);
  panel(4, 18, dark ? 15 : 7, [-16, 3, dark ? -5 : 1], dark ? 0x9be8ee : 0xdff6f6);
  panel(4, 18, dark ? 15 : 8, [16, 3, dark ? -6 : -3], dark ? 0xd9b3ff : 0xf6e6fb);
  panel(30, 30, dark ? 0.7 : 0.55, [0, -14, 0], dark ? 0x8b74b4 : 0xefe4fa);
  return studio;
}
