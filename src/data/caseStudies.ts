import { CaseStudy } from '../types';

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'case_1_production',
    title: '生产计划与资源最优分配',
    category: '制造业与运筹调度',
    icon: 'Factory',
    summary: '制造工厂利润极大化 vs. 竞争对手收购资源的最高估值定价',
    storyContext:
      '一家精密机械厂生产两款产品：高精度零件 A ($x_1$) 与智能传感器 B ($x_2$)。生产受到机加工机时 (Constraint 1) 和质检工时 (Constraint 2) 的严格限制。与此对偶的是：一家收购方打算买断工厂的全部设备工时与工人工时，收购方如何为每小时工时报出影子底价 ($y_1, y_2$)，使得既能让厂长愿意出让，又使总收购成本极小化？',
    primalScenario: {
      actor: '机械厂厂长 (生产决策者)',
      goal: '合理排产零件 A 与传感器 B，使工厂总净利润极大化 (max 3x₁ + 5x₂)',
      decisionVariables: [
        'x₁: 高精度零件 A 的日生产件数 (件/天，单件利润 3 万元)',
        'x₂: 智能传感器 B 的日生产件数 (件/天，单件利润 5 万元)',
      ],
      resources: [
        '机加工工时: 零件A需 1h，传感器B需 2h，每日上限 16 小时 (x₁ + 2x₂ ≤ 16)',
        '质检装配工时: 零件A需 3h，传感器B需 2h，每日上限 24 小时 (3x₁ + 2x₂ ≤ 24)',
        '原材料供应限制: 零件A需 1 吨，上限 6 吨 (x₁ ≤ 6)',
      ],
    },
    dualScenario: {
      actor: '外包收购商 / 资源估价师',
      goal: '为工厂的机加工工时与质检工时设定影子价格 (min 16y₁ + 24y₂ + 6y₃)',
      shadowPricesMeaning:
        'y₁*: 机加工每小时的边际利润贡献 (影子价格)；y₂*: 质检每小时的边际利润贡献。',
      arbitrageInterpretation:
        '若收购方给出的单位机加工价格 y₁ 与质检价格 y₂ 满足 y₁ + 3y₂ ≥ 3 (不低于A的利润) 且 2y₁ + 2y₂ ≥ 5 (不低于B的利润)，厂长才会接受外包转让。强对偶定理证明：厂长排产的最大利润恰好等于收购方的最小买断成本！',
    },
    defaultProblem: {
      id: 'case_1_problem',
      name: '精密机械生产排产原问题',
      description: 'max z = 3x₁ + 5x₂ s.t. x₁ + 2x₂ ≤ 16, 3x₁ + 2x₂ ≤ 24, x₁ ≤ 6',
      type: 'max',
      variables: [
        { id: 'x1', name: 'x₁ (零件A)', bound: 'non-negative', cost: 3, unit: '件' },
        { id: 'x2', name: 'x₂ (传感器B)', bound: 'non-negative', cost: 5, unit: '件' },
      ],
      constraints: [
        {
          id: 'c1',
          name: '机加工工时',
          coefficients: [1, 2],
          operator: '<=',
          rhs: 16,
          unit: '小时',
        },
        {
          id: 'c2',
          name: '质检装配工时',
          coefficients: [3, 2],
          operator: '<=',
          rhs: 24,
          unit: '小时',
        },
        {
          id: 'c3',
          name: '专用原料上限',
          coefficients: [1, 0],
          operator: '<=',
          rhs: 6,
          unit: '吨',
        },
      ],
    },
    keyInsights: [
      '紧约束（机加工工时与质检工时全部耗尽）对应的对偶变量 y₁* > 0, y₂* > 0，具备正的影子价格。',
      '原料上限未耗尽（松弛量 > 0），根据互补松弛定理，其影子价格 y₃* 必然严格为 0。',
      '强对偶性揭示了“内部最优生产效益”与“外部资源机会成本”的完全等价。',
    ],
  },
  {
    id: 'case_2_diet',
    title: '配料饮食成本极小化 (Stigler Diet)',
    category: '营养学与生物医药',
    icon: 'Utensils',
    summary: '满足每日人体营养最低需求的总膳食花费极小化 vs. 维生素药剂商定价',
    storyContext:
      '乔治·斯蒂格勒 (George Stigler) 经典的膳食配方问题：如何在燕麦 ($x_1$) 与牛奶 ($x_2$) 之间进行搭配，以最低成本满足人体对蛋白质与钙质的每日最低生理摄入标准？对偶视角：一家制药公司提炼了纯维生素片和纯钙片，药剂师如何为每克蛋白质与每毫克钙质定价 ($y_1, y_2$)，使消费者乐意购买药片替代食物，且制药商营收最大化？',
    primalScenario: {
      actor: '营养师 / 消费者',
      goal: '以最低金钱成本购买食物，满足蛋白质与钙质摄入 (min 2x₁ + 3x₂)',
      decisionVariables: [
        'x₁: 每日燕麦摄入份数 (单价 2 元/份)',
        'x₂: 每日纯牛奶摄入份数 (单价 3 元/份)',
      ],
      resources: [
        '蛋白质最低需求: 燕麦含2单位，牛奶含1单位，每日需求 ≥ 8单位 (2x₁ + x₂ ≥ 8)',
        '钙质最低需求: 燕麦含1单位，牛奶含3单位，每日需求 ≥ 9单位 (x₁ + 3x₂ ≥ 9)',
      ],
    },
    dualScenario: {
      actor: '保健品合成药厂',
      goal: '为纯蛋白质素与纯钙质片定价，追求总销售额最大化 (max 8y₁ + 9y₂)',
      shadowPricesMeaning:
        'y₁*: 补充每单位人体蛋白质的边际健康/经济价值；y₂*: 补充每单位钙质的边际价值。',
      arbitrageInterpretation:
        '药厂制定的价格必须满足“无套利条件”：合成一份燕麦所含养分的药价 2y₁ + y₂ 不能超过燕麦真实单价 2元，合成牛奶养分药价 y₁ + 3y₂ ≤ 3元。',
    },
    defaultProblem: {
      id: 'case_2_problem',
      name: '膳食营养极小化原问题',
      description: 'min z = 2x₁ + 3x₂ s.t. 2x₁ + x₂ ≥ 8, x₁ + 3x₂ ≥ 9',
      type: 'min',
      variables: [
        { id: 'x1', name: 'x₁ (燕麦)', bound: 'non-negative', cost: 2, unit: '份' },
        { id: 'x2', name: 'x₂ (牛奶)', bound: 'non-negative', cost: 3, unit: '份' },
      ],
      constraints: [
        {
          id: 'c1',
          name: '蛋白质每日底线',
          coefficients: [2, 1],
          operator: '>=',
          rhs: 8,
          unit: '单位',
        },
        {
          id: 'c2',
          name: '钙质每日底线',
          coefficients: [1, 3],
          operator: '>=',
          rhs: 9,
          unit: '单位',
        },
      ],
    },
    keyInsights: [
      '对偶问题的最优解给出了营养素的内生价值定价 (Shadow Valuation of Nutrients)。',
      '如果某种食物未被选入最优食谱（x* = 0），则其药片替代价值严格小于其实际市场售价。',
    ],
  },
  {
    id: 'case_3_transportation',
    title: '物流运输问题与位势对偶求解',
    category: '现代物流与供应链',
    icon: 'Truck',
    summary: '多产地到多销地的最低总运费 vs. 承运商区域提货-交付位势定价',
    storyContext:
      'Hitchcock-Koopmans 经典运输模型：供电站/仓库 A1 与 A2 往分销中心 B1 与 B2 调配物资，总运费为 $\\sum c_{ij} x_{ij}$。对偶问题由物流承运中介提出：在产地以价格 $u_i$ 提货，并在销地以价格 $v_j$ 卸货交付，中介如何制定各站点的位势价格 ($u_i, v_j$)，使得任意线路的运费差价 $v_j - u_i \\le c_{ij}$，且中介总毛利最大化？',
    primalScenario: {
      actor: '供应链总调度官',
      goal: '满足各地供需的前提下，调度各路段运量，最小化总物流吨公里费用',
      decisionVariables: [
        'x₁₁: 产地1 ➔ 销地1 运输量 (单价 4元/吨)',
        'x₁₂: 产地1 ➔ 销地2 运输量 (单价 7元/吨)',
        'x₂₁: 产地2 ➔ 销地1 运输量 (单价 3元/吨)',
        'x₂₂: 产地2 ➔ 销地2 运输量 (单价 5元/吨)',
      ],
      resources: [
        '产地1 供给上限: x₁₁ + x₁₂ ≤ 10',
        '产地2 供给上限: x₂₁ + x₂₂ ≤ 15',
        '销地1 需求保障: x₁₁ + x₂₁ ≥ 12',
        '销地2 需求保障: x₁₂ + x₂₂ ≥ 13',
      ],
    },
    dualScenario: {
      actor: '第三方承运物流银行',
      goal: '制定产地收购位势 u_i 与销地交付位势 v_j，实现无套利套现最大化',
      shadowPricesMeaning:
        'u_i 表示产地 i 的物资坑口影子价格，v_j 表示销地 j 的物资终端影子价格。',
      arbitrageInterpretation:
        '若 v_j - u_i = c_{ij}，该线路上货物发生实际流动（互补松弛）；若 v_j - u_i < c_{ij}，该路线运费过高，绝不走货！',
    },
    defaultProblem: {
      id: 'case_3_problem',
      name: '2×2 简明运输调度原问题',
      description: 'min z = 4x₁ + 7x₂ + 3x₃ + 5x₄ s.t. x₁+x₂≤10, x₃+x₄≤15, x₁+x₃≥12, x₂+x₄≥13',
      type: 'min',
      variables: [
        { id: 'x11', name: 'x₁₁ (A1➔B1)', bound: 'non-negative', cost: 4 },
        { id: 'x12', name: 'x₁₂ (A1➔B2)', bound: 'non-negative', cost: 7 },
        { id: 'x21', name: 'x₂₁ (A2➔B1)', bound: 'non-negative', cost: 3 },
        { id: 'x22', name: 'x₂₂ (A2➔B2)', bound: 'non-negative', cost: 5 },
      ],
      constraints: [
        { id: 's1', name: '产地1供应量', coefficients: [1, 1, 0, 0], operator: '<=', rhs: 10 },
        { id: 's2', name: '产地2供应量', coefficients: [0, 0, 1, 1], operator: '<=', rhs: 15 },
        { id: 'd1', name: '销地1需求量', coefficients: [1, 0, 1, 0], operator: '>=', rhs: 12 },
        { id: 'd2', name: '销地2需求量', coefficients: [0, 1, 0, 1], operator: '>=', rhs: 13 },
      ],
    },
    keyInsights: [
      '位势法（MODI Method）本质上就是在单纯形迭代中实时计算对偶乘子 u_i 与 v_j。',
      '检验数 σ_{ij} = c_{ij} - (v_j - u_i) 严格代表了实际运费与对偶利差之间的偏离。',
    ],
  },
  {
    id: 'case_4_maxflow',
    title: '网络最大流与最小割定理 (Max-Flow Min-Cut)',
    category: '图论与网络通信',
    icon: 'Network',
    summary: '信道网络容量最大吞吐量 vs. 阻塞网络所有通路的最小瓶颈割集容量',
    storyContext:
      '从源点 s 到汇点 t 的通信网络中，每条光纤链路存在带宽上限。最大流问题寻求从 s 到 t 的最大数据包发送速率。对偶理论惊人地揭示出：其对偶问题就是将节点集划分为两个互斥子集 S 与 T，且切断跨割集光纤所需的总代价最小化。强对偶定理在此给出了图论中著名的 Ford-Fulkerson 最大流最小割定理的终极证明！',
    primalScenario: {
      actor: '网络架构师',
      goal: '在满足每条光缆容量限制与中间节点流守恒的前提下，使总流速极大化',
      decisionVariables: [
        'f_sa: 链路 s➔a 流量 (容量 10 Gbps)',
        'f_sb: 链路 s➔b 流量 (容量 8 Gbps)',
        'f_ab: 链路 a➔b 流量 (容量 5 Gbps)',
        'f_at: 链路 a➔t 流量 (容量 7 Gbps)',
        'f_bt: 链路 b➔t 流量 (容量 10 Gbps)',
      ],
      resources: [
        '容量约束: 5条链路各自的带宽上限 (f_e ≤ C_e)',
        '流量守恒: 节点 a: f_sa - f_ab - f_at = 0',
        '流量守恒: 节点 b: f_sb + f_ab - f_bt = 0',
      ],
    },
    dualScenario: {
      actor: '网络黑客 / 线路切割者',
      goal: '挑选一组割边集，以最小的总带宽代价将源点 s 与汇点 t 完全隔离',
      shadowPricesMeaning:
        '每条饱和链路的对偶变量 y_e* = 1 表示该链路属于最小割集（瓶颈边）；未饱和链路 y_e* = 0。',
      arbitrageInterpretation:
        '对偶问题的 0-1 整数性由全单模矩阵 (Totally Unimodular Matrix) 严格保障，因此 LP 对偶松弛即是精确的最小割！',
    },
    defaultProblem: {
      id: 'case_4_problem',
      name: '4节点通信网络最大流原问题',
      description: 'max f_at + f_bt s.t. 5条边容量限制与中间节点守恒',
      type: 'max',
      variables: [
        { id: 'f_sa', name: 'f(s➔a)', bound: 'non-negative', cost: 0 },
        { id: 'f_sb', name: 'f(s➔b)', bound: 'non-negative', cost: 0 },
        { id: 'f_ab', name: 'f(a➔b)', bound: 'non-negative', cost: 0 },
        { id: 'f_at', name: 'f(a➔t)', bound: 'non-negative', cost: 1 },
        { id: 'f_bt', name: 'f(b➔t)', bound: 'non-negative', cost: 1 },
      ],
      constraints: [
        { id: 'c_sa', name: '边 s➔a 容量', coefficients: [1, 0, 0, 0, 0], operator: '<=', rhs: 10 },
        { id: 'c_sb', name: '边 s➔b 容量', coefficients: [0, 1, 0, 0, 0], operator: '<=', rhs: 8 },
        { id: 'c_ab', name: '边 a➔b 容量', coefficients: [0, 0, 1, 0, 0], operator: '<=', rhs: 5 },
        { id: 'c_at', name: '边 a➔t 容量', coefficients: [0, 0, 0, 1, 0], operator: '<=', rhs: 7 },
        { id: 'c_bt', name: '边 b➔t 容量', coefficients: [0, 0, 0, 0, 1], operator: '<=', rhs: 10 },
        { id: 'node_a', name: '节点a流守恒', coefficients: [1, 0, -1, -1, 0], operator: '=', rhs: 0 },
        { id: 'node_b', name: '节点b流守恒', coefficients: [0, 1, 1, 0, -1], operator: '=', rhs: 0 },
      ],
    },
    keyInsights: [
      '最大流 = 最小割定理完全是线性规划强对偶定理在图论结构下的自然特例。',
      '影子价格为 1 的光纤链路即是全网的绝对传输瓶颈。增加非瓶颈光纤带宽对提升全网吞吐毫无作用。',
    ],
  },
  {
    id: 'case_5_games',
    title: '矩阵零和博弈与冯·诺依曼极小化极大定理',
    category: '博弈论与决策智能',
    icon: 'Swords',
    summary: '行玩家混合策略防御收益极大化 vs. 列玩家攻击期望损失极小化',
    storyContext:
      '两人零和博弈中，行玩家选择策略分布 $p_1, p_2$ 使得在列玩家最严厉针对下，保底收益最大化；列玩家选择策略分布 $q_1, q_2$ 使行玩家最大期望收益降到最低。冯·诺依曼证明的博弈论基石 Minimax 定理，其本质就是线性规划的原-对偶对称性！',
    primalScenario: {
      actor: '防守方 (行玩家 Row Player)',
      goal: '寻找最优混合防御策略 (p₁, p₂)，最大化最坏情况下的保底胜率 v',
      decisionVariables: [
        'p₁: 采取防御策略 1 的概率',
        'p₂: 采取防御策略 2 的概率',
        'v: 行玩家保底预期收益',
      ],
      resources: [
        '针对列策略1的收益限制: 3p₁ - 1p₂ ≥ v',
        '针对列策略2的收益限制: -2p₁ + 4p₂ ≥ v',
        '概率和守恒: p₁ + p₂ = 1',
      ],
    },
    dualScenario: {
      actor: '进攻方 (列玩家 Column Player)',
      goal: '寻找最优混合攻击策略 (q₁, q₂)，最小化行玩家能拿到的最大收益 u',
      shadowPricesMeaning:
        '行问题关于概率守恒的对偶变量即为博弈值 (Value of Game, v*)，对偶约束乘子即为列玩家的最优纳什均衡策略 q*！',
      arbitrageInterpretation:
        '强对偶定理证明了 max_p min_q E[p, q] = min_q max_p E[p, q]，博弈必存在唯一的纳什均衡收益值！',
    },
    defaultProblem: {
      id: 'case_5_problem',
      name: '2×2 矩阵博弈原问题',
      description: 'max v s.t. 3p₁ - p₂ - v ≥ 0, -2p₁ + 4p₂ - v ≥ 0, p₁ + p₂ = 1',
      type: 'max',
      variables: [
        { id: 'p1', name: 'p₁ (策略1概率)', bound: 'non-negative', cost: 0 },
        { id: 'p2', name: 'p₂ (策略2概率)', bound: 'non-negative', cost: 0 },
        { id: 'v', name: 'v (保底收益)', bound: 'free', cost: 1 },
      ],
      constraints: [
        { id: 'g1', name: '列玩家策略1应对', coefficients: [3, -1, -1], operator: '>=', rhs: 0 },
        { id: 'g2', name: '列玩家策略2应对', coefficients: [-2, 4, -1], operator: '>=', rhs: 0 },
        { id: 'prob', name: '概率和归一化', coefficients: [1, 1, 0], operator: '=', rhs: 1 },
      ],
    },
    keyInsights: [
      '博弈论纳什均衡与线性规划对偶解具有绝对的代数同构性。',
      '若列玩家某一纯策略在均衡下被以概率 0 放弃，根据互补松弛性，该策略给行玩家造成的损失必然严格低于博弈均衡值。',
    ],
  },
  {
    id: 'case_6_finance',
    title: '多周期资本预算与跨期影子利率',
    category: '量化金融与资产配置',
    icon: 'Coins',
    summary: '多期投资组合终值极大化 vs. 各期资金流动性的时间价值与影子贴现率',
    storyContext:
      '一家投资机构在未来3个季度内拥有不同的项目投资与短期借贷机会。原问题求解资金在各个周期的分配以极大化第3季度末的最终财富净值。对偶变量 $y_t^*$ 精确地衡量了第 $t$ 周期增加 1 元流动性对期末财富的边际放大效应，它就是内生的“影子贴现因子与影子利率”！',
    primalScenario: {
      actor: '量化基金投资经理',
      goal: '在各期现金流预算约束下，配置项目 A、项目 B 与资金滚动，最大化期末总现金',
      decisionVariables: [
        'x₁: 跨期大项目 A 投资额 (第1期投入1元，第3期收回1.6元)',
        'x₂: 短期快周转项目 B 投资额 (第1期投入1元，第2期收回1.2元)',
        'c₁: 第1期闲置结转到第2期现金',
        'c₂: 第2期闲置结转到第3期现金',
      ],
      resources: [
        '第1期现金流守恒: x₁ + x₂ + c₁ ≤ 100 万元 (初始本金)',
        '第2期现金流平衡: 1.2x₂ + c₁ - c₂ ≥ 0',
        '第3期财富收集: 1.6x₁ + c₂ = 期末财富 z',
      ],
    },
    dualScenario: {
      actor: '资金流动性定价官',
      goal: '计算各期现金的影子时间价值，评估过桥资金拆借成本',
      shadowPricesMeaning:
        'y₁*: 第1期现钞的跨期终值乘数；y₂*: 第2期现金流的影子价值。',
      arbitrageInterpretation:
        '影子利率比市场名义利率更能精确反映企业内部真实的资本边际边际生产力！',
    },
    defaultProblem: {
      id: 'case_6_problem',
      name: '3周期投资组合原问题',
      description: 'max z = 1.6x₁ + 0.3x₂ s.t. x₁ + x₂ ≤ 100, x₁ ≤ 70, x₂ ≤ 60',
      type: 'max',
      variables: [
        { id: 'x1', name: 'x₁ (长周期高收益项目)', bound: 'non-negative', cost: 1.6, unit: '万元' },
        { id: 'x2', name: 'x₂ (短周期灵活项目)', bound: 'non-negative', cost: 0.3, unit: '万元' },
      ],
      constraints: [
        { id: 'b1', name: '总可用资本上限', coefficients: [1, 1], operator: '<=', rhs: 100, unit: '万元' },
        { id: 'b2', name: '长项目额度上限', coefficients: [1, 0], operator: '<=', rhs: 70, unit: '万元' },
        { id: 'b3', name: '短项目额度上限', coefficients: [0, 1], operator: '<=', rhs: 60, unit: '万元' },
      ],
    },
    keyInsights: [
      '影子价格在金融学中直接对应资本的机会成本 (Opportunity Cost of Capital) 与内生无风险利率。',
      '若某期资金结余未全部投出，该期现金的对偶贴现乘数等于 1。',
    ],
  },
];
