# Weekly Recipe Schedule Backend

Serverless API backing the Sun–Wed weekly dinner schedule on `https://ericconnelly.me/recipes.html`.

## Architecture

- **Lambda Function URL (`AuthType: NONE`)** — Direct HTTPS endpoint with native CORS locked to `AllowedOrigin` (`https://ericconnelly.me`), allowing `GET` and `PUT` with headers `content-type` and `x-schedule-pin`. Uses both `lambda:InvokeFunctionUrl` and `lambda:InvokeFunction` (`InvokedViaFunctionUrl: true`) resource permissions.
- **AWS Lambda (`ericconnelly-recipes-schedule`, `nodejs22.x`, 128 MB, 5s timeout)** — Inline CommonJS handler with zero external dependencies (uses runtime `@aws-sdk/client-dynamodb` and Node `crypto`).
  - `GET /`: Reads `pk="current"` (consistent read) and returns `{ days, updatedAt }` with `Cache-Control: no-store`, falling back to the default Sun–Wed schedule before the first write.
  - `PUT /`: Verifies `x-schedule-pin` against `SHA-256("${PIN_SALT}:${pin}")` using `crypto.timingSafeEqual`, enforces a 2048-byte body cap, validates exact `sun`/`mon`/`tue`/`wed` schema (`recipe`, `custom`, or `empty`), strips control characters, persists to DynamoDB, and returns `{ days, updatedAt }`.
  - Any other method returns `405`.
- **DynamoDB (`ericconnelly-recipes-schedule`)** — Single-item `PAY_PER_REQUEST` table (`pk` string hash key) with server-side encryption enabled.
- **IAM Role & CloudWatch Logs** — Least-privilege inline policy scoped only to `dynamodb:GetItem` / `dynamodb:PutItem` on the schedule table and log writes to `/aws/lambda/ericconnelly-recipes-schedule` (14-day retention).

## Deploy (`us-east-1`)

Generate a random salt and SHA-256 PIN hash, then deploy the standard CloudFormation stack (no SAM CLI required):

### PowerShell

```powershell
$pin  = "YOUR-PIN-HERE"
$salt = node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
$hash = node -e "const c=require('crypto');console.log(c.createHash('sha256').update(process.argv[1]+':'+process.argv[2]).digest('hex'))" $salt $pin

aws cloudformation deploy `
  --region us-east-1 `
  --stack-name ericconnelly-recipes-schedule `
  --template-file infra/recipe-schedule/template.yaml `
  --capabilities CAPABILITY_IAM `
  --parameter-overrides AllowedOrigin=https://ericconnelly.me PinSalt=$salt PinHash=$hash

aws cloudformation describe-stacks `
  --region us-east-1 `
  --stack-name ericconnelly-recipes-schedule `
  --query "Stacks[0].Outputs[?OutputKey=='ScheduleApiUrl'].OutputValue" `
  --output text
```

### Bash

```bash
PIN="YOUR-PIN-HERE"
SALT=$(node -e "console.log(require('crypto').randomBytes(16).toString('hex'))")
HASH=$(node -e "const c=require('crypto');console.log(c.createHash('sha256').update(process.argv[1]+':'+process.argv[2]).digest('hex'))" "$SALT" "$PIN")

aws cloudformation deploy \
  --region us-east-1 \
  --stack-name ericconnelly-recipes-schedule \
  --template-file infra/recipe-schedule/template.yaml \
  --capabilities CAPABILITY_IAM \
  --parameter-overrides AllowedOrigin=https://ericconnelly.me "PinSalt=$SALT" "PinHash=$HASH"
```

## 1-Command PIN Rotation

Rotate the salt and PIN hash directly through CloudFormation (keeps stack state and Lambda env vars in sync):

### PowerShell

```powershell
$p="NEW-PIN-HERE"; $s=node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"; $h=node -e "console.log(require('crypto').createHash('sha256').update(process.argv[1]+':'+process.argv[2]).digest('hex'))" $s $p; aws cloudformation deploy --region us-east-1 --stack-name ericconnelly-recipes-schedule --template-file infra/recipe-schedule/template.yaml --capabilities CAPABILITY_IAM --parameter-overrides PinSalt=$s PinHash=$h
```

### Bash

```bash
NEW_PIN="NEW-PIN-HERE" && S=$(node -e "console.log(require('crypto').randomBytes(16).toString('hex'))") && H=$(node -e "console.log(require('crypto').createHash('sha256').update(process.argv[1]+':'+process.argv[2]).digest('hex'))" "$S" "$NEW_PIN") && aws cloudformation deploy --region us-east-1 --stack-name ericconnelly-recipes-schedule --template-file infra/recipe-schedule/template.yaml --capabilities CAPABILITY_IAM --parameter-overrides "PinSalt=$S" "PinHash=$H"
```
