import React, { useState, useRef, useEffect } from 'react';
import { LPProblem, DualProblem, ChatMessage, LLMSettings } from '../../types';
import { MathView } from '../MathView';
import { LLMSettingsModal } from './LLMSettingsModal';
import {
  getStoredLLMSettings,
  saveStoredLLMSettings,
  queryAIModel,
  runAIDiagnosis,
} from '../../utils/aiClient';
import {
  Bot,
  Send,
  Sparkles,
  RefreshCw,
  X,
  Maximize2,
  Minimize2,
  Stethoscope,
  HelpCircle,
  Lightbulb,
  Settings,
  Key,
  ShieldAlert,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

interface AiAssistantModalProps {
  primal: LPProblem;
  dual: DualProblem;
  isModal?: boolean;
  onClose?: () => void;
}

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  primal,
  dual,
  isModal = false,
  onClose,
}) => {
  const [llmSettings, setLlmSettings] = useState<LLMSettings>(() => getStoredLLMSettings());
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      content: `您好！我是您的**线性规划与对偶理论 AI 智能导师**。\n\n本模块支持直接在浏览器中安全调用大模型（适合部署至 GitHub Pages / Netlify）。\n\n📌 **调用前提示**：所有大模型调用必须先点击右上角【⚙️ 设置大模型】图标手工输入您的 API-Key，支持 **gemini 3 flash** 与 **deepseek-v4-pro** 双引擎随意切换！`,
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const quickPrompts = [
    '为什么原问题无界时对偶问题必定无解？',
    '如何从原问题终表直接读取对偶最优解 y*？',
    '请用通俗的经济学语言解释互补松弛定理',
    '什么是退化解？退化时影子价格为什么可能不唯一？',
    '证明弱对偶定理 c^T x ≤ b^T y 的详细步骤',
  ];

  const handleSaveSettings = (newSettings: LLMSettings) => {
    setLlmSettings(newSettings);
    saveStoredLLMSettings(newSettings);

    const modelLabel =
      newSettings.model === 'gemini-3-flash' ? 'Gemini 3 Flash' : 'DeepSeek-V4-Pro';
    setMessages((prev) => [
      ...prev,
      {
        id: `sys_${Date.now()}`,
        role: 'model',
        content: `⚙️ **大模型引擎已更新**: 当前已切换至 **${modelLabel}**，API-Key 已保存至浏览器本地。您可以随时向我提问或发起模型诊断！`,
        timestamp: Date.now(),
      },
    ]);
  };

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input.trim();
    if (!query || loading) return;

    // Strict Enforcement: API Key Required
    if (!llmSettings.apiKey || !llmSettings.apiKey.trim()) {
      setIsSettingsOpen(true);
      setMessages((prev) => [
        ...prev,
        {
          id: `warn_${Date.now()}`,
          role: 'model',
          content: `⚠️ **未检测到有效的 API-Key**\n\n项目已配置为纯前端/GitHub 独立运行模式。请在弹出的【设置大模型】窗口中手工输入您的 **${
            llmSettings.model === 'gemini-3-flash' ? 'Google AI Studio' : 'DeepSeek'
          } API-Key** 并点击确认后再调用！`,
          timestamp: Date.now(),
        },
      ]);
      return;
    }

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const reply = await queryAIModel(llmSettings, history, { primal, dual });

      setMessages((prev) => [
        ...prev,
        {
          id: `model_${Date.now()}`,
          role: 'model',
          content: reply,
          timestamp: Date.now(),
        },
      ]);
    } catch (err: any) {
      console.error('LLM Query Error:', err);
      if (err.message === 'MISSING_API_KEY') {
        setIsSettingsOpen(true);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `model_err_${Date.now()}`,
          role: 'model',
          content: `❌ **调用失败**: ${err.message || '网络连接超时或 API-Key 无效'}。\n\n请点击右上角 ⚙️ 图标检查 API-Key 配置是否正确。`,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleRunDiagnosis = async () => {
    // Strict Enforcement: API Key Required
    if (!llmSettings.apiKey || !llmSettings.apiKey.trim()) {
      setIsSettingsOpen(true);
      setMessages((prev) => [
        ...prev,
        {
          id: `warn_${Date.now()}`,
          role: 'model',
          content: `⚠️ **未检测到有效的 API-Key**\n\n请在弹出的【大模型设置】窗口中手工输入您的 API-Key 后再进行全方位运筹学深度诊断。`,
          timestamp: Date.now(),
        },
      ]);
      return;
    }

    setLoading(true);
    const diagMsg: ChatMessage = {
      id: `user_diag_${Date.now()}`,
      role: 'user',
      content: '请对我当前设计的线性规划原-对偶模型进行全方位运筹学深度诊断。',
      timestamp: Date.now(),
      isDiagnostic: true,
    };
    setMessages((prev) => [...prev, diagMsg]);

    try {
      const report = await runAIDiagnosis(llmSettings, primal, dual);

      setMessages((prev) => [
        ...prev,
        {
          id: `model_diag_${Date.now()}`,
          role: 'model',
          content: report,
          timestamp: Date.now(),
        },
      ]);
    } catch (err: any) {
      console.error('AI Diagnosis Error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: `model_diag_err_${Date.now()}`,
          role: 'model',
          content: `❌ **诊断中断**: ${err.message || 'API 调用遇到问题'}。请检查您的 API-Key 或配额。`,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const hasApiKey = Boolean(llmSettings.apiKey && llmSettings.apiKey.trim());

  return (
    <div
      className={`flex flex-col rounded-lg border border-[#E2E8F0] bg-white shadow-sm ${
        isModal ? 'h-[640px] w-full max-w-3xl' : 'min-h-[580px]'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#F1F5F9] p-3.5">
        <div className="flex items-center space-x-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-[#0F172A] text-white">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="rounded bg-[#0F172A] px-1.5 py-0.2 font-mono text-[10px] font-bold text-white uppercase">
                AI OR TUTOR
              </span>
              <h3 className="text-xs font-bold text-[#0F172A]">
                AI 运筹学理论与模型诊断导师
              </h3>
              <span
                className={`rounded border px-1.5 py-0.2 font-mono text-[10px] font-bold ${
                  llmSettings.model === 'gemini-3-flash'
                    ? 'border-blue-200 bg-blue-50 text-blue-800'
                    : 'border-purple-200 bg-purple-50 text-purple-800'
                }`}
              >
                {llmSettings.model === 'gemini-3-flash' ? 'GEMINI 3 FLASH' : 'DEEPSEEK-V4-PRO'}
              </span>

              <span
                className={`rounded px-1.5 py-0.2 font-mono text-[9px] font-semibold ${
                  hasApiKey
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {hasApiKey ? 'KEY CONFIGURED √' : 'KEY REQUIRED'}
              </span>
            </div>
            <p className="text-[11px] text-[#64748B]">
              支持理论推导、互补松弛性验证、退化解诊断与经济学解释
            </p>
          </div>
        </div>

        {/* Right Action Icons & Gear Settings Button */}
        <div className="flex items-center space-x-2 font-mono">
          <button
            id="ai-diagnose-btn"
            onClick={handleRunDiagnosis}
            disabled={loading}
            className="flex items-center space-x-1.5 rounded bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-600 disabled:opacity-50"
          >
            <Stethoscope className="h-3.5 w-3.5" />
            <span>RUN DIAGNOSIS</span>
          </button>

          {/* Small Gear Settings Icon at Far Right of Title Area */}
          <button
            id="open-llm-settings-btn"
            title="设置大模型与 API-Key"
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center space-x-1 rounded border border-[#CBD5E1] bg-[#F8FAFC] p-1.5 text-[#0F172A] hover:bg-white hover:border-[#0F172A] shadow-2xs transition"
          >
            <Settings className="h-4 w-4 text-[#0F172A]" />
            <span className="text-xs font-bold hidden sm:inline">设置大模型</span>
          </button>

          {isModal && onClose && (
            <button
              onClick={onClose}
              className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <div
              key={m.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-lg p-3 text-xs leading-relaxed ${
                  isUser
                    ? 'bg-[#0F172A] text-white shadow-xs'
                    : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#334155]'
                }`}
              >
                <div className="whitespace-pre-wrap">{m.content}</div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="flex items-center space-x-2 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-xs text-[#0F172A]">
              <Sparkles className="h-3.5 w-3.5 animate-spin text-[#0F172A]" />
              <span className="font-mono text-xs">
                {llmSettings.model === 'gemini-3-flash'
                  ? 'GEMINI 3 FLASH'
                  : 'DEEPSEEK-V4-PRO'}{' '}
                IS REASONING & PROVING...
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompt Chips */}
      <div className="border-t border-[#F1F5F9] bg-[#F8FAFC] px-4 py-2.5">
        <div className="mb-1.5 flex items-center space-x-1.5 font-mono text-[10px] font-bold text-[#64748B] uppercase">
          <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
          <span>SUGGESTED EXPLORATION PROMPTS:</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSend(prompt)}
              className="rounded border border-[#CBD5E1] bg-white px-2 py-0.5 text-xs text-[#334155] transition hover:border-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input Box */}
      <div className="border-t border-[#E2E8F0] p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              hasApiKey
                ? `向 AI 导师提问（由 ${
                    llmSettings.model === 'gemini-3-flash'
                      ? 'Gemini 3 Flash'
                      : 'DeepSeek-V4-Pro'
                  } 解答）...`
                : '请先点击右上角【⚙️ 设置大模型】输入 API-Key 后方可提问...'
            }
            className="flex-1 rounded border border-[#CBD5E1] bg-white px-3 py-2 text-xs text-[#0F172A] outline-hidden transition focus:border-[#0F172A] focus:ring-1 focus:ring-[#0F172A]"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="flex h-8 w-8 items-center justify-center rounded bg-[#0F172A] text-white shadow-xs transition hover:bg-[#1E293B] disabled:opacity-30"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>

      {/* LLM Configuration Dialog */}
      <LLMSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={llmSettings}
        onSave={handleSaveSettings}
      />
    </div>
  );
};
