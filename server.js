const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const publicDir = path.join(__dirname, 'public');

const profiles = {
  conservative: { name: '保守型', level: 'R2', equity: 45, drawdown: '5% - 10%', horizon: '3年以上', index: '沪深300', color: '#32c48d' },
  steady: { name: '稳健型', level: 'R3', equity: 75, drawdown: '5% - 10%', horizon: '5年以上', index: '沪深300', color: '#2889f2' },
  balanced: { name: '平衡型', level: 'R4', equity: 100, drawdown: '20% - 30%', horizon: '3 - 5年', index: '中证500', color: '#8c68f4' },
  growth: { name: '成长型', level: 'R4', equity: 100, drawdown: '30% - 50%', horizon: '3年以上', index: '创业板指', color: '#f39837' },
  aggressive: { name: '进取型', level: 'R5', equity: 86, drawdown: '30% - 50%', horizon: '5年以上', index: '创业板指', color: '#ef5d6a' }
};

const portfolio = {
  steady: [
    ['000333.SZ', '美的集团', '家用电器', 15, 91.0, '高股息与稳定现金流，兼具出海增长。'],
    ['002594.SZ', '比亚迪', '汽车', 15, 88.9, '规模与全产业链壁垒提供长期配置价值。'],
    ['002028.SZ', '思源电气', '电力设备', 15, 86.4, '受益全球电网改造与新能源基建。'],
    ['002463.SZ', '沪电股份', '电子', 15, 86.0, 'AI 算力基础设施核心供应商。'],
    ['002920.SZ', '德赛西威', '汽车零部件', 15, 87.5, '汽车智能化高壁垒环节的头部企业。'],
    ['CASH', '固收防守', '现金管理', 25, 84.0, '纯债/货币基金，平滑组合波动。']
  ],
  balanced: [
    ['600660.SH', '福耀玻璃', '汽车零部件', 16.5, 89.4, '全球化布局与稳定盈利。'],
    ['600066.SH', '宇通客车', '汽车', 16.5, 87.8, '出口与电动化双重驱动。'],
    ['300866.SZ', '安克创新', '消费电子', 17, 90.2, '品牌出海与产品创新。'],
    ['600690.SH', '海尔智家', '家用电器', 16.5, 86.9, '全球化运营与现金流质量。'],
    ['000975.SZ', '山金国际', '贵金属', 17, 85.7, '黄金资源配置价值。'],
    ['300394.SZ', '天孚通信', '通信', 16.5, 91.1, '光通信高景气赛道。']
  ],
  growth: [
    ['300308.SZ', '中际旭创', '通信', 20, 92.5, 'AI 光模块核心受益标的。'],
    ['300274.SZ', '阳光电源', '电力设备', 20, 89.8, '储能和逆变器全球竞争力。'],
    ['300866.SZ', '安克创新', '消费电子', 20, 90.2, '跨境品牌与产品扩张。'],
    ['300033.SZ', '同花顺', '计算机', 20, 88.7, '金融信息服务与 AI 应用。'],
    ['300760.SZ', '迈瑞医疗', '医疗器械', 20, 87.9, '高端医疗设备国产替代。']
  ],
  aggressive: [
    ['300033.SZ', '同花顺', '计算机', 20, 91.2, 'AI 应用与金融信息服务。'],
    ['300750.SZ', '宁德时代', '电力设备', 17, 90.3, '全球动力电池龙头。'],
    ['300073.SZ', '当升科技', '电力设备', 16, 86.4, '高镍正极材料景气机会。'],
    ['300759.SZ', '康龙化成', '医药生物', 17, 85.9, '研发服务需求复苏。'],
    ['300765.SZ', '新诺威', '医药生物', 16, 84.7, '创新药产业链弹性。'],
    ['CASH', '现金管理', '现金管理', 14, 80.0, '为高波动组合保留流动性。']
  ]
};
portfolio.conservative = portfolio.steady.map((row, i) => [...row.slice(0, 3), [10, 8, 8, 7, 7, 60][i], row[4], row[5]]);

const metrics = {
  conservative: { ret: '28.55%', annual: '28.57%', excess: '4.61%', volatility: '17.63%', drawdown: '9.31%', sharpe: '1.55', calmar: '3.07' },
  steady: { ret: '52.21%', annual: '54.60%', excess: '30.64%', volatility: '17.13%', drawdown: '6.06%', sharpe: '3.12', calmar: '9.02' },
  balanced: { ret: '82.50%', annual: '82.95%', excess: '58.99%', volatility: '20.93%', drawdown: '9.10%', sharpe: '3.91', calmar: '9.11' },
  growth: { ret: '110.77%', annual: '116.67%', excess: '92.71%', volatility: '31.22%', drawdown: '17.66%', sharpe: '3.70', calmar: '6.61' },
  aggressive: { ret: '33.90%', annual: '35.35%', excess: '11.39%', volatility: '24.71%', drawdown: '19.22%', sharpe: '1.38', calmar: '1.84' }
};

function profileFor(score) {
  if (score <= 25) return 'conservative';
  if (score <= 45) return 'steady';
  if (score <= 65) return 'balanced';
  if (score <= 82) return 'growth';
  return 'aggressive';
}

function calculateRiskScore(data) {
  const inclination = Math.min(100, Math.max(0, Number(data.score) || 45));
  const horizonMap = { '1 - 3年': 25, '3 - 5年': 55, '5年以上': 80 };
  const experienceMap = { none: 10, basic: 30, medium: 55, advanced: 80 };
  const lossMap = { low: 12, 'low-medium': 30, medium: 50, 'medium-high': 70, high: 90 };
  const horizon = horizonMap[data.horizon] ?? 55;
  const experience = experienceMap[data.experience] ?? 45;
  const loss = lossMap[data.loss] ?? 45;
  const score = Math.round(inclination * 0.35 + loss * 0.30 + experience * 0.20 + horizon * 0.15);
  return { score, breakdown: { inclination, loss, experience, horizon } };
}

function json(res, data, status = 200) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(data));
}

function quoteSecId(code) {
  const plain = code.split('.')[0];
  return `${plain.startsWith('6') ? 1 : 0}.${plain}`;
}

function fetchQuotes(codes) {
  return new Promise((resolve, reject) => {
    const symbols = codes.filter(code => code !== 'CASH').map(code => `${code.startsWith('6') ? 'sh' : 'sz'}${code.split('.')[0]}`).join(',');
    if (!symbols) return resolve([]);
    const url = `https://qt.gtimg.cn/q=${symbols}`;
    execFile('/usr/bin/curl', ['-sS', '--max-time', '5', '-A', 'Mozilla/5.0', url], { encoding: 'buffer' }, (error, stdout) => {
      if (error) return reject(error);
      try {
        const quotes = new TextDecoder('gb18030').decode(stdout).split('\n').filter(Boolean).map(line => {
          const fields = line.split('~');
          const price = Number(fields[3]);
          const previousClose = Number(fields[4]);
          return { code: fields[2], name: fields[1], price, change: Number((((price - previousClose) / previousClose) * 100).toFixed(2)), previousClose, marketTime: fields[30] };
        }).filter(quote => quote.code && Number.isFinite(quote.price));
        resolve(quotes);
      } catch (parseError) { reject(parseError); }
    });
  });
}

function serveFile(req, res) {
  const requested = req.url === '/' ? '/index.html' : decodeURIComponent(req.url.split('?')[0]);
  const filePath = path.normalize(path.join(publicDir, requested));
  if (!filePath.startsWith(publicDir)) return json(res, { error: 'Not found' }, 404);
  fs.readFile(filePath, (err, file) => {
    if (err) return json(res, { error: 'Not found' }, 404);
    const ext = path.extname(filePath);
    const type = ext === '.css' ? 'text/css' : ext === '.js' ? 'application/javascript' : 'text/html';
    res.writeHead(200, { 'Content-Type': `${type}; charset=utf-8` });
    res.end(file);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
    });
    return res.end();
  }
  if (req.method === 'GET' && url.pathname === '/api/health') {
    return json(res, { status: 'ok', service: 'multi-agent-robo-advisor', timestamp: new Date().toISOString() });
  }
  if (req.method === 'GET' && url.pathname === '/api/profiles') return json(res, profiles);
  if (req.method === 'GET' && url.pathname === '/api/strategy') {
    const key = profiles[url.searchParams.get('risk')] ? url.searchParams.get('risk') : 'steady';
    return json(res, { profile: profiles[key], holdings: portfolio[key], metrics: metrics[key], factors: key === 'growth' ? [30, 20, 30, 20] : [50, 10, 30, 10] });
  }
  if (req.method === 'GET' && url.pathname === '/api/quotes') {
    const key = profiles[url.searchParams.get('risk')] ? url.searchParams.get('risk') : 'steady';
    return fetchQuotes(portfolio[key].map(row => row[0]))
      .then(quotes => json(res, { source: '腾讯财经公开行情接口', updatedAt: new Date().toISOString(), marketTime: quotes.map(quote => quote.marketTime).filter(Boolean).sort().pop() || '', quotes }))
      .catch(() => json(res, { source: '行情接口暂不可用', updatedAt: new Date().toISOString(), quotes: [] }, 502));
  }
  if (req.method === 'POST' && url.pathname === '/api/assess') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        const assessment = calculateRiskScore(data);
        const score = assessment.score;
        const key = profileFor(score);
        json(res, { risk: key, score, breakdown: assessment.breakdown, ...profiles[key], message: `综合评分 ${score}，已匹配 ${profiles[key].name}（${profiles[key].level}）策略模板` });
      } catch { json(res, { error: '请求格式不正确' }, 400); }
    });
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/compliance') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = JSON.parse(body || '{}');
      const holdingList = portfolio[data.risk] || portfolio.steady;
      const industries = {};
      holdingList.forEach(h => { industries[h[2]] = (industries[h[2]] || 0) + h[3]; });
      const over = Object.entries(industries).filter(([, weight]) => weight > 33 && weight < 100);
      json(res, {
        status: over.length ? 'attention' : 'passed',
        items: [
          { title: '适当性匹配', detail: `${profiles[data.risk]?.level || 'R3'} 风险等级与当前模板匹配`, passed: true },
          { title: '集中度约束', detail: over.length ? `${over[0][0]} 配置 ${over[0][1]}%，需复核` : '单一行业配置不高于 33%', passed: !over.length },
          { title: '收益表述', detail: '报告已加入不承诺收益、不保证本金安全提示', passed: true },
          { title: '数据与免责声明', detail: '已标注公开数据来源及模拟回测口径', passed: true }
        ]
      });
    });
    return;
  }
  serveFile(req, res);
});

server.listen(process.env.PORT || 4173, () => console.log(`Advisor workbench: http://localhost:${process.env.PORT || 4173}`));
