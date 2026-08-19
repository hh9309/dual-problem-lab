import { Point2D, Constraint, FeasiblePolygon2D, LPProblem } from '../types';

/**
 * Format numbers cleanly: integer if whole, or precise fraction/decimal
 */
export function formatNumber(val: number, precision: number = 2): string {
  if (Math.abs(val) < 1e-9) return '0';
  if (Math.abs(val - Math.round(val)) < 1e-7) {
    return Math.round(val).toString();
  }

  // Check simple fractions (e.g. 1/2, 1/3, 2/3, 1/4, 3/4, 1/5...)
  const tolerance = 1e-4;
  for (let den = 2; den <= 12; den++) {
    const num = Math.round(val * den);
    if (Math.abs(val - num / den) < tolerance) {
      return `${num}/${den}`;
    }
  }

  return Number(val.toFixed(precision)).toString();
}

/**
 * Formats a linear expression string, e.g. "3x₁ + 2x₂" or "4y₁ - 5y₂"
 */
export function formatLinearExpr(coeffs: number[], varNames: string[]): string {
  const parts: string[] = [];
  coeffs.forEach((c, idx) => {
    if (Math.abs(c) < 1e-9) return;
    const varName = varNames[idx] || `x_{${idx + 1}}`;
    const absC = Math.abs(c);
    const sign = c < 0 ? '-' : parts.length > 0 ? '+' : '';
    const coefStr = Math.abs(absC - 1) < 1e-9 ? '' : formatNumber(absC);
    parts.push(`${sign} ${coefStr}${varName}`.trim());
  });
  return parts.length === 0 ? '0' : parts.join(' ');
}

/**
 * Computes intersection of two 2D lines: a1*x + b1*y = c1 and a2*x + b2*y = c2
 */
export function intersect2DLines(
  a1: number,
  b1: number,
  c1: number,
  a2: number,
  b2: number,
  c2: number
): Point2D | null {
  const det = a1 * b2 - a2 * b1;
  if (Math.abs(det) < 1e-9) return null; // Parallel or coincident
  const x = (c1 * b2 - c2 * b1) / det;
  const y = (a1 * c2 - a2 * c1) / det;
  return { x, y };
}

/**
 * Checks if a 2D point satisfies all constraints and non-negativity (with tolerance)
 */
export function isPoint2DFeasible(
  p: Point2D,
  constraints: Constraint[],
  allowNegativeX: boolean = false,
  allowNegativeY: boolean = false,
  tolerance: number = 1e-7
): boolean {
  if (!allowNegativeX && p.x < -tolerance) return false;
  if (!allowNegativeY && p.y < -tolerance) return false;

  for (const c of constraints) {
    const a1 = c.coefficients[0] || 0;
    const a2 = c.coefficients[1] || 0;
    const lhs = a1 * p.x + a2 * p.y;
    if (c.operator === '<=' && lhs > c.rhs + tolerance) return false;
    if (c.operator === '>=' && lhs < c.rhs - tolerance) return false;
    if (c.operator === '=' && Math.abs(lhs - c.rhs) > tolerance) return false;
  }
  return true;
}

/**
 * Computes 2D Feasible Polygon given constraints and bounding box
 */
export function compute2DFeasiblePolygon(
  problem: LPProblem,
  maxExtent: number = 30
): FeasiblePolygon2D {
  // Line list includes standard constraints + coordinate boundary lines
  interface LineSpec {
    a: number;
    b: number;
    c: number;
    constraintIdx: number;
    name: string;
  }

  const lines: LineSpec[] = [];

  // Coordinate axes & bounding box
  lines.push({ a: 1, b: 0, c: 0, constraintIdx: -1, name: 'x₁ ≥ 0' });
  lines.push({ a: 0, b: 1, c: 0, constraintIdx: -2, name: 'x₂ ≥ 0' });
  lines.push({ a: 1, b: 0, c: maxExtent, constraintIdx: -3, name: `x₁ ≤ ${maxExtent}` });
  lines.push({ a: 0, b: 1, c: maxExtent, constraintIdx: -4, name: `x₂ ≤ ${maxExtent}` });

  problem.constraints.forEach((con, idx) => {
    const a1 = con.coefficients[0] || 0;
    const a2 = con.coefficients[1] || 0;
    lines.push({
      a: a1,
      b: a2,
      c: con.rhs,
      constraintIdx: idx,
      name: con.name || `约束 ${idx + 1}`,
    });
  });

  const allIntersections: { point: Point2D; isFeasible: boolean; constraintIndices: number[] }[] = [];
  const candidatePoints: Point2D[] = [];

  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const p = intersect2DLines(
        lines[i].a,
        lines[i].b,
        lines[i].c,
        lines[j].a,
        lines[j].b,
        lines[j].c
      );
      if (p) {
        // Clamp to positive space within window
        const feasible = isPoint2DFeasible(p, problem.constraints, false, false, 1e-5) &&
                         p.x >= -1e-5 && p.y >= -1e-5 &&
                         p.x <= maxExtent + 1e-5 && p.y <= maxExtent + 1e-5;

        allIntersections.push({
          point: p,
          isFeasible: feasible,
          constraintIndices: [lines[i].constraintIdx, lines[j].constraintIdx],
        });

        if (feasible) {
          // Prevent duplicates
          const already = candidatePoints.some(
            (cp) => Math.hypot(cp.x - p.x, cp.y - p.y) < 1e-4
          );
          if (!already) {
            candidatePoints.push(p);
          }
        }
      }
    }
  }

  if (candidatePoints.length === 0) {
    return {
      vertices: [],
      edges: [],
      isBounded: true,
      optimalVertex: null,
      optimalValue: null,
      allIntersections,
    };
  }

  // Sort candidate vertices in counterclockwise order around centroid
  const center = candidatePoints.reduce(
    (acc, p) => ({ x: acc.x + p.x / candidatePoints.length, y: acc.y + p.y / candidatePoints.length }),
    { x: 0, y: 0 }
  );

  const sortedVertices = [...candidatePoints].sort((p1, p2) => {
    const angle1 = Math.atan2(p1.y - center.y, p1.x - center.x);
    const angle2 = Math.atan2(p2.y - center.y, p2.x - center.x);
    return angle1 - angle2;
  });

  // Calculate optimal vertex
  const c1 = problem.variables[0]?.cost || 0;
  const c2 = problem.variables[1]?.cost || 0;
  const isMax = problem.type === 'max';

  let optimalVertex: Point2D | null = null;
  let optimalValue: number | null = null;

  sortedVertices.forEach((v) => {
    const val = c1 * v.x + c2 * v.y;
    if (optimalValue === null) {
      optimalValue = val;
      optimalVertex = v;
    } else if (isMax && val > optimalValue + 1e-6) {
      optimalValue = val;
      optimalVertex = v;
    } else if (!isMax && val < optimalValue - 1e-6) {
      optimalValue = val;
      optimalVertex = v;
    }
  });

  // Construct edges
  const edges = sortedVertices.map((v, i) => {
    const nextV = sortedVertices[(i + 1) % sortedVertices.length];
    return {
      p1: v,
      p2: nextV,
      constraintIdx: -1,
      equation: '',
    };
  });

  return {
    vertices: sortedVertices,
    edges,
    isBounded: true,
    optimalVertex,
    optimalValue,
    allIntersections,
  };
}
