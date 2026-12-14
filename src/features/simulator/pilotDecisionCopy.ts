const en = {
  description:
    "Compare inviting people to a free pilot now with spending two weeks preparing for the same pilot.",
  contentDescription:
    "Compare running a free content pilot now with spending two weeks preparing for the same pilot.",
  launch: "Run a free pilot now",
  build: "Prepare for two weeks first",
  contentLaunch: "Run a free pilot now",
  contentBuild: "Prepare for two weeks first",
  launchCost: "Pilot and outreach cost (USD)",
  buildCost: "Extra cost of two weeks of preparation (USD)",
  contentLaunchCost: "Pilot and promotion cost (USD)",
  contentBuildCost: "Extra cost of two weeks of preparation (USD)",
  launchHours: (hours: number) =>
    `Allow ${hours} hours to invite people and run the free pilot.`,
  buildHours: (hours: number, launch: number) =>
    `Allow ${hours} hours to prepare and ${launch} hours to invite people to the same pilot and run it.`,
  contentLaunchHours: (hours: number) =>
    `Allow ${hours} hours to share the content and run the free pilot.`,
  contentBuildHours: (hours: number, launch: number) =>
    `Allow ${hours} hours to prepare the content and ${launch} hours to share it and run the same pilot.`,
  noRunway:
    "Choose one task you can test in a free pilot today with zero spend.",
  findPeople:
    "Find one person in your target audience whom you can invite to the free pilot.",
  startSooner:
    "Plan a shorter free pilot you can run before your cash runs out.",
  invite: (count: number) =>
    `Invite ${count} ${count === 1 ? "person" : "people"} to try one realistic task and note who completes it.`,
  contentInvite: (count: number) =>
    `Invite ${count} ${count === 1 ? "person" : "people"} to try the content and note who completes the task.`,
  buildAction:
    "Pick one issue that would prevent someone from finishing the trial. Time-box fixing it to one week.",
  contentBuildAction:
    "Prepare one sample and decide what someone must do to complete the trial.",
  note: "On your planned check date, count invited people who finished the agreed task. Costs exclude unpaid time.",
  contentNote:
    "On your planned check date, count invited people who finished the agreed activity, such as using the sample to complete a practical task.",
  target: "Completed trials target",
  targetHint:
    "Set a target for how many invited people will finish the agreed task. Count completions instead of clicks or sign-ups.",
  goal: (target: number) => `Completed trials target: ${target}.`,
  reached: "People invited to the pilot",
  paid: "People who completed the trial",
  outcomeLine: (completed: number, reached: number, target: number) =>
    `${completed} of ${reached} invited people completed the trial. Target: ${target}.`,
  exposureGap: (gap: number) =>
    `At least ${gap} more ${gap === 1 ? "person" : "people"} needed an invitation for this target to be possible. Check outreach before changing the trial.`,
  noExposure:
    "Nobody was invited to the trial. Invite people in your target audience before judging completion.",
  badOutcome: "Completed trials cannot exceed the number of people invited.",
  outreachReview: (date: string) => `Review outreach on or around ${date}.`,
  actualReview: (date: string) => `Check pilot evidence on or around ${date}.`,
  firstInvitation: "Date of first pilot invitation (optional)",
  firstInvitationHint:
    "Use the date you invited the first eligible person to try the task. Leave it blank if the date is unknown.",
  invitationDateRequiredForVerdict:
    "Trial timing is unconfirmed. Add the first invitation date to judge this result.",
  dateNeedsInvitation:
    "Enter an invitation date once someone has been invited.",
  dateInFuture: "Use today or an earlier date.",
};

const zh: typeof en = {
  description: "比较现在邀请目标用户免费试用，和先准备两周再开展同样的试用。",
  contentDescription:
    "比较现在邀请受众免费试用内容，和先准备两周再开展同样的试用。",
  launch: "现在开展免费试用",
  build: "先准备两周",
  contentLaunch: "现在开展免费试用",
  contentBuild: "先准备两周",
  launchCost: "试用和邀约支出（美元）",
  buildCost: "两周准备的额外支出（美元）",
  contentLaunchCost: "试用和推广支出（美元）",
  contentBuildCost: "两周准备的额外支出（美元）",
  launchHours: (hours) => `预留 ${hours} 小时邀约并开展免费试用。`,
  buildHours: (hours, launch) =>
    `用 ${hours} 小时准备，另预留 ${launch} 小时邀约并开展同样的免费试用。`,
  contentLaunchHours: (hours) => `预留 ${hours} 小时分享内容并开展免费试用。`,
  contentBuildHours: (hours, launch) =>
    `用 ${hours} 小时准备内容，另预留 ${launch} 小时分享内容并开展同样的试用。`,
  noRunway: "选一个今天就能零成本开展的试用任务。",
  findPeople: "找一位符合目标画像、可邀请参加免费试用的人。",
  startSooner: "拟一个能在现金耗尽前完成的更短试用方案。",
  invite: (count) => `邀请 ${count} 人尝试一项实际任务，记录谁完成了。`,
  contentInvite: (count) =>
    `邀请 ${count} 人使用这份内容，记录谁完成了约定任务。`,
  buildAction: "找出一个会妨碍用户完成试用的问题，最多花一周解决。",
  contentBuildAction: "准备一份样本，明确参与者要做完什么才算完成试用。",
  note: "在计划日期统计受邀者中有多少人完成了约定任务。支出不含自己投入的时间。",
  contentNote:
    "在计划日期统计受邀者中有多少人完成了约定活动，例如用样本完成一项实际任务。",
  target: "试用完成人数目标",
  targetHint: "设定预计会做完约定任务的人数。以实际完成计数，点击和报名另记。",
  goal: (target) => `试用完成人数目标：${target}。`,
  reached: "收到试用邀请的人数",
  paid: "完成试用的人数",
  outcomeLine: (completed, reached, target) =>
    `邀请了 ${reached} 人，${completed} 人完成试用。目标为 ${target} 人。`,
  exposureGap: (gap) =>
    `至少还要邀请 ${gap} 人，才有可能达到目标。修改试用流程前，先检查邀请渠道。`,
  noExposure: "还没有人收到试用邀请。先邀请符合目标画像的人，再判断完成情况。",
  badOutcome: "完成试用的人数不能超过受邀人数。",
  outreachReview: (date) => `建议在 ${date} 前后检查邀约进展。`,
  actualReview: (date) => `建议在 ${date} 前后检查试用结果。`,
  firstInvitation: "首次发出试用邀请的日期（选填）",
  firstInvitationHint:
    "填写首次向符合条件的人发出试用邀请的日期。日期未知时留空。",
  invitationDateRequiredForVerdict:
    "试用起算日尚未确认。填写首次邀请日期后再判断这次结果。",
  dateNeedsInvitation: "实际发出邀请后再填写首次邀请日期。",
  dateInFuture: "请选择今天或更早的日期。",
};

export const pilotDecisionCopy = { en, zh };
