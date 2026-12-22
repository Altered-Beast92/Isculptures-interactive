import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import outline from '../../lib/tag-outline.json';
import type { BatchDesign } from './batch-scene';

// lib/tag-outline.json holds the outlines of the studio's first tooth tag, simplified from its print
// file. The customer's name was a separate part of that file and is left out.
const points = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => new T.Vector2(flat[i * 2], flat[i * 2 + 1]));

/** Outer loops become shapes, and each reversed loop is a hole in the shape around it. */
function shapes(loops: number[][]) {
  const rings = loops.map(points);
  const solid = rings.filter(ring => T.ShapeUtils.area(ring) > 0).map(ring => new T.Shape(ring));
  for (const hole of rings.filter(ring => T.ShapeUtils.area(ring) < 0)) {
    const around = solid.filter(shape => T.ShapeUtils.area(shape.getPoints()) > -T.ShapeUtils.area(hole) && inside(hole[0], shape.getPoints()));
    around[0]?.holes.push(new T.Path(hole));
  }
  return solid;
}
function inside(p: T.Vector2, ring: T.Vector2[]) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if (a.y > p.y !== b.y > p.y && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) hit = !hit;
  }
  return hit;
}

const SCALE = 1.36 / 105.8;
const DEPTH = SCALE / .6; // The print is scaled to 60% across but keeps its full 4 mm thickness.
const extrude = (loops: T.Shape[], from: number, depth: number) =>
  new T.ExtrudeGeometry(loops, { depth, bevelEnabled: false }).translate(0, 52.9, from).scale(SCALE, SCALE, DEPTH);

export const tagDesign: BatchDesign = {
  layouts: {
    1:   { columns: 1,  rows: 1,  span: 1.45, elevation: .2, yaw: .26 },
    5:  { columns: 5,  rows: 1, span: 4.25, elevation: .24, yaw: .2 },
    10: { columns: 5,  rows: 2, span: 4.35, elevation: .46, yaw: .22 },
    20: { columns: 5,  rows: 4, span: 5,    elevation: .6,  yaw: .22 },
    50: { columns: 10, rows: 5, span: 8.9,  elevation: .68, yaw: .18 },
    100: { columns: 10, rows: 10, span: 11.6,elevation: .78, yaw: .16 },
  },
  shadowLight: { from: [-2, 8, 5.6], intensity: 5.2 },
  build(add) {
    const [x, y, radius] = outline.hole;
    const body = shapes(outline.body);
    body[0].holes.push(new T.Path().absarc(x, y, radius, 0, Math.PI * 2, true));
    const base = add(extrude(body, -2, 3), new T.MeshStandardMaterial({ roughness: .58 }));
    const trim = add(mergeGeometries([extrude(shapes(outline.rim), 1, 1), extrude(shapes(outline.letters), 1, 1)]),
      new T.MeshStandardMaterial({ roughness: .5 }));
    // White tags with a trim from the catalogue's colours, mixed through the batch.
    const colours = [0x8d62cf, 0xe58aae, 0x5f9fdc, 0xd9a441];
    for (let i = 0; i < 100; i++) {
      base.setColorAt(i, new T.Color(0xfffaf2));
      trim.setColorAt(i, new T.Color(colours[(i + Math.floor(i / 5) * 2) % 4]));
    }
    return [base, trim];
  },
};
