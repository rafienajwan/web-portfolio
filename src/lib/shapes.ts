import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * The shapes of everything on the desk, without a single picture or material, so scripts/bake-shade.mjs can load this file
 * too. One unit is about ten centimetres. After any change here run `npm run bake`: the shade in the creases is baked
 * for exactly these points.
 */

type Point = [number, number, number];
type Ring = THREE.Vector3[];
export interface Part {
  material: string;
  geometry: THREE.BufferGeometry;
}
export type ObjectName = "laptop" | "backpack" | "headphones" | "keyboard" | "mouse" | "hub" | "drive" | "cable";

const { lerp, smoothstep, clamp } = THREE.MathUtils;
const vector = ([x, y, z]: Point) => new THREE.Vector3(x, y, z);

/** Soft, repeatable unevenness from -1 to 1: nothing sewn or poured is perfectly straight. */
function noise(x: number, y: number, z: number) {
  const [ix, iy, iz] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const ease = (t: number) => t * t * (3 - 2 * t);
  const [fx, fy, fz] = [ease(x - ix), ease(y - iy), ease(z - iz)];
  const at = (a: number, b: number, c: number) => {
    let hash = Math.imul(ix + a, 374761393) ^ Math.imul(iy + b, 668265263) ^ Math.imul(iz + c, 1274126177);
    hash = Math.imul(hash ^ (hash >>> 13), 1103515245);
    return ((hash ^ (hash >>> 16)) >>> 0) / 2147483648 - 1;
  };
  const row = (b: number, c: number) => lerp(at(0, b, c), at(1, b, c), fx);
  return lerp(lerp(row(0, 0), row(1, 0), fy), lerp(row(0, 1), row(1, 1), fy), fz);
}

/**
 * Stretches a skin over a row of rings. Rings run counterclockwise when seen from the last one. The texture coordinates
 * are real lengths, so cloth has threads of one size everywhere.
 */
function loft(rings: Ring[], { closed = true, start = false, end = false } = {}) {
  const count = rings[0].length;
  const columns = closed ? count + 1 : count;
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  const [along, across, normal] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const pick = (ring: Ring, step: number) => (closed ? ring[(step + count) % count] : ring[clamp(step, 0, count - 1)]);

  let down = 0;
  rings.forEach((ring, row) => {
    const [above, below] = [rings[Math.max(0, row - 1)], rings[Math.min(rings.length - 1, row + 1)]];
    if (row) down += ring.reduce((sum, point, step) => sum + point.distanceTo(rings[row - 1][step]), 0) / count;
    let round = 0;
    for (let step = 0; step < columns; step += 1) {
      const point = pick(ring, step);
      if (step) round += point.distanceTo(pick(ring, step - 1));
      across.subVectors(pick(ring, step + 1), pick(ring, step - 1));
      along.subVectors(pick(below, step), pick(above, step));
      normal.crossVectors(across, along).normalize();
      positions.push(point.x, point.y, point.z);
      normals.push(normal.x, normal.y, normal.z);
      uvs.push(round, down);
      if (row && step) {
        const here = row * columns + step;
        index.push(here - columns - 1, here - columns, here, here - columns - 1, here, here - 1);
      }
    }
  });

  const cap = (ring: Ring, last: boolean) => {
    const middle = ring.reduce((sum, point) => sum.add(point), new THREE.Vector3()).divideScalar(count);
    normal.set(0, 0, 0);
    ring.forEach((point, step) => {
      across.subVectors(point, middle);
      normal.add(along.subVectors(pick(ring, step + 1), middle).cross(across).negate());
    });
    normal.normalize().multiplyScalar(last ? 1 : -1);
    const base = positions.length / 3;
    [middle, ...ring].forEach((point) => {
      positions.push(point.x, point.y, point.z);
      normals.push(normal.x, normal.y, normal.z);
      uvs.push(point.x + point.z, point.y);
    });
    for (let step = 0; step < count; step += 1) {
      const [one, two] = [base + 1 + step, base + 1 + ((step + 1) % count)];
      index.push(base, ...(last ? [one, two] : [two, one]));
    }
  };
  if (start) cap(rings[0], false);
  if (end) cap(rings[rings.length - 1], true);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  return geometry;
}

/** A rounded rectangle, counterclockwise from its bottom right corner. */
function outline(width: number, height: number, [top, bottom]: [number, number], inset = 0, corner = 6, side = 1) {
  const [x, y] = [Math.max(0.002, width / 2 - inset), Math.max(0.002, height / 2 - inset)];
  const points: [number, number][] = [];
  [
    [1, -1, bottom],
    [1, 1, top],
    [-1, 1, top],
    [-1, -1, bottom],
  ].forEach(([signX, signY, wanted], quarter) => {
    const radius = clamp(wanted - inset, 0.001, Math.min(x, y));
    for (let step = 0; step <= corner; step += 1) {
      const angle = ((quarter - 1 + step / corner) * Math.PI) / 2;
      points.push([signX * (x - radius) + Math.cos(angle) * radius, signY * (y - radius) + Math.sin(angle) * radius]);
    }
  });
  return points.flatMap((point, step) => {
    const next = points[(step + 1) % points.length];
    const straight = (step + 1) % (corner + 1) === 0 ? side : 1;
    return Array.from({ length: straight }, (_, part): [number, number] => [
      lerp(point[0], next[0], part / straight),
      lerp(point[1], next[1], part / straight),
    ]);
  });
}

type Profile = [inset: number, z: number][];
/** A rounded rectangle pulled forwards along `profile`, with both ends closed. */
function slab(
  width: number,
  height: number,
  radius: number | [number, number],
  profile: Profile,
  { corner = 6, side = 1, warp }: { corner?: number; side?: number; warp?: (point: THREE.Vector3) => void } = {},
) {
  const radii: [number, number] = typeof radius === "number" ? [radius, radius] : radius;
  const rings = profile.map(([inset, z]) =>
    outline(width, height, radii, inset, corner, side).map(([x, y]) => {
      const point = new THREE.Vector3(x, y, z);
      warp?.(point);
      return point;
    }),
  );
  return loft(rings, { start: true, end: true });
}

/** A block with rounded corners and softened edges, `depth` from back to front. */
function block(width: number, height: number, depth: number, radius: number, edge = 0.015, corner = 5) {
  const half = depth / 2;
  const soft = Math.min(edge, half);
  const turn = [0, 0.3, 0.62, 1].map((t) => (t * Math.PI) / 2);
  const back: Profile = turn.map((angle) => [soft * (1 - Math.sin(angle)), -half + soft * (1 - Math.cos(angle))]);
  const front: Profile = [...back].reverse().map(([inset, z]) => [inset, -z]);
  return slab(width, height, radius, [...back, ...front], { corner });
}

const curveThrough = (points: Point[], closed = false) => new THREE.CatmullRomCurve3(points.map(vector), closed, "centripetal");

/** A round cord, wire or seam. */
function tube(points: Point[] | THREE.Curve<THREE.Vector3>, radius: number | ((t: number) => number), steps = 32, round = 10, closed = false) {
  const curve = Array.isArray(points) ? curveThrough(points, closed) : points;
  const frames = curve.computeFrenetFrames(steps, closed);
  const rings = Array.from({ length: steps + 1 }, (_, row) => {
    const middle = curve.getPointAt(row / steps);
    const size = typeof radius === "number" ? radius : radius(row / steps);
    return Array.from({ length: round }, (_, step) => {
      const angle = (step / round) * Math.PI * 2;
      return middle
        .clone()
        .addScaledVector(frames.normals[row], Math.cos(angle) * size)
        .addScaledVector(frames.binormals[row], Math.sin(angle) * size);
    });
  });
  return loft(rings, { start: !closed, end: !closed });
}

/** A flat strap. `side` is the direction of its width, or with `flat` the one its broad face looks to. */
function strap(
  points: Point[],
  width: number,
  thick: number,
  side: Point,
  { steps = 28, corner = 3, size = () => 1, flat = false }: { steps?: number; corner?: number; size?: (t: number) => number; flat?: boolean } = {},
) {
  const curve = curveThrough(points);
  const shape = outline(1, 1, [0.5, 0.5], 0, corner).map(([x, y]) => [x, y]);
  const rings = Array.from({ length: steps + 1 }, (_, row) => {
    const t = row / steps;
    const [middle, forward] = [curve.getPointAt(t), curve.getTangentAt(t)];
    const wide = flat ? new THREE.Vector3().crossVectors(vector(side), forward) : vector(side);
    wide.addScaledVector(forward, -wide.dot(forward)).normalize();
    const up = new THREE.Vector3().crossVectors(forward, wide);
    const edge = (value: number, power: number) => Math.sign(value) * (Math.abs(value) * 2) ** power / 2;
    return shape.map(([x, y]) =>
      middle
        .clone()
        .addScaledVector(wide, edge(x, 0.35) * width * size(t))
        .addScaledVector(up, y * thick * size(t)),
    );
  });
  return loft(rings, { start: true, end: true });
}

/** Turned around the y axis. `oval` squeezes it, `rough` gives it folds. */
function turned(profile: [number, number][], round = 40, oval: [number, number] = [1, 1], shape?: (angle: number, radius: number, y: number) => number) {
  // From the bottom up the skin faces outwards.
  const rings = profile.map(([radius, y]) =>
    Array.from({ length: round }, (_, step) => {
      const angle = (step / round) * Math.PI * 2;
      const size = Math.max(0.0005, radius * (shape?.(angle, radius, y) ?? 1));
      return new THREE.Vector3(Math.sin(angle) * size * oval[0], y, Math.cos(angle) * size * oval[1]);
    }),
  );
  return loft(rings);
}

/** A flat picture that shows its whole texture. */
const picture = (width: number, height: number) => new THREE.PlaneGeometry(width, height);

/** Materials with a grain that runs straight, whatever the shape is: cut from a roll or a block, not wound around it. */
const CUT = new Set(["cloth", "rubber", "soft", "aluminium"]);
/** Lays the texture on from the side that each point faces. */
function cutStraight(geometry: THREE.BufferGeometry) {
  const { position, normal, uv } = geometry.attributes;
  for (let at = 0; at < position.count; at += 1) {
    const [x, y, z] = [Math.abs(normal.getX(at)), Math.abs(normal.getY(at)), Math.abs(normal.getZ(at))];
    if (z >= x && z >= y) uv.setXY(at, position.getX(at), position.getY(at));
    else if (x >= y) uv.setXY(at, position.getZ(at), position.getY(at));
    else uv.setXY(at, position.getX(at), position.getZ(at));
  }
}

/** Collects the pieces of one object and welds those of one material together. */
class Kit {
  private pieces = new Map<string, THREE.BufferGeometry[]>();

  add(material: string, geometry: THREE.BufferGeometry, at: Point = [0, 0, 0], turn: Point = [0, 0, 0], size: Point = [1, 1, 1]) {
    geometry.applyMatrix4(
      new THREE.Matrix4().compose(vector(at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), vector(size)),
    );
    this.pieces.set(material, [...(this.pieces.get(material) ?? []), geometry]);
    return this;
  }

  /** Puts another kit into this one. */
  join(kit: Kit, at: Point, turn: Point = [0, 0, 0], size = 1) {
    kit.pieces.forEach((geometries, material) => geometries.forEach((geometry) => this.add(material, geometry, at, turn, [size, size, size])));
    return this;
  }

  parts(): Part[] {
    return [...this.pieces].map(([material, geometries]) => {
      const geometry = mergeGeometries(geometries);
      if (CUT.has(material)) cutStraight(geometry);
      return { material, geometry };
    });
  }
}

const QUARTER = Math.PI / 2;
const each = <T>(count: number, make: (step: number) => T) => Array.from({ length: count }, (_, step) => make(step));

/** Lies along the z axis with the metal tip in front. */
function plug() {
  return new Kit()
    .add("aluminium", block(0.19, 0.105, 0.36, 0.05, 0.018, 8))
    .add("steel", block(0.098, 0.036, 0.16, 0.017, 0.004, 6), [0, 0, 0.24])
    .add("hollow", block(0.082, 0.02, 0.004, 0.009, 0.001, 5), [0, 0, 0.3205])
    .add("plastic", tube([[0, 0, -0.38], [0, 0, -0.27], [0, 0, -0.16]], (t) => lerp(0.032, 0.046, t), 8, 12));
}

/** A zip slider with an orange cord that hangs down. */
function puller(length: number) {
  const kit = new Kit()
    .add("gunmetal", block(0.12, 0.2, 0.075, 0.035, 0.02))
    .add("gunmetal", block(0.05, 0.13, 0.05, 0.02, 0.015), [0, 0.01, 0.05])
    .add("gunmetal", tube([[-0.04, -0.06, 0.05], [-0.045, -0.2, 0.06], [0, -0.25, 0.06], [0.045, -0.2, 0.06], [0.04, -0.06, 0.05]], 0.017, 20, 8));
  for (const side of [-1, 1]) {
    kit.add(
      "cord",
      tube([[0, -0.23, 0.085], [side * 0.034, -0.27, 0.07], [side * 0.036, -0.23 - length * 0.5, 0.06], [side * 0.022, -0.23 - length, 0.05]], 0.03, 20, 8),
    );
    kit.add("cord", tube([[side * 0.02, -0.27 - length, 0.05], [side * 0.03, -0.35 - length, 0.055], [side * 0.05, -0.42 - length, 0.05]], 0.028, 8, 8));
  }
  const knot = turned([[0, -0.07], [0.045, -0.062], [0.07, -0.03], [0.074, 0.005], [0.062, 0.04], [0, 0.065]], 18, [1, 0.85], (angle, _, y) => 1 + 0.07 * Math.sin(angle * 3 + y * 40));
  return kit.add("cord", knot, [0, -0.25 - length, 0.055]);
}

function backpack() {
  const kit = new Kit();
  const [width, height] = [3, 4.6];
  /** A packed bag: fuller below, slimmer above, and never quite flat. */
  const packed = (point: THREE.Vector3) => {
    const up = clamp(point.y / height + 0.5, 0, 1);
    point.z *= 1.06 - 0.24 * smoothstep(up, 0.3, 1);
    point.x *= 1.03 - 0.07 * smoothstep(up, 0.2, 1);
    const soft = 0.05 * noise(point.x * 0.9 + 7, point.y * 0.9, point.z * 0.9) + 0.02 * noise(point.x * 2.6, point.y * 2.2 + 3, point.z * 2.6);
    const flat = Math.hypot(point.x, point.y, point.z) || 1;
    point.addScaledVector(point.clone().divideScalar(flat), soft);
  };
  const smooth = (points: Profile, steps: number): Profile => {
    const curve = new THREE.CatmullRomCurve3(points.map(([inset, z]) => new THREE.Vector3(inset, z, 0)), false, "centripetal");
    return each(steps + 1, (step) => {
      const { x, y } = curve.getPointAt(step / steps);
      return [x, y];
    });
  };
  const middle: Point = [0, height / 2, 0];

  kit.add(
    "cloth",
    slab(width, height, [0.95, 0.46], smooth([[1.3, -0.82], [0.6, -0.86], [0.24, -0.82], [0.07, -0.7], [0, -0.45], [-0.03, 0], [0, 0.45], [0.05, 0.63], [0.15, 0.77], [0.32, 0.86], [0.7, 0.92], [1.35, 0.96]], 44), { corner: 14, side: 14, warp: packed }),
    middle,
  );

  // The long zip: from one side over the top to the other, with a seam on either side of it.
  const rim = (inset: number, z: number) =>
    outline(width, height, [0.95, 0.46], inset, 14, 14)
      .filter(([, y], step) => y > -0.9 && step > 10)
      .map(([x, y]) => {
        const point = new THREE.Vector3(x, y, z);
        packed(point);
        return point;
      });
  const zip = new THREE.CatmullRomCurve3(rim(0.045, 0.655));
  const outwards = (t: number) => {
    const point = zip.getPointAt(t);
    const round = new THREE.Vector3(point.x / (width / 2), Math.max(0, point.y - 1.1) / 1.2, 0).normalize();
    return round.multiplyScalar(0.72).add(new THREE.Vector3(0, 0, 0.7)).normalize();
  };
  const tape = loft(
    each(121, (step) => {
      const t = step / 120;
      const [point, out] = [zip.getPointAt(t), outwards(t)];
      const wide = new THREE.Vector3().crossVectors(zip.getTangentAt(t), out).normalize();
      return [
        [-0.1, 0],
        [0.1, 0],
        [0.09, 0.024],
        [0, 0.03],
        [-0.09, 0.024],
      ].map(([x, y]) => point.clone().addScaledVector(wide, x).addScaledVector(out, y));
    }),
  );
  kit.add("webbing", tape, middle);
  const teeth = Math.round(zip.getLength() / 0.055);
  for (let tooth = 1; tooth < teeth; tooth += 1) {
    const t = tooth / teeth;
    const [out, forward] = [outwards(t), zip.getTangentAt(t)];
    const wide = new THREE.Vector3().crossVectors(forward, out).normalize();
    const place = new THREE.Matrix4().makeBasis(wide, forward, new THREE.Vector3().crossVectors(wide, forward));
    place.setPosition(zip.getPointAt(t).addScaledVector(out, 0.024));
    kit.add("gunmetal", new THREE.BoxGeometry(0.066, 0.032, 0.026).applyMatrix4(place), middle);
  }
  for (const [inset, z] of [[-0.012, 0.52], [0.155, 0.785]]) {
    kit.add("webbing", tube(new THREE.CatmullRomCurve3(rim(inset, z)), 0.021, 120, 6), middle);
  }
  kit.join(puller(0.34), [0.42, 4.46, 0.66], [-0.32, 0, 0.05]);
  kit.join(puller(0.4), [0.72, 4.4, 0.66], [-0.32, 0, -0.06]);

  // The front pocket stands out from the bag, with its own zip and two rows of webbing.
  const [pocketAt, pocketHeight] = [1.62, 2.9];
  const lean = -0.03;
  kit.add(
    "cloth",
    slab(2.46, pocketHeight, [0.36, 0.3], smooth([[0.02, 0.7], [0, 0.98], [0.03, 1.09], [0.12, 1.165], [0.34, 1.205], [0.75, 1.225], [1.15, 1.23]], 24), {
      corner: 9,
      side: 12,
      warp: (point) => (point.z += 0.018 * noise(point.x * 1.8 + 2, point.y * 1.6, 4) + 0.008 * noise(point.x * 5, point.y * 4, 9)),
    }),
    [0, pocketAt, 0],
    [lean, 0, 0],
  );
  const edge = outline(2.46, pocketHeight, [0.36, 0.3], 0.02, 9, 4).map(([x, y]): Point => [x, y, 1.085]);
  kit.add("webbing", tube(edge, 0.024, 150, 6, true), [0, pocketAt, 0], [lean, 0, 0]);
  const zipAt = 2.52;
  kit.add("webbing", block(2.2, 0.17, 0.03, 0.02, 0.01), [0, zipAt, 1.215]);
  each(38, (tooth) => kit.add("gunmetal", new THREE.BoxGeometry(0.032, 0.066, 0.026), [-1.03 + tooth * 0.0557, zipAt, 1.238]));
  kit.add("cloth", strap([[-1.14, zipAt + 0.12, 1.2], [0, zipAt + 0.125, 1.225], [1.14, zipAt + 0.12, 1.2]], 0.12, 0.05, [0, 1, 0.25]));
  kit.join(puller(0.46), [-0.94, zipAt - 0.01, 1.27]);
  for (const y of [1.42, 0.72]) {
    kit.add("webbing", strap([[-1.2, y, 1.19], [-0.8, y, 1.232], [0, y, 1.25], [0.8, y, 1.232], [1.2, y, 1.19]], 0.29, 0.035, [0, 1, 0]));
    for (const side of [-1, 1]) {
      const x = side * 0.98;
      kit.add("webbing", block(0.36, 0.32, 0.03, 0.015, 0.008), [x, y, 1.236], [0, side * 0.06, 0]);
      const [w, h] = [0.15, 0.13];
      const corners: Point[] = [[x - w, y - h, 1.257], [x + w, y - h, 1.257], [x + w, y + h, 1.257], [x - w, y + h, 1.257]];
      for (const [from, to] of [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]]) {
        kit.add("thread", tube([corners[from], corners[to]], 0.0065, 6, 5));
      }
    }
  }
  for (const side of [-1, 1]) {
    // A stretch pocket, a strap that pulls the bag tight, and its buckle.
    kit.add(
      "cloth",
      slab(1.26, 1.75, [0.1, 0.24], [[0.02, -0.1], [0, 0.08], [0.04, 0.15], [0.14, 0.2], [0.34, 0.225], [0.6, 0.23]], {
        corner: 6,
        side: 8,
        warp: (point) => (point.z += 0.03 * noise(point.x * 2.4, point.y * 2 + side, 1) * (point.z > 0.12 ? 1 : 0)),
      }),
      [side * 1.42, 1.02, -0.05],
      [0, side * QUARTER, 0],
    );
    kit.add("webbing", strap([[side * 1.5, 1.86, 0.6], [side * 1.62, 1.84, 0.3], [side * 1.65, 1.82, -0.05], [side * 1.6, 1.84, -0.6]], 0.15, 0.06, [0, 1, 0]));
    kit.add(
      "webbing",
      strap([[side * 1.36, 3.12, 0.68], [side * 1.5, 3.12, 0.42], [side * 1.53, 3.12, 0], [side * 1.5, 3.12, -0.45], [side * 1.34, 3.12, -0.72]], 0.24, 0.035, [0, 1, 0]),
    );
    for (const bar of [-0.17, 0, 0.17]) {
      kit.add("plastic", block(0.06, 0.37, 0.07, 0.025, 0.02), [side * 1.565, 3.12, 0.2 + bar], [0, side * QUARTER, 0]);
    }
    for (const bar of [-0.16, 0.16]) {
      kit.add("plastic", block(0.38, 0.06, 0.08, 0.025, 0.02), [side * 1.565, 3.12 + bar, 0.2], [0, side * QUARTER, 0]);
    }

    // The shoulder strap: padded above, bound along its edges, plain webbing below.
    const pad: Point[] = [[side * 0.5, 4.32, -0.76], [side * 0.86, 4.78, -1.02], [side * 1.5, 4.72, -1.3], [side * 1.98, 3.9, -1.42], [side * 2.1, 2.9, -1.36], [side * 2.02, 2.1, -1.2]];
    const facing: Point = [side * 0.25, 0.3, 1];
    kit.add("mesh", strap(pad, 0.66, 0.2, facing, { steps: 48, corner: 5, flat: true, size: (t) => 1 - 0.28 * smoothstep(t, 0.75, 1) }));
    kit.add("webbing", strap(pad, 0.7, 0.05, facing, { steps: 48, corner: 4, flat: true, size: (t) => 1 - 0.28 * smoothstep(t, 0.75, 1) }));
    kit.add("webbing", strap(pad.map(([x, y, z]): Point => [x, y, z + 0.1]), 0.22, 0.05, facing, { steps: 48, flat: true }));
    kit.add("plastic", block(0.46, 0.3, 0.1, 0.05, 0.03), [side * 2.02, 2.04, -1.18], [0, side * 0.25, 0]);
    kit.add("webbing", strap([[side * 2.02, 2.06, -1.18], [side * 2.02, 1.35, -1.12], [side * 1.86, 0.75, -0.98], [side * 1.4, 0.42, -0.72]], 0.24, 0.035, facing, { flat: true }));
    kit.add("webbing", strap([[side * 2.05, 1.95, -1.1], [side * 2.13, 1.3, -1.05], [side * 2.09, 0.7, -1.08], [side * 2.12, 0.3, -1.05]], 0.24, 0.035, facing, { flat: true }));
    kit.add("webbing", block(0.27, 0.2, 0.07, 0.02, 0.02), [side * 2.12, 0.3, -1.05], [0, side * 0.25, 0]);
  }
  kit.add("webbing", strap([[-0.44, 4.44, -0.42], [-0.4, 4.86, -0.46], [-0.2, 5.1, -0.48], [0.2, 5.1, -0.48], [0.4, 4.86, -0.46], [0.44, 4.44, -0.42]], 0.32, 0.075, [0, 0, 1], { steps: 36 }));
  return kit.parts();
}

/** The hinge lies on the x axis. The middle of the screen is `up` above it. */
export const LAPTOP = { width: 2.78, lid: 2.7, height: 1.6875, depth: 1.92, screen: { width: 2.56, height: 1.6, up: 0.867 } };

function laptopBase() {
  const kit = new Kit();
  const flat: Point = [-QUARTER, 0, 0];
  const deep = LAPTOP.depth / 2;
  kit.add(
    "aluminium",
    slab(LAPTOP.width, LAPTOP.depth, 0.13, [[0.2, -0.1], [0.1, -0.094], [0.04, -0.076], [0.012, -0.05], [0.002, -0.03], [0, -0.014], [0.004, -0.004], [0.012, 0]], { corner: 10 }),
    [0, 0, deep],
    flat,
  );
  kit.add("well", block(2.5, 0.92, 0.004, 0.035, 0.001), [0, 0.001, 0.66], flat);
  const unit = 0.1742;
  const rows = [each(14, () => 1), [...each(13, () => 1), 1.05], [1.5, ...each(12, () => 1), 0.55], [1.8, ...each(11, () => 1), 1.25], [2.3, ...each(10, () => 1), 1.75], [1, 1, 1, 1.25, 5, 1.25, 1, 1, 1, 0.55]];
  rows.forEach((row, line) => {
    const total = row.reduce((sum, size) => sum + size, 0);
    const [scale, deepness] = [(14.05 * unit) / total, line === 0 ? 0.085 : unit];
    let left = (-14.05 * unit) / 2;
    const z = line === 0 ? 0.262 : 0.306 + (line - 0.5) * unit;
    row.forEach((size) => {
      const wide = size * scale;
      kit.add("keyBlack", block(wide - 0.02, deepness - 0.02, 0.022, 0.018, 0.006, 3), [left + wide / 2, 0.012, z], flat);
      left += wide;
    });
  });
  kit.add("legends", picture(14.05 * unit, 0.9), [0, 0.0236, 0.66], flat);
  for (const side of [-1, 1]) kit.add("speaker", picture(0.085, 0.9), [side * 1.32, 0.0015, 0.66], flat);
  kit.add("hollow", block(1.2, 0.735, 0.002, 0.045, 0.0008), [0, 0.0006, 1.515], flat);
  kit.add("aluminium", block(1.188, 0.723, 0.004, 0.042, 0.0015), [0, 0.0008, 1.515], flat);
  kit.add("aluminium", block(0.46, 0.022, 0.03, 0.011, 0.006), [0, -0.008, LAPTOP.depth - 0.012]);
  kit.add("plastic", tube([[-1.2, 0, 0], [0, 0, 0], [1.2, 0, 0]], 0.036, 4, 14), [0, 0.012, -0.012]);
  for (const [x, w] of [[0.24, 0.09], [0.4, 0.09]]) kit.add("hollow", block(w, 0.028, 0.004, 0.013, 0.001), [-LAPTOP.width / 2 + 0.001, -0.045, x], [0, -QUARTER, 0]);
  return kit.parts();
}

function laptopLid() {
  const { lid, height } = LAPTOP;
  const y = height / 2 + 0.02;
  return new Kit()
    .add("aluminium", block(lid, height, 0.045, 0.115, 0.018, 10), [0, y, -0.028])
    .add("glass", block(lid - 0.03, height - 0.03, 0.004, 0.1, 0.001, 10), [0, y, -0.0055])
    .add("screen", picture(LAPTOP.screen.width, LAPTOP.screen.height), [0, LAPTOP.screen.up, -0.0028])
    .add("lens", turned([[0, 0], [0.011, 0], [0.011, 0.001], [0, 0.002]], 14), [0, height - 0.008, -0.003], [QUARTER, 0, 0])
    .parts();
}

function headphones() {
  const kit = new Kit();
  // Seen from the front: a padded band over the head, thickest on top.
  const arc = (from: number, to: number, steps: number, make: (angle: number, t: number) => { radius: number; wide: number; thick: number }) =>
    loft(
      each(steps + 1, (step) => {
        const t = step / steps;
        const angle = lerp(from, to, t);
        const { radius, wide, thick } = make(angle, t);
        return each(26, (point) => {
          const around = (point / 26) * Math.PI * 2;
          const square = (value: number) => Math.sign(value) * Math.abs(value) ** 0.72;
          const out = radius + square(Math.cos(around)) * thick;
          return new THREE.Vector3(Math.cos(angle) * out, Math.sin(angle) * out * 1.08, -square(Math.sin(around)) * wide);
        });
      }),
      { start: true, end: true },
    );
  const [low, high] = [0.2, Math.PI - 0.2];
  kit.add("leather", arc(low, high, 72, (angle, t) => {
    const middle = Math.sin(t * Math.PI) ** 0.6;
    return { radius: 0.95 - 0.02 * middle, wide: 0.17 + 0.05 * middle, thick: 0.075 + 0.05 * middle + 0.004 * noise(angle * 14, 0, 0) };
  }));
  for (const side of [-1, 1]) {
    const from = side > 0 ? low + 0.01 : high - 0.01;
    // From the smaller angle to the larger one, or the skin would face inwards.
    const piece = (one: number, two: number) => [Math.min(one, two), Math.max(one, two)] as const;
    kit.add("brushed", arc(...piece(from, from - side * 0.17), 8, () => ({ radius: 0.95, wide: 0.178, thick: 0.083 })));
    kit.add("brushed", arc(...piece(from - side * 0.16, from - side * 0.36), 8, () => ({ radius: 0.95, wide: 0.07, thick: 0.03 })));
    // The fork that holds the cup.
    for (const deep of [-1, 1]) {
      kit.add("brushed", strap([[side * 0.95, -0.12, deep * 0.02], [side * 1.03, -0.24, deep * 0.16], [side * 1.06, -0.44, deep * 0.38], [side * 1.03, -0.7, deep * 0.5]], 0.13, 0.045, [side * 0.2, 1, -deep], { steps: 26, size: (t) => 1 - 0.3 * t }));
      kit.add("gunmetal", turned([[0, -0.03], [0.05, -0.03], [0.05, 0.02], [0.035, 0.03], [0, 0.03]], 20), [side * 1.03, -0.71, deep * 0.51], [deep * QUARTER, 0, 0]);
    }
    const cup = new Kit()
      .add("soft", turned([[0.9, -0.03], [0.985, -0.01], [1, 0.05], [0.985, 0.12], [0.93, 0.185], [0.83, 0.225], [0.66, 0.245], [0.4, 0.255], [0.15, 0.258], [0, 0.258]].map(([r, y]) => [r * 0.5, y]), 64, [1, 1.24]))
      .add("gunmetal", turned([[0.49, -0.045], [0.506, -0.035], [0.506, -0.012], [0.49, -0.004]], 64, [1, 1.24]))
      .add("leather", turned(each(19, (step): [number, number] => {
        const angle = (step / 18) * Math.PI * 2 - QUARTER;
        return [0.355 + 0.142 * Math.cos(angle), -0.19 + 0.16 * Math.sin(angle)];
      }), 84, [1, 1.26], (angle, radius) => 1 + 0.012 * noise(angle * 9, radius * 8, 2) + 0.006 * noise(angle * 24, radius * 20, 5)))
      .add("mesh", turned([[0.3, -0.13], [0.15, -0.115], [0, -0.11]].map(([r, y]): [number, number] => [r, y]).reverse(), 40, [1, 1.26]))
      .add("hollow", block(0.035, 0.09, 0.01, 0.017, 0.003), [0, 0.02, 0.617]);
    kit.join(cup, [side * 0.88, -0.72, 0], [0, 0, -side * (QUARTER - 0.1)]);
  }
  return kit.parts();
}

function keyboard() {
  const kit = new Kit();
  const unit = 0.19;
  const [wide, deep] = [16 * unit + 0.17, 5 * unit + 0.17];
  const flat: Point = [-QUARTER, 0, 0];
  kit.add("soft", slab(wide, deep, 0.075, [[0.06, -0.3], [0.02, -0.285], [0.004, -0.25], [0, -0.2], [0, -0.09], [0.004, -0.08]], { corner: 7 }), [0, 0, 0], flat);
  kit.add("hollow", block(wide - 0.12, deep - 0.12, 0.01, 0.03, 0.002), [0, -0.078, 0], flat);
  // The rim stands higher than the plate, so the keys sit in the case.
  for (const side of [-1, 1]) {
    kit.add("soft", block(wide, 0.066, 0.13, 0.03, 0.014), [0, -0.055, side * (deep / 2 - 0.033)], flat);
    kit.add("soft", block(0.066, deep, 0.13, 0.03, 0.014), [side * (wide / 2 - 0.033), -0.055, 0], flat);
  }
  const cap = (size: number, material: string, x: number, z: number, line: number) => {
    const [bottom, top] = [size * unit - 0.01, size * unit - 0.062];
    const layers: [number, number, number, number, number][] = [
      [bottom, 0.178, 0.016, 0, 0],
      [bottom - 0.002, 0.176, 0.018, 0.02, 0],
      [lerp(bottom, top, 0.55), 0.152, 0.026, 0.08, -0.003],
      [top + 0.008, 0.136, 0.032, 0.122, -0.006],
      [top, 0.128, 0.032, 0.131, -0.007],
      [top - 0.014, 0.114, 0.028, 0.133, -0.007],
      [top - 0.05, 0.078, 0.02, 0.128, -0.007],
      [Math.max(0.02, top - 0.1), 0.03, 0.01, 0.125, -0.007],
    ];
    const rings = layers.map(([w, h, radius, up, back]) => outline(w, h, [radius, radius], 0, 4).map(([px, py]) => new THREE.Vector3(px, py - back, up)));
    kit.add(material, loft(rings, { end: true }), [x, -0.06, z], [-QUARTER + [0.1, 0.05, 0, -0.05, -0.06][line], 0, 0]);
  };
  const [c, d, o] = ["cream", "charcoal", "orange"];
  const rows: [number, string][][] = [
    [[1, o], ...each(4, (): [number, string] => [1, c]), ...each(4, (): [number, string] => [1, d]), ...each(4, (): [number, string] => [1, c]), [2, d], [1, d]],
    [[1.5, d], ...each(12, (): [number, string] => [1, c]), [1.5, d], [1, d]],
    [[1.75, d], ...each(11, (): [number, string] => [1, c]), [2.25, d], [1, d]],
    [[2.25, d], ...each(10, (): [number, string] => [1, c]), [1.75, d], [1, d], [1, d]],
    [[1.25, d], [1.25, d], [1.25, d], [6.25, c], [1, d], [1, d], [1, ""], [1, d], [1, d], [1, d]],
  ];
  rows.forEach((row, line) => {
    let left = -8;
    row.forEach(([size, material]) => {
      if (material) cap(size, material, (left + size / 2) * unit, (line - 2) * unit, line);
      left += size;
    });
  });
  return kit.parts();
}

function mouse() {
  const kit = new Kit();
  /** The skin of the mouse: `t` from the buttons to the palm, `angle` from the right side over the top to the left. */
  const skin = (t: number, angle: number, lift = 0) => {
    const ends = Math.max(0, 1 - Math.abs(2 * t - 1) ** 3.4) ** 0.42;
    const tall = (0.17 + 0.29 * Math.exp(-(((t - 0.62) / 0.29) ** 2))) * Math.max(0, 1 - Math.abs(2 * t - 1) ** 4.5) ** 0.5;
    const [cos, sin] = [Math.cos(angle), Math.max(0, Math.sin(angle))];
    const up = sin ** 0.78;
    const thumb = Math.exp(-(((t - 0.6) / 0.26) ** 2));
    const left = cos < 0 ? 1 : 0;
    const wide = 0.33 + 0.04 * Math.sin(t * Math.PI) + left * (0.02 + thumb * (0.2 * Math.exp(-((up / 0.3) ** 2)) - 0.075 * Math.exp(-(((up - 0.55) / 0.2) ** 2))));
    const across = Math.sign(cos) * Math.abs(cos) ** 0.82;
    const point = new THREE.Vector3(across * wide * ends + 0.05 * up * ends, up * tall, (t - 0.5) * 1.5);
    return point.addScaledVector(new THREE.Vector3(cos * 0.8, sin, 0).normalize(), lift);
  };
  const spread = (t: number) => 0.5 - 0.5 * Math.cos(t * Math.PI);
  kit.add("soft", loft(each(47, (row) => {
    const t = lerp(0.004, 0.996, spread(row / 46));
    const over = each(41, (step) => skin(t, (step / 40) * Math.PI));
    const [from, to] = [over[40], over[0]];
    return [...over, ...each(6, (step) => from.clone().lerp(to, (step + 1) / 7).setY(-0.02))];
  }), { start: true, end: true }));
  const patch = (material: string, t: [number, number], angle: [number, number], lift: number) =>
    kit.add(material, loft(each(25, (row) => each(17, (step) => {
      const [u, v] = [step / 16, row / 24];
      const edge = Math.min(1, 7 * Math.min(u, 1 - u, v, 1 - v));
      return skin(lerp(...t, v), lerp(...angle, u) * Math.PI, lerp(-0.004, lift, edge));
    })), { closed: false }));
  patch("rubber", [0.24, 0.94], [0.64, 0.985], 0.007);
  patch("rubber", [0.3, 0.94], [0.015, 0.2], 0.006);
  const line = (points: [number, number][]) => kit.add("hollow", tube(points.map(([t, angle]): Point => skin(t, angle * Math.PI, 0.0005).toArray() as Point), 0.0055, 40, 6));
  line([[0.02, 0.52], [0.1, 0.515], [0.25, 0.51], [0.42, 0.5]]);
  line([[0.4, 0.2], [0.42, 0.35], [0.425, 0.5], [0.41, 0.64]]);
  for (const [from, to] of [[0.36, 0.5], [0.52, 0.67]]) patch("plastic", [from, to], [0.665, 0.745], 0.024);

  const wheelAt = skin(0.24, 0.512 * Math.PI);
  kit.add("hollow", block(0.12, 0.34, 0.02, 0.058, 0.006, 8), [wheelAt.x, wheelAt.y - 0.004, wheelAt.z], [-QUARTER + 0.24, 0, 0]);
  kit.add("steel", turned([[0, -0.045], [0.115, -0.045], [0.13, -0.036], [0.132, 0], [0.13, 0.036], [0.115, 0.045], [0, 0.045]], 96, [1, 1], (angle, radius) => (radius > 0.12 ? 1 + 0.018 * Math.sign(Math.sin(angle * 24)) : 1)), [wheelAt.x, wheelAt.y - 0.072, wheelAt.z], [0, 0, QUARTER]);
  const button = skin(0.4, 0.505 * Math.PI);
  kit.add("gunmetal", block(0.075, 0.12, 0.03, 0.03, 0.01), [button.x, button.y, button.z], [-QUARTER + 0.36, 0, 0]);
  return kit.parts();
}

function hub() {
  const kit = new Kit();
  const [long, deep, tall] = [1.96, 0.8, 0.3];
  // A ribbed bar of aluminium: the ribs belong to its outline.
  const bar = (inset: number) =>
    outline(deep, tall, [0.075, 0.075], inset, 7, 88).map(([x, y]) => {
      const rib = y > tall / 2 - inset - 0.002 && Math.abs(x) < 0.31 ? 0.011 * (0.5 + 0.5 * Math.cos((x / 0.62) * Math.PI * 2 * 11 + Math.PI)) : 0;
      return [x, y - rib] as const;
    });
  const profile: Profile = [[0.05, 0], [0.02, 0.008], [0.004, 0.026], [0, 0.05], [0, long - 0.05], [0.004, long - 0.026], [0.02, long - 0.008], [0.05, long]];
  kit.add("aluminium", loft(profile.map(([inset, z]) => bar(inset).map(([x, y]) => new THREE.Vector3(x, y, z - long / 2))), { start: true, end: true }), [0, 0, 0], [0, QUARTER, 0]);
  const front = deep / 2;
  const port = (x: number, w: number, h: number, radius: number, inside?: [string, number, number, number]) => {
    kit.add("gunmetal", block(w + 0.02, h + 0.02, 0.012, radius + 0.008, 0.004), [x, -0.015, front - 0.003]);
    kit.add("hollow", block(w, h, 0.006, radius, 0.001), [x, -0.015, front + 0.0015]);
    if (inside) kit.add(inside[0], block(inside[1], inside[2], 0.004, 0.004, 0.001), [x, -0.015 + inside[3], front + 0.0035]);
  };
  port(-0.6, 0.19, 0.07, 0.016, ["plastic", 0.13, 0.016, 0]);
  port(-0.26, 0.19, 0.088, 0.006, ["blue", 0.165, 0.036, 0.018]);
  port(0.04, 0.19, 0.088, 0.006, ["blue", 0.165, 0.036, 0.018]);
  kit.add("hollow", block(0.32, 0.028, 0.006, 0.006, 0.001), [0.39, 0.012, front]);
  kit.add("hollow", block(0.16, 0.018, 0.006, 0.005, 0.001), [0.34, -0.055, front]);
  port(0.74, 0.105, 0.036, 0.018, ["plastic", 0.07, 0.008, 0]);
  kit.add("light", turned([[0, 0], [0.013, 0], [0.011, 0.004], [0, 0.005]], 14), [-0.82, -0.015, front - 0.001], [QUARTER, 0, 0]);
  kit.add("plastic", tube([[0.96, 0, -0.14], [1.06, 0, -0.14], [1.17, 0, -0.14]], (t) => lerp(0.07, 0.052, t), 8, 14));
  kit.add("rubber", tube([[1.1, 0, -0.14], [1.36, 0.01, -0.12], [1.62, 0, 0.05], [1.68, -0.03, 0.36], [1.5, -0.06, 0.64], [1.27, -0.07, 0.8], [1.12, -0.07, 0.92]], 0.047, 60, 12));
  return kit.join(plug(), [0.91, -0.07, 1.1], [0, -0.82, 0]).parts();
}

function drive() {
  const kit = new Kit();
  const [wide, tall] = [1.78, 1.12];
  kit.add("rubber", slab(wide, tall, 0.2, [[0.09, -0.17], [0.04, -0.158], [0.012, -0.13], [0, -0.1], [0, -0.035], [0.02, -0.024], [0.02, 0.024], [0, 0.035], [0, 0.1], [0.012, 0.13], [0.04, 0.158], [0.09, 0.17]], { corner: 3 }));
  // Bumpers on the corners and in the middle of the long sides.
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      kit.add("rubber", block(0.36, 0.17, 0.37, 0.05, 0.04), [x * (wide / 2 - 0.105), y * (tall / 2 - 0.105), 0], [0, 0, -x * y * (Math.PI / 4)]);
      kit.add("gunmetal", turned([[0, 0], [0.058, 0], [0.058, 0.014], [0.05, 0.02], [0, 0.02]], 28), [x * 0.7, y * 0.38, 0.172], [QUARTER, 0, 0]);
      kit.add("hollow", turned([[0, 0], [0.03, 0], [0.03, 0.002], [0, 0.002]], 24, [1, 1], (angle) => 0.8 + 0.2 * Math.cos(angle * 6)), [x * 0.7, y * 0.38, 0.1915], [QUARTER, 0, 0]);
    }
  }
  for (const y of [-1, 1]) kit.add("rubber", block(0.62, 0.05, 0.27, 0.02, 0.018), [0, y * (tall / 2 + 0.002), 0]);
  kit.add("plastic", slab(1.26, 0.8, 0.13, [[0, 0.14], [0, 0.176], [0.006, 0.184], [0.016, 0.187]], { corner: 3 }));
  kit.add("ridges", picture(1.2, 0.74), [0, 0, 0.1885]);
  kit.add("cord", tube([[0.82, 0.2, 0], [1.0, 0.27, 0.02], [1.22, 0.4, 0.05], [1.42, 0.38, 0.05], [1.46, 0.22, 0.02], [1.3, 0.1, 0], [1.05, 0.08, -0.01], [0.82, 0.06, 0]], 0.058, 72, 12));
  return kit.parts();
}

function cable() {
  const kit = new Kit();
  // Wound by hand: every round lies a little differently.
  const rounds = 6;
  const winding = each(rounds * 16 + 1, (step): Point => {
    const round = step / 16;
    const angle = round * Math.PI * 2 + QUARTER;
    const reach = 0.8 + 0.05 * noise(round * 1.1, 3, 0) + 0.055 * Math.sin(round * 2.4);
    return [Math.cos(angle) * reach, 0.1 * Math.cos(round * 2.4) + 0.035 * noise(round * 2.3, 0, 7), Math.sin(angle) * reach];
  });
  const [first, last] = [winding[0], winding[winding.length - 1]];
  const path: Point[] = [
    [-0.86, -0.07, 1.42],
    [-0.72, -0.08, 1.18],
    [-0.42, -0.09, 0.95],
    [first[0] - 0.12, -0.05, 0.86],
    ...winding.slice(1, -1),
    [last[0] + 0.12, 0.0, 0.88],
    [0.46, -0.06, 0.98],
    [0.76, -0.08, 1.2],
    [0.9, -0.07, 1.42],
  ];
  kit.add("braid", tube(path, 0.056, 520, 10));
  kit.join(plug(), [-0.985, -0.07, 1.745], [0, -0.38, 0]);
  kit.join(plug(), [1.0, -0.07, 1.75], [0, 0.32, 0]);
  const hug = each(24, (step): Point => {
    const angle = (step / 24) * Math.PI * 2;
    return [0, Math.sin(angle) * 0.2, -0.8 + Math.cos(angle) * 0.19];
  });
  kit.add("webbing", strap([...hug, hug[0], hug[1]], 0.26, 0.03, [1, 0, 0], { steps: 60 }));
  return kit.parts();
}

/** Every object as its parts. The laptop's lid comes as a list of its own, after its base. */
export const SHAPES: Record<ObjectName, () => Part[][]> = {
  laptop: () => [laptopBase(), laptopLid()],
  backpack: () => [backpack()],
  headphones: () => [headphones()],
  keyboard: () => [keyboard()],
  mouse: () => [mouse()],
  hub: () => [hub()],
  drive: () => [drive()],
  cable: () => [cable()],
};
