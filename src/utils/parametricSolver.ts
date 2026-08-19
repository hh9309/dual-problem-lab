import { LPProblem, SimplexTableau } from '../types';
import { generateSimplexSteps } from './simplexSolver';

export interface ParametricBreakpoint {
  t: number;
  z: number;
  slope: number;
  basisNames: string[];
  isOptimal: boolean;
  status: 'optimal' | 'infeasible' | 'unbounded';
}

export interface ParametricCurveResult {
  paramType: 'rhs' | 'cost';
  targetIndex: number;
  targetName: string;
  nominalValue: number;
  tRange: [number, number];
  points: { t: number; actualVal: number; z: number; slope: number }[];
  breakpoints: ParametricBreakpoint[];
  isConcave: boolean;
  isConvex: boolean;
}

export interface TolerancePolygonInequality {
  rowIdx: number;
  basicVarName: string;
  constant: number; // x_B_k
  coeff1: number; // (B^{-1})_{k, i1}
  coeff2: number; // (B^{-1})_{k, i2}
  formula: string;
}

export interface MultivariateToleranceResult {
  constraint1Idx: number;
  constraint2Idx: number;
  constraint1Name: string;
  constraint2Name: string;
  nominal1: number;
  nominal2: number;
  shadowPrice1: number;
  shadowPrice2: number;
  inequalities: TolerancePolygonInequality[];
  polygonVertices: [number, number][]; // in (\Delta b1, \Delta b2) coordinates
  hundredPercentRuleVertices: [number, number][]; // conservative diamond
  r1Max: number;
  r1Min: number;
  r2Max: number;
  r2Min: number;
}

function solveLP(problem: LPProblem): {
  isOptimal: boolean;
  z: number;
  solution: number[];
  dualEstimates: number[];
  basis: number[];
  lastTableau: SimplexTableau | null;
} {
  const steps = generateSimplexSteps(problem);
  if (steps.length === 0) {
    return {
      isOptimal: false,
      z: 0,
      solution: new Array(problem.variables.length).fill(0),
      dualEstimates: new Array(problem.constraints.length).fill(0),
      basis: [],
      lastTableau: null,
    };
  }

  const last = steps[steps.length - 1];
  const numVars = problem.variables.length;
  const numConstraints = problem.constraints.length;
  const sol = new Array(numVars + numConstraints).fill(0);

  last.basis.forEach((bIdx, rIdx) => {
    if (bIdx < sol.length) {
      sol[bIdx] = last.rhs[rIdx] || 0;
    }
  });

  return {
    isOptimal: last.isOptimal,
    z: last.objectiveValue,
    solution: sol,
    dualEstimates: last.dualEstimates || [],
    basis: last.basis,
    lastTableau: last,
  };
}

/**
 * Calculates continuous parametric programming curve z(t) vs parameter t
 */
export function calculateParametricCurve(
  problem: LPProblem,
  paramType: 'rhs' | 'cost',
  targetIndex: number,
  deltaRange: number = 30
): ParametricCurveResult {
  const isRhs = paramType === 'rhs';
  const targetName = isRhs
    ? problem.constraints[targetIndex]?.name || `b_${targetIndex + 1}`
    : problem.variables[targetIndex]?.name || `c_${targetIndex + 1}`;
  const nominalValue = isRhs
    ? problem.constraints[targetIndex]?.rhs || 0
    : problem.variables[targetIndex]?.cost || 0;

  const minT = -Math.min(nominalValue, deltaRange);
  const maxT = deltaRange;
  const numSamples = 60;
  const step = (maxT - minT) / numSamples;

  const points: { t: number; actualVal: number; z: number; slope: number }[] = [];
  const rawBreakpoints: ParametricBreakpoint[] = [];

  let prevSlope: number | null = null;
  let prevBasisStr: string = '';

  for (let i = 0; i <= numSamples; i++) {
    const t = minT + i * step;
    const testProb = JSON.parse(JSON.stringify(problem)) as LPProblem;

    if (isRhs) {
      testProb.constraints[targetIndex].rhs = Math.max(0, nominalValue + t);
    } else {
      testProb.variables[targetIndex].cost = Math.max(0, nominalValue + t);
    }

    const sol = solveLP(testProb);
    if (sol.isOptimal) {
      const z = sol.z;
      // Slope: for RHS, slope is dual variable y_i*; for Cost, slope is primal variable x_j*
      const slope = isRhs
        ? sol.dualEstimates[targetIndex] || 0
        : sol.basis.indexOf(targetIndex) !== -1
        ? sol.solution[targetIndex] || 0
        : 0;

      points.push({
        t: Number(t.toFixed(2)),
        actualVal: Number((nominalValue + t).toFixed(2)),
        z: Number(z.toFixed(3)),
        slope: Number(slope.toFixed(3)),
      });

      const basisStr = [...sol.basis].sort().join(',');
      if (prevSlope !== null && Math.abs(slope - prevSlope) > 0.05 && prevBasisStr !== basisStr) {
        rawBreakpoints.push({
          t: Number(t.toFixed(2)),
          z: Number(z.toFixed(2)),
          slope: Number(slope.toFixed(2)),
          basisNames: sol.basis.map((b) =>
            b < problem.variables.length ? `x_${b + 1}` : `s_${b - problem.variables.length + 1}`
          ),
          isOptimal: true,
          status: 'optimal',
        });
      }
      prevSlope = slope;
      prevBasisStr = basisStr;
    }
  }

  return {
    paramType,
    targetIndex,
    targetName,
    nominalValue,
    tRange: [minT, maxT],
    points,
    breakpoints: rawBreakpoints,
    isConcave: isRhs && problem.type === 'max',
    isConvex: !isRhs && problem.type === 'max',
  };
}

/**
 * Calculates the exact 2D Multivariate Tolerance Polygon for simultaneous perturbations (\Delta b_1, \Delta b_2)
 */
export function calculateMultivariateTolerance(
  problem: LPProblem,
  con1Idx: number = 0,
  con2Idx: number = 1
): MultivariateToleranceResult {
  const nominalSol = solveLP(problem);
  const n = problem.variables.length;

  const con1 = problem.constraints[con1Idx] || problem.constraints[0];
  const con2 = problem.constraints[con2Idx] || problem.constraints[1] || problem.constraints[0];

  const sp1 = nominalSol.dualEstimates[con1Idx] || 0;
  const sp2 = nominalSol.dualEstimates[con2Idx] || 0;

  // Each basic variable row gives: x_B_k + B^{-1}_{k, i1} * \Delta b1 + B^{-1}_{k, i2} * \Delta b2 >= 0
  const inequalities: TolerancePolygonInequality[] = [];

  const eps = 1e-4;

  // Perturb b1
  const prob1 = JSON.parse(JSON.stringify(problem)) as LPProblem;
  prob1.constraints[con1Idx].rhs += eps;
  const sol1 = solveLP(prob1);

  // Perturb b2
  const prob2 = JSON.parse(JSON.stringify(problem)) as LPProblem;
  prob2.constraints[con2Idx].rhs += eps;
  const sol2 = solveLP(prob2);

  nominalSol.basis.forEach((bIdx, rIdx) => {
    const xBk = nominalSol.solution[bIdx] || 0;
    const varName =
      bIdx < n ? problem.variables[bIdx]?.name || `x_${bIdx + 1}` : `s_${bIdx - n + 1}`;

    const xBk1 = sol1.solution[bIdx] || 0;
    const xBk2 = sol2.solution[bIdx] || 0;

    const coeff1 = Number(((xBk1 - xBk) / eps).toFixed(4));
    const coeff2 = Number(((xBk2 - xBk) / eps).toFixed(4));

    if (Math.abs(coeff1) > 1e-4 || Math.abs(coeff2) > 1e-4) {
      const sign1 = coeff1 >= 0 ? '+' : '-';
      const sign2 = coeff2 >= 0 ? '+' : '-';
      inequalities.push({
        rowIdx: rIdx,
        basicVarName: varName,
        constant: Number(xBk.toFixed(2)),
        coeff1,
        coeff2,
        formula: `${xBk.toFixed(2)} ${sign1} ${Math.abs(coeff1).toFixed(2)} \\Delta b_1 ${sign2} ${Math.abs(
          coeff2
        ).toFixed(2)} \\Delta b_2 \\ge 0`,
      });
    }
  });

  // Calculate bounding box and polygon vertices by sampling
  const range = 20;
  const gridSteps = 25;
  const validPoints: [number, number][] = [];

  for (let gx = -range; gx <= range; gx += range / gridSteps) {
    for (let gy = -range; gy <= range; gy += range / gridSteps) {
      let isInside = true;
      for (const ineq of inequalities) {
        if (ineq.constant + ineq.coeff1 * gx + ineq.coeff2 * gy < -1e-4) {
          isInside = false;
          break;
        }
      }
      if (isInside) {
        validPoints.push([Number(gx.toFixed(1)), Number(gy.toFixed(1))]);
      }
    }
  }

  // 100% Rule Allowable Single Bounds
  let r1Max = 10;
  let r1Min = -10;
  let r2Max = 10;
  let r2Min = -10;

  inequalities.forEach((ineq) => {
    if (Math.abs(ineq.coeff1) > 1e-4 && Math.abs(ineq.coeff2) < 1e-4) {
      const limit = -ineq.constant / ineq.coeff1;
      if (ineq.coeff1 > 0) r1Min = Math.max(r1Min, limit);
      else r1Max = Math.min(r1Max, limit);
    }
    if (Math.abs(ineq.coeff2) > 1e-4 && Math.abs(ineq.coeff1) < 1e-4) {
      const limit = -ineq.constant / ineq.coeff2;
      if (ineq.coeff2 > 0) r2Min = Math.max(r2Min, limit);
      else r2Max = Math.min(r2Max, limit);
    }
  });

  const hundredPercentRuleVertices: [number, number][] = [
    [r1Max * 0.8, 0],
    [0, r2Max * 0.8],
    [r1Min * 0.8, 0],
    [0, r2Min * 0.8],
  ];

  return {
    constraint1Idx: con1Idx,
    constraint2Idx: con2Idx,
    constraint1Name: con1.name || `约束 1`,
    constraint2Name: con2.name || `约束 2`,
    nominal1: con1.rhs,
    nominal2: con2.rhs,
    shadowPrice1: sp1,
    shadowPrice2: sp2,
    inequalities,
    polygonVertices: validPoints,
    hundredPercentRuleVertices,
    r1Max: Number(r1Max.toFixed(1)),
    r1Min: Number(r1Min.toFixed(1)),
    r2Max: Number(r2Max.toFixed(1)),
    r2Min: Number(r2Min.toFixed(1)),
  };
}
