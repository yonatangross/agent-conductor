# One job, file by file

The signup bug from the README, as the files actually look on disk. Everything
here is made up for the example. The conductor lives in `~/conductor/`, the
project in `~/code/my-app/`.

## 1. You to the conductor

> The signup page crashes when the email has a plus sign. Fix it today.
> Budget: 45 minutes.

## 2. The conductor writes the brief and creates the worktree

`~/conductor/.conductor/BRIEF-j1-signup-plus.md`

```markdown
# BRIEF j1-signup-plus

- Job id: j1-signup-plus
- Model: mid (Sonnet), because it needs a test and a small fix, no design
- Tools allowed: git, the test runner; no web

## Goal
Signing up with an email that has a plus sign (a+b@example.com) works.

## Finish line
PR open against main, CI green, new test test_plus_sign_email passes.

## Budget
45 minutes. Stop at whichever comes first and report what you have.

## Known already
- Crash log: "ValueError: invalid email" from validate_email in src/auth/forms.py
- Read first: src/auth/forms.py, tests/test_signup.py

## Scope
- May touch: src/auth/, tests/
- Must not touch: the database schema, anything outside the repo, any secret.

## Where to work
The conductor already created your worktree: ~/code/my-app/.worktrees/j1-signup-plus,
on branch j1-signup-plus. Work only there. Do not merge.

## Rule for doubt
If something is unclear or risky, do not guess. Set Status to BLOCKED, put the
question directly under it, and stop.

## Report
Write ~/conductor/.conductor/inbox/REPORT-j1-signup-plus.md. Commit and push
your branch before you stop.
```

It created the worktree with one command, from the project root:

```
git worktree add .worktrees/j1-signup-plus -b j1-signup-plus
```

And wrote one line in `~/conductor/.conductor/STATE.md`:

```
- 2026-01-14 09:02: started j1-signup-plus (Sonnet, 45 min). Next: wait for report. Waiting on you: 0.
```

## 3. The lane gets stuck and says so

`~/conductor/.conductor/inbox/REPORT-j1-signup-plus.md`

```markdown
# REPORT j1-signup-plus

Status: BLOCKED

## Question for the conductor
Should a+b@example.com be the same account as a@example.com?
Option A: different accounts (no data change).
Option B: same account. Plus addresses reach the same inbox, so people may
expect this, but it needs a data migration.

## What I did
- Wrote test_plus_sign_email; it fails with the same ValueError.
- Found the regex in validate_email drops "+".

## Evidence
- Branch j1-signup-plus at 3f9c2a1 (test only, pushed: yes)
- Tests: "1 failed, 41 passed"

## Not done or not checked
- No fix yet; waiting on the question.
```

## 4. The conductor asks you, with a recommendation

> j1 needs one product call: is a+b@example.com the same account as
> a@example.com? I recommend A, different accounts: it fixes the crash today
> with no migration, and B can follow later as its own job.

You: "A."

The conductor writes the answer into the brief under "Known already" and
starts the lane again in the same worktree.

## 5. The lane finishes

```markdown
# REPORT j1-signup-plus

Status: DONE

## What I did
- Fixed the regex in validate_email to allow "+".
- Kept accounts separate (operator answer A).

## Evidence
- Branch j1-signup-plus at 8d41e07 (pushed: yes)
- PR #12
- Tests: "42 passed, 0 failed"
- CI: passed

## Not done or not checked
- Did not test other special characters beyond "+" and ".".
```

## 6. The conductor checks, then a reviewer looks

The conductor opens PR #12 on the host itself: open, CI green at 8d41e07, test
line matches. That is VERIFIED. It starts a review lane on a different model
with `templates/REVIEW.md`, which writes:

```markdown
# REPORT j1-signup-plus-review

- Verdict: LAND, for commit 8d41e07 only.
- Findings: none blocking. Nit: the test could also cover "a.b+c@example.com".
```

## 7. Ready to merge, and said plainly

```
- 2026-01-14 09:41: j1-signup-plus PR #12 VERIFIED green + reviewed LAND at 8d41e07.
  Next: your merge. Waiting on you: 1.
```

> PR #12 fixes plus-sign signups, test added, CI green, reviewed LAND at
> 8d41e07, all VERIFIED. Ready for your merge. Done 0, running 0, waiting on
> you 1.

## 8. After you merge

You merge PR #12 and remove the worktree (`git worktree remove
.worktrees/j1-signup-plus`). On the next beat the conductor reads the PR back,
sees it merged, and writes:

```
- 2026-01-14 09:50: j1-signup-plus MERGED (read back from the host). Closed. Waiting on you: 0.
```
