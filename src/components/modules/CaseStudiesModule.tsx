import React, { useState } from 'react';
import { CASE_STUDIES } from '../../data/caseStudies';
import { CaseStudy } from '../../types';
import { MathView } from '../MathView';
import {
  Factory,
  Utensils,
  Truck,
  Network,
  Swords,
  Coins,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface CaseStudiesModuleProps {
  onLoadCase: (caseId: string) => void;
  activeCaseId: string;
}

export const CaseStudiesModule: React.FC<CaseStudiesModuleProps> = ({
  onLoadCase,
  activeCaseId,
}) => {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    activeCaseId || CASE_STUDIES[0].id
  );

  const activeCase =
    CASE_STUDIES.find((c) => c.id === selectedCaseId) || CASE_STUDIES[0];

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Factory':
        return <Factory className="h-5 w-5 text-blue-600" />;
      case 'Utensils':
        return <Utensils className="h-5 w-5 text-emerald-600" />;
      case 'Truck':
        return <Truck className="h-5 w-5 text-amber-600" />;
      case 'Network':
        return <Network className="h-5 w-5 text-purple-600" />;
      case 'Swords':
        return <Swords className="h-5 w-5 text-rose-600" />;
      case 'Coins':
        return <Coins className="h-5 w-5 text-yellow-600" />;
      default:
        return <BookOpen className="h-5 w-5 text-indigo-600" />;
    }
  };

  const handleLoadAndExplore = (id: string) => {
    onLoadCase(id);
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.85 },
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
              MODULE 05
            </span>
            <h2 className="text-base font-bold text-[#0F172A]">
              六大经典应用案例库 (Classic Case Studies)
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#64748B]">
            涵盖工业排产、营养膳食、现代物流、网络拓扑、博弈对抗与量化资本跨期对偶
          </p>
        </div>

        <span className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1 font-mono text-xs font-bold text-[#0F172A] uppercase">
          PRESET BENCHMARKS
        </span>
      </div>

      {/* Case Studies Grid Slices */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CASE_STUDIES.map((c, idx) => {
          const isSelected = selectedCaseId === c.id;
          return (
            <div
              key={c.id}
              onClick={() => setSelectedCaseId(c.id)}
              className={`cursor-pointer rounded-lg border p-3.5 transition ${
                isSelected
                  ? 'border-[#0F172A] bg-[#F8FAFC] shadow-xs ring-1 ring-[#0F172A]'
                  : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded border border-[#E2E8F0] bg-white">
                    {getIcon(c.icon)}
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                      {c.category}
                    </span>
                    <h3 className="text-xs font-bold text-[#0F172A]">
                      CASE {idx + 1}: {c.title}
                    </h3>
                  </div>
                </div>
              </div>

              <p className="mt-2 line-clamp-2 text-xs text-[#475569]">
                {c.summary}
              </p>

              <div className="mt-3 flex items-center justify-between border-t border-[#F1F5F9] pt-2 text-xs font-mono">
                <span className="text-[11px] text-[#64748B]">
                  {c.defaultProblem.type === 'max' ? 'MAX GOAL' : 'MIN GOAL'}
                </span>
                <span className="font-bold text-[#0F172A] hover:underline">
                  EXPLORE ➔
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Case Deep Dive Panel */}
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-[#F1F5F9] pb-3 md:flex-row md:items-center">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded border border-[#E2E8F0] bg-[#F8FAFC]">
              {getIcon(activeCase.icon)}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
                  {activeCase.category}
                </span>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  {activeCase.title}
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-[#64748B]">{activeCase.summary}</p>
            </div>
          </div>

          <button
            id="load-case-btn"
            onClick={() => handleLoadAndExplore(activeCase.id)}
            className="flex items-center space-x-2 rounded bg-[#0F172A] px-3.5 py-2 font-mono text-xs font-bold text-white shadow-xs transition hover:bg-[#1E293B]"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>LOAD INTO BENCHMARK ENGINES</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {/* Narrative & Story Context */}
        <div className="mt-4 rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <h4 className="font-mono text-xs font-bold text-[#475569] uppercase tracking-wider">
            业务背景与现实对偶故事:
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-[#334155]">
            {activeCase.storyContext}
          </p>
        </div>

        {/* Dual Roles Comparison */}
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Primal Perspective */}
          <div className="rounded border border-[#E2E8F0] bg-white p-3.5">
            <div className="flex items-center space-x-2 font-mono text-xs font-bold text-[#0F172A]">
              <span className="rounded bg-[#0F172A] px-1.5 py-0.5 text-[10px] text-white">
                P
              </span>
              <span>原问题视角: {activeCase.primalScenario.actor}</span>
            </div>
            <div className="mt-1.5 text-xs font-mono font-medium text-[#475569]">
              目标: {activeCase.primalScenario.goal}
            </div>

            <div className="mt-2.5 space-y-1 text-xs text-[#334155]">
              <span className="font-mono font-bold text-[#0F172A]">决策变量与资源约束:</span>
              <ul className="list-disc space-y-0.5 pl-4 text-[#64748B]">
                {activeCase.primalScenario.decisionVariables.map((dv, i) => (
                  <li key={i}>{dv}</li>
                ))}
                {activeCase.primalScenario.resources.map((res, i) => (
                  <li key={i}>{res}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Dual Perspective */}
          <div className="rounded border border-[#E2E8F0] bg-white p-3.5">
            <div className="flex items-center space-x-2 font-mono text-xs font-bold text-[#0F172A]">
              <span className="rounded bg-amber-600 px-1.5 py-0.5 text-[10px] text-white">
                D
              </span>
              <span>对偶问题视角: {activeCase.dualScenario.actor}</span>
            </div>
            <div className="mt-1.5 text-xs font-mono font-medium text-[#475569]">
              目标: {activeCase.dualScenario.goal}
            </div>

            <div className="mt-2.5 space-y-1.5 text-xs text-[#334155]">
              <div>
                <span className="font-mono font-bold text-[#0F172A]">影子价格涵义: </span>
                <span className="text-[#64748B]">{activeCase.dualScenario.shadowPricesMeaning}</span>
              </div>
              <div>
                <span className="font-mono font-bold text-[#0F172A]">套利平衡条件: </span>
                <span className="text-[#64748B]">
                  {activeCase.dualScenario.arbitrageInterpretation}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Key Takeaways */}
        <div className="mt-4 rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <h4 className="font-mono text-xs font-bold text-[#0F172A] uppercase tracking-wider">
            核心运筹学与对偶理论启示 (KEY THEORETICAL INSIGHTS):
          </h4>
          <div className="mt-1.5 space-y-1 text-xs text-[#334155]">
            {activeCase.keyInsights.map((insight, i) => (
              <div key={i} className="flex items-start space-x-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F172A]" />
                <span>{insight}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
