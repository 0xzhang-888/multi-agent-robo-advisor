# 简历与面试表述

## 项目名称

**多智能体智能投顾系统 | 全栈个人项目**

技术栈：`Node.js` / `JavaScript` / `REST API` / `SVG` / `GitHub Actions`

## 简历版（4 条）

- 从 0 到 1 设计并实现智能投顾 Web 系统，打通“客户风险画像 - 多 Agent 策略生成 - 合规审查 - 回测验证”端到端流程，实现五档风险策略的动态切换。
- 构建投资者适当性评估引擎，将主观风险倾向、最大可接受回撤、投资经验和投资期限按 `35% / 30% / 20% / 15%` 加权，自动映射 R2-R5 风险等级与组合仓位。
- 设计基本面、技术面、行业、事件 4 类领域 Agent 与策略协调 Agent，将因子权重、标的评分、协商记录和最终配置在前端可解释化，提升策略决策的可追溯性。
- 实现公开市场行情适配、合规规则引擎与 SVG 回测看板，支持净值对比、最大回撤、月度收益、夏普比率等指标；通过 GitHub Actions 完成语法检查与 API 冒烟测试。

## 精简版（3 条）

- 独立完成多智能体智能投顾系统，使用 Node.js + Vanilla JavaScript 构建前后端，覆盖风险评估、组合构建、合规审查和回测可视化。
- 实现 4 类领域 Agent + 1 个协调 Agent 的可解释策略编排，根据五档客户风险模板动态调整因子权重、标的池与仓位。
- 接入公开行情并设计服务降级机制，实现行业集中度等合规校验、三类回测图表和六项风险收益指标，并配置 CI 自动检查。

## 30 秒面试介绍

这是一个我从原始研究材料重构出来的全栈智能投顾原型。用户先完成风险画像，系统将四类风险因子加权映射到五档策略；之后由基本面、技术面、行业和事件 Agent 分析，再由协调 Agent 生成最终组合。我还做了实时行情适配、自动合规审查和回测可视化。这个项目的重点是不仅给出投资结论，也把每个 Agent 的作用、权重和合规依据都展示出来。

## 面试时应如实说明

- 当前 Agent 为规则驱动、职责分工明确的原型，不是 5 个独立大模型实例。
- 当前价格数据可实时刷新，但回测指标来自原项目的模拟数据，不会随实时行情重算。
- 项目亮点是系统设计、可解释决策、合规规则和完整工程链路，而不是宣称能预测股价。

## GitHub 仓库描述

`An explainable multi-agent robo-advisor prototype covering suitability assessment, portfolio construction, compliance review, live quote refresh and backtesting.`

## 建议 Topics

`robo-advisor` `multi-agent` `fintech` `portfolio-optimization` `backtesting` `nodejs` `javascript` `rest-api` `data-visualization`

