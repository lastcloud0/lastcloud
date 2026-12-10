"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import Lenis from "lenis";

const SVG = `<svg width="3672" height="2294" viewBox="0 0 3672 2294" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3665.75 454.394L1833.92 2286.53L5.41602 457.726C36.0688 300.439 86.7124 149.816 154.682 8.52344L813.049 666.999C845.701 441.064 950.987 239.123 1104.92 84.5014L1398.78 378.416C1286.83 490.383 1217.53 645.005 1217.53 816.289C1217.53 987.572 1278.84 1123.53 1379.46 1233.5C1386.12 1240.83 1392.79 1248.16 1399.45 1254.83C1405.45 1260.83 1412.11 1267.49 1418.77 1272.82C1528.72 1373.46 1675.32 1434.78 1835.92 1434.78C1996.51 1434.78 2161.77 1365.46 2273.72 1253.49C2385.67 1141.53 2454.97 986.906 2454.97 815.622C2454.97 644.339 2386.33 491.05 2275.05 379.082L2568.92 85.1678C2724.18 240.456 2830.13 445.063 2861.45 673.663L3520.49 14.5217C3586.46 152.482 3635.77 300.439 3665.75 454.394Z" fill="white"/></svg>`;

export default function LastcloudScene({ pausedRef }: { pausedRef?: { current: boolean } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 10);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const L = (color: number, x: number, y: number, z: number, i: number) => {
      const l = new THREE.PointLight(color, i, 0, 2);
      l.position.set(x, y, z);
      scene.add(l);
    };
    L(0x5b8cff, -6, 3, 4, 160); L(0xff5fa2, 6, -3, 4, 160); L(0x46e0c0, 0, 5, -4, 120); L(0xffffff, 0, 0, 7, 35);

    // ================= starfield background (ROLLBACK: set BG = false) =================
    const BG = true;
    const bgGroup = new THREE.Group();
    if (BG) {
      scene.add(bgGroup);
      const starLayer = (count: number, size: number, opacity: number, spread: number, depth: number) => {
        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);
        const c = new THREE.Color();
        for (let i = 0; i < count; i++) {
          pos[i * 3] = (Math.random() - 0.5) * spread;
          pos[i * 3 + 1] = (Math.random() - 0.5) * spread * 0.8;
          pos[i * 3 + 2] = -2 - Math.random() * depth;
          const r = Math.random();
          if (r < 0.12) c.setHSL(0.58, 0.55, 0.8);
          else if (r < 0.2) c.setHSL(0.09, 0.5, 0.82);
          else c.setHSL(0, 0, 0.7 + Math.random() * 0.3);
          col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        bgGroup.add(new THREE.Points(g, new THREE.PointsMaterial({
          size, vertexColors: true, transparent: true, opacity,
          depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true,
        })));
      };
      starLayer(2600, 0.03, 0.5, 46, 30);
      starLayer(700, 0.07, 0.8, 40, 26);
      starLayer(140, 0.14, 1.0, 34, 22);
    }
    // ==================================================================================

    // build the extruded, beveled glass logo
    const svgData = new SVGLoader().parse(SVG);
    const shapes: THREE.Shape[] = [];
    svgData.paths.forEach((p) => SVGLoader.createShapes(p).forEach((sh) => shapes.push(sh)));

    let minX = Infinity, maxX = -Infinity;
    shapes.forEach((sh) => sh.getPoints(8).forEach((pt) => { if (pt.x < minX) minX = pt.x; if (pt.x > maxX) maxX = pt.x; }));
    const W = maxX - minX;

    const geometry = new THREE.ExtrudeGeometry(shapes, {
      depth: W * 0.116, bevelEnabled: true, bevelThickness: W * 0.0239, bevelSize: W * 0.0171,
      bevelSegments: 12, curveSegments: 48, steps: 1,
    });
    geometry.center();
    geometry.computeBoundingBox();
    const gw = geometry.boundingBox!.max.x - geometry.boundingBox!.min.x;
    const norm = 293 / gw;
    geometry.scale(norm, norm, norm);
    geometry.computeVertexNormals();

    const material = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, metalness: 0, roughness: 0.04,
      transmission: 1, thickness: 2.6, ior: 1.5, dispersion: 6,
      iridescence: 1, iridescenceIOR: 1.3, iridescenceThicknessRange: [120, 460],
      clearcoat: 1, clearcoatRoughness: 0.05,
      attenuationColor: new THREE.Color(0xffffff), attenuationDistance: 5,
      envMapIntensity: 1.7, transparent: true,
    });

    // logo's own ultra-glossy glass: see-through body, bright colorful edges
    const logoMaterial = material.clone();
    logoMaterial.opacity = 1;
    logoMaterial.transmission = 1;
    logoMaterial.roughness = 0.0;
    logoMaterial.thickness = 1.2;
    logoMaterial.dispersion = 11;
    logoMaterial.iridescence = 1;
    logoMaterial.iridescenceThicknessRange = [200, 800];
    logoMaterial.clearcoat = 1;
    logoMaterial.clearcoatRoughness = 0.0;
    logoMaterial.envMapIntensity = 2.2;
    logoMaterial.needsUpdate = true;
    const mesh = new THREE.Mesh(geometry, logoMaterial);
    mesh.rotation.z = Math.PI;
    const group = new THREE.Group();
    group.add(mesh);
    group.scale.setScalar(0.0145);
    scene.add(group);

    // ---- voxel cube system (section-3 explode / reassemble) ----
    const dPath = SVG.match(/d="([^"]+)"/)![1];
    const gridW = 14, gridH = Math.round((gridW * 2294) / 3672);
    const rc = document.createElement("canvas");
    rc.width = gridW; rc.height = gridH;
    const rctx = rc.getContext("2d")!;
    rctx.setTransform(gridW / 3672, 0, 0, gridH / 2294, 0, 0);
    rctx.fillStyle = "#fff";
    rctx.fill(new Path2D(dPath));
    const pix = rctx.getImageData(0, 0, gridW, gridH).data;

    const cellVbW = 3672 / gridW, cellVbH = 2294 / gridH;
    const raws: [number, number][] = [];
    for (let row = 0; row < gridH; row++)
      for (let col = 0; col < gridW; col++)
        if (pix[(row * gridW + col) * 4 + 3] > 100)
          raws.push([(col + 0.5) * cellVbW, (row + 0.5) * cellVbH]);

    let bxMin = Infinity, bxMax = -Infinity, byMin = Infinity, byMax = -Infinity;
    raws.forEach(([x, y]) => { bxMin = Math.min(bxMin, x); bxMax = Math.max(bxMax, x); byMin = Math.min(byMin, y); byMax = Math.max(byMax, y); });
    const cX = (bxMin + bxMax) / 2, cY = (byMin + byMax) / 2, kk = 293 / (bxMax - bxMin);

    const N = raws.length;
    const cubes = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 4, 0.12), material, N);
    cubes.visible = false;
    const homes: THREE.Vector3[] = [], dirs: THREE.Vector3[] = [], dists: number[] = [], spins: THREE.Vector3[] = [];
    const cubeXY = cellVbW * kk * 0.95;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      const [rx, ry] = raws[i];
      homes.push(new THREE.Vector3(-(rx - cX) * kk, -(ry - cY) * kk, 0));
      dirs.push(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize());
      dists.push(120 + Math.random() * 260);
      spins.push(new THREE.Vector3(Math.random(), Math.random(), Math.random()).multiplyScalar(3));
      dummy.position.copy(homes[i]); dummy.scale.set(cubeXY, cubeXY, cubeXY); dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix(); cubes.setMatrixAt(i, dummy.matrix);
    }
    cubes.instanceMatrix.needsUpdate = true;
    group.add(cubes);

    // ---- OMNI (section 2) morph target: glowing gradient shader orb ----
    const omniGroup = new THREE.Group();
    omniGroup.visible = false;
    group.add(omniGroup);

    const orbUniforms = {
      iTime: { value: 0 },
      hue: { value: 0 },
      rot: { value: 0 },
      noiseScale: { value: 0.65 },
      innerRadius: { value: 0.1 },
      opacity: { value: 1 },
    };
    const orbVert = /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `;
    const orbFrag = /* glsl */ `
      precision highp float;
      uniform float iTime; uniform float hue; uniform float rot;
      uniform float noiseScale; uniform float innerRadius; uniform float opacity;
      varying vec2 vUv;
      vec3 rgb2yiq(vec3 c){ return vec3(dot(c,vec3(0.299,0.587,0.114)),dot(c,vec3(0.596,-0.274,-0.322)),dot(c,vec3(0.211,-0.523,0.312))); }
      vec3 yiq2rgb(vec3 c){ return vec3(c.x+0.956*c.y+0.621*c.z, c.x-0.272*c.y-0.647*c.z, c.x-1.106*c.y+1.703*c.z); }
      vec3 adjustHue(vec3 color, float hueDeg){ float r=radians(hueDeg); vec3 y=rgb2yiq(color); float ca=cos(r),sa=sin(r); y.yz=vec2(y.y*ca-y.z*sa,y.y*sa+y.z*ca); return yiq2rgb(y); }
      vec3 hash33(vec3 p3){ p3=fract(p3*vec3(0.1031,0.11369,0.13787)); p3+=dot(p3,p3.yxz+19.19); return -1.0+2.0*fract(vec3(p3.x+p3.y,p3.x+p3.z,p3.y+p3.z)*p3.zyx); }
      float snoise3(vec3 p){ const float K1=0.333333333; const float K2=0.166666667; vec3 i=floor(p+(p.x+p.y+p.z)*K1); vec3 d0=p-(i-(i.x+i.y+i.z)*K2); vec3 e=step(vec3(0.0),d0-d0.yzx); vec3 i1=e*(1.0-e.zxy); vec3 i2=1.0-e.zxy*(1.0-e); vec3 d1=d0-(i1-K2); vec3 d2=d0-(i2-K1); vec3 d3=d0-0.5; vec4 h=max(0.6-vec4(dot(d0,d0),dot(d1,d1),dot(d2,d2),dot(d3,d3)),0.0); vec4 n=h*h*h*h*vec4(dot(d0,hash33(i)),dot(d1,hash33(i+i1)),dot(d2,hash33(i+i2)),dot(d3,hash33(i+1.0))); return dot(vec4(31.316),n); }
      vec4 extractAlpha(vec3 c){ float a=max(max(c.r,c.g),c.b); return vec4(c.rgb/(a+1e-5),a); }
      const vec3 baseColor0=vec3(0.239,0.353,1.0); const vec3 baseColor1=vec3(0.616,0.0,1.0);
      const vec3 baseColor2=vec3(1.0,0.373,0.122); const vec3 baseColor3=vec3(0.0,0.0,0.0);
      float light1(float in_,float at,float d){ return in_/(1.0+d*at); }
      float light2(float in_,float at,float d){ return in_/(1.0+d*d*at); }
      vec4 draw(vec2 uv){
        vec3 c0=adjustHue(baseColor0,hue); vec3 c1=adjustHue(baseColor1,hue); vec3 c2=adjustHue(baseColor2,hue); vec3 c3=adjustHue(baseColor3,hue);
        float len=length(uv); float invLen=len>0.0?1.0/len:0.0;
        float pulse=sin(iTime*1.5)*0.02;
        float n0=snoise3(vec3(uv*noiseScale,iTime*0.5))*0.5+0.5;
        float r0=mix(mix(innerRadius+pulse,1.0,0.4),mix(innerRadius+pulse,1.0,0.6),n0);
        float d0=distance(uv,(r0*invLen)*uv); float v0=light1(1.0,10.0,d0); v0*=smoothstep(r0*1.05,r0,len);
        float cl=cos(atan(uv.y,uv.x)+iTime*2.0)*0.5+0.5;
        float a=iTime*-1.0; vec2 pos=vec2(cos(a),sin(a))*r0; float d=distance(uv,pos); float v1=light2(1.5,5.0,d); v1*=light1(1.0,50.0,d0);
        float v2=smoothstep(1.0,mix(innerRadius,1.0,n0*0.5),len); float v3=smoothstep(innerRadius,mix(innerRadius,1.0,0.5),len);
        vec3 col=mix(c1,c2,cl); col=mix(col,c0,n0); col=mix(c3,col,v0); col=(col+v1)*v2*v3; col=clamp(col,0.0,1.0);
        return extractAlpha(col);
      }
      void main(){
        vec2 uv=(vUv-0.5)*2.0;
        float s=sin(rot),c=cos(rot); uv=vec2(c*uv.x-s*uv.y,s*uv.x+c*uv.y);
        vec4 col=draw(uv);
        gl_FragColor=vec4(col.rgb*col.a, col.a*opacity);
      }
    `;
    const orb = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 260),
      new THREE.ShaderMaterial({
        uniforms: orbUniforms, vertexShader: orbVert, fragmentShader: orbFrag,
        transparent: true, depthWrite: false,
      })
    );
    omniGroup.add(orb);

    // ---- YouTube (section 4) morph target: red glass badge + white play triangle ----
    const roundedRectShape = (w: number, h: number, r: number) => {
      const s = new THREE.Shape();
      const x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      return s;
    };
    // rounded triangle path (play button) — rounds each corner with radius r
    const roundedTriangle = (pts: [number, number][], r: number) => {
      const path = new THREE.Path();
      for (let i = 0; i < 3; i++) {
        const prev = new THREE.Vector2(pts[(i + 2) % 3][0], pts[(i + 2) % 3][1]);
        const curr = new THREE.Vector2(pts[i][0], pts[i][1]);
        const next = new THREE.Vector2(pts[(i + 1) % 3][0], pts[(i + 1) % 3][1]);
        const p1 = curr.clone().add(prev.clone().sub(curr).normalize().multiplyScalar(r));
        const p2 = curr.clone().add(next.clone().sub(curr).normalize().multiplyScalar(r));
        if (i === 0) path.moveTo(p1.x, p1.y);
        else path.lineTo(p1.x, p1.y);
        path.quadraticCurveTo(curr.x, curr.y, p2.x, p2.y);
      }
      path.closePath();
      return path;
    };
    const ytGroup = new THREE.Group();
    ytGroup.visible = false;
    group.add(ytGroup);
    // glass badge with the play triangle carved out (engraved / 음각), same material as the logo
    const badgeShape = roundedRectShape(240, 168, 50);
    badgeShape.holes.push(roundedTriangle([[-26, -44], [-26, 44], [52, 0]], 18));
    const badgeGeo = new THREE.ExtrudeGeometry(badgeShape, {
      depth: 30, bevelEnabled: true, bevelThickness: 6, bevelSize: 6, bevelSegments: 5, curveSegments: 16,
    });
    badgeGeo.center();
    ytGroup.add(new THREE.Mesh(badgeGeo, material));

    const pinSec = document.querySelector<HTMLElement>(".pin-explode");
    const omniSec = document.querySelector<HTMLElement>(".pin-omni");
    const ytSec = document.querySelector<HTMLElement>(".pin-youtube");

    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let s = 0;
    const onScroll = () => {
      const max = document.body.scrollHeight - window.innerHeight;
      s = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    const animate = (now?: number) => {
      rafId = requestAnimationFrame(animate);
      if (pausedRef?.current) return; // overlay covering the screen -> skip render (perf)
      lenis.raf(now ?? performance.now());
      const t = clock.getElapsedTime();

      const targetX = 0.12 + s * 0.55 + Math.sin(t * 0.4) * 0.03;
      const targetY = -0.28 + s * Math.PI * 1.15 + Math.cos(t * 0.3) * 0.04;
      group.rotation.x += (targetX - group.rotation.x) * 0.06;
      group.rotation.y += (targetY - group.rotation.y) * 0.06;
      group.position.y += (Math.sin(t * 0.6) * 0.04 - group.position.y) * 0.05;

      if (BG) {
        bgGroup.rotation.y = t * 0.01 + s * 0.4;
        bgGroup.position.y = -s * 3.5;
      }

      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      camera.position.x = mouse.x * 0.9;
      camera.position.y = mouse.y * 0.9;
      camera.lookAt(0, 0, 0);

      // morph curve: ramp in (0-.35) / hold / ramp out (.65-1)
      const morphAmt = (pp: number) => {
        if (pp < 0.35) { const x = pp / 0.35; return x * x * (3 - 2 * x); }
        if (pp > 0.65) { const x = (1 - pp) / 0.35; return x * x * (3 - 2 * x); }
        return 1;
      };
      const secProg = (el: HTMLElement | null) => {
        if (!el) return 0;
        const total = el.offsetHeight - window.innerHeight;
        return total > 0 ? Math.max(0, Math.min(1, -el.getBoundingClientRect().top / total)) : 0;
      };

      // section-2 pin: morph logo into a glass ring + wave
      const p2 = secProg(omniSec);
      const inOmni = p2 > 0.001 && p2 < 0.999;
      const mO = inOmni ? morphAmt(p2) : 0;
      omniGroup.visible = inOmni && mO > 0.002;
      if (omniGroup.visible) {
        omniGroup.scale.setScalar(Math.max(0.001, mO));
        orbUniforms.iTime.value = t;
        orbUniforms.rot.value = t * 0.3;
        orbUniforms.opacity.value = mO;
        // face the camera with the logo's natural tilt (flat orb needs to face front)
        const tiltO = new THREE.Quaternion().setFromEuler(
          new THREE.Euler(0.12 + Math.sin(t * 0.4) * 0.03, -0.28 + Math.cos(t * 0.3) * 0.04, 0)
        );
        omniGroup.quaternion.copy(group.quaternion).invert().multiply(tiltO);
      }

      // section-4 pin: morph logo into a YouTube icon (badge faces the camera)
      const p4 = secProg(ytSec);
      const inYt = p4 > 0.001 && p4 < 0.999;
      const mY = inYt ? morphAmt(p4) : 0;
      ytGroup.visible = inYt && mY > 0.002;
      if (ytGroup.visible) {
        ytGroup.scale.setScalar(Math.max(0.001, mY));
        // natural resting tilt (like the logo's hero angle), minus the big scroll spin
        const tilt = new THREE.Quaternion().setFromEuler(
          new THREE.Euler(0.12 + Math.sin(t * 0.4) * 0.03, -0.28 + Math.cos(t * 0.3) * 0.04, 0)
        );
        ytGroup.quaternion.copy(group.quaternion).invert().multiply(tilt);
      }

      // logo shrinks away while morphing into ring or youtube icon
      mesh.scale.setScalar((inOmni || inYt) ? Math.max(0.0001, 1 - Math.max(mO, mY)) : 1);

      // section-3 pin: explode logo into cubes and reassemble
      let p = 0;
      if (pinSec) {
        const total = pinSec.offsetHeight - window.innerHeight;
        p = total > 0 ? -pinSec.getBoundingClientRect().top / total : 0;
        p = Math.max(0, Math.min(1, p));
      }
      const inPin = p > 0.001 && p < 0.999;
      mesh.visible = !inPin;
      cubes.visible = inPin;
      if (inPin) {
        let ex = Math.sin(p * Math.PI); ex *= ex;
        for (let i = 0; i < N; i++) {
          const h = homes[i], d = dirs[i], D = dists[i] * ex;
          dummy.position.set(h.x + d.x * D, h.y + d.y * D, h.z + d.z * D);
          dummy.scale.set(cubeXY, cubeXY, cubeXY);
          dummy.rotation.set(spins[i].x * ex, spins[i].y * ex, spins[i].z * ex);
          dummy.updateMatrix();
          cubes.setMatrixAt(i, dummy.matrix);
        }
        cubes.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      (window as unknown as { __lenis?: Lenis }).__lenis = undefined;
      lenis.destroy();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="scene-canvas" />;
}
