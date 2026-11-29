# Agent conductor

One prompt, plus the architecture and templates around it, that turns an AI
coding session into a conductor: it plans the work,
hands each piece to a separate agent, checks what comes back, and only bothers
you with what needs you.

The prompt is [CONDUCTOR.md](CONDUCTOR.md). This page explains it in plain words.

```
            ┌───────────────────────────────────────────┐
            │  LANES   many, short lived, cheap models  │
            │   ┌───────────────────────────────────┐   │
            │   │  CONDUCTOR   one, routes, checks  │   │
            │   │      ┌─────────────────────┐      │   │
            │   │      │  YOU   goals and    │      │   │
            │   │      │        decisions    │      │   │
            │   │      └─────────────────────┘      │   │
            │   └───────────────────────────────────┘   │
            └───────────────────────────────────────────┘
       under it all: plain files, git worktrees, CI, permissions
```

The rings show cost and count, not rank: the center is one expensive, careful
seat (you), the outside is many cheap, short ones. Control flows from the
center out.

## What is in this repo

| File | What it is | Read it when |
|---|---|---|
| [CONDUCTOR.md](CONDUCTOR.md) | the prompt itself | you are ready to run one |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | every part, why it is there, what breaks without it | you want to understand the design |
| [examples/one-job.md](examples/one-job.md) | one real-shaped job, every file it writes | you want to see it before trying it |
| [templates/](templates/) | BRIEF, REPORT, REVIEW, STATE, HANDOFF, ready to copy | you set up `.conductor/` |

## What is a conductor?

Picture an orchestra. The conductor plays no instrument. They keep everyone in
time and notice who is off.

Here, the "musicians" are AI coding agents. Each one gets one job (fix this test,
write that page, review this change). We call each of them a **lane**. The
**conductor** is one more agent whose only job is to:

1. Split what you ask for into small jobs.
2. Write a short brief for each job and start a lane on it.
3. Read each lane's report when it finishes and check the work is real.
4. Tell you what is done, what failed, and what needs your decision.

## Why bother?

- **One agent doing everything gets lost.** Its memory fills with details of
  job 1 while it works on job 5. A conductor that never does the work itself
  keeps a clear head.
- **You talk to one place.** You give the conductor goals, not instructions for
  ten agents.
- **Work runs in parallel.** Several lanes can work at once, each in its own copy
  of the code.
- **Nothing is called done until it is checked.** The prompt makes the
  conductor look at test results and merged pull requests itself instead of
  trusting a lane's word.
- **Cheaper.** Small, cheap models do the simple jobs; the expensive model only
  thinks and routes.

## How to start one in Claude Code

You need [Claude Code](https://claude.com/claude-code) installed and a project
that is a git repository (here `~/code/my-app`).

1. **Give the conductor its own folder**, outside your project:
   ```
   mkdir -p ~/conductor/.conductor/inbox/done
   cp CONDUCTOR.md ~/conductor/CLAUDE.md
   cp -r templates ~/conductor/templates
   ```
   Claude Code reads `CLAUDE.md` every time it starts in that folder. Keeping
   it out of your project matters: a lane started in your project must not
   read "you are the conductor".
2. **Fill in the blanks** at the top of `~/conductor/CLAUDE.md`: your name,
   the project path (`~/code/my-app`), the work folder
   (`~/conductor/.conductor`) and a daily budget.
3. **Start the conductor:** open a terminal, `cd ~/conductor`, run `claude`.
   Your first message can be as simple as: "Here is today's goal: ..."
4. **Start the lanes.** For each job, the conductor writes a brief and creates
   a worktree, for example `~/code/my-app/.worktrees/j1-signup-plus`. Then:
   - Easiest to follow (start here): open a new terminal, `cd` into that
     worktree, run `claude`, and say "Read
     ~/conductor/.conductor/BRIEF-j1-signup-plus.md and do it." One terminal
     per lane, and you see everything it does.
   - Faster once you trust it: ask the conductor to start the lanes as
     background subagents. Claude Code can run a subagent in its own
     worktree. Check that the subagent is pointed at the brief.
5. **Give it a beat.** Whenever a lane finishes, tell the conductor "beat" and
   it reads the inbox. If your version of Claude Code has the `/loop` command,
   `/loop 30m beat` runs that every 30 minutes for you.
6. **Merging.** You merge, or you let a lane merge a kind of change you have
   approved in advance. The conductor only checks the result.

Add `.worktrees/` to your project's `.gitignore`. The notes in
`~/conductor/.conductor/` never enter your project at all.

## Words you will see

- **Repo** (repository): a project folder whose history git keeps.
- **PR** (pull request): a proposed change, waiting to be reviewed and merged.
- **CI**: the automatic checks (tests, builds) that run on every PR.
- **Worktree**: a second copy of the same repo in another folder, on its own
  branch, so two agents never type into the same files.

## A small worked example

(The same job with every file it writes, word for word, is in
[examples/one-job.md](examples/one-job.md).)

You type to the conductor:

> The signup page crashes when the email has a plus sign, and the README still
> describes the old install steps. Fix both today. Budget: one hour.

The conductor:

1. Writes two briefs, because the jobs touch different files:
   - `BRIEF-j1-signup-plus.md`: reproduce the crash with a failing test, fix
     it, open a PR. Finish line: test passes, CI green. Model: mid.
   - `BRIEF-j2-readme-install.md`: rewrite the install section to match the
     real steps. Finish line: PR open. Model: small.
2. Starts two lanes, each in its own worktree (`.worktrees/j1-signup-plus`,
   `.worktrees/j2-readme-install`), and writes a line in `STATE.md`.
3. Lane j2 finishes first. Its report says "PR open". The conductor reads the
   PR back from GitHub to see it is really there, then starts a review lane.
4. Lane j1 reports BLOCKED: "Is `a+b@example.com` meant to be the same account
   as `a@example.com`?" That is a product decision, so the conductor asks you, with its
   recommendation first.
5. You answer "different accounts". The conductor passes that to j1, which
   finishes. The review lane says LAND on both PRs, CI is green, the conductor
   checks both itself, and tells you:

> Both done and VERIFIED: PR 12 (signup fix, test added) and PR 13 (README)
> are green and reviewed. Merge both? Done 2, running 0, waiting on you 1.

## Questions people asked

**How do you stop two lanes from editing the same file?**
Two rules in the prompt. Every lane that writes gets its own git worktree and
branch, so lanes never share a checkout. And two jobs that touch the same files
are not run at the same time: the conductor runs them one after the other or
makes them one job. The conflicts that remain show up at merge time, where the
review step catches them.

**Do you only talk to the conductor?**
Mostly, yes. You give goals to the conductor and get one summary back. You can
still open any lane and look at it.

**What about planning and decisions? Do they all go through the conductor?**
The conductor plans and makes the small calls. Anything that is really yours (a
product choice, a spend, a login, something that goes public) comes back to you
as a short question with options and a recommendation. Lanes are told not to
guess when unsure: they stop and write the question down.

**Isn't a long-running conductor a "context pollution" problem?**
It would be if it ran forever. The prompt tells it to write a handoff file and
let a fresh session take over. A model cannot reliably feel how full its own
memory is, so you are the trigger: in Claude Code, `/context` shows how full it
is; at about 60 to 70 percent, say "write the handoff". Lanes are short lived:
one job, then closed.

**How do you follow a job that finishes after the conductor moved on?**
Every job has an id that goes in the brief, the branch name and the report, so
any late result can be matched to its job.

**How does each lane get the right tools (MCP servers and so on)?**
The brief names the tools the job needs, for example "research lane: web search
only; build lane: no web, no database". That is a request, not a lock. To
enforce it, give each lane its own permission settings or MCP config (in
Claude Code, a settings file per folder or per worktree). Fewer tools means
fewer mistakes and smaller costs.

**Does it all run on one computer?**
Yes. The conductor and every lane are separate `claude` sessions (or
subagents) on the same machine. Each lane mostly waits on the model, so it
uses little CPU; builds and tests are the heavy part. Start with two or three
lanes and add more while your machine and your budget stay comfortable.

## Honest limits

- **It is a prompt, not a program.** The model can still break a rule,
  especially late in a long session. Check its claims, and use your tool's
  permission settings or hooks for rules that must never break.
- **Parallel lanes cost more in total**, even if each one is cheaper. Set a
  budget and watch it.
- **Merge conflicts still happen** when two jobs touch nearby code. Worktrees
  stop lanes from overwriting each other's files; they do not make the changes
  fit together.
- **The quality of a lane is the quality of its brief.** Vague brief, vague work.
- **This is what works for one person's setup.** It is written for Claude Code,
  but nothing in it needs that tool; adjust the words for subagents, threads or
  terminals to whatever you use.

## License

MIT. See [LICENSE](LICENSE).
