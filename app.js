// App State
const state = {
  activeAudience: 'teenager',
  activeTopic: '',
  currentExplanation: null
};

// Audience Configurations
const audiences = {
  eli5: {
    name: 'ELI5',
    badgeClass: 'badge-eli5',
    guideline: "Explain it like I am 5 years old. Use simple analogies, no jargon, and keep it very short (max 2-3 sentences)."
  },
  child: {
    name: 'Child',
    badgeClass: 'badge-child',
    guideline: "Explain it to a 9-year-old child. Use a friendly tone, simple everyday metaphors, and keeping it highly visual."
  },
  teenager: {
    name: 'Teenager',
    badgeClass: 'badge-teenager',
    guideline: "Explain it to a high schooler. Use a conversational, casual tone, and connect the concept to technology or modern life."
  },
  college: {
    name: 'College Student',
    badgeClass: 'badge-college',
    guideline: "Explain it to a college student. Use academic but engaging language, define structural concepts, and explain mechanisms."
  },
  interview: {
    name: 'Job Candidate',
    badgeClass: 'badge-interview',
    guideline: "Explain it to a job interview candidate. Keep it professional, concise, structured, and emphasize practical value."
  },
  professional: {
    name: 'Domain Professional',
    badgeClass: 'badge-professional',
    guideline: "Explain it to an industry professional. Focus on implementation details, practical constraints, and advanced aspects."
  },
  phd: {
    name: 'PhD Researcher',
    badgeClass: 'badge-phd',
    guideline: "Explain it to a PhD researcher. Use formal academic language, focus on theoretical foundations and research limits."
  }
};

// DOM Elements
const docElements = {
  topicInput: document.getElementById('topic-input'),
  btnExplain: document.getElementById('btn-explain'),
  audienceCards: document.querySelectorAll('.audience-card'),
  emptyState: document.getElementById('empty-state'),
  loadingState: document.getElementById('loading-state'),
  outputState: document.getElementById('output-state'),
  outputTitle: document.getElementById('output-title'),
  outputBadge: document.getElementById('output-badge'),
  explanationText: document.getElementById('explanation-text'),
  toast: document.getElementById('toast')
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
  // Audience Card Clicks
  docElements.audienceCards.forEach(card => {
    card.addEventListener('click', () => {
      docElements.audienceCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      state.activeAudience = card.dataset.audience;
      
      // If a topic is already loaded, immediately refresh with the new audience
      if (state.activeTopic) {
        handleExplain();
      }
    });
  });

  // Explain Button
  docElements.btnExplain.addEventListener('click', handleExplain);
  docElements.topicInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      handleExplain();
    }
  });
}

// UI State Toggles
function showUIState(uiState) {
  docElements.emptyState.style.display = uiState === 'empty' ? 'flex' : 'none';
  docElements.loadingState.style.display = uiState === 'loading' ? 'block' : 'none';
  docElements.outputState.style.display = uiState === 'output' ? 'block' : 'none';
}

// Generate Explanation Handler
function handleExplain() {
  const topic = docElements.topicInput.value.trim();
  if (!topic) {
    showToast('Please enter a topic first!', 'error');
    return;
  }

  state.activeTopic = topic;
  showUIState('loading');

  // Normalized topic comparison
  const normalizedTopic = topic.toLowerCase().replace(/[^a-z0-9]/g, '-');
  
  let matchedMockKey = null;
  for (const key of Object.keys(mockData)) {
    if (normalizedTopic.includes(key) || key.includes(normalizedTopic)) {
      matchedMockKey = key;
      break;
    }
  }

  // Simulate loading delay for premium UX feel
  setTimeout(() => {
    if (matchedMockKey) {
      const mockResult = mockData[matchedMockKey];
      const explanation = mockResult.explanations[state.activeAudience];
      displayResult(mockResult.topic, explanation);
    } else {
      // Generate Dynamic Explanation on-the-fly
      const generated = generateLocalExplanation(topic, state.activeAudience);
      displayResult(topic, generated.explanation);
    }
  }, 600);
}

// Dynamic Client-side Explanation Generator
function generateLocalExplanation(topic, audienceKey) {
  const cleanTopic = escapeHTML(topic);

  // Categories and Keywords mapping
  const categoryKeywords = {
    science: ['quantum', 'atom', 'force', 'particle', 'wave', 'space', 'gravity', 'energy', 'light', 'relativity', 'black hole', 'star', 'speed', 'mass', 'thermodynamics', 'physics', 'math', 'equation'],
    biology: ['cell', 'dna', 'gene', 'brain', 'plant', 'animal', 'photosynthesis', 'evolution', 'organ', 'molecule', 'compound', 'chemical', 'acid', 'protein', 'hormone', 'life', 'body', 'heart'],
    economics: ['money', 'inflation', 'market', 'trade', 'stock', 'bond', 'bank', 'finance', 'cost', 'tax', 'coin', 'currency', 'supply', 'demand', 'gdp', 'economy', 'price'],
    tech: ['code', 'neural', 'network', 'blockchain', 'ai', 'computer', 'algorithm', 'data', 'software', 'internet', 'database', 'web', 'security', 'crypto', 'program']
  };

  // Find matching category
  let category = 'general';
  const topicLower = cleanTopic.toLowerCase();
  for (const [cat, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(keyword => topicLower.includes(keyword))) {
      category = cat;
      break;
    }
  }

  // Dynamic template structures
  const templates = {
    general: {
      eli5: `Imagine you have a large puzzle, and **${cleanTopic}** is like the special glue that holds all the different pieces together. It helps things share their secrets so they can work as a team. In the end, it makes everything much easier and simpler for everyone!`,
      child: `Have you ever noticed how some things just seem to work together perfectly? That's what **${cleanTopic}** is all about! Think of it like a team of friendly helpers who work together to solve a big challenge. They help each other out, and they make sure that everything runs smoothly so everyone wins.`,
      teenager: `Honestly, **${cleanTopic}** is like the behind-the-scenes coordinator of a major music festival. It manages all the different parts so they don't run into each other or crash. If you've ever wondered how complex systems stay organized and clean without falling apart, this is exactly the reason why.`,
      college: `From an academic perspective, **${cleanTopic}** represents a fundamental structural framework. It operates by coordinating distinct variables to achieve a unified, predictable outcome. By studying its internal mechanisms, we can understand how systemic relationships adapt to changing external environmental inputs.`,
      interview: `To explain **${cleanTopic}** in a professional context, it represents a highly efficient methodology for optimizing core workflows. By streamlining the interaction between different components, it reduces operational friction, enhances scalability, and ensures predictable, high-value outcomes. In any business environment, implementing this provides a major competitive edge.`,
      professional: `Regarding **${cleanTopic}**, the primary execution involves aligning modular components to manage complex state transitions. Rather than dealing with monolithic structures, it utilizes partitioned logic to ensure high availability and load distribution. The major engineering trade-off lies in balancing coordination overhead against system responsiveness.`,
      phd: `An analysis of **${cleanTopic}** begins with its foundational theoretical paradigms, modeling it as a multi-dimensional state space. The mathematical representation relies on mapping relationships through transformation functions to resolve systemic bottlenecks. Current research centers on optimizing its convergence rates and evaluating bounds under highly stochastic perturbations.`
    },
    science: {
      eli5: `Imagine that everything in the world is made of tiny, bouncing balls. **${cleanTopic}** is the invisible magic wind that pushes these balls around and tells them where to go. It makes sure that apples fall down from trees and stars stay shiny in the night sky!`,
      child: `Think of **${cleanTopic}** as nature's invisible playground rules. Just like how you have rules for games on the schoolyard, the universe has rules for how heat, light, and objects move around. It's the secret code that keeps planets spinning and magnets sticking together!`,
      teenager: `Basically, **${cleanTopic}** is the physical code that runs the universe. It's the set of laws explaining how energy transforms and how matter behaves under pressure. Imagine it like a physics engine in a sandbox video game—it determines exactly how high you can jump, how fast things fall, and how light bounces off surfaces.`,
      college: `In scientific terms, **${cleanTopic}** is a conceptual model that explains physical phenomena by analyzing energy transitions and particle interactions. It relies on mathematical equations to predict how forces affect mass over time. Understanding this concept allows us to formulate laws regarding thermodynamic systems and electromagnetic waves.`,
      interview: `In our industry, **${cleanTopic}** is the scientific baseline that enables modern hardware and infrastructure development. By applying these fundamental physical laws, engineers can optimize energy efficiency, design thermal cooling systems, and build robust structures. It is the core bridge between theoretical research and practical mechanical application.`,
      professional: `At an engineering level, **${cleanTopic}** dictates the boundary conditions of our physical systems. We model these processes using differential equations to calculate stress, thermodynamics, or electromagnetic propagation. The key constraint is mitigating energy dissipation and signal attenuation while maintaining structural tolerances.`,
      phd: `The mathematical formulation of **${cleanTopic}** operates within a continuous vector space governed by conservation laws. By defining the Hamiltonian or Lagrangian of the system, we can derive equations of motion that describe its evolution. Current research explores quantum boundary effects, non-linear dynamics, and deviations from classical equilibrium states.`
    },
    biology: {
      eli5: `Think of your body like a busy, tiny city. **${cleanTopic}** is like the hard-working mail carrier who delivers food and messages to every single house. It keeps all the tiny rooms healthy, happy, and growing big and strong!`,
      child: `Inside every plant and animal, there are billions of tiny rooms called cells. **${cleanTopic}** is like a special recipe book that teaches these rooms how to cook their food, clean up their trash, and build new parts so the living thing can grow, run, and play!`,
      teenager: `Think of **${cleanTopic}** as the biological software running inside your body. It's a set of chemical instructions that tells your cells how to process energy, build proteins, and respond to the environment. It is basically the operating system that keeps you alive, growing, and reacting to everything around you.`,
      college: `Biochemically, **${cleanTopic}** is a regulated metabolic pathway that allows organisms to maintain homeostasis and convert nutrients into cellular energy. It involves enzymatic reactions, molecular transport across membranes, and genetic feedback loops. This process is essential for cellular division, tissue repair, and evolutionary adaptation.`,
      interview: `From a biotech and healthcare standpoint, understanding **${cleanTopic}** is crucial for developing targeted therapies and diagnostics. By mapping these specific biological pathways, we can identify cellular dysfunction, design molecular compounds to restore balance, and scale production of biochemical solutions for clinical applications.`,
      professional: `In clinical and research settings, **${cleanTopic}** is analyzed as a pathway of molecular signals and genetic expressions. We monitor these interactions to assess metabolic efficiency, protein folding, or cellular respiration. The main challenge is managing pathway cross-talk and genetic mutation variables in complex living systems.`,
      phd: `The molecular mechanisms of **${cleanTopic}** are characterized by complex ligand-receptor kinetics and transcription factor cascades. We model these cellular networks using systems biology approaches to quantify metabolic flux and signal transduction rates. Research focuses on epigenetic regulation, post-translational modifications, and synthetic pathway design.`
    },
    economics: {
      eli5: `Imagine everyone in a room has five toys to trade. If a toy fairy flies in and gives everyone fifty more toys, toys aren't special anymore! **${cleanTopic}** is what happens when there is too much of something, making it cost more toys to buy a single cookie.`,
      child: `Imagine a candy store where a chocolate bar costs $1. If a few years pass and you go back, that same chocolate bar might cost $2. The chocolate didn't get bigger or better; it's just that the money in your piggy bank lost a little bit of its buying power. That change is called **${cleanTopic}**.`,
      teenager: `Basically, **${cleanTopic}** is how money loses value over time, making prices go up. It happens when there is more cash circulating in the economy than there are actual products to buy. Think of it like ticket scalping—when demand is super high but supply is low, the prices go through the roof.`,
      college: `In macroeconomic terms, **${cleanTopic}** is the systemic rate at which the aggregate price level of goods and services increases, reducing currency purchasing power. It is driven by cost-push factors like rising wages, or demand-pull factors like monetary expansion. Central banks monitor indices to adjust interest rates and regulate this behavior.`,
      interview: `For corporate strategy, **${cleanTopic}** represents a key financial risk factor affecting margins, supply chain costs, and consumer pricing strategies. To protect profitability, companies must execute strategic hedging, optimize procurement networks, and implement productivity-boosting tools to offset rising input costs and protect operating cash flows.`,
      professional: `At a portfolio management level, **${cleanTopic}** requires active capital reallocation to prevent purchasing power erosion. We adjust asset weights, moving toward commodities, inflation-protected securities, or real estate. The primary concern is navigating central bank tightening cycles without triggering contractionary systemic recessions.`,
      phd: `Theoretical modeling of **${cleanTopic}** utilizes dynamic stochastic general equilibrium (DSGE) frameworks incorporating nominal price rigidities and rational expectations. We evaluate the trade-offs between monetary targets and output volatility along the expectations-augmented Phillips Curve. Current research analyzes structural supply shocks and fiscal policy impacts.`
    },
    tech: {
      eli5: `Imagine a secret language that only computers can speak. **${cleanTopic}** is like a set of helpful rules that tells the computers how to share pictures and play games with each other safely, without letting bad guys peek at their screens!`,
      child: `A computer is just a box of wires until you give it instructions. **${cleanTopic}** is like a list of step-by-step directions written in a secret code. It tells the computer how to think, draw games, solve puzzles, and send messages across the globe!`,
      teenager: `Essentially, **${cleanTopic}** is the digital architecture behind the apps you use every day. It's built on algorithms—which are just step-by-step logic scripts—that process data, handle security, and route connections. Without it, you wouldn't have secure messaging, gaming servers, or streaming platforms.`,
      college: `In computer science, **${cleanTopic}** refers to a computational protocol or algorithmic structure designed to manage data integrity, distribution, or security. It relies on specific logic constraints and data structures (like arrays, trees, or cryptographic hashes) to execute operations in optimal time complexity, typically measured in Big O notation.`,
      interview: `From a systems architecture perspective, implementing **${cleanTopic}** allows us to build scalable, secure, and fault-tolerant software. By decoupling microservices and optimizing database indexing, we can handle exponential user growth, ensure data persistence, and maintain high performance under heavy transaction volumes.`,
      professional: `In production software engineering, **${cleanTopic}** is deployed as a highly optimized service layer within our cloud infrastructure. We focus on minimizing API latency, managing thread concurrency, and implementing secure token authorization. The key trade-off involves optimizing database reads/writes while avoiding synchronization bottlenecks.`,
      phd: `The formal validation of **${cleanTopic}** involves proving its correctness, safety, and complexity bounds using mathematical logic and automata theory. We analyze distributed consensus properties, cryptographic resilience against side-channel vectors, and data structures within category theory. Research focuses on distributed state consistency and quantum-resistant systems.`
    }
  };

  const selectedCategoryTemplates = templates[category];
  const explanationText = selectedCategoryTemplates[audienceKey] || templates.general[audienceKey];

  return {
    explanation: explanationText
  };
}

// Display Result in UI
function displayResult(topic, explanation) {
  state.currentExplanation = explanation;
  
  // Format explanation text paragraphs
  const paragraphs = explanation.split('\n\n')
    .map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`)
    .join('');

  docElements.outputTitle.textContent = topic;
  docElements.explanationText.innerHTML = paragraphs;

  // Set Audience Badge
  const audience = audiences[state.activeAudience];
  docElements.outputBadge.textContent = audience.name;
  
  // Remove existing badge classes and add current one
  docElements.outputBadge.className = 'output-badge';
  docElements.outputBadge.classList.add(audience.badgeClass);

  showUIState('output');
}

// Toast Notifications
let toastTimeout;
function showToast(message, type = 'success') {
  clearTimeout(toastTimeout);
  docElements.toast.innerHTML = `
    <svg viewBox="0 0 24 24">
      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
    </svg>
    <span>${message}</span>
  `;
  docElements.toast.className = 'toast show';
  
  if (type === 'error') {
    docElements.toast.style.borderColor = 'var(--color-error)';
    docElements.toast.querySelector('svg').style.fill = 'var(--color-error)';
  } else {
    docElements.toast.style.borderColor = '#D1A392';
    docElements.toast.querySelector('svg').style.fill = '#84cc16';
  }

  toastTimeout = setTimeout(() => {
    docElements.toast.classList.remove('show');
  }, 3000);
}

// Helper to escape HTML characters
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
