# Security policy

## Supported versions

Security fixes apply to the default branch of this repository.

## Reporting a vulnerability

Do not open a public issue for security problems.

1. Open a [GitHub private security advisory](https://github.com/yonatangross/agent-conductor/security/advisories/new) on this repo, or
2. Contact the maintainer through the channel listed on the GitHub profile.

Include steps to reproduce, impact, and any suggested fix if you have one.

## Scope

This repo is documentation and prompt text. Typical risks:

- Accidentally committing secrets into brief or report examples
- A lane with too many permissions on a real machine

The prompt tells operators to keep secrets out of briefs and to use tool permissions for hard locks. Follow that in your own setup.

## Response

We aim to acknowledge reports within a few business days and to ship a fix or mitigation when needed.