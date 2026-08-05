import * as THREE from "three";

const createSeededRandom = (seed = 1847) => {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
};

export function initHeroScene() {
  const canvas = document.querySelector("[data-hero-canvas]");
  const container = canvas?.parentElement;
  if (!canvas || !container) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCompact = window.matchMedia("(max-width: 720px)").matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isCompact,
      powerPreference: "high-performance",
    });
  } catch {
    container.classList.add("scene-unavailable");
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 5.4);

  const network = new THREE.Group();
  network.rotation.set(-0.14, -0.3, 0.08);
  scene.add(network);

  const random = createSeededRandom();
  const particleCount = isCompact ? 42 : 74;
  const particlePositions = [];

  for (let index = 0; index < particleCount; index += 1) {
    const radius = 1.1 + random() * 1.55;
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);
    particlePositions.push(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi),
    );
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(particlePositions, 3),
  );

  const particleMaterial = new THREE.PointsMaterial({
    color: 0x78ead6,
    size: isCompact ? 0.045 : 0.035,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.9,
  });

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  network.add(particles);

  const connectionPositions = [];
  const maxDistance = isCompact ? 1.05 : 0.96;
  const pointA = new THREE.Vector3();
  const pointB = new THREE.Vector3();

  for (let first = 0; first < particleCount; first += 1) {
    pointA.fromArray(particlePositions, first * 3);
    for (let second = first + 1; second < particleCount; second += 1) {
      pointB.fromArray(particlePositions, second * 3);
      if (pointA.distanceTo(pointB) < maxDistance) {
        connectionPositions.push(pointA.x, pointA.y, pointA.z, pointB.x, pointB.y, pointB.z);
      }
    }
  }

  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(connectionPositions, 3),
  );
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x7486ff,
    transparent: true,
    opacity: 0.19,
  });
  network.add(new THREE.LineSegments(lineGeometry, lineMaterial));

  const coreGeometry = new THREE.IcosahedronGeometry(1.16, 2);
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0x7486ff,
    wireframe: true,
    transparent: true,
    opacity: 0.2,
  });
  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  network.add(core);

  const innerGeometry = new THREE.IcosahedronGeometry(0.6, 1);
  const innerMaterial = new THREE.MeshBasicMaterial({
    color: 0x52e3ca,
    wireframe: true,
    transparent: true,
    opacity: 0.28,
  });
  const inner = new THREE.Mesh(innerGeometry, innerMaterial);
  network.add(inner);

  const pointer = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  let isVisible = true;
  let frameId;

  const updatePointer = (event) => {
    target.x = (event.clientX / window.innerWidth - 0.5) * 0.36;
    target.y = (event.clientY / window.innerHeight - 0.5) * 0.28;
  };

  if (!reduceMotion) {
    window.addEventListener("pointermove", updatePointer, { passive: true });
  }

  const resize = () => {
    const { width, height } = container.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  const render = (time = 0) => {
    if (!isVisible) return;

    pointer.x += (target.x - pointer.x) * 0.035;
    pointer.y += (target.y - pointer.y) * 0.035;

    if (!reduceMotion) {
      network.rotation.y = -0.3 + time * 0.000055 + pointer.x;
      network.rotation.x = -0.14 + Math.sin(time * 0.00018) * 0.045 + pointer.y;
      inner.rotation.x = time * 0.00018;
      inner.rotation.y = -time * 0.00013;
    }

    renderer.render(scene, camera);
    if (!reduceMotion) frameId = requestAnimationFrame(render);
  };

  const visibilityObserver = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting && !document.hidden;
    if (isVisible && !reduceMotion && !frameId) frameId = requestAnimationFrame(render);
    if (!isVisible && frameId) {
      cancelAnimationFrame(frameId);
      frameId = undefined;
    }
  });
  visibilityObserver.observe(container);

  document.addEventListener("visibilitychange", () => {
    isVisible = !document.hidden;
    if (isVisible && !reduceMotion && !frameId) frameId = requestAnimationFrame(render);
    if (!isVisible && frameId) {
      cancelAnimationFrame(frameId);
      frameId = undefined;
    }
  });

  render();
}

export function initOrbitalCoreScene() {
  const canvas = document.querySelector("[data-orbital-canvas]");
  const stage = document.querySelector("[data-orbital-stage]");
  if (!canvas || !stage) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCompact = window.matchMedia("(max-width: 720px)").matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isCompact,
      powerPreference: "high-performance",
    });
  } catch {
    stage.classList.add("orbital-unavailable");
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.set(0, 0, isCompact ? 5.35 : 4.9);

  const orbitalCore = new THREE.Group();
  orbitalCore.rotation.set(-0.16, -0.22, 0.06);
  scene.add(orbitalCore);

  scene.add(new THREE.AmbientLight(0xc9d3ff, 1.3));

  const cyanLight = new THREE.PointLight(0x52e3ca, 4.5, 8);
  cyanLight.position.set(1.8, 1.5, 2.8);
  scene.add(cyanLight);

  const cobaltLight = new THREE.PointLight(0x7486ff, 3.2, 8);
  cobaltLight.position.set(-2.1, -1.2, 2.2);
  scene.add(cobaltLight);

  const coreGeometry = new THREE.IcosahedronGeometry(0.72, isCompact ? 1 : 2);
  const coreSurface = new THREE.Mesh(
    coreGeometry,
    new THREE.MeshPhongMaterial({
      color: 0x102934,
      emissive: 0x092824,
      specular: 0x87fff0,
      shininess: 82,
      transparent: true,
      opacity: 0.68,
      flatShading: true,
      side: THREE.DoubleSide,
    }),
  );
  orbitalCore.add(coreSurface);

  const coreEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(coreGeometry, 11),
    new THREE.LineBasicMaterial({
      color: 0x71f2dc,
      transparent: true,
      opacity: 0.62,
    }),
  );
  orbitalCore.add(coreEdges);

  const coreNodes = new THREE.Points(
    coreGeometry,
    new THREE.PointsMaterial({
      color: 0xeefefb,
      size: isCompact ? 0.035 : 0.028,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.92,
    }),
  );
  orbitalCore.add(coreNodes);

  const innerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.25, 1),
    new THREE.MeshBasicMaterial({
      color: 0x52e3ca,
      transparent: true,
      opacity: 0.86,
    }),
  );
  orbitalCore.add(innerCore);

  const random = createSeededRandom(3929);
  const shellCount = isCompact ? 24 : 42;
  const shellPositions = [];

  for (let index = 0; index < shellCount; index += 1) {
    const radius = 1.45 + random() * 0.22;
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);
    shellPositions.push(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi),
    );
  }

  const shellGeometry = new THREE.BufferGeometry();
  shellGeometry.setAttribute("position", new THREE.Float32BufferAttribute(shellPositions, 3));

  const shell = new THREE.Group();
  shell.add(
    new THREE.Points(
      shellGeometry,
      new THREE.PointsMaterial({
        color: 0x8cf4e2,
        size: isCompact ? 0.035 : 0.027,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.72,
      }),
    ),
  );

  const shellConnections = [];
  const pointA = new THREE.Vector3();
  const pointB = new THREE.Vector3();

  for (let first = 0; first < shellCount; first += 1) {
    pointA.fromArray(shellPositions, first * 3);
    for (let second = first + 1; second < shellCount; second += 1) {
      pointB.fromArray(shellPositions, second * 3);
      if (pointA.distanceTo(pointB) < (isCompact ? 0.78 : 0.7)) {
        shellConnections.push(pointA.x, pointA.y, pointA.z, pointB.x, pointB.y, pointB.z);
      }
    }
  }

  const shellLineGeometry = new THREE.BufferGeometry();
  shellLineGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(shellConnections, 3),
  );
  shell.add(
    new THREE.LineSegments(
      shellLineGeometry,
      new THREE.LineBasicMaterial({
        color: 0x7486ff,
        transparent: true,
        opacity: 0.24,
      }),
    ),
  );
  orbitalCore.add(shell);

  const orbitDefinitions = [
    { radius: 1.16, rotation: [1.08, 0.15, 0.22], color: 0x52e3ca, speed: 0.42 },
    { radius: 1.32, rotation: [0.58, 0.9, -0.18], color: 0x7486ff, speed: -0.31 },
    { radius: 1.5, rotation: [1.72, -0.48, 0.38], color: 0xe7ece7, speed: 0.23 },
  ];

  const orbitSystems = orbitDefinitions.map((definition, orbitIndex) => {
    const orbit = new THREE.Group();
    orbit.rotation.set(...definition.rotation);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(definition.radius, 0.007, 5, isCompact ? 90 : 150),
      new THREE.MeshBasicMaterial({
        color: definition.color,
        transparent: true,
        opacity: orbitIndex === 2 ? 0.22 : 0.42,
      }),
    );
    orbit.add(ring);

    const packetMaterial = new THREE.MeshBasicMaterial({ color: definition.color });
    const packets = Array.from({ length: isCompact ? 2 : 3 }, (_, packetIndex) => {
      const packet = new THREE.Mesh(
        new THREE.SphereGeometry(packetIndex === 0 ? 0.042 : 0.027, 8, 8),
        packetMaterial,
      );
      orbit.add(packet);
      return packet;
    });

    orbitalCore.add(orbit);
    return { ...definition, orbit, packets };
  });

  const pointer = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  let inViewport = true;
  let frameId;

  const updatePointer = (event) => {
    const bounds = stage.getBoundingClientRect();
    target.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.52;
    target.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.4;
  };

  const resetPointer = () => {
    target.x = 0;
    target.y = 0;
  };

  if (!reduceMotion) {
    stage.addEventListener("pointermove", updatePointer, { passive: true });
    stage.addEventListener("pointerleave", resetPointer, { passive: true });
  }

  const resize = () => {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);
  resize();

  const render = (time = 0) => {
    const elapsed = time * 0.001;
    pointer.x += (target.x - pointer.x) * 0.045;
    pointer.y += (target.y - pointer.y) * 0.045;

    if (!reduceMotion) {
      orbitalCore.rotation.y = -0.22 + pointer.x;
      orbitalCore.rotation.x = -0.16 + pointer.y;
      coreSurface.rotation.y = elapsed * 0.16;
      coreSurface.rotation.x = elapsed * 0.09;
      coreEdges.rotation.copy(coreSurface.rotation);
      coreNodes.rotation.copy(coreSurface.rotation);
      innerCore.rotation.y = -elapsed * 0.52;
      innerCore.rotation.x = elapsed * 0.38;
      shell.rotation.y = elapsed * 0.055;
      shell.rotation.x = Math.sin(elapsed * 0.2) * 0.06;

      const pulse = 1 + Math.sin(elapsed * 1.8) * 0.035;
      innerCore.scale.setScalar(pulse);

    }

    orbitSystems.forEach(({ radius, speed, packets }, orbitIndex) => {
      packets.forEach((packet, packetIndex) => {
        const phase = (packetIndex / packets.length) * Math.PI * 2 + orbitIndex * 0.8;
        const angle = (reduceMotion ? 0 : elapsed * speed) + phase;
        packet.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
        const packetPulse = reduceMotion ? 1 : 0.86 + Math.sin(elapsed * 2.4 + phase) * 0.14;
        packet.scale.setScalar(packetPulse);
      });
    });

    renderer.render(scene, camera);
    if (!reduceMotion && inViewport && !document.hidden) {
      frameId = requestAnimationFrame(render);
    } else {
      frameId = undefined;
    }
  };

  const syncAnimation = () => {
    if (reduceMotion) {
      render();
      return;
    }

    if (inViewport && !document.hidden && !frameId) {
      frameId = requestAnimationFrame(render);
    } else if ((!inViewport || document.hidden) && frameId) {
      cancelAnimationFrame(frameId);
      frameId = undefined;
    }
  };

  const visibilityObserver = new IntersectionObserver(([entry]) => {
    inViewport = entry.isIntersecting;
    syncAnimation();
  });
  visibilityObserver.observe(stage);
  document.addEventListener("visibilitychange", syncAnimation);

  render();
}
