# BRIEF <job-id>

<!-- The conductor copies this to <WORK>/BRIEF-<job-id>.md. A lane gets this file and nothing else.
     <WORK> is the full path of the work folder, for example ~/conductor/.conductor -->

- Job id: `<job-id>` (it is also your branch name and your report's name)
- Model: `<small | mid | top>`, because `<one line>`
- Tools allowed: `<for example: git, test runner; no web>`

## Goal
<One or two sentences: what should be true when this is done.>

## Finish line
<Something you can check. Example: "PR open against main, CI green, new test
`test_plus_sign_email` passes.">

## Budget
<Time, tokens or money. Stop at whichever comes first and report what you have.>

## Known already
- <What was tried, what was ruled out, links to logs or issues.>
- Read first: `<file paths>`

## Scope
- May touch: `<paths>`
- Must not touch: `<paths>`, anything outside the repo, any secret.

## Where to work
The conductor already created your worktree: `<repo>/.worktrees/<job-id>`,
on branch `<job-id>`. Work only there. Do not merge.

## Rule for doubt
If something is unclear or risky, do not guess. Set Status to BLOCKED, put the
question directly under it, and stop.

## Report
When you finish, fail or get blocked, write `<WORK>/inbox/REPORT-<job-id>.md`
(full path) from the REPORT template. Commit and push your branch before you
stop.
