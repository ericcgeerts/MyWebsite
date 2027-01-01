---
name: deploy-and-qa
description: >-
  Run automated verification (scripts/verify.ps1), commit and push changes to GitHub,
  confirm AWS CodePipeline deployment succeeds, invalidate CloudFront cache, execute live
  browser QA on ericconnelly.me, and record the handoff in progress.md.
---

# Deploy & Live QA Runbook

Run this skill at the end of EVERY code-modifying roadmap task.

## 1. Automated Pre-Commit Gate (Mandatory)
```powershell
powershell -ExecutionPolicy Bypass -File 'C:\Users\ericc\.gemini\antigravity\scratch\MyWebsite\scripts\verify.ps1'
```
If ANY check fails (JS syntax, JSON schema, missing/tiny image, dark-mode color format, missing `noindex`, or PII match), fix ALL errors and re-run until exit code `0`.

## 2. Clean Git Commit & Push (Windows PowerShell 5.1 Safe!)
- Always single-quote commit messages (`'...'`) so PowerShell never interpolates `$` signs.
- Reuse the repo's existing commit author if local git config is unset:
```powershell
Set-Location 'C:\Users\ericc\.gemini\antigravity\scratch\MyWebsite'
$an = git log -1 --format='%an'
$ae = git log -1 --format='%ae'
git status --short
git add <only-your-modified-files>
git -c "user.name=$an" -c "user.email=$ae" commit -m '<concise single-quoted message>'
git push origin main
git rev-parse --short HEAD
```

## 3. AWS CodePipeline & CloudFront Refresh
1. Check `WebsiteAutoDeploy` in `us-east-1`:
   ```powershell
   aws codepipeline list-pipeline-executions --pipeline-name WebsiteAutoDeploy --region us-east-1 --max-items 2 --output json
   ```
2. Wait cleanly (~45–60s via `schedule` timer — never shell `sleep`) until the new execution reports `Succeeded`.
3. Invalidate modified paths on CloudFront distribution `E1E5I1NFEN7PAF`:
   ```powershell
   aws cloudfront create-invalidation --distribution-id E1E5I1NFEN7PAF --paths '/itinerary.html' '/day.html' '/shopping.html' '/budget.html' '/explore/*' --output json
   ```

## 4. Live Browser QA (Mandatory)
Delegate to the `browser` subagent at desktop `1280x800`:
- Confirm HTTP `200`, `0` console/page errors, `0` failed requests, `0` broken images.
- Verify interactive controls (map region/day filters, theme toggle light/dark pin contrast, cart/budget toggles) and at least 1 regression check on an existing destination.

## 5. Record Session Handoff
Append a structured entry (date, task ID, commit SHA, verification results, live URLs, and next ready task) to `C:\Users\ericc\.gemini\antigravity\scratch\travel-harness\progress.md` and mark `[x]` in `roadmap.md`.
