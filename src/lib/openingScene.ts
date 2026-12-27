import * as THREE from "three";
import { makeMaterials, makeStudio, tint } from "./materials";
import { follow } from "./frames";
import { LAPTOP, SHAPES, type ObjectName, type Part } from "./shapes";

/** The window is always this many units high, so one layout fits every screen. */
const VIEW_HEIGHT = 10;
const DISTANCE = 20;
/** More pixels than this cost frames and show no difference. */
const MOST_PIXELS = 4_500_000;
/** The laptop has landed when the hero has come up this far. */
export const LANDS_AT = 0.9;

type Turn = [number, number, number];

/** Where the hero shows its laptop: its middle, in pixels from the top left of the hero, and its width. */
export interface Slot {
  x: number;
  y: number;
  width: number;
}

/** Where an object floats in the opening. */
interface Rest {
  /** Across from -1 to 1, then units up from the middle, then units towards the visitor. */
  at: [number, number, number];
  turn: Turn;
  size: number;
}

/** A place on the page where an object lies. */
interface Home {
  /** The section it belongs to, and how far down in it, from 0 to 1. */
  section: string;
  down: number;
  /** How wide it looks at most, in pixels. */
  width: number;
  turn: Turn;
  /** On wide windows: -1 for the left edge of the column, 1 for the right. On narrow ones: pixels from the left. */
  side?: number;
  left?: number;
}

/**
 * Untidy, but in balance. Every object has its own angle and size, and both halves of the window weigh the same: the two
 * heavy ones, backpack and laptop, stand on either side, and the small ones make up the difference. Weight is the area an
 * object covers. The halves differ by less than 5 in 100, from 390px phones to 16:9. None is cut off.
 *
 * On the way in all but the laptop are thrown out to the left and the right. On the page they wait for the visitor:
 * right, left, right, left, one after the other at even distances. They lie behind the page and in its
 * free places, so they neither cover anything nor disappear. Each one has one or two places, far apart.
 */
interface Place {
  wide: Rest;
  tall: Rest;
  beside?: Home[];
  between?: Home[];
  /** The middle of the model, which it turns around. */
  middle: [number, number, number];
}

const PLACES: Record<ObjectName, Place> = {
  laptop: {
    wide: { at: [0.51, 1.5, 1], turn: [0.36, -0.36, 0.06], size: 1.5 },
    tall: { at: [0.2, -0.45, 1], turn: [0.36, -0.3, 0.05], size: 0.84 },
    middle: [0, 0.8, 0],
  },
  backpack: {
    wide: { at: [-0.615, 0.85, 0], turn: [0.12, 0.55, 0.16], size: 0.84 },
    tall: { at: [-0.42, 2.2, 0], turn: [0.12, 0.55, 0.16], size: 0.42 },
    beside: [
      { section: "experience", down: 0.58, side: -1, width: 185, turn: [0.1, 0.5, 0.16] },
    ],
    middle: [0, 2.4, 0],
  },
  headphones: {
    wide: { at: [-0.095, 1.75, 0.4], turn: [0.2, 0.55, 0.24], size: 1.1 },
    tall: { at: [0.46, 2.75, 0], turn: [0.2, -0.6, -0.26], size: 0.72 },
    beside: [
      { section: "projects", down: 0.9, side: -1, width: 165, turn: [0.16, 0.6, 0.3] },
    ],
    between: [
      { section: "projects", down: 0.955, left: 56, width: 74, turn: [0.16, 0.55, 0.34] },
    ],
    middle: [0, -0.12, 0],
  },
  cable: {
    wide: { at: [0.79, -2.3, 0], turn: [0.7, -0.3, 0.6], size: 1.06 },
    tall: { at: [0.42, 1.2, 0], turn: [0.7, 0.3, -0.4], size: 0.6 },
    beside: [
      { section: "hero", down: 0.18, side: 1, width: 140, turn: [0.7, -0.3, 0.4] },
      { section: "badges", down: 0.55, side: -1, width: 140, turn: [0.7, 0.4, -0.5] },
    ],
    between: [
      { section: "badges", down: -0.02, left: 330, width: 70, turn: [0.6, -0.3, 0.4] },
    ],
    middle: [0, 0, 0.3],
  },
  keyboard: {
    wide: { at: [-0.33, -2.3, 1], turn: [0.9, 0.2, -0.26], size: 1.06 },
    tall: { at: [-0.4, -2.55, 0.8], turn: [0.9, 0.2, -0.14], size: 0.62 },
    beside: [
      { section: "experience", down: 0.9, side: 1, width: 150, turn: [1, -0.3, 1.05] },
    ],
    middle: [0, -0.1, 0],
  },
  mouse: {
    wide: { at: [0.12, -1.25, 1], turn: [0.8, 0.55, -0.5], size: 1.35 },
    tall: { at: [-0.68, 0.35, 0.8], turn: [0.8, 0.55, -0.4], size: 0.66 },
    beside: [
      { section: "hero", down: 0.86, side: -1, width: 92, turn: [0.85, 0.55, 0.4] },
      { section: "about", down: 0.3, side: 1, width: 100, turn: [0.85, 0.55, -0.4] },
    ],
    between: [
      { section: "hero", down: 0.42, left: 342, width: 56, turn: [0.8, 0.5, -0.4] },
    ],
    middle: [0, 0.22, 0],
  },
  hub: {
    wide: { at: [0.4, -3, 1], turn: [0.6, 0.4, -0.32], size: 1.08 },
    tall: { at: [0.5, -2.6, 0.8], turn: [0.6, 0.4, -0.2], size: 0.54 },
    beside: [
      { section: "experience", down: 0.28, side: 1, width: 175, turn: [0.6, -0.4, 0.4] },
    ],
    between: [
      { section: "about", down: 0, left: 76, width: 104, turn: [0.55, 0.4, 0.22] },
    ],
    middle: [0.25, 0, 0.2],
  },
  drive: {
    wide: { at: [-0.79, -3, 0.2], turn: [-0.2, 0.5, 0.36], size: 1 },
    tall: { at: [0.02, -3.5, 0], turn: [-0.2, 0.45, 0.24], size: 0.48 },
    beside: [
      { section: "projects", down: 0.42, side: 1, width: 160, turn: [-0.15, -0.5, -0.3] },
      { section: "about", down: 0.85, side: -1, width: 160, turn: [-0.15, 0.5, 0.3] },
    ],
    between: [
      { section: "hero", down: 0.6, left: 342, width: 74, turn: [-0.1, -0.4, 0.26] },
    ],
    middle: [0.2, 0, 0],
  },
};

/** The column of the page, and the least margin beside it that leaves room for the objects. */
const COLUMN = 1180;
const MARGIN = 75;
/** The objects on the page lie a little in front of it. */
const PAGE_Z = 0.7;
/** By this share of the landing the others have been thrown out of the window. */
const GONE_AT = 0.62;

/** From nothing to full size, a little too far and back, once. */
const spring = (t: number) => {
  const back = Math.min(1, Math.max(0, t)) - 1;
  return Math.max(0.001, 1 + 2.4 * back ** 3 + 1.4 * back ** 2);
};

/** One frame. */
interface Moment {
  /** The way through the opening, from 0 to 1. */
  progress: number;
  /** How far the hero has come up, from 0 to 1 and on. */
  rise: number;
  /** The laptop's way into the hero, a little ahead of it. */
  landing: number;
  /** In pixels. */
  scroll: number;
  /** The objects' arrival, from 0 to 1. */
  entered: number;
  /** A clock in milliseconds, and how strongly the objects drift up and down by it, from 0 to 1. */
  time: number;
  drift: number;
  /** Where the pointer is, from -1 to 1. */
  look: { x: number; y: number };
}

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const quaternion = (turn: Turn) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn));
/** How the laptop stands in the hero, and how much further it leans to show its lid when it is shut. */
const IN_HERO: Turn = [0.2, -0.17, 0];
const LEAN = 0.32;
/** In front of the page, so that its lid does not reach into it. */
const HERO_Z = 1.3;
/** Its lid follows the scroll slowly, so it closes calmly however fast the page moves. */
const LID_MS = 260;

/** The shade of every point, baked by `npm run bake`. Without the file everything is evenly lit. */
async function loadShade() {
  const answer = await fetch("/assets/models/shade.bin");
  return answer.ok ? new Uint8Array(await answer.arrayBuffer()) : null;
}

export async function createOpening(canvas: HTMLCanvasElement, touch: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  // Asking for shader errors makes the browser wait for every shader, one after the other.
  renderer.debug.checkShaderErrors = false;

  const font = getComputedStyle(document.documentElement).getPropertyValue("--font-heading") || "sans-serif";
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
  // The page behind the objects: nothing but the shadows that fall on it, so they belong to it.
  const page = new THREE.Mesh(new THREE.PlaneGeometry(60, 24), new THREE.ShadowMaterial({ color: 0x0a0c26 }));
  page.receiveShadow = true;
  scene.add(sun, page);

  const materials = makeMaterials(font);
  let shadow = 0;
  /** The light and the colours of the theme. */
  const light = () => {
    const dark = document.documentElement.dataset.theme === "dark";
    const studio = new THREE.PMREMGenerator(renderer);
    scene.environment?.dispose();
    scene.environment = studio.fromScene(makeStudio(dark), 0.015).texture;
    studio.dispose();
    shadow = dark ? 0.45 : 0.16;
    tint(materials, dark);
  };
  light();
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

  const names = Object.keys(SHAPES) as ObjectName[];
  const models = {} as Record<ObjectName, THREE.Group>;
  let lid = new THREE.Group();
  for (const name of names) {
    const pieces = SHAPES[name]().map(dress);
    if (name === "laptop") [, lid] = pieces;
    const { middle } = PLACES[name];
    pieces.forEach((piece) => piece.position.set(-middle[0], -middle[1], -middle[2]));
    models[name] = new THREE.Group().add(...pieces);
    scene.add(models[name]);
    // One object at a time, so a slow phone still answers in between.
    await new Promise((resolve) => setTimeout(resolve));
  }

  const camera = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(2 * Math.atan(VIEW_HEIGHT / 2 / DISTANCE)), 1, 1, 60);
  camera.position.z = DISTANCE;

  let [width, height, halfWidth] = [1, 1, 1];
  let quality = Math.min(window.devicePixelRatio, touch ? 1.75 : 2);
  const resize = (nextWidth: number, nextHeight: number) => {
    [width, height] = [nextWidth, nextHeight];
    halfWidth = (VIEW_HEIGHT / 2) * (width / height);
    renderer.setPixelRatio(Math.min(quality, Math.sqrt(MOST_PIXELS / (width * height))));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  /** How wide and high a model looks at size 1 when it is turned like this. */
  const lookOf = (name: ObjectName, turn: THREE.Quaternion) => {
    const [box, point] = [new THREE.Box3(), new THREE.Vector3()];
    models[name].children.forEach((piece) =>
      piece.children.forEach((part) => {
        const { position } = (part as THREE.Mesh).geometry.attributes;
        for (let at = 0; at < position.count; at += 5) {
          box.expandByPoint(point.fromBufferAttribute(position as THREE.BufferAttribute, at).add(piece.position).applyQuaternion(turn));
        }
      }),
    );
    return { size: box.getSize(new THREE.Vector3()), middle: box.getCenter(new THREE.Vector3()) };
  };

  interface Spot {
    x: number;
    y: number;
    size: number;
    turn: Turn;
  }
  const homes: Partial<Record<ObjectName, Spot[]>> = {};
  /** Finds the places on the page. `placeOf` gives the top and the height of a section, in pixels. */
  const settleIn = (placeOf: (section: string) => { top: number; height: number }) => {
    const margin = (width - COLUMN) / 2;
    names.forEach((name) => {
      homes[name] = ((margin >= MARGIN ? PLACES[name].beside : PLACES[name].between) ?? []).flatMap((home) => {
        // Beside its words the hero has room only on phones. From tablets on the laptop stands there.
        if (!home.side && home.section === "hero" && width > 640) return [];
        // In a narrow margin only a tip of it slips under the panel. The window never cuts it off.
        const wide = home.side ? Math.min(home.width * clamp(margin / 200, 1, 1.35), margin * 1.08) : home.width;
        const x = home.side
          ? home.side * Math.min((COLUMN + margin) / 2, width / 2 - wide / 2 - 8)
          : (home.left ?? 0) * (width / 390) - width / 2;
        const { top, height: long } = placeOf(home.section);
        const look = lookOf(name, quaternion(home.turn));
        const size = wide / look.size.x;
        return { x: x - look.middle.x * size, y: top + home.down * long + look.middle.y * size, size, turn: home.turn };
      });
    });
  };

  const facing = new THREE.Quaternion();
  /** The laptop looks the same wherever it stands in the window. The camera shows things so only in the middle. */
  const faceCamera = (x: number, y: number, turn: THREE.Quaternion) =>
    facing.setFromEuler(new THREE.Euler(Math.atan(y / DISTANCE), -Math.atan(x / DISTANCE), 0)).multiply(turn);

  /**
   * Lays the page's own element, `wide` pixels wide, exactly on the screen of the laptop. Null while the screen cannot be
   * seen.
   */
  const onScreen = (wide: number) => {
    const { width: across, height: high, up } = LAPTOP.screen;
    const pixel = across / wide;
    lid.updateWorldMatrix(true, false);
    const looks = new THREE.Vector3(0, 0, 1).transformDirection(lid.matrixWorld);
    const place = new THREE.Vector3(0, up, 0).applyMatrix4(lid.matrixWorld);
    if (looks.dot(camera.position.clone().sub(place).normalize()) < 0.03) return null;
    const matrix = new THREE.Matrix4()
      .set(width / 2, 0, 0, width / 2, 0, -height / 2, 0, height / 2, 0, 0, 0, 0, 0, 0, 0, 1)
      .multiply(camera.projectionMatrix)
      .multiply(camera.matrixWorldInverse)
      .multiply(lid.matrixWorld)
      .multiply(new THREE.Matrix4().set(pixel, 0, 0, -across / 2, 0, -pixel, 0, up + high / 2, 0, 0, 0, 0.002, 0, 0, 0, 1));
    matrix.elements[10] = 1;
    return `matrix3d(${matrix.elements.map((value) => value.toFixed(7)).join()})`;
  };

  let slow = 0;
  let empty = false;
  let shut = 0;
  /** Which of its places each object is at. */
  const at = Object.fromEntries(names.map((name) => [name, 0])) as Record<ObjectName, number>;
  /** Says whether something is on its way by itself, and whether anything can be seen. */
  const draw = ({ progress, rise, landing, scroll, entered, time, drift, look }: Moment, slot: Slot, elapsed: number) => {
    const unit = VIEW_HEIGHT / height;
    const tall = width / height < 0.8;
    const small = tall ? 1 : Math.min(1, halfWidth / 8);
    const fly = smoothstep(landing, 0, 1);
    // The small objects on the page lie close to it, so their shadows do too.
    page.position.z = lerp(-1.9, -0.35, fly);
    // There it falls on words too, so it is fainter.
    page.material.opacity = shadow * lerp(1, 0.6, fly);
    let inView = landing < 1;
    let moving = false;

    names.forEach((name, order) => {
      const model = models[name];
      const rest = tall ? PLACES[name].tall : PLACES[name].wide;
      const wave = time / 1000 + order * 1.9;
      const arrived = clamp(entered * 1.8 - order * 0.1, 0, 1);
      model.visible = arrived > 0;

      // Near things move more than far ones, with the pointer as with the scroll.
      const near = 0.6 + (order % 3) * 0.45;
      const swing = (order % 2 ? 1 : -1) * (progress * 0.14 + (1 - arrived) * 0.9);
      const [tilt, spin, roll] = rest.turn;
      model.position.set(
        rest.at[0] * halfWidth + look.x * near * 0.4,
        rest.at[1] + look.y * near * 0.26 + (name === "laptop" ? 0 : progress * near * 0.25) + Math.sin(wave * 1.1) * 0.11 * drift,
        rest.at[2],
      );
      model.quaternion.copy(quaternion([tilt - look.y * 0.12, spin + look.x * 0.2 + swing, roll + swing * 0.3 + Math.sin(wave * 0.8) * 0.03 * drift]));
      model.scale.setScalar(rest.size * small * spring(arrived));

      if (name === "laptop") {
        // The hero begins one window down and has come up by `rise`.
        const near = 1 - HERO_Z / DISTANCE;
        const [x, y] = [(slot.x - width / 2) * unit, VIEW_HEIGHT * (rise - 0.5) - slot.y * unit];
        // It shuts on its way out of the window at the top.
        const down = 0.5 - y / VIEW_HEIGHT;
        const target = landing < 1 ? 0 : 1 - smoothstep(down, 0.02, 0.34);
        shut = Math.abs(shut - target) < 0.002 ? target : follow(shut, target, elapsed, LID_MS);
        moving ||= shut !== target;
        lid.rotation.x = (shut * Math.PI) / 2;
        lid.position.y = 0.03 * shut - PLACES.laptop.middle[1];

        model.position.x = lerp(model.position.x, x * near, fly);
        model.position.y = lerp(model.position.y, y * near, Math.min(1, rise / LANDS_AT));
        model.position.z = lerp(model.position.z, HERO_Z, fly) + 0.8 * Math.sin(Math.PI * fly);
        model.scale.setScalar(lerp(model.scale.x, ((slot.width * unit) / LAPTOP.width) * 0.86 * near, fly));
        model.quaternion.slerp(faceCamera(x, y, quaternion([IN_HERO[0] + LEAN * shut, IN_HERO[1], IN_HERO[2]])), fly);
        // The picture on the screen goes out just before the landing. Then the page's own code types on it.
        (materials.screen as THREE.MeshStandardMaterial).emissiveIntensity = 1 - smoothstep(fly, 0.7, 0.98);
        const seen = landing < 1 || Math.abs(y) < VIEW_HEIGHT * 0.85;
        model.visible &&= seen;
        inView ||= seen;
        return;
      }
      const side = rest.at[0] < 0 ? -1 : 1;
      if (landing < GONE_AT) {
        // Thrown out to its side, turning over, and gone before the words appear.
        const out = (landing / GONE_AT) ** 1.5;
        model.position.x += side * out * (halfWidth + 4);
        model.position.y += out * ((order % 3) - 1) * 1.4;
        model.rotateZ(-side * out * 1.5);
        return;
      }
      // From here on it lies on the page and comes along with it, so it is there before the visitor is.
      const spots = homes[name] ?? [];
      const awayFrom = (spot: Spot) => (height / 2 + scroll - spot.y) / height;
      if (!spots[at[name]] || Math.abs(awayFrom(spots[at[name]])) > 0.75) {
        at[name] = spots.reduce((best, spot, next) => (Math.abs(awayFrom(spot)) < Math.abs(awayFrom(spots[best])) ? next : best), 0);
      }
      const spot = spots[at[name]];
      const away = spot ? awayFrom(spot) : 1;
      model.visible = Math.abs(away) < 0.75;
      if (!model.visible) return;
      inView = true;
      const close = 1 - PAGE_Z / DISTANCE;
      // Those beside the hero are in the window already. They slide in from the edge while the laptop lands.
      const aside = Math.sign(spot.x) * (1 - smoothstep(landing, GONE_AT, 1)) * 4;
      model.position.set(
        (spot.x * unit + aside) * close,
        (away * VIEW_HEIGHT + Math.sin(wave * 1.1) * 0.075 * drift) * close,
        PAGE_Z,
      );
      // It turns a little as it passes.
      const [lean, face, tip] = spot.turn;
      model.quaternion.copy(quaternion([lean, face + away * 0.25, tip + Math.sin(wave * 0.8) * 0.035 * drift]));
      model.scale.setScalar(spot.size * unit * close);
    });

    // With nothing in sight one empty picture is enough.
    if (!inView && empty) return { moving, inView };
    empty = !inView;
    renderer.render(scene, camera);

    // A device that cannot keep up gets fewer pixels, never fewer frames.
    slow = elapsed > 24 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 20 && quality > 1.25) {
      quality = Math.max(1.25, quality * 0.8);
      slow = 0;
      resize(width, height);
    }
    return { moving, inView };
  };

  /** Hands everything to the graphics card before the first scroll, so nothing stalls on the way. */
  const prepare = async () => {
    await renderer.compileAsync(scene, camera);
    names.forEach((name) => models[name].traverse((node) => (node.frustumCulled = false)));
    renderer.render(scene, camera);
    names.forEach((name) => models[name].traverse((node) => (node.frustumCulled = true)));
  };

  const dispose = () => {
    scene.traverse((node) => node instanceof THREE.Mesh && node.geometry.dispose());
    Object.values(materials).forEach((material) => {
      Object.values(material).forEach((value) => value instanceof THREE.Texture && value.dispose());
      material.dispose();
    });
    scene.environment?.dispose();
    renderer.dispose();
  };

  return { resize, settleIn, light, draw, onScreen, prepare, dispose };
}
