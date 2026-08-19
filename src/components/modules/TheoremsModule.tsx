import React, { useState } from 'react';
import { THEOREM_CARDS, SOB_TABLE } from '../../data/theorems';
import { TheoremProof } from '../../types';
import { MathView } from '../MathView';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Award,
  Sparkles,
  Layers,
  HelpCircle,
  Lightbulb,
  ArrowRight,
} from 'lucide-react';

export const TheoremsModule: React.FC = () => {
  const [selectedTheoremId, setSelectedTheoremId] = useState<string>(THEOREM_CARDS[0].id);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  const activeTheorem =
    THEOREM_CARDS.find((t) => t.id === selectedTheoremId) || THEOREM_CARDS[0];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
              MODULE 08
            </span>
            <h2 className="text-base font-bold text-[#0F172A]">
              对偶理论图谱与四大基础定理证明卡片
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#64748B]">
            严密推导弱对偶、强对偶、互补松弛与影子价格可微性定理，解构拉格朗日乘子统一性
          </p>
        </div>

        <span className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1 font-mono text-xs font-bold text-[#0F172A] uppercase">
          THEOREMS REFERENCE
        </span>
      </div>

      {/* Theorem Selection Slices */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {THEOREM_CARDS.map((t, idx) => {
          const isSelected = selectedTheoremId === t.id;
          return (
            <button
              key={t.id}
              onClick={() => {
                setSelectedTheoremId(t.id);
                setExpandedStep(null);
              }}
              className={`rounded-lg border p-3.5 text-left transition ${
                isSelected
                  ? 'border-[#0F172A] bg-[#F8FAFC] shadow-xs ring-1 ring-[#0F172A]'
                  : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="rounded bg-[#0F172A] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                  THEOREM 0{idx + 1}
                </span>
                {isSelected && <Award className="h-3.5 w-3.5 text-[#0F172A]" />}
              </div>
              <h3 className="mt-2 text-xs font-bold text-[#0F172A] line-clamp-1">
                {t.title}
              </h3>
              <p className="mt-1 text-[11px] text-[#64748B] line-clamp-2">
                {t.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Theorem Deep Proof Card */}
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
        {/* Header */}
        <div className="border-b border-[#F1F5F9] pb-3">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
            {activeTheorem.subtitle}
          </span>
          <h3 className="mt-0.5 text-base font-bold text-[#0F172A]">
            {activeTheorem.title}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#334155]">
            <span className="font-mono font-bold text-[#0F172A]">【定理陈述】: </span>
            {activeTheorem.statement}
          </p>

          {/* Master Formula in KaTeX */}
          <div className="mt-3 rounded border border-[#0F172A] bg-[#0F172A] p-3 text-center text-white shadow-xs">
            <MathView math={activeTheorem.formula} block />
          </div>
        </div>

        {/* Step-by-Step Proof Flow */}
        <div className="mt-4 space-y-3">
          <h4 className="flex items-center space-x-2 font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A]">
            <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
            <span>严密代数推导过程 (STEP-BY-STEP PROOF):</span>
          </h4>

          <div className="space-y-2.5">
            {activeTheorem.steps.map((step) => {
              return (
                <div
                  key={step.stepNumber}
                  className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded bg-[#0F172A] font-mono text-[10px] font-bold text-white">
                        {step.stepNumber}
                      </span>
                      <span className="text-xs font-bold text-[#0F172A]">
                        {step.heading}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 rounded border border-[#E2E8F0] bg-white p-2.5 font-mono text-xs text-[#0F172A]">
                    <MathView math={step.math} block />
                  </div>

                  <p className="mt-1.5 text-xs text-[#475569]">
                    {step.explanation}
                  </p>

                  <div className="mt-1.5 flex items-center space-x-1.5 font-mono text-[11px] font-semibold text-[#0F172A]">
                    <Sparkles className="h-3 w-3 text-amber-500" />
                    <span>推导要点: {step.insight}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Corollaries & Economic Intuition Grid */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Corollaries */}
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A]">
              主要推论与运筹判定法则 (COROLLARIES):
            </h4>
            <ul className="mt-2 space-y-1.5 text-xs text-[#334155]">
              {activeTheorem.corollaries.map((cor, i) => (
                <li key={i} className="flex items-start space-x-2">
                  <span className="font-bold text-[#0F172A]">●</span>
                  <span>{cor}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Economic Intuition */}
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A]">
              经济学直觉与机会成本涵义 (ECONOMIC INTUITION):
            </h4>
            <p className="mt-2 text-xs leading-relaxed text-[#334155]">
              {activeTheorem.economicIntuition}
            </p>
          </div>
        </div>
      </div>

      {/* Lagrangian Duality Unified Spectrum */}
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
        <h3 className="mb-1 text-xs font-bold font-mono uppercase tracking-wider text-[#0F172A]">
          运筹学全谱系：从线性规划对偶到拉格朗日乘子法 (LAGRANGIAN DUALITY SPECTRUM)
        </h3>
        <p className="mb-3 text-xs text-[#64748B]">
          线性规划对偶理论是连续非线性规划拉格朗日对偶 (Lagrangian Duality) 与 KKT 鞍点定理在仿射函数下的精确退化特例：
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
            <span className="font-mono font-bold text-[#0F172A]">01. 拉格朗日函数定义</span>
            <div className="my-2 rounded border border-[#E2E8F0] bg-white p-2 text-center text-[#0F172A]">
              <MathView math="L(x, y) = c^T x + y^T (b - A x)" />
            </div>
            <p className="text-[#64748B]">
              将约束 Ax ≤ b 乘上对偶乘子 y ≥ 0 罚入目标函数。
            </p>
          </div>

          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
            <span className="font-mono font-bold text-[#0F172A]">02. 极大化极小极值对偶</span>
            <div className="my-2 rounded border border-[#E2E8F0] bg-white p-2 text-center text-[#0F172A]">
              <MathView math="\max_x \min_{y \ge 0} L(x, y) \le \min_{y \ge 0} \max_x L(x, y)" />
            </div>
            <p className="text-[#64748B]">
              极小化极大与极大化极小的天然不等性构成了弱对偶定理。
            </p>
          </div>

          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
            <span className="font-mono font-bold text-[#0F172A]">03. KKT 一阶鞍点条件</span>
            <div className="my-2 rounded border border-[#E2E8F0] bg-white p-2 text-center text-[#0F172A]">
              <MathView math="\nabla_x L = c - A^T y = 0 \implies A^T y \ge c" />
            </div>
            <p className="text-[#64748B]">
              鞍点一阶偏导为零严格导出了对偶问题的可行域与互补松弛性！
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
