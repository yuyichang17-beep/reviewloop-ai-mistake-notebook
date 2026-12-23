# Devpost submission copy — ForgeHacks December 2026

- **Project title:** ReviewLoop — AI Mistake Notebook
- **Track:** AI + Education
- **Tagline:** Turn wrong answers into a personal review plan: AI diagnoses why you miss questions and schedules spaced-repetition review — 100% offline, no account.

## Inspiration
Students keep a "mistake notebook" （错题本） but it only stores questions. It never
tells you why you keep losing marks the same way, or when to review before you
forget again.

## What it does
Log a mistake (question, your answer, correct answer, why you missed it).
A local Naive Bayes classifier labels the root cause — concept gap, careless
calculation, misread question, memory recall, or wrong method — with a
confidence score and a concrete fix. Aggregated, it shows your #1 error
pattern. An SM-2 spaced-repetition scheduler builds your daily review queue,
and numeric questions get generated variants with new numbers so you
re-derive instead of memorizing.

## How we built it
Vanilla HTML/CSS/JS, no dependencies, no server. The classifier is multinomial
Naive Bayes with Laplace smoothing; the scheduler is SM-2 (the Anki
algorithm). Everything runs in the browser; data stays in localStorage.

## Challenges
Making the AI meaningful without an LLM API: no key, no cost, works offline,
and a student's data never leaves their device — important for schools with
no budget. Tuning the seed corpus so short, messy student notes classify
sensibly.

## Accomplishments
A working end-to-end tool: log → diagnose → schedule → practice → export,
verified with automated tests of the classifier and scheduler.

## What we learned
Small, well-chosen ML (Naive Bayes + SM-2) beats a generic chatbot wrapper
for a focused study habit — and privacy is a feature, not a limitation.

## What's next
Online learning from each student's corrections, photo OCR import of
handwritten mistakes, and a teacher heatmap of class-wide error patterns.

---

## Demo video script (≤3 min, screen recording)
1. (0:00) "I kept losing marks the same way. My mistake notebook never told me why."
2. (0:20) Click *Load demo data* → show the diagnosis: "#1 error pattern…"
3. (0:50) Add a new mistake live → AI classification + confidence + fix appears.
4. (1:30) Review queue: reveal answer, generated variant, grade "Good" → next date moves.
5. (2:20) "No account, no API key, works offline — your data stays on your device."
6. (2:40) Close: "ReviewLoop — wrong answers, turned into a plan."
