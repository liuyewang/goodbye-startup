const en = {
  title: "Site cash stress test",
  description:
    "See what a slower month could do to your online tool or content site. Compare keeping, cutting or adding costs.",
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
  scenario: "Test lower traffic and a change in costs",
  trafficDropPercent: "Page views decline (%)",
  extraCostsCents: "Monthly cost change (USD)",
  costChangeHint:
    "Use a negative amount for spending you could cut (for example, -50), or a positive amount for added spending.",
  scheduledTrafficPayoutCents:
    "Scheduled traffic-linked cash next month (USD, optional)",
  payoutHint:
    "Use the full payout total already earned and due the month after your closed month. Leave this blank if the total is unknown. Enter 0 only if you expect no traffic-linked payout.",
  scenarioOtherReceiptsCents: "Expected other cash next month (USD, optional)",
  scenarioOtherHint:
    "Leave blank to use the closed month's amount. Enter 0 if you expect no other receipts. This estimate leaves the closed month intact.",
  scenarioCostsCents:
    "Expected cash paid next month before changes (USD, optional)",
  scenarioCostsHint:
    "Leave blank to use the closed month's costs. Enter 0 if no payments are expected. Include annual bills if due next month, then enter proposed cuts or additions separately. This estimate leaves the closed month intact.",
  compare: "Compare cash scenarios",
  result: "Cash comparison",
  metric: "Metric",
  recorded: "Recorded month",
  stressed: "Stress scenario",
  payoutScenario: (month: string) => `Scheduled cash for ${month}`,
  nextMonthScenario: (month: string) => `Stress scenario for ${month}`,
  viewRow: "Page views",
  trafficRow: "Traffic-linked cash",
  otherRow: "Other cash received",
  costRow: "Cash paid",
  balance: "Net cash flow",
  unchangedCosts: (balance: string) =>
    `Net cash flow at the same traffic with costs unchanged: ${balance}`,
  unchangedPayoutCosts: (balance: string) =>
    `Net cash flow with this payout and costs unchanged: ${balance}`,
  payoutTiming:
    "This payout reflects prior activity. Lower traffic affects cash when the platform pays out the new earnings.",
  breakEven: (views: string) => `Break-even page views: ${views}`,
  noBreakEven: "Break-even page views are unknown without recorded traffic.",
  noFiniteBreakEven:
    "More page views cannot cover these costs at the recorded zero cash per view.",
  coveredByOtherCash:
    "Other receipts cover scenario costs with zero page views.",
  previousBalance: (month: string, balance: string) =>
    `Previous recorded net cash flow (${month}): ${balance}`,
  assumptions:
    "The scenario keeps cash per page view and other receipts fixed. The cost change applies to the scenario month only. Cash is rounded to cents. Break-even uses the unrounded yield. A different traffic mix or payout schedule can change the result.",
  payoutAssumptions:
    "Net cash assumes the payout arrives as scheduled, other receipts stay the same, and the cost change applies to the payout month.",
  overrideAssumptions:
    "The scenario keeps cash per page view fixed and uses your estimates for other receipts and payments. Blank estimates use the closed month's amounts. The cost change applies to the scenario month only.",
  payoutOverrideAssumptions:
    "Net cash assumes the payout arrives as scheduled. Other receipts and payments use your estimates or the closed month's amounts when left blank. The cost change applies to the payout month only.",
  cashGap: (value: string) =>
    `Cash paid exceeds receipts by ${value} in this scenario.`,
  noYield: "Unknown without recorded page views",
  savedMonths: "Saved site months",
  chooseMonth: "Select a saved month",
  newMonth: "Enter another month",
  save: "Save month in this browser",
  replace: "Update saved month",
  saved: "Month saved in this browser.",
  saveForecast: "Save next-month forecast",
  replaceForecast: "Update saved forecast",
  forecastSaved: "Forecast saved in this browser.",
  forecastChanged:
    "This forecast changed in another tab. Reload before saving again.",
  forecastUnavailable:
    "This browser could not read or save the forecast. You can still compare cash scenarios.",
  forecastClosed:
    "That forecast month has already closed. Enter its actuals to review any saved forecast.",
  forecastSaveHint: (month: string) =>
    `Save this forecast for ${month} in this browser. After the month closes, enter its actuals to compare them.`,
  forecastSavedFor: (month: string) => `Saved forecast for ${month}`,
  forecastReview: (month: string) => `Forecast review for ${month}`,
  forecastMadeFrom: (month: string) =>
    `This forecast used the closed month of ${month} as its baseline.`,
  forecastColumn: "Forecast",
  actualColumn: "Actual",
  differenceColumn: "Difference",
  forecastUnknown: "Unknown",
  forecastDifferenceHint:
    "Difference is actual minus forecast. A positive difference for cash paid means you paid more than forecast.",
  invalid: "Use a completed month and fill in the required fields.",
  unavailable:
    "Saving or reading months is unavailable in this browser. You can still calculate a scenario.",
  changed: "This month changed in another tab. Reload it before saving again.",
  privacy: "Saved site names and figures stay in this browser.",
  payoutPrivacy:
    "The closed month stays in this browser when saved. Re-enter the scheduled payout after reopening the month.",
  overridePrivacy:
    "Saving keeps the closed month in this browser. Enter next month's estimates again when you reopen it. A cost change entered with expected payments also stays in this preview.",
};

const zh: typeof en = {
  title: "站点现金压力预演",
  description:
    "先看看流量较低的月份会怎样影响线上工具或内容站的现金。对照维持、削减或增加支出的结果。",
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
  scenario: "预演流量下降和成本变动",
  trafficDropPercent: "页面浏览量降幅（%）",
  extraCostsCents: "情景成本变动（美元）",
  costChangeHint: "削减可取消的支出填负数（例如 -50），增加支出填正数。",
  scheduledTrafficPayoutCents: "下月已排期的流量相关回款（美元，选填）",
  payoutHint:
    "填写结算月后一个月应到账、且已赚取的流量相关回款合计。合计未知时留空，预计没有这类回款才填 0。",
  scenarioOtherReceiptsCents: "下月预计其他实收（美元，选填）",
  scenarioOtherHint:
    "留空沿用结算月金额。预计没有其他实收时填 0。此预估保留原结算记录。",
  scenarioCostsCents: "下月调整前的预计实付（美元，选填）",
  scenarioCostsHint:
    "留空沿用结算月的实付。预计没有支出时填 0。下月到期的年费计入此处，计划削减或增加的支出另填。此预估保留原结算记录。",
  compare: "比较现金情景",
  result: "现金对照",
  metric: "指标",
  recorded: "已结算月份",
  stressed: "压力情景",
  payoutScenario: (month) => `${month} 按计划到账`,
  nextMonthScenario: (month) => `${month} 压力情景`,
  viewRow: "页面浏览量",
  trafficRow: "流量相关实收",
  otherRow: "其他实收",
  costRow: "现金支出",
  balance: "净现金流",
  unchangedCosts: (balance) => `同样流量下维持原支出时的净现金流：${balance}`,
  unchangedPayoutCosts: (balance) =>
    `按计划到账且维持原支出时的净现金流：${balance}`,
  payoutTiming:
    "这笔回款来自之前的流量。流量下降的现金影响会在新一期收入到账时体现。",
  breakEven: (views) => `收支平衡所需浏览量：${views}`,
  noBreakEven: "缺少实际浏览量，无法确定收支平衡所需的浏览量。",
  noFiniteBreakEven:
    "按实际每次浏览收益为零计算，增加浏览量也无法覆盖这笔成本。",
  coveredByOtherCash: "即使浏览量为零，其他实收也能覆盖情景中的成本。",
  previousBalance: (month, balance) =>
    `上次记录的净现金流（${month}）：${balance}`,
  assumptions:
    "情景假定每次浏览收益和其他实收保持不变。成本变动只计入情景月。现金四舍五入到分，收支平衡使用舍入前的每次浏览收益。流量结构或到账时间变化会影响结果。",
  payoutAssumptions:
    "此处假设回款按计划到账，其他收款维持原金额，成本变动计入回款月。",
  overrideAssumptions:
    "此情景按固定的每次浏览收益计算。其他收款与实付采用预估，留空时沿用结算月金额。成本变动只计入情景月。",
  payoutOverrideAssumptions:
    "此情景假设回款按计划到账。其他收款与实付采用预估，留空时沿用结算月金额。成本变动只计入回款月。",
  cashGap: (value) => `此情景下，实付将比实收多 ${value}。`,
  noYield: "缺少实际浏览量，结果未知",
  savedMonths: "已保存的站点月份",
  chooseMonth: "选择已保存月份",
  newMonth: "录入另一个月",
  save: "将本月保存到此浏览器",
  replace: "更新已保存月份",
  saved: "月份已保存到此浏览器。",
  saveForecast: "保存下月预测",
  replaceForecast: "更新已保存预测",
  forecastSaved: "预测已保存到此浏览器。",
  forecastChanged: "预测已在另一个标签页更新。请刷新后再保存。",
  forecastUnavailable: "此浏览器无法读取或保存预测。你仍可比较现金情景。",
  forecastClosed: "预测月份已经结束。录入该月实绩后，可复盘已保存的预测。",
  forecastSaveHint: (month) =>
    `将 ${month} 的预测保存到此浏览器。该月结束后，录入实绩即可对照。`,
  forecastSavedFor: (month) => `${month} 的已保存预测`,
  forecastReview: (month) => `${month} 预测复盘`,
  forecastMadeFrom: (month) => `此预测以 ${month} 的结算记录为基准。`,
  forecastColumn: "预测",
  actualColumn: "实绩",
  differenceColumn: "差额",
  forecastUnknown: "未知",
  forecastDifferenceHint:
    "差额为实绩减去预测。现金支出差额为正表示比预测多付。",
  invalid: "请选择一个已结束的月份并填完必填数据。",
  unavailable: "此浏览器无法读取或保存月份。你仍可计算情景。",
  changed: "该月记录已在另一个标签页更新。请刷新后再保存。",
  privacy: "保存的站点名称和数据只留在此浏览器。",
  payoutPrivacy:
    "结算月份保存在此浏览器。重新打开时，请按最新账单填写预计回款。",
  overridePrivacy:
    "结算月份保存在此浏览器。重新打开时请重新填写下月预估。若填了下月预计实付，一并输入的成本变动也只在本次预演中使用。",
};

export const siteCashCopy = { en, zh };
