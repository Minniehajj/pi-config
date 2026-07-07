---
name: axios-review-loop
description: Use when iterating on Axios code after axios-review findings, especially when the user asks to fix review comments, keep looping until green, avoid overbroad tests, commit, push, or rerun review.
---

# Axios Review Loop

## Core Principle

Review findings are not done until review is clean. Fix narrowly, verify with evidence, and rerun review until both axes report no findings or the user explicitly accepts a remaining judgement call.

## Required Loop

1. **Pin scope**
   - Default fixed point: ask if unknown; use user-supplied point verbatim.
   - If work is uncommitted, review `git diff <fixed-point>` plus untracked intended files.
   - If committed, review `git diff <fixed-point>...HEAD`.

2. **Classify findings**
   - Treat Spec findings as correctness bugs.
   - Treat Standards hard violations as blockers.
   - Evaluate judgement calls technically; fix if cheap/clear, otherwise ask.

3. **Fix narrowly**
   - Do not create broad tests to satisfy review pressure.
   - Do not use `unknown`/`any` shortcuts when project/domain types exist.
   - Do not stage files the user excluded, even if repo docs mention them.
   - Prefer deleting dead wiring over adapting it.

4. **Test discipline**
   - Keep only tests that verify observable behavior through public interfaces.
   - Delete/rewrite tests that require large internal mocks, assert implementation shape, or exist only to prove code ran.
   - Run the smallest relevant tests, then type-check/build when preparing to commit.

5. **Commit/push discipline**
   - Stage explicit paths; never `git add .` after the user excludes files.
   - Before commit/push: `git diff --cached --name-only` and verify excluded files are absent.
   - After amend: use `git push --force-with-lease`.

6. **Rerun review**
   - Rerun axios-review after each fix batch.
   - Continue until: Standards = 0 hard and 0 actionable judgement calls; Spec = 0 findings.
   - If only subjective judgement calls remain, ask the user before stopping.

## Red Flags

- Net-removal task has large insertion count from new tests.
- Tests are under `app/pages` in Next.js and can become build pages.
- Review says “dead code remains” and the fix adapts the dead path instead of deleting it.
- Type fixes use `unknown`, `any`, or casts where repo types exist.
- Changelog or generated files are staged after user said not to stage them.

## Quick Checks

```bash
git diff --cached --stat
git diff --cached --name-only
rg -n "renderFormat|ENABLE_PROSEMIRROR_RENDER_NEWSLETTERS|NewsletterSectionTiptap|NewsletterSection\\.Tiptap" services/axios-web/app services/axios-web/tests -S
rg -n "\\bunknown\\b|as any|: any" <touched-files>
```
