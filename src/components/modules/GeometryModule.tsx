import React, { useState, useMemo } from 'react';
import { LPProblem, DualProblem, Point2D } from '../../types';
import { compute2DFeasiblePolygon } from '../../utils/mathUtils';
import { MathView } from '../MathView';
import {
  Compass,
  Maximize2,
  Minimize2,
  Layers,
  ArrowUpRight,
  Eye,
  Sparkles,
  Zap,
} from 'lucide-react';

interface GeometryModuleProps {
  primal: LPProblem;
  dual: DualProblem;
}

export const GeometryModule: React.FC<GeometryModuleProps> = ({ primal, dual }) => {
  const [selectedPrimalVertex, setSelectedPrimalVertex] = useState<Point2D | null>(null);
  const [selectedDualVertex, setSelectedDualVertex] = useState<Point2D | null>(null);
  const [contourProgress, setContourProgress] = useState<number>(1); // 0 to 1

  // Filter 2D versions of primal and dual for geometric plotting
  const primal2DProblem: LPProblem = useMemo(() => {
    return {
      ...primal,
      variables: primal.variables.slice(0, 2),
      constraints: primal.constraints.map((c) => ({
        ...c,
        coefficients: c.coefficients.slice(0, 2),
      })),
    };
  }, [primal]);

  // Construct a 2D representation of dual for plotting
  const dual2DProblem: LPProblem = useMemo(() => {
    const isDualMax = dual.type === 'max';
    return {
      id: 'dual_2d',
      name: '对偶问题 2D 拓扑',
      description: 'Dual 2D Polyhedron',
      type: dual.type,
      variables: [
        { id: 'y1', name: 'y₁', bound: 'non-negative', cost: dual.variables[0]?.cost || 16 },
        { id: 'y2', name: 'y₂', bound: 'non-negative', cost: dual.variables[1]?.cost || 24 },
      ],
      constraints: dual.constraints.slice(0, 3).map((dc, idx) => ({
        id: `dc_${idx}`,
        name: `对偶约束 ${idx + 1}`,
        coefficients: [dc.coefficients[0] || 1, dc.coefficients[1] || 1],
        operator: dc.operator,
        rhs: dc.rhs,
      })),
    };
  }, [dual]);

  const primalPolygon = useMemo(
    () => compute2DFeasiblePolygon(primal2DProblem, 20),
    [primal2DProblem]
  );
  const dualPolygon = useMemo(
    () => compute2DFeasiblePolygon(dual2DProblem, 10),
    [dual2DProblem]
  );

  // Canvas bounds & coordinate transformations
  const pScale = 14;
  const pOriginX = 40;
  const pOriginY = 260;

  const toPrimalSvg = (p: Point2D) => ({
    x: pOriginX + p.x * pScale,
    y: pOriginY - p.y * pScale,
  });

  const dScale = 22;
  const dOriginX = 40;
  const dOriginY = 260;

  const toDualSvg = (p: Point2D) => ({
    x: dOriginX + p.x * dScale,
    y: dOriginY - p.y * dScale,
  });

  const currentPrimalOpt = primalPolygon.optimalVertex;
  const currentPrimalVal = primalPolygon.optimalValue ?? 0;

  const currentDualOpt = dualPolygon.optimalVertex;
  const currentDualVal = dualPolygon.optimalValue ?? 0;

  // Active vertex in primal
  const activeP = selectedPrimalVertex || currentPrimalOpt || { x: 0, y: 0 };
  const activePVal =
    (primal.variables[0]?.cost || 0) * activeP.x +
    (primal.variables[1]?.cost || 0) * activeP.y;

  // Active vertex in dual
  const activeD = selectedDualVertex || currentDualOpt || { x: 0, y: 0 };
  const activeDVal =
    (dual.variables[0]?.cost || 0) * activeD.x + (dual.variables[1]?.cost || 0) * activeD.y;

  const dualityGap = Math.max(0, activeDVal - activePVal);

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <div className="flex items-center space-x-2">
            <span className="rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[10px] font-bold text-white uppercase">
              MODULE 02
            </span>
            <h2 className="text-base font-bold text-[#0F172A]">
              2D 可行域几何拓扑双屏联动演播室
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#64748B]">
            同屏渲染凸多边形可行域，演播原问题顶点跳跃与对偶问题超平面切线的拓扑映射与间隙闭合
          </p>
        </div>

        {/* Sweep Slider */}
        <div className="flex items-center space-x-3 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-mono">
          <span className="text-[11px] font-bold text-[#475569] uppercase">等值线推进:</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={contourProgress}
            onChange={(e) => setContourProgress(parseFloat(e.target.value))}
            className="w-28 cursor-pointer accent-[#0F172A]"
          />
          <span className="font-bold text-[#0F172A]">
            {(contourProgress * 100).toFixed(0)}%
          </span>
        </div>
      </div>

      {/* Duality Gap Live Gauge */}
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center space-x-2 font-mono">
            <span className="rounded bg-[#0F172A] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
              GAP TELEMETRY
            </span>
            <span className="text-xs font-bold text-[#475569]">
              Δ = W(y) - Z(x):
            </span>
            <span className="text-sm font-bold text-[#0F172A]">
              {dualityGap.toFixed(2)}
            </span>
          </div>

          <div className="flex items-center space-x-4 font-mono text-xs">
            <div className="flex items-center space-x-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              <span className="text-[#475569]">原目标 Z(x) = <b className="text-[#0F172A]">{activePVal.toFixed(2)}</b></span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-600" />
              <span className="text-[#475569]">对偶目标 W(y) = <b className="text-[#0F172A]">{activeDVal.toFixed(2)}</b></span>
            </div>
            {dualityGap < 1e-4 && (
              <span className="rounded bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                ★ 强对偶性已闭合
              </span>
            )}
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded bg-[#F1F5F9] border border-[#E2E8F0]">
          <div
            className="h-full bg-[#0F172A] transition-all duration-300"
            style={{
              width: `${Math.max(
                5,
                Math.min(100, (activePVal / (activeDVal || 1)) * 100)
              )}%`,
            }}
          />
        </div>
      </div>

      {/* Dual Screen 2D Polytope Visualizers */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Left Screen: Primal Feasible Region */}
        <div className="flex flex-col rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between border-b border-[#F1F5F9] pb-2">
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xs font-bold text-[#475569] uppercase tracking-wider">
                原问题可行域 (PRIMAL 2D)
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#64748B]">
              SPATIAL: (x₁, x₂)
            </span>
          </div>

          {/* SVG Canvas for Primal */}
          <div className="relative rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2">
            <svg viewBox="0 0 340 300" className="h-72 w-full select-none">
              {/* Grid Background */}
              <defs>
                <pattern
                  id="primal-grid"
                  width="14"
                  height="14"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 14 0 L 0 0 0 14"
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="0.8"
                  />
                </pattern>
              </defs>
              <rect width="340" height="300" fill="url(#primal-grid)" />

              {/* Coordinate Axes */}
              <line
                x1={pOriginX}
                y1={pOriginY}
                x2="320"
                y2={pOriginY}
                stroke="#475569"
                strokeWidth="1.5"
              />
              <line
                x1={pOriginX}
                y1={pOriginY}
                x2={pOriginX}
                y2="20"
                stroke="#475569"
                strokeWidth="1.5"
              />

              <text x="315" y={pOriginY - 6} fontSize="11" fill="#0F172A" fontWeight="bold" fontFamily="monospace">
                x₁
              </text>
              <text x={pOriginX + 6} y="25" fontSize="11" fill="#0F172A" fontWeight="bold" fontFamily="monospace">
                x₂
              </text>

              {/* Primal Constraints Lines */}
              {primal2DProblem.constraints.map((c, idx) => {
                const a1 = c.coefficients[0] || 0;
                const a2 = c.coefficients[1] || 0;
                if (a1 === 0 && a2 === 0) return null;

                let pt1 = { x: 0, y: 0 };
                let pt2 = { x: 0, y: 0 };

                if (Math.abs(a2) > 1e-5) {
                  pt1 = { x: 0, y: c.rhs / a2 };
                  pt2 = { x: 20, y: (c.rhs - a1 * 20) / a2 };
                } else {
                  pt1 = { x: c.rhs / a1, y: 0 };
                  pt2 = { x: c.rhs / a1, y: 20 };
                }

                const s1 = toPrimalSvg(pt1);
                const s2 = toPrimalSvg(pt2);

                return (
                  <g key={c.id}>
                    <line
                      x1={s1.x}
                      y1={s1.y}
                      x2={s2.x}
                      y2={s2.y}
                      stroke="#94a3b8"
                      strokeWidth="1.5"
                      strokeDasharray="4 2"
                    />
                  </g>
                );
              })}

              {/* Feasible Polygon */}
              {primalPolygon.vertices.length >= 3 && (
                <polygon
                  points={primalPolygon.vertices
                    .map((v) => {
                      const svgPt = toPrimalSvg(v);
                      return `${svgPt.x},${svgPt.y}`;
                    })
                    .join(' ')}
                  fill="#0F172A"
                  fillOpacity="0.12"
                  stroke="#0F172A"
                  strokeWidth="2"
                />
              )}

              {/* Dynamic Objective Contour Line */}
              {(() => {
                const c1 = primal.variables[0]?.cost || 1;
                const c2 = primal.variables[1]?.cost || 1;
                const targetZ = currentPrimalVal * contourProgress;
                if (Math.abs(c2) > 1e-4) {
                  const p1 = toPrimalSvg({ x: 0, y: targetZ / c2 });
                  const p2 = toPrimalSvg({ x: 20, y: (targetZ - c1 * 20) / c2 });
                  return (
                    <line
                      x1={p1.x}
                      y1={p1.y}
                      x2={p2.x}
                      y2={p2.y}
                      stroke="#dc2626"
                      strokeWidth="2"
                    />
                  );
                }
                return null;
              })()}

              {/* Vertices Interactive Markers */}
              {primalPolygon.vertices.map((v, i) => {
                const svgPt = toPrimalSvg(v);
                const isSelected =
                  selectedPrimalVertex?.x === v.x && selectedPrimalVertex?.y === v.y;
                const isOpt =
                  currentPrimalOpt?.x === v.x && currentPrimalOpt?.y === v.y;

                return (
                  <g
                    key={i}
                    onClick={() => setSelectedPrimalVertex(v)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={svgPt.x}
                      cy={svgPt.y}
                      r={isOpt ? 6 : isSelected ? 5 : 4}
                      fill={isOpt ? '#10b981' : isSelected ? '#0F172A' : '#64748B'}
                      stroke="#ffffff"
                      strokeWidth="2"
                      className="transition-all hover:scale-125"
                    />
                    <text
                      x={svgPt.x + 8}
                      y={svgPt.y - 6}
                      fontSize="10"
                      fill={isOpt ? '#059669' : '#0F172A'}
                      fontWeight={isOpt || isSelected ? 'bold' : 'normal'}
                      fontFamily="monospace"
                    >
                      ({v.x.toFixed(1)}, {v.y.toFixed(1)})
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Selected Vertex Card */}
            <div className="mt-2 flex items-center justify-between rounded border border-[#E2E8F0] bg-white p-2 text-xs font-mono">
              <div>
                <span className="text-[#64748B]">VERTEX X*: </span>
                <span className="font-bold text-[#0F172A]">
                  ({activeP.x.toFixed(2)}, {activeP.y.toFixed(2)})
                </span>
              </div>
              <div className="font-bold text-[#0F172A]">
                Z = {activePVal.toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        {/* Right Screen: Dual Feasible Region */}
        <div className="flex flex-col rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between border-b border-[#F1F5F9] pb-2">
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xs font-bold text-[#475569] uppercase tracking-wider">
                对偶拓扑空间 (DUAL 2D)
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#64748B]">
              SPATIAL: (y₁, y₂)
            </span>
          </div>

          {/* SVG Canvas for Dual */}
          <div className="relative rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2">
            <svg viewBox="0 0 340 300" className="h-72 w-full select-none">
              <defs>
                <pattern
                  id="dual-grid"
                  width="22"
                  height="22"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 22 0 L 0 0 0 22"
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="0.8"
                  />
                </pattern>
              </defs>
              <rect width="340" height="300" fill="url(#dual-grid)" />

              {/* Coordinate Axes */}
              <line
                x1={dOriginX}
                y1={dOriginY}
                x2="320"
                y2={dOriginY}
                stroke="#475569"
                strokeWidth="1.5"
              />
              <line
                x1={dOriginX}
                y1={dOriginY}
                x2={dOriginX}
                y2="20"
                stroke="#475569"
                strokeWidth="1.5"
              />

              <text x="315" y={dOriginY - 6} fontSize="11" fill="#0F172A" fontWeight="bold" fontFamily="monospace">
                y₁
              </text>
              <text x={dOriginX + 6} y="25" fontSize="11" fill="#0F172A" fontWeight="bold" fontFamily="monospace">
                y₂
              </text>

              {/* Dual Feasible Polygon */}
              {dualPolygon.vertices.length >= 3 && (
                <polygon
                  points={dualPolygon.vertices
                    .map((v) => {
                      const svgPt = toDualSvg(v);
                      return `${svgPt.x},${svgPt.y}`;
                    })
                    .join(' ')}
                  fill="#f59e0b"
                  fillOpacity="0.2"
                  stroke="#d97706"
                  strokeWidth="2"
                />
              )}

              {/* Dual Vertices Markers */}
              {dualPolygon.vertices.map((v, i) => {
                const svgPt = toDualSvg(v);
                const isSelected =
                  selectedDualVertex?.x === v.x && selectedDualVertex?.y === v.y;
                const isOpt =
                  currentDualOpt?.x === v.x && currentDualOpt?.y === v.y;

                return (
                  <g
                    key={i}
                    onClick={() => setSelectedDualVertex(v)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={svgPt.x}
                      cy={svgPt.y}
                      r={isOpt ? 6 : isSelected ? 5 : 4}
                      fill={isOpt ? '#10b981' : isSelected ? '#f59e0b' : '#0F172A'}
                      stroke="#ffffff"
                      strokeWidth="2"
                      className="transition-all hover:scale-125"
                    />
                    <text
                      x={svgPt.x + 8}
                      y={svgPt.y - 6}
                      fontSize="10"
                      fill={isOpt ? '#059669' : '#0F172A'}
                      fontWeight={isOpt || isSelected ? 'bold' : 'normal'}
                      fontFamily="monospace"
                    >
                      ({v.x.toFixed(1)}, {v.y.toFixed(1)})
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Selected Dual Vertex Card */}
            <div className="mt-2 flex items-center justify-between rounded border border-[#E2E8F0] bg-white p-2 text-xs font-mono">
              <div>
                <span className="text-[#64748B]">DUAL POINT Y*: </span>
                <span className="font-bold text-[#0F172A]">
                  ({activeD.x.toFixed(2)}, {activeD.y.toFixed(2)})
                </span>
              </div>
              <div className="font-bold text-[#0F172A]">
                W = {activeDVal.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
