# Goodbye 单次经营决策报告 · 首单验证

2026-12-17 用户确认改为优先服务已有付费客户、收入尚未稳定覆盖成本的 SaaS 独立开发者和早期团队。目标是帮助他们在改价、投广告前先核实可能亏掉多少钱，之后带着新数据回来重算。

## 当前试价 · 涨价决策

用户确认优先验证已有付费客户、准备涨价的 SaaS 经营者。首页免费算出守住月收入最多能流失多少客户，基础摘要可下载。拟售的个性化报告只测试单次 19 美元，补充多档价格、老客户保留原价、分批续费的暂停条件和通知邮件。首页计算后展开样稿可匿名表示购买意向，无联系方式、下单或扣款。定价页有同一份样稿。先前 9–19 美元区间及下方旧商品只作历史依据。

## 免费与付费的界限

- [免费经营预演](https://goodbye.help/simulator#runway)包含六个月现金、资金缺口、留存与回本门槛、一次本地保存和文本下载。已提供的功能保持免费。
- [涨价报告样稿](https://goodbye.help/pricing)中 100 位客户每人月付 10 美元，全体改为 15 美元需 67 人续费。若有 40 人按原价续费，另外 60 人中至少要有 40 人按新价续费。此为示例，不能推断真实流失。
- 先让符合画像的创始人试算自己的真实决定。分别记录是否完成、采取了什么行动、是否拿到新证据后主动重算，以及愿为哪部分额外分析支付多少。报价意向不计作收入。只有确认跨周期复用和持续付费意愿，再测试每月 9.90 美元的持续复盘。试用标准见 [PRD](PRD.md#first-decision-and-success-criteria)。

## 六个月对照样稿核算

假设现金 5,000 美元，每月固定支出 800 美元，50 位客户每人月付 10 美元，单位变动成本为零。维持现状六个月后剩 3,200 美元。涨至 15 美元并留住 40 人，剩 3,800 美元，仍每月净流出 200 美元。若仅留 33 人，则剩 3,170 美元。保留 34 人可追平现状，54 人才覆盖月支出。500 美元广告带来 12 位按原价连续付费六个月的客户，剩 3,420 美元。广告回本需要 9 位付六个月，若只付三个月则需 17 位。

## 旧试验归档 · 2026-12-15

旧的 Goodbye Two Weeks 为一次性 19 美元离线工具，仅留作测试记录和独立备选。它的商品、交付包、结账地址均不适用于新版经营报告。以下报价草稿已停止使用。

**Would two more weeks of work pay for themselves?**

If a feature costs $80 plus 16 hours at $20 an hour, it takes 20 extra sales at $20 contribution just to cover the difference. Could your current audience support that?

Goodbye Two Weeks compares shipping now with building for 14 more days. See the additional buyers you need, what happens if margins halve, and whether you can check demand before cash runs out. Replace the example with your own numbers and print a one-page decision sheet.

**Proposed price · US$19 once.** Downloadable ZIP with an offline English/Chinese calculator, a quick guide and two sample PDFs. Requires a desktop browser with JavaScript. No subscription. No consulting or demand forecast. Save a private plan file before closing. Reopen it to compare the original assumptions with new evidence. Preview only. Orders are not open.

### 旧报价依据

- [DimeADozen](https://www.dimeadozen.ai/) 免费预览后报告从 9 美元起。[IdeaProof](https://ideaproof.io/pricing) 有 19.99 欧元起的一次性点数包。公开报价只证明对方有这种卖法，无法得知其净利润或本项目的成交概率。
- 免费站比较路线与时间。独立下载版新增工时机会成本、增量销量、转化率差、净贡献减半压力测试和打印。不承诺替买家做咨询，不限制网站既有免费功能。若用户看完样稿只需要免费版，记录原因，停止增加付费功能。
- 内部样例的 20 份是买家的假设项目需要的增量销量。19 美元是工具的候选售价，两者互不相关。

## 经营报告的 90 天验证顺序

从首批合格用户开始试用起算。以下为计划目标，实际进度按[每周观察](weekly-product-observation.md)记录。样稿已上线。若试用或收款条件未满足，后续步骤顺延，不因日期自动开售。

1. 第 1–3 天用双语样稿说明深度复盘相比基础报告多解决什么问题。向已有同意且愿意看报价的真实创始人展示，记录是否能说出一个会因此调整的决定。对外联系另按授权。
2. 第 4–7 天以明确愿按该价格购买并询问如何取得为意向信号。先核对商户、站点与商品归属，以单独商品完成测试订单和受控交付验收。只有意向不算成交，未触达不能当成拒绝。
3. 第 8–14 天争取首笔独立买家付款。若 5 位合格用户看过报价均明确无意向，暂停收款工程，先复核替代方案和拒绝原因。经营预演的真实行动、14 天回访与 28 天复用另记。
4. 第 15–30 天按实际销售记录展示人数、购买人数、退款、平台费用、获客现金支出、支持工时、可提现余额与实收日期。未结算款不计入可用现金。第 31–90 天只扩大能重复成交且扣除以上成本后有盈余的渠道。不预付投放费，不假定有续费。

## Waffo 测试与正式状态

2026-12-17 再查测试店铺，网站和客服邮箱仍空，生产开关关闭。新报告候选商品 Goodbye SaaS Decision Review，单次 USD 9.00 或 19.00，暂按 digital_goods 检查参数。两次 CLI dry-run 均为 validation=local、executed=false。未创建新商品，分类、正式店铺状态和交付需另验，不能从测试环境推断商户被拒。

2026-12-15。用户已确认完成正式商户审核和提现配置，无需重复办理。测试环境 Goodbye Startup 的 Goodbye Two Weeks 已创建并读回，单次 USD 19.00，software。仅供复查旧试验，不做新报告的收款入口。托管结账页有测试标识，未支付，未交付。没有公开购买入口。

[店铺审核](https://docs.waffo.ai/settings/store-settings)独立于商户认证。测试凭据下本店返回 prodEnabled=false，website 和 supportEmail 为空。尚不清楚后台审核阶段。按本店后台核对，若已 Verified 则先排查读回差异。当前 CLI stores.update 没有上述两项。客服地址已确定，待核实平台读回与收信。不要推断个人收款信息。

### 客服邮箱接续

2026-12-16 用户确认 Goodbye 的企业客服邮箱为 `support@goodbye.help`，由阿里企业邮箱管理。收发信、账号和别名均在阿里企业邮箱处理，不使用 Resend 或 Cloudflare 管理邮箱。网站托管和 DNS 配置保持原状。

恢复支付接入时，使用上述地址核对 Waffo 的[客服邮箱设置](https://docs.waffo.ai/settings/store-settings)。地址已确定，实际收信与平台验证结果待核实。

## Waffo 上线条件

- [商品范围](https://docs.waffo.ai/mor/prohibited-products) 允许符合要求的下载，不承接人工咨询。店铺只能用于申报的网站与商品。测试登录不代表正式开通。先确认正确商户、Goodbye 专属店铺、域名、客服邮箱、商品说明、真实交付方式、退款与支持规则。确认审核及正式环境状态。不可复用其他站点的结账链接。
- [身份验证](https://docs.waffo.ai/merchant/identity-kyc)及[收款账户](https://docs.waffo.ai/merchant/payout-accounts)由本人管理，已完成的无需重做。[提现说明](https://docs.waffo.ai/merchant/payout-flow)列出通常约 10 个工作日结算、超过 10 美元方可申请提现。实际以账户显示为准。
- 新报告优先采用托管结账。付款由服务端核实后，按订单授予一次报告生成权，经营数字与报告正文只在浏览器处理，不写进支付字段。生成中断后允许同一订单恢复，避免重复收费。旧版 ZIP 不作为交付。未经授权不创建店铺、上传商品或联网下单。
- 测试模式验收付款成功可下载、取消和失败无权限、冒用链接无效、重复通知不重复发放、退款后按规则停止新下载。自建交付另测验签、错环境、错店铺、错商品、错金额及写入失败恢复。不得依赖成功跳转。正式开放前由负责人确认最终定价、售后、真实收款及网站条款。故障先撤购买入口，保留已付订单处理渠道。
