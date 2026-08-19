import { LLMSettings, LPProblem, DualProblem, ChatMessage } from '../types';

export const DEFAULT_LLM_SETTINGS: LLMSettings = {
  model: 'gemini-3-flash',
  apiKey: '',
};

const STORAGE_KEY = 'lp_duality_llm_config_v1';

export function getStoredLLMSettings(): LLMSettings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        model: parsed.model === 'deepseek-v4-pro' ? 'deepseek-v4-pro' : 'gemini-3-flash',
        apiKey: parsed.apiKey || '',
        customEndpoint: parsed.customEndpoint || '',
      };
    }
  } catch (e) {
    console.error('Failed to load LLM settings from localStorage', e);
  }
  return DEFAULT_LLM_SETTINGS;
}

export function saveStoredLLMSettings(settings: LLMSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save LLM settings to localStorage', e);
  }
}

const OR_SYSTEM_INSTRUCTION = `你是一位世界顶尖的运筹学与数学规划专家，专注于“线性规划对偶理论 (LP Duality Theory)”与“单纯形算法 (Simplex Algorithm)”。
你的回答特点：
1. 严谨清晰：使用精准的数学符号（LaTeX 格式如 $A^T y \\ge c$, $\\max c^T x$, $\\min b^T y$）和经济学直觉（如影子价格、沉没成本、边际机会成本、互补松弛条件）。
2. 图解与分步：拆解矩阵映射（原问题约束与对偶变量的对应性：$\\le$ 对 $y_i \\ge 0$，等式对应自由变量等）。
3. 结合用户当前实验室中的原问题目标函数、约束向量 $b$、系数矩阵 $A$、单纯形检验数、对偶状态进行严密分析。
4. 语言风格：专业而亲切，富有启发性，条理清晰，使用规范的中文简体。`;

/**
 * Direct browser calling for Google Gemini (Gemini 3 Flash / 2.5 Flash)
 */
async function callGeminiDirect(
  apiKey: string,
  messages: { role: string; content: string }[],
  context?: { primal: LPProblem; dual: DualProblem }
): Promise<string> {
  const contents = messages.map((m) => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }],
  }));

  if (context && contents.length > 0) {
    const last = contents[contents.length - 1];
    if (last.role === 'user') {
      last.parts[0].text = `[当前实验室线性规划原-对偶模型上下文：\n原问题: ${JSON.stringify(
        context.primal
      )}\n对偶问题: ${JSON.stringify(context.dual)}\n]\n\n用户提问：${last.parts[0].text}`;
    }
  }

  // Use Google Generative Language API endpoint
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey.trim()}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents,
      systemInstruction: {
        parts: [{ text: OR_SYSTEM_INSTRUCTION }],
      },
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 2048,
      },
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.error?.message || `Gemini API 调用失败 (HTTP ${response.status})，请检查 API-Key 是否正确。`
    );
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini API 未返回有效内容，请检查模型配额或重试。');
  }
  return text;
}

/**
 * Direct browser calling for DeepSeek (DeepSeek-V4-Pro / DeepSeek Reasoner & Chat)
 */
async function callDeepSeekDirect(
  apiKey: string,
  messages: { role: string; content: string }[],
  context?: { primal: LPProblem; dual: DualProblem },
  customEndpoint?: string
): Promise<string> {
  const endpoint = customEndpoint || 'https://api.deepseek.com/chat/completions';

  const formattedMessages: { role: string; content: string }[] = [
    { role: 'system', content: OR_SYSTEM_INSTRUCTION },
  ];

  messages.forEach((m, idx) => {
    let text = m.content;
    if (idx === messages.length - 1 && m.role === 'user' && context) {
      text = `[当前实验室线性规划原-对偶模型上下文：\n原问题: ${JSON.stringify(
        context.primal
      )}\n对偶问题: ${JSON.stringify(context.dual)}\n]\n\n用户提问：${text}`;
    }
    formattedMessages.push({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: text,
    });
  });

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: formattedMessages,
      temperature: 0.4,
      stream: false,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.error?.message || `DeepSeek API 调用失败 (HTTP ${response.status})，请检查 API-Key 是否有效。`
    );
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error('DeepSeek API 未返回文本响应。');
  }
  return text;
}

/**
 * Unified Chat Invocation
 */
export async function queryAIModel(
  settings: LLMSettings,
  messages: { role: string; content: string }[],
  context: { primal: LPProblem; dual: DualProblem }
): Promise<string> {
  if (!settings.apiKey || !settings.apiKey.trim()) {
    throw new Error('MISSING_API_KEY');
  }

  if (settings.model === 'deepseek-v4-pro') {
    return await callDeepSeekDirect(settings.apiKey, messages, context, settings.customEndpoint);
  } else {
    return await callGeminiDirect(settings.apiKey, messages, context);
  }
}

/**
 * Unified Diagnostics Invocation
 */
export async function runAIDiagnosis(
  settings: LLMSettings,
  primal: LPProblem,
  dual: DualProblem
): Promise<string> {
  if (!settings.apiKey || !settings.apiKey.trim()) {
    throw new Error('MISSING_API_KEY');
  }

  const prompt = `请对以下线性规划与对偶问题当前求解状态进行深度运筹学诊断分析：
原问题：${JSON.stringify(primal, null, 2)}
对偶问题：${JSON.stringify(dual, null, 2)}

请按如下 4 个模块输出结构化诊断报告（支持精美 Markdown 排版和 LaTeX 公式）：
1. 🎯 状态定性与判定（有界最优/无界解/无可行解/退化解，弱/强对偶性判定）
2. 📐 原-对偶映射与互补松弛性验证（$x_j (A^T y - c)_j = 0$ 和 $y_i (Ax - b)_i = 0$ 的逐项松弛检验）
3. 💰 影子价格与经济学涵义（各资源约束的边际价值，哪种资源是生产瓶颈，哪种资源有富余）
4. 🚀 灵敏度与抗风险管理建议（右端项 $b$ 与目标系数 $c$ 扰动时的决策策略）`;

  const messages = [{ role: 'user', content: prompt }];

  if (settings.model === 'deepseek-v4-pro') {
    return await callDeepSeekDirect(settings.apiKey, messages, { primal, dual }, settings.customEndpoint);
  } else {
    return await callGeminiDirect(settings.apiKey, messages, { primal, dual });
  }
}
