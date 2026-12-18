import { useEffect, useRef } from "react";
import * as THREE from "three";
import { soundEngine } from "../audio/soundEngine";
import type { JellyShape } from "../theme";

interface Props {
  jellyColor: string;
  shape: JellyShape;
  fullScreen?: boolean;
  targetX?: number; // normalized world offset (-2.3 left, 0 center, +2.3 right)
  targetY?: number;
  targetScale?: number;
  splitBurstKey?: number;
  interactive?: boolean;
  className?: string;
}

export function JellyCanvas({
  jellyColor,
  shape,
  fullScreen = false,
  targetX = 0,
  targetY = 0,
  targetScale = 1,
  splitBurstKey = 0,
  interactive = true,
  className = "w-full h-[360px] sm:h-[420px]",
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetColorRef = useRef(new THREE.Color(jellyColor));
  const shapeRef = useRef<JellyShape>(shape);
  const posRef = useRef({ x: targetX, y: targetY, scale: targetScale });
  const burstCountRef = useRef(splitBurstKey);

  useEffect(() => {
    targetColorRef.current.set(jellyColor);
  }, [jellyColor]);

  useEffect(() => {
    shapeRef.current = shape;
  }, [shape]);

  useEffect(() => {
    posRef.current = { x: targetX, y: targetY, scale: targetScale };
  }, [targetX, targetY, targetScale]);

  useEffect(() => {
    burstCountRef.current = splitBurstKey;
  }, [splitBurstKey]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = container.clientWidth || window.innerWidth || 800;
    const height = container.clientHeight || window.innerHeight || 600;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.1, fullScreen ? 6.6 : 5.6);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // 3-point glossy studio lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x3b1f6e, 1.45);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(3.4, 4.8, 4.6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.6);
    rimLight.position.set(-4.2, -2.5, 2.8);
    scene.add(rimLight);

    const specPoint = new THREE.PointLight(0xffffff, 2.4, 14);
    specPoint.position.set(-1.8, 2.4, 3.8);
    scene.add(specPoint);

    const mainMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(jellyColor),
      emissive: new THREE.Color(jellyColor),
      emissiveIntensity: 0.18,
      roughness: 0.06,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.46,
      reflectivity: 0.96,
      transparent: true,
      opacity: 0.95,
    });

    const accentMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.38,
    });

    const eyeMat = new THREE.MeshPhysicalMaterial({ color: 0x160a28, roughness: 0.04, clearcoat: 1.0 });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const bodyGroup = new THREE.Group();
    rootGroup.add(bodyGroup);

    const eyesGroup = new THREE.Group();
    const makeEye = (xOffset: number, scale = 1.0) => {
      const g = new THREE.Group();
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.13 * scale, 22, 22), eyeMat);
      pupil.scale.set(0.9, 1.15, 0.72);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.042 * scale, 12, 12), glintMat);
      glint.position.set(0.038 * scale, 0.042 * scale, 0.085 * scale);
      g.add(pupil, glint);
      g.position.set(xOffset, 0.12 * scale, 1.08 * scale);
      return g;
    };
    const leftEye = makeEye(-0.26);
    const rightEye = makeEye(0.26);
    eyesGroup.add(leftEye, rightEye);
    rootGroup.add(eyesGroup);

    // 4 mini baby jelly worker blobs (each with tiny eyes!) that orbit & expand in "split" mode
    const miniWorkers: Array<{ group: THREE.Group; phase: number }> = [];
    for (let i = 0; i < 4; i++) {
      const wg = new THREE.Group();
      const wBody = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 28), mainMat);
      wBody.scale.set(1.05, 0.95, 0.95);
      const wEyeL = makeEye(-0.07, 0.36);
      wEyeL.position.set(-0.07, 0.04, 0.25);
      const wEyeR = makeEye(0.07, 0.36);
      wEyeR.position.set(0.07, 0.04, 0.25);
      wg.add(wBody, wEyeL, wEyeR);
      wg.scale.setScalar(0.01);
      rootGroup.add(wg);
      miniWorkers.push({ group: wg, phase: (i * Math.PI) / 2 });
    }

    // Spawned droplets that pinch off right while dragging or bursting!
    const pinchedDrops: Array<{
      group: THREE.Group;
      vel: THREE.Vector3;
      life: number;
      returning: boolean;
    }> = [];

    function spawnPinchedDrop(origin: THREE.Vector3, dir: THREE.Vector3, size = 0.22) {
      const g = new THREE.Group();
      const m = new THREE.Mesh(new THREE.SphereGeometry(size, 22, 22), mainMat);
      m.scale.set(1.08, 0.94, 0.94);
      const e1 = makeEye(-size * 0.26, size * 1.4);
      e1.position.set(-size * 0.24, size * 0.1, size * 0.86);
      const e2 = makeEye(size * 0.26, size * 1.4);
      e2.position.set(size * 0.24, size * 0.1, size * 0.86);
      g.add(m, e1, e2);
      g.position.copy(origin);
      scene.add(g);
      pinchedDrops.push({ group: g, vel: dir.clone(), life: 1.8, returning: false });
    }

    let activeShape: JellyShape | null = null;
    let wobbleMeshes: Array<{ mesh: THREE.Mesh; origPos: Float32Array }> = [];

    function registerWobble(mesh: THREE.Mesh) {
      const posAttr = mesh.geometry.attributes.position as THREE.BufferAttribute;
      wobbleMeshes.push({ mesh, origPos: new Float32Array(posAttr.array) });
    }

    function buildShape(nextShape: JellyShape) {
      while (bodyGroup.children.length > 0) {
        const child = bodyGroup.children[0] as THREE.Mesh;
        child.geometry?.dispose?.();
        bodyGroup.remove(child);
      }
      wobbleMeshes = [];
      activeShape = nextShape;

      if (nextShape === "auditor") {
        // Plump, rounded sculpted teardrop / fountain pen badge (smooth curves, no sharp edges)
        const pts: THREE.Vector2[] = [];
        for (let i = 0; i <= 24; i++) {
          const t = i / 24;
          const y = -1.1 + t * 1.95;
          const r = Math.sin(Math.pow(t, 0.65) * Math.PI) * 0.98 + 0.04;
          pts.push(new THREE.Vector2(Math.max(0.01, r), y));
        }
        const nibGeo = new THREE.LatheGeometry(pts, 44);
        const nib = new THREE.Mesh(nibGeo, mainMat);
        nib.scale.set(1.0, 1.0, 0.72);
        registerWobble(nib);

        const cap = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.75, 16, 28), mainMat);
        cap.rotation.z = Math.PI / 2;
        cap.position.y = 0.95;
        registerWobble(cap);

        bodyGroup.add(nib, cap);
        eyesGroup.position.set(0, 0.08, -0.22);
      } else if (nextShape === "chart") {
        const heights = [0.75, 1.25, 0.98];
        const xs = [-0.7, 0, 0.7];
        heights.forEach((h, i) => {
          const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, h, 16, 28), mainMat);
          bar.position.set(xs[i], (h - 1.1) * 0.42, 0);
          registerWobble(bar);
          bodyGroup.add(bar);
        });
        eyesGroup.position.set(0, 0.14, -0.68);
      } else if (nextShape === "shield") {
        const shield = new THREE.Mesh(new THREE.SphereGeometry(1.1, 48, 48), mainMat);
        shield.scale.set(1.04, 1.12, 0.74);
        registerWobble(shield);
        const glossBand = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.08, 16, 40), accentMat);
        glossBand.position.z = 0.35;
        bodyGroup.add(shield, glossBand);
        eyesGroup.position.set(0, 0.06, -0.22);
      } else if (nextShape === "check") {
        const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.58, 16, 28), mainMat);
        leftArm.position.set(-0.4, -0.22, 0);
        leftArm.rotation.z = Math.PI / 4;
        registerWobble(leftArm);

        const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 1.28, 16, 28), mainMat);
        rightArm.position.set(0.32, 0.1, 0);
        rightArm.rotation.z = -Math.PI / 5;
        registerWobble(rightArm);

        bodyGroup.add(leftArm, rightArm);
        eyesGroup.position.set(0, 0.14, -0.72);
      } else if (nextShape === "question") {
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.24, 20, 44, Math.PI * 1.45), mainMat);
        arc.position.set(0, 0.34, 0);
        arc.rotation.z = -Math.PI * 0.22;
        registerWobble(arc);

        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.25, 28, 28), mainMat);
        dot.position.set(0, -0.82, 0);
        registerWobble(dot);

        bodyGroup.add(arc, dot);
        eyesGroup.position.set(0, 0.32, -0.72);
      } else {
        // Plump adorable jelly orb ("orb" or "split")
        const orb = new THREE.Mesh(new THREE.SphereGeometry(1.12, 56, 56), mainMat);
        orb.scale.set(1.08, 0.96, 0.96);
        registerWobble(orb);
        bodyGroup.add(orb);
        eyesGroup.position.set(0, 0, 0);
      }
    }

    buildShape(shapeRef.current);

    // Raycaster so full-screen canvas only grabs pointer when clicking the actual 3D jelly!
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const pointer = { x: 0, y: 0 };
    const drag = {
      active: false,
      startX: 0,
      startY: 0,
      pullX: 0,
      pullY: 0,
      velX: 0,
      velY: 0,
      lastSplitThreshold: 0,
      wobbleImpulse: 0,
    };

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      ndc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    };

    const onWindowMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointer.x = Math.max(-1, Math.min(1, nx));
      pointer.y = Math.max(-1, Math.min(1, ny));

      if (drag.active) {
        drag.pullX = Math.max(-2.2, Math.min(2.2, (e.clientX - drag.startX) / 110));
        drag.pullY = Math.max(-2.2, Math.min(2.2, -(e.clientY - drag.startY) / 110));
        const mag = Math.hypot(drag.pullX, drag.pullY);

        // Live split RIGHT WHILE DRAGGING when pulled beyond thresholds!
        const tier = Math.floor(mag / 0.48);
        if (tier > drag.lastSplitThreshold && tier <= 4) {
          drag.lastSplitThreshold = tier;
          const origin = rootGroup.position.clone().add(new THREE.Vector3(drag.pullX * 0.65, drag.pullY * 0.65, 0.3));
          const dir = new THREE.Vector3(drag.pullX * 0.11, drag.pullY * 0.11 + 0.04, 0.02);
          spawnPinchedDrop(origin, dir, 0.24);
          drag.wobbleImpulse = 0.6;
          soundEngine.playSplitPop();
        }
      }
    };

    const onWindowDown = (e: PointerEvent) => {
      if (!interactive) return;
      // Ignore clicks on buttons, inputs, links so UI controls always work cleanly
      const targetEl = e.target as HTMLElement | null;
      if (fullScreen && targetEl && targetEl.closest("button, a, input, select, textarea, label")) {
        return;
      }

      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(rootGroup, true);
      if (hits.length > 0 || !fullScreen) {
        drag.active = true;
        drag.startX = e.clientX;
        drag.startY = e.clientY;
        drag.lastSplitThreshold = 0;
        drag.wobbleImpulse = 0.45;
        soundEngine.playJellyWobble(0.8);
      }
    };

    const onWindowUp = () => {
      if (!drag.active) return;
      drag.velX = -drag.pullX * 0.32;
      drag.velY = -drag.pullY * 0.32;
      drag.wobbleImpulse = Math.min(1.0, 0.35 + Math.hypot(drag.pullX, drag.pullY) * 0.5);
      drag.active = false;
      soundEngine.playJellyWobble(1.2);
    };

    window.addEventListener("pointermove", onWindowMove);
    window.addEventListener("pointerdown", onWindowDown);
    window.addEventListener("pointerup", onWindowUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let lastSeenBurst = burstCountRef.current;
    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (shapeRef.current !== activeShape) {
        buildShape(shapeRef.current);
        drag.wobbleImpulse = 0.7;
      }

      // Trigger celebratory droplet burst when LAN Split button clicked
      if (burstCountRef.current !== lastSeenBurst) {
        lastSeenBurst = burstCountRef.current;
        for (let k = 0; k < 4; k++) {
          const ang = (k * Math.PI) / 2 + 0.3;
          spawnPinchedDrop(
            rootGroup.position.clone(),
            new THREE.Vector3(Math.cos(ang) * 0.09, Math.sin(ang) * 0.09 + 0.03, 0.02),
            0.22
          );
        }
        drag.wobbleImpulse = 0.9;
      }

      // Smoothly lerp jelly color
      mainMat.color.lerp(targetColorRef.current, 0.08);
      mainMat.emissive.lerp(targetColorRef.current, 0.08);

      // Spring rebound when released
      if (!drag.active) {
        drag.velX += -drag.pullX * 0.19;
        drag.velY += -drag.pullY * 0.19;
        drag.velX *= 0.8;
        drag.velY *= 0.8;
        drag.pullX += drag.velX;
        drag.pullY += drag.velY;
      }
      drag.wobbleImpulse *= 0.93;

      // Responsive horizontal travel so the jelly never goes off-edge on narrower viewports
      const safeSpan = fullScreen ? Math.min(1.0, Math.max(0.25, (camera.aspect - 0.55) / 1.15)) : 1.0;
      const desiredX = posRef.current.x * safeSpan + drag.pullX * 0.55;
      const desiredY = posRef.current.y + Math.sin(t * 2.2) * 0.09 + drag.pullY * 0.55;
      const desiredS = posRef.current.scale * (fullScreen && camera.aspect < 1.05 ? 0.76 : 1.0);

      rootGroup.position.x += (desiredX - rootGroup.position.x) * 0.085;
      rootGroup.position.y += (desiredY - rootGroup.position.y) * 0.085;
      const curScale = rootGroup.scale.x + (desiredS - rootGroup.scale.x) * 0.085;
      rootGroup.scale.setScalar(curScale);

      // Look toward cursor
      rootGroup.rotation.y += (pointer.x * 0.48 - rootGroup.rotation.y) * 0.09;
      rootGroup.rotation.x += (-pointer.y * 0.3 - rootGroup.rotation.x) * 0.09;

      // Juicy elastic squash-and-stretch + wobble pulse
      const pullAmt = Math.hypot(drag.pullX, drag.pullY);
      const wobbleOsc = Math.sin(t * 14.0) * drag.wobbleImpulse * 0.18;
      const stretch = 1 + pullAmt * 0.36 + wobbleOsc;
      const squash = 1 / Math.sqrt(Math.max(0.45, stretch));
      bodyGroup.scale.set(
        stretch * (1 + Math.sin(t * 3.1) * 0.03),
        squash * (1 + Math.cos(t * 2.7) * 0.03),
        squash
      );

      // Vertex-level organic wobble
      for (const { mesh, origPos } of wobbleMeshes) {
        const pos = mesh.geometry.attributes.position as THREE.BufferAttribute;
        const amp = 0.045 + drag.wobbleImpulse * 0.11;
        for (let i = 0; i < pos.count; i++) {
          const ox = origPos[i * 3];
          const oy = origPos[i * 3 + 1];
          const oz = origPos[i * 3 + 2];
          const wave = Math.sin(ox * 2.5 + t * 4.2) * Math.cos(oy * 2.3 + t * 3.4) * amp;
          pos.setXYZ(
            i,
            ox * (1 + wave) + drag.pullX * (oy + 1.1) * 0.18,
            oy * (1 + wave) + drag.pullY * (ox + 1.1) * 0.18,
            oz * (1 + wave)
          );
        }
        pos.needsUpdate = true;
      }

      // Eyes follow pointer & blink
      const blinkCycle = t % 3.6;
      const blinkScale = blinkCycle > 3.46 ? 0.1 : shapeRef.current === "check" ? 0.36 : 1.0;
      leftEye.scale.y += (blinkScale - leftEye.scale.y) * 0.35;
      rightEye.scale.y += (blinkScale - rightEye.scale.y) * 0.35;

      const eyeLookX = pointer.x * 0.17;
      const eyeLookY = pointer.y * 0.12;
      leftEye.position.x = -0.26 + eyeLookX;
      leftEye.position.y = 0.12 + eyeLookY;
      rightEye.position.x = 0.26 + eyeLookX;
      rightEye.position.y = 0.12 + eyeLookY;

      // Mini worker jelly characters split out smoothly in "split" mode
      const isSplit = shapeRef.current === "split";
      const workerRadius = isSplit ? 1.52 : 1.05;
      const workerTargetScale = isSplit ? 0.92 : 0.001;
      miniWorkers.forEach((mw, idx) => {
        const ang = t * (0.95 + idx * 0.15) + mw.phase;
        const tx = Math.cos(ang) * workerRadius;
        const ty = Math.sin(ang * 1.4) * (isSplit ? 0.85 : 0.3);
        const tz = Math.sin(ang) * 0.65;
        mw.group.position.lerp(new THREE.Vector3(tx, ty, tz), 0.08);
        const ns = mw.group.scale.x + (workerTargetScale - mw.group.scale.x) * 0.09;
        mw.group.scale.setScalar(ns);
        mw.group.rotation.y = pointer.x * 0.4;
      });

      // Animate live pinched-off baby jelly drops (bounce out then melt back into main jelly!)
      for (let i = pinchedDrops.length - 1; i >= 0; i--) {
        const d = pinchedDrops[i];
        d.life -= 0.014;
        if (d.life < 0.75) d.returning = true;

        if (d.returning) {
          d.group.position.lerp(rootGroup.position, 0.11);
          const dist = d.group.position.distanceTo(rootGroup.position);
          d.group.scale.setScalar(Math.min(1, dist * 0.9));
          if (dist < 0.35 || d.life <= 0) {
            scene.remove(d.group);
            pinchedDrops.splice(i, 1);
            drag.wobbleImpulse = Math.max(drag.wobbleImpulse, 0.28);
            continue;
          }
        } else {
          d.group.position.add(d.vel);
          d.vel.multiplyScalar(0.95);
          d.vel.y -= 0.002;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onWindowMove);
      window.removeEventListener("pointerdown", onWindowDown);
      window.removeEventListener("pointerup", onWindowUp);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [interactive, fullScreen]);

  return (
    <div
      ref={containerRef}
      className={`${className} ${fullScreen ? "pointer-events-none" : "cursor-grab active:cursor-grabbing select-none"}`}
    />
  );
}
