
import { pipeline } from
  "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1";

const MODEL_ID = "onnx-community/Qwen2.5-0.5B-Instruct";

let generator = null;
let loadingPromise = null;
let modelState = "idle";
let modelProgress = 0;
let modelMessage = "AI model not loaded.";
let activeDevice = "wasm";
let loadError = "";

/* =====================================
   LIGHTWEIGHT INSTANT QUESTION ANALYSIS
   ===================================== */

function includesAny(text, words) {
  return words.some(word => text.includes(word));
}

function makeEffect(event, reason) {
  return { event, reason };
}

export function generateInstantAnalysis(question) {
  const q = question.toLowerCase();

  let category = "Mixed scenario";
  let condition = "One condition of the current world changes.";
  let direct = "The consequences depend on how the changed condition affects connected systems.";
  let biome = "grassland";
  let skyColor = "#263b59";
  let groundColor = "#536b50";
  let fogColor = "#8197a8";
  let title = "An Alternate Reality";
  let description = "A world shaped by a different possibility.";
  let objects = [];
  let locations = [];
  let creatures = [];
  let immediate = [];
  let shortTerm = [];
  let longTerm = [];
  let risks = [];
  let benefits = [];
  let affected = ["People", "Environment", "Technology"];
  let rules = [];
  let scenes = [];
  let assumptions = [
    "The change happens as described in the question.",
    "Other conditions remain broadly similar unless affected by the change."
  ];

  const add = (name, shape, color, x, z, description, effect = "energy", scale = 1.2) => {
    objects.push({
      name, shape, color, x, z, scale, description,
      interactable: true, effect
    });
  };

  const addLocation = (name, description, x, z) => {
    locations.push({ name, description, x, z });
  };

  if (includesAny(q, ["sun disappear", "sun vanished", "sun gone", "no sun", "sun suddenly disappears"])) {
    category = "Physics and environment";
    condition = "The Sun suddenly stops shining or disappears.";
    direct = "Earth would become dark after sunlight already in transit reaches us. Temperatures would fall, photosynthesis would stop, and ecosystems would face a severe crisis. The exact timeline depends on what 'disappears' means and whether its gravity also vanishes.";
    biome = "snow";
    skyColor = "#10182e"; groundColor = "#9aa9b8"; fogColor = "#29364e";
    title = "Earth Without the Sun";
    description = "A frozen, darkening Earth after the loss of sunlight.";
    immediate = [
      makeEffect("Earth becomes dark after roughly eight minutes.", "Sunlight takes about eight minutes to reach Earth."),
      makeEffect("The Moon and planets stop appearing bright in reflected sunlight.", "They no longer receive sunlight to reflect.")
    ];
    shortTerm = [
      makeEffect("The surface begins to cool.", "Earth continues radiating heat into space."),
      makeEffect("Photosynthesis stops without sunlight.", "Most plants depend on sunlight for energy.")
    ];
    longTerm = [
      makeEffect("Food chains collapse across many ecosystems.", "Plants and other primary producers support most food webs."),
      makeEffect("The surface becomes extremely cold.", "Without solar energy, the planet gradually loses heat.")
    ];
    risks = ["Global food-system collapse", "Extreme cold and loss of most surface ecosystems", "Major disruption to human infrastructure"];
    benefits = ["Some underground or geothermal ecosystems may persist", "Humanity could focus on geothermal and nuclear energy"];
    affected = ["Climate", "Plants", "Animals", "Food systems", "Human civilisation", "Oceans"];
    rules = ["Sunlight is absent", "Surface temperatures continue to fall", "Survival depends increasingly on stored and non-solar energy"];
    scenes = ["A dark sky without sunlight", "Snow and ice spreading across a city", "A greenhouse using artificial lighting"];
    for (let i=0;i<8;i++) add(`Frozen structure ${i+1}`, i%2?"building":"ice", i%2?"#8496ad":"#d8efff", -15+(i%4)*10, -12-Math.floor(i/4)*13, "A structure in the cold, dark world.", "freeze", 1.1);
    add("Emergency greenhouse","building","#a5d8c4",10,-5,"An artificial-light greenhouse supporting crops.","nature",1.4);
    add("Geothermal station","machine","#e5a66c",-8,-25,"A power station using Earth's internal heat.","energy",1.5);
    addLocation("Frozen city","Explore a city struggling with darkness and cold.",-12,-14);
    addLocation("Emergency greenhouse","See how artificial lighting could preserve crops.",12,-8);
    addLocation("Geothermal station","Explore a possible source of energy.",-8,-25);
  } else if (includesAny(q, ["gravity", "weightless", "zero gravity", "gravity stopped"])) {
    category = "Physics";
    condition = "Gravity becomes much weaker or stops acting as it normally does.";
    direct = "If Earth's gravity suddenly stopped, people, oceans, air and objects would no longer be held to the planet in the usual way. The outcome depends on whether Earth's rotation and other forces remain unchanged.";
    biome = "space"; skyColor="#090e25";groundColor="#333e55";fogColor="#222d4a";
    title = "A World Without Gravity";
    description = "A familiar world where objects no longer stay on the ground.";
    immediate = [makeEffect("People and loose objects become weightless.","Gravity normally pulls objects toward Earth's centre."),makeEffect("Air and oceans are no longer held down normally.","Gravity helps keep the atmosphere and oceans bound to Earth.")];
    shortTerm = [makeEffect("Buildings and transport systems become unusable.","They are designed around gravity and contact with the ground."),makeEffect("The atmosphere begins dispersing.","Without gravity, gases are not held in the same way.")];
    longTerm = [makeEffect("Earth's surface environment becomes hostile to ordinary life.","Air, water and stable ground conditions are disrupted.")];
    risks=["Loss of atmosphere","Uncontrolled movement of water and objects","Collapse of normal infrastructure"];
    benefits=["Weightless movement could be possible in protected environments"];
    affected=["Human bodies","Atmosphere","Oceans","Buildings","Transport"];
    rules=["Objects do not fall normally","Loose material drifts","Normal walking and construction become difficult"];
    scenes=["Floating objects above a city","Water forming drifting globes","A spacecraft-like research station"];
    for(let i=0;i<10;i++) add(`Floating object ${i+1}`,i%3===0?"vehicle":i%3===1?"building":"sphere",["#7bd8ef","#a9a6ff","#d2dbe8"][i%3],-18+(i%5)*9,-12-Math.floor(i/5)*12,"An object suspended in the low-gravity environment.","gravity",1.1);
    addLocation("Floating city","Explore a city where ordinary structures have become unstable.",-12,-14);
    addLocation("Research station","Investigate how people might adapt to weightlessness.",12,-22);
  } else if (includesAny(q, ["immortal", "live forever", "never die", "cannot die", "can't die"])) {
    category="Biology and society";condition="Humans no longer die from ageing, or possibly cannot die at all.";
    direct="If humans stopped ageing but could still die from accidents and disease, lifespans would increase dramatically and societies would need to rethink population, retirement, relationships and resources. True invulnerability would create a much more extreme scenario.";
    biome="city";skyColor="#263e59";groundColor="#526c58";fogColor="#8198a9";title="The Age of Forever";description="A society transformed by radically extended human lifespans.";
    immediate=[makeEffect("Ageing-related decline slows or stops.","The changed biology prevents ordinary ageing."),makeEffect("People reconsider life plans.","A much longer lifespan changes expectations about work and relationships.")];
    shortTerm=[makeEffect("Retirement and career systems change.","People may work and learn over much longer periods."),makeEffect("Population may grow if births continue at the same rate.","Fewer deaths increase the number of people alive.")];
    longTerm=[makeEffect("Housing, food and resource demand may rise sharply.","A larger population needs more resources."),makeEffect("Political and social power may become concentrated.","Long-lived leaders and wealth holders could retain influence for longer.")];
    risks=["Population pressure","Inequality between generations","Resource shortages and social stagnation"];
    benefits=["More time for learning and long-term projects","Longer relationships and accumulated knowledge"];
    affected=["Biology","Population","Economy","Families","Politics","Resources"];
    rules=["Ageing is greatly reduced","Population changes depend on birth and death rates","Social institutions must adapt"];
    scenes=["A dense future city","A public learning centre","A resource planning hub"];
    for(let i=0;i<8;i++) add(`Future city structure ${i+1}`,"building",i%2?"#6d9db7":"#a2b8c8",-18+(i%4)*12,-12-Math.floor(i/4)*14,"A structure in a society adapting to longer lives.","structures",1.2);
    add("Community garden","plant","#68b98b",10,-5,"A shared food-growing space in a resource-conscious society.","nature",1.4);
    addLocation("Future city","Explore how cities adapt to longer lives.",-12,-14);
    addLocation("Learning district","Discover how education might change.",12,-8);
    addLocation("Resource centre","Explore the challenge of managing resources.",-8,-25);
  } else if (includesAny(q, ["dinosaur", "dinosaurs", "extinct"])) {
    category="Biology and evolutionary history";condition="Non-avian dinosaurs survive instead of becoming extinct.";
    direct="If the mass extinction event had not eliminated non-avian dinosaurs, mammals might have evolved along very different paths. Humans as we know them might never have emerged. The exact alternative ecosystem is highly speculative.";
    biome="forest";skyColor="#385c58";groundColor="#496b45";fogColor="#819e83";title="The Age of Dinosaurs";description="A green prehistoric landscape with giant reptiles and unfamiliar ecosystems.";
    immediate=[makeEffect("Large dinosaur populations remain part of the ecosystem.","The extinction event does not remove them.")];
    shortTerm=[makeEffect("Mammals face different ecological pressures.","Large reptiles occupy many ecological niches.")];
    longTerm=[makeEffect("Evolution follows a different path.","Evolution depends on changing environments and competition.")];
    risks=["Large predators and herbivores reshape ecosystems","Human evolution may never occur in this timeline"];
    benefits=["Greater continuity of some ancient lineages","A diverse alternative ecosystem"];
    affected=["Wildlife","Plants","Evolution","Climate","Food webs"];
    rules=["Large reptiles occupy major ecological niches","Species evolve under different competition pressures","The modern ecosystem does not develop as in our history"];
    scenes=["Dense prehistoric forest","A large herbivore grazing","A river valley with dinosaur tracks"];
    for(let i=0;i<9;i++) add(`Prehistoric growth ${i+1}`,i%3===0?"tree":i%3===1?"rock":"plant",i%3===0?"#4e9c61":i%3===1?"#877c70":"#78b878",-18+(i%5)*9,-12-Math.floor(i/5)*12,"A feature of the prehistoric landscape.","nature",1.3);
    creatures.push({name:"Herbivorous dinosaur",description:"A large plant-eating reptile moving through the forest.",color:"#73b68b",behavior:"wander",x:8,z:-12});
    creatures.push({name:"Small prehistoric animal",description:"A smaller animal navigating the undergrowth.",color:"#c5a56d",behavior:"wander",x:-8,z:-20});
    addLocation("Ancient forest","Explore dense prehistoric vegetation.",-12,-14);
    addLocation("River valley","Look for signs of large animals.",12,-22);
  } else if (includesAny(q, ["artificial intelligence govern", "ai govern", "robots govern", "ai ruled", "ai rules"])) {
    category="Technology and society";condition="Artificial intelligence becomes the main governing authority.";
    direct="An AI-led government could make decisions quickly using large amounts of information, but outcomes would depend on its goals, oversight, transparency, rights protections and who controls it. It could improve some services or create serious accountability and freedom problems.";
    biome="city";skyColor="#182b4b";groundColor="#394b5b";fogColor="#71869a";title="The Algorithmic Society";description="A high-tech city where AI systems influence public decisions.";
    immediate=[makeEffect("Public decisions become increasingly automated.","AI systems are assigned government responsibilities."),makeEffect("People debate who controls the system.","Political authority and accountability are changing.")];
    shortTerm=[makeEffect("Public services may become more data-driven.","AI can process large amounts of information."),makeEffect("Bias and privacy concerns become important.","Data and model design can affect decisions.")];
    longTerm=[makeEffect("Society may become more efficient or more tightly controlled.","The result depends on oversight and institutional design.")];
    risks=["Concentrated power","Biased decisions","Loss of privacy and accountability"];
    benefits=["Faster administration","Potentially more consistent service delivery","Better analysis of complex public problems"];
    affected=["Government","Citizens","Technology","Privacy","Economy","Law"];
    rules=["AI systems influence public administration","Human oversight determines accountability","Access to information shapes public trust"];
    scenes=["A futuristic civic centre","A public data network","A citizen consultation plaza"];
    for(let i=0;i<9;i++) add(`Civic technology ${i+1}`,i%3===0?"tower":i%3===1?"building":"machine",i%2?"#5c9cb8":"#8b9fc7",-18+(i%5)*9,-12-Math.floor(i/5)*12,"An element of the AI-influenced city.","energy",1.2);
    addLocation("Civic centre","Explore the automated administration hub.",-12,-14);
    addLocation("Citizen plaza","Consider how people participate in decisions.",12,-22);
  } else if (includesAny(q, ["ocean", "sea", "water", "freshwater"])) {
    category="Environment";condition="The properties or condition of the oceans change.";
    direct="Changing the oceans would affect marine life, weather, food webs and human communities. The exact outcome depends on whether the change affects salinity, temperature, depth, or the water itself.";
    biome="ocean";skyColor="#275b79";groundColor="#477b75";fogColor="#719ba9";title="A Changed Ocean";description="An alternate world shaped by a major change to the seas.";
    immediate=[makeEffect("Marine organisms experience a changed habitat.","Many species are adapted to specific water conditions.")];
    shortTerm=[makeEffect("Food webs and fisheries are disrupted.","Changes to water conditions affect species survival.")];
    longTerm=[makeEffect("Coastal communities and ocean ecosystems adapt or decline.","The effects spread through connected natural and human systems.")];
    risks=["Marine biodiversity loss","Disrupted fisheries","Changes to coastal livelihoods"];
    benefits=["Some species may adapt or expand into new habitats"];
    affected=["Marine life","Climate","Food supply","Coastal communities"];
    rules=["Ocean conditions differ from the present day","Marine food webs respond to environmental change"];
    scenes=["A changed coastline","Marine habitat","A coastal research station"];
    for(let i=0;i<9;i++) add(`Ocean feature ${i+1}`,i%3===0?"rock":i%3===1?"water":"plant",["#438caa","#328bb8","#65ad82"][i%3],-18+(i%5)*9,-12-Math.floor(i/5)*12,"A feature of the changed ocean environment.","nature",1.3);
    addLocation("Coastline","Explore the altered shore.",-12,-14);
    addLocation("Marine research site","Observe the changed marine habitat.",12,-22);
  } else {
    category = includesAny(q, ["earth", "planet", "climate", "forest", "plant", "animal", "nature", "environment"]) ? "Environment" :
      includesAny(q, ["human", "people", "society", "population", "world"]) ? "Society" :
      includesAny(q, ["ai", "robot", "computer", "technology", "internet"]) ? "Technology" :
      includesAny(q, ["time", "past", "future", "history", "historical"]) ? "History" :
      "Open-ended hypothetical";

    condition = "The question introduces an alternative condition that changes the normal course of events.";
    direct = "This scenario could change several connected parts of reality. The likely consequences depend on the exact assumptions, the scale of the change, and how people and natural systems respond.";
    biome = "grassland";title="A World Rewritten";description="An alternate environment shaped by your question.";
    immediate=[makeEffect("The changed condition begins affecting its surroundings.","A change in one part of a connected system can produce other effects."),makeEffect("People and the environment respond.","Responses depend on the scale and nature of the change.")];
    shortTerm=[makeEffect("Connected systems begin adapting.","Changes spread through social, environmental or technological networks.")];
    longTerm=[makeEffect("The world develops along a different path.","Long-term outcomes depend on feedback, adaptation and further decisions.")];
    risks=["Unexpected side effects","Unequal effects on different groups","Consequences that are difficult to reverse"];
    benefits=["New opportunities may emerge","People may adapt and develop new solutions"];
    affected=["People","Environment","Infrastructure","Technology"];
    rules=["The changed condition affects the world","Consequences develop over time","Explorer choices influence local events"];
    for(let i=0;i<10;i++) add(`World feature ${i+1}`,["tree","building","rock","crystal","plant"][i%5],["#65a98b","#7d9cb4","#8c887f","#7acfe0","#74b98c"][i%5],-18+(i%5)*9,-12-Math.floor(i/5)*12,"A feature generated for this hypothetical reality.",i%2?"nature":"energy",1.2);
    addLocation("Changed landscape","Explore the environment created by this hypothetical.",-12,-14);
    addLocation("Observation point","Look at the wider consequences of the changed reality.",12,-22);
  }

  const chains = [];
  [...immediate,...shortTerm,...longTerm].slice(0,4).forEach((item,index)=>{
    chains.push({
      cause:index===0?condition:item.event,
      result:item.event,
      explanation:item.reason
    });
  });

  const choices = [
    {title:"Observe and gather evidence",description:"Study the changes before acting.",consequence:"You gain a clearer understanding of the new world.",world_effect:"energy"},
    {title:"Protect the environment",description:"Try to protect vulnerable parts of this reality.",consequence:"Some local areas may become more stable.",world_effect:"nature"},
    {title:"Build a new solution",description:"Create infrastructure to respond to the changed condition.",consequence:"The environment changes to support adaptation.",world_effect:"structures"}
  ];

  return {
    question, interpretation:`You are exploring this hypothetical: ${question}`,
    category, changed_condition:condition, assumptions,
    baseline:"The normal world follows familiar physical, biological and social systems unless the scenario changes them.",
    direct_answer:direct,
    immediate_effects:immediate,short_term_effects:shortTerm,long_term_effects:longTerm,
    affected_systems:affected,cause_effect_chains:chains,
    benefits,risks,uncertainty:"This is an initial lightweight interpretation. The AI model can refine the assumptions and consequences after it finishes loading.",
    confidence:"low",visual_scenes:scenes,choices
  };
}

/* =====================================
   MODEL STATUS AND BACKGROUND LOADING
   ===================================== */

function setModelStatus(state, message, progress = 0) {
  modelState = state;
  modelMessage = message;
  modelProgress = progress;

  window.dispatchEvent(new CustomEvent("whatif:model-status", {
    detail: { state, message, progress, device: activeDevice }
  }));
}

export function getModelStatus() {
  return {
    state: modelState,
    message: modelMessage,
    progress: modelProgress,
    device: activeDevice,
    loaded: Boolean(generator),
    error: loadError
  };
}

export function preloadAI(onProgress = () => {}) {
  if (generator) return Promise.resolve(generator);
  if (loadingPromise) return loadingPromise;

  loadError = "";

  loadingPromise = (async () => {
    try {
      setModelStatus("loading", "Preparing AI model...", 0);
      onProgress("Preparing AI model...");

      const options = {
        dtype: "q4",
        progress_callback: data => {
          if (data?.status === "progress") {
            const percent = Math.round(data.progress || 0);
            setModelStatus("loading", `Downloading AI model: ${percent}%`, percent);
            onProgress(`Downloading AI model: ${percent}%`);
          } else if (data?.status) {
            const message = `AI model: ${data.status}`;
            setModelStatus("loading", message, modelProgress);
            onProgress(message);
          }
        }
      };

      if (navigator.gpu) {
        try {
          onProgress("Trying GPU acceleration...");
          generator = await pipeline("text-generation", MODEL_ID, {
            ...options, device: "webgpu"
          });
          activeDevice = "webgpu";
        } catch (error) {
          console.warn("GPU unavailable; trying WASM.", error);
          generator = null;
        }
      }

      if (!generator) {
        onProgress("Preparing browser AI engine...");
        generator = await pipeline("text-generation", MODEL_ID, {
          ...options, device: "wasm"
        });
        activeDevice = "wasm";
      }

      setModelStatus("ready", "AI model ready.", 100);
      onProgress("AI model ready.");
      return generator;
    } catch (error) {
      generator = null;
      loadError = error?.message || String(error);
      setModelStatus("error", "AI could not load. Instant mode is still available.", 0);
      console.error("Model loading error:", error);
      throw error;
    } finally {
      loadingPromise = null;
    }
  })();

  return loadingPromise;
}

export function retryAI(onProgress = () => {}) {
  if (loadingPromise) return loadingPromise;
  return preloadAI(onProgress);
}

/* =====================================
   AI GENERATION
   ===================================== */

function extractJSON(text) {
  const cleaned = String(text || "").replace(/```json/gi,"").replace(/```/g,"").trim();
  try { return JSON.parse(cleaned); } catch {}
  const start = cleaned.indexOf("{");
  if (start < 0) throw new Error("No JSON returned by AI.");

  let depth=0,inString=false,escaped=false;
  for(let i=start;i<cleaned.length;i++){
    const c=cleaned[i];
    if(inString){
      if(escaped) escaped=false;
      else if(c==="\\") escaped=true;
      else if(c==='"') inString=false;
    } else if(c==='"') inString=true;
    else if(c==="{") depth++;
    else if(c==="}"){
      depth--;
      if(depth===0) return JSON.parse(cleaned.slice(start,i+1));
    }
  }
  throw new Error("AI response was incomplete.");
}

async function askJSON(prompt, tokens=800) {
  const model = generator || await preloadAI();
  const result = await model(prompt,{
    max_new_tokens:tokens,
    do_sample:false,
    repetition_penalty:1.08,
    return_full_text:false
  });
  return extractJSON(result?.[0]?.generated_text || "");
}

function text(value,max=300){return String(value??"").trim().slice(0,max)}
function list(value,max=5){return Array.isArray(value)?value.map(x=>text(x,220)).filter(Boolean).slice(0,max):[]}
function color(value,fallback){return /^#[0-9a-fA-F]{6}$/.test(String(value||""))?value:fallback}
function num(value,fallback,min,max){const n=Number(value);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback}

export async function generateScenarioAnalysis(question) {
  const prompt = `
You are the reasoning engine of a What-If simulator.
Analyse the exact hypothetical question. Identify the changed condition, assumptions, baseline, immediate, short-term and long-term consequences. Explain cause and effect. Be scientifically careful when relevant and label speculation. Do not force the question into a preset category.

QUESTION: ${question}

Return only compact valid JSON:
{
"interpretation":"plain-language meaning",
"category":"science, physics, environment, biology, society, technology, history, economics, fiction or mixed",
"changed_condition":"what changes",
"assumptions":["assumption"],
"baseline":"normal situation",
"direct_answer":"direct answer to question",
"immediate_effects":[{"event":"effect","reason":"why"}],
"short_term_effects":[{"event":"effect","reason":"why"}],
"long_term_effects":[{"event":"effect","reason":"why"}],
"affected_systems":["system"],
"cause_effect_chains":[{"cause":"cause","result":"result","explanation":"why"}],
"benefits":["benefit"],
"risks":["risk"],
"uncertainty":"what is uncertain",
"confidence":"low, medium or high",
"visual_scenes":["visual scene"],
"choices":[{"title":"choice","description":"action","consequence":"likely result","world_effect":"nature, energy, structures, night, storm, flood, restore, destroy, freeze, fire, grow, crystals, fog or gravity"}]
}
Include 2-4 effects in each time period, 2-4 cause-effect chains, 2-4 choices. Keep it relevant. JSON only.
`;
  const data=await askJSON(prompt,1050);
  const effects=value=>Array.isArray(value)?value.slice(0,5).map(x=>typeof x==="string"?{event:text(x),reason:""}:{event:text(x?.event),reason:text(x?.reason)}).filter(x=>x.event):[];
  const allowed=["energy","nature","structures","night","storm","flood","restore","destroy","freeze","fire","grow","crystals","fog","gravity"];
  return {
    question,
    interpretation:text(data.interpretation),
    category:text(data.category,80)||"Mixed scenario",
    changed_condition:text(data.changed_condition),
    assumptions:list(data.assumptions,4),
    baseline:text(data.baseline),
    direct_answer:text(data.direct_answer,700),
    immediate_effects:effects(data.immediate_effects),
    short_term_effects:effects(data.short_term_effects),
    long_term_effects:effects(data.long_term_effects),
    affected_systems:list(data.affected_systems,8),
    cause_effect_chains:Array.isArray(data.cause_effect_chains)?data.cause_effect_chains.slice(0,5).map(x=>({cause:text(x?.cause),result:text(x?.result),explanation:text(x?.explanation)})):[],
    benefits:list(data.benefits,4),risks:list(data.risks,5),
    uncertainty:text(data.uncertainty),
    confidence:["low","medium","high"].includes(String(data.confidence).toLowerCase())?String(data.confidence).toLowerCase():"medium",
    visual_scenes:list(data.visual_scenes,5),
    choices:Array.isArray(data.choices)?data.choices.slice(0,4).map((x,i)=>({
      title:text(x?.title)||`Choice ${i+1}`,
      description:text(x?.description),
      consequence:text(x?.consequence),
      world_effect:allowed.includes(x?.world_effect)?x.world_effect:"energy"
    })):[]
  };
}

export async function generateAIWorld(question,analysis) {
  const prompt=`
Design an explorable 3D world based on this exact What-If scenario.
Use the analysis to choose a coherent environment and objects. Avoid generic fantasy elements when the scenario is realistic.

QUESTION: ${question}
ANALYSIS: ${JSON.stringify(analysis)}

Return only valid compact JSON:
{
"title":"world title",
"description":"short description",
"history":"how this world changed",
"biome":"forest, desert, snow, alien, ocean, city, volcanic, grassland, ruins or space",
"terrain":"ground description",
"skyColor":"#RRGGBB",
"groundColor":"#RRGGBB",
"fogColor":"#RRGGBB",
"visual_mood":"lighting and atmosphere",
"world_rules":["rule"],
"objects":[{"name":"object","shape":"tree, building, crystal, rock, plant, portal, sphere, tower, mountain, water, satellite, vehicle, mushroom, monument, machine, moon, star or ice","color":"#RRGGBB","x":0,"z":-10,"scale":1.3,"description":"what it represents","interactable":true,"effect":"nature"}],
"locations":[{"name":"place","description":"what to explore","x":-12,"z":-15}],
"creatures":[{"name":"lifeform","description":"description","color":"#RRGGBB","behavior":"wander, float, follow or fly","x":8,"z":-12}],
"discoveries":["discovery"]
}
Create 8-14 objects, 2-4 locations, 0-3 creatures. Positions between -30 and 30. Use varied objects and make the main consequence visually obvious. JSON only.
`;
  const data=await askJSON(prompt,1150);
  const shapes=["tree","building","crystal","rock","plant","portal","sphere","tower","mountain","water","satellite","vehicle","mushroom","monument","machine","moon","star","ice"];
  const biomes=["forest","desert","snow","alien","ocean","city","volcanic","grassland","ruins","space"];
  const behaviors=["wander","float","follow","fly"];
  return {
    title:text(data.title,90)||"AI Enhanced Reality",
    description:text(data.description,300)||analysis.direct_answer,
    history:text(data.history,500),
    biome:biomes.includes(data.biome)?data.biome:"grassland",
    terrain:text(data.terrain,200),
    skyColor:color(data.skyColor,"#263b59"),
    groundColor:color(data.groundColor,"#536b50"),
    fogColor:color(data.fogColor,"#8197a8"),
    visual_mood:text(data.visual_mood,200),
    world_rules:list(data.world_rules,6),
    objects:(Array.isArray(data.objects)?data.objects:[]).slice(0,18).map((x,i)=>({
      name:text(x?.name,70)||`Object ${i+1}`,
      shape:shapes.includes(x?.shape)?x.shape:"rock",
      color:color(x?.color,"#65a9cf"),
      x:num(x?.x,(i%5-2)*7,-35,35),
      z:num(x?.z,-10-Math.floor(i/5)*8,-35,35),
      scale:num(x?.scale,1.2,.4,4),
      description:text(x?.description,220),
      interactable:Boolean(x?.interactable),
      effect:text(x?.effect,40)
    })),
    locations:(Array.isArray(data.locations)?data.locations:[]).slice(0,5).map((x,i)=>({
      name:text(x?.name)||`Location ${i+1}`,
      description:text(x?.description,240),
      x:num(x?.x,(i-2)*12,-35,35),
      z:num(x?.z,-18-i*4,-38,38)
    })),
    creatures:(Array.isArray(data.creatures)?data.creatures:[]).slice(0,4).map((x,i)=>({
      name:text(x?.name)||`Lifeform ${i+1}`,
      description:text(x?.description,180),
      color:color(x?.color,"#a7e8d1"),
      behavior:behaviors.includes(x?.behavior)?x.behavior:"wander",
      x:num(x?.x,i*5-10,-30,30),
      z:num(x?.z,-10-i*4,-35,35)
    })),
    discoveries:list(data.discoveries,6)
  };
}

export async function generateStoryEvent(question,analysis,history,discoveries,previousEvents) {
  const prompt=`
Create one event consistent with this What-If scenario. It must follow from the established consequences and offer meaningful choices.

QUESTION: ${question}
ANALYSIS: ${JSON.stringify(analysis)}
WORLD: ${history}
DISCOVERIES: ${JSON.stringify(discoveries)}
PREVIOUS EVENTS: ${JSON.stringify(previousEvents)}

Return only JSON:
{"title":"event title","description":"what happens and why","choices":[{"title":"choice","description":"action","consequence":"likely outcome","world_effect":"nature, energy, structures, night, storm, flood, restore, destroy, freeze, fire, grow, crystals, fog or gravity"}]}
Include 2 or 3 choices. JSON only.
`;
  const data=await askJSON(prompt,650);
  const allowed=["energy","nature","structures","night","storm","flood","restore","destroy","freeze","fire","grow","crystals","fog","gravity"];
  return {
    title:text(data.title,100)||"A new event",
    description:text(data.description,500),
    choices:(Array.isArray(data.choices)?data.choices:[]).slice(0,3).map((x,i)=>({
      title:text(x?.title)||`Choice ${i+1}`,
      description:text(x?.description),
      consequence:text(x?.consequence),
      world_effect:allowed.includes(x?.world_effect)?x.world_effect:"energy"
    }))
  };
}
