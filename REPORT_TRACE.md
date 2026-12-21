# Report traceability: every number on the Career DNA report → formula → answers

Enforced by `tests/trace.test.ts`: for 30 simulated students, changing the answers listed below changes the number,
and changing any other answers leaves it exactly the same (run inside the real `index.html` code with the engine).

| Report element | Formula (README_ENGINE.md) | Comes only from |
|---|---|---|
| Interest code letters (hero) | top 3 interest %, ties by top-2 card then Swipe-answer hash | Career Swipe |
| Confidence band + "How sure?" notes | 100 − answer-quality penalties | all answers + timings |
| Tri-Stream % (donut, rows) | each stream's fit ÷ total of three | Career Swipe, Brain Games, favourite subjects, value cards |
| Stream fit scores + parts table | 40% interest + 30% puzzles + 20% subjects + 10% values | same as above |
| Top 3 match %, fit bars, formula line | 0.4·I + 0.3·A + 0.2·V + 0.1·P × workplace; which 3: top-3 rules (main interest types first) | Swipe, subjects, Brain Games, value cards, scenarios, workplace, learning style, risk sliders |
| "Next closest" careers % | same as top 3 | same as top 3 |
| Stream card "Your evidence" (interest) | interest % | Career Swipe |
| Stream card "Your evidence" (skills) + "You" line on career chart | Brain Games skill scores | Brain Games, Memory Vault, Tower, Eagle Eye |
| Strength / growth line "Visual speed" | Eagle Eye score (`scoreEagle`) | Eagle Eye: screens spotted, typical tap time, timeouts |
| Stream card "Best paths" % | same as top 3 | same as top 3 |
| Career Affinity Radar | 70% interest mix + 30% skill mean per family | Career Swipe, Brain Games |
| Learning Style Map | mean of theory↔hands-on and solo↔group answers (+ lesson format) | Section 4 |
| Strengths & growth scores | skill scores and trait % | Brain Games, scenarios |
| Top 3 values podium, must-haves | ranked values, "must have" pile | value cards |
| Risk style | 60% sliders + 40% investment split | risk sliders, investment split |
| ₹50 lakh split, ideal workday | as answered | those cards |
| Career readiness | mean of 4 readiness answers | readiness card |
| "What this career needs" line on career chart | career profile (TastED expert estimate) | not from answers: labelled as the career's needs |
| Salary, route, demand, day in the life | career page data | not from answers: career facts |
