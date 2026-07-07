---
name: pr-review-loop
description: Use when a user asks to address PR review comments from Copilot, GitHub Actions, Axios Review, or other bots in repeated wait-and-recheck loops
---

# PR Review Loop

## Overview

Run a disciplined fix → verify → push → wait → recheck loop for PR bot feedback. Core rule: review comments are not done until the code is pushed, threads are resolved, and a fresh post-wait recheck shows no actionable bot feedback remains.

**REQUIRED SUB-SKILLS:** Use `use-github`, `receiving-code-review`, and `verification-before-completion`.

## When to Use

Use for prompts like:
- “Address Copilot comments and push.”
- “Loop on Axios-review bot feedback.”
- “Wait 5-10 minutes and check again.”
- “Resolve the comments too.”

Do not use for human architectural review unless the user explicitly wants automatic fixes.

## Loop

1. **Fetch everything actionable**
   - Inline review comments: `gh api repos/OWNER/REPO/pulls/PR/comments --paginate`
   - PR reviews: `gh api repos/OWNER/REPO/pulls/PR/reviews --paginate`
   - PR issue comments: `gh api repos/OWNER/REPO/issues/PR/comments --paginate`
   - Check rollup: `gh pr view PR --json statusCheckRollup,reviewDecision,headRefOid,url`
   - Review threads via GraphQL so you can resolve them later.

2. **Triage skeptically**
   - Implement comments from Copilot / `github-actions[bot]` / Axios Review only after verifying they are technically correct.
   - Ignore or note unrelated infrastructure findings only when clearly unrelated to this PR’s touched files.
   - Ask the user if feedback conflicts with product/API behavior or requires judgment.

3. **Fix in the smallest safe batch**
   - Prefer one batch per coherent set of comments.
   - Include regression coverage when the comment identifies a behavior gap.

4. **Verify before push**
   - Run targeted tests/lint for touched files.
   - Run required build or broader checks for changed services.
   - Read output before claiming anything.

5. **Commit/push**
   - Amend existing PR commit when that matches branch style; otherwise commit normally.
   - Push with `--force-with-lease` only after amending/rebasing.

6. **Reply and resolve threads**
   - Reply in the inline thread, not a top-level PR comment.
   - Resolve the GitHub review thread after the fix is pushed.
   - Use GraphQL `resolveReviewThread` with the thread ID.

7. **Wait and repeat**
   - Wait 5-10 minutes (or the user’s requested interval).
   - Re-fetch comments, unresolved threads, bot reviews, and checks.
   - Repeat until no actionable bot comments/unresolved threads remain. If checks are still running, say that explicitly; don’t call the loop complete for checks.

## Useful Commands

```bash
OWNER_REPO=$(gh repo view --json owner,name -q '.owner.login + "/" + .name')
PR=$(gh pr view --json number -q .number)

gh api "repos/$OWNER_REPO/pulls/$PR/comments" --paginate
gh api "repos/$OWNER_REPO/issues/$PR/comments" --paginate
gh api "repos/$OWNER_REPO/pulls/$PR/reviews" --paginate
gh pr view "$PR" --json statusCheckRollup,reviewDecision,headRefOid,url
```

GraphQL thread fetch:

```bash
gh api graphql \
  -f owner=OWNER -f repo=REPO -F number=PR \
  -f query='query($owner:String!, $repo:String!, $number:Int!) { repository(owner:$owner, name:$repo) { pullRequest(number:$number) { reviewThreads(first:50) { nodes { id isResolved isOutdated path line comments(first:20) { nodes { databaseId author { login } body createdAt } } } } } } }'
```

Resolve a thread:

```bash
gh api graphql \
  -f threadId='THREAD_ID' \
  -f query='mutation($threadId:ID!) { resolveReviewThread(input:{threadId:$threadId}) { thread { id isResolved } } }'
```

Reply to an inline comment:

```bash
gh api -X POST "repos/$OWNER_REPO/pulls/$PR/comments/COMMENT_ID/replies" \
  -f body='Fixed in the latest push: <brief technical summary>.'
```

## Completion Checklist

Before reporting done:
- [ ] Latest head SHA is pushed.
- [ ] Fresh verification commands passed, or failures are stated with evidence.
- [ ] Every addressed inline thread has a reply.
- [ ] Every addressed inline thread is resolved.
- [ ] Fresh post-wait fetch shows zero unresolved actionable bot threads.
- [ ] New bot reviews/comments after the wait were checked.
- [ ] Check rollup is green/neutral/skipped, or remaining in-progress/unrelated failures are explicitly reported.

## Common Mistakes

| Mistake | Fix |
|---|---|
| Fixing code but not resolving threads | Fetch review thread IDs and call `resolveReviewThread`. |
| Only checking visible PR page comments | Fetch inline comments, issue comments, reviews, and GraphQL threads. |
| Treating bot feedback as orders | Verify against code and tests before implementing. |
| Calling it done while checks run | Say checks are still running and report current rollup. |
| Waiting once but not re-fetching | Always do a fresh post-wait fetch. |
