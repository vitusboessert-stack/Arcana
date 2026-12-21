import {
  Scene,
  Color,
  Float32BufferAttribute,
  MathUtils,
  DoubleSide,
  OrthographicCamera,
  DirectionalLight,
  HemisphereLight,
  WebGLRenderer,
  Mesh,
  MeshStandardMaterial,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import url from "../assets/traveller.glb?url";
import type { standingStyle } from "./standing";

async function studio() {
  const { scene: model } = await new GLTFLoader().loadAsync(url);
  const scene = new Scene();
  scene.add(model, new HemisphereLight(0xfff9ff, 0xe1c8c2, 1.42));
  const key = new DirectionalLight(0xfff0df, 2.05);
  key.position.set(-3, 5, 5);
  const edge = new DirectionalLight(0xffe1bb, 2.5);
  edge.position.set(2, 3, -3);
  scene.add(key, edge);
  const camera = new OrthographicCamera(-0.768, 0.768, 1.024, -1.024, 0.1, 8);
  camera.position.set(0, 0.96, 4);
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(768, 1024, false);
  model.traverse((o) => {
    if (o instanceof Mesh) {
      o.material = o.material.clone();
      o.material.roughness = Math.max(o.material.roughness, 0.78);
      if (o.name === "Face") {
        const pos = o.geometry.attributes.position;
        const coverage = new Float32Array(pos.count);
        // Model space along the jaw, excluding lips and the back of the neck.
        for (let i = 0; i < pos.count; i++) {
          const x = Math.abs(pos.getX(i) / 0.24),
            y = pos.getY(i) / 0.24,
            z = pos.getZ(i) / 0.24;
          const cheek = 6.662 + 0.245 * Math.pow(x / 0.31, 2.1);
          const moustache = 6.808 - 0.069 * Math.pow(x / 0.155, 2);
          const lips = Math.hypot(x / 0.115, (y - 6.733) / 0.036);
          coverage[i] =
            MathUtils.smoothstep(z, 0.005, 0.115) *
            MathUtils.smoothstep(lips, 0.85, 1.38) *
            (1 -
              MathUtils.smoothstep(
                y,
                Math.max(cheek, moustache) - 0.044,
                Math.max(cheek, moustache) + 0.016,
              ));
        }
        o.userData.coverage = coverage;
        o.geometry.setAttribute(
          "color",
          new Float32BufferAttribute(new Float32Array(pos.count * 3), 3),
        );
        o.material.vertexColors = true;
      }
    }
  });
  return { model, renderer, camera, scene };
}
let ready: ReturnType<typeof studio> | undefined;
// Render only on appearance changes. Reuse one context across all portraits.
export async function renderModel(s: ReturnType<typeof standingStyle>) {
  const { model, renderer, camera, scene } = await (ready ??= studio().catch(
    (e) => {
      ready = undefined;
      throw e;
    },
  ));
  model.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const n = o.name,
      m = o.material as MeshStandardMaterial;
    o.visible = true;
    if (/^(Walnut|Ferrule|Fork|Satellite|Sunstone|Finial)/.test(n))
      o.visible = s.staff;
    if (n === "Halo") {
      o.visible = s.halo;
      o.rotation.x = 0.18;
    }
    if (/^(Lens|Temple|Bridge)/.test(n)) o.visible = s.visor;
    if (n.startsWith("Lens")) {
      m.transparent = true;
      m.opacity = 0.19;
      m.depthWrite = false;
    }
    if (/^(Hair_cap|Windswept|Loose_forelock|Side_lock)/.test(n)) {
      o.visible =
        s.haircut === 0 || (s.haircut === 4 && !/^(Loose|Windswept)/.test(n));
      m.color
        .set(s.hair)
        .multiplyScalar(
          m.name === "Ebony" ? 0.78 : m.name === "Indigo" ? 1.32 : 1,
        );
    }
    if (n.startsWith("Curl")) {
      o.visible = s.haircut === 4;
      m.color.set(s.hair).multiplyScalar(n.endsWith("3") ? 1.19 : 1);
    }
    if (n.startsWith("Brow")) m.color.set(s.hair);
    if (m.name === "Honey") m.color.set(s.skin);
    if (n === "Face") {
      const colors = o.geometry.attributes.color;
      const base = new Color(s.skin),
        beard = new Color(s.hair),
        shade = new Color();
      m.color.set(0xffffff);
      for (let i = 0; i < colors.count; i++) {
        shade
          .copy(base)
          .lerp(beard, s.stubble ? o.userData.coverage[i] * 0.33 : 0);
        colors.setXYZ(i, shade.r, shade.g, shade.b);
      }
      colors.needsUpdate = true;
    }
    if (m.name === "Iris") {
      m.color.set(s.iris);
      m.side = DoubleSide;
      o.visible = s.eyes !== 5;
      const scale = [1, 0.74, 1.22, 0.84, 0.5, 0, 1.08][s.eyes] ?? 1;
      o.scale.y = scale;
    }
    if (m.name === "Mulberry wool") m.color.set(s.cloak);
    if (/^(Belt_pouch|Flap|Stud)/.test(n)) o.visible = s.satchel;
    if (m.name === "Graphite") m.color.set(s.coat);
    if (m.name === "Night") m.color.set(s.pants);
  });
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL("image/webp", 0.95);
}
