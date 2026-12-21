# Deployment

## What it costs

Each environment has fixed WAF charges: one web ACL and four rules, roughly 9 US dollars a month at the time of writing. CloudFront, S3, logs and alarms are usually small at low traffic. Check [WAF](https://aws.amazon.com/waf/pricing/) and [CloudFront](https://aws.amazon.com/cloudfront/pricing/) pricing before you start.

## Before you start

- Terraform 1.11 or later, AWS CLI v2, Node.js 20.18 or later, and Bash.
- An AWS account, signed in with short-lived credentials: `aws configure sso`, then `aws sso login`. Don't create access keys.

On Windows:

```powershell
winget install Hashicorp.Terraform
winget install Amazon.AWSCLI
```

Then use Git Bash for the commands below.

### Find your GitHub subject

AWS trusts GitHub by an exact subject. Repositories created, renamed or transferred since mid-2026 include numeric IDs in it:

```
repo:<OWNER>@<OWNER_ID>/<REPOSITORY>@<REPOSITORY_ID>:environment:dev
```

`gh api repos/<OWNER>/<REPOSITORY> --jq '.owner.id, .id'` prints the two IDs. Older repositories use `repo:<OWNER>/<REPOSITORY>:environment:dev` unless they opted in. See [GitHub's OIDC reference](https://docs.github.com/en/actions/reference/security/oidc).

## 1. Bootstrap the account, once

```bash
cd infrastructure/bootstrap
cp terraform.tfvars.example terraform.tfvars    # fill in the account and subjects
terraform init
terraform plan -out=change.tfplan               # read it
terraform apply change.tfplan
```

Then move the state into the new bucket:

```bash
cp backend.tf.example backend.tf                # fill in the bucket name
terraform init -migrate-state
```

If the account already has a GitHub OIDC provider, set `create_oidc_provider = false`.

## 2. Create the dev environment

```bash
cd ../environments/dev
cp backend.hcl.example backend.hcl              # fill in the bucket name
cp terraform.tfvars.example terraform.tfvars    # fill in the account and subject
terraform init -backend-config=backend.hcl
terraform plan -out=change.tfplan
terraform apply change.tfplan
```

CloudFront takes several minutes. If you set `alarm_emails`, confirm the email that AWS sends.

## 3. Publish the site

```bash
cd ../../..
scripts/deploy-frontend.sh --env dev
```

The last line should be `==> Deployed: https://<id>.cloudfront.net`. [scripts/README.md](../scripts/README.md) lists the settings and exit codes.

## 4. Check it

```bash
URL=$(terraform -chdir=infrastructure/environments/dev output -raw application_url)
BUCKET=$(terraform -chdir=infrastructure/environments/dev output -raw frontend_bucket)

curl -sI "$URL/dashboard"                        # 200, with security headers
curl -sI "${URL/https/http}"                     # 301 to HTTPS
curl -sI "$URL/assets/missing.js"                # 404
curl -sI "https://$BUCKET.s3.ap-south-1.amazonaws.com/index.html"    # 403
aws s3api get-public-access-block --bucket "$BUCKET"                  # four times true
curl -s -o /dev/null -w '%{http_code}\n' "$URL/?q=%3Cscript%3Ealert(1)%3C/script%3E"    # 403 from WAF
```

## Prod

Repeat steps 2 and 3 with `prod`, after dev has been checked. Preferably use a separate AWS account, and bootstrap it first.

## Deploy from GitHub

Create four GitHub environments and add these variables. None are secrets.

| Environment | Variables |
| --- | --- |
| `dev`, `prod` | `AWS_REGION`, `FRONTEND_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`, `AWS_DEPLOY_ROLE_ARN` |
| `dev-infrastructure`, `prod-infrastructure` | `AWS_REGION`, `AWS_ACCOUNT_ID`, `TF_STATE_BUCKET`, `AWS_TERRAFORM_ROLE_ARN`, `DEPLOY_GITHUB_SUBJECTS`, and optionally `ALARM_EMAILS` |

`DEPLOY_GITHUB_SUBJECTS` and `ALARM_EMAILS` are JSON lists, such as `["repo:..."]`.

Restrict every environment to the `main` branch, and add required reviewers to both prod environments. Without this, anyone who can push a branch can deploy. Then start **Deploy frontend** or **Terraform** from the Actions tab.

## Roll back

Check out the last good commit and run the deployment script again. Old assets are still in the bucket, so this is quick. Replaced files also stay as S3 versions for 30 days.

## Remove dev

`terraform destroy` in `environments/dev` deletes the site, its logs and its history. Never run it against prod without agreement.

## Problems

| Symptom | Cause and fix |
| --- | --- |
| Terraform says `Plugin did not respond`, and `TF_LOG=debug` shows `certificate signed by unknown authority` | Antivirus HTTPS scanning is intercepting Terraform's local connection to its provider. Avast does this. Run Terraform from GitHub Actions or AWS CloudShell, or ask whoever manages the computer to exclude Terraform from HTTPS scanning |
| `Not authorized to perform sts:AssumeRoleWithWebIdentity` in GitHub | The subject doesn't match. Compare the repository IDs and the environment name with the role's trust policy |
| Real users get 403 | Look in the WAF log group for the rule name, then add it to `waf_count_only_rules` in `environments/<env>/main.tf` |
| Script stops with exit code 8 | An older page is still served. Wait a minute and run it again with `SKIP_BUILD=true` |
| `EntityAlreadyExists` during bootstrap | The account already has the OIDC provider. Set `create_oidc_provider = false` |
