let iranHistory = [];

// ⚡ Fetch قیمت طلای ایران از TGJU + Milli
async function fetchIranGold() {
  try {
    const res1 = await fetch('https://api.tgju.online/v1/market/price/gold_18');
    const data1 = await res1.json();
    const price1 = parseInt(data1.data.p.replace(/,/g,''));

    const res2 = await fetch('https://api.milli.ir/gold18'); // API رسمی Milli
    const data2 = await res2.json();
    const price2 = parseInt(data2.price.replace(/,/g,''));

    const prices = [price1, price2];
    const finalPrice = prices.sort((a,b)=>Math.abs(a - prices.reduce((x,y)=>x+y,0)/prices.length))[0];

    document.getElementById('iranGold').innerText = finalPrice + ' تومان';
    iranHistory.push(finalPrice);
    if (iranHistory.length > 3600) iranHistory.shift();
  } catch(e){ console.log('خطا در دریافت طلای ایران', e); }
}

// ⚡ Fetch طلای جهانی و حباب سکه (نمونه)
async function fetchWorldGold() {
  try {
    const res = await fetch('https://api.tgju.online/v1/market/price/ons');
    const data = await res.json();
    document.getElementById('worldGold').innerText = parseInt(data.data.p.replace(/,/g,'')) + ' دلار';
  } catch(e){ console.log('خطا در طلای جهانی', e); }
}

async function fetchSekehBubble() {
  try {
    const res = await fetch('https://api.tgju.online/v1/market/price/sekee');
    const data = await res.json();
    document.getElementById('sekeBubble').innerText = parseInt(data.data.p.replace(/,/g,'')) + ' تومان';
  } catch(e){ console.log('خطا در حباب سکه', e); }
}

// ⚡ تحلیل لحظه‌ای با حد ضرر و حد سود
function analyze() {
  if (!iranHistory.length) return;
  const current = iranHistory[iranHistory.length-1];
  let stopLoss = current - 1000000; // نمونه حد ضرر دینامیک
  let takeProfit = current + 1000000; // نمونه حد سود دینامیک
  document.getElementById('stopLoss').innerText = "حد ضرر: " + stopLoss + " تومان";
  document.getElementById('takeProfit').innerText = "حد سود: " + takeProfit + " تومان";

  let adviceText = "🟡 صبر کن";
  if (current <= stopLoss) adviceText = "📉 بفروش";
  else if (current >= takeProfit) adviceText = "📈 بخر";

  const adviceDiv = document.getElementById('advice');
  adviceDiv.innerText = "تحلیل: " + adviceText;
  adviceDiv.className = adviceText.includes("بخر") ? "green" : adviceText.includes("بفروش") ? "red" : "yellow";
}

// ⚡ پیش‌بینی ۱ ساعت آینده با روند ساده خطی
function predict() {
  if (iranHistory.length < 10) return;
  const n = iranHistory.length;
  const x = [...Array(n).keys()];
  const y = iranHistory;
  const sumX = x.reduce((a,b)=>a+b,0);
  const sumY = y.reduce((a,b)=>a+b,0);
  const sumXY = x.reduce((a,b,i)=>a+b*y[i],0);
  const sumX2 = x.reduce((a,b)=>a+b*b,0);
  const slope = (n*sumXY - sumX*sumY)/(n*sumX2 - sumX*sumX);
  const intercept = (sumY - slope*sumX)/n;
  const future = slope*(n+3600) + intercept;
  document.getElementById('prediction').innerText = "قیمت طلا در ۱ ساعت بعد: " + Math.round(future) + " تومان";
}

// ⚡ نمودار روند ۵ دقیقه اخیر
let ctx = document.getElementById('trendChart').getContext('2d');
let trendChart = new Chart(ctx, {
  type: 'line',
  data: { labels: [], datasets: [{ label: 'قیمت طلا', data: [], borderColor: '#ffd700', backgroundColor: 'rgba(255,215,0,0.2)' }] },
  options: { animation: false, responsive: true, scales: { x: { display: false }, y: { beginAtZero: false } } }
});

function updateChart() {
  if (!iranHistory.length) return;
  trendChart.data.labels.push('');
  trendChart.data.datasets[0].data.push(iranHistory[iranHistory.length-1]);
  if (trendChart.data.labels.length > 300) {
    trendChart.data.labels.shift();
    trendChart.data.datasets[0].data.shift();
  }
  trendChart.update();
}

// ⚡ بروزرسانی همه
async function updateAll() {
  await fetchIranGold();
  await fetchWorldGold();
  await fetchSekehBubble();
  analyze();
  predict();
  updateChart();
}

setInterval(updateAll, 1000);
updateAll();
