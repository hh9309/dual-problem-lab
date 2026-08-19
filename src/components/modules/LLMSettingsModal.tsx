import React, { useState } from 'react';
import { LLMSettings, LLMModelType } from '../../types';
import {
  Settings,
  Key,
  Check,
  Eye,
  EyeOff,
  Sparkles,
  Cpu,
  ShieldCheck,
  Globe,
  ExternalLink,
  X,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface LLMSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: LLMSettings;
  onSave: (newSettings: LLMSettings) => void;
}

export const LLMSettingsModal: React.FC<LLMSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSave,
}) => {
  const [model, setModel] = useState<LLMModelType>(settings.model);
  const [apiKey, setApiKey] = useState<string>(settings.apiKey);
  const [showKey, setShowKey] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      model,
      apiKey: apiKey.trim(),
    });
    setSavedSuccess(true);
    confetti({
      particleCount: 35,
      spread: 60,
      origin: { y: 0.7 },
    });
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-xl border border-[#CBD5E1] bg-white shadow-2xl overflow-hidden font-sans">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#0F172A] p-4 text-white">
          <div className="flex items-center space-x-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-[#1E293B] text-emerald-400">
              <Settings className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="rounded bg-emerald-700 px-1.5 py-0.2 font-mono text-[10px] font-bold text-white uppercase">
                  LLM CONFIG
                </span>
                <h3 className="text-sm font-bold">大模型配置与 API-Key 设置</h3>
              </div>
              <p className="text-[11px] text-[#94A3B8]">
                配置浏览器端直接调用密钥，支持 GitHub Pages / Netlify 纯前端免安装运行
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded p-1 text-[#94A3B8] hover:bg-[#1E293B] hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleConfirm} className="p-5 space-y-5">
          {/* Step 1: Model Selection (Two Models) */}
          <div>
            <label className="block mb-2 font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A]">
              1. 选择求解大模型 (SELECT LLM ENGINE)
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Option 1: Gemini 3 Flash */}
              <div
                onClick={() => setModel('gemini-3-flash')}
                className={`cursor-pointer rounded-lg border p-3.5 transition flex flex-col justify-between ${
                  model === 'gemini-3-flash'
                    ? 'border-[#0F172A] bg-[#F8FAFC] ring-2 ring-[#0F172A]'
                    : 'border-[#E2E8F0] hover:border-[#94A3B8] bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-xs font-bold text-[#0F172A]">
                      gemini 3 flash
                    </span>
                    <span className="rounded bg-blue-100 px-1.5 py-0.2 font-mono text-[9px] font-bold text-blue-800">
                      GOOGLE AI
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B] leading-relaxed">
                    Google 旗舰级多模态高速推理模型，擅长运筹学对偶矩阵与单纯形表代数推导。
                  </p>
                </div>
                <div className="mt-2 text-[10px] font-mono text-blue-700 font-semibold flex items-center space-x-1">
                  <Zap className="h-3 w-3" />
                  <span>毫秒级响应 / LaTeX 公式精准</span>
                </div>
              </div>

              {/* Option 2: DeepSeek-V4-Pro */}
              <div
                onClick={() => setModel('deepseek-v4-pro')}
                className={`cursor-pointer rounded-lg border p-3.5 transition flex flex-col justify-between ${
                  model === 'deepseek-v4-pro'
                    ? 'border-[#0F172A] bg-[#F8FAFC] ring-2 ring-[#0F172A]'
                    : 'border-[#E2E8F0] hover:border-[#94A3B8] bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-xs font-bold text-[#0F172A]">
                      deepseek-v4-pro
                    </span>
                    <span className="rounded bg-purple-100 px-1.5 py-0.2 font-mono text-[9px] font-bold text-purple-800">
                      DEEPSEEK
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B] leading-relaxed">
                    DeepSeek 深度思维与运筹学强化学习内核，专注复杂弱/强对偶与互补松弛定理证明。
                  </p>
                </div>
                <div className="mt-2 text-[10px] font-mono text-purple-700 font-semibold flex items-center space-x-1">
                  <Sparkles className="h-3 w-3" />
                  <span>深度推理链 / 经济学博弈洞察</span>
                </div>
              </div>
            </div>
          </div>

          {/* Step 2: Manual API Key Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A] flex items-center space-x-1">
                <Key className="h-3.5 w-3.5 text-[#0F172A]" />
                <span>2. 手工输入 API-Key (ENTER API KEY)</span>
              </label>

              <a
                href={
                  model === 'gemini-3-flash'
                    ? 'https://aistudio.google.com/app/apikey'
                    : 'https://platform.deepseek.com/api_keys'
                }
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[11px] text-blue-600 hover:underline flex items-center space-x-1"
              >
                <span>获取 {model === 'gemini-3-flash' ? 'Google' : 'DeepSeek'} 密钥</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="relative flex items-center">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={
                  model === 'gemini-3-flash'
                    ? '请输入 Google AI Studio API Key (AIzaSy...)'
                    : '请输入 DeepSeek API Key (sk-...)'
                }
                required
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 pr-10 font-mono text-xs text-[#0F172A] outline-hidden transition focus:border-[#0F172A] focus:ring-1 focus:ring-[#0F172A]"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 text-[#64748B] hover:text-[#0F172A]"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {/* Security & Deployment Notice */}
            <div className="mt-2.5 rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 font-mono text-[11px] text-[#475569] space-y-1">
              <div className="flex items-center space-x-1.5 font-bold text-[#0F172A]">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>浏览器本地隔离安全说明:</span>
              </div>
              <p className="text-[10px] text-[#64748B] leading-relaxed">
                您的 API-Key 仅加密存储于您本地浏览器的 localStorage 中，直接由前端向官方接口发起通信，绝不经过任何第三方服务器中转。所有大模型调用必须输入 API-Key 后方可调用。
              </p>
            </div>
          </div>

          {/* Step 3: Confirm Button */}
          <div className="flex items-center justify-end space-x-2 border-t border-[#F1F5F9] pt-3 font-mono">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-white hover:text-[#0F172A] transition"
            >
              取消 (CANCEL)
            </button>

            <button
              id="confirm-llm-btn"
              type="submit"
              className="flex items-center space-x-1.5 rounded bg-[#0F172A] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#1E293B] transition"
            >
              {savedSuccess ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span>已保存并生效！</span>
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span>3. 确认大模型 (CONFIRM SETTINGS)</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
