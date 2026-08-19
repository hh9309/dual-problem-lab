import React, { useState, useMemo } from 'react';
import { LPProblem, DualProblem } from '../../types';
import { calculateSensitivityReport } from '../../utils/simplexSolver';
import {
  calculateParametricCurve,
  calculateMultivariateTolerance,
} from '../../utils/parametricSolver';
import { MathView } from '../MathView';
import {
  TrendingUp,
  Sliders,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Info,
  Layers,
  Activity,
  Target,
  Maximize2,
  Compass,
  Zap,
  Scale,
  Coins,
  BookOpen,
  Calculator,
  ArrowRight,
} from 'lucide-react';

interface SensitivityModuleProps {
  primal: LPProblem;
  dual: DualProblem;
  onUpdatePrimal: (updated: LPProblem) => void;
}

export const SensitivityModule: React.FC<SensitivityModuleProps> = ({
  primal,
  dual,
  onUpdatePrimal,
}) => {
  // Mode selection: 1. Classic Sensitivity & 100% Rule, 2. Parametric Programming Curves z(t), 3. Multivariate Tolerance Polygon
  const [activeTab, setActiveTab] = useState<'classic' | 'parametric' | 'multivariate'>('classic');

  // State for Classic Mode
  const report = useMemo(() => calculateSensitivityReport(primal), [primal]);
  const [selectedConstraintIdx, setSelectedConstraintIdx] = useState<number>(0);

  // State for Parametric Curve Mode
  const [paramType, setParamType] = useState<'rhs' | 'cost'>('rhs');
  const [paramTargetIdx, setParamTargetIdx] = useState<number>(0);
  const [paramTVal, setParamTVal] = useState<number>(0);

  // State for Multivariate Tolerance Mode
  const [multiCon1, setMultiCon1] = useState<number>(0);
  const [multiCon2, setMultiCon2] = useState<number>(1 % Math.max(1, primal.constraints.length));
  const [deltaB1, setDeltaB1] = useState<number>(0);
  const [deltaB2, setDeltaB2] = useState<number>(0);

  // Computed results for Parametric Curve
  const parametricResult = useMemo(() => {
    return calculateParametricCurve(primal, paramType, paramTargetIdx, 40);
  }, [primal, paramType, paramTargetIdx]);

  // Computed results for Multivariate Tolerance Polygon
  const multiResult = useMemo(() => {
    return calculateMultivariateTolerance(primal, multiCon1, multiCon2);
  }, [primal, multiCon1, multiCon2]);

  // Check if current (deltaB1, deltaB2) is inside the tolerance polygon
  const isInsideTolerancePolygon = useMemo(() => {
    for (const ineq of multiResult.inequalities) {
      if (ineq.constant + ineq.coeff1 * deltaB1 + ineq.coeff2 * deltaB2 < -1e-3) {
        return false;
      }
    }
    return true;
  }, [multiResult, deltaB1, deltaB2]);

  const predictedDeltaZ = useMemo(() => {
    return multiResult.shadowPrice1 * deltaB1 + multiResult.shadowPrice2 * deltaB2;
  }, [multiResult, deltaB1, deltaB2]);

  // Live reduced costs for all primal decision variables
  const variableReducedCosts = useMemo(() => {
    const shadowPrices = primal.constraints.map((_, i) => report.shadowPrices[i]?.shadowPrice || 0);
    return primal.variables.map((v, j) => {
      const directRevenue = v.cost;
      const shadowCost = primal.constraints.reduce((sum, con, i) => {
        const a_ij = con.coefficients[j] || 0;
        return sum + a_ij * (shadowPrices[i] || 0);
      }, 0);
      const reducedCost = Number((directRevenue - shadowCost).toFixed(3));
      const isBasic = Math.abs(reducedCost) < 1e-3;
      const isUnprofitable = reducedCost < -1e-3;

      return {
        index: j + 1,
        name: v.name || `x_{${j + 1}}`,
        directRevenue,
        shadowCost: Number(shadowCost.toFixed(3)),
        reducedCost,
        isBasic,
        isUnprofitable,
        statusLabel: isBasic ? '基变量 (在产)' : isUnprofitable ? '非基变量 (未投产)' : '待优化进基',
        formulaStr: `\\sigma_{${j + 1}} = c_{${j + 1}} - \\sum_{i} a_{i${j + 1}} y_i^* = ${directRevenue} - ${shadowCost.toFixed(2)} = ${reducedCost.toFixed(2)}`,
        decisionAdvice: isBasic
          ? '产品直接边际收益恰等于占用资源的影子机会成本 (σ_j = 0)，边际利润已完全结清。'
          : `若强行排产 1 单位该产品，企业将净亏损 ${Math.abs(reducedCost).toFixed(2)} 元 (消耗紧缺资源的机会成本高于售价)。`,
      };
    });
  }, [primal, report]);

  // Slider handlers for primal problem modification
  const handleRhsSlider = (idx: number, newVal: number) => {
    const updated = JSON.parse(JSON.stringify(primal)) as LPProblem;
    updated.constraints[idx].rhs = newVal;
    onUpdatePrimal(updated);
  };

  const handleCostSlider = (idx: number, newVal: number) => {
    const updated = JSON.parse(JSON.stringify(primal)) as LPProblem;
    updated.variables[idx].cost = newVal;
    onUpdatePrimal(updated);
  };

  const activeConstraint = primal.constraints[selectedConstraintIdx] || primal.constraints[0];
  const activeShadowPrice = report.shadowPrices[selectedConstraintIdx] || report.shadowPrices[0];

  return (
    <div className="space-y-4 font-sans">
      {/* Top Banner with 3-Mode Switcher */}
      <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
              MODULE 04
            </span>
            <h2 className="text-base font-bold text-[#0F172A]">
              影子价格、参数规划与多维容许区域实验室
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#64748B]">
            支持单参数影子价格微调、分段线性目标函数曲线 $z(t)$ 临界跃迁与 $(\Delta b_1, \Delta b_2)$ 二维容许凸多边形
          </p>
        </div>

        {/* Mode Navigation Buttons */}
        <div className="flex items-center space-x-1.5 font-mono text-xs">
          <button
            onClick={() => setActiveTab('classic')}
            className={`flex items-center space-x-1.5 rounded px-3 py-1.5 transition ${
              activeTab === 'classic'
                ? 'bg-[#0F172A] text-white font-bold shadow-xs'
                : 'bg-[#F8FAFC] border border-[#CBD5E1] text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>单参数 & 100% 规则</span>
          </button>

          <button
            id="tab-parametric-curve"
            onClick={() => setActiveTab('parametric')}
            className={`flex items-center space-x-1.5 rounded px-3 py-1.5 transition ${
              activeTab === 'parametric'
                ? 'bg-[#0F172A] text-white font-bold shadow-xs'
                : 'bg-[#F8FAFC] border border-[#CBD5E1] text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5 text-blue-400" />
            <span>参数规划连续曲线 z(t)</span>
          </button>

          <button
            id="tab-multivariate-polygon"
            onClick={() => setActiveTab('multivariate')}
            className={`flex items-center space-x-1.5 rounded px-3 py-1.5 transition ${
              activeTab === 'multivariate'
                ? 'bg-[#0F172A] text-white font-bold shadow-xs'
                : 'bg-[#F8FAFC] border border-[#CBD5E1] text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <Compass className="h-3.5 w-3.5 text-emerald-400" />
            <span>多维容许凸多边形</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODE 1: CLASSIC SENSITIVITY & 100% RULE                                   */}
      {/* ========================================================================= */}
      {activeTab === 'classic' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left Column: Interactive Resource RHS Sliders */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between border-b border-[#F1F5F9] pb-2">
                <span className="font-mono text-xs font-bold text-[#475569] uppercase tracking-wider">
                  资源限量 (b_i) 交互微调
                </span>
                <span className="font-mono text-[11px] text-[#64748B]">LIVE SHADOW PRICE</span>
              </div>

              <div className="space-y-2.5 font-mono">
                {primal.constraints.map((con, idx) => {
                  const sp = report.shadowPrices[idx];
                  const isSelected = selectedConstraintIdx === idx;

                  return (
                    <div
                      key={con.id}
                      onClick={() => setSelectedConstraintIdx(idx)}
                      className={`cursor-pointer rounded border p-3 transition ${
                        isSelected
                          ? 'border-[#0F172A] bg-[#F8FAFC] ring-1 ring-[#0F172A]'
                          : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#0F172A]">
                          {con.name || `C${idx + 1}`}
                        </span>
                        <span className="text-xs font-bold text-[#0F172A]">
                          b_{idx + 1} = {con.rhs} {con.unit || ''}
                        </span>
                      </div>

                      {/* Slider */}
                      <div className="mt-2 flex items-center space-x-2">
                        <input
                          type="range"
                          min="0"
                          max={Math.max(50, con.rhs * 2)}
                          step="1"
                          value={con.rhs}
                          onChange={(e) => handleRhsSlider(idx, parseFloat(e.target.value))}
                          className="w-full cursor-pointer accent-[#0F172A]"
                        />
                      </div>

                      {/* Shadow Price & Allowable Range Tag */}
                      <div className="mt-2 flex items-center justify-between text-[11px]">
                        <div className="flex items-center space-x-1">
                          <span className="text-[#64748B]">影子价格 y_{idx + 1}^*:</span>
                          <span
                            className={`font-bold ${
                              sp?.shadowPrice > 0 ? 'text-[#0F172A]' : 'text-[#94A3B8]'
                            }`}
                          >
                            {sp?.shadowPrice.toFixed(2)}
                          </span>
                        </div>

                        <div className="text-[#64748B]">
                          允许: [{sp?.allowableMin}, {sp?.allowableMax}]
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Profit Coefficients c_j Sliders */}
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
              <div className="mb-2.5 flex items-center justify-between border-b border-[#F1F5F9] pb-2">
                <span className="font-mono text-xs font-bold text-[#475569] uppercase tracking-wider">
                  目标价值系数 (c_j) 灵敏度微调
                </span>
              </div>

              <div className="space-y-2.5 font-mono">
                {primal.variables.map((v, idx) => (
                  <div key={v.id} className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#0F172A]">
                        <MathView math={v.name} /> 单价利润
                      </span>
                      <span className="font-bold text-[#0F172A]">
                        c_{idx + 1} = {v.cost}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={Math.max(20, v.cost * 2)}
                      step="0.5"
                      value={v.cost}
                      onChange={(e) => handleCostSlider(idx, parseFloat(e.target.value))}
                      className="mt-1.5 w-full cursor-pointer accent-[#0F172A]"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Piecewise Linear Step Curve & Table */}
          <div className="space-y-4 lg:col-span-7">
            {/* Step Function Chart */}
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between border-b border-[#F1F5F9] pb-2">
                <span className="font-mono text-xs font-bold text-[#475569] uppercase tracking-wider">
                  {activeConstraint?.name || '资源'} 影子价格阶梯曲线 (Step Function)
                </span>
                <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-mono text-[10px] font-bold text-[#475569] uppercase">
                  DIMINISHING MARGINAL VALUE
                </span>
              </div>

              <div className="relative rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <svg viewBox="0 0 400 180" className="h-52 w-full select-none font-mono">
                  <line x1="40" y1="150" x2="380" y2="150" stroke="#94a3b8" strokeWidth="1.5" />
                  <line x1="40" y1="150" x2="40" y2="20" stroke="#94a3b8" strokeWidth="1.5" />

                  <text x="375" y="165" fontSize="10" fill="#475569" fontWeight="bold">
                    b_i
                  </text>
                  <text x="10" y="25" fontSize="10" fill="#475569" fontWeight="bold">
                    y_i^*
                  </text>

                  <line x1="40" y1="50" x2="220" y2="50" stroke="#0F172A" strokeWidth="2.5" />
                  <line x1="220" y1="50" x2="220" y2="150" stroke="#0F172A" strokeWidth="1.5" strokeDasharray="3 3" />
                  <line x1="220" y1="150" x2="370" y2="150" stroke="#94A3B8" strokeWidth="2" />

                  <circle cx="160" cy="50" r="5" fill="#0F172A" stroke="#ffffff" strokeWidth="2" />
                  <text x="165" y="42" fontSize="10" fill="#0F172A" fontWeight="bold">
                    当前工作点 (b={activeConstraint.rhs})
                  </text>

                  <text x="80" y="38" fontSize="9" fill="#059669" fontWeight="bold">
                    紧约束区间 (y* = {activeShadowPrice?.shadowPrice.toFixed(2)})
                  </text>
                  <text x="250" y="140" fontSize="9" fill="#64748b">
                    松弛过剩区间 (y* = 0)
                  </text>
                </svg>
              </div>

              <div className="mt-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <div className="flex items-start space-x-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F172A]" />
                  <div className="text-xs text-[#334155]">
                    <span className="font-bold text-[#0F172A]">经济学涵义与决策建议: </span>
                    {activeShadowPrice?.economicMeaning}
                  </div>
                </div>
              </div>
            </div>

            {/* Full Sensitivity Table */}
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
              <div className="mb-3 border-b border-[#F1F5F9] pb-2">
                <span className="font-mono text-xs font-bold text-[#475569] uppercase tracking-wider">
                  综合灵敏度分析数据表 (SENSITIVITY DATA GRID)
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]">
                      <th className="p-2 text-[10px] uppercase font-bold">约束名称</th>
                      <th className="p-2 text-[10px] uppercase font-bold">当前限量</th>
                      <th className="p-2 text-[10px] uppercase font-bold">影子价格 y*</th>
                      <th className="p-2 text-[10px] uppercase font-bold">允许减少</th>
                      <th className="p-2 text-[10px] uppercase font-bold">允许增加</th>
                      <th className="p-2 text-[10px] uppercase font-bold">紧/松状态</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {report.shadowPrices.map((sp, idx) => (
                      <tr key={idx} className="hover:bg-[#F8FAFC]">
                        <td className="p-2 font-bold text-[#0F172A]">{sp.constraintName}</td>
                        <td className="p-2 font-bold text-[#0F172A]">{sp.currentRHS}</td>
                        <td className="p-2 font-bold text-[#0F172A]">{sp.shadowPrice.toFixed(2)}</td>
                        <td className="p-2 text-[#64748B]">{(sp.currentRHS - sp.allowableMin).toFixed(1)}</td>
                        <td className="p-2 text-[#64748B]">{(sp.allowableMax - sp.currentRHS).toFixed(1)}</td>
                        <td className="p-2">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                              sp.status === 'binding'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-[#F1F5F9] text-[#475569]'
                            }`}
                          >
                            {sp.status === 'binding' ? 'BINDING' : 'SLACK'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: PARAMETRIC PROGRAMMING CONTINUOUS CURVES z(t) vs t                */}
      {/* ========================================================================= */}
      {activeTab === 'parametric' && (
        <div className="space-y-4 font-mono">
          {/* Controls Bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-lg border border-[#E2E8F0] bg-white p-3.5 shadow-sm">
            {/* 1. Perturbation Type */}
            <div>
              <label className="block text-[11px] font-bold text-[#475569] uppercase mb-1">
                1. 选择扰动参数类型:
              </label>
              <div className="flex space-x-1">
                <button
                  onClick={() => {
                    setParamType('rhs');
                    setParamTargetIdx(0);
                  }}
                  className={`flex-1 rounded px-2.5 py-1.5 text-xs font-bold transition ${
                    paramType === 'rhs'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'bg-[#F8FAFC] border border-[#CBD5E1] text-[#475569]'
                  }`}
                >
                  资源右端项 b_i(t) = b_i + t
                </button>
                <button
                  onClick={() => {
                    setParamType('cost');
                    setParamTargetIdx(0);
                  }}
                  className={`flex-1 rounded px-2.5 py-1.5 text-xs font-bold transition ${
                    paramType === 'cost'
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'bg-[#F8FAFC] border border-[#CBD5E1] text-[#475569]'
                  }`}
                >
                  目标价值系数 c_j(t) = c_j + t
                </button>
              </div>
            </div>

            {/* 2. Target Variable / Constraint */}
            <div>
              <label className="block text-[11px] font-bold text-[#475569] uppercase mb-1">
                2. 选择具体扰动目标:
              </label>
              <select
                value={paramTargetIdx}
                onChange={(e) => setParamTargetIdx(parseInt(e.target.value))}
                className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-bold text-[#0F172A] outline-hidden"
              >
                {paramType === 'rhs'
                  ? primal.constraints.map((c, i) => (
                      <option key={i} value={i}>
                        {c.name || `约束 ${i + 1}`} (基准 b_{i + 1} = {c.rhs})
                      </option>
                    ))
                  : primal.variables.map((v, i) => (
                      <option key={i} value={i}>
                        {v.name} (基准 c_{i + 1} = {v.cost})
                      </option>
                    ))}
              </select>
            </div>

            {/* 3. Interactive Slider for parameter t */}
            <div>
              <div className="flex justify-between text-[11px] font-bold text-[#475569] uppercase mb-1">
                <span>3. 扰动幅度 (Parameter t):</span>
                <span className="text-[#0F172A] font-bold">
                  t = {paramTVal > 0 ? `+${paramTVal}` : paramTVal} (实际值:{' '}
                  {(parametricResult.nominalValue + paramTVal).toFixed(1)})
                </span>
              </div>
              <input
                type="range"
                min={parametricResult.tRange[0]}
                max={parametricResult.tRange[1]}
                step="0.5"
                value={paramTVal}
                onChange={(e) => setParamTVal(parseFloat(e.target.value))}
                className="w-full cursor-pointer accent-[#0F172A]"
              />
            </div>
          </div>

          {/* Main Visual: Piecewise Linear z(t) Curve */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* SVG Chart Area (7 Cols) */}
            <div className="lg:col-span-7 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm flex flex-col">
              <div className="mb-2 flex items-center justify-between border-b border-[#F1F5F9] pb-2">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  <span className="font-bold text-xs text-[#0F172A]">
                    分段线性目标函数曲线 $z(t)$ 与临界变基点 (Breakpoints)
                  </span>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                    parametricResult.isConcave
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {parametricResult.isConcave
                    ? '分段线性严格上凸 (CONCAVE FUNCTION)'
                    : '分段线性严格下凸 (CONVEX FUNCTION)'}
                </span>
              </div>

              {/* Interactive SVG */}
              <div className="relative flex-1 rounded bg-[#F8FAFC] border border-[#E2E8F0] p-2 min-h-[280px] flex items-center justify-center">
                <svg viewBox="0 0 500 240" className="w-full h-full select-none text-xs">
                  {/* Coordinate Axes */}
                  <line x1="50" y1="200" x2="480" y2="200" stroke="#94A3B8" strokeWidth="1.5" />
                  <line x1="50" y1="200" x2="50" y2="20" stroke="#94A3B8" strokeWidth="1.5" />
                  <text x="475" y="215" fill="#475569" fontWeight="bold">
                    t
                  </text>
                  <text x="20" y="25" fill="#475569" fontWeight="bold">
                    z(t)
                  </text>

                  {/* Polyline plotting */}
                  {(() => {
                    const pts = parametricResult.points;
                    if (pts.length === 0) return null;
                    const minZ = Math.min(...pts.map((p) => p.z), 0);
                    const maxZ = Math.max(...pts.map((p) => p.z), 10);
                    const minT = parametricResult.tRange[0];
                    const maxT = parametricResult.tRange[1];

                    const toSvgX = (t: number) => 60 + ((t - minT) / (maxT - minT)) * 400;
                    const toSvgY = (z: number) => 195 - ((z - minZ) / (maxZ - minZ || 1)) * 165;

                    const polylinePoints = pts
                      .map((p) => `${toSvgX(p.t)},${toSvgY(p.z)}`)
                      .join(' ');

                    // Current pointer point
                    const currentPt =
                      pts.reduce((prev, curr) =>
                        Math.abs(curr.t - paramTVal) < Math.abs(prev.t - paramTVal) ? curr : prev
                      ) || pts[0];

                    return (
                      <g>
                        {/* Shaded Area Under Curve */}
                        <polygon
                          points={`60,195 ${polylinePoints} ${toSvgX(pts[pts.length - 1].t)},195`}
                          fill="rgba(59, 130, 246, 0.08)"
                        />

                        {/* Continuous Polyline Curve */}
                        <polyline
                          points={polylinePoints}
                          fill="none"
                          stroke="#0F172A"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />

                        {/* Breakpoints markers */}
                        {parametricResult.breakpoints.map((bp, i) => (
                          <g key={i}>
                            <circle
                              cx={toSvgX(bp.t)}
                              cy={toSvgY(bp.z)}
                              r="4.5"
                              fill="#EF4444"
                              stroke="#FFFFFF"
                              strokeWidth="1.5"
                            />
                            <text
                              x={toSvgX(bp.t)}
                              y={toSvgY(bp.z) - 8}
                              fontSize="9"
                              fill="#EF4444"
                              textAnchor="middle"
                              fontWeight="bold"
                            >
                              BP {i + 1} (t={bp.t})
                            </text>
                          </g>
                        ))}

                        {/* Interactive Current Point Marker */}
                        <circle
                          cx={toSvgX(currentPt.t)}
                          cy={toSvgY(currentPt.z)}
                          r="6"
                          fill="#10B981"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <line
                          x1={toSvgX(currentPt.t)}
                          y1={toSvgY(currentPt.z)}
                          x2={toSvgX(currentPt.t)}
                          y2="200"
                          stroke="#10B981"
                          strokeWidth="1.5"
                          strokeDasharray="3 3"
                        />
                        <text
                          x={toSvgX(currentPt.t)}
                          y={toSvgY(currentPt.z) - 12}
                          fontSize="10"
                          fill="#065F46"
                          textAnchor="middle"
                          fontWeight="bold"
                        >
                          z={currentPt.z} (斜率: {currentPt.slope})
                        </text>
                      </g>
                    );
                  })()}
                </svg>
              </div>

              {/* Mathematical Invariance Note */}
              <div className="mt-2 rounded bg-[#F8FAFC] border border-[#E2E8F0] p-2.5 text-xs text-[#334155] leading-relaxed">
                <div className="font-bold text-[#0F172A] mb-0.5 flex items-center space-x-1">
                  <Zap className="h-3.5 w-3.5 text-amber-600" />
                  <span>运筹学定理核心证明 (Theorem Interpretation):</span>
                </div>
                {paramType === 'rhs' ? (
                  <p>
                    当右端项 $b_i$ 增长时，最优目标值 $z(t)$ 呈<strong>分段线性严格上凸（Concave）</strong>。每段直线斜率恰等于该区间的影子价格 $y_i^*$。随资源增加，影子价格呈阶梯单调非递增，直观印证<strong>边际收益递减规律</strong>！
                  </p>
                ) : (
                  <p>
                    当价值系数 $c_j$ 增长时，最优目标值 $z(t)$ 呈<strong>分段线性严格下凸（Convex）</strong>。每段直线斜率恰等于该区间内决策变量最优解 $x_j^*$。当单价高到一定临界阈值时，该产品将发生基变量跃迁并加大排产！
                  </p>
                )}
              </div>
            </div>

            {/* Breakpoints & Slopes Breakdown Table (5 Cols) */}
            <div className="lg:col-span-5 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm flex flex-col justify-between">
              <div>
                <div className="mb-2.5 border-b border-[#F1F5F9] pb-2 flex justify-between items-center">
                  <span className="font-bold text-xs text-[#0F172A] uppercase">
                    临界跃迁变基点明细 (BREAKPOINT DATA)
                  </span>
                  <span className="text-[10px] text-[#64748B]">
                    共 {parametricResult.breakpoints.length} 个临界点
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  {parametricResult.breakpoints.length === 0 ? (
                    <div className="rounded bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-center text-[#64748B]">
                      在当前参数测试区间内，基变量保持完全稳定，无变基断点。
                    </div>
                  ) : (
                    parametricResult.breakpoints.map((bp, i) => (
                      <div key={i} className="rounded border border-[#CBD5E1] bg-[#F8FAFC] p-2.5">
                        <div className="flex justify-between items-center font-bold text-[#0F172A] mb-1">
                          <span className="flex items-center space-x-1">
                            <span className="h-2 w-2 rounded-full bg-rose-500"></span>
                            <span>临界变基点 #{i + 1}</span>
                          </span>
                          <span className="text-rose-700 font-bold">t = {bp.t}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1 text-[11px] text-[#475569]">
                          <div>目标值: <strong className="text-[#0F172A]">{bp.z}</strong></div>
                          <div>段斜率: <strong className="text-emerald-700">{bp.slope}</strong></div>
                          <div className="col-span-2">
                            新基变量组: <code className="text-[#0F172A]">[{bp.basisNames.join(', ')}]</code>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Summary of Current Slider Point */}
              <div className="mt-3 rounded border border-emerald-200 bg-emerald-50/80 p-3 text-xs text-emerald-950">
                <div className="font-bold mb-1">当前工作点实时解构:</div>
                <div className="space-y-0.5 text-[11px] text-emerald-900">
                  <div>• 扰动量: $\Delta = {paramTVal}$</div>
                  <div>• 实际参数值: {(parametricResult.nominalValue + paramTVal).toFixed(2)}</div>
                  <div>• 局部斜率（边际价值 / 决策量）: {
                    (parametricResult.points.find(p => Math.abs(p.t - paramTVal) < 0.5)?.slope || 0).toFixed(2)
                  }</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 3: MULTIVARIATE TOLERANCE REGION POLYGON (Δb1, Δb2)                   */}
      {/* ========================================================================= */}
      {activeTab === 'multivariate' && (
        <div className="space-y-4 font-mono">
          {/* Resource Selector & Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-lg border border-[#E2E8F0] bg-white p-3.5 shadow-sm">
            {/* Select Constraint 1 */}
            <div>
              <label className="block text-[11px] font-bold text-[#475569] uppercase mb-1">
                选择扰动资源 1 (Δb_1):
              </label>
              <select
                value={multiCon1}
                onChange={(e) => setMultiCon1(parseInt(e.target.value))}
                className="w-full rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs font-bold text-[#0F172A]"
              >
                {primal.constraints.map((c, i) => (
                  <option key={i} value={i} disabled={i === multiCon2}>
                    {c.name || `约束 ${i + 1}`} (b_{i + 1}={c.rhs})
                  </option>
                ))}
              </select>
              <div className="mt-1.5 flex justify-between text-[10px] text-[#64748B]">
                <span>Δb_1:</span>
                <span className="font-bold text-[#0F172A]">{deltaB1}</span>
              </div>
              <input
                type="range"
                min="-20"
                max="20"
                step="0.5"
                value={deltaB1}
                onChange={(e) => setDeltaB1(parseFloat(e.target.value))}
                className="w-full cursor-pointer accent-[#0F172A]"
              />
            </div>

            {/* Select Constraint 2 */}
            <div>
              <label className="block text-[11px] font-bold text-[#475569] uppercase mb-1">
                选择扰动资源 2 (Δb_2):
              </label>
              <select
                value={multiCon2}
                onChange={(e) => setMultiCon2(parseInt(e.target.value))}
                className="w-full rounded border border-[#CBD5E1] bg-white px-2 py-1.5 text-xs font-bold text-[#0F172A]"
              >
                {primal.constraints.map((c, i) => (
                  <option key={i} value={i} disabled={i === multiCon1}>
                    {c.name || `约束 ${i + 1}`} (b_{i + 1}={c.rhs})
                  </option>
                ))}
              </select>
              <div className="mt-1.5 flex justify-between text-[10px] text-[#64748B]">
                <span>Δb_2:</span>
                <span className="font-bold text-[#0F172A]">{deltaB2}</span>
              </div>
              <input
                type="range"
                min="-20"
                max="20"
                step="0.5"
                value={deltaB2}
                onChange={(e) => setDeltaB2(parseFloat(e.target.value))}
                className="w-full cursor-pointer accent-[#0F172A]"
              />
            </div>

            {/* Status Card 1: Invariant or Pivot */}
            <div
              className={`rounded border p-3 flex flex-col justify-between ${
                isInsideTolerancePolygon
                  ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
                  : 'border-rose-200 bg-rose-50/80 text-rose-950'
              }`}
            >
              <div>
                <div className="flex items-center space-x-1.5 font-bold text-xs">
                  {isInsideTolerancePolygon ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-rose-600" />
                  )}
                  <span>{isInsideTolerancePolygon ? '当前最优基保持稳定' : '已超出容许域 (变基)'}</span>
                </div>
                <p className="text-[10px] mt-1 leading-relaxed opacity-90">
                  {isInsideTolerancePolygon
                    ? '联合扰动落在二维容许凸多边形内，影子价格保持恒定！'
                    : '已突破基可行约束边界，原最优基失效，单纯形表发生主元旋转。'}
                </p>
              </div>
              <div className="text-[11px] font-bold mt-1">
                {isInsideTolerancePolygon ? '✓ 线性预估公式有效' : '✗ 线性预估公式失效'}
              </div>
            </div>

            {/* Status Card 2: Objective Variation */}
            <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 flex flex-col justify-between text-xs">
              <div>
                <div className="text-[10px] font-bold text-[#64748B] uppercase">
                  目标函数改变量 Δz 预估:
                </div>
                <div className="text-base font-bold text-[#0F172A] mt-1">
                  Δz = {predictedDeltaZ > 0 ? `+${predictedDeltaZ.toFixed(2)}` : predictedDeltaZ.toFixed(2)}
                </div>
              </div>
              <div className="text-[10px] text-[#64748B]">
                公式: $\Delta z = {multiResult.shadowPrice1.toFixed(2)} \Delta b_1 + {multiResult.shadowPrice2.toFixed(2)} \Delta b_2$
              </div>
            </div>
          </div>

          {/* 2D Tolerance Polygon Canvas & Math Inequalities Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left: 2D Interactive Plane (7 Cols) */}
            <div className="lg:col-span-7 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
              <div className="mb-2.5 flex items-center justify-between border-b border-[#F1F5F9] pb-2">
                <div className="flex items-center space-x-2">
                  <Compass className="h-4 w-4 text-emerald-600" />
                  <span className="font-bold text-xs text-[#0F172A]">
                    二维敏感度容许区域凸多边形 (Tolerance Polygon vs. 100% Rule Diamond)
                  </span>
                </div>
                <span className="text-[10px] font-bold text-[#64748B]">
                  (Δb₁, Δb₂) ∈ ℝ²
                </span>
              </div>

              {/* 2D SVG Coordinate System */}
              <div className="relative rounded bg-[#F8FAFC] border border-[#E2E8F0] p-2 min-h-[300px] flex items-center justify-center">
                <svg viewBox="0 0 400 300" className="w-full h-full select-none text-xs">
                  {/* Grid Lines */}
                  <line x1="20" y1="150" x2="380" y2="150" stroke="#CBD5E1" strokeWidth="1" />
                  <line x1="200" y1="20" x2="200" y2="280" stroke="#CBD5E1" strokeWidth="1" />

                  <text x="375" y="145" fill="#475569" fontWeight="bold">
                    Δb_1
                  </text>
                  <text x="205" y="30" fill="#475569" fontWeight="bold">
                    Δb_2
                  </text>

                  {/* Mapping function: center is (200, 150), scale is 6px per unit */}
                  {(() => {
                    const toSvgX = (x: number) => 200 + x * 6;
                    const toSvgY = (y: number) => 150 - y * 6;

                    // Plot sampling points of convex tolerance polygon
                    return (
                      <g>
                        {/* Shaded True Convex Tolerance Polygon Area */}
                        {multiResult.polygonVertices.map(([vx, vy], i) => (
                          <rect
                            key={i}
                            x={toSvgX(vx) - 3}
                            y={toSvgY(vy) - 3}
                            width="6"
                            height="6"
                            fill="rgba(16, 185, 129, 0.25)"
                          />
                        ))}

                        {/* 100% Rule Conservative Diamond (Dashed Line) */}
                        <polygon
                          points={multiResult.hundredPercentRuleVertices
                            .map(([hx, hy]) => `${toSvgX(hx)},${toSvgY(hy)}`)
                            .join(' ')}
                          fill="none"
                          stroke="#F59E0B"
                          strokeWidth="1.5"
                          strokeDasharray="4 3"
                        />

                        {/* Origin (0,0) */}
                        <circle cx="200" cy="150" r="3" fill="#0F172A" />

                        {/* Current Test Point (\Delta b1, \Delta b2) */}
                        <circle
                          cx={toSvgX(deltaB1)}
                          cy={toSvgY(deltaB2)}
                          r="6"
                          fill={isInsideTolerancePolygon ? '#10B981' : '#EF4444'}
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />
                        <text
                          x={toSvgX(deltaB1) + 8}
                          y={toSvgY(deltaB2) - 8}
                          fontSize="10"
                          fill={isInsideTolerancePolygon ? '#047857' : '#B91C1C'}
                          fontWeight="bold"
                        >
                          P({deltaB1}, {deltaB2})
                        </text>
                      </g>
                    );
                  })()}
                </svg>
              </div>

              {/* Legend & Insight */}
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475569]">
                <div className="flex items-center space-x-3">
                  <span className="flex items-center space-x-1">
                    <span className="h-3 w-3 rounded bg-emerald-400 opacity-60"></span>
                    <span className="font-bold text-[#0F172A]">真实二维容许凸多边形</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <span className="h-0.5 w-4 border-t-2 border-dashed border-amber-500"></span>
                    <span className="text-amber-800 font-bold">传统 100% 准则菱形 (过于保守)</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Exact Algebraic Half-Planes (5 Cols) */}
            <div className="lg:col-span-5 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm flex flex-col justify-between">
              <div>
                <div className="mb-2.5 border-b border-[#F1F5F9] pb-2 flex justify-between items-center">
                  <span className="font-bold text-xs text-[#0F172A] uppercase">
                    基可行性判别代数不等式组
                  </span>
                  <span className="text-[10px] text-[#64748B]">
                    $B^{'{'}-1{'}'}(b + \Delta b) \ge 0$
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  {multiResult.inequalities.map((ineq, i) => {
                    const testVal = ineq.constant + ineq.coeff1 * deltaB1 + ineq.coeff2 * deltaB2;
                    const isValid = testVal >= -1e-3;

                    return (
                      <div
                        key={i}
                        className={`rounded border p-2.5 transition ${
                          isValid
                            ? 'border-[#CBD5E1] bg-[#F8FAFC]'
                            : 'border-rose-300 bg-rose-50/70'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-bold text-[#0F172A]">
                            基变量 {ineq.basicVarName}
                          </span>
                          <span
                            className={`text-[10px] font-bold ${
                              isValid ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            当前值: {testVal.toFixed(2)} {isValid ? '≥ 0 √' : '< 0 ✗'}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#475569] font-mono">
                          ${ineq.formula}$
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Economic Insight Box */}
              <div className="mt-3 rounded border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-xs text-[#334155] leading-relaxed">
                <div className="font-bold text-[#0F172A] mb-1">💡 运筹学前沿价值:</div>
                <p className="text-[11px] text-[#64748B]">
                  传统的 <strong>100% 规则</strong> 仅给出了一个保守的内接超菱形；而通过单纯形基逆矩阵 $B^{'{'}-1{'}'}$ 构建的 <strong>多维容许凸多边形</strong> 能够捕捉两项资源之间的<strong>互补与替代补偿效应</strong>，大幅放宽企业在面对市场联合波动时的决策安全空间！
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FULL-WIDTH BOTTOM MODULE: REDUCED COST DERIVATION & ECONOMIC EXPLANATION  */}
      {/* ========================================================================= */}
      <div id="reduced-cost-derivation-module" className="w-full rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm space-y-4">
        {/* Module Header */}
        <div className="flex flex-col justify-between gap-2 border-b border-[#F1F5F9] pb-3 md:flex-row md:items-center">
          <div>
            <div className="flex items-center space-x-2">
              <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
                THEORY & PRICING
              </span>
              <h3 className="text-sm font-bold text-[#0F172A]">
                检验数 (Reduced Cost, <MathView math="\sigma_j" />) 的严格代数推导与经济学机会成本解释
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-[#64748B]">
              全景解构公式 <MathView math="\sigma_j = c_j - z_j = c_j - y^T A_j" /> 的运筹学本质：直接产品单价收益与消耗资源的影子机会成本的边际博弈
            </p>
          </div>
          <div className="flex items-center space-x-2 font-mono text-[11px] text-[#475569]">
            <span className="flex items-center space-x-1 rounded bg-[#F8FAFC] border border-[#CBD5E1] px-2 py-1">
              <Scale className="h-3.5 w-3.5 text-[#0F172A]" />
              <span>定价结清条件 (Pricing Out)</span>
            </span>
          </div>
        </div>

        {/* 3 Core Analytical Pillars (Left to Right) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 font-mono">
          {/* Pillar 1: Algebraic Derivation */}
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-1.5 font-bold text-xs text-[#0F172A] mb-2 border-b border-[#E2E8F0] pb-1.5">
                <Calculator className="h-4 w-4 text-blue-600" />
                <span>1. 单纯形代数推导 (Algebraic Derivation)</span>
              </div>
              <div className="text-xs text-[#334155] space-y-2 leading-relaxed">
                <p>
                  将目标函数按基变量与非基变量分解：
                  <span className="block my-1 font-bold text-[#0F172A]">
                    <MathView math="z = c_B^T x_B + c_N^T x_N" />
                  </span>
                </p>
                <p>
                  代入基可行解 <MathView math="x_B = B^{-1}b - B^{-1}N x_N" /> 进行代数消元：
                  <span className="block my-1 text-[11px] text-[#0F172A]">
                    <MathView math="z = c_B^T B^{-1}b + \sum_{j \in N} (c_j - c_B^T B^{-1} A_j) x_j" />
                  </span>
                </p>
                <p>
                  由此定义各变量关于当前基的<strong>检验数</strong>：
                  <span className="block my-1 font-bold text-blue-900 bg-blue-50/80 p-1.5 rounded border border-blue-200 text-center">
                    <MathView math="\sigma_j = c_j - z_j = c_j - c_B^T B^{-1} A_j = c_j - y^T A_j" />
                  </span>
                </p>
              </div>
            </div>
            <div className="mt-2 text-[10px] text-[#64748B] pt-2 border-t border-[#E2E8F0]">
              * 矩阵乘积 <MathView math="y^T = c_B^T B^{-1}" /> 恰为对偶问题的最优解向量（影子价格）！
            </div>
          </div>

          {/* Pillar 2: Economic Pricing-Out & Opportunity Cost */}
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-1.5 font-bold text-xs text-[#0F172A] mb-2 border-b border-[#E2E8F0] pb-1.5">
                <Coins className="h-4 w-4 text-amber-600" />
                <span>2. 经济学机会成本与定价结清</span>
              </div>
              <div className="text-xs text-[#334155] space-y-2 leading-relaxed">
                <div className="rounded bg-white p-2 border border-[#CBD5E1]">
                  <span className="font-bold text-[#0F172A] block text-[11px] mb-0.5">直接单价收益 (Direct Revenue):</span>
                  <MathView math="c_j" />：生产 1 单位产品 <MathView math="x_j" /> 带来的企业账面销售单价。
                </div>
                <div className="rounded bg-white p-2 border border-[#CBD5E1]">
                  <span className="font-bold text-[#0F172A] block text-[11px] mb-0.5">隐含影子成本 (Imputed Cost):</span>
                  <MathView math="z_j = y^T A_j = \sum_{i} a_{ij} y_i^*" />：占用各项紧缺资源所造成的<strong>机会成本</strong>总和。
                </div>
                <div className="rounded bg-amber-50/80 p-2 border border-amber-200 text-amber-950 text-[11px]">
                  <strong>边际净利 <MathView math="\sigma_j = c_j - z_j" />:</strong>
                  <ul className="list-disc list-inside mt-0.5 space-y-0.5">
                    <li><MathView math="\sigma_j > 0" />: 售价高于机会成本，排产可增进总利润；</li>
                    <li><MathView math="\sigma_j = 0" />: 资源定价完全结清（基变量平衡状态）；</li>
                    <li><MathView math="\sigma_j < 0" />: 机会成本过高，强行排产必然导致亏损！</li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="mt-2 text-[10px] text-[#64748B] pt-2 border-t border-[#E2E8F0]">
              * 检验数本质是该产品的<strong>超额边际利润（Economic Rent）</strong>。
            </div>
          </div>

          {/* Pillar 3: Complementary Slackness & Optimality */}
          <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-1.5 font-bold text-xs text-[#0F172A] mb-2 border-b border-[#E2E8F0] pb-1.5">
                <Scale className="h-4 w-4 text-emerald-600" />
                <span>3. 互补松弛性与最优判别准则</span>
              </div>
              <div className="text-xs text-[#334155] space-y-2 leading-relaxed">
                <p>
                  <strong>单纯形最优性定理 (Max LP):</strong>
                  <span className="block my-1 bg-emerald-50/80 text-emerald-950 p-1.5 rounded border border-emerald-200 text-center font-bold">
                    <MathView math="\max_j (\sigma_j) \le 0 \iff \text{当前解已达全局最优}" />
                  </span>
                </p>
                <p>
                  <strong>互补松弛定理代数映射:</strong>
                  原变量 <MathView math="x_j^*" /> 与对偶松弛变量（检验数相反数）满足零互补积：
                  <span className="block my-1 font-bold text-[#0F172A] text-center bg-white p-1.5 rounded border border-[#CBD5E1]">
                    <MathView math="x_j^* \cdot \sigma_j = 0 \quad (\forall j)" />
                  </span>
                </p>
                <div className="text-[11px] text-[#475569] space-y-1">
                  <div>• <MathView math="x_j^* > 0 \implies \sigma_j = 0" /> (生产产品必无超额暴利)</div>
                  <div>• <MathView math="\sigma_j < 0 \implies x_j^* = 0" /> (存在机会亏损则严禁排产)</div>
                </div>
              </div>
            </div>
            <div className="mt-2 text-[10px] text-[#64748B] pt-2 border-t border-[#E2E8F0]">
              * 互补松弛性在市场中保证了完全竞争均衡时的资源最优配置。
            </div>
          </div>
        </div>

        {/* Live Interactive Reduced Cost Breakdown Table for Current Model */}
        <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 font-mono">
          <div className="mb-2.5 flex items-center justify-between border-b border-[#CBD5E1] pb-2">
            <div className="flex items-center space-x-1.5">
              <BookOpen className="h-4 w-4 text-[#0F172A]" />
              <span className="font-bold text-xs text-[#0F172A] uppercase">
                当前模型决策变量检验数实时演算清单 (LIVE REDUCED COST BREAKDOWN)
              </span>
            </div>
            <span className="text-[10px] text-[#64748B]">
              根据当前影子价格 y* 实时重新核算
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#CBD5E1] bg-white text-[#475569]">
                  <th className="p-2 text-[10px] uppercase font-bold">决策变量</th>
                  <th className="p-2 text-[10px] uppercase font-bold">直接单价收益 c_j</th>
                  <th className="p-2 text-[10px] uppercase font-bold">资源影子成本 z_j = y^T A_j</th>
                  <th className="p-2 text-[10px] uppercase font-bold">检验数 σ_j = c_j - z_j</th>
                  <th className="p-2 text-[10px] uppercase font-bold">变量基状态</th>
                  <th className="p-2 text-[10px] uppercase font-bold">经济学管理决策建议</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] bg-white">
                {variableReducedCosts.map((item) => (
                  <tr key={item.index} className="hover:bg-[#F8FAFC]">
                    <td className="p-2 font-bold text-[#0F172A]">
                      <MathView math={item.name} />
                    </td>
                    <td className="p-2 font-bold text-[#0F172A]">
                      {item.directRevenue}
                    </td>
                    <td className="p-2 font-bold text-amber-700">
                      {item.shadowCost.toFixed(2)}
                    </td>
                    <td className="p-2 font-bold">
                      <span
                        className={
                          item.isBasic
                            ? 'text-emerald-700'
                            : item.isUnprofitable
                            ? 'text-rose-700'
                            : 'text-blue-700'
                        }
                      >
                        {item.reducedCost > 0 ? `+${item.reducedCost.toFixed(2)}` : item.reducedCost.toFixed(2)}
                      </span>
                    </td>
                    <td className="p-2">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                          item.isBasic
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.isUnprofitable
                            ? 'bg-[#F1F5F9] text-[#475569]'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {item.statusLabel}
                      </span>
                    </td>
                    <td className="p-2 text-[11px] text-[#334155]">
                      {item.decisionAdvice}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
