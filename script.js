// Birthday surprise interactions for Riyaaa.
// Password is intentionally set to 2010.
const PASSWORD = "2010";

const lock = document.getElementById("lock");
const welcome = document.getElementById("welcome");
const site = document.getElementById("site");
const gateCard = document.getElementById("gate-card");

const photos = [
  { src: "assets/photo-1.jpg", caption: "Blooming in red at our favourite spot" },
  { src: "assets/photo-2.jpg", caption: "Glowing brighter than the neon" },
  { src: "assets/photo-3.jpg", caption: "My favourite person & partner in crime" },
  { src: "assets/photo-4.jpg", caption: "Smiles that make every day better" },
  { src: "assets/photo-5.jpg", caption: "Double trouble in the mirror" },
  { src: "assets/photo-6.jpg", caption: "Effortlessly iconic, always" }
];

const pointer = { x: 0, y: 0, nx: 0, ny: 0 };
window.addEventListener("pointermove", (e) => {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.nx = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.ny = -(e.clientY / window.innerHeight) * 2 + 1;
});

// 3D Tilt Surfaces
function attachTilt(el, maxDeg = 10) {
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
}

attachTilt(gateCard, 9);
attachTilt(document.getElementById("hero-frame"), 11);

// ---------------------------------------------------------------------------
// 1. WebGL GLSL Shader Backdrop + 3D Stardust + Fireworks (Three.js)
// ---------------------------------------------------------------------------
let launchFireworks = () => {};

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

  // Custom GLSL Aurora Shader Plane
  const shaderUniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uScroll: { value: 0 },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
  };

  const bgGeo = new THREE.PlaneGeometry(24, 14);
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
      uniform float uScroll;
      varying vec2 vUv;

      float wave(vec2 p, float t) {
        return sin(p.x * 2.4 + t) * cos(p.y * 2.1 - t * 0.7) * 0.5 + 0.5;
      }

      void main() {
        vec2 uv = vUv;
        vec2 m = uMouse * 0.14;
        float t = uTime * 0.28;

        float n1 = wave(uv + m, t);
        float n2 = wave(uv * 1.6 - m * 0.8 + vec2(0.0, uScroll * 0.4), t * 1.3);
        float n3 = smoothstep(0.15, 0.95, n1 * 0.6 + n2 * 0.4);

        vec3 base = vec3(0.059, 0.035, 0.078);      // #0f0914
        vec3 plum = vec3(0.18, 0.06, 0.16);         // deep velvet plum
        vec3 crimson = vec3(0.55, 0.12, 0.26);      // bougainvillea rose
        vec3 gold = vec3(0.85, 0.62, 0.34);         // warm candlelight

        vec3 col = mix(base, plum, n3);
        col = mix(col, crimson, pow(n1, 3.0) * 0.42);
        col += gold * pow(n2 * n1, 4.0) * 0.18;

        float vignette = smoothstep(1.15, 0.2, length(uv - 0.5));
        col *= mix(0.55, 1.0, vignette);

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const bgMesh = new THREE.Mesh(bgGeo, bgMat);
  bgMesh.position.z = -4;
  scene.add(bgMesh);

  // 3D Floating Stardust Particles
  const starCount = 260;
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

  // 3D Fireworks System
  const bursts = [];
  launchFireworks = (count = 3) => {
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
    shaderUniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    shaderUniforms.uTime.value = elapsed;
    shaderUniforms.uMouse.value.lerp(new THREE.Vector2(pointer.nx, pointer.ny), 0.06);
    const docMax = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    shaderUniforms.uScroll.value = window.scrollY / docMax;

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

// ---------------------------------------------------------------------------
// 2. Password Gate & Welcome Transition
// ---------------------------------------------------------------------------
document.getElementById("unlock-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.getElementById("password");
  const entered = input.value.trim();
  const error = document.getElementById("error");

  if (entered === PASSWORD) {
    error.textContent = "";
    gateCard.classList.add("unlocking");
    launchFireworks(2);
    window.setTimeout(() => {
      lock.classList.add("is-hidden");
      welcome.classList.remove("is-hidden");
    }, 450);
  } else {
    error.textContent = "That isn't quite right. Hint: think of your birth year ♡";
    input.value = "";
    input.focus();
  }
});

let cakeInitialized = false;
document.getElementById("open-surprise").addEventListener("click", () => {
  welcome.classList.add("is-hidden");
  site.classList.remove("is-hidden");
  window.scrollTo({ top: 0, behavior: "instant" });
  launchFireworks(4);
  initScrollReveals();
  if (!cakeInitialized) {
    cakeInitialized = true;
    initCake3D();
  }
});

// ---------------------------------------------------------------------------
// 3. 3D Spatial Coverflow Memory Gallery
// ---------------------------------------------------------------------------
const track = document.getElementById("coverflow-track");
const captionEl = document.getElementById("photo-caption");
const countEl = document.getElementById("photo-count");
const dotsEl = document.getElementById("dots");
const stageEl = document.getElementById("coverflow-stage");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");

let photoIndex = 0;
const cardEls = [];

photos.forEach((photo, index) => {
  const card = document.createElement("div");
  card.className = "coverflow-card";
  card.innerHTML = `<img src="${photo.src}" alt="${photo.caption}">`;
  card.addEventListener("click", () => {
    if (index === photoIndex) {
      lightboxImg.src = photo.src;
      lightboxImg.alt = photo.caption;
      lightboxCaption.textContent = photo.caption;
      lightbox.classList.remove("is-hidden");
    } else {
      showPhoto(index);
    }
  });
  track.appendChild(card);
  cardEls.push(card);

  const dot = document.createElement("button");
  dot.type = "button";
  dot.setAttribute("aria-label", `Show photo ${index + 1}`);
  dot.addEventListener("click", () => showPhoto(index));
  dotsEl.appendChild(dot);
});

function showPhoto(index) {
  photoIndex = (index + photos.length) % photos.length;
  const spread = window.innerWidth < 640 ? 150 : 230;

  cardEls.forEach((card, i) => {
    let offset = i - photoIndex;
    if (offset > photos.length / 2) offset -= photos.length;
    if (offset < -photos.length / 2) offset += photos.length;

    const abs = Math.abs(offset);
    const tx = offset * spread;
    const tz = -abs * 150;
    const ry = offset * -24;
    const scale = offset === 0 ? 1 : Math.max(0.72, 1 - abs * 0.12);
    const opacity = abs > 2 ? 0 : 1 - abs * 0.22;

    card.style.transform = `translate(-50%, -50%) translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg) scale(${scale})`;
    card.style.zIndex = String(10 - abs);
    card.style.opacity = String(opacity);
    card.style.pointerEvents = abs > 2 ? "none" : "auto";
    card.classList.toggle("is-active", offset === 0);
  });

  captionEl.textContent = photos[photoIndex].caption;
  countEl.textContent = `${String(photoIndex + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
  [...dotsEl.children].forEach((dot, i) => dot.classList.toggle("active", i === photoIndex));
}

document.getElementById("previous").addEventListener("click", () => showPhoto(photoIndex - 1));
document.getElementById("next").addEventListener("click", () => showPhoto(photoIndex + 1));

stageEl.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") showPhoto(photoIndex - 1);
  if (e.key === "ArrowRight") showPhoto(photoIndex + 1);
});

let swipeStartX = null;
stageEl.addEventListener("pointerdown", (e) => { swipeStartX = e.clientX; });
stageEl.addEventListener("pointerup", (e) => {
  if (swipeStartX === null) return;
  const dx = e.clientX - swipeStartX;
  if (Math.abs(dx) > 40) showPhoto(photoIndex + (dx < 0 ? 1 : -1));
  swipeStartX = null;
});

document.getElementById("lightbox-close").addEventListener("click", () => lightbox.classList.add("is-hidden"));
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) lightbox.classList.add("is-hidden");
});
window.addEventListener("resize", () => showPhoto(photoIndex));
showPhoto(0);

// ---------------------------------------------------------------------------
// 4. Real-Time Interactive 3D WebGL Birthday Cake
// ---------------------------------------------------------------------------
function initCake3D() {
  const canvas = document.getElementById("cake-canvas");
  const statusEl = document.getElementById("cake-status");
  const cutBtn = document.getElementById("cut-cake-btn");
  const wishBtn = document.getElementById("wish");
  if (!canvas || !window.THREE) return;

  const THREE = window.THREE;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const stage = canvas.parentElement;
  renderer.setSize(stage.clientWidth, stage.clientHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, stage.clientWidth / stage.clientHeight, 0.1, 50);
  camera.position.set(0, 2.7, 6.2);
  camera.lookAt(0, 0.6, 0);

  // Lighting
  scene.add(new THREE.AmbientLight(0xffe6f0, 0.75));
  const keyLight = new THREE.DirectionalLight(0xfff0e5, 1.35);
  keyLight.position.set(4, 6, 4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xe84a6f, 0.8);
  rimLight.position.set(-4, 3, -3);
  scene.add(rimLight);

  const candleLight = new THREE.PointLight(0xffb85c, 2.2, 8);
  candleLight.position.set(0, 2.2, 0);
  scene.add(candleLight);

  // Cake Root Group
  const cakeGroup = new THREE.Group();
  scene.add(cakeGroup);

  // Gold Pedestal Plate
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c97b, metalness: 0.75, roughness: 0.25 });
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.15, 0.14, 48), goldMat);
  plate.position.y = -0.05;
  cakeGroup.add(plate);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.65, 0.55, 32), goldMat);
  stem.position.y = -0.38;
  cakeGroup.add(stem);

  // Main Cake Body (with missing wedge when cut, or full cylinder)
  const spongeMat = new THREE.MeshStandardMaterial({ color: 0xc95f86, roughness: 0.55 });
  const icingMat = new THREE.MeshStandardMaterial({ color: 0xffe6ef, roughness: 0.32 });
  const berryMat = new THREE.MeshStandardMaterial({ color: 0xb81d48, roughness: 0.25 });

  // Build main cake body leaving a 40-degree wedge slot
  const wedgeAngle = Math.PI * 0.24;
  const mainBody = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.54, 1.15, 48, 1, false, wedgeAngle, Math.PI * 2 - wedgeAngle),
    spongeMat
  );
  mainBody.position.y = 0.6;
  cakeGroup.add(mainBody);

  const mainTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.53, 1.53, 0.18, 48, 1, false, wedgeAngle, Math.PI * 2 - wedgeAngle),
    icingMat
  );
  mainTop.position.y = 1.22;
  cakeGroup.add(mainTop);

  // Cream rosettes & berries around the top
  for (let i = 0; i < 8; i++) {
    const a = wedgeAngle + 0.35 + (i / 8) * (Math.PI * 2 - wedgeAngle - 0.5);
    const rosette = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), icingMat);
    rosette.position.set(Math.sin(a) * 1.15, 1.36, Math.cos(a) * 1.15);
    cakeGroup.add(rosette);

    if (i % 2 === 0) {
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 14), berryMat);
      berry.position.set(Math.sin(a + 0.18) * 0.92, 1.38, Math.cos(a + 0.18) * 0.92);
      cakeGroup.add(berry);
    }
  }

  // Interactive Cut Slice Group
  const sliceGroup = new THREE.Group();
  const sliceBody = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.54, 1.15, 16, 1, false, 0, wedgeAngle),
    spongeMat
  );
  sliceBody.position.y = 0.6;
  sliceGroup.add(sliceBody);

  const sliceTop = new THREE.Mesh(
    new THREE.CylinderGeometry(1.53, 1.53, 0.18, 16, 1, false, 0, wedgeAngle),
    icingMat
  );
  sliceTop.position.y = 1.22;
  sliceGroup.add(sliceTop);
  cakeGroup.add(sliceGroup);

  // Candle & Animated Flame
  const candle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.62, 18),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
  );
  candle.position.set(0, 1.6, 0);
  cakeGroup.add(candle);

  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc864 });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.26, 16), flameMat);
  flame.position.set(0, 2.04, 0);
  cakeGroup.add(flame);

  // Interaction state
  let isCut = false;
  let sliceProgress = 0;
  let targetRotY = -0.4;
  let isDragging = false;
  let dragStartX = 0;
  let dragMoved = false;
  let wishBoost = 0;

  function toggleCut() {
    isCut = !isCut;
    statusEl.textContent = isCut
      ? "A slice of happiness for Riyaaa! 🍰"
      : "Tap the cake or button to cut a slice.";
    cutBtn.textContent = isCut ? "Put slice back" : "Cut a slice";
  }

  cutBtn.addEventListener("click", toggleCut);
  wishBtn.addEventListener("click", () => {
    wishBoost = 1.0;
    statusEl.textContent = "Make a wish, Riyaaa! May every beautiful thing find you ✨";
    launchFireworks(5);
    playWishChime();
  });

  canvas.addEventListener("pointerdown", (e) => {
    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
  });
  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    if (Math.abs(dx) > 5) dragMoved = true;
    targetRotY += dx * 0.01;
    dragStartX = e.clientX;
  });
  window.addEventListener("pointerup", () => {
    if (isDragging && !dragMoved) toggleCut();
    isDragging = false;
  });

  window.addEventListener("resize", () => {
    if (!stage.clientWidth) return;
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(stage.clientWidth, stage.clientHeight);
  });

  const clock = new THREE.Clock();
  function animateCake() {
    requestAnimationFrame(animateCake);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.getElapsedTime();

    if (!isDragging) targetRotY += dt * 0.25;
    cakeGroup.rotation.y += (targetRotY - cakeGroup.rotation.y) * 0.08;

    // Smoothly slide the 3D slice out
    sliceProgress += ((isCut ? 1 : 0) - sliceProgress) * 0.1;
    const midA = wedgeAngle * 0.5;
    sliceGroup.position.set(
      Math.sin(midA) * sliceProgress * 1.15,
      sliceProgress * 0.12,
      Math.cos(midA) * sliceProgress * 1.15
    );
    sliceGroup.rotation.z = -sliceProgress * 0.08;

    // Flicker flame
    wishBoost = Math.max(0, wishBoost - dt * 0.5);
    const flicker = 1 + Math.sin(t * 14) * 0.08 + wishBoost * 0.6;
    flame.scale.set(flicker, 1 + Math.cos(t * 11) * 0.12 + wishBoost * 0.7, flicker);
    candleLight.intensity = 2.0 + Math.sin(t * 12) * 0.35 + wishBoost * 3.0;

    renderer.render(scene, camera);
  }
  animateCake();
}

// ---------------------------------------------------------------------------
// 5. 3D Wax-Sealed Envelope & Letter
// ---------------------------------------------------------------------------
const envelopeClosed = document.getElementById("envelope-closed");
const letterCard = document.getElementById("letter-card");
const openLetterBtn = document.getElementById("open-letter-btn");

function openLetter() {
  envelopeClosed.classList.add("is-opening");
  window.setTimeout(() => {
    envelopeClosed.classList.add("is-hidden");
    letterCard.classList.remove("is-sealed");
    letterCard.classList.add("is-open");
    launchFireworks(2);
  }, 420);
}

openLetterBtn.addEventListener("click", openLetter);
envelopeClosed.addEventListener("click", (e) => {
  if (e.target !== openLetterBtn) openLetter();
});

// Finale Fireworks
document.getElementById("replay-fireworks").addEventListener("click", () => {
  launchFireworks(6);
  playWishChime();
});

// ---------------------------------------------------------------------------
// 6. Scroll Progress & Reveal Animations
// ---------------------------------------------------------------------------
function initScrollReveals() {
  const reveals = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  reveals.forEach((el) => io.observe(el));

  const progressBar = document.getElementById("scroll-progress");
  window.addEventListener("scroll", () => {
    const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    progressBar.style.transform = `scaleX(${Math.min(window.scrollY / max, 1)})`;
  }, { passive: true });
}

// ---------------------------------------------------------------------------
// 7. Opt-in Web Audio API Ambient Birthday Chimes
// ---------------------------------------------------------------------------
let audioCtx = null;
let chimeTimer = null;
const soundToggle = document.getElementById("sound-toggle");

const melodyNotes = [261.63, 261.63, 293.66, 261.63, 349.23, 329.63, 261.63, 261.63, 293.66, 261.63, 392.00, 349.23];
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

function playWishChime() {
  if (!audioCtx || soundToggle.getAttribute("aria-pressed") !== "true") return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    window.setTimeout(() => playNote(f, 0.7), i * 110);
  });
}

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
    playNote(melodyNotes[noteIdx++ % melodyNotes.length]);
    chimeTimer = window.setInterval(() => {
      playNote(melodyNotes[noteIdx++ % melodyNotes.length]);
    }, 620);
  }
});
