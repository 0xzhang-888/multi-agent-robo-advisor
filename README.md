# Multi-Agent Robo Advisor

> 多智能体智能投顾系统：从客户适当性评估、策略生成到合规审查与回测验证的全流程原型。

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=111)
![License](https://img.shields.io/badge/license-MIT-2ea44f)
![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions&logoColor=white)

![智能投顾系统界面](docs/dashboard.jpg)

## 项目简介

该项目是一个可解释的智能投顾 Web 原型。系统根据用户的风险倾向、最大可接受回撤、投资经验和投资期限生成五档风险画像，由基本面、技术面、行业和事件四类 Agent 完成多维分析，再由策略协调 Agent 汇总权重与组合建议。

它不只展示最终结果，还展示 Agent 协商记录、标的综合评分、自动合规结论和回测风险指标，形成一条可追溯的决策链路。

## 核心功能

- **客户适当性评估**：加权计算综合风险得分，映射为 R2-R5 五档策略模板。
- **多 Agent 策略编排**：四类领域 Agent 分析财务、趋势、行业和资讯信号，协调 Agent 输出可解释共识。
- **动态组合构建**：不同风险等级切换标的池、仓位与因子权重，标的评分可追溯到四维因子。
- **实时行情适配**：通过服务端行情适配器刷新公开市场价格与涨跌幅，接口不可用时保留本地演示数据。
- **自动合规审查**：检查客户适当性、行业集中度、收益表述和数据免责声明。
- **专业回测可视化**：展示净值对比、区间回撤、月度收益和风险收益拆解。

## 系统架构

```mermaid
flowchart LR
    U["用户"] --> UI["Web 工作台"]
    UI --> API["Node.js REST API"]
    API --> R["风险评估引擎"]
    API --> O["策略编排器"]
    O --> F["基本面 Agent"]
    O --> T["技术面 Agent"]
    O --> I["行业 Agent"]
    O --> E["事件 Agent"]
    F & T & I & E --> C["策略协调 Agent"]
    API --> G["合规规则引擎"]
    API --> Q["公开行情适配器"]
    API --> B["历史回测数据"]
    Q --> M["腾讯财经公开行情"]
```

## 技术栈

| 层级 | 技术 |
| --- | --- |
| 前端 | HTML5、CSS3、Vanilla JavaScript、SVG |
| 后端 | Node.js、原生 HTTP Server、REST API |
| 数据 | 腾讯财经公开行情、原项目模拟回测数据 |
| 工程化 | GitHub Actions、健康检查、断网降级 |

## 快速开始

### 环境要求

- Node.js 18+
- macOS、Windows 或 Linux

### 本地运行

```bash
git clone https://github.com/0xzhang-888/multi-agent-robo-advisor.git
cd multi-agent-robo-advisor
npm start
```

打开 [http://localhost:4173](http://localhost:4173)。macOS 用户也可直接双击 `启动智能投顾服务.command`。

```bash
# 可选：使用其他端口
PORT=8080 npm start

# 语法检查
npm run check
```

## API 概览

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/health` | 服务健康状态 |
| `GET` | `/api/profiles` | 获取五档风险模板 |
| `POST` | `/api/assess` | 计算客户风险评分 |
| `GET` | `/api/strategy?risk=steady` | 获取策略、持仓与因子权重 |
| `GET` | `/api/quotes?risk=steady` | 刷新当前策略标的行情 |
| `POST` | `/api/compliance` | 生成自动合规审查结论 |

## 项目结构

```text
.
├── .github/workflows/ci.yml  # 代码检查与 API 冒烟测试
├── docs/
│   ├── dashboard.jpg          # 项目截图
│   └── resume-bullets.md      # 简历与面试表述
├── public/
│   ├── index.html
│   ├── app.js
│   └── styles.css
├── server.js                 # API 与静态文件服务
└── package.json
```

## 设计说明

- 当前多 Agent 协商属于**规则驱动的可解释原型**，用于演示职责拆分、因子加权与决策汇总；尚未接入多个独立 LLM 实例。
- 页面中的当前价格来自公开行情接口；历史回测指标来自原项目教学/模拟数据，两者不应混用。
- 系统仅用于学习、技术演示和策略研究，不构成投资建议或收益承诺。

## 后续规划

- 抽象 Agent Provider，支持规则引擎与 LLM 双模式。
- 引入数据库保存客户画像、策略版本和审计日志。
- 将回测模块从静态数据升级为可配置的时间序列计算服务。

## License

[MIT](LICENSE)
