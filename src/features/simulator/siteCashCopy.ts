const en = {
  title: "Site cash stress test",
  description:
    "See what a slower month could do to an online tool or content site before you commit to more spending.",
  actuals: "One closed month",
  instructions:
    "Use page views from site analytics, cash received and cash paid from the same completed calendar month. Enter zero only when you know the amount was zero.",
  site: "Site name",
  month: "Closed month",
  monthHint: "YYYY-MM",
  pageviews: "Recorded page views",
  trafficReceiptsCents: "Traffic-linked cash received (USD)",
  trafficHint:
    "For example, ad and affiliate payouts. Delayed payouts can skew cash per view.",
  otherReceiptsCents: "Other cash received (USD)",
  otherHint:
    "For example, sponsor cash that you expect to stay fixed in this scenario.",
  costsCents: "Cash paid (USD)",
  scenario: "Test lower traffic or higher costs",
  trafficDropPercent: "Page views decline (%)",
  extraCostsCents: "Additional cash costs (USD)",
  compare: "Compare cash scenarios",
  result: "Cash comparison",
  metric: "Metric",
  recorded: "Recorded month",
  stressed: "Stress scenario",
  viewRow: "Page views",
  trafficRow: "Traffic-linked cash",
  otherRow: "Other cash received",
  costRow: "Cash paid",
  balance: "Net cash flow",
  breakEven: (views: string) => `Break-even page views: ${views}`,
  noBreakEven: "Break-even page views are unknown without recorded traffic.",
  noFiniteBreakEven:
    "More page views cannot cover these costs at the recorded zero cash per view.",
  coveredByOtherCash:
    "Other receipts cover scenario costs with zero page views.",
  previousBalance: (month: string, balance: string) =>
    `Previous recorded net cash flow (${month}): ${balance}`,
  assumptions:
    "The scenario keeps cash per page view, other receipts and baseline costs fixed. The added cost applies to the scenario month. Cash is rounded to cents. Break-even uses the unrounded yield. A different traffic mix or payout schedule can change the result.",
  cashGap: (value: string) =>
    `Cash paid exceeds receipts by ${value} in this scenario.`,
  noYield: "Unknown without recorded page views",
  savedMonths: "Saved site months",
  chooseMonth: "Select a saved month",
  newMonth: "Enter another month",
  save: "Save month in this browser",
  replace: "Update saved month",
  saved: "Month saved in this browser.",
  invalid: "Use a completed month and fill in each field.",
  unavailable:
    "Saving or reading months is unavailable in this browser. You can still calculate a scenario.",
  changed: "This month changed in another tab. Reload it before saving again.",
  privacy: "Saved site names and figures stay in this browser.",
};

const zh: typeof en = {
  title: "站点现金压力预演",
  description:
    "为线上工具或内容站增加开支前，先看看流量较低的月份会留下多少现金缺口。",
  actuals: "一个已结算月份",
  instructions:
    "填写同一个已结束日历月的站内统计浏览量、实收和实付。只有确认实际为零时才填 0。",
  site: "站点名称",
  month: "结算月份",
  monthHint: "YYYY-MM",
  pageviews: "实际页面浏览量",
  trafficReceiptsCents: "随流量变动的实收（美元）",
  trafficHint: "例如已到账的广告和联盟佣金。延迟到账会影响每次浏览的现金估计。",
  otherReceiptsCents: "其他实收（美元）",
  otherHint: "例如在本情景下预计保持不变的赞助款。",
  costsCents: "实付成本（美元）",
  scenario: "预演流量下降或成本增加",
  trafficDropPercent: "页面浏览量降幅（%）",
  extraCostsCents: "新增现金支出（美元）",
  compare: "比较现金情景",
  result: "现金对照",
  metric: "指标",
  recorded: "已结算月份",
  stressed: "压力情景",
  viewRow: "页面浏览量",
  trafficRow: "流量相关实收",
  otherRow: "其他实收",
  costRow: "现金支出",
  balance: "净现金流",
  breakEven: (views) => `收支平衡所需浏览量：${views}`,
  noBreakEven: "缺少实际浏览量，无法确定收支平衡所需的浏览量。",
  noFiniteBreakEven:
    "按实际每次浏览收益为零计算，增加浏览量也无法覆盖这笔成本。",
  coveredByOtherCash: "即使浏览量为零，其他实收也能覆盖情景中的成本。",
  previousBalance: (month, balance) =>
    `上次记录的净现金流（${month}）：${balance}`,
  assumptions:
    "情景假定每次浏览收益、其他实收和原有成本保持不变。新增成本只计入情景月。现金四舍五入到分，收支平衡使用舍入前的每次浏览收益。流量结构或到账时间变化会影响结果。",
  cashGap: (value) => `此情景下，实付将比实收多 ${value}。`,
  noYield: "缺少实际浏览量，结果未知",
  savedMonths: "已保存的站点月份",
  chooseMonth: "选择已保存月份",
  newMonth: "录入另一个月",
  save: "将本月保存到此浏览器",
  replace: "更新已保存月份",
  saved: "月份已保存到此浏览器。",
  invalid: "请选择一个已结束的月份并填完各项数据。",
  unavailable: "此浏览器无法读取或保存月份。你仍可计算情景。",
  changed: "该月记录已在另一个标签页更新。请刷新后再保存。",
  privacy: "保存的站点名称和数据只留在此浏览器。",
};

export const siteCashCopy = { en, zh };
