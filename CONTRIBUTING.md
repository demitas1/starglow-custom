# Contributing to starglow-custom

Thanks for helping. starglow-custom adds optional features to
[starglow](https://github.com/glowing-space/starglow) and merges its releases.
A problem in starglow itself, in a part starglow-custom did not change, goes
[upstream](https://github.com/glowing-space/starglow).

starglow is a small theme with a strong opinion about staying minimal, and
starglow-custom keeps to it, so please open an issue before a large change or
a new feature: it saves both of us time. A new feature has a config key and
keeps the starglow look by default.

## Ground rules

- One purpose per pull request.
- Minimal client JavaScript. A feature that needs a framework or a large
  dependency is unlikely to be accepted; make it optional if it is.
- Accessibility (WCAG AA) and `prefers-reduced-motion` are not optional.
- Hover and focus states must never shift layout.
- No external service may be required for a build.

## Setup

Install as in the [README](README.md#get-started).

## Before you open a pull request

Run the same checks as CI: `./dev.sh ci`, or natively
`pnpm format:check && pnpm lint && pnpm test && pnpm build && pnpm verify`.

Release notes are generated on GitHub from pull request labels, so label
user-visible changes `enhancement`, `bug` or `documentation`. If a change
breaks an existing site, label it `breaking` and write the upgrade steps in the pull request
description; they go into the release's upgrade steps.

## Commit messages

[Conventional Commits](https://www.conventionalcommits.org/):
`feat(footer): …`, `fix(search): …`, `docs: …`. Header only: one line of at
most 72 characters, no body and no trailers; put the why in the pull request.
Run `git config core.hooksPath .githooks` once to have the format checked on
every commit.

## Licence

By contributing you agree that your contribution is licensed under the
project's [MIT License](LICENSE).
