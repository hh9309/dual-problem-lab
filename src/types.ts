export type OptimizationType = 'max' | 'min';
export type ConstraintOperator = '<=' | '>=' | '=';
export type VariableBoundType = 'non-negative' | 'non-positive' | 'free'; // >= 0, <= 0, free

export interface Constraint {
  id: string;
  name?: string;
  coefficients: number[]; // A_i
  operator: ConstraintOperator;
  rhs: number; // b_i
  unit?: string;
}

export interface VariableMeta {
  id: string;
  name: string;
  bound: VariableBoundType;
  cost: number; // c_j in primal objective
  unit?: string;
}

export interface LPProblem {
  id: string;
  name: string;
  description: string;
  type: OptimizationType;
  variables: VariableMeta[];
  constraints: Constraint[];
}

export interface DualVariableMeta {
  id: string;
  name: string;
  bound: VariableBoundType;
  cost: number; // maps to primal b_i
  sourceConstraintId: string;
  sourceConstraintName: string;
}

export interface DualConstraint {
  id: string;
  coefficients: number[]; // maps to A_j^T
  operator: ConstraintOperator;
  rhs: number; // maps to c_j
  sourceVariableId: string;
  sourceVariableName: string;
}

export interface DualProblem {
  type: OptimizationType;
  variables: DualVariableMeta[];
  constraints: DualConstraint[];
  primalToDualMap: {
    primalObjectiveToDualRhs: { [varIdx: number]: number };
    primalRhsToDualObjective: { [conIdx: number]: number };
    primalConstraintToDualVarBound: { [conIdx: number]: string };
    primalVarBoundToDualConstraintOp: { [varIdx: number]: string };
  };
}

export interface SimplexTableau {
  iteration: number;
  basis: number[]; // indices of basic variables (0..n-1)
  basisNames: string[];
  cb: number[]; // objective coefficients of basic variables
  varNames: string[];
  c: number[]; // full objective coefficients vector
  matrix: number[][]; // [row][col] including identity slack columns
  rhs: number[]; // RHS values
  reducedCosts: number[]; // 检验数 \sigma_j = c_j - z_j (or z_j - c_j depending on convention)
  objectiveValue: number;
  pivotRow: number | null;
  pivotCol: number | null;
  pivotValue: number | null;
  thetaRatios: (number | null)[];
  isOptimal: boolean;
  isUnbounded: boolean;
  isInfeasible: boolean;
  explanation: string;
  dualEstimates: number[]; // dual variables y_i values extracted from tableau
}

export interface Point2D {
  x: number;
  y: number;
}

export interface FeasiblePolygon2D {
  vertices: Point2D[];
  edges: { p1: Point2D; p2: Point2D; constraintIdx: number; equation: string }[];
  isBounded: boolean;
  optimalVertex: Point2D | null;
  optimalValue: number | null;
  allIntersections: { point: Point2D; isFeasible: boolean; constraintIndices: number[] }[];
}

export interface ShadowPriceItem {
  constraintId: string;
  constraintName: string;
  currentRHS: number;
  shadowPrice: number; // y_i^*
  slack: number;
  allowableMin: number;
  allowableMax: number;
  status: 'binding' | 'non-binding';
  economicMeaning: string;
}

export interface CostSensitivityItem {
  variableId: string;
  variableName: string;
  currentCost: number;
  reducedCost: number;
  allowableMin: number;
  allowableMax: number;
  status: 'basic' | 'non-basic';
  economicMeaning: string;
}

export interface SensitivityReport {
  shadowPrices: ShadowPriceItem[];
  costSensitivities: CostSensitivityItem[];
  hundredPercentRule: {
    rhsRatioSum: number;
    rhsIsValid: boolean;
    costRatioSum: number;
    costIsValid: boolean;
  };
}

export interface CaseStudy {
  id: string;
  title: string;
  category: string;
  icon: string;
  summary: string;
  storyContext: string;
  primalScenario: {
    actor: string;
    goal: string;
    decisionVariables: string[];
    resources: string[];
  };
  dualScenario: {
    actor: string;
    goal: string;
    shadowPricesMeaning: string;
    arbitrageInterpretation: string;
  };
  defaultProblem: LPProblem;
  keyInsights: string[];
}

export interface TheoremProof {
  id: string;
  title: string;
  subtitle: string;
  statement: string;
  formula: string;
  steps: {
    stepNumber: number;
    heading: string;
    math: string;
    explanation: string;
    insight: string;
  }[];
  corollaries: string[];
  economicIntuition: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  isDiagnostic?: boolean;
}

export type LLMModelType = 'gemini-3-flash' | 'deepseek-v4-pro';

export interface LLMSettings {
  model: LLMModelType;
  apiKey: string;
  customEndpoint?: string;
}
