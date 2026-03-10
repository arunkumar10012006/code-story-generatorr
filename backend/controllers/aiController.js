import openai from "../config/openai.js";
import masterPrompt from "../utils/masterPrompt.js";
import { saveAnalysis } from "../db/database.js";
import { buildLocalAnalysis } from "../utils/localAnalyzer.js";

export const analyzeCode = async (req, res) => {
  try {
    const { code, mode, language, userId } = req.body;

    if (!code) {
      return res.status(400).json({ error: "Code is required" });
    }

    if (!openai) {
      const localResult = buildLocalAnalysis(code, mode, language);
      if (userId) {
        saveAnalysis({
          userId: Number(userId),
          code,
          mode: mode || "normal",
          language: language || "english",
          ...localResult,
        });
      }
      return res.json({
        ...localResult,
        warning: "OpenAI key missing. Returned local analysis.",
      });
    }

    const prompt = masterPrompt
      .replace("{{CODE}}", code)
      .replace("{{MODE}}", mode || "normal")
      .replace("{{LANGUAGE}}", language || "english");

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    });

    const content = response.choices?.[0]?.message?.content || "{}";

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      const match = content.match(/\{[\s\S]*\}/);
      if (!match) {
        throw new Error("Model did not return valid JSON.");
      }
      parsed = JSON.parse(match[0]);
    }

    const result = {
      difficulty: parsed.difficulty || "Unknown",
      oneLineSummary: parsed.oneLineSummary || "",
      explanation: parsed.explanation || "",
      keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
      lineByLine: Array.isArray(parsed.lineByLine) ? parsed.lineByLine : [],
    };

    if (userId) {
      saveAnalysis({
        userId: Number(userId),
        code,
        mode: mode || "normal",
        language: language || "english",
        ...result,
      });
    }

    res.json(result);

  } catch (error) {
    console.error("AI Error:", error);

    const { code, mode, language, userId } = req.body || {};
    if (code) {
      const localResult = buildLocalAnalysis(code, mode, language);
      if (userId) {
        saveAnalysis({
          userId: Number(userId),
          code,
          mode: mode || "normal",
          language: language || "english",
          ...localResult,
        });
      }
      return res.json({
        ...localResult,
        warning: "OpenAI unavailable. Returned local real-world story analysis.",
      });
    }

    const status = error?.status || 500;
    res.status(status).json({ error: error?.message || "Server error" });
  }
};
