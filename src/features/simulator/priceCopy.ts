export const priceCopy = {
  en: {
    fields: ["Paying customers", "Now ($/mo)", "New ($/mo)"],
    go: "Check my price",
    hint: "Free · No sign-up · Your numbers stay here",
    invalid: "Use a higher new monthly price.",
    title: (n: number) =>
      `You can lose up to ${n} ${n === 1 ? "customer" : "customers"}`,
    line: (
      n: number,
      total: number,
      now: string,
      after: string,
      below: string,
    ) =>
      `Keep at least ${n} of ${total} to earn ${after}/month, compared with ${now} today. One fewer leaves ${below}.`,
    note: "Assumes everyone pays the new price. This compares revenue before costs. It cannot predict cancellations.",
    next: "Before switching everyone, ask a small group of renewing customers whether they’ll stay at the new price.",
    download: "Download summary",
    sample: "See a sample · $19 one-time report",
    intro:
      "Preview only. No checkout. A personalized report would compare rollout options, set a stop rule and draft your customer email.",
    lines: [
      "Example · 100 subscribers pay $10 a month. At $15 you need 67 renewals. At $12 you need 84.",
      "Keep 40 on the old price and offer $15 to 60. Those 40 bring in $400. At least 40 of the other 60 must renew to protect $1,000 a month.",
      "Start with 10 renewals at $15. If fewer than 7 accept, pause the rollout. Wait for pending replies. A small batch cannot predict the whole group.",
      "Sample email · We’re considering a move from $10 to $15 a month. Nothing has changed yet. Would you renew at $15? What would make the price work for you?",
    ],
    interest: "I’d pay $19",
    privacy: "Anonymous feedback only. No payment or email.",
    thanks: "Thanks for your feedback. No order or charge was made.",
    more: "Compare costs and ads",
  },
  zh: {
    fields: ["付费客户数", "当前月价（美元）", "新月价（美元）"],
    go: "算算涨价影响",
    hint: "免费，无需注册，数字留在本机",
    invalid: "请填写比当前月价更高的新价格。",
    title: (n: number) => `最多可流失 ${n} 位客户`,
    line: (
      n: number,
      total: number,
      now: string,
      after: string,
      below: string,
    ) =>
      `现有 ${total} 人至少留住 ${n} 人，月收入为 ${after}，目前是 ${now}。再少一人就只剩 ${below}。`,
    note: "假设续费者都按新价格付款。这里只比较扣除成本前的收入，无法预测实际流失。",
    next: "先找一小批即将续费的客户，确认他们是否愿意按新价留下，再决定是否全面涨价。",
    download: "下载结果",
    sample: "查看样稿 · 单次 19 美元",
    intro:
      "仅展示样稿，尚未开售。个性化报告将比较分批涨价方案、列出暂停条件，并提供客户通知草稿。",
    lines: [
      "示例 · 100 人每月各付 10 美元。涨到 15 美元至少要留住 67 人，涨到 12 美元则需 84 人。",
      "若 40 名老客户继续每月付 10 美元，他们贡献 400 美元。其余 60 人改付 15 美元，其中至少 40 人续费才能保住每月 1,000 美元。",
      "先尝试向 10 人提供 15 美元的续费方案。若不足 7 人接受，先暂停扩大范围。未回复的先等结果，小样本无法代表全部客户。",
      "邮件示例 · 我们正在考虑把月费从 10 美元调整到 15 美元，目前价格不变。您愿意按新价格续费吗？什么条件下您觉得这个价格合适？",
    ],
    interest: "我愿意支付 19 美元",
    privacy: "只记录匿名意向，不扣款、不收集邮箱。",
    thanks: "谢谢反馈。未下单，也不会扣款。",
    more: "进一步比较成本和广告投入",
  },
};
