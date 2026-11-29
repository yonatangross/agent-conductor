# REPORT <job-id>

<!-- A lane writes this to <WORK>/inbox/REPORT-<job-id>.md (full path), once, at the end. -->

Status: `<DONE | BLOCKED | FAILED>`

## Question for the conductor (only if BLOCKED, directly under Status)
<The one thing you need answered, with the options you see.>

## What I did
- <Short list.>

## Evidence
- Branch and commit: `<branch>` at `<sha>` (pushed: yes or no)
- PR: `<link or number>`
- Tests: `<the summary line, pasted, for example "42 passed, 0 failed">`
- CI: `<passed | failed | running>`

## Not done or not checked
- <Be honest. Anything you did not verify goes here.>

## Budget used
<Time or tokens, roughly.>
