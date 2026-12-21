import * as T from 'three';
import { buildEnvironment } from '../../lib/printer-resources';
import { printerAsset, PRINTER_STUDIO } from '../../lib/printer-assets';

type Layout = { columns: number; rows: number; span: number; elevation: number; yaw: number };
/** What the batch is made of. The scene supplies the light, camera and movement. */
export type BatchDesign = {
  layouts: Record<number, Layout>;
  /** Create one instanced mesh per material. `add` holds up to 100 copies. */
  build: (add: (geometry: T.BufferGeometry, material: T.Material) => T.InstancedMesh) => T.InstancedMesh[];
  /** Light the batch from this direction and cast real shadows. */
  shadowLight?: { from: [number, number, number]; intensity: number };
};

// One instance per piece. All four layouts use the same geometry as the wholesale hero.
const layouts: BatchDesign['layouts'] = {
  1:   { columns: 1,  rows: 1,  span: 1.7,  elevation: .27, yaw: .31 },
  10:  { columns: 5,  rows: 2,  span: 5.08,  elevation: .55, yaw: .36 },
  50:  { columns: 10, rows: 5,  span: 10.65, elevation: .74, yaw: .26 },
  100: { columns: 10, rows: 10, span: 12.95, elevation: .71, yaw: .18 },
};
const mix = T.MathUtils.lerp;
const smooth = (p: number) => T.MathUtils.smootherstep(p, 0, 1);
const spacing = 1.62;

const knots: BatchDesign = { layouts, build: buildKnots };

export async function createBatchScene(canvas: HTMLCanvasElement, initial: number, signal: AbortSignal, design = knots) {
  const lighting = await printerAsset(PRINTER_STUDIO);
  if (signal.aborted) return;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setSize(canvas.width, canvas.height, false);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.09;
  const scene = new T.Scene();
  const environment = buildEnvironment(lighting);
  scene.environment = environment;
  scene.environmentIntensity = .62;
  const camera = new T.OrthographicCamera(-1,1,.75,-.75,.1,100);
  const floor = new T.Mesh(new T.PlaneGeometry(150,150), new T.MeshStandardMaterial({ color: 0x3a2a20, roughness: .86 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const key = new T.DirectionalLight(0xffebd3, 2.35);
  key.position.set(-4,7,4);
  const rim = new T.DirectionalLight(0xffbe82, 3.15);
  rim.position.set(3,4,-5);
  const glow = new T.PointLight(0xffb670, 12);
  scene.add(key, rim, glow);

  if (design.shadowLight) {
    key.intensity = design.shadowLight.intensity;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    floor.receiveShadow = key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.normalBias = .02;
  }
  function instances(geometry: T.BufferGeometry, material: T.Material) {
    const mesh = new T.InstancedMesh(geometry, material, 100);
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = !!design.shadowLight;
    scene.add(mesh);
    return mesh;
  }
  const parts = design.build(instances);

  function arrangement(n: number) {
    const { columns, rows } = design.layouts[n];
    return Array.from({length:100}, (_,i) => ({
      x: i < n ? (i%columns - (columns-1)/2) * spacing : 0,
      z: i < n ? (Math.floor(i/columns) - (rows-1)/2) * spacing : 0,
      size: Number(i < n),
    }));
  }
  let current = arrangement(initial);
  let view = {...design.layouts[initial]};
  let frame = 0;
  const instance = new T.Object3D();

  function render() {
    const {yaw, elevation, span} = view;
    const centre = .85;
    const distance = 35;
    camera.position.setFromSphericalCoords(distance, Math.PI/2-elevation, yaw);
    camera.position.y += centre;
    camera.lookAt(0,centre,0);
    camera.zoom = 1/span;
    camera.updateProjectionMatrix();
    glow.position.set(-span*.55,span*.5,-span*.68);
    glow.intensity = span*span*2.4;
    if (design.shadowLight) {
      const reach = span * 1.1;
      key.position.set(...design.shadowLight.from).multiplyScalar(span / 5);
      Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: .1, far: span * 4 });
      key.shadow.camera.updateProjectionMatrix();
    }
    let visible = 0;
    current.forEach(({size,x,z}) => {
      if (size < .001) return;
      instance.position.set(x,0,z);
      instance.rotation.y = yaw-.21 + (1-size)*.45;
      instance.scale.setScalar(size);
      instance.updateMatrix();
      for (const part of parts) part.setMatrixAt(visible,instance.matrix);
      visible++;
    });
    for (const part of parts) { part.count = visible; part.instanceMatrix.needsUpdate = true; }
    renderer.render(scene,camera);
  }

  function select(next: number, animate: boolean) {
    cancelAnimationFrame(frame);
    const start = performance.now();
    const from = current, to = arrangement(next);
    const a = view, b = design.layouts[next];
    function update(now: number) {
      const elapsed = animate ? Math.min(1,(now-start)/840) : 1;
      const t = smooth(elapsed);
      view = {...b, span: mix(a.span,b.span,t), yaw: mix(a.yaw,b.yaw,t), elevation: mix(a.elevation,b.elevation,t)};
      current = from.map((piece,i) => {
        const target = to[i];
        const enter = piece.size < .001, exit = !target.size;
        const scale = smooth((elapsed-(exit ? 0 : i/350))/.71);
        return {
          x: enter ? target.x : exit ? piece.x : mix(piece.x,target.x,t),
          z: enter ? target.z : exit ? piece.z : mix(piece.z,target.z,t),
          size: mix(piece.size,target.size,scale),
        };
      });
      render();
      if (elapsed < 1 && !signal.aborted) frame = requestAnimationFrame(update);
    }
    update(start);
  }

  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    for (const mesh of parts) { mesh.dispose(); mesh.geometry.dispose(); (mesh.material as T.Material).dispose(); }
    floor.geometry.dispose();floor.material.dispose();
    environment.dispose();
    renderer.dispose();
  }, {once:true});
  render();
  return { select };
}

function buildKnots(instances: Parameters<BatchDesign['build']>[0]) {
  const shadow = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 v; void main() {v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 v; void main(){float d=length(v-.5);gl_FragColor=vec4(.04,.02,.01,.88*(1.-smoothstep(.09,.49,d)));}',
  });
  const base = instances(new T.CylinderGeometry(.53,.54,.19,56).translate(0,.096,0),
    new T.MeshStandardMaterial({color:0x191615, metalness:.18, roughness:.76}));
  const edge = instances(new T.CylinderGeometry(.54,.54,.019,56).translate(0,.051,0),
    new T.MeshStandardMaterial({color:0xf4b655, metalness:.76, roughness:.27}));
  const form = new T.TorusKnotGeometry(.43,.109,128,16,2,3).rotateZ(Math.PI/2);
  form.computeBoundingBox();
  form.translate(0, .18 - form.boundingBox!.min.y, 0);
  const pieces = instances(form, new T.MeshStandardMaterial({metalness:.36, roughness:.32}));
  const shade = instances(new T.PlaneGeometry(2.46,2.15).rotateX(-Math.PI/2).translate(.12,.003,-.08), shadow);
  const colours = [0xf6ce8c,0xd74a15,0xf6e3bd,0x176365,0x8d3424];
  for (let i=0;i<100;i++) pieces.setColorAt(i,new T.Color(colours[(i + Math.floor(i/5)*2)%colours.length]));
  return [shade, base, edge, pieces];
}
