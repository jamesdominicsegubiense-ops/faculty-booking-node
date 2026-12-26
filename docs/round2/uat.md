# User acceptance testing (UAT)

UAT = an intended user doing a real task on the **deployed** system, unaided, while you watch in silence. A groupmate clicking through the happy path is **not** UAT. Recruit 2–3 people who match a real role (a student who has booked consultations; ideally a faculty member). Tell them: 15 minutes, the system is being tested, not them, no names recorded. Invented-data accounts prepared for each. If someone is stuck for more than 2 minutes, mark the task failed and move on.

## Tasks (goals, never instructions — do not say which button to press)
- **Student:** "You need advice from a professor about your thesis. Ask for a consultation, then find out whether it was accepted."
- **Faculty:** "A student has asked to meet you. Look at the new request and accept it."
- **Admin (if available):** "A new professor joins next week. Give them an account, then get the list of how many consultations each professor had this month."

## Record (one block per participant)
```
Participant P1 — <e.g. third-year student, first use>   (no names)
Date <date>   Device <phone/laptop, browser>
Task <the goal, word for word>
Result Completed / Not completed   Time <min s>
Observations
 0:00 ...
 (every hesitation > ~5 s, every wrong turn, every question asked aloud) → DEF-0nn Severity/Priority
Afterwards
 Confusing: "<quote>"
 Expected: "<quote>"
```

## Summary (write this last)
Participants: _ · Tasks: _ · Completion rate: _ / _ · Median time: _ · Defects produced: DEF-_, DEF-_

**Honest note:** I could not run UAT for you — it needs real intended users on your live URL. Likely first findings to watch for: the booking modal's date field (students must pick the slot's weekday), and whether the "Request submitted!" message is noticed.
