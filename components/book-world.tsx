"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const W = 2.9, H = 4, D = 0.34;

function pageEdges() {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#eef1ee"; g.fillRect(0, 0, 64, 256);
  for (let y = 0; y < 256; y += 4) {
    g.fillStyle = `rgba(70, 90, 100, ${0.12 + ((y * 7) % 11) / 60})`;
    g.fillRect(0, y, 64, 1.4);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export default function BookWorld({ cover, paused, onReady }: { cover: string; paused: boolean; onReady: (v: boolean) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useRef(paused);
  const redraw = useRef<() => void>(undefined);
  useEffect(() => {
    still.current = paused;
    redraw.current?.();
  }, [paused]);

  useEffect(() => {
    const el = canvas.current!, host = el.parentElement!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: el, antialias: true, alpha: true });
    } catch {
      return; // No WebGL: the flat cover stays.
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.45;
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);

    const key = new THREE.DirectionalLight("#fff3dc", 2.3);
    key.position.set(-3, 4, 6);
    const rim = new THREE.DirectionalLight("#35c6d4", 3);
    rim.position.set(5, 1.5, -2.5);
    scene.add(key, rim);

    const book = new THREE.Group();
    const board = new THREE.MeshPhysicalMaterial({ color: "#0a2a44", roughness: 0.45, clearcoat: 0.4 });
    const front = new THREE.Mesh(new RoundedBoxGeometry(W, H, 0.05, 3, 0.02), board);
    front.position.z = D / 2;
    const back = front.clone();
    back.position.z = -D / 2;
    const spine = new THREE.Mesh(new RoundedBoxGeometry(0.05, H, D + 0.05, 3, 0.02), board);
    spine.position.x = -W / 2 + 0.025;
    const edges = pageEdges();
    const side = edges.clone();
    side.rotation = Math.PI / 2;
    const paper = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ map, roughness: 0.9 });
    const right = paper(side), top = paper(edges);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(W - 0.12, H - 0.12, D - 0.05), [right, right, top, top, right, right]);
    const art = new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.3 });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.012, H - 0.012), art);
    face.position.z = D / 2 + 0.0262;
    book.add(front, back, spine, pages, face);
    scene.add(book);

    let raf = 0, alive = true, loaded = false;
    const aim = { x: 0, y: 0 }, now = { x: 0, y: 0 };
    const start = performance.now();
    const draw = (t: number) => {
      raf = 0;
      if (!alive || !loaded) return;
      const move = !still.current;
      const p = Number(host.style.getPropertyValue("--progress") || 0.5);
      now.x += (aim.x - now.x) * 0.07;
      now.y += (aim.y - now.y) * 0.07;
      const s = (t - start) / 1000;
      book.rotation.y = move ? 0.95 - p * 1.0 + now.x * 0.3 : 0.45;
      book.rotation.x = move ? 0.05 + now.y * 0.14 : 0.05;
      book.rotation.z = -0.03;
      book.position.y = move ? Math.sin(s * 1.1) * 0.07 : 0;
      renderer.render(scene, camera);
      if (move) raf = requestAnimationFrame(draw);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    redraw.current = kick;
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = Math.max(10.6, 8.6 / camera.aspect);
      camera.updateProjectionMatrix();
      kick();
    };
    const size = new ResizeObserver(resize);
    size.observe(host);
    const point = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      aim.x = THREE.MathUtils.clamp((e.clientX - r.left) / r.width - 0.5, -0.8, 0.8);
      aim.y = THREE.MathUtils.clamp((e.clientY - r.top) / r.height - 0.5, -0.8, 0.8);
    };
    addEventListener("pointermove", point, { passive: true });

    new THREE.TextureLoader().load(cover, (map) => {
      if (!alive) return map.dispose();
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      // Fill the cover without stretching artwork of another shape.
      const ratio = map.image.width / map.image.height / (W / H);
      if (ratio > 1) { map.repeat.x = 1 / ratio; map.offset.x = (1 - 1 / ratio) / 2; }
      else { map.repeat.y = ratio; map.offset.y = (1 - ratio) / 2; }
      art.map = map;
      art.needsUpdate = true;
      loaded = true;
      kick();
      onReady(true);
    });

    return () => {
      alive = false;
      onReady(false);
      cancelAnimationFrame(raf);
      size.disconnect();
      removeEventListener("pointermove", point);
      art.map?.dispose();
      [edges, side, board, art, right, top].forEach((x) => x.dispose());
      book.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
      room.dispose(); env.dispose(); pmrem.dispose(); renderer.dispose();
    };
  }, [cover, onReady]);

  return <canvas ref={canvas} aria-hidden="true" />;
}
