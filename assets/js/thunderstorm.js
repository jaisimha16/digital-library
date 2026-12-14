/* ==========================================================================
   DIGITAL LIBRARY — REAL-TIME 3D THUNDERSTORM ENVIRONMENT
   Three.js / WebGL · cinematic Asgard storm · electric-blue lightning
   --------------------------------------------------------------------------
   - 3D cloud layers with depth and slow drift
   - Hundreds of electric spark particles with real 3D depth
   - Procedural branching lightning bolts at varying distances
   - Lightning flash illuminating nearby clouds, sparks and Asgard
   - Distant golden Asgard architectural silhouettes
   - Subtle camera drift + pointer parallax
   - Mobile quality tiers, pause when hidden, theme-aware
   - Graceful static fallback (the CSS gradient) if WebGL is unavailable
   ========================================================================== */

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

(function () {
  "use strict";

  const host = document.getElementById("thunder-bg");
  if (!host) return;

  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  /* WebGL availability */
  function webglAvailable() {
    try {
      const canvas = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")));
    } catch (e) {
      return false;
    }
  }
  if (!webglAvailable()) return;

  /* ------------------------------------------------------------------ */
  /*  CONFIG                                                           */
  /* ------------------------------------------------------------------ */
  const isMobile = window.innerWidth < 768;
  const QUALITY = {
    dpr: Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75),
    cloudLayers: isMobile ? 2 : 3,
    planesPerLayer: isMobile ? 3 : 4,
    bolts: isMobile ? 6 : 10,
    antialias: !isMobile,
    strikeMin: isMobile ? 4 : 2,
    strikeMax: isMobile ? 8 : 6,
    sparks: isMobile ? 260 : 700,
    sparkHalo: !isMobile
  };

  const rand = (min, max) => min + Math.random() * (max - min);

  /* Seeded pseudo-random for repeatable textures */
  function makeRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  /* ------------------------------------------------------------------ */
  /*  RENDERER / SCENE / CAMERA                                          */
  /* ------------------------------------------------------------------ */
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070b14, 0.0028);

  const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 1200);
  camera.position.set(0, 5, 90);

  const renderer = new THREE.WebGLRenderer({
    antialias: QUALITY.antialias,
    alpha: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(QUALITY.dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);

  /* ------------------------------------------------------------------ */
  /*  PROCEDURAL TEXTURES                                               */
  /* ------------------------------------------------------------------ */
  function makeCloudTexture(seed) {
    const w = 512, h = 256;
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    const random = makeRandom(seed);
    ctx.clearRect(0, 0, w, h);
    ctx.filter = "blur(16px)";
    for (let i = 0; i < 30; i++) {
      const x = random() * w;
      const y = h * 0.3 + random() * h * 0.5;
      const r = 26 + random() * 90;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(176, 200, 230, 0.24)");
      g.addColorStop(0.55, "rgba(110, 140, 180, 0.12)");
      g.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeBoltTexture(seed) {
    const w = 256, h = 512;
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    const random = makeRandom(seed);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    function strokePath(points, width, color, shadow, blur) {
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.shadowColor = shadow;
      ctx.shadowBlur = blur;
      ctx.stroke();
    }

    function drawBranch(x, y, dir, length, width, depth) {
      let px = x, py = y, a = dir * (0.45 + random() * 0.55);
      const steps = 6 + Math.floor(random() * 6);
      const seg = length / steps;
      const points = [[px, py]];
      for (let i = 0; i < steps; i++) {
        a += (random() - 0.5) * 0.75;
        px += Math.sin(a) * seg;
        py += Math.cos(a) * seg;
        points.push([px, py]);
      }
      strokePath(points, Math.max(0.6, width * 1.7), "rgba(54, 189, 248, 0.75)", "rgba(54, 189, 248, 0.95)", 18);
      strokePath(points, Math.max(0.4, width * 0.5), "rgba(180, 240, 255, 0.95)", "rgba(180, 240, 255, 0.95)", 8);
      if (depth > 0 && random() < 0.5) {
        const last = points[points.length - 1];
        drawBranch(last[0], last[1], random() < 0.5 ? 1 : -1, length * 0.5, width * 0.6, depth - 1);
      }
    }

    function drawBolt(x, y, angle, length, width, depth) {
      let px = x, py = y, a = angle;
      const steps = 14 + Math.floor(random() * 10);
      const seg = length / steps;
      const points = [[px, py]];
      for (let i = 0; i < steps; i++) {
        a += (random() - 0.5) * 0.6;
        px += Math.sin(a) * seg;
        py += Math.cos(a) * seg;
        points.push([px, py]);
      }

      /* Main trunk: wide cyan glow then a blue-white electrical core */
      strokePath(points, width * 4, "rgba(54, 189, 248, 0.95)", "rgba(54, 189, 248, 1)", 34);
      strokePath(points, Math.max(0.9, width * 1.15), "rgba(234, 246, 255, 1)", "rgba(234, 246, 255, 1)", 18);

      /* Natural irregular forking along the trunk */
      if (depth > 0) {
        for (let i = 2; i < points.length - 2; i++) {
          if (random() < 0.26) {
            const dir = random() < 0.5 ? 1 : -1;
            drawBranch(points[i][0], points[i][1], dir, length * (0.16 + random() * 0.24), width * 0.55, depth - 1);
          }
        }
      }
    }

    drawBolt(w * 0.5, 4, (random() - 0.5) * 0.35, h * 0.88, 1.7, 3);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeGlowTexture(colorInner, colorOuter) {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext("2d");
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, colorInner);
    g.addColorStop(0.4, colorOuter);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /* ------------------------------------------------------------------ */
  /*  CLOUD LAYERS                                                      */
  /* ------------------------------------------------------------------ */
  const clouds = [];
  const cloudTextures = [makeCloudTexture(11), makeCloudTexture(47), makeCloudTexture(83)];
  const cloudTints = [0x334565, 0x2a3a56, 0x1d2c47];

  for (let layer = 0; layer < QUALITY.cloudLayers; layer++) {
    const z = -20 - layer * 55;
    const y = 6 + layer * 9;
    const opacity = 0.66 - layer * 0.07;
    for (let i = 0; i < QUALITY.planesPerLayer; i++) {
      const tex = cloudTextures[(layer + i) % cloudTextures.length];
      const material = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        opacity: opacity,
        color: new THREE.Color(cloudTints[layer % cloudTints.length])
      });
      const geo = new THREE.PlaneGeometry(340, 150);
      const mesh = new THREE.Mesh(geo, material);
      mesh.position.set((i - (QUALITY.planesPerLayer - 1) / 2) * 130 + rand(-25, 25), y + rand(-8, 8), z + rand(-14, 14));
      scene.add(mesh);
      clouds.push({
        mesh,
        baseColor: material.color.clone(),
        baseOpacity: opacity,
        speed: 1.1 + Math.random() * 1.3 + layer * 0.4,
        range: 145,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /*  ASGARD SKYLINE                                                    */
  /* ------------------------------------------------------------------ */
  const asgardStone = new THREE.MeshBasicMaterial({ color: 0x0a1322 });
  const asgardGold = new THREE.LineBasicMaterial({ color: 0xd6ad60, transparent: true, opacity: 0.44 });
  const asgardStoneBase = asgardStone.color.clone();
  const asgardFlashTint = new THREE.Color(0x36bdf8);

  (function buildAsgard() {
    const group = new THREE.Group();
    group.position.set(0, -26, -230);

    const stone = asgardStone;
    const goldLine = asgardGold;
    const random = makeRandom(2026);

    for (let i = 0; i < 9; i++) {
      const w = 8 + random() * 10;
      const h = 34 + random() * 70;
      const geo = new THREE.BoxGeometry(w, h, 8);
      const tower = new THREE.Mesh(geo, stone);
      tower.position.set((i - 4) * 30 + (random() - 0.5) * 10, h / 2, (random() - 0.5) * 12);
      group.add(tower);

      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), goldLine);
      edges.position.copy(tower.position);
      group.add(edges);

      if (i % 2 === 0) {
        const spireH = 16 + random() * 14;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(w * 0.42, spireH, 4), stone);
        spire.position.set(tower.position.x, h + spireH / 2, tower.position.z);
        group.add(spire);
        const sEdges = new THREE.LineSegments(new THREE.EdgesGeometry(spire.geometry), goldLine);
        sEdges.position.copy(spire.position);
        group.add(sEdges);
      }
    }

    /* Rainbow-bridge style arc */
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(90, 2.2, 8, 48, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x0d1a2c })
    );
    arc.position.set(0, 6, -30);
    group.add(arc);
    const arcEdges = new THREE.LineSegments(new THREE.EdgesGeometry(arc.geometry), goldLine);
    arcEdges.position.copy(arc.position);
    group.add(arcEdges);

    /* Soft golden halo behind the city */
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeGlowTexture("rgba(214,173,96,0.35)", "rgba(214,173,96,0.06)"),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.68
    }));
    halo.scale.set(360, 180, 1);
    halo.position.set(0, 30, -20);
    group.add(halo);

    scene.add(group);
  })();

  /* ------------------------------------------------------------------ */
  /*  ELECTRIC SPARK PARTICLES                                          */
  /*  One BufferGeometry + Points; all motion and lightning reactions   */
  /*  run in the vertex shader so nothing allocates per frame.          */
  /* ------------------------------------------------------------------ */
  const SPARK_COUNT = QUALITY.sparks;
  const sparkPositions = new Float32Array(SPARK_COUNT * 3);
  const sparkSizes = new Float32Array(SPARK_COUNT);
  const sparkPhases = new Float32Array(SPARK_COUNT);
  const sparkSpeeds = new Float32Array(SPARK_COUNT);
  const sparkBrightness = new Float32Array(SPARK_COUNT);

  for (let i = 0; i < SPARK_COUNT; i++) {
    const depth = Math.pow(Math.random(), 0.7); /* more sparks far away */
    sparkPositions[i * 3] = rand(-160, 160);
    sparkPositions[i * 3 + 1] = rand(-15, 70);
    sparkPositions[i * 3 + 2] = -10 - depth * 170;
    sparkSizes[i] = rand(6, 18) * (0.6 + depth * 0.9);
    sparkPhases[i] = Math.random() * Math.PI * 2;
    sparkSpeeds[i] = rand(0.3, 1.2);
    sparkBrightness[i] = Math.random() < 0.08 ? rand(1.55, 2.3) : rand(0.5, 1.15);
  }

  const sparkGeometry = new THREE.BufferGeometry();
  sparkGeometry.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
  sparkGeometry.setAttribute("aSize", new THREE.BufferAttribute(sparkSizes, 1));
  sparkGeometry.setAttribute("aPhase", new THREE.BufferAttribute(sparkPhases, 1));
  sparkGeometry.setAttribute("aSpeed", new THREE.BufferAttribute(sparkSpeeds, 1));
  sparkGeometry.setAttribute("aBright", new THREE.BufferAttribute(sparkBrightness, 1));

  const sparkUniforms = {
    uTime: { value: 0 },
    uFlash: { value: 0 },
    uStrike: { value: new THREE.Vector3(0, 20, -60) },
    uPixelRatio: { value: QUALITY.dpr }
  };

  const SPARK_VERTEX = `
    attribute float aSize;
    attribute float aPhase;
    attribute float aSpeed;
    attribute float aBright;
    uniform float uTime;
    uniform float uFlash;
    uniform vec3 uStrike;
    uniform float uPixelRatio;
    uniform float uSizeScale;
    varying float vGlow;
    varying float vDepth;
    void main() {
      vec3 p = position;
      p.x += sin(uTime * aSpeed + aPhase) * 2.6;
      p.y += cos(uTime * aSpeed * 0.8 + aPhase * 1.7) * 1.8;

      /* subtle outward energy reaction when lightning strikes */
      vec3 dir = normalize(vec3(position.x, position.y - 10.0, position.z));
      p += dir * uFlash * (6.0 + aBright * 4.0);

      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_Position = projectionMatrix * mv;

      float dist = distance(position, uStrike);
      float near = smoothstep(150.0, 10.0, dist);
      float twinkle = 0.55 + 0.45 * sin(uTime * (2.0 + aSpeed * 3.0) + aPhase);
      vGlow = aBright * twinkle + uFlash * near * 2.2;
      vDepth = clamp(1.0 - (-mv.z) / 260.0, 0.15, 1.0);

      gl_PointSize = aSize * uSizeScale * uPixelRatio * (140.0 / max(1.0, -mv.z)) * (1.0 + uFlash * 0.5);
    }
  `;

  const SPARK_FRAGMENT = `
    uniform float uAlphaScale;
    varying float vGlow;
    varying float vDepth;
    void main() {
      vec2 uv = gl_PointCoord - 0.5;
      float d = length(uv);
      float core = smoothstep(0.5, 0.05, d);
      float glow = pow(core, 2.2);
      vec3 cyan = vec3(0.21, 0.74, 0.97);
      vec3 white = vec3(0.92, 0.97, 1.0);
      vec3 col = mix(cyan, white, clamp(vGlow - 0.6, 0.0, 1.0));
      float alpha = glow * vDepth * clamp(vGlow, 0.0, 1.6) * uAlphaScale;
      gl_FragColor = vec4(col, alpha);
    }
  `;

  function makeSparkMaterial(sizeScale, alphaScale) {
    return new THREE.ShaderMaterial({
      uniforms: Object.assign({ uSizeScale: { value: sizeScale }, uAlphaScale: { value: alphaScale } }, sparkUniforms),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: SPARK_VERTEX,
      fragmentShader: SPARK_FRAGMENT
    });
  }

  const sparkPoints = new THREE.Points(sparkGeometry, makeSparkMaterial(1, 0.72));
  scene.add(sparkPoints);

  /* Soft halo pass reusing the same geometry for a glow / trail feel */
  let sparkHalo = null;
  if (QUALITY.sparkHalo) {
    sparkHalo = new THREE.Points(sparkGeometry, makeSparkMaterial(3.2, 0.22));
    scene.add(sparkHalo);
  }

  /* ------------------------------------------------------------------ */
  /*  LIGHTNING BOLTS                                                   */
  /* ------------------------------------------------------------------ */
  const boltTextures = [makeBoltTexture(5), makeBoltTexture(19), makeBoltTexture(37), makeBoltTexture(61)];
  const bolts = [];

  for (let i = 0; i < QUALITY.bolts; i++) {
    const material = new THREE.MeshBasicMaterial({
      map: boltTextures[i % boltTextures.length],
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    mesh.visible = false;
    scene.add(mesh);
    bolts.push({ mesh, active: false, elapsed: 0, duration: 1 });
  }

  /* Reusable atmospheric glow pulse at the strike point */
  const pulse = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowTexture("rgba(120, 220, 255, 0.5)", "rgba(54, 189, 248, 0.12)"),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0
  }));
  pulse.position.set(0, 30, -60);
  pulse.scale.set(220, 180, 1);
  pulse.visible = false;
  scene.add(pulse);

  let flash = 0;
  const flashColor = new THREE.Color(0x8adfff);

  function strikeRandom() {
    const available = bolts.filter(function (b) { return !b.active; });
    if (!available.length) return;
    const bolt = available[Math.floor(Math.random() * available.length)];

    /* Distance tiers: distant / mid / foreground */
    const roll = Math.random();
    let depth, scaleH, flashPower, duration;
    if (roll < 0.3) {
      depth = rand(0.75, 1);
      scaleH = rand(55, 95);
      flashPower = rand(0.25, 0.45);
      duration = rand(0.4, 0.8);
    } else if (roll < 0.85) {
      depth = rand(0.3, 0.7);
      scaleH = rand(90, 150);
      flashPower = rand(0.5, 0.8);
      duration = rand(0.5, 1.0);
    } else {
      depth = rand(0, 0.2);
      scaleH = rand(170, 230);
      flashPower = rand(0.85, 1);
      duration = rand(0.7, 1.3);
    }
    const scaleW = scaleH * 0.5;

    bolt.mesh.material.map = boltTextures[Math.floor(Math.random() * boltTextures.length)];
    bolt.mesh.material.needsUpdate = true;
    bolt.mesh.position.set(rand(-120, 120), depth > 0.5 ? rand(18, 48) : rand(6, 34), -20 - depth * 130);
    bolt.mesh.scale.set(scaleW, scaleH, 1);
    bolt.mesh.visible = true;
    bolt.active = true;
    bolt.elapsed = 0;
    bolt.duration = duration;

    flash = Math.min(1, flashPower + 0.15);
    sparkUniforms.uStrike.value.copy(bolt.mesh.position);
    pulse.position.copy(bolt.mesh.position);
  }

  function boltEnvelope(t, duration) {
    if (t > duration) return 0;
    const fadeIn = Math.min(1, t / 0.06);
    const decay = 1 - t / duration;
    const flicker = 0.55 + 0.45 * Math.sin(t * 42);
    return Math.max(0, fadeIn * decay * flicker);
  }

  let nextStrike = rand(1.5, 3);

  /* ------------------------------------------------------------------ */
  /*  CAMERA & POINTER                                                  */
  /* ------------------------------------------------------------------ */
  const pointer = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  window.addEventListener("pointermove", function (e) {
    target.x = (e.clientX / window.innerWidth - 0.5) * 2;
    target.y = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  /* ------------------------------------------------------------------ */
  /*  RESIZE                                                            */
  /* ------------------------------------------------------------------ */
  let resizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      const w = window.innerWidth, h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }, 150);
  });

  /* ------------------------------------------------------------------ */
  /*  RENDER LOOP                                                       */
  /* ------------------------------------------------------------------ */
  const clock = new THREE.Clock();
  let rafId = null;

  function isLightTheme() {
    return document.documentElement.getAttribute("data-theme") === "light";
  }

  function animate() {
    rafId = requestAnimationFrame(animate);
    if (document.hidden || isLightTheme()) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    /* Spark energy field (all motion runs on the GPU) */
    sparkUniforms.uTime.value = t;
    sparkUniforms.uFlash.value = flash;

    /* Cloud drift + blue illumination pulse */
    clouds.forEach(function (c) {
      c.mesh.position.x += c.speed * dt;
      if (c.mesh.position.x > c.range) c.mesh.position.x = -c.range;
      c.mesh.material.opacity = c.baseOpacity * (1 + flash * 1.15);
      c.mesh.material.color.copy(c.baseColor).lerp(flashColor, flash * 0.85);
    });

    /* Lightning scheduling */
    nextStrike -= dt;
    if (nextStrike <= 0) {
      strikeRandom();
      if (Math.random() < 0.35) setTimeout(strikeRandom, rand(140, 260));
      nextStrike = rand(QUALITY.strikeMin, QUALITY.strikeMax);
    }

    bolts.forEach(function (b) {
      if (!b.active) return;
      b.elapsed += dt;
      const o = boltEnvelope(b.elapsed, b.duration);
      b.mesh.material.opacity = Math.min(1, o * 1.25);
      if (o <= 0.001 && b.elapsed > b.duration) {
        b.active = false;
        b.mesh.visible = false;
      }
    });

    flash = Math.max(0, flash - dt * 2.0);

    /* Gentle atmospheric glow spreading from the strike */
    pulse.visible = flash > 0.01;
    if (pulse.visible) {
      pulse.material.opacity = flash * 0.65;
      const ps = 160 + (1 - flash) * 260;
      pulse.scale.set(ps, ps * 0.8, 1);
    }

    /* Asgard reflections: blue lightning on stone, brighter gold lines */
    asgardStone.color.copy(asgardStoneBase).lerp(asgardFlashTint, flash * 0.65);
    asgardGold.opacity = 0.44 + flash * 0.5;

    /* Subtle camera drift + parallax */
    pointer.x += (target.x - pointer.x) * 0.02;
    pointer.y += (target.y - pointer.y) * 0.02;
    camera.position.x = Math.sin(t * 0.05) * 3 + pointer.x * 3;
    camera.position.y = 5 + Math.sin(t * 0.07) * 1.2 - pointer.y * 2;
    camera.lookAt(0, 12, -80);

    renderer.render(scene, camera);
  }

  function start() {
    if (rafId === null && !document.hidden && !isLightTheme()) {
      clock.getDelta(); /* reset delta so there is no jump after a pause */
      rafId = requestAnimationFrame(animate);
    }
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  start();

  /* Pause rendering when hidden / theme switched */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });

  if (window.MutationObserver) {
    new MutationObserver(function () {
      if (isLightTheme()) stop();
      else start();
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"]
    });
  }

  /* Free GPU resources when the page is really going away */
  function disposeScene() {
    stop();
    scene.traverse(function (obj) {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach(function (m) {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      }
    });
    renderer.dispose();
    if (renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
  }

  window.addEventListener("pagehide", function (event) {
    if (!event.persisted) disposeScene();
  });
})();
