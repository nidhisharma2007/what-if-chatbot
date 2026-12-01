
import { pipeline } from
  "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1";

const MODEL_ID = "onnx-community/Qwen2.5-0.5B-Instruct";

let generator = null;
let loadingPromise = null;
let activeDevice = "wasm";

const clampText = (value, max = 500) =>
  String(value ?? "").trim().slice(0, max);

function cleanList(value, maxItems = 6, maxLength = 300) {
  if (!Array.isArray(value)) return [];
  return value
    .map(item => clampText(item, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

function safeColor(value, fallback) {
  const color = String(value || "");
  return /^#[0-9a-fA-F]{6}$/.test(color) ? color : fallback;
}

function safeNumber(value, fallback, min, max) {
  const number = Number(value);
  return Number.isFinite(number)
    ? Math.max(min, Math.min(max, number))
    : fallback;
}

function extractJSON(text) {
  if (!text) throw new Error("The AI returned an empty response.");

  const cleaned = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {}

  const start = cleaned.indexOf("{");
  if (start === -1) {
    throw new Error("No JSON object was found in the AI response.");
  }

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < cleaned.length; i++) {
    const char = cleaned[i];

    if (inString) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') inString = false;
      continue;
    }

    if (char === '"') inString = true;
    else if (char === "{") depth++;
    else if (char === "}") {
      depth--;
      if (depth === 0) {
        return JSON.parse(cleaned.slice(start, i + 1));
      }
    }
  }

  throw new Error("The AI response contained incomplete JSON.");
}

async function loadModel(onProgress = () => {}) {
  if (generator) return generator;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    try {
      onProgress("Preparing the AI model...");

      const options = {
        dtype: "q4",
        progress_callback: data => {
          if (data?.status === "progress") {
            const percent = Math.round(data.progress || 0);
            onProgress(`Downloading AI model: ${percent}%`);
          } else if (data?.status) {
            onProgress(`AI model: ${data.status}`);
          }
        }
      };

      if (navigator.gpu) {
        try {
          onProgress("Trying browser GPU acceleration...");
          generator = await pipeline(
            "text-generation",
            MODEL_ID,
            { ...options, device: "webgpu" }
          );
          activeDevice = "webgpu";
          return generator;
        } catch (error) {
          console.warn("WebGPU unavailable; switching to WASM.", error);
          generator = null;
        }
      }

      onProgress("Preparing the browser AI engine...");
      generator = await pipeline(
        "text-generation",
        MODEL_ID,
        { ...options, device: "wasm" }
      );

      activeDevice = "wasm";
      return generator;
    } catch (error) {
      loadingPromise = null;
      generator = null;
      throw new Error(
        "The AI model could not load. Check your internet connection, refresh the page, and try again. " +
        (error?.message || "")
      );
    }
  })();

  try {
    return await loadingPromise;
  } finally {
    loadingPromise = null;
  }
}

async function askModel(prompt, maxTokens = 850, onProgress = () => {}) {
  const model = await loadModel(onProgress);

  const result = await model(prompt, {
    max_new_tokens: maxTokens,
    do_sample: false,
    repetition_penalty: 1.08,
    return_full_text: false
  });

  return result?.[0]?.generated_text || "";
}

async function askJSON(prompt, maxTokens = 850, onProgress = () => {}) {
  let firstError;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const currentPrompt = attempt === 0
        ? prompt
        : `${prompt}\n\nIMPORTANT: Your previous response was invalid or incomplete. Return one compact, valid JSON object only. Do not use markdown fences. Do not add text before or after it. Keep every field short.`;

      const raw = await askModel(
        currentPrompt,
        attempt === 0 ? maxTokens : Math.min(maxTokens, 650),
        onProgress
      );

      return extractJSON(raw);
    } catch (error) {
      firstError ||= error;
      console.warn(`AI JSON attempt ${attempt + 1} failed:`, error);
    }
  }

  throw new Error(
    "The AI could not create a complete scenario. Please try a shorter or clearer question. " +
    (firstError?.message || "")
  );
}

function normalizeAnalysis(data, question) {
  const effects = value => {
    if (!Array.isArray(value)) return [];
    return value.slice(0, 5).map(item => {
      if (typeof item === "string") {
        return { event: clampText(item, 250), reason: "" };
      }
      return {
        event: clampText(item?.event, 250),
        reason: clampText(item?.reason, 250)
      };
    }).filter(item => item.event);
  };

  const chains = Array.isArray(data.cause_effect_chains)
    ? data.cause_effect_chains.slice(0, 5).map(item => ({
        cause: clampText(item?.cause, 160),
        result: clampText(item?.result, 220),
        explanation: clampText(item?.explanation, 220)
      })).filter(item => item.cause && item.result)
    : [];

  const choices = Array.isArray(data.choices)
    ? data.choices.slice(0, 4).map((item, index) => ({
        title: clampText(item?.title, 100) || `Choice ${index + 1}`,
        description: clampText(item?.description, 220),
        consequence: clampText(item?.consequence, 250),
        world_effect: ["energy", "nature", "structures", "night", "storm",
          "flood", "restore", "destroy", "freeze", "fire", "grow",
          "crystals", "fog", "gravity"].includes(item?.world_effect)
          ? item.world_effect
          : "energy"
      }))
    : [];

  return {
    question: clampText(question, 700),
    interpretation: clampText(data.interpretation, 500),
    category: clampText(data.category, 80) || "Mixed scenario",
    changed_condition: clampText(data.changed_condition, 300),
    assumptions: cleanList(data.assumptions, 4),
    direct_answer: clampText(data.direct_answer, 700),
    baseline: clampText(data.baseline, 300),
    immediate_effects: effects(data.immediate_effects),
    short_term_effects: effects(data.short_term_effects),
    long_term_effects: effects(data.long_term_effects),
    affected_systems: cleanList(data.affected_systems, 8, 100),
    cause_effect_chains: chains,
    benefits: cleanList(data.benefits, 4),
    risks: cleanList(data.risks, 5),
    uncertainty: clampText(data.uncertainty, 400),
    confidence: ["low", "medium", "high"].includes(
      String(data.confidence).toLowerCase()
    ) ? String(data.confidence).toLowerCase() : "medium",
    visual_scenes: cleanList(data.visual_scenes, 5, 220),
    choices
  };
}

export async function generateScenarioAnalysis(question, onProgress = () => {}) {
  const prompt = `
You are the scenario analyst for a What-If alternate reality simulator.

Analyse the user's exact hypothetical question. Do not force it into a preset scenario.
Identify what condition changes, what remains unchanged, and what assumptions are needed.
Reason through cause and effect. Separate immediate, short-term, and long-term consequences.
For scientific scenarios, use established scientific principles where possible.
For social, historical, technological, or fictional scenarios, reason consistently within the premise.
Do not pretend uncertain outcomes are facts. If the question is ambiguous, state a reasonable interpretation.
Avoid claiming that a small browser simulation is a real physical prediction.

USER QUESTION:
${question}

Return ONLY one valid compact JSON object with these exact keys:
{
 "interpretation":"What the user is asking, in plain language",
 "category":"science, physics, environment, biology, society, technology, history, economics, or fiction",
 "changed_condition":"The main rule or condition that is different",
 "assumptions":["reasonable assumption"],
 "baseline":"What normally happens in reality",
 "direct_answer":"A clear direct answer to the user's question",
 "immediate_effects":[{"event":"effect","reason":"why it happens"}],
 "short_term_effects":[{"event":"effect","reason":"why it happens"}],
 "long_term_effects":[{"event":"effect","reason":"why it happens"}],
 "affected_systems":["system"],
 "cause_effect_chains":[{"cause":"cause","result":"result","explanation":"connection"}],
 "benefits":["possible benefit"],
 "risks":["possible risk"],
 "uncertainty":"What is uncertain and why",
 "confidence":"low, medium, or high",
 "visual_scenes":["specific visible scene that represents a consequence"],
 "choices":[{"title":"choice","description":"what the explorer does","consequence":"likely outcome","world_effect":"energy, nature, structures, night, storm, flood, restore, destroy, freeze, fire, grow, crystals, fog, or gravity"}]
}

Rules:
- Include 2 to 4 effects in each time period.
- Include 2 to 4 cause-effect chains.
- Include 2 to 4 choices.
- Keep every item concise and relevant to this exact question.
- Do not invent unrelated creatures or fantasy elements for realistic scenarios.
- If a consequence is speculative, label it as such in the explanation.
- JSON only.
`;

  const data = await askJSON(prompt, 1050, onProgress);
  return normalizeAnalysis(data, question);
}

function normalizeWorld(data, analysis) {
  const allowedShapes = [
    "tree", "building", "crystal", "rock", "plant", "portal",
    "sphere", "tower", "mountain", "water", "satellite", "vehicle",
    "mushroom", "monument", "machine", "moon", "star", "ice"
  ];

  const allowedBiomes = [
    "forest", "desert", "snow", "alien", "ocean", "city",
    "volcanic", "grassland", "ruins", "space"
  ];

  const allowedBehaviors = ["wander", "float", "follow", "fly"];

  const objects = Array.isArray(data.objects)
    ? data.objects.slice(0, 22).map((item, index) => ({
        name: clampText(item?.name, 70) || `Object ${index + 1}`,
        shape: allowedShapes.includes(item?.shape) ? item.shape : "rock",
        color: safeColor(item?.color, "#65a9cf"),
        x: safeNumber(item?.x, (index % 5 - 2) * 7, -38, 38),
        z: safeNumber(item?.z, (Math.floor(index / 5) - 2) * 7 - 5, -38, 38),
        scale: safeNumber(item?.scale, 1.2, .4, 4),
        description: clampText(item?.description, 220),
        interactable: Boolean(item?.interactable),
        effect: clampText(item?.effect, 40)
      }))
    : [];

  const locations = Array.isArray(data.locations)
    ? data.locations.slice(0, 5).map((item, index) => ({
        name: clampText(item?.name, 70) || `Location ${index + 1}`,
        description: clampText(item?.description, 240),
        x: safeNumber(item?.x, (index - 2) * 12, -35, 35),
        z: safeNumber(item?.z, -18 - index * 4, -38, 38)
      }))
    : [];

  const creatures = Array.isArray(data.creatures)
    ? data.creatures.slice(0, 5).map((item, index) => ({
        name: clampText(item?.name, 70) || `Lifeform ${index + 1}`,
        description: clampText(item?.description, 180),
        color: safeColor(item?.color, "#a7e8d1"),
        behavior: allowedBehaviors.includes(item?.behavior)
          ? item.behavior : "wander",
        x: safeNumber(item?.x, index * 5 - 10, -30, 30),
        z: safeNumber(item?.z, -10 - index * 4, -35, 35)
      }))
    : [];

  return {
    title: clampText(data.title, 90) || "Alternate Reality",
    description: clampText(data.description, 300) || analysis.direct_answer,
    history: clampText(data.history, 500),
    biome: allowedBiomes.includes(data.biome) ? data.biome : "grassland",
    terrain: clampText(data.terrain, 200),
    skyColor: safeColor(data.skyColor, "#172b48"),
    groundColor: safeColor(data.groundColor, "#405d50"),
    fogColor: safeColor(data.fogColor, "#8294a6"),
    world_rules: cleanList(data.world_rules, 6),
    objects,
    locations,
    creatures,
    discoveries: cleanList(data.discoveries, 6, 200),
    visual_mood: clampText(data.visual_mood, 200)
  };
}

export async function generateAIWorld(question, analysis, onProgress = () => {}) {
  const prompt = `
Create a coherent, explorable 3D world blueprint for this What-If scenario.
The world must visually represent the consequences in the scenario analysis.
Do not simply create a generic fantasy world. Match the subject and environment.
Use the visual scenes and consequences to decide the terrain, objects, lighting mood, and locations.
A realistic scenario should look grounded and recognisable. A fictional premise may be imaginative.

QUESTION:
${question}

SCENARIO ANALYSIS:
${JSON.stringify(analysis)}

Return ONLY valid compact JSON:
{
 "title":"short world title",
 "description":"one or two sentences describing this world",
 "history":"short explanation of how this reality changed",
 "biome":"forest, desert, snow, alien, ocean, city, volcanic, grassland, ruins, or space",
 "terrain":"description of the ground and landscape",
 "skyColor":"#RRGGBB",
 "groundColor":"#RRGGBB",
 "fogColor":"#RRGGBB",
 "visual_mood":"lighting and atmosphere",
 "world_rules":["rule"],
 "objects":[
  {"name":"name","shape":"tree, building, crystal, rock, plant, portal, sphere, tower, mountain, water, satellite, vehicle, mushroom, monument, machine, moon, star, or ice","color":"#RRGGBB","x":0,"z":-10,"scale":1.5,"description":"what it represents","interactable":true,"effect":"nature"}
 ],
 "locations":[{"name":"place","description":"what can be explored there","x":-12,"z":-15}],
 "creatures":[{"name":"lifeform","description":"description","color":"#RRGGBB","behavior":"wander, float, follow, or fly","x":8,"z":-12}],
 "discoveries":["interesting discovery"]
}

Requirements:
- Create 10 to 16 objects and 3 to 5 locations.
- Create 0 to 3 creatures. Do not add creatures unless they make sense.
- Put objects at varied x and z positions between -30 and 30.
- Use the correct shapes from the allowed list.
- Make the main consequence visually obvious.
- Use different object types and colours; avoid repetitive rows of identical objects.
- Keep descriptions short. JSON only.
`;

  const data = await askJSON(prompt, 1250, onProgress);
  const world = normalizeWorld(data, analysis);

  if (world.objects.length < 3) {
    throw new Error("The AI created too few world objects. Please try generating again.");
  }

  return world;
}

export async function generateStoryEvent(
  question,
  analysis,
  history,
  discoveries,
  previousEvents,
  onProgress = () => {}
) {
  const prompt = `
Create one meaningful event in an interactive What-If simulation.
The event must follow from the scenario's established consequences.
Do not introduce an unrelated event.
Give the explorer choices with plausible consequences.

QUESTION: ${question}
ANALYSIS: ${JSON.stringify(analysis)}
WORLD HISTORY: ${history}
DISCOVERIES: ${JSON.stringify(discoveries)}
PREVIOUS EVENTS: ${JSON.stringify(previousEvents)}

Return ONLY valid JSON:
{
 "title":"event title",
 "description":"what is happening and why",
 "choices":[
  {"title":"choice","description":"what the explorer does","consequence":"what may happen next","world_effect":"energy, nature, structures, night, storm, flood, restore, destroy, freeze, fire, grow, crystals, fog, or gravity"}
 ]
}
Include 2 or 3 choices. Keep it relevant and concise. JSON only.
`;

  const data = await askJSON(prompt, 650, onProgress);

  const validEffects = [
    "energy", "nature", "structures", "night", "storm", "flood",
    "restore", "destroy", "freeze", "fire", "grow", "crystals",
    "fog", "gravity"
  ];

  return {
    title: clampText(data.title, 100) || "A new event",
    description: clampText(data.description, 500),
    choices: (Array.isArray(data.choices) ? data.choices : [])
      .slice(0, 3)
      .map((item, index) => ({
        title: clampText(item?.title, 100) || `Choice ${index + 1}`,
        description: clampText(item?.description, 220),
        consequence: clampText(item?.consequence, 250),
        world_effect: validEffects.includes(item?.world_effect)
          ? item.world_effect : "energy"
      }))
  };
}

export function getAIStatus() {
  return {
    loaded: Boolean(generator),
    device: activeDevice,
    model: MODEL_ID
  };
}
