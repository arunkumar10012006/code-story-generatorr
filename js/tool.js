/* =================================================
   FINAL.JS – AI CODE STORY GENERATOR (Backend Version)
   Connected to Node + OpenAI Backend
================================================= */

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

/* ---------- TEMPLATE DATA ---------- */
let templatesData = [];

/* ---------- LOAD templates.json ---------- */
fetch("templates/template.json")
  .then(res => res.json())
  .then(data => {
    templatesData = data.templates || [];
    populateTemplateDropdown();
  })
  .catch(err => console.error("Template load error:", err));

function populateTemplateDropdown() {
  templateSelect.innerHTML = `<option value="">Select Example</option>`;
  templatesData.forEach(t => {
    const opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = `${t.title} (${t.language} - ${t.difficulty})`;
    templateSelect.appendChild(opt);
  });
}

/* ---------- TEMPLATE SELECT ---------- */
templateSelect.addEventListener("change", () => {
  const id = parseInt(templateSelect.value);
  if (!id) return;
  const t = templatesData.find(x => x.id === id);
  if (!t) return;
  codeInput.value = t.code;
});

/* ---------- ANALYZE BUTTON (REAL AI CALL) ---------- */
analyzeBtn.addEventListener("click", async () => {
  const code = codeInput.value.trim();
  if (!code) {
    alert("Please enter code first!");
    return;
  }

  analyzeBtn.innerText = "Analyzing...";
  analyzeBtn.disabled = true;

  try {
    const response = await fetch("http://localhost:5000/api/ai/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        code: code,
        mode: modeSelect.value,
        language: languageSelect.value
      })
    });

    const data = await response.json();

    if (!data || data.error) {
      throw new Error("Invalid response from server");
    }

    displayAIResult(data);

  } catch (error) {
    console.error("Error:", error);
    alert("Backend error. Make sure server is running.");
  }

  analyzeBtn.innerText = "Analyze Code";
  analyzeBtn.disabled = false;
});

/* ---------- DISPLAY AI RESULT ---------- */
function displayAIResult(data) {
  difficultyResult.textContent = data.difficulty || "Unknown";

  let storyText = "";
  storyText += "🔹 One-Line Summary:\n";
  storyText += data.one_line_summary + "\n\n";

  storyText += "🔹 Explanation:\n";
  storyText += data.story_paragraph + "\n\n";

  storyText += "🔹 Key Points:\n";
  data.key_points.forEach(point => {
    storyText += "• " + point + "\n";
  });

  storyOutput.textContent = storyText;

  let lineText = "";
  data.line_by_line_explanation.forEach(line => {
    lineText += line + "\n";
  });

  lineOutput.textContent = lineText;
}

/* ---------- VOICE ---------- */
voiceBtn.addEventListener("click", () => {
  if (!storyOutput.textContent) return;

  const u = new SpeechSynthesisUtterance(storyOutput.textContent);
  u.lang = languageSelect.value === "tamil" ? "ta-IN" : "en-US";
  u.rate = 0.9;
  speechSynthesis.speak(u);
});

/* ---------- PDF DOWNLOAD ---------- */
pdfBtn.addEventListener("click", () => {
  if (!storyOutput.textContent) {
    alert("Analyze code first!");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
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

/* ---------- CLEAR ---------- */
clearBtn.addEventListener("click", () => {
  codeInput.value = "";
  storyOutput.textContent = "";
  lineOutput.textContent = "";
  difficultyResult.textContent = "Not analyzed yet";
});