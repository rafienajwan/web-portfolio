import * as THREE from "three";
import { DESK, DISTANCE } from "@/data/desk";
import { makeDesk, VIEW_HEIGHT } from "./deskModels";
import { follow } from "./frames";
import { LAPTOP } from "./shapes";

/** More pixels than this cost frames and show no difference. */
const MOST_PIXELS = 4_500_000;
/** The laptop has landed when the hero has come up this far. */
export const LANDS_AT = 0.9;
/** By this share of the landing the others have been thrown out of the window. */
export const GONE_AT = 0.62;

type Turn = [number, number, number];

/** Where the hero shows its laptop: its middle, in pixels from the top left of the hero, and its width. */
export interface Slot {
  x: number;
  y: number;
  width: number;
}

/** One frame. */
interface Moment {
  /** How far the hero has come up into the picture, from 0 to 1 and on. */
  rise: number;
  /** The laptop's way into the hero, a little ahead of it. */
  landing: number;
  /** The same way for the others, more softly: they are thrown and do not stick to the scroll. From 0 to 1, out of sight at 1. */
  thrown: number;
  /** How far the lid should be shut, from 0 to 1. */
  shut: number;
  /** A clock in milliseconds, and how strongly the objects drift up and down by it, from 0 to 1. */
  time: number;
  drift: number;
  /** Where the pointer is, from -1 to 1. */
  look: { x: number; y: number };
}

const { lerp, smoothstep } = THREE.MathUtils;
const quaternion = (turn: Turn) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn));
/** How the laptop stands in the hero, and how much further it leans to show its lid when it is shut. */
const IN_HERO: Turn = [0.2, -0.17, 0];
const LEAN = 0.32;
/** From this share of the landing on the page's own code fades in on the screen. */
export const SCREEN_FROM = 0.84;
/** In front of the page, so that its lid does not reach into it. */
const HERO_Z = 1.3;
/** Its lid follows the scroll slowly, so it closes calmly however fast the page moves. */
const LID_MS = 260;
const LID_OPENS_MS = 130;

export async function createOpening(canvas: HTMLCanvasElement, touch: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  const font = getComputedStyle(document.documentElement).getPropertyValue("--font-heading") || "sans-serif";
  const desk = await makeDesk(renderer, font, touch);
  const { scene, names, models, lid, materials } = desk;

  // The page behind the objects: nothing but the shadows that fall on it, so they belong to it.
  const page = new THREE.Mesh(new THREE.PlaneGeometry(60, 24), new THREE.ShadowMaterial({ color: 0x0a0c26 }));
  page.receiveShadow = true;
  scene.add(page);
  let shadow = 0;
  const light = () => {
    const dark = document.documentElement.dataset.theme === "dark";
    desk.light(dark);
    shadow = dark ? 0.45 : 0.16;
  };
  light();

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

  const facing = new THREE.Quaternion();
  /** An object looks the same wherever it stands in the window, just like its picture. The camera sees it so only in the middle. */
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
  let lidAt = -1;
  /** Returns true while the lid is still on its way. */
  const draw = ({ rise, landing, thrown, shut, time, drift, look }: Moment, slot: Slot, elapsed: number) => {
    const unit = VIEW_HEIGHT / height;
    const tall = width / height < 0.8;
    const small = tall ? 1 : Math.min(1, halfWidth / 8);
    const fly = smoothstep(landing, 0, 1);
    page.position.z = lerp(-1.9, -0.35, fly);
    // Shadows fade while things fly, or they would arrive before the things do. In the hero they fall on words too, so
    // they stay fainter there.
    page.material.opacity = shadow * Math.max(1 - 0.85 * smoothstep(thrown, 0, 0.3), 0.6 * smoothstep(landing, GONE_AT, 1));

    names.forEach((name, order) => {
      const model = models[name];
      const { at, size } = DESK[name][tall ? "tall" : "wide"];
      model.visible = name === "laptop" || thrown < 1;
      if (!model.visible) return;

      // Near things move more with the pointer than far ones.
      const near = 0.6 + (order % 3) * 0.45;
      const wave = time / 1000 + order * 1.9;
      const x = at[0] * halfWidth + look.x * near * 0.4;
      const y = at[1] + look.y * near * 0.26 + Math.sin(wave * 1.1) * 0.11 * drift;
      const [tilt, spin, roll] = DESK[name].turn;
      const turn = quaternion([tilt - look.y * 0.12, spin + look.x * 0.2, roll + Math.sin(wave * 0.8) * 0.03 * drift]);
      model.position.set(x, y, at[2]);
      model.quaternion.copy(faceCamera(x, y, turn));
      model.scale.setScalar(size * small);

      if (name !== "laptop") {
        // Thrown out to its side, turning a little, and gone before the words appear. Those in the middle leave to the
        // left, because the laptop is on the right.
        const out = thrown ** 1.5;
        const side = at[0] < 0.2 ? -1 : 1;
        model.position.x += side * out * (halfWidth * (1 - side * at[0]) + 4);
        model.position.y += out * ((order % 3) - 1) * 0.6;
        model.rotateZ(-side * out * 0.6);
        return;
      }
      const close = 1 - HERO_Z / DISTANCE;
      // The hero begins one window down and has come up by `rise`.
      const [slotX, slotY] = [(slot.x - width / 2) * unit, VIEW_HEIGHT * (rise - 0.5) - slot.y * unit];
      if (lidAt < 0) lidAt = shut;
      lidAt = Math.abs(lidAt - shut) < 0.002 ? shut : follow(lidAt, shut, elapsed, shut < lidAt ? LID_OPENS_MS : LID_MS);
      lid.rotation.x = (lidAt * Math.PI) / 2;
      lid.position.y = 0.03 * lidAt - DESK.laptop.middle[1];
      model.position.x = lerp(model.position.x, slotX * close, fly);
      model.position.y = lerp(model.position.y, slotY * close, Math.min(1, rise / LANDS_AT));
      model.position.z = lerp(model.position.z, HERO_Z, fly) + 0.8 * Math.sin(Math.PI * fly);
      model.scale.setScalar(lerp(model.scale.x, ((slot.width * unit) / LAPTOP.width) * 0.86 * close, fly));
      model.quaternion.slerp(faceCamera(slotX, slotY, quaternion([IN_HERO[0] + LEAN * lidAt, IN_HERO[1], IN_HERO[2]])), fly);
      // The picture on the screen gives way to the page's own code, which Opening.tsx fades in by the same measure.
      (materials.screen as THREE.MeshStandardMaterial).emissiveIntensity = 1 - smoothstep(landing, SCREEN_FROM, 1);
    });
    renderer.render(scene, camera);

    // A device that cannot keep up gets fewer pixels, never fewer frames.
    slow = elapsed > 24 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 20 && quality > 1.25) {
      quality = Math.max(1.25, quality * 0.8);
      slow = 0;
      resize(width, height);
      // A new size empties the canvas, so without this the objects would be gone for a frame.
      renderer.render(scene, camera);
    }
    return lidAt !== shut;
  };

  /** Hands everything to the graphics card before the first scroll, so nothing stalls on the way. */
  const prepare = async () => {
    await renderer.compileAsync(scene, camera);
    names.forEach((name) => models[name].traverse((node) => (node.frustumCulled = false)));
    renderer.render(scene, camera);
    names.forEach((name) => models[name].traverse((node) => (node.frustumCulled = true)));
  };

  return { resize, light, draw, onScreen, prepare, dispose: desk.dispose };
}
