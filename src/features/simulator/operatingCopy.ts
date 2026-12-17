const en = {
  moneyLoss:
    "Check unit costs first. When a customer costs more than they pay, adding customers increases losses.",
  loss: "Even the strongest feasible option still burns cash each month. Check costs before committing.",
  sampleFlag: "Hypothetical figures. Replace them before making a decision.",
  deeper: "See a sample in-depth review",
  deepTitle: "When would the price increase lose its edge?",
  deepBody: [
    "Example only · 50 customers at $10, $800 in monthly costs, $5,000 cash. No variable costs. Everyone who stays pays for six months.",
    "At $15, keeping 40 subscribers leaves $3,800 after six months. That is $600 ahead of no change, but you still lose $200 each month.",
    "If just 33 stay, the ending balance drops to $3,170, or $30 below no change. You need 34 to match today’s net and 54 to cover monthly costs. Even keeping all 50 would leave a $50 monthly gap.",
    "A $500 campaign at the old price needs 9 new customers who pay for six months. If they pay for just three months, it needs 17. Do not count sign-ups as sales.",
    "Over the next 30 days, check renewal decisions at the proposed price. Below 34 confirmed renewals, revisit the price before expanding. Treat pending replies as unknown.",
  ],
  method:
    "Monthly cash flow equals paying customers times (price less cost per customer), less fixed costs. Multiply by six, add starting cash and subtract any upfront ad spend. A cash shortfall means the balance would go below zero before receipts or at a month end. Check the timing of individual bills separately.",
  label: "SaaS cash",
  short: "SaaS",
  title: "How much cash will you have in six months?",
  intro:
    "Compare your current plan with a price change or a single ad campaign. Use monthly USD amounts after fees.",
  groups: ["Your business today", "Change the price", "Run one campaign"],
  fields: {
    cash: "Cash available today ($)",
    customers: "Paying customers",
    price: "Monthly price per customer ($)",
    fixed: "Fixed monthly costs ($)",
    variable: "Monthly cost per customer ($)",
    newPrice: "New monthly price ($)",
    kept: "Customers who would stay",
    ad: "Upfront ad spend ($)",
    added: "New paying customers from ads",
  },
  assumptions:
    "Each option runs separately. Everyone pays from month one and stays for six months. Costs stay flat. Ads are paid before any receipts. No other growth or churn is assumed. This is a scenario, not a forecast.",
  example: "Use the SaaS example",
  sample: "Example · $500 in, $800 out each month",
  compare: "Compare six months",
  private: "Local calculation. No AI call. Save only on a private browser.",
  report: "Six-month decision report",
  routes: ["No change", "New price", "Ads"],
  end: "Cash after six months",
  net: "Monthly net before ad spend",
  even: "Total customers to cover monthly costs",
  gap: "First cash shortfall",
  upfront: "Before receipts",
  safe: "None in six months",
  month: (n: number) => "Month " + n,
  impossible: "Not attainable",
  balances: "Month-end cash ($)",
  risk: "Negative values are funding gaps. Later balances assume those gaps can be funded.",
  gates: "What would make each choice worthwhile?",
  keep: (n: number) =>
    "Keep at least " +
    n +
    " current customers at the new price to match today’s monthly net.",
  lose: "The new price cannot match the current plan with this customer base.",
  acquire: (n: number) =>
    "Ads need at least " +
    n +
    " new customers paying for all six months to recover the spend.",
  margin:
    "Each extra customer brings in no positive margin. Spending more on acquisition cannot pay for itself.",
  downside: (x: string) =>
    "If ads bring in nobody, six-month cash falls to " + x + ".",
  cost: "Maximum six-month acquisition cost per new customer",
  noAds: "No campaign spend entered.",
  next: "Your next 30 days",
  steps: [
    "Week 1 · Check actual collections and costs against last month’s statement.",
    "Week 2 · Test the proposed price with existing buyers. Count firm renewals separately from interest.",
    "Weeks 3–4 · Check the cost per paying customer on a small test before scaling. Reopen this report with actual results.",
  ],
  stop: "The campaign costs more than your available cash. Reduce the spend before testing.",
  noCash:
    "Every option has a funding gap. Reduce costs or shorten the test before committing.",
  winner: (name: string, diff: string) =>
    name +
    " leaves the most cash among options without a shortfall. Difference from no change: " +
    diff +
    ".",
  tie: "Several feasible options tie for the highest ending cash. Check the assumptions before committing.",
  save: "Save comparison",
  open: "Open saved comparison",
  remove: "Remove saved copy",
  saved: "Saved on this browser.",
  failed:
    "Browser storage unavailable or saved data invalid. You can still compare and download.",
  removed: "Saved copy removed.",
  download: "Download report (.txt)",
  error:
    "Check the figures. Retained customers cannot exceed current paying customers.",
  previous: "Saved → current six-month cash",
  replace: "Replace saved comparison",
  local: "One comparison on this browser. Saving again replaces it.",
  reset: "Clear inputs",
  savedInputs: "Saved assumptions → current",
};
const zh: typeof en = {
  moneyLoss:
    "先核对单位成本。如果每位客户的成本高于其付费，增加客户会扩大亏损。",
  loss: "即使是现金最多的可行方案，每月仍在亏现金。请先核对成本。",
  sampleFlag: "这是示例数据，请替换为真实数字后再决策。",
  deeper: "查看单次深度复盘样稿",
  deepTitle: "涨价后流失多少客户，就不划算了？",
  deepBody: [
    "假设有 50 位客户，每人月付 10 美元，每月支出 800 美元，现金 5,000 美元。忽略变动成本，留下的客户连续付费六个月。",
    "涨到 15 美元后，如果留下 40 人，六个月后还剩 3,800 美元，比维持现状多 600 美元，但每月仍少 200 美元。",
    "如果只留下 33 人，期末现金降到 3,170 美元，比维持现状少 30 美元。至少留住 34 人才能追平原方案，要有 54 人才能覆盖每月支出。即使 50 人全留下，每月仍差 50 美元。",
    "按原价投 500 美元广告，至少要有 9 位新客户连续付费六个月才回本。若只付三个月，门槛就升至 17 人。注册不能当作付款。",
    "接下来 30 天核实新价格下的续费决定。确认续费不足 34 人时，先复核定价再扩大范围。尚未回复的人单独列为未知。",
  ],
  method:
    "每月净现金流等于付费人数乘以每人月价与单位成本之差，再扣固定支出。用月净现金流乘六，加上期初现金，减掉一次性广告费。若回款前垫付广告费或任一月末余额为负，报告会标出缺口。月内其他账单的支付顺序需另行核实。",
  label: "SaaS 经营",
  short: "经营",
  title: "六个月后，账上还剩多少钱？",
  intro:
    "用美元填写扣除手续费后的月度数据，对比维持现状、调整价格和一次广告投放。",
  groups: ["目前的经营状况", "调整价格", "投放一次广告"],
  fields: {
    cash: "当前可用现金（美元）",
    customers: "当前付费客户数",
    price: "每位客户月付金额（美元）",
    fixed: "每月固定支出（美元）",
    variable: "每位客户每月产生的成本（美元）",
    newPrice: "调整后的月价（美元）",
    kept: "预计留下的老客户数",
    ad: "预付广告费（美元）",
    added: "广告预计新增付费客户数",
  },
  assumptions:
    "三条路线独立计算。假设客户从首月开始连续付费六个月，成本不变，广告费在收到回款前付清。未计入其他新增或流失。这是条件推演，不能预测真实销量。",
  example: "填入 SaaS 示例",
  sample: "假设样例 · 每月收 500 美元，支出 800 美元",
  compare: "比较未来六个月",
  private: "本地计算，不调用 AI。请只在私人浏览器保存。",
  report: "六个月经营决策报告",
  routes: ["维持现状", "调整价格", "投放广告"],
  end: "六个月后现金",
  net: "每月净现金流（不含广告费）",
  even: "覆盖每月成本所需客户总数",
  gap: "首次现金缺口",
  upfront: "首笔回款前",
  safe: "六个月内没有",
  month: (n) => "第 " + n + " 月",
  impossible: "无法达到",
  balances: "每月末现金（美元）",
  risk: "负数代表资金缺口，后续金额假设能补足此前的缺口。",
  gates: "达到什么条件才值得做？",
  keep: (n) =>
    "改价后至少留住 " + n + " 位老客户，每月净现金流才能不低于现状。",
  lose: "按现有客户数，改价后的净现金流无法追平现状。",
  acquire: (n) =>
    "广告至少要带来 " + n + " 位连续付费六个月的新客户，才能收回投放费用。",
  margin: "新增客户的贡献小于或等于零，继续投放无法靠新增客户收回广告费。",
  downside: (x) => "如果广告没有带来新客户，六个月后现金为 " + x + "。",
  cost: "每位新客户六个月内可收回的最高获客成本",
  noAds: "未安排广告支出。",
  next: "接下来 30 天",
  steps: [
    "第 1 周 · 用上月账单核对实际回款和支出。",
    "第 2 周 · 向老客户测试新价格，把明确续费和口头兴趣分开记录。",
    "第 3–4 周 · 先小范围验证付费获客成本，再决定是否扩大投入。带着实际数据回来重算。",
  ],
  stop: "投放金额超过现有现金。请先降低投放预算。",
  noCash: "三条路线都会出现资金缺口。先压缩成本或缩短实验周期。",
  winner: (name, diff) =>
    "在没有资金缺口的方案中，“" +
    name +
    "”六个月后剩余现金最多。与维持现状的差额为 " +
    diff +
    "。",
  tie: "多条可行路线的期末现金并列最高，请先验证关键假设。",
  save: "保存对照",
  open: "打开上次对照",
  remove: "删除已存副本",
  saved: "已保存在当前浏览器。",
  failed: "浏览器存储不可用或存档无效，仍可计算和下载。",
  removed: "已删除保存的副本。",
  download: "下载报告（文本）",
  error: "请核对数字，预计留下的客户不能超过现有付费人数。",
  previous: "六个月后现金 · 上次 → 本次",
  replace: "覆盖上次对照",
  local: "本浏览器保存一份对照，再次保存会替换旧版。",
  reset: "清空输入",
  savedInputs: "已存假设 → 当前",
};
export const operatingCopy = { en, zh };
