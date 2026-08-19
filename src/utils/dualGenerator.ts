import {
  LPProblem,
  DualProblem,
  DualVariableMeta,
  DualConstraint,
  ConstraintOperator,
  VariableBoundType,
  OptimizationType,
} from '../types';

/**
 * Transforms an arbitrary Primal Linear Program into its accurate Dual counterpart
 */
export function generateDualProblem(primal: LPProblem): DualProblem {
  const isPrimalMax = primal.type === 'max';
  const dualType: OptimizationType = isPrimalMax ? 'min' : 'max';

  // 1. Dual Variables map to Primal Constraints
  const dualVariables: DualVariableMeta[] = primal.constraints.map((con, idx) => {
    let bound: VariableBoundType = 'non-negative';

    if (isPrimalMax) {
      if (con.operator === '<=') bound = 'non-negative'; // y_i >= 0
      else if (con.operator === '>=') bound = 'non-positive'; // y_i <= 0
      else bound = 'free'; // y_i is free
    } else {
      // Primal is min
      if (con.operator === '>=') bound = 'non-negative'; // y_i >= 0
      else if (con.operator === '<=') bound = 'non-positive'; // y_i <= 0
      else bound = 'free'; // y_i is free
    }

    return {
      id: `y_${idx + 1}`,
      name: `y_{${idx + 1}}`,
      bound,
      cost: con.rhs, // Dual cost = Primal RHS
      sourceConstraintId: con.id,
      sourceConstraintName: con.name || `约束 ${idx + 1}`,
    };
  });

  // 2. Dual Constraints map to Primal Variables
  const dualConstraints: DualConstraint[] = primal.variables.map((v, j) => {
    // Coefficients are j-th column of A (transpose row)
    const coeffs = primal.constraints.map((con) => con.coefficients[j] ?? 0);

    let operator: ConstraintOperator = '>=';

    if (isPrimalMax) {
      if (v.bound === 'non-negative') operator = '>='; // A^T y >= c
      else if (v.bound === 'non-positive') operator = '<=';
      else operator = '=';
    } else {
      // Primal is min
      if (v.bound === 'non-negative') operator = '<='; // A^T y <= c
      else if (v.bound === 'non-positive') operator = '>=';
      else operator = '=';
    }

    return {
      id: `dual_con_${j + 1}`,
      coefficients: coeffs,
      operator,
      rhs: v.cost, // Dual RHS = Primal Cost
      sourceVariableId: v.id,
      sourceVariableName: v.name,
    };
  });

  // 3. Mapping metadata
  const primalObjectiveToDualRhs: { [varIdx: number]: number } = {};
  primal.variables.forEach((v, idx) => {
    primalObjectiveToDualRhs[idx] = v.cost;
  });

  const primalRhsToDualObjective: { [conIdx: number]: number } = {};
  primal.constraints.forEach((con, idx) => {
    primalRhsToDualObjective[idx] = con.rhs;
  });

  const primalConstraintToDualVarBound: { [conIdx: number]: string } = {};
  primal.constraints.forEach((con, idx) => {
    primalConstraintToDualVarBound[idx] = `${con.operator} ${con.rhs} ➔ ${dualVariables[idx]?.bound}`;
  });

  const primalVarBoundToDualConstraintOp: { [varIdx: number]: string } = {};
  primal.variables.forEach((v, idx) => {
    primalVarBoundToDualConstraintOp[idx] = `${v.bound} ➔ ${dualConstraints[idx]?.operator} ${v.cost}`;
  });

  return {
    type: dualType,
    variables: dualVariables,
    constraints: dualConstraints,
    primalToDualMap: {
      primalObjectiveToDualRhs,
      primalRhsToDualObjective,
      primalConstraintToDualVarBound,
      primalVarBoundToDualConstraintOp,
    },
  };
}

/**
 * Generate standard LaTeX formula for Primal Problem
 */
export function getPrimalLatex(primal: LPProblem): string {
  const opt = primal.type === 'max' ? '\\max' : '\\min';
  const objTerms = primal.variables
    .map((v, i) => {
      const sign = v.cost >= 0 ? (i > 0 ? '+' : '') : '-';
      const absVal = Math.abs(v.cost);
      const coef = absVal === 1 ? '' : absVal.toString();
      return `${sign} ${coef} x_{${i + 1}}`;
    })
    .join(' ');

  const constraintsLatex = primal.constraints
    .map((c) => {
      const lhs = c.coefficients
        .map((a, j) => {
          if (a === 0) return '';
          const sign = a > 0 ? (j > 0 ? '+' : '') : '-';
          const absVal = Math.abs(a);
          const coef = absVal === 1 ? '' : absVal.toString();
          return `${sign} ${coef} x_{${j + 1}}`;
        })
        .filter(Boolean)
        .join(' ');
      const op = c.operator === '<=' ? '\\le' : c.operator === '>=' ? '\\ge' : '=';
      return `${lhs || '0'} ${op} ${c.rhs}`;
    })
    .join(' \\\\\n');

  const boundsLatex = primal.variables
    .map((v, i) => {
      if (v.bound === 'non-negative') return `x_{${i + 1}} \\ge 0`;
      if (v.bound === 'non-positive') return `x_{${i + 1}} \\le 0`;
      return `x_{${i + 1}} \\in \\mathbb{R}`;
    })
    .join(', ');

  return `\\begin{aligned}
${opt} \\quad & z = ${objTerms} \\\\
\\text{s.t.} \\quad & ${constraintsLatex} \\\\
& ${boundsLatex}
\\end{aligned}`;
}

/**
 * Generate standard LaTeX formula for Dual Problem
 */
export function getDualLatex(dual: DualProblem): string {
  const opt = dual.type === 'max' ? '\\max' : '\\min';
  const objTerms = dual.variables
    .map((v, i) => {
      const sign = v.cost >= 0 ? (i > 0 ? '+' : '') : '-';
      const absVal = Math.abs(v.cost);
      const coef = absVal === 1 ? '' : absVal.toString();
      return `${sign} ${coef} y_{${i + 1}}`;
    })
    .join(' ');

  const constraintsLatex = dual.constraints
    .map((c) => {
      const lhs = c.coefficients
        .map((a, j) => {
          if (a === 0) return '';
          const sign = a > 0 ? (j > 0 ? '+' : '') : '-';
          const absVal = Math.abs(a);
          const coef = absVal === 1 ? '' : absVal.toString();
          return `${sign} ${coef} y_{${j + 1}}`;
        })
        .filter(Boolean)
        .join(' ');
      const op = c.operator === '<=' ? '\\le' : c.operator === '>=' ? '\\ge' : '=';
      return `${lhs || '0'} ${op} ${c.rhs}`;
    })
    .join(' \\\\\n');

  const boundsLatex = dual.variables
    .map((v, i) => {
      if (v.bound === 'non-negative') return `y_{${i + 1}} \\ge 0`;
      if (v.bound === 'non-positive') return `y_{${i + 1}} \\le 0`;
      return `y_{${i + 1}} \\in \\mathbb{R}`;
    })
    .join(', ');

  return `\\begin{aligned}
${opt} \\quad & w = ${objTerms} \\\\
\\text{s.t.} \\quad & ${constraintsLatex} \\\\
& ${boundsLatex}
\\end{aligned}`;
}
