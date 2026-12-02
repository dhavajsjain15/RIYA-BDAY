// Shared 3D WebGL Shader Backdrop, Stardust, Fireworks, 3D Tilt & Audio Chimes
(function () {
  const pointer = { nx: 0, ny: 0 };
  window.addEventListener("pointermove", (e) => {
    pointer.nx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ny = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  window.attachTilt = function attachTilt(el, maxDeg = 10) {
    if (!el) return;
    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `rotateX(${(-py * maxDeg).toFixed(2)}deg) rotateY(${(px * maxDeg).toFixed(2)}deg)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
  };

  window.launchFireworks = () => {};

  function initBackdropWebGL() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas || !window.THREE) return;
    const THREE = window.THREE;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 6;

    const shaderUniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) }
    };

    const bgMat = new THREE.ShaderMaterial({
      uniforms: shaderUniforms,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec2 uMouse;
        varying vec2 vUv;

        float wave(vec2 p, float t) {
          return sin(p.x * 2.4 + t) * cos(p.y * 2.1 - t * 0.7) * 0.5 + 0.5;
        }

        void main() {
          vec2 uv = vUv;
          vec2 m = uMouse * 0.14;
          float t = uTime * 0.28;

          float n1 = wave(uv + m, t);
          float n2 = wave(uv * 1.6 - m * 0.8, t * 1.3);
          float n3 = smoothstep(0.15, 0.95, n1 * 0.6 + n2 * 0.4);

          vec3 base = vec3(0.059, 0.035, 0.078);
          vec3 plum = vec3(0.18, 0.06, 0.16);
          vec3 crimson = vec3(0.55, 0.12, 0.26);
          vec3 gold = vec3(0.85, 0.62, 0.34);

          vec3 col = mix(base, plum, n3);
          col = mix(col, crimson, pow(n1, 3.0) * 0.42);
          col += gold * pow(n2 * n1, 4.0) * 0.18;

          float vignette = smoothstep(1.15, 0.2, length(uv - 0.5));
          col *= mix(0.55, 1.0, vignette);
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), bgMat);
    bgMesh.position.z = -4;
    scene.add(bgMesh);

    const starCount = 240;
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color("#f48fb1"),
      new THREE.Color("#f5c97b"),
      new THREE.Color("#fdf6f0"),
      new THREE.Color("#e84a6f")
    ];

    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 16;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
      const c = palette[i % palette.length];
      starCol[i * 3] = c.r;
      starCol[i * 3 + 1] = c.g;
      starCol[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starCol, 3));

    const starMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        attribute vec3 color;
        varying vec3 vColor;
        uniform float uTime;
        void main() {
          vColor = color;
          vec3 p = position;
          p.y += sin(uTime * 0.5 + position.x) * 0.18;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (28.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float alpha = smoothstep(0.5, 0.05, d) * 0.78;
          gl_FragColor = vec4(vColor, alpha);
        }
      `
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const bursts = [];
    window.launchFireworks = (count = 3) => {
      for (let b = 0; b < count; b++) {
        const pCount = 90;
        const positions = new Float32Array(pCount * 3);
        const colors = new Float32Array(pCount * 3);
        const velocities = [];
        const origin = new THREE.Vector3(
          (Math.random() - 0.5) * 5.5,
          (Math.random() - 0.2) * 3.0,
          (Math.random() - 0.5) * 2.0
        );
        const baseColor = palette[Math.floor(Math.random() * palette.length)];

        for (let i = 0; i < pCount; i++) {
          positions[i * 3] = origin.x;
          positions[i * 3 + 1] = origin.y;
          positions[i * 3 + 2] = origin.z;

          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const speed = 1.4 + Math.random() * 2.6;
          velocities.push(
            new THREE.Vector3(
              Math.sin(phi) * Math.cos(theta) * speed,
              Math.sin(phi) * Math.sin(theta) * speed,
              Math.cos(phi) * speed
            )
          );
          colors[i * 3] = baseColor.r;
          colors[i * 3 + 1] = baseColor.g;
          colors[i * 3 + 2] = baseColor.b;
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        const mat = new THREE.PointsMaterial({
          size: 0.09,
          vertexColors: true,
          transparent: true,
          opacity: 1,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const pts = new THREE.Points(geo, mat);
        scene.add(pts);
        bursts.push({ pts, geo, mat, velocities, life: 1.0 });
      }
    };

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      shaderUniforms.uTime.value = elapsed;
      shaderUniforms.uMouse.value.lerp(new THREE.Vector2(pointer.nx, pointer.ny), 0.06);
      starMat.uniforms.uTime.value = elapsed;
      stars.rotation.y += (pointer.nx * 0.12 - stars.rotation.y) * 0.04;
      stars.rotation.x += (-pointer.ny * 0.08 - stars.rotation.x) * 0.04;

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        const posAttr = b.geo.attributes.position;
        b.life -= dt * 0.55;
        for (let j = 0; j < b.velocities.length; j++) {
          b.velocities[j].y -= dt * 1.4;
          b.velocities[j].multiplyScalar(0.985);
          posAttr.array[j * 3] += b.velocities[j].x * dt;
          posAttr.array[j * 3 + 1] += b.velocities[j].y * dt;
          posAttr.array[j * 3 + 2] += b.velocities[j].z * dt;
        }
        posAttr.needsUpdate = true;
        b.mat.opacity = Math.max(b.life, 0);
        if (b.life <= 0) {
          scene.remove(b.pts);
          b.geo.dispose();
          b.mat.dispose();
          bursts.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
    }
    animate();
  }

  initBackdropWebGL();

  // Smooth 3D Page Transition on internal links
  document.addEventListener("DOMContentLoaded", () => {
    document.body.classList.add("is-ready");
    document.querySelectorAll('a[href$=".html"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const href = link.getAttribute("href");
        if (!href) return;
        e.preventDefault();
        document.body.classList.add("is-leaving");
        window.setTimeout(() => {
          window.location.href = href;
        }, 280);
      });
    });
  });

  // Subtle sparkle burst on any click
  window.addEventListener("pointerdown", (e) => {
    if (e.target.closest("input")) return;
    const burst = document.createElement("span");
    burst.className = "click-ripple";
    burst.style.left = `${e.clientX}px`;
    burst.style.top = `${e.clientY}px`;
    document.body.appendChild(burst);
    window.setTimeout(() => burst.remove(), 650);
  });

  // Opt-in Chimes
  let audioCtx = null;
  let chimeTimer = null;
  const soundToggle = document.getElementById("sound-toggle");
  const melody = [261.63, 261.63, 293.66, 261.63, 349.23, 329.63, 261.63, 261.63, 293.66, 261.63, 392.0, 349.23];
  let noteIdx = 0;

  function playNote(freq, duration = 0.55) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.06, audioCtx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration + 0.05);
  }

  window.playWishChime = function playWishChime() {
    if (!audioCtx || !soundToggle || soundToggle.getAttribute("aria-pressed") !== "true") return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      window.setTimeout(() => playNote(f, 0.7), i * 110);
    });
  };

  if (soundToggle) {
    soundToggle.addEventListener("click", () => {
      const active = soundToggle.getAttribute("aria-pressed") === "true";
      if (active) {
        soundToggle.setAttribute("aria-pressed", "false");
        window.clearInterval(chimeTimer);
        chimeTimer = null;
      } else {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === "suspended") audioCtx.resume();
        soundToggle.setAttribute("aria-pressed", "true");
        playNote(melody[noteIdx++ % melody.length]);
        chimeTimer = window.setInterval(() => {
          playNote(melody[noteIdx++ % melody.length]);
        }, 620);
      }
    });
  }
})();
