# Giovanna Budget Hook Backend

Serverless webhook & snapshot API backing `https://ericconnelly.me/giovanna`.

## Architecture

- **Lambda Function URL (`AuthType: NONE`)** — Direct HTTPS endpoint with native CORS locked to `https://ericconnelly.me`, returning `Cache-Control: no-store, max-age=0` and `X-Robots-Tag: noindex, nofollow`.
- **AWS Lambda (`ericconnelly-giovanna-budget`, `nodejs22.x`, 128 MB, 5s timeout)** — Zero external dependencies:
  - `GET /`: Consistent read of `pk="current"` from DynamoDB.
  - `PUT /`: Verifies `x-budget-hook-token` against `SHA-256("${TOKEN_SALT}:${token}")` using `crypto.timingSafeEqual`, enforces a 16 KB body cap, validates the strict schema and server-side `ALLOWED_CATEGORY_IDS` privacy allowlist, strips control characters, and stores the sanitized snapshot in DynamoDB.
- **DynamoDB (`ericconnelly-giovanna-budget`)** — Single-item `PAY_PER_REQUEST` table with SSE enabled.
- **Decoupled Hook Producer** — Any trusted updater (scheduled Antigravity Monarch MCP sync, manual script, or future webhook) simply `PUT`s the allowlisted JSON snapshot with `x-budget-hook-token` — no git commits, CodePipeline runs, or CloudFront invalidations required.

## Local Config (Never Committed)

The local push script reads the hook URL and secret token from `%USERPROFILE%\.gemini\config\giovanna-budget-hook.json`:

```json
{
  "apiUrl": "https://<lambda-url>/",
  "token": "<secret-token>"
}
```

## Deploy (`us-east-1`)

```powershell
$token = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
$salt  = node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
$hash  = node -e "const c=require('crypto');console.log(c.createHash('sha256').update(process.argv[1]+':'+process.argv[2]).digest('hex'))" $salt $token

aws cloudformation deploy `
  --region us-east-1 `
  --stack-name ericconnelly-giovanna-budget `
  --template-file infra/giovanna-budget/template.yaml `
  --capabilities CAPABILITY_IAM `
  --parameter-overrides AllowedOrigin=https://ericconnelly.me TokenSalt=$salt TokenHash=$hash
```
