# Agent conductor

A prompt kit for running several AI coding agents at once. One conductor session plans and routes, each job that writes code gets its own git worktree, a different agent reviews, and only real decisions come back to you. Plain Markdown, MIT, written for Claude Code.

**30-second start** (needs git and Claude Code):

```bash
git clone --depth 1 https://github.com/yonatangross/agent-conductor.git ~/agent-conductor
mkdir -p ~/conductor/.conductor/inbox/done
cp -n ~/agent-conductor/CONDUCTOR.md ~/conductor/CLAUDE.md
cp -R ~/agent-conductor/templates ~/conductor/
cd ~/conductor && claude
```

Fill in the Setup block at the top of `~/conductor/CLAUDE.md`, then give the conductor one goal with a finish line and a budget. `cp -n` keeps a `CLAUDE.md` you already have there.

**From the same author:** [OrchestKit](https://orchestkit.dev/?utm_source=github&utm_medium=readme&utm_campaign=agent_conductor), free open source skills and agents for coding assistants · [yonyon.ai](https://yonyon.ai/?utm_source=github&utm_medium=readme&utm_campaign=agent_conductor), AI agents for business

![Agent conductor social card](assets/card-1280x640.png)

**One conductor, many lanes, checked work: you set goals, the prompt routes jobs, and only real decisions come back to you.**

<img src="assets/flow.svg" alt="Flow from conductor to lanes, cross-model review, merge gate, and handoff" width="100%"/>

[Launch video (square)](https://github.com/yonatangross/agent-conductor/releases) · [Launch video (wide)](https://github.com/yonatangross/agent-conductor/releases) · [Poster](assets/launch-poster.png) · [Teaser GIF](assets/launch-teaser.gif)

## Quickstart

1. **Copy the kit** into a folder outside your project: `CONDUCTOR.md` as your tool's project instructions file, plus `templates/`.
2. **Fill setup** in that file: operator label, repo paths, work folder path, daily budget.
3. **Run a beat**: give one goal with a finish line and budget; open one lane per brief in its own git worktree; say `beat` when a lane reports back.

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). The prompt itself: [CONDUCTOR.md](CONDUCTOR.md).

## What is in the box

| Item | Role |
|------|------|
| [CONDUCTOR.md](CONDUCTOR.md) | The conductor prompt: plan, route, verify, never execute |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Rings, files, worktrees, loops, failure modes |
| [examples/one-job.md](examples/one-job.md) | One job with every file written, word for word |
| [templates/](templates/) | BRIEF, REPORT, REVIEW, STATE, HANDOFF copies |
| [assets/](assets/) | Social card, flow diagram, launch stills |

## Worked example

Walk through the signup plus-sign bug end to end: [examples/one-job.md](examples/one-job.md).

## FAQ

**Which harnesses?** Written for Claude Code today. The same files work with any agent host that can read a brief, use git worktrees, and write a report file. Map "lane" to a subagent, thread, or terminal.

**What does it cost?** One strong model on routing; cheap models on lanes. Parallel lanes raise total spend. Set a budget in every brief and in setup.

**How is it safe?** The conductor does not edit code or merge. Each writing lane gets one worktree. Reviews use a different agent. Reports are claims until the conductor verifies. Put must-never rules in permissions and hooks, not only in the prompt.

**Same repo as the project?** No. Keep the conductor folder outside the repos lanes touch so a lane never loads the conductor prompt.

**Limits?** It is a prompt, not a daemon. Long sessions need a [handoff](templates/HANDOFF.md). Merge conflicts still happen when two jobs touch the same lines.

## Links

- Architecture deep dive: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Copy-ready templates: [templates/](templates/)

## License

MIT. See [LICENSE](LICENSE).