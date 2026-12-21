import {
  Scene,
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
    if (/^(Lens|Temple_00[12]|Bridge)/.test(n)) o.visible = s.visor;
    if (/^(Hair_cap|Windswept|Loose_forelock|Temple$)/.test(n)) {
      o.visible = s.haircut === 0;
      m.color.set(s.hair);
    }
    if (n.startsWith("Brow")) m.color.set(s.hair);
    if (m.name === "Honey") m.color.set(s.skin);
    if (m.name === "Iris") {
      m.color.set(s.iris);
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
