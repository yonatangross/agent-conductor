# Agent conductor has moved to OrchestKit

The conductor method now lives in one place: the `/ork:conduct` skill in [OrchestKit](https://orchestkit.dev).

- Docs: https://orchestkit.dev/docs/reference/skills/conduct
- Install: `/plugin install ork@orchestkit` in Claude Code, then run `/ork:conduct`
- Source: https://github.com/yonatangross/orchestkit (`src/skills/conduct/`)

What moved: the conductor prompt, the architecture notes, the one-job example and the BRIEF, REPORT, REVIEW and STATE templates. They were brought up to date with how the method is run today (lanes report ROLL and never open PRs, one rolling PR per repo per day, two review legs on security paths, live verification, one handoff).

The older text is kept in this repository's git history. This repository is archived and no longer updated.

MIT license, see `LICENSE`.
