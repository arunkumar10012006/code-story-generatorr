function detectFeatures(code) {
  const lines = String(code || "").split("\n");
  let hasVariable = false;
  let hasCondition = false;
  let hasLoop = false;
  let hasOutput = false;

  lines.forEach((line) => {
    const l = line.trim();
    if (!l) return;
    if (l.includes("=") && !l.includes("==")) hasVariable = true;
    if (l.startsWith("if") || l.includes(" else ") || l.startsWith("else")) hasCondition = true;
    if (l.startsWith("for") || l.startsWith("while")) hasLoop = true;
    if (l.includes("print") || l.includes("console.log") || l.includes("printf") || l.includes("System.out")) {
      hasOutput = true;
    }
  });

  return { hasVariable, hasCondition, hasLoop, hasOutput, lines };
}

function pickScenario(mode, language) {
  if (language === "tamil") {
    if (mode === "kids") return "ஒரு பள்ளி ஆசிரியர் மாணவர்களின் மதிப்பெண்களை பார்க்கும் சூழல்";
    if (mode === "professional") return "ஒரு அலுவலக மேலாளர் தினசரி பணிகளை பரிசீலிக்கும் சூழல்";
    return "ஒரு கடை உரிமையாளர் ஆர்டர்களை நிர்வகிக்கும் சூழல்";
  }

  if (mode === "kids") return "a classroom teacher checking student marks";
  if (mode === "professional") return "an operations manager reviewing daily tasks";
  return "a shop owner managing customer orders";
}

function buildStory(features, mode, language) {
  const scenario = pickScenario(mode, language);
  const { hasVariable, hasCondition, hasLoop, hasOutput } = features;

  if (language === "tamil") {
    const parts = [];
    parts.push(`இந்த நிரல் ${scenario} போல செயல்படுகிறது.`);
    if (hasVariable) parts.push("முதலில் தேவையான தகவல்களை பதிவு செய்து வைத்துக்கொள்கிறது.");
    if (hasCondition) parts.push("பிறகு ஒரு நிபந்தனை வைத்து சரியான முடிவை தேர்வு செய்கிறது.");
    if (hasLoop) parts.push("ஒரே செயலை பல பொருட்கள் அல்லது பல நிலைகளுக்கு மீண்டும் மீண்டும் செய்கிறது.");
    if (hasOutput) parts.push("இறுதியில் கிடைத்த முடிவை வெளியில் காட்டுகிறது.");
    parts.push("அதனால் இந்த நிரலின் ஓட்டம் ஒரு நிஜ வாழ்க்கை கதையைப் போல புரியும்.");
    return parts.join(" ");
  }

  const parts = [];
  parts.push(`This program behaves like ${scenario}.`);
  if (hasVariable) {
    parts.push("First, it records important details, similar to writing order or student data in a notebook.");
  }
  if (hasCondition) {
    parts.push("Then it checks a rule to decide what should happen next, like pass/fail or accepted/rejected.");
  }
  if (hasLoop) {
    parts.push("If a task must be repeated, it performs the same step again for each item one by one.");
  }
  if (hasOutput) {
    parts.push("Finally, it announces the result so everyone can see the final outcome.");
  }
  parts.push("So the full flow feels like a real-world process, not just technical syntax.");
  return parts.join(" ");
}

function explainLine(line, index) {
  const l = line.trim();
  if (!l) return null;
  if (l.includes("=") && !l.includes("==")) return `Line ${index + 1}: variable assignment`;
  if (l.startsWith("if")) return `Line ${index + 1}: condition check`;
  if (l.startsWith("for") || l.startsWith("while")) return `Line ${index + 1}: loop execution`;
  if (l.includes("print") || l.includes("console.log") || l.includes("printf") || l.includes("System.out")) {
    return `Line ${index + 1}: output display`;
  }
  return `Line ${index + 1}: statement execution`;
}

export function buildLocalAnalysis(code, mode = "normal", language = "english") {
  const { hasVariable, hasCondition, hasLoop, hasOutput, lines } = detectFeatures(code);
  const features = { hasVariable, hasCondition, hasLoop, hasOutput };

  let difficulty = "Easy";
  if (hasCondition && hasLoop) difficulty = "Hard";
  else if (hasCondition || hasLoop) difficulty = "Medium";

  const oneLineSummary =
    language === "tamil"
      ? "இந்த நிரல் ஒரு நிஜ வாழ்க்கை செயல்முறையை கதையாக மாற்றி முடிவை காட்டுகிறது."
      : "This program works like a real-world process where data is handled, decisions are made, and results are shown.";

  const explanation = buildStory(features, mode, language);

  const keyPoints = [];
  if (hasVariable) keyPoints.push(language === "tamil" ? "மாறிகள்: தேவையான தகவல் சேமிப்பு" : "Variables: storing important details");
  if (hasCondition) keyPoints.push(language === "tamil" ? "நிபந்தனை: நிலை பார்க்க முடிவு எடுப்பு" : "Conditions: decision based on rules");
  if (hasLoop) keyPoints.push(language === "tamil" ? "மடக்கு: வேலை மீளச் செயல்" : "Loops: repeating tasks for each item");
  if (hasOutput) keyPoints.push(language === "tamil" ? "வெளியீடு: இறுதி முடிவு காட்சி" : "Output: showing the final result");

  const lineByLine = lines.map((line, i) => explainLine(line, i)).filter(Boolean);

  return {
    difficulty,
    oneLineSummary,
    explanation,
    keyPoints,
    lineByLine,
  };
}
