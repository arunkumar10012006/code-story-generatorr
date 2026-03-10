/* =================================================
   TOOL.JS - BACKEND CONNECTED WITH USER HISTORY
================================================= */

const API_BASE_URL = "http://localhost:5000";
const storedUser = localStorage.getItem("acs_user");
const user = storedUser ? JSON.parse(storedUser) : null;

if (!user?.id) {
  window.location.href = "login.html";
}

/* ---------- DOM ELEMENTS ---------- */
const codeInput = document.getElementById("codeInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const difficultyResult = document.getElementById("difficultyResult");
const storyOutput = document.getElementById("storyOutput");
const lineOutput = document.getElementById("lineOutput");
const languageSelect = document.getElementById("language");
const modeSelect = document.getElementById("mode");
const voiceBtn = document.getElementById("voiceBtn");
const clearBtn = document.getElementById("clearBtn");
const pdfBtn = document.getElementById("pdfBtn");
const templateSelect = document.getElementById("templateSelect");
const userInfo = document.getElementById("userInfo");
const logoutBtn = document.getElementById("logoutBtn");
const loginHistoryList = document.getElementById("loginHistoryList");
const analysisHistoryList = document.getElementById("analysisHistoryList");

let templatesData = [];

if (userInfo && user) {
  userInfo.textContent = `Logged in: ${user.name} (${user.email})`;
}

/* ---------- TEMPLATE ---------- */
fetch("templates/template.json")
  .then((res) => res.json())
  .then((data) => {
    templatesData = data.templates || [];
    populateTemplateDropdown();
  })
  .catch((err) => console.error("Template load error:", err));

function populateTemplateDropdown() {
  templateSelect.innerHTML = '<option value="">Select Example</option>';
  templatesData.forEach((t) => {
    const opt = document.createElement("option");
    opt.value = String(t.id);
    opt.textContent = `${t.title} (${t.language} - ${t.difficulty})`;
    templateSelect.appendChild(opt);
  });
}

/* ---------- FEATURES ---------- */
function analyzeCodeLocal(code) {
  const lines = code.split("\n");
  let hasVariable = false;
  let hasCondition = false;
  let hasLoop = false;
  let hasOutput = false;

  lines.forEach((line) => {
    const l = line.trim();
    if (l.includes("=") && !l.includes("==")) hasVariable = true;
    if (l.startsWith("if") || l.includes(" else ") || l.startsWith("else")) hasCondition = true;
    if (l.startsWith("for") || l.startsWith("while")) hasLoop = true;
    if (l.includes("print") || l.includes("console.log") || l.includes("printf") || l.includes("System.out")) {
      hasOutput = true;
    }
  });

  return { hasVariable, hasCondition, hasLoop, hasOutput };
}

function updateVisualSummary(features) {
  document.getElementById("varIcon").classList.toggle("active", features.hasVariable);
  document.getElementById("condIcon").classList.toggle("active", features.hasCondition);
  document.getElementById("loopIcon").classList.toggle("active", features.hasLoop);
  document.getElementById("outIcon").classList.toggle("active", features.hasOutput);
}

function renderStory(data) {
  const oneLine = data.oneLineSummary || "No summary returned.";
  const explanation = data.explanation || "No explanation returned.";
  const keyPoints = Array.isArray(data.keyPoints) ? data.keyPoints : [];

  let output = "";
  output += "Real-World Story:\n" + explanation + "\n\n";
  output += "One-Line Summary:\n" + oneLine + "\n\n";
  output += "Key Points:\n";
  keyPoints.forEach((p) => {
    output += `- ${p}\n`;
  });
  if (data.warning) {
    output += `\nNote: ${data.warning}\n`;
  }
  storyOutput.textContent = output;
}

function renderLineByLine(data) {
  const lines = Array.isArray(data.lineByLine) ? data.lineByLine : [];
  lineOutput.textContent = lines.length ? lines.join("\n") : "No line-by-line output returned.";
}

/* ---------- API ---------- */
async function requestBackendAnalysis(code, mode, language) {
  const response = await fetch(`${API_BASE_URL}/api/ai/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, mode, language, userId: user.id }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || data.message || `Request failed (${response.status})`);
  }
  return data;
}

async function loadUserHistory() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/history/${user.id}`);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || "Unable to load history");
    }

    renderLoginHistory(data.loginHistory || []);
    renderAnalysisHistory(data.analysisHistory || []);
  } catch (error) {
    loginHistoryList.innerHTML = `<li>${error.message}</li>`;
    analysisHistoryList.innerHTML = "<li>Could not load analysis history.</li>";
  }
}

function renderLoginHistory(items) {
  if (!items.length) {
    loginHistoryList.innerHTML = "<li>No login history yet.</li>";
    return;
  }

  const formatDbTime = (value) => {
    if (!value) return "";
    const isoUtc = value.includes("T") ? value : `${value.replace(" ", "T")}Z`;
    const dt = new Date(isoUtc);
    return Number.isNaN(dt.getTime()) ? value : dt.toLocaleString();
  };

  loginHistoryList.innerHTML = items
    .map((item) => `<li>${formatDbTime(item.loggedInAt)}</li>`)
    .join("");
}

function renderAnalysisHistory(items) {
  if (!items.length) {
    analysisHistoryList.innerHTML = "<li>No analysis history yet.</li>";
    return;
  }

  const formatDbTime = (value) => {
    if (!value) return "";
    const isoUtc = value.includes("T") ? value : `${value.replace(" ", "T")}Z`;
    const dt = new Date(isoUtc);
    return Number.isNaN(dt.getTime()) ? value : dt.toLocaleString();
  };

  analysisHistoryList.innerHTML = items
    .map((item) => {
      const title = item.difficulty || "Unknown";
      const summary = item.oneLineSummary || "No summary";
      const time = formatDbTime(item.createdAt);
      return `<li><strong>${title}</strong><br>${summary}<br><small>${time}</small></li>`;
    })
    .join("");
}

/* ---------- ANALYZE ---------- */
async function handleAnalyze() {
  const code = codeInput.value.trim();
  if (!code) {
    alert("Please enter code first!");
    return;
  }

  const mode = modeSelect.value;
  const language = languageSelect.value;
  const localFeatures = analyzeCodeLocal(code);

  updateVisualSummary(localFeatures);
  difficultyResult.textContent = "Analyzing...";
  storyOutput.textContent = "Please wait...";
  lineOutput.textContent = "Please wait...";
  analyzeBtn.disabled = true;
  analyzeBtn.textContent = "Analyzing...";

  try {
    const result = await requestBackendAnalysis(code, mode, language);
    difficultyResult.textContent = result.difficulty || "Unknown";
    renderStory(result);
    renderLineByLine(result);
    await loadUserHistory();
  } catch (error) {
    difficultyResult.textContent = "Error";
    storyOutput.textContent = `Analysis failed: ${error.message}`;
    lineOutput.textContent = "Could not generate line-by-line explanation.";
  } finally {
    analyzeBtn.disabled = false;
    analyzeBtn.textContent = "Analyze Code";
  }
}

/* ---------- EVENTS ---------- */
analyzeBtn.addEventListener("click", handleAnalyze);

templateSelect.addEventListener("change", async () => {
  const id = Number(templateSelect.value);
  if (!id) return;
  const selected = templatesData.find((x) => x.id === id);
  if (!selected) return;
  codeInput.value = selected.code;
  await handleAnalyze();
});

voiceBtn.addEventListener("click", () => {
  if (!storyOutput.textContent.trim()) return;
  const u = new SpeechSynthesisUtterance(storyOutput.textContent);
  u.lang = languageSelect.value === "tamil" ? "ta-IN" : "en-US";
  u.rate = 0.9;
  speechSynthesis.speak(u);
});

pdfBtn.addEventListener("click", () => {
  if (!storyOutput.textContent.trim()) {
    alert("Analyze code first!");
    return;
  }

  const jspdfRef = window.jspdf;
  if (!jspdfRef || !jspdfRef.jsPDF) {
    alert("PDF library is not loaded.");
    return;
  }

  const doc = new jspdfRef.jsPDF();
  let y = 15;

  doc.setFontSize(16);
  doc.text("AI Code Story Generator", 10, y);
  y += 10;
  doc.setFontSize(12);
  doc.text("Difficulty: " + difficultyResult.textContent, 10, y);
  y += 10;
  doc.setFontSize(11);
  doc.text(doc.splitTextToSize(storyOutput.textContent, 180), 10, y);
  y += 20;
  doc.text("Line-by-Line Explanation:", 10, y);
  y += 8;
  doc.text(doc.splitTextToSize(lineOutput.textContent, 180), 10, y);
  doc.save("AI_Code_Story.pdf");
});

clearBtn.addEventListener("click", () => {
  codeInput.value = "";
  storyOutput.textContent = "";
  lineOutput.textContent = "";
  difficultyResult.textContent = "Not analyzed yet";
  updateVisualSummary({
    hasVariable: false,
    hasCondition: false,
    hasLoop: false,
    hasOutput: false,
  });
});

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("acs_user");
  localStorage.removeItem("acs_login_id");
  window.location.href = "login.html";
});

loadUserHistory();
