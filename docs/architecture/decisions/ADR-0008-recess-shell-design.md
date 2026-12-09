# ADR-0008: Recess Design as the Shell Visual Reference

- Status: Proposed; becomes Accepted when a human merges PR-34
- Date: 2026-12-08
- Supersedes: the visual-reference decision in
  [`ADR-0003`](ADR-0003-figma-design-source.md) for the default shell

## Context

ADR-0003 made a Figma-generated prototype the visual source of truth for the shell. The shell
that resulted has unlabelled icon navigation, a second sidebar that holds three buttons, page
content that occupies the top third of the screen, launcher cards that overflow at 1440 px, and
card colours that carry no meaning. Four typefaces are in use. The product owner has agreed to
replace that visual direction.

## Decision

Adopt the Recess design, specified in
[`docs/design/recess-reference.md`](../../design/recess-reference.md), as the canonical visual
reference for the shell, navigation, typography, spacing, themes, and cards.

- Recess is the default shell for authenticated users.
- Recess styles live in their own stylesheet and use their own class prefix (`rx-`), so they do
  not depend on, and are not affected by, the legacy cascade.
- The Figma shell remains selectable with `?shell=figma` until a later milestone removes it and
  its stylesheet. ADR-0003 continues to describe that compatibility path only.
- Repository-owned Playwright baselines are the durable evidence of the approved Recess states.

Product data, authorization, persistence, and game behavior are unchanged, as in ADR-0003.

## Consequences

- Shell changes require Playwright visual evidence against the Recess baselines in light and dark
  themes at desktop and narrow widths.
- Two shells exist until the legacy removal milestone, so shell-level behavior changes must be
  made in both or the legacy path must be removed first.
- Pages that have not been redesigned (statistics, chats, decks, in-shell games) render inside
  Recess chrome with adapter styles; redesigning them is future roadmap work.
- `AGENTS.md`, the product overview, and the Figma reference are updated to point at this
  decision.
