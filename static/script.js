// static/script.js
const classifyBtn = document.getElementById("classifyBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const resultDiv = document.getElementById("result");
const msgDiv = document.getElementById("message");

const demoSamples = [
  {text: "Manchester United beat Liverpool 2-1 in a thrilling match.", labels: "sports, business, politics, technology, entertainment"},
  {text: "Tech startup raises $50 million in a Series B funding round.", labels: "business, technology, sports"},
  {text: "Parliament passed a new education reform bill after lengthy debate.", labels: "politics, business"},
  {text: "A major software company launched its next-generation AI model.", labels: "technology, business"},
  {text: "Film festival opens with a premiere of an anticipated indie movie.", labels: "entertainment, culture"}
];

function showMessage(m) {
  msgDiv.textContent = m;
  setTimeout(()=> { msgDiv.textContent = ""; }, 4000);
}

async function callAPI(text, labels) {
  const res = await fetch("/classify", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({text, labels})
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Server error");
  }
  return res.json();
}

function renderResult(data) {
  // Top label
  const top = data.labels[0];
  const topScore = (data.scores[0]*100).toFixed(2);
  let html = `<h3>Predicted Label: <span class="top-label">${top}</span> <small>(${topScore}%)</small></h3>`;
  html += `<button id="toggleScores">View Confidence Scores</button>`;
  html += `<div id="scoreTable" style="display:none; margin-top:10px;">`;
  html += `<table class="table"><tr><th>Label</th><th>Confidence</th></tr>`;
  for (let i=0;i<data.labels.length;i++){
    const l = data.labels[i];
    const s = (data.scores[i]*100).toFixed(2);
    html += `<tr><td>${l}</td><td>${s}%<div class="conf-bar" style="margin-top:6px"><div class="conf-fill" style="width:${s}%"></div></div></td></tr>`;
  }
  html += `</table></div>`;
  resultDiv.innerHTML = html;
  document.getElementById("toggleScores").onclick = () => {
    const t = document.getElementById("scoreTable");
    const b = document.getElementById("toggleScores");
    if (t.style.display === "none") { t.style.display="block"; b.textContent="Hide Scores"; }
    else { t.style.display="none"; b.textContent="View Confidence Scores"; }
  };
}

classifyBtn.onclick = async () => {
  const text = document.getElementById("text").value.trim();
  const labelsRaw = document.getElementById("labels").value.trim();
  if (!text || !labelsRaw) { showMessage("Enter text and at least 2 comma-separated labels."); return; }
  const labels = labelsRaw.split(",").map(s=>s.trim()).filter(Boolean);
  if (labels.length < 2) { showMessage("Enter at least 2 labels separated by commas."); return; }
  try {
    resultDiv.innerHTML = "<em>Classifying…</em>";
    const data = await callAPI(text, labels);
    renderResult(data);
  } catch (err) {
    showMessage(err.message || "Error");
    resultDiv.innerHTML = "";
  }
};

shuffleBtn.onclick = () => {
  const s = demoSamples[Math.floor(Math.random()*demoSamples.length)];
  document.getElementById("text").value = s.text;
  document.getElementById("labels").value = s.labels;
};
