# How a conductor setup is built

The prompt is one file, but the setup around it has parts. This page shows
each part: what it does, why it is there, and what goes wrong without it.

## The rings

Read it from the inside out. The closer to the center, the more expensive and
the more careful. The further out, the cheaper and the more numerous.

```
            ┌─────────────────────────────────────────────────┐
            │  RING 3   LANES  (many, short lived, cheap)     │
            │   build · fix · test · docs · research · review │
            │                                                 │
            │      ┌───────────────────────────────────┐      │
            │      │  RING 2   CONDUCTOR (one, routes) │      │
            │      │   briefs · beat · verify · state  │      │
            │      │                                   │      │
            │      │        ┌─────────────────┐        │      │
            │      │        │  RING 1   YOU   │        │      │
            │      │        │ goals · budget  │        │      │
            │      │        │   decisions     │        │      │
            │      │        └─────────────────┘        │      │
            │      └───────────────────────────────────┘      │
            └─────────────────────────────────────────────────┘
      UNDER ALL RINGS (the foundation): files, git, CI, permissions
```

The rings show cost and count, not rank. The center is one careful, expensive
seat; the outside is many cheap, short ones. Decisions flow from the center
out, results flow back in.

| Ring | Who | Model | Lives for | Writes |
|---|---|---|---|---|
| 1 | You | a person | always | goals, answers |
| 2 | Conductor | the strongest you have | hours, then hands off | briefs, state, handoffs |
| 3 | Lanes | the cheapest that can do the job | one job | code, tests, PRs, reports |
| foundation | Files, git, CI, permissions | none | forever | the record and the locks |

**Why rings and not a crowd of equal agents?** Every agent you talk to costs
you attention. With rings you talk to one, and that one talks to the rest.

## The parts, one by one

### You (ring 1)

- **Does:** sets goals and budgets, answers questions only you can answer,
  says yes to anything that leaves the machine.
- **Why:** taste, money, logins and public words are yours. No prompt should
  decide them.
- **Without it:** agents guess at product decisions and post things you would
  not have posted.

### The conductor (ring 2)

- **Does:** splits goals into jobs, writes a brief per job, starts lanes,
  reads reports, checks the claims, keeps `STATE.md`, asks you what is yours.
- **Never does:** edit code, run builds, open or merge PRs.
- **Why it never executes:** its value is the whole picture. The moment it
  debugs one test, its memory fills with that test and the other nine jobs
  fade. Routing is cheap in tokens; doing is expensive. Keep the expensive
  model on the cheap work of thinking.
- **Without it:** you become the conductor, and your evenings go to copying
  text between terminals.

### Lanes (ring 3)

- **Does:** one job from one brief, in its own worktree, then one report.
- **Why one job:** a lane asked to "also" do something drifts, and its report
  stops matching its brief.
- **Why cheap models:** most jobs (a rename, a test, a docs fix) do not need
  the top model. Pick per job; step up only after a real failure.
- **Without it:** one agent does everything in one long session, and quality
  drops as the session grows.

### Reviewers (a kind of lane)

- **Does:** reads the diff and the brief, answers LAND or HOLD with reasons.
- **Why a different agent, ideally a different model:** a model grading its
  own work tends to agree with itself.
- **Without it:** green CI on a wrong change still merges.

### The work folder (part of the foundation)

It lives in the conductor's own folder, outside every project, and is always
written as a full path, so a lane inside a worktree still finds it.

```
~/conductor/
├── CLAUDE.md                the conductor prompt (only the conductor loads it)
├── templates/               BRIEF, REPORT, REVIEW, STATE, HANDOFF
└── .conductor/              the work folder, <WORK> in the prompt
    ├── STATE.md             one line per beat: time, what changed, next
    ├── BRIEF-<job-id>.md    what a lane is told (the only context it gets)
    ├── inbox/
    │   ├── REPORT-<job-id>.md   what a lane says it did
    │   └── done/            reports already acted on
    └── HANDOFF-<n>.md       what the next conductor needs to take over
```

- **Why files and not chat:** chat dies with the session. Files survive a
  crash, a handoff and a weekend, and you can read them yourself.
- **Without it:** every new session starts from zero and repeats yesterday's
  mistakes.

### Worktrees (one per writing lane)

```
my-repo/                     main checkout (the conductor reads here and
│                            creates each worktree before a lane starts)
└── .worktrees/
    ├── j1-signup-plus/      lane j1, branch j1-signup-plus
    └── j2-readme-install/   lane j2, branch j2-readme-install
```

- **Why:** two agents typing into the same folder overwrite each other,
  switch branches under each other, and break each other's builds.
- **What it does not solve:** two branches that change the same lines still
  conflict when merged. That is why jobs touching the same files run one
  after the other.

### Guards (permissions and hooks)

- **Does:** blocks what must never happen, no matter what the model decides:
  pushing to the main branch, reading secret files, deleting outside the repo.
- **Why:** a prompt is a request. A permission rule or a hook is a lock. Put
  the rules you cannot afford to have broken in the lock, not in the prompt.
- **Without it:** one bad turn late in a long session does real damage.

## The life of one job

```
 YOU
  │ goal + budget
  ▼
 CONDUCTOR ── writes BRIEF-<job-id>.md, creates the worktree
  │ starts
  ▼
 LANE (own worktree, own branch) ── opens a PR
  │ writes REPORT-<job-id>.md
  ▼
 CONDUCTOR verifies: reads the PR, CI and test line itself
  │ starts
  ▼
 REVIEW LANE (different agent)
  ├── HOLD ──▶ findings back to a lane, new commit, review again
  └── LAND
       │
       ▼
 YOU (or a merge lane you allowed) merge on green, then the worktree goes
       │
       ▼
 CONDUCTOR checks the merge, tells you "done, VERIFIED"
```

1. **Goal.** You say what you want and the budget.
2. **Brief.** The conductor writes the job id, goal, finish line, budget,
   scope and the rule for doubt into `BRIEF-<job-id>.md`.
3. **Lane.** The conductor creates the worktree; a fresh agent starts inside
   it with only the brief.
4. **Report.** The lane writes `REPORT-<job-id>.md`: DONE, BLOCKED or FAILED,
   with evidence.
5. **Verify.** The conductor reads the PR, the CI result and the test line
   itself. The report is a claim until then.
6. **Review.** A different agent says LAND or HOLD on the exact commit.
7. **Merge.** You, or a merge lane you allowed for that kind of change, merge
   on LAND plus green and remove the worktree.
8. **Close.** The conductor reads the merged state back, writes one line in
   `STATE.md`, and tells you.

The job id rides along every step (brief name, branch, report, state line),
so a result that arrives late is never orphaned.

## The three loops

```
 BEAT (every report, or every 30 min)
   inbox ─▶ check each report ─▶ close finished lanes ─▶ owner for stuck ones
     ▲                                                          │
     └──────────────── one line in STATE.md ◀───────────────────┘

 REVIEW (every change)
   PR ─▶ reviewer ─▶ LAND ─▶ you (or a merge lane) merge on green
                  └▶ HOLD ─▶ findings to a lane ─▶ new commit ─▶ reviewer

 HANDOFF (every few hours)
   context getting full ─▶ HANDOFF-<n>.md ─▶ fresh conductor reads it
          ▲                                          │
          └───────────── "taken over" in STATE.md ◀──┘
```

## What breaks, and which rule catches it

| What goes wrong | What you see | Rule that catches it |
|---|---|---|
| Two lanes edit the same file | lost changes, odd build errors | one worktree per lane; same files run in sequence |
| A lane says "done" and it is not | a "merged" PR that is still open | verify before done (VERIFIED vs CLAIMED) |
| A lane guesses a product decision | behavior you never asked for | rule for doubt: BLOCKED + question, never a guess |
| The conductor starts coding | it loses track of the other jobs | never execute |
| A job never ends | budget gone, nothing shipped | finish line + budget in every brief |
| Context fills, quality drops | it forgets rules from the morning | handoff file, fresh session |
| A late result has no owner | a report nobody acts on | job id in brief, branch and report |
| A wrong change passes CI | a bug in main | review by a different agent |
| Idle lanes pile up | a list of 30 threads, none clear | the beat closes finished and idle lanes |
| A rule must never break | one bad turn costs real damage | put it in permissions or a hook, not the prompt |

## What it costs

- The conductor uses the expensive model, but mostly reads short files and
  writes short briefs, so its total is small.
- Lanes use cheaper models and run in parallel. The total is usually higher
  than one agent doing everything in one session; what you buy is
  parallelism, checked results and your own time.
- The biggest waste is a lane on the top model doing a small job. Pick the
  model per job.

## Running it on your machine

Everything runs on one computer: the conductor and each lane are separate
sessions. A lane spends most of its time waiting for the model, so CPU is not
the limit; builds and tests are. Start with two or three lanes.
