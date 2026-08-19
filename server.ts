import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini API
let genAI: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set. Please configure it in Settings > Secrets.");
    }
    genAI = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return genAI;
}

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: Date.now() });
});

// AI Chat for LP Duality Theory & Problem Diagnosis
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { messages, context } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages format" });
    }

    const ai = getGemini();
    const systemInstruction = `你是一位世界顶尖的运筹学与数学规划专家，专注于“线性规划对偶理论 (LP Duality Theory)”与“单纯形算法 (Simplex Algorithm)”。
你的回答特点：
1. 严谨清晰：使用精准的数学符号（LaTeX 格式如 $A^T y \\ge c$, $\\max c^T x$, $\\min b^T y$）和经济学直觉（如影子价格、沉没成本、边际机会成本、互补松弛条件）。
2. 图解与分步：拆解矩阵映射（原问题约束与对偶变量的对应性：$\\le$ 对 $y_i \\ge 0$，等式对应自由变量等）。
3. 结合用户当前操作上下文（包括原问题目标函数、约束向量 $b$、系数矩阵 $A$、单纯形检验数、对偶状态）。
4. 语言风格：专业而亲切，富有启发性，条理清晰，使用规范的中文简体。`;

    const chatContents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    // If context is provided, attach context to the last user message
    if (context && chatContents.length > 0) {
      const last = chatContents[chatContents.length - 1];
      if (last.role === "user") {
        last.parts[0].text = `[当前实验室状态上下文：\n${JSON.stringify(context, null, 2)}\n]\n\n用户提问：${last.parts[0].text}`;
      }
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: chatContents,
      config: {
        systemInstruction,
        temperature: 0.4,
      },
    });

    res.json({ reply: response.text || "未能生成有效回答，请重试。" });
  } catch (error: any) {
    console.error("AI Chat Error:", error);
    res.status(500).json({
      error: error.message || "AI服务响应异常",
      fallback: "当前AI服务暂时不可用，但您依然可以在实验室中自由探索几何拓扑、双向单纯形演算和影子价格演播！",
    });
  }
});

// AI Model Diagnosis for degenerate / infeasible / unbounded / sensitivity states
app.post("/api/ai/diagnose", async (req, res) => {
  try {
    const { problemState } = req.body;
    const ai = getGemini();

    const prompt = `请对以下线性规划与对偶问题当前求解状态进行深度运筹学诊断分析：
状态数据：
${JSON.stringify(problemState, null, 2)}

请按如下模块输出结构化诊断报告（支持精美Markdown排版和LaTeX公式）：
1. 🎯 状态定性与判定（有界最优/无界解/无可行解/退化解，弱/强对偶性判定）
2. 📐 原-对偶映射与互补松弛性验证（$x_j (A^T y - c)_j = 0$ 和 $y_i (Ax - b)_i = 0$ 的逐项松弛检验）
3. 💰 影子价格与经济学涵义（各资源约束的边际价值，哪种资源是生产瓶颈，哪种资源有富余）
4. 💡 算法与模型调优建议（基变量选取、灵敏度变动允许范围、退化防循环策略如Bland法则）`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction: "你是一位精通单纯形法、对偶理论与灵敏度分析的运筹学权威教授。输出内容详实且具备极高教学价值。",
        temperature: 0.3,
      },
    });

    res.json({ report: response.text || "诊断报告生成失败。" });
  } catch (error: any) {
    console.error("AI Diagnose Error:", error);
    res.status(500).json({
      error: error.message || "AI诊断失败",
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LP Duality Lab Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
