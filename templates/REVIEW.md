# REVIEW <job-id>

<!-- Brief for a review lane. Give it the diff and the job's BRIEF, not your opinion.
     Use a different agent (ideally a different model) than the one that wrote the change. -->

You are reviewing PR `<number>` at commit `<sha>` for job `<job-id>`. Read
`<WORK>/BRIEF-<job-id>.md` for what it was meant to do. Do not edit code and
do not merge.

Check:
1. Does the change do what the brief asked, and nothing else?
2. Is it correct? Look for bugs, missing cases, broken tests.
3. Is anything risky: secrets, data loss, security, a public effect?

Answer in `<WORK>/inbox/REPORT-<job-id>-review.md`:

- Verdict: `LAND` or `HOLD`, for commit `<sha>` only.
- Findings: each with file, line, what is wrong, and a fix.
