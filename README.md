# 🔁 ReviewLoop — AI Mistake Notebook

**ForgeHacks December 2026 · AI + Education track**

Students lose marks the same way again and again — but a paper mistake notebook
only stores questions, it never tells you *why* you keep missing them or *when*
to review. ReviewLoop does both, entirely in your browser.

## What it does

1. **Log a mistake** — subject, question, your wrong answer, the correct
   answer, and why you think you missed it.
2. **AI error diagnosis** — a multinomial Naive Bayes classifier (trained on a
   seed corpus, running locally in JavaScript) labels the root cause:
   *Concept gap*, *Careless / calculation*, *Misread question*,
   *Memory recall*, or *Wrong method* — with a confidence score and a
   concrete fix for that error type. Aggregated over all your mistakes, it
   surfaces your #1 error pattern with a chart.
3. **Spaced-repetition review queue** — an SM-2 scheduler (the algorithm
   behind Anki) sets each item's next review date from your self-grade
   (Again / Hard / Good / Easy).
4. **Generated practice** — numeric questions get a fresh variant with new
   numbers so you re-derive instead of memorizing the answer.
5. **Private by design** — no account, no API key, no server. Data lives in
   `localStorage` on your device; export to JSON anytime.

## Run it

No build step, no dependencies. Open `index.html` in any browser, or:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

Click **Load demo data** to see the diagnosis and review queue immediately.

## How the AI works

- **Classifier**: multinomial Naive Bayes with Laplace smoothing over
  tokenized "why I missed it" notes. Pure JavaScript, ~40 lines, no network.
- **Scheduler**: SM-2 easiness-factor updates; intervals grow 1d → 6d → ×EF.
- **Diagnosis**: frequency analysis of classified error types per student.

This is deliberately *not* an LLM wrapper: it works offline, costs nothing,
and keeps a student's learning data on their own device — important for
schools with no budget and strict privacy needs.

## Tech

Vanilla HTML/CSS/JavaScript (`index.html`, `styles.css`, `app.js`).
Built during ForgeHacks December 2026 (Dec 20–27, 2026).

## Roadmap

- Train the classifier on each student's own corrections (online learning)
- Photo OCR import of handwritten mistakes
- Teacher dashboard: class-wide error-pattern heatmap
