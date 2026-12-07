import type { AISettings, ChatMessage } from '../types/reality';

export interface ChatTurnResult {
  reply: string;
  topicMemory: string;
  simulatableQuestion?: string;
  usedLiveLLM?: boolean;
}

interface TopicKnowledge {
  keywords: string[];
  topicName: string;
  facts: string;
  dailyLifeImpact: string;
  challenges: string;
  solutions: string;
  whatIfSummary: string;
}

const KNOWLEDGE_TOPICS: TopicKnowledge[] = [
  {
    keywords: ['sleep', 'insomnia', 'circadian', 'nap', 'sleepless'],
    topicName: 'Sleep & Human Energy',
    facts:
      'Adults typically need 7–9 hours of sleep because deep sleep clears metabolic waste from the brain while REM sleep consolidates memories and balances mood.',
    dailyLifeImpact:
      'In daily life, sleep shapes morning focus, patience, and hunger hormones—even losing two hours makes everyday tasks feel harder and increases sugar cravings.',
    challenges:
      'Common challenges include evening screens delaying melatonin, irregular schedules, and late-day caffeine.',
    solutions:
      'Practical fixes are waking up at a steady time, getting 10 minutes of morning sunlight, cutting caffeine 8+ hours before bed, and taking a short 20-minute power nap if needed.',
    whatIfSummary:
      'If humans never needed sleep, we would gain 8 extra waking hours daily—though workplaces might stretch shifts longer, power grids would strain overnight, and people would miss mental rest.'
  },
  {
    keywords: ['pizza', 'matcha', 'coffee', 'tea', 'chocolate', 'caffeine', 'nutrition', 'diet'],
    topicName: 'Food & Nutrition',
    facts:
      'Pairing bitter tea like matcha with savory, fatty foods like pizza cleanses the palate because tea polyphenols cut through melted fat, while fats slow down caffeine absorption for smoother alertness.',
    dailyLifeImpact:
      'In daily life, food pairings decide your energy over the next few hours—sugary drinks plus heavy carbs trigger crashes, while unsweetened tea, protein, and fiber keep focus steady.',
    challenges:
      'Watch out for hidden sugars in flavored drinks and sluggish digestion from overly heavy portions.',
    solutions:
      'Choose unsweetened whisked tea or water alongside rich meals, and add fresh greens or citrus to aid digestion and nutrient uptake.',
    whatIfSummary:
      'Pairing unexpected flavors like pizza and matcha actually balances out nicely—cheese slows caffeine jitters while bitter green tea cuts grease without a sugar crash.'
  },
  {
    keywords: ['universe', 'cosmos', 'galaxy', 'black hole', 'astrophysics', 'outer space', 'planets'],
    topicName: 'Universe & Space',
    facts:
      'The observable universe spans ~93 billion light-years and holds around 2 trillion galaxies, yet ordinary matter is only ~5% of it while dark matter and dark energy make up ~95%. Even empty space still has tiny quantum vacuum fluctuations.',
    dailyLifeImpact:
      'Space physics affects daily life too—solar radiation drives our climate, the Moon drives ocean tides, and GPS satellites adjust for relativity every day so maps stay accurate.',
    challenges:
      'Key challenges in space include cosmic radiation, microgravity bone loss, and massive distances.',
    solutions:
      'Engineers tackle these with reusable rockets, radiation shielding, and autonomous robotic scouts.',
    whatIfSummary:
      'If the universe were totally empty, there would be no stars, light, or clocks to measure time—only freezing spacetime and faint quantum vacuum ripples.'
  },
  {
    keywords: ['internet', 'wifi', 'social media', 'smartphone', 'offline'],
    topicName: 'Internet & Digital Habits',
    facts:
      'Over 95% of intercontinental internet data travels through undersea fiber-optic cables, connecting banking, navigation, hospitals, and cloud software.',
    dailyLifeImpact:
      'Connectivity makes daily errands and learning instant, though constant pings can fragment focus and raise screen fatigue.',
    challenges:
      'Main challenges are cloud outage dependence, digital distraction, and online misinformation.',
    solutions:
      'Keep offline map backups and a little emergency cash, set phone-free evening windows, and invest in face-to-face community connections.',
    whatIfSummary:
      'If the internet vanished for a month, digital payments and cloud apps would pause at first, pushing neighborhoods toward cash, FM radio, and stronger in-person community bonds.'
  },
  {
    keywords: ['artificial intelligence', 'automation', 'robots', 'office jobs'],
    topicName: 'AI & Work',
    facts:
      'AI excels at pattern-heavy tasks like summarizing text, drafting code, and sorting spreadsheets, while empathy, physical craft, and accountable judgment remain human strengths.',
    dailyLifeImpact:
      'Day to day, AI speeds up writing, studying, and brainstorming while raising valid questions about entry-level desk careers.',
    challenges:
      'Challenges include job displacement, verifying truth online, and keeping economic gains broadly shared.',
    solutions:
      'Focus on human-centered craft, judgment, and care, use AI as a copilot rather than a replacement, and support fair reskilling programs.',
    whatIfSummary:
      'If AI automated 80% of office jobs, output would skyrocket while desk careers shrank—making wealth distribution and retraining the defining challenge.'
  }
];

function findTopicByWordBoundary(text: string): TopicKnowledge | undefined {
  const lower = text.toLowerCase();
  return KNOWLEDGE_TOPICS.find((t) =>
    t.keywords.some((kw) => new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower))
  );
}

export function trySolveMathOrCounting(text: string): string | null {
  const lower = text.toLowerCase().trim();

  // Direct arithmetic expression like "what is 12 * 4" or "45 + 19"
  const exprMatch = lower.match(/(?:what\s+is|calculate|solve)?\s*(-?\d+(?:\.\d+)?)\s*([+\-*/x])\s*(-?\d+(?:\.\d+)?)/i);
  if (exprMatch) {
    const a = parseFloat(exprMatch[1]);
    const op = exprMatch[2];
    const b = parseFloat(exprMatch[3]);
    let ans = 0;
    if (op === '+') ans = a + b;
    else if (op === '-') ans = a - b;
    else if (op === '*' || op === 'x') ans = a * b;
    else if (op === '/') {
      if (b === 0) return "You can't divide by zero—mathematically it's undefined!";
      ans = a / b;
    }
    return `That equals ${Number.isInteger(ans) ? ans : ans.toFixed(2)}.`;
  }

  // Word-problem subtraction like "having 4 cats and only 2 ran so how many left"
  const subWordMatch = lower.match(
    /(?:had|have|having|got|with)\s+(\d+)\s+([a-z]+).*?(?:only\s+)?(\d+)\s+(?:ran|left|gone|lost|ate|eaten|died|took|away|missing|flew|sold|gave).*?(?:how many|left|remain)/i
  );
  if (subWordMatch) {
    const start = parseInt(subWordMatch[1], 10);
    const item = subWordMatch[2];
    const removed = parseInt(subWordMatch[3], 10);
    const left = Math.max(0, start - removed);
    return `If you had ${start} ${item} and ${removed} ran away/left, you would have ${left} ${item} left!`;
  }

  return null;
}

function isGreeting(text: string): boolean {
  const clean = text.toLowerCase().trim().replace(/[!.,?]/g, '');
  return /^(hi|hello|hey|hii|helo|hola|namaste|good morning|good afternoon|good evening|yo|sup|howdy)(\s+there|\s+ai|\s+bot)?$/.test(
    clean
  );
}

function isSmallTalk(text: string): string | null {
  const lower = text.toLowerCase().trim();
  if (/how are you|how r u|how's it going|whats up|what's up/.test(lower)) {
    return "I'm doing great and ready to chat! Ask me anything—normal everyday questions, real-world facts, solutions, or wild 'What if...' scenarios.";
  }
  if (/who are you|what are you|what can you do/.test(lower)) {
    return "I'm Reality AI—your conversational chatbot! You can ask me normal questions, riddles, facts, daily-life advice, or hypothetical 'What if...' scenarios, and whenever you want to visually step inside a scenario, switch to the Virtual 3D World tab.";
  }
  if (/^(thanks|thank you|thx|cool|nice|awesome|ok|okay|got it)[!.]*$/.test(lower)) {
    return 'You’re welcome! Feel free to ask anything else anytime.';
  }
  return null;
}

function isHypothetical(text: string): boolean {
  return /\b(what if|what would happen if|imagine if|suppose|if humans|if the universe|if everyone)\b/i.test(
    text.trim()
  );
}

async function fetchFreeFastAI(
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[]
): Promise<string | null> {
  const endpoints = ['/api/free-ai/openai', 'https://text.pollinations.ai/openai'];

  for (const url of endpoints) {
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 8500);
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'openai',
          messages
        }),
        signal: controller.signal
      });
      window.clearTimeout(timeout);
      if (!resp.ok) continue;
      const data = await resp.json();
      const content = data?.choices?.[0]?.message?.content;
      if (typeof content === 'string' && content.trim()) {
        return content.trim();
      }
    } catch {
      // try next endpoint
    }
  }
  return null;
}

export async function generateConversationalReply(
  userText: string,
  history: ChatMessage[],
  currentTopicMemory: string,
  settings: AISettings
): Promise<ChatTurnResult> {
  const trimmed = userText.trim();
  const canSimulate = isHypothetical(trimmed);

  const systemPrompt = `You are Reality AI, a friendly, sharp, natural conversational chatbot inside the "What If? – Alternate Reality Simulator" app.
- Answer ANY question directly and accurately (casual greetings like "hello", math/logic questions, real-world facts, daily life impacts, challenges, practical solutions, and imaginative "What if..." hypotheticals).
- Keep your tone natural, warm, and conversational (never robotic templates).
- If the user asks a "What if..." question, naturally weave in what would happen, real-world challenges, daily life impact, and practical solutions.`;

  const recentHistory = history.slice(-6).map((m) => ({
    role: (m.sender === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
    content: m.text
  }));

  // 1. Live AI Models (Free Fast AI, Gemini, or OpenAI)
  if (settings.provider === 'free_ai') {
    const liveReply = await fetchFreeFastAI([
      { role: 'system', content: systemPrompt },
      ...recentHistory,
      { role: 'user', content: trimmed }
    ]);
    if (liveReply) {
      return {
        reply: liveReply,
        topicMemory: trimmed,
        simulatableQuestion: canSimulate ? trimmed : undefined,
        usedLiveLLM: true
      };
    }
  } else if (settings.provider === 'gemini' && settings.apiKey.trim()) {
    try {
      const model = settings.model || 'gemini-2.5-flash';
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(settings.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `${systemPrompt}\n\nRecent chat:\n${recentHistory
                      .map((h) => `${h.role}: ${h.content}`)
                      .join('\n')}\nuser: ${trimmed}`
                  }
                ]
              }
            ]
          })
        }
      );
      if (resp.ok) {
        const data = await resp.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return {
            reply: text.trim(),
            topicMemory: trimmed,
            simulatableQuestion: canSimulate ? trimmed : undefined,
            usedLiveLLM: true
          };
        }
      }
    } catch {
      // fall through to local smart fallback
    }
  } else if (settings.provider === 'openai' && settings.apiKey.trim()) {
    try {
      const model = settings.model || 'gpt-4o-mini';
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'system', content: systemPrompt }, ...recentHistory, { role: 'user', content: trimmed }]
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        const text = data?.choices?.[0]?.message?.content;
        if (text) {
          return {
            reply: text.trim(),
            topicMemory: trimmed,
            simulatableQuestion: canSimulate ? trimmed : undefined,
            usedLiveLLM: true
          };
        }
      }
    } catch {
      // fall through
    }
  }

  // 2. Smart Offline Fallbacks (Zero silly keyword misfires!)
  if (isGreeting(trimmed)) {
    return {
      reply:
        "Hello! 👋 Great to chat with you. Ask me anything—everyday questions, riddles, real-world facts, daily life impacts, solutions, or any 'What if...' scenario!",
      topicMemory: currentTopicMemory
    };
  }

  const smallTalk = isSmallTalk(trimmed);
  if (smallTalk) {
    return { reply: smallTalk, topicMemory: currentTopicMemory };
  }

  const mathOrCounting = trySolveMathOrCounting(trimmed);
  if (mathOrCounting) {
    return { reply: mathOrCounting, topicMemory: currentTopicMemory };
  }

  const directTopic = findTopicByWordBoundary(trimmed);
  const memoryTopic = !directTopic && currentTopicMemory ? findTopicByWordBoundary(currentTopicMemory) : undefined;
  const activeTopic = directTopic ?? memoryTopic;
  const lower = trimmed.toLowerCase();

  if (canSimulate) {
    if (activeTopic) {
      return {
        reply: `${activeTopic.whatIfSummary}\n\nIn daily life, ${activeTopic.dailyLifeImpact.charAt(0).toLowerCase() + activeTopic.dailyLifeImpact.slice(1)} The tricky challenge is ${activeTopic.challenges.charAt(0).toLowerCase() + activeTopic.challenges.slice(1)} Practically, ${activeTopic.solutions.charAt(0).toLowerCase() + activeTopic.solutions.slice(1)}`,
        topicMemory: activeTopic.topicName,
        simulatableQuestion: trimmed
      };
    }

    return {
      reply: `That's a really interesting scenario! Thinking through "${trimmed}": at first people would react to the immediate surprise, and then everyday routines—work, relationships, energy, and habits—would gradually adapt around it. The biggest challenges are usually unintended side effects and keeping things fair and balanced, while the best solution is adapting step by step with sensible boundaries.\n\nIf you'd like to visually explore this situation, click below to simulate it in the Virtual 3D World!`,
      topicMemory: trimmed,
      simulatableQuestion: trimmed
    };
  }

  if (activeTopic) {
    if (/\b(fact|facts|science|why|explain|how does)\b/i.test(lower)) {
      return {
        reply: `Here’s the real science behind ${activeTopic.topicName}: ${activeTopic.facts}`,
        topicMemory: activeTopic.topicName
      };
    }
    if (/\b(daily|routine|everyday|life)\b/i.test(lower)) {
      return {
        reply: `${activeTopic.dailyLifeImpact} Practically speaking, ${activeTopic.solutions.charAt(0).toLowerCase() + activeTopic.solutions.slice(1)}`,
        topicMemory: activeTopic.topicName
      };
    }
    if (/\b(solution|solutions|fix|solve|tip|tips|advice|help)\b/i.test(lower)) {
      return {
        reply: `Practical solutions for ${activeTopic.topicName}: ${activeTopic.solutions}`,
        topicMemory: activeTopic.topicName
      };
    }
    return {
      reply: `Regarding ${activeTopic.topicName}: ${activeTopic.facts} ${activeTopic.dailyLifeImpact} ${activeTopic.solutions}`,
      topicMemory: activeTopic.topicName
    };
  }

  return {
    reply: `That's a great topic! Looking at "${trimmed}", the key things to consider are how it plays out in real-world science or behavior, how it affects everyday routines, and what practical choices give the best balance. Feel free to ask a follow-up—or ask me to simulate it in the Virtual 3D World!`,
    topicMemory: trimmed
  };
}
