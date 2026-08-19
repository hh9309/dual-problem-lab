import React, { useState } from 'react';
import {
  LPProblem,
  DualProblem,
  ConstraintOperator,
  VariableBoundType,
} from '../../types';
import { MathView } from '../MathView';
import { getPrimalLatex, getDualLatex } from '../../utils/dualGenerator';
import {
  ArrowRightLeft,
  Plus,
  Trash2,
  HelpCircle,
  Sparkles,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { SOB_TABLE } from '../../data/theorems';

interface ModelingModuleProps {
  primal: LPProblem;
  dual: DualProblem;
  onUpdatePrimal: (updated: LPProblem) => void;
}

export const ModelingModule: React.FC<ModelingModuleProps> = ({
  primal,
  dual,
  onUpdatePrimal,
}) => {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'matrix' | 'latex' | 'sob'>('matrix');

  // Handle coefficient change
  const handleCoeffChange = (conIdx: number, varIdx: number, val: number) => {
    const updated = JSON.parse(JSON.stringify(primal)) as LPProblem;
    updated.constraints[conIdx].coefficients[varIdx] = val;
    onUpdatePrimal(updated);
  };

  const handleRhsChange = (conIdx: number, val: number) => {
    const updated = JSON.parse(JSON.stringify(primal)) as LPProblem;
    updated.constraints[conIdx].rhs = val;
    onUpdatePrimal(updated);
  };

  const handleCostChange = (varIdx: number, val: number) => {
    const updated = JSON.parse(JSON.stringify(primal)) as LPProblem;
    updated.variables[varIdx].cost = val;
    onUpdatePrimal(updated);
  };

  const handleOpChange = (conIdx: number, op: ConstraintOperator) => {
    const updated = JSON.parse(JSON.stringify(primal)) as LPProblem;
    updated.constraints[conIdx].operator = op;
    onUpdatePrimal(updated);
  };

  const handleBoundChange = (varIdx: number, bound: VariableBoundType) => {
    const updated = JSON.parse(JSON.stringify(primal)) as LPProblem;
    updated.variables[varIdx].bound = bound;
    onUpdatePrimal(updated);
  };

  const toggleOptimizationType = () => {
    const updated = JSON.parse(JSON.stringify(primal)) as LPProblem;
    updated.type = updated.type === 'max' ? 'min' : 'max';
    onUpdatePrimal(updated);
  };

  const addConstraint = () => {
    if (primal.constraints.length >= 6) return;
    const updated = JSON.parse(JSON.stringify(primal)) as LPProblem;
    const newIdx = updated.constraints.length + 1;
    updated.constraints.push({
      id: `c_${Date.now()}`,
      name: `新增约束 ${newIdx}`,
      coefficients: new Array(updated.variables.length).fill(1),
      operator: updated.type === 'max' ? '<=' : '>=',
      rhs: 10,
    });
    onUpdatePrimal(updated);
  };

  const removeConstraint = (idx: number) => {
    if (primal.constraints.length <= 1) return;
    const updated = JSON.parse(JSON.stringify(primal)) as LPProblem;
    updated.constraints.splice(idx, 1);
    onUpdatePrimal(updated);
  };

  const addVariable = () => {
    if (primal.variables.length >= 4) return;
    const updated = JSON.parse(JSON.stringify(primal)) as LPProblem;
    const newIdx = updated.variables.length + 1;
    updated.variables.push({
      id: `x_${Date.now()}`,
      name: `x_{${newIdx}}`,
      bound: 'non-negative',
      cost: 2,
    });
    updated.constraints.forEach((c) => {
      c.coefficients.push(1);
    });
    onUpdatePrimal(updated);
  };

  const removeVariable = (idx: number) => {
    if (primal.variables.length <= 2) return;
    const updated = JSON.parse(JSON.stringify(primal)) as LPProblem;
    updated.variables.splice(idx, 1);
    updated.constraints.forEach((c) => {
      c.coefficients.splice(idx, 1);
    });
    onUpdatePrimal(updated);
  };

  const primalLatex = getPrimalLatex(primal);
  const dualLatex = getDualLatex(dual);

  return (
    <div className="space-y-6">
      {/* Top Banner & Mode Slices */}
      <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
              MODULE 01
            </span>
            <h2 className="text-base font-bold text-[#0F172A]">
              运筹建模与原-对偶精细化映射引擎
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#64748B]">
            形式化定义原问题 $\max c^T x, Ax \le b, x \ge 0$ 与对偶问题 $\min b^T y, A^T y \ge c, y \ge 0$ 的双向代数转换
          </p>
        </div>

        {/* View Slices */}
        <div className="flex items-center space-x-1 rounded bg-[#F1F5F9] p-1 text-xs font-medium text-[#475569]">
          <button
            id="subtab-matrix-btn"
            onClick={() => setActiveSubTab('matrix')}
            className={`rounded px-3 py-1.5 transition ${
              activeSubTab === 'matrix' ? 'bg-white font-bold text-[#0F172A] shadow-xs' : 'hover:text-[#0F172A]'
            }`}
          >
            矩阵参数交互编辑
          </button>
          <button
            id="subtab-latex-btn"
            onClick={() => setActiveSubTab('latex')}
            className={`rounded px-3 py-1.5 transition ${
              activeSubTab === 'latex' ? 'bg-white font-bold text-[#0F172A] shadow-xs' : 'hover:text-[#0F172A]'
            }`}
          >
            严格 LaTeX 形式
          </button>
          <button
            id="subtab-sob-btn"
            onClick={() => setActiveSubTab('sob')}
            className={`rounded px-3 py-1.5 transition ${
              activeSubTab === 'sob' ? 'bg-white font-bold text-[#0F172A] shadow-xs' : 'hover:text-[#0F172A]'
            }`}
          >
            SOB 映射对照表
          </button>
        </div>
      </div>

      {/* Main Split Matrix View */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Left Side: Primal Problem (原问题) */}
        <div className="flex flex-col rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between border-b border-[#F1F5F9] pb-2.5">
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xs font-bold text-[#475569] uppercase tracking-wider">
                原问题 PRIMAL (P)
              </span>
              <span className="rounded bg-green-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-green-700 uppercase">
                {primal.type === 'max' ? 'MAXIMIZE' : 'MINIMIZE'}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                id="toggle-opt-type-btn"
                onClick={toggleOptimizationType}
                className="flex items-center space-x-1 rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-1 text-xs font-medium text-[#1E293B] hover:bg-white"
              >
                <ArrowRightLeft className="h-3 w-3" />
                <span>切为 {primal.type === 'max' ? 'min' : 'max'}</span>
              </button>
            </div>
          </div>

          {/* Primal Objective Function Editor */}
          <div className="mb-3 rounded border border-[#EDF2F7] bg-[#F8FAFC] p-3 font-mono text-[13px]">
            <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#64748B]">
              <span className="text-[10px] uppercase font-bold text-[#475569] tracking-wider">目标函数系数向量 (c^T):</span>
              <button
                id="add-var-btn"
                onClick={addVariable}
                disabled={primal.variables.length >= 4}
                className="flex items-center space-x-0.5 rounded border border-[#CBD5E1] bg-white px-2 py-0.5 text-[11px] text-[#0F172A] hover:bg-[#F1F5F9] disabled:opacity-40"
              >
                <Plus className="h-3 w-3" />
                <span>加变量</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[#0F172A]">
                {primal.type === 'max' ? 'max' : 'min'} Z =
              </span>
              {primal.variables.map((v, j) => (
                <div
                  key={v.id}
                  onMouseEnter={() => setHoveredCol(j)}
                  onMouseLeave={() => setHoveredCol(null)}
                  className={`flex items-center space-x-1 rounded border px-2 py-1 transition ${
                    hoveredCol === j
                      ? 'border-[#0F172A] bg-white ring-1 ring-[#0F172A]'
                      : 'border-[#CBD5E1] bg-white'
                  }`}
                >
                  <input
                    type="number"
                    value={v.cost}
                    onChange={(e) => handleCostChange(j, parseFloat(e.target.value) || 0)}
                    className="w-12 text-center font-bold text-[#0F172A] outline-none"
                  />
                  <span className="text-[#64748B]">
                    <MathView math={`x_{${j + 1}}`} />
                  </span>
                  {j < primal.variables.length - 1 && <span className="text-[#94A3B8]">+</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Primal Constraints Matrix Table */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
              <span className="text-[10px] uppercase font-bold text-[#475569] tracking-wider">约束条件矩阵 (Ax ≤ b) 与 RHS:</span>
              <button
                id="add-con-btn"
                onClick={addConstraint}
                disabled={primal.constraints.length >= 6}
                className="flex items-center space-x-0.5 rounded border border-[#CBD5E1] bg-white px-2 py-0.5 text-[11px] text-[#0F172A] hover:bg-[#F1F5F9] disabled:opacity-40"
              >
                <Plus className="h-3 w-3" />
                <span>加约束</span>
              </button>
            </div>

            <div className="space-y-2 overflow-x-auto">
              {primal.constraints.map((con, i) => (
                <div
                  key={con.id}
                  onMouseEnter={() => setHoveredRow(i)}
                  onMouseLeave={() => setHoveredRow(null)}
                  className={`flex items-center justify-between gap-2 rounded border p-2 font-mono text-xs transition ${
                    hoveredRow === i
                      ? 'border-[#0F172A] bg-white ring-1 ring-[#0F172A]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC]'
                  }`}
                >
                  <span className="w-16 truncate font-sans text-xs font-semibold text-[#64748B]">
                    {con.name || `约束 ${i + 1}`}
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {con.coefficients.map((coeff, j) => (
                      <div key={j} className="flex items-center space-x-0.5">
                        <input
                          type="number"
                          value={coeff}
                          onChange={(e) =>
                            handleCoeffChange(i, j, parseFloat(e.target.value) || 0)
                          }
                          className="w-11 rounded border border-[#CBD5E1] bg-white px-1 py-0.5 text-center text-xs font-semibold text-[#0F172A]"
                        />
                        <span className="text-[#64748B]">
                          <MathView math={`x_{${j + 1}}`} />
                        </span>
                        {j < con.coefficients.length - 1 && (
                          <span className="text-[#94A3B8]">+</span>
                        )}
                      </div>
                    ))}

                    <select
                      value={con.operator}
                      onChange={(e) =>
                        handleOpChange(i, e.target.value as ConstraintOperator)
                      }
                      className="rounded border border-[#CBD5E1] bg-white px-1.5 py-0.5 text-xs font-bold text-[#0F172A]"
                    >
                      <option value="<=">≤</option>
                      <option value=">=">≥</option>
                      <option value="=">=</option>
                    </select>

                    <input
                      type="number"
                      value={con.rhs}
                      onChange={(e) => handleRhsChange(i, parseFloat(e.target.value) || 0)}
                      className="w-14 rounded border border-[#0F172A] bg-white px-1.5 py-0.5 text-center text-xs font-bold text-[#0F172A]"
                    />
                  </div>

                  <button
                    onClick={() => removeConstraint(i)}
                    disabled={primal.constraints.length <= 1}
                    className="text-[#94A3B8] hover:text-rose-600 disabled:opacity-20"
                    title="删除该行约束"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Primal Variable Bounds */}
          <div className="mt-3 rounded border border-[#EDF2F7] bg-[#F8FAFC] p-2 text-xs">
            <span className="text-[10px] uppercase font-bold text-[#475569] tracking-wider">决策变量取值域限定:</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {primal.variables.map((v, j) => (
                <div
                  key={v.id}
                  className="flex items-center space-x-1.5 rounded border border-[#E2E8F0] bg-white px-2 py-1 font-mono"
                >
                  <span className="font-medium text-[#0F172A]">
                    <MathView math={`x_{${j + 1}}`} />
                  </span>
                  <select
                    value={v.bound}
                    onChange={(e) => handleBoundChange(j, e.target.value as VariableBoundType)}
                    className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-1 py-0.5 text-[11px] text-[#475569]"
                  >
                    <option value="non-negative">≥ 0 (非负)</option>
                    <option value="non-positive">≤ 0 (非正)</option>
                    <option value="free">自由 (free)</option>
                  </select>
                  {primal.variables.length > 2 && (
                    <button
                      onClick={() => removeVariable(j)}
                      className="text-[#94A3B8] hover:text-rose-500"
                      title="删除变量"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Dual Problem (对偶问题) */}
        <div className="flex flex-col rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between border-b border-[#F1F5F9] pb-2.5">
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xs font-bold text-[#475569] uppercase tracking-wider">
                对偶问题 DUAL (D)
              </span>
              <span className="rounded bg-blue-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-blue-700 uppercase">
                {dual.type === 'max' ? 'MAXIMIZE' : 'MINIMIZE'}
              </span>
            </div>
            <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-mono text-[10px] font-medium text-[#64748B]">
              AUTO TRANSPOSED A^T
            </span>
          </div>

          {/* Dual Objective */}
          <div className="mb-3 rounded border border-[#EDF2F7] bg-[#F8FAFC] p-3 font-mono text-[13px]">
            <div className="mb-2 text-[10px] uppercase font-bold text-[#475569] tracking-wider">
              对偶目标函数系数 (来自原问题右端项 b):
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-[#0F172A]">
                {dual.type === 'max' ? 'max' : 'min'} W =
              </span>
              {dual.variables.map((v, i) => (
                <div
                  key={v.id}
                  className={`flex items-center space-x-1 rounded border px-2 py-1 transition ${
                    hoveredRow === i
                      ? 'border-[#0F172A] bg-white ring-1 ring-[#0F172A] font-bold'
                      : 'border-[#CBD5E1] bg-white'
                  }`}
                >
                  <span className="font-bold text-[#0F172A]">{v.cost}</span>
                  <span className="text-[#64748B]">
                    <MathView math={`y_{${i + 1}}`} />
                  </span>
                  {i < dual.variables.length - 1 && <span className="text-[#94A3B8]">+</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Dual Constraints Matrix */}
          <div className="space-y-2">
            <div className="text-[10px] uppercase font-bold text-[#475569] tracking-wider">
              对偶约束条件 (来自矩阵转置 A^T 及原成本向量 c):
            </div>

            <div className="space-y-2 overflow-x-auto">
              {dual.constraints.map((dCon, j) => (
                <div
                  key={dCon.id}
                  className={`flex items-center justify-between gap-2 rounded border p-2 font-mono text-xs transition ${
                    hoveredCol === j
                      ? 'border-[#0F172A] bg-white ring-1 ring-[#0F172A]'
                      : 'border-[#E2E8F0] bg-[#F8FAFC]'
                  }`}
                >
                  <span className="w-16 truncate font-sans text-xs font-semibold text-[#64748B]">
                    对偶约束 {j + 1}
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {dCon.coefficients.map((coeff, i) => (
                      <div
                        key={i}
                        className={`flex items-center space-x-0.5 rounded px-1 ${
                          hoveredRow === i ? 'bg-[#E2E8F0] font-bold' : ''
                        }`}
                      >
                        <span className="font-semibold text-[#0F172A]">{coeff}</span>
                        <span className="text-[#64748B]">
                          <MathView math={`y_{${i + 1}}`} />
                        </span>
                        {i < dCon.coefficients.length - 1 && (
                          <span className="text-[#94A3B8]">+</span>
                        )}
                      </div>
                    ))}

                    <span className="rounded bg-[#E2E8F0] px-1.5 py-0.5 text-xs font-bold text-[#0F172A]">
                      {dCon.operator === '<=' ? '≤' : dCon.operator === '>=' ? '≥' : '='}
                    </span>

                    <span className="rounded border border-[#0F172A] bg-white px-2 py-0.5 text-xs font-bold text-[#0F172A]">
                      {dCon.rhs}
                    </span>
                  </div>

                  <span className="text-[11px] text-[#94A3B8]">
                    ➔ 对应原 <MathView math={`x_{${j + 1}}`} />
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Dual Variable Bounds */}
          <div className="mt-3 rounded border border-[#EDF2F7] bg-[#F8FAFC] p-2 text-xs">
            <span className="text-[10px] uppercase font-bold text-[#475569] tracking-wider">对偶变量符号规则 (根据原约束符号):</span>
            <div className="mt-1.5 flex flex-wrap gap-2 font-mono">
              {dual.variables.map((v, i) => (
                <div
                  key={v.id}
                  className={`flex items-center space-x-1 rounded border px-2 py-1 ${
                    hoveredRow === i ? 'border-[#0F172A] bg-white font-bold' : 'border-[#E2E8F0] bg-white'
                  }`}
                >
                  <span className="font-medium text-[#0F172A]">
                    <MathView math={`y_{${i + 1}}`} />
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    {v.bound === 'non-negative'
                      ? '≥ 0 (标准)'
                      : v.bound === 'non-positive'
                      ? '≤ 0 (反向)'
                      : '自由 (free)'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sliced Bottom Panel: LaTeX Formulations or SOB Table */}
      {activeSubTab === 'latex' && (
        <div className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs md:grid-cols-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700">
              原问题 LaTeX 数学公式
            </h4>
            <div className="mt-2 rounded-xl bg-slate-900 p-4 text-emerald-300">
              <MathView math={primalLatex} block />
            </div>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700">
              对偶问题 LaTeX 数学公式
            </h4>
            <div className="mt-2 rounded-xl bg-slate-900 p-4 text-amber-300">
              <MathView math={dualLatex} block />
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'sob' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center space-x-2">
            <Info className="h-4 w-4 text-indigo-600" />
            <h4 className="text-sm font-bold text-slate-900">
              SOB (Sensible, Odd, Bizarre) 对应法则速查表
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="p-2.5 font-semibold">原问题 (max 模式)</th>
                  <th className="p-2.5 font-semibold">对偶问题 (min 模式)</th>
                  <th className="p-2.5 font-semibold">法则类别</th>
                  <th className="p-2.5 font-semibold">运筹学直觉</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SOB_TABLE.map((row, idx) => (
                  <tr key={idx} className="hover:bg-indigo-50/40">
                    <td className="p-2.5 font-medium text-slate-800">{row.primalMax}</td>
                    <td className="p-2.5 font-medium text-amber-800">{row.dualMin}</td>
                    <td className="p-2.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700">
                        {row.type}
                      </span>
                    </td>
                    <td className="p-2.5 text-slate-500">
                      {idx === 0
                        ? '资源有上限，其影子价格天然为正（每增加资源增加收益）。'
                        : idx === 1
                        ? '必须达到的最低下限，过度放宽将增加成本。'
                        : idx === 2
                        ? '强制等式没有松弛空间，其影子价格正负皆有可能。'
                        : '对应无套利条件约束。'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
