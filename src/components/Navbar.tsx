import React from 'react';
import {
  Layers,
  Compass,
  Table,
  TrendingUp,
  Briefcase,
  Code2,
  Bot,
  BookOpen,
  FileDown,
  Sparkles,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { CASE_STUDIES } from '../data/caseStudies';
import { LPProblem } from '../types';

export type ActiveTab =
  | 'modeling'
  | 'geometry'
  | 'tableau'
  | 'sensitivity'
  | 'cases'
  | 'code'
  | 'ai'
  | 'theorems'
  | 'export';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentProblem: LPProblem;
  onLoadCase: (caseId: string) => void;
  onResetToDefault: () => void;
  isAiModalOpen: boolean;
  setIsAiModalOpen: (open: boolean) => void;
  dualityGap: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentProblem,
  onLoadCase,
  onResetToDefault,
  setIsAiModalOpen,
  dualityGap,
}) => {
  const tabs = [
    { id: 'modeling' as ActiveTab, num: '01', label: '建模与对偶', icon: Layers },
    { id: 'geometry' as ActiveTab, num: '02', label: '几何拓扑', icon: Compass },
    { id: 'tableau' as ActiveTab, num: '03', label: '算法演播', icon: Table },
    { id: 'sensitivity' as ActiveTab, num: '04', label: '影子价格', icon: TrendingUp },
    { id: 'cases' as ActiveTab, num: '05', label: '六大案例', icon: Briefcase },
    { id: 'code' as ActiveTab, num: '06', label: '代码引擎', icon: Code2 },
    { id: 'ai' as ActiveTab, num: '07', label: 'AI 对话', icon: Bot },
    { id: 'theorems' as ActiveTab, num: '08', label: '知识导引', icon: BookOpen },
    { id: 'export' as ActiveTab, num: '09', label: '报告导出', icon: FileDown },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#D1D5DB] bg-[#F4F5F7]/95 backdrop-blur-md">
      {/* Top Header Bar */}
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
        <div className="flex flex-col justify-between gap-3 border-b border-[#D1D5DB] pb-3 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-baseline gap-2">
              <h1 className="text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
                线性规划对偶理论实验室
              </h1>
              <span className="text-xs font-normal text-[#64748B] sm:text-sm">
                Linear Programming Duality Lab v2.4
              </span>
            </div>
            <p className="mt-0.5 text-[11px] uppercase tracking-widest text-[#94A3B8]">
              运筹建模与原-对偶精细化映射引擎 · TECHNICAL DATA GRID ARCHITECTURE
            </p>
          </div>

          {/* Right Action Tools & Technical Status Badges */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Core Engine Status */}
            <span className="flex items-center gap-1.5 rounded bg-[#0F172A] px-2.5 py-1 font-mono text-[11px] font-bold text-white shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              CORE ENGINE ACTIVE
            </span>

            {/* Duality Gap Status Badge */}
            <span className="flex items-center gap-1 rounded border border-[#0F172A] bg-white px-2.5 py-1 font-mono text-[11px] text-[#0F172A]">
              <span>GAP Δ:</span>
              <span className="font-bold text-emerald-600">
                {Math.abs(dualityGap) < 1e-4 ? '0.00 (闭合)' : dualityGap.toFixed(2)}
              </span>
            </span>

            {/* Case Switcher */}
            <div className="relative">
              <select
                id="case-select-dropdown"
                value={
                  CASE_STUDIES.find((c) => c.defaultProblem.name === currentProblem.name)?.id ||
                  'custom'
                }
                onChange={(e) => {
                  if (e.target.value !== 'custom') {
                    onLoadCase(e.target.value);
                  }
                }}
                className="h-7.5 rounded border border-[#CBD5E1] bg-white px-2 text-xs font-medium text-[#1E293B] shadow-2xs hover:border-[#94A3B8] focus:border-[#0F172A] focus:outline-none"
              >
                <option value="custom" disabled>
                  {currentProblem.name || '当前自定义模型'}
                </option>
                {CASE_STUDIES.map((c, i) => (
                  <option key={c.id} value={c.id}>
                    案例 {i + 1}: {c.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Reset Button */}
            <button
              id="reset-lab-btn"
              onClick={onResetToDefault}
              title="重置到标准案例"
              className="flex h-7.5 items-center gap-1 rounded border border-[#CBD5E1] bg-white px-2 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
            >
              <RefreshCw className="h-3 w-3" />
              <span className="hidden sm:inline">重置</span>
            </button>

            {/* AI Diagnostics Launcher */}
            <button
              id="ai-assistant-toggle-btn"
              onClick={() => setIsAiModalOpen(true)}
              className="flex h-7.5 items-center gap-1.5 rounded bg-[#0F172A] px-3 font-mono text-[11px] font-bold text-white shadow-xs hover:bg-[#1E293B] transition"
            >
              <Sparkles className="h-3 w-3 text-amber-300" />
              <span>AI DIAGNOSTICS</span>
            </button>
          </div>
        </div>

        {/* 9-Column Data Grid Navigation Slices */}
        <nav className="mt-2.5 grid grid-cols-3 gap-1 sm:grid-cols-9">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center p-2 text-center transition-colors rounded-t cursor-pointer ${
                  isActive
                    ? 'bg-white border-b-2 border-[#0F172A] shadow-xs'
                    : 'bg-white/50 border-b-2 border-transparent hover:bg-white'
                }`}
              >
                <div className="font-mono text-[10px] text-[#94A3B8]">{tab.num}</div>
                <div
                  className={`text-xs ${
                    isActive ? 'font-bold text-[#0F172A]' : 'font-medium text-[#475569] opacity-70'
                  }`}
                >
                  {tab.label}
                </div>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

