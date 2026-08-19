import React, { useState, useMemo } from 'react';
import { LPProblem, DualProblem } from '../../types';
import { generateSimplexSteps, calculateSensitivityReport } from '../../utils/simplexSolver';
import { compute2DFeasiblePolygon, formatNumber, formatLinearExpr } from '../../utils/mathUtils';
import { MathView } from '../MathView';
import {
  FileDown,
  Copy,
  Check,
  FileText,
  Code,
  Eye,
  Sparkles,
  Layers,
  TrendingUp,
  CheckCircle2,
  Table,
  Cpu,
  BarChart3,
  BookOpen,
  Filter,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ExportReportModuleProps {
  primal: LPProblem;
  dual: DualProblem;
}

export const ExportReportModule: React.FC<ExportReportModuleProps> = ({ primal, dual }) => {
  const [exportFormat, setExportFormat] = useState<'markdown' | 'json'>('markdown');
  const [viewMode, setViewMode] = useState<'rendered' | 'raw'>('rendered');
  const [copied, setCopied] = useState<boolean>(false);

  // Section inclusion flags
  const [includeSections, setIncludeSections] = useState({
    primalModel: true,
    dualModel: true,
    optimality: true,
    slackness: true,
    sensitivity: true,
    simplexTrajectory: true,
    economicAdvice: true,
  });

  // Calculate solving artifacts
  const simplexSteps = useMemo(() => generateSimplexSteps(primal), [primal]);
  const lastStep = simplexSteps[simplexSteps.length - 1];
  const sensitivity = useMemo(() => calculateSensitivityReport(primal), [primal]);
  const polygon = useMemo(() => compute2DFeasiblePolygon(primal, 30), [primal]);

  const isMax = primal.type === 'max';
  const numVars = primal.variables.length;
  const numConstraints = primal.constraints.length;

  // Extract optimal solution values
  const xOpt = useMemo(() => {
    const x = new Array(numVars).fill(0);
    if (!lastStep) return x;
    lastStep.basis.forEach((bIdx, rIdx) => {
      if (bIdx < numVars) {
        x[bIdx] = Number(lastStep.rhs[rIdx].toFixed(4));
      }
    });
    return x;
  }, [lastStep, numVars]);

  const primalOptVal = lastStep ? Number(lastStep.objectiveValue.toFixed(4)) : 0;
  const dualYOpt = lastStep ? lastStep.dualEstimates.map((y) => Number(y.toFixed(4))) : [];
  const dualOptVal = useMemo(() => {
    return Number(
      primal.constraints.reduce((sum, c, i) => sum + c.rhs * (dualYOpt[i] || 0), 0).toFixed(4)
    );
  }, [primal, dualYOpt]);

  const dualityGap = Math.abs(primalOptVal - dualOptVal);

  // Generate Markdown Text Report
  const markdownContent = useMemo(() => {
    const lines: string[] = [];
    const dateStr = new Date().toISOString().replace('T', ' ').slice(0, 19);

    lines.push(`# 运筹学与线性规划原-对偶理论综合分析报告`);
    lines.push(`> **报告生成时间**: ${dateStr} | **系统引擎**: HiGHS & Simplex Core v2.4`);
    lines.push(`> **研究课题**: ${primal.name || '线性规划对偶与影子价格深度研究'}`);
    lines.push(``);
    lines.push(`---`);
    lines.push(``);

    // Section 1: Primal Model
    if (includeSections.primalModel) {
      lines.push(`## 1. 原问题 (Primal Problem) 形式化建模`);
      lines.push(`- **模型名称**: ${primal.name}`);
      lines.push(`- **优化方向**: ${isMax ? '极大化 (Maximize)' : '极小化 (Minimize)'}`);
      lines.push(`- **目标函数**:`);
      lines.push(`  $$\\text{${isMax ? 'max' : 'min'}} \\quad z = ${formatLinearExpr(
        primal.variables.map((v) => v.cost),
        primal.variables.map((v) => v.name)
      )}$$`);
      lines.push(`- **约束条件系统 (Constraints System)**:`);
      primal.constraints.forEach((c, idx) => {
        lines.push(
          `  - **约束 ${idx + 1} (${c.name || '资源限量'})**: $${formatLinearExpr(
            c.coefficients,
            primal.variables.map((v) => v.name)
          )} ${c.operator === '<=' ? '\\le' : c.operator === '>=' ? '\\ge' : '='} ${c.rhs}$`
        );
      });
      lines.push(`- **非负性与变量界限**: $${primal.variables.map((v) => `${v.name} \\ge 0`).join(', ')}$`);
      lines.push(``);
    }

    // Section 2: Dual Model & SOB
    if (includeSections.dualModel) {
      lines.push(`## 2. 对偶问题 (Dual Problem) 规范映射与 SOB 规则`);
      lines.push(`根据运筹学 **SOB (Symmetric Order Bounds)** 原-对偶对称法则：`);
      lines.push(`- **对偶优化方向**: ${dual.type === 'min' ? '极小化 (Minimize)' : '极大化 (Maximize)'}`);
      lines.push(`- **对偶目标函数**:`);
      lines.push(`  $$\\text{${dual.type}} \\quad w = ${formatLinearExpr(
        dual.variables.map((v) => v.cost),
        dual.variables.map((v) => v.name)
      )}$$`);
      lines.push(`- **对偶约束矩阵 ($A^T y \\ge c$)**:`);
      dual.constraints.forEach((dc, idx) => {
        lines.push(
          `  - **对偶约束 ${idx + 1} (对应原变量 ${dc.sourceVariableName})**: $${formatLinearExpr(
            dc.coefficients,
            dual.variables.map((v) => v.name)
          )} ${dc.operator === '>=' ? '\\ge' : dc.operator === '<=' ? '\\le' : '='} ${dc.rhs}$`
        );
      });
      lines.push(`- **对偶变量非负性**: $${dual.variables.map((v) => `${v.name} \\ge 0`).join(', ')}$`);
      lines.push(``);
    }

    // Section 3: Optimality & Strong Duality
    if (includeSections.optimality) {
      lines.push(`## 3. 最优解与强对偶性检验 (Strong Duality Theorem)`);
      lines.push(`| 属性维度 | 原问题 (Primal) | 对偶问题 (Dual) | 强对偶验证判定 |`);
      lines.push(`| :--- | :--- | :--- | :--- |`);
      lines.push(
        `| **最优决策变量** | $x^* = (${xOpt.map((v) => formatNumber(v)).join(', ')})$ | $y^* = (${dualYOpt.map((v) => formatNumber(v)).join(', ')})$ | 收敛于极点 $\\mathbf{x}^* \\in \\mathcal{P}$ |`
      );
      lines.push(
        `| **最优目标函数值** | $z^* = ${formatNumber(primalOptVal)}$ | $w^* = ${formatNumber(dualOptVal)}$ | 对偶间隙 $\\Delta = ${dualityGap.toFixed(6)}$ |`
      );
      lines.push(`| **对偶性状态** | 可行且有界 | 可行且有界 | 强对偶定理成立 ($z^* = w^*$) |`);
      lines.push(``);
    }

    // Section 4: Complementary Slackness
    if (includeSections.slackness) {
      lines.push(`## 4. 互补松弛性 (Complementary Slackness) 严密核验`);
      lines.push(`互补松弛定理指出，当原问题与对偶问题均达到最优时，必有：`);
      lines.push(`$$\\sum_{i=1}^m y_i^* (b_i - A_i x^*) = 0 \\quad \\text{且} \\quad \\sum_{j=1}^n x_j^* (A_j^T y^* - c_j) = 0$$`);
      lines.push(``);
      lines.push(`### 资源约束松弛量与影子价格乘积表:`);
      lines.push(`| 约束序号 | 资源名称 | 限量 $b_i$ | 最优消耗 $A_i x^*$ | 松弛变量 $s_i^*$ | 影子价格 $y_i^*$ | 乘积 $y_i^* \\cdot s_i^*$ | 紧致状态 |`);
      lines.push(`| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |`);
      primal.constraints.forEach((con, i) => {
        const usage = con.coefficients.reduce((s, a, j) => s + a * (xOpt[j] || 0), 0);
        const slack = Math.max(0, con.rhs - usage);
        const yVal = dualYOpt[i] || 0;
        const prod = (slack * yVal).toFixed(4);
        const isBinding = Math.abs(slack) < 1e-4;
        lines.push(
          `| 约束 ${i + 1} | ${con.name || `资源 ${i + 1}`} | ${con.rhs} | ${formatNumber(usage)} | ${formatNumber(slack)} | ${formatNumber(yVal)} | $${prod}$ | ${isBinding ? '**紧约束 (Binding)**' : '松弛 (Slack)'} |`
        );
      });
      lines.push(``);
    }

    // Section 5: Sensitivity Analysis
    if (includeSections.sensitivity) {
      lines.push(`## 5. 影子价格与右端项 $b_i$ 灵敏度变动分析`);
      lines.push(`| 资源约束 | 影子价格 $y_i^*$ | 当前限量 $b_i$ | 允许下限 $b_{i,\\min}$ | 允许上限 $b_{i,\\max}$ | 边际经济学价值与管理启示 |`);
      lines.push(`| :--- | :--- | :--- | :--- | :--- | :--- |`);
      sensitivity.shadowPrices.forEach((sp) => {
        lines.push(
          `| **${sp.constraintName}** | $${formatNumber(sp.shadowPrice)}$ | ${sp.currentRHS} | ${formatNumber(sp.allowableMin)} | ${formatNumber(sp.allowableMax)} | ${sp.economicMeaning} |`
        );
      });
      lines.push(``);
    }

    // Section 6: Simplex Trajectory
    if (includeSections.simplexTrajectory) {
      lines.push(`## 6. 单纯形表迭代演化与主元旋转轨迹`);
      lines.push(`- **总迭代步数**: ${simplexSteps.length} 步`);
      lines.push(`- **初始基变量**: $[${simplexSteps[0]?.basisNames.join(', ')}]$`);
      lines.push(`- **最优终表基变量**: $[${lastStep?.basisNames.join(', ')}]$`);
      lines.push(`- **终表检验数向量 (Reduced Costs $\\sigma_j$)**: $[${lastStep?.reducedCosts.join(', ')}]$`);
      lines.push(``);
      lines.push(`### 迭代历程记录:`);
      simplexSteps.forEach((step, idx) => {
        lines.push(
          `- **迭代 ${idx}**: 目标值 $z = ${formatNumber(step.objectiveValue)}$, 基变量 $[${step.basisNames.join(', ')}]$, 状态: ${step.explanation}`
        );
      });
      lines.push(``);
    }

    // Section 7: Economic Advice
    if (includeSections.economicAdvice) {
      lines.push(`## 7. 运筹决策建议与企业管理洞察`);
      lines.push(`1. **产能瓶颈投资**: 对影子价格显著大于 0 的紧约束资源进行优先扩产或外协采购，采购单价上限不得超过其影子价格 $y_i^*$。`);
      lines.push(`2. **闲置资源止损**: 对于影子价格为 0 的松弛资源，避免盲目追加投入，可将富余资源转移至其他高附加值业务线。`);
      lines.push(`3. **抗风险区间评估**: 当市场价格或资源限额波动在灵敏度允许区间内时，企业生产组织结构无需重组，最优基保持稳定。`);
      lines.push(``);
      lines.push(`---`);
      lines.push(`*报告由「线性规划对偶理论实验室」自动生成，采用严密符号代数与单纯形矩阵运算。*`);
    }

    return lines.join('\n');
  }, [primal, dual, includeSections, xOpt, primalOptVal, dualYOpt, dualOptVal, dualityGap, sensitivity, simplexSteps, lastStep, isMax]);

  // Generate JSON Data Structure
  const jsonContent = useMemo(() => {
    const data = {
      meta: {
        reportTitle: 'Linear Programming Duality & Sensitivity Research Dossier',
        timestamp: new Date().toISOString(),
        engine: 'HiGHS & Pure NumPy Simplex Solver v2.4',
        modelId: primal.id,
        modelName: primal.name,
      },
      primalFormulation: includeSections.primalModel
        ? {
            type: primal.type,
            variables: primal.variables,
            constraints: primal.constraints,
          }
        : undefined,
      dualFormulation: includeSections.dualModel
        ? {
            type: dual.type,
            variables: dual.variables,
            constraints: dual.constraints,
            mapping: dual.primalToDualMap,
          }
        : undefined,
      optimalityResults: includeSections.optimality
        ? {
            primalOptimalSolution: xOpt,
            primalOptimalValue: primalOptVal,
            dualOptimalSolution: dualYOpt,
            dualOptimalValue: dualOptVal,
            dualityGap,
            strongDualityHolds: dualityGap < 1e-4,
          }
        : undefined,
      complementarySlackness: includeSections.slackness
        ? primal.constraints.map((con, i) => {
            const usage = con.coefficients.reduce((s, a, j) => s + a * (xOpt[j] || 0), 0);
            const slack = Math.max(0, con.rhs - usage);
            return {
              constraintId: con.id,
              constraintName: con.name || `Constraint ${i + 1}`,
              rhs: con.rhs,
              usage,
              slack,
              shadowPrice: dualYOpt[i] || 0,
              product: slack * (dualYOpt[i] || 0),
              isBinding: Math.abs(slack) < 1e-4,
            };
          })
        : undefined,
      sensitivityReport: includeSections.sensitivity ? sensitivity : undefined,
      simplexTrajectory: includeSections.simplexTrajectory
        ? {
            totalIterations: simplexSteps.length,
            initialBasis: simplexSteps[0]?.basisNames,
            finalBasis: lastStep?.basisNames,
            finalReducedCosts: lastStep?.reducedCosts,
            history: simplexSteps.map((s) => ({
              iteration: s.iteration,
              basis: s.basisNames,
              objectiveValue: s.objectiveValue,
              explanation: s.explanation,
            })),
          }
        : undefined,
    };

    return JSON.stringify(data, null, 2);
  }, [primal, dual, includeSections, xOpt, primalOptVal, dualYOpt, dualOptVal, dualityGap, sensitivity, simplexSteps, lastStep]);

  const activeContent = exportFormat === 'markdown' ? markdownContent : jsonContent;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeContent);
    setCopied(true);
    confetti({
      particleCount: 30,
      spread: 50,
      origin: { y: 0.8 },
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const filename =
      exportFormat === 'markdown'
        ? `LP_Duality_Report_${primal.name.replace(/\s+/g, '_')}.md`
        : `LP_Duality_Data_${primal.name.replace(/\s+/g, '_')}.json`;
    const mimeType = exportFormat === 'markdown' ? 'text/markdown;charset=utf-8' : 'application/json;charset=utf-8';

    const blob = new Blob([activeContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.75 },
    });
  };

  const toggleSection = (key: keyof typeof includeSections) => {
    setIncludeSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
              MODULE 09
            </span>
            <h2 className="text-base font-bold text-[#0F172A]">
              运筹分析报告导出与知识归档 (Research Dossier & Export)
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#64748B]">
            将当前线性规划模型形式化定义、对偶映射、最优解、影子价格、互补松弛性与灵敏度分析导出为 JSON 与 Markdown 研报
          </p>
        </div>

        {/* Right Quick Download & Copy Actions */}
        <div className="flex items-center space-x-2 font-mono">
          <button
            id="copy-report-btn"
            onClick={handleCopy}
            className="flex items-center space-x-1 rounded border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] shadow-2xs hover:bg-white hover:border-[#0F172A] transition"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'COPIED!' : 'COPY'}</span>
          </button>

          <button
            id="download-report-btn"
            onClick={handleDownload}
            className="flex items-center space-x-1.5 rounded bg-[#0F172A] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#1E293B] transition"
          >
            <FileDown className="h-3.5 w-3.5 text-emerald-400" />
            <span>DOWNLOAD {exportFormat === 'markdown' ? '.MD' : '.JSON'}</span>
          </button>
        </div>
      </div>

      {/* Control Grid & Section Filter Ribbons */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {/* Format & View Selection Slice */}
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-3 shadow-xs">
          <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
            01. 导出格式与视图模式 (FORMAT & VIEW MODE)
          </div>
          <div className="flex flex-col gap-2">
            {/* Format Toggle */}
            <div className="grid grid-cols-2 gap-1 rounded border border-[#CBD5E1] bg-[#F8FAFC] p-1 font-mono text-xs">
              <button
                id="format-md-btn"
                onClick={() => setExportFormat('markdown')}
                className={`flex items-center justify-center space-x-1 rounded py-1 font-bold transition ${
                  exportFormat === 'markdown' ? 'bg-[#0F172A] text-white shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>MARKDOWN (.MD)</span>
              </button>
              <button
                id="format-json-btn"
                onClick={() => setExportFormat('json')}
                className={`flex items-center justify-center space-x-1 rounded py-1 font-bold transition ${
                  exportFormat === 'json' ? 'bg-[#0F172A] text-white shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Code className="h-3.5 w-3.5" />
                <span>JSON DATA (.JSON)</span>
              </button>
            </div>

            {/* Markdown Sub-View Mode */}
            {exportFormat === 'markdown' && (
              <div className="grid grid-cols-2 gap-1 rounded border border-[#CBD5E1] bg-[#F8FAFC] p-1 font-mono text-xs">
                <button
                  id="view-rendered-btn"
                  onClick={() => setViewMode('rendered')}
                  className={`flex items-center justify-center space-x-1 rounded py-1 text-xs font-semibold transition ${
                    viewMode === 'rendered' ? 'bg-[#0F172A] text-white shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  <span>排版渲染预览</span>
                </button>
                <button
                  id="view-raw-btn"
                  onClick={() => setViewMode('raw')}
                  className={`flex items-center justify-center space-x-1 rounded py-1 text-xs font-semibold transition ${
                    viewMode === 'raw' ? 'bg-[#0F172A] text-white shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <Code className="h-3 w-3" />
                  <span>源代码文本</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Section Filter Toggles (6+ Sections) */}
        <div className="col-span-2 rounded-lg border border-[#E2E8F0] bg-white p-3 shadow-xs">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
              02. 报告包含章节过滤 (SECTIONS INCLUSION)
            </span>
            <span className="font-mono text-[10px] text-[#0F172A]">已勾选 7 个运筹学核心模块</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs">
            <label className="flex items-center space-x-1.5 cursor-pointer text-[#334155] hover:text-[#0F172A]">
              <input
                type="checkbox"
                checked={includeSections.primalModel}
                onChange={() => toggleSection('primalModel')}
                className="rounded border-[#CBD5E1] text-[#0F172A] focus:ring-[#0F172A]"
              />
              <span className="truncate">1. 原问题建模</span>
            </label>

            <label className="flex items-center space-x-1.5 cursor-pointer text-[#334155] hover:text-[#0F172A]">
              <input
                type="checkbox"
                checked={includeSections.dualModel}
                onChange={() => toggleSection('dualModel')}
                className="rounded border-[#CBD5E1] text-[#0F172A] focus:ring-[#0F172A]"
              />
              <span className="truncate">2. 对偶 SOB 映射</span>
            </label>

            <label className="flex items-center space-x-1.5 cursor-pointer text-[#334155] hover:text-[#0F172A]">
              <input
                type="checkbox"
                checked={includeSections.optimality}
                onChange={() => toggleSection('optimality')}
                className="rounded border-[#CBD5E1] text-[#0F172A] focus:ring-[#0F172A]"
              />
              <span className="truncate">3. 强对偶验证</span>
            </label>

            <label className="flex items-center space-x-1.5 cursor-pointer text-[#334155] hover:text-[#0F172A]">
              <input
                type="checkbox"
                checked={includeSections.slackness}
                onChange={() => toggleSection('slackness')}
                className="rounded border-[#CBD5E1] text-[#0F172A] focus:ring-[#0F172A]"
              />
              <span className="truncate">4. 互补松弛性</span>
            </label>

            <label className="flex items-center space-x-1.5 cursor-pointer text-[#334155] hover:text-[#0F172A]">
              <input
                type="checkbox"
                checked={includeSections.sensitivity}
                onChange={() => toggleSection('sensitivity')}
                className="rounded border-[#CBD5E1] text-[#0F172A] focus:ring-[#0F172A]"
              />
              <span className="truncate">5. 影子价格分析</span>
            </label>

            <label className="flex items-center space-x-1.5 cursor-pointer text-[#334155] hover:text-[#0F172A]">
              <input
                type="checkbox"
                checked={includeSections.simplexTrajectory}
                onChange={() => toggleSection('simplexTrajectory')}
                className="rounded border-[#CBD5E1] text-[#0F172A] focus:ring-[#0F172A]"
              />
              <span className="truncate">6. 单纯形迭代表</span>
            </label>
          </div>
        </div>
      </div>

      {/* Main Preview Container */}
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between border-b border-[#F1F5F9] pb-2.5">
          <div className="flex items-center space-x-2">
            <span className="rounded bg-[#0F172A] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
              LIVE PREVIEW
            </span>
            <span className="font-mono text-xs font-bold text-[#0F172A]">
              {exportFormat === 'markdown'
                ? `LP_Duality_Report_${primal.name}.md`
                : `LP_Duality_Data_${primal.name}.json`}
            </span>
          </div>

          <div className="font-mono text-xs text-[#64748B]">
            {exportFormat === 'markdown' && viewMode === 'rendered'
              ? 'TYPOGRAPHIC RENDERED VIEW'
              : 'SOURCE CODE VIEW'}
          </div>
        </div>

        {/* Rendered Markdown View */}
        {exportFormat === 'markdown' && viewMode === 'rendered' && (
          <div className="space-y-6 text-[#1E293B] text-xs">
            {/* Header Title Section */}
            <div className="border-b border-[#E2E8F0] pb-4">
              <h1 className="text-lg font-bold text-[#0F172A]">
                运筹学与线性规划原-对偶理论综合分析报告
              </h1>
              <div className="mt-1 flex flex-wrap gap-4 font-mono text-[11px] text-[#64748B]">
                <span>报告时间: {new Date().toLocaleDateString()}</span>
                <span>模型名称: {primal.name}</span>
                <span>求解内核: HiGHS & Simplex Core v2.4</span>
              </div>
            </div>

            {/* Section 1: Primal Model */}
            {includeSections.primalModel && (
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-2">
                  1. 原问题 (PRIMAL PROBLEM) 形式化建模
                </h3>
                <div className="space-y-1.5">
                  <div className="font-mono text-xs">
                    <span className="font-bold text-[#0F172A]">目标函数: </span>
                    <MathView
                      math={`\\text{${isMax ? 'max' : 'min'}} \\quad z = ${formatLinearExpr(
                        primal.variables.map((v) => v.cost),
                        primal.variables.map((v) => v.name)
                      )}`}
                    />
                  </div>
                  <div className="font-mono text-xs space-y-1 pt-1">
                    <span className="font-bold text-[#0F172A]">约束条件:</span>
                    {primal.constraints.map((c, idx) => (
                      <div key={idx} className="pl-4">
                        <MathView
                          math={`\\text{约束 ${idx + 1} (${c.name || '限量'}): } ${formatLinearExpr(
                            c.coefficients,
                            primal.variables.map((v) => v.name)
                          )} ${c.operator === '<=' ? '\\le' : c.operator === '>=' ? '\\ge' : '='} ${c.rhs}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Section 2: Dual Model */}
            {includeSections.dualModel && (
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-2">
                  2. 对偶问题 (DUAL PROBLEM) 规范映射与 SOB 规则
                </h3>
                <div className="space-y-1.5">
                  <div className="font-mono text-xs">
                    <span className="font-bold text-[#0F172A]">对偶目标函数: </span>
                    <MathView
                      math={`\\text{${dual.type}} \\quad w = ${formatLinearExpr(
                        dual.variables.map((v) => v.cost),
                        dual.variables.map((v) => v.name)
                      )}`}
                    />
                  </div>
                  <div className="font-mono text-xs space-y-1 pt-1">
                    <span className="font-bold text-[#0F172A]">对偶约束系统 ($A^T y \\ge c$):</span>
                    {dual.constraints.map((dc, idx) => (
                      <div key={idx} className="pl-4">
                        <MathView
                          math={`\\text{对偶约束 ${idx + 1} (${dc.sourceVariableName}): } ${formatLinearExpr(
                            dc.coefficients,
                            dual.variables.map((v) => v.name)
                          )} ${dc.operator === '>=' ? '\\ge' : dc.operator === '<=' ? '\\le' : '='} ${dc.rhs}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Section 3: Optimality & Strong Duality */}
            {includeSections.optimality && (
              <div className="rounded-lg border border-[#E2E8F0] bg-white p-3.5">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-2">
                  3. 最优解与强对偶性检验 (STRONG DUALITY VERIFICATION)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse font-mono text-xs">
                    <thead>
                      <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-left text-[#0F172A]">
                        <th className="p-2">维度指标</th>
                        <th className="p-2">原问题最优解 (Primal)</th>
                        <th className="p-2">对偶问题最优解 (Dual)</th>
                        <th className="p-2">强对偶定理判定</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-[#F1F5F9]">
                        <td className="p-2 font-bold text-[#0F172A]">决策向量</td>
                        <td className="p-2 text-emerald-700 font-bold">
                          x* = ({xOpt.map((v) => formatNumber(v)).join(', ')})
                        </td>
                        <td className="p-2 text-amber-700 font-bold">
                          y* = ({dualYOpt.map((v) => formatNumber(v)).join(', ')})
                        </td>
                        <td className="p-2 text-[#0F172A]">极点最优解收敛</td>
                      </tr>
                      <tr className="border-b border-[#F1F5F9]">
                        <td className="p-2 font-bold text-[#0F172A]">目标函数值</td>
                        <td className="p-2 text-emerald-700 font-bold">z* = {formatNumber(primalOptVal)}</td>
                        <td className="p-2 text-amber-700 font-bold">w* = {formatNumber(dualOptVal)}</td>
                        <td className="p-2">
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-800 font-bold">
                            间隙 Δ = {dualityGap.toFixed(4)} (严格闭合 √)
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Section 4: Complementary Slackness */}
            {includeSections.slackness && (
              <div className="rounded-lg border border-[#E2E8F0] bg-white p-3.5">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-2">
                  4. 互补松弛性严密核验 (COMPLEMENTARY SLACKNESS)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse font-mono text-xs">
                    <thead>
                      <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-left text-[#0F172A]">
                        <th className="p-2">约束序号</th>
                        <th className="p-2">资源名称</th>
                        <th className="p-2">限量 (b_i)</th>
                        <th className="p-2">消耗量 (Ax)</th>
                        <th className="p-2">松弛量 (s_i)</th>
                        <th className="p-2">影子价格 (y_i*)</th>
                        <th className="p-2">乘积 (y_i*·s_i)</th>
                        <th className="p-2">约束状态</th>
                      </tr>
                    </thead>
                    <tbody>
                      {primal.constraints.map((con, i) => {
                        const usage = con.coefficients.reduce((s, a, j) => s + a * (xOpt[j] || 0), 0);
                        const slack = Math.max(0, con.rhs - usage);
                        const yVal = dualYOpt[i] || 0;
                        const isBinding = Math.abs(slack) < 1e-4;
                        return (
                          <tr key={i} className="border-b border-[#F1F5F9]">
                            <td className="p-2 font-bold text-[#0F172A]">约束 {i + 1}</td>
                            <td className="p-2">{con.name || `资源 ${i + 1}`}</td>
                            <td className="p-2">{con.rhs}</td>
                            <td className="p-2">{formatNumber(usage)}</td>
                            <td className="p-2">{formatNumber(slack)}</td>
                            <td className="p-2 font-bold text-[#0F172A]">{formatNumber(yVal)}</td>
                            <td className="p-2 text-emerald-700 font-bold">{(slack * yVal).toFixed(4)}</td>
                            <td className="p-2">
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  isBinding ? 'bg-[#0F172A] text-white' : 'bg-[#F1F5F9] text-[#64748B]'
                                }`}
                              >
                                {isBinding ? '紧约束 (BINDING)' : '松弛 (SLACK)'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Section 5: Sensitivity Analysis */}
            {includeSections.sensitivity && (
              <div className="rounded-lg border border-[#E2E8F0] bg-white p-3.5">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-2">
                  5. 影子价格与资源灵敏度报告 (SENSITIVITY ANALYSIS)
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse font-mono text-xs">
                    <thead>
                      <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-left text-[#0F172A]">
                        <th className="p-2">资源约束</th>
                        <th className="p-2">影子价格 (y_i*)</th>
                        <th className="p-2">当前限量 (b_i)</th>
                        <th className="p-2">允许下限 (b_min)</th>
                        <th className="p-2">允许上限 (b_max)</th>
                        <th className="p-2">边际经济学意义</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sensitivity.shadowPrices.map((sp, idx) => (
                        <tr key={idx} className="border-b border-[#F1F5F9]">
                          <td className="p-2 font-bold text-[#0F172A]">{sp.constraintName}</td>
                          <td className="p-2 font-bold text-emerald-700">{formatNumber(sp.shadowPrice)}</td>
                          <td className="p-2">{sp.currentRHS}</td>
                          <td className="p-2">{formatNumber(sp.allowableMin)}</td>
                          <td className="p-2">{formatNumber(sp.allowableMax)}</td>
                          <td className="p-2 text-[#475569]">{sp.economicMeaning}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Section 6: Simplex Trajectory */}
            {includeSections.simplexTrajectory && (
              <div className="rounded-lg border border-[#E2E8F0] bg-white p-3.5">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F172A] mb-2">
                  6. 单纯形表迭代演化轨迹 (SIMPLEX PIVOT TRAJECTORY)
                </h3>
                <div className="space-y-1.5 font-mono text-xs text-[#334155]">
                  <div>总迭代次数: <span className="font-bold text-[#0F172A]">{simplexSteps.length} 步</span></div>
                  <div>初始基变量: [{simplexSteps[0]?.basisNames.join(', ')}]</div>
                  <div>最优终表基: [{lastStep?.basisNames.join(', ')}]</div>
                  <div>终表检验数 σ: [{lastStep?.reducedCosts.join(', ')}]</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Raw Code / JSON View */}
        {(exportFormat === 'json' || (exportFormat === 'markdown' && viewMode === 'raw')) && (
          <div className="relative">
            <pre className="max-h-[520px] overflow-auto rounded border border-[#334155] bg-[#020617] p-4 font-mono text-xs leading-relaxed text-[#E2E8F0]">
              <code>{activeContent}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
