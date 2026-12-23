"use strict";
/* ReviewLoop — AI mistake notebook.
   AI components (all local, no API key):
   1) Multinomial Naive Bayes classifier that labels WHY a mistake happened.
   2) SM-2 spaced-repetition scheduler.
   3) Weak-point diagnosis + generated practice variants. */

// ---------- 1. Naive Bayes error-type classifier ----------
const TRAINING = {
  "Concept gap": ["did not understand the concept definition meaning why theory principle idea confused about what it means",
    "never learned this topic unfamiliar new concept do not know the rule"],
  "Careless / calculation": ["arithmetic slip miscalculated addition subtraction multiplication sign error copied number wrong careless typo",
    "calculation mistake forgot negative sign decimal point arithmetic"],
  "Misread question": ["misread the question missed the word not overlooked condition read too fast answered different question",
    "did not notice units requirement asked for least greatest misread"],
  "Memory recall": ["forgot formula forgot vocabulary word could not remember date name memorized blank recall",
    "forgot the definition term spelling could not recall"],
  "Wrong method": ["used wrong formula wrong method approach steps order procedure applied theorem incorrectly",
    "chose wrong strategy method formula did steps in wrong order"]
};
const tokenize = s => (s.toLowerCase().match(/[a-z]+/g) || []);
const model = (() => {
  const counts = {}, totals = {}, vocab = new Set(); let docs = 0;
  for (const [label, texts] of Object.entries(TRAINING)) {
    counts[label] = {}; totals[label] = 0; docs += texts.length;
    for (const t of texts) for (const w of tokenize(t)) {
      counts[label][w] = (counts[label][w] || 0) + 1; totals[label]++; vocab.add(w);
    }
  }
  return { counts, totals, vocab, docs };
})();
function classify(text) {
  const words = tokenize(text); let best = null, bestScore = -Infinity; const scores = {};
  for (const label of Object.keys(TRAINING)) {
    let s = Math.log(TRAINING[label].length / model.docs);
    for (const w of words) s += Math.log(((model.counts[label][w] || 0) + 1) / (model.totals[label] + model.vocab.size));
    scores[label] = s; if (s > bestScore) { bestScore = s; best = label; }
  }
  const max = Math.max(...Object.values(scores));
  const denom = Object.values(scores).reduce((a, s) => a + Math.exp(s - max), 0);
  return { label: best, confidence: Math.exp(scores[best] - max) / denom };
}
const ADVICE = {
  "Concept gap": "Re-learn the idea first: watch/read one explanation, then explain it aloud in your own words before redoing problems.",
  "Careless / calculation": "Slow down on the last step: rewrite each line, check signs and units before submitting.",
  "Misread question": "Underline what the question asks and circle conditions (not / least / units) before solving.",
  "Memory recall": "Make a flashcard for this fact and review it on the schedule below until it sticks.",
  "Wrong method": "Write the method name and first step before calculating; compare with a worked example."
};

// ---------- 2. SM-2 spaced repetition ----------
function sm2(item, grade) { // grade 0=Again 3=Hard 4=Good 5=Easy
  if (grade < 3) { item.reps = 0; item.interval = 1; }
  else {
    item.interval = item.reps === 0 ? 1 : item.reps === 1 ? 6 : Math.round(item.interval * item.ef);
    item.reps++;
  }
  item.ef = Math.max(1.3, item.ef + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)));
  item.due = Date.now() + item.interval * 864e5;
  return item;
}

// ---------- 3. Practice variant generator ----------
function variant(item) {
  const nums = item.question.match(/\d+/g);
  if (nums && nums.length) {
    let q = item.question;
    for (const n of [...new Set(nums)]) q = q.replace(new RegExp("\\b" + n + "\\b", "g"), String(+n + 1 + Math.floor(Math.random() * 5)));
    return "Try a variant with new numbers: " + q;
  }
  return "Cover the answer and re-derive it from scratch, then explain each step aloud.";
}

// ---------- State ----------
const KEY = "reviewloop-v1";
let items = JSON.parse(localStorage.getItem(KEY) || "[]");
const save = () => localStorage.setItem(KEY, JSON.stringify(items));
const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function add(subject, question, wrong, correct, note) {
  const c = classify(note + " " + question);
  const item = { id: Date.now() + Math.random(), subject, question, wrong, correct, note,
    type: c.label, confidence: Math.round(c.confidence * 100),
    reps: 0, ef: 2.5, interval: 0, due: Date.now() };
  items.unshift(item); save(); render();
  return item;
}

function render() {
  // diagnosis
  const byType = {}, bySubject = {};
  for (const i of items) { byType[i.type] = (byType[i.type] || 0) + 1; bySubject[i.subject] = (bySubject[i.subject] || 0) + 1; }
  const top = Object.entries(byType).sort((a, b) => b[1] - a[1])[0];
  $("stats").innerHTML = items.length
    ? `<p><b>${items.length}</b> mistakes logged · subjects: ${Object.entries(bySubject).map(([k, v]) => `${k} ${v}`).join(", ")}</p>` +
      Object.entries(byType).sort((a, b) => b[1] - a[1]).map(([k, v]) =>
        `<p>${k} (${v})</p><div class="bar"><i style="width:${v / items.length * 100}%"></i></div>`).join("")
    : "<p class='muted'>No mistakes yet — add one or load demo data.</p>";
  $("diagnosis").innerHTML = top
    ? `<p>🧠 <b>Diagnosis:</b> your #1 error pattern is <b>${top[0]}</b> (${top[1]} of ${items.length}). ${ADVICE[top[0]]}</p>` : "";

  // queue: due first
  const queue = [...items].sort((a, b) => a.due - b.due).slice(0, 5);
  $("queue").innerHTML = queue.length ? queue.map(i => `
    <div class="item"><span class="tag">${esc(i.subject)}</span><span class="tag">${i.type}</span>
    <span class="${i.due <= Date.now() ? "due" : "muted"}">${i.due <= Date.now() ? "Due now" : "Due " + new Date(i.due).toLocaleDateString()}</span>
    <p><b>${esc(i.question)}</b></p>
    <details><summary>Reveal answer &amp; practice</summary>
      <p>Correct: <b>${esc(i.correct)}</b> · You wrote: ${esc(i.wrong)}</p>
      <p>💡 ${ADVICE[i.type]}</p><p>✏️ ${esc(variant(i))}</p></details>
    <div class="grades">${[["Again", 0], ["Hard", 3], ["Good", 4], ["Easy", 5]]
      .map(([t, g]) => `<button onclick="grade('${i.id}',${g})">${t}</button>`).join("")}</div></div>`).join("")
    : "<p class='muted'>Queue is empty.</p>";

  $("list").innerHTML = items.length ? items.map(i => `
    <div class="item"><span class="tag">${esc(i.subject)}</span><span class="tag">${i.type} · ${i.confidence}%</span>
    <p><b>${esc(i.question)}</b><br>Wrong: ${esc(i.wrong)} → Correct: <b>${esc(i.correct)}</b><br>
    <span class="muted">${esc(i.note)} · reviews: ${i.reps} · next: ${new Date(i.due).toLocaleDateString()}</span></p>
    <button onclick="removeItem('${i.id}')">Delete</button></div>`).join("")
    : "<p class='muted'>Nothing saved yet.</p>";
}
window.grade = (id, g) => { const i = items.find(x => String(x.id) === id); if (i) { sm2(i, g); save(); render(); } };
window.removeItem = id => { items = items.filter(x => String(x.id) !== id); save(); render(); };

$("addBtn").onclick = () => {
  const q = $("question").value.trim(); if (!q) { $("analysis").textContent = "Please enter the question first."; return; }
  const item = add($("subject").value, q, $("wrong").value, $("correct").value, $("note").value);
  $("analysis").innerHTML = `🧠 AI classified this as <b>${item.type}</b> (${item.confidence}% confidence). ${ADVICE[item.type]}`;
  $("question").value = $("wrong").value = $("correct").value = $("note").value = "";
};
$("demoBtn").onclick = () => {
  add("Math", "Solve 2(x+3)=14", "x=10", "x=4", "calculation mistake, arithmetic slip after expanding brackets, sign error");
  add("English", "Choose the correct word: She ___ to school every day (go/goes)", "go", "goes", "forgot the grammar rule, could not remember third person singular");
  add("Biology", "Which organelle produces most ATP?", "ribosome", "mitochondrion", "did not understand the concept, confused about what each organelle means");
  add("Math", "Which is the LEAST value: 0.5, 0.05, 0.55?", "0.55", "0.05", "misread the question, missed the word least, read too fast");
  add("Physics", "A car travels 60 km in 2 h. Average speed?", "120 km/h", "30 km/h", "used wrong formula, wrong method, multiplied instead of dividing");
  $("analysis").textContent = "Demo data loaded — see the diagnosis and review queue.";
};
$("exportBtn").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(items, null, 2)], { type: "application/json" }));
  a.download = "reviewloop-mistakes.json"; a.click();
};
$("clearBtn").onclick = () => { items = []; save(); render(); };
render();

// Exported for automated tests (Node) without affecting the browser app.
if (typeof module !== "undefined") module.exports = { classify, sm2, variant };
