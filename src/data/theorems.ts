import { TheoremProof } from '../types';

export const THEOREM_CARDS: TheoremProof[] = [
  {
    id: 'weak_duality',
    title: '弱对偶定理 (Weak Duality Theorem)',
    subtitle: '原问题与对偶问题目标函数值的单向有界性界限',
    statement:
      '设 x 为极大化原问题 (P: max c^T x, s.t. Ax ≤ b, x ≥ 0) 的任一可行解，y 为极小化对偶问题 (D: min b^T y, s.t. A^T y ≥ c, y ≥ 0) 的任一可行解，则必有：c^T x ≤ b^T y。',
    formula: 'c^T x \\le (A^T y)^T x = y^T A x = y^T (A x) \\le y^T b = b^T y',
    steps: [
      {
        stepNumber: 1,
        heading: '利用对偶可行性代入',
        math: 'c \\le A^T y \\implies c^T \\le y^T A',
        explanation:
          '因为 y 是对偶问题的可行解，根据对偶约束 A^T y ≥ c，两边转置可得 c^T ≤ y^T A。',
        insight: '这是将对偶可行性引入目标函数的第一步。',
      },
      {
        stepNumber: 2,
        heading: '利用原问题非负性右乘 x',
        math: 'x \\ge 0 \\implies c^T x \\le y^T A x',
        explanation:
          '由于 x ≥ 0（原变量非负），不等式两边右乘向量 x，不等号方向保持不变。',
        insight: '非负变量是保持不等式链条单向传递的数学锚点。',
      },
      {
        stepNumber: 3,
        heading: '结合律与原问题可行性代入',
        math: 'y^T (A x) \\le y^T b = b^T y \\quad (\\because Ax \\le b, y \\ge 0)',
        explanation:
          '利用矩阵乘法结合律 y^T (Ax)，再结合原问题约束 Ax ≤ b 及对偶变量非负 y ≥ 0，得到 y^T (Ax) ≤ y^T b = b^T y。',
        insight: '内积链条完整闭合，证得 c^T x ≤ b^T y！',
      },
    ],
    corollaries: [
      '推论 1（对偶界限）：对偶问题的任何可行解目标值 b^T y 都是原问题最大值 c^T x* 的一个严格上界 (Upper Bound)。',
      '推论 2（无界判定）：若原问题目标函数无界 (Unbounded, c^T x ➔ +∞)，则对偶问题必无可行解 (Infeasible)！',
      '推论 3（最优性充分条件）：若找到一对可行解 (x̄, ȳ) 满足 c^T x̄ = b^T ȳ，则 x̄ 必为原问题最优解，ȳ 必为对偶问题最优解。',
    ],
    economicIntuition:
      '厂长使用资源生产所得的任何合法利润（c^T x），绝对不可能超过外包收购商按影子价格买断全部现有资源的总成本（b^T y）。买断成本天然构成了企业利润的外部价值天花板。',
  },
  {
    id: 'strong_duality',
    title: '强对偶定理 (Strong Duality Theorem)',
    subtitle: '最优点处对偶间隙 (Duality Gap) 的完全闭合与价值守恒',
    statement:
      '若原问题 (P) 或对偶问题 (D) 之一存在有限最优解，则另一问题也必存在有限最优解，且两者的最优目标函数值严格相等：c^T x* = b^T y*。',
    formula: '\\max c^T x = \\min b^T y \\iff \\text{Duality Gap } \\Delta = b^T y^* - c^T x^* = 0',
    steps: [
      {
        stepNumber: 1,
        heading: '单纯形终表的基逆表示',
        math: 'z^* = c_B^T B^{-1} b',
        explanation:
          '设单纯形法求得原问题最优基矩阵为 B，最优基变量为 x_B = B^{-1} b，此时最优目标值为 z* = c_B^T x_B = c_B^T B^{-1} b。',
        insight: '单纯形终表已经隐式计算出了对偶向量。',
      },
      {
        stepNumber: 2,
        heading: '构造候选对偶解',
        math: 'y^* = (c_B^T B^{-1})^T \\implies (y^*)^T = c_B^T B^{-1}',
        explanation:
          '构造向量 y* = (B^{-1})^T c_B。此时对偶目标函数值为 b^T y* = (y^*)^T b = c_B^T B^{-1} b = z*。',
        insight: '构造的对偶目标值与原最优值完全一致。',
      },
      {
        stepNumber: 3,
        heading: '验证对偶可行性 (检验数非正性)',
        math: '\\sigma_j = c_j - c_B^T B^{-1} P_j \\le 0 \\implies A^T y^* \\ge c',
        explanation:
          '因为原问题在基 B 处已达最优，所有单纯形检验数 σ_j ≤ 0，即 c_j - (y^*)^T P_j ≤ 0 ➔ A^T y* ≥ c。且对于松弛变量检验数可推得 y* ≥ 0。',
        insight: 'y* 同时满足对偶可行性与目标值相等，定理得证！',
      },
    ],
    corollaries: [
      '推论 1：强对偶性排除了“原问题有有限最优解而对偶问题无解”的一切可能。',
      '推论 2：可以通过求解维度更小、约束更少的对偶问题，直接无损还原原问题的最优解。',
    ],
    economicIntuition:
      '在完全竞争与理想定价的市场均衡状态下，生产系统所创造的全部经济利润，刚好无缝分配给所消耗的全部生产要素（欧拉定理/零经济利润）。',
  },
  {
    id: 'complementary_slackness',
    title: '互补松弛定理 (Complementary Slackness Theorem)',
    subtitle: '非零变量与紧约束的精准正交互斥法则',
    statement:
      '设 x* 与 y* 分别为原问题和对偶问题的可行解，则它们为各自最优解的充要条件是满足互补松弛条件：对于所有 i, j，有 x_j* · (A^T y* - c)_j = 0 且 y_i* · (b - A x*)_i = 0。',
    formula: 'x_j^* \\cdot (A^T y^* - c)_j = 0, \\quad y_i^* \\cdot (A x^* - b)_i = 0 \\quad (\\forall i, j)',
    steps: [
      {
        stepNumber: 1,
        heading: '展开对偶间隙差值',
        math: 'b^T y^* - c^T x^* = y^{*T} b - y^{*T} A x^* + y^{*T} A x^* - c^T x^*',
        explanation:
          '在弱对偶差式中插入交叉项 y^{*T} A x*，拆分为两项之和：y^{*T}(b - Ax*) + (y^{*T} A - c^T)x*。',
        insight: '将整体间隙转化为约束松弛与变量的积。',
      },
      {
        stepNumber: 2,
        heading: '利用强对偶性令差值为 0',
        math: '\\sum_{i} y_i^* (b_i - A_i x^*) + \\sum_{j} (A_j^T y^* - c_j) x_j^* = 0',
        explanation:
          '根据强对偶定理，最优时 b^T y* - c^T x* = 0。而由于 x* ≥ 0, y* ≥ 0 且满足各自约束，两组求和中的每一个乘积项都 ≥ 0。',
        insight: '若干个非负数之和等于 0，则每一个单项必须全部严格等于 0！',
      },
    ],
    corollaries: [
      '极简判定法则 1（资源富余 ➔ 影子价格为零）：若第 i 种资源有剩余 (Ax*)_i < b_i，则对应影子价格必有 y_i* = 0。',
      '极简判定法则 2（影子价格大于零 ➔ 资源必耗尽）：若 y_i* > 0，则对应约束必取等号 (Ax*)_i = b_i (紧约束)。',
      '极简判定法则 3（投入生产 ➔ 边际利润无亏损）：若第 j 种产品投产 x_j* > 0，则消耗资源的影子成本恰好等于该产品售价 (A^T y*)_j = c_j。',
    ],
    economicIntuition:
      '“免费品没有影子价值，有价值的资源绝不浪费”。如果某种原材料在仓库里堆积用不完，企业多买一吨该原料对增加总利润的边际贡献为0。',
  },
  {
    id: 'shadow_price_theorem',
    title: '影子价格与灵敏度分析定理 (Sensitivity & Envelope Theorem)',
    subtitle: '对偶变量与最优目标关于资源限量 b_i 的边际导数关系',
    statement:
      '在非退化最优基的前提下，最优目标函数值 z*(b) 关于资源限量向量 b 的偏导数恰好等于对偶变量的最优解 y*：\\frac{\\partial z^*}{\\partial b_i} = y_i^*。',
    formula: '\\nabla_b z^*(b) = y^* \\implies \\frac{\\partial z^*}{\\partial b_i} = y_i^*',
    steps: [
      {
        stepNumber: 1,
        heading: '目标函数对 b 的显式表达',
        math: 'z^*(b) = c_B^T B^{-1} b',
        explanation:
          '只要扰动 Δb 不改变最优基 B 的可行性 (即 B^{-1}(b + Δb) ≥ 0 仍然成立)，最优基变量仍由 B 给出。',
        insight: '在基不变区间内，最优目标值是 b 的严格线性函数。',
      },
      {
        stepNumber: 2,
        heading: '求偏导与识别对偶向量',
        math: '\\frac{\\partial z^*}{\\partial b_i} = c_B^T B^{-1} e_i = (c_B^T B^{-1})_i = y_i^*',
        explanation:
          '对 b_i 求一阶偏导数，直接得到 c_B^T B^{-1} 的第 i 个分量，而这正是对偶变量 y_i* 的精确定义。',
        insight: '建立了微积分边际分析与线性代数单纯形基的完美桥梁。',
      },
    ],
    corollaries: [
      '区间分段线性性：z*(b) 是关于 b 的分段线性凹函数 (Piecewise Linear Concave Function)。',
      '边际效益递减：随着某种资源 b_i 持续增加，其影子价格 y_i* 呈单调非增阶跃下降，直至降为 0。',
    ],
    economicIntuition:
      '影子价格是企业的“内部边际机会成本”。当外部采购价低于影子价格时，增购该资源必能扩大利润；当外部采购价高于影子价格时，继续采购将导致亏损。',
  },
];

export const SOB_TABLE = [
  {
    primalMax: '第 i 个约束为 ≤ (资源上限)',
    dualMin: '第 i 个对偶变量 y_i ≥ 0 (正常/Sensible)',
    type: '标准对称',
  },
  {
    primalMax: '第 i 个约束为 ≥ (最低要求)',
    dualMin: '第 i 个对偶变量 y_i ≤ 0 (反向/Odd)',
    type: '非对称',
  },
  {
    primalMax: '第 i 个约束为 = (严格等式)',
    dualMin: '第 i 个对偶变量 y_i 无约束/自由 (Bizarre)',
    type: '等式对自由',
  },
  {
    primalMax: '第 j 个变量 x_j ≥ 0 (正常非负)',
    dualMin: '第 j 个对偶约束为 ≥ (标准下界)',
    type: '标准对称',
  },
  {
    primalMax: '第 j 个变量 x_j ≤ 0 (反向非正)',
    dualMin: '第 j 个对偶约束为 ≤ (反向上界)',
    type: '非对称',
  },
  {
    primalMax: '第 j 个变量 x_j 无约束/自由',
    dualMin: '第 j 个对偶约束为 = (严格等式)',
    type: '自由对等式',
  },
];
