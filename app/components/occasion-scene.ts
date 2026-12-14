import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createPrinterFilament } from '../../lib/printer-filament';
import { loadPrinterResources } from '../../lib/printer-resources';
import { PRINTER_PARTS } from '../../lib/printer-rig';

const BASE = -.907;
const HEIGHT = 2.015;
const SCALE = .82;
const smooth = T.MathUtils.smoothstep;

type Resources = Awaited<ReturnType<typeof loadPrinterResources>>;

function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const obj = new T.Group();
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}

function sculpture(scene: T.Scene, assets: Resources) {
  const g = assets.geometry;
  // Unpack the normalised mesh before transforming it into printer coordinates.
  const coordinates = Float32Array.from(g.attributes.position.array, n => n / 65535);
  g.setAttribute('position', new T.BufferAttribute(coordinates, 3));
  g.applyMatrix4(assets.matrix);
  g.center();
  g.computeBoundingBox();
  const scale = HEIGHT / g.boundingBox!.getSize(new T.Vector3()).y;
  g.scale(scale, scale, scale);
  g.translate(0, HEIGHT / 2, 0);
  g.computeVertexNormals();

  // The unprinted area is a faint wireframe. Both planes meet exactly at the nozzle.
  const cut = new T.Plane(new T.Vector3(0, -1, 0), 0);
  const remaining = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const surface = new T.MeshStandardMaterial({ clippingPlanes: [cut], clipShadows: true, side: T.DoubleSide });
  surface.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 printPosition;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nprintPosition = position;',
    );
    shader.fragmentShader = 'varying vec3 printPosition;\n' + shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      [
        'float layer = printPosition.y * 1000.;',
        'float rib = sin(layer) * (1. - smoothstep(1.2, 3.8, fwidth(layer)));',
        'float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .005837)))) - .5;',
        'outgoingLight *= 1. + .13 * rib + .095 * grain;',
        'if (!gl_FrontFacing) outgoingLight = diffuseColor.rgb * .63;',
        '#include <opaque_fragment>',
      ].join('\n'),
    );
  };
  const figure = group(scene, 0, BASE, 0);
  figure.scale.setScalar(SCALE);
  const part = new T.Mesh(g, surface);
  part.castShadow = part.receiveShadow = true;
  const guide = new T.Mesh(g, new T.MeshBasicMaterial({
    transparent: true, opacity: .045, wireframe: true, color: 0xffb875, clippingPlanes: [remaining],
  }));
  figure.add(part, guide);
  return (height: number, complete: boolean, reveal: number, gold: boolean) => {
    cut.constant = height;
    remaining.constant = -height;
    guide.visible = !complete;
    figure.rotation.y = -reveal * .025;
    figure.position.z = reveal * .32;
    surface.color.set(gold ? 0xd48a35 : 0xe7d8bd);
    surface.metalness = gold ? .65 : .01;
    surface.roughness = gold ? .4 : .67;
  };
}

function printer(scene: T.Scene, assets: Resources) {
  const machine = group(scene);
  const spool = group(machine, -1.78, 1.05, -.7);
  const gantry = group(machine, 0, 0, -.7);
  const head = group(gantry, 0, -.275, 0);
  const carrier = group(machine, 0, 1.72, -.55);
  const pieces = { frame: machine, gantry, head, spool, carrier };
  for (const name of PRINTER_PARTS) {
    const geom = assets.parts[name];
    // The rig uses views into cached buffers. Tint a copy so remounts keep their original colour.
    const color = geom.attributes.color.clone();
    geom.setAttribute('color', color);
    for (let i = 0; i < color.count; i++) {
      const r = color.getX(i);
      if (name === 'spool' && r > .4) color.setXYZ(i, 1, .096, .003);
      else if (name !== 'head') color.setXYZ(i, r * .53, r * .59, r * .61);
    }
    const mesh = new T.Mesh(geom, assets.material);
    mesh.receiveShadow = true;
    pieces[name].add(mesh);
  }
  const feed = new T.MeshStandardMaterial({ color: 0xff4206, roughness: .43 });
  const filament = createPrinterFilament();
  const wire = new T.Mesh(filament.geometry, feed);
  wire.frustumCulled = false;
  machine.add(wire);

  const metal = new T.MeshStandardMaterial({ color: 0x474952, roughness: .43, metalness: .72 });
  const black = new T.MeshStandardMaterial({ color: 0x111213, roughness: .56, metalness: .52 });
  const copper = new T.MeshStandardMaterial({ color: 0xf58621, roughness: .34, metalness: .54 });
  const strip = new T.MeshBasicMaterial({ color: 0xff621d });
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, radius = 0) =>
    (radius ? new RoundedBoxGeometry(w, h, d, 3, radius) : new T.BoxGeometry(w, h, d)).translate(x, y, z);
  // Batch the ruler marks and the vents. They stay rigid relative to their own parent.
  const batch = (parent: T.Group, material: T.Material, parts: T.BufferGeometry[]) => {
    const combined = mergeGeometries(parts);
    for (const part of parts) part.dispose();
    parent.add(new T.Mesh(combined, material));
  };
  head.add(new T.Mesh(box(0, .04, .93, .434, .603, .075, .036), black));
  head.add(new T.Mesh(box(0, .028, .971, .39, .555, .03, .022), metal));
  head.add(new T.Mesh(box(0, .014, .991, .35, .315, .02, .012), black));
  batch(head, metal, Array.from({ length: 9 }, (_, i) => box(0, .014 + .032 * (i - 4), 1.008, .327, .012, .018)));
  batch(head, strip, [
    ...[-1, 0, 1].map(i => new T.BoxGeometry(.025, .069, .017).rotateZ(-.41).translate(i * .04, .238, .991)),
    box(0, -.197, .999, .15, .011, .009),
  ]);
  batch(head, metal, Array.from({ length: 4 }, (_, i) =>
    new T.CylinderGeometry(.016, .016, .013, 10).rotateX(Math.PI / 2).translate((i % 2 ? 1 : -1) * .165, i < 2 ? -.217 : .232, 1.002)));
  head.add(new T.Mesh(box(0, -.352, .7, .197, .131, .176, .016), copper));
  head.add(new T.Mesh(new T.CylinderGeometry(.071, .012, .125, 12).translate(0, -.481, .7), copper));
  machine.add(new T.Mesh(box(0, -1.106, 1.352, 3.42, .024, .009), strip));
  const bed = new T.Mesh(box(0, -.916, 0, 2.738, .011, 1.894), black);
  bed.receiveShadow = true;
  machine.add(bed);
  batch(machine, metal, [-1, 1].flatMap(side => [
    box(1.358 * side, .547, -.61, .016, 2.82, .012),
    box(1.742 * side, -1.098, 0, .02, .04, 2.69),
    ...Array.from({ length: 23 }, (_, i) => box(side * (1.23 - i * .052), -.908, .878, .005, .005, i % 5 === 0 ? .064 : .027)),
  ]));
  const grid = new T.GridHelper(2.68, 28, 0x4a4845, 0x282829);
  grid.position.y = -.909;
  grid.scale.z = .695;
  const shade = new T.Mesh(new T.PlaneGeometry(7, 7), new T.MeshBasicMaterial({
    map: assets.shadow, transparent: true, opacity: .69, depthWrite: false,
  }));
  shade.position.y = -1.241;
  shade.rotation.x = -Math.PI / 2;
  machine.add(grid, shade);

  return (p: number, x: number, y: number, z: number, gold: boolean) => {
    gantry.position.y = y + .834;
    head.position.x = carrier.position.x = x;
    head.position.z = z;
    spool.rotation.x = -p * 5.6;
    filament.update(x, gantry.position.y + .135);
    feed.color.set(gold ? 0xe49d38 : 0xffdbb5);
  };
}

function studio(scene: T.Scene) {
  const key = new T.DirectionalLight(0xffefd6, 2.12);
  key.position.set(-3, 3, 2.2);
  key.castShadow = true;
  key.shadow.mapSize.set(640, 640);
  Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: .5, far: 9 });
  key.shadow.normalBias = .004;
  key.shadow.bias = -.0002;
  const rim = new T.DirectionalLight(0xff6b22, 4.6);
  rim.position.set(2, 2, -2.6);
  const cool = new T.DirectionalLight(0xc4d7ff, 1.45);
  cool.position.set(-4, 1, -4);
  const front = new T.PointLight(0xffe6cf, 2.9);
  front.position.set(1, 1, 2.6);
  const glow = new T.PointLight(0xff650f, .1, 1.05, 1.3);
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, '#ffffdd');
  gradient.addColorStop(.066, '#ffda7b');
  gradient.addColorStop(.14, '#ff8223bb');
  gradient.addColorStop(.45, '#ff560044');
  gradient.addColorStop(1, '#ff370000');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const spot = new T.Sprite(new T.SpriteMaterial({
    map: new T.CanvasTexture(c), blending: T.AdditiveBlending, transparent: true, depthWrite: false,
  }));
  scene.add(new T.HemisphereLight(0xffeee1, 0xd56c3c, .56), key, rim, cool, front, glow, spot);
  return (x: number, y: number, z: number, park: number, wave: number) => {
    glow.position.set(x, y + .06, z + .045);
    glow.intensity = .082 * (1 - park);
    spot.position.set(x, y + .014, z + .021);
    spot.scale.setScalar(.29 + .013 * Math.cos(wave * 4));
    spot.material.opacity = 1 - park;
  };
}

export async function createPrintScene(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const assets = await loadPrinterResources();
  if (signal.aborted) {
    if ('close' in assets.shadow.image) assets.shadow.image.close();
    return;
  }
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.localClippingEnabled = true;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, 1, .035, 40);
  scene.environment = assets.environment;
  scene.environmentIntensity = .58;
  const movePrinter = printer(scene, assets);
  const build = sculpture(scene, assets);
  const illuminate = studio(scene);
  let width = 0;
  let height = 0;

  function draw(p: number, gold: boolean) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w <= 0 || h <= 0) return;
    if (width !== w || height !== h) {
      width = w;
      height = h;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.4, 1000 / Math.max(w, h)));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const fraction = Math.min(1, .268 + .732 * p / .84);
    const park = smooth(p, .84, .93);
    const reveal = smooth(p, .86, 1);
    const zoom = smooth(p, .04, .5);
    const y = BASE + fraction * HEIGHT * SCALE;
    const wave = Math.min(1, p / .84) * 9 * Math.PI + .94;
    const radius = .138 + .156 * smooth(fraction, .12, .55) - .212 * smooth(fraction, .76, .96);
    const x = radius * Math.sin(wave) * (1 - park) + park * 1.04;
    const z = (.009 + .058 * Math.cos(wave)) * (1 - smooth(fraction, .78, .933));
    movePrinter(p, x, y + .088 * park, z, gold);
    illuminate(x, y, z, park, wave);
    build(y, fraction === 1, reveal, gold);

    const theta = .45 - .72 * smooth(p, 0, .67) + .49 * smooth(p, .69, 1);
    const pitch = .215 + .062 * Math.cos(p * Math.PI * 2) - .21 * reveal;
    const distance = (4.62 - zoom * 1.13 + .035 * reveal) * Math.max(1, .91 / camera.aspect);
    const target = -.1 + .219 * zoom - .102 * reveal;
    camera.position.set(distance * Math.sin(theta), target + distance * pitch, distance * Math.cos(theta) + reveal * .32);
    camera.lookAt(0, target, reveal * .32);
    renderer.render(scene, camera);
  }

  function dispose() {
    const materials = new Set<T.Material>();
    const geometries = new Set<T.BufferGeometry>();
    scene.traverse(obj => {
      if (obj instanceof T.DirectionalLight) obj.shadow.dispose();
      if (obj instanceof T.Mesh || obj instanceof T.GridHelper || obj instanceof T.Sprite) {
        geometries.add(obj.geometry);
        for (const mat of Array.isArray(obj.material) ? obj.material : [obj.material]) materials.add(mat);
      }
    });
    geometries.forEach(g => g.dispose());
    materials.forEach(mat => {
      if (mat instanceof T.SpriteMaterial) mat.map?.dispose();
      mat.dispose();
    });
    assets.environment.dispose();
    if ('close' in assets.shadow.image) assets.shadow.image.close();
    assets.shadow.dispose();
    renderer.dispose();
  }
  return { draw, dispose };
}
