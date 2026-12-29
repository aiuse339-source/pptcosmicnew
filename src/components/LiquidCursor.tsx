/**
 * Liquid cursor reveal — custom WebGL shader.
 * A chain of 12 spring-following metaballs forms a liquid blob. Inside the blob a hidden
 * procedural deep-field (nebula + stars + distant galaxies) is revealed; the field gradient
 * refracts the image at the rim ("liquid glass"). Rendered at reduced resolution and only
 * while visible, so it stays GPU-light. Interactive elements ([data-liquid], buttons, links)
 * enlarge and intensify the reveal. Background stars in the world canvas are also pushed away
 * from the pointer (see World.tsx) — that's the background-distortion half of the effect.
 */
import { useEffect, useRef, useState } from "react";
import { nav, settings } from "@/state/store";
import { pointer } from "@/lib/pointer";

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec3 uP[12]; uniform float uInt;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return s; }
vec3 deep(vec2 uv){
  float asp = uRes.x/uRes.y;
  vec2 p = vec2(uv.x*asp, uv.y)*2.4 + vec2(uTime*0.01, 0.);
  float w = fbm(p + 1.7*fbm(p*1.3 - uTime*0.02));
  float m = fbm(p*2.1 + 7.3);
  vec3 col = vec3(0.012,0.02,0.07);
  col = mix(col, vec3(0.13,0.10,0.40), smoothstep(.30,.72,w));
  col = mix(col, vec3(0.46,0.33,0.78), smoothstep(.55,.92,w)*.75);
  col += vec3(0.22,0.60,0.88)*pow(smoothstep(.48,.85,m),2.2)*.7;
  col += vec3(1.0,0.74,0.55)*pow(smoothstep(.68,1.,fbm(p*3.4+2.)),3.)*.32;
  vec2 sp = vec2(uv.x*asp, uv.y)*70.; vec2 id=floor(sp); vec2 f=fract(sp)-.5;
  float r=h(id);
  float st = step(.9,r)*smoothstep(.26,.0,length(f+(vec2(h(id+3.1),h(id+7.7))-.5)*.5))*(.55+.45*sin(uTime*2.+r*40.));
  col += vec3(.85,.93,1.)*st*1.5;
  vec2 gp = vec2(uv.x*asp, uv.y)*11.; vec2 gid=floor(gp); vec2 gf=fract(gp)-.5;
  if(h(gid+11.3)>.78){
    float a=h(gid+2.)*3.14; mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));
    vec2 q=R*(gf-(vec2(h(gid+5.),h(gid+9.))-.5)*.5); q.x*=2.8;
    col += mix(vec3(1.,.82,.6),vec3(.6,.8,1.),h(gid))*exp(-dot(q,q)*80.)*1.0;
  }
  return col;
}
void main(){
  vec2 px = gl_FragCoord.xy;
  float f=0.; vec2 g=vec2(0.);
  for(int i=0;i<12;i++){
    vec2 d = px - uP[i].xy; float r2 = uP[i].z*uP[i].z;
    float s = r2/(dot(d,d)+1.0);
    f += s; g += -2.0*d*s*s/max(r2,1.0);
  }
  if(f < 0.55){ gl_FragColor = vec4(0.); return; }
  float warp = (fbm(px*0.02 + uTime*0.35) - 0.5) * 0.6;
  float fw = f * (1.0 + warp);
  float mask = smoothstep(0.82, 1.14, fw);
  float rim = smoothstep(0.66, 0.96, fw) * (1.0 - smoothstep(0.96, 1.35, fw));
  vec2 uv = px / uRes;
  vec3 img = deep(uv + g * 150.0 / uRes);
  float a = mask * uInt;
  float ra = rim * uInt * 0.55;
  vec3 col = img * a + vec3(0.51,0.91,1.0) * ra;
  gl_FragColor = vec4(col, clamp(a + ra, 0., 1.));
}`;

const N = 12;

export default function LiquidCursor() {
  const ref = useRef<HTMLCanvasElement>(null);
  const tier = settings.use((s) => s.tier);
  const reduced = settings.use((s) => s.reducedMotion);
  const entered = settings.use((s) => s.entered);
  const [epoch, setEpoch] = useState(0);

  // pointer tracking (always on: drives `hot` state for the shared shaders)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.nx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ny = -((e.clientY / window.innerHeight) * 2 - 1);
      pointer.inside = 1;
      const el = e.target as Element | null;
      pointer.hot = el && el.closest && el.closest("[data-liquid],button,a,input,[role=button],[role=tab]") ? 1 : 0;
    };
    const leave = () => (pointer.inside = 0);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
    };
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || reduced || tier === "2d" || !entered) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true, powerPreference: "low-power" });
    if (!gl || gl.isContextLost()) return;
    // survive GPU context loss: allow restore, then rebuild everything
    const onLost = (e: Event) => e.preventDefault();
    const onRestored = () => setEpoch((n) => n + 1);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uP = gl.getUniformLocation(prog, "uP");
    const uInt = gl.getUniformLocation(prog, "uInt");

    const res = tier === "high" ? 0.6 : tier === "medium" ? 0.45 : 0.32;
    let W = 1;
    let H = 1;
    const resize = () => {
      W = Math.max(2, Math.round(window.innerWidth * res));
      H = Math.max(2, Math.round(window.innerHeight * res));
      canvas.width = W;
      canvas.height = H;
      gl.viewport(0, 0, W, H);
      gl.uniform2f(uRes, W, H);
    };
    resize();
    window.addEventListener("resize", resize);

    const xs = new Float32Array(N);
    const ys = new Float32Array(N);
    const data = new Float32Array(N * 3);
    let scale = 1;
    let inten = 0;
    let visible = false;
    let started = false;
    let last = performance.now();
    let id = 0;
    const loop = (now: number) => {
      id = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!started && pointer.inside) {
        xs.fill(pointer.x);
        ys.fill(pointer.y);
        started = true;
      }
      if (!started) return;
      const hero = nav.get().index === 0;
      const targetInt = pointer.inside ? (pointer.hot ? 1 : hero ? 0.95 : 0.6) : 0;
      inten += (targetInt - inten) * (1 - Math.exp(-dt * 6));
      scale += ((pointer.hot ? 1.4 : 1) - scale) * (1 - Math.exp(-dt * 8));
      if (inten < 0.01) {
        if (visible) {
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          visible = false;
        }
        return;
      }
      visible = true;
      xs[0] += (pointer.x - xs[0]) * (1 - Math.exp(-dt * 20));
      ys[0] += (pointer.y - ys[0]) * (1 - Math.exp(-dt * 20));
      for (let i = 1; i < N; i++) {
        const k = 1 - Math.exp(-dt * (15 - i * 0.7));
        xs[i] += (xs[i - 1] - xs[i]) * k;
        ys[i] += (ys[i - 1] - ys[i]) * k;
      }
      const speed = Math.hypot(pointer.x - xs[0], pointer.y - ys[0]);
      const base = 64 * scale * (0.62 + Math.min(speed / 140, 0.75));
      for (let i = 0; i < N; i++) {
        data[i * 3] = xs[i] * res;
        data[i * 3 + 1] = (window.innerHeight - ys[i]) * res;
        data[i * 3 + 2] = base * res * (1 - i / (N * 1.2));
      }
      gl.uniform3fv(uP, data);
      gl.uniform1f(uInt, inten);
      gl.uniform1f(uTime, now / 1000);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    id = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      if (!gl.isContextLost()) {
        gl.deleteProgram(prog);
        gl.deleteBuffer(buf);
      }
    };
  }, [tier, reduced, entered, epoch]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[8] h-full w-full" />;
}
