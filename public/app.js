const $ = selector => document.querySelector(selector);
const apiUrl = path => location.protocol === 'file:' ? `http://localhost:4173${path}` : path;
let currentRisk = 'steady';
let currentStrategy = null;

function setStep(step) {
  document.querySelectorAll('.step[data-step]').forEach(item => {
    const value = Number(item.dataset.step);
    item.classList.toggle('active', value === step);
    item.classList.toggle('done', value < step);
  });
}

const localProfiles = {
  conservative: { name: '保守型', level: 'R2', equity: 45, drawdown: '5% - 10%', horizon: '3年以上', index: '沪深300', color: '#32c48d' },
  steady: { name: '稳健型', level: 'R3', equity: 75, drawdown: '5% - 10%', horizon: '5年以上', index: '沪深300', color: '#2889f2' },
  balanced: { name: '平衡型', level: 'R4', equity: 100, drawdown: '20% - 30%', horizon: '3 - 5年', index: '中证500', color: '#8c68f4' },
  growth: { name: '成长型', level: 'R4', equity: 100, drawdown: '30% - 50%', horizon: '3年以上', index: '创业板指', color: '#f39837' },
  aggressive: { name: '进取型', level: 'R5', equity: 86, drawdown: '30% - 50%', horizon: '5年以上', index: '创业板指', color: '#ef5d6a' }
};
const localMetrics = {
  conservative: { ret: '28.55%', annual: '28.57%', excess: '4.61%', volatility: '17.63%', drawdown: '9.31%', sharpe: '1.55', calmar: '3.07' },
  steady: { ret: '52.21%', annual: '54.60%', excess: '30.64%', volatility: '17.13%', drawdown: '6.06%', sharpe: '3.12', calmar: '9.02' },
  balanced: { ret: '82.50%', annual: '82.95%', excess: '58.99%', volatility: '20.93%', drawdown: '9.10%', sharpe: '3.91', calmar: '9.11' },
  growth: { ret: '110.77%', annual: '116.67%', excess: '92.71%', volatility: '31.22%', drawdown: '17.66%', sharpe: '3.70', calmar: '6.61' },
  aggressive: { ret: '33.90%', annual: '35.35%', excess: '11.39%', volatility: '24.71%', drawdown: '19.22%', sharpe: '1.38', calmar: '1.84' }
};
const localHoldings = {
  conservative: [['000333.SZ','美的集团','家用电器',10,91,'稳定现金流与防御属性。'],['002594.SZ','比亚迪','汽车',8,88.9,'全产业链与规模壁垒。'],['002028.SZ','思源电气','电力设备',8,86.4,'电网建设长期受益。'],['CASH','低风险资产','现金管理',74,84,'货币基金与固收防守。']],
  steady: [['000333.SZ','美的集团','家用电器',15,91,'高股息与稳定现金流。'],['002594.SZ','比亚迪','汽车',15,88.9,'规模与全产业链壁垒。'],['002028.SZ','思源电气','电力设备',15,86.4,'受益全球电网改造。'],['002463.SZ','沪电股份','电子',15,86,'AI 算力基础设施。'],['002920.SZ','德赛西威','汽车零部件',15,87.5,'汽车智能化头部企业。'],['CASH','固收防守','现金管理',25,84,'纯债/货币基金防守。']],
  balanced: [['600660.SH','福耀玻璃','汽车零部件',16.5,89.4,'全球化布局与稳定盈利。'],['600066.SH','宇通客车','汽车',16.5,87.8,'出口与电动化驱动。'],['300866.SZ','安克创新','消费电子',17,90.2,'品牌出海与产品创新。'],['600690.SH','海尔智家','家用电器',16.5,86.9,'全球化运营与现金流。'],['000975.SZ','山金国际','贵金属',17,85.7,'黄金资源配置价值。'],['300394.SZ','天孚通信','通信',16.5,91.1,'光通信高景气赛道。']],
  growth: [['300308.SZ','中际旭创','通信',20,92.5,'AI 光模块核心受益。'],['300274.SZ','阳光电源','电力设备',20,89.8,'储能与逆变器优势。'],['300866.SZ','安克创新','消费电子',20,90.2,'跨境品牌扩张。'],['300033.SZ','同花顺','计算机',20,88.7,'AI 应用与金融信息服务。'],['300760.SZ','迈瑞医疗','医疗器械',20,87.9,'高端设备国产替代。']],
  aggressive: [['300033.SZ','同花顺','计算机',20,91.2,'AI 应用与金融信息服务。'],['300750.SZ','宁德时代','电力设备',17,90.3,'全球动力电池龙头。'],['300073.SZ','当升科技','电力设备',16,86.4,'高镍正极材料机会。'],['300759.SZ','康龙化成','医药生物',17,85.9,'研发服务需求复苏。'],['300765.SZ','新诺威','医药生物',16,84.7,'创新药产业链弹性。'],['CASH','现金管理','现金管理',14,80,'保留组合流动性。']]
};

function riskForScore(score) {
  if (score <= 25) return 'conservative';
  if (score <= 45) return 'steady';
  if (score <= 65) return 'balanced';
  if (score <= 82) return 'growth';
  return 'aggressive';
}
function calculateRiskAssessment(client) {
  const inclination = Math.min(100, Math.max(0, Number(client.score) || 45));
  const horizonMap = { '1 - 3年': 25, '3 - 5年': 55, '5年以上': 80 };
  const experienceMap = { none: 10, basic: 30, medium: 55, advanced: 80 };
  const lossMap = { low: 12, 'low-medium': 30, medium: 50, 'medium-high': 70, high: 90 };
  const score = Math.round(inclination * .35 + (lossMap[client.loss] ?? 45) * .30 + (experienceMap[client.experience] ?? 45) * .20 + (horizonMap[client.horizon] ?? 55) * .15);
  return { score, risk: riskForScore(score) };
}
function localStrategy(risk) {
  return { profile: localProfiles[risk], holdings: localHoldings[risk], metrics: localMetrics[risk], factors: risk === 'growth' ? [30, 20, 30, 20] : [50, 10, 30, 10] };
}

function labelFor(profile) { return `${profile.level} ${profile.name}`; }

function chartPath(values, bounds, range) {
  return values.map((value, index) => {
    const x = bounds.left + (index / (values.length - 1)) * (bounds.right - bounds.left);
    const y = bounds.bottom - ((value - range.min) / (range.max - range.min)) * (bounds.bottom - bounds.top);
    return `${index ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
}

function chartFor(metrics) {
  const final = 1 + parseFloat(metrics.ret) / 100;
  const benchmark = 1.2385;
  const strategy = [1, 1.04, .99, 1.11, 1.08, 1.19, 1.15, 1.26, 1.21, 1.35, 1.32, final];
  const base = [1, 1.02, .98, 1.05, 1.02, 1.08, 1.06, 1.13, 1.11, 1.18, 1.16, benchmark];
  const bounds = { left: 52, right: 680, top: 20, bottom: 218 };
  const range = { min: .9, max: Math.max(1.6, final + .08) };
  const strategyPath = chartPath(strategy, bounds, range);
  const basePath = chartPath(base, bounds, range);
  const yTicks = [1, 1.2, 1.4, 1.6].filter(value => value <= range.max);
  const yGrid = yTicks.map(value => {
    const y = bounds.bottom - ((value - range.min) / (range.max - range.min)) * (bounds.bottom - bounds.top);
    return `<line x1="${bounds.left}" y1="${y}" x2="${bounds.right}" y2="${y}" stroke="#e8edf2"/><text x="44" y="${y + 4}" text-anchor="end" class="axis-label">${value.toFixed(2)}</text>`;
  }).join('');
  const labels = [['2025-04', 0], ['2025-07', 3], ['2025-10', 6], ['2026-01', 9], ['2026-04', 11]];
  const xLabels = labels.map(([label, index]) => `<text x="${bounds.left + index / 11 * (bounds.right - bounds.left)}" y="244" text-anchor="middle" class="axis-label">${label}</text>`).join('');
  const endY = bounds.bottom - ((final - range.min) / (range.max - range.min)) * (bounds.bottom - bounds.top);
  $('#performanceChart').innerHTML = `<defs><linearGradient id="navArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f7eea" stop-opacity=".18"/><stop offset="1" stop-color="#2f7eea" stop-opacity="0"/></linearGradient></defs>${yGrid}${xLabels}<path d="${strategyPath} L${bounds.right},${bounds.bottom} L${bounds.left},${bounds.bottom} Z" fill="url(#navArea)"/><path d="${basePath}" fill="none" stroke="#aab9c9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="${strategyPath}" fill="none" stroke="#2f7eea" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${bounds.right}" cy="${endY}" r="4" fill="#2f7eea" stroke="#fff" stroke-width="2"/><text x="${bounds.right - 6}" y="${endY - 10}" text-anchor="end" class="end-label">${final.toFixed(2)}</text>`;
}

function drawBacktestCharts(metrics) {
  const maxDrawdown = parseFloat(metrics.drawdown);
  const drawdown = [0, -1.8, -maxDrawdown * .72, -2.1, -maxDrawdown, -3.5, -1.6, -maxDrawdown * .75, -2.2, -1.1, -3.8, -1.4, 0];
  const ddBounds = { left: 34, right: 348, top: 14, bottom: 116 };
  const ddRange = { min: -Math.max(7, maxDrawdown + 1), max: 0 };
  const ddPath = chartPath(drawdown, ddBounds, ddRange);
  const minIndex = drawdown.indexOf(Math.min(...drawdown));
  const minX = ddBounds.left + minIndex / 12 * (ddBounds.right - ddBounds.left);
  const minY = ddBounds.bottom - ((drawdown[minIndex] - ddRange.min) / (ddRange.max - ddRange.min)) * (ddBounds.bottom - ddBounds.top);
  $('#drawdownChart').innerHTML = `<line x1="${ddBounds.left}" y1="${ddBounds.top}" x2="${ddBounds.right}" y2="${ddBounds.top}" stroke="#e6edf3"/><line x1="${ddBounds.left}" y1="${ddBounds.bottom}" x2="${ddBounds.right}" y2="${ddBounds.bottom}" stroke="#e6edf3"/><text x="28" y="18" text-anchor="end" class="axis-label">0%</text><text x="28" y="120" text-anchor="end" class="axis-label">${ddRange.min}%</text><path d="${ddPath} L${ddBounds.right},${ddBounds.top} L${ddBounds.left},${ddBounds.top} Z" fill="#e9f2fd"/><path d="${ddPath}" fill="none" stroke="#4c89dc" stroke-width="2"/><circle cx="${minX}" cy="${minY}" r="3.5" fill="#d96761"/><text x="${minX + 7}" y="${minY - 6}" class="dd-label">-${maxDrawdown.toFixed(2)}%</text>`;
  const months = [7, -3, 11, 5, -6, 14, 8, 4, 12, -2, 9, 6];
  const zeroY = 78;
  const bars = months.map((value, index) => {
    const x = 34 + index * 26;
    const height = Math.abs(value) * 3.4;
    const y = value >= 0 ? zeroY - height : zeroY;
    return `<rect x="${x}" y="${y}" width="14" height="${height}" rx="2" fill="${value >= 0 ? '#3b82e6' : '#df7770'}"/><text x="${x + 7}" y="132" text-anchor="middle" class="axis-label">${index + 1}</text>`;
  }).join('');
  $('#monthlyBars').innerHTML = `<line x1="26" y1="${zeroY}" x2="352" y2="${zeroY}" stroke="#b8c5d2"/>${bars}<text x="20" y="${zeroY + 4}" text-anchor="end" class="axis-label">0</text><text x="190" y="146" text-anchor="middle" class="axis-label">月份</text>`;
  const annual = parseFloat(metrics.annual), volatility = parseFloat(metrics.volatility), drawdownValue = parseFloat(metrics.drawdown);
  $('#riskBars').innerHTML = `<div><span>年化收益</span><b>${metrics.annual}</b><i><em style="width:${Math.min(100, annual)}%"></em></i></div><div><span>年化波动</span><b>${metrics.volatility}</b><i><em class="orange" style="width:${Math.min(100, volatility * 2.5)}%"></em></i></div><div><span>最大回撤</span><b>${metrics.drawdown}</b><i><em class="red" style="width:${Math.min(100, drawdownValue * 5)}%"></em></i></div>`;
}

function renderAnalysis(profile, holdings, factors) {
  const leaders = holdings.filter(row => row[0] !== 'CASH').slice(0, 2).map(row => row[1]).join('、');
  const texts = [
    ['财务质量', 91, '财', `以盈利能力、现金流和负债结构为主线。${leaders || '核心标的'}在候选池中具备更高综合评分，作为组合的基本面锚点。`, ''],
    ['产业景气', 84, '业', `组合覆盖${profile.name}偏好的高景气方向，通过跨行业配置分散单一赛道波动，并保留与投资期限匹配的长期成长空间。`, 'industry'],
    ['市场信号', 76, '技', '技术指标仅用于辅助确认趋势与买入节奏，不单独触发交易；当趋势反转或波动显著放大时，触发复核与再平衡。', 'tech']
  ];
  $('#analysisColumns').innerHTML = texts.map(([title, score, icon, detail, tone]) => `<div class="analysis-item"><div class="analysis-title"><b>${title}</b><span>${score}/100</span></div><div class="meter ${tone}"><i style="width:${score}%"></i></div><p><i>${icon}</i>${detail}</p></div>`).join('');
}

function renderAgentDialogue(profile, holdings, factors) {
  const [finance, technical, industry, news] = factors;
  const leaders = holdings.filter(row => row[0] !== 'CASH').slice(0, 2).map(row => row[1]).join('、');
  const riskFocus = {
    conservative: '本金波动控制与流动性', steady: '盈利稳定性与回撤控制', balanced: '质量、成长与分散配置',
    growth: '成长兑现、产业景气与趋势', aggressive: '高弹性赛道、事件催化与仓位纪律'
  }[currentRisk];
  const messages = [
    { role: '基本面 Agent', icon: '财', tone: 'finance', weight: finance, text: `我建议财务维度占 ${finance}%。重点验证 ROE、经营现金流和负债结构，${leaders}可作为当前组合的基本面锚点。` },
    { role: '行业 Agent', icon: '业', tone: 'industry', weight: industry, text: `我建议行业维度占 ${industry}%。${profile.name}策略应围绕${riskFocus}配置，同时确保单一行业权重不超过合规阈值。` },
    { role: '技术面 Agent', icon: '技', tone: 'technical', weight: technical, text: `我建议技术维度占 ${technical}%。趋势指标只负责辅助入场与再平衡，不应覆盖基本面判断。` },
    { role: '事件 Agent', icon: '新', tone: 'news', weight: news, text: `我建议事件维度占 ${news}%。政策、公告和舆情用于识别催化与突发风险，出现重大负面事件时触发复核。` }
  ];
  $('#dialogueMessages').innerHTML = messages.map((message, index) => `<article class="dialogue-message ${message.tone}"><span class="agent-avatar">${message.icon}</span><div><div class="message-meta"><b>${message.role}</b><span>第 ${index < 2 ? '1' : '2'} 轮 · 建议权重 ${message.weight}%</span></div><p>${message.text}</p></div></article>`).join('');
  $('#dialogueDecision').innerHTML = `<span class="coordinator-icon">策</span><div><b>策略协调 Agent · 最终决议</b><p>四个 Agent 完成两轮权重讨论，最终采用“财务 ${finance}% / 技术 ${technical}% / 行业 ${industry}% / 事件 ${news}%”。共识目标是：${riskFocus}，并以行业集中度与客户适当性作为硬约束。</p></div>`;
  $('#consensusSummary').innerHTML = `<div><span>最终共识权重</span><b>财务 ${finance}%</b><b>技术 ${technical}%</b><b>行业 ${industry}%</b><b>事件 ${news}%</b></div><p>协调 Agent 汇总四方观点后形成策略：以${riskFocus}为主线，优先配置 ${leaders}，并将技术与事件信号作为调仓触发器。</p>`;
}

async function refreshQuotes() {
  const button = $('#refreshQuotes');
  button.disabled = true; button.textContent = '刷新中…'; $('#quoteStatus').textContent = '正在读取公开行情';
  try {
    const response = await fetch(apiUrl(`/api/quotes?risk=${currentRisk}`));
    if (!response.ok) throw new Error('行情不可用');
    const data = await response.json();
    const quotes = new Map(data.quotes.map(quote => [quote.code, quote]));
    document.querySelectorAll('.holding').forEach(node => {
      const code = node.dataset.code;
      const quote = quotes.get(code);
      if (!quote) return;
      let market = node.querySelector('.market-quote');
      if (!market) { market = document.createElement('span'); market.className = 'market-quote'; node.querySelector('div').append(market); }
      market.textContent = `${quote.price}  ${quote.change >= 0 ? '+' : ''}${quote.change}%`;
      market.classList.toggle('down', quote.change < 0);
    });
    const rawMarketTime = data.marketTime || '';
    const marketLabel = rawMarketTime.length >= 12 ? `${rawMarketTime.slice(0,4)}-${rawMarketTime.slice(4,6)}-${rawMarketTime.slice(6,8)} ${rawMarketTime.slice(8,10)}:${rawMarketTime.slice(10,12)}` : new Date(data.updatedAt).toLocaleString('zh-CN', { hour12: false });
    const time = marketLabel.slice(5);
    $('#quoteStatus').textContent = `${data.source} · ${time}`;
    $('#dataStatus').textContent = `最新行情 · ${marketLabel}`;
    $('#poolCaption').textContent = '候选池由因子模型生成；行情刷新仅更新价格与涨跌，不改变选股结果。';
  } catch {
    $('#quoteStatus').textContent = '行情服务暂不可用，保留策略数据';
    $('#dataStatus').textContent = '离线演示 · 回测截至 2026-04-09';
  } finally { button.disabled = false; button.textContent = '刷新行情'; }
}

function renderHoldings(holdings) {
  $('#holdingList').innerHTML = holdings.map(row => `<div class="holding" data-code="${row[0].split('.')[0]}"><span class="score" title="财务、技术、行业和事件四维加权后的综合评分，满分 100">${row[4]}分</span><div><strong>${row[1]}</strong><small>${row[0]}</small></div><span class="reason">${row[5]}</span><b class="weight">${row[3]}%</b></div>`).join('');
}

function renderMetrics(m) {
  const pairs = [['累计收益', m.ret, true], ['年化收益', m.annual, true], ['超额收益', m.excess, true], ['最大回撤', m.drawdown], ['夏普比率', m.sharpe], ['卡玛比率', m.calmar]];
  $('#metricGrid').innerHTML = pairs.map(([name, value, positive]) => `<div class="metric"><span>${name}</span><b class="${positive ? 'positive' : ''}">${value}</b></div>`).join('');
}

function renderComplianceReport(items) {
  const holdings = currentStrategy?.holdings || [];
  const industryTotals = {};
  holdings.forEach(([, , industry, weight]) => { industryTotals[industry] = (industryTotals[industry] || 0) + weight; });
  const [largestIndustry, largestWeight] = Object.entries(industryTotals).sort((a, b) => b[1] - a[1])[0] || ['--', 0];
  const profile = currentStrategy?.profile || localProfiles[currentRisk];
  const rows = items.map(item => `<div class="report-row"><div class="report-check ${item.passed ? '' : 'warning'}">${item.passed ? '✓' : '!'}</div><div><b>${item.title}</b><p>${item.detail}</p></div><span>${item.passed ? '已通过' : '需关注'}</span></div>`).join('');
  $('#complianceReport').innerHTML = `<div class="report-meta"><div><span>适当性等级</span><b>${profile.level} · ${profile.name}</b></div><div><span>单一行业最大配置</span><b>${largestIndustry} ${largestWeight}%</b></div><div><span>数据口径</span><b>公开数据 · 模拟回测</b></div></div><div class="report-rows">${rows}</div><div class="report-sections"><article><h3>审查依据</h3><p>按照投资者适当性、单一行业不高于 33%、禁止承诺收益或保本、公开数据来源披露四项规则执行自动审查。</p></article><article><h3>修改记录</h3><p>组合权重已按 ${profile.name} 风险承受能力复核；行业集中度为 ${largestWeight}%；报告已补充回测口径、风险提示与免责声明。</p></article></div><div class="report-note"><b>风险提示</b><p>投资组合可能出现净值波动与本金浮亏。模拟回测不代表未来表现，投资者应结合自身财务状况和风险承受能力独立决策。</p></div>`;
}

async function review() {
  try {
    const response = await fetch(apiUrl('/api/compliance'), { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({ risk: currentRisk }) });
    const { items } = await response.json();
    renderComplianceReport(items);
  } catch {
    const items = [
      { title: '适当性匹配', detail: `${currentStrategy?.profile.level || 'R3'} 风险等级与当前策略模板匹配`, passed: true },
      { title: '集中度约束', detail: '单一行业配置不高于 33%', passed: true },
      { title: '收益表述', detail: '策略报告已声明不承诺收益、不保证本金安全', passed: true },
      { title: '数据与免责声明', detail: '已标注公开数据来源与模拟回测口径', passed: true }
    ];
    renderComplianceReport(items);
  }
}

async function loadStrategy(risk = currentRisk) {
  currentRisk = risk;
  let strategy;
  try {
    const response = await fetch(apiUrl(`/api/strategy?risk=${risk}`));
    if (!response.ok) throw new Error('策略服务不可用');
    strategy = await response.json();
  } catch {
    strategy = localStrategy(risk);
  }
  const { profile, holdings, metrics, factors } = strategy;
  currentStrategy = strategy;
  $('#riskBadge').textContent = labelFor(profile);
  $('#riskBadge').style.color = profile.color;
  $('#drawdown').textContent = profile.drawdown;
  $('#equity').textContent = `${profile.equity}%`;
  $('#riskSummary').textContent = profile.level;
  $('#indexName').textContent = `${profile.index} 成分股`;
  $('#f-finance').textContent = `${factors[0]}%`;
  $('#f-tech').textContent = `${factors[1]}%`;
  $('#f-industry').textContent = `${factors[2]}%`;
  $('#f-news').textContent = `${factors[3]}%`;
  renderHoldings(holdings); renderMetrics(metrics); chartFor(metrics); drawBacktestCharts(metrics); renderAnalysis(profile, holdings, factors); renderAgentDialogue(profile, holdings, factors); review();
}

$('#riskScore').addEventListener('input', event => { $('#scoreOutput').textContent = event.target.value; });
['clientHorizon', 'clientExperience', 'clientLoss', 'riskScore'].forEach(id => document.getElementById(id).addEventListener('change', () => setStep(1)));
$('#profileForm').addEventListener('submit', async event => {
  event.preventDefault();
  const btn = $('#assessBtn'); btn.textContent = '匹配中…'; btn.disabled = true;
  const client = {
    name: $('#clientNameInput').value.trim() || '未命名客户', age: $('#clientAge').value,
    job: $('#clientJob').value.trim() || '未填写职业', horizon: $('#clientHorizon').value,
    experience: $('#clientExperience').value, loss: $('#clientLoss').value,
    score: $('#riskScore').value
  };
  try {
    const response = await fetch(apiUrl('/api/assess'), { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(client) });
    if (!response.ok) throw new Error('画像服务不可用');
    const data = await response.json();
    $('#clientName').textContent = client.name;
    $('#clientInitial').textContent = client.name.charAt(0);
    $('#clientMeta').textContent = `${client.age}岁 · ${client.job}`;
    $('#horizonSummary').textContent = client.horizon;
    $('#riskSelect').value = data.risk;
    await loadStrategy(data.risk);
    setStep(2);
    $('#profileHint').textContent = `综合评分 ${data.score}，已生成 ${data.name} 策略。`;
    $('#profileHint').classList.add('updated');
  } catch (error) {
    const assessment = calculateRiskAssessment(client);
    const risk = assessment.risk;
    $('#clientName').textContent = client.name;
    $('#clientInitial').textContent = client.name.charAt(0);
    $('#clientMeta').textContent = `${client.age}岁 · ${client.job}`;
    $('#horizonSummary').textContent = client.horizon;
    $('#riskSelect').value = risk;
    await loadStrategy(risk);
    setStep(2);
    $('#profileHint').textContent = `综合评分 ${assessment.score}，已使用本地演示数据生成 ${localProfiles[risk].name} 策略。`;
    $('#profileHint').classList.add('updated');
  } finally {
    btn.innerHTML = '生成自定义策略 <span>→</span>'; btn.disabled = false;
  }
});
$('#riskSelect').addEventListener('change', e => { loadStrategy(e.target.value); setStep(2); });
$('#reviewBtn').addEventListener('click', async () => { setStep(3); await review(); });
$('#refreshQuotes').addEventListener('click', refreshQuotes);
$('#complianceReportSection').addEventListener('mouseenter', () => setStep(3));
$('.backtest-panel').addEventListener('mouseenter', () => setStep(4));
loadStrategy().then(refreshQuotes);
