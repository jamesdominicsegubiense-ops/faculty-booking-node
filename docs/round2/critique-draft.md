# Round 2 critique of `<counterpart group>`'s system

Attack the **system**, never the group: no mockery, no personal or gendered remarks (−5). Spend 30 minutes on their **live** URL doing: edit ids in URLs · submit a saved copy of a form without the CSRF token · paste over-long input · put `<script>` in every text field · try `' OR 1=1 --` at login · open every privileged URL as an ordinary user. Then re-check each item in *their* Round 1 critique to see whether it was really fixed.

Every finding needs **all five**: exact steps · the result or a screenshot · what it violates · severity · a concrete recommendation.

```
Finding R2-01 <title>
Steps 1. ...
      2. ...
Result <what happened; screenshot docs/round2/R2-01.png>
Violates <OWASP item / Week 12 checklist item / their requirement id>
Severity Critical | Major | Minor | Trivial
Recommend <specific change>
```

## Round 1 re-check
| Their Round 1 item | Fixed? | How you checked |
| --- | --- | --- |
| | | |

## Findings
*(add R2-01 … here)*

## Attack checklist (tick as you go)
- [ ] Change numeric ids in URLs while logged in as a normal user
- [ ] Saved copy of a form without `_csrf` submitted from a local file
- [ ] 10,000-character input in every field
- [ ] `<script>alert(1)</script>` in every text field, then view the page that shows it
- [ ] `' OR 1=1 --` at login and in search boxes
- [ ] Every admin/staff URL opened as a student
- [ ] GET /logout (is logout a link?)
- [ ] Turn off CSS focus: can you see where Tab goes?
