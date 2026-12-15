# Goodbye 两周决策工具 · 首单验证

2026-12-15。内部试价稿。免费站保持原样，已创建测试商品，未发布正式商品或接入真实收款。目标是在不增加持续人工交付的前提下，验证真实创始人是否愿意为少走两周弯路买一份可重复使用的工具。

## 买家可看的报价草稿

**Would two more weeks of work pay for themselves?**

If a feature costs $80 plus 16 hours at $20 an hour, it takes 20 extra sales at $20 contribution just to cover the difference. Could your current audience support that?

Goodbye Two Weeks compares shipping now with building for 14 more days. See the additional buyers you need, what happens if margins halve, and whether you can check demand before cash runs out. Replace the example with your own numbers and print a one-page decision sheet.

**Proposed price · US$19 once.** Downloadable ZIP with an offline English/Chinese calculator, a quick guide and two sample PDFs. Requires a desktop browser with JavaScript. No subscription. No consulting or demand forecast. Save a private plan file before closing. Reopen it to compare the original assumptions with new evidence. Preview only. Orders are not open.

## 判断依据

- [DimeADozen](https://www.dimeadozen.ai/) 免费预览后报告从 9 美元起。[IdeaProof](https://ideaproof.io/pricing) 有 19.99 欧元起的一次性点数包。公开报价只证明对方有这种卖法，无法得知其净利润或本项目的成交概率。
- 免费站比较路线与时间。独立下载版新增工时机会成本、增量销量、转化率差、净贡献减半压力测试和打印。不承诺替买家做咨询，不限制网站既有免费功能。若用户看完样稿只需要免费版，记录原因，停止增加付费功能。
- 内部样例的 20 份是买家的假设项目需要的增量销量。19 美元是工具的候选售价，两者互不相关。

## 90 天内的取舍

1. 第 1–3 天准备双语样张、报价和交付包。向已有同意且愿意看报价的真实创始人展示，记录是否能说出一个会因此调整的决定。对外联系另按授权。
2. 第 4–7 天以明确愿按该价格购买并询问如何取得为意向信号。先核对商户、站点与商品归属，再做测试订单。只有意向不算成交，未触达不能当成拒绝。
3. 第 8–14 天争取首笔独立买家付款。若 5 位合格用户看过报价均无意向，暂停收款工程，先复核替代方案和拒绝原因。原产品的真实行动、14 天回访与 28 天复用另记。
4. 第 15–30 天按实际销售记录展示人数、购买人数、退款、平台费用、获客现金支出、支持工时、可提现余额与实收日期。未结算款不计入可用现金。第 31–90 天只扩大能重复成交且扣除以上成本后有盈余的渠道。不预付投放费，不假定有续费。

## Waffo 测试与正式状态

2026-12-15。用户已确认完成正式商户审核和提现配置，无需重复办理。测试环境 Goodbye Startup 的 Goodbye Two Weeks 已创建并读回，单次 USD 19.00，software。复用现有商品，勿重复创建。托管结账页有测试标识，未支付，未交付。没有公开购买入口。

[店铺审核](https://docs.waffo.ai/settings/store-settings)独立于商户认证。测试凭据下本店返回 prodEnabled=false，website 和 supportEmail 为空。尚不清楚后台审核阶段。按本店后台核对，若已 Verified 则先排查读回差异。当前 CLI stores.update 没有上述两项。需要可公开且能接收验证邮件的客服邮箱。不要推断个人收款信息。

### 客服邮箱接续

2026-12-15 只读核对。两台权威 DNS 服务器返回相同的 3 条 MX，指向阿里企业邮箱。域名收信已有配置，尚未确认 `support@goodbye.help` 对应的邮箱或别名是否存在、可收信或获准公开。Waffo 将[客服邮箱显示在收据上](https://docs.waffo.ai/settings/store-settings)。

恢复后优先在现有阿里邮箱后台核实地址归属。若缺失，在明确收件人并获授权后，可按[阿里邮箱账号别名指南](https://help.aliyun.com/zh/document_detail/36738.html)给现有邮箱添加别名。验证收信后才填入店铺。不需要为此改 MX。若邮件服务发生变化，先重新查询权威记录。

## Waffo 上线条件

- [商品范围](https://docs.waffo.ai/mor/prohibited-products) 允许符合要求的下载，不承接人工咨询。店铺只能用于申报的网站与商品。测试登录不代表正式开通。先确认正确商户、Goodbye 专属店铺、域名、客服邮箱、商品说明、真实交付方式、退款与支持规则。确认审核及正式环境状态。不可复用其他站点的结账链接。
- [身份验证](https://docs.waffo.ai/merchant/identity-kyc)及[收款账户](https://docs.waffo.ai/merchant/payout-accounts)由本人管理，已完成的无需重做。[提现说明](https://docs.waffo.ai/merchant/payout-flow)列出通常约 10 个工作日结算、超过 10 美元方可申请提现。实际以账户显示为准。
- 先确认平台能否安全托管并自动交付 ZIP。若可以，优先托管结账与交付。否则在确认维护成本后，才考虑独立的服务端付款核验和受限下载。未经授权不创建店铺、上传商品或联网下单。
- 测试模式验收付款成功可下载、取消和失败无权限、冒用链接无效、重复通知不重复发放、退款后按规则停止新下载。自建交付另测验签、错环境、错店铺、错商品、错金额及写入失败恢复。不得依赖成功跳转。正式开放前由负责人确认最终定价、售后、真实收款及网站条款。故障先撤购买入口，保留已付订单处理渠道。
