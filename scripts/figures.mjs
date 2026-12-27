/**
 * The characters as vinyl toys, for scripts/render-desk.mjs. Measures are those of the drawings they replace: a field of
 * 96 by 96 units with y downwards. z points towards the visitor.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

const INDIGO = 0x7684f6;
const PALE = 0x9ba5fd;
const SKY = 0x22b2f3;
const GREEN = 0x52dc84;
const ORANGE = 0xfda63a;
const PAPER = 0xf6f6ff;
const NIGHT = 0x2a2f4a;
/** Light enough to be seen on the dark page. */
const LEGS = 0x454c78;

const vinyl = (color, roughness = 0.42, more = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.55, clearcoatRoughness: 0.28, ...more });
const ink = () => new THREE.MeshPhysicalMaterial({ color: 0x15182a, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 });
const at = (mesh, x, y, z = 0, turn = [0, 0, 0]) => {
  mesh.position.set(x - 48, 48 - y, z);
  mesh.rotation.set(...turn);
  return mesh;
};
const box = (x, y, z, [w, h, d], radius, color, turn, roughness) => at(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 8, Math.min(radius, w / 2.01, h / 2.01, d / 2.01)), vinyl(color, roughness)), x, y, z, turn);
const ball = (x, y, z, radius, material, size = [1, 1, 1], turn) => {
  const mesh = at(new THREE.Mesh(new THREE.SphereGeometry(radius, 56, 36), material), x, y, z, turn);
  mesh.scale.set(...size);
  return mesh;
};
const cord = (points, radius, material, sharp = false) => {
  const path = points.map(([x, y, z = 0]) => new THREE.Vector3(x - 48, 48 - y, z));
  const curve = new THREE.CatmullRomCurve3(path, false, "catmullrom", sharp ? 0.05 : 0.5);
  const group = new THREE.Group().add(new THREE.Mesh(new THREE.TubeGeometry(curve, 90, radius, 14), material));
  for (const end of [path[0], path[path.length - 1]]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 12), material);
    cap.position.copy(end);
    group.add(cap);
  }
  return group;
};
/** Turned on a lathe. Points are [radius, height above y = 48]. */
const turned = (points, material, x = 48) => {
  const curve = new THREE.CatmullRomCurve3(points.map(([radius, up]) => new THREE.Vector3(radius, up, 0)), false, "centripetal");
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(curve.getSpacedPoints(110).map((point) => new THREE.Vector2(Math.max(0.001, point.x), point.y)), 120), material);
  mesh.position.x = x - 48;
  return mesh;
};
/** Cut from a sheet along the outline of the old drawing. */
const sheet = (outline, thick, z, color) => {
  const shapes = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${outline}"/></svg>`).paths.flatMap((path) => SVGLoader.createShapes(path));
  const soft = Math.min(1.1, thick / 2.2);
  const geometry = new THREE.ExtrudeGeometry(shapes, { depth: thick - soft * 2, bevelThickness: soft, bevelSize: soft, bevelOffset: -soft, bevelSegments: 5, curveSegments: 24 });
  geometry.rotateX(Math.PI);
  geometry.translate(-48, 48, z + thick / 2 - soft);
  return new THREE.Mesh(geometry, vinyl(color));
};
/** A leaf from its foot to its tip, hollowed along the middle and bent back a little. */
const leaf = (foot, tip, wide, color, z) => {
  const geometry = new THREE.SphereGeometry(1, 64, 48);
  const point = geometry.attributes.position;
  const [fx, fy, tx, ty] = [foot[0] - 48, 48 - foot[1], tip[0] - 48, 48 - tip[1]];
  const long = Math.hypot(tx - fx, ty - fy);
  const [dx, dy] = [(tx - fx) / long, (ty - fy) / long];
  for (let k = 0; k < point.count; k += 1) {
    const t = (point.getY(k) + 1) / 2;
    const angle = Math.atan2(point.getZ(k), point.getX(k));
    const full = Math.sin(Math.PI * t ** 0.82) ** 0.75;
    const across = Math.cos(angle);
    const cup = 2.1 * full * Math.abs(across) ** 1.4 - 0.55 * Math.exp(-((across / 0.09) ** 2)) * full;
    const off = across * wide * full + Math.sin(t * Math.PI) * long * 0.09;
    point.setXYZ(k, fx + dx * t * long - dy * off, fy + dy * t * long + dx * off, z + Math.sin(angle) * (0.35 + 1.15 * full) + cup - 3.4 * (t - 0.35) ** 2);
  }
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, vinyl(color, 0.36, { side: THREE.DoubleSide }));
};

const legs = (left, right, from, z = 0) =>
  [
    [left, -1],
    [right, 1],
  ].flatMap(([x, side]) => [
    cord([[x, from - 4, z], [x + side * 0.2, 84, z + 0.4], [x + side * 0.5, 89, z + 0.8]], 2.7, vinyl(LEGS, 0.5)),
    ball(x + side * 1.2, 89.6, z + 3.6, 4.1, vinyl(LEGS, 0.5), [1.12, 0.78, 1.5]),
  ]);
/** `front` gives how far in front the skin is at a place, so the face lies on flat and on round things. */
const eyes = (x, y, front, size = 2.95) =>
  [x - 8.4, x + 8.4].flatMap((eye) => {
    const z = front(eye, y) - 0.6;
    return [ball(eye, y, z, size, ink(), [1, 1.14, 0.75]), ball(eye - 0.95, y - 1.25, z + size * 0.68, 0.72, new THREE.MeshBasicMaterial({ color: 0xffffff }))];
  });
const mouth = (x, y, front) => {
  const smile = Array.from({ length: 9 }, (_, step) => {
    const u = step / 4 - 1;
    const [px, py] = [x + u * 4, y + 5.2 + 2.4 * (1 - u * u)];
    return [px, py, front(px, py) + 0.15];
  });
  const blush = () => new THREE.MeshPhysicalMaterial({ color: 0xff9ecb, roughness: 0.6 });
  return [cord(smile, 0.8, ink()), ...[x - 12.2, x + 12.2].map((cheek) => ball(cheek, y + 5.4, front(cheek, y + 5.4) - 0.3, 2.3, blush(), [1.1, 0.7, 0.4]))];
};
const flat = (z) => () => z;
const round = (radiusAt, x = 48) => (px, py) => Math.sqrt(Math.max(0, radiusAt(py) ** 2 - (px - x) ** 2));

export const MODELS = {
  laptop: () => ({
    legs: legs(37, 59, 78, 8),
    lid: [box(48, 46.6, -4, [58, 43, 5.4], 5, NIGHT), box(48, 46.2, -1.8, [52.6, 37.4, 3], 3.4, INDIGO), ...mouth(48, 44, flat(-0.2))],
    eyes: eyes(48, 44, flat(0)),
    base: [
      box(48, 72.6, 9, [73, 6.4, 33], 3, 0x4c5478),
      ...[0, 1, 2].flatMap((row) => Array.from({ length: 9 }, (_, key) => box(22.4 + key * 6.4, 69.1, 0.4 + row * 5.4, [5.2, 1.4, 4.2], 0.6, 0x2a2f4a))),
      box(48, 69.2, 18.6, [18, 0.9, 7.4], 0.4, 0x6b74a0),
    ],
  }),
  parcel: () => ({
    legs: legs(38.4, 57.4, 78),
    box: [box(48, 62, 0, [52, 34, 34], 2.6, ORANGE, undefined, 0.6), box(48, 45.3, 0, [47, 1.6, 29], 0.7, 0x8a4d17, undefined, 0.9), box(48, 77, 17, [20, 0.8, 0.5], 0.2, 0xd97f1c), ...mouth(48, 59, flat(17))],
    cross: [box(48, 18, 0, [21.6, 8.4, 8.4], 2.6, 0x5865f2, [0, 0, -0.16]), box(48, 18, 0, [8.4, 21.6, 8.4], 2.6, 0x5865f2, [0, 0, -0.16])],
    left: [box(14.6, 39.6, 0, [21, 2.2, 32], 1, 0xffbd66, [0, 0, -0.56], 0.6)],
    right: [box(81.4, 39.6, 0, [21, 2.2, 32], 1, 0xffbd66, [0, 0, 0.56], 0.6)],
    eyes: eyes(48, 59, flat(17.2)),
  }),
  container: () => ({
    legs: legs(36, 60, 77),
    box: [
      box(48, 56, 0, [69, 40, 29], 1.6, SKY),
      ...[15.6, 20.4, 25.2, 70.8, 75.6, 80.4].map((x) => box(x, 56, 14.7, [2.9, 33, 2.4], 1.1, 0x4cc4f8)),
      ...[36.6, 75.4].map((y) => box(48, y, 0, [72, 3.8, 31.6], 1.2, 0x1793d3)),
      ...[13.4, 82.6].map((x) => box(x, 56, 0, [3.8, 40, 31.6], 1.2, 0x1793d3)),
      ...[13.4, 82.6].flatMap((x) => [36.6, 75.4].map((y) => box(x, y, 14, [6.4, 6, 6], 1.2, NIGHT))),
      ...mouth(48, 48.6, flat(14.6)),
    ],
    eyes: eyes(48, 48.6, flat(14.8)),
    pulse: [cord([[34.4, 66.4, 15.8], [39.8, 66.3, 15.8], [42.6, 61.4, 15.8], [46.8, 70.8, 15.8], [50.4, 63, 15.8], [52.4, 66.3, 15.8], [61.6, 66.3, 15.8]], 1.15, vinyl(0xffffff, 0.3), true)],
  }),
  bowl: () => {
    const skin = round((y) => 32 * Math.sqrt(Math.max(0, 1 - ((y - 49) / 37) ** 2)));
    return {
      legs: legs(39, 57, 77),
      leaf: [leaf([42.4, 50], [44.2, 13], 8.2, GREEN, 2), leaf([36, 50], [24, 25], 6.4, 0x3fc672, -4)],
      carrot: [at(new THREE.Mesh(new THREE.ConeGeometry(7.4, 30, 48).translate(0, 3, 0), vinyl(0xff9330)), 64, 38, -1, [0, 0, -0.16]), ...[34, 41].map((y, step) => at(new THREE.Mesh(new THREE.TorusGeometry(3.7 + step * 1.7, 0.4, 10, 40), vinyl(0xdb7418)), 64.6 - step * 1.1, y, -1, [Math.PI / 2, -0.16, 0]))],
      bowl: [
        ball(45, 50, 0, 21, vinyl(PAPER, 0.7), [1, 0.62, 0.9]),
        turned([[0, -31.2], [12, -31], [18, -28.6], [25, -21], [30, -11], [32, -1.5]], vinyl(INDIGO, 0.42, { side: THREE.DoubleSide })),
        turned([[29.4, -3], [30, -0.4], [31.6, 0.7], [33.2, -0.2], [33.4, -2], [32.2, -3.4]], vinyl(PALE)),
        turned([[0, -4.2], [18, -4.2], [30, -3.4]], vinyl(0x5563d8, 0.6, { side: THREE.DoubleSide })),
        ...mouth(48, 62, skin),
      ],
      eyes: eyes(48, 62, skin),
    };
  },
  sprout: () => {
    const pot = round((y) => 14.6 + ((79 - y) / 23) * 4.6);
    return {
      legs: legs(39.4, 56.6, 78, 1),
      pot: [
        turned([[0, -31.4], [11, -31.4], [13.8, -30.9], [15, -29], [16.6, -22], [18.6, -12], [19.4, -8]], vinyl(INDIGO)),
        turned([[19.2, -8.6], [22.2, -8.6], [23.7, -7.4], [24.3, -3.6], [24.2, -0.8], [23.2, 0.9], [21.4, 1.2], [20.2, 0.2], [19.9, -2.6]], vinyl(PALE)),
        turned([[0, -0.9], [9, -1.1], [17, -2], [20, -3]], new THREE.MeshPhysicalMaterial({ color: 0x4a332b, roughness: 0.95, side: THREE.DoubleSide })),
        ...mouth(48, 65.2, pot),
      ],
      plant: [cord([[48.4, 52, 0], [47.6, 42, 0.6], [48.6, 34, 0.4], [48.1, 24.6, 0.6]], 1.55, vinyl(0x2fb562)), leaf([47.9, 37.4], [25.6, 23.6], 6.6, 0x45d977, 1.6), leaf([48.3, 27.6], [69.4, 9.8], 8.1, 0x57f287, 1.8)],
      eyes: eyes(48, 65.2, pot),
    };
  },
  booking: () => ({
    legs: legs(47, 64, 74),
    book: [
      box(48, 49.5, 0, [57, 51, 15], 7, GREEN),
      at(new THREE.Mesh(new THREE.ConeGeometry(7.6, 17, 40), vinyl(GREEN)), 28.6, 76, 0, [0, 0, 2.62]),
      box(48, 62.4, 6.9, [43, 19.4, 3], 3, PAPER, undefined, 0.6),
      ...[36, 60].flatMap((x) => [at(new THREE.Mesh(new THREE.TorusGeometry(4.6, 1.35, 16, 40), new THREE.MeshPhysicalMaterial({ color: 0xc9cde0, metalness: 0.9, roughness: 0.22 })), x, 25, 0, [0, Math.PI / 2.6, 0])]),
      ...mouth(48, 39, flat(7.4)),
    ],
    eyes: eyes(48, 39, flat(7.6)),
    tick: [cord([[34, 62.6, 9], [39, 67.4, 9], [49.4, 56.6, 9]], 1.35, vinyl(0x5865f2, 0.3), true)],
    tock: [cord([[47.4, 65.4, 9.4], [49.8, 67.6, 9.4], [60.6, 56.6, 9.4]], 1.35, vinyl(0x5865f2, 0.3), true)],
  }),
  letter: () => ({
    legs: legs(37, 59, 77),
    back: [sheet("M16.6 49.6c9.6-9.6 19.8-17.8 31.2-25.2c11.8 7.4 22.2 15.6 31.8 25.2v26h-63Z", 3, -5, PALE)],
    paper: [box(48, 42.4, -1, [44, 44, 2.6], 3, PAPER, undefined, 0.6), ...mouth(48, 33.6, flat(0.4))],
    eyes: eyes(48, 33.6, flat(0.6)),
    front: [
      sheet("M16.4 48.6c9.4 7.8 19.8 14.2 31.4 19c11.8-4.8 22.2-11.2 31.8-19c.8 9.8.7 19.4-.2 29c-21 1.4-41.8 1.4-62.8 0c-1-9.6-1.1-19.2-.2-29Z", 5.6, 4, INDIGO),
      cord([[18.6, 76, 6.9], [28, 69.4, 7.1], [37.4, 64, 6.9]], 0.6, vinyl(0x5563d8)),
      cord([[77.4, 76, 6.9], [68, 69.4, 7.1], [58.6, 64, 6.9]], 0.6, vinyl(0x5563d8)),
    ],
  }),
  medal: () => {
    const gold = (color, roughness) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 });
    const disc = (radius, thick, z, material) => at(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thick, 96), material), 48, 54.4, z, [Math.PI / 2, 0, 0]);
    return {
      legs: legs(39.4, 56.8, 78),
      medal: [
        sheet("M24.8 7.4c6.2-.7 12.4-.7 18.6 0c2.8 8.4 6 16.2 9.8 23.8c-4.4 2.8-9 5.2-14 7c-6-9.8-10.8-20-14.4-30.8Z", 2.6, -4, INDIGO),
        sheet("M71.2 7.6c-6.2-.8-12.4-.8-18.6-.1c-2.8 8.4-6 16.1-9.8 23.7c4.4 2.8 9 5.2 14 7c6-9.8 10.8-19.9 14.4-30.6Z", 2.6, -1.4, PALE),
        disc(23.4, 7, 0, gold(0xffb32e, 0.36)),
        at(new THREE.Mesh(new THREE.TorusGeometry(22.6, 2.9, 24, 110), gold(0xffc552, 0.26)), 48, 54.4, 1.4),
        ...mouth(48, 52, flat(3.5)),
      ],
      eyes: eyes(48, 52, flat(3.7)),
    };
  },
  decoy: () => {
    /** A ball pulled into another shape. `shape` moves each point of the ball of radius 1. */
    const formed = (shape, material) => {
      const geometry = new THREE.SphereGeometry(1, 96, 64);
      const point = geometry.attributes.position;
      const place = new THREE.Vector3();
      for (let k = 0; k < point.count; k += 1) {
        shape(place.fromBufferAttribute(point, k));
        point.setXYZ(k, place.x, place.y, place.z);
      }
      geometry.computeVertexNormals();
      return new THREE.Mesh(geometry, material);
    };
    const rise = (from, to, value) => THREE.MathUtils.smoothstep(value, from, to);
    // The breast is full on the left, the back runs out into a tail that points up on the right.
    const body = formed((v) => {
      const back = rise(-0.1, 1, v.x);
      const slim = 1 - 0.62 * back ** 1.6;
      v.set(v.x * 33 + 2 * back, v.y * 17.5 * slim + 15 * back ** 2.4, v.z * 18 * slim);
    }, vinyl(PALE));
    const feather = (wide, high, color, lift) =>
      formed((v) => {
        const back = rise(-0.4, 1, v.x);
        v.set(v.x * wide, v.y * high * (1 - 0.7 * back ** 2) + 5.5 * back ** 2, v.z * lift);
      }, vinyl(color));
    /** Head, bill and eyes look to the left, the way the duck swims. */
    const looking = (...parts) => {
      const head = new THREE.Group().add(...parts);
      return at(head, 36, 32.6, 4, [0.05, -0.34, 0]);
    };
    const onHead = (side, up, out = 18) => [Math.sin(side) * Math.cos(up) * out, Math.sin(up) * out, Math.cos(side) * Math.cos(up) * out];
    const spot = (mesh, [x, y, z], size = [1, 1, 1]) => {
      mesh.position.set(x, y, z);
      mesh.scale.set(...size);
      return mesh;
    };
    const dot = (radius, material) => new THREE.Mesh(new THREE.SphereGeometry(radius, 40, 28), material);
    const orange = () => vinyl(0xff9a2e);
    const feet = [
      [45, -1, 4],
      [60, 1, 0],
    ].flatMap(([x, side, z]) => [
      cord([[x, 74, z], [x + side * 0.2, 83, z + 0.4], [x + side * 0.4, 88.4, z + 0.6]], 1.9, orange()),
      ...[-0.55, 0, 0.55].map((turn) => ball(x + side * 0.4 + Math.sin(turn - 0.35) * 4.4, 90.2, z + 2.6 + Math.cos(turn - 0.35) * 3.2, 2.2, orange(), [0.92, 0.62, 2], [0, turn - 0.35, 0])),
      ball(x + side * 0.4 - 1.2, 90.4, z + 4, 4, orange(), [1.05, 0.42, 1.05]),
    ]);
    return {
      legs: feet,
      body: [
        at(body, 54, 65.4, 0),
        at(feather(16, 9.4, INDIGO, 4.6), 62.6, 64.4, 15, [0, 0.16, 0.06]),
        at(feather(11.5, 6, 0x8f9afc, 3.4), 60.6, 62.2, 18.2, [0, 0.16, 0.06]),
      ],
      head: [
        // The neck grows out of the breast, with the white ring of a drake around it.
        at(new THREE.Mesh(new THREE.CylinderGeometry(12.4, 13.2, 11, 64), vinyl(GREEN)), 37.4, 47.6, 3, [0, 0, 0.12]),
        at(new THREE.Mesh(new THREE.TorusGeometry(12.9, 2, 20, 90), vinyl(0xffffff)), 38, 53, 3, [Math.PI / 2, 0.12, 0]),
        looking(
          spot(dot(18, vinyl(GREEN)), [0, 0, 0], [1, 0.97, 1]),
          formed((v) => {
            const tip = rise(-0.2, 1, v.z);
            v.set(v.x * (6.6 + 1.7 * tip), v.y * (4.4 - 2.3 * tip) - 3.6 + 1.5 * tip ** 2, 18.8 + v.z * 8.8);
          }, orange()),
          formed((v) => {
            const tip = rise(-0.2, 1, v.z);
            v.set(v.x * (5.4 + 1.2 * tip), v.y * 1.7 - 6.7 + 0.6 * tip, 17 + v.z * 7);
          }, vinyl(0xe87d14)),
          ...[-1.7, 1.7].map((x) => spot(dot(0.55, ink()), [x, 0.05, 21])),
          ...[-1, 1].map((side) => spot(dot(2.4, new THREE.MeshPhysicalMaterial({ color: 0xff9ecb, roughness: 0.6 })), onHead(side * 0.84, -0.2, 17.6), [1, 0.7, 0.5])),
        ),
      ],
      eyes: [
        looking(
          ...[-1, 1].flatMap((side) => {
            const [x, y, z] = onHead(side * 0.47, 0.2, 17.4);
            return [spot(dot(3, ink()), [x, y, z], [0.95, 1.14, 0.75]), spot(dot(0.75, new THREE.MeshBasicMaterial({ color: 0xffffff })), [x * 1.09 - 0.7, y * 1.09 + 1.1, z * 1.09 + 0.7])];
          }),
        ),
      ],
    };
  },
};
