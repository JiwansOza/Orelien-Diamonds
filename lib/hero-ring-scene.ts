import * as THREE from "three";

function diamondGeometry() {
  const sides = 8;
  const vertices: number[] = [];
  const colors: number[] = [];
  const tone = new THREE.Color();
  const center = new THREE.Vector3(0, 0.03, 0);

  function row(radius: number, height: number, offset: number) {
    return Array.from({ length: sides }, (_, index) => {
      const angle = (index + offset) * Math.PI * 2 / sides;
      return new THREE.Vector3(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
    });
  }

  const table = row(0.29, 0.245, 0.5);
  const crown = row(0.41, 0.13, 0);
  const girdle = row(0.51, 0.035, 0.5);
  const lowerGirdle = row(0.505, 0.005, 0.5);
  const point = new THREE.Vector3(0, -0.44, 0);
  const tableCenter = new THREE.Vector3(0, 0.245, 0);
  const palette = [0xe8f4ff, 0xfcf7e7, 0xacbbc9, 0xffffff];

  function facet(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, color: number) {
    const normal = b.clone().sub(a).cross(c.clone().sub(a));
    const outward = a.clone().add(b).add(c).multiplyScalar(1 / 3).sub(center);
    const winding = normal.dot(outward) < 0 ? [a, c, b] : [a, b, c];
    tone.set(color);
    for (const vertex of winding) {
      vertices.push(vertex.x, vertex.y, vertex.z);
      colors.push(tone.r, tone.g, tone.b);
    }
  }

  for (let index = 0; index < sides; index++) {
    const next = (index + 1) % sides;
    facet(tableCenter, table[index], table[next], 0xf2f7ff);
    facet(table[index], crown[next], table[next], palette[index % 4]);
    facet(table[index], crown[index], crown[next], palette[(index + 1) % 4]);
    facet(crown[index], girdle[index], crown[next], palette[(index + 2) % 4]);
    facet(girdle[index], girdle[next], crown[next], palette[(index + 3) % 4]);
    facet(girdle[index], lowerGirdle[index], lowerGirdle[next], 0xe2eef6);
    facet(girdle[index], lowerGirdle[next], girdle[next], 0xe2eef6);
    facet(lowerGirdle[index], lowerGirdle[next], point, palette[index % 4]);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function makeRing() {
  // Procedural jewellery concept. The dimensions are for this render.
  const gold = new THREE.MeshStandardMaterial({ color: 0xe7a95c, metalness: 1, roughness: 0.16 });
  const gem = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, vertexColors: true, metalness: 0.3, roughness: 0.035,
    transmission: 0.35, ior: 2.417, thickness: 0.52, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.3,
  });

  const ring = new THREE.Group();
  const shank = new THREE.Mesh(new THREE.TorusGeometry(1.03, 0.112, 20, 100), gold);
  shank.scale.z = 1.35;
  ring.add(shank);

  const diamond = new THREE.Mesh(diamondGeometry(), gem);
  diamond.position.y = 1.37;
  diamond.rotation.y = Math.PI / 8;
  ring.add(diamond);

  const gallery = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.035, 10, 40), gold);
  gallery.rotation.x = Math.PI / 2;
  gallery.position.y = 1.16;
  ring.add(gallery);

  const prongTip = new THREE.SphereGeometry(0.053, 12, 10);
  for (const angle of [1, 3, 5, 7].map((index) => index * Math.PI / 4)) {
    const at = (radius: number, height: number) => new THREE.Vector3(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
    const end = at(0.439, 1.455);
    const curve = new THREE.CatmullRomCurve3([at(0.1, 0.99), at(0.32, 1.19), at(0.49, 1.38), end]);
    ring.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.04, 9), gold));
    const tip = new THREE.Mesh(prongTip, gold);
    tip.position.copy(end);
    ring.add(tip);
  }
  return ring;
}

function studioReflection(renderer: THREE.WebGLRenderer) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x282019);
  const panels: [number, number, [number, number, number], number, number][] = [
    [4.4, 2.5, [-3, 4, 4], 0xffe3bc, 5.5],
    [1.3, 5, [3, 1.2, 2.5], 0xeff6ff, 4.4],
    [5, 1.1, [-1, 3, -3], 0xffcb87, 5.8],
    [2.1, 3.8, [-4, -0.6, -1], 0xf0c4a1, 2.8],
    [3.5, 1.8, [0, -3, 3], 0xffead5, 1.5],
  ];
  for (const [width, height, position, color, intensity] of panels) {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) }),
    );
    panel.position.set(...position);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
  }
  const generator = new THREE.PMREMGenerator(renderer);
  const reflection = generator.fromScene(studio, 0.025);
  generator.dispose();
  for (const panel of studio.children as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[]) {
    panel.geometry.dispose();
    panel.material.dispose();
  }
  return reflection;
}

export function createHeroRing(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.13;
  renderer.setClearColor(0x000000, 0);
  renderer.transmissionResolutionScale = 0.5;

  const scene = new THREE.Scene();
  const reflection = studioReflection(renderer);
  scene.environment = reflection.texture;

  const ring = makeRing();
  scene.add(ring);

  const key = new THREE.DirectionalLight(0xfff0d5, 2.3);
  key.position.set(-4, 3, 5);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 20);
  camera.position.set(0, 0.21, 6.25);
  camera.lookAt(0, 0.21, 0);

  function resize(width: number, height: number) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, width < 600 ? 1.4 : 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function draw(progress: number) {
    ring.rotation.set(0.66 + progress * 0.35, -0.65 + progress * 1.38, -0.28 + progress * 0.56);
    ring.position.y = -0.025 + progress * 0.07;
    key.position.x = -4 + progress * 8;
    renderer.render(scene, camera);
  }

  function dispose() {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    ring.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        geometries.add(object.geometry);
        materials.add(object.material);
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    reflection.dispose();
    renderer.dispose();
  }

  return { resize, draw, dispose };
}
