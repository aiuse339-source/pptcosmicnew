/**
 * Zero-root WebGL 3D pill label using a crisp high-DPI CanvasTexture Sprite.
 *
 * Replaces @react-three/drei's <Html>, which calls ReactDOM.createRoot(...).unmount()
 * and target.removeChild(el) synchronously inside useLayoutEffect cleanup — triggering
 * React 19 "synchronously unmount a root while React was already rendering" and
 * NotFoundError removeChild errors whenever a <Canvas> unmounts or re-mounts.
 */
import { isValidElement, useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export type LabelTone = "amber" | "cyan" | "violet";

const TONES: Record<LabelTone, { border: string; text: string; bg: string }> = {
  amber: {
    border: "rgba(232,176,109,0.58)",
    text: "#e8b06d",
    bg: "rgba(2,3,7,0.86)",
  },
  cyan: {
    border: "rgba(127,212,230,0.48)",
    text: "#7fd4e6",
    bg: "rgba(2,3,7,0.82)",
  },
  violet: {
    border: "rgba(182,180,232,0.58)",
    text: "#d2c8ff",
    bg: "rgba(2,3,7,0.84)",
  },
};

function extractText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return extractText(node.props.children);
  return "";
}

function makeLabelTexture(text: string, tone: LabelTone): { tex: THREE.CanvasTexture; w: number; h: number } {
  const dpr = 2;
  const fontPx = 10;
  const padX = 10;
  const padY = 5;
  const track = 1.1;
  const upper = text.toUpperCase();

  const measure = document.createElement("canvas").getContext("2d")!;
  measure.font = `500 ${fontPx}px "IBM Plex Mono", ui-monospace, monospace`;

  let textW = 0;
  for (let i = 0; i < upper.length; i++) {
    textW += measure.measureText(upper[i]).width + (i < upper.length - 1 ? track : 0);
  }

  const w = Math.max(24, Math.ceil(textW + padX * 2));
  const h = fontPx + padY * 2 + 2;

  const c = document.createElement("canvas");
  c.width = w * dpr;
  c.height = h * dpr;
  const ctx = c.getContext("2d")!;
  ctx.scale(dpr, dpr);

  const pal = TONES[tone];
  const r = h / 2;

  // Rounded pill background
  ctx.beginPath();
  ctx.roundRect(0.75, 0.75, w - 1.5, h - 1.5, r);
  ctx.fillStyle = pal.bg;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = pal.border;
  ctx.stroke();

  // Crisp tracked uppercase text
  ctx.font = `500 ${fontPx}px "IBM Plex Mono", ui-monospace, monospace`;
  ctx.fillStyle = pal.text;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  let x = padX;
  const y = h / 2 + 0.5;
  for (let i = 0; i < upper.length; i++) {
    const ch = upper[i];
    ctx.fillText(ch, x, y);
    x += ctx.measureText(ch).width + track;
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return { tex, w, h };
}

const _wp = new THREE.Vector3();

export function SceneLabel({
  position,
  children,
  tone = "cyan",
  renderOrder = 20,
}: {
  position: [number, number, number];
  children: ReactNode;
  tone?: LabelTone;
  renderOrder?: number;
}) {
  const spriteRef = useRef<THREE.Sprite>(null);
  const { size } = useThree();
  const labelText = extractText(children);

  const { tex, w, h } = useMemo(() => makeLabelTexture(labelText, tone), [labelText, tone]);
  const mat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        depthTest: false,
      }),
    [tex]
  );

  useEffect(() => {
    return () => {
      mat.dispose();
      tex.dispose();
    };
  }, [mat, tex]);

  useFrame(({ camera }) => {
    const s = spriteRef.current;
    if (!s || size.height <= 0) return;
    s.getWorldPosition(_wp);
    const cam = camera as THREE.PerspectiveCamera;
    const dist = Math.max(0.01, cam.position.distanceTo(_wp));
    const fov = cam.fov || 45;
    const visibleH = 2 * dist * Math.tan((fov * Math.PI) / 360);
    const worldPerPx = visibleH / size.height;
    s.scale.set(w * worldPerPx, h * worldPerPx, 1);
  });

  return <sprite ref={spriteRef} position={position} material={mat} renderOrder={renderOrder} raycast={() => null} />;
}
