import React, { useState, useEffect, useMemo } from 'react';
import { LPProblem, DualProblem, SimplexTableau } from '../../types';
import { generateSimplexSteps } from '../../utils/simplexSolver';
import { MathView } from '../MathView';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Sparkles,
  Info,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';

interface TableauModuleProps {
  primal: LPProblem;
  dual: DualProblem;
}

export const TableauModule: React.FC<TableauModuleProps> = ({ primal, dual }) => {
  const steps = useMemo(() => generateSimplexSteps(primal), [primal]);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Keep index in bound when problem changes
  useEffect(() => {
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, [primal]);

  // Auto-play timer
  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev < steps.length - 1) {
            return prev + 1;
          } else {
            setIsPlaying(false);
            return prev;
          }
        });
      }, 1800);
    }
    return () => clearInterval(timer);
  }, [isPlaying, steps.length]);

  const currentStep = steps[currentStepIndex] || steps[0];

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setCurrentStepIndex(0);
    setIsPlaying(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Player Controls */}
      <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
              MODULE 03
            </span>
            <h2 className="text-base font-bold text-[#0F172A]">
              单纯形表与对偶单纯形双向演算引擎
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#64748B]">
            逐次迭代展示基变量替换、主元消元、检验数演化与对偶变量 $y^*$ 的高亮映射
          </p>
        </div>

        {/* Step Player Controls */}
        <div className="flex items-center space-x-1.5 font-mono text-xs">
          <button
            id="tableau-prev-btn"
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            className="flex h-7.5 items-center space-x-1 rounded border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] disabled:opacity-40"
          >
            <span>PREV</span>
          </button>

          <button
            id="tableau-play-btn"
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex h-7.5 items-center space-x-1.5 rounded bg-[#0F172A] px-3 text-xs font-bold text-white shadow-xs hover:bg-[#1E293B]"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3 w-3" />
                <span>PAUSE</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" />
                <span>AUTO PLAY</span>
              </>
            )}
          </button>

          <button
            id="tableau-next-btn"
            onClick={handleNext}
            disabled={currentStepIndex === steps.length - 1}
            className="flex h-7.5 items-center space-x-1 rounded border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] disabled:opacity-40"
          >
            <span>NEXT</span>
            <SkipForward className="h-3 w-3" />
          </button>

          <button
            id="tableau-reset-btn"
            onClick={handleReset}
            className="flex h-7.5 w-7.5 items-center justify-center rounded border border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F8FAFC]"
            title="重置到初始表"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Step Indicator Slices */}
      <div className="flex items-center space-x-1.5 overflow-x-auto rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-xs font-mono">
        <span className="text-[11px] font-bold text-[#475569] uppercase">ITERATIONS:</span>
        {steps.map((s, idx) => (
          <button
            key={idx}
            onClick={() => {
              setCurrentStepIndex(idx);
              setIsPlaying(false);
            }}
            className={`flex shrink-0 items-center space-x-1.5 rounded px-2.5 py-1 text-xs font-bold transition ${
              currentStepIndex === idx
                ? 'bg-[#0F172A] text-white shadow-xs'
                : 'bg-white border border-[#CBD5E1] text-[#475569] hover:bg-[#F1F5F9]'
            }`}
          >
            <span>STEP {idx}</span>
            {s.isOptimal && (
              <span className="rounded bg-emerald-500 px-1 text-[9px] text-white">
                OPT
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Main Simplex Tableau Table */}
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-col justify-between gap-2 border-b border-[#F1F5F9] pb-2 sm:flex-row sm:items-center">
          <div className="flex items-center space-x-2">
            <span className="font-mono text-xs font-bold text-[#475569] uppercase tracking-wider">
              SIMPLEX TABLEAU · ITERATION {currentStep.iteration}
            </span>
            {currentStep.isOptimal && (
              <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800 uppercase">
                ★ OPTIMAL REACHED
              </span>
            )}
            {currentStep.isUnbounded && (
              <span className="rounded bg-rose-100 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-800 uppercase">
                ▲ UNBOUNDED
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2 text-xs font-mono">
            <span className="text-[#64748B]">OBJECTIVE VALUE:</span>
            <span className="text-sm font-bold text-[#0F172A]">
              Z = {currentStep.objectiveValue.toFixed(2)}
            </span>
          </div>
        </div>

        {/* The Matrix Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center text-xs font-mono">
            <thead>
              <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]">
                <th className="border-r border-[#CBD5E1] p-2 text-[10px] font-bold uppercase">c_j</th>
                <th className="border-r border-[#CBD5E1] p-2 text-[10px] font-bold uppercase">c_B</th>
                <th className="border-r border-[#CBD5E1] p-2 text-[10px] font-bold uppercase">Basis x_B</th>
                <th className="border-r border-[#CBD5E1] p-2 text-[10px] font-bold uppercase">RHS (b)</th>
                {currentStep.varNames.map((name, j) => {
                  const isPivotCol = currentStep.pivotCol === j;
                  const isSlack = j >= primal.variables.length;
                  return (
                    <th
                      key={j}
                      className={`p-2 font-bold transition ${
                        isPivotCol
                          ? 'bg-[#FEF08A] text-[#713F12] ring-1 ring-[#CA8A04]'
                          : isSlack
                          ? 'bg-[#F1F5F9] text-[#334155]'
                          : 'text-[#0F172A]'
                      }`}
                    >
                      <div className="text-[10px] text-[#64748B]">{currentStep.c[j]}</div>
                      <MathView math={name} />
                    </th>
                  );
                })}
                <th className="border-l border-[#CBD5E1] p-2 text-[10px] font-bold uppercase text-[#475569]">
                  θ Ratio
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2E8F0]">
              {currentStep.matrix.map((row, i) => {
                const isPivotRow = currentStep.pivotRow === i;
                const thetaVal = currentStep.thetaRatios[i];

                return (
                  <tr
                    key={i}
                    className={`transition hover:bg-[#F8FAFC] ${
                      isPivotRow ? 'bg-[#FEF9C3]/70 font-semibold' : ''
                    }`}
                  >
                    <td className="border-r border-[#CBD5E1] p-2 text-[#64748B]">
                      {currentStep.c[currentStep.basis[i]]}
                    </td>
                    <td className="border-r border-[#CBD5E1] p-2 font-bold text-[#475569]">
                      {currentStep.cb[i]}
                    </td>
                    <td className="border-r border-[#CBD5E1] p-2 font-bold text-[#0F172A]">
                      <MathView math={currentStep.basisNames[i]} />
                    </td>
                    <td className="border-r border-[#CBD5E1] p-2 font-bold text-[#0F172A]">
                      {currentStep.rhs[i].toFixed(2)}
                    </td>

                    {row.map((cell, j) => {
                      const isPivot = isPivotRow && currentStep.pivotCol === j;
                      const isCol = currentStep.pivotCol === j;

                      return (
                        <td
                          key={j}
                          className={`p-2 transition ${
                            isPivot
                              ? 'bg-[#FACC15] font-bold text-[#0F172A] ring-1 ring-[#EAB308]'
                              : isCol
                              ? 'bg-[#FEF08A]/40 text-[#0F172A]'
                              : 'text-[#1E293B]'
                          }`}
                        >
                          {cell.toFixed(2)}
                        </td>
                      );
                    })}

                    <td className="border-l border-[#CBD5E1] p-2 font-semibold text-[#475569]">
                      {thetaVal !== null && thetaVal !== undefined
                        ? thetaVal.toFixed(2)
                        : '-'}
                    </td>
                  </tr>
                );
              })}

              {/* Reduced Cost (检验数) Row */}
              <tr className="border-t-2 border-[#94A3B8] bg-[#F8FAFC] font-bold text-[#0F172A]">
                <td colSpan={3} className="border-r border-[#CBD5E1] p-2 text-right text-[11px] uppercase tracking-wider text-[#475569]">
                  检验数 σ_j (Reduced Cost):
                </td>
                <td className="border-r border-[#CBD5E1] p-2 text-[#0F172A]">
                  {currentStep.objectiveValue.toFixed(2)}
                </td>
                {currentStep.reducedCosts.map((sigma, j) => {
                  const isPivotCol = currentStep.pivotCol === j;
                  const isPositive = sigma > 0;
                  return (
                    <td
                      key={j}
                      className={`p-2 transition ${
                        isPivotCol
                          ? 'bg-[#FEF08A] text-[#713F12] font-extrabold'
                          : isPositive
                          ? 'text-emerald-700 font-bold'
                          : 'text-[#475569]'
                      }`}
                    >
                      {sigma.toFixed(2)}
                    </td>
                  );
                })}
                <td className="border-l border-[#CBD5E1] p-2 text-[#94A3B8]">-</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Algorithmic Step Explanation */}
        <div className="mt-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
          <div className="flex items-start space-x-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F172A]" />
            <div className="text-xs text-[#334155]">
              <span className="font-bold text-[#0F172A]">演算推导说明: </span>
              {currentStep.explanation}
            </div>
          </div>
        </div>
      </div>

      {/* Synchronous Dual Variable y* Mapping Card */}
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between border-b border-[#F1F5F9] pb-2">
          <div className="flex items-center space-x-2">
            <span className="font-mono text-xs font-bold text-[#475569] uppercase tracking-wider">
              单纯形表对偶解提取 (READING DUAL MULTIPLIERS y*)
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#64748B]">
            y* = c_B^T B⁻¹
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 font-mono">
          {dual.variables.map((dv, idx) => {
            const yVal = currentStep.dualEstimates[idx] ?? 0;
            const slackColIdx = primal.variables.length + idx;
            const sigmaVal = currentStep.reducedCosts[slackColIdx] ?? 0;

            return (
              <div
                key={dv.id}
                className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0F172A]">
                    <MathView math={`y_{${idx + 1}}^*`} /> ({dv.sourceConstraintName})
                  </span>
                  <span className="text-sm font-bold text-[#0F172A]">
                    {yVal.toFixed(2)}
                  </span>
                </div>
                <div className="mt-1.5 text-[11px] text-[#64748B]">
                  松弛变量 <span className="font-bold text-[#0F172A]"><MathView math={`s_{${idx + 1}}`} /></span> 检验数相反数: <span className="font-bold">{(-sigmaVal).toFixed(2)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
