
import {
  generateInstantAnalysis,
  preloadAI,
  retryAI,
  getModelStatus,
  generateScenarioAnalysis,
  generateAIWorld,
  generateStoryEvent
} from "./ai.js";

/* =========================================
   WHAT IF? — HYBRID SIMULATOR
   ========================================= */

const $ = id => document.getElementById(id);

let currentQuestion = "";
let analysis = null;
let worldData = null;
let worldVersion = 0;
let simulationVersion = 0;

let scene, camera, renderer, clock;
let worldGroup, objectGroup, creatureGroup, discoveryGroup;
let ambientLight, sunLight, hemisphereLight;

let worldObjects = [];
let locations = [];
let creatures = [];
let discoveries = [];
let decisions = [];
let previousEvents = [];

let keys = {};
let yaw = 0;
let pitch = 0;
let isPointerLocked = false;
let nearbyObject = null;
let soundEnabled = false;
let audioContext = null;
let lastFootstep = 0;
let activePanels = [];
let toastTimer;
let animationId = null;
let currentMode = "instant";
let currentSpawn = null;

/* =========================================
   UI HELPERS
   ========================================= */

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

function showModal(id) {
  $(id).classList.remove("hidden");
}

function closeModal(id) {
  $(id).classList.add("hidden");
}

function openPanel(id) {
  activePanels.forEach(panel => $(panel).classList.add("hidden"));
  activePanels = [id];
  $(id).classList.remove("hidden");
}

function closePanel(id) {
  $(id).classList.add("hidden");
  activePanels = activePanels.filter(panel => panel !== id);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function textList(items) {
  if (!items?.length) return "<p>No information available.</p>";
  return `<ul>${items.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>`;
}

/* =========================================
   MODEL STATUS
   ========================================= */

function updateModelDisplay(status) {
  const dot = $("homeStatusDot");
  const label = $("homeStatusText");
  const badge = $("aiBadge");

  if (status.state === "ready") {
    dot.className = "status-dot ready";
    label.textContent = "AI model ready. Future questions can use AI enhancement.";
    badge.textContent = "● AI ready";
    badge.classList.add("ready");
  } else if (status.state === "loading") {
    dot.className = "status-dot loading";
    label.textContent = status.message;
    badge.textContent = status.progress > 0
      ? `● AI loading ${status.progress}%`
      : "● AI preparing";
    badge.classList.remove("ready");
  } else if (status.state === "error") {
    dot.className = "status-dot error";
    label.textContent = "AI unavailable. Instant simulation is still working.";
    badge.textContent = "● Instant mode";
    badge.classList.remove("ready");
  } else {
    dot.className = "status-dot";
    label.textContent = "AI model not loaded. Your first world will start instantly.";
    badge.textContent = "● Instant world";
    badge.classList.remove("ready");
  }
}

window.addEventListener("whatif:model-status", event => {
  updateModelDisplay(event.detail);
});

/* =========================================
   HOME SCREEN
   ========================================= */

document.querySelectorAll(".example").forEach(button => {
  button.addEventListener("click", () => {
    $("questionInput").value = button.dataset.question;
  });
});

$("questionInput").addEventListener("keydown", event => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
    startSimulation();
  }
});

$("generateBtn").addEventListener("click", startSimulation);

async function startSimulation() {
  const question = $("questionInput").value.trim();

  if (question.length < 8) {
    showToast("Please enter a more detailed What-If question.");
    return;
  }

  simulationVersion++;
  const myVersion = simulationVersion;

  currentQuestion = question;
  currentMode = "instant";

  $("generateBtn").disabled = true;
  $("home").classList.add("hidden");
  $("exploration").classList.add("hidden");

  $("loading").classList.remove("hidden");
  $("loadingTitle").textContent = "Creating your alternate reality...";
  $("loadingMessage").textContent = "Preparing an instant simulation.";

  try {
    // STAGE 1: INSTANT LOCAL ANALYSIS
    analysis = generateInstantAnalysis(question);

    // Create an instant visual world without waiting for AI.
    worldData = createInstantWorldData(analysis);
    createWorld(false);

    $("loading").classList.add("hidden");
    $("exploration").classList.remove("hidden");

    showAnalysisPanel();

    showToast("Your instant world is ready. AI is loading in the background.");

    // STAGE 2: LOAD AI AND UPGRADE WHILE USER EXPLORES.
    enhanceInBackground(myVersion);
  } catch (error) {
    console.error(error);
    $("loading").classList.add("hidden");
    $("home").classList.remove("hidden");
    showToast("Could not create the instant world: " + error.message);
  } finally {
    $("generateBtn").disabled = false;
  }
}

/* =========================================
   INSTANT WORLD GENERATOR
   ========================================= */

function createInstantWorldData(data) {
  const q = data.question.toLowerCase();

  let biome = "grassland";
  let skyColor = "#263b59";
  let groundColor = "#536b50";
  let fogColor = "#8197a8";

  if (q.includes("ocean") || q.includes("sea") || q.includes("water")) {
    biome = "ocean";
    skyColor = "#275b79";
    groundColor = "#477b75";
    fogColor = "#719ba9";
  } else if (q.includes("space") || q.includes("gravity") || q.includes("planet")) {
    biome = "space";
    skyColor = "#090e25";
    groundColor = "#333e55";
    fogColor = "#222d4a";
  } else if (q.includes("snow") || q.includes("cold") || q.includes("sun disappear")) {
    biome = "snow";
    skyColor = "#10182e";
    groundColor = "#9aa9b8";
    fogColor = "#29364e";
  } else if (q.includes("city") || q.includes("robot") || q.includes("ai")) {
    biome = "city";
    skyColor = "#182b4b";
    groundColor = "#394b5b";
    fogColor = "#71869a";
  } else if (q.includes("forest") || q.includes("dinosaur") || q.includes("plant")) {
    biome = "forest";
    skyColor = "#385c58";
    groundColor = "#496b45";
    fogColor = "#819e83";
  }

  const shapes = ["tree", "rock", "building", "crystal", "plant", "tower", "machine", "sphere"];
  const colors = ["#65a98b", "#7d9cb4", "#8c887f", "#7acfe0", "#74b98c", "#a5a4d7"];

  const objects = [];

  for (let i = 0; i < 12; i++) {
    const shape = shapes[i % shapes.length];

    objects.push({
      name: `World object ${i + 1}`,
      shape,
      color: colors[i % colors.length],
      x: -18 + (i % 5) * 9,
      z: -12 - Math.floor(i / 5) * 12,
      scale: 1 + Math.random() * .5,
      description: data.visual_scenes[i % Math.max(1, data.visual_scenes.length)]
        || "An object representing this alternate reality.",
      interactable: true,
      effect: i % 2 ? "nature" : "energy"
    });
  }

  // Add scenario-specific objects based on the instant analysis.
  if (q.includes("sun disappear") || q.includes("no sun")) {
    objects.push({
      name: "Emergency greenhouse",
      shape: "building",
      color: "#a5d8c4",
      x: 10, z: -5, scale: 1.5,
      description: "An artificial-light greenhouse preserving crops.",
      interactable: true, effect: "nature"
    });
  }

  if (q.includes("gravity")) {
    objects.push({
      name: "Floating research pod",
      shape: "satellite",
      color: "#a9caff",
      x: 8, z: -10, scale: 1.6,
      description: "A research pod suspended in the low-gravity environment.",
      interactable: true, effect: "gravity"
    });
  }

  const locations = [
    {
      name: "Observation point",
      description: "Look across the alternate reality and observe its changes.",
      x: -12, z: -18
    },
    {
      name: "Discovery zone",
      description: "Explore objects that reveal the consequences of this scenario.",
      x: 12, z: -24
    },
    {
      name: "Research area",
      description: "Study how this world has adapted to the changed condition.",
      x: 0, z: -35
    }
  ];

  const creatures = data.category === "Biology and evolutionary history"
    ? [{
        name: "Prehistoric creature",
        description: "An animal living in this alternative ecosystem.",
        color: "#73b68b",
        behavior: "wander",
        x: 8,
        z: -12
      }]
    : [];

  return {
    title: "Instant: " + (data.category || "Alternate Reality"),
    description: data.direct_answer,
    history: "This world was generated immediately using lightweight local scenario logic. AI enhancement is pending.",
    biome,
    terrain: "A procedural landscape representing the changed condition.",
    skyColor,
    groundColor,
    fogColor,
    visual_mood: "A first visual interpretation of your hypothetical.",
    world_rules: data.assumptions,
    objects,
    locations,
    creatures,
    discoveries: [
      "The changed condition: " + data.changed_condition,
      ...(data.visual_scenes || []).slice(0, 4)
    ]
  };
}

/* =========================================
   BACKGROUND AI ENHANCEMENT
   ========================================= */

async function enhanceInBackground(myVersion) {
  try {
    showToast("AI model is downloading in the background. You can keep exploring.");

    // This waits for the model, but does not block the current 3D world.
    await preloadAI();

    if (myVersion !== simulationVersion) return;

    showToast("AI is analysing your question in the background...");

    const improvedAnalysis = await generateScenarioAnalysis(currentQuestion);

    if (myVersion !== simulationVersion) return;

    analysis = improvedAnalysis;
    showAnalysisPanel();

    showToast("AI analysis completed. Creating a more detailed world...");

    const improvedWorld = await generateAIWorld(currentQuestion, improvedAnalysis);

    if (myVersion !== simulationVersion) return;

    if (!improvedWorld.objects || improvedWorld.objects.length < 3) {
      throw new Error("AI world did not contain enough objects.");
    }

    // Preserve the explorer's current position and journal.
    const savedPosition = camera
      ? camera.position.clone()
      : new THREE.Vector3(0, 2.2, 12);

    const savedYaw = yaw;
    const savedPitch = pitch;

    const savedDecisions = [...decisions];
    const savedDiscoveries = discoveries
      .filter(item => item.found)
      .map(item => item.description);

    worldData = improvedWorld;
    currentMode = "ai";

    createWorld(true, savedPosition, savedYaw, savedPitch);

    decisions = savedDecisions;

    // Keep discoveries already found when possible.
    discoveries.forEach(item => {
      if (savedDiscoveries.includes(item.description)) {
        item.found = true;
        item.group.visible = false;
      }
    });

    updateJournal();
    showAnalysisPanel();

    $("worldTitle").textContent = worldData.title;
    $("worldDescription").textContent = worldData.description;

    $("aiBadge").textContent = "● AI enhanced";
    $("aiBadge").classList.add("ready");

    showToast("Your world has been upgraded with AI. Keep exploring!");
  } catch (error) {
    console.warn("Background AI enhancement failed:", error);

    if (myVersion === simulationVersion) {
      const status = getModelStatus();

      if (status.state === "error") {
        showToast("AI could not load. Your instant simulation remains available.");
      } else {
        showToast("AI enhancement failed. Your instant world is still available.");
      }
    }
  }
}

/* =========================================
   SCENARIO ANALYSIS PANEL
   ========================================= */

function renderEffects(items) {
  if (!items?.length) return "<p>No effects available.</p>";

  return items.map(item => `
    <div class="effect-item">
      <strong>${escapeHTML(item.event)}</strong>
      ${item.reason
        ? `<div style="margin-top:5px;color:#9fb2ce">${escapeHTML(item.reason)}</div>`
        : ""}
    </div>
  `).join("");
}

function showAnalysisPanel() {
  if (!analysis) return;

  $("analysisContent").innerHTML = `
    <div class="panel-section">
      <h3>Your question</h3>
      <p>${escapeHTML(analysis.question)}</p>
    </div>

    <div class="panel-section">
      <h3>Interpretation</h3>
      <p>${escapeHTML(analysis.interpretation)}</p>
    </div>

    <div class="panel-section">
      <h3>Scenario type</h3>
      <span class="tag">${escapeHTML(analysis.category)}</span>
      <span class="tag">Confidence: ${escapeHTML(analysis.confidence)}</span>
      <span class="tag">${currentMode === "ai" ? "AI enhanced" : "Instant analysis"}</span>
    </div>

    <div class="panel-section">
      <h3>What changed?</h3>
      <p>${escapeHTML(analysis.changed_condition)}</p>
    </div>

    <div class="panel-section">
      <h3>Assumptions</h3>
      ${textList(analysis.assumptions)}
    </div>

    <div class="panel-section">
      <h3>Direct answer</h3>
      <p>${escapeHTML(analysis.direct_answer)}</p>
    </div>

    <div class="panel-section">
      <h3>Immediate effects</h3>
      ${renderEffects(analysis.immediate_effects)}
    </div>

    <div class="panel-section">
      <h3>Short-term effects</h3>
      ${renderEffects(analysis.short_term_effects)}
    </div>

    <div class="panel-section">
      <h3>Long-term effects</h3>
      ${renderEffects(analysis.long_term_effects)}
    </div>

    <div class="panel-section">
      <h3>Cause and effect</h3>
      ${(analysis.cause_effect_chains || []).map(item => `
        <div class="timeline-item">
          <strong>${escapeHTML(item.cause)}</strong>
          ${escapeHTML(item.result)}
          <div style="color:#8fa5c5;margin-top:4px">${escapeHTML(item.explanation)}</div>
        </div>
      `).join("")}
    </div>

    <div class="panel-section">
      <h3>Affected systems</h3>
      ${(analysis.affected_systems || []).map(item =>
        `<span class="tag">${escapeHTML(item)}</span>`
      ).join("")}
    </div>

    <div class="panel-section">
      <h3>Possible benefits</h3>
      ${textList(analysis.benefits)}
    </div>

    <div class="panel-section">
      <h3>Risks</h3>
      ${textList(analysis.risks)}
    </div>

    <div class="panel-section">
      <h3>Uncertainty</h3>
      <p>${escapeHTML(analysis.uncertainty)}</p>
    </div>

    <div class="small-note">
      ${currentMode === "ai"
        ? "AI-enhanced hypothetical analysis. It may still contain errors."
        : "Instant local interpretation. More detailed AI reasoning is being prepared."}
    </div>
  `;
}

/* =========================================
   THREE.JS SCENE
   ========================================= */

function disposeScene() {
  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  if (renderer) {
    renderer.dispose();
    renderer.forceContextLoss();
    renderer = null;
  }

  if (scene) {
    scene.traverse(object => {
      if (object.geometry) object.geometry.dispose();

      if (object.material) {
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        materials.forEach(material => material.dispose());
      }
    });
  }

  $("scene").innerHTML = "";
}

function createWorld(preservePosition = false, savedPosition = null, savedYaw = 0, savedPitch = 0) {
  const oldDecisions = preservePosition ? [...decisions] : [];

  worldObjects = [];
  locations = [];
  creatures = [];
  discoveries = [];
  nearbyObject = null;

  disposeScene();

  if (!preservePosition) {
    decisions = [];
    previousEvents = [];
    yaw = 0;
    pitch = 0;
  } else {
    decisions = oldDecisions;
    yaw = savedYaw;
    pitch = savedPitch;
  }

  $("worldTitle").textContent = worldData.title;
  $("worldDescription").textContent = worldData.description;

  $("analysisPanel").classList.add("hidden");
  $("journalPanel").classList.add("hidden");
  $("locationsPanel").classList.add("hidden");
  $("rulesPanel").classList.add("hidden");

  initializeScene(savedPosition);
  renderRules();
  updateJournal();
}

/* =========================================
   SCENE INITIALIZATION
   ========================================= */

function initializeScene(savedPosition = null) {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(worldData.skyColor);
  scene.fog = new THREE.Fog(worldData.fogColor, 22, 105);

  camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    .1,
    250
  );

  camera.position.copy(
    savedPosition || new THREE.Vector3(0, 2.2, 12)
  );

  camera.rotation.order = "YXZ";
  camera.rotation.set(pitch, yaw, 0);

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance"
  });

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;

  $("scene").appendChild(renderer.domElement);

  clock = new THREE.Clock();

  hemisphereLight = new THREE.HemisphereLight(0xb8dfff, 0x253126, 1.25);
  scene.add(hemisphereLight);

  ambientLight = new THREE.AmbientLight(0x9ab8dc, .35);
  scene.add(ambientLight);

  sunLight = new THREE.DirectionalLight(0xffe4bd, 1.6);
  sunLight.position.set(-25, 38, 15);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.left = -45;
  sunLight.shadow.camera.right = 45;
  sunLight.shadow.camera.top = 45;
  sunLight.shadow.camera.bottom = -45;
  scene.add(sunLight);

  worldGroup = new THREE.Group();
  objectGroup = new THREE.Group();
  creatureGroup = new THREE.Group();
  discoveryGroup = new THREE.Group();

  scene.add(worldGroup);
  worldGroup.add(objectGroup);
  worldGroup.add(creatureGroup);
  worldGroup.add(discoveryGroup);

  createSky();
  createTerrain();
  createWorldObjects();
  createLocations();
  createCreatures();
  createDiscoveries();
  createAtmosphere();

  renderer.domElement.addEventListener("click", requestPointerLock);
  window.onresize = onResize;

  animate();
}

/* =========================================
   SKY AND TERRAIN
   ========================================= */

function createSky() {
  const positions = [];

  for (let i = 0; i < 400; i++) {
    positions.push(
      (Math.random() - .5) * 180,
      Math.random() * 75 + 8,
      (Math.random() - .5) * 180
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );

  const stars = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: 0xd8e9ff,
      size: .15,
      transparent: true,
      opacity: worldData.biome === "space" ? .95 : .35
    })
  );

  scene.add(stars);

  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(4, 24, 24),
    new THREE.MeshBasicMaterial({
      color: worldData.biome === "snow" ? "#65718b" : "#ffd58a"
    })
  );

  sun.position.set(-42, 45, -75);
  scene.add(sun);
}

function terrainHeight(x, z) {
  let height =
    Math.sin(x * .08) * .65 +
    Math.cos(z * .07) * .55 +
    Math.sin((x + z) * .04) * .5;

  if (worldData.biome === "snow") {
    height += Math.max(0, Math.sin(x * .11) * Math.cos(z * .09)) * 2;
  }

  if (worldData.biome === "volcanic") {
    height += Math.sin(x * .12) * Math.cos(z * .12) * 2;
  }

  return height;
}

function createTerrain() {
  const geometry = new THREE.PlaneGeometry(120, 120, 65, 65);
  geometry.rotateX(-Math.PI / 2);

  const positions = geometry.attributes.position;

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = positions.getZ(i);
    positions.setY(i, terrainHeight(x, z));
  }

  geometry.computeVertexNormals();

  const terrain = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      color: worldData.groundColor,
      roughness: .92,
      metalness: .02
    })
  );

  terrain.receiveShadow = true;
  scene.add(terrain);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 300),
    new THREE.MeshStandardMaterial({
      color: worldData.groundColor,
      roughness: 1
    })
  );

  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.1;
  floor.receiveShadow = true;
  scene.add(floor);
}

/* =========================================
   OBJECT HELPERS
   ========================================= */

function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? .8,
    metalness: options.metalness ?? .05,
    emissive: options.emissive || 0x000000,
    emissiveIntensity: options.emissiveIntensity || 0
  });
}

function addMesh(group, geometry, mat, x, y, z, scale = 1) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(x, y, z);
  mesh.scale.setScalar(scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

function createTree(group, x, y, z, color, scale) {
  const trunk = addMesh(
    group,
    new THREE.CylinderGeometry(.22, .35, 2.5, 8),
    material("#68442e"),
    x, y + 1.2 * scale, z, scale
  );

  const leaves = addMesh(
    group,
    new THREE.ConeGeometry(1.5, 3.5, 9),
    material(color),
    x, y + 3.2 * scale, z, scale
  );

  return [trunk, leaves];
}

function createBuilding(group, x, y, z, color, scale) {
  const base = addMesh(
    group,
    new THREE.BoxGeometry(2.8, 3.8, 2.6),
    material(color),
    x, y + 1.9 * scale, z, scale
  );

  const roof = addMesh(
    group,
    new THREE.ConeGeometry(2.1, 1.2, 4),
    material("#35465d"),
    x, y + 4.35 * scale, z, scale
  );

  roof.rotation.y = Math.PI / 4;

  const windowMaterial = material("#9feaff", {
    emissive: "#3a9bc5",
    emissiveIntensity: .7
  });

  for (let i = -1; i <= 1; i++) {
    addMesh(
      group,
      new THREE.BoxGeometry(.38, .55, .06),
      windowMaterial,
      x + i * .7 * scale,
      y + 2.1 * scale,
      z + 1.32 * scale,
      scale
    );
  }

  return [base, roof];
}

function createObjectMesh(item, group = objectGroup) {
  const x = item.x;
  const z = item.z;
  const y = terrainHeight(x, z);
  const scale = item.scale || 1;
  const color = item.color;
  let meshes = [];

  switch (item.shape) {
    case "tree":
      meshes = createTree(group, x, y, z, color, scale);
      break;

    case "building":
      meshes = createBuilding(group, x, y, z, color, scale);
      break;

    case "crystal": {
      meshes = [addMesh(
        group,
        new THREE.OctahedronGeometry(1, 0),
        material(color, { metalness: .35, emissive: color, emissiveIntensity: .25 }),
        x, y + 1.2 * scale, z, scale
      )];
      break;
    }

    case "rock":
    case "mountain": {
      const rock = addMesh(
        group,
        new THREE.DodecahedronGeometry(1, 1),
        material(color),
        x, y + .7 * scale, z, scale
      );
      rock.scale.y *= item.shape === "mountain" ? 3 : .8;
      meshes = [rock];
      break;
    }

    case "plant":
    case "mushroom": {
      const stem = addMesh(
        group,
        new THREE.CylinderGeometry(.12, .18, 1.1, 8),
        material("#d6c6a0"),
        x, y + .55 * scale, z, scale
      );

      const cap = addMesh(
        group,
        new THREE.SphereGeometry(.65, 12, 10),
        material(color),
        x, y + 1.2 * scale, z, scale
      );

      meshes = [stem, cap];
      break;
    }

    case "portal": {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.2, .16, 12, 36),
        material(color, { emissive: color, emissiveIntensity: 1 })
      );

      ring.position.set(x, y + 1.7 * scale, z);
      ring.scale.setScalar(scale);
      group.add(ring);
      meshes = [ring];
      break;
    }

    case "tower": {
      meshes = [addMesh(
        group,
        new THREE.CylinderGeometry(.6, 1, 6, 10),
        material(color, { metalness: .25 }),
        x, y + 3 * scale, z, scale
      )];
      break;
    }

    case "water": {
      const water = addMesh(
        group,
        new THREE.CircleGeometry(2, 32),
        new THREE.MeshStandardMaterial({
          color, transparent: true, opacity: .75,
          roughness: .2, metalness: .25
        }),
        x, y + .08, z, scale
      );
      water.rotation.x = -Math.PI / 2;
      meshes = [water];
      break;
    }

    case "satellite":
    case "machine":
    case "vehicle":
    case "monument": {
      const body = addMesh(
        group,
        new THREE.BoxGeometry(1.5, 1.2, 2),
        material(color, { metalness: .5 }),
        x, y + 1.1 * scale, z, scale
      );

      const detail = addMesh(
        group,
        new THREE.SphereGeometry(.4, 12, 12),
        material("#a8e9ff", { emissive: "#4b9dff", emissiveIntensity: .8 }),
        x, y + 1.8 * scale, z, scale
      );

      meshes = [body, detail];
      break;
    }

    case "moon":
    case "star":
    case "sphere":
    case "ice": {
      meshes = [addMesh(
        group,
        new THREE.IcosahedronGeometry(1, 2),
        material(color, { metalness: .2, emissive: color, emissiveIntensity: .12 }),
        x, y + 1.2 * scale, z, scale
      )];
      break;
    }

    default: {
      meshes = [addMesh(
        group,
        new THREE.BoxGeometry(1.5, 1.5, 1.5),
        material(color),
        x, y + .75, z, scale
      )];
    }
  }

  meshes.forEach(mesh => {
    mesh.userData.simulationItem = item;
  });

  return meshes;
}

function createWorldObjects() {
  worldData.objects.forEach((item, index) => {
    const meshes = createObjectMesh(item);

    worldObjects.push({
      ...item,
      meshes,
      discovered: false,
      index
    });
  });
}

/* =========================================
   LOCATIONS
   ========================================= */

function createLocations() {
  worldData.locations.forEach((item, index) => {
    const group = new THREE.Group();
    const y = terrainHeight(item.x, item.z);

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(.8, .8, .12, 24),
      material("#244e76", {
        emissive: "#347fbc",
        emissiveIntensity: .35
      })
    );

    base.position.set(item.x, y + .15, item.z);
    group.add(base);

    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(.045, .045, 3, 8),
      new THREE.MeshBasicMaterial({
        color: 0x75eaff,
        transparent: true,
        opacity: .65
      })
    );

    beacon.position.set(item.x, y + 1.7, item.z);
    group.add(beacon);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(.7, .045, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x8beaff })
    );

    ring.rotation.x = Math.PI / 2;
    ring.position.set(item.x, y + .25, item.z);
    group.add(ring);

    scene.add(group);

    locations.push({
      ...item,
      group,
      discovered: false,
      index
    });
  });

  renderLocations();
}

function renderLocations() {
  $("locationList").innerHTML = locations.map((location, index) => `
    <div class="effect-item">
      <strong>${escapeHTML(location.name)}</strong>
      <p>${escapeHTML(location.description)}</p>
      <button class="hud-btn" data-location="${index}">Travel here →</button>
    </div>
  `).join("");

  document.querySelectorAll("[data-location]").forEach(button => {
    button.addEventListener("click", () => {
      const location = locations[Number(button.dataset.location)];
      if (location) travelToLocation(location);
    });
  });
}

function travelToLocation(location) {
  camera.position.set(
    location.x,
    terrainHeight(location.x, location.z) + 2.2,
    location.z + 3
  );

  location.discovered = true;
  showInteraction(location.name, location.description);
  updateJournal();
}

/* =========================================
   CREATURES
   ========================================= */

function createCreatures() {
  worldData.creatures.forEach((item, index) => {
    const group = new THREE.Group();
    const mat = material(item.color, {
      emissive: item.color,
      emissiveIntensity: .1
    });

    const body = new THREE.Mesh(
      new THREE.SphereGeometry(.75, 18, 14),
      mat
    );

    body.scale.set(1.25, .8, 1);
    body.position.y = 1.2;
    body.castShadow = true;
    group.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(.38, 14, 12),
      mat
    );

    head.position.set(0, 1.65, -.7);
    group.add(head);

    group.position.set(
      item.x,
      terrainHeight(item.x, item.z),
      item.z
    );

    scene.add(group);

    creatures.push({
      ...item,
      group,
      originX: item.x,
      originZ: item.z,
      phase: index * 2,
      speed: .3 + Math.random() * .3
    });
  });
}

function updateCreatures(delta, elapsed) {
  creatures.forEach(creature => {
    const group = creature.group;
    const phase = elapsed * creature.speed + creature.phase;

    if (creature.behavior === "float" || creature.behavior === "fly") {
      group.position.y = terrainHeight(
        group.position.x, group.position.z
      ) + 1.5 + Math.sin(phase * 1.8) * .45;
    } else {
      group.position.y = terrainHeight(
        group.position.x, group.position.z
      ) + Math.abs(Math.sin(phase * 2)) * .15;
    }

    if (creature.behavior === "follow") {
      const direction = new THREE.Vector3()
        .subVectors(camera.position, group.position);

      direction.y = 0;

      if (direction.length() > 4) {
        direction.normalize();
        group.position.addScaledVector(direction, delta * .8);
      }
    } else {
      group.position.x = creature.originX + Math.sin(phase) * 2;
      group.position.z = creature.originZ + Math.cos(phase * .7) * 1.5;
    }

    group.rotation.y = Math.sin(phase) * .3;
  });
}

/* =========================================
   DISCOVERIES
   ========================================= */

function createDiscoveries() {
  worldData.discoveries.forEach((description, index) => {
    const x = -18 + (index % 4) * 11;
    const z = -14 - Math.floor(index / 4) * 9;
    const group = new THREE.Group();

    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(.55, 0),
      new THREE.MeshStandardMaterial({
        color: 0x72e8ff,
        emissive: 0x278ecb,
        emissiveIntensity: 1.2,
        metalness: .3
      })
    );

    crystal.position.y = 1.5;
    group.add(crystal);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(.8, .025, 8, 32),
      new THREE.MeshBasicMaterial({
        color: 0x8beaff,
        transparent: true,
        opacity: .75
      })
    );

    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.5;
    group.add(ring);

    group.position.set(x, terrainHeight(x, z), z);
    discoveryGroup.add(group);

    discoveries.push({
      name: "Discovery",
      description,
      group,
      found: false,
      index
    });
  });
}

/* =========================================
   ATMOSPHERE
   ========================================= */

let atmospherePoints = null;

function createAtmosphere() {
  const count = worldData.biome === "snow" ? 300 : 150;
  const positions = [];

  for (let i = 0; i < count; i++) {
    positions.push(
      (Math.random() - .5) * 90,
      Math.random() * 35,
      (Math.random() - .5) * 90
    );
  }

  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );

  const color = worldData.biome === "snow"
    ? 0xe6f5ff
    : worldData.biome === "volcanic"
      ? 0xffa36b
      : 0xc2e8ff;

  atmospherePoints = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color,
      size: worldData.biome === "snow" ? .11 : .08,
      transparent: true,
      opacity: .6
    })
  );

  scene.add(atmospherePoints);
}

function updateAtmosphere(delta, elapsed) {
  if (!atmospherePoints) return;

  const positions = atmospherePoints.geometry.attributes.position;

  for (let i = 0; i < positions.count; i++) {
    let y = positions.getY(i);
    let x = positions.getX(i);

    if (worldData.biome === "snow") {
      y -= delta * 1.8;
      x += Math.sin(elapsed + i) * delta * .4;
    } else {
      y += Math.sin(elapsed * .3 + i) * delta * .03;
    }

    if (y < 0) y = 30;

    positions.setXY(i, x, y);
  }

  positions.needsUpdate = true;
}

function updateDayNight(elapsed) {
  const cycle = (Math.sin(elapsed * .035) + 1) / 2;
  const brightness = .25 + cycle * .75;

  sunLight.intensity = .35 + cycle * 1.35;
  ambientLight.intensity = .18 + cycle * .35;
  hemisphereLight.intensity = .55 + cycle * .8;
}

/* =========================================
   INTERACTIONS
   ========================================= */

function distanceXZ(a, b) {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dz * dz);
}

function findNearby() {
  nearbyObject = null;
  let closest = 3.5;

  const check = (item, position) => {
    const distance = distanceXZ(camera.position, position);

    if (distance < closest) {
      closest = distance;
      nearbyObject = item;
    }
  };

  worldObjects.forEach(item => {
    if (item.interactable) check(item, item);
  });

  locations.forEach(item => check(item, item));

  discoveries.forEach(item => {
    if (!item.found) check(item, item.group.position);
  });

  $("interactionHint").classList.toggle("hidden", !nearbyObject);

  if (nearbyObject) {
    $("interactionHint").textContent =
      `Press E to interact with ${nearbyObject.name || "discovery"}`;
  }
}

function interact() {
  if (!nearbyObject) return;

  if (nearbyObject.group && nearbyObject.found !== undefined &&
      nearbyObject.description && nearbyObject.name === "Discovery") {
    nearbyObject.found = true;
    nearbyObject.group.visible = false;

    decisions.push({
      title: "Discovery found",
      description: nearbyObject.description
    });

    updateJournal();
    showInteraction("New discovery!", nearbyObject.description);
    return;
  }

  if (nearbyObject.group && nearbyObject.index !== undefined &&
      nearbyObject.name && !nearbyObject.meshes) {
    travelToLocation(nearbyObject);
    return;
  }

  if (nearbyObject.meshes) {
    nearbyObject.discovered = true;

    decisions.push({
      title: `Explored ${nearbyObject.name}`,
      description: nearbyObject.description
    });

    updateJournal();

    showInteraction(
      nearbyObject.name,
      nearbyObject.description || "You discovered something in this reality."
    );
  }
}

function showInteraction(title, description) {
  $("interactionTitle").textContent = title;
  $("interactionBody").innerHTML = `
    <p>${escapeHTML(description)}</p>
    <p class="small-note">Your exploration has been recorded in the journal.</p>
  `;

  showModal("interactionModal");
}

/* =========================================
   WORLD EFFECTS
   ========================================= */

function applyWorldEffect(effect) {
  const x = camera.position.x + (Math.random() - .5) * 12;
  const z = camera.position.z - 8 - Math.random() * 8;
  const y = terrainHeight(x, z);

  const colors = {
    energy: "#6ceaff",
    nature: "#73d69c",
    structures: "#a9b8ca",
    night: "#a59bff",
    storm: "#8a9cb8",
    flood: "#399bdc",
    destroy: "#ff765d",
    freeze: "#b9e9ff",
    fire: "#ff7d42",
    grow: "#72e5a2",
    crystals: "#c18cff",
    fog: "#c1d2e8",
    gravity: "#ad83ff"
  };

  const color = colors[effect] || "#70dfff";

  if (effect === "night") {
    scene.background = new THREE.Color("#070b25");
    scene.fog.color.set("#101832");
    sunLight.intensity = .15;
    showToast("The world has entered a darker phase.");
    return;
  }

  if (effect === "fog") {
    scene.fog = new THREE.FogExp2("#aabbd0", .025);
    showToast("A mysterious fog spreads.");
    return;
  }

  if (effect === "gravity") {
    creatures.forEach(creature => {
      creature.group.position.y += 2.5;
    });
    showToast("Lifeforms begin to float.");
    return;
  }

  if (effect === "flood") {
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 90),
      new THREE.MeshStandardMaterial({
        color: 0x278fce,
        transparent: true,
        opacity: .52,
        metalness: .25,
        roughness: .2
      })
    );

    water.rotation.x = -Math.PI / 2;
    water.position.y = 1.1;
    worldGroup.add(water);

    showToast("Water spreads across the landscape.");
    return;
  }

  if (effect === "restore") {
    scene.background = new THREE.Color(worldData.skyColor);
    scene.fog = new THREE.Fog(worldData.fogColor, 22, 105);
    sunLight.intensity = 1.5;
    showToast("The original environment is restored.");
    return;
  }

  if (effect === "destroy") {
    const target = worldObjects.find(item => item.meshes?.length);

    if (target) {
      target.meshes.forEach(mesh => mesh.visible = false);
    }

    showToast("Part of the environment has been destroyed.");
    return;
  }

  if (effect === "fire") {
    const fire = new THREE.PointLight(0xff6a28, 3, 18);
    fire.position.set(x, y + 2, z);
    worldGroup.add(fire);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(.8, 2.5, 8),
      new THREE.MeshBasicMaterial({
        color: 0xff783e,
        transparent: true,
        opacity: .8
      })
    );

    flame.position.copy(fire.position);
    worldGroup.add(flame);

    showToast("A fire appears.");
    return;
  }

  const shape =
    effect === "nature" || effect === "grow" ? "tree" :
    effect === "structures" ? "building" :
    effect === "crystals" ? "crystal" :
    effect === "freeze" ? "ice" :
    "sphere";

  const item = {
    name: `New ${shape}`,
    shape,
    color,
    x,
    z,
    scale: 1.4,
    description: `A visual change caused by your decision: ${effect}.`,
    interactable: true
  };

  const meshes = createObjectMesh(item);

  worldObjects.push({
    ...item,
    meshes,
    discovered: false
  });

  showToast(`Reality changed: ${effect}`);
}

/* =========================================
   STORY EVENTS
   ========================================= */

async function createEvent() {
  if (!analysis || !worldData) return;

  if (getModelStatus().state !== "ready") {
    showToast("AI is still loading. You can explore your instant world meanwhile.");
    return;
  }

  $("eventBtn").disabled = true;
  showToast("Creating a new AI story event...");

  try {
    const event = await generateStoryEvent(
      currentQuestion,
      analysis,
      worldData.history,
      discoveries.filter(item => item.found).map(item => item.description),
      previousEvents
    );

    previousEvents.push(event.title);
    displayEvent(event);
  } catch (error) {
    console.error(error);
    showToast("Could not create a story event: " + error.message);
  } finally {
    $("eventBtn").disabled = false;
  }
}

function displayEvent(event) {
  $("eventTitle").textContent = event.title;

  $("eventBody").innerHTML = `
    <p>${escapeHTML(event.description)}</p>
    <h3 style="color:#65e6ff;font:600 11px Orbitron;margin-top:20px">WHAT WILL YOU DO?</h3>
    <div id="eventChoices"></div>
  `;

  const container = $("eventChoices");

  event.choices.forEach(choice => {
    const button = document.createElement("button");
    button.className = "choice-btn";

    button.innerHTML = `
      <strong>${escapeHTML(choice.title)}</strong>
      <small>${escapeHTML(choice.description)}</small>
      <small style="color:#72e5b0">Possible outcome: ${escapeHTML(choice.consequence)}</small>
    `;

    button.addEventListener("click", () => {
      applyWorldEffect(choice.world_effect);

      decisions.push({
        title: choice.title,
        description: choice.consequence
      });

      updateJournal();
      closeModal("eventModal");
      showToast("Your decision has changed this reality.");
    });

    container.appendChild(button);
  });

  showModal("eventModal");
}

/* =========================================
   JOURNAL
   ========================================= */

function updateJournal() {
  const found = discoveries.filter(item => item.found);

  $("discoveryList").innerHTML = found.length
    ? found.map(item => `<div class="effect-item">${escapeHTML(item.description)}</div>`).join("")
    : "<p>No discoveries yet. Explore glowing objects.</p>";

  $("decisionList").innerHTML = decisions.length
    ? decisions.slice().reverse().map(item => `
      <div class="effect-item">
        <strong>${escapeHTML(item.title)}</strong>
        <div style="margin-top:5px">${escapeHTML(item.description)}</div>
      </div>
    `).join("")
    : "<p>Your decisions will appear here.</p>";
}

/* =========================================
   WORLD RULES
   ========================================= */

function renderRules() {
  $("rulesList").innerHTML = `
    <div class="panel-section">
      <h3>Scenario history</h3>
      <p>${escapeHTML(worldData.history)}</p>
    </div>
    <div class="panel-section">
      <h3>Environment</h3>
      <p>${escapeHTML(worldData.terrain)}</p>
      <span class="tag">${escapeHTML(worldData.biome)}</span>
    </div>
    <div class="panel-section">
      <h3>Rules of this universe</h3>
      ${textList(worldData.world_rules)}
    </div>
    <div class="panel-section">
      <h3>Visual atmosphere</h3>
      <p>${escapeHTML(worldData.visual_mood)}</p>
    </div>
  `;
}

/* =========================================
   PLAYER MOVEMENT
   ========================================= */

function requestPointerLock() {
  renderer?.domElement?.requestPointerLock?.();
}

document.addEventListener("pointerlockchange", () => {
  isPointerLocked = document.pointerLockElement === renderer?.domElement;
});

document.addEventListener("mousemove", event => {
  if (!isPointerLocked) return;

  yaw -= event.movementX * .0022;
  pitch -= event.movementY * .0022;
  pitch = Math.max(-1.35, Math.min(1.35, pitch));

  if (camera) camera.rotation.set(pitch, yaw, 0);
});

document.addEventListener("keydown", event => {
  keys[event.code] = true;

  if (event.code === "KeyE" && !event.repeat) {
    interact();
  }
});

document.addEventListener("keyup", event => {
  keys[event.code] = false;
});

function updatePlayer(delta) {
  if (!camera) return;

  const direction = new THREE.Vector3();

  const forward = new THREE.Vector3(
    -Math.sin(yaw), 0, -Math.cos(yaw)
  );

  const right = new THREE.Vector3(
    Math.cos(yaw), 0, -Math.sin(yaw)
  );

  if (keys.KeyW || keys.ArrowUp) direction.add(forward);
  if (keys.KeyS || keys.ArrowDown) direction.sub(forward);
  if (keys.KeyD || keys.ArrowRight) direction.add(right);
  if (keys.KeyA || keys.ArrowLeft) direction.sub(right);

  if (direction.lengthSq() > 0) {
    direction.normalize();

    const speed = keys.ShiftLeft || keys.ShiftRight ? 11 : 6;

    camera.position.addScaledVector(direction, speed * delta);

    if (soundEnabled && performance.now() - lastFootstep > 400) {
      playFootstep();
      lastFootstep = performance.now();
    }
  }

  camera.position.x = THREE.MathUtils.clamp(camera.position.x, -55, 55);
  camera.position.z = THREE.MathUtils.clamp(camera.position.z, -55, 55);

  camera.position.y = terrainHeight(
    camera.position.x,
    camera.position.z
  ) + 2.2;

  camera.rotation.set(pitch, yaw, 0);
}

/* =========================================
   SOUND
   ========================================= */

function toggleSound() {
  soundEnabled = !soundEnabled;
  $("soundBtn").textContent = soundEnabled ? "♫ Sound: On" : "♫ Sound: Off";

  if (soundEnabled) {
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();

      if (audioContext.state === "suspended") {
        audioContext.resume();
      }

      showToast("Sound effects enabled.");
    } catch {
      soundEnabled = false;
      $("soundBtn").textContent = "♫ Sound: Off";
      showToast("Audio is not supported.");
    }
  } else {
    showToast("Sound effects disabled.");
  }
}

function playFootstep() {
  if (!audioContext || !soundEnabled) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = 75 + Math.random() * 25;

  gain.gain.setValueAtTime(.035, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    .001,
    audioContext.currentTime + .09
  );

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + .1);
}

/* =========================================
   ANIMATION LOOP
   ========================================= */

function animate() {
  if (!renderer || !scene || !camera) return;

  animationId = requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), .04);
  const elapsed = clock.elapsedTime;

  updatePlayer(delta);
  updateCreatures(delta, elapsed);
  updateAtmosphere(delta, elapsed);
  updateDayNight(elapsed);
  findNearby();

  discoveries.forEach((item, index) => {
    if (item.found) return;

    item.group.rotation.y += delta * .7;

    item.group.position.y =
      terrainHeight(item.group.position.x, item.group.position.z) +
      1.5 + Math.sin(elapsed * 1.5 + index) * .22;
  });

  locations.forEach(location => {
    location.group.children.forEach(child => {
      if (child.geometry?.type === "TorusGeometry") {
        child.rotation.z += delta * .45;
      }
    });
  });

  renderer.render(scene, camera);
}

function onResize() {
  if (!camera || !renderer) return;

  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

/* =========================================
   BUTTONS AND PANELS
   ========================================= */

$("analysisBtn").addEventListener("click", showAnalysisPanel);

$("eventBtn").addEventListener("click", createEvent);

$("journalBtn").addEventListener("click", () => {
  updateJournal();
  openPanel("journalPanel");
});

$("locationsBtn").addEventListener("click", () => {
  renderLocations();
  openPanel("locationsPanel");
});

$("rulesBtn").addEventListener("click", () => {
  renderRules();
  openPanel("rulesPanel");
});

$("soundBtn").addEventListener("click", toggleSound);

$("aiBadge").addEventListener("click", async () => {
  const status = getModelStatus();

  if (status.state === "error" || status.state === "idle") {
    showToast("Trying to load the AI model again...");

    try {
      await retryAI();
      showToast("AI model is ready. Generate another world to use it.");
    } catch {
      showToast("AI could not load. Instant mode remains available.");
    }
  } else if (status.state === "loading") {
    showToast(status.message);
  } else {
    showToast("AI model is ready.");
  }
});

$("exitBtn").addEventListener("click", () => {
  simulationVersion++;
  document.exitPointerLock?.();

  disposeScene();

  $("exploration").classList.add("hidden");
  $("home").classList.remove("hidden");

  closeModal("interactionModal");
  closeModal("eventModal");

  activePanels.forEach(id => $(id).classList.add("hidden"));
  activePanels = [];

  showToast("You have exited the alternate reality.");
});

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => {
    const id = button.dataset.close;

    if (id.endsWith("Panel")) closePanel(id);
    else closeModal(id);
  });
});

$("interactionModal").addEventListener("click", event => {
  if (event.target.id === "interactionModal") {
    closeModal("interactionModal");
  }
});

$("eventModal").addEventListener("click", event => {
  if (event.target.id === "eventModal") {
    closeModal("eventModal");
  }
});

/* =========================================
   INITIAL PAGE STATE
   ========================================= */

updateModelDisplay(getModelStatus());

console.log("WHAT IF? Hybrid simulator loaded.");
console.log("The AI model will load only after the visitor starts a simulation.");
